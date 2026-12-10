// Pruebas de «Poliedros» (práctica de geometria.poliedros, etapa 17): casos.json (calculados aparte, con un script de
// Python que no usa el generador), y un recálculo independiente que lee el enunciado, arma el sólido con coordenadas,
// halla sus caras con un casco convexo hecho aquí (planos por tres vértices que dejan a todos de un lado) y cuenta;
// las longitudes se miden entre puntos y los ángulos de un vértice se suman con vectores. Además: fugas, tipos por idea,
// una sola correcta, el recuadro «Datos», igualdades escritas y la explicación de cada distractor con su valor.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const palabras = x => sinDuros(plano(x)).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const num = s => +String(s).replace(/ /g, '').replace(',', '.');
const numeros = t => (sinDuros(t).match(/\d+(?:,\d+)?/g) || []).map(num);

// ---------- Geometría de 3D, sin el generador ni nucleo/ ----------
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// Caras de un sólido convexo: cada plano por tres vértices que deja a todos de un mismo lado; la cara es el conjunto
// de vértices sobre ese plano. Aristas: pares de vértices que comparten dos caras.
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
  const C = [...caras.values()], aristas = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (C.filter(f => f.includes(i) && f.includes(j)).length === 2) aristas.push([i, j]);
  return { P, caras: C, aristas, C: C.length, V: P.length, A: aristas.length };
}
const poligono = (n, r = 1, z = 0, giro = 0) => Array.from({ length: n }, (_, k) => [r * Math.cos(2 * Math.PI * k / n + giro), r * Math.sin(2 * Math.PI * k / n + giro), z]);
const SOLIDO = {
  prisma: n => [...poligono(n), ...poligono(n, 1, 1)],
  piramide: n => [...poligono(n), [0, 0, 1]],
  bipiramide: n => [...poligono(n), [0, 0, 1], [0, 0, -1]],
  torre: n => [...poligono(n), ...poligono(n, 1, 1), [0, 0, 1.7]],
  antiprisma: n => [...poligono(n), ...poligono(n, 1, 0.8, Math.PI / n)],
};
// Permutaciones de coordenadas con todos los signos (y solo las pares o las de signos pares, cuando se pide).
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
const F = (1 + Math.sqrt(5)) / 2;
const REGULAR = {
  tetraedro: perms([1, 1, 1], { pares: true, signosPares: true }),
  hexaedro: perms([1, 1, 1]),
  octaedro: perms([1, 0, 0]),
  icosaedro: perms([0, 1, F], { pares: true }),
  dodecaedro: [...perms([1, 1, 1]), ...perms([0, 1 / F, F], { pares: true })],
};
// Sólidos de caras mixtas, por su lista de caras «k p» (k caras de p lados).
const MIXTO = {
  '8x3 6x4': () => perms([1, 1, 0]),                                   // cuboctaedro
  '4x3 4x6': () => perms([3, 1, 1], { signosPares: true }),            // tetraedro truncado
  '6x4 8x6': () => perms([0, 1, 2]),                                   // octaedro truncado
  '8x3 6x8': () => perms([Math.SQRT2 - 1, 1, 1]),                      // cubo truncado
  '20x3 12x5': () => [...perms([0, 0, F]), ...perms([0.5, F / 2, F * F / 2], { pares: true })], // icosidodecaedro
  '8x3 18x4': () => perms([1, 1, 1 + Math.SQRT2]),                     // rombicuboctaedro
};
function solidoMixto(cs) {
  const clave = cs.map(([k, p]) => `${k}x${p}`).join(' ');
  if (MIXTO[clave]) return MIXTO[clave]();
  const [[k1, p1], [k2, p2]] = cs;
  if (k1 === 2 && p2 === 3 && k2 === 2 * p1) return SOLIDO.antiprisma(p1);
  if (k1 === 2 && p2 === 4 && k2 === p1) return SOLIDO.prisma(p1);
  if (k1 === 1 && p2 === 3 && k2 === p1) return SOLIDO.piramide(p1);
  throw new Error(`sin sólido para ${clave}`);
}
// Composición de caras de un casco: «k x p» ordenado como en el enunciado.
const composicion = h => { const m = new Map(); for (const f of h.caras) m.set(f.length, (m.get(f.length) || 0) + 1); return m; };
// Suma de los ángulos de las caras en el vértice 0.
function anguloVertice(h, v = 0) {
  let s = 0;
  for (const f of h.caras) {
    if (!f.includes(v)) continue;
    const vec = h.aristas.filter(([i, j]) => (i === v || j === v) && f.includes(i) && f.includes(j)).map(([i, j]) => resta(h.P[i === v ? j : i], h.P[v]));
    assert.equal(vec.length, 2);
    s += Math.acos(pto(vec[0], vec[1]) / Math.hypot(...vec[0]) / Math.hypot(...vec[1])) * 180 / Math.PI;
  }
  return s;
}
const escala = (P, k) => P.map(p => p.map(x => x * k));
const NOMBRES = { caras: 'C', vértices: 'V', aristas: 'A' };
const pide = t => NOMBRES[t.match(/¿Cuánt[oa]s (caras|vértices|aristas)/i)[1]];
const LADOS = { triángulos: 3, cuadriláteros: 4, pentágonos: 5, hexágonos: 6, octógonos: 8, triángulo: 3, cuadrilátero: 4, pentágono: 5, hexágono: 6, octógono: 8 };
const BASE = { triangular: 3, cuadrada: 4, pentagonal: 5, hexagonal: 6 };
const baseDe = t => { const m = t.match(/de base (\w+)/); if (m) return BASE[m[1]]; return +t.match(/con base de (\d+) lados/)[1]; };

// ---------- Camino independiente: desde el enunciado ----------
function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), tipo = p._datos.tipo, N = numeros(t);
  switch (tipo) {
    case 'contar': return casco(SOLIDO[/prisma/.test(t) ? 'prisma' : 'piramide'](baseDe(t)))[pide(t)];
    case 'inverso': {
      const fam = /Un prisma/.test(t) ? 'prisma' : 'piramide', dato = NOMBRES[t.match(/tiene \d+ (caras|vértices|aristas)/)[1]];
      const ns = []; for (let n = 3; n <= 20; n++) if (casco(SOLIDO[fam](n))[dato] === N[0]) ns.push(n);
      assert.equal(ns.length, 1, `inverso: bases posibles ${ns}`);
      return casco(SOLIDO[fam](ns[0]))[pide(t)];
    }
    case 'pegados': return casco(SOLIDO[/dos pirámides/.test(t) ? 'bipiramide' : 'torre'](baseDe(t)))[pide(t)];
    case 'falta': {
      const dados = [...t.matchAll(/(\d+) (caras|vértices|aristas)/g)].map(m => [NOMBRES[m[2]], +m[1]]);
      const hay = [];
      for (const fam of ['prisma', 'piramide', 'bipiramide', 'torre']) for (let n = 3; n <= 14; n++) {
        const h = casco(SOLIDO[fam](n));
        if (dados.every(([e, x]) => h[e] === x)) hay.push(h[pide(t)]);
      }
      assert.ok(hay.length && new Set(hay).size === 1, `falta: ${hay}`);
      return hay[0];
    }
    case 'lados': case 'vertices': {
      const cs = [...t.matchAll(/(\d+) (triángulos?|cuadriláteros?|pentágonos?|hexágonos?|octógonos?)/g)].map(m => [+m[1], LADOS[m[2]]]);
      const h = casco(solidoMixto(cs)), comp = composicion(h);
      for (const [k, q] of cs) assert.equal(comp.get(q), k, `${tipo}: el sólido armado no tiene ${k} caras de ${q} lados`);
      return h[pide(t)];
    }
    case 'nombre': return casco(REGULAR[t.match(/forma de (\w+) regular/)[1]])[pide(t)];
    case 'hueco': return 360 - anguloVertice(casco(REGULAR[t.match(/de un (\w+) regular/)[1]]));
    case 'nm': {
      const [n, m] = N, hay = Object.values(REGULAR).map(casco).filter(h => h.caras[0].length === n && h.aristas.filter(a => a.includes(0)).length === m);
      assert.equal(hay.length, 1);
      return hay[0][pide(t)];
    }
    case 'diag': {
      const a = N[0], P = escala(REGULAR.hexaedro, a / 2), v0 = P[0];
      const ds = P.map(q => dist(q, v0)).filter(x => x > 1e-9).sort((x, y) => x - y);
      return /diagonal del cubo/.test(t) ? ds[ds.length - 1] : ds.find(x => x > a + 1e-9);
    }
    case 'tetra': {
      const altura = a => { const P = escala(REGULAR.tetraedro, a / (2 * Math.SQRT2)), [A, B, C, D] = P, nrm = cruz(resta(B, A), resta(C, A)); return Math.abs(pto(nrm, resta(D, A))) / Math.hypot(...nrm); };
      if (/¿Cuánto mide su altura/.test(t)) return altura(N[0]);
      const m = t.match(/mide (\d*)√(\d+) cm/), h = (m[1] ? +m[1] : 1) * Math.sqrt(+m[2]); // «k√6»: la altura dada
      return h / altura(1);
    }
    case 'inversa': {
      const m = t.match(/mide (\d*)√(\d) cm/), dato = (m[1] ? +m[1] : 1) * Math.sqrt(+m[2]);
      const P1 = REGULAR.hexaedro.map(q => q.map(x => x / 2)), lejos = P1.map(q => dist(q, P1[0])).sort((x, y) => x - y);
      const dCara1 = lejos.find(x => x > 1 + 1e-9), dCubo1 = lejos[lejos.length - 1];
      const a = dato / (/diagonal de un cubo/.test(t) ? dCubo1 : dCara1);
      if (/12 aristas/.test(t)) return casco(P1).aristas.length * a;
      return a * (/diagonal del cubo\?/.test(t) ? dCubo1 : dCara1);
    }
    default: throw new Error(`tipo sin recálculo: ${tipo}`);
  }
}
const cerca = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));

probarGenerador(gen, { recalcular: p => { const r = recalcular(p); return cerca(r, p.respuesta.valor) ? p.respuesta.valor : r; } });
probarFugas(gen);

test('el casco convexo de la prueba cuenta bien los sólidos conocidos', () => {
  for (const [nom, c] of Object.entries({ tetraedro: [4, 4, 6], hexaedro: [6, 8, 12], octaedro: [8, 6, 12], dodecaedro: [12, 20, 30], icosaedro: [20, 12, 30] })) {
    const h = casco(REGULAR[nom]); assert.deepEqual([h.C, h.V, h.A], c, nom);
  }
  const h = casco(SOLIDO.prisma(6)); assert.deepEqual([h.C, h.V, h.A], [8, 12, 18]);
  for (const k of Object.keys(MIXTO)) { const g = casco(MIXTO[k]()); assert.equal(g.C + g.V, g.A + 2, k); }
});

test('tipos por idea: las cuatro ideas de la teoría, todos los tipos generan y caen en su idea; niveles 1 a 3', () => {
  const teoria = require('../../contenido/teoria/geometria/poliedros.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id), 'las mismas ideas que la teoría');
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    const niveles = tipos.map(tp => gen.generar('n', { tipo: tp })._datos.nivel);
    assert.deepEqual(niveles, [1, 2, 3], idea);
  }
});

test('casos.json: cada caso da el enunciado, el valor y el texto esperados (calculados aparte)', () => {
  assert.equal(casos.casos.length, gen.TIPOS.length);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), c.enunciado);
    assert.ok(Math.abs(p.respuesta.valor - c.esperado.valor) <= casos.tolerancia, `${c.opciones.tipo}: ${p.respuesta.valor}`);
    assert.equal(sinDuros(p.alternativas.find(a => a.correcta).texto), c.esperado.texto);
  }
});

test('una sola correcta, ninguna a menos del 2 %, sin repetidas y la respuesta rehecha desde el texto: 300 semillas por tipo', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`t${s}`, { tipo }), r = recalcular(p);
    assert.ok(cerca(r, p.respuesta.valor), `${tipo} ${s}: ${r} contra ${p.respuesta.valor}`);
    assert.equal(p.alternativas.filter(a => cerca(a.valor, r)).length, 1, `${tipo} ${s}: más de una alternativa vale ${r}`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(Math.abs(a.valor - r) >= 0.019 * r, `${tipo} ${s}: ${a.texto} a menos del 2 %`);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${tipo} ${s}: alternativas repetidas`);
    assert.ok(p.alternativas.length >= 4, `${tipo} ${s}: menos de 4 alternativas`);
    for (const a of p.alternativas) assert.ok(a.valor > 0, `${tipo} ${s}: «${a.texto}» no es positivo`);
  }
});

test('cada distractor: su texto es su valor y su explicación nombra ese valor (300 semillas por tipo)', () => {
  const comoTexto = x => (Number.isInteger(x) ? String(x) : null);
  for (const tipo of gen.TIPOS) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`d${s}`, { tipo });
    for (const a of p.alternativas) {
      if (a.correcta) continue;
      assert.ok(a.error && a.error.explicacion && a.error.id, `${tipo} ${s}: «${a.texto}» sin error`);
      const ex = sinDuros(a.error.explicacion), tx = sinDuros(a.texto).replace(/ cm$|°$/, '');
      // La explicación que cuenta el error («18 son…», «8√3 cm es…») empieza por el valor de su alternativa, o dice
      // por qué ese valor no es (las que no lo repiten: «Las dos diagonales no miden lo mismo…»).
      if (/^\d/.test(ex)) assert.ok(ex.startsWith(tx) || ex.startsWith(comoTexto(a.valor) || '∅'), `${tipo} ${s}: «${a.texto}» explicado como «${ex.slice(0, 40)}»`);
      // Texto y valor dicen lo mismo.
      const m = tx.match(/^(\d+(?:,\d+)?)?(?:√(\d))?$/);
      assert.ok(m, `${tipo} ${s}: texto raro «${a.texto}»`);
      const val = (m[1] ? num(m[1]) : 1) * (m[2] ? Math.sqrt(+m[2]) : 1);
      assert.ok(Math.abs(val - a.valor) < 0.006 * Math.max(1, a.valor), `${tipo} ${s}: «${a.texto}» no es ${a.valor}`);
    }
  }
});

test('el recuadro «Datos»: lista de líneas cortas, sin la respuesta y sin consejos (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length, `semilla ${s}: sin datos`);
    const c = sinDuros(p.alternativas.find(a => a.correcta).texto);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 30, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      assert.ok(!sinDuros(d).includes(`= ${c}`), `semilla ${s}: el dato trae la respuesta «${c}»`);
    }
  }
});

test('igualdades escritas: toda cuenta «a op b … = c» de la solución y de las explicaciones es cierta (400 semillas)', () => {
  const re = /(\d+(?:,\d+)?(?:\s*[+−·÷]\s*\d+(?:,\d+)?)+)\s*=\s*(\d+(?:,\d+)?)/g;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    const t = sinDuros([p.solucion.map(plano).join(' '), ...p.alternativas.map(a => (a.error ? a.error.explicacion : ''))].join(' | ')).replace(/°/g, '');
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 2), m.index), despues = t.slice(m.index + m[0].length, m.index + m[0].length + 1);
      if (/[\w√(/·]\s*$/.test(antes) || /^[√·/,\d]/.test(despues)) continue;
      const expr = m[1].replace(/·/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2');
      const r = Function(`return ${expr};`)();
      assert.ok(Math.abs(r - num(m[2])) < 1e-9, `semilla ${s}: «${m[0]}» es falsa (${r})`);
    }
  }
});

test('sin texto crudo: nada de «undefined», «NaN», «_», «^», «1 caras» ni «1√» (300 semillas por tipo)', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`c${s}`, { tipo });
    const t = sinDuros([plano(p.enunciado), plano(p.pregunta), ...p.datos, ...p.solucion.map(plano), ...p.alternativas.map(a => a.texto + ' ' + (a.error ? a.error.explicacion : ''))].join(' '));
    assert.ok(!/undefined|NaN|Infinity|\[object|_|\^/.test(t), `${tipo} ${s}: «${t}»`);
    assert.ok(!/(^|[^\d,])1 (caras|vértices|aristas|triángulos|cuadriláteros|pentágonos|hexágonos|octógonos)\b/.test(t), `${tipo} ${s}: plural con 1`);
    assert.ok(!/(^|[^\d,])1√/.test(t), `${tipo} ${s}: «1√»`);
  }
});
