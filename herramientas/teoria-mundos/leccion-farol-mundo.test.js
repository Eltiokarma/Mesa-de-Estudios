// «El farol de Lucio» fuera de la pizarra: no falta ninguna frase grabada, cada una dice con qué se explica, los números salen de los sólidos y nada se dicta.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), L = require('./leccion-farol-mundo.js'), P = require('./probar-mundo.js')(L, { guion: require('../../app/pizarra/guion-farol.js'), vieja: require('../../app/pizarra/leccion-farol.js'), mundo: 'mundo-faroles.js', archivos: ['leccion-farol-mundo.js', 'mundo-faroles.js', 'solidos-3d.js'] }), { F } = require('../../app/pizarra/cosas-farol.js'), So = require('./solidos-3d.js');
const { TETRA, ICOSA, PIR } = L.D;

P.comunes({ frases: 29, idas: 1 });
test('los números salen de los sólidos y son los de la lección de pizarra', () => {
  const V = require('../../app/pizarra/leccion-farol.js').datos; for (const [a, b] of [[TETRA, V.TETRA], [ICOSA, V.ICOSA], [PIR, V.PIR]]) assert.deepEqual(a, b); for (const k of ['POR', 'VARAS', 'USA', 'MAL']) assert.equal(L.D[k], V[k]);
  for (const S of [F.tetra(1), F.icosa(1), F.piramide(1)]) { assert.ok(S.as.every(a => a.caras.length === 2), 'cada arista es de dos caras'); assert.equal(S.as.length * 2, S.lados); }
  for (const t of [`${TETRA.caras} × 3 = ${TETRA.lados} lados`, `${TETRA.lados} lados ÷ 2 = ${TETRA.aristas} palitos`, `${ICOSA.caras} × 3 = ${ICOSA.lados} lados`, `${ICOSA.lados} ÷ 2 = ${ICOSA.aristas} palitos`, `${ICOSA.aristas} ÷ ${L.D.POR} = ${L.D.USA} varas`, `${ICOSA.lados} ÷ ${L.D.POR} = ${L.D.MAL} varas`, `${L.D.DEMAS} de más`, `12 + 4 = ${PIR.lados} lados`, `${PIR.lados} lados ÷ 2 = ${PIR.aristas} palitos`]) P.letrero(t);
});
test('el alumno pega los lados de dos en dos y siempre se le dice cuántos quedan sueltos', () => { const q = L.PASOS.find(p => p.corta).corta; assert.equal(q.hasta, TETRA.aristas); for (let n = 0; n < q.hasta; n++) assert.ok(q.lee(n).includes(`${TETRA.lados - 2 * n} lados`), q.lee(n)); assert.match(q.lee(q.hasta), /12 lados, 6 palitos/); P.recorre((id, p) => { if (id === 'po07') assert.equal(p.S1.pg, 0, 'le llegan sueltos'); }); });
test('primero se pegan los de la base y después los que suben', () => { for (const [S, b, n] of [[F.tetra(1), 2, 3], [F.piramide(1), 0, 4]]) { const o = So.ordenDe(S, b); assert.equal(new Set(o).size, S.as.length); assert.ok(o.slice(0, n).every(a => S.as[a].caras.includes(b))); assert.ok(o.slice(n).every(a => !S.as[a].caras.includes(b))); } });
test('la respuesta no se adelanta: el número sale recién cuando el alumno contesta', () => { P.recorre((id, p) => { if (id === 'po11') { assert.equal(p.S1.rDu, 1); assert.equal(p.S1.rT30 + p.S1.r30, 0); } if (id === 'po18') { assert.equal(p.S1.rDp, 1); assert.equal(p.S1.rP8 + p.S1.rO8, 0); } }); });
void fs;
