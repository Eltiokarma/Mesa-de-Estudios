// «La altura del punto que gira» fuera de la pizarra: no falta ninguna frase de Mara, la altura sale del giro, la respuesta no se adelanta y nada se dicta.
const test = require('node:test'), assert = require('node:assert'), L = require('./leccion-onda-mundo.js'), VIEJA = require('../../app/pizarra/leccion-onda.js'), P = require('./probar-mundo.js')(L, { guion: VIEJA.guion, tiempos: require('./guion-onda-voz.js'), vieja: VIEJA, mundo: 'mundo-rueda.js', archivos: ['leccion-onda-mundo.js', 'mundo-rueda.js'] }), V = require('./viaje.js'), M = require('./mundo-rueda.js');
const { A, B, sen, num } = L.D;

P.comunes({ frases: VIEJA.guion.length, idas: 2 });
test('los senos que se escriben son los de verdad', () => { assert.equal(num(sen(30)), '0,5'); assert.equal(num(sen(150)), '0,5'); assert.equal(num(sen(50)), '0,77'); assert.equal(num(sen(130)), '0,77'); assert.equal(num(-.5), '−0,5'); for (let g = 0; g <= 360; g += 10) { assert.ok(Math.abs(sen(g) - sen(180 - g)) < 1e-12); assert.equal(M.num(M.sen(g)), num(sen(g))); } for (const t of ['sen 30° = 0,5', 'sen 150° = 0,5', 'sen 50° ≈ 0,77', 'sen 130° ≈ 0,77']) P.letrero(t); });
test('cada foto se toma en su ángulo', () => { const en = {}; P.recorre((id, p) => { for (const f of ['f1', 'f2', 'f3', 'f4']) for (const a of p.l) if (a.pon && a.pon[f] === 1 && !en[f]) en[f] = Math.round(V.en(p, a.t0).S.th); }); assert.deepEqual(en, { f1: A, f2: 180 - A, f3: B, f4: 180 - B }); });
test('en las preguntas la rueda está quieta y la altura igual no se muestra', () => { P.recorre((id, p) => { if (id === 'aq' || id === 'bq' || id === 'dq') { assert.equal(p.S0.th, p.S1.th, id); assert.equal(p.S1.ni + p.S1.nm + p.S1.rNi, 0, id); } if (id === 'bq') assert.equal(p.S1.r150, 0); if (id === 'dq') assert.equal(p.S1.r130 + p.S1.f4, 0); }); });
test('el alumno gira la rueda y se le dice la verdad', () => {
  const [m, n] = L.PASOS.filter(p => p.mueve).map(p => p.mueve), logra = (q, i) => { const o = []; for (let g = q.min; g <= q.max; g += q.paso) if (q.misiones[i].logro({ th: g })) o.push(g); return o; };
  assert.deepEqual(logra(m, 0), [150]); for (let g = m.min; g <= m.max; g += m.paso) { const t = m.lee({ th: g }), d = sen(g) - .5; assert.ok(Math.abs(d) < 1e-9 ? /misma altura|primera foto\.$/.test(t) : d > 0 ? /más arriba/.test(t) : /más abajo/.test(t), `${g} ${t}`); }
  assert.deepEqual(logra(n, 0), [90]); assert.deepEqual(logra(n, 1), [210, 330]); for (const g of logra(n, 1)) assert.equal(num(sen(g)), '−0,5'); assert.match(n.lee({ th: 180 }), /es 0/); assert.match(n.lee({ th: 270 }), /negativo/);
});
