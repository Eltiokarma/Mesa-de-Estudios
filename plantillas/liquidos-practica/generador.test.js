// Pruebas de «Líquidos, sólidos y cambios de estado» (liquidos-practica). En 400 semillas por idea, cada respuesta se
// recalcula aparte, a partir de _datos y con tablas propias (Antoine escrito aquí, tensiones y viscosidades del CRC, la
// presión de vapor del CO₂ líquido a 0 °C del NIST); no se usa el motor de la escena, que es el que arma las alternativas.
// Cada alternativa incorrecta da otro texto y, si es un número, otro valor. Los datos: lista de líneas de 22 palabras o
// menos, sin consejos. casos.json se calculó aparte, con fracciones exactas, en un script que no usa el generador ni el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const fmt = (x, d = 1) => { const r = Math.round(x * 10 ** d + 1e-9) / 10 ** d; return String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ','); };
const antoine = ([A, B, C], t) => 10 ** (A - B / (C + t));
const AG = [8.07131, 1730.63, 233.426], ET = [8.20417, 1642.89, 230.3], AC = [7.11714, 1210.595, 229.664];
// Sobre 100 °C, las constantes del agua de 99 a 374 °C (las mismas tablas que cita el motor).
const AG2 = [8.14019, 1810.94, 244.485], pAgua = t => antoine(t > 100 ? AG2 : AG, t);
const pv = t => Math.round(pAgua(t) * 10) / 10;
const NOM = { fusion: 'fusión', solidificacion: 'solidificación', vaporizacion: 'vaporización', condensacion: 'condensación', sublimacion: 'sublimación', inversa: 'sublimación inversa' };
const cap = t => t[0].toUpperCase() + t.slice(1);
const TEN = { agua: 72.8, glicerina: 63.4, etanol: 22.3, acetona: 23.7, hexano: 18.4 }, VIS = { glicerina: 1412, agua: 1, etanol: 1.2, acetona: 0.32, hexano: 0.31 };
const SUBS = '₀₁₂₃₄₅₆₇₈₉', mcd = (a, b) => (b ? mcd(b, a % b) : a);
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'nombre-cambio': return NOM[d.cambio];
    case 'estado-particulas': return { solido: 'Juntas y fijas en su lugar', liquido: 'Juntas, pero se deslizan unas sobre otras', gas: 'Muy separadas y libres' }[d.estado];
    case 'dos-cambios': return `${cap(NOM[d.cambios[0]])} y ${NOM[d.cambios[1]]}`;
    case 'tipo-solido': return { cristal: 'Fijas, en un orden que se repite', amorfo: 'Fijas, sin un orden que se repita' }[d.tipo2];
    case 'atomos-celda': { const x = d.e / 8 + d.a / 4 + d.c / 2 + d.m; return `${fmt(x, 2)} ${x === 1 ? 'átomo' : 'átomos'}`; }
    case 'celda-mixta': {
      const parte = o => 8 * ((o.e || 0) / 8 + (o.a || 0) / 4 + (o.c || 0) / 2 + (o.m || 0)), a = parte(d.A), b = parte(d.B), g = mcd(a, b);
      const s = k => (k === 1 ? '' : String(k).split('').map(c => SUBS[+c]).join(''));
      return `A${s(a / g)}B${s(b / g)}`;
    }
    case 'subida-radio': return `${fmt(d.h1 * d.r1 / d.r2)} mm`;
    case 'comparar-liquidos': { const tab = d.prop === 'viscosidad' ? VIS : TEN, l = d.trio.slice().sort((x, y) => tab[y] - tab[x]); return cap(d.mas ? l[0] : l[2]); }
    case 'menisco': return /teflón/.test(d.sit) ? 'Baja: queda bajo el nivel de afuera' : /60 °C/.test(d.sit) ? 'Bajan las dos' : /detergente/.test(d.sit) ? 'Se hunde' : 'En el de 0,25 mm, unas 4 veces más';
    case 'ebullicion-tabla': return Math.round(pAgua(d.t)) === d.Pe ? `${d.t} °C` : 'no calza';
    case 'frascos': return `${fmt(pv(d.t))} mmHg`;
    case 'volatil': { const p = { agua: antoine(AG, d.t), etanol: antoine(ET, d.t), acetona: antoine(AC, d.t) }, o = Object.keys(p).sort((a, b) => p[b] - p[a]); return `Más volátil: ${o[0]}; hierve más alto: ${o[2]}`; }
    case 'region': return cap(d.t < d.f ? 'sólido' : d.t < d.e ? 'líquido' : 'gas');
    case 'recta': return d.Pa < 5.11 ? 'Sublimación' : d.Pa < 34.4 ? 'Fusión y después vaporización' : 'Fusión';
    case 'agua-presion': return d.ok;
    case 'humedad': return `${fmt(100 * d.pv / pv(d.t), 0)} %`;
    case 'gas-seco': return `${fmt(d.Pt - pv(d.t))} mmHg`;
    case 'rocio': { const v = Math.round(pv(d.t1) * d.hr1 / 10) / 10, s2 = pv(d.t2); return v > s2 ? 'Se forma rocío: queda en 100 %' : `${fmt(100 * v / s2, 0)} %`; }
    default: throw new Error(`tipo sin recálculo: ${d.tipo}`);
  }
}
const recalcular = p => p.respuesta.valor === esperado(p);
probarGenerador(gen, { semillas: 400, recalcular: p => recalcular(p), igual: e => e === true });
probarFugas(gen);
const num = t => Number(String(t).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'));

test('cada respuesta se recalcula aparte (400 semillas por idea) y ninguna incorrecta da lo mismo que la correcta', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea });
    assert.equal(p._datos.idea, idea);
    assert.ok(gen.TIPOS_POR_IDEA[idea].includes(p._datos.tipo));
    assert.ok(recalcular(p), `${idea} ${s}: ${p._datos.tipo} «${p.respuesta.valor}» (aparte: «${esperado(p)}»)`);
    const ok = p.respuesta.valor;
    assert.ok(p.alternativas.length >= 4);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      assert.notEqual(a.texto, ok);
      if (/^[−\d,]+ (mmHg|mm|°C|%|átomos?)$/.test(ok) && /^[−\d,]+ /.test(a.texto)) assert.ok(Math.abs(num(a.texto) - num(ok)) > 0.02 * Math.abs(num(ok)), `${idea} ${s}: «${a.texto}» a menos del 2 % de «${ok}»`);
      assert.ok(a.error.explicacion.split(/\s+/).length <= 40, a.error.explicacion);
    }
  }
});

test('datos: lista de líneas cortas, sin consejos ni la respuesta pegada a su pregunta; seguridad', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? x.t : String(x));
    assert.ok(Array.isArray(p.datos) && p.datos.length);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, `${s}: «${l}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Fíjate|Primero|Conviene)/.test(l), l);
    }
    const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`;
    assert.ok(!/(calentar|caliéntal|al fuego|mechero)/i.test(t), t);
    assert.ok(!/[_^]/.test(t) && !/[_^]/.test(p.alternativas.map(a => a.texto).join(' ')), t);
  }
});

test('casos.json, calculados aparte, coinciden con el generador', () => {
  for (const c of casos.casos) assert.equal(gen.generar(c.semilla, c.entrada).respuesta.valor, c.esperado.respuesta, `${c.entrada.tipo} ${c.semilla}`);
});

// En la app, la práctica carga solo generador.js (3 dic): si el alumno no pasó por la teoría, no están ni
// MotorLiquidos ni MotorLiquidosPractica, y el generador los baja él mismo con rutas relativas a su propio archivo.
test('en el navegador, sin motores cargados, el generador baja los dos motores y genera', () => {
  const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
  const raiz = path.join(__dirname, '..', '..'), pedidas = [];
  const ctx = { console, URL, location: { href: 'http://localhost/app/#/practica/liquidos-practica' } };
  ctx.self = ctx;
  ctx.document = {
    currentScript: { src: 'http://localhost/plantillas/liquidos-practica/generador.js' },
    createElement: () => ({ text: '' }),
    head: { appendChild: s => vm.runInContext(s.text, ctx) },
  };
  ctx.XMLHttpRequest = class {
    open(_m, url) { this.url = url; }
    send() { pedidas.push(new URL(this.url).pathname); this.status = 200; this.responseText = fs.readFileSync(path.join(raiz, new URL(this.url).pathname), 'utf8'); }
  };
  vm.createContext(ctx);
  for (const f of ['nucleo/azar.js', 'nucleo/predicciones.js']) vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'generador.js'), 'utf8'), ctx);
  assert.deepEqual(pedidas, ['/plantillas/liquidos-y-solidos/motor.js', '/plantillas/liquidos-practica/motor.js']);
  const g = ctx.Generadores['liquidos-practica'];
  assert.ok(g, 'el generador no se registró');
  const p = g.generar('prueba-navegador');
  assert.ok(p && p.alternativas && p.alternativas.length >= 3);
});

// Una sola respuesta defendible (3 dic, auditoría): cuando se forma rocío, ninguna alternativa dice «100 %» a secas.
// Con [25, 80, 20] el error de la proporción en grados (80 · 25/20) daba justo 100 %.
test('rocío: ninguna alternativa incorrecta dice «100 %» cuando la correcta es el rocío', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(`rocio-${s}`, { idea: 'gas-humedo' });
    if (p._datos.tipo !== 'rocio') continue;
    const txt = p.alternativas.map(a => String(a.texto));
    if (txt.some(t => /rocío/.test(t))) assert.ok(!txt.some(t => t.trim() === '100 %'), txt.join(' / '));
  }
});
