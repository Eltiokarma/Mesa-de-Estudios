// Pruebas de la práctica «Óptica geométrica» (fis-optica, etapa 19): la respuesta de cada tipo, rehecha con un oráculo
// aparte en 400 semillas (fórmulas escritas de nuevo, que solo leen las entradas) y en los casos de casos.json; cada
// distractor con su código, su respaldo y su valor dicho en la explicación; Datos cortos, sin la respuesta ni consejos;
// un color por magnitud (θ₁ y dₒ naranja, θ₂ y f turquesa, dᵢ y P violeta, θc carmín); seis ideas con tres niveles;
// el papel al día; sin texto roto.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const G = require('./generador.js');
const P = require('../../nucleo/predicciones.js');
const Kit = require('../../nucleo/kit/kit.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const U = 'fisica.optica-geometrica';
const plano = x => Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? x.t || '' : String(x ?? '');

// Oráculo: cada respuesta desde las entradas, con fórmulas escritas aquí (los senos de tabla del examen).
const sen = { 16: 0.28, 30: 1 / 2, 37: 3 / 5, 45: Math.sqrt(2) / 2, 53: 4 / 5, 60: Math.sqrt(3) / 2, 74: 0.96 };
const lenteOEspejo = (fv, d) => (fv * d) / (d - fv);
function oraculo(d) {
  switch (d.tipo) {
    case 'rapidez': return 3e5 / d.n;
    case 'snell-indice': return sen[d.a] / sen[d.b];
    case 'snell-sale': return d.n * sen[d.a];
    case 'critico-seno': return d.n2 / d.n1;
    case 'critico-indice': return d.n2 / sen[d.c];
    case 'circulo': { const s = 1 / d.n; return d.h * s / Math.sqrt(1 - s * s); }
    case 'plano-distancia': return 2 * (d.x - d.va * d.y);
    case 'plano-altura': return d.H / 2;
    case 'plano-rapidez': return 2 * d.v;
    case 'espejo-imagen': case 'lente-imagen': case 'lente-divergente': return lenteOEspejo(d.fv, d.d);
    case 'espejo-convexo': return lenteOEspejo(-d.R / 2, d.d);
    case 'espejo-altura': return -lenteOEspejo(d.fv, d.d) / d.d * d.h;
    case 'lente-objeto': return d.fv * (d.m + 1) / d.m;
    case 'fab-foco': return 1 / ((d.n - 1) * (1 / d.R1 + (d.R2 === 'plana' ? 0 : 1 / d.R2)));
    case 'fab-potencia': return (d.n - 1) * 2 / (d.R / 100);
    case 'fab-suma': return 1 / (1 / d.f1 + 1 / d.f2);
  }
  throw new Error(`sin oráculo: ${d.tipo}`);
}
const cerca = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1e-300, Math.abs(b));

probarGenerador(G, { semillas: 400, recalcular: p => oraculo(p._datos), igual: cerca });
probarFugas(G, { semillas: 2000 });

test('fis-optica: carga en el navegador (UMD), sin el motor de otra plantilla', () => {
  const c = { self: null }; c.self = c; vm.createContext(c);
  for (const f of ['nucleo/azar.js', 'nucleo/predicciones.js', 'plantillas/fis-optica/generador.js'])
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../..', f), 'utf8'), c, { filename: f });
  for (const tipo of G.TIPOS) assert.deepEqual(JSON.parse(JSON.stringify(c.Generadores['fis-optica'].generar(17, { tipo }))), G.generar(17, { tipo }));
});

test('fis-optica: las seis ideas de la teoría, tres niveles cada una, y filtros por idea', () => {
  const teoria = require('../../contenido/teoria/fisica/optica-geometrica.js');
  assert.deepEqual(Object.keys(G.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const idea of Object.keys(G.TIPOS_POR_IDEA)) {
    assert.deepEqual(G.TIPOS_POR_IDEA[idea].map(t => G.NIVEL[t]), [1, 2, 3]);
    const vistos = new Set();
    for (let s = 0; s < 150; s++) { const p = G.generar(s, { idea, unidad: U }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...G.TIPOS_POR_IDEA[idea]].sort());
  }
  assert.throws(() => G.generar(1, { unidad: 'fisica.magnetismo' }), /unidad incompatible/);
  assert.throws(() => G.generar(1, { idea: 'no-existe' }), /idea desconocida/);
  assert.throws(() => G.generar(1, { idea: 'snell', tipo: 'circulo' }), /incompatibles/);
});

test('fis-optica: los casos de casos.json, con su oráculo', () => {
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

test('fis-optica: 400 semillas por tipo: Datos cortos y sin la respuesta, errores trazables, colores, nada crudo', () => {
  const COLOR = { 'θ₁': 'o', 'dₒ': 'o', 'θ₂': 'i', f: 'i', 'dᵢ': 'f', P: 'f', 'θc': 'h' };
  for (const tipo of G.TIPOS) for (let s = 0; s < 400; s++) {
    const p = G.generar(s, { tipo }), et = `${tipo}/${s}`, correcta = p.alternativas.find(a => a.correcta);
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `${et}: cantidad de Datos`);
    for (const d of p.datos) {
      assert.equal(typeof d, 'string');
      assert.ok(Kit.palabras(d) <= 22, `${et}: ${Kit.palabras(d)} palabras: ${d}`);
      assert.ok(!/^(Recuerda|Ojo|Debes|Primero|Conviene|No olvides|Cuidado|Fíjate)/i.test(d), `${et}: consejo`);
      const r = correcta.texto.replace(/^≈ /, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      assert.ok(!new RegExp(`(?<![\\d,/])${r}(?![\\d/])`).test(d), `${et}: los Datos escriben la respuesta: ${d}`);
    }
    assert.ok(p.datos.some(d => /=/.test(d)), `${et}: falta la fórmula`);
    for (const [k, v] of Object.entries(p.variables)) assert.equal(v.color, COLOR[k], `${et}: color de ${k}`);
    const t = plano([p.enunciado, p.pregunta, p.solucion, p.datos, p.alternativas.map(a => [a.texto, a.error && a.error.explicacion])]);
    assert.ok(!/NaN|undefined|Infinity|\[object|− −|\+ −|\^|_/.test(t), `${et}: «${t.slice(0, 80)}»`);
    for (const a of p.alternativas.filter(a => !a.correcta)) {
      assert.match(a.error.id, /^(OG|R3|R5|S7|U2)-/);
      assert.equal(a.error.respaldo, /^(R3|R5|S7|U2)-/.test(a.error.id) ? 'documentado' : 'hipotesis', `${et}: respaldo de ${a.error.id}`);
      assert.ok(fs.existsSync(path.join(__dirname, '../..', a.error.fuente)), a.error.fuente);
      assert.match(a.error.explicacion, /^Bien /);
      assert.ok(a.error.explicacion.endsWith(`Así sale ${a.texto}.`), `${et}: la explicación no dice su valor`);
      assert.ok(Math.abs(a.valor - p.respuesta.valor) > 0.02 * Math.abs(p.respuesta.valor), `${et}: ${a.texto} a menos del 2 %`);
    }
    // Lo que se escribe sin «≈» es exacto.
    for (const a of p.alternativas) if (!/^≈/.test(a.texto)) {
      const x = +a.texto.replace(/\s(?=\d{3})/g, '').replace('−', '-').replace(',', '.').match(/^-?[\d.]+/)[0];
      assert.ok(Math.abs(x - a.valor) <= 1e-9 * Math.max(1, Math.abs(a.valor)), `${et}: «${a.texto}» no es ${a.valor}`);
    }
    // Un seno no pasa de 1.
    if (/snell-sale|critico-seno/.test(tipo)) assert.ok(p.respuesta.valor < 1, `${et}: seno ${p.respuesta.valor}`);
    for (const k of Object.keys(p._datos)) assert.ok(!/respuesta|correcta|errores|resultado/i.test(k), `${et}: resultado en las entradas`);
  }
});

test('fis-optica: el papel está al día y cubre seis ideas', () => {
  const papel = JSON.parse(fs.readFileSync(path.join(__dirname, 'papel.json'), 'utf8'));
  assert.deepEqual(papel, require('../../herramientas/papel-generador.js').armar(G.id));
  assert.equal(papel.problemas.length, 8);
  assert.equal(new Set(Array.from({ length: 8 }, (_, k) => G.generar(`papel-${k + 1}`)._datos.idea)).size, 6);
  for (const pr of papel.problemas) assert.match(pr.enunciado, / Datos: /);
});

// Auditoría (23 dic): el círculo de luz trae los senos para hallar θc, y la rapidez no ofrece valores negativos.
test('fis-optica: el círculo da sen 37° y sen 53°, y la rapidez no tiene alternativas negativas', () => {
  for (let s = 0; s < 200; s++) {
    const c = G.generar(s, { tipo: 'circulo' });
    assert.ok(c.datos.some(d => /sen 37° = 0,6/.test(plano(d))) && c.datos.some(d => /sen 53° = 0,8/.test(plano(d))), `circulo/${s}`);
    const r = G.generar(s, { tipo: 'rapidez' });
    for (const a of r.alternativas) assert.ok(!/[−-]\s*\d/.test(a.texto), `rapidez/${s}: ${a.texto}`);
  }
});
