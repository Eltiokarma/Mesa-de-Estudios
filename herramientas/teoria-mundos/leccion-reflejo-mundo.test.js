// «Cuando el orden se da la vuelta» fuera de la pizarra: no falta ninguna frase de Nox, los números salen de la inecuación, la respuesta no se adelanta y nada se dicta.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), L = require('./leccion-reflejo-mundo.js'), VIEJA = require('../../app/pizarra/leccion-reflejo.js'), P = require('./probar-mundo.js')(L, { guion: VIEJA.guion, tiempos: require('./guion-reflejo-voz.js'), vieja: VIEJA, mundo: 'mundo-muelle.js', archivos: ['leccion-reflejo-mundo.js', 'mundo-muelle.js'] }), V = require('./viaje.js'), M = require('./mundo-muelle.js');
const { I1, I2 } = L.D;

P.comunes({ frases: 32, idas: 1 });
test('los números salen de la inecuación, y dividir en dos pasos da lo mismo que probar número por número', () => {
  assert.equal(I1.medio, 3); assert.equal(I1.borde, -3); assert.equal(I2.medio, 4); assert.equal(I2.borde, -4); for (const I of [I1, I2]) for (let v = -20; v <= 20; v++) assert.equal(I.cumple(v), v > I.borde, `${I.a}x < ${I.b} con ${v}`);
  for (const t of ['÷ 2:  −x < 3', '× (−1):  x > −3', '÷ 3:  −x < 4', '× (−1):  x > −4', '−2 > −5']) P.letrero(t); assert.equal(M.num(-3), '−3');
});
test('cada farol llega a la misma distancia del cero, y el orden se invierte', () => { let fin = null; P.recorre((id, p) => { if (id === 'b1') fin = p.S1; if (id === 'c2') { assert.equal(p.S1.pj, 1); assert.equal(p.S1.ro, I1.borde); assert.equal(p.S1.ry, 1); } if (id === 'e2') assert.equal(p.S1.ro, I2.borde); }); assert.equal(fin.pa, 2); assert.ok(fin.va < fin.vb && -fin.va > -fin.vb); });
test('el primer paso acerca los faroles al cero sin que se crucen', () => { for (const [id, I] of [['c1b', I1], ['e1', I2]]) P.recorre((q, p) => { if (q !== id) return; for (let t = 0; t <= p.dur; t += .1) { const S = V.en(p, t).S; assert.ok(S.va < S.vb && S.va > 0, `${id} ${t}`); assert.equal(S.pj, 0); } assert.equal(p.S1.vb, I.medio); }); });
test('la respuesta no se adelanta: el signo nuevo sale recién después de contestar', () => { P.recorre((id, p) => { if (id === 'aq') assert.equal(p.S1.rInv + p.S1.pa, 0); if (id === 'cq') assert.equal(p.S1.rA3 + p.S1.pj + p.S1.ry, 0); if (id === 'dq') assert.equal(p.S1.rB2 + p.S1.rB3 + p.S1.ry, 0); }); });
test('el alumno pasa los dos faroles y busca el borde, que no cumple', () => {
  const c = L.PASOS.find(p => p.corta).corta, m = L.PASOS.find(p => p.mueve).mueve; assert.equal(c.hasta, L.D.PAR.length); for (let n = 1; n <= c.hasta; n++) assert.ok(c.lee(n).includes(`${L.D.PAR[n - 1]} pasos`), c.lee(n));
  const gana = []; for (let v = m.min; v <= m.max; v += m.paso) { if (m.misiones[0].logro({ pv: v })) gana.push(v); assert.equal(/^Cumple/.test(m.lee({ pv: v })), -2 * v < 6, v); } assert.deepEqual(gana, [-3]);
});
void fs;
