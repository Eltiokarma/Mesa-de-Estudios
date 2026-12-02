// Pruebas de «Estado gaseoso» (gases-practica). En 400 semillas por idea, cada respuesta se recalcula aparte, a partir de
// _datos y con cuentas propias (R = 0,082 y T = °C + 273 escritos aquí; no se usa el motor de la escena, que es el que
// arma las alternativas), y cada alternativa incorrecta da un número distinto de la correcta. Los datos: lista de
// líneas de 22 palabras o menos, sin la respuesta; casos.json (calculados aparte, con fracciones exactas, en un script
// que tampoco usa el generador ni el motor).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const R = 0.082, T0 = 273;
const num = t => Number(String(t).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'));
const cerca = (a, b) => Math.abs(a - b) <= 0.006 + 1e-9 * Math.abs(b);
// La respuesta se compara con los decimales que escribe: media unidad de su última cifra.
const decs = t => { const m = String(t).match(/,(\d+)/); return m ? m[1].length : 0; };
const cercaTexto = (t, b) => Math.abs(num(t) - b) <= 0.5 * 10 ** -decs(t) + 1e-9;
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'kelvin': return (d.b + T0) / (d.a + T0);
    case 'absoluta': return d.man + d.pa;
    case 'otra-ciudad': return d.man1 + d.p1 - d.p2;
    case 'boyle': return d.p1 * d.v1 / d.v2 * (/mmHg/.test(p.respuesta.valor) ? 760 : 1);
    case 'charles': case 'gay-lussac': return d.x1 * (d.c2 + T0) / (d.c1 + T0);
    case 'general': return d.v1 * d.p1 / d.p2 * (d.c2 + T0) / (d.c1 + T0);
    case 'volumen': return d.m / d.M * R * d.T / d.P;
    case 'masa-tanque': return d.P * d.V / (R * d.T) * d.M;
    case 'densidad': return d.P * d.M / (R * d.T);
    case 'masa-molar': return d.d * R * d.T / d.P;
    case 'normales-m3': return d.V3 * 1000 / 22.4 * d.M;
    case 'parcial-moles': return d.na / (d.na + d.nb) * d.Pt;
    case 'parcial-masas': { const a = d.ma / d.Ma, b = d.mb / d.Mb; return a / (a + b) * d.Pt; }
    case 'total-estado': return (d.na + d.nb) * R * d.T / d.V;
    case 'recipientes': return (d.pa * d.va + d.pb * d.vb) / (d.va + d.vb);
    case 'razon': return Math.sqrt(d.Mb / d.Ma);
    case 'tiempo': return d.tb / Math.sqrt(d.Mb / d.Ma);
    case 'masa-graham': return d.Mr * d.q * d.q;
    case 'tubo': { const r = Math.sqrt(d.Mb / d.Ma); return d.L * r / (r + 1); }
    case 'volumen-normales': return d.m / d.MA * d.cG / d.cA * 22.4;
    case 'volumen-condiciones': return d.m / d.MA * d.cG / d.cA * R * d.T / d.P;
    case 'masa-reactivo': return d.V / 22.4 * d.cA / d.cG * d.MA;
    case 'aire': return d.VC * d.cO / d.cC / 0.21;
    default: throw new Error(`tipo sin recálculo: ${d.tipo}`);
  }
}
const recalcular = p => cercaTexto(p.respuesta.valor, esperado(p));
probarGenerador(gen, { semillas: 400, recalcular: p => recalcular(p), igual: e => e === true });
probarFugas(gen);

test('cada respuesta se recalcula aparte (400 semillas por idea) y ninguna incorrecta da el número de la correcta', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea });
    assert.equal(p._datos.idea, idea);
    assert.ok(gen.TIPOS_POR_IDEA[idea].includes(p._datos.tipo));
    assert.ok(recalcular(p), `${idea} ${s}: ${p._datos.tipo} ${p.respuesta.valor} (aparte: ${esperado(p)})`);
    for (const a of p.alternativas.filter(x => !x.correcta)) assert.ok(!cerca(num(a.texto), num(p.respuesta.valor)), `${idea} ${s}: ${a.texto}`);
  }
});

test('datos: lista de líneas cortas, sin la respuesta, con la ley de cada tipo; sin «ν» ni temperaturas de °C en kelvin', () => {
  const LEY = { kelvin: /273/, absoluta: /P_man/, 'otra-ciudad': /P_man/, boyle: /P_1/, charles: /P_1/, 'gay-lussac': /P_1/, general: /P_1/, volumen: /R ·/, 'masa-tanque': /R ·/,
    densidad: /R ·/, 'masa-molar': /R ·/, 'normales-m3': /22,4/, 'parcial-moles': /X_A/, 'parcial-masas': /X_A/, 'total-estado': /R ·/, recipientes: /P_total/, razon: /√/, tiempo: /√/,
    'masa-graham': /√/, tubo: /√/, 'volumen-normales': /22,4/, 'volumen-condiciones': /R ·/, 'masa-reactivo': /22,4/, aire: /21 %/ };
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, `${s}: «${l}»`);
      assert.ok(!/ν/.test(l));
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Fíjate|Primero)/.test(l), l);
    }
    assert.ok(p.datos.some(l => LEY[p._datos.tipo].test(l)), `${idea} ${s}: falta la ley de ${p._datos.tipo}`);
    const r = p.respuesta.valor, nr = num(r);
    if (nr >= 10) assert.ok(!p.datos.filter(l => !/^1 atm = 760 mmHg$/.test(l)).some(l => l.includes(r)), `${idea} ${s}: la respuesta en los datos`);
  }
});

test('seguridad: ningún enunciado invita a calentar un recipiente cerrado', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), t = [...p.enunciado, ...p.pregunta].map(x => (typeof x === 'string' ? x : x.t)).join('');
    assert.ok(!/calienta|calentar|mechero|al fuego/i.test(t), `${idea} ${s}: ${t}`);
  }
});

test('casos.json: cada caso da la respuesta calculada aparte', () => {
  assert.ok(casos.casos.length >= 15);
  const tipos = new Set();
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea, tipo: c.entrada.tipo });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.respuesta.valor, c.esperado.respuesta, `${c.entrada.tipo} ${c.semilla}`);
    tipos.add(c.entrada.tipo);
  }
  assert.equal(tipos.size, gen.TIPOS.length, 'un caso por tipo');
});

// Auditoría del 1 dic (rutinas/auditoria/quimica.gases.md): el tanque rígido no se calienta a cientos de grados y
// ninguna pelota marca más de lo que aguanta.
test('auditoría (1 dic): tanques rígidos entre −23 °C y 47 °C; sin pelotas a 2 atm de manómetro', () => {
  const Ec = require('../../nucleo/ecuacion.js'), txt = x => (typeof x === 'string' ? x : Ec.texto(x));
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea: 'una-condicion', tipo: 'gay-lussac' });
    assert.ok(p._datos.c1 <= 47 && p._datos.c2 <= 47, `semilla ${s}: ${txt(p.enunciado)}`);
    for (const idea of ['presion-temperatura']) {
      const q = gen.generar(s, { idea });
      assert.ok(!/pelota/.test(txt(q.enunciado)), `semilla ${s}: ${txt(q.enunciado)}`);
    }
  }
});
