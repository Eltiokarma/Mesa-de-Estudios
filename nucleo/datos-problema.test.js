// Separador de fórmulas del recuadro «Datos» (nucleo/datos-problema.js): qué se esconde en el simulacro y qué no.
const test = require('node:test');
const assert = require('node:assert/strict');
const { partir, esFormula, fijosDe } = require('./datos-problema.js');

test('son fórmulas las igualdades con una variable a la derecha', () => {
  for (const t of ['Torque: τ = F · d', 'm∠BIC = 90° + (m∠A ÷ 2)', 'carga = Z − e⁻', 'ω = 2π/T', 'S = 9k', 'f_s ≤ μ_s · N',
    'Área de un cuadrado: A = lado × lado', 'pH = −log [H⁺]', 'sen(180° − x) = sen x', 'aₙ = a₁rⁿ⁻¹',
    'variación = (ahora − antes) ÷ antes × 100', 'Módulo: A = √(A_x² + A_y²)']) assert.ok(esFormula(t), t);
});

test('no son fórmulas los valores, las convenciones ni los datos del caso', () => {
  for (const t of ['g = 10 m/s² (convención del examen)', 'sen 37° = cos 53° = 3/5', '1 m = 100 cm', '1 vuelta = 2π rad = 360°',
    'Agua: c = 1 cal/(g·°C)', 'Hierro: cₑ = unos 0,11 cal/(g·°C)', 'P_0 ≈ 63 kPa en Juliaca', 'Z del oxígeno = 8', 'E°(Fe²⁺/Fe) = −0,44 V',
    'Potencias: 1,15² = 1,3225', 'Pista 1: Rosa recibió más que Ciro.', 'Rosa dice: «Fue Fito».', 'Mesa redonda de 5 sillas, sin numerar',
    'Experimento 3: [A] = 0,1', 'En todo triángulo, los tres ángulos interiores suman 180°.', 'cuadradito = 90°', 'rayitas iguales = tramos iguales',
    'R = 0,082 atm·L/(mol·K)', 'k = 250 N/m']) assert.ok(!esFormula(t), t);
});

test('partir deja a la vista lo que no es fórmula, en su orden, y el valor que venía pegado a una', () => {
  const r = partir(['Peso: P = m · g, con g = 10 m/s² (convención del examen)', 'Pista 2: Ana no va al final.', 'Fuerza elástica: Fe = k · x', '1 m = 100 cm']);
  assert.deepEqual(r.formulas, ['Peso: P = m · g, con g = 10 m/s² (convención del examen)', 'Fuerza elástica: Fe = k · x']);
  assert.deepEqual(r.visibles, ['g = 10 m/s² (convención del examen)', 'Pista 2: Ana no va al final.', '1 m = 100 cm']);
  assert.deepEqual(partir(undefined), { visibles: [], formulas: [], reglas: [] });
  assert.deepEqual(partir('texto suelto'), { visibles: [], formulas: [], reglas: [] });
});

test('con los renglones fijos del generador, las reglas en palabras y sin cifras van aparte; las pistas, a la vista', () => {
  const generar = s => ({ datos: ['A la izquierda de: no obliga a ir pegados.', 'Fila de 5 puestos.', `Pista 1: ${s} no va al final.`, 'g = 10 m/s²'] });
  const fijos = fijosDe(generar, {}, 6);
  const r = partir(generar('mío').datos, fijos);
  assert.deepEqual(r.reglas, ['A la izquierda de: no obliga a ir pegados.']);
  assert.deepEqual(r.visibles, ['Fila de 5 puestos.', 'Pista 1: mío no va al final.', 'g = 10 m/s²']);
});

// En los generadores reales: ningún renglón con cifras o con una pista termina plegado o escondido sin ser fórmula.
test('en una muestra de generadores, lo que se esconde en el simulacro son solo igualdades', () => {
  for (const id of ['fis-estatica', 'rm-ordenamiento', 'rm-verdades', 'particulas-nucleo', 'geo-triangulos', 'cinetica-practica']) {
    const g = require(`../plantillas/${id}/generador.js`);
    for (let i = 0; i < 40; i++) {
      const p = g.generar(`dp-${i}`);
      const r = partir(p.datos);
      for (const f of r.formulas) assert.match(f, /[=≈≤≥<>∝]/, `${id}: ${f}`);
      for (const d of Array.isArray(p.datos) ? p.datos : []) if (/^Pista \d|dice: «/.test(d)) assert.ok(r.visibles.includes(d), `${id}: ${d}`);
    }
  }
});

// Revisión del 23 dic: de 849 fórmulas distintas, dos clases escondían un dato que el enunciado no trae.
test('un dato del caso con forma de fórmula queda a la vista', () => {
  const r = partir(['Presión fija: Q = n · cp · ΔT; helio: cp = 5/2 · R', 'R = 8,31 J/(mol·K); con kPa y litros, P · V sale en joules']);
  assert.deepEqual(r.formulas, ['Presión fija: Q = n · cp · ΔT; helio: cp = 5/2 · R']);
  assert.ok(r.visibles.includes('helio: cp = 5/2 · R'));
  assert.ok(r.visibles.includes('R = 8,31 J/(mol·K); con kPa y litros, P · V sale en joules'));
  assert.deepEqual(partir(['Primer orden: t₁/₂ = 0,693 / k']).visibles, ['Primer orden: t₁/₂ = 0,693 / k']);
  assert.ok(esFormula('Lectura: T_F = 1,8 · T_C + 32'));
});
