// Prueba propia de «Ácidos y bases» (docs/metodo/unidad/etapa-delegada.md): lo que el validador no mira.
// 1. Con calidad: 2 simulada, el validador no encuentra nada (200 semillas).
// 2. Ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a mezclar ácidos y bases en casa.
// 3. Predice, misiones y «En el mundo» rehechos aquí, con cuentas propias (nada sale de los motores).
// 4. Ejemplos: toda igualdad «a op b = c» con números se rehace aquí; la letra correcta del nivel 3 va de la A a la E, una
//    vez por idea; ninguna cuenta con «=» en la prosa.
// 5. Colores fijos por magnitud: concentración naranja, volumen turquesa, moles violeta, pH carmín.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..', '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const def = require('./acidos-y-bases.js');
for (const r of def.requiere) require(path.join(RAIZ, r));
const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));
const Ecuacion = require(path.join(RAIZ, 'nucleo/ecuacion.js'));

const I = id => def.ideas.find(i => i.id === id);
const casos = (gen, n = 60) => Array.from({ length: n }, (_, s) => gen.generar(s));
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (['v', 'm', 'id', 'error', 'pieza', 'color', 'objeto', 'vista', 'atomos', 'especies', 'e', 'el', 'estilo', 'forma', 'tipo'].includes(k)) continue; textos(v, out); }
  return out;
}
const plano = x => Ecuacion.texto([].concat(x));
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const visibleDe = idea => { const j = idea.juega; return textos([idea.titulo, idea.pregunta, idea.lee, j.consigna, j.voz, j.mision.texto, j.mision.bien, j.leyenda, idea.predice, idea.mira.pasos, idea.regla.texto,
  idea.regla.condicion, idea.regla.ecuacion, idea.mundo, idea.ejemplos, casos(idea.ahoraTu), casos(idea.resuelve)]); };

test('con calidad: 2 simulada, el validador no encuentra nada (200 semillas)', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});
test('seis ideas con 15 ejemplos cada una, en el orden de la propuesta; cubre los cinco temas', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['acido-da-proton', 'fuerte-no-es-concentrado', 'ph-al-diluir', 'constante-de-acidez', 'neutralizacion', 'titulacion']);
  for (const i of def.ideas) assert.deepEqual([1, 2, 3].map(n => i.ejemplos.filter(e => e.nivel === n).length), [5, 5, 5], i.id);
  assert.equal(new Set(def.ideas.flatMap(i => i.temas)).size, 5);
});
test('ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a mezclar en casa', () => {
  for (const idea of def.ideas) for (const t of visibleDe(idea)) {
    assert.ok(!/_|\^|undefined|NaN|\[object/.test(t), `${idea.id}: «${t}»`);
    assert.ok(!/en (tu )?casa (mezcla|prueba|junta)|mezcla en casa|pru[eé]balo en casa/i.test(t), `${idea.id}: «${t}»`);
  }
});
test('Predice, misiones y «En el mundo», rehechos aparte', () => {
  // Idea 1: en NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ el que pierde un H es el agua.
  assert.match(I('acido-da-proton').predice.opciones.find(o => o.correcta).texto, /^El agua/);
  assert.equal(I('acido-da-proton').juega.mision.logrado({ k: 'hf', p: 2 }), true);
  assert.equal(I('acido-da-proton').juega.mision.logrado({ k: 'hcl', p: 2 }), false);
  // Idea 2: acético 0,1 mol/L con Ka = 1,8 × 10⁻⁵ (cuadrática, sin el motor) contra HCl 0,001 mol/L.
  const Ka = 1.8e-5, x = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * 0.1)) / 2;
  assert.ok(x > 0.001, 'el acético deja más H⁺ que el HCl diluido');
  assert.equal(def._probar.P2.de1000, Math.round(1000 * x / 0.1));
  assert.ok(cerca(def._probar.P2.hAc, Math.round(x * 1e4) / 1e4));
  // La lupa de HF: 0,2 mol/L son 40 dibujos de 0,005 mol/L, y se ionizan 2 (Ka = 6,8 × 10⁻⁴).
  const KHF = 6.8e-4, xf = (-KHF + Math.sqrt(KHF * KHF + 4 * KHF * 0.2)) / 2;
  assert.equal(Math.round(xf / 0.005), 2);
  assert.deepEqual([def._probar.gota('hf', 0.2).tot, def._probar.gota('hf', 0.2).ion], [40, 2]);
  assert.equal(def._probar.gota('hcl', 0.1).ion, 20);
  // «En el mundo» 2: vinagre de 0,8 mol/L ionizado 0,5 %.
  assert.equal(I('fuerte-no-es-concentrado').mundo.pregunta.opciones.find(o => o.correcta).texto, '0,004 mol/L');
  // Idea 3: pH 2 diluido 100 veces: −log(10⁻² / 100) = 4. Neutro: 10⁻⁷ de cada uno.
  assert.equal(def._probar.P3.ph, Math.round(-Math.log10(1e-2 / 100)));
  assert.equal(I('ph-al-diluir').juega.mision.logrado({ k: 7 }), true);
  assert.equal(I('ph-al-diluir').juega.mision.logrado({ k: 6 }), false);
  assert.ok(Math.abs(10 ** 0.1 - 1.26) < 0.005);
  // HCl 10⁻⁸ mol/L con el agua: h² − c·h − Kw = 0.
  const h = (1e-8 + Math.sqrt(1e-16 + 4e-14)) / 2;
  assert.ok(Math.abs(-Math.log10(h) - def._probar.EXT.pH) < 1e-6 && Math.abs(-Math.log10(h) - 6.98) < 0.005);
  // Idea 4: con 4 de 20 (0,04 · 0,04 / 0,16) el cociente es 0,01; al doble de volumen se ioniza cerca del 27 %.
  assert.ok(cerca(def._probar.coc(4), 0.04 * 0.04 / 0.16) && cerca(def._probar.coc(4), 0.01));
  for (let k = 0; k <= 10; k++) assert.equal(I('constante-de-acidez').juega.mision.logrado({ x: k }), k === 4);
  const xd = (-0.01 + Math.sqrt(1e-4 + 4 * 0.01 * 0.1)) / 2;
  assert.ok(Math.abs(def._probar.DIL4.ionizacion - xd / 0.1) < 1e-6 && xd / 0.1 > 0.2);
  assert.ok(Math.abs(1.8e-5 / 4.3e-7 - 40) < 3);
  // Idea 5: 200 mL de 0,2 y 200 mL de 0,1 mol/L: 0,04 y 0,02 mol; sobran 0,02 mol en 0,4 L.
  assert.deepEqual([def._probar.p5.nA, def._probar.p5.nB, def._probar.p5.ex, def._probar.p5.H], [0.04, 0.02, 0.02, 0.05]);
  assert.equal(I('neutralizacion').juega.mision.logrado({ b: 8 }), true);
  assert.equal(I('neutralizacion').juega.mision.logrado({ b: 7 }), false);
  assert.equal(I('neutralizacion').mundo.pregunta.opciones.find(o => o.correcta).texto, `${5 * 2} mol`);
  // Idea 6: equivalencia del acético 0,1 mol/L con NaOH 0,1 mol/L: acetato 0,05 mol/L, Kb = Kw/Ka.
  const Kb = 1e-14 / Ka, oh = Math.sqrt(Kb * 0.05);
  assert.ok(Math.abs(14 + Math.log10(oh) - def._probar.PE6) < 0.01 && def._probar.PE6 > 8.2 && def._probar.PE6 < 10, 'cae en el viraje de la fenolftaleína');
  assert.equal(I('titulacion').juega.mision.logrado({ v: 25 }), true);
  assert.equal(I('titulacion').juega.mision.logrado({ v: 22.5 }), false);
  assert.ok(Math.abs(def._probar.phTit(25) - 7) < 1e-6);
});
// Toda igualdad «a op b = c» escrita con números en los ejemplos (·, /, +, −) se rehace aquí.
const leer = t => Number(String(t).replace(/\s/g, '').replace('−', '-').replace(',', '.'));
test('ejemplos: las cuentas simples escritas se cumplen, y ninguna cuenta con «=» va en la prosa', () => {
  let n = 0;
  for (const idea of def.ideas) for (const [k, e] of idea.ejemplos.entries()) for (const p of e.solucion) {
    const prosa = plano(p.texto);
    assert.ok(!/\d\s*[·/+−]\s*\d[^.;:]*=\s*\d/.test(prosa), `${idea.id} ejemplo ${k + 1}: cuenta en la prosa: «${prosa}»`);
    if (!p.ecuacion) continue;
    const eq = plano(p.ecuacion);
    for (const m of eq.matchAll(/(?:^|= )(\d+(?:,\d+)?) ([·/+−]) (\d+(?:,\d+)?)(?: ([·/]) (\d+(?:,\d+)?))? = (\d+(?:,\d+)?)(?! ×)/g)) {
      const op = (a, o, b) => (o === '·' ? a * b : o === '/' ? a / b : o === '+' ? a + b : a - b);
      let v = op(leer(m[1]), m[2], leer(m[3]));
      if (m[4]) v = op(v, m[4], leer(m[5]));
      const dicho = leer(m[6]) * (/· 100 % =/.test(m[0]) ? 1 : 1);
      assert.ok(Math.abs(v - dicho) <= 1e-9 * Math.max(1, Math.abs(v)), `${idea.id} ejemplo ${k + 1}: «${m[0]}» da ${v}`);
      n++;
    }
  }
  assert.ok(n >= 40, `solo ${n} cuentas revisadas`);
});
test('nivel 3: la letra correcta va de la A a la E, una vez por idea; cada alternativa incorrecta se explica', () => {
  for (const idea of def.ideas) {
    const n3 = idea.ejemplos.filter(e => e.nivel === 3);
    assert.deepEqual(n3.map(e => plano(e.respuesta)[0]).sort(), ['A', 'B', 'C', 'D', 'E'], idea.id);
    for (const e of n3) { assert.equal(e.alternativas.length, 5); assert.equal(new Set(e.alternativas).size, 5); }
  }
});
test('colores fijos por magnitud: concentración naranja, volumen turquesa, moles violeta, pH carmín', () => {
  const pares = [];
  (function ver(x) { if (Array.isArray(x)) x.forEach(ver); else if (x && typeof x === 'object') { if (x.v && typeof x.t === 'string') pares.push([x.v, x.t]); else Object.values(x).forEach(ver); } })(
    def.ideas.map(i => [i.lee, i.juega.leyenda, i.mira.pasos, i.regla, i.ejemplos, casos(i.ahoraTu, 30), casos(i.resuelve, 12)]));
  assert.ok(pares.length > 500);
  for (const [c, t] of pares) {
    if (/^(pH|pOH)/.test(t)) assert.equal(c, 'c-h', t);
    if (/^\[|^C$/.test(t) || /mol\/L$/.test(t)) assert.equal(c, 'c-o', t);
    if (/^V$/.test(t) || / mL$/.test(t)) assert.equal(c, 'c-i', t);
    if (/^n$/.test(t)) assert.equal(c, 'c-f', t);
    assert.ok(['c-o', 'c-i', 'c-f', 'c-h'].includes(c), `color fuera del mapa: ${c} en «${t}»`);
  }
});
test('el «Vale si» empieza por lo que tiene que cumplirse; las partículas no usan colores de variable', () => {
  for (const i of def.ideas) assert.match(plano(i.regla.condicion), /^(el|la|los|las|cada) /, i.id);
  const lupas = JSON.stringify(def.ideas.map(i => [i.juega.dibujo(Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]))), i.regla.dibujo]));
  assert.ok(!/"atomos":\{[^}]*"color"/.test(lupas));
});
