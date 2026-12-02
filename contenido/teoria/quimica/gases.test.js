// Prueba propia de «Estado gaseoso» (docs/metodo/unidad/etapa-delegada.md): lo que el validador no mira.
// 1. Con calidad: 2 simulada, el validador no encuentra nada (400 semillas).
// 2. Ningún texto visible trae «_», «^» ni «ν»; nada invita a calentar un recipiente cerrado.
// 3. Colores fijos por magnitud: P naranja, V turquesa, T carmín, n violeta, rapidez verde; el verde nunca junto a P ni T;
//    las lupas pintan con la paleta de elementos.
// 4. Las partículas de toda lupa van repartidas por su región, sin pisarse y ocupando arriba y abajo (coordinador, 1 dic:
//    amontonadas dibujaban el error «juntas abajo» de la Predice 1).
// 5. Cuentas rehechas aparte en 400 semillas de «Ahora tú»: se lee la pregunta, se calcula con R = 0,082, T = °C + 273 y
//    masas atómicas propias (no las del archivo), y la correcta es la que da el cálculo; ninguna otra opción repite su valor.
// 6. Predice, «En el mundo» y misiones rehechos; la Predice de Dalton conserva pregunta e ids; el «Vale si» empieza por
//    lo que tiene que cumplirse.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..', '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const def = require('./gases.js');
for (const r of def.requiere) require(path.join(RAIZ, r));
const Kit = require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const Elementos = require(path.join(RAIZ, 'nucleo/elementos.js'));
const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));

const I = id => def.ideas.find(i => i.id === id);
const casos = (gen, n = 400) => Array.from({ length: n }, (_, s) => gen.generar(s));
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (['v', 'm', 'id', 'error', 'pieza', 'e', 'el', 'estilo', 'color', 'objeto', 'vista', 'tipo', 'atomos', 'especies'].includes(k)) continue; textos(v, out); }
  return out;
}
const plano = x => textos(x).join('');
const visibleDe = idea => {
  const j = idea.juega;
  return textos([idea.titulo, idea.pregunta, idea.aprendizaje, idea.actividad, idea.lee, j.consigna, j.voz, j.mision.texto, j.mision.bien, j.leyenda,
    idea.predice.pregunta, idea.predice.datos, idea.predice.opciones, idea.predice.coincide, idea.predice.noCoincide, idea.mira.pasos, idea.regla.texto, idea.regla.condicion, idea.regla.ecuacion,
    idea.mundo, idea.ejemplos, casos(idea.ahoraTu, 60), casos(idea.resuelve, 60)]);
};
const num = t => Number(String(t).replace(/^[^\d−-]*/, '').replace(/\s/g, '').replace('−', '-').replace(/,/, '.').replace(/[^\d.-].*$/, ''));
const decs = t => { const m = String(t).match(/\d,(\d+)/); return m ? m[1].length : 0; };
const cercaTexto = (t, x) => Math.abs(num(t) - x) <= 0.5 * 10 ** -decs(t) + 1e-9;

test('con calidad: 2 simulada, el validador no encuentra nada (400 semillas)', () => {
  const cat = require(path.join(RAIZ, 'catalogo/cursos/quimica.json')), u = cat.unidades.find(x => x.id === def.unidad);
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 400 }), []);
});

test('ningún texto visible trae «_», «^» ni «ν»; nada invita a calentar un recipiente cerrado', () => {
  for (const idea of def.ideas) for (const t of visibleDe(idea)) {
    assert.ok(!/[_^ν]/.test(t), `${idea.id}: «${t}»`);
    assert.ok(!/(calentar|caliéntal|calienta (el|la|un|una) |al fuego|mechero)/i.test(t), `${idea.id}: «${t}»`);
  }
  for (const g of def.glosario) for (const t of textos([g.simple, g.def, g.ejemplos])) assert.ok(!/[_^ν]/.test(t), `glosario ${g.termino}: «${t}»`);
});

test('colores fijos por magnitud; el verde, solo en Graham; las lupas con la paleta de elementos', () => {
  const COLOR = { presión: 'c-o', volumen: 'c-i', temperatura: 'c-h', moles: 'c-f', rapidez: 'c-d' };
  const fichas = (x, out = []) => { if (Array.isArray(x)) x.forEach(y => fichas(y, out)); else if (x && typeof x === 'object') { if (x.v && x.m) out.push(x); for (const v of Object.values(x)) fichas(v, out); } return out; };
  for (const idea of def.ideas) {
    for (const f of fichas([idea.juega.leyenda, idea.regla.ecuacion, idea.mira.pasos, idea.ejemplos, casos(idea.ahoraTu, 60), casos(idea.resuelve, 60), idea.mundo])) assert.equal(f.v, COLOR[f.m], `${idea.id}: ${f.t} (${f.m})`);
    const s = JSON.stringify([idea.ejemplos, casos(idea.ahoraTu, 60), casos(idea.resuelve, 60), idea.regla.ecuacion]);
    if (idea.id !== 'graham') assert.ok(!s.includes('"c-d"'), `${idea.id}: verde fuera de Graham`);
    else assert.ok(!/"c-o"|"c-h"/.test(s), 'Graham: el verde no va junto a P ni T');
  }
  for (const l of lupas()) {
    for (const a of Object.values(l.atomos)) { assert.ok(a.el, 'átomo sin paleta de elemento'); assert.equal(a.color, undefined); }
    const els = Object.values(l.atomos).map(a => a.el);
    // He y O tienen colores cercanos (ΔE00 10,8): en la mezcla de Dalton van juntos, pero el He es hueco y el O lleno, y
    // cada uno lleva su rótulo en la cuenta. Ningún otro par cercano se junta.
    const estilo = e => Object.values(l.atomos).find(a => a.el === e).estilo;
    for (const [a, b] of Elementos.CERCANOS || []) if (els.includes(a) && els.includes(b)) assert.notEqual(estilo(a), estilo(b), `${a} y ${b} juntos y con el mismo relleno`);
  }
});

// Todas las lupas de la unidad: lee, predice, mira, regla y los juegos y mesas en una grilla de sus controles.
function lupas() {
  const out = [], buscar = x => { if (Array.isArray(x)) x.forEach(buscar); else if (x && typeof x === 'object') { if (x.atomos && x.cajas) out.push(x); Object.values(x).forEach(buscar); } };
  const valores = j => {
    let lista = [{}];
    for (const c of j.controles) {
      const vals = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6));
      lista = lista.flatMap(v => vals.filter((_, k) => k % Math.max(1, Math.floor(vals.length / 6)) === 0 || k === vals.length - 1).map(x => Object.assign({}, v, { [c.id]: x })));
    }
    return lista;
  };
  for (const idea of def.ideas) {
    buscar([idea.lee, idea.predice.dibujo, idea.predice.revelar, idea.mira, idea.regla.dibujo]);
    for (const v of valores(idea.juega)) buscar(idea.juega.dibujo(v));
  }
  for (const m of def.laboratorio) for (const v of valores(m)) buscar(m.dibujo(v));
  return out;
}

test('las partículas van repartidas: sin pisarse, dentro de su región y arriba y abajo', () => {
  const PZ = Kit.piezas['quim-particulas'], L = lupas();
  assert.ok(L.length > 50);
  for (const d of L) {
    const g = PZ.geometria(d);
    d.cajas.forEach((c, k) => {
      const r = PZ.region(c, g, k), ps = (c.particulas || []).map(p => [r.x + r.w * p.x, r.y + r.h * p.y, p.e]);
      for (const p of c.particulas || []) assert.ok(p.n === 1 && p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1, JSON.stringify(p));
      // Centros a más de un ancho de molécula (las de dos átomos miden unos 20 px; el CO₂, unos 28).
      for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) {
        const dx = Math.abs(ps[a][0] - ps[b][0]), dy = Math.abs(ps[a][1] - ps[b][1]), ancho = /CO2|CH4/.test(ps[a][2] + ps[b][2]) ? 28 : 20;
        assert.ok(dx >= ancho || dy >= 11, `${c.titulo}: dos partículas se pisan (${dx.toFixed(1)}, ${dy.toFixed(1)})`);
      }
      // Con 4 o más en una caja alta, hay partículas en la mitad de arriba y en la de abajo.
      if (ps.length >= 4 && r.h > 60) { const medio = r.y + r.h / 2; assert.ok(ps.some(p => p[1] < medio) && ps.some(p => p[1] > medio), `${c.titulo}: todas en una mitad`); }
    });
  }
});

// ---- Cuentas aparte ----
const R = 0.082, T0 = 273;
const AT = { H: 1, He: 4, Li: 7, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40, Fe: 56, Zn: 65 };
const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
function masa(f) {
  let s = f.replace(/[₀-₉]/g, c => SUB[c]);
  for (let k = 0; k < 3; k++) s = s.replace(/\(([^()]+)\)(\d*)/, (x, a, n) => a.repeat(+n || 1));
  let t = 0; for (const [, e, n] of s.matchAll(/([A-Z][a-z]?)(\d*)/g)) t += AT[e] * (+n || 1);
  return t;
}
const n_ = t => Number(String(t).replace('−', '-').replace(/\s/g, '').replace(',', '.'));
const coefDe = (ec, f) => { for (const lado of ec.split(' → ')) for (const x of lado.split(' + ')) { const m = x.match(/^(\d+)?\s?(.+)$/); if (m[2] === f) return +(m[1] || 1); } throw new Error(`${f} no está en ${ec}`); };
function esperado(idea, q) {
  let m;
  if ((m = q.match(/pasa de (−?[\d,]+) °C a (−?[\d,]+) °C\. ¿(?:Cuántas veces|Por cuánto se multiplica)/))) return (n_(m[2]) + T0) / (n_(m[1]) + T0);
  if ((m = q.match(/con (?:unos )?([\d,]+) atm afuera, el manómetro de .+ marca ([\d,]+) atm/))) return n_(m[1]) + n_(m[2]);
  if ((m = q.match(/tiene ([\d,]+) atm de presión absoluta\. En .+, con (?:unos )?([\d,]+) atm afuera/))) return n_(m[1]) - n_(m[2]);
  if ((m = q.match(/pasa de ([\d,]+) L a ([\d,]+) L\. Si estaba a ([\d,]+) atm/))) return n_(m[3]) * n_(m[1]) / n_(m[2]);
  if ((m = q.match(/tiene ([\d,]+) L a (−?\d+) °C\. ¿Qué volumen tiene a (−?\d+) °C/))) return n_(m[1]) * (n_(m[3]) + T0) / (n_(m[2]) + T0);
  if ((m = q.match(/gas a ([\d,]+) atm y (−?\d+) °C\. ¿Qué presión absoluta tiene a (−?\d+) °C/))) return n_(m[1]) * (n_(m[3]) + T0) / (n_(m[2]) + T0);
  if ((m = q.match(/ocupa ([\d,]+) L a ([\d,]+) atm y (−?\d+) °C\. ¿Qué volumen ocupa a ([\d,]+) atm y (−?\d+) °C/))) return n_(m[1]) * n_(m[2]) / n_(m[4]) * (n_(m[5]) + T0) / (n_(m[3]) + T0);
  if ((m = q.match(/ocupan ([\d,]+) g de (\S+) a ([\d,]+) atm y (−?\d+) °C/))) return n_(m[1]) / masa(m[2]) * R * (n_(m[4]) + T0) / n_(m[3]);
  if ((m = q.match(/tanque de ([\d,]+) L tiene (\S+) a ([\d,]+) atm y (−?\d+) °C/))) return n_(m[3]) * n_(m[1]) / (R * (n_(m[4]) + T0)) * masa(m[2]);
  if ((m = q.match(/densidad del (\S+) a ([\d,]+) atm y (−?\d+) °C/))) return n_(m[2]) * masa(m[1]) / (R * (n_(m[3]) + T0));
  if ((m = q.match(/densidad de ([\d,]+) g\/L a ([\d,]+) atm y (−?\d+) °C/))) return n_(m[1]) * R * (n_(m[3]) + T0) / n_(m[2]);
  if ((m = q.match(/masa de (\S+) hay en ([\d,]+) m³/))) return n_(m[2]) * 1000 / 22.4 * masa(m[1]);
  if ((m = q.match(/tiene (\d+) mol de (\S+) y (\d+) mol de (\S+), a ([\d,]+) atm/))) return n_(m[1]) / (n_(m[1]) + n_(m[3])) * n_(m[5]);
  if ((m = q.match(/tiene ([\d,]+) g de (\S+) y ([\d,]+) g de (\S+), a ([\d,]+) atm/))) { const a = n_(m[1]) / masa(m[2]), b = n_(m[3]) / masa(m[4]); return a / (a + b) * n_(m[5]); }
  if ((m = q.match(/frasco de ([\d,]+) L tiene ([\d,]+) mol de \S+ y ([\d,]+) mol de \S+ a (\d+) K/))) return (n_(m[2]) + n_(m[3])) * R * n_(m[4]) / n_(m[1]);
  if ((m = q.match(/mezcla de ([\d,]+) g de (\S+) y ([\d,]+) g de (\S+) ocupa (\d+) L/))) { const a = n_(m[1]) / masa(m[2]), b = n_(m[3]) / masa(m[4]); return a / (a + b) * n_(m[5]); }
  if ((m = q.match(/más rápido escapa el \S+ \((\d+) g\/mol\) que el \S+ \((\d+) g\/mol\)/))) return Math.sqrt(n_(m[2]) / n_(m[1]));
  if ((m = q.match(/\S+ \((\d+) g\/mol\) tarda (\d+) s .+ de \S+ \((\d+) g\/mol\)/))) return n_(m[2]) / Math.sqrt(n_(m[1]) / n_(m[3]));
  if ((m = q.match(/escapa (\d) veces más lento que el \S+ \((\d+) g\/mol\)/))) return n_(m[2]) * n_(m[1]) ** 2;
  if ((m = q.match(/tubo de (\d+) cm entran \S+ \((\d+) g\/mol\) por un extremo y \S+ \((\d+) g\/mol\)/))) { const r = Math.sqrt(n_(m[3]) / n_(m[2])); return n_(m[1]) * r / (r + 1); }
  if ((m = q.match(/^En (.+→.+), reaccionan ([\d,]+) g de (\S+)\. ¿Qué volumen de (\S+) se forma, medido (?:en|a) (.+)\?$/))) {
    const nG = n_(m[2]) / masa(m[3]) * coefDe(m[1], m[4]) / coefDe(m[1], m[3]);
    if (m[5] === 'condiciones normales') return nG * 22.4;
    const c = m[5].match(/(−?\d+) °C y ([\d,]+) atm/); return nG * R * (n_(c[1]) + T0) / n_(c[2]);
  }
  if ((m = q.match(/^En (.+→.+), se recogieron ([\d,]+) L de (\S+) en condiciones normales\. ¿Qué masa de (\S+) reaccionó/))) return n_(m[2]) / 22.4 * coefDe(m[1], m[4]) / coefDe(m[1], m[3]) * masa(m[4]);
  if ((m = q.match(/^En (.+→.+), todo a la misma P y T, se queman (\d+) L de (\S+) con aire/))) return n_(m[2]) * coefDe(m[1], 'O₂') / coefDe(m[1], m[3]) / 0.21;
  return null;
}
test('«Ahora tú» de cada idea: la correcta es la que da el cálculo aparte y ninguna otra opción repite su valor', () => {
  for (const idea of def.ideas) {
    let rehechos = 0;
    for (let s = 0; s < 400; s++) {
      const c = idea.ahoraTu.generar(s), q = plano(c.pregunta), x = esperado(idea.id, q), ok = c.opciones.find(o => o.correcta);
      assert.equal(c.opciones.filter(o => o.correcta).length, 1);
      assert.ok(c.opciones.length >= 3, `${idea.id} ${s}: menos de tres opciones`);
      if (x === null) { assert.ok(!/\d/.test(ok.texto) || /veces/.test(q) === false, `${idea.id} ${s}: sin recálculo «${q}»`); continue; }
      rehechos++;
      assert.ok(cercaTexto(ok.texto, x), `${idea.id} ${s}: «${q}» → ${ok.texto} (aparte: ${x})`);
      for (const o of c.opciones.filter(y => !y.correcta)) assert.ok(Math.abs(num(o.texto) - num(ok.texto)) > 1e-9, `${idea.id} ${s}: «${o.texto}» repite la correcta`);
    }
    assert.ok(rehechos >= (idea.id === 'presion-temperatura' ? 260 : 400), `${idea.id}: solo ${rehechos} casos rehechos`);
  }
});

test('Predice, «En el mundo» y misiones, rehechos aparte', () => {
  const correcta = i => I(i).predice.opciones.find(o => o.correcta).texto;
  assert.equal(correcta('una-condicion'), `${Math.round(60 * 280 / 300)} mL`);   // Charles en kelvin: 56 mL
  assert.equal(correcta('ecuacion-estado'), 'Los dos ocupan el mismo volumen');           // 8/16 = 22/44 = 0,5 mol
  assert.ok(cercaTexto(correcta('graham').replace('A ', ''), 100 * 4 / 5));                // √(32/2) = 4: 80 cm
  assert.equal(correcta('gas-de-reaccion'), '67,2 L');                                    // 2 · 3/2 · 22,4
  // La Predice de Dalton conserva la pregunta y los ids de sus opciones (avance: no se vuelve a preguntar).
  const d = I('presiones-parciales').predice;
  assert.match(plano(d.pregunta), /^La caja tiene 0,6 atm de N₂ y 0,2 atm de O₂\. Se agregan 2 partículas de He/);
  for (const id of ['c', 'baja', 'sube']) assert.ok(d.opciones.some(o => o.id === id));
  const mundo = i => I(i).mundo.pregunta.opciones.find(o => o.correcta).texto;
  assert.ok(cercaTexto(mundo('una-condicion').replace('Unos ', ''), 500 / 0.62));
  assert.ok(cercaTexto(mundo('ecuacion-estado'), 154 / 44 * R * 300));
  assert.ok(cercaTexto(mundo('presiones-parciales').replace('Unos ', ''), 0.21 * 0.53));
  assert.ok(cercaTexto(mundo('graham').replace('Unas ', ''), Math.sqrt(29 / 4)));
  assert.ok(cercaTexto(mundo('gas-de-reaccion'), 213 / masa('LiClO₄') * 2 * 22.4));
  // Misiones: la del juego 1 pide 2 atm en el manómetro en Lima (1 + 0,5 · 4 − 1); la de la idea 6, 0,1 mol en CN.
  assert.ok(I('presion-temperatura').juega.mision.logrado({ k: 4, lugar: 'lima' }));
  assert.ok(!I('presion-temperatura').juega.mision.logrado({ k: 4, lugar: 'juliaca' }));
  assert.ok(I('gas-de-reaccion').juega.mision.logrado({ g: 8.4, c: 'cn' }));
  assert.ok(Math.abs(8.4 / masa('NaHCO₃') * R * 273 - 2.24) < 0.005);
  assert.ok(I('graham').juega.mision.logrado({ a: 'He', b: 'CH4' }) && I('graham').juega.mision.logrado({ a: 'SO2', b: 'CH4' }));
});

test('el «Vale si» empieza por lo que tiene que cumplirse; Juliaca siempre con 0,62 atm', () => {
  assert.match(I('presion-temperatura').regla.condicion, /^la cantidad de gas no cambia/);
  assert.match(I('una-condicion').regla.condicion, /^la cantidad de gas no cambia/);
  assert.match(I('ecuacion-estado').regla.condicion, /^el gas se comporta como ideal/);
  for (const idea of def.ideas) for (const t of visibleDe(idea)) {
    assert.ok(!/academia/.test(t), `${idea.id}: «${t}»`);
    const m = t.match(/Juliaca[^.]*?(\d,\d+) atm/); if (m) assert.equal(m[1], '0,62', `${idea.id}: «${t}»`);
  }
});

// Auditoría del 1 dic (rutinas/auditoria/quimica.gases.md): cada corrección con su prueba.
test('auditoría (1 dic): signo menos, cuentas fuera del texto, objetos creíbles, hechos del mundo y explicaciones de los distractores', () => {
  const ejemplo = (id, titulo) => I(id).ejemplos.find(e => e.titulo === titulo);
  for (const idea of def.ideas) {
    for (const t of visibleDe(idea)) {
      // El signo menos es «−», no el guion (Predice 1 decía «-8 °C»).
      assert.ok(!/(^|[\s(])-\d/.test(t), `${idea.id}: guion como signo menos en «${t}»`);
      // «medido en 27 °C» → «medido a 27 °C».
      assert.ok(!/medido en \d/.test(t), `${idea.id}: «${t}»`);
      // Una pelota de fútbol lleva menos de 1 atm de manómetro y un balde no aguanta presión (punto 10).
      assert.ok(!/balde/.test(t), `${idea.id}: «${t}»`);
      const p = t.match(/manómetro de una pelota marca ([\d,]+) atm/); if (p) assert.ok(num(p[1]) <= 1.2, `${idea.id}: «${t}»`);
      assert.ok(!/\bla el\b/.test(t), `${idea.id}: «${t}»`);
    }
    // Cada ecuación en su propia línea: los textos cortos (porque, coincide, noCoincide, siFuera y los pasos de los
    // ejemplos) dicen la cuenta en palabras; la igualdad va en su campo `ecuacion`.
    const cortos = [idea.predice.coincide, idea.predice.noCoincide, ...idea.predice.opciones.map(o => o.siFuera || ''), idea.mundo.pregunta.porque,
      ...idea.ejemplos.flatMap(e => e.solucion.map(x => x.texto))];
    for (let s = 0; s < 60; s++) { const c = idea.ahoraTu.generar(s); cortos.push(c.solucion.texto); }
    for (const t of cortos.map(plano)) assert.ok(!/\d\s*(=|·)\s*[\d√]|\d²|√\(?[\d/]+\)?\s*=|\d\/\d+\s*=/.test(t), `${idea.id}: cuenta dentro del texto en «${t}»`);
  }
  // Idea 3, «Mismo volumen, otro gas»: la alternativa de «usa 16 g/mol para el O₂» vale 8/16 · 44 = 22 g.
  const e13 = ejemplo('ecuacion-estado', 'Mismo volumen, otro gas'), expl = plano(e13.solucion[e13.solucion.length - 1].texto);
  const letraDe = v => 'ABCDE'[e13.alternativas.findIndex(a => cercaTexto(plano(a), v))];
  assert.match(expl, new RegExp(`la ${letraDe(8 / 16 * 44)} usa 16 g/mol, la masa de un átomo de O`));
  assert.match(expl, new RegExp(`la ${letraDe(6 / 22.4 * 44)} usa 22,4 L por mol`));
  // Hechos del mundo: NHTSA pide al menos tres horas sin rodar; Qualatex, un globo de 11" con helio flota hasta 24 h.
  assert.match(plano(I('presion-temperatura').mundo.parrafos), /al menos tres horas/);
  assert.match(plano(I('graham').mundo.parrafos), /más o menos un día/);
  assert.match(plano(I('presiones-parciales').mundo.pregunta.porque), /casi la mitad de oxígeno/);
});

// Colores entre unidades (auditoría, 1 dic): el naranja es P y el turquesa es V; los gramos y la masa molar van en tinta,
// también en las cadenas de la idea 6 (en Estequiometría los gramos van en naranja: aquí ese color ya es la presión).
test('colores entre unidades: gramos y masa molar en tinta en toda cadena; el turquesa, solo para volúmenes', () => {
  const nodos = [], buscar = x => { if (Array.isArray(x)) x.forEach(buscar); else if (x && typeof x === 'object') { if (x.pieza === 'quim-cadena') x.datos.columnas.forEach(c => nodos.push(...c.nodos)); Object.values(x).forEach(buscar); } };
  for (const idea of def.ideas) {
    buscar([idea.lee, idea.predice, idea.mira, idea.regla, idea.ejemplos]);
    for (const v of [{ g: 8.4, c: 'cn' }, { g: 16.8, c: 'amb' }, { g: 4.2, c: 'jul' }]) if (idea.id === 'gas-de-reaccion') buscar(idea.juega.dibujo(Object.assign({}, idea.juega.controles.reduce((o, c) => Object.assign(o, { [c.id]: c.inicio !== undefined ? c.inicio : c.opciones[0].valor }), {}), v)));
  }
  assert.ok(nodos.length > 5);
  for (const n of nodos) {
    const t = plano(n.texto);
    if (/^[\d,]+ g de /.test(t)) assert.equal(n.color, undefined, `gramos con color: «${t}»`);
    if (n.color === 'i') assert.match(t, / L\b|litros|L de|L en/, `turquesa sin volumen: «${t}»`);
  }
});

// Lector en frío, ronda 1 (1 dic; rutinas/frio/quimica.gases.md): cada corrección con su prueba.
test('lector en frío, ronda 1: cajas que calzan con su leyenda, rótulos que no adelantan, cotas claras y datos a la vista', () => {
  const cajas = d => (d && d.datos && d.datos.cajas) || [];
  const ids = c => c.particulas.filter(p => p.n !== 0).map(p => p.e);
  // Idea 1: la leyenda nombra N₂ y O₂; la caja del juego los trae desde el inicio, y la de la regla, lo mismo.
  const j1 = I('presion-temperatura').juega;
  for (const k of [0, 1, 4, 6]) { const c = cajas(j1.dibujo({ k, lugar: 'lima' }))[0]; assert.ok(ids(c).includes('N2') && ids(c).includes('O2'), `bombeos ${k}: ${ids(c)}`); }
  // Idea 1, «Mira»: la caja fría se llena en el paso 1; su rótulo no dice «más lentas» con la caja vacía.
  assert.notEqual(cajas(I('presion-temperatura').mira)[1].rotulo, 'más lentas');
  // Idea 2: la Predice dibuja un cilindro con émbolo, y así lo dice; la gráfica de la regla rotula el segundo punto.
  assert.match(plano(I('una-condicion').predice.pregunta), /^Un cilindro tapado, con un émbolo/);
  const ptos = I('una-condicion').mira.datos.puntos, fin = ptos.filter(p => (p.desde || 0) <= 3 && !(p.hasta < 3));
  assert.ok(fin.some(p => p.x === 280 && /56 mL/.test(p.rotulo)), 'el punto de 280 K lleva «56 mL»');
  assert.ok(fin.filter(p => p.rotulo).length === 1, 'un solo rótulo a la vez: no se pisan');
  // Idea 3: el juego dice de qué lado del émbolo está el gas.
  assert.match(I('ecuacion-estado').juega.consigna, /Debajo del émbolo/);
  // «En el mundo» no repite la respuesta de ninguna semilla de «Ahora tú» de su idea.
  for (const idea of def.ideas) {
    const m = plano(idea.mundo.pregunta.opciones.find(o => o.correcta).texto).replace(/^Unos? |^Unas /, '');
    for (let s = 0; s < 400; s++) assert.notEqual(plano(idea.ahoraTu.generar(s).opciones.find(o => o.correcta).texto), m, `${idea.id} ${s}: «${m}»`);
  }
  // Idea 4: cada cuenta de la caja dice su gas (el He hueco se confundía con el O₂).
  const reg4 = cajas(I('presiones-parciales').predice.revelar)[0];
  for (const q of reg4.cuenta) assert.match(q.texto, /^(N₂|O₂|He) [\d,]+$/);
  assert.match(reg4.titulo, /en atm$/);
  // Idea 5: «80 cm» va en una cota desde el extremo del H₂.
  const t5 = I('graham').predice.revelar.datos;
  assert.ok(t5.cotaMarca && /cm desde el H₂$/.test(t5.rotuloMarca), t5.rotuloMarca);
  // Idea 5, «Misma temperatura, otra rapidez»: el dato no trae la respuesta (energía cinética media).
  assert.ok(!I('graham').ejemplos.some(e => e.datos.some(d => /energía/.test(plano(d)))));
  // Idea 6: sin recuadro de datos, la pregunta de «En el mundo» trae el volumen molar.
  assert.match(plano(I('gas-de-reaccion').mundo.pregunta.texto), /22,4 L/);
  // Lee: los objetos de prueba se nombran por lo que no se reconoce (la boquilla, el globo).
  assert.match(I('presiones-parciales').lee.tarjetas[0].dibujo.datos.nombre, /boquilla/);
  assert.match(I('gas-de-reaccion').lee.tarjetas[0].dibujo.datos.nombre, /globo/);
  // Títulos de los ejemplos: ninguno se repite en la unidad (antes, dos «Fuera de las normales»).
  const tit = def.ideas.flatMap(i => i.ejemplos.map(e => e.titulo));
  assert.equal(new Set(tit).size, tit.length);
  // «¿Cuántas veces aumenta?» se leía como «aumenta 1 vez»: se pregunta por cuánto se multiplica.
  for (const idea of def.ideas) for (const t of visibleDe(idea)) assert.ok(!/veces aument/.test(t), `${idea.id}: «${t}»`);
});
