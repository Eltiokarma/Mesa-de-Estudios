// Prueba propia de «Soluciones y coloides» (docs/metodo/unidad/etapa-delegada.md): lo que el validador no mira.
// 1. Con calidad: 2 simulada, el validador no encuentra nada (200 semillas).
// 2. Ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a mezclar ácidos o bases en casa.
// 3. Colores fijos por magnitud: concentración naranja, n violeta, V turquesa, T carmín; las lupas pintan con la paleta de
//    elementos, sin colores de variable.
// 4. Predice, «En el mundo» y misiones rehechos aparte, con masas atómicas y una tabla de solubilidad escritas aquí.
// 5. Ejemplos de nivel 3: la correcta y cada distractor rehechos desde su error, y la explicación da el valor de cada uno.
// 6. Ninguna alternativa se adivina por la forma: la misma unidad en todas, la correcta ni la más larga ni la más corta
//    más que por azar, ni siempre la mayor o la menor.
// 7. La letra correcta del nivel 3 se reparte (A a E, una vez por idea); el «Vale si» empieza por lo que tiene que cumplirse.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..', '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const def = require('./soluciones.js');
for (const r of def.requiere) require(path.join(RAIZ, r));
const Kit = require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));
const Ecuacion = require(path.join(RAIZ, 'nucleo/ecuacion.js'));

const I = id => def.ideas.find(i => i.id === id);
const casos = (gen, n = 60) => Array.from({ length: n }, (_, s) => gen.generar(s));
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (['v', 'm', 'id', 'error', 'pieza', 'e', 'el', 'estilo', 'color', 'objeto', 'vista', 'tipo', 'atomos', 'especies', 'c', 'carga'].includes(k)) continue; textos(v, out); }
  return out;
}
const plano = x => textos(x).join('');
const num = t => Number(String(t).replace(/\s/g, '').replace(/[^\d,−.-]/g, '').replace('−', '-').replace(',', '.'));
const visibleDe = idea => {
  const j = idea.juega;
  return textos([idea.titulo, idea.pregunta, idea.lee, j.consigna, j.voz, j.mision.texto, j.mision.bien, j.leyenda, idea.predice, idea.mira.pasos, idea.regla.texto,
    idea.regla.condicion, idea.regla.ecuacion, idea.mundo, idea.ejemplos, casos(idea.ahoraTu), casos(idea.resuelve)]);
};

// Masas atómicas de academia y la tabla de solubilidad (CRC), escritas aquí: nada sale del motor.
const MA = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, S: 32, Cl: 35.5, K: 39, Ca: 40 };
const KNO3 = { 0: 13.3, 10: 20.9, 20: 31.6, 30: 45.8, 40: 63.9, 50: 85.5, 60: 110, 70: 138, 80: 169 }, NACL = { 0: 35.7, 20: 36, 60: 37.3, 80: 38.4 };
const GLU = 6 * MA.C + 12 * MA.H + 6 * MA.O, H2SO4 = 2 * MA.H + MA.S + 4 * MA.O, HNO3 = MA.H + MA.N + 3 * MA.O, HCL = MA.H + MA.Cl, NACLm = MA.Na + MA.Cl;
const r3 = x => { const d = x === 0 ? 0 : Math.max(0, Math.min(5, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-12))); return Math.round(x * 10 ** d + 1e-9) / 10 ** d; };

test('con calidad: 2 simulada, el validador no encuentra nada (200 semillas)', () => {
  const d2 = Object.assign({}, def, { calidad: 2 });
  assert.deepEqual(Teoria.problemas(d2, { semillas: 200 }), []);
});

test('ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a mezclar ácidos o bases en casa', () => {
  for (const idea of def.ideas) for (const t of visibleDe(idea)) {
    assert.doesNotMatch(t, /_|\^|undefined|NaN|\[object/, `${idea.id}: «${t}»`);
    assert.doesNotMatch(t, /% %|mol\/L mol\/L|\bmL mL\b|mol mol\b/, `${idea.id}: unidad repetida en «${t}»`);
    assert.doesNotMatch(t, /en (tu|la) casa (mezcla|prueba)|pruébalo en casa/i, `${idea.id}: «${t}»`);
  }
});

test('colores fijos por magnitud; las lupas con la paleta de elementos', () => {
  const MAG = { 'c-o': 'concentración', 'c-i': 'volumen', 'c-f': 'moles', 'c-h': 'temperatura' };
  const fichas = [];
  const juntar = x => { if (Array.isArray(x)) x.forEach(juntar); else if (x && typeof x === 'object') { if (x.v && x.t) fichas.push(x); Object.values(x).forEach(juntar); } };
  for (const idea of def.ideas) juntar([idea.lee, idea.predice, idea.mira.pasos, idea.regla, idea.mundo, idea.ejemplos, casos(idea.ahoraTu, 30), casos(idea.resuelve, 30)]);
  for (const x of fichas) {
    assert.ok(MAG[x.v], `color fuera del mapa: ${x.v} en «${x.t}»`);
    if (/mol\/L|mol\/kg|eq\/L|%|ppm/.test(x.t) || /^[CNb]$/.test(x.t)) assert.equal(x.v, 'c-o', `concentración en naranja: «${x.t}»`);
    if (/mmol$|\bmol$/.test(x.t) || x.t === 'n') assert.equal(x.v, 'c-f', `moles en violeta: «${x.t}»`);
    if (/(^|\s)m?L$/.test(x.t) || x.t === 'V') assert.equal(x.v, 'c-i', `volumen en turquesa: «${x.t}»`);
    if (/°C$/.test(x.t) || x.t === 'T') assert.equal(x.v, 'c-h', `temperatura en carmín: «${x.t}»`);
  }
  // Lupas: cada átomo con su elemento, ninguno con color de variable.
  for (const idea of def.ideas.filter(i => i.pieza === 'quim-particulas')) {
    const d = idea.juega.dibujo(Teoria.inicio(idea.juega)).datos;
    for (const [k, a] of Object.entries(d.atomos)) { assert.ok(a.el, `${idea.id}: ${k} sin elemento`); assert.equal(a.color, undefined); }
  }
});

test('Predice, «En el mundo» y misiones, rehechos aparte', () => {
  const P = def._probar;
  assert.equal(P.P1.total, 300 + 20);
  assert.equal(P.P2.sobra, 50 - NACL[20]);
  assert.ok(Math.abs(P.P3.pct - 100 * 10 / 107) < 1e-9);
  assert.match(I('porcentajes').predice.opciones.find(o => o.correcta).texto, /9,3 %/);
  assert.equal(P.P4.Va, 0.2 / 0.8); assert.equal(P.P4.Vb, 0.2 / 0.4);
  const p5 = I('diluir-y-retirar').predice.opciones;
  assert.ok(p5.some(o => o.texto.startsWith(`${String(0.3 * 200 / 250).replace('.', ',')} mol/L`)), 'baja: 0,24');
  assert.ok(p5.some(o => o.texto.startsWith('0,375 mol/L')), 'sube: 0,075 mol en 0,2 L');
  const p6 = I('estequiometria-solucion').predice.opciones.map(o => o.texto);
  assert.deepEqual(p6.slice().sort(), ['12,5 mL', '25 mL', '50 mL', '6,25 mL']);
  assert.equal(I('estequiometria-solucion').predice.opciones.find(o => o.correcta).texto, `${0.1 * 25 * 2 / 0.2} mL`);
  // Misiones: la temperatura más baja que disuelve 80 g de KNO₃ es 50 °C; 20 % con sal y agua; 45 g de glucosa en 250 mL
  // dan 1 mol/L; 400 mL es la cuarta parte; 20 mL de base gastan 2 mmol de ácido.
  const m = id => I(id).juega.mision.logrado;
  assert.ok(m('curva-solubilidad')({ T: 50, m: 80 }) && !m('curva-solubilidad')({ T: 60, m: 80 }) && !m('curva-solubilidad')({ T: 40, m: 80 }));
  assert.ok(KNO3[50] >= 80 && KNO3[40] < 80);
  assert.ok(m('porcentajes')({ s: 25, a: 100 }) && m('porcentajes')({ s: 60, a: 240 }) && !m('porcentajes')({ s: 20, a: 100 }));
  assert.ok(m('concentracion')({ g: 45 }) && !m('concentracion')({ g: 36 }));
  assert.ok(Math.abs(45 / GLU / 0.25 - 1) < 1e-12);
  assert.ok(m('diluir-y-retirar')({ V: 400 }) && !m('diluir-y-retirar')({ V: 350 }));
  assert.ok(m('estequiometria-solucion')({ v: 20 }) && 0.1 * 20 === 0.1 * 20);
  assert.ok(m('sistemas-dispersos')({ k: 'suspension', t: 30 }) && !m('sistemas-dispersos')({ k: 'coloide', t: 60 }) && !m('sistemas-dispersos')({ k: 'suspension', t: 25 }));
  // En el mundo: miel (90 · 17 / 100 = 15,3 g), quilates (75 % y 58,3 %), batería (≈ 4,6 mol/L), Dornic (1,6 mL → 16 °D).
  const mundo = id => plano(I(id).mundo);
  assert.match(mundo('curva-solubilidad'), /15,3 g de glucosa/);
  assert.match(mundo('porcentajes'), /= 75 %/); assert.match(mundo('porcentajes'), /58,3 %/);
  assert.match(mundo('concentracion'), new RegExp(`≈ ${String(Math.round(1265 * 0.36 / H2SO4 * 10) / 10).replace('.', ',')} mol/L`));
  assert.match(mundo('estequiometria-solucion'), /16 °D/); assert.match(mundo('estequiometria-solucion'), /25 °D/);
  assert.match(mundo('estequiometria-solucion'), /≈ 0,178 mEq/);
});

// ---------- Ejemplos de nivel 3: la correcta y cada distractor, desde su error ----------
// Cada fila: [título, correcta, [valores de los errores]]; las cuentas se escriben aquí, desde lo que hace el alumno.
const NIVEL3 = [
  ['El frasco sellado', 200 + 400 + 50, [200 + 400, 400 + 50, 200 + 400 + 25, 2 * 200 + 400 + 50]],
  ['El azúcar del plato', (520 - 480) / 2, [520 - 480, 520 / 2, 480 / 2, (520 - 480) / 4]],
  ['Enfriar con 250 g de agua', (KNO3[60] - KNO3[30]) * 2.5, [KNO3[60] - KNO3[30], KNO3[30] * 2.5, KNO3[60] * 2.5, (KNO3[60] + KNO3[30]) * 2.5]],
  ['Evaporar y enfriar', 60 - KNO3[20], [0, 60, KNO3[20], 2 * KNO3[20]]],
  ['Calentar una saturada', KNO3[70] - KNO3[30], [KNO3[70], KNO3[30], 0, KNO3[70] + KNO3[30]]],
  ['¿Cuánta agua había?', 250, [KNO3[40] * 2.5 - KNO3[40], 100 * KNO3[40] / (KNO3[40] * 2.5), KNO3[40] * 2.5, KNO3[40] * 3.5]],
  ['Juntar dos salmueras', 100 * 80 / 500, [(10 + 20) / 2, 10 + 20, 100 * 80 / 420, 100 * 80 / 580]],
  ['Ácido de frasco', 1.18 * 500 * 0.36, [500 * 0.36, 1.18 * 500, 500 / 1.18 * 0.36, 1.18 * 500 * 0.036]],
  ['Cobre en una cocha', 2e6 / 1.3 / 1000, [2000 / 1.3 / 1000, 2e6 / 1.3, 2000 * 1.3, 2e6 / 1.3 / 100]],
  ['De ppm a porcentaje', 0.005, [0.05, 0.5, 5, 50]],
  ['Acetona en agua', 24, [100 * 60 / 310, 100 * 60 / 190, 100 - 24, 0.24]],
  ['El ácido nítrico del frasco', 1390 * 0.65 / HNO3, [650 / HNO3, 65 * 1.39 / HNO3, 650 / (1.39 * HNO3), 1390 / HNO3]],
  ['Pesar un hidrato', 0.05 * (63.5 + 32 + 64 + 90), [0.05 * 159.5, 0.2 * 249.5, 0.05 * (159.5 + 18), 0.05 * 90]],
  ['Del porcentaje a la molalidad', 20 / GLU / 0.08, [20 / GLU / 0.1, 20 / GLU, 20 / 80, 20 / GLU / 80]],
  ['La fracción molar', (18 / GLU) / (18 / GLU + 5), [18 / 108, 18 / 90, 5 / (18 / GLU + 5), 18 / GLU]],
  ['Ácido para el matraz', 0.3 * 500 / 12, [0.3 * 1000 / 12, 500 - 12.5, 500 / 12, 0.3 * 12]],
  ['Tres pasos', 0.5 * 0.15 / 0.3, [0.5 * 0.2 / 0.3, 0.5 * 0.15 / 0.35, 0.5 * 0.15 / 0.15, 0.5 * 0.15 / 0.4]],
  ['Mezcla a pedido', 150, [300, 300 * 0.5 / 2, 600, 150 + 300]],
  ['Del frasco al matraz', 1180 * 0.36 / HCL * 10 / 500, [1000 * 0.36 / HCL * 10 / 500, 1180 * 0.36 / HCL, 36 * 10 / 500, 1180 * 0.36 / HCL * 10 / 50]],
  ['Una parte de la mezcla', 0.3 * 0.05, [0.04 + 0.02, 0.4 * 0.05, 0.2 * 0.05, 0.6 * 0.05]],
  ['Carbonato y ácido', 0.4 * 150 / 2 * 100 / 1000, [0.4 * 150 * 100 / 1000, 0.4 * 150 * 2 * 100 / 1000, 0.4 * 150 / 2 * HCL / 1000, 0.4 * 150 / 2 * 100]],
  ['Un vinagre titulado', 0.5 * 16 / 10, [0.4, 0.5 * 10 / 16, 1.6, 8]],
  ['Una soda impura', 100 * 0.02 * (MA.Na + MA.O + MA.H) / 1, [20, 100 * 0.02 * HCL, 100, 8]],
  ['Cloruro de dos sales', 0.2 * 300 + 2 * 0.15 * 200, [0.2 * 300 + 0.15 * 200, 0.2 * 300 + 4 * 0.15 * 200, 0.2 * 300, 2 * (0.2 * 300 + 2 * 0.15 * 200)]],
  ['El ácido que sobra', (10 - 6) / 80, [(10 - 6) / 50, (10 - 6) / 30, 0.2, 10 / 80]],
];
const todos = () => def.ideas.flatMap(i => i.ejemplos.map(e => Object.assign({ idea: i.id }, e)));
const alts = e => (e.alternativas || []).map(a => plano(a));
test('nivel 3: la correcta y cada distractor valen lo que dice su error, y la explicación da cada valor', () => {
  const ej = todos();
  for (const [titulo, bien, malas] of NIVEL3) {
    const e = ej.find(x => x.titulo === titulo);
    assert.ok(e, titulo);
    const v = alts(e).map(num), resp = plano(e.respuesta);
    const cerca = (x, y) => [y, r3(y), Math.round(y * 10) / 10, Math.round(y * 100) / 100].some(z => Math.abs(x - z) < 1e-9);
    assert.ok(v.some(x => cerca(x, bien)), `${titulo}: falta la correcta ${bien} en ${alts(e).join(' | ')}`);
    assert.ok(cerca(num(resp.split(',').slice(1).join(',')), bien), `${titulo}: la respuesta «${resp}» no es ${bien}`);
    for (const m of malas) assert.ok(v.some(x => cerca(x, m)), `${titulo}: falta el error ${m} en ${alts(e).join(' | ')}`);
    const expl = plano(e.solucion);
    for (const a of alts(e)) if (num(a) !== num(resp.split(',').slice(1).join(',')) && !/^0 g$/.test(a)) assert.ok(expl.includes(a), `${titulo}: la explicación no da «${a}»`);
  }
  // Y todos los de nivel 3 con alternativas numéricas están en la tabla.
  for (const e of ej.filter(x => x.nivel === 3 && alts(x).length && alts(x).every(a => /^[−\d]/.test(a)))) assert.ok(NIVEL3.some(r => r[0] === e.titulo), `falta en NIVEL3: ${e.titulo}`);
});

test('ninguna alternativa se adivina por la forma', () => {
  const grupos = [];
  for (const idea of def.ideas) {
    grupos.push(idea.predice.opciones.map(o => ({ t: o.texto, ok: !!o.correcta })));
    if (idea.mundo) grupos.push(idea.mundo.pregunta.opciones.map(o => ({ t: o.texto, ok: !!o.correcta })));
    for (const e of idea.ejemplos.filter(x => x.alternativas)) { const L = (e.respuesta.find(x => x && x.negrita) || { negrita: ['?'] }).negrita[0]; grupos.push(alts(e).map((a, i) => ({ t: a, ok: 'ABCDE'[i] === L }))); }
    for (const c of casos(idea.ahoraTu, 60)) grupos.push(c.opciones.map(o => ({ t: o.texto, ok: !!o.correcta })));
  }
  let largo = 0, corto = 0, mayor = 0, menor = 0, numericos = 0;
  for (const g of grupos) {
    assert.equal(g.filter(x => x.ok).length, 1, g.map(x => x.t).join(' | '));
    const L = g.map(x => x.t.length), c = g.find(x => x.ok);
    if (c.t.length === Math.max(...L) && L.filter(x => x === c.t.length).length === 1) largo++;
    if (c.t.length === Math.min(...L) && L.filter(x => x === c.t.length).length === 1) corto++;
    const unidad = t => t.replace(/^[−\d][\d\s,]*/, '').trim().split(/[\s:,]/)[0];
    if (g.every(x => /^[−\d]/.test(x.t))) {
      const u = new Set(g.map(x => unidad(x.t)));
      assert.ok(u.size === 1 || g.some(x => /m³|mg/.test(x.t)) || g.every(x => /%/.test(x.t)), `unidades distintas: ${g.map(x => x.t).join(' | ')}`);
      if (u.size === 1) { numericos++; const v = g.map(x => num(x.t)), cv = num(c.t); if (cv === Math.max(...v)) mayor++; if (cv === Math.min(...v)) menor++; }
    }
  }
  const n = grupos.length;
  assert.ok(largo / n <= 0.35, `la correcta es la más larga en ${largo} de ${n}`);
  assert.ok(corto / n <= 0.35, `la correcta es la más corta en ${corto} de ${n}`);
  assert.ok((mayor + menor) / numericos <= 0.6, `la correcta es un extremo en ${mayor + menor} de ${numericos}`);
});

test('nivel 3: la letra correcta va de la A a la E, una vez por idea', () => {
  for (const idea of def.ideas) {
    const letras = idea.ejemplos.filter(e => e.nivel === 3).map(e => e.respuesta.find(x => x && x.negrita) || null).map(x => x && x.negrita[0]);
    assert.deepEqual(letras.slice().sort(), ['A', 'B', 'C', 'D', 'E'], `${idea.id}: ${letras}`);
  }
});

test('el «Vale si» empieza por lo que tiene que cumplirse; cada ecuación de la regla sale en su línea', () => {
  for (const idea of def.ideas) {
    assert.doesNotMatch(idea.regla.condicion, /^(ojo|recuerda|nota|aquí)/i, idea.id);
    assert.ok(!/=.*=.*=/.test(plano(idea.regla.texto)), `${idea.id}: cadena de igualdades en la prosa de la regla`);
  }
});

test('«Ahora tú» y «Así se resuelve» salen del motor de la práctica, sin repetir casos', () => {
  for (const idea of def.ideas) {
    const ah = new Set(casos(idea.ahoraTu, 12).map(c => plano(c.pregunta)));
    for (const c of casos(idea.resuelve, 12)) assert.ok(!ah.has(plano(c.enunciado)), `${idea.id}: «${plano(c.enunciado)}» repite «Ahora tú»`);
    for (const c of casos(idea.ahoraTu, 120)) {
      assert.equal(c.opciones.filter(o => o.correcta).length, 1);
      assert.ok(c.opciones.length >= 4, idea.id);
      for (const o of c.opciones.filter(x => !x.correcta && /^\d/.test(x.texto) && x.texto !== '0 g')) assert.ok(o.siFuera.includes(o.texto), `${idea.id}: «${o.siFuera}» no da ${o.texto}`);
    }
  }
});

test('el texto del motor pasa a subíndices y colores de verdad', () => {
  const t = def._probar.pintar('C = n_sto / V_sol y C₁ · V₁ con M y coef_base');
  const subs = t.filter(x => x && x.sub);
  assert.ok(subs.length >= 5);
  assert.ok(!Ecuacion.texto(t).includes('_'));
});

test('la «C» de «°C» no se pinta como la molaridad (lector en frío, 3 dic)', () => {
  assert.equal(def._probar.pintar('Solubilidad a 20 °C, 31,6 g').filter(x => x && x.v).length, 0);
  const malos = [];
  const mirar = x => {
    if (Array.isArray(x)) {
      x.forEach((y, i) => { if (y && y.v && /^C/.test(y.t) && typeof x[i - 1] === 'string' && /°\s*$/.test(x[i - 1])) malos.push(x.map(z => (typeof z === 'string' ? z : z && z.t)).join('')); mirar(y); });
    } else if (x && typeof x === 'object') Object.values(x).forEach(mirar);
  };
  for (const idea of def.ideas) mirar([idea.ejemplos, idea.lee, idea.mira, idea.regla, casos(idea.ahoraTu, 40), casos(idea.resuelve, 40)]);
  assert.deepEqual(malos, []);
});

test('ninguna cuenta con «=» dentro de la prosa; va en su ecuación (lecciones e10-e11, 1)', () => {
  const malos = [];
  const prosa = (t, donde) => { const s = typeof t === 'string' ? t : Array.isArray(t) ? t.map(x => (typeof x === 'string' ? x : '')).join('') : ''; if (/\d\s*[·+−/]\s*\d[\d,]*\s*=/.test(s)) malos.push(`${donde}: ${s}`); };
  for (const idea of def.ideas) {
    idea.ejemplos.forEach(e => (e.solucion || []).forEach(p => prosa(p.texto, `${idea.id} ${e.titulo}`)));
    idea.lee.tarjetas.forEach(t => t && prosa(t.texto, `${idea.id} lee`));
    idea.mira.pasos.forEach(p => prosa(p.texto, `${idea.id} mira`));
    prosa(idea.regla.texto, `${idea.id} regla`);
    idea.mundo.parrafos.forEach(p => prosa(Array.isArray(p) ? p.filter(x => typeof x === 'string') : p, `${idea.id} mundo`));
    casos(idea.resuelve, 20).forEach(c => (c.pasos || []).forEach(p => prosa(p.texto, `${idea.id} resuelve`)));
  }
  assert.deepEqual(malos, []);
});

test('ningún vaso tiene más sal o urea de la que cabe a 20 °C (36 g y 108 g por 100 g de agua)', () => {
  const j = I('porcentajes').juega.controles, [s, a] = [j.find(c => c.id === 's'), j.find(c => c.id === 'a')];
  assert.ok(s.max <= 0.36 * a.min, `el juego deja ${s.max} g de sal en ${a.min} g de agua`);
  const MP = require(path.join(RAIZ, 'plantillas/soluciones-practica/motor.js'));
  for (let k = 0; k < 400; k++) for (const banco of ['ahoraTu', 'resuelve']) {
    const o = MP.CONSTRUIR['pct-masa'](MP.crear(`sol|${k}`), banco), d = o._datos;
    if (d.soluto === 'sal') assert.ok(d.s <= 0.36 * d.a, `${d.s} g de sal en ${d.a} g de agua`);
    if (d.soluto === 'urea') assert.ok(d.s <= 1.08 * d.a, `${d.s} g de urea en ${d.a} g de agua`);
    assert.notEqual(d.soluto, 'bicarbonato');
  }
  const inicio = [s.inicio, a.inicio];
  for (const c of casos(I('porcentajes').ahoraTu, 200)) assert.ok(!(Ecuacion.texto(c.pregunta).includes(`${inicio[0]} g de sal en ${inicio[1]} g de agua`)), 'Ahora tú repite el inicio del juego');
});
