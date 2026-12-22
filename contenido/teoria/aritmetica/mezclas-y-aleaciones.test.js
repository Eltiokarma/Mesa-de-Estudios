// Pruebas propias de «Mezclas y aleaciones» (etapa 16, 10 dic 2026). Rehacen aparte, desde los datos de cada caso (_q), las
// cuentas de «Ahora tú» y de «Así se resuelve» (por sustitución o simulando la operación paso a paso, sin las fórmulas de
// la unidad), y revisan los distractores, la forma de las opciones, los ejemplos, las misiones y el texto que ve el alumno.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./mezclas-y-aleaciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const IDEAS = ['precio-medio', 'concentracion', 'aspa', 'retirar-reponer', 'venta', 'quilates'];
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? (x.t !== undefined ? String(x.t) : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.negrita !== undefined ? String(x.negrita) : x.linea ? plano(x.linea) : Object.values(x).map(plano).join(' ')) : String(x ?? ''));

// La respuesta de cada tipo: [valor que da la unidad, comprobación independiente].
function revisar(tipo, q) {
  const sum = xs => xs.reduce((a, b) => a + b, 0);
  switch (tipo) {
    case 'pm2': return [q.pm, casi(q.pm * (q.c1 + q.c2), q.c1 * q.p1 + q.c2 * q.p2)];
    case 'pm3': return [q.pm, casi(q.pm * sum(q.a), sum(q.a.map((z, i) => z * q.ps[i])))];
    case 'falta': return [q.p2, casi(q.c1 * q.p1 + q.c2 * q.p2, q.pm * (q.c1 + q.c2))];
    case 'agua': { const T1 = q.modo === 'evap' ? q.T0 - q.w : q.T0 + q.w; return [q.p1, casi(q.T1, T1) && casi(q.p1 * T1 / 100, q.T0 * q.p0 / 100)]; }
    case 'juntar': return [q.pm, casi(q.pm * (q.T1 + q.T2) / 100, q.T1 * q.p1 / 100 + q.T2 * q.p2 / 100)];
    case 'meta': { const puro = q.T0 * q.p0 / 100 + (q.modo === 'puro' ? q.x : 0); return [q.x, q.x > 0 && casi(puro / (q.T0 + q.x) * 100, q.pf)]; }
    case 'otro': return [q.c2, q.m > q.p1 && q.m < q.p2 && casi((q.c1 * q.p1 + q.c2 * q.p2) / (q.c1 + q.c2), q.m)];
    case 'total': return [q.c1, q.c1 > 0 && q.c1 < q.T && casi(q.c1 * q.p1 + (q.T - q.c1) * q.p2, q.m * q.T)];
    case 'tres': { const base = q.T - q.agua, u = base / (q.a + q.b); return [q.agua, q.agua > 0 && casi(u * q.a * q.p1 + u * q.b * q.p2, q.m * q.T)]; }
    case 'rr1': case 'rr2': case 'rr3': {
      let puro = q.T * q.p0 / 100;
      puro -= puro * q.x1 / q.T;
      if (tipo !== 'rr1') puro -= puro * q.x2 / q.T;
      return tipo === 'rr3' ? [q.purof, casi(q.purof, puro)] : [q.pf, casi(q.pf, puro / q.T * 100) && (tipo === 'rr1' || q.x1 === q.x2)];
    }
    case 'gan': return [q.pv, casi(q.pv * (q.c1 + q.c2), (q.c1 * q.p1 + q.c2 * q.p2) * (100 + q.g) / 100)];
    case 'am': { const N = q.cx.modo === 'agua' ? q.T + q.w : q.T - q.w; return [q.pv, casi(q.pv * N, q.T * q.p * (100 + q.g) / 100)]; }
    case 'gv': { const costo = (q.c1 * q.p1 + q.c2 * q.p2) / (q.c1 + q.c2); return [q.pvV, casi((q.pvV - costo) / q.pvV * 100, q.g)]; }
    case 'ax': { const costo = q.T * q.p / (q.T + q.x); return [q.x, q.x > 0 && casi(costo * (100 + q.g) / 100, q.v)]; }
    case 'conv': return q.modo === 'gramos' ? [q.fino, casi(q.fino * 24, q.W * q.K)] : [q.K, casi(q.fino / (q.fino + q.otro) * 24, q.K)];
    case 'fundir': { const oro = q.W1 * q.K1 / 24 + q.W2 * q.K2 / 24; return [q.Km, casi(oro / (q.W1 + q.W2) * 24, q.Km)]; }
    case 'agregar': { const oro = q.W * q.K1 / 24 + (q.modo === 'oro' ? q.x : 0); return [q.x, q.x > 0 && casi(oro / (q.W + q.x) * 24, q.K2)]; }
    default: throw new Error(`tipo sin revisar: ${tipo}`);
  }
}
const N = 300;

test('la unidad tiene las seis ideas, en orden', () => assert.deepEqual(def.ideas.map(i => i.id), IDEAS));

for (const idea of def.ideas) {
  test(`${idea.id}: «Ahora tú» cumple su cuenta rehecha aparte; una correcta; cada distractor lejos y con su valor (${N} semillas)`, () => {
    const tipos = new Set();
    for (let s = 0; s < N; s++) {
      const a = idea.ahoraTu.generar(s), [valor, ok] = revisar(a._tipo, a._q);
      tipos.add(a._tipo);
      assert.ok(ok, `${idea.id} ${s} (${a._tipo}): la cuenta no cuadra`);
      const c = a.opciones.filter(o => o.correcta);
      assert.equal(c.length, 1); assert.ok(casi(c[0]._v, valor), `${idea.id} ${s}: la correcta no es la respuesta`);
      assert.ok(a.opciones.length >= 4, `${idea.id} ${s}: ${a.opciones.length} opciones`);
      assert.equal(new Set(a.opciones.map(o => o.texto)).size, a.opciones.length);
      for (const o of a.opciones.filter(z => !z.correcta)) {
        assert.ok(Math.abs(o._v - valor) >= 0.02 * Math.abs(valor), `${idea.id} ${s}: ${o.texto} pegado a ${c[0].texto}`);
        assert.ok(o.error && o.siFuera.includes(o.texto), `${idea.id} ${s}: el siFuera de ${o.texto} no dice su valor: ${o.siFuera}`);
        assert.ok(!o.siFuera.includes(` ${c[0].texto}.`) || o.siFuera.includes(o.texto), `${idea.id} ${s}`);
      }
      assert.ok(a.datos.length > 0);
    }
    assert.ok(tipos.size >= 3, `${idea.id}: ${[...tipos]}`);
  });
  test(`${idea.id}: «Así se resuelve» cumple su cuenta rehecha aparte y no repite a «Ahora tú» (200 semillas)`, () => {
    const preguntas = new Set(); for (let s = 0; s < 200; s++) preguntas.add(idea.ahoraTu.generar(s).pregunta);
    for (let s = 0; s < 200; s++) {
      const r = idea.resuelve.generar(s), [, ok] = revisar(r._tipo, r._q);
      assert.ok(ok, `${idea.id} ${s} (${r._tipo})`);
      assert.ok(!preguntas.has(r.enunciado), `${idea.id} ${s}: repite un caso de «Ahora tú»`);
      assert.equal(r.pasos[0].tipo, 'pide');
    }
  });
}

test('la forma de las opciones no delata la correcta en «Ahora tú»: ni la más larga ni la más corta', () => {
  for (const idea of def.ideas) {
    let larga = 0, corta = 0;
    for (let s = 0; s < N; s++) {
      const ops = idea.ahoraTu.generar(s).opciones, L = ops.map(o => o.texto.length), c = ops.find(o => o.correcta).texto.length;
      if (c === Math.max(...L) && L.filter(z => z === c).length === 1) larga++;
      if (c === Math.min(...L) && L.filter(z => z === c).length === 1) corta++;
    }
    assert.ok(larga / N < 0.35 && corta / N < 0.35, `${idea.id}: única más larga ${larga}, única más corta ${corta} de ${N}`);
  }
});

test('dentro de cada tipo de «Ahora tú», la correcta no es siempre la mayor ni la menor', () => {
  for (const idea of def.ideas) {
    const por = {};
    for (let s = 0; s < N; s++) {
      const a = idea.ahoraTu.generar(s), vs = a.opciones.map(o => o._v), c = a.opciones.find(o => o.correcta)._v, z = por[a._tipo] = por[a._tipo] || { n: 0, mayor: 0, menor: 0 };
      z.n++; if (c >= Math.max(...vs)) z.mayor++; if (c <= Math.min(...vs)) z.menor++;
    }
    for (const [t, z] of Object.entries(por)) assert.ok(z.mayor / z.n < 0.85 && z.menor / z.n < 0.85, `${idea.id} ${t}: mayor ${z.mayor}, menor ${z.menor} de ${z.n}`);
  }
});

test('ejemplos: cinco por nivel; en el nivel 3 de cada idea las cinco letras, una vez cada una', () => {
  for (const idea of def.ideas) {
    for (const n of [1, 2, 3]) assert.equal(idea.ejemplos.filter(e => e.nivel === n).length, 5, `${idea.id} nivel ${n}`);
    const letras = idea.ejemplos.filter(e => e.nivel === 3).map(e => 'ABCDE'[e.alternativas.findIndex(a => plano(e.respuesta).includes(a))]);
    assert.deepEqual([...letras].sort(), ['A', 'B', 'C', 'D', 'E'], `${idea.id}: ${letras}`);
  }
});

test('ejemplos de nivel 3: cada alternativa incorrecta tiene su error recalculado y el resuelto la nombra', () => {
  const num = t => +t.replace(/S\/\s?/, '').replace(/\s?(kg|L|g|%|quilates?)$/, '').replace(/\s/g, '').replace(',', '.');
  for (const idea of def.ideas) for (const e of idea.ejemplos.filter(z => z.nivel === 3)) {
    const letra = plano(e.respuesta)[0], correcta = e.alternativas['ABCDE'.indexOf(letra)];
    assert.ok(plano(e.respuesta).includes(correcta), `${e.titulo}: la respuesta no dice ${correcta}`);
    const resuelto = e.solucion.map(l => plano(l.texto)).join(' ');
    e.alternativas.forEach((a, i) => {
      if (a === correcta) return;
      assert.ok(e._errores && a in e._errores, `${e.titulo}: ${a} sin error`);
      assert.ok(Math.abs(e._errores[a] - num(a)) < 0.006, `${e.titulo}: ${a} no sale de su error (${e._errores[a]})`);
      assert.ok(Math.abs(num(a) - num(correcta)) >= 0.02 * Math.abs(num(correcta)), `${e.titulo}: ${a} pegada a la correcta`);
      assert.ok(resuelto.includes('ABCDE'[i]), `${e.titulo}: el resuelto no nombra ${'ABCDE'[i]}`);
    });
  }
});

test('cada misión se cumple de una sola manera en la grilla del juego, y no al abrir', () => {
  for (const idea of def.ideas) {
    const j = idea.juega, base = Teoria.inicio(j), casos = Teoria.grilla(j.controles).filter(v => j.mision.logrado(Object.assign({}, base, v)));
    assert.equal(casos.length, 1, `${idea.id}: ${JSON.stringify(casos)}`);
    assert.ok(!j.mision.logrado(base), idea.id);
  }
});

test('las Predice tienen la correcta que dice su cuenta', () => {
  const C = Object.fromEntries(def.ideas.map(i => [i.id, i.predice.opciones.find(o => o.correcta).texto]));
  assert.equal(C['precio-medio'], `S/\u00a0${(10 * 30 + 5 * 42) / 15}`);
  assert.equal(C.concentracion, `${0.30 * 20 / 15 * 100}\u00a0%`);
  assert.equal(C.aspa, `${30 * (14 - 12) / (14 - 8)} kg`);
  assert.equal(C['retirar-reponer'], `${40 * 0.5 * 0.5}\u00a0%`);
  assert.equal(C.venta, `S/\u00a0${12 * 10 / 15}`);
  assert.equal(C.quilates, `${18 / 24 * 8} g`);
});

test('nada roto, ni bebidas, ni verde ni carmín, ni decimales con punto en lo que ve el alumno', () => {
  const textos = [JSON.stringify(def, (k, v) => (k.startsWith('_') || k === 'fuente' || k === 'version' ? undefined : v))];  // claves internas y fuentes no las ve el alumno
  for (const idea of def.ideas) {
    for (const v of Teoria.grilla(idea.juega.controles)) textos.push(plano(idea.juega.lectura(Object.assign({}, Teoria.inicio(idea.juega), v))));
    for (let s = 0; s < 120; s++) { textos.push(JSON.stringify(idea.ahoraTu.generar(s), (k, v) => (k === '_q' ? undefined : v))); textos.push(JSON.stringify(idea.resuelve.generar(s), (k, v) => (k === '_q' ? undefined : v))); }
  }
  for (const t of textos) {
    assert.ok(!/NaN|undefined|Infinity|\[object/.test(t), t.slice(0, 200));
    assert.ok(!/alcohol|licor|cerveza|pisco|\bvino\b|\bron\b/i.test(t), (t.match(/.{40}(alcohol|licor|cerveza|pisco|vino|ron).{20}/i) || [t.slice(0, 100)])[0]);
    assert.ok(!/"c-[dh]"/.test(t), 'verde o carmín');
    assert.ok(!/\d\.\d/.test(t.replace(/"(tam|nivel|tono|_v|valor|total|puro|x|min|max|paso|velocidad)":-?[\d.]+/g, '').replace(/"version":"[\d.]+"/, '').replace(/https?:[^"]+/g, '')), (t.match(/.{30}\d\.\d.{20}/) || [''])[0]);
    assert.ok(!/\b1 (quilates|kilos|litros|gramos|partes)\b/.test(t), (t.match(/.{30}\b1 (quilates|kilos|litros|gramos|partes).{10}/) || [''])[0]);
  }
});

test('cifras de cuatro dígitos sin espacio y «%» pegado con espacio duro en lo generado', () => {
  for (const idea of def.ideas) for (let s = 0; s < 120; s++) {
    const a = idea.ahoraTu.generar(s), t = [a.pregunta, ...a.opciones.map(o => `${o.texto} ${o.siFuera || ''}`)].join(' ');
    assert.ok(!/\b\d \d{3}\b/.test(t), t);
    assert.ok(!/\d %/.test(t), `«%» con espacio que parte: ${t}`);
  }
});

// Correcciones del auditor (10 dic, rutinas/auditoria/aritmetica.mezclas-y-aleaciones.md). Cada prueba fallaba antes.
test('auditor M1: la Predice de la idea 3 no usa los precios del juego (en la grilla se leía 1 kg + 2 kg → S/ 12)', () => {
  const aspa = def.ideas.find(i => i.id === 'aspa'), datos = aspa.predice.datos.join(' ');
  const precios = [...new Set(Teoria.grilla(aspa.juega.controles).flatMap(v => (plano(aspa.juega.lectura(Object.assign({}, Teoria.inicio(aspa.juega), v))).match(/S\/\s\d+/g) || [])))];
  for (const p of ['S/ 8', 'S/ 14']) assert.ok(!datos.replace(/ /g, ' ').includes(p + ' '), `la Predice usa ${p}, un precio del juego`);
  assert.ok(precios.length > 2, 'la lectura del juego dice precios');
});

test('auditor M4: concordancia en lo generado (la pasas, del pulpa, se sacan 1 L, unidades)', () => {
  for (const idea of def.ideas) for (let s = 0; s < 200; s++) {
    for (const g of [idea.ahoraTu.generar(s), idea.resuelve.generar(s)]) {
      const t = JSON.stringify(g, (k, v) => (k === '_q' ? undefined : v));
      assert.ok(!/\bla pasas\b|\bla lentejas\b|\bdel pulpa\b|\bdel sal\b|se sacan 1 L|las \d+ unidades/.test(t), (t.match(/.{30}(la pasas|del pulpa|del sal|se sacan 1 L|las \d+ unidades).{10}/) || [''])[0]);
    }
  }
});

test('auditor M3 y B: la ley se escribe con tres decimales y la regla avisa que su L no es la de litros', () => {
  const q = def.ideas.find(i => i.id === 'quilates');
  assert.match(q.regla.texto, /no es la de litros/);
  const t = JSON.stringify([q.mira, q.regla, q.ejemplos, q.predice]);
  assert.ok(!/0,75(?!\d)/.test(t), (t.match(/.{30}0,75(?!\d).{10}/) || [''])[0]);
});

test('auditor B: MZ-K100 (quilates como porcentaje) solo en la idea de quilates', () => {
  for (const idea of def.ideas.filter(i => i.id !== 'quilates')) for (let s = 0; s < 200; s++) {
    for (const o of idea.ahoraTu.generar(s).opciones) assert.notEqual(o.error, 'MZ-K100', `${idea.id} ${s}: ${o.siFuera}`);
  }
});

test('auditor M5: «En el mundo» de la idea 1 dice que la SBS publica compra y venta', () => {
  const t = JSON.stringify(def.ideas[0].mundo.parrafos);
  assert.match(t, /compra/); assert.match(t, /venta/);
});

test('auditor M6: «S/» va pegado a su número con espacio duro (en el celular se partía «S/» al final del renglón)', () => {
  const t = JSON.stringify(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.juega.mision, [0, 1, 2, 3].map(s => [i.ahoraTu.generar(s), i.resuelve.generar(s)])]), (k, v) => (k === '_q' ? undefined : v));
  assert.ok(!/S\/ [\d?…]/.test(t), (t.match(/.{30}S\/ [\d?…].{10}/) || [''])[0]);
});

// Lector en frío, ronda 1 (10 dic, rutinas/frio/aritmetica.mezclas-y-aleaciones.md). Cada prueba fallaba antes.
test('lector: lo puro y el agua (o el oro y el cobre) no son del mismo gris; el agua entra al bidón', () => {
  const [z, a] = def.ideas[1].juega.dibujo({ Z: 2, A: 4 }).datos.escenas[0].items;
  assert.ok(z.tono > a.tono + 0.2, 'zumo más oscuro que el agua');
  const [oro, cu] = def.ideas[5].juega.dibujo({ ORO: 20, CU: 20 }).datos.items;
  assert.ok(oro.tono > cu.tono + 0.2, 'oro más oscuro que el cobre');
  const lee = def.ideas[3].lee.tarjetas[1].dibujo.datos;
  assert.deepEqual(lee.signos, ['→', '→']); assert.equal(lee.items[0].titulo, 'Lo que entra'); assert.equal(lee.items[1].icono, 'bidon');
});

test('lector: la regla 1 presenta C y P; la ganancia no lleva el turquesa del precio; Luma no dice solo «kilo»', () => {
  assert.match(def.ideas[0].regla.texto, /P₁/); assert.match(def.ideas[0].regla.texto, /C₁/);
  const v = def.ideas[4];
  assert.ok(!v.juega.controles.find(c => c.id === 'G').color, 'control de ganancia sin color');
  assert.ok(!JSON.stringify(v.juega.lectura({ C2: 4, G: 25 })).includes('c-i'), 'lectura: la ganancia en tinta');
  assert.ok(!/"c-i","t":"\+/.test(JSON.stringify(v.juega.dibujo({ C2: 4, G: 25 }))), 'figura: la ganancia en tinta');
  assert.match(v.ahoraTu.voz, /litro/);
});

test('lector: tarjetas de ejemplos (tiras sin el resultado, 64 = 80 − 16, merma, cadena, C₂)', () => {
  const ej = (id, t) => def.ideas.find(i => i.id === id).ejemplos.find(e => e.titulo === t);
  for (const t of ['Sacar y completar una vez', 'Los litros de zumo']) assert.equal(ej('retirar-reponer', t).figura.datos.tiras.length, 1, t);
  assert.match(plano(ej('retirar-reponer', 'Los litros de zumo').solucion), /80 − 16 = 64/);
  assert.match(plano(ej('venta', 'Merma y ganancia').solucion), /merma/);
  assert.equal(ej('quilates', 'El oro de una cadena').figura.datos.items[0].icono, 'cadena');
  const q = def.ideas.find(i => i.id === 'quilates');
  assert.ok(!/(^|[^a-z])x = /.test(plano(ej('quilates', 'Oro puro para subir a 18').solucion)));
  for (let s = 0; s < 60; s++) assert.ok(!/\(x\)|x = /.test(plano(q.ahoraTu.generar(s).solucion) + plano(q.resuelve.generar(s).pasos)), `semilla ${s}`);
  assert.match(JSON.stringify(ej('aspa', 'El aspa con agua').figura.datos), /agua 0/);
});

test('mesa «La media en equilibrio»: la pintura junta dos concentraciones intermedias y los cinco retos conservan su número (22 dic 2026)', () => {
  const m = def.laboratorio[0], I = m.invitaciones, lee = v => plano(m.lectura(v)).replace(/\u00a0/g, ' ');
  assert.equal(m.id, 'balanza-3d');
  assert.deepEqual(m.controles.map(c => c.id), ['caso', 'C1', 'C2', 't']);
  assert.equal(I.length, 5);
  const v = (caso, C1, C2) => ({ caso, C1, C2, t: 1 });
  // A mano. Pintura: 2 L al 20 % y 1 L al 50 % traen 0,4 + 0,5 = 0,9 L de azul en 3 L: 30 %. 6 L y 3 L: 1,2 + 1,5 = 2,7 en 9: 30 %.
  // 1 L y 1 L: 0,7 en 2: 35 %. 3 L y 6 L (como abre): 0,6 + 3 = 3,6 en 9: 40 %.
  assert.equal(lee(v('pintura', 2, 1)), 'Azul en la mezcla: 30 %');
  assert.equal(lee(v('pintura', 1, 1)), 'Azul en la mezcla: 35 %');
  assert.equal(lee(v('pintura', 3, 6)), 'Azul en la mezcla: 40 %');
  assert.match(lee({ caso: 'pintura', C1: 2, C2: 1, t: 0 }), /todavía cae a la izquierda/);
  // Reto 4 (posición 3): el mismo de antes, con la meta que ahora pide el doble de la más clara.
  assert.match(I[3].texto, /30 % de azul/);
  assert.deepEqual([[2, 1], [4, 2], [6, 3], [8, 4], [1, 1], [1, 2], [3, 1]].map(([a, b]) => I[3].logrado(v('pintura', a, b))), [true, true, true, true, false, false, false]);
  assert.equal(I[3].logrado(v('jugo', 7, 3)), false);   // 30 % de zumo en el refresco no es la pintura
  // Los otros cuatro siguen en su lugar. Café: 1 kg de S/ 24 y 3 kg de S/ 36 dan (24 + 108) ÷ 4 = 33. Oro: 3 g de 12 y 1 g de 24, 60 ÷ 4 = 15.
  assert.deepEqual([I[0].logrado(v('cafe', 1, 3)), I[0].logrado(v('cafe', 3, 1)), I[4].logrado(v('oro', 3, 1)), I[4].logrado(v('oro', 1, 3))], [true, false, true, false]);
  assert.deepEqual([I[1].logrado(v('pintura', 9, 1)), I[1].logrado(v('pintura', 5, 4))], [true, false]);
  assert.deepEqual([I[2].logrado(v('pintura', 4, 2), [v('pintura', 2, 1), v('pintura', 4, 2)]), I[2].logrado(v('pintura', 4, 2), [v('jugo', 2, 1), v('pintura', 4, 2)])], [true, false]);
  // Ningún reto se cumple al abrir, y lo que ve el alumno de la mesa no nombra bebidas ni grados.
  for (const x of I) assert.equal(x.logrado(Teoria.inicio(m), []), false, x.texto);
  const visto = JSON.stringify([m.titulo, m.consigna, m.controles, I]) + Teoria.grilla(m.controles).filter(q => q.t === 1 || q.t === 0).map(q => lee(q) + m.dibujo(q).datos.alt).join(' ');
  assert.ok(!/alcohol|licor|cerveza|pisco|\bvino\b|\bron\b|grados|°|blanca/i.test(visto), (visto.match(/.{30}(alcohol|licor|grados|°|blanca).{20}/i) || [''])[0]);
});
