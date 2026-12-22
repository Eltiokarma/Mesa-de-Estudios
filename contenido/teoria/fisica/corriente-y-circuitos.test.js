// Prueba propia de «Corriente eléctrica y circuitos» (fisica.corriente-y-circuitos, etapa 16): las cuentas de los 90
// ejemplos rehechas con fórmulas escritas aquí (no las del archivo); las letras de nivel 3 repartidas y dichas con su
// valor; cada distractor de «Ahora tú» rehecho desde el enunciado, con su valor dicho en el siFuera, ninguno a menos del
// 2 %; un color por magnitud (I carmín, V y ε naranja, R y r turquesa, P violeta); todas las figuras de fis-electrico
// dentro de la tarjeta y sin rótulos encimados; nada crudo; las misiones y las predicciones de la propuesta.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../../nucleo/kit/piezas/fis-electrico.js');
const def = require('./corriente-y-circuitos.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.sup ? `${plano(x.sup[0])}^${plano(x.sup[1])}` : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}`
  : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : '');
const SUP = { '⁻': '-', '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
// El primer número de un texto, con miles con espacio, coma decimal y «× 10ⁿ».
function numero(t) {
  const s = plano(t).replace(/(\d)[   ](?=\d{3}(\D|$))/g, '$1'), m = s.match(/([−-]?\d+(?:,\d+)?)(?:\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/);
  if (!m) return NaN;
  const base = +m[1].replace('−', '-').replace(',', '.');
  return m[2] ? base * 10 ** +[...m[2]].map(ch => SUP[ch]).join('') : base;
}
// «unos 0,3 s»: el valor del error redondeado a los decimales que se escriben (media unidad de la última cifra).
const redondeo = (t, esp) => { const m = t.match(/([−-]?\d+)(?:,(\d+))?/), v = numero(t), base = +(m[1] + (m[2] ? '.' + m[2] : '')).replace('−', '-'); return Math.abs(v - esp) <= 0.5 * 10 ** -(m[2] || '').length * Math.abs(v / base) * 1.0001; };
const cerca = (a, b, tol = 0.006) => Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-30);
const idea = id => def.ideas.find(i => i.id === id);
const IDS = ['no-se-gasta', 'ohm-resistividad', 'serie-paralelo', 'fem-y-medidores', 'kirchhoff', 'potencia-joule'];
const e = 1.6e-19, nCu = 8.5e28, rhoNi = 1.1e-6, rhoCu = 1.7e-8;
const par = (a, b) => 1 / (1 / a + 1 / b);

test('las seis ideas en el orden de la propuesta, con 15 ejemplos cada una y sus temas del catálogo', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const i of def.ideas) assert.deepEqual(i.ejemplos.map(x => x.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]);
  const temas = new Set(def.ideas.flatMap(i => i.temas));
  for (const t of ['Intensidad y densidad de corriente', 'Resistencia, resistividad y ley de Ohm', 'Modelo de Drude', 'Fuerza electromotriz', 'Resistencias en serie y en paralelo', 'Leyes de Kirchhoff', 'Potencia y efecto Joule', 'Amperímetro y voltímetro']) assert.ok(temas.has(t), t);
});

// Respuestas rehechas aparte (null: la respuesta es una frase y la revisa la prueba de letras).
const dosMallas = (e1, r1, e2, r2, r3) => { const v = (e1 / r1 + e2 / r2) / (1 / r1 + 1 / r2 + 1 / r3); return { i1: (e1 - v) / r1, i2: (e2 - v) / r2, i3: v / r3 }; };
const RESPUESTAS = {
  'no-se-gasta': [0.5 * 40, 15 / 10, 60 / 2, 0.25, 6 / 2, 0.2 * 300, 3.2 / e, 5 * 3600, 4 / 2.5e-6, 3 / 0.5,
    0.8 * 100 / e, 2 * 4 + 2 * 2 / 2, 3.4 / (nCu * e * 1e-6) * 1000, 4e-6 * 50 * 1000, 6.8],
  'ohm-resistividad': [12 / 4, 0.5 * 18, 9 / 0.3, rhoNi * 2 / 1e-6, 2 * 6, 4.5 / 0.015, rhoCu * 100 / 2.5e-6, 20 * (1 + 0.004 * 50), 8 / 2, 10 * 3 / 2,
    220 / (rhoNi * 5 / 0.55e-6), 12 * 2 / 2 ** 2, 0.85 * 1e-6 / rhoCu, 20 + (59 / 50 - 1) / 0.0045, 16 * 2 * 2],
  'serie-paralelo': [3 + 5, par(6, 3), 12 / (2 + 4), 12 / 4, 9 / 3, 24 / (3 + 9) * 9, 12 / 3 + 12 / 6, 4 + par(6, 3), 12 / (5 - 2), 12 / 3,
    18 / (3 + par(6, 3)) * par(6, 3) / 6, Math.sqrt(100), 12 / 6, 12 / 2 + 12 / 3 + 12 / 6, (30 - 12) / (12 / 10)],
  'fem-y-medidores': [12 / (5 + 1), 12 - 2 * 1, 9, (1.5 - 1.4) / 0.5, 12 / 0.5, 24 - 24 / (11 + 1) * 1, (9 - 8.4) / 1.5, 6 / (2 + 0.5) * 2, 12 - 12 / (2 + 3 + 1) * 1, null,
    (() => { const r = (2 * 5 - 11) / (1 - 2); return 1 * (11 + r); })(), 1 * 9 / (10 - 1), (10 - 6) / (3 - 1), 9, 4.5 / (7.5 + 1.5) * 7.5],
  'kirchhoff': [5 + 3, 6 - 2.5, 3 / 6, (9 - 3) / 4, 12 - 7, 4 + 1.5 - 2, (12 - 6) / (4 + 1 + 1), (15 - 12) / 1.5, 12 + 2 * 0.5, 0.4,
    dosMallas(16, 2, 8, 2, 3).i3, (() => { const v = 12 - 3 * 2, i3 = v / 4, i2 = i3 - 3; return v + i2 * 2; })(), 1.5 / (6 + 1.5), dosMallas(6, 1, 6, 1, 2.5).i3, -dosMallas(18, 3, 6, 3, 6).i2],
  'potencia-joule': [12 * 2, 3 * 3 * 5, 220 ** 2 / 484, 60 * 10, 1100 / 220, 0.1 * 5, 1.5 * 2 * 0.8, 220 ** 2 / 1000, 2 * 2 * 10 * 60, (12 / 6) ** 2 * 4,
    500 * 2 * 2, 1000 * (110 / 220) ** 2, 4180 * 1 * 80 / 2000, Math.sqrt(7200 / (8 * 100)), 2 * 100 * (110 / 220) ** 2],
};
test('las cuentas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  for (const id of IDS) idea(id).ejemplos.forEach((ej, k) => {
    const esp = RESPUESTAS[id][k];
    if (esp === null) return;
    const resp = plano(ej.respuesta).replace(/^[A-E], /, '').replace(/^[^\d−-]*?(?==)/, '');
    const visto = numero(resp.replace(/^[A-Za-zεΔ_ ]*=?/, ''));
    assert.ok(cerca(visto, esp), `${id} ejemplo ${k + 1} («${ej.titulo}»): se lee ${visto} y sale ${esp}`);
  });
});

test('nivel 3: la letra correcta se reparte (seis veces cada una), la respuesta dice su letra y su valor, y ese valor está en esa alternativa', () => {
  const cuenta = {};
  for (const i of def.ideas) for (const ej of i.ejemplos.filter(x => x.nivel === 3)) {
    assert.equal(ej.alternativas.length, 5);
    assert.equal(new Set(ej.alternativas).size, 5, ej.titulo);
    const r = plano(ej.respuesta), L = r[0], alt = ej.alternativas['ABCDE'.indexOf(L)];
    assert.match(r, /^[A-E], /, ej.titulo);
    assert.equal(r.slice(3).toLowerCase(), alt.toLowerCase(), `${i.id} «${ej.titulo}»: la respuesta no es la alternativa ${L}`);
    cuenta[L] = (cuenta[L] || 0) + 1;
    const largos = ej.alternativas.map(a => a.length);
    ej._larga = alt.length === Math.max(...largos) && largos.filter(x => x === alt.length).length === 1;
  }
  assert.deepEqual(cuenta, { A: 6, B: 6, C: 6, D: 6, E: 6 });
  assert.ok(def.ideas.flatMap(i => i.ejemplos).filter(x => x._larga).length <= 9, 'la correcta no se adivina por ser la más larga');
});

// «Ahora tú»: la correcta y cada distractor, rehechos desde los números del enunciado con las fórmulas de aquí.
const nums = t => [...plano(t).replace(/(\d)[   ](?=\d{3}(\D|$))/g, '$1').matchAll(/\d+(?:,\d+)?/g)].map(m => +m[0].replace(',', '.'));
const VEZ = { doble: 2, triple: 3, 'cuádruple': 4 };
const REHACER = {
  'no-se-gasta': (t, n) => (/mA/.test(t) ? { c: n[0] / 1000 * n[1] * 60, ma: n[0] * n[1] * 60, min: n[0] / 1000 * n[1], divide: n[0] / 1000 / (n[1] * 60) }
    : /electrones/.test(t) ? { c: n[0] * n[1] / e, 'sin-t': n[0] / e, carga: n[0] * n[1], 'por-e': n[0] * n[1] * e }
      : { c: n[1] / (n[0] * 1e-6), mm2: n[1] / n[0], por: n[1] * n[0] * 1e-6, mil: n[1] / (n[0] * 1e-3) }),
  'ohm-resistividad': (t, n) => (/mA/.test(t) ? { c: n[1] / (n[0] / 1000), ma: n[1] / n[0], por: n[1] * n[0] / 1000, inv: n[0] / 1000 / n[1] }
    : /nicromo/.test(t) ? { c: rhoNi * n[0] / (n[1] * 1e-6), mm2: rhoNi * n[0] / n[1], inv: rhoNi * n[1] * 1e-6 / n[0], mil: rhoNi * n[0] / (n[1] * 1e-3) }
      : (() => { const [a, b] = [...t.matchAll(/el (doble|triple|cuádruple)/g)].map(m => VEZ[m[1]]); return { c: n[0] * a / b ** 2, diam: n[0] * a / b, inv: n[0] * b * b / a, todo: n[0] * a * b * b }; })()),
  'serie-paralelo': (t, n) => (/en serie, se conectan/.test(t) ? { c: n[2] * n[1] / (n[0] + n[1]), mitad: n[2] / 2, otra: n[2] * n[0] / (n[0] + n[1]), todo: n[2] }
    : /en paralelo, se conectan/.test(t) ? { c: n[2] / n[0] + n[2] / n[1], serie: n[2] / (n[0] + n[1]), una: n[2] / n[0], por: n[2] * par(n[0], n[1]) }
      : { c: n[3] / (n[0] + par(n[1], n[2])), serie: n[3] / (n[0] + n[1] + n[2]), sin: n[3] / par(n[1], n[2]), promedio: n[3] / (n[0] + (n[1] + n[2]) / 2) }),
  'fem-y-medidores': (t, n) => (/Sin corriente/.test(t) ? { c: (n[0] - n[2]) / n[1], afuera: n[2] / n[1], total: n[0] / n[1], por: (n[0] - n[2]) * n[1] }
    : /dos resistencias/.test(t) ? (() => { const I = n[0] / (n[1] + n[2] + n[3]); return { c: I * n[3], 'sin-r': n[0] * n[3] / (n[2] + n[3]), otra: I * n[2], fem: n[0] }; })()
      : (() => { const I = n[0] / (n[1] + n[2]); return { c: n[0] - I * n[1], fem: n[0], caida: I * n[1], suma: n[0] + I * n[1] }; })()),
  'kirchhoff': (t, n) => (/nudo llegan/.test(t) ? { c: n[0] + n[1] - n[2], todo: n[0] + n[1] + n[2], entra: n[0] + n[1], resta: Math.abs(n[0] - n[1]) + n[2] }
    : /enfrentadas/.test(t) ? { c: (n[0] - n[1]) / (n[2] + n[3]), suma: (n[0] + n[1]) / (n[2] + n[3]), mayor: n[0] / (n[2] + n[3]), cero: 0 }
      : { c: dosMallas(n[0], n[1], n[2], n[3], n[4]).i3, 'una-malla': (n[0] + n[2]) / (n[1] + n[3] + n[4]), 'sin-2': n[0] / (n[1] + n[4]), suma: (n[0] + n[2]) / n[4] }),
  'potencia-joule': (t, n) => (/placa/.test(t) ? { c: n[1] * (n[2] / 220) ** 2, lineal: n[1] * n[2] / 220, placa: n[1], inv: n[1] * (220 / n[2]) ** 2 }
    : /hervidor/.test(t) ? { c: 4180 * n[1] * (n[3] - n[2]) / n[0], final: 4180 * n[1] * n[3] / n[0], calor: 4.18 * n[1] * (n[3] - n[2]) / n[0], masa: 4180 * (n[3] - n[2]) / n[0] }
      : { c: n[1] * n[1] * n[0], voltaje: n[1] * n[0], r2: n[1] * n[0] * n[0], doble: 2 * n[1] * n[0] }),
};
test('«Ahora tú»: cuatro alternativas; cada una sale de su error, dice ese valor en su siFuera, y ninguna queda a menos del 2 % (400 semillas)', () => {
  for (const id of IDS) {
    const tipos = new Set();
    for (let sm = 0; sm < 400; sm++) {
      const q = idea(id).ahoraTu.generar(sm), t = plano(q.pregunta), esp = REHACER[id](t, nums(t));
      tipos.add(Object.keys(esp).join());
      assert.equal(q.opciones.length, 4, `${id} semilla ${sm}`);
      assert.equal(new Set(q.opciones.map(o => o.texto)).size, 4);
      const bien = q.opciones.find(o => o.correcta);
      for (const o of q.opciones) {
        const v = numero(o.texto);
        assert.ok(esp[o.id] === 0 ? v === 0 : /^unos /.test(o.texto) ? redondeo(o.texto, esp[o.id]) : cerca(v, esp[o.id]),   // «unos»: el valor del error, redondeado
         `${id} semilla ${sm} opción ${o.id}: se lee «${o.texto}» y el error da ${esp[o.id]}`);
        assert.ok(!/NaN|undefined|null|Infinity|\[object|_|\^/.test(o.texto + plano(o.siFuera || '')), `${id} semilla ${sm}`);
        if (!o.correcta) {
          assert.ok(Math.abs(esp[o.id] - esp.c) > 0.02 * Math.abs(esp.c), `${id} semilla ${sm}: ${o.id} a menos del 2 %`);
          assert.ok(plano(o.siFuera).includes(o.texto), `${id} semilla ${sm} ${o.id}: el siFuera no dice su valor`);
          assert.ok(o.error, 'código de error');
        }
      }
      assert.ok(cerca(numero(plano(q.solucion.ecuacion).split('=').pop()), esp.c), `${id} semilla ${sm}: la solución no termina en la correcta`);
      assert.ok(cerca(numero(bien.texto), esp.c));
      const r = idea(id).resuelve.generar(sm);
      assert.notEqual(plano(r.enunciado), t, `${id} semilla ${sm}: «Así se resuelve» repite «Ahora tú»`);
      assert.ok(!/NaN|undefined|Infinity|\[object/.test(JSON.stringify(r)), `${id} resuelve ${sm}`);
    }
    assert.equal(tipos.size, 3, `${id}: tres tipos de pregunta`);
  }
});

test('un color por magnitud: I carmín, V y ε naranja, R y r turquesa, P violeta', () => {
  const COLOR = { I: 'c-h', V: 'c-o', 'ε': 'c-o', R: 'c-i', r: 'c-i', P: 'c-f' };
  let n = 0;
  const mira = x => {
    if (Array.isArray(x)) return x.forEach(mira);
    if (!x || typeof x !== 'object') return;
    if (x.v !== undefined && typeof x.t === 'string' && COLOR[x.t]) { assert.equal(x.v, COLOR[x.t], `«${x.t}» con ${x.v}`); n++; }
    for (const k of Object.keys(x)) if (k !== 'figura' && k !== 'dibujo') mira(x[k]);
  };
  for (const i of def.ideas) { mira(i.lee); mira(i.ejemplos); mira(i.regla); mira(i.mira.pasos); for (let s = 0; s < 30; s++) { mira(i.ahoraTu.generar(s)); mira(i.resuelve.generar(s)); } }
  assert.ok(n > 500);
  assert.ok(!/c-d/.test(JSON.stringify(def.ideas.map(i => [i.lee, i.ejemplos, i.regla]))), 'sin verde');
});

test('todas las figuras de fis-electrico caben con 4 de margen y ningún rótulo pisa a otro ni a un objeto', () => {
  const figs = [];
  const junta = (x, donde) => {
    if (Array.isArray(x)) return x.forEach(y => junta(y, donde));
    if (!x || typeof x !== 'object') return;
    if (x.pieza === 'fis-electrico' && x.datos && !x.generar) {
      if (Array.isArray(x.datos.pasos)) x.datos.pasos.forEach((p, k) => figs.push([`${donde} paso ${k}`, p])); else figs.push([donde, x.datos]);
      return;
    }
    for (const k of Object.keys(x)) if (typeof x[k] !== 'function') junta(x[k], donde);
  };
  for (const i of def.ideas) {
    junta([i.lee, i.predice, i.regla, i.ejemplos, { pieza: 'fis-electrico', datos: i.mira.datos }], i.id);
    for (let s = 0; s < 60; s++) { junta(i.ahoraTu.generar(s), `${i.id} ahoraTu ${s}`); junta(i.resuelve.generar(s), `${i.id} resuelve ${s}`); }
    const ctr = i.juega.controles, dom = ctr.map(c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6))));
    const rec = (k, val) => { if (k === ctr.length) { figs.push([`${i.id} juega ${JSON.stringify(val)}`, i.juega.dibujo(val).datos]); return; } for (const v of dom[k]) rec(k + 1, Object.assign({}, val, { [ctr[k].id]: v })); };
    rec(0, {});
  }
  for (const m of def.laboratorio || []) {   // la mesa, en toda su grilla de controles
    const dom = m.controles.map(c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6))));
    const rec = (k, val) => { if (k === m.controles.length) { figs.push([`mesa ${m.id} ${JSON.stringify(val)}`, m.dibujo(val).datos]); return; } for (const v of dom[k]) rec(k + 1, Object.assign({}, val, { [m.controles[k].id]: v })); };
    rec(0, {});
  }
  assert.ok(figs.length > 300, String(figs.length));
  const { W, ALTO } = P.constantes;
  for (const [donde, d] of figs) {
    const s = P.dibujar(d);
    assert.ok(!/NaN|undefined|Infinity/.test(s), donde);
    const { cajas, formas } = P.cajas(d);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 3.5 && c.x1 <= W - 3.5 && c.y0 >= 3.5 && c.y1 <= ALTO - 3.5, `${donde}: «${c.t}» se sale ${JSON.stringify(c)}`);
    for (let a = 0; a < cajas.length; a++) {
      for (let b = a + 1; b < cajas.length; b++) { const A = cajas[a], B = cajas[b]; assert.ok(!(A.x0 < B.x1 - 1 && B.x0 < A.x1 - 1 && A.y0 < B.y1 - 1 && B.y0 < A.y1 - 1), `${donde}: «${A.t}» pisa «${B.t}»`); }
      for (const B of formas.filter(q => !q.fondo)) { const A = cajas[a]; assert.ok(!(A.x0 < B.x1 - 1 && B.x0 < A.x1 - 1 && A.y0 < B.y1 - 1 && B.y0 < A.y1 - 1), `${donde}: «${A.t}» sobre ${B.t}`); }
    }
  }
});

test('misiones y predicciones de la propuesta: la misión no está cumplida al abrir y el juego no muestra la respuesta de la Predice', () => {
  const inicio = i => Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
  for (const i of def.ideas) assert.equal(i.juega.mision.logrado(inicio(i)), false, i.id);
  assert.ok(idea('no-se-gasta').juega.mision.logrado({ int: 'cerrado', n: 3, t: 30 }));
  assert.ok(idea('ohm-resistividad').juega.mision.logrado({ V: 6, L: 0.75 }));
  assert.ok(idea('serie-paralelo').juega.mision.logrado({ n: 3, V: 18 }));
  assert.ok(idea('fem-y-medidores').juega.mision.logrado({ R: 5 }));
  assert.ok(idea('kirchhoff').juega.mision.logrado({ R2: 12, R3: 4 }));
  assert.ok(idea('potencia-joule').juega.mision.logrado({ RA: 2 }));
  const correcta = id => idea(id).predice.opciones.find(o => o.correcta).texto;
  assert.deepEqual(IDS.map(correcta), ['0,6 A: lo mismo que el primero', '4 A: el doble', '6 A: el doble', '6 V', '0,3 A', 'El de 25 W']);
  // El juego 1 lleva un solo amperímetro; el 2 no cambia el grosor; el 3 no tiene ramas; el 4 no abre el circuito; el 6 no pone focos en serie.
  assert.equal(idea('no-se-gasta').juega.dibujo({ int: 'cerrado', n: 2, t: 10 }).datos.serie.filter(x => x.tipo === 'A').length, 1);
  assert.ok(!idea('serie-paralelo').juega.dibujo({ n: 2, V: 12 }).datos.ramas);
  assert.equal(idea('fem-y-medidores').juega.dibujo({ R: 5 }).datos.interruptor, 'cerrado');
  assert.ok(!(idea('potencia-joule').juega.dibujo({ RA: 4 }).datos.serie || []).length);
  for (const i of def.ideas) for (const d of i.predice.datos) assert.ok(!/=.*[·/]/.test(plano(d)), `${i.id}: Datos de Predice sin fórmula`);
  // Ningún título dice la respuesta de su Predice (nota de la sesión, 10 dic).
  assert.ok(!/no se gasta/i.test(idea('no-se-gasta').titulo));
});

test('ningún «_» ni «^» crudo, ni punto decimal, en lo que se lee', () => {
  const textos = [];
  const junta = x => { if (typeof x === 'string') textos.push(x); else if (Array.isArray(x)) x.forEach(junta); else if (x && typeof x === 'object') for (const k of Object.keys(x)) if (!['figura', 'dibujo', 'revelar', 'datos', 'pieza', 'id', 'error', 'v', 'simbolo', 'url'].includes(k) || (k === 'datos' && Array.isArray(x[k]))) junta(k === 'sub' || k === 'sup' ? [] : x[k]); };
  for (const i of def.ideas) { junta([i.titulo, i.lee, i.predice, i.mira.pasos, i.regla, i.mundo, i.ejemplos, i.juega.consigna, i.juega.mision.texto, i.juega.leyenda]); for (let s = 0; s < 40; s++) junta([i.ahoraTu.generar(s), i.resuelve.generar(s)]); }
  junta(def.glosario.map(g => [g.def, g.simple, g.ejemplos]));
  for (const t of textos) { assert.ok(!/[_^]|\*\*/.test(t), t); assert.ok(!/\d\.\d/.test(t), `punto decimal: ${t}`); }
});

test('laboratorio: la lectura de la mesa sale de las reglas por otro camino (24 casos) y cada reto tiene un caso que lo cumple', () => {
  const m = def.laboratorio.find(x => x.id === 'focos-libres');   // la mesa 3D va primera desde Mesa 6 (sus pruebas, en fis-tablero-3d.test.js)
  const num = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
  for (const c of [1, 2]) for (let n = 1; n <= 3; n++) for (let p = 1; p <= 4; p++) {
    const val = { c, n, p }, V = 1.5 * p;
    // Otro camino: en serie, la corriente que hace que las caídas sumen el voltaje (por bisección); en paralelo, la suma de ramas.
    let I;
    if (c === 1) { let lo = 0, hi = 10; for (let k = 0; k < 100; k++) { const x = (lo + hi) / 2; if (n * 6 * x < V) lo = x; else hi = x; } I = (lo + hi) / 2; }
    else { I = 0; for (let k = 0; k < n; k++) I += V / 6; }
    const Vf = c === 1 ? I * 6 : V, Pf = Vf * (Vf / 6);
    const t = m.lectura(val).map(x => (typeof x === 'string' ? x : x.t)).join('');
    const nums = t.match(/\d+(?:,\d+)?/g).map(num);
    assert.ok(Math.abs(nums[0] - I) <= 0.006, `${JSON.stringify(val)}: ${t}`);
    assert.ok(Math.abs(nums[nums.length - 1] - Pf) <= 0.006, `${JSON.stringify(val)}: ${t}`);
  }
  assert.ok(m.invitaciones[0].logrado({ c: 2, n: 3, p: 4 }));
  assert.ok(m.invitaciones[1].logrado({ c: 1, n: 3, p: 3 }) && m.invitaciones[1].logrado({ c: 2, n: 3, p: 1 }));
  assert.ok(m.invitaciones[2].logrado({ c: 1, n: 3, p: 2 }, [{ c: 2, n: 3, p: 2 }, { c: 1, n: 3, p: 2 }]));
  assert.ok(!m.invitaciones[2].logrado({ c: 1, n: 2, p: 2 }, [{ c: 2, n: 2, p: 2 }, { c: 1, n: 2, p: 2 }]));
});

// Auditoría (10 dic): las cinco alternativas de los 30 ejemplos de nivel 3, rehechas aparte desde el enunciado y en su
// orden (null: alternativas que son frases). Con la versión anterior fallaban «0,022 A» (Ohm, 11: con 1 mm² = 10⁻³ m²
// salen 22 000 A) y «unos 262 °C» / «unos 242 °C» (Ohm, 14: ninguna salía del error que decía su explicación).
const ALTERNATIVAS = {
  'no-se-gasta': [[0.8 / e, 80 * e, 80 / e, 80, 112 / e], [10, 2 * 6, 2 * 4, 2 * 2 / 2, 10 / 2],
    [3e8 * 1000, 3.4 / (nCu * e) * 1000, 3.4 / (nCu * e * 1e-6), 3.4 / (nCu * e * 1e-9) * 1000, 3.4 / (nCu * e * 1e-6) * 1000],
    [4e-6 / 50 * 1000, 50 * 4e-6 * 1000, 50 * 4e-6 * 2 * Math.PI * 1000, 50 * 4e-3 * 1000, 4e-6 * 1000], null],
  'ohm-resistividad': [[220 / (rhoNi * 5 / 0.55e-6), 220 * 10, 10, 220 / (rhoNi * 5 / 0.55e-3), 220 / (rhoNi * 5 / 0.55)],
    [12 * 2 / 2, 12 * 2, 12 * 2 * 2, 12 / 4, 12 * 2 / 4], [0.85 / rhoCu, 0.85e-6 / rhoCu, rhoCu / 0.85e-6, 0.85e-3 / rhoCu, 0.85 * rhoCu * 1e-6],
    [(59 / 50 - 1) / 0.0045, 59 / 50 / 0.0045 + 20, 9 / 0.0045, 20 + (59 / 50 - 1) / 0.0045, 20 - (59 / 50 - 1) / 0.0045], [16, 32, 64, 8, 4]],
  'serie-paralelo': (() => { const It = 18 / (3 + par(6, 3)); return [[It, It * 2 / 3, It / 2, 18 / 6, It * 2 / 6], [100, 10, 50, 1000, 20],
    [12 / 12, 0, 12 / 24, 12 / 6, 12 / 3], [12 / 11, 12 / 2, 12 / 2 + 12 / 3 + 12 / 6, 1, 12 / 3], [18 / 1.2, 30 / 1.2, 10 * 12 / 18, 18 * 1.2, 18]]; })(),
  'fem-y-medidores': [[11, 12, 10, 11 - 5, 21], [9, 9 / 10, 81, 9 / 9, 90], [10, 8, 2, 0.5, 4], [9, 0, 9 / 6, 4.5, 54],
    [4.5, 4.5 / 8 * 7.5, 0.5 * 1.5, 0.5, 3.75]],
  'kirchhoff': [[24 / 7, 16 / 5, 24 / 3, dosMallas(16, 2, 8, 2, 3).i3, dosMallas(16, 2, 8, 2, 3).i1], [9, 6, 3, 12, 15],
    [1.5 / 7.5, 4.5 / 7.5, 0, 1.5 / 6, 3 / 7.5], [12 / 2.5, 6 / 2.5, 6 / 3.5, 12 / 3, dosMallas(6, 1, 6, 1, 2.5).i3], null],
  'potencia-joule': [[500, 1000, 2000, 250, 125], [250, 500, 1000, 2000, 4000],
    [4180 * 100 / 2000, 4.18 * 80 / 2000, 4180 * 20 / 2000, 4180 * 80, 4180 * 80 / 2000], [9, 3, 72, 900, Math.sqrt(8 / 72)], [200, 100, 25, 50, 400]],
};
test('nivel 3: las cinco alternativas de cada ejemplo, rehechas aparte desde el enunciado', () => {
  for (const id of IDS) ALTERNATIVAS[id].forEach((esp, k) => {
    if (!esp) return;
    const ej = idea(id).ejemplos[10 + k];
    ej.alternativas.forEach((a, j) => {
      const t = plano(a), v = numero(t);
      assert.ok(/^unos /.test(t) ? redondeo(t, esp[j]) : cerca(v, esp[j]), `${id} ejemplo ${11 + k}, alternativa ${'ABCDE'[j]}: se lee «${t}» y sale ${esp[j]}`);
    });
  });
});

// Auditoría (10 dic): lo que el lector ve antes de la regla y los textos generados.
test('auditoría: J, n, R₀, α y ΔT se presentan en Mira; el voltímetro en serie se dibuja como voltímetro; Datos sin el paso', () => {
  const mira = id => plano(idea(id).mira.pasos.map(p => p.texto));
  assert.match(mira('no-se-gasta'), /densidad de corriente, J/);
  assert.match(mira('no-se-gasta'), /n electrones libres/);
  assert.match(mira('ohm-resistividad'), /coeficiente de temperatura/);
  assert.ok(!/se pierde la corriente/.test(mira('fem-y-medidores')), 'la corriente no se pierde en la pila (C2)');
  const ej14 = idea('fem-y-medidores').ejemplos[13];
  assert.deepEqual(ej14.figura.datos.serie.map(x => x.tipo), ['V', 'foco']);
  assert.match(P.dibujar(ej14.figura.datos), /un voltímetro/);
  for (const [id, k] of [['serie-paralelo', 12], ['kirchhoff', 8]])
    assert.ok(!idea(id).ejemplos[k].datos.some(d => /se lleva toda la corriente|se suma a la fem/.test(plano(d))), `${id} ejemplo ${k + 1}`);
});
test('auditoría: «Ahora tú» con «unos» queda a menos del 2 % de su valor, y nada dice «salen 1 A» ni «se pierden 1 V» (400 semillas)', () => {
  for (const id of IDS) for (let sm = 0; sm < 400; sm++) {
    const c = idea(id).ahoraTu.generar(sm), r = idea(id).resuelve.generar(sm), todo = plano(JSON.stringify([c, r]));
    assert.ok(!/(salen|pierden|los) 1 [AV]\b(?! y la que)/.test(todo), `${id} semilla ${sm}`);
    for (const o of c.opciones) if (/^unos /.test(o.texto)) assert.ok(cerca(numero(o.texto), o.valor, 0.02), `${id} semilla ${sm}: «${o.texto}» por ${o.valor}`);
  }
});

// Lector en frío, ronda 1 (10 dic).
test('lector: 12 V es una batería de bloque, la pila al revés se señala, la pila del esquema lleva +, y la regla dice sus letras', () => {
  const txt = JSON.stringify(def.ideas.map(i => [i.lee, i.juega && i.juega.dibujo && i.juega.dibujo({ n: 2, V: 12, RA: 6, R2: 4, R3: 4 }), i.predice.dibujo, i.regla.dibujo]));
  assert.ok(!/"tipo":"bateria","n":2/.test(txt), 'ninguna batería de 12 V con dos pilas de linterna');
  assert.match(P.dibujar(idea('kirchhoff').predice.dibujo.datos), /al revés/);
  assert.match(P.dibujar(idea('kirchhoff').regla.dibujo.datos), />\+</);
  assert.match(P.dibujar(idea('kirchhoff').regla.dibujo.datos), /0,6 A/);
  assert.match(plano(idea('no-se-gasta').regla.texto), /densidad de corriente.*área del corte.*electrones libres.*rapidez de deriva/);
  assert.match(plano(idea('ohm-resistividad').regla.texto), /resistividad ρ.*R₀.*coeficiente de temperatura.*ΔT/);
  const todo = JSON.stringify(def.ideas.map(i => [i.lee, i.mira, i.regla, i.ejemplos.map(e => e.datos)]));
  assert.ok(!/(de|en) (Electrostática|Trabajo y energía|Temperatura y calor)/.test(todo), 'nombres de unidades con mayúscula');
  assert.ok(!/en las dos'/.test(todo) && !/en las dos"/.test(todo));
});
