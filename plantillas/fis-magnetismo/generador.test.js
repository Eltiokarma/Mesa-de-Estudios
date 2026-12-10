// Pruebas de la práctica «Campo y fuerza magnética» (fis-magnetismo, etapa 17): la respuesta de cada tipo, rehecha con
// un oráculo aparte en 400 semillas (fórmulas escritas de nuevo, que solo leen las entradas) y en los casos de
// casos.json; cada distractor con su código, su respaldo y su valor dicho en la explicación; Datos cortos, sin la
// respuesta ni consejos; un color por magnitud (B turquesa, v naranja, F carmín); seis ideas con tres niveles; el papel
// al día; sin «1π» ni texto roto; objetos creíbles (un alambre colgado con 10 A o menos).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const G = require('./generador.js');
const P = require('../../nucleo/predicciones.js');
const Kit = require('../../nucleo/kit/kit.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const U = 'fisica.magnetismo';
const plano = x => Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? x.t || '' : String(x ?? '');

// Oráculo: cada respuesta desde las entradas, con fórmulas escritas aquí.
const MU0 = 4e-7 * Math.PI, QE = 1.6e-19, g = 10, sen = { 30: 1 / 2, 37: 3 / 5, 53: 4 / 5 };
function oraculo(d) {
  switch (d.tipo) {
    case 'campos-recta': return d.mismo ? d.b2 : d.b1 - d.b2;   // con el mismo sentido se pide el campo que falta
    case 'campos-recto': return Math.sqrt(d.b1 * d.b1 + d.b2 * d.b2);
    case 'brujula-giro': return d.bt * sen[d.th] / sen[90 - d.th];
    case 'cable-campo': return MU0 * d.I / (2 * Math.PI * d.d / 100) * 1e6;
    case 'cable-corriente': return d.I;
    case 'dos-cables': { const b = I => MU0 * I / (2 * Math.PI * d.D / 200) * 1e6; return d.mismo ? b(d.I1) - b(d.I2) : b(d.I1) + b(d.I2); }
    case 'espira': return MU0 * d.N * d.I / (2 * d.R / 100) * 1e6;
    case 'solenoide': return MU0 * (d.N * 100 / d.l) * d.I * 1e3;
    case 'solenoide-corriente': return (d.k * Math.PI * 1e-3) / (MU0 * d.N * 100 / d.l);
    case 'fuerza-angulo': return Math.abs(d.q) * 1e-6 * d.v * d.B * sen[d.th] * 1e3;
    case 'componentes': return QE * d.per * d.esc * d.B;
    case 'gota': return (d.m * 1e-6 * g) / (d.q * 1e-6 * d.B);
    case 'radio': return d.m * d.v / (d.z * QE * d.B) * 100;
    case 'periodo': return 2 * Math.PI * d.m / (d.z * QE * d.B) * 1e6;
    case 'helice': return d.m * d.v * sen[d.th] / (QE * d.B) * 100;
    case 'cable-fuerza': return d.I * d.L / 100 * d.B * sen[d.th];
    case 'sostener': return d.m / 1000 * g / (d.L / 100 * d.B);
    case 'paralelos': return MU0 * d.I1 * d.I2 / (2 * Math.PI * d.d / 100) * 1e3;
  }
  throw new Error(`sin oráculo: ${d.tipo}`);
}
const cerca = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1e-300, Math.abs(b));

probarGenerador(G, { semillas: 400, recalcular: p => oraculo(p._datos), igual: cerca });
probarFugas(G, { semillas: 2000 });

test('fis-magnetismo: carga en el navegador (UMD), sin el motor de otra plantilla', () => {
  const c = { self: null }; c.self = c; vm.createContext(c);
  for (const f of ['nucleo/azar.js', 'nucleo/predicciones.js', 'plantillas/fis-magnetismo/generador.js'])
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../..', f), 'utf8'), c, { filename: f });
  for (const tipo of G.TIPOS) assert.deepEqual(JSON.parse(JSON.stringify(c.Generadores['fis-magnetismo'].generar(17, { tipo }))), G.generar(17, { tipo }));
});

test('fis-magnetismo: las seis ideas de la teoría, tres niveles cada una, y filtros por idea', () => {
  const teoria = require('../../contenido/teoria/fisica/magnetismo.js');
  assert.deepEqual(Object.keys(G.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const idea of Object.keys(G.TIPOS_POR_IDEA)) {
    assert.deepEqual(G.TIPOS_POR_IDEA[idea].map(t => G.NIVEL[t]), [1, 2, 3]);
    const vistos = new Set();
    for (let s = 0; s < 150; s++) { const p = G.generar(s, { idea, unidad: U }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...G.TIPOS_POR_IDEA[idea]].sort());
  }
  assert.throws(() => G.generar(1, { unidad: 'fisica.induccion-electromagnetica' }), /unidad incompatible/);
  assert.throws(() => G.generar(1, { idea: 'no-existe' }), /idea desconocida/);
  assert.throws(() => G.generar(1, { idea: 'orbita', tipo: 'espira' }), /incompatibles/);
});

test('fis-magnetismo: los casos de casos.json, con su oráculo', () => {
  const { casos } = JSON.parse(fs.readFileSync(path.join(__dirname, 'casos.json'), 'utf8'));
  assert.equal(casos.length, G.TIPOS.length);
  for (const c of casos) {
    const p = G.generar(c.semilla, c.opciones);
    assert.deepEqual(p._datos, c.entrada, `caso ${c.semilla}: otras entradas`);
    assert.ok(cerca(p.respuesta.valor, c.esperado.respuesta), `caso ${c.semilla}: ${p.respuesta.valor} y no ${c.esperado.respuesta}`);
    assert.ok(cerca(oraculo(c.entrada), c.esperado.respuesta));
    assert.equal(p.respuesta.unidad, c.esperado.unidad);
  }
});

test('fis-magnetismo: 400 semillas por tipo: Datos cortos y sin la respuesta, errores trazables, colores, nada crudo', () => {
  const COLOR = { B: 'i', v: 'o', F: 'h' };
  for (const tipo of G.TIPOS) for (let s = 0; s < 400; s++) {
    const p = G.generar(s, { tipo }), et = `${tipo}/${s}`, correcta = p.alternativas.find(a => a.correcta);
    assert.ok(p.datos.length >= 2 && p.datos.length <= 6, `${et}: cantidad de Datos`);
    for (const d of p.datos) {
      assert.equal(typeof d, 'string');
      assert.ok(Kit.palabras(d) <= 22, `${et}: ${Kit.palabras(d)} palabras: ${d}`);
      assert.ok(!/^(Recuerda|Ojo|Debes|Primero|Conviene|No olvides|Cuidado|Fíjate)/i.test(d), `${et}: consejo`);
      const r = correcta.texto.replace(/^≈ /, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      assert.ok(!new RegExp(`(?<![\\d,])${r}(?![²\\d])`).test(d), `${et}: los Datos escriben la respuesta`);
    }
    assert.ok(p.datos.some(d => /=/.test(d)), `${et}: falta la fórmula`);
    for (const [k, v] of Object.entries(p.variables)) assert.equal(v.color, COLOR[k], `${et}: color de ${k}`);
    const t = plano([p.enunciado, p.pregunta, p.solucion, p.datos, p.alternativas.map(a => [a.texto, a.error && a.error.explicacion])]);
    assert.ok(!/NaN|undefined|Infinity|\[object|(?<![\d,])1π|− −|\+ −|\^/.test(t), `${et}: «${t.slice(0, 80)}»`);
    for (const a of p.alternativas.filter(a => !a.correcta)) {
      assert.match(a.error.id, /^(MG|MG2|U2|U4)-/);
      assert.equal(a.error.respaldo, /^(U2|U4|MG2)-/.test(a.error.id) ? 'documentado' : 'hipotesis', `${et}: respaldo de ${a.error.id}`);
      assert.ok(fs.existsSync(path.join(__dirname, '../..', a.error.fuente)), a.error.fuente);
      assert.match(a.error.explicacion, /^Bien /);
      assert.ok(a.error.explicacion.endsWith(`Así sale ${a.texto}.`), `${et}: la explicación no dice su valor`);
      assert.ok(P.enEscala(a.valor, p.respuesta.valor, a.error.id), `${et}: ${a.texto} fuera de escala`);
      assert.ok(Math.abs(a.valor - p.respuesta.valor) > 0.02 * Math.abs(p.respuesta.valor), `${et}: ${a.texto} a menos del 2 %`);
    }
    // Lo que se escribe sin «≈» es exacto.
    for (const a of p.alternativas) if (!/^≈/.test(a.texto) && !/×/.test(a.texto)) {
      const x = +a.texto.replace(/\s(?=\d{3})/g, '').replace('−', '-').replace(',', '.').match(/^-?[\d.]+/)[0];
      assert.ok(Math.abs(x - a.valor) <= 1e-9 * Math.abs(a.valor), `${et}: «${a.texto}» no es ${a.valor}`);
    }
    if (tipo === 'sostener') assert.ok(p.respuesta.valor <= 10, `${et}: un alambre colgado con ${p.respuesta.valor} A`);
    for (const k of Object.keys(p._datos)) assert.ok(!/respuesta|correcta|errores|resultado/i.test(k), `${et}: resultado en las entradas`);
  }
});

// Auditoría (10 dic): «n = 400 / 1,2 = 333,3» decía «=» con un resultado redondeado.
test('fis-magnetismo: la cuenta de las vueltas por metro usa «=» solo si es exacta', () => {
  const num = s => +s.replace(/\s/g, '').replace(',', '.');
  for (const tipo of ['solenoide', 'solenoide-corriente']) for (let s = 0; s < 400; s++) {
    const t = plano(G.generar(s, { tipo }).solucion);
    const m = /n = ([\d ]+(?:,\d+)?) \/ ([\d,]+) (=|≈) ([\d ]+(?:,\d+)?) vueltas/.exec(t);
    assert.ok(m, `${tipo}/${s}: sin la cuenta de n: ${t.slice(0, 60)}`);
    const exacto = Math.abs(num(m[1]) / num(m[2]) - num(m[4])) < 1e-9;
    assert.equal(m[3] === '=', exacto, `${tipo}/${s}: ${m[0]}`);
  }
});

test('fis-magnetismo: el papel está al día y cubre seis tipos distintos', () => {
  const papel = JSON.parse(fs.readFileSync(path.join(__dirname, 'papel.json'), 'utf8'));
  assert.deepEqual(papel, require('../../herramientas/papel-generador.js').armar(G.id));
  assert.equal(papel.problemas.length, 8);
  assert.equal(new Set(Array.from({ length: 8 }, (_, k) => G.generar(`papel-${k + 1}`)._datos.idea)).size, 6);
  for (const pr of papel.problemas) assert.match(pr.enunciado, / Datos: /);
});
