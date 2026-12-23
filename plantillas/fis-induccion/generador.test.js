// Pruebas de la práctica «Inducción electromagnética» (fis-induccion, etapa 19): la respuesta de cada tipo, rehecha con
// un oráculo aparte en 400 semillas (fórmulas escritas de nuevo, que solo leen las entradas) y en los casos de
// casos.json; cada distractor con su código, su respaldo y su valor dicho en la explicación; Datos cortos, sin la
// respuesta ni consejos; un color por magnitud (fem naranja, flujo violeta, B turquesa, θ carmín); seis ideas con
// tres niveles; el papel al día; sin texto roto.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const G = require('./generador.js');
const P = require('../../nucleo/predicciones.js');
const Kit = require('../../nucleo/kit/kit.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const U = 'fisica.induccion-electromagnetica';
const plano = x => Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? x.t || '' : String(x ?? '');

// Oráculo: cada respuesta desde las entradas, con fórmulas escritas aquí. Lenz: el campo de la espira va contra el
// cambio; visto desde la pantalla, un campo propio que entra gira en sentido horario.
const cos = g => ({ 0: 1, 37: 4 / 5, 53: 3 / 5, 60: 1 / 2, 90: 0, 120: -1 / 2, 127: -3 / 5, 143: -4 / 5, 180: -1 })[g];
function sentido(campo, sube) { const propio = sube ? (campo === 'entra' ? 'sale' : 'entra') : campo; return propio === 'entra' ? 'horario' : 'antihorario'; }
function oraculo(d) {
  switch (d.tipo) {
    case 'flujo': return d.B * (d.cm * 1e-4) * cos(d.th);
    case 'flujo-plano': return d.B * d.A * cos(90 - d.al);
    case 'flujo-cambio': return d.B * d.A * Math.abs(cos(d.t1) - cos(d.t0));
    case 'fem-media': return d.N * Math.abs(d.F1 - d.F0) / d.dt;
    case 'fem-campo': return d.N * (d.B1 - d.B0) * d.cm * 1e-4 / (d.ms * 1e-3);
    case 'fem-corriente': return d.N * d.dF / d.dt / d.R;
    case 'sentido-campo': return sentido(d.campo, d.cambio === 'sube');
    case 'region': return sentido(d.campo, d.lugar === 'entra');
    case 'iman': return d.mueve === 'acerca' ? 'repele' : 'atrae';
    case 'barra-fem': return d.B * d.cm / 100 * d.v;
    case 'barra-corriente': return d.B * d.cm / 100 * d.v / d.R;
    case 'barra-fuerza': { const l = d.cm / 100; return d.B * l * (d.B * l * d.v / d.R); }
    case 'eficaz': return d.X;
    case 'pico': return d.N * d.B * d.A * 2 * 3.14 * d.fr;
    case 'corriente-eficaz': return d.X / d.R;
    case 'trafo-voltaje': return d.Vp * d.ns / d.np;
    case 'trafo-corriente': return d.Ip * d.np / d.ns;
    case 'trafo-vueltas': return d.ns;
  }
  throw new Error(`sin oráculo: ${d.tipo}`);
}
const cerca = (a, b) => (typeof a === 'string' || typeof b === 'string' ? a === b : Math.abs(a - b) <= 1e-9 * Math.max(1e-300, Math.abs(b)));

probarGenerador(G, { semillas: 400, recalcular: p => oraculo(p._datos), igual: cerca });
probarFugas(G, { semillas: 2000 });

test('fis-induccion: carga en el navegador (UMD), sin el motor de otra plantilla', () => {
  const c = { self: null }; c.self = c; vm.createContext(c);
  for (const f of ['nucleo/azar.js', 'nucleo/predicciones.js', 'plantillas/fis-induccion/generador.js'])
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../..', f), 'utf8'), c, { filename: f });
  for (const tipo of G.TIPOS) assert.deepEqual(JSON.parse(JSON.stringify(c.Generadores['fis-induccion'].generar(17, { tipo }))), G.generar(17, { tipo }));
});

test('fis-induccion: las seis ideas de la teoría, tres niveles cada una, y filtros por idea', () => {
  const teoria = require('../../contenido/teoria/fisica/induccion-electromagnetica.js');
  assert.deepEqual(Object.keys(G.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const idea of Object.keys(G.TIPOS_POR_IDEA)) {
    assert.deepEqual(G.TIPOS_POR_IDEA[idea].map(t => G.NIVEL[t]), [1, 2, 3]);
    const vistos = new Set();
    for (let s = 0; s < 150; s++) { const p = G.generar(s, { idea, unidad: U }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...G.TIPOS_POR_IDEA[idea]].sort());
  }
  assert.throws(() => G.generar(1, { unidad: 'fisica.magnetismo' }), /unidad incompatible/);
  assert.throws(() => G.generar(1, { idea: 'no-existe' }), /idea desconocida/);
  assert.throws(() => G.generar(1, { idea: 'flujo', tipo: 'pico' }), /incompatibles/);
});

test('fis-induccion: los casos de casos.json, con su oráculo', () => {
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

test('fis-induccion: 400 semillas por tipo: Datos cortos y sin la respuesta, errores trazables, colores, nada crudo', () => {
  const COLOR = { e: 'o', Phi: 'f', B: 'i', th: 'h' };
  for (const tipo of G.TIPOS) for (let s = 0; s < 400; s++) {
    const p = G.generar(s, { tipo }), et = `${tipo}/${s}`, correcta = p.alternativas.find(a => a.correcta), texto = G.TEXTO.includes(tipo);
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `${et}: cantidad de Datos`);
    for (const d of p.datos) {
      assert.equal(typeof d, 'string');
      assert.ok(Kit.palabras(d) <= 22, `${et}: ${Kit.palabras(d)} palabras: ${d}`);
      assert.ok(!/^(Recuerda|Ojo|Debes|Primero|Conviene|No olvides|Cuidado|Fíjate)/i.test(d), `${et}: consejo`);
      if (!texto) {
        const r = correcta.texto.replace(/^≈ /, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        assert.ok(!new RegExp(`(?<![\\d,])${r}(?![²\\d])`).test(d), `${et}: los Datos escriben la respuesta`);
      } else assert.ok(!new RegExp(`\\b${correcta.texto}\\b`).test(d), `${et}: los Datos dicen la respuesta`);
    }
    for (const [k, v] of Object.entries(p.variables)) assert.equal(v.color, COLOR[k], `${et}: color de ${k}`);
    const t = plano([p.enunciado, p.pregunta, p.solucion, p.datos, p.alternativas.map(a => [a.texto, a.error && a.error.explicacion])]);
    assert.ok(!/NaN|undefined|Infinity|\[object|− −|\+ −|\^/.test(t), `${et}: «${t.slice(0, 80)}»`);
    for (const a of p.alternativas.filter(a => !a.correcta)) {
      assert.match(a.error.id, /^(MG10|U2|IM-\d+|[A-Z]{2}-[A-Z-]+)$/);
      assert.equal(a.error.respaldo, /^(U2|MG10)$/.test(a.error.id) ? 'documentado' : 'hipotesis', `${et}: respaldo de ${a.error.id}`);
      assert.ok(fs.existsSync(path.join(__dirname, '../..', a.error.fuente)), a.error.fuente);
      if (texto) continue;
      assert.ok(a.error.explicacion.endsWith(`Así sale ${a.texto}.`), `${et}: la explicación no dice su valor`);
      assert.ok(P.enEscala(a.valor, p.respuesta.valor, a.error.id), `${et}: ${a.texto} fuera de escala`);
      assert.ok(Math.abs(a.valor - p.respuesta.valor) > 0.02 * Math.abs(p.respuesta.valor), `${et}: ${a.texto} a menos del 2 %`);
    }
    // Lo que se escribe sin «≈» es exacto.
    if (!texto) for (const a of p.alternativas) if (!/^≈/.test(a.texto)) {
      const x = +a.texto.replace(/\s(?=\d{3})/g, '').replace('−', '-').replace(',', '.').match(/^-?[\d.]+/)[0];
      assert.ok(Math.abs(x - a.valor) <= 1e-9 * Math.abs(a.valor), `${et}: «${a.texto}» no es ${a.valor}`);
    }
    for (const k of Object.keys(p._datos)) assert.ok(!/respuesta|correcta|errores|resultado/i.test(k), `${et}: resultado en las entradas`);
  }
});

test('fis-induccion: el papel está al día y cubre las seis ideas', () => {
  const papel = JSON.parse(fs.readFileSync(path.join(__dirname, 'papel.json'), 'utf8'));
  assert.deepEqual(papel, require('../../herramientas/papel-generador.js').armar(G.id));
  assert.equal(papel.problemas.length, 8);
  assert.equal(new Set(Array.from({ length: 8 }, (_, k) => G.generar(`papel-${k + 1}`)._datos.idea)).size, 6);
  for (const pr of papel.problemas) assert.match(pr.enunciado, / Datos: /);
});
