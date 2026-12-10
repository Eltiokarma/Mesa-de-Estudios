// Pruebas de «Electrostática» (fis-electro): casos.json (calculados aparte, con un script que no usa el generador), un
// recálculo independiente en 600 problemas (en SI, con k = 9e9 y e = 1,6e-19; el contacto, moviendo carga hasta igualar;
// la serie, desde la carga común), cada distractor con el valor que dice su explicación, tipos por idea, colores de la
// unidad, códigos de error y su respaldo, y el recuadro «Datos» en 400 semillas.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');

const K = 9e9, E = 1.6e-19;
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'electrones': return d.q * 1e-9 / E / 1e10;
    case 'contacto': { let a = d.a, b = d.b; for (let k = 0; k < 200; k++) { const paso = (a - b) / 4; a -= paso; b += paso; } return a; }
    case 'fuerza': return K * d.a * 1e-9 * d.b * 1e-9 / (d.r / 100) ** 2 * 1e6;
    case 'proporcion': return d.F0 * d.kq / (d.kr * d.kr);
    case 'campoPunto': return K * d.Q * 1e-9 / (d.r / 100) ** 2 / 1000;
    case 'dosFuentes': { // componente hacia la segunda carga: la primera (positiva) empuja hacia allá; la segunda, según su signo
      const e1 = K * d.a * 1e-9 / (d.x / 100) ** 2, e2 = K * d.b * 1e-9 / (d.y / 100) ** 2;
      return Math.abs(e1 - e2) / 1000;
    }
    case 'potencialDos': return K * d.a * 1e-9 / (d.x / 100) + K * d.b * 1e-9 / (d.y / 100);
    case 'trabajo': return d.q * 1e-9 * (d.Va - d.Vb) * 1e9;
    case 'serieEq': return 1 / (1 / d.a + 1 / d.b);
    case 'voltajeSerie': return d.V / (1 / d.a + 1 / d.b) / d.a;
    case 'energia': return 0.5 * d.C * 1e-6 * d.V ** 2 * 1e6;
    case 'cambio': return d.ais ? d.U0 * d.k : d.U0 / d.k;
    default: throw new Error(`tipo sin recálculo: ${d.tipo}`);
  }
}
const cerca = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));

test('casos.json: la respuesta calculada aparte es la del generador', () => {
  assert.ok(casos.casos.length >= 15);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla), ok = p.alternativas.find(a => a.correcta);
    assert.ok(cerca(ok.valor, c.esperado.respuesta), `semilla ${c.semilla}`);
    assert.equal(ok.texto, c.esperado.texto);
    assert.deepEqual(p._datos, c.entrada);
  }
});

test('recálculo independiente en 600 problemas: una sola correcta y es la recalculada', () => {
  const tipos = new Set();
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), ok = p.alternativas.filter(a => a.correcta);
    tipos.add(p._datos.tipo);
    assert.equal(ok.length, 1, `semilla ${s}`);
    assert.ok(cerca(ok[0].valor, recalcular(p)), `semilla ${s} ${p._datos.tipo}: ${ok[0].valor} y ${recalcular(p)}`);
    assert.ok(cerca(p.respuesta.valor, ok[0].valor));
  }
  assert.equal(tipos.size, gen.TIPOS.length, 'salen todos los tipos');
});

test('alternativas: 4 o 5, distintas, ninguna a menos del 2 %, y cada explicación dice el valor de su alternativa (1500 semillas)', () => {
  const letras = {};
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta);
    letras[ok.letra] = (letras[ok.letra] || 0) + 1;
    assert.ok(p.alternativas.length >= 4 && p.alternativas.length <= 5, `semilla ${s}`);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `semilla ${s}: textos repetidos`);
    for (const a of p.alternativas) {
      if (a.correcta) continue;
      assert.ok(Math.abs(a.valor - ok.valor) >= 0.02 * Math.abs(ok.valor), `semilla ${s}: ${a.texto} a menos del 2 %`);
      assert.ok(a.error.explicacion.includes(a.texto), `semilla ${s}: la explicación de ${a.error.id} no dice «${a.texto}»`);
      assert.ok(!/\b[A-E]\)|alternativa [A-E]\b/.test(a.error.explicacion), 'no nombra letras');
      assert.match(a.error.id, /^[A-Z][A-Z0-9-]+$/);
      assert.ok(['documentado', 'hipotesis', 'parcial'].includes(a.error.respaldo));
      assert.ok(a.error.fuente.startsWith('docs/investigacion/'));
      // «unos» si el texto redondea el valor; exacto si no
      const visto = Math.abs(+a.texto.replace(/\s/g, '').replace(/[−+]/, '').match(/\d+(?:,\d+)?/)[0].replace(',', '.'));
      assert.equal(/^unos /.test(a.texto), !cerca(visto, Math.abs(a.valor)), `semilla ${s}: «${a.texto}» para ${a.valor}`);
    }
  }
  for (const l of 'ABCD') assert.ok(letras[l] > 1500 * 0.12, `la correcta casi nunca cae en ${l}: ${JSON.stringify(letras)}`);
  assert.ok(Math.max(...Object.values(letras)) < 1500 * 0.4, JSON.stringify(letras));
});

test('tipos por idea: las seis ideas de la unidad, cada tipo con su nivel', () => {
  const def = require('../../contenido/teoria/fisica/electrostatica.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), def.ideas.map(i => i.id));
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 80; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); assert.equal(p._datos.nivel, gen.NIVEL[p._datos.tipo]); }
    assert.deepEqual([...vistos].sort(), [...gen.TIPOS_POR_IDEA[idea]].sort());
  }
});

test('un color por magnitud, el de la unidad: q naranja, r turquesa, F carmín, V violeta', () => {
  const esperado = { q: 'o', r: 'i', F: 'h', V: 'f' };
  for (let s = 0; s < 300; s++) for (const [k, v] of Object.entries(gen.generar(s).variables)) assert.equal(v.color, esperado[k], `semilla ${s}: ${k}`);
});

test('datos en líneas cortas, sin la respuesta ni consejos; nada roto ni crudo (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta);
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `semilla ${s}`);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!l.includes(ok.texto), `semilla ${s}: los datos traen la respuesta`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l));
    }
    const todo = JSON.stringify([p.enunciado, p.pregunta, p.datos, p.alternativas.map(a => [a.texto, a.error && a.error.explicacion]), p.solucion]);
    assert.ok(!/NaN|undefined|Infinity|\[object/.test(todo), `semilla ${s}`);
    assert.ok(!/\^|\d\.\d/.test(todo), `semilla ${s}: «^» o decimal con punto`);
  }
});

// Auditoría del 10 dic: olvidar el cuadrado (o poner 2 · r) se cuenta en SI; antes salía con el atajo de nC y cm, cien
// veces mayor que lo que de verdad da ese error.
test('EL-R2 y EL-DOBLE: el valor que da ese error en SI (600 semillas)', () => {
  let vistos = 0;
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), d = p._datos;
    for (const a of p.alternativas) {
      if (a.correcta) continue;
      let esp = null;
      if (d.tipo === 'fuerza' && a.error.id === 'EL-R2') esp = K * d.a * 1e-9 * d.b * 1e-9 / (d.r / 100) * 1e6;
      if (d.tipo === 'campoPunto' && a.error.id === 'EL-R2') esp = K * d.Q * 1e-9 / (d.r / 100) / 1000;
      if (d.tipo === 'campoPunto' && a.error.id === 'EL-DOBLE') esp = K * d.Q * 1e-9 / (2 * d.r / 100) / 1000;
      if (d.tipo === 'dosFuentes' && a.error.id === 'EL-R2') esp = Math.abs(K * d.a * 1e-9 / (d.x / 100) - K * d.b * 1e-9 / (d.y / 100)) / 1000;
      if (esp === null) continue;
      vistos++;
      assert.ok(cerca(a.valor, esp), `semilla ${s} ${d.tipo} ${a.error.id}: ${a.valor} y ${esp}`);
    }
  }
  assert.ok(vistos > 50, `vistos: ${vistos}`);
});
