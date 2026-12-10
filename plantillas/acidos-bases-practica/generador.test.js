// Pruebas de «Ácidos y bases» (acidos-bases-practica). En 400 semillas por idea, cada respuesta se recalcula aparte, a
// partir de _datos, con cuentas escritas aquí (no se usa ningún motor): logaritmos de Math.log10, raíces, restas de moles
// y el despeje de la equivalencia; en los tipos de texto, la regla se aplica a las fórmulas (quién pierde un H, cuál es el
// K_a menor). Cada alternativa incorrecta da otro texto. Cada explicación de un error numérico nombra el valor de su
// alternativa. Los datos: lista de líneas de 22 palabras o menos, sin consejos ni la respuesta. casos.json se calculó
// aparte, en un script que no usa el generador ni los motores (scratchpad quimica/verif/casos.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const r2 = x => Math.round(x * 100 + 1e-7) / 100;
const sig2 = x => { const e = Math.floor(Math.log10(x) + 1e-9); return Math.round(x / 10 ** e * 10) / 10 * 10 ** e; };
const KW = 1e-14;
// Cuántos H tiene una fórmula y qué carga lleva: para comprobar un par conjugado sin el motor.
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const nH = fo => [...fo.matchAll(/H([₀-₉]*)(?![a-z])/g)].reduce((t, m) => t + (m[1] ? [...m[1]].reduce((a, c) => a * 10 + SUB.indexOf(c), 0) : 1), 0);
const carga = fo => { const m = fo.match(/([²³]?)([⁺⁻])$/); return m ? ({ '': 1, '²': 2, '³': 3 }[m[1]]) * (m[2] === '⁺' ? 1 : -1) : 0; };
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'quien-acido': { const [izq] = d.eq.split(' ⇌ ').map(l => l.split(' + ')); const der = d.eq.split(' ⇌ ')[1].split(' + ');
      // El ácido es el reactivo que tiene, a la derecha, una especie con un H menos y una carga menos.
      return izq.find(x => der.some(y => nH(y) === nH(x) - 1 && carga(y) === carga(x) - 1 && y.replace(/H[₀-₉]*|[²³⁺⁻₀-₉]/g, '') === x.replace(/H[₀-₉]*|[²³⁺⁻₀-₉]/g, ''))); }
    case 'conjugado': { const dif = d.pide === 'base' ? -1 : 1; return nH(d.bien) === nH(d.e) + dif && carga(d.bien) === carga(d.e) + dif ? d.bien : null; }
    case 'lewis': return `${d.a}: acepta un par de electrones`;
    case 'grado-ionizacion': return 100 * d.x / d.C;
    case 'h-con-alfa': return d.C * d.a / 100;
    case 'ordenar-fuerza': { const o = d.lista.slice().sort((a, b) => a[1] - b[1]); return d.pideBase ? 'base de ' + o[0][0] : o[o.length - 1][0]; }
    case 'ph-fuerte': return -Math.log10(d.C);
    case 'ph-base': return 14 + Math.log10(d.th * d.C);
    case 'veces-ph': return 10 ** (d.b - d.a);
    case 'ph-log': return r2(d.tipo2 === 'acido' ? -Math.log10(d.th * d.C) : 14 + Math.log10(d.th * d.C));
    case 'diluir-ph': return d.tipo2 === 'acido' ? d.p0 + Math.log10(d.fac) : d.p0 - Math.log10(d.fac);
    case 'h-debil': return Math.sqrt(d.K * d.C);
    case 'ph-debil': return d.tipo2 === 'acido' ? -Math.log10(Math.sqrt(d.K * d.C)) : 14 + Math.log10(Math.sqrt(d.K * d.C));
    case 'k-conjugado': return sig2(KW / d.K);
    case 'ka-desde-ph': return (10 ** -d.p) ** 2 / d.C;
    case 'moles-sobran': { const a = d.Ca * d.Va / 1000, b = d.Cb * d.Vb / 1000; return `${a > b ? 'H⁺' : 'OH⁻'} ${Math.round(Math.abs(a - b) * 1e9) / 1e9}`; }
    case 'ph-mezcla': return -Math.log10((d.Ca * d.Va - d.Cb * d.Vb) / (d.Va + d.Vb));
    case 'ph-mezcla-theta': { const x = (d.ta * d.Ca * d.Va - d.tb * d.Cb * d.Vb) / (d.Va + d.Vb); return x > 0 ? -Math.log10(x) : 14 + Math.log10(-x); }
    case 'volumen-equivalencia': return d.ta * d.Ca * d.Va / (d.tb * d.Cb);
    case 'concentracion-titulada': return d.tb * d.Cb * d.Vb / (d.ta * d.Va);
    case 'ph-equivalencia': return d.Ka === Infinity && d.Kb === Infinity ? 'igual' : d.Kb === Infinity ? 'mayor' : 'menor';
  }
  throw new Error(`tipo sin recálculo: ${d.tipo}`);
}
// La respuesta del generador, llevada a la misma forma que el recálculo.
function dada(p) {
  const d = p._datos, v = p.respuesta.valor;
  if (d.tipo === 'ordenar-fuerza') { const par = Object.fromEntries(gen.KAS.map(x => [x[1], x[0]])); return d.pideBase ? 'base de ' + par[v] : v; }
  if (d.tipo === 'moles-sobran') { const m = String(v).match(/^([\d,]+) mol de (.+)$/); return `${m[2]} ${Number(m[1].replace(',', '.'))}`; }
  if (d.tipo === 'ph-equivalencia') return /^Mayor/.test(v) ? 'mayor' : /^Menor/.test(v) ? 'menor' : 'igual';
  return v;
}
const TOL = { 'ph-debil': 0.021, 'ph-log': 0.011 };
const igual = (a, b, tipo) => (typeof a === 'number' ? Math.abs(a - b) <= (TOL[tipo] || 1e-9 * Math.max(1, Math.abs(a))) + 1e-12 : a === b);

probarGenerador(gen, { semillas: 400 });
probarFugas(gen);

test('cada respuesta coincide con el recálculo aparte, en 400 semillas por idea', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), d = Object.assign({}, p._datos);
    assert.equal(d.idea, idea);
    assert.ok(gen.TIPOS_POR_IDEA[idea].includes(d.tipo));
    const esp = esperado(Object.assign({}, p, { _datos: Object.assign({}, d, { tipo2: d.clase }) }));
    assert.ok(igual(esp, dada(p), d.tipo), `${idea} ${d.tipo} semilla ${s}: aparte ${esp}, generador ${dada(p)}`);
  }
});
test('datos: líneas de 22 palabras o menos, sin consejos; opciones de 14 palabras o menos; nada crudo', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length, 'datos vacíos');
    for (const l of p.datos) {
      assert.ok(plano(l).trim().split(/\s+/).length <= 22, `dato largo: ${plano(l)}`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(plano(l)), plano(l));
    }
    for (const a of p.alternativas) {
      assert.ok(a.texto.split(/\s+/).length <= 14, a.texto);
      if (a.error) assert.ok(/^Bien/.test(a.error.explicacion), `la explicación empieza por lo que se hizo bien: ${a.error.explicacion}`);
    }
    const visto = [p.enunciado, p.pregunta, p.solucion, p.datos, p.alternativas.map(a => [a.texto, a.error ? a.error.explicacion : ''])].map(plano).join(' ');
    assert.ok(!/\^|undefined|NaN|(?<![,\d])1 (veces|unidades|moles)\b/.test(visto), visto.slice(0, 200));
  }
});
test('la explicación de cada error numérico nombra el valor de su alternativa', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea });
    for (const a of p.alternativas) if (a.error && typeof a.valor === 'number') { n++; assert.ok(a.error.explicacion.includes(a.texto), `${p._datos.tipo}: «${a.texto}» no está en «${a.error.explicacion}»`); }
  }
  assert.ok(n > 2000);
});
test('ningún distractor numérico queda a menos del 2 % de la correcta (en un pH, a menos de 0,05)', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), c = p.respuesta.valor;
    if (typeof c !== 'number') continue;
    for (const a of p.alternativas) if (!a.correcta && typeof a.valor === 'number') assert.ok(Math.abs(a.valor - c) > 0.02 * Math.abs(c), `${p._datos.tipo} semilla ${s}: ${a.texto} pegado a la correcta`);
  }
});
test('casos.json: la respuesta de cada caso es la calculada aparte', () => {
  assert.ok(casos.casos.length >= 21);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.entrada);
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.respuesta, `${c.entrada.tipo} semilla ${c.semilla}`);
  }
});
// Auditoría (10 dic): el ejemplo de logaritmo de los Datos no puede ser la cuenta del problema («log 10⁻³ = −3» con
// HBr de 0,001 mol/L regalaba el pH en una de cada cuatro semillas).
test('datos: el ejemplo de «log 10⁻ᵏ = −k» no es la potencia que pide el problema', () => {
  const t = x => Array.isArray(x) ? x.map(t).join('') : (x && typeof x === 'object') ? (x.t !== undefined ? x.t : '') : String(x);
  for (const tipo of ['ph-fuerte', 'veces-ph']) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea: 'ph-al-diluir', tipo });
    const m = p.datos.map(t).join(' | ').match(/log 10⁻(\S+) = −/);
    if (!m) continue;
    assert.ok(!p.solucion.map(t).join(' ').includes(`10⁻${m[1]}`), `${tipo} semilla ${s}: los Datos ya traen log 10⁻${m[1]}`);
  }
});
