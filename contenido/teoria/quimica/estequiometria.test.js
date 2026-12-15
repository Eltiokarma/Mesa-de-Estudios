// Prueba propia de «Estequiometría» (docs/metodo/unidad/etapa-delegada.md): lo que el validador no mira.
// 1. Ningún texto visible trae «_» ni «^» crudos (la sesión, 1 dic: la regla mostraba «v_B/v_A»).
// 2. Colores fijos por magnitud: masa naranja, masa molar turquesa, moles violeta, porcentajes carmín, volumen verde; el
//    verde nunca junto al naranja en un mismo ejercicio; las lupas pintan con la paleta de elementos, sin colores de variable.
// 3. Cuentas rehechas aparte en 400 semillas de «Ahora tú» y «Así se resuelve», con masas atómicas propias (no las del
//    archivo): la correcta es la que da el cálculo y ninguna otra opción repite su valor.
// 4. Ficha Q05 (encargo 3): la masa real aplica la pureza una sola vez; el distractor «pureza dos veces» da su valor.
// 5. Ningún juego muestra la respuesta de su Predice, y las Predice que se conservan mantienen sus ids de opción.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..', '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const def = require('./estequiometria.js');
for (const r of def.requiere) require(path.join(RAIZ, r));
const Elementos = require(path.join(RAIZ, 'nucleo/elementos.js'));

const SEMILLAS = 400;
const casos = (gen, n = SEMILLAS) => Array.from({ length: n }, (_, s) => gen.generar(s));
// Recorre todo lo visible: textos y la «t» de las fichas; no entra en los nombres de clave ni en funciones.
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (['v', 'm', 'id', 'error', 'pieza', 'e', 'el', 'estilo', 'color', 'objeto', 'vista', 'tipo'].includes(k)) continue; textos(v, out); }
  return out;
}
const visibleDe = idea => {
  const j = idea.juega, partes = [idea.titulo, idea.pregunta, idea.aprendizaje, idea.actividad, idea.lee, j.consigna, j.voz, j.mision.texto, j.mision.bien, j.leyenda,
    idea.predice.pregunta, idea.predice.datos, idea.predice.opciones, idea.predice.coincide, idea.predice.noCoincide, idea.mira.pasos, idea.regla.texto, idea.regla.condicion, idea.regla.ecuacion,
    idea.mundo, idea.ejemplos, casos(idea.ahoraTu, 60), casos(idea.resuelve, 60)];
  return textos(partes);
};

test('ningún texto visible trae «_» ni «^» crudos', () => {
  for (const idea of def.ideas) for (const t of visibleDe(idea)) assert.ok(!/[_^]/.test(t), `${idea.id}: «${t}»`);
  for (const g of def.glosario) for (const t of textos([g.simple, g.def, g.ejemplos])) assert.ok(!/[_^]/.test(t), `glosario ${g.termino}: «${t}»`);
});

test('colores fijos por magnitud y verde nunca junto a naranja', () => {
  const COLOR = { masa: 'c-o', 'masa molar': 'c-i', moles: 'c-f', porcentaje: 'c-h', volumen: 'c-d' };
  const fichas = (x, out = []) => { if (Array.isArray(x)) x.forEach(y => fichas(y, out)); else if (x && typeof x === 'object') { if (x.v && x.m) out.push(x); for (const v of Object.values(x)) fichas(v, out); } return out; };
  for (const idea of def.ideas) {
    for (const f of fichas([idea.juega.leyenda, idea.regla.ecuacion, idea.mira.pasos, idea.ejemplos, casos(idea.ahoraTu, 60)])) assert.equal(f.v, COLOR[f.m], `${idea.id}: ${f.t} (${f.m})`);
    for (const ej of [...idea.ejemplos, ...casos(idea.ahoraTu, 60), ...casos(idea.resuelve, 60)]) {
      const s = JSON.stringify(ej); assert.ok(!(s.includes('"c-d"') && s.includes('"c-o"')), `${idea.id}: verde junto a naranja`);
    }
  }
  // Las lupas: solo paleta de elementos, y sin dos elementos de colores cercanos.
  const lupas = []; const buscar = x => { if (Array.isArray(x)) x.forEach(buscar); else if (x && typeof x === 'object') { if (x.atomos && x.cajas) lupas.push(x); Object.values(x).forEach(buscar); } };
  buscar(def.ideas.map(i => [i.lee, i.predice, i.mira]));
  assert.ok(lupas.length >= 3);   // las de Predice y Mira de la idea 3 (los juegos 1 y 3 pasaron al matraz 3D)
  for (const l of lupas) {
    for (const a of Object.values(l.atomos)) { assert.ok(a.el, 'átomo sin paleta de elemento'); assert.equal(a.color, undefined); }
    const els = Object.values(l.atomos).map(a => a.el);
    for (const [a, b] of Elementos.CERCANOS) assert.ok(!(els.includes(a) && els.includes(b)), `${a} y ${b} juntos`);
  }
});

// El matraz de los juegos 1, 3 y 4 (escena 1.0, quim-recipiente-3d): lo que hay dentro y la balanza, rehechos aparte.
test('el matraz cerrado: dentro, lo que queda tras los paquetes formados; la balanza no cambia', () => {
  const I = id => def.ideas.find(i => i.id === id);
  const M = { H: 1, O: 16, Fe: 56, S: 32 };
  const mezclas = [
    ['razon-molar', [2, 4, 6, 8].map(k => ({ k })), v => ({ H2O: v.k }), [[2, 'H2O']], [[2, 'H2'], [1, 'O2']], 1, 'g', 6],
    ['reactivo-limitante', [[2, 1], [4, 4], [10, 6], [7, 2], [3, 6]].map(([h, o]) => ({ h, o })), v => ({ H2: v.h, O2: v.o }), [[2, 'H2'], [1, 'O2']], [[2, 'H2O']], null, 'u', 7],
    ['exceso', [[28, 16], [56, 40], [112, 64], [84, 24]].map(([fe, s]) => ({ fe, s })), v => ({ Fe: v.fe / 14, S: v.s / 8 }), [[1, 'Fe'], [1, 'S']], [[1, 'FeS']], 0.25, 'g', 9],
  ];
  const masa = f => { let x = 0; for (const m of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) x += M[m[1]] * (m[2] ? +m[2] : 1); return x; };
  for (const [id, casosJ, ini, reac, prod, cada, und, tmax] of mezclas) {
    const j = I(id).juega;
    for (const v0 of casosJ) for (let t = 0; t <= tmax; t += 0.3) {
      const v = Object.assign({}, v0, { t }), d = j.dibujo(v).datos, n0 = ini(v0);
      const veces = Math.floor(Math.min(...reac.map(([c, f]) => n0[f] / c)) + 1e-9);
      assert.equal(d.veces, veces, `${id} ${JSON.stringify(v0)}`);
      const k = Math.min(veces, Math.floor(d.avance + 1e-9)), quedan = {};
      for (const [c, f] of reac) quedan[f] = n0[f] - c * k;
      for (const [c, f] of prod) quedan[f] = c * k;
      assert.deepEqual(d.cuentas, quedan, `${id} ${JSON.stringify(v)}`);
      const total = reac.reduce((s, [, f]) => s + n0[f] * masa(f), 0) * (cada || 1);
      assert.equal(d.masa, `${String(total).replace('.', ',')} ${und}`, `${id}: la balanza`);
      for (const r of d.reactivos.concat(d.productos)) for (const e of r.f.match(/[A-Z][a-z]?/g)) assert.ok(Elementos.COLORES[e], e);
    }
  }
  // Sin la animación (t sin dar), la figura muestra el final: la reacción terminada.
  assert.equal(I('reactivo-limitante').juega.dibujo({ h: 4, o: 4 }).datos.avance, 2);
});

// ---- Cuentas aparte, con masas atómicas propias ----
const AT = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, P: 31, S: 32, Cl: 35.5, K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 63.5, Zn: 65, Ba: 137, Li: 7 };
const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
const plano = f => f.replace(/[₀-₉]/g, c => SUB[c]);
function masa(f) { let s = plano(f); for (let k = 0; k < 4; k++) s = s.replace(/\(([^()]+)\)(\d*)/, (x, a, n) => a.repeat(+n || 1)); let t = 0; for (const [, e, n] of s.matchAll(/([A-Z][a-z]?)(\d*)/g)) t += AT[e] * (+n || 1); return t; }
// «2 Al + 3 Cl₂ → 2 AlCl₃» → { fórmula: coeficiente } y el lado.
function ecuacion(t) {
  const [iz, de] = t.replace(/ /g, ' ').split('→').map(x => x.trim()), out = {};
  for (const [lado, l] of [['r', iz], ['p', de]]) for (const x of l.split(' + ')) { const m = x.trim().match(/^(\d+)?\s*(.+)$/); out[m[2].trim()] = { c: +(m[1] || 1), lado }; }
  return out;
}
const num = t => Number(String(t).replace(/\s/g, '').replace(/[^\d,.-]/g, '').replace(',', '.'));
const cerca = (a, b) => Math.abs(a - b) <= 0.0051 + 1e-9 * Math.abs(b);
const plan = x => textos(x).join('');
const correcta = c => c.opciones.find(o => o.correcta).texto;

test('Ahora tú: la correcta se rehace aparte y es la única con su valor (400 semillas)', () => {
  const [rm, via, lim, exc, pur, eq] = def.ideas;
  let vistos = 0;
  for (let s = 0; s < SEMILLAS; s++) {
    for (const idea of def.ideas) {
      const c = idea.ahoraTu.generar(s), q = plan(c.pregunta);
      assert.equal(c.opciones.filter(o => o.correcta).length, 1);
      assert.equal(new Set(c.opciones.map(o => o.texto)).size, c.opciones.length, `${idea.id} ${s}: opciones repetidas`);
      assert.ok(c.opciones.length >= 3, `${idea.id} ${s}: menos de 3 opciones`);
      for (const o of c.opciones.filter(o => !o.correcta)) assert.ok(o.siFuera && o.error, `${idea.id} ${s}`);
      let esperado = null;
      const m = q.match(/En (.+?→[^,.?]+?)(?:, todos gases a igual P y T)?, ¿cuánt[oa]s (moles|litros) de (\S+) (?:reaccionan|se forman) con ([\d,]+) (?:mol|L) de (\S+)\?/);
      if (idea === rm && m) { const e = ecuacion(m[1]); esperado = num(m[4]) * e[m[3]].c / e[m[5]].c; }
      const mm = q.match(/En (.+?→[^,]+?), ¿qué masa de (\S+) (?:reacciona|se forma) con ([\d, ]+) g de (\S+)\?/);
      if (idea === via && mm) { const e = ecuacion(mm[1]); esperado = num(mm[3]) / masa(mm[4]) * e[mm[2]].c / e[mm[4]].c * masa(mm[2]); }
      const ml = q.match(/En (.+?) hay ([\d,]+) mol de (\S+) y ([\d,]+) mol de (\S+)\. ¿Cuántos moles de (\S+) se forman como máximo\?/);
      if (idea === lim && ml) { const e = ecuacion(ml[1]); esperado = Math.min(num(ml[2]) / e[ml[3]].c, num(ml[4]) / e[ml[5]].c) * e[ml[6]].c; }
      const mx = q.match(/Reaccionan ([\d, ]+) g de (\S+) con ([\d, ]+) g de (\S+): (.+?)\. ¿Qué masa del reactivo en exceso sobra\?/);
      if (idea === exc && mx) {
        const e = ecuacion(mx[5]), va = num(mx[1]) / masa(mx[2]) / e[mx[2]].c, vb = num(mx[3]) / masa(mx[4]) / e[mx[4]].c;
        esperado = va < vb ? num(mx[3]) - Math.min(va, vb) * e[mx[4]].c * masa(mx[4]) : num(mx[1]) - Math.min(va, vb) * e[mx[2]].c * masa(mx[2]);
      }
      const mp = q.match(/Se tratan ([\d, ]+) g de una muestra con (\d+) % de (\S+): (.+?)\. El rendimiento es (\d+) %\. ¿Qué masa de (\S+) se obtiene\?/);
      if (idea === pur && mp) { const e = ecuacion(mp[4]); esperado = num(mp[1]) * num(mp[2]) / 100 / masa(mp[3]) * e[mp[6]].c / e[mp[3]].c * masa(mp[6]) * num(mp[5]) / 100; }
      const me = q.match(/¿Qué masa de (\S+) neutraliza ([\d, ]+) g de (\S+), si/);
      const TH = { 'Ca(OH)₂': 2, NaOH: 1, 'Ba(OH)₂': 2, KOH: 1, 'Al(OH)₃': 3, HCl: 1, 'H₂SO₄': 2, 'HNO₃': 1, 'H₃PO₄': 3 };
      if (idea === eq && me) esperado = num(me[2]) / (masa(me[3]) / TH[me[3]]) * masa(me[1]) / TH[me[1]];
      if (esperado === null) continue;
      vistos++;
      assert.ok(cerca(num(correcta(c)), esperado), `${idea.id} ${s}: «${q}» da ${correcta(c)}; aparte ${esperado}`);
      for (const o of c.opciones.filter(o => !o.correcta)) assert.ok(!cerca(num(o.texto), esperado), `${idea.id} ${s}: «${o.texto}» repite el valor`);
    }
  }
  assert.ok(vistos > 600, `solo ${vistos} casos con cuenta rehecha`);
});

test('Q05: la masa real aplica la pureza una sola vez; el distractor de la pureza doble da su valor', () => {
  const pur = def.ideas[4];
  let n = 0;
  for (let s = 0; s < SEMILLAS; s++) {
    const c = pur.ahoraTu.generar(s), doble = c.opciones.find(o => o.id === 'doble');
    if (!/¿Qué masa de .+ se obtiene\?/.test(plan(c.pregunta)) || !doble) continue;
    const m = plan(c.pregunta).match(/con (\d+) % de/), bien = num(correcta(c));
    assert.ok(cerca(num(doble.texto), bien * num(m[1]) / 100) || Math.abs(num(doble.texto) - bien * num(m[1]) / 100) < 0.01, `${s}: ${doble.texto}`);
    n++;
  }
  assert.ok(n > 30);
  // La regla, la condición y Mira: la pureza a la muestra, el rendimiento a la teórica (una vez cada uno).
  const regla = plan(pur.regla.ecuacion);
  assert.match(regla, /pura.*muestra.*pureza.*real.*teórica.*rendimiento/);
  assert.ok(!/teórica.*pureza/.test(regla));
  const P5 = def._probar.P5;
  assert.ok(cerca(P5.real, P5.mm * P5.pur / 100 * 56 / 100 * P5.ren / 100));
});

test('ningún juego muestra la respuesta de su Predice; las Predice conservadas mantienen sus ids', () => {
  const muestras = { 'razon-molar': [2, 4, 6, 8].map(k => ({ k })), 'via-de-los-moles': [12, 24, 36, 48, 60, 72, 84, 96].map(mg => ({ mg })),
    'reactivo-limitante': [], exceso: [], 'pureza-rendimiento': [], 'masa-equivalente': [] };
  for (let h = 2; h <= 10; h++) for (let o = 1; o <= 6; o++) muestras['reactivo-limitante'].push({ h, o, t: 7 });
  for (let fe = 28; fe <= 112; fe += 28) for (let s = 16; s <= 64; s += 8) muestras.exceso.push({ fe, s });
  for (let p = 50; p <= 100; p += 10) for (let e = 50; e <= 100; e += 10) muestras['pureza-rendimiento'].push({ p, e });
  for (const k of ['hcl', 'h2so4', 'h3po4', 'caoh2', 'aloh3']) for (let t = 0; t <= 6; t++) muestras['masa-equivalente'].push({ k, t });
  for (const idea of def.ideas) {
    const resp = correcta(idea.predice);
    for (const v of muestras[idea.id]) { const t = plan(idea.juega.lectura(v)); assert.ok(!new RegExp(`(^|[^\\d,])${resp.replace(/[()+]/g, '\\$&')}`).test(t), `${idea.id}: la lectura «${t}» dice «${resp}»`); }
  }
  const ids = id => def.ideas.find(i => i.id === id).predice.opciones.map(o => o.id).sort();
  assert.deepEqual(ids('via-de-los-moles'), ['c', 'igual', 'tres', 'triple']);
  assert.deepEqual(ids('pureza-rendimiento'), ['c', 'sin-pureza', 'sin-rend', 'suma']);
  assert.deepEqual(ids('masa-equivalente'), ['c', 'doble', 'dos', 'tres']);
});

test('«En el mundo»: las cuentas de sus hechos se rehacen aparte', () => {
  const { CV, AA } = def._probar;
  assert.ok(Math.abs(CV.porCien - 1e9 * 0.45359237 / 1000 / (417400 * 365) * 100) < 1e-9);
  assert.ok(Math.abs(CV.porCien - 0.3) < 0.05);
  assert.equal(AA.meqv, 500 / 1000 / (100 / 2) * 1000);
  const rm = def.ideas[0].mundo.pregunta; assert.equal(num(correcta(rm)), Math.round(29 * 102 / 145 * 10) / 10);
  const li = def.ideas[2].mundo.pregunta; assert.match(correcta(li), /nitrógeno/); assert.ok(80 / 16 < 10 / 1);
  const ex = def.ideas[3].mundo.pregunta; assert.equal(num(correcta(ex)), 1 - 6000 / 32 * 2 * 2 / 1000);
});

// Auditoría y lector en frío del cierre (1 dic, rutinas/auditoria/quimica.estequiometria.md y rutinas/frio/…): lo que
// encontraron no vuelve. Cada aserción falla con la versión anterior.
test('cierre: lo que el auditor y el lector encontraron no vuelve', () => {
  const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));
  const P = x => Teoria.plano(x);
  const I = id => def.ideas.find(i => i.id === id);
  const todo = def.ideas.flatMap(visibleDe).join('\n') + textos(def.glosario).join('\n') + textos(def.laboratorio.map(l => l.consigna)).join('\n');
  // 1. Una sola notación para el coeficiente, «coef», distinta de la V del volumen (lector: ν y V se confundían).
  assert.ok(!/ν/.test(todo), 'ν en un texto visible');
  for (const id of ['razon-molar', 'via-de-los-moles', 'reactivo-limitante']) assert.ok(/coef/.test(textos(I(id).regla.ecuacion).join('')), `${id}: la regla usa coef`);
  // 2. «¿Cuántos moles / litros», «¿cuántas moléculas» (auditoría: «¿cuánto moles»).
  assert.ok(!/¿cuánto (moles|litros|moléculas)|¿cuántos moléculas/.test(todo));
  // 3. Bruna dice lo que la pantalla muestra.
  assert.ok(!/a gramos/.test(I('via-de-los-moles').ahoraTu.voz));
  assert.ok(!/indicada/.test(I('masa-equivalente').ahoraTu.voz));
  assert.ok(/g/.test(I('exceso').juega.voz));
  // 4. Datos que faltaban: la masa molar del CO₂ en «En el mundo» 2; el n = m/M en los ejemplos de moles a gramos; sin
  //    el número de Avogadro en la Predice 1, que no lo usa.
  assert.ok(/44/.test(I('via-de-los-moles').mundo.pregunta.texto));
  for (const e of I('via-de-los-moles').ejemplos.filter(e => e.nivel === 1)) assert.ok(e.datos.some(d => /n = m/.test(P([].concat(d)))), e.titulo);
  assert.ok(!I('razon-molar').predice.datos.some(d => /Avogadro/.test(P([].concat(d)))));
  assert.ok(/masas? molar|1 mol/.test(P(I('pureza-rendimiento').mira.pasos[0].texto)), 'Mira 5 dice de dónde salen 56 y 100');
  // 5. Los resueltos de la idea 4 muestran el paso de gramos a moles y de dónde salen los gramos que reaccionan.
  for (const e of I('exceso').ejemplos.filter(e => e.nivel >= 2)) {
    const sol = P(e.solucion.flatMap(x => [x.texto || '', ' ', ...(x.ecuacion || [])]));
    const [mA] = e.enunciado.match(/\d+(,\d+)?(?= g)/);
    assert.ok(sol.includes(`${mA} / `) || sol.includes(`(${mA}) / `), `${e.titulo}: falta ${mA} g a moles`);
    if (/sobra/.test(e.enunciado)) assert.ok(/reaccionan .* mol, que pesan/.test(sol), `${e.titulo}: los gramos que reaccionan sin cuenta`);
  }
  // 6. «6 + 3 = 9 antes» con su frase; «1 : 1 : 2» sin partirse.
  const rm14 = I('razon-molar').ejemplos.find(e => e.titulo === 'Moles al final');
  assert.ok(!/9 antes/.test(P(rm14.solucion.flatMap(x => x.ecuacion || []))) && /Antes había 6 \+ 3 = 9 mol/.test(P(rm14.solucion.map(x => x.texto || ''))));
  assert.ok(!/\d : \d/.test(todo), 'una proporción «a : b» con espacio que se parte');
  // 7. La masa equivalente lleva su color (turquesa) también en la respuesta de los ejemplos de nivel 3.
  for (const t of ['Según la reacción', 'Masa equivalente de un metal', 'El dicromato']) {
    const e = I('masa-equivalente').ejemplos.find(x => x.titulo === t);
    assert.ok(e.respuesta.some(r => r && r.v === 'c-i'), t);
  }
  // 8. Los distractores dicen el error que dan: «multiplica por θ» con θ = 1 no da 294 ni 196.
  assert.ok(!/multiplica por θ/.test(P(I('masa-equivalente').ejemplos.find(x => x.titulo === 'Según la reacción').solucion.map(x => x.texto || ''))));
  assert.ok(!/cantidad que se intercambia, pero multiplicaste/.test(I('masa-equivalente').predice.opciones.map(o => o.siFuera || '').join('')));
  // 9. La balanza (idea 4, «Ahora tú»): ninguna opción vale el total menos dos veces lo que sobra (no sale de un error).
  for (let s = 2; s < SEMILLAS; s += 3) {
    const c = I('exceso').ahoraTu.generar(s);
    if (!/balanza/.test(c.pregunta)) continue;
    const ids = c.opciones.map(o => o.id);
    assert.ok(!ids.includes('sinSobra'), `${s}`);
  }
  // 10. Pureza al revés: la muestra sale de la masa que se lee (redondeada), no de la exacta.
  const Mx = { CaCO3: 100, CaO: 56, Fe2O3: 160, Fe: 56, Zn: 65, ZnCl2: 136, Mg: 24, MgO: 40, CuO: 79.5, Cu: 63.5, MgCO3: 84 };
  const num = t => Number(t.replace(/\s/g, '').replace(',', '.').replace(/[^\d.]+$/, ''));
  for (let s = 3; s < SEMILLAS; s += 4) {
    const c = I('pureza-rendimiento').ahoraTu.generar(s);
    const m = c.pregunta.match(/obtener ([\d ,]+) g de (\S+): (?:(\d) )?(\S+) .*tiene (\d+) % de .* es (\d+) %/);
    if (!m) continue;
    const [, q, , , A, pur, ren] = m, B = c.pregunta.match(/g de (\S+):/)[1];
    const sub = x => x.replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d));
    const ec = c.pregunta.match(/: (.*?)\. La muestra/)[1], coef = f => { const r = new RegExp(`(?:^|\\s)(\\d+)\\s${f.replace(/[()]/g, '\\$&')}(?=\\s|$)`).exec(ec); return r ? +r[1] : 1; };
    const esperado = num(q) / (ren / 100) / Mx[sub(B)] * coef(A) / coef(B) * Mx[sub(A)] / (pur / 100);
    const bien = c.opciones.find(o => o.correcta).texto;
    assert.ok(Math.abs(num(bien) - esperado) < 0.0051, `${s}: ${c.pregunta} → ${bien}, esperaba ${esperado}`);
  }
  // 11. Lupas: con NH₃ la cuenta va de a una por renglón («NH₃: 4» pisaba a «N₂: 1»).
  assert.equal(I('reactivo-limitante').predice.revelar.datos.cuentaPorFila, 1);
  // 12. La manija de la pureza no tapa el rótulo de su pedazo: queda dentro del pedazo, a 11 px del borde.
  const man = I('pureza-rendimiento').juega.arrastres[0];
  for (const p of [50, 60, 70, 80, 90]) { const pt = man.donde({ p, e: 100 }); assert.ok(pt.x >= 10 + 3 * p + 10, `${p}`); assert.ok(Math.abs(man.mover(pt).p - p) < 1e-9); }
  // 13. Leyendas: el grupito de bolitas, el tiempo y los cuadritos de carga dichos en palabras.
  assert.ok(I('razon-molar').juega.leyenda.some(l => /grupito/.test(l.t)));
  for (const id of ['reactivo-limitante', 'masa-equivalente']) assert.ok(!I(id).juega.controles.some(k => k.etiqueta === 't'), id);
  assert.ok(I('masa-equivalente').juega.leyenda.some(l => /\+ y −/.test(P([].concat(l.s)))));
  assert.ok(I('pureza-rendimiento').juega.leyenda.some(l => /100 g de caliza/.test(l.t)));
  // 14. Mira 6: dice dónde queda el SO₄²⁻ y no habla de «carga sin pareja».
  assert.notEqual(I('masa-equivalente').mira.datos.neta, 'carga sin pareja');
  assert.ok(/SO₄²⁻/.test(I('masa-equivalente').mira.pasos[0].texto));
  // 15. Lee 1: el texto dice que el gas empuja el agua (lo gris es agua, no gas).
  assert.ok(/empuja el agua/.test(I('razon-molar').lee.tarjetas[0].texto));
});
