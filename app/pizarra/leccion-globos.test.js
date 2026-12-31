// La química de «Los globos de Nilda»: los pares y las formas de la pizarra son los del simulador de enlaces.
const test = require('node:test'), assert = require('node:assert'), L = require('./leccion-globos.js'), M = require('../../plantillas/enlace/motor.js'), D = L.datos;
test('los pares alrededor de cada átomo central deciden la forma', () => {
  const agua = M.vsepr('H2O'), gas = M.vsepr('CO2'); assert.deepEqual([D.AGUA.atomos + D.AGUA.libres, D.AGUA.libres, agua.geometria], [agua.dominios, agua.m, 'angular']); assert.deepEqual([D.CO2.atomos + D.CO2.libres, D.CO2.libres, gas.geometria], [gas.dominios, gas.m, 'lineal']);
});
