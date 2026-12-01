// Pruebas del generador rm-planteo-ideas: casos.json (verificados aparte, scratchpad e10/rm/casos.py), los tipos por idea,
// los Datos de cada tipo y un recálculo independiente en 300 problemas por idea. El recálculo no usa las cuentas del
// generador: lee el texto que ve el alumno y busca, entero por entero (o de medio en medio), el valor que cumple el
// enunciado tal como está escrito.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const num = s => +String(s).replace(/[\s  ]/g, '').replace(',', '.');
const N = '([\\d   ]+(?:,\\d+)?)';
const re = (t, r) => { const m = t.match(new RegExp(r)); assert.ok(m, `${r} en «${t}»`); return m.slice(1).map(x => (x === undefined ? x : /^[\d   ,]+$/.test(x) ? num(x) : x)); };
const buscar = (cumple, hasta = 6000, paso = 0.5) => { const out = []; for (let x = paso; x <= hasta; x += paso) if (cumple(x)) out.push(x); return out; };
const casi = (a, b) => Math.abs(a - b) < 1e-9;

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), tipo = p._datos.tipo;
  let xs;
  switch (tipo) {
    case 'resto': {
      const [p1, q1, p2, q2, R] = re(t, `usó (\\d+)/(\\d+) del agua y el martes, (\\d+)/(\\d+) de lo que quedaba\\. Quedaron ${N} litros`);
      xs = buscar(x => casi(x * (q1 - p1) / q1 * (q2 - p2) / q2, R), 6000, 1); break;
    }
    case 'total': {
      const [p1, q1, p2, q2, R] = re(t, `usó (\\d+)/(\\d+) del agua del inicio y el martes, (\\d+)/(\\d+) del agua del inicio\\. Quedaron ${N} litros`);
      xs = buscar(x => casi(x - x * p1 / q1 - x * p2 / q2, R), 6000, 1); break;
    }
    case 'mas-litros': {
      const [p1, q1, k, pq, qq] = re(t, `usó (\\d+)/(\\d+) del agua y el martes, ${N} litros\\. Quedó (\\d+)/(\\d+) del agua`);
      xs = buscar(x => casi(x - x * p1 / q1 - k, x * pq / qq), 6000, 1); break;
    }
    case 'bancas': case 'personas': case 'ultima': {
      const [a, s, b] = re(t, `se sientan (\\d+) alumnos por banca, quedan (\\d+) de pie\\. Si se sientan (\\d+) por banca`);
      const v = /sobra 1 banca/.test(t) ? 1 : re(t, 'sobran (\\d+) bancas')[0], c = /última ocupada queda con (\d+)/.test(t) ? re(t, 'queda con (\\d+)')[0] : 0;
      const bancas = buscar(x => a * x + s === b * (x - v - (c ? 1 : 0)) + c, 300, 1);
      xs = /¿Cuántos alumnos/.test(t) ? bancas.map(x => a * x + s) : bancas; break;
    }
    case 'tendras': {
      const [m, F] = re(t, `tiene ${N} años y le dice a \\S+: «Cuando tú tengas la edad que yo tengo, yo tendré ${N} años`);
      xs = buscar(B => F - m === m - B, m, 1); break;
    }
    case 'tenia': {
      const [m, q] = re(t, `tiene ${N} años y le dice a \\S+: «Cuando yo tenía la edad que tú tienes, tú tenías ${N} años`);
      xs = buscar(B => B - q === m - B && B > q, m, 1); break;
    }
    case 'cruzada': {
      const [yo, tu] = re(t, '^(\\S+) le dice a (\\S+):'), [S] = re(t, `Hoy suman ${N} años`), [quien] = re(t, '¿Cuántos años tiene (\\S+)\\?');
      const pares = buscar(x => { const y = S - x; return y > x && y === 2 * (x - (y - x)); }, S, 1);
      xs = pares.map(x => (quien === yo ? S - x : x)); assert.ok(quien === yo || quien === tu); break;
    }
    case 'juntos': { const [a, b] = re(t, `en ${N} horas y otra, en ${N} horas`); xs = buscar(x => casi(1 / a + 1 / b, 1 / x), 200, 0.5); break; }
    case 'desague': { const [a, b] = re(t, `en ${N} horas y un desagüe lo vacía en ${N} horas`); xs = buscar(x => casi(1 / a - 1 / b, 1 / x), 200, 0.5); break; }
    case 'uno-solo': { const [a, x] = re(t, `en ${N} horas\\. Con otra llave abierta a la vez, lo llenan en ${N} horas`); xs = buscar(b => casi(1 / a + 1 / b, 1 / x), 200, 0.5); break; }
    case 'mismo-camino': {
      const [v1, dif, v2] = re(t, `a ${N} km/h tarda (media hora|1 hora|[\\d,]+ horas) más que a ${N} km/h`);
      const d = dif === 'media hora' ? 0.5 : dif === '1 hora' ? 1 : num(String(dif).replace(' horas', ''));
      xs = buscar(x => casi(x / v1 - x / v2, d), 2000, 1); break;
    }
    case 'encuentro': { const [Dd, v1, v2] = re(t, `están a ${N} km\\..* a ${N} km/h y a ${N} km/h`); xs = buscar(h => casi((v1 + v2) * h, Dd), 50, 0.5); break; }
    case 'alcance': { const [v2, d0, v1] = re(t, `va a ${N} km/h por una carretera\\. ${N} km detrás.* a ${N} km/h`); xs = buscar(h => casi((v1 - v2) * h, d0), 50, 0.5); break; }
    case 'cantidad': case 'precio': case 'costara-mas': {
      const [G, r, sp, m, sn] = re(t, `Con S/ ${N} se compraron \\S+\\. Si cada \\S+ costara S/ ${N} (más|menos), se habrían comprado ${N} (más|menos)`);
      const ns = buscar(n => { const pr = G / n, p2 = sp === 'más' ? pr + r : pr - r, n2 = sn === 'más' ? n + m : n - m; return n2 > 0 && p2 > 0 && casi(n2 * p2, G); }, 400, 1);
      xs = /¿Cuánto costó/.test(t) ? ns.map(n => G / n) : ns; break;
    }
    default: throw new Error(tipo);
  }
  assert.equal(xs.length, 1, `una sola respuesta: ${t} → ${xs.join(', ')}`);
  return xs[0];
}

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(Object.assign({}, p._datos), c.entrada, c.semilla);
    assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, con 300 semillas, y el recálculo coincide', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`t-${s}`, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.ok(p.alternativas.length >= 4, `${idea} ${s}`);
    assert.ok(casi(p.respuesta.valor, recalcular(p)), `${idea} ${s}`);
    assert.ok(casi(p.respuesta.valor, gen.calc.resolver(p._datos)), `${idea} ${s}: resolver`);
  }
});

test('las alternativas incorrectas dan valores distintos de la correcta, con a lo más un decimal', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea });
    for (const a of p.alternativas) {
      assert.ok(Math.abs(a.valor * 10 - Math.round(a.valor * 10)) < 1e-9, `${idea} ${s}: ${a.valor}`);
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

probarGenerador(gen, { semillas: 300, recalcular, igual: casi });

// Auditoría (1 dic): salían lapiceros de S/ 40 y combis a 120 km/h y a 20 km/h.
test('precios creíbles por cosa y rapideces de carretera (300 semillas por idea)', () => {
  const RANGO = { cuadernos: [3, 15], lapiceros: [1, 6], polos: [10, 45], libros: [10, 60] };
  for (const idea of ['moviles', 'cuadratica']) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`c-${s}`, { idea }), t = [].concat(p.enunciado, p.pregunta).join(' '), d = p._datos;
    for (const [, v] of t.matchAll(/(\d+) km\/h/g)) assert.ok(+v >= 30 && +v <= 90, `${s}: ${v} km/h`);
    if (idea === 'cuadratica') {
      const cosas = t.match(/se compraron (\S+)\./)[1], n = gen.calc.resolver(Object.assign({}, d, { tipo: d.tipo === 'precio' ? 'cantidad' : d.tipo }));
      const precio = d.G / n, [a, b] = RANGO[cosas];
      assert.ok(precio >= a && precio <= b, `${s}: ${cosas} a S/ ${precio}`);
    }
  }
});
