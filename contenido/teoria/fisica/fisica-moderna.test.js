// Prueba propia de «Física moderna» (fisica.fisica-moderna): las respuestas de los 90 ejemplos rehechas con las
// fórmulas escritas aquí (no las del archivo), los distractores de «Ahora tú» rehechos desde su error, las letras de
// nivel 3 repartidas, nada crudo ni roto en 400 semillas, el dibujo de «Juega» con los mismos números que la regla, y
// que las misiones no se cumplan solas. El validador común (teoria.test.js) corre además las reglas de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./fisica-moderna.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) : x.sup ? plano(x.sup[0]) + plano(x.sup[1])
  : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : x.llave ? plano(x.llave) : '');
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
// Primer número de un texto, con «× 10ⁿ» y potencias solas.
function numero(txt) {
  const t = plano(txt).replace(/(\d) (?=\d{3}\b)/g, '$1');
  const m = /(−?\d+(?:,\d+)?)(?: × 10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/.exec(t);
  if (!m) return NaN;
  let base = +m[1].replace('−', '-').replace(',', '.');
  let e = m[3] ? +[...m[3]].map(c => SUP.indexOf(c)).join('') * (m[2] ? -1 : 1) : 0;
  const sola = /^[^\d]*10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/.exec(t);
  if (sola && !m[3]) { base = 1; e = +[...sola[2]].map(c => SUP.indexOf(c)).join('') * (sola[1] ? -1 : 1); }
  return base * 10 ** e;
}
const idea = id => def.ideas.find(i => i.id === id);

const HC = 1240, EV = 1.6e-19, H = 6.63e-34, HeV = 4.14e-15, C = 3e8, B = 2.9e-3, HB = 1.055e-34, ME = 9.11e-31, MP = 1.67e-27, K = 9e9;
const g = b => 1 / Math.sqrt(1 - b * b);
const fot = l => HC / l;               // eV, l en nm
const nPorS = (P, l) => P / (fot(l) * EV);
// null: la respuesta es una elección, que se comprueba aparte.
const ESPERADO = {
  fotoelectrico: [fot(400), 3.1 - 2.3, 5 - 4.3, null, 1.8, fot(248) - 2.3, HC / 2.48, 4.14 / HeV, fot(310) - 2.2, fot(200) - 1.9,
    fot(248) - (fot(400) - 1.1), Math.sqrt(2 * 4 * EV / ME), (fot(248) - 2.3) * 0.18 / K, 2 * 10e14 - 5e14, null],
  fotones: [fot(532) * EV, fot(1240) * EV, 1e16 * 3.2e-19 * 1000, 0.005 * 4, 3e15 * 2, nPorS(0.002, 620), 1 / (H * 900e6),
    1e18 * fot(620) * EV / 0.001, 0.003 / 2e-6, 3.2 * 1e-4 / (fot(620) * EV), 600 / 400, 800 / 400,
    nPorS(0.0031, 400) / 1000 * EV, nPorS(100 * 0.05, 550), nPorS(0.001, 496) * 0.1],
  'cuerpo-negro': [B / 5800 * 1e9, B / 2900 * 1e9, B / 580e-9, HC / 2900, null, B / (27 + 273) * 1e9, B / 290e-9, null,
    B / (727 + 273) * 1e9, fot(500), (B / 1500 - B / 3000) * 1e9, null, null, HC / (B / 6000 * 1e9), B / 800e-9 - B / 1000e-9],
  'rayos-x-laser': [40, HC / 10000 * 1000, HC / 2, fot(310), 532, 62 && HC / 0.062 / 1000, HC / (3.4 - 1.5), 41400 / HeV,
    HC / 25000 * 1000, fot(532), (HC / 20000 - HC / 50000) * 1000, HC / 12400, nPorS(0.005, 620), null, 25 * 3],
  relatividad: [g(0.6), 1.25 * 8, 20 / g(0.8), null, g(0.8) * 3, 10 / g(0.8), 50 / g(0.6), 2 * 2.2, 0.6 * C * g(0.6) * 2.2e-6,
    0.001 * C * C, 0.8, (g(0.6) - 1) * 2e-27 * C * C, 25 / g(0.96), g(0.6), 600 / g(0.8) / (0.8 * 3e5) * 1000],
  incertidumbre: [HB / 2e-9, null, 9.11e-25 / ME, HB / 2e-10, HB / 2e-24, HB / (2 * ME * 1e-10), HB / (2 * MP * 1e-9),
    HB / (2 * 0.01 * 0.001), HB / (2 * ME * 1000) * 1e9, HB / (2 * 0.05 * 0.01), MP / ME, null, HB / (2 * ME * 1e5) * 1e9,
    HB / (2 * ME * 0.01 * 2e6) * 1e9, null],
};

test('seis ideas en orden, 15 ejemplos cada una en tres niveles', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['fotoelectrico', 'fotones', 'cuerpo-negro', 'rayos-x-laser', 'relatividad', 'incertidumbre']);
  for (const i of def.ideas) assert.deepEqual(i.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]);
});

test('las respuestas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const esp = ESPERADO[i.id][k];
    if (esp === null) return;
    const dice = numero(e.respuesta);
    // Se admite el redondeo que muestra el texto (dos o tres cifras).
    assert.ok(Math.abs(dice - esp) <= Math.abs(esp) * 0.025, `${i.id} ${k + 1}: ${plano(e.respuesta)} frente a ${esp}`);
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
      assert.ok(!/undefined|NaN|\[object|null|[_^]|(^|[^\d,])1π|1·|−1x/.test(textos), `${i.id} ${nombre} ${s}: ${textos.slice(0, 200)}`);
    }
  }
});

// Los distractores de «Ahora tú» con número en el siFuera dicen el mismo valor que la opción.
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

test('el dibujo de «Juega» y la lectura usan los números de la regla', () => {
  const rel = idea('relatividad').juega, inc = idea('incertidumbre').juega;
  for (const b of [0, 0.3, 0.6, 0.8, 0.9]) {
    const m = rel.dibujo({ b }).datos.puntos, p = m[m.length - 1];
    assert.ok(Math.abs(p.y - g(b)) < 1e-9, `γ(${b})`);
  }
  for (const x of [0.2, 1, 2]) {
    const p = inc.dibujo({ x }).datos.puntos[0];
    assert.ok(Math.abs(p.y - HB / (2 * ME * x * 1e-9) / 1000) < 0.5, `Δv(${x})`);
  }
});

test('las misiones no están cumplidas al empezar y se pueden cumplir', () => {
  for (const i of def.ideas) {
    const inicio = Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]));
    assert.equal(!!i.juega.mision.logrado(inicio), false, i.id);
    let se = false;
    const barrer = (k, val) => {
      if (k === i.juega.controles.length) { se = se || i.juega.mision.logrado(val); return; }
      const c = i.juega.controles[k];
      if (c.opciones) { for (const o of c.opciones) barrer(k + 1, { ...val, [c.id]: o.id !== undefined ? o.id : o }); return; }
      for (let x = c.min; x <= c.max + 1e-9; x += c.paso) barrer(k + 1, { ...val, [c.id]: +x.toFixed(6) });
    };
    barrer(0, {});
    assert.ok(se, i.id);
  }
});

test('auditoría (23 dic 2026): voltios con voltios, el dibujo no delata y el español contrae', () => {
  const [foto, , cuerpo] = def.ideas;
  for (let s = 1; s < 20; s += 2) {
    const c = foto.ahoraTu.generar(s);
    for (const o of c.opciones.filter(x => x.siFuera)) assert.ok(!/^[\d,]+\s?V es (toda|la función)/.test(o.siFuera), o.siFuera);
    assert.match(JSON.stringify(c.solucion.texto), /voltio/);
  }
  assert.notDeepEqual(foto.predice.dibujo.datos, foto.predice.revelar.datos);
  for (let s = 0; s < 40; s++) for (const g of [cuerpo.resuelve, cuerpo.ahoraTu]) {
    assert.ok(!/\bde el\b/.test(JSON.stringify(g.generar(s))), String(s));
  }
  assert.equal(def.calidad, 2);
});

test('lector en frío (23 dic 2026): la lectura y el dibujo salen del valor que muestra el control', () => {
  const j = id => idea(id).juega, lee = (id, val) => plano(j(id).lectura(val)).replace(/\u00a0/g, ' ');
  // Valores de media animación: el control muestra 33 kV, 0,56c, 0,06 s y 8,4.
  assert.match(lee('rayos-x-laser', { V: 32.5 }), /33 kV.*≈ 37,6 pm/);
  assert.match(lee('relatividad', { b: 0.5561 }), /1,207/);
  assert.match(lee('fotones', { P: 2, t: 0.061 }), /5,36 × 10¹⁵ por segundo · en 0,06 s: 3,22 × 10¹⁴/);
  assert.match(lee('fotoelectrico', { f: 8.42, b: 2 }), /3,48 eV/);
  const d = j('relatividad').dibujo({ b: 0.5561 }).datos;
  assert.equal(d.puntos[0].x, 0.56);
  assert.ok(d.curvas.some(c => /1,207/.test(c.rotulo || '')));
  // Las cifras de los números sin potencia: 316 m/s, no 315,87.
  const t = JSON.stringify(Array.from({ length: 24 }, (_, s) => idea('incertidumbre').ahoraTu.generar(s)));
  assert.match(t, /"316 m\/s"/);
  assert.ok(!/315,87/.test(t));
});

test('lector en frío (23 dic 2026): el láser no se dibuja como lámpara y los Datos no regalan la respuesta', () => {
  const fot = idea('fotones');
  for (const x of [fot.juega.dibujo({ P: 2, t: 0 }), fot.predice.dibujo, fot.predice.revelar, { datos: fot.mira.datos }]) assert.equal(x.datos.fuente, 'láser');
  assert.ok(!/quieto/.test(plano(idea('relatividad').predice.datos)));
  assert.ok(!/idéntico/.test(plano(idea('rayos-x-laser').ejemplos.find(e => e.titulo === 'Láser y foco').datos)));
  // El eje de γ rotula el 1, donde empieza.
  const y = idea('relatividad').juega.dibujo({ b: 0 }).datos.y;
  assert.equal(Math.round(y.min / y.paso) % y.cada, 0);
});
