// Prueba propia de «Ondas electromagnéticas» (fisica.ondas-electromagneticas): las respuestas de los 60 ejemplos rehechas
// con cuentas escritas aquí, los generadores rehechos leyendo su enunciado, las letras de nivel 3 repartidas, nada crudo
// en 400 semillas, las lecturas con los números del dibujo, los ids de siempre y las misiones. El validador común
// (teoria.test.js) corre además las reglas de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./ondas-electromagneticas.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) : x.sup ? plano(x.sup[0]) + plano(x.sup[1])
  : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : x.llave ? plano(x.llave) : '');
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
// Primer número de un texto, con «× 10ⁿ» y potencias solas.
function numero(txt) {
  const t = plano(txt).replace(/\u00a0/g, ' ').replace(/(\d) (?=\d{3}\b)/g, '$1');
  const m = /(−?\d+(?:,\d+)?)(?:\s×\s10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/.exec(t);
  if (!m) return NaN;
  let base = +m[1].replace('−', '-').replace(',', '.');
  let e = m[3] ? +[...m[3]].map(c => SUP.indexOf(c)).join('') * (m[2] ? -1 : 1) : 0;
  const sola = /^[^\d]*10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/.exec(t);
  if (sola && !m[3]) { base = 1; e = +[...sola[2]].map(c => SUP.indexOf(c)).join('') * (sola[1] ? -1 : 1); }
  return base * 10 ** e;
}
const idea = id => def.ideas.find(i => i.id === id);

// c = 300 000 km/s = 0,3 m/ns = 300 m·MHz. null: la respuesta es una elección, que se comprueba aparte.
const KMS = 3e5;
const ESPERADO = {
  'campos-cruzados': [600 / 3e8, 0.3 * 400, 3e-8, null, null, 240 / 2 / 3e8, 20 / 8, 6 / 4, 0.3 * 50, null,
    2 * Math.PI / (Math.PI / 3), null, null, 3e8 * 8.85e-12 * 200 ** 2 / 2, null],
  'todas-a-c': [1.5e8 / KMS, 3 / KMS, KMS * 0.12 * 1000, null, KMS * 1000 * 3.15e7, 150 * 200, 1700 / 340, 5.4e7 / KMS / 60, null, 690 / 3,
    300 * 2, (4e-4 - 3.98e-4) * 1.5e8, 5 * 2 * 12 * 60 / 100, 80 - 50, null],
  espectro: [300 / 600, 300 / 1.5 * 1e6, null, null, null, 300 / 1.2, 3e17 / 400, 30 / 2.45, 300 / 75 / 2, 600e-9 / 3e8,
    90000 / 900, 1e6 / 500, 3e17 / 6e14, 300 / 108, null],
  'cambio-de-medio': [3e8 / 1.5, 3 / 2.5, 650 / 1.3, 5e14, null, 600 * 1.5 / 3e8, 3e17 / 4e14 / 1.25, 300 * 1.6, 560 / 400, 3000 / 600 * 1.5,
    null, 500 * 1.2 / 1.5, 900 / KMS * (1.5 - 1) * 1000, 1e6 / 500 * (1.5 - 1), null],
};

test('cuatro ideas en orden, con los ids de siempre, y 15 ejemplos cada una en tres niveles', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['campos-cruzados', 'todas-a-c', 'espectro', 'cambio-de-medio']);
  assert.deepEqual(def.laboratorio.map(m => m.id), ['onda-lugares-3d', 'onda-3d', 'regla-continua', 'onda-larga', 'cambio-medio']);
  assert.deepEqual(def.ideas.map(i => i.juega.controles.map(c => c.id).join()), ['E,L,t', 'tipo,dest,t', 'banda,u', 'col,n']);
  const OPC = [['c', 'aire', 'lento', 'debil'], ['c', 'x', 'radio'], ['c', 'mhz', 'inv', 'por'], ['c', 'v', 'l', 'nada']];
  def.ideas.forEach((i, k) => {
    assert.deepEqual(i.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]);
    for (const id of OPC[k]) assert.ok(i.predice.opciones.some(o => o.id === id), `${i.id}: falta la opción guardada ${id}`);
  });
});

test('las respuestas de los 60 ejemplos, rehechas por otro camino', () => {
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const esp = ESPERADO[i.id][k];
    if (esp === null) return;
    const dice = numero(plano(e.respuesta).replace(/^La [A-E]: /, '').replace(/^[^=≈]*[=≈]/, ''));
    assert.ok(Math.abs(dice - esp) <= Math.abs(esp) * 0.005, `${i.id} ${k + 1}: ${plano(e.respuesta)} frente a ${esp}`);
  });
});

test('en el nivel 3, la letra de la respuesta es la de la alternativa que vale, y las letras se reparten', () => {
  const cuenta = {};
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    if (!e.alternativas) return;
    const r = plano(e.respuesta), letra = (/^(?:La )?([A-E])\b/.exec(r) || [])[1];
    assert.ok(letra, `${i.id} ${k + 1}: ${r}`);
    cuenta[letra] = (cuenta[letra] || 0) + 1;
    const esp = ESPERADO[i.id][k], alt = plano(e.alternativas['ABCDE'.indexOf(letra)]);
    // La respuesta repite lo que dice su alternativa (su número, cuando tiene).
    if (esp !== null && !/^\d+\/\d+$/.test(alt)) {
      const n = numero(alt), m = numero(r.replace(/^(?:La )?[A-E]:?/, ''));
      if (Number.isFinite(n) && Number.isFinite(m)) assert.ok(Math.abs(n - m) <= Math.abs(m) * 0.025, `${i.id} ${k + 1}: ${alt} frente a ${r}`);
    }
  });
  const n = Object.values(cuenta);
  assert.equal(Object.keys(cuenta).length, 5, JSON.stringify(cuenta));
  assert.ok(Math.max(...n) - Math.min(...n) <= 3, JSON.stringify(cuenta));
});

test('nada crudo ni roto en 400 semillas de «Así se resuelve» y «Ahora tú»', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    for (const [nombre, o] of [['resuelve', i.resuelve.generar(s)], ['ahoraTu', i.ahoraTu.generar(s)]]) {
      const textos = [o.enunciado, o.pregunta, ...(o.datos || []), ...(o.pasos || []).flatMap(p => [p.texto, p.ecuacion]), o.respuesta,
        ...(o.opciones || []).flatMap(x => [x.texto, x.siFuera]), o.solucion && o.solucion.texto, o.solucion && o.solucion.ecuacion].map(plano).join(' ');
      assert.ok(!/undefined|NaN|\[object|null|[_^]/.test(textos), `${i.id} ${nombre} ${s}: ${textos.slice(0, 200)}`);
    }
  }
});

test('cada distractor de «Ahora tú» explica su valor y ninguno está a menos del 2 % de la correcta', () => {
  for (const i of def.ideas) for (let s = 0; s < 40; s++) {
    const a = i.ahoraTu.generar(s), ok = a.opciones.find(o => o.correcta), vok = numero(ok.texto);
    for (const o of a.opciones) {
      if (o.correcta) continue;
      const v = numero(o.texto);
      if (Number.isFinite(v) && Number.isFinite(vok)) assert.ok(Math.abs(v - vok) > Math.abs(vok) * 0.02, `${i.id} ${s}: ${plano(o.texto)} junto a ${plano(ok.texto)}`);
    }
  }
});

// Cada caso de los generadores, resuelto leyendo su enunciado (en otras unidades que el archivo).
const limpio = x => plano(x).replace(/\u00a0/g, ' ');
const val = (t, re) => { const m = re.exec(t); return m && numero(m[1]); };
const N = '((?:[\\d,]+(?: \\d{3})*(?: × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)|10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)';
const R = (a, b) => new RegExp(a + N + b);
const PARTES = { 'la mitad': 2, 'la tercera parte': 3, 'la cuarta parte': 4, 'la quinta parte': 5 };
const PREF = { kHz: 1e-3, MHz: 1, GHz: 1e3 };
function resolver(id, t) {
  if (id === 'campos-cruzados') {
    const k = Object.entries(PARTES).find(([p]) => t.includes(p));
    if (/magnético de una onda llega/.test(t)) return val(t, R('B = ', ' T')) * 3e8;
    return val(t, R('E = ', ' V/m')) / (k ? k[1] : 1) / 3 / 1e8;
  }
  if (id === 'todas-a-c') return /\beco\b/.test(t) ? 1.5e8 * val(t, R('', ' s después')) : val(t, R('', ' m')) / 1000 / KMS;
  if (id === 'espectro') {
    const f = /([\d,]+) (kHz|MHz|GHz)/.exec(t);
    if (f) return 300 / (numero(f[1]) * PREF[f[2]]) / (/antena/.test(t) ? 2 : 1);
    return 3e17 / val(t, R('', ' nm'));
  }
  const n = val(t, /n = ([\d,]+)/);
  if (/Cuánto tarda/.test(t)) return val(t, R('', ' m dentro')) / 1000 / (KMS / n);
  if (/índice de refracción\?/.test(t)) return 3e8 / val(t, R('avanza a ', ' m/s'));
  if (/rapidez/.test(t)) return KMS * 1000 / n;
  return val(t, R('', ' nm')) / n;
}
test('«Así se resuelve» y «Ahora tú»: cada respuesta sale al resolver su enunciado aparte', () => {
  for (const i of def.ideas) for (let s = 0; s < 60; s++) {
    const r = i.resuelve.generar(s), a = i.ahoraTu.generar(s), ok = a.opciones.find(o => o.correcta);
    for (const [t, dice] of [[limpio(r.enunciado), limpio(r.respuesta).replace(/^[^=≈\d]*[=≈]?/, '')], [limpio(a.pregunta), limpio(ok.texto)]]) {
      const esp = resolver(i.id, t);
      assert.ok(Math.abs(numero(dice) - esp) <= esp * 0.006, `${i.id} ${s}: «${t}» dice ${dice}, sale ${esp}`);
    }
    assert.equal(a.opciones.length, 4, `${i.id} ${s}`);
  }
});

test('las lecturas de «Juega» calculan con el valor que se muestra', () => {
  const [oem, viaje, esp, med] = def.ideas.map(i => i.juega);
  assert.match(limpio(oem.lectura({ E: 300, L: 4, t: 10 })), /= 300 V\/m · B = 10⁻⁶ T/);   // avanzó 3 de 4 m: sen(−270°) = 1
  assert.equal(limpio(oem.lectura({ E: 300, L: 4, t: 10.4 })), limpio(oem.lectura({ E: 300, L: 4, t: 10 })));
  assert.match(limpio(viaje.lectura({ tipo: 'x', dest: 'luna', t: 0.5 })), /1,5 × 10⁸ m; llega en 1,28 s/);
  assert.match(limpio(viaje.lectura({ tipo: 'x', dest: 'gps', t: 0.1 })), /en 0,067 s/);
  assert.match(limpio(esp.lectura({ banda: 'radio', u: 0 })), /1 m · f ≈ 3 × 10⁸ Hz/);
  assert.match(limpio(med.lectura({ col: 'violeta', n: 1.6 })), /λ = 250 nm · v ≈ 1,88 × 10⁸ m\/s/);
  assert.equal(limpio(med.lectura({ col: 'violeta', n: 1.63 })), limpio(med.lectura({ col: 'violeta', n: 1.6 })));
});

test('ni «Lee», ni el juego, ni el dibujo de Predice dicen la respuesta de Predice', () => {
  const antes = i => limpio([i.titulo, ...i.lee.tarjetas.flatMap(t => [t.titulo, t.texto]), i.juega.consigna, i.juega.voz, i.juega.mision.texto, i.juega.mision.bien, i.juega.mision.pista, ...(i.predice.datos || [])].map(x => [x, ' ']));
  const [oem, viaje, esp, med] = def.ideas;
  assert.ok(!/vacío/i.test(antes(oem).replace('Casi todo el camino hasta el satélite es vacío', '').replace('El sonido no se propaga en el vacío', '')));
  assert.ok(!/todas (viajan|van)|misma rapidez/i.test(antes(viaje)));
  assert.ok(!/\b3 m\b/.test(antes(esp)));
  assert.ok(!/frecuencia/i.test(antes(med)));
  for (const n of [1, 1.4, 2.4]) assert.ok(!/f igual|frecuencia/.test(limpio(med.juega.lectura({ col: 'rojo', n }))));
  for (const i of def.ideas) assert.notDeepEqual(i.predice.dibujo, i.predice.revelar, i.id);
});

test('las misiones no están cumplidas al empezar y se pueden cumplir', () => {
  for (const i of def.ideas) {
    const cs = i.juega.controles, valores = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6)));
    const inicio = Object.fromEntries(cs.map(c => [c.id, c.inicio !== undefined ? c.inicio : valores(c)[0]]));
    assert.equal(!!i.juega.mision.logrado(inicio), false, i.id);
    const barrer = (k, v) => (k === cs.length ? i.juega.mision.logrado(v) : valores(cs[k]).some(x => barrer(k + 1, { ...v, [cs[k].id]: x })));
    assert.ok(barrer(0, {}), i.id);
  }
});

// Auditoría del 23 dic (rutinas/auditoria/fisica.ondas-electromagneticas.md).
test('auditoría: el glosario no responde Predice, el visible llega a 700 nm, el resuelto llega al final y λ va en verde', () => {
  const [oem, , esp] = def.ideas;
  const glos = t => limpio(def.glosario.find(g => g.termino === t).ejemplos.map(x => [x, ' ']));
  assert.ok(!/\b3 m\b/.test(glos('ondas de radio')), 'la FM de 3 m es la respuesta de la Predice del espectro');
  assert.ok(!/satélite/.test(glos('vacío')), 'la señal al satélite es la Predice de la primera idea');
  assert.ok(!/250 nm/.test(glos('ultravioleta')), 'los 250 nm son la pregunta de «En el mundo»');
  const nm = u => numero(esp.juega.lectura({ banda: 'vis', u })) * 1e9;
  assert.ok(nm(0) > 395 && nm(1) < 710, `visible de ${nm(0)} a ${nm(1)} nm`);
  const ej = oem.ejemplos.find(e => /intensidad de un haz/.test(e.titulo));
  assert.match(limpio(ej.solucion.map(l => [l.ecuacion || '', ' '])), /53,1 W\/m²/, 'el resuelto escribe la última cuenta');
  const orden = esp.ejemplos.find(e => /De la larga a la corta/.test(e.titulo));
  assert.ok(!/radio, microondas/i.test(limpio(orden.datos.map(x => [x, ' ']))), 'los Datos no traen la lista ya ordenada');
  const regla = esp.juega.dibujo({ banda: 'radio', u: 0.5 }).datos.elementos;
  assert.ok(regla.filter(e => e.tipo === 'intervalo').every(e => e.guia === false), 'las guías cruzaban los rótulos');
  assert.equal(regla.find(e => e.tipo === 'punto').color, 'd', 'λ va en verde, no en el naranja de E');
  assert.ok(!/ciclos/.test(esp.juega.mision.texto));
  assert.ok(!/mitad de rapidez/.test(def.ideas[1].juega.consigna));
});

const RECTA = require('../../../nucleo/kit/piezas/recta.js');
// 23 dic: un intervalo con guia: false no dibuja sus guías (regla del espectro); sin la marca, todo sale igual.
test('pieza recta: guia: false quita las guías del intervalo y nada más', () => {
  const d = g => ({ min: 0, max: 10, paso: 1, filas: 2, elementos: [{ tipo: 'intervalo', a: 2, b: 5, ca: true, cb: false, color: 'd', rotulo: 'banda', fila: 1, ...g }] });
  const con = RECTA.dibujar(d({}), {}), sin = RECTA.dibujar(d({ guia: false }), {});
  const guias = s => (s.match(/stroke-dasharray/g) || []).length;
  assert.ok(guias(con) - guias(sin) === 2, `${guias(con)} y ${guias(sin)}`);
  assert.equal(RECTA.dibujar(d({ guia: true }), {}), con);
});
