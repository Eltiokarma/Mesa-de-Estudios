// Prueba propia de «Inducción electromagnética» (fisica.induccion-electromagnetica, etapa 19): las respuestas de los 90
// ejemplos rehechas con fórmulas escritas aquí (no las del archivo ni las del motor); cada alternativa de nivel 3 rehecha
// desde su error; la correcta de «Ahora tú» rehecha desde los números del enunciado (400 semillas); las letras de nivel 3
// repartidas y ninguna correcta adivinable por su largo; un color por variable (ε y V naranja, Φ violeta, B turquesa,
// θ carmín; lo demás en tinta); los dibujos salen de los datos (escala); las figuras de fis-iman caben y no se pisan;
// ninguna Predice se lee en su dibujo, en el texto de antes, en el glosario ni en la mesa 3D; la misión se logra y no
// está cumplida al abrir. El validador común (teoria.test.js) corre además las reglas de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const def = require('./induccion-electromagnetica.js');
const FI = require('../../../nucleo/kit/piezas/fis-iman.js');
const ESP = require('../../../nucleo/kit/piezas/fis-espira.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.sup ? plano(x.sup[0]) + plano(x.sup[1])
  : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : x.llave ? plano(x.llave) : '');
const sinMiles = t => plano(t).replace(/(\d)[\s\u00a0\u202f](?=\d{3}\b)/g, '$1');
const nums = t => (sinMiles(t).replace(/−/g, '-').match(/-?\d+(?:,\d+)?/g) || []).map(s => +s.replace(',', '.'));
const cerca = (a, b, tol = 0.006) => Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-300) + (b === 0 ? 1e-12 : 0);
const idea = id => def.ideas.find(i => i.id === id);
const COS = { 0: 1, 30: Math.sqrt(3) / 2, 37: 0.8, 53: 0.6, 60: 0.5, 90: 0 };
const PI = 3.14;

test('las seis ideas en el orden de la propuesta, con 15 ejemplos cada una (5 + 5 + 5)', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['flujo', 'faraday', 'lenz', 'barra-movil', 'generador', 'transformador']);
  for (const i of def.ideas) assert.deepEqual(i.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]);
});

// Respuestas, rehechas aparte. Un número: algún número de la respuesta lo dice (redondeado a lo que muestra); un
// texto: la respuesta lo contiene (sin mayúsculas).
const RESPUESTAS = {
  flujo: [0.4 * 0.5, 0.5 * 0.2 * 0.8, 0, 0.3 / 0.6, 0.25 * 2 * 0.5, 0.5 * 0.04 * 0.6, 0.6 * 0.5 * COS[53], 0.2 * Math.PI * 0.01, 60, 'la p',
    0.5 * 0.4 * (1 - 0.5), 0.4 * 0.16 * COS[60], 50 * 0.8 * 0.06 * 0.8, 1.2 * 0.05 * (0.8 - 0.6), 0.5 * 0.3 * 2],
  faraday: [100 * 0.2 / 0.5, 50 * 0.3 / 0.1, 0, 200 * 0.05 / 0.25 / 8, 20 * 0.4 / 2, 400 * 0.02 * 0.4 / 0.2, 100 * 0.4 / 0.05 / 40, 50 * 0.03 * 0.8 * 0.8 / 0.02, 100 / 3, 'la q',
    300 * 0.1 / 0.5, 100 * 0.02 * 0.4 / 0.04 / 10, 10 * 0.0005 / 0.01, 50 * 0.4 / 200, 100 * 0.6 / 2 / 5],
  lenz: ['antihoraria', 'horaria', 'no circula', 'repele', 'sur', 'antihoraria', 'no circula', 'no circula', 300, 'atrae',
    'antihoraria', 'atrae', 'horaria', 'no circula', 'sur'],
  'barra-movil': [0.6 * 0.5 * 4, 0.5 * 0.2 * 10, 1.2 / 2, 0, 0.6 * 0.6 * 0.5, 0.3 * 0.4 * 5 / 3, 1 / (0.4 * 0.5), 0.6 * (0.6 * 0.5 * 4 / 2) * 0.5, 1.2 * 0.6, 2 * 0.4 / 2,
    0.4 * 0.5 * 3 / 2, 0.4 * (0.4 * 0.25 * 10 / 0.5) * 0.25, 0.8 / (0.8 * 0.5), 0.2 * 4, 0.5 * 0.3 * 6],
  generador: [220, 110 * 1.41, 2 * Math.PI * 60, 50 * 0.4 * 0.1 * 20, 3, 200 * 0.1 * 0.05 * 2 * PI * 10, 100 / 25, 220 * 10, 60, 100 / 2,
    100, 100 * 0.2 * 0.05 * 2 * PI * 10 / 1.41, 220 / 110, 2 * 2 * 100, 'el doble'],   // 12: el eficaz, en dos pasos (23 dic)
  transformador: [220 * 100 / 400, 12 * 500 / 100, 1000 * 11 / 220, 220 * 2, 220 * 0.5 / 22, 50 * 220 / 5, 4 * 110 / 440, 11000 / 220, 12 * 10 / 240, 0,
    220 * 100 / 1000, 55 * 2 / 220, (220 * 60 / 1200) * 2 / 220, '48 v y 0 v', 22000 * 10 / 2200],   // 13 y 14 de dos pasos (23 dic)
};

const dice = (texto, x) => {
  const t = sinMiles(texto).toLowerCase();
  if (typeof x === 'string') return t.includes(x);
  return nums(t).some(n => cerca(n, x, 0.01) || (x !== 0 && Math.abs(n - x) <= 0.5 * 10 ** -((String(n).split('.')[1] || '').length) + 1e-12));
};

test('las respuestas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const r = plano(e.respuesta);
    assert.ok(dice(r, RESPUESTAS[i.id][k]), `${i.id} ejemplo ${k + 1}: «${r}» no es ${RESPUESTAS[i.id][k]}`);
  });
});

// Alternativas de nivel 3 rehechas desde su error, en el orden en que se muestran.
const ALTERNATIVAS = {
  flujo: [
    [0.4 * 0.5, 0.4 * 0.5 + 0.4 * 0.5 * 0.5, 0, 0.4 * 0.5 - 0.4 * 0.5 * Math.sin(Math.PI / 3), 0.1],   // D: sen 60° en el flujo final (23 dic)
    [0.4 * 0.4 * 0.5, 0.4 * 0.16 * COS[30], 0.032, 0.4 * 0.16, 0.4 * 1600 * 0.5],
    [0.8 * 0.06 * 0.8, 1.92, 50 * 0.8 * 0.06 * 0.6, 50 * 0.8 * (600 / 100) * 0.8, 0.8 * 0.06 * 0.6],
    [1.2 * 0.05 * (0.8 + 0.6), 1.2 * 0.05 * 0.8, 1.2 * 0.05 * 0.7, 0.012, 1.2 * 0.05],   // B: solo el flujo del final (23 dic)
    [0.3, 0, 0.15, 0.075, 0.6],
  ],
  faraday: [
    [0.1 / 0.5, 300 * 0.4 / 0.5, 60, 300 * 0.1 / 2, 300 * 0.7 / 0.5],
    [2, 0.02 * 0.4 / 0.04 / 10, 100 * 0.02 * 0.6 / 0.04 / 10, (100 * 0.02 * 0.4 / 0.04) * 10, 100 * 0.02 * 0.4 / 0.04],
    [0.0005, 0.05, 5, 0.005, 0.5],
    [0.4 / 200, 0.1, 200 / (50 * 0.4), 50 * 0.5 / 200, 50 * 0.6 / 200],
    [100 * 0.2 / 2 / 5, 0.6 / 2 / 5, 100 * 0.8 / 2 / 5, 6, 100 * 0.6 / 2 * 5],
  ],
  lenz: [null, null, null, null, null],
  'barra-movil': [
    [0.3, 0.6, 1.2, 0.3 / 4, 30],
    [1, 0.1, 0.8, 0.2, 0.05],
    [0.32, 2, 1, 1.6, 0.5],
    [0.2, 0.05, 4.2, 0.4, 0.8],
    [0.09, 90, 0.9, 0.15, 1.8],
  ],
  generador: [
    [100 * Math.SQRT2, 200, 100, 0, 100 / Math.SQRT2],
    [10 / 1.41, 0.628 / 1.41, 31.4 / 1.41, 62.8, 62.8 / 1.41],   // sin 2π, sin N, con π, el pico, el eficaz
    [2, 2 * Math.SQRT2, 1, 0, 4],
    [800, 200, 0, 400, 400 * Math.SQRT2],
    null,
  ],
  transformador: [
    [2200, 220, 0, 22, 110],
    [0.5, 8, 2, 0, 1],
    [2 * 1200 / 60, 2, 0.1, 1, 0],   // razón al revés, igual, la correcta, ÷ 2, nada
    [48, 3, 12, 0, 48],   // el primer número de cada par: con la toma (la correcta es «48 V y 0 V»)
    [1, 100, 10, 1000, 50],
  ],
};

test('nivel 3: cinco alternativas, cada una con el valor de su error', () => {
  for (const i of def.ideas) i.ejemplos.slice(10).forEach((e, k) => {
    assert.equal(e.alternativas.length, 5, `${i.id} ejemplo ${11 + k}`);
    assert.equal(new Set(e.alternativas.map(plano)).size, 5, `${i.id} ejemplo ${11 + k}: alternativas repetidas`);
    const esp = ALTERNATIVAS[i.id][k];
    if (!esp) return;
    e.alternativas.forEach((a, j) => {
      const t = plano(a), n = nums(t)[0], unos = /^unos /i.test(t);
      assert.ok(n !== undefined && cerca(n, esp[j], unos ? 0.02 : 1e-9), `${i.id} ejemplo ${11 + k}, ${'ABCDE'[j]}: «${t}», el error da ${esp[j]}`);
    });
  });
});

test('nivel 3: la letra de la correcta se reparte (seis veces cada una) y la respuesta dice su letra y su valor', () => {
  const cuenta = {};
  for (const i of def.ideas) i.ejemplos.slice(10).forEach((e, k) => {
    const r = plano(e.respuesta), letra = r[0];
    assert.match(letra, /[A-E]/, `${i.id} ejemplo ${11 + k}`);
    cuenta[letra] = (cuenta[letra] || 0) + 1;
    const alt = plano(e.alternativas['ABCDE'.indexOf(letra)]).replace(/^unos /i, '');
    assert.ok(sinMiles(r).toLowerCase().includes(sinMiles(alt).toLowerCase().slice(0, 6)), `${i.id} ejemplo ${11 + k}: «${r}» no es «${alt}»`);
  });
  assert.deepEqual(cuenta, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('ninguna correcta se adivina por su largo: la más larga o la más corta, a lo más en 9 de 30 ejemplos de nivel 3', () => {
  let larga = 0, corta = 0;
  for (const i of def.ideas) i.ejemplos.slice(10).forEach(e => {
    const L = e.alternativas.map(a => plano(a).length), c = L['ABCDE'.indexOf(plano(e.respuesta)[0])];
    if (c === Math.max(...L) && L.filter(x => x === c).length === 1) larga++;
    if (c === Math.min(...L) && L.filter(x => x === c).length === 1) corta++;
  });
  assert.ok(larga <= 9 && corta <= 9, `la más larga ${larga}, la más corta ${corta}`);
});

// «Ahora tú»: la correcta, rehecha desde los números del enunciado.
function correcta(id, q) {
  const n = nums(q);
  if (id === 'flujo') {
    if (/El plano/.test(q)) { const [A, al, B] = n; return B * A * COS[90 - al]; }
    if (/Gira/.test(q)) { const [A, B, ang] = n; return B * A * (1 - COS[ang]); }
    const [cm, th, B] = n; return B * cm / 1e4 * COS[th];
  }
  if (id === 'faraday') {
    if (/cm²/.test(q)) { const [N, cm, B0, B1, dt] = n; return N * (B1 - B0) * cm / 1e4 / dt; }
    if (/Ω/.test(q)) { const [N, R, dF, ms] = n; return N * dF / (ms / 1000) / R; }
    const [N, F0, F1, dt] = n; return N * Math.abs(F1 - F0) / dt;
  }
  if (id === 'lenz') {
    if (/imán se/.test(q)) return /acerca/.test(q) ? 'lo repele' : 'lo atrae';
    if (/toda dentro/.test(q)) return 'no circula';
    const entra = /entra en la pantalla/.test(q), sube = /sube|empieza a entrar/.test(q);
    const propioEntra = sube ? !entra : entra;
    return propioEntra ? 'horaria' : 'antihoraria';
  }
  if (id === 'barra-movil') {
    const [cm, v, B, R] = n, e = B * cm / 100 * v;
    if (/fuerza/.test(q)) return B * (e / R) * cm / 100;
    if (/potencia/.test(q)) return e * e / R;
    return e;
  }
  if (id === 'generador') {
    if (/vueltas por segundo/.test(q)) { const [N, A, fr, B] = n; return N * B * A * 2 * PI * fr; }
    if (/Ω/.test(q)) { const [X, , R] = n; return X / R; }
    if (/valor eficaz de/.test(q)) return `${n[0]}√2 V`;
    return n[0];
  }
  if (/Entran/.test(q)) { const [np, ns, Vp] = n; return Vp * ns / np; }
  if (/recibe .* y [\d,]+ A/.test(q)) { const [np, ns, Vp, Ip] = n; return Ip * np / ns; }
  const [np, Vp, Vs] = n; return np * Vs / Vp;
}

test('«Ahora tú»: la correcta rehecha desde el enunciado; opciones distintas, una correcta, ninguna a menos del 2 %; nada roto (400 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), q = plano(a.pregunta), esp = correcta(i.id, q);
    const ok = a.opciones.filter(o => o.correcta);
    assert.equal(ok.length, 1, `${i.id} ${s}`);
    assert.ok(a.opciones.length >= 3 && a.opciones.length <= 4, `${i.id} ${s}: ${a.opciones.length} opciones`);
    assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, a.opciones.length, `${i.id} ${s}: opciones repetidas`);
    const t = plano(ok[0].texto);
    if (typeof esp === 'string') assert.equal(t.toLowerCase(), esp.toLowerCase(), `${i.id} ${s}: «${q}» da «${t}»`);
    else {
      assert.ok(cerca(nums(t)[0], esp, /^unos/i.test(t) ? 0.02 : 1e-9), `${i.id} ${s}: «${q}» da «${t}», no ${esp}`);
      for (const o of a.opciones) if (!o.correcta) { const v = nums(o.texto)[0]; if (v !== undefined) assert.ok(Math.abs(v - esp) > 0.02 * Math.abs(esp || 1), `${i.id} ${s}: «${plano(o.texto)}» junto a «${t}»`); }
    }
    const b = i.resuelve.generar(s);
    const todo = plano([a.pregunta, a.datos, a.opciones.map(o => [o.texto, typeof o.siFuera === 'function' ? '' : o.siFuera]), a.solucion.texto, a.solucion.ecuacion, b.enunciado, b.datos, b.pasos.map(p => [p.texto, p.ecuacion]), b.respuesta]);
    assert.ok(!/NaN|undefined|Infinity|\[object|[_^]|− −|\+ −|\b1 vueltas\b/.test(todo), `${i.id} ${s}: «${(todo.match(/.{0,25}(NaN|undefined|Infinity|\[object|[_^]|− −|\+ −|1 vueltas).{0,25}/) || [''])[0]}»`);
  }
});

// Un color por variable. Se recorre todo lo que lee el alumno en las seis ideas (sin el laboratorio, que conserva sus
// colores viejos en las mesas que no se tocan).
function colores(x, out = []) {
  if (Array.isArray(x)) x.forEach(y => colores(y, out));
  else if (x && typeof x === 'object') {
    if (typeof x.v === 'string' && x.t !== undefined) out.push([x.v, String(x.t)]);
    for (const k of Object.keys(x)) if (k !== 'v') colores(x[k], out);
  }
  return out;
}
test('un color por variable: ε y V naranja, Φ violeta, B turquesa, θ carmín; lo demás en tinta', () => {
  const vistos = [];
  for (const i of def.ideas) {
    const partes = [i.lee, i.juega && { c: i.juega.consigna, l: i.juega.leyenda, m: i.juega.mision.texto }, i.predice, i.mira, i.regla, i.mundo, i.ejemplos];
    for (let s = 0; s < 60; s++) partes.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
    for (const j of i.juega.controles) partes.push(i.juega.lectura(Object.fromEntries(i.juega.controles.map(c => [c.id, c === j ? c.max : c.inicio]))));
    vistos.push(...colores(partes).map(([v, t]) => [i.id, v, t]));
  }
  const REGLA = { 'c-o': /^([\d,]+$|\|?ε|V|[−+]?[\d,√ ]+ ?V\b|unos [\d,]+ V|[\d,.√ ]+ V)/, 'c-f': /^([\d,]+$|\|?Φ|\|?ΔΦ|[\d,π ≈]+ ?Wb|[\d,]+ Wb)/, 'c-i': /^(B|[\d,]+ T)/, 'c-h': /^(θ|[\d]+°)/ };
  const malos = vistos.filter(([, v, t]) => !REGLA[v] || !REGLA[v].test(t.trim()));
  assert.deepEqual(malos.slice(0, 8).map(m => m.join(' · ')), []);
  // Y al revés: cada letra de una variable lleva su color.
  for (const [id, v, t] of vistos) {
    if (/^\|?Φ/.test(t)) assert.equal(v, 'c-f', `${id}: «${t}»`);
    if (/^ε/.test(t)) assert.equal(v, 'c-o', `${id}: «${t}»`);
  }
});

// Las figuras de fis-iman (Lenz y Faraday): todas caben en la tarjeta y ningún rótulo pisa a otro.
function figurasIman() {
  const figs = [], toma = (x, d) => { if (x && x.pieza === 'fis-iman') figs.push([d, x.datos, x.estado || {}]); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => toma(t.dibujo, `${i.id} lee ${k}`));
    toma(i.predice.dibujo, `${i.id} predice`); toma(i.predice.revelar, `${i.id} revelar`);
    if (i.regla.dibujo) toma(i.regla.dibujo, `${i.id} regla`);
    i.ejemplos.forEach((e, k) => toma(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 60; s++) { const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s); toma(a.dibujo, `${i.id} ahora ${s}`); toma(a.solucion && a.solucion.dibujo, `${i.id} ahora-sol ${s}`); toma(r.dibujo, `${i.id} resuelve ${s}`); }
    if (i.pieza === 'fis-iman') for (const combo of grilla(i.juega.controles)) { const d = i.juega.dibujo(combo); figs.push([`${i.id} juego ${JSON.stringify(combo)}`, d.datos, d.estado || {}]); }
  }
  return figs;
}
function grilla(controles) {
  let combos = [{}];
  for (const c of controles) {
    const vs = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6));
    combos = combos.flatMap(b => vs.map(x => ({ ...b, [c.id]: x })));
  }
  return combos;
}
test('todas las figuras de fis-iman caben en la tarjeta y ningún rótulo pisa a otro', () => {
  const figs = figurasIman();
  assert.ok(figs.length > 60, `solo ${figs.length} figuras`);
  const { W, ALTO } = FI.constantes;
  for (const [donde, d, e] of figs) {
    assert.ok(!/NaN|undefined|Infinity/.test(FI.dibujar(d, e)), `${donde}: SVG roto`);
    const { cajas, formas } = FI.cajas(d, e);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 0 && c.x1 <= W && c.y0 >= 0 && c.y1 <= ALTO, `${donde}: «${c.t || 'objeto'}» se sale`);
    for (let a = 0; a < cajas.length; a++) for (let b = a + 1; b < cajas.length; b++) {
      const p = cajas[a], q = cajas[b];
      assert.ok(!(p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1), `${donde}: «${p.t}» pisa «${q.t}»`);
    }
  }
});

// Escala: los dibujos salen de los datos del caso, no de un dibujo fijo.
test('escala: la espira de canto mide lo que su área y la flecha del campo crece con B; el transformador escribe su Vs; la barra lleva su v', () => {
  const f = idea('flujo');
  const a = f.juega.dibujo({ B: 0.2, th: 30 }).datos, b = f.juega.dibujo({ B: 1, th: 30 }).datos;
  const largo = d => Math.hypot(d.flechas[0].a[0] - d.flechas[0].de[0], d.flechas[0].a[1] - d.flechas[0].de[1]);
  assert.ok(cerca(largo(b) - largo(a), 2.2 * 0.8, 1e-9), 'la flecha de B crece 2,2 por tesla');
  const seg = d => d.segmentos[0], ancho = s => Math.hypot(s.a[0] - s.de[0], s.a[1] - s.de[1]);
  assert.ok(cerca(ancho(seg(a)), ancho(seg(f.juega.dibujo({ B: 0.6, th: 60 }).datos)), 1e-9), 'girar no cambia el largo de la espira');
  const sombra = d => d.segmentos.find(s => /sombra/.test(s.texto || ''));
  for (const th of [0, 30, 60]) assert.ok(cerca(ancho(sombra(f.juega.dibujo({ B: 0.6, th }).datos)), ancho(seg(a)) * Math.cos(th * Math.PI / 180), 1e-9), `sombra a ${th}°`);
  const t = idea('transformador');
  for (const [np, ns] of [[100, 800], [400, 100], [200, 300]]) {
    const d = t.juega.dibujo({ np, ns }).datos;
    assert.equal(d.bobinas.np, np); assert.equal(d.bobinas.ns, ns);
    assert.ok(cerca(nums(d.bobinas.vs)[0], 220 * ns / np, 0.001), `Vs de ${np}/${ns}: ${d.bobinas.vs}`);
    assert.ok(!/NaN|undefined/.test(ESP.dibujar(d, {})));
  }
  const br = idea('barra-movil');
  for (const v of [1, 3]) { const d = br.juega.dibujo({ v, B: 0.6, t: 0 }).datos; assert.equal(d.barra.v, v); }
});

test('Predice: una sola correcta; la misión no está cumplida al abrir, se logra en la grilla del juego, y una sola combinación la logra en flujo, faraday y transformador', () => {
  for (const i of def.ideas) {
    assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
    const j = i.juega, v = Object.fromEntries(j.controles.map(c => [c.id, c.inicio]));
    assert.ok(!j.mision.logrado(v), `${i.id}: misión cumplida al abrir`);
    const logran = grilla(j.controles).filter(x => j.mision.logrado(x));
    assert.ok(logran.length > 0, `${i.id}: nadie logra la misión`);
    if (i.id === 'transformador') assert.deepEqual(logran.map(x => [x.np, x.ns]), [[400, 100]]);
    if (i.id === 'flujo') assert.ok(logran.every(x => x.th === 90));
  }
});

// Lo que la Predice pregunta no se lee antes: ni en su dibujo, ni en Lee y la consigna, ni en el glosario, ni en la mesa
// 3D de la unidad (las Predice 2, 3, 4 y 6 cambiaron para que «Donde nace la corriente» no adelantara su respuesta).
test('ninguna Predice se lee en su dibujo, en el texto de antes, en el glosario o en la mesa 3D', () => {
  const RESP = { flujo: /la mitad/i, faraday: /\bA induce más|la A, porque/i, lenz: /horari[oa]/i, 'barra-movil': /va frenando|se frena/i, generador: /220 V/, transformador: /la mitad|Is = Ip \/ 2/i };
  const glos = plano(JSON.stringify(def.glosario));
  for (const i of def.ideas) {
    const antes = plano([i.lee.tarjetas.map(t => [t.titulo, t.texto]), i.juega.consigna, i.juega.mision.texto, i.juega.voz, i.predice.pregunta]);
    assert.ok(!RESP[i.id].test(antes), `${i.id}: lo de antes dice «${(antes.match(RESP[i.id]) || [])[0]}»`);
    assert.ok(!RESP[i.id].test(plano(JSON.stringify(i.predice.dibujo))), `${i.id}: el dibujo de la Predice escribe la respuesta`);
  }
  // Las Predice que se cambiaron por la mesa 3D: la mesa muestra imán y espira, el anillo de Lenz, la barra que corre empujada
  // y el transformador con una pila. Ninguna Predice nueva pregunta eso.
  const p = id => plano(idea(id).predice.pregunta);
  assert.ok(!/\bimán|\bpila|batería/i.test(p('faraday') + p('lenz') + p('transformador')));
  assert.match(p('faraday'), /Dos bobinas/);
  assert.match(p('barra-movil'), /sueltas/);
  // El glosario no trae el caso de ninguna Predice.
  assert.ok(!/entra en la pantalla y baja/.test(glos) && !/0,1 Wb a 0,3 Wb/.test(glos) && !/440 V/.test(glos) && !/30°/.test(glos), 'el glosario adelanta una Predice');
});

test('ningún «_» ni «^» crudo en lo que se lee: Lee, Juega, Predice, Mira, regla, mundo, ejemplos y glosario', () => {
  const malos = [];
  const mira = (x, donde) => { const t = plano(x); if (/[_^]|\bNaN\b|undefined|\[object/.test(t)) malos.push(`${donde}: «${t.match(/.{0,20}([_^]|NaN|undefined|\[object).{0,20}/)[0]}»`); };
  for (const i of def.ideas) {
    mira(i.lee.tarjetas.map(t => [t.titulo, t.texto]), `${i.id} lee`);
    mira([i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien, i.juega.mision.pista, i.juega.voz, i.juega.leyenda.map(l => [l.s, l.t])], `${i.id} juega`);
    mira([i.predice.pregunta, i.predice.opciones.map(o => [o.texto, o.siFuera]), i.predice.coincide], `${i.id} predice`);
    mira(i.mira.pasos.map(p => [p.texto, p.ecuacion]), `${i.id} mira`);
    mira([i.regla.texto, i.regla.ecuacion, i.regla.condicion, i.regla.voz], `${i.id} regla`);
    mira([i.mundo.hecho, i.mundo.parrafos, i.mundo.pregunta.texto, i.mundo.pregunta.opciones.map(o => [o.texto, o.siFuera]), i.mundo.pregunta.porque], `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => mira([e.enunciado, e.datos, e.alternativas, e.solucion.map(s => [s.texto, s.ecuacion]), e.respuesta], `${i.id} ejemplo ${k + 1}`));
  }
  for (const g of def.glosario) mira([g.termino, g.def, g.ejemplos], `glosario ${g.termino}`);
  assert.deepEqual(malos, []);
});

test('la mesa 3D y el laboratorio no cambian: mismas mesas, mismo orden, y requiere carga el motor antes que la escena 3D', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['donde-nace-3d', 'espira-sombra-3d', 'barra-libre', 'espira-gira', 'flujo-tiempo']);
  const r = def.requiere.map(x => path.basename(x));
  assert.ok(r.indexOf('motor.js') < r.indexOf('induccion3d.js') && r.indexOf('induccion3d.js') < r.indexOf('fis-induccion-3d.js'), r.join(', '));
});

test('el glosario: un término por entrada, definiciones de 20 palabras o menos, y al menos tres ejemplos', () => {
  const vistos = new Set();
  for (const g of def.glosario) {
    assert.ok(!vistos.has(g.termino), `repetido: ${g.termino}`); vistos.add(g.termino);
    if (g.def) assert.ok(plano(g.def).split(/\s+/).filter(Boolean).length <= 20, `${g.termino}: definición larga`);
    if (g.ejemplos) assert.ok(g.ejemplos.length >= 3, `${g.termino}: ${g.ejemplos.length} ejemplos`);
  }
});

// ---- Correcciones del cierre (23 dic): auditor y lector en frío ----
test('generador: los imanes se miran norte con sur, y la gráfica de la toma dura lo que dice f (60 Hz, en ms)', () => {
  const g = idea('generador'), im = g.lee.tarjetas[0].dibujo.datos.imanes;
  // Con «norte» hacia la derecha en los dos, el de la izquierda muestra su norte y el de la derecha su sur: B va de uno al otro.
  assert.equal(im.length, 2);
  assert.ok(im.every(m => m.norte === im[0].norte), 'los dos imanes muestran el mismo polo a la bobina');
  for (const d of [g.predice.dibujo.datos, g.predice.revelar.datos, g.mira.datos]) {
    assert.equal(d.x.unidad, 'ms');
    const c = d.curvas[0].puntos, ceros = [];
    for (let k = 1; k < c.length; k++) if (c[k - 1][1] < 0 && c[k][1] >= 0) ceros.push(c[k][0]);   // subidas por cero
    assert.ok(ceros.length >= 2, 'la gráfica no muestra dos vueltas');
    assert.ok(cerca(ceros[1] - ceros[0], 1000 / 60, 0.02), `período dibujado ${ceros[1] - ceros[0]} ms, debía ser 1000/60`);
    assert.ok(cerca(Math.max(...c.map(p => p[1])), 311, 0.001), 'el pico no es 311 V');
  }
});

test('Lenz: dos alternativas no dicen el mismo sentido, y en el anillo cortado la que olvida el corte es la antihoraria', () => {
  const lz = idea('lenz');
  lz.ejemplos.slice(10).forEach((e, k) => {
    const t = e.alternativas.map(a => plano(a).toLowerCase());
    for (const s of ['antihoraria', 'horaria']) {
      const n = t.filter(x => new RegExp(`^${s}\\b`).test(x) && !/ y luego /.test(x)).length;
      assert.ok(n <= 1, `ejemplo ${11 + k}: ${n} alternativas dicen «${s}»: ${t.join(' / ')}`);
    }
  });
  // Ejemplo 14: campo que entra y sube → sin el corte, la espira haría un campo que sale: corriente antihoraria.
  const e = lz.ejemplos[13], expl = plano(e.solucion.map(x => x.texto));
  const letra = 'ABCDE'[e.alternativas.map(a => plano(a)).indexOf('antihoraria')];
  assert.match(expl, new RegExp(`${letra} olvida que el anillo está cortado`), expl);
});

test('transformador: todo enunciado dice cuál bobina es el primario (ejemplos, «Así se resuelve», «Ahora tú» y papel)', () => {
  const malos = [], mira = (t, donde) => { if (/de [\d\s]+ y [\d\s]+ vueltas/.test(t)) malos.push(`${donde}: «${t.slice(0, 70)}»`); };
  for (const i of def.ideas) {
    i.ejemplos.forEach((e, k) => mira(plano(e.enunciado), `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 200; s++) { mira(plano(i.resuelve.generar(s).enunciado), `${i.id} resuelve ${s}`); mira(plano(i.ahoraTu.generar(s).pregunta), `${i.id} ahoraTu ${s}`); }
  }
  for (const p of require('../../../plantillas/fis-induccion/papel.json').problemas) mira(p.enunciado, `papel ${p.id}`);
  assert.deepEqual(malos.slice(0, 5), []);
});

test('flujo: la figura del ejemplo 7 da el ángulo con el plano (el dato), no θ; el revelar de la Predice no inventa un área', () => {
  const fl = idea('flujo'), d7 = fl.ejemplos[6].figura.datos;
  assert.ok(!/θ/.test(JSON.stringify(d7)), 'el ejemplo 7 dibuja θ = 53°, que es el paso');
  assert.ok(d7.angulos.some(a => /37°/.test(a.texto)), 'el ejemplo 7 no marca los 37° del enunciado');
  assert.ok(!/m²/.test(JSON.stringify(fl.predice.revelar.datos)), 'el revelar escribe un área que la Predice no da');
  // El arco del ángulo con el plano no pasa del medio largo de la espira (32 px por unidad, la escala de estas figuras).
  for (let s = 0; s < 60; s++) for (const g of [fl.resuelve.generar(s), fl.ahoraTu.generar(s)]) {
    const d = g.dibujo && g.dibujo.datos;
    if (!d) continue;
    const seg = d.segmentos[0], medio = Math.hypot(seg.a[0] - seg.de[0], seg.a[1] - seg.de[1]) / 2;
    for (const a of d.angulos.filter(x => x.color === 'tinta')) assert.ok(a.radio <= Math.max(20, 0.8 * medio * 32) + 0.5, `semilla ${s}: arco de ${a.radio} px con media espira de ${(medio * 32).toFixed(0)} px`);
  }
});

test('las figuras nuevas de los ejemplos no dicen la respuesta: Lenz sin corriente, transformador sin Vs, barra sin pasar cm a m', () => {
  for (const e of idea('lenz').ejemplos) if (e.figura) {
    const d = JSON.stringify(e.figura.datos);
    assert.ok(!/horari|"cables"|lo atrae|lo repele|cara /.test(d), `Lenz «${e.titulo}»: la figura muestra la corriente o la fuerza`);
  }
  for (const e of idea('transformador').ejemplos) if (e.figura) assert.equal(e.figura.datos.bobinas.vs, undefined, e.titulo);
  for (const e of idea('barra-movil').ejemplos) if (e.figura) assert.ok(!/cm/.test(plano(e.enunciado)), `barra «${e.titulo}»: el largo va en cm y la figura lo da en m`);
});

test('Faraday: los rótulos del juego y de Mira salen de encima de su línea; la mesa «Subidas de flujo» usa el mismo dibujo', () => {
  const fa = idea('faraday');
  for (const [F1, ts] of [[0.2, 0.2], [1, 0.2], [1, 0.6], [0.4, 0.4]]) {
    const d = fa.juega.dibujo({ F1, ts, t: 0 }).datos;
    assert.equal(d.y.max, 1.2);
    assert.ok(d.puntos.filter(p => p.rotulo).every(p => Array.isArray(p.desvio)), `${F1}/${ts}: un rótulo sin desvio`);
  }
  assert.ok(fa.mira.datos.puntos.every(p => Array.isArray(p.desvio)), 'Mira: «A|ε|» pegados');
  const mesa = def.laboratorio.find(m => m.id === 'flujo-tiempo').dibujo({ F1: 0.4, ts: 0.4, t: 0 }).datos;
  // Segunda auditoría (23 dic): la mesa lleva el mismo dibujo que el juego; con el de antes, «|ε| = 50 V» de la subida
  // y el de la bajada se pisaban entre sí y con el círculo del arrastre.
  assert.equal(mesa.y.max, 1.2);
  assert.ok(mesa.puntos.filter(p => p.rotulo).every(p => Array.isArray(p.desvio)), 'la mesa: un rótulo sin desvio');
});

test('Lenz, espira y región: Ahora tú y Así se resuelve traen el dibujo, y la flecha de la solución va con el sentido (horaria: arriba a la derecha)', () => {
  const lz = idea('lenz');
  for (let s = 0; s < 60; s++) for (const g of [lz.ahoraTu.generar(s), lz.resuelve.generar(s)]) {
    const txt = plano(g.pregunta || g.enunciado);
    if (!/región/.test(txt)) continue;
    assert.ok(g.dibujo && g.dibujo.datos.contornos, `semilla ${s}: la región no se dibuja`);
    assert.equal(g.dibujo.datos.zonas[0].sentido, /sale de la pantalla/.test(txt) ? 'sale' : 'entra');
    if (!g.solucion) continue;
    const bien = g.opciones.find(o => o.correcta).texto, f = g.solucion.dibujo.datos.flechas.filter(x => x.color === 'o');
    if (bien === 'no circula') assert.equal(f.length, 0);
    else assert.equal(f[0].ang, bien === 'horaria' ? 0 : 180, `semilla ${s}: ${bien}`);
  }
});

test('Faraday: un rótulo de fem redondeado lleva «≈», no «=»', () => {
  const fa = idea('faraday');
  for (const F1 of [0.2, 0.4, 0.6, 0.8, 1]) for (const ts of [0.2, 0.4, 0.6, 0.8, 1, 1.2]) {
    for (const p of fa.juega.dibujo({ F1, ts, t: 0 }).datos.puntos.filter(x => /V$/.test(x.rotulo || ''))) {
      const m = p.rotulo.match(/\|ε\| (=|≈) (\d+) V/), e = p.x < 0.9 ? 50 * F1 / ts : 50 * F1 / 0.4;   // N = 50 vueltas, la de la escena
      assert.ok(m, p.rotulo);
      assert.equal(m[1], Math.abs(e - Math.round(e)) < 1e-9 ? '=' : '≈', `F1 ${F1}, ts ${ts}: «${p.rotulo}» con ε = ${e}`);
    }
  }
});

// Segunda auditoría (23 dic): las mesas del laboratorio usan la paleta de la teoría (regla 4). Antes Φ iba verde (c-d) y ε
// carmín (c-h) en las dos mesas 3D y en sus lecturas, y v naranja, el color de ε.
test('laboratorio: Φ violeta, ε naranja y v en tinta en las lecturas, los controles y los datos de las mesas 2D y 3D', () => {
  const I3 = require('../../../nucleo/induccion3d.js');
  const colorDe = (partes, letra) => partes.filter(p => p && typeof p === 'object' && p.t === letra).map(p => p.v);
  for (const m of def.laboratorio) {
    const ini = Object.fromEntries(m.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    const casos = m.id === 'donde-nace-3d' ? I3.CASOS.map(c => ({ ...ini, caso: c.valor, t: 0.5 })) : [ini];
    for (const v of casos) {
      const l = m.lectura(v);
      for (const c of colorDe(l, 'Φ')) assert.equal(c, 'c-f', `${m.id}: Φ de la lectura`);
      for (const c of colorDe(l, 'ε')) assert.equal(c, 'c-o', `${m.id}: ε de la lectura`);
      const datos = JSON.stringify(m.dibujo(v).datos);
      assert.ok(!/"c-d"/.test(datos), `${m.id}: queda verde en el dibujo`);
      for (const r of (m.dibujo(v).datos.rotulos || [])) {
        if (/^Φ/.test(r.texto || '')) assert.equal(r.color, 'c-f', `${m.id}: rótulo «${r.texto}»`);
        if (/^(ε|Vs) =/.test(r.texto || '')) assert.equal(r.color, 'c-o', `${m.id}: rótulo «${r.texto}»`);
      }
      for (const fl of (m.dibujo(v).datos.flechas || [])) if (/^v\b/.test(fl.rotulo || '')) assert.equal(fl.color, 'tinta', `${m.id}: flecha «${fl.rotulo}»`);
    }
    for (const c of m.controles) if (/v$|^v$/.test(c.etiqueta)) assert.equal(c.color, undefined, `${m.id}: el control de v no lleva el color de ε`);
  }
  assert.deepEqual(def.laboratorio.find(m => m.id === 'barra-libre').dibujo({ v: 3, B: 0.6, l: 0.6, s: 'entra' }).datos.colores, { B: 'i', v: 'tinta', I: 'tinta', e: 'o', Bi: 'tinta', F: 'tinta' });
});

// Regla 3: los retos de las mesas de la idea 1 no piden el par de su Predice (normal a 60°, la mitad del flujo de frente).
test('laboratorio: ningún reto de las mesas de Flujo lleva a 60° ni dice «la mitad»', () => {
  for (const id of ['espira-sombra-3d', 'espira-gira']) {
    const m = def.laboratorio.find(x => x.id === id);
    for (const inv of m.invitaciones) assert.ok(!/mitad|60°|1\/2/.test(plano([inv.texto, inv.bien, inv.pista])), `${id}: «${inv.texto}»`);
    // Ningún reto de un solo caso se logra con la espira a 60° de su normal.
    for (const inv of m.invitaciones) {
      const base = Object.fromEntries(m.controles.map(c => [c.id, c.inicio]));
      const solo60 = [0.2, 0.4, 0.6, 0.8, 1].some(B => { try { return inv.logrado({ ...base, B, th: 60 }, [], m) && !inv.logrado({ ...base, B, th: 45 }, [], m) && !inv.logrado({ ...base, B, th: 75 }, [], m); } catch (e) { return false; } });
      assert.ok(!solo60, `${id}: «${inv.texto}» se logra justo a 60°`);
    }
  }
  // La mesa de los rieles tiene la barra fija: no dibuja la regla de metros (su ℓ no está a esa escala).
  assert.equal(def.laboratorio.find(m => m.id === 'barra-libre').dibujo({ v: 3, B: 0.6, l: 0.6, s: 'entra' }).datos.barra.regla, false);
});
