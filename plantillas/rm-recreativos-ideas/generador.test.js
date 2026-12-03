// Pruebas del generador rm-recreativos-ideas: casos.json (verificados aparte, scratchpad e13/rm/casos.js), los tipos por
// idea, los Datos de cada tipo y un recálculo independiente en 200 problemas por idea. El recálculo no usa las cuentas del
// generador: lee el texto que ve el alumno y busca la respuesta a fuerza bruta (fichas una por una, el dado girado de
// verdad, cerillas probando todas las maneras de quitar).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const re = (t, r) => { const m = t.match(new RegExp(r)); assert.ok(m, `${r} en «${t}»`); return m.slice(1).map(Number); };
const unoA = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const fichas = n => unoA(0, n).flatMap(a => unoA(a, n).map(b => [a, b]));

// Un dado como cubo: cada cara es un vector normal; girar es rotar los vectores. Caras: arriba (0,0,1), frente (0,-1,0),
// derecha (1,0,0). El dado común tiene 1 arriba, 2 al frente, 4 a la derecha (y sus opuestas suman 7).
const N = { arriba: [0, 0, 1], abajo: [0, 0, -1], frente: [0, -1, 0], atras: [0, 1, 0], izq: [-1, 0, 0], der: [1, 0, 0] };
const igual = (a, b) => a.every((x, i) => x === b[i]);
const lugar = v => Object.keys(N).find(k => igual(N[k], v));
const base = () => ({ 1: N.arriba, 6: N.abajo, 2: N.frente, 5: N.atras, 3: N.izq, 4: N.der });
const rotX = ([x, y, z]) => [x, -z, y], rotY = ([x, y, z]) => [z, y, -x], rotZ = ([x, y, z]) => [-y, x, z];
const girar = (d, r) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, r(v)]));
const POS = (() => { const vis = new Map(), q = [base()]; while (q.length) { const d = q.pop(), k = JSON.stringify(d); if (vis.has(k)) continue; vis.set(k, d); for (const r of [rotX, rotY, rotZ]) q.push(girar(d, r)); } return [...vis.values()]; })();
const cara = (d, l) => +Object.keys(d).find(k => lugar(d[k]) === l);
const conCaras = q => POS.filter(d => Object.entries(q).every(([l, v]) => cara(d, l) === v));
// Volcar a la derecha: gira -90° alrededor del eje y (la cara de arriba pasa a la derecha); al fondo: alrededor de x.
const volcar = (d, m) => girar(d, m === 'der' ? ([x, y, z]) => [z, y, -x] : ([x, y, z]) => [x, z, -y]);

// Cerillas: lo mínimo que se quita para que no quede ningún cuadrado (todas las maneras de quitar k, para k = 0, 1, 2…).
function grilla(f, c) {
  const ids = [];
  for (let i = 0; i <= f; i++) for (let j = 0; j < c; j++) ids.push(`h${i}-${j}`);
  for (let i = 0; i < f; i++) for (let j = 0; j <= c; j++) ids.push(`v${i}-${j}`);
  const cu = [];
  for (let l = 1; l <= Math.min(f, c); l++) for (let i = 0; i + l <= f; i++) for (let j = 0; j + l <= c; j++) {
    const s = []; for (let t = 0; t < l; t++) s.push(`h${i}-${j + t}`, `h${i + l}-${j + t}`, `v${i + t}-${j}`, `v${i + t}-${j + l}`); cu.push(s);
  }
  return { ids, cu };
}
function minQuitar(f, c) {
  const { ids, cu } = grilla(f, c), idx = new Map(ids.map((x, i) => [x, i])), mascaras = cu.map(s => s.map(x => idx.get(x)));
  for (let k = 0; k <= ids.length; k++) {
    const q = new Uint8Array(ids.length);
    const rec = (s, r) => {
      if (!r) return mascaras.every(m => m.some(i => q[i]));
      for (let i = s; i <= ids.length - r; i++) { q[i] = 1; if (rec(i + 1, r - 1)) return true; q[i] = 0; }
      return false;
    };
    if (rec(0, k)) return k;
  }
}

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), tipo = p._datos.tipo;
  switch (tipo) {
    case 'fichas': { const [n] = re(t, 'doble (\\d+):'); return fichas(n).length; }
    case 'con-numero': { const [n] = re(t, 'doble (\\d+)\\.'), [q] = re(t, 'llevan el (\\d+)'); return fichas(n).filter(([a, b]) => a === q || b === q).length; }
    case 'suman': { const [n] = re(t, 'doble (\\d+)\\.'), [S] = re(t, 'suman (\\d+) puntos'); return fichas(n).filter(([a, b]) => a + b === S).length; }
    case 'total': { const [n] = re(t, 'doble (\\d+):'); return fichas(n).reduce((s, [a, b]) => s + a + b, 0); }
    case 'veces': { const [n] = re(t, 'doble (\\d+)\\.'), [k] = re(t, 'sale el (\\d+)'); return fichas(n).reduce((s, [a, b]) => s + (a === k) + (b === k), 0); }
    case 'escondida': {
      const [n] = re(t, 'doble (\\d+) está'), [v] = re(t, 'quedan suman (\\d+)'), T = fichas(n).reduce((s, [a, b]) => s + a + b, 0);
      const r = new Set(fichas(n).filter(([a, b]) => T - a - b === v).map(([a, b]) => a + b)); assert.equal(r.size, 1, t); return [...r][0];
    }
    case 'pila': { const [k] = re(t, 'apilan (\\d+) dados'), [a] = re(t, 'se ve un (\\d)'); return (7 - a) + 7 * (k - 1); }
    case 'tres-caras': {
      const [a, f, d] = re(t, 'el (\\d) arriba, el (\\d) al frente y el (\\d) a la derecha'), ds = conCaras({ arriba: a, frente: f, der: d });
      assert.equal(ds.length, 1, t); return cara(ds[0], 'abajo') + cara(ds[0], 'atras') + cara(ds[0], 'izq');
    }
    case 'arriba-de-la-pila': { const [k] = re(t, 'apilan (\\d+) dados'), [O] = re(t, 'tapadas suman (\\d+)'); const r = unoA(1, 6).filter(a => (7 - a) + 7 * (k - 1) === O); assert.equal(r.length, 1); return r[0]; }
    case 'fila': { const [k] = re(t, 'ponen (\\d+) dados'); let tap = 0; for (let i = 0; i < k; i++) tap += Math.min(...POS.map(d => cara(d, 'abajo') + (i > 0 ? cara(d, 'izq') : 0) + (i < k - 1 ? cara(d, 'der') : 0))); return 21 * k - tap; }
    case 'pared': { const [b, w] = re(t, 'mesa con el (\\d) y la pared con el (\\d)'), ds = conCaras({ abajo: b, atras: w }); assert.ok(ds.length >= 1); return 21 - b - w; }
    case 'pila-vista': { const [k] = re(t, 'apilan (\\d+) dados'); let tap = 0; for (let i = 0; i < k; i++) tap += Math.min(...POS.map(d => cara(d, 'abajo') + (i > 0 ? cara(d, 'arriba') : 0))); return 21 * k - tap; }
    case 'recto': case 'mesa': case 'giro': {
      const [a, f, d] = re(t, 'empieza con el (\\d) arriba, el (\\d) al frente y el (\\d) a la derecha'), ds = conCaras({ arriba: a, frente: f, der: d });
      assert.equal(ds.length, 1, t); let x = ds[0];
      if (tipo === 'giro') { const [n1] = re(t, 'Vuelca (\\d+) ve'), [n2] = re(t, 'después (\\d+) ve'); for (let i = 0; i < n1; i++) x = volcar(x, 'der'); for (let i = 0; i < n2; i++) x = volcar(x, 'fondo'); return cara(x, 'arriba'); }
      const [n] = re(t, 'Vuelca (\\d+) veces'), m = /hacia el fondo/.test(t) ? 'fondo' : 'der';
      for (let i = 0; i < n; i++) x = volcar(x, m);
      return cara(x, tipo === 'mesa' ? 'abajo' : 'arriba');
    }
    case 'cerillas': case 'cuadrados': case 'quitar': {
      const m = t.match(/fila de (\d+) cuadraditos/), [f, c] = m ? [1, +m[1]] : re(t, 'cuadrícula de (\\d+) × (\\d+)'), g = grilla(f, c);
      return tipo === 'cerillas' ? g.ids.length : tipo === 'cuadrados' ? g.cu.length : minQuitar(f, c);
    }
    default: throw new Error(tipo);
  }
}

test('el dado del recálculo: 24 posiciones, opuestas que suman 7 y 1, 2, 4 en arriba, frente y derecha', () => {
  assert.equal(POS.length, 24);
  for (const d of POS) for (const [a, b] of [['arriba', 'abajo'], ['frente', 'atras'], ['izq', 'der']]) assert.equal(cara(d, a) + cara(d, b), 7);
  assert.equal(conCaras({ arriba: 1, frente: 2 })[0] && cara(conCaras({ arriba: 1, frente: 2 })[0], 'der'), 4);
});

test('la tabla QUITAR del generador coincide con la búsqueda exhaustiva', () => {
  for (const [k, v] of Object.entries(gen.calc.QUITAR)) { const [f, c] = k.split('x').map(Number); assert.equal(minQuitar(f, c), v, k); }
});

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada, c.semilla);
    assert.equal(p.respuesta.valor, c.esperado.respuesta, c.semilla);
  }
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`t-${s}`, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.ok(p.alternativas.length >= 4, `${idea} ${s}`);
    assert.equal(p.respuesta.valor, recalcular(p), `${idea} ${s}`);
    assert.equal(p.respuesta.valor, gen.calc.resolver(p._datos), `${idea} ${s}: resolver`);
  }
});

test('las alternativas incorrectas son enteros distintos de la correcta y explican su error', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea });
    for (const a of p.alternativas) {
      assert.ok(Number.isInteger(a.valor) && a.valor > 0, `${idea} ${s}: ${a.valor}`);
      if (!a.correcta) { assert.notEqual(a.valor, p.respuesta.valor); assert.ok(/^RM[EP]\d+/.test(a.error.id)); }
    }
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos; texto sin «_», «^» ni «1 cerillas»', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
    const todo = plano(p.enunciado) + plano(p.pregunta) + p.datos.join(' ') + p.alternativas.map(a => a.texto).join(' ') + JSON.stringify(p.solucion);
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b|[_^]/.test(todo), `${idea} ${s}`);
    assert.ok(!/\b1 (fichas|puntos|veces|cerillas|cuadrados)\b/.test(p.alternativas.map(a => a.texto).join(' ')), `${idea} ${s}: concordancia`);
  }
});

probarGenerador(gen, { semillas: 300, recalcular });
