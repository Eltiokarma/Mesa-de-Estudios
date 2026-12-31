// La química de «El huevo de Milagros»: las cuentas de la pizarra son las del simulador.
const test = require('node:test'), assert = require('node:assert'), L = require('./leccion-huevo.js'), M = require('../../plantillas/limitante-particulas/motor.js'), D = L.datos;
test('quién se acaba primero y qué sobra, en los dos frascos', () => {
  const r = M.reaccion({ reactivos: [[1, 'CaCO3'], [2, 'CH3COOH']], productos: [[1, 'Ca(CH3COO)2'], [1, 'H2O'], [1, 'CO2']] }), con = a => M.porParticulas(r, { CaCO3: D.C1, CH3COOH: a }), a = con(D.A1), b = con(D.A2);
  assert.equal(D.PIDE, 2); assert.equal(a.limitantes.join(), 'CH3COOH'); assert.equal(a.sobran.CaCO3, D.C1 - D.N1); assert.equal(b.limitantes.join(), 'CaCO3'); assert.equal(b.sobran.CH3COOH, D.A2 - D.PIDE * D.N2);
});
