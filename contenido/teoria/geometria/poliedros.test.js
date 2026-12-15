// Pruebas propias de «Poliedros» (geometria.poliedros), etapa 17 del plan de calidad: las cuatro ideas contra su
// propuesta (docs/etapa17/propuesta-geometria.md). El validador con calidad 2 simulada; las misiones (sin cumplir al
// abrir, salidas en su grilla); el juego que no muestra lo que se predice; las predicciones rehechas aparte; las
// respuestas de «Ahora tú» y «Así se resuelve» rehechas leyendo el texto: cada sólido se arma con coordenadas y sus
// caras salen de un casco convexo hecho aquí (planos por tres vértices que dejan a todos de un lado), las longitudes se
// miden entre puntos y los ángulos de un vértice se suman con vectores; una sola correcta y cada distractor con su
// código y su «si fuera»; los ejemplos de nivel 3 con una sola alternativa que vale y la letra repartida; las cuentas
// escritas; las figuras sin NaN y dentro del lienzo; la ficha del catálogo con la práctica nueva.
const test = require('node:test');
const assert = require('node:assert/strict');
const Teoria = require('../../../nucleo/teoria.js');
const P3 = require('../../../nucleo/kit/piezas/geo-poliedro-3d.js');
const G = require('../../../nucleo/kit/piezas/geo-figura.js');
const S3 = require('../../../nucleo/solidos3d.js');
const def = require('./poliedros.js');

const SEMILLAS = 400;
const plano = x => Teoria.plano(x);
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const num = s => { const m = /\d+(?: \d{3})*(?:,\d+)?/.exec(sinDuros(s)); return m ? +m[0].replace(/ /g, '').replace(',', '.') : NaN; };
const idea = id => def.ideas.find(i => i.id === id);
const C = require('../../../catalogo/cursos/geometria.json');
const TEMAS = Object.fromEntries(C.unidades.map(u => [u.id, u.temas]));
const tolera = (v, x) => Math.abs(v - x) <= Math.max(1e-6, 1e-6 * Math.abs(x));
// El valor de un texto: «18», «5√2 cm», «4√6/3 cm», «240°», «≈ 17,3 cm».
function valor(t) {
  t = sinDuros(plano(t)).replace(/≈/g, '').trim();
  const m = /^(\d+(?:,\d+)?)?(?:√(\d+))?(?:\/(\d+))?/.exec(t);
  if (!m || (!m[1] && !m[2])) return NaN;
  return (m[1] ? num(m[1]) : 1) * (m[2] ? Math.sqrt(+m[2]) : 1) / (m[3] ? +m[3] : 1);
}

// ---------- Geometría de 3D hecha aquí (no usa la unidad ni nucleo/solidos3d.js) ----------
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function casco(P) {
  const caras = new Map();
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) {
    const nrm = cruz(resta(P[j], P[i]), resta(P[k], P[i])), l = Math.hypot(...nrm);
    if (l < 1e-9) continue;
    const d = P.map(q => pto(nrm, resta(q, P[i])) / l);
    if (d.some(x => x > 1e-7) && d.some(x => x < -1e-7)) continue;
    const en = P.map((_, q) => q).filter(q => Math.abs(d[q]) < 1e-7);
    caras.set(en.join(','), en);
  }
  const F = [...caras.values()], aristas = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (F.filter(f => f.includes(i) && f.includes(j)).length === 2) aristas.push([i, j]);
  return { P, caras: F, aristas, C: F.length, V: P.length, A: aristas.length };
}
const poligono = (n, r = 1, z = 0, giro = 0) => Array.from({ length: n }, (_, k) => [r * Math.cos(2 * Math.PI * k / n + giro), r * Math.sin(2 * Math.PI * k / n + giro), z]);
const SOLIDO = {
  prisma: n => [...poligono(n), ...poligono(n, 1, 1)],
  piramide: n => [...poligono(n), [0, 0, 1]],
  bipiramide: n => [...poligono(n), [0, 0, 1], [0, 0, -1]],
  torre: n => [...poligono(n), ...poligono(n, 1, 1), [0, 0, 1.7]],
  antiprisma: n => [...poligono(n), ...poligono(n, 1, 0.8, Math.PI / n)],
};
function perms(v, { pares = false, signosPares = false } = {}) {
  const idx = pares ? [[0, 1, 2], [1, 2, 0], [2, 0, 1]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const out = new Map();
  for (const p of idx) for (let s = 0; s < 8; s++) {
    const sg = [0, 1, 2].map(b => (s >> b & 1 ? -1 : 1));
    if (signosPares && sg.filter(x => x < 0).length % 2) continue;
    const q = p.map((ix, b) => sg[b] * v[ix]);
    out.set(q.map(x => x.toFixed(9)).join(','), q);
  }
  return [...out.values()];
}
const PHI = (1 + Math.sqrt(5)) / 2;
const REGULAR = {
  tetraedro: perms([1, 1, 1], { pares: true, signosPares: true }),
  hexaedro: perms([1, 1, 1]),
  cubo: perms([1, 1, 1]),
  octaedro: perms([1, 0, 0]),
  icosaedro: perms([0, 1, PHI], { pares: true }),
  dodecaedro: [...perms([1, 1, 1]), ...perms([0, 1 / PHI, PHI], { pares: true })],
};
const MIXTO = {
  '8x3 6x4': () => perms([1, 1, 0]), '4x3 4x6': () => perms([3, 1, 1], { signosPares: true }), '6x4 8x6': () => perms([0, 1, 2]),
  '8x3 6x8': () => perms([Math.SQRT2 - 1, 1, 1]), '20x3 12x5': () => [...perms([0, 0, PHI]), ...perms([0.5, PHI / 2, PHI * PHI / 2], { pares: true })],
  '8x3 18x4': () => perms([1, 1, 1 + Math.SQRT2]),
};
// Un sólido por su lista de caras, en cualquier orden: arquimedianos por coordenadas; prismas, pirámides y antiprismas.
function solidoDeCaras(cs) {
  const orden = [...cs].sort((x, y) => x[1] - y[1] || x[0] - y[0]);
  const clave = orden.map(([k, p]) => `${k}x${p}`).join(' ');
  for (const [k, f] of Object.entries(MIXTO)) if (k.split(' ').sort().join(' ') === clave.split(' ').sort().join(' ')) return f();
  const tri = cs.find(c => c[1] === 3), otro = cs.find(c => c[1] !== 3), cua = cs.find(c => c[1] === 4);
  if (otro && otro[0] === 1 && tri && tri[0] === otro[1]) return SOLIDO.piramide(otro[1]);
  if (otro && otro[0] === 2 && tri && tri[0] === 2 * otro[1]) return SOLIDO.antiprisma(otro[1]);
  if (cs.length === 2 && cua) { const base = cs.find(c => c !== cua); if (base[0] === 2 && cua[0] === base[1]) return SOLIDO.prisma(base[1]); if (cua[0] === 2 && base[0] === 4 && base[1] === 4) return SOLIDO.prisma(4); }
  throw new Error(`sin sólido para ${clave}`);
}
const composicion = h => { const m = new Map(); for (const f of h.caras) m.set(f.length, (m.get(f.length) || 0) + 1); return m; };
function anguloVertice(h, v = 0) {
  let s = 0;
  for (const f of h.caras) {
    if (!f.includes(v)) continue;
    const vec = h.aristas.filter(([i, j]) => (i === v || j === v) && f.includes(i) && f.includes(j)).map(([i, j]) => resta(h.P[i === v ? j : i], h.P[v]));
    s += Math.acos(pto(vec[0], vec[1]) / Math.hypot(...vec[0]) / Math.hypot(...vec[1])) * 180 / Math.PI;
  }
  return s;
}
// Corta la esquina v con un tajo plano cerca del vértice: v se cambia por un punto en cada arista que llega a él.
function cortar(P, v) {
  const h = casco(P), vec = h.aristas.filter(a => a.includes(v)).map(([i, j]) => (i === v ? j : i));
  return [...P.filter((_, i) => i !== v), ...vec.map(w => P[v].map((x, k) => x + 0.2 * (P[w][k] - x)))];
}
const angInterior = n => { const Q = poligono(n); const u = resta(Q[0], Q[1]), w = resta(Q[2], Q[1]); return Math.acos(pto(u, w) / Math.hypot(...u) / Math.hypot(...w)) * 180 / Math.PI; };
// Elementos del dual: los centros de las caras.
const dual = P => casco(casco(P).caras.map(f => [0, 1, 2].map(k => f.reduce((s, i) => s + P[i][k], 0) / f.length)));
const escala = (P, k) => P.map(p => p.map(x => x * k));
const cubo = a => escala(REGULAR.hexaedro, a / 2);
const tetraAltura = a => { const P = escala(REGULAR.tetraedro, a / (2 * Math.SQRT2)), [A, B, C2, D] = P, nrm = cruz(resta(B, A), resta(C2, A)); return Math.abs(pto(nrm, resta(D, A))) / Math.hypot(...nrm); };

const NOMBRES = { caras: 'C', vértices: 'V', aristas: 'A' };
const pide = q => NOMBRES[q.match(/¿(?:Cuánt|cuánt)[oa]s (caras|vértices|aristas)/)[1]];
const LADOS = { triángulo: 3, cuadrilátero: 4, pentágono: 5, hexágono: 6, octógono: 8 };
const BASE = { triangular: 3, cuadrada: 4, pentagonal: 5, hexagonal: 6 };
const baseDe = t => { const m = /de base (triangular|cuadrada|pentagonal|hexagonal)|con base de (\d+) lados/.exec(t); return m[1] ? BASE[m[1]] : +m[2]; };
const POL = { 'triángulos equiláteros': 3, cuadrados: 4, 'pentágonos regulares': 5, 'hexágonos regulares': 6, 'octógonos regulares': 8 };

// La respuesta, leída del texto: un número, [A, V], o «sí»/«no» con la suma del vértice.
function rehacer(t) {
  t = sinDuros(t);
  const q = (t.match(/¿[^?]*\?/g) || []).pop() || '';
  let m;
  // Idea 1
  if ((m = /tiene forma de (prisma|pirámide) (?:de base \w+|con base de \d+ lados)\. ¿/.exec(t))) return casco(SOLIDO[m[1] === 'prisma' ? 'prisma' : 'piramide'](baseDe(t)))[pide(q)];
  if ((m = /(?:Un|Una|De un|De una) (prisma|pirámide) (?:tiene|se sabe que tiene) (\d+) (caras|vértices|aristas)/.exec(t))) {
    const fam = m[1] === 'prisma' ? 'prisma' : 'piramide', ns = [];
    for (let n = 3; n <= 30; n++) if (casco(SOLIDO[fam](n))[NOMBRES[m[3]]] === +m[2]) ns.push(n);
    assert.equal(ns.length, 1, `«${t}»: bases ${ns}`);
    return casco(SOLIDO[fam](ns[0]))[pide(q)];
  }
  if ((m = /En (?:un|una) (prisma|pirámide), el número de caras, el de vértices y el de aristas suman (\d+)/.exec(t))) {
    const fam = m[1] === 'prisma' ? 'prisma' : 'piramide', ns = [];
    for (let n = 3; n <= 30; n++) { const h = casco(SOLIDO[fam](n)); if (h.C + h.V + h.A === +m[2]) ns.push(n); }
    assert.equal(ns.length, 1);
    return casco(SOLIDO[fam](ns[0]))[pide(q)];
  }
  if (/Se pegan por la base dos pirámides iguales/.test(t)) return casco(SOLIDO.bipiramide(baseDe(t)))[pide(q)];
  if (/se pega una pirámide con la misma base/.test(t)) return casco(SOLIDO.torre(baseDe(t)))[pide(q)];
  // Idea 2
  if ((m = /A (?:un|una) (prisma|pirámide) (?:de base \w+|con base de \d+ lados) se le corta (una esquina de la base|la punta) con un tajo plano, que cruza solo las (\d+) aristas/.exec(t))) {
    const fam = m[1] === 'prisma' ? 'prisma' : 'piramide', n = baseDe(t), P = SOLIDO[fam](n), v = m[2] === 'la punta' ? n : 0;
    const h0 = casco(P); assert.equal(h0.aristas.filter(a => a.includes(v)).length, +m[3], `«${t}»: el tajo no cruza ${m[3]} aristas`);
    return casco(cortar(P, v))[pide(q)];
  }
  const dados = [...t.matchAll(/(\d+) (caras|vértices|aristas)(?= y | \?|\.|,)/g)].map(x => [NOMBRES[x[2]], +x[1]]);
  if (/poliedro convexo, con \d+|De un poliedro convexo se sabe/.test(t) && dados.length === 2) {
    const hay = new Set();
    for (const fam of ['prisma', 'piramide', 'bipiramide', 'torre', 'antiprisma']) for (let n = 3; n <= 16; n++) {
      const h = casco(SOLIDO[fam](n)); if (dados.every(([e, x]) => h[e] === x)) hay.add(h[pide(q)]);
    }
    assert.equal(hay.size, 1, `«${t}»: ${[...hay]}`);
    return [...hay][0];
  }
  if (/Sus caras son|Las caras de un poliedro/.test(t)) {
    const cs = [...t.matchAll(/(\d+) (triángulos?|cuadriláteros?|pentágonos?|hexágonos?|octógonos?)/g)].map(x => [+x[1], LADOS[x[2].replace(/s$/, '')]]);
    const h = casco(solidoDeCaras(cs)), comp = composicion(h);
    for (const [k, p] of cs) assert.equal(comp.get(p), k, `«${t}»: el sólido armado no tiene ${k} caras de ${p} lados`);
    return h[pide(q)];
  }
  // Idea 3
  if ((m = /(?:Un|Una|El|La) [^.]* forma de (tetraedro|hexaedro|octaedro|dodecaedro|icosaedro) regular\. ¿Cuántas aristas y cuántos vértices/.exec(t))) { const h = casco(REGULAR[m[1]]); return [h.A, h.V]; }
  if ((m = /forma de (tetraedro|hexaedro|octaedro|dodecaedro|icosaedro) regular\. ¿/.exec(t))) return casco(REGULAR[m[1]])[pide(q)];
  if ((m = /En cada vértice de un (\w+) regular se juntan \d+ [\wáéíóú ]+\. ¿Cuánto suman/.exec(t))) return anguloVertice(casco(REGULAR[m[1]]));
  if ((m = /En cada vértice de un (\w+) regular se juntan \d+ [\wáéíóú ]+\. ¿Cuánto les falta/.exec(t))) return 360 - anguloVertice(casco(REGULAR[m[1]]));
  if ((m = /junt[a-z]* (\d+) (triángulos equiláteros|cuadrados|pentágonos regulares|hexágonos regulares|octógonos regulares)(?: de cartulina)? en cada vértice/.exec(t))) {
    const s = +m[1] * angInterior(POL[m[2]]); return { puede: s < 360 - 1e-9, suma: s };
  }
  if ((m = /cada cara tiene (\d+) lados y en cada vértice se juntan (\d+) caras/.exec(t))) {
    const hay = Object.entries(REGULAR).filter(([k]) => k !== 'cubo').map(([, P]) => casco(P)).filter(h => h.caras[0].length === +m[1] && h.aristas.filter(a => a.includes(0)).length === +m[2]);
    assert.equal(hay.length, 1); return hay[0][pide(q)];
  }
  if ((m = /poliedro regular conjugado del (\w+)/.exec(t))) return dual(REGULAR[m[1]]).C;
  // Idea 4
  if ((m = /forma de cubo de (\d+) cm de arista\. (?:¿Cuánto mide|Sin usar la fórmula, halla) la diagonal (de una de sus caras|del cubo)/.exec(t))) {
    const P = cubo(+m[1]), ds = P.map(x => dist(x, P[0])).filter(x => x > 1e-9).sort((x, y) => x - y);
    return m[2] === 'del cubo' ? ds[ds.length - 1] : ds.find(x => x > +m[1] + 1e-9);
  }
  if ((m = /forma de tetraedro regular de (\d+) cm de arista\. (?:¿Cuánto mide su altura|Sin usar la fórmula de la altura, halla su altura)/.exec(t))) return tetraAltura(+m[1]);
  if ((m = /La altura de un tetraedro regular mide (\d*)√(\d+) cm/.exec(t))) {
    const a = (m[1] ? +m[1] : 1) * Math.sqrt(+m[2]) / tetraAltura(1);
    return /suman las longitudes de todas sus aristas/.test(q) ? casco(REGULAR.tetraedro).A * a : a;
  }
  if ((m = /La diagonal (de una cara de un cubo|de un cubo) mide (\d*)√(\d) cm/.exec(t))) {
    const P = cubo(1), ds = P.map(x => dist(x, P[0])).filter(x => x > 1e-9).sort((x, y) => x - y), dC = ds[ds.length - 1], dF = ds.find(x => x > 1 + 1e-9);
    const a = (m[2] ? +m[2] : 1) * Math.sqrt(+m[3]) / (m[1] === 'de un cubo' ? dC : dF);
    if (/12 aristas/.test(q)) return casco(P).A * a;
    return a * (/diagonal del cubo/.test(q) ? dC : dF);
  }
  if ((m = /Una caja con forma de cubo mide (\d+) cm de arista por dentro\. ¿Cuál es el mayor número entero/.exec(t))) {
    const P = cubo(+m[1]); return Math.floor(Math.max(...P.map(x => dist(x, P[0]))) + 1e-12);
  }
  if ((m = /En un cubo de (\d+) cm de arista, ¿qué distancia hay de un vértice al centro (de una cara que lo contiene|del cubo)/.exec(t))) {
    const P = cubo(+m[1]);
    if (m[2] === 'del cubo') return dist(P[0], [0, 0, 0]);
    const h = casco(P), f = h.caras.find(c => c.includes(0)), cen = [0, 1, 2].map(k => f.reduce((s, i) => s + P[i][k], 0) / f.length);
    return dist(P[0], cen);
  }
  return NaN;
}

const grilla = (j, pred = () => true) => { const out = []; const rec = (k, v) => { if (k === j.controles.length) { if (pred(v)) out.push(v); return; } const c = j.controles[k]; if (c.opciones) { for (const o of c.opciones) rec(k + 1, Object.assign({}, v, { [c.id]: o.valor })); return; } for (let x = c.min; x <= c.max + 1e-9; x += c.paso) rec(k + 1, Object.assign({}, v, { [c.id]: +x.toFixed(4) })); }; rec(0, {}); return out; };
const inicio = j => Object.fromEntries(j.controles.map(c => [c.id, c.opciones ? (c.inicio ?? c.opciones[0].valor) : c.inicio]));

test('pasa el validador con calidad 2 simulada (200 semillas); 15 ejemplos por idea, 5 por nivel', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: TEMAS[def.unidad], semillas: 200 });
  assert.deepEqual(p, []);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const k of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === k).length, 5, `${i.id} nivel ${k}`);
  }
});

test('cuatro ideas con los ids de la propuesta; los temas del catálogo, uno por idea', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['elementos', 'euler', 'regulares', 'medidas']);
  assert.deepEqual(def.ideas.map(i => i.temas[0]), TEMAS[def.unidad]);
});

test('el casco convexo de la prueba cuenta bien los sólidos conocidos', () => {
  for (const [nom, c] of Object.entries({ tetraedro: [4, 4, 6], hexaedro: [6, 8, 12], octaedro: [8, 6, 12], dodecaedro: [12, 20, 30], icosaedro: [20, 12, 30] })) {
    const h = casco(REGULAR[nom]); assert.deepEqual([h.C, h.V, h.A], c, nom);
  }
  assert.deepEqual([casco(SOLIDO.prisma(6)).C, casco(SOLIDO.prisma(6)).V, casco(SOLIDO.prisma(6)).A], [8, 12, 18]);
  for (const k of Object.keys(MIXTO)) { const g = casco(MIXTO[k]()); assert.equal(g.C + g.V, g.A + 2, k); }
  assert.ok(tolera(anguloVertice(casco(REGULAR.octaedro)), 240));
  assert.equal(dual(REGULAR.icosaedro).C, 12);
});

test('las misiones: sin cumplir al abrir; en su grilla se cumplen solo donde dice la propuesta', () => {
  for (const i of def.ideas) assert.ok(!i.juega.mision.logrado(inicio(i.juega)), `${i.id}: cumplida al abrir`);
  const sale = id => grilla(idea(id).juega, v => idea(id).juega.mision.logrado(v)).map(v => `${v.tipo || ''}${v.n ?? ''}${v.m !== undefined ? '/' + v.m : ''}${v.a ?? ''}`);
  const uno = v => [...new Set(v)];
  // Idea 1: 6 caras y 6 vértices, la pirámide de base pentagonal (contada con el casco).
  assert.deepEqual(uno(sale('elementos')), ['piramide5']);
  const h1 = casco(SOLIDO.piramide(5)); assert.deepEqual([h1.C, h1.V], [6, 6]);
  // Idea 2: caras más vértices suman 20: prisma de 6, pirámide de 9 y bipirámide de 6.
  assert.deepEqual(uno(sale('euler')).sort(), ['bipiramide6', 'piramide9', 'prisma6']);
  for (const [f, n] of [['prisma', 6], ['piramide', 9], ['bipiramide', 6]]) { const h = casco(SOLIDO[f](n)); assert.equal(h.C + h.V, 20, f); }
  // Idea 3: hueco de 36°, tres pentágonos.
  assert.deepEqual(uno(sale('regulares')), ['5/3']);
  assert.ok(tolera(360 - 3 * angInterior(5), 36));
  // Idea 4: la arista más corta con la que la diagonal de una cara pasa de 10 cm.
  assert.deepEqual(uno(sale('medidas')), ['8']);
  const dF = a => { const P = cubo(a); return P.map(x => dist(x, P[0])).filter(x => x > a + 1e-9).sort((x, y) => x - y)[0]; };
  assert.ok(dF(8) > 10 && dF(7) < 10);
});

test('el juego no muestra lo que pide la Predice', () => {
  // Idea 1: la Predice es el prisma hexagonal; el juego llega a bases de 5 lados.
  assert.ok(Math.max(...grilla(idea('elementos').juega).map(v => v.n)) <= 5);
  // Idea 2: la Predice corta una esquina; el juego no corta nada (sus sólidos son prisma, pirámide y bipirámide).
  assert.deepEqual(idea('euler').juega.controles.find(c => c.id === 'tipo').opciones.map(o => o.valor).sort(), ['bipiramide', 'piramide', 'prisma']);
  // Idea 4: el juego mide la diagonal de una cara (nunca la del cubo) y no pasa por la arista de 10 cm con su 17,3.
  for (const v of grilla(idea('medidas').juega)) assert.ok(!/17,3|√3|1,73/.test(sinDuros(plano(idea('medidas').juega.lectura(v)))), JSON.stringify(v));
});

test('las lecturas del juego dicen una cuenta verdadera en toda la grilla (contada con el casco y medida con coordenadas)', () => {
  for (const id of ['elementos', 'euler']) for (const v of grilla(idea(id).juega)) {
    const t = sinDuros(plano(idea(id).juega.lectura(v))), h = casco(SOLIDO[v.tipo](v.n));
    if (id === 'elementos') assert.ok(t.includes(`C = ${h.C}`) && t.includes(`V = ${h.V}`) && t.includes(`A = ${h.A}`), `${id} ${JSON.stringify(v)}: ${t}`);
    else assert.ok(t.includes(`= ${h.C} + ${h.V} = ${h.C + h.V}`) && t.includes(`A = ${h.A}`), `${id} ${JSON.stringify(v)}: ${t}`);
  }
  for (const v of grilla(idea('regulares').juega)) {
    const t = sinDuros(plano(idea('regulares').juega.lectura(v))), s = v.m * angInterior(+v.n);
    assert.ok(t.includes(`= ${Math.round(s)}°`), t);
    if (s < 360 - 1e-9) assert.ok(t.includes(`hueco de ${Math.round(360 - s)}°`), t);
  }
  for (const v of grilla(idea('medidas').juega)) {
    const t = sinDuros(plano(idea('medidas').juega.lectura(v))), m = /d ≈ (\d+(?:,\d+)?) cm/.exec(t), P = cubo(v.a);
    const d = P.map(x => dist(x, P[0])).filter(x => x > v.a + 1e-9).sort((x, y) => x - y)[0];
    assert.ok(m && Math.abs(num(m[1]) - d) <= 0.051, t);
  }
});

test('las predicciones, rehechas aparte: una sola correcta, cada distractor con su código y su «si fuera»', () => {
  const corr = id => sinDuros(plano(idea(id).predice.opciones.find(o => o.correcta).texto));
  // Idea 1: la caja de bombones, prisma hexagonal.
  assert.equal(num(corr('elementos')), casco(SOLIDO.prisma(6)).A);
  // Las 13 que «se ven en el dibujo» son las aristas que el dibujo traza enteras.
  const svg = G.dibujar(idea('elementos').predice.dibujo.datos, idea('elementos').predice.dibujo.estado || {});
  const trazos = (svg.match(/<path d="M[^"]*" fill="none" stroke="currentColor"[^>]*>/g) || []).filter(p => !/dasharray/.test(p));
  assert.equal(trazos.length, 13);
  assert.ok(idea('elementos').predice.opciones.some(o => !o.correcta && num(plano(o.texto)) === 13));
  // Idea 2: el cubo con una esquina cortada.
  const h2 = casco(cortar(REGULAR.hexaedro, 0));
  assert.equal(corr('euler'), `${h2.C} caras, ${h2.V} vértices y ${h2.A} aristas`);
  // Idea 3: dos tetraedros pegados por una cara: caras iguales, vértices de 3 y de 4 caras.
  const T = REGULAR.tetraedro, cara = [0, 1, 2].map(k => T.slice(0, 3).reduce((s, p) => s + p[k], 0) / 3), D = T[3], refl = D.map((x, k) => 2 * cara[k] - x);
  const bi = casco([...T, refl]), grados = bi.P.map((_, v) => bi.aristas.filter(a => a.includes(v)).length).sort();
  assert.equal(bi.C, 6); assert.deepEqual(grados, [3, 3, 4, 4, 4]);
  assert.ok(/^No: en unos vértices se juntan 3 caras y en otros, 4/.test(corr('regulares')));
  // Idea 4: la caja de 10 cm: la diagonal del cubo pasa de 17 cm y la de una cara no.
  const P = cubo(10), ds = P.map(x => dist(x, P[0])).sort((x, y) => x - y);
  assert.ok(ds[ds.length - 1] > 17 && ds[ds.length - 2] < 17);
  assert.ok(/^Sí: de un vértice al vértice opuesto/.test(corr('medidas')));
  for (const i of def.ideas) {
    assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
    for (const o of i.predice.opciones.filter(z => !z.correcta)) assert.ok(o.error && o.siFuera, `${i.id}: ${plano(o.texto)}`);
  }
});

test('«Ahora tú»: la correcta rehecha desde el texto (400 semillas por idea); una sola correcta; ninguna a menos del 2 %; con Datos', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const a = i.ahoraTu.generar(s), t = sinDuros(plano(a.pregunta)), c = a.opciones.find(o => o.correcta);
    assert.ok(a.datos && a.datos.length, `${i.id} ${s}: sin Datos`);
    assert.ok(a.opciones.length >= 4, `${i.id} ${s}: menos de 4 opciones`);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1);
    assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, a.opciones.length, `${i.id} ${s}: opciones repetidas`);
    for (const o of a.opciones.filter(z => !z.correcta)) assert.ok(o.siFuera && o.error, `${i.id} ${s}: distractor sin siFuera o sin código`);
    if (/Solo uno de estos conteos/.test(t)) {
      // Cada conteo se prueba contra prismas, pirámides, bipirámides, torres y antiprismas: solo la correcta existe.
      const existe = o => { const [Cc, Vv, Aa] = sinDuros(plano(o.texto)).match(/\d+/g).map(Number); for (const f of Object.keys(SOLIDO)) for (let n = 3; n <= 16; n++) { const h = casco(SOLIDO[f](n)); if (h.C === Cc && h.V === Vv && h.A === Aa) return true; } return Cc + Vv === Aa + 2 && false; };
      assert.deepEqual(a.opciones.map(existe), a.opciones.map(o => !!o.correcta), `${i.id} ${s}: ${a.opciones.map(o => plano(o.texto)).join(' | ')}`);
      continue;
    }
    const x = rehacer(t);
    if (x && typeof x === 'object' && 'puede' in x) {
      const tc = sinDuros(plano(c.texto));
      assert.ok(tc.startsWith(x.puede ? 'Sí' : 'No'), `${i.id} ${s}: «${t}» → ${x.puede}, la correcta dice «${tc}»`);
      assert.ok(tc.includes(`${Math.round(x.suma)}°`), `${i.id} ${s}: la suma ${x.suma} no está en «${tc}»`);
      continue;
    }
    assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
    assert.ok(tolera(valor(c.texto), x), `${i.id} ${s}: «${t}» da ${x}, la correcta dice ${plano(c.texto)}`);
    for (const o of a.opciones.filter(z => !z.correcta)) { const v = valor(o.texto); if (Number.isFinite(v)) assert.ok(Math.abs(v - x) >= 0.02 * x - 1e-9, `${i.id} ${s}: «${plano(o.texto)}» a menos del 2 % de ${x}`); }
  }
});

test('«Así se resuelve»: la respuesta rehecha desde el enunciado (400 semillas por idea); no repite «Ahora tú»', () => {
  for (const i of def.ideas) {
    for (let s = 0; s < SEMILLAS; s++) {
      const r = i.resuelve.generar(s), t = sinDuros(plano(r.enunciado)), x = rehacer(t), resp = sinDuros(plano(r.respuesta));
      if (Array.isArray(x)) { assert.equal(resp, `${x[0]} aristas y ${x[1]} vértices`, `${i.id} ${s}`); continue; }
      if (x && typeof x === 'object') { assert.ok(resp.startsWith(x.puede ? 'Sí' : 'No') && resp.includes(`${Math.round(x.suma)}°`), `${i.id} ${s}: ${resp}`); continue; }
      assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
      assert.ok(tolera(valor(resp), x), `${i.id} ${s}: «${t}» da ${x}, la respuesta dice ${resp}`);
      assert.equal(r.pasos[0].tipo, 'pide');
    }
    const ahora = new Set(Array.from({ length: 12 }, (_, s) => sinDuros(plano(i.ahoraTu.generar(s).pregunta))));
    for (let s = 0; s < 4; s++) assert.ok(!ahora.has(sinDuros(plano(i.resuelve.generar(s).enunciado))), `${i.id} resuelve ${s} repite «Ahora tú»`);
  }
});

test('ejemplos: la respuesta rehecha desde el enunciado cuando se puede; nivel 3 con una sola alternativa que vale y la letra repartida', () => {
  let rehechos = 0;
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    let x; try { x = rehacer(sinDuros(plano(e.enunciado))); } catch (err) { x = NaN; }
    const resp = sinDuros(plano(e.respuesta));
    if (typeof x === 'number' && Number.isFinite(x) && Number.isFinite(valor(resp))) { rehechos++; assert.ok(tolera(valor(resp), x), `${i.id} ejemplo ${k + 1}: da ${x}, dice ${resp}`); }
  });
  assert.ok(rehechos >= 15, `solo ${rehechos} ejemplos rehechos`);
  // Los demás, uno por uno, con los sólidos armados aquí.
  const H = casco, sumaCaras = h => h.caras.reduce((s, f) => s + (f.length - 2) * 180, 0);
  const dC = (P, a, b) => dist(P[a], P[b]);
  const centroCara = (P, f) => [0, 1, 2].map(k => f.reduce((s, i) => s + P[i][k], 0) / f.length);
  const tetrakis = [...perms([1, 1, 1]), ...perms([1.4, 0, 0])];
  const cub3 = cubo(3), salteados = cub3.filter(p => p[0] * p[1] * p[2] > 0);
  const c6 = cubo(6), hc6 = H(c6), vec = hc6.caras.filter(f => f.includes(0)).slice(0, 2).map(f => centroCara(c6, f));
  const oct5 = escala(REGULAR.octaedro, 5 / Math.SQRT2);
  const tabla = {
    elementos: { 1: H(SOLIDO.prisma(4)).A, 2: H(SOLIDO.prisma(3)).C, 9: H(SOLIDO.prisma(4)).A - 9, 10: H(SOLIDO.prisma(7)).A - H(SOLIDO.piramide(7)).A,
      12: (() => { for (let n = 3; n < 30; n++) if (H(SOLIDO.prisma(n)).A + H(SOLIDO.piramide(n)).A === 30) return H(SOLIDO.piramide(n)).V; })(), 13: H(SOLIDO.torre(4)).A, 14: H(SOLIDO.bipiramide(5)).C },
    euler: { 1: H(SOLIDO.bipiramide(4)).A, 2: H(REGULAR.dodecaedro).V, 3: H(REGULAR.icosaedro).C, 5: H(REGULAR.octaedro).A, 6: H(MIXTO['8x3 6x4']()).V, 8: H(REGULAR.dodecaedro).V,
      9: H(cortar(SOLIDO.prisma(3), 0)).A, 10: H(REGULAR.dodecaedro).C, 11: H(MIXTO['6x4 8x6']()).V, 12: H(SOLIDO.bipiramide(3)).V, 13: sumaCaras(H(SOLIDO.prisma(5))), 14: H(tetrakis).A,
      15: (() => { for (let q = 1; q < 30; q++) if (4 + q + 9 === (4 * 3 + 4 * q) / 2 + 2) return q; })() },
    regulares: { 8: (() => { let k = 3; while ((k + 1) * angInterior(5) < 360) k++; return k; })(), 9: H(REGULAR.dodecaedro).V, 11: H(REGULAR.octaedro).C, 12: sumaCaras(H(REGULAR.dodecaedro)),
      13: H(REGULAR.icosaedro).A * 5, 14: (() => { let n = 3; while (3 * angInterior(n + 1) < 360) n++; return n; })(), 15: H(REGULAR.icosaedro).V },
    medidas: { 5: 4 * Math.SQRT2, 8: (8 / dC(cubo(1), 0, 3)) * Math.max(...cubo(1).map(q => dist(q, cubo(1)[0]))), 9: tetraAltura(6), 10: Math.max(...oct5.map(q => dist(q, oct5[0]))),
      11: (() => { const a = 6 / Math.max(...cubo(1).map(q => dist(q, cubo(1)[0]))); return a * a; })(), 14: dist(vec[0], vec[1]), 15: tetraAltura(dist(salteados[0], salteados[1])) },
  };
  // La diagonal de una cara del cubo de arista 1: entre P[0] y el vértice a √2 (se elige por su largo).
  const P1 = cubo(1), dCara1 = P1.map(q => dist(q, P1[0])).filter(x => x > 1 + 1e-9).sort((x, y) => x - y)[0];
  tabla.medidas[8] = (8 / dCara1) * Math.max(...P1.map(q => dist(q, P1[0])));
  assert.equal(H(tetrakis).C + H(tetrakis).V, H(tetrakis).A + 2);
  assert.equal(salteados.length, 4);
  for (const [id, filas] of Object.entries(tabla)) for (const [k, x] of Object.entries(filas)) {
    const r = sinDuros(plano(idea(id).ejemplos[k - 1].respuesta));
    assert.ok(Number.isFinite(x) && tolera(valor(r), x), `${id} ejemplo ${k}: da ${x}, dice ${r}`);
  }
  assert.ok(/^Sí/.test(sinDuros(plano(idea('medidas').ejemplos[6].respuesta))) && Math.max(...cubo(12).map(q => dist(q, cubo(12)[0]))) > 20);
  const e7 = sinDuros(plano(idea('euler').ejemplos[6].enunciado)); assert.ok(/10 caras, 7 vértices y 16 aristas/.test(e7) && 10 + 7 !== 16 + 2);
  const letras = [];
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.alternativas)) {
    const r = sinDuros(plano(e.respuesta));
    const vale = e.alternativas.map((a, j) => (valor(a) === valor(r) || r.startsWith(sinDuros(plano(a))) ? j : -1)).filter(j => j >= 0);
    assert.equal(vale.length, 1, `${i.id} «${e.titulo}»: ${vale.length} alternativas calzan con «${r}»`);
    letras.push('ABCDE'[vale[0]]);
  }
  assert.ok(letras.length >= 10, `${letras.length} ejemplos con alternativas`);
  for (const L of 'ABCDE') { const n = letras.filter(x => x === L).length; assert.ok(n > 0 && n / letras.length <= 0.4, `${L}: ${n} de ${letras.length}`); }
});

test('toda cuenta escrita «a op b … = c» de soluciones, pasos, ejemplos, Mira y «En el mundo» es cierta (400 semillas)', () => {
  const re = /(\d+(?:,\d+)?(?:\s*[+−·÷]\s*\d+(?:,\d+)?)+)\s*=\s*(\d+(?:,\d+)?)/g;
  const revisa = (t, donde) => {
    t = sinDuros(t).replace(/°/g, '').replace(/ (cm|m)\b/g, '');
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 2), m.index), despues = t.slice(m.index + m[0].length, m.index + m[0].length + 3);
      if (/[\w√(/·×]\s*$/.test(antes) || /^(?:[√·/,\d²]|\s*[+−·÷])/.test(despues)) continue;
      const expr = m[1].replace(/·/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2');
      const r = Function(`return ${expr};`)();
      assert.ok(Math.abs(r - num(m[2])) < 1e-9, `${donde}: «${m[0]}» es falsa (${r})`);
    }
  };
  const pasoTxt = p => `${plano(p.texto || '')} ${plano(p.ecuacion || '')}`;
  for (const i of def.ideas) {
    for (let s = 0; s < SEMILLAS; s++) {
      const c = i.ahoraTu.generar(s); revisa(pasoTxt(c.solucion), `${i.id} ahora ${s}`);
      for (const o of c.opciones) if (o.siFuera) revisa(plano(o.siFuera), `${i.id} ahora ${s} siFuera`);
      for (const p of i.resuelve.generar(s).pasos) revisa(pasoTxt(p), `${i.id} resuelve ${s}`);
    }
    i.ejemplos.forEach((e, k) => e.solucion.forEach(p => revisa(pasoTxt(p), `${i.id} ejemplo ${k + 1}`)));
    i.mira.pasos.forEach((p, k) => revisa(pasoTxt(p), `${i.id} mira ${k + 1}`));
    for (const o of i.predice.opciones) if (o.siFuera) revisa(plano(o.siFuera), `${i.id} predice`);
  }
});

test('sin texto crudo ni plurales con 1 en lo generado (400 semillas por idea)', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s);
    const t = sinDuros([plano(a.pregunta), ...a.datos.map(plano), ...a.opciones.map(o => `${plano(o.texto)} ${plano(o.siFuera || '')}`), plano(a.solucion.texto || ''), plano(a.solucion.ecuacion || ''),
      plano(r.enunciado), ...r.pasos.map(p => `${plano(p.texto || '')} ${plano(p.ecuacion || '')}`), plano(r.respuesta)].join(' '));
    assert.ok(!/undefined|NaN|Infinity|\[object|_|\^/.test(t), `${i.id} ${s}: texto crudo`);
    assert.ok(!/(^|[^\d,])1 (caras|vértices|aristas|triángulos|cuadriláteros|pentágonos|hexágonos|octógonos|lados)\b/.test(t), `${i.id} ${s}: plural con 1`);
    assert.ok(!/(^|[^\d,])1√|(una|un) [^.,]*\b(recta|recto)\b[^.,]*\b(recta|recto)\b/.test(t), `${i.id} ${s}: «1√» o adjetivo repetido`);
    assert.ok(!/un palito de anticucho recta/.test(t), `${i.id} ${s}: concordancia`);
  }
});

// Lo que se sale del lienzo (el svg no recorta): cada trazo contra su viewBox, con 2 de holgura.
function fueraDelLienzo(svg) {
  const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg), W = +vb[1], H = +vb[2], h = 2, mal = [];
  for (const d of svg.match(/ d="[^"]*"/g) || []) for (const [, x, y] of d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) if (+x < -h || +x > W + h || +y < -h || +y > H + h) mal.push(`trazo (${x}, ${y})`);
  for (const t of svg.match(/<text [^>]*>/g) || []) { const x = +/ x="(-?[\d.]+)"/.exec(t)[1], y = +/ y="(-?[\d.]+)"/.exec(t)[1]; if (x < 0 || x > W || y < 8 || y > H) mal.push(`rótulo (${x}, ${y})`); }
  return mal;
}
// Dos rótulos encimados: cajas estimadas (ancho 0,6 del tamaño por letra) que se cruzan.
function encimados(svg) {
  const cajas = [...svg.matchAll(/<text ([^>]*)>([^<]*)</g)].map(([, at, txt]) => {
    const x = +/ x="(-?[\d.]+)"/.exec(' ' + at)[1], y = +/ y="(-?[\d.]+)"/.exec(' ' + at)[1], fs = +(/font-size="([\d.]+)"/.exec(at) || [0, 14])[1], w = [...txt].length * fs * 0.55;
    const anc = (/text-anchor="(\w+)"/.exec(at) || [0, 'start'])[1], x0 = anc === 'middle' ? x - w / 2 : anc === 'end' ? x - w : x;
    return { x0, x1: x0 + w, y0: y - fs * 0.8, y1: y + fs * 0.15, txt };
  });
  const mal = [];
  for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
    const a = cajas[i], b = cajas[j];
    if (a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1) mal.push(`«${a.txt}» y «${b.txt}»`);
  }
  return mal;
}
test('todas las figuras: sin NaN, dentro del lienzo, rótulos sin encimarse; sin verde', () => {
  const figs = [];
  const toma = (f, donde, est) => { if (f && f.datos) figs.push([f.datos, donde, f.estado || est || {}]); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => toma(t.dibujo, `${i.id} lee ${k}`));
    toma(i.predice.dibujo, `${i.id} predice`); toma(i.predice.revelar, `${i.id} revelar`);
    i.mira.pasos.forEach((p, k) => figs.push([i.mira.datos, `${i.id} mira ${k}`, p.estado || {}]));
    toma(i.regla.dibujo, `${i.id} regla`); toma(i.mundo.figura, `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => toma(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 15; s++) { toma(i.resuelve.generar(s).dibujo, `${i.id} resuelve ${s}`); toma(i.ahoraTu.generar(s).dibujo, `${i.id} ahora ${s}`); }
  }
  assert.ok(figs.length > 100, `${figs.length} figuras`);
  const mal = [];
  for (const [F, donde, estado] of figs) {
    if (/"color":"(d|c-d)"/.test(JSON.stringify(F))) mal.push(`${donde}: verde en la figura`);
    const svg = G.dibujar(F, estado);
    if (/NaN|undefined|Infinity/.test(svg)) mal.push(`${donde}: NaN en el dibujo`);
    const sale = fueraDelLienzo(svg); if (sale.length) mal.push(`${donde}: se sale del lienzo: ${sale.slice(0, 2).join('; ')}`);
    const enc = encimados(svg); if (enc.length) mal.push(`${donde}: rótulos encimados: ${enc.slice(0, 2).join('; ')}`);
  }
  assert.deepEqual(mal, []);
});

test('colores de la unidad: caras naranja, vértices turquesa, aristas violeta, ángulos carmín; sin verde', () => {
  const ley = id => idea(id).juega.leyenda.map(l => JSON.stringify(l.s));
  assert.ok(ley('elementos')[0].includes('c-o') && ley('elementos')[1].includes('c-i') && ley('elementos')[2].includes('c-f'));
  assert.ok(!/"v":"c-d"|"color":"d"/.test(JSON.stringify(def.ideas.map(i => [i.juega.leyenda, i.regla]))));
});

test('la ficha del catálogo lista la práctica nueva y la escena vieja va a «Más mesas del tema»', () => {
  const u = C.unidades.find(x => x.id === def.unidad);
  assert.deepEqual(u.plantillas, ['geo-poliedros', 'solidos']);
  const pl = require('../../../plantillas/solidos/plantilla.json');
  assert.ok((pl.rehacer || []).includes(def.unidad));
  const papel = require('../../../plantillas/solidos/papel.json');
  for (const p of papel.problemas) assert.ok(Array.isArray(p.unidades) && p.unidades.length, `solidos ${p.id}: sin unidades`);
  const g = require('../../../plantillas/geo-poliedros/generador.js');
  assert.deepEqual(Object.keys(g.TIPOS_POR_IDEA), def.ideas.map(i => i.id));
});

test('notación: la tabla de letras de la propuesta; ningún resuelto nombra una alternativa por su letra', () => {
  assert.deepEqual(Object.keys(def.letras).sort(), ['A', 'C', 'D', 'V', 'a', 'd', 'h', 'm', 'n'].sort());
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.alternativas)) {
    const t = sinDuros(e.solucion.map(p => plano(p.texto || '')).join(' ') + ' ' + plano(e.respuesta));
    assert.ok(!/\*\*[A-E]\*\*|(^|[^\w])[A-E]\) /.test(t), `${i.id} «${e.titulo}»: nombra una alternativa por su letra`);
  }
});

// ---------- Correcciones del auditor y del lector en frío (10 dic 2026; rutinas/auditoria y rutinas/frio) ----------
// Cada prueba falla con la versión anterior a la auditoría.
const enPantalla = d => { const g = G.geometria(d), pos = {}; for (const p of d.puntos) pos[p.id] = g.S([p.x, p.y, p.z]); return { g, pos }; };
const distSeg = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy))); return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy); };

test('medidas: la diagonal del cubo cruza por dentro (ningún vértice del cubo cerca de ella) y su rótulo no pisa una arista', () => {
  const figs = [idea('medidas').mira.datos, idea('medidas').regla.dibujo.datos, idea('medidas').predice.revelar.datos, idea('medidas').ejemplos[1].figura.datos];
  for (const d of figs) {
    const { g, pos } = enPantalla(d), D = d.segmentos.find(s => s.color === 'f' && s.discontinua && /^(K?)P\d$/.test(s.de));
    const pre = D.de.startsWith('K') ? 'K' : '', A = pos[D.de], B = pos[D.a], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const otros = Object.keys(pos).filter(k => new RegExp(`^${pre}P[0-7]$`).test(k) && k !== D.de && k !== D.a);
    assert.equal(otros.length, 6);
    for (const k of otros) assert.ok(distSeg(pos[k], A, B) > 0.15 * L, `${d.alt.slice(0, 30)}: el vértice ${k} queda sobre la diagonal del cubo`);
    // El rótulo corto de D (una letra o «?») lejos de las aristas que se ven.
    const r = d.rotulos.find(x => x.color === 'f' && x.texto.length <= 2 && (x.hasta === undefined || x.hasta >= 2));
    if (!r) continue;
    const q = g.S([r.x, r.y, r.z]);
    const caras = d.solidos[0].caras;
    for (const c of caras) c.forEach((a, m) => { const b = c[(m + 1) % c.length]; assert.ok(distSeg(q, pos[a], pos[b]) > 7, `${d.alt.slice(0, 30)}: el rótulo «${r.texto}» pisa la arista ${a}–${b}`); });
  }
});

test('medidas: el tetraedro se ve como sólido (dos caras a la vista, ninguna de canto), en la regla, en Mira y en los ejemplos', () => {
  const area = q => Math.abs(q.reduce((s, p, k) => { const r = q[(k + 1) % q.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0)) / 2;
  const revisa = (d, sol, nombre) => {
    const { pos } = enPantalla(d), A = sol.caras.map(c => area(c.map(i => pos[i])));
    assert.ok(A.length >= 2 && Math.min(...A) > 0.2 * Math.max(...A), `${nombre}: el tetraedro se ve como un triángulo plano (caras de ${A.map(x => x.toFixed(0)).join(', ')})`);
  };
  const regla = idea('medidas').regla.dibujo.datos, mira = idea('medidas').mira.datos;
  revisa(regla, regla.solidos.find(s => s.caras.some(c => c[0].startsWith('T'))), 'regla');
  revisa(mira, mira.solidos.find(s => s.desde === 5), 'Mira');
  for (const k of [2, 8]) { const d = idea('medidas').ejemplos[k].figura.datos; revisa(d, d.solidos[0], `ejemplo ${k + 1}`); }
});

test('elementos: en Mira y la regla, las aristas de atrás van con línea discontinua también en violeta', () => {
  const segs = idea('elementos').mira.datos.segmentos.filter(s => s.color === 'f');
  assert.equal(segs.length, 18);
  assert.equal(segs.filter(s => s.discontinua).length, 5); // 13 se ven con la caja cerrada (la Predice)
});

test('dibujos que pedía el lector: el balón de «En el mundo», el cubo con puntas y los centros de dos caras vecinas', () => {
  const b = idea('euler').mundo.figura;
  assert.ok(b && b.datos.regiones.length >= 3, 'el balón no tiene dibujo o no muestra pentágonos');
  assert.ok(idea('euler').ejemplos[13].figura, 'el cubo con puntas sin figura');
  const e = idea('medidas').ejemplos[13];
  assert.ok(e.figura, 'los centros de caras vecinas sin figura');
  assert.ok(e.datos.some(x => /perpendiculares/.test(x)) && /perpendiculares/.test(plano(e.solucion[0].texto)), 'no dice por qué el ángulo es recto');
  assert.ok(!/la tapa entera/.test(idea('euler').ejemplos[13].enunciado));
});

test('regulares: el hueco se rotula, las piezas son iguales; el dodecaedro y el icosaedro de la regla sin aristas de atrás', () => {
  const j = idea('regulares').juega, v0 = Object.fromEntries(j.controles.map(c => [c.id, c.opciones ? c.opciones[0].valor : c.inicio])), d = j.dibujo(v0).datos;
  assert.equal(new Set(d.escena.caras.map(r => `${r.color}|${r.opacidad}`)).size, 1, 'una pieza más clara parece un hueco');
  assert.ok(d.escena.rotulos.some(r => r.texto === 'hueco'));
  const regla = idea('regulares').regla.dibujo.datos;
  assert.ok(regla.solidos[3].caras.length < 12 && regla.solidos[4].caras.length < 20, 'dodecaedro e icosaedro con todas sus caras: enredados');
});

test('Datos que no regalan y objetos creíbles', () => {
  const r3 = idea('regulares').ejemplos[2];
  assert.ok(!r3.datos.some(x => /cuadrad/.test(x)), 'los Datos dicen cuál tiene caras cuadradas');
  assert.ok(!idea('medidas').ejemplos[7].datos.some(x => /8√2/.test(x)), 'la racionalización viene hecha');
  for (const i of [idea('elementos'), idea('medidas')]) for (let s = 0; s < 200; s++) for (const c of [i.ahoraTu.generar(s), i.resuelve.generar(s)])
    assert.ok(!/frasco|pecera|florero/.test(plano(c.pregunta || c.enunciado)), `${i.id} ${s}: objeto poco creíble`);
  assert.ok(!/16,9/.test(plano(idea('medidas').ejemplos[6].solucion.map(p => p.texto).join(' '))), '12√2 ≈ 16,97 se redondea a 17');
  assert.ok(!/olvidar el 2/.test(plano(idea('elementos').ejemplos[10].solucion.map(p => p.texto).join(' '))));
  // 12 caras y 30 aristas no obligan a que sea el dodecaedro regular (hay otros con 20 vértices).
  assert.ok(!/es el dodecaedro/.test(require('../../../plantillas/solidos/papel.json').problemas.find(p => p.id === 'p9').respuesta));
});

test('«En el mundo»: sin datos que no se pudieron comprobar', () => {
  const t = def.ideas.map(i => i.mundo.parrafos.join(' ') + ' ' + i.mundo.fuente).join(' ');
  assert.ok(!/capas planas|talladores cuentan|noviembre de 1952|pesaban mucho más|NBK|a mano/.test(t));
});

// ---------- Los juegos en 3D (Mesa v1, 15 dic 2026) ----------
// El respaldo plano de cada juego: sin NaN, dentro del lienzo y sin verde, en toda la grilla. Los números del respaldo
// pueden caer cerca unos de otros (en vivo se separan al girar); por eso aquí no se revisa que no se encimen.
test('juegos en 3D: todos con geo-poliedro-3d; el respaldo plano sano en toda la grilla, sin verde', () => {
  const mal = [];
  for (const i of def.ideas) {
    assert.equal(i.juega.pieza, 'geo-poliedro-3d', i.id);
    for (const v of grilla(i.juega)) {
      const d = i.juega.dibujo(v), svg = P3.dibujar(d.datos, d.estado || {}), donde = `${i.id} ${JSON.stringify(v)}`;
      if ((d.pieza || i.juega.pieza) !== 'geo-poliedro-3d') mal.push(`${donde}: otra pieza`);
      if (/NaN|undefined|Infinity/.test(svg)) mal.push(`${donde}: NaN`);
      if (/c-d/.test(svg) || /"color":"(d|c-d)"/.test(JSON.stringify(d.datos))) mal.push(`${donde}: verde`);
      for (const [, x, y] of svg.matchAll(/(?:cx|x1|x2|x)="(-?[\d.]+)" (?:cy|y1|y2|y)="(-?[\d.]+)"/g)) if (+x < 0 || +x > 320 || +y < 0 || +y > 260) mal.push(`${donde}: sale (${x}, ${y})`);
      for (const [, pts] of svg.matchAll(/points="([^"]*)"/g)) for (const q of pts.split(' ')) { const [x, y] = q.split(',').map(Number); if (x < 0 || x > 320 || y < 0 || y > 260) mal.push(`${donde}: cara sale`); }
      if (P3.alt(d.datos).length < 40) mal.push(`${donde}: alt corto`);
    }
  }
  assert.deepEqual(mal.slice(0, 5), []);
  for (const m of def.laboratorio.filter(x => x.pieza === 'geo-poliedro-3d')) for (const v of grilla(m)) assert.ok(!/NaN/.test(P3.dibujar(m.dibujo(v).datos)), m.id);
});

test('elementos en 3D: lo que se cuenta va en su color, numerado del 1 al total contado con el casco; abrir no cambia la cuenta', () => {
  const j = idea('elementos').juega, color = { C: 'c-o', V: 'c-i', A: 'c-f' };
  for (const v of grilla(j)) {
    const d = j.dibujo(v).datos, e = P3.escena(d), h = casco(SOLIDO[v.tipo](v.n)), total = h[v.ver];
    const nums = e.rotulos.map(r => +r.texto);
    assert.ok(e.rotulos.every(r => r.color === color[v.ver]), JSON.stringify(v));
    assert.deepEqual([...new Set(nums)].sort((a, b) => a - b), Array.from({ length: total }, (_, k) => k + 1), JSON.stringify(v));
    if (v.abrir === 0) assert.equal(nums.length, total, `${JSON.stringify(v)}: cerrado, cada uno una vez`);
    const c = S3.conteo(S3.familia(v.tipo, v.n));
    assert.deepEqual([c.C, c.V, c.A], [h.C, h.V, h.A]);
    assert.match(P3.alt(d), new RegExp(`${h.C} caras, ${h.V} vértices y ${h.A} aristas`));
  }
  // Abierto del todo, el desarrollo queda plano: todos sus puntos a una misma altura.
  const plano0 = P3.escena(j.dibujo({ tipo: 'prisma', n: 5, ver: 'C', abrir: 100 }).datos).caras.flatMap(c => c.p.map(p => p[1]));
  assert.ok(Math.max(...plano0) - Math.min(...plano0) < 1e-6);
});

test('euler en 3D: el mismo sólido que cuenta la lectura, de pie y armado', () => {
  const j = idea('euler').juega;
  for (const v of grilla(j)) {
    const d = j.dibujo(v).datos, h = casco(SOLIDO[v.tipo](v.n));
    assert.equal(d.t, undefined, 'armado, sin abrir');
    assert.match(P3.alt(d), new RegExp(`${h.C} caras, ${h.V} vértices y ${h.A} aristas\\. ${h.C} \\+ ${h.V} = ${h.A} \\+ 2`), JSON.stringify(v));
  }
  // La bipirámide queda de pie: una punta arriba y otra abajo, sobre el eje.
  const e = P3.escena(j.dibujo({ tipo: 'bipiramide', n: 6, ver: 'V' }).datos), ys = e.puntos.map(p => p.p[1]);
  assert.ok(e.puntos.some(p => Math.abs(p.p[0]) < 1e-9 && Math.abs(p.p[2]) < 1e-9 && p.p[1] === Math.max(...ys)));
});

test('regulares en 3D: las piezas son polígonos regulares iguales; doblar cierra el hueco solo en los cinco y muestra su sólido', () => {
  const j = idea('regulares').juega, solidos = new Set();
  for (const v of grilla(j)) {
    const e = j.dibujo(v).datos.escena, n = +v.n, piezas = e.caras.filter(c => c.color === 'c-o');
    assert.equal(piezas.length, v.m, JSON.stringify(v));
    const lado = dist(piezas[0].p[0], piezas[0].p[1]);
    for (const c of piezas) { assert.equal(c.p.length, n); c.p.forEach((p, k) => assert.ok(Math.abs(dist(p, c.p[(k + 1) % n]) - lado) < 1e-9, 'lados iguales')); }
    // Las piezas se cuentan con números del 1 a m, en turquesa (la m de la leyenda).
    assert.deepEqual(e.rotulos.filter(r => r.color === 'c-i').map(r => +r.texto), Array.from({ length: v.m }, (_, k) => k + 1));
    // Los dos bordes del hueco van en carmín.
    assert.equal(e.aristas.filter(a => a.color === 'c-h').length, 2);
    const s = v.m * angInterior(n), nombre = e.rotulos.find(r => !r.color);
    if (v.doblar === 100 && s < 360 - 1e-9) {
      assert.ok(nombre, `${JSON.stringify(v)}: sin el nombre del sólido`);
      solidos.add(nombre.texto);
      // Cerrado: los dos bordes del hueco se juntan en uno.
      const [a, b] = e.aristas.filter(x => x.color === 'c-h');
      assert.ok(dist(a.de, b.de) < 1e-9 && dist(a.a, b.a) < 1e-9 || dist(a.de, b.a) < 1e-9 && dist(a.a, b.de) < 1e-9, `${JSON.stringify(v)}: el hueco no cierra`);
      // El sólido tenue completa las caras que cuenta el casco del regular de la prueba.
      const nom = { 'hexaedro o cubo': 'hexaedro' }[nombre.texto] || nombre.texto;
      assert.equal(e.caras.length, casco(REGULAR[nom]).C, nom);
    } else assert.ok(!nombre, `${JSON.stringify(v)}: un sólido que no se cierra`);
  }
  assert.deepEqual([...solidos].sort(), ['dodecaedro', 'hexaedro o cubo', 'icosaedro', 'octaedro', 'tetraedro']);
});

test('medidas en 3D: la varilla mide la diagonal de una cara (a√2 en la escala de la caja); nada cruza la caja por dentro', () => {
  const j = idea('medidas').juega;
  for (const v of grilla(j)) {
    const e = j.dibujo(v).datos.escena, ar = e.aristas.filter(x => x.color === 'c-o'), d = e.aristas.filter(x => x.color === 'c-i');
    assert.equal(ar.length, 2); assert.equal(d.length, 1);
    const L = dist(ar[0].de, ar[0].a);
    assert.ok(Math.abs(dist(ar[1].de, ar[1].a) - L) < 1e-9);
    assert.ok(Math.abs(dist(d[0].de, d[0].a) - L * Math.SQRT2) < 1e-9, 'la varilla no es a√2');
    // Ningún trazo más largo que la diagonal de una cara (la del cubo es de la Predice).
    for (const x of e.aristas) assert.ok(dist(x.de, x.a) <= L * Math.SQRT2 + 1e-9);
    // La caja crece con la arista.
    assert.ok(Math.abs(L / v.a - dist(j.dibujo({ a: 6 }).datos.escena.aristas.find(x => x.color === 'c-o').de, j.dibujo({ a: 6 }).datos.escena.aristas.find(x => x.color === 'c-o').a) / 6) < 1e-9);
  }
});
