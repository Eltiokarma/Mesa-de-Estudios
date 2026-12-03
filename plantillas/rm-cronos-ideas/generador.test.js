// Pruebas del generador rm-cronos-ideas: casos.json (verificados aparte, scratchpad e14/rm/casos.py), los tipos por
// idea, los Datos de cada tipo y un recálculo independiente en 200 problemas por idea. El recálculo no usa las cuentas
// del generador: lee el texto que ve el alumno y busca la respuesta minuto a minuto, recorriendo las agujas en pasos de
// 1/11 de minuto o con Date de JavaScript.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const re = (t, r) => { const m = t.match(new RegExp(r)); assert.ok(m, `${r} en «${t}»`); return m.slice(1); };
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const NUM = { 'el doble de': 2, 'el triple de': 3, 'el cuádruple de': 4, 'el quíntuple de': 5 };
const veces = s => NUM[s] || +s.replace(' veces', '');
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
const dia = s => DIAS.indexOf(s.replace(/s$/, '').replace(/^(lune|marte|miércole|jueve|vierne)$/, '$1s')) + 1;
const dow = (y, m, d) => ((new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7) + 1;
// Ángulo menor con las posiciones de cada aguja desde las 12.
const ang = (h, m) => { const d = Math.abs(((h % 12) * 60 + m) / 2 - (m * 6) % 360) % 360; return Math.min(d, 360 - d); };

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), tipo = p._datos.tipo;
  const busca = (a, b, f) => { const s = []; for (let x = a; x <= b; x++) if (f(x)) s.push(x); assert.equal(s.length, 1, t); return s[0]; };
  switch (tipo) {
    case 'veces': { const [k] = re(t, 'pasaron son (.+?) las que faltan'); return busca(0, 1440, x => x === veces(k) * (1440 - x)); }
    case 'jornada': { const [a, b, k] = re(t, 'va de las (\\d+):00 a las (\\d+):00\\. Desde que empezó, las horas que pasaron son (.+?) las que faltan'); return busca(a * 60, b * 60, x => x - a * 60 === veces(k) * (b * 60 - x)); }
    case 'exceso': { const [d] = re(t, 'exceden en (\\d+)'); return busca(0, 1440, x => x - (1440 - x) === 60 * d); }
    case 'menor': case 'mayor': { const [h, m] = re(t, 'marca las (\\d+):(\\d+)').map(Number), a = ang(h, m); return tipo === 'menor' ? a : 360 - a; }
    case 'despues': {
      const [h, m] = re(t, 'marca las (\\d+):(\\d+)').map(Number), x = t.match(/dentro de (?:(\d+) h )?(\d+) min/);
      const tot = (h * 60 + m + 60 * (+x[1] || 0) + +x[2]) % 720; return ang(Math.floor(tot / 60), tot % 60);
    }
    case 'juntas': case 'opuestas': case 'angulo': {
      const h = +re(t, 'Entre (?:la|las) (\\d+)')[0], th = tipo === 'juntas' ? 0 : tipo === 'opuestas' ? 180 : +re(t, 'ángulo de (\\d+)°')[0];
      const vez = /segunda vez/.test(t) ? 2 : 1, hits = [];
      for (let k = 0; k < 660; k++) if (casi(ang(h, k / 11), th)) hits.push(k / 11);
      return hits[vez - 1];
    }
    case 'marca': {
      const [h0, verbo, g, hr] = re(t, 'puso en hora a las (\\d+):00 y (adelanta|atrasa) (\\d+) minutos? por cada hora real\\. ¿Qué hora marca cuando la hora real es (\\d+):00');
      let marca = h0 * 3600; for (let x = h0 * 60; x < hr * 60; x++) marca += 60 + (verbo === 'adelanta' ? 1 : -1) * +g;   // segundos
      return marca / 60;
    }
    case 'real': {
      const [h0, g, mh, mm] = re(t, 'puso en hora a las (\\d+):00 y adelanta (\\d+) minutos? por cada hora real\\. Ahora marca las (\\d+):(\\d+)').map(Number);
      return busca(h0 * 60, 1439, x => casi(h0 * 60 + (x - h0 * 60) * (60 + g) / 60, mh * 60 + mm));
    }
    case 'vuelve': {
      const [, g, por] = re(t, '(adelanta|atrasa) (\\d+) minutos? por (hora|día)');
      let h = 1; while (!casi(((por === 'hora' ? +g : +g / 24) * h) % 720, 0) && h < 100000) h++; return h / 24;
    }
    case 'salto': {
      const [d0, futuro, n] = re(t, 'Hoy es ([a-záé]+)\\. ¿Qué día de la semana (será dentro de|fue hace) (\\d+) días');
      const x = new Date(Date.UTC(2025, 0, 5 + dia(d0) + (futuro === 'será dentro de' ? 1 : -1) * +n));   // el 6 de enero de 2025 fue lunes
      return ((x.getUTCDay() + 6) % 7) + 1;
    }
    case 'fecha': {
      const [d1, m1, d0, d2, m2] = re(t, 'el (\\d+) de ([a-z]+) fue ([a-záé]+)\\. ¿Qué día de la semana fue el (\\d+) de ([a-z]+)');
      const r = new Set([2025, 2028].map(y => { const D = (Date.UTC(y, MESES.indexOf(m2), +d2) - Date.UTC(y, MESES.indexOf(m1), +d1)) / 864e5; return ((dia(d0) - 1 + D) % 7) + 1; }));
      assert.equal(r.size, 1, t); return [...r][0];
    }
    case 'mes31': {
      const tres = re(t, 'cinco ([a-záé]+), cinco ([a-záé]+) y cinco ([a-záé]+)').map(dia), s = [];
      for (let ini = 1; ini <= 7; ini++) { const c = Array(8).fill(0); for (let k = 0; k < 31; k++) c[((ini - 1 + k) % 7) + 1]++; if (tres.every(x => c[x] === 5)) s.push(ini); }
      assert.equal(s.length, 1, t); return s[0];
    }
    case 'un': case 'varios': {
      const [d, m, y, d0, , , y2] = re(t, 'El (\\d+) de ([a-z]+) de (\\d+) (?:cae|cayó) ([a-záé]+)\\. ¿Qué día de la semana (?:cae|cayó) el (\\d+) de ([a-z]+) de (\\d+)');
      assert.equal(dow(+y, MESES.indexOf(m), +d), dia(d0), `el dato es verdad: ${t}`);
      return dow(+y2, MESES.indexOf(m), +d);
    }
    case 'cuantos': {
      const [a, b] = re(t, 'de (\\d+) a (\\d+), ambos incluidos').map(Number); let n = 0;
      for (let y = a; y <= b; y++) if (new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1) n++;
      return n;
    }
    default: throw new Error(tipo);
  }
}

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(Object.assign({}, p._datos), c.entrada, c.semilla);
    assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
  assert.deepEqual(casos.casos.map(c => c.entrada.tipo).sort(), Object.values(gen.TIPOS_POR_IDEA).flat().sort());
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 200; s++) {
      const p = gen.generar(`t-${s}`, { idea });
      assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`); vistos.add(p._datos.tipo);
      assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
      assert.ok(p.alternativas.length >= 4, `${idea} ${s}`);
      assert.ok(casi(p.respuesta.valor, recalcular(p)), `${idea} ${s}: ${p.respuesta.valor} ≠ ${recalcular(p)}`);
      assert.ok(casi(p.respuesta.valor, gen.calc.resolver(p._datos)), `${idea} ${s}: resolver`);
    }
    assert.equal(vistos.size, tipos.length, `${idea}: no salen todos sus tipos`);
  }
});

test('las alternativas incorrectas dan valores y textos distintos de la correcta, y explican su error', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea }), c = p.alternativas.find(a => a.correcta);
    for (const a of p.alternativas) if (!a.correcta) {
      assert.ok(!casi(a.valor, p.respuesta.valor) && a.texto !== c.texto, `${idea} ${s}`);
      assert.ok(/^(R-E\d\d|RMP\d+)$/.test(a.error.id), a.error.id);
      assert.ok(!/NaN|undefined/.test(a.texto), `${idea} ${s}: ${a.texto}`);
    }
    // Las horas del día y los minutos de la hora por un ángulo caen dentro de lo que dice el enunciado.
    if (['juntas', 'opuestas', 'angulo'].includes(p._datos.tipo)) for (const a of p.alternativas) assert.ok(a.valor >= 0 && a.valor < 60, `${idea} ${s}: ${a.texto}`);
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta; texto sin «_» ni «^»', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
      // La regla de la idea no va en Datos: ni la fórmula del ángulo ni la de la hora por un ángulo.
      assert.ok(!/30H|5,5M|M = 2/.test(l), l);
    }
    const todo = plano(p.enunciado) + plano(p.pregunta) + p.datos.join(' ') + p.alternativas.map(a => a.texto).join(' ') + plano(p.solucion);
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b|[_^]/.test(todo), `${idea} ${s}`);
    assert.ok(!/\b1 (días|años|minutos|horas)\b|\b0 29 de febrero/.test(todo), `${idea} ${s}: concordancia`);
  }
});

// Auditoría del 3 dic: el texto de cada alternativa de la hora por un ángulo da su valor (el horario quieto da tercios de
// minuto, que salían escritos en onceavos: «21 7/11» por 21 2/3), y ninguna cuenta del resuelto deja decimales de la
// máquina («= 29.999999999999996»).
test('hora por un ángulo: el texto de cada alternativa es su valor; el resuelto sin decimales de la máquina', () => {
  for (const tipo of ['juntas', 'opuestas', 'angulo']) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`t-${s}`, { tipo });
    for (const a of p.alternativas) {
      const m = a.texto.match(/^\d+ h (\d+)(?: (\d+)\/(\d+))? min$/);
      assert.ok(m, a.texto);
      assert.ok(casi(+m[1] + (m[2] ? m[2] / m[3] : 0), a.valor), `${tipo} ${s}: «${a.texto}» no es ${a.valor}`);
    }
    assert.ok(!/\d\.\d/.test(plano(p.solucion)), `${tipo} ${s}: ${plano(p.solucion)}`);
  }
});

const igual = (a, b) => casi(a, b);
probarGenerador(gen, { semillas: 400, recalcular, igual });
