// Pruebas de «Soluciones y coloides» (soluciones-practica). En 400 semillas por idea, cada respuesta se recalcula aparte,
// a partir de _datos, con masas atómicas y una tabla de solubilidad escritas aquí (no se usa ningún motor). Cada alternativa
// incorrecta da otro texto y otro valor. Cada explicación de un error numérico da el valor de su alternativa. Los datos:
// lista de líneas de 22 palabras o menos, sin consejos ni la respuesta. casos.json se calculó aparte, en un script que no
// usa el generador ni los motores (scratchpad e13/quimica/verif/casos.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const MA = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, S: 32, Cl: 35.5, K: 39, Ca: 40 };
const MBAR = { NaOH: 40, NaCl: 58.5, KOH: 56, C6H12O6: 180, CaCl2: 111, KCl: 74.5, Na2SO4: 142, 'CO(NH2)2': 60, C12H22O11: 342,
  HCl: 36.5, H2SO4: 98, HNO3: 63 };
// Comprobación de la tabla de masas molares con las masas atómicas de academia.
test('masas molares de la prueba, con las masas atómicas', () => {
  assert.equal(MA.Na + MA.O + MA.H, MBAR.NaOH); assert.equal(MA.Ca + 2 * MA.Cl, MBAR.CaCl2); assert.equal(2 * MA.Na + MA.S + 4 * MA.O, MBAR.Na2SO4);
  assert.equal(6 * MA.C + 12 * MA.H + 6 * MA.O, MBAR.C6H12O6); assert.equal(MA.H + MA.N + 3 * MA.O, MBAR.HNO3); assert.equal(2 * MA.H + MA.S + 4 * MA.O, MBAR.H2SO4);
});
// Solubilidad (g en 100 g de agua), tablas de uso común (CRC Handbook), solo las filas que usa la práctica.
const KNO3 = { 10: 20.9, 20: 31.6, 30: 45.8, 40: 63.9, 50: 85.5, 60: 110, 70: 138, 80: 169 }, NACL = { 20: 36, 30: 36.3, 40: 36.6, 50: 37, 60: 37.3 };
const Sol = (sal, T) => (sal === 'NaCl' ? NACL : KNO3)[T];
const r3 = x => { const d = x === 0 ? 0 : Math.max(0, Math.min(5, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-12))); return Math.round(x * 10 ** d + 1e-9) / 10 ** d; };
const NOMS = { solucion: 'Solución', coloide: 'Coloide', suspension: 'Suspensión' };
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'clasificar': return NOMS[d.nm < 1 ? 'solucion' : d.nm <= 1000 ? 'coloide' : 'suspension'];
    case 'propiedades': return NOMS[/retiene|se aclara|(?<!no )se separa en reposo|barro|tierra/.test(d.obs) ? 'suspension' : /(?<!no )se ve al cruzar|franja/.test(d.obs) ? 'coloide' : 'solucion'];
    case 'masa-solucion': return d.F + d.A + d.S;
    case 'sobra': return r3(d.m - Sol('KNO3', d.T));
    case 'otra-agua': return r3(Sol(d.sal, d.T) * d.a / 100);
    case 'enfriar': return r3((Sol('KNO3', d.T1) - Sol('KNO3', d.T2)) * d.a / 100);
    case 'pct-masa': return r3(100 * d.s / (d.s + d.a));
    case 'pct-mv': return d.sub === 'masa' ? r3(d.p * d.V / 100) : r3(d.p / d.rho);
    case 'ppm': return r3(d.X * d.V * 1000 / 1000);
    case 'molaridad': return r3(d.m / MBAR[d.f] / (d.V / 1000));
    case 'molalidad': return r3(d.m / MBAR[d.f] / (d.a / 1000));
    case 'pct-densidad': return r3(1000 * d.rho * d.p / 100 / MBAR[d.f]);
    case 'diluir': return r3(d.M1 * d.V1 / d.V2);
    case 'mezclar': return r3((d.Ma * d.Va + d.Mb * d.Vb) / (d.Va + d.Vb));
    case 'agua-para': return r3(d.M1 * d.V1 / d.M2 - d.V1);
    case 'normalidad': return r3(d.th * d.M);
    case 'neutralizar': return r3(d.Ma * d.Va * d.cb / d.ca / d.Mb);
    case 'masa-solido': return r3(d.M * d.V / d.ch * d.Ms / 1000);
  }
  throw new Error(`tipo sin recálculo: ${d.tipo}`);
}
const igual = (a, b) => (typeof a === 'number' ? Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a)) : a === b);
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual });
probarFugas(gen, { semillas: 1500 });

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
test('por idea: 400 semillas con la respuesta recalculada y sus tres tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(s, { idea });
      assert.equal(p._datos.idea, idea);
      vistos.add(p._datos.tipo);
      assert.ok(igual(esperado(p), p.respuesta.valor), `${idea} ${s}: ${esperado(p)} contra ${p.respuesta.valor}`);
    }
    assert.deepEqual([...vistos].sort(), gen.TIPOS_POR_IDEA[idea].slice().sort(), idea);
  }
});
test('datos: lista de líneas cortas, sin consejos y sin la respuesta', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    assert.ok(Array.isArray(p.datos) && p.datos.length, `${s}: sin datos`);
    for (const l of p.datos) {
      const t = plano(l);
      assert.ok(t.split(/\s+/).filter(Boolean).length <= 22, `${s}: línea larga «${t}»`);
      assert.doesNotMatch(t, /^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/, t);
      if (/\d/.test(c)) assert.ok(!t.includes(c), `${s}: la línea «${t}» trae la respuesta ${c}`);
    }
  }
});
test('cada explicación de un error numérico da el valor exacto de su alternativa', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta && /^\d|^−/.test(x.texto) && x.texto !== '0 g')) {
      assert.ok(a.error.explicacion.includes(a.texto), `${s} ${p._datos.tipo}: «${a.error.explicacion}» no dice ${a.texto}`);
    }
  }
});
test('los errores de cada tipo valen lo que dice su código (recalculados aquí)', () => {
  const ERR = {
    SO3: d => d.F + d.A, 'QM-SIN-FRASCO': d => d.A + d.S, 'QM-HUECOS': d => d.F + d.A - d.S,
    'QM-SOLUB': d => (d.tipo === 'sobra' ? Sol('KNO3', d.T) : Sol('KNO3', d.T2) * d.a / 100), 'QM-NADA': d => d.m,
    'QM-POR-CIEN': d => (d.tipo === 'otra-agua' ? Sol(d.sal, d.T) : d.tipo === 'enfriar' ? Sol('KNO3', d.T1) - Sol('KNO3', d.T2) : d.tipo === 'pct-mv' ? d.p : d.p * d.rho / MBAR[d.f]),
    SO16: d => (d.tipo === 'pct-masa' ? 100 * d.s / d.a : 100 * d.p / (100 * d.rho - d.p)), SO11: d => d.M1, 'QM-AGUA': d => d.M1 * d.V1 / (d.V2 - d.V1),
    'QM-MBAR-INV': d => MBAR[d.f] / d.m / (d.V / 1000),
    SO8: d => (d.Ma + d.Mb) / 2, 'QM-SUMA-C': d => d.Ma + d.Mb, SO15: d => d.M, 'QM-THETA-DIVIDE': d => d.M / d.th,
  };
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      // Molaridad: todos sus errores se recalculan (antes, «multiplica» daba otro número que el de su cuenta).
      const MOLAR = { QU2: d => d.m / MBAR[d.f] / d.V, SO14: d => d.m / (d.V / 1000), 'QM-INV': d => (d.V / 1000) / (d.m / MBAR[d.f]) };
      const f = p._datos.tipo === 'molaridad' ? (MOLAR[a.error.id] || ERR[a.error.id]) : ERR[a.error.id];
      if (p._datos.tipo === 'molaridad') assert.ok(f, `molaridad: el error ${a.error.id} no se recalcula`);
      if (!f) continue;
      if (a.error.id === 'QM-AGUA' && p._datos.tipo !== 'diluir') continue;
      assert.ok(Math.abs(r3(f(p._datos)) - a.valor) < 1e-9, `${s} ${p._datos.tipo} ${a.error.id}: ${r3(f(p._datos))} contra ${a.valor}`);
    }
  }
});
test('casos.json: cada caso da la respuesta calculada aparte', () => {
  assert.ok(casos.casos.length >= 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.entrada);
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.respuesta, JSON.stringify(c.entrada));
  }
});
test('en el navegador, el generador baja sus dos motores si no están', () => {
  const leer = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8');
  const caja = { URL, self: null, document: null, location: { href: 'http://localhost/plantillas/soluciones-practica/' } };
  caja.self = caja;
  caja.document = { currentScript: { src: 'http://localhost/plantillas/soluciones-practica/generador.js' }, head: { appendChild: s => vm.runInContext(s.text, ctx) }, createElement: () => ({}) };
  caja.XMLHttpRequest = function () { let url; this.open = (m, u) => { url = u; }; this.send = () => { this.status = 200; this.responseText = /soluciones\/motor\.js$/.test(url) ? fs.readFileSync(path.join(__dirname, '..', 'soluciones', 'motor.js'), 'utf8') : leer('motor.js'); }; };
  const ctx = vm.createContext(caja);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'nucleo', 'azar.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'nucleo', 'predicciones.js'), 'utf8'), ctx);
  vm.runInContext(leer('generador.js'), ctx);
  const g = caja.Generadores['soluciones-practica'];
  assert.ok(g && g.generar(3).alternativas.length >= 4);
});
