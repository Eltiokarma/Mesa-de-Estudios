// Pruebas de «Equilibrio químico» (equilibrio-practica). En 400 semillas por idea, cada respuesta se recalcula aparte, a
// partir de _datos o del texto del problema, con cuentas escritas aquí (no se usa ningún motor): la ecuación se lee como
// texto, Kc, Kp y Q se arman con sus exponentes dejando fuera lo que no es gas, y el sentido sale de comparar Q con Kc,
// de Δn o del signo de ΔH. Cada explicación de un error numérico da el valor de su alternativa. Los datos: lista de
// líneas de 22 palabras o menos, sin consejos ni la respuesta. casos.json se comprobó además por un segundo camino (11 dic,
// su campo «verificacion»): un script en Python que resuelve desde el texto que ve el alumno, con fracciones exactas.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// ---- Recálculo aparte (no usa ningún motor): lee la ecuación como texto y hace las cuentas aquí ----
const r3 = x => { const d = x === 0 ? 0 : Math.max(0, Math.min(7, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-12))); return Math.round(x * 10 ** d + 1e-9) / 10 ** d; };
const txt = x => String(r3(x)).replace('.', ',');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
// «2 SO2(g) + O2(g) = 2 SO3(g)» → [{ sp, coef, gas, lado }]
function leerEc(ec) {
  const out = [];
  ec.split(' = ').forEach((lado, k) => lado.split(' + ').forEach(t => { const m = t.match(/^(\d+)? ?([A-Za-z0-9]+)\((\w+)\)$/); out.push({ sp: m[2], coef: m[1] ? +m[1] : 1, gas: m[3] === 'g', lado: k === 0 ? -1 : 1 }); }));
  return out;
}
const Kde = (ec, val) => leerEc(ec).filter(x => x.gas).reduce((p, x) => p * val[x.sp] ** (x.lado * x.coef), 1);
const dnDe = ec => leerEc(ec).filter(x => x.gas).reduce((s, x) => s + x.lado * x.coef, 0);
const HACIA_T = q => (q < 0 ? 'hacia los productos' : 'hacia los reactivos');
const opQ = (q, K) => `Q = ${txt(q)}; ${q < K ? 'hacia los productos' : 'hacia los reactivos'}`;
const LADO_T = s => (s > 0 ? 'Hacia los productos' : s < 0 ? 'Hacia los reactivos' : 'No se desplaza');
const ROM_T = ['I', 'II', 'III'];
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'meseta': { const i = d.A.findIndex((x, j) => j < d.A.length - 1 && d.A.slice(j).every(y => y === x)); return `m${i * d.paso}`; }
    case 'velocidad-inversa': return r3(d.k * d.A);
    case 'afirmacion': return `si${d.si}`;
    case 'kc-directa': case 'kp-directa': case 'heterogeneo': return r3(Kde(d.ec, d.val));
    case 'despejar': {
      // Se despeja de K con las demás concentraciones: no se lee la que se pide.
      const e = leerEc(d.ec), X = e.find(x => x.sp === d.sp), otros = Object.assign({}, d.val, { [d.sp]: 1 }), resto = Kde(d.ec, otros);
      return r3((X.lado > 0 ? d.K / resto : resto / d.K) ** (1 / X.coef));
    }
    case 'ecuacion-derivada': return r3(d.K ** d.f);
    case 'sentido': return opQ(Kde(d.ec, d.val), d.K);
    case 'tras-agregar': return opQ(Kde(d.ec, Object.assign({}, d.eq, { [d.sp]: d.nuevo })), Kde(d.ec, d.eq));
    case 'q-moles': return opQ(Kde(d.ec, Object.fromEntries(Object.entries(d.mol).map(([k, n]) => [k, n / d.V]))), d.K);
    case 'tabla-avance': { const e = leerEc(d.ec); return r3((d.c0 - d.c) * e.find(x => x.sp === d.sp).coef / e[0].coef); }
    case 'alfa-tabla': { const e = leerEc(d.ec); return r3(d.cp * e[0].coef / e.find(x => x.sp === d.sp).coef / d.c0); }
    case 'kc-alfa': { const e = leerEc(d.ec), x = d.c0 * d.al, val = {}; for (const y of e) val[y.sp] = y.lado < 0 ? d.c0 - x : x * y.coef / e[0].coef; return r3(Kde(d.ec, val)); }
    case 'kp-de-kc': return r3(d.Kc * (0.082 * (d.tc + 273)) ** dnDe(d.ec));
    case 'parcial-total': { const nt = Object.values(d.mol).reduce((a, b) => a + b, 0); return r3(Kde(d.ec, Object.fromEntries(Object.entries(d.mol).map(([k, n]) => [k, n / nt * d.P])))); }
    case 'volumen': { const dn = dnDe(d.ec); return `${LADO_T(dn === 0 ? 0 : (dn < 0) === d.comprime ? 1 : -1)}; Kc no cambia`; }
    case 'temperatura': { const s = (d.dH > 0) === d.calienta ? 1 : -1; return `Kc ${s > 0 ? 'aumenta' : 'disminuye'}; ${LADO_T(s).toLowerCase()}`; }
    case 'varios-cambios': {
      const dn = dnDe(d.ec), dH = Number(plano(p.enunciado).match(/ΔH = ([+−]\d+)/)[1].replace('−', '-'));
      const mas = { comprimir: dn < 0, expandir: dn > 0, calentar: dH > 0, enfriar: dH < 0, catalizador: false, reactivo: true, inerte: false };
      const si = d.cambios.map((c, i) => (mas[c] ? i : -1)).filter(i => i >= 0);
      return si.length === 0 ? 'Ninguno' : si.length === 1 ? `Solo ${ROM_T[si[0]]}` : si.length === 2 ? `${ROM_T[si[0]]} y ${ROM_T[si[1]]}` : 'I, II y III';
    }
  }
  throw new Error(`tipo sin recálculo: ${d.tipo}`);
}

const igual = (a, b) => (typeof a === 'number' ? Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a)) : a === b);
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual });
probarFugas(gen, { semillas: 1500 });

test('por idea: 400 semillas con la respuesta recalculada y todos sus tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(s, { idea });
      assert.equal(p._datos.idea, idea);
      vistos.add(p._datos.tipo);
      assert.ok(igual(esperado(p), p.respuesta.valor), `${idea} ${p._datos.tipo} ${s}: ${esperado(p)} contra ${p.respuesta.valor}`);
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
test('sin texto crudo: ni «_», ni «^», ni NaN; cada explicación empieza por lo que el alumno hizo bien', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.datos.map(plano), ...p.solucion.map(plano), ...p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`)].join(' ');
    assert.doesNotMatch(todo, /[_^]|NaN|undefined|Infinity|\+ −|\b1 moles/, `${s}: ${todo}`);
    for (const a of p.alternativas) if (a.error) assert.match(a.error.explicacion, /^Bien /, `${s}: ${a.error.explicacion}`);
  }
});
test('cada explicación de un error numérico da el valor exacto de su alternativa; ninguno a menos del 2 % de la correcta', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta);
    for (const a of p.alternativas) {
      if (a.correcta || a.error.id === 'EQ3' || !/^(α = )?[\d ,]+( mol\/L| mol\/\(L·min\))?$/.test(a.texto)) continue;
      const n = a.texto.replace(/^α = /, '').replace(/ mol.*$/, '');
      assert.ok(a.error.explicacion.includes(n), `${p._datos.tipo} ${s}: «${a.error.explicacion}» no da ${n}`);
      if (typeof p.respuesta.valor === 'number' && typeof a.valor === 'number') assert.ok(Math.abs(a.valor - p.respuesta.valor) > 0.02 * Math.abs(p.respuesta.valor), `${p._datos.tipo} ${s}: ${a.texto} pegado a ${c.texto}`);
    }
  }
});
test('los errores de Kc valen lo que dice su código (recalculados aquí)', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea: 'kc-kp', tipo: 'kc-directa' }), d = p._datos, e = leerEc(d.ec), K = Kde(d.ec, d.val);
    const sinExp = e.reduce((q, x) => q * d.val[x.sp] ** x.lado, 1), factor = e.reduce((q, x) => q * (x.coef * d.val[x.sp]) ** x.lado, 1);
    const vale = { 'QM-EXP': sinExp, 'QM-INV': 1 / K, 'QM-COEF-FACTOR': factor, 'QM-INV-SIN-EXP': 1 / sinExp, 'QM-TODO-CUADRADO': e.reduce((q, x) => q * d.val[x.sp] ** (2 * x.lado), 1) };
    for (const a of p.alternativas) if (a.error && vale[a.error.id] !== undefined) assert.equal(a.texto, txt(vale[a.error.id]), `${s} ${a.error.id}`);
  }
});
test('Kp desde Kc: R · T sale exacto y el signo de Δn decide si multiplica o divide', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea: 'presiones-kp', tipo: 'kp-de-kc' }), d = p._datos, dn = dnDe(d.ec), sol = p.solucion.map(plano).join(' ');
    assert.ok(sol.includes(dn > 0 ? 'multiplica' : 'divide'), sol);
    assert.ok(Math.abs(0.082 * (d.tc + 273) * 10 - Math.round(0.082 * (d.tc + 273) * 10)) < 1e-9, `R·T no es redondo con ${d.tc} °C`);
  }
});
test('el volumen y la temperatura, contra el motor de la escena (perturbar y van \'t Hoff)', () => {
  const MQ = require('../equilibrio-quimico/motor.js'), MP = require('./motor.js');
  for (const [ec, val] of MP.BANCOS.EQS.ahoraTu) for (const comprime of [true, false]) {
    const K = MQ.cociente(ec, val), r = MQ.perturbar(ec, { moles: val, V: 1, K }, { V: comprime ? 0.5 : 2 });
    assert.equal(MP.porVolumen(ec, comprime), r.sentido, `${ec} ${comprime}`);
  }
  for (const ec of Object.keys(MP.DH)) assert.equal(MP.porTemperatura(ec, true), MP.DH[ec] > 0 ? 'directa' : 'inversa');
});
test('casos.json: cada caso da la respuesta calculada aparte', () => {
  assert.ok(casos.casos.length >= 38);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.entrada);
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.respuesta, JSON.stringify(c.entrada));
  }
});
test('«Así se resuelve» no repite un enunciado de «Ahora tú»', () => {
  const MP = require('./motor.js');
  for (const tipo of gen.TIPOS) {
    const de = banco => { const c = new Set(); for (let s = 0; s < 300; s++) { const p = MP.CONSTRUIR[tipo](MP.crear(`rep|${tipo}|${s}`), banco); if (p) c.add(plano(p.enunciado) + plano(p.pregunta)); } return c; };
    const a = de('ahoraTu'), r = de('resuelve');
    for (const k of r) assert.ok(!a.has(k), `${tipo}: «${k}» sale en los dos bancos`);
    // El banco «ejemplo» (los ejemplos resueltos de la teoría) no comparte casos con los otros dos.
    for (const k of de('ejemplo')) assert.ok(!a.has(k) && !r.has(k), `${tipo}: «${k}» es un ejemplo y sale en otro banco`);
  }
});
test('en el navegador, el generador baja sus dos motores si no están', () => {
  const leer = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8');
  const caja = { URL, self: null, document: null, location: { href: 'http://localhost/plantillas/equilibrio-practica/' } };
  caja.self = caja;
  caja.document = { currentScript: { src: 'http://localhost/plantillas/equilibrio-practica/generador.js' }, head: { appendChild: s => vm.runInContext(s.text, ctx) }, createElement: () => ({}) };
  caja.XMLHttpRequest = function () { let url; this.open = (m, u) => { url = u; }; this.send = () => { this.status = 200; this.responseText = /equilibrio-quimico\/motor\.js$/.test(url) ? fs.readFileSync(path.join(__dirname, '..', 'equilibrio-quimico', 'motor.js'), 'utf8') : leer('motor.js'); }; };
  const ctx = vm.createContext(caja);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'nucleo', 'azar.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'nucleo', 'predicciones.js'), 'utf8'), ctx);
  vm.runInContext(leer('generador.js'), ctx);
  const g = caja.Generadores['equilibrio-practica'];
  assert.ok(g && g.generar(3).alternativas.length >= 4);
});
