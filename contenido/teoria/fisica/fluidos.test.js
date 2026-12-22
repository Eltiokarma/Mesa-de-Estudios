// Prueba propia de «Fluidos» (fisica.fluidos): las cuentas de los 90 ejemplos rehechas con fórmulas escritas aquí (no
// las del archivo), un color por magnitud (P naranja, V turquesa, h, x y E violeta, F carmín, T en tinta; h y E nunca en
// la misma idea, ni h y x), las letras de nivel 3 repartidas, «Ahora tú» con cuatro alternativas y de otro tipo que «Así se
// resuelve», nada roto en 400 semillas, todas las figuras dentro de la tarjeta y sin rótulos encimados, y Juliaca a
// 0,62 atm como en Química. El validador común (teoria.test.js) corre además las reglas de calidad 2.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../../nucleo/kit/piezas/fis-fluidos.js');
const def = require('./fluidos.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}`
  : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : x.llave ? plano(x.llave) : '');
const sinEsp = s => s.replace(/[\s   ]/g, '');
const fm = (n, d = 2) => (Math.round(Math.abs(n) * 10 ** d) / 10 ** d).toString().replace('.', ',');
const r = Math.sqrt;

test('las cuentas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  const E = {
    1: [80 / 0.02, 200 / 0.004 / 1000, 9 / 0.01, 800 * 0.5, 1500 * 0.2, 5 * 10 / (25 * 20 / 10000), 540 / 200 * 1000, 1000 * 1.2 * 10, 0.6 / 0.0005 * 10,
      300 / (4 / 10000) / 1000, 3 * 2 * 10 / (20 * 5 / 10000), 2500 * 0.2 ** 3 * 10 / 0.2 ** 2, 30 / 0.02, 20 / (0.01 - 0.002), 'La persona, 12,5 veces'],
    2: [1000 * 10 * 3 / 1000, 100 + 20, 63 + 100, 800 * 10 * 2, 45000 / (1000 * 10), 13600 * 10 * 0.05, 800 * 10 * 0.2 + 1000 * 10 * 0.3, (300 - 100) * 1000 / (1000 * 10),
      1000 * 10 * (4 - 1.5) / 1000, (100 + 60) - (63 + 60), 83 - 2 * (113 - 83) / 3, 100 + (800 * 10 * 0.4 + 1000 * 10 * 0.6) / 1000, 13600 * 0.3 / 1000, 1000 * 10 * (0.9 - 0.2), 63000 / (1000 * 10)],
    3: [1.2, 800 * 20 / 1000, 68000 / (13600 * 10), 1000 * 10 * 0.3, 1000 * 12 / 10, 100 + 13600 * 10 * 0.2 / 1000, 800 * 15 / 1000 / 2, 0.62 * 76, 1000 * 27.2 / 13600,
      100 - 1000 * 10 * 0.4 / 1000, 13600 * 10 * 0.15 / 1000, 25 - 800 * 25 / 1000, 100000 / (1000 * 10), 1000 * 12 / 16, 1.2 * 10 * 100 / (13600 * 10) * 1000],
    4: [50 * 200 / 10, 5000 / 25, 30 / 10, 60 / 0.002, 5 * 2000 / 100, 40 * (10 / 2) ** 2, 6280 / (3.14 * 0.1 ** 2), 2 / (5 / 50), 150 * 40 / 10, 15 / (3000 / 200),
      1000 * 10 / (20 / 4) ** 2, 6 * 30 / 4, 120 * (0.04 * 10000 / 8), 250 * (500 / 5) / 10, 12000 / 0.06],
    5: [1000 * 10 * 0.002, 30 - 8, 15 - 9, 900 / 1000 * 100, 800 * 10 * 0.0005, 6 / (1000 * 10) * 1e6, (26 / 10) / ((26 - 16) / (1000 * 10)), 1000 * 0.003, 20 - 20 * 600 / 1000, (300 + 140) / 1000,
      (1000 - 600) * 0.02, 10 * (1000 / 500 - 1), 600 / (1000 * 10 * 0.1 - 500 * 10 * 0.1), 20 - 800 / 1000 * (20 - 15), 10 * 3400 / 13600],
    6: [0.0002 * 3 * 1000, 6 * 1 / 2, 10 / 0.5, r(2 * 10 * 0.8), 500 * (4 ** 2 - 2 ** 2), 1.5 * (4 / 2) ** 2, 0.000628 / (3.14 * 0.01 ** 2), 60 / 600 / 0.25,
      150 - 500 * (36 - 4) / 1000, 6 ** 2 / (2 * 10), 120 - 500 * ((6 / 3) ** 4 - 1) / 1000, 2 * r(6000 / (500 * 3)), r(2 * 10 * 1.25) * r(2 * 0.8 / 10),
      0.628 / (3.14 * 0.01 ** 2 * 2), 100 + 10 - 500 * (4 - 1) / 1000],
  };
  def.ideas.forEach((idea, i) => {
    assert.equal(idea.ejemplos.length, 15);
    idea.ejemplos.forEach((ej, j) => {
      const esp = E[i + 1][j], resp = sinEsp(plano(ej.respuesta));
      const ok = typeof esp === 'string' ? resp.includes(sinEsp(esp)) : [0, 1, 2, 3].some(d => resp.includes(fm(esp, d)));
      assert.ok(ok, `idea ${i + 1} ejemplo ${j + 1}: espero ${typeof esp === 'string' ? esp : fm(esp, 3)}, dice «${resp}»`);
    });
  });
});

test('letras de nivel 3: seis veces cada una, A a E; la respuesta dice el valor de esa alternativa y de ninguna otra', () => {
  const cuenta = {};
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.alternativas)) {
    const resp = sinEsp(plano(e.respuesta)).toLowerCase();
    const calzan = e.alternativas.map((a, k) => [k, sinEsp(a.replace(/^unos /, '')).toLowerCase()]).filter(([, a]) => resp.includes(a) && !e.alternativas.some(b => sinEsp(b).toLowerCase() !== a && sinEsp(b).toLowerCase().includes(a) && resp.includes(sinEsp(b).toLowerCase())));
    assert.equal(calzan.length, 1, `${e.titulo}: calzan ${calzan.map(c => c[1]).join(', ')}`);
    const L = 'ABCDE'[calzan[0][0]];
    cuenta[L] = (cuenta[L] || 0) + 1;
    // Cada alternativa incorrecta se nombra en el resuelto por su valor.
    const res = plano(e.solucion.map(s => s.texto));
    e.alternativas.forEach((a, k) => { const clave = (a.match(/\d[\d ,]*\d|\d/) || [a])[0].trim(); if (k !== calzan[0][0]) assert.ok(res.includes(clave), `${e.titulo}: el resuelto no explica «${a}»`); });
  }
  assert.deepEqual(cuenta, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('un color por magnitud, T en tinta (cierre del 3 dic: en naranja chocaba con P), y h con E o con x nunca en la misma idea', () => {
  const COLOR = { P: 'c-o', V: 'c-i', h: 'c-f', x: 'c-f', E: 'c-f', F: 'c-h' };
  const visto = {};
  const ir = (x, idea) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(y => ir(y, idea));
    if (typeof x.v === 'string' && x.v.startsWith('c-')) assert.ok(!/^T\b/.test(String(x.t)), `${idea}: T pintada de ${x.v}`);
    if (typeof x.v === 'string' && x.v.startsWith('c-') && COLOR[x.t]) { assert.equal(x.v, COLOR[x.t], `${idea}: ${x.t} en ${x.v}`); (visto[idea] = visto[idea] || new Set()).add(x.t); }
    for (const v of Object.values(x)) if (typeof v === 'object') ir(v, idea); };
  for (const i of def.ideas) {
    ir([i.lee, i.juega.leyenda, i.predice, i.mira, i.regla, i.mundo, i.ejemplos], i.id);
    for (let s = 0; s < 30; s++) { ir(i.resuelve.generar(s), i.id); ir(i.ahoraTu.generar(s), i.id); }
    const v = visto[i.id];
    assert.ok(!(v.has('h') && v.has('E')), `${i.id}: h y E, los dos violeta`);
    assert.ok(!(v.has('h') && v.has('x')), `${i.id}: h y x, los dos violeta`);
  }
  // Ningún color verde en la unidad (no puede ir junto al naranja de P ni al carmín de F).
  assert.ok(!JSON.stringify(def.ideas.map(i => [i.ejemplos, i.regla, i.mira])).includes('"c-d"'));
});

test('«Ahora tú»: cuatro alternativas distintas, otro tipo que «Así se resuelve», nada roto ni crudo en 400 semillas', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), b = i.resuelve.generar(s);
    assert.equal(a.opciones.length, 4, `${i.id} semilla ${s}: ${a.opciones.length} alternativas`);
    assert.equal(new Set(a.opciones.map(o => o.texto)).size, 4);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1);
    assert.notEqual(plano(a.pregunta), plano(b.enunciado));
    const t = JSON.stringify(a) + JSON.stringify(b);
    assert.ok(!/NaN|undefined|Infinity|\[object/.test(t), `${i.id} semilla ${s}: texto roto`);
    const vis = plano([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion.texto, a.solucion.ecuacion, b.enunciado, b.datos, b.pasos.map(p => [p.texto, p.ecuacion]), b.respuesta]);
    assert.ok(!/[_^]|1π|−1x| 1 ·/.test(vis), `${i.id} semilla ${s}: «_», «^» o un 1 de más en «${vis.match(/.{0,20}([_^]|1π|−1x| 1 ·).{0,20}/)}»`);
  }
});

test('todas las figuras caben con 4 de margen y ningún rótulo pisa a otro', () => {
  const figs = [];
  const agrega = (fg, donde) => { if (fg && fg.datos) { if (Array.isArray(fg.datos.pasos)) fg.datos.pasos.forEach((d, k) => figs.push([{ escena: d.escena, ...d }, `${donde} paso ${k}`])); else figs.push([fg.datos, donde]); } };
  for (const i of def.ideas) {
    for (const t of i.lee.tarjetas) agrega(t.dibujo, `${i.id} lee`);
    const ctl = i.juega.controles, combos = [{}];
    for (const c of ctl) { const vs = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso); const nuevos = []; for (const b of combos) for (const v of vs) nuevos.push({ ...b, [c.id]: v }); combos.splice(0, combos.length, ...nuevos); }
    for (const v of combos) agrega(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    agrega(i.predice.dibujo, `${i.id} predice`); agrega(i.predice.revelar, `${i.id} revelar`);
    agrega({ datos: i.mira.datos }, `${i.id} mira`); agrega(i.regla.dibujo, `${i.id} regla`);
    i.ejemplos.forEach((e, k) => agrega(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 60; s++) { const b = i.resuelve.generar(s); agrega(b.dibujo, `${i.id} resuelve ${s}`); }
  }
  // Las mesas en 2D (pieza fis-fluidos); la 3D «El cubo en el tanque» tiene su prueba aparte, al final.
  for (const m of def.laboratorio.filter(x => x.pieza === 'fis-fluidos')) { const c0 = m.controles; const v = Object.fromEntries(c0.map(c => [c.id, c.inicio])); agrega(m.dibujo(v), m.id);
    for (const c of c0) for (const x of (c.opciones ? c.opciones.map(o => o.valor) : [c.min, c.max])) agrega(m.dibujo({ ...v, [c.id]: x }), `${m.id} ${c.id}=${x}`); }
  assert.ok(figs.length > 100);
  const { W, ALTO } = P.constantes;
  for (const [d, donde] of figs) {
    const s = P.dibujar(d);
    assert.ok(!/NaN|undefined|Infinity|_\{/.test(s), `${donde}: SVG roto`);
    const { cajas, formas } = P.cajas(d);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 3.5 && c.x1 <= W - 3.5 && c.y0 >= 3.5 && c.y1 <= ALTO - 3.5,
      `${donde}: «${c.t || 'objeto'}» se sale (${c.x0.toFixed(1)}, ${c.y0.toFixed(1)}, ${c.x1.toFixed(1)}, ${c.y1.toFixed(1)})`);
    for (let a = 0; a < cajas.length; a++) for (let b = a + 1; b < cajas.length; b++) {
      const p = cajas[a], q = cajas[b];
      assert.ok(!(p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1), `${donde}: «${p.t}» pisa «${q.t}»`);
    }
  }
});

test('Juliaca y el Titicaca a 0,62 atm (unos 63 kPa), como en Gases; P naranja y V turquesa', () => {
  const t = JSON.stringify(def);
  assert.match(t, /0,62 atm/);
  assert.ok(!/64 kPa|0,6 atm\b/.test(t));
  const gases = require('../quimica/gases.js');
  assert.match(JSON.stringify(gases), /0,62 atm/);
});

test('Predice: datos sin fórmula y la misión no está cumplida al abrir', () => {
  for (const i of def.ideas) {
    for (const d of i.predice.datos) assert.ok(!/[=]\s*[A-Za-zρ]|\/ A|ρ ·/.test(plano(d)) || /^A₂ = 20 · A₁$/.test(plano(d)), `${i.id}: «${plano(d)}» parece fórmula`);
    const v = Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]));
    assert.ok(!i.juega.mision.logrado(v), `${i.id}: misión cumplida al abrir`);
  }
});

test('el avance (nucleo/avance.js, REHECHAS_E6): predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las seis de antes', () => {
  const A = require('../../../nucleo/avance.js');
  const U = 'fisica.fluidos';
  const antes = ['presion-profundidad', 'vasos-comunicantes', 'prensa-hidraulica', 'empuje', 'tension-superficial', 'bernoulli'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionFL, 1); assert.equal(est.estudiadaFL, 1);
  for (const id of antes.filter(i => i !== 'tension-superficial')) assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
  assert.ok(est.marcadas[U], 'terminó las seis de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { empuje: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: le quedan por hacer');
  assert.deepEqual(def.ideas.map(i => i.id), ['presion', ...antes.filter(i => i !== 'tension-superficial')]);
});

// Cierre (3 dic): el lector en frío vio «V_s», «ρ_L» y «ρ_c» en el «Vale si» de empuje. Ningún texto que ve el alumno
// (fuera de las figuras, que bajan «_{…}» a subíndice) trae «_» ni «^» crudos (lecciones e10-e11, 2).
test('ningún «_» ni «^» crudo en lo que se lee: Lee, Juega, Predice, Mira, regla con su «Vale si», mundo, ejemplos y glosario', () => {
  const malos = [];
  const mira = (x, donde) => { const t = plano(x); if (/[_^]/.test(t)) malos.push(`${donde}: «${t.match(/.{0,20}[_^].{0,20}/)[0]}»`); };
  for (const i of def.ideas) {
    i.lee.tarjetas.forEach((t, k) => { mira([t.titulo, t.texto, t.ecuacion], `${i.id} lee ${k + 1}`); });
    const j = i.juega, v = Object.fromEntries(j.controles.map(c => [c.id, c.inicio]));
    mira([j.consigna, j.mision.texto, j.mision.bien, j.mision.pista, j.voz, j.leyenda.map(l => [l.s, l.t]), j.lectura(v), j.controles.map(c => c.etiqueta)], `${i.id} juega`);
    mira([i.predice.pregunta, i.predice.datos, i.predice.opciones.map(o => [o.texto, o.siFuera]), i.predice.coincide], `${i.id} predice`);
    i.mira.pasos.forEach((p, k) => mira([p.texto, p.ecuacion], `${i.id} mira ${k + 1}`));
    mira([i.regla.texto, i.regla.ecuacion, i.regla.condicion, i.regla.voz], `${i.id} regla`);
    const m = i.mundo;
    mira([m.hecho, m.parrafos, m.pregunta.texto, m.pregunta.opciones.map(o => [o.texto, o.siFuera]), m.pregunta.porque, m.fuente], `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => mira([e.titulo, e.enunciado, e.datos, e.alternativas, (e.solucion || []).map(p => [p.texto, p.ecuacion]), e.respuesta], `${i.id} ejemplo ${k + 1}`));
  }
  for (const g of def.glosario || []) mira([g.termino, g.def, g.simple, g.ejemplos], `glosario ${g.termino}`);
  assert.deepEqual(malos, []);
});

// Cierre (3 dic): ningún distractor a menos del 2 % de la correcta (lecciones e10-e11, 15). Antes, con 1 y 8 m/s,
// «32 000 Pa» quedaba junto a «31 500 Pa», y en el ejemplo 2.12 «110 kPa» y «108 kPa» junto a «109,2 kPa».
test('ningún distractor a menos del 2 % de la correcta, en «Ahora tú» (400 semillas) y en los ejemplos', () => {
  const val = t => +((plano(t).replace(/(\d)[  ](?=\d{3}\b)/g, '$1').match(/\d+(?:,\d+)?/) || ['NaN'])[0].replace(',', '.'));
  for (const i of def.ideas) {
    for (let s = 0; s < 400; s++) {
      const a = i.ahoraTu.generar(s), k = val(a.opciones.find(o => o.correcta).texto);
      for (const o of a.opciones) if (!o.correcta) assert.ok(Math.abs(val(o.texto) - k) / k >= 0.02, `${i.id} semilla ${s}: «${plano(o.texto)}» junto a ${k}`);
    }
    i.ejemplos.forEach((e, j) => {
      if (!e.alternativas) return;
      const r = val(plano(e.respuesta).split('=').pop());
      for (const x of e.alternativas.map(val)) if (x !== r) assert.ok(Math.abs(x - r) / r >= 0.02, `${i.id} ejemplo ${j + 1}: ${x} junto a ${r}`);
    });
  }
});

// Mesa 3.0 (17 dic): «El cubo en el tanque», en 3D. Primera del laboratorio; sus casos salen de nucleo/flotacion3d.js y son
// distintos entre sí (flota, entre dos líquidos, al fondo); los rótulos llevan los números de la lectura.
test('El cubo en el tanque: primera mesa, casos variados y rótulos con los números del motor', () => {
  const FL = require('../../../nucleo/flotacion3d.js'), Kit = require('../../../nucleo/kit/kit.js');
  const mesa = def.laboratorio[0];
  assert.equal(mesa.id, 'cubo-tanque'); assert.equal(mesa.pieza, 'fis-flota-3d');
  assert.ok(def.laboratorio.length <= 5);
  assert.deepEqual(def.laboratorio.slice(1).map(m => m.id), ['buzo-libre', 'bloque-libre']);
  assert.ok(def.requiere.includes('/nucleo/flotacion3d.js') && def.requiere.indexOf('/plantillas/fluidos/motor.js') < def.requiere.indexOf('/nucleo/flotacion3d.js'));
  const ops = id => mesa.controles.find(c => c.id === id).opciones.map(o => o.valor);
  const destinos = new Set();
  for (const cuerpo of ops('cuerpo')) for (const liquido of ops('liquido')) {
    const v = { cuerpo, liquido, lado: 14, t: 100 }, d = mesa.dibujo(v).datos, e = FL.equilibrio(v);
    destinos.add(e.destino);
    assert.ok(Math.abs(d.E - e.E) < 1e-9 && Math.abs(d.W - e.W) < 1e-9 && Math.abs(d.N - e.N) < 1e-9);
    assert.ok(d.textos.E.includes(Kit.formatear(e.E, 1)) && mesa.lectura(v).join('').includes(Kit.formatear(e.E, 1)));
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(d.textos) + d.alt));
  }
  assert.deepEqual([...destinos].sort(), ['entre', 'flota', 'fondo']);
  assert.ok(ops('cuerpo').length * ops('liquido').length >= 25);
  assert.ok(mesa.invitaciones.length >= 3 && mesa.invitaciones.length <= 6);
});
