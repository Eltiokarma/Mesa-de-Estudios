// Pruebas del generador rm-extremos: casos.json (verificados aparte, scratchpad e11/rm/casos.py), los tipos por idea,
// los Datos de cada tipo y un recálculo independiente en 300 problemas por idea. El recálculo no usa las cuentas del
// generador: lee el texto que ve el alumno y busca, valor por valor, el que cumple el enunciado tal como está escrito.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const num = s => +String(s).replace(/[\s  ]/g, '').replace(',', '.');
const N = '([\\d   ]+(?:,\\d+)?)';
const re = (t, r) => { const m = t.match(new RegExp(r)); assert.ok(m, `${r} en «${t}»`); return m.slice(1).map(x => (x === undefined ? x : /^[\d   ,]+$/.test(x) ? num(x) : x)); };
const casi = (a, b) => Math.abs(a - b) < 1e-6;
const primero = (cumple, desde = 1, hasta = 10000) => { for (let n = desde; n <= hasta; n++) if (cumple(n)) return n; return null; };
const mejor = (lo, hi, f, paso = 1) => { let bx = lo; for (let x = lo; x <= hi + 1e-9; x += paso) if (f(x) > f(bx) + 1e-12) bx = x; return bx; };
// Fichas: un emparejamiento propio, recorriendo las casillas claras (el generador recorre las oscuras).
function fichas(fl, cl, tap) {
  const t = new Set(tap.map(x => x.join(','))), libre = (i, j) => i >= 0 && j >= 0 && i < fl && j < cl && !t.has(`${i},${j}`), m = {};
  const aum = (i, j, vis) => { for (const [a, b] of [[i - 1, j], [i, j - 1], [i + 1, j], [i, j + 1]]) { const k = `${a},${b}`; if (!libre(a, b) || vis.has(k)) continue; vis.add(k); if (!m[k] || aum(...m[k], vis)) { m[k] = [i, j]; return true; } } return false; };
  let n = 0;
  for (let i = 0; i < fl; i++) for (let j = 0; j < cl; j++) if (libre(i, j) && (i + j) % 2 === 1 && aum(i, j, new Set())) n++;
  return n;
}

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), tipo = p._datos.tipo;
  switch (tipo) {
    case 'viajes': { const [n0, c] = re(t, `^${N} .* de ${N} lugares cada uno`); return primero(n => n * c >= n0); }
    case 'dos-limites': { const [cj, kg, w, n0] = re(t, `máximo ${N} cajas o ${N} kg por viaje\\. Cada caja pesa ${N} kg y hay ${N} cajas`); const c = Math.min(cj, primero(k => (k + 1) * w > kg, 0)); return primero(n => n * c >= n0); }
    case 'peso': { const [kg, n0, w] = re(t, `máximo ${N} kg por viaje\\. Hay que subir ${N} .* de ${N} kg cada una`); const c = primero(k => (k + 1) * w > kg + 1e-9, 0); return primero(n => n * c >= n0); }
    case 'ganador': { const [k, V] = re(t, `${N} listas se reparten ${N} votos`); return primero(g => V - g <= (k - 1) * (g - 1)); }
    case 'distintos': { const [V, ...r] = re(t, `reparten ${N} \\S+ entre ${N} \\S+: cada uno recibe al menos ${N}`), [k, m] = r; let otros = 0; for (let j = 0; j < k - 1; j++) otros += m + j; return V - otros; }
    case 'minimo': { const [V, k, m] = re(t, `reparten ${N} \\S+ entre ${N} \\S+, y cada uno recibe al menos ${N}`); return V - (k - 1) * m; }
    case 'cuatro': { const [Pm] = re(t, `Con ${N} m de malla`); const s = Pm / 2; return Math.max(...Array.from({ length: s - 1 }, (_, i) => (i + 1) * (s - i - 1))); }
    case 'pared': { const [Pm] = re(t, `Con ${N} m de malla`); const x = mejor(1, Pm - 1, z => z * (Pm - z) / 2, 0.5); return x * (Pm - x) / 2; }
    case 'parcelas': { const [Pm, k] = re(t, `Con ${N} m de malla .* en ${N} parcelas`); const x = mejor(1, Pm / 2 - 1, z => z * (Pm - 2 * z) / (k + 1), 0.5); return x * (Pm - 2 * x) / (k + 1); }
    case 'rebaja': case 'recaudacion': { const [p0, q0, k] = re(t, `A S/ ${N} cada \\S+ se venden ${N} \\S+, y por cada S/ 1 que baja el precio se venden ${N} más`); const x = mejor(0, p0, z => (p0 - z) * (q0 + k * z)); return tipo === 'rebaja' ? p0 - x : (p0 - x) * (q0 + k * x); }
    case 'subida': { const [p0, q0, k] = re(t, `A S/ ${N} cada \\S+ se venden ${N} \\S+, y por cada S/ 1 que sube el precio se venden ${N} menos`); return p0 + mejor(0, q0 / k, z => (p0 + z) * (q0 - k * z)); }
    // Auditoría (2 dic): «las dos esquinas de arriba» de un 4 × 5 da 8 o 9 fichas según cuál lado se lea como fila; el
    // enunciado dice cuántas casillas tiene la fila de las esquinas, y esta cuenta usa solo ese número.
    case 'esquinas': {
      const [fl, cl] = re(t, `tablero de ${N} × ${N} casillas`);
      if (/opuestas/.test(t)) return fichas(fl, cl, [[0, 0], [fl - 1, cl - 1]]);
      const [largo] = re(t, `esquinas de la fila de arriba, que tiene ${N} casillas`), alto = fl * cl / largo;
      return fichas(alto, largo, [[0, 0], [0, largo - 1]]);
    }
    case 'impar': { const [fl, cl] = re(t, `tiene ${N} × ${N} casillas`); return fichas(fl, cl, []); }
    case 'tres-esquinas': { const [fl, cl] = re(t, `tablero de ${N} × ${N} casillas`); return fichas(fl, cl, [[0, 0], [0, cl - 1], [fl - 1, 0]]); }
    case 'largo': case 'punto': {
      const [a, b, d] = re(t, `está a ${N} m de un río recto, y la chacra B, a ${N} m del mismo lado; sus pies distan ${N} m`);
      const L = x => Math.hypot(x, a) + Math.hypot(d - x, b), x = mejor(0, d, z => -L(z), d / 20000);
      return tipo === 'punto' ? Math.round(x * 100) / 100 : Math.round(L(x) * 100) / 100;
    }
    case 'dos-orillas': {
      const [w, a, b, d] = re(t, `paralelos, a ${N} m uno del otro\\. Entre ellos, la casa A está a ${N} m del río y la chacra B, a ${N} m del río; a lo largo distan ${N} m`);
      let m = Infinity;
      for (let i = 0; i <= 300; i++) for (let j = 0; j <= 300; j++) { const x = d * i / 300, z = d * j / 300; m = Math.min(m, Math.hypot(x, a) + Math.hypot(z - x, w) + Math.hypot(d - z, w - b)); }
      return Math.round(m * 10) / 10;
    }
    default: throw new Error(tipo);
  }
}
const cerca = (a, b, tipo) => (['largo', 'punto'].includes(tipo) ? Math.abs(a - b) < 0.02 : tipo === 'dos-orillas' ? Math.abs(a - b) < 0.2 : casi(a, b));

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(Object.assign({}, p._datos), c.entrada, c.semilla);
    assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, con 300 semillas, y el recálculo desde el texto coincide', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`t-${s}`, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.ok(p.alternativas.length >= 4, `${idea} ${s}`);
    if (p._datos.tipo !== 'dos-orillas' || s % 10 === 0) assert.ok(cerca(p.respuesta.valor, recalcular(p), p._datos.tipo), `${idea} ${s}: ${p.respuesta.valor} ≠ ${recalcular(p)}`);
    assert.ok(casi(p.respuesta.valor, gen.calc.resolver(p._datos)), `${idea} ${s}: resolver`);
  }
});

test('las alternativas incorrectas dan valores distintos de la correcta, con a lo más dos decimales', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea });
    for (const a of p.alternativas) {
      assert.ok(Math.abs(a.valor * 100 - Math.round(a.valor * 100)) < 1e-6, `${idea} ${s}: ${a.valor}`);
      if (!a.correcta) assert.ok(!casi(a.valor, p.respuesta.valor), `${idea} ${s}`);
    }
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b/.test(plano(p.enunciado) + plano(p.pregunta) + p.datos.join(' ') + p.alternativas.map(a => a.texto).join(' ') + JSON.stringify(p.solucion)), `${idea} ${s}`);
  }
});

test('precios y medidas creíbles (300 semillas por idea)', () => {
  const RANGO = { entrada: [5, 30], polo: [12, 45], 'menú': [5, 15], pasaje: [12, 60] };
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(`c-${s}`, { idea: 'precio-que-mas-recauda' }), t = plano(p.enunciado);
    const [p0, cosa] = re(t, `A S/ ${N} cada (\\S+)`), [a, b] = RANGO[cosa];
    assert.ok(p0 >= a && p0 <= b, t);
    if (p._datos.tipo !== 'recaudacion') assert.ok(p.respuesta.valor >= a && p.respuesta.valor <= b, `${t}: S/ ${p.respuesta.valor}`);
  }
});

probarGenerador(gen, { semillas: 300 });
