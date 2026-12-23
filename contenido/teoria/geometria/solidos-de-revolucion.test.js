// Pruebas propias de «Cilindro, cono y esfera» (geometria.solidos-de-revolucion), etapa 19 del plan de calidad: las seis
// ideas contra su propuesta (docs/etapa19/propuesta-geometria.solidos-de-revolucion.md). El validador con calidad 2
// simulada; las misiones (sin cumplir al abrir, alcanzables en su grilla); el juego y el laboratorio que no muestran lo
// que se predice; las predicciones rehechas aquí; las respuestas de «Ahora tú» y «Así se resuelve» rehechas leyendo el
// texto con fórmulas escritas aquí; la respuesta que no se adivina por ser la mayor o la menor; las figuras sacadas de
// los datos (sus medidas guardan la razón del enunciado); un color por variable y una sola área en carmín por momento o
// ejercicio (condición de la sesión, 23 dic); el laboratorio con sus mesas en su orden; la ficha del catálogo.
const test = require('node:test');
const assert = require('node:assert/strict');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./solidos-de-revolucion.js');
for (const r of def.requiere) require(`../../..${r}`);

const plano = x => Teoria.plano(x);
const sinDuros = t => String(t).replace(/[\u00a0\u202f\u2009]/g, ' ');
const idea = id => def.ideas.find(i => i.id === id);
const C = require('../../../catalogo/cursos/geometria.json');
const UNI = C.unidades.find(u => u.id === def.unidad);
const PI = Math.PI;
const cerca = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const correcta = c => c.opciones.find(o => o.correcta);
const nums = t => (sinDuros(plano(t)).replace(/(\d) (\d{3})/g, '$1$2').match(/\d+(?:,\d+)?/g) || []).map(x => +x.replace(',', '.'));
// El valor de un texto: «147π cm³», «49π/3 cm²», «40π²», «≈ 2,67π», «35,33 L», «4/π cm», «el doble», «4,5 veces».
const PALABRAS = { 'el doble': 2, 'el triple': 3, 'el cuádruple': 4, 'la mitad': 0.5, 'lo mismo': 1, 'cuatro veces': 4, 'la misma': 1, 'igual': 1 };
function valor(t) {
  t = sinDuros(plano(t)).replace(/≈|unos |más o menos/g, '').replace(/(\d) (\d{3})/g, '$1$2').trim();
  for (const [p, x] of Object.entries(PALABRAS)) if (t.toLowerCase().startsWith(p)) return x;
  let m = /^(\d+(?:,\d+)?)?\s*(π²|π)?(?:\/(\d+|π))?/.exec(t);
  if (!m || (!m[1] && !m[2])) return NaN;
  let x = m[1] ? +m[1].replace(',', '.') : 1;
  if (m[2] === 'π') x *= PI; else if (m[2] === 'π²') x *= PI * PI;
  if (m[3] === 'π') x /= PI; else if (m[3]) x /= +m[3];
  return x;
}

const IDS = ['cilindro', 'cono', 'desarrollo', 'zona-y-casquete', 'esfera', 'pappus'];

test('pasa el validador con calidad 2 simulada (200 semillas); 15 ejemplos por idea, 5 por nivel', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: UNI.temas, semillas: 200 });
  assert.deepEqual(p, []);
  for (const i of def.ideas) for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
  assert.equal(def.calidad, 2, 'calidad 2 tras la segunda auditoría (23 dic)');
});

test('las seis ideas de la propuesta, en su orden, con un tema del catálogo cada una', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  assert.deepEqual(def.ideas.map(i => i.temas[0]), UNI.temas);
});

test('laboratorio: las cinco mesas de antes, con sus ids y su orden; cada una va con ideas que existen', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['torno-3d', 'region-gira-3d', 'cono-libre', 'pappus-libre', 'zona-libre']);
  for (const [m, ids] of Object.entries(def.laboratorioIdeas)) {
    assert.ok(def.laboratorio.some(x => x.id === m), m);
    for (const i of ids) assert.ok(IDS.includes(i), `${m}: ${i}`);
  }
});

test('ficha del catálogo: la práctica nueva primero; las escenas viejas quedan en «Más mesas del tema» (rehacer)', () => {
  assert.equal(UNI.plantillas[0], 'geo-cilindro-cono-esfera');
  for (const id of ['solidos', 'ampliadora']) {
    const f = require(`../../../plantillas/${id}/plantilla.json`);
    assert.ok(f.rehacer.includes(def.unidad), `${id}: rehacer`);
  }
  const gen = require('../../../plantillas/geo-cilindro-cono-esfera/generador.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), IDS);
});

// ---------- Misiones ----------
const inicio = j => Object.fromEntries(j.controles.map(c => [c.id, c.opciones ? c.opciones[0].valor : c.inicio]));
function grilla(j) {
  let out = [{}];
  for (const c of j.controles) {
    const vals = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6));
    out = out.flatMap(v => vals.map(x => Object.assign({}, v, { [c.id]: x })));
  }
  return out;
}
test('cada misión empieza sin cumplir y se cumple en un solo punto de su grilla, el que dice su «bien»', () => {
  const salida = { cilindro: { h: 8 }, cono: { h: 4 }, desarrollo: { th: 240 }, 'zona-y-casquete': { h: 4 }, esfera: { d: 3 }, pappus: { d: 6 } };
  for (const i of def.ideas) {
    const j = i.juega;
    assert.ok(!j.mision.logrado(inicio(j)), `${i.id}: la misión ya está cumplida al abrir`);
    const ok = grilla(j).filter(v => j.mision.logrado(v));
    assert.deepEqual(ok, [salida[i.id]], i.id);
  }
  // Las cuentas de la misión, rehechas aquí, contra el número que pide su texto.
  const pide = id => nums(idea(id).juega.mision.texto)[0];
  assert.equal(pide('cilindro'), 2 * 4 * 8);                    // cilindro de r 4 y h 8: A_L = 64π
  assert.equal(pide('cono'), Math.hypot(3, 4));                 // cono de r 3 y h 4: g = 5
  assert.equal(pide('desarrollo'), 12 * 240 / 360);             // sector de 12 cm y 240°: r = 8
  assert.equal(pide('zona-y-casquete'), 2 * 5 * 4);             // zona de 4 cm en R = 5: 40π
  assert.equal(pide('esfera'), Math.sqrt(25 - 9));              // corte a 3 cm del centro: r = 4
  assert.equal(pide('pappus'), 2 * 4 * 2 * 6);                  // 8 cm² · 2π · 6 = 96π
});

// ---------- Predicciones, rehechas aquí ----------
test('cada predicción tiene una sola correcta, que sale de las cuentas escritas aquí; los distractores traen su error', () => {
  assert.equal(correcta(idea('cilindro').predice).texto.toLowerCase().includes('cuatro'), true);   // (2r)² = 4r²
  assert.equal((2 * 2) ** 1, 4);
  assert.match(correcta(idea('cono').predice).texto, /maceta, un poco más/i);                    // tronco 6, 2, 3 contra cilindro de radio 4
  { const tronco = PI * 3 / 3 * (6 * 6 + 6 * 2 + 2 * 2), vaso = PI * 4 * 4 * 3, conoG = PI * 36 * 4.5 / 3, punta = PI * 4 * 1.5 / 3;
    assert.ok(cerca(tronco, conoG - punta) && tronco > vaso && tronco < 1.2 * vaso); }             // 52π > 48π, por el cono grande menos la punta
  assert.ok(cerca(valor(correcta(idea('desarrollo').predice).texto), PI * 12 * 12 * 120 / 360)); // sector 12 cm, 120°: 48π
  assert.ok(cerca(PI * 12 * 12 * 120 / 360, PI * 4 * 12));                                      // = πrg del gorro de r 4
  assert.match(correcta(idea('zona-y-casquete').predice).texto, /cuatro/i);                       // 4π5² ÷ π5² = 4
  assert.equal(4 * PI * 25 / (PI * 25), 4);
  assert.match(correcta(idea('esfera').predice).texto, /misma/i);                                 // π(5² − 3²) = π(5² − 3²)
  assert.equal(PI * (25 - 9), PI * 25 - PI * 9);
  assert.ok(cerca(valor(correcta(idea('pappus').predice).texto), PI * 2 * 2 * 2 * PI * 5));     // 4π · 10π = 40π²
  for (const i of def.ideas) {
    assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
    for (const o of i.predice.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${i.id} ${o.id}`);
  }
  const d = (id, o) => valor(idea(id).predice.opciones.find(x => x.id === o).texto);
  assert.ok(cerca(d('pappus', 'cerca'), 4 * PI * 2 * PI * 3));
  assert.ok(cerca(d('pappus', 'lejos'), 4 * PI * 2 * PI * 7));
  assert.ok(cerca(d('pappus', 'media'), 4 * PI * PI * 5));
});

test('el juego no muestra lo que responde su Predice (lectura, consigna y misión en toda la grilla)', () => {
  const prohibido = { cilindro: [/cuatro veces/i, /doble de radio/i], cono: [/52π/, /48π/, /promedio/i, /maceta/i], desarrollo: [/48π/, /superficie|área/i], 'zona-y-casquete': [/100π/, /cuatro/i, /círculos/i],
    esfera: [/16π/, /anillo/i, /cono/i], pappus: [/π²/, /círculo/i] };
  for (const i of def.ideas) {
    const j = i.juega;
    for (const v of grilla(j)) {
      const t = sinDuros([j.consigna, j.mision.texto, j.mision.bien, ...[].concat(j.lectura(v))].map(plano).join(' '));
      for (const r of prohibido[i.id]) assert.ok(!r.test(t), `${i.id}: el juego muestra ${r} en ${JSON.stringify(v)}: ${t}`);
    }
  }
  // La rodaja del juego de la idea 4 no llega a la naranja entera (sería la Predice); la mesa de Pappus no arma el
  // círculo de 2 dm de radio de la Predice de la idea 6 (diámetro hasta 2,5).
  assert.ok(idea('zona-y-casquete').juega.controles[0].max < 10);
  const mp = def.laboratorio.find(m => m.id === 'pappus-libre');
  assert.ok(mp.controles.find(c => c.id === 'a').max < 4);
});

test('el laboratorio no adelanta las predicciones de sus ideas (el torno da los 2/3, que ya no es la Predice)', () => {
  const textos = m => JSON.stringify([m.consigna, (m.invitaciones || []).map(x => [x.texto, x.bien, x.pista])]);
  for (const m of def.laboratorio) {
    const t = textos(m);
    assert.ok(!/16π|cuatro círculos|40π²|círculo y el anillo/.test(t), `${m.id}: ${t}`);
  }
  // La Predice de la idea 2 ya no pregunta cuántos conos llenan su cilindro: el torno lo da («1/3 del cilindro» con el
  // triángulo y su segundo reto) y «La región que gira» también. El tronco de la Predice (radio 6) no cabe en el torno.
  const t2 = plano([idea('cono').predice.pregunta, idea('cono').predice.opciones.map(o => o.texto)]);
  assert.ok(!/tercio|cucurucho|tres/i.test(t2), t2);
  const torno = def.laboratorio.find(m => m.id === 'torno-3d');
  assert.ok(torno.controles.find(c => c.id === 'r').max < 6);
  // La Predice de la idea 5 ya no pregunta qué parte del tarro ocupa la esfera.
  assert.ok(!/tercio/i.test(plano(idea('esfera').predice.opciones.map(o => o.texto))));
});

// ---------- «Ahora tú» y «Así se resuelve», rehechos leyendo el texto ----------
const R1 = rx => rx;
function resolverAqui(q) {
  const t = sinDuros(plano(q)).replace(/(\d) (\d{3})/g, '$1$2'), n = nums(t), rc = /diámetro/.test(t) ? n[0] / 2 : n[0];
  const T = [
    // Idea 1 (rc: el radio, o la mitad si el texto da el diámetro)
    [/cilíndric[oa] (?:cerrad[oa] )?mide \d+ cm de (?:radio|diámetro) y \d+ cm de alto\. ¿Qué volumen le cabe/, () => PI * rc ** 2 * n[1]],
    [/cilíndric[oa] (?:cerrad[oa] )?mide \d+ cm de (?:radio|diámetro) y \d+ cm de alto\. ¿Cuánta lámina tiene su pared/, () => 2 * PI * rc * n[1]],
    [/cilíndric[oa] (?:cerrad[oa] )?mide \d+ cm de (?:radio|diámetro) y \d+ cm de alto\. ¿Cuánta lámina tiene en total/, () => 2 * PI * rc * n[1] + 2 * PI * rc ** 2],
    [/el (doble|triple) de radio que otro y (la mitad de|la misma|el doble de) altura/, () => (/doble de radio/.test(t) ? 4 : 9) * (/la mitad de altura/.test(t) ? 0.5 : /la misma altura/.test(t) ? 1 : 2)],
    [/tronco de cilindro: radio de/, () => PI * n[0] ** 2 * (n[1] + n[2]) / 2],
    [/etiqueta de una lata de (\d+) cm de alto/, () => { const h = n[0], r = n[1] / (2 * h); return PI * r * r * h; }],
    [/Un tanque cilíndrico de \d+ m de radio guarda/, () => n[1] / n[0] ** 2],
    [/Cuántos litros le caben, más o menos/, () => 3.14 * n[0] ** 2 * n[1] / 1000],
    // Idea 2
    [/forma de cono de \d+ cm de (?:radio|diámetro) y \d+ cm de alto\. ¿Qué volumen/, () => PI * rc ** 2 * n[1] / 3],
    [/cm de radio y (\d+) cm de generatriz\. ¿Cuánto mide su altura/, () => Math.sqrt(n[1] ** 2 - n[0] ** 2)],
    [/cm de altura y (\d+) cm de generatriz\. ¿Cuánto mide el radio/, () => Math.sqrt(n[1] ** 2 - n[0] ** 2)],
    [/cm de radio y (\d+) cm de altura\. ¿Cuánto mide su generatriz/, () => Math.hypot(n[0], n[1])],
    [/tronco de cono de radios (\d+) cm y (\d+) cm y (\d+) cm de alto/, () => PI * n[2] * (n[0] ** 2 + n[0] * n[1] + n[1] ** 2) / 3],
    [/tienen la misma base.*El cilindro mide (\d+) cm de alto/, () => 3 * n[1]],
    [/Un silo es un cilindro/, () => PI * n[0] ** 2 * n[1] + PI * n[0] ** 2 * n[2] / 3],
    // Idea 3
    [/se abre cortándolo por una generatriz/, () => 360 * n[0] / n[1]],
    [/sector de cartulina de (\d+) cm de radio y (\d+)° se arma un cono/, () => n[0] * n[1] / 360],
    [/cm de radio y (\d+) cm de altura\. ¿Cuánto mide su superficie lateral/, () => PI * n[0] * Math.hypot(n[0], n[1])],
    [/cm de radio y (\d+) cm de generatriz\. ¿Cuánto mide su superficie lateral/, () => PI * n[0] * n[1]],
    [/Se forra por completo, con su base/, () => PI * n[0] * n[1] + PI * n[0] ** 2],
    [/tronco de cono sin tapas de radios/, () => PI * (n[0] + n[1]) * n[2]],
    // Idea 4
    [/forma de esfera de .*¿Cuánto mide su superficie/, () => { const R = /diámetro/.test(t) ? n[0] / 2 : n[0]; return 4 * PI * R * R; }],
    [/Dos planos paralelos separados (\d+) cm cortan una esfera/, () => 2 * PI * n[1] * n[0]],
    [/se le corta un casquete de/, () => 2 * PI * n[0] * n[1]],
    [/Un plano corta una esfera de (\d+) cm de radio en un círculo de (\d+) cm/, () => { const d = Math.sqrt(n[0] ** 2 - n[1] ** 2); return 2 * PI * n[0] * (/pequeño/.test(t) ? n[0] - d : n[0] + d); }],
    [/Un huso esférico/, () => 4 * PI * n[0] ** 2 * n[1] / 360],
    [/La superficie de una esfera mide/, () => Math.sqrt(n[0] / 4)],
    // Idea 5
    [/tiene forma de esfera de .*¿Qué volumen tiene/, () => { const R = /diámetro/.test(t) ? n[0] / 2 : n[0]; return 4 / 3 * PI * R ** 3; }],
    [/forma de media esfera de (\d+) cm de radio\. ¿Qué volumen/, () => 2 / 3 * PI * n[0] ** 3],
    [/se corta en una cuña de/, () => 4 / 3 * PI * n[0] ** 3 * n[1] / 360],
    [/Un plano corta de una esfera/, () => PI * n[1] ** 2 * (3 * n[0] - n[1]) / 3],
    [/Una esfera tiene un volumen de/, () => { const m = /de (\d+)π(?:\/(\d+))? cm³/.exec(t), V = +m[1] / (m[2] ? +m[2] : 1); return Math.cbrt(V * 3 / 4); }],
    [/se hunde por completo una bola/, () => 4 / 3 * n[1] ** 3 / n[0] ** 2],
    // Idea 6
    [/Un rectángulo de (\d+) cm de ancho y (\d+) cm de alto, paralelo al eje/, () => n[0] * n[1] * 2 * PI * (n[2] + n[0] / 2)],
    [/tiene un corte circular de (\d+) cm de radio/, () => PI * n[0] ** 2 * 2 * PI * n[1]],
    [/Una circunferencia de (\d+) cm de radio gira/, () => 2 * PI * n[0] * 2 * PI * n[1]],
    [/Un cuadrado de (\d+) cm de lado gira alrededor de un eje que no lo toca y engendra/, () => { const m = /engendra (\d+)π/.exec(t); return +m[1] / (2 * n[0] ** 2); }],
    [/Un triángulo rectángulo de catetos/, () => { const [b, h] = n, cerca0 = /a (\d+) cm de él/.test(t) ? n[3] : 0; return b * h / 2 * 2 * PI * (cerca0 + b / 3); }],
  ];
  for (const [rx, fn] of T) if (R1(rx).test(t)) return fn();
  throw new Error(`sin fórmula para: ${t}`);
}

test('«Ahora tú»: 400 semillas por idea, la correcta rehecha desde el texto; una sola correcta; sin NaN ni undefined', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), r = resolverAqui(a.pregunta), c = correcta(a);
    const tol = /litros/.test(plano(a.pregunta)) ? 0.01 : 1e-6;
    assert.ok(cerca(valor(c.texto), r, tol), `${i.id} ${s}: ${plano(a.pregunta)} → ${plano(c.texto)} contra ${r}`);
    assert.equal(a.opciones.filter(o => cerca(valor(o.texto), r, tol)).length, 1, `${i.id} ${s}: más de una opción vale ${r}`);
    const todo = JSON.stringify(a);
    assert.ok(!/NaN|undefined|\[object Object\]|Infinity/.test(todo), `${i.id} ${s}: texto roto`);
  }
});

test('«Ahora tú»: la correcta no es la mayor ni la menor en más del 75 % de los casos, por idea', () => {
  for (const i of def.ideas) {
    let ext = 0, n = 0;
    for (let s = 0; s < 400; s++) {
      const a = i.ahoraTu.generar(s), v = a.opciones.map(o => valor(o.texto));
      if (!v.every(Number.isFinite)) continue;
      n++; const c = valor(correcta(a).texto);
      if (c === Math.max(...v) || c === Math.min(...v)) ext++;
    }
    assert.ok(ext / n <= 0.75, `${i.id}: extremo ${Math.round(100 * ext / n)} %`);
  }
});

const RESUELVE = {
  cilindro: t => { const n = nums(t); return /lata cerrada/.test(t) ? (r => 2 * PI * r * n[1] + 2 * PI * r * r)(n[0] / 2) : PI * (n[0] / 2) ** 2 * (n[1] + n[2]) / 2; },
  cono: t => { const n = nums(t); return /maceta/.test(t) ? PI * n[2] * ((n[0] / 2) ** 2 + n[0] * n[1] / 4 + (n[1] / 2) ** 2) / 3 * 3.14 / PI / 1000 : PI * n[0] ** 2 * Math.sqrt(n[1] ** 2 - n[0] ** 2) / 3; },
  desarrollo: t => { const n = nums(t); return /gorro/.test(t) ? 360 * n[0] / Math.hypot(n[0], n[1]) : PI * (n[0] / 2 + n[1] / 2) * n[2]; },
  'zona-y-casquete': t => { const n = nums(t); if (/pedazo más pequeño/.test(t)) return 2 * PI * n[0] * (n[0] - Math.sqrt(n[0] ** 2 - n[1] ** 2)); return 2 * PI * n[0] * (Math.sqrt(n[0] ** 2 - n[2] ** 2) - Math.sqrt(n[0] ** 2 - n[1] ** 2)); },
  esfera: t => { const n = nums(t); return /olla/.test(t) ? 2 / 3 * 3.14 * (n[0] / 2) ** 3 / 1000 : 4 / 3 * n[1] ** 3 / n[0] ** 2; },
  pappus: t => { const n = nums(t); return /rosquilla/.test(t) ? PI * n[0] ** 2 * 2 * PI * n[1] : n[0] * n[1] * 2 * PI * (n[2] + n[0] / 2); },
};
test('«Así se resuelve»: 12 semillas por idea, la respuesta rehecha desde el enunciado', () => {
  for (const i of def.ideas) for (let s = 0; s < 12; s++) {
    const r = i.resuelve.generar(s), t = sinDuros(plano(r.enunciado)), x = RESUELVE[i.id](t), tol = /litros/.test(t) ? 0.06 : 0.006;
    assert.ok(cerca(valor(r.respuesta), x, tol), `${i.id} ${s}: ${t} → ${plano(r.respuesta)} contra ${x}`);
    assert.ok(!/NaN|undefined|\[object Object\]/.test(JSON.stringify(r)), `${i.id} ${s}`);
  }
});

// ---------- Figuras sacadas de los datos ----------
const puntos = d => Object.fromEntries((d.puntos || []).map(p => [p.id, p]));
test('las figuras guardan la razón de sus datos (zona, corte de la esfera, Pappus y desarrollo)', () => {
  // Idea 4: la rodaja de h cm en la naranja de 5 cm: alto de la franja ÷ radio dibujado = h ÷ 5.
  const j4 = idea('zona-y-casquete').juega;
  for (const v of grilla(j4)) {
    const d = j4.dibujo(v).datos, rad = d.circulos[0].r, P = puntos(d);
    assert.ok(cerca((P.h0b.y - P.h0a.y) / rad, v.h / 5), `zona h=${v.h}`);
  }
  // Idea 5: el plano a d cm en la pelota de 5 cm: altura del corte ÷ radio = d ÷ 5, y el radio del corte cumple r² = R² − d².
  const j5 = idea('esfera').juega;
  for (const v of grilla(j5)) {
    const d = j5.dibujo(v).datos, rad = d.circulos[0].r, P = puntos(d);
    assert.ok(cerca(P.P.y / rad, v.d / 5), `esfera d=${v.d}`);
    assert.ok(cerca((P.Q.x / rad) ** 2, (25 - v.d ** 2) / 25), `esfera r d=${v.d}`);
  }
  // Idea 6: el centro G a d cm del eje, en un rectángulo de 2 cm de ancho: G.x ÷ ancho dibujado = d ÷ 2.
  const j6 = idea('pappus').juega;
  for (const v of grilla(j6)) {
    const d = j6.dibujo(v).datos, P = puntos(d), reg = d.regiones[0].puntos, ancho = reg[1][0] - reg[0][0];
    assert.ok(cerca(P.G.x / ancho, v.d / 2), `pappus d=${v.d}`);
  }
  // Predice de la idea 6: el círculo de 2 dm con su centro a 5 dm.
  const p6 = idea('pappus').predice.dibujo.datos || idea('pappus').predice.dibujo;
  const dd = p6.datos || p6, G = puntos(dd).G, xs = dd.regiones[0].puntos.map(q => q[0]);
  assert.ok(cerca(G.x / ((Math.max(...xs) - Math.min(...xs)) / 2), 5 / 2), 'predice pappus');
});

// ---------- Colores ----------
// Recorre cualquier estructura (sin funciones) y junta las fichas {v, t}.
function fichas(x, out = []) {
  if (!x || typeof x !== 'object') return out;
  if (Array.isArray(x)) { for (const y of x) fichas(y, out); return out; }
  // A con subíndice ({ sub: [ficha A, 'L'] }): una sola ficha «A_L», con el color de la A.
  if (Array.isArray(x.sub) && x.sub[0] && typeof x.sub[0] === 'object' && typeof x.sub[0].v === 'string') {
    out.push({ v: x.sub[0].v, t: `${plano(x.sub[0].t)}_${plano(x.sub.slice(1))}` });
    return out;
  }
  if (typeof x.v === 'string' && /^c-/.test(x.v) && 't' in x) out.push(x);
  for (const k of Object.keys(x)) if (k !== 'v') fichas(x[k], out);
  return out;
}
const COLOR = { V: 'c-f', r: 'c-o', R: 'c-o', h: 'c-i', A: 'c-h' };
const simbolo = f => sinDuros(plano(f.t)).replace(/\s/g, '');
function momentos(i) {
  const j = i.juega, out = [];
  out.push(['lee', i.lee], ['juega', [j.leyenda, j.consigna, j.mision.texto, ...grilla(j).slice(0, 40).map(v => j.lectura(v))]], ['predice', i.predice], ['regla', i.regla], ['mundo', i.mundo]);
  i.mira.pasos.forEach((p, k) => out.push([`mira ${k + 1}`, p]));
  i.ejemplos.forEach((e, k) => out.push([`ejemplo ${k + 1}`, e]));
  for (let s = 0; s < 40; s++) out.push([`resuelve ${s}`, i.resuelve.generar(s)], [`ahora tú ${s}`, i.ahoraTu.generar(s)]);
  return out;
}
test('un color por variable (V violeta, r y R naranja, h turquesa, áreas carmín) en todos los momentos', () => {
  for (const i of def.ideas) for (const [m, x] of momentos(i)) for (const f of fichas(x)) {
    const s = simbolo(f), base = s.replace(/_?[A-Z]$|[₀-₉]$/, '');
    if (COLOR[s] || (/^A_?[LBT]$/.test(s))) assert.equal(f.v, COLOR[s] || 'c-h', `${i.id} ${m}: «${s}» en ${f.v}`);
    else if (COLOR[base] && s.length <= 3 && /^[A-Za-z]/.test(s)) assert.equal(f.v, COLOR[base], `${i.id} ${m}: «${s}» en ${f.v}`);
  }
});
test('dos áreas distintas no van las dos en carmín en un mismo momento o ejercicio', () => {
  for (const i of def.ideas) for (const [m, x] of momentos(i)) {
    const areas = new Set(fichas(x).filter(f => f.v === 'c-h').map(simbolo).filter(s => /^A(_[A-Z])?$/.test(s)));
    assert.ok(areas.size <= 1, `${i.id} ${m}: ${[...areas].join(', ')} en carmín`);
  }
});

// ---------- Correcciones de la auditoría y del lector en frío (23 dic) ----------
const enPi = t => valor(t);
test('«Ahora tú» de cono: la correcta no se adivina por tamaño (por idea: extremos ≤ 25 %, ninguna posición > 45 %)', () => {
  const rangos = [0, 0, 0, 0], N = 1000;
  for (let s = 0; s < N; s++) {
    const a = idea('cono').ahoraTu.generar(s), v = a.opciones.map(o => /√/.test(plano(o.texto)) ? Math.sqrt(+plano(o.texto).match(/√(\d+)/)[1]) : enPi(o.texto)), c = v[a.opciones.findIndex(o => o.correcta)];
    rangos[v.filter(x => x < c - 1e-9).length]++;
  }
  assert.ok((rangos[0] + rangos[3]) / N <= 0.25, `extremos ${rangos}`);
  assert.ok(Math.max(...rangos) / N <= 0.45, `posiciones ${rangos}`);
  // Y en ninguna idea una posición pasa del 62 % (antes: 61 % en cono; las otras ideas quedan para la ronda siguiente).
  for (const i of def.ideas) {
    const r = [0, 0, 0, 0]; let n = 0;
    for (let s = 0; s < 400; s++) { const a = i.ahoraTu.generar(s), v = a.opciones.map(o => enPi(o.texto)); if (!v.every(Number.isFinite)) continue; n++; r[v.filter(x => x < enPi(correcta(a).texto) - 1e-9).length]++; }
    assert.ok(Math.max(...r) / n <= 0.62, `${i.id}: ${r}`);
  }
});

test('un tronco de cono sin tapas siempre existe: su generatriz es mayor que la diferencia de los radios', () => {
  for (let s = 0; s < 400; s++) {
    const t = sinDuros(plano(idea('desarrollo').ahoraTu.generar(s).pregunta));
    const m = /radios (\d+) cm y (\d+) cm y generatriz de (\d+) cm/.exec(t);
    if (m) assert.ok(+m[3] > +m[1] - +m[2], t);
  }
});

test('la maceta se dibuja con la boca (la base mayor) arriba, como dice su enunciado', () => {
  const P = d => Object.fromEntries(d.puntos.map(p => [p.id, p]));
  const casos = [idea('cono').ejemplos.find(e => /maceta/i.test(e.enunciado)).figura.datos];
  for (let s = 0; s < 12; s += 2) casos.push(idea('cono').resuelve.generar(s).dibujo.datos);
  for (const d of casos) {
    const p = P(d);
    assert.ok(p.Ra.y > p.ra.y, `boca abajo: ${d.alt}`);
    assert.ok(p.Ra.x - p.O.x > p.ra.x - p.O1.x, d.alt);
  }
});

test('la Predice del cono: maceta y vaso a la misma escala que sus datos (radios 6, 2 y 4; alto 3)', () => {
  const d = idea('cono').predice.dibujo.datos, p = Object.fromEntries(d.puntos.map(q => [q.id, q]));
  const k = (p.Ra.x - p.O.x) / 6;
  assert.ok(cerca((p.ra.x - p.O1.x) / k, 2) && cerca((p.Ra.y - p.ra.y) / k, 3));
  const xsV = d.curvas.flatMap(c => c.puntos).filter(q => q[0] > 0.5).map(q => q[0]);
  assert.ok(cerca((Math.max(...xsV) - Math.min(...xsV)) / 2 / k, 4, 1e-3));
});

test('la altura de un cono o un tronco va en una cota por fuera del sólido, no cruzada por su borde', () => {
  const d = idea('cono').juega.dibujo({ h: 7 }).datos, p = Object.fromEntries(d.puntos.map(q => [q.id, q]));
  const cota = d.segmentos.find(s => s.color === 'i' && s.texto);
  assert.ok(cota && p[cota.de].x < -(p.Ra.x - p.O.x), 'la cota está a la izquierda del borde de la base');
});

test('Mira de la zona: una sola área en carmín en cada paso, y la esfera entera recién en el último', () => {
  const d = idea('zona-y-casquete').mira.datos, ve = (e, c) => (e.desde || 0) <= c && !(e.hasta < c);
  for (let c = 0; c < 5; c++) {
    const rojas = d.regiones.filter(e => e.color === 'h' && ve(e, c));
    assert.equal(rojas.length, 1, `paso ${c + 1}`);
  }
  assert.ok(d.regiones.some(e => e.color === 'h' && e.desde === 4));
});

test('el desarrollo: el sector de un ejemplo cabe en su vista; la Predice revela los tres tercios; el mapa no dibuja la respuesta', () => {
  for (const e of idea('desarrollo').ejemplos.filter(x => x.figura && x.figura.datos.regiones)) {
    const d = e.figura.datos, ys = d.regiones.flatMap(r => r.puntos.map(q => q[1]));
    assert.ok(Math.max(...ys) <= d.vista.y[1] && Math.min(...ys) >= d.vista.y[0], e.titulo);
  }
  const rev = idea('desarrollo').predice.revelar.datos;
  assert.ok(rev.segmentos.length > idea('desarrollo').predice.dibujo.datos.segmentos.length);
  assert.ok(!/medio círculo/.test(idea('desarrollo').mundo.figura.datos.alt));
  const sv = idea('desarrollo').mundo.figura.datos;
  const ang = q => Math.atan2(q.y - sv.puntos.find(p => p.id === 'sV').y, q.x - sv.puntos.find(p => p.id === 'sV').x);
  const A = sv.puntos.find(p => p.id === 'sA'), B = sv.puntos.find(p => p.id === 'sB');
  assert.ok(Math.abs(Math.abs(ang(A) - ang(B)) - Math.PI) > 0.2, 'el sector del mapa no es medio círculo');
});

test('textos del lector: sin la letra «s» suelta, la esfera dice «tarro», el tambor no cuenta 218 L con las medidas de afuera', () => {
  for (const i of def.ideas) for (const e of i.ejemplos) assert.ok(!/· s =|"s = | s = /.test(sinDuros(JSON.stringify(e.solucion))), `${i.id}: ${e.titulo}`);
  assert.ok(!/cilindro − cono/.test(JSON.stringify(idea('esfera').mira.datos.rotulos)));
  assert.ok(!/Con base por altura, ese tambor encierra unos 218/.test(plano(idea('cilindro').mundo.parrafos)));
  // Segunda auditoría (23 dic): solo quedan las cifras leídas en una fuente abierta (6,2 m, 2 m y unos 840 m³); la «D»,
  // el tambor de 218 L, los 1737 km y el «hacia el año 300» de Pappus salieron o se corrigieron.
  assert.ok(/más grande que ese círculo/.test(plano(idea('pappus').mundo.parrafos)));
  const mundos = def.ideas.map(i => plano(i.mundo.parrafos) + plano(i.mundo.pregunta.porque) + i.mundo.fuente).join(' ');
  assert.doesNotMatch(mundos, /Wikipedia|NASA|218|1737|830|forma de D|cien millones/);
  assert.match(plano(def.glosario.find(g => g.termino === 'teorema de Pappus-Guldin').ejemplos), /hacia el año 340/);
  const bol = idea('esfera').ejemplos.find(e => e.titulo === 'Un cono en el bol');
  assert.ok(/mitad de su cilindro/.test(JSON.stringify(bol.solucion)) && 144 - 108 === 36);
  assert.ok(/g₁/.test(idea('cilindro').regla.dibujo.datos.alt));
});

// Segunda auditoría (23 dic): con R = 4, «√64 cm» y «8 cm» (el diámetro) eran dos alternativas del mismo valor.
test('«Ahora tú»: dos alternativas nunca valen lo mismo, tampoco si una va escrita como raíz', () => {
  const conRaiz = t => { const m = /^√(\d+)/.exec(sinDuros(plano(t)).trim()); return m ? Math.sqrt(+m[1]) : valor(t); };
  for (const id of IDS) for (let s = 0; s < 400; s++) {
    const vs = idea(id).ahoraTu.generar(s).opciones.map(o => conRaiz(o.texto));
    vs.forEach((a, i) => vs.forEach((b, j) => { if (i < j && Number.isFinite(a) && Number.isFinite(b)) assert.ok(!cerca(a, b, 1e-9), `${id} semilla ${s}: dos alternativas valen ${a}`); }));
  }
});

// Segunda auditoría (23 dic): el «sentido» decía siempre «la pared es lo que más lámina lleva, porque la lata es más
// alta que ancha», también con latas chatas (14 cm de diámetro y 6 cm de alto: pared 84π, bases 98π).
test('«Así se resuelve» de la lata: el paso de sentido compara bien la pared con las dos bases', () => {
  let vistos = new Set();
  for (let s = 0; s < 200; s += 2) {
    const c = idea('cilindro').resuelve.generar(s), q = sinDuros(plano(c.enunciado));
    if (!/lata cerrada/.test(q)) continue;
    const [d, h] = nums(c.enunciado), r = d / 2, t = sinDuros(plano(c.pasos.at(-1).texto));
    const pared = 2 * r * h, bases = 2 * r * r;
    if (pared > bases) assert.match(t, /La pared lleva más lámina que las dos bases/, `semilla ${s}`);
    else if (pared === bases) assert.match(t, /tanta lámina como/, `semilla ${s}`);
    else assert.match(t, /Las dos bases juntas llevan más lámina que la pared/, `semilla ${s}`);
    assert.doesNotMatch(t, /más alta que ancha/);
    vistos.add(Math.sign(pared - bases));
  }
  assert.ok(vistos.size >= 2, 'la prueba vio latas altas y latas chatas');
});

// Segunda auditoría (23 dic), Regla 4: las mesas usan los colores de la teoría. El área (A) en carmín y el volumen en
// violeta en toda lectura que los colorea; r en naranja y h en turquesa en los controles; ningún control pinta de
// naranja o carmín una distancia al eje.
test('laboratorio: los colores de las mesas son los de la teoría (V violeta, A carmín, r naranja, h turquesa)', () => {
  const fichasDe = x => (Array.isArray(x) ? x.flatMap(fichasDe) : x && typeof x === 'object' && x.v ? [x] : []);
  for (const m of def.laboratorio) {
    const v0 = Object.fromEntries(m.controles.map(c => [c.id, c.inicio ?? c.opciones[0].valor]));
    const estados = [v0].concat(m.controles.filter(c => c.max !== undefined).map(c => Object.assign({}, v0, { [c.id]: c.max })));
    for (const v of estados) for (const fi of fichasDe(m.lectura(v))) {
      const t = sinDuros(plano(fi.t));
      if (/^V\b/.test(t)) assert.equal(fi.v, 'c-f', `${m.id}: «${t}»`);
      if (/^A\b/.test(t)) assert.equal(fi.v, 'c-h', `${m.id}: «${t}»`);
    }
    for (const c of m.controles) {
      if (/^radio/.test(c.etiqueta)) assert.equal(c.color, 'c-o', `${m.id}: ${c.etiqueta}`);
      if (/^altura h|^altura$|^espesor/.test(c.etiqueta)) assert.equal(c.color, 'c-i', `${m.id}: ${c.etiqueta}`);
      if (/distancia/.test(c.etiqueta)) assert.equal(c.color, undefined, `${m.id}: ${c.etiqueta}`);
    }
  }
});

// Segunda auditoría (23 dic): la lectura de la franja lleva el área en carmín y el espesor en turquesa, como el Juega de
// la idea 4; el Juega de Pappus no encima «2 cm» con «d = 2 cm» (la cota de d baja cuando el lado lleva su medida).
test('la franja libre colorea área y espesor; la cota de d no cae sobre la medida del lado', () => {
  const zl = def.laboratorio.find(m => m.id === 'zona-libre').lectura({ y: -1, h: 2 });
  const hojas = x => (Array.isArray(x) ? x.flatMap(hojas) : x && typeof x === 'object' ? (x.v ? [x] : Object.values(x).flatMap(hojas)) : []);
  assert.deepEqual(hojas(zl).map(q => [q.v, q.t]), [['c-h', 'zona'], ['c-i', '2']]);
  assert.equal(plano(zl).replace(/\u00a0/g, ' ').replace(/\u2060/g, ''), 'zona = 2π · 5 · 2 = 20π');
  for (const d of [1, 2, 4, 7]) {
    const D = idea('pappus').juega.dibujo({ d }).datos, P = Object.fromEntries(D.puntos.map(p => [p.id, p]));
    const y = id => (P[id].pos || P[id].p || [P[id].x, P[id].y])[1];
    assert.ok(y('R0') - y('Da') >= 0.8, `d = ${d}: la cota de d queda bien por debajo del lado`);
    assert.ok(D.vista.y[0] <= y('Da') - 0.4, `d = ${d}: la cota cabe en la vista`);
  }
});
