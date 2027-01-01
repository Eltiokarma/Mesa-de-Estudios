// Pruebas del aula: ejes, camino por el pasillo, archivos horneados y peso (docs/aula-plano.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Aula = require('./aula.js'), Salones = require('./salones.js');
const D = path.join(__dirname, 'aula'), plano = JSON.parse(fs.readFileSync(path.join(D, 'plano.json'), 'utf8')), cat = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'datos', 'catalogo.json'), 'utf8'));
const SALAS = Object.keys(plano.salones), del = s => Object.keys(plano.modulos).filter(id => plano.modulos[id].salon === s), ficha = n => JSON.parse(fs.readFileSync(path.join(D, n + '.json'), 'utf8'));
const S = id => plano.modulos[id].sitio, cerca = (a, b, m) => assert.ok(Math.hypot(...a.map((v, i) => v - b[i])) < m, `${a} ≠ ${b}`);

test('cada curso del catálogo tiene un sitio en el aula, y los módulos no se pisan ni salen del salón', () => {
  for (const c of cat.cursos) assert.ok(plano.modulos[c.id], `${c.id} no tiene sitio`); assert.equal(Object.keys(plano.modulos).length, 17);
  const [w, f] = plano.huella, esq = id => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = Aula.alSalon(S(id), [a * w / 2, 0, b * f / 2]); return [p[0], p[2]]; });
  for (const s of SALAS) { const ids = del(s);
  for (const id of ids) for (const [x, z] of esq(id)) { assert.ok(Math.abs(x) <= plano.ancho / 2 + 0.01, `${id} se sale: ${x}`); assert.ok(z < 0 && z > -plano.largo, id); assert.ok(Math.abs(x) > 1.75, `${id} invade el pasillo: ${x.toFixed(2)}`); }
  // Dos rectángulos girados no se tocan si algún eje los separa.
  const separa = (A, B) => [...A.map((p, i) => [p, A[(i + 1) % 4]]), ...B.map((p, i) => [p, B[(i + 1) % 4]])].some(([p, q]) => { const n = [q[1] - p[1], p[0] - q[0]], pr = P => P.map(v => v[0] * n[0] + v[1] * n[1]), a = pr(A), b = pr(B); return Math.max(...a) <= Math.min(...b) || Math.max(...b) <= Math.min(...a); });
  for (let i = 0; i < ids.length; i++) for (let j = 0; j < i; j++) if (!(plano.modulos[ids[i]].con || []).includes(ids[j])) assert.ok(separa(esq(ids[i]), esq(ids[j])), `${ids[i]} pisa a ${ids[j]}`); }
});
test('el frente de cada módulo mira al pasillo y hacia la puerta', () => {
  for (const id of Object.keys(plano.modulos)) { const o = Aula.alSalon(S(id), [0, 0, 0]), f = Aula.alSalon(S(id), [0, 0, 1]); assert.ok(Math.abs(f[0]) < Math.abs(o[0]), id); assert.ok(f[2] > o[2], id); }
});
test('la cámara mira a donde se le pide y gira por el lado corto', () => {
  const a = Aula.mira([0, 1, 0], [0, 1, -5]); assert.equal(a.giro, 0); assert.equal(a.alza, 0);
  assert.ok(Math.abs(Aula.mira([0, 0, 0], [3, 0, 0]).giro - Math.PI / 2) < 1e-9, 'a la derecha, giro positivo');
  assert.ok(Math.abs(Aula.corto(3, -3) - (2 * Math.PI - 3)) < 1e-9);
});
test('caminar de un curso a otro pasa por el pasillo y no cruza ningún módulo ni la mesa', () => {
  for (const s of SALAS) { const [w, f] = plano.huella, ids = del(s), frente = id => Aula.alSalon(S(id), [0, 1.6, 4.7]), casa = [0, 2.1, -0.8], fin = [0, 1.7, -plano.largo + 5];
  const dentro = (id, p) => { const g = S(id)[2] * Math.PI / 180, o = Aula.alSalon(S(id), [0, 0, 0]), x = p[0] - o[0], z = p[2] - o[2]; return Math.abs(x * Math.cos(g) - z * Math.sin(g)) < w / 2 && Math.abs(x * Math.sin(g) + z * Math.cos(g)) < f / 2; };
  const puntos = [casa, fin, ...ids.map(frente)];
  for (const a of puntos) for (const b of puntos) { if (a === b) continue; const c = Aula.camino(a, b, plano); cerca(Aula.enCamino(c, 0), a, 0.02); cerca(Aula.enCamino(c, 1), b, 0.02);
    for (let t = 0; t <= 1; t += 0.02) { const p = Aula.enCamino(c, t); for (const id of ids) assert.ok(!dentro(id, p), `${id} en ${p.map(v => v.toFixed(2))}`); assert.ok(!(Math.abs(p[0]) < 0.95 && Math.abs(p[2] + plano.mesa[1]) < 0.5), `la mesa en ${p.map(v => v.toFixed(2))}`); } } }
});
test('ir de un sitio a otro se nota y no hace esperar: entre medio segundo y poco más de uno', () => { assert.ok(Aula.dura(0) >= 500); for (const l of [1, 5, 12, 60]) assert.ok(Aula.dura(l) <= 1200, `${l} m`); for (const l of [1, 3, 4.5]) assert.ok(l / Aula.dura(l) * 1000 < 4.2, `${l} m a ${(l / Aula.dura(l) * 1000).toFixed(1)} m/s`); assert.ok(Aula.suave(0) === 0 && Aula.suave(1) === 1 && Math.abs(Aula.suave(0.5) - 0.5) < 1e-9); });
test('WASD desplaza y las flechas giran: las dos cosas a la vez, sin mezclarse, y en diagonal no se corre', () => {
  const m = (...k) => Aula.mando(Object.fromEntries(k.map(x => [x, true])));
  assert.deepEqual(m('lizq'), { ade: 0, lado: -1, giro: 0, alza: 0, pide: true }); assert.deepEqual(m('izq'), { ade: 0, lado: 0, giro: -1, alza: 0, pide: true }); assert.equal(m('arr').ade, 0); assert.equal(m('arr').alza, 1);
  const a = m('ade', 'lder', 'der'); assert.equal(a.giro, 1); assert.ok(Math.abs(Math.hypot(a.ade, a.lado) - 1) < 1e-9); assert.equal(m('ade', 'atr').pide, false); assert.equal(m().pide, false);
});
test('caminar de frente contra tu mesa la rodea, y A y D no cambian hacia dónde miras', () => {
  const mesa = 4, largo = 20; let c = { x: 0, z: -mesa + 1, giro: 0 }; for (let i = 0; i < 400; i++) Object.assign(c, Aula.pisar(c, 0.02, 0, largo, mesa));
  assert.ok(c.z < -mesa - 1.15, `se quedó en ${c.z}`); assert.ok(Math.abs(c.x) <= 1.31);
  c = { x: 0, z: -10, giro: 0 }; Object.assign(c, Aula.pisar(c, 0, 0.5, largo, mesa)); assert.deepEqual([c.x, c.z, c.giro], [0.5, -10, 0]);
  c = { x: 0, z: -10, giro: Math.PI / 2 }; Object.assign(c, Aula.pisar(c, 0, 0.5, largo, mesa)); assert.ok(Math.abs(c.x) < 1e-9 && c.z > -10); for (let i = 0; i < 900; i++) Object.assign(c, Aula.pisar(c, 0, 0.1, largo, mesa)); assert.ok(c.z <= -0.6);
});
test('cada personaje tiene su sitio: junto a su módulo, fuera del pasillo y sin tapar el proyector', () => {
  for (const [id, m] of Object.entries(plano.modulos)) { if (!m.personaje) { assert.ok(!cat.cursos.some(c => c.id === id), `${id} ya tiene lecciones y le falta su personaje`); continue; } const [x, y] = m.personaje, p = Aula.alSalon(m.sitio, [plano.proyector[0], 0, -plano.proyector[1]]); assert.ok(Math.abs(x) >= 1.9 && Math.abs(x) < plano.ancho / 2 - 0.4, `${id}: ${x}`); assert.ok(Math.hypot(x - m.sitio[0], y - m.sitio[1]) < 3.2, id); assert.ok(Math.hypot(x - p[0], -y - p[2]) > 0.95, `${id} tapa el proyector`); }
});
test('cada salón entero, con sus cursos de lejos, entra en 80 mil triángulos; el patio, en 20 mil', () => {
  for (const s of SALAS) { let n = 0; for (const id of ['aula', 'mesa']) n += ficha(id).i / 3; for (const id of del(s)) { const f = ficha(id); n += (f.lejos || f).indices / 3; } assert.ok(n < 78000, `${s}: ${n} triángulos sin contar letreros`); }
  assert.ok(ficha('patio').i / 3 < 20000);
});
test('lo horneado está completo y entra en su tope de peso', () => {
  const kb = f => fs.statSync(path.join(D, f)).size / 1024, suma = {};
  for (const n of ['aula', 'mesa', 'patio']) { const f = ficha(n), tam = f.v * 10 + f.i * (f.corto ? 2 : 4), b = fs.readFileSync(path.join(D, n + '.bin')), real = b[0] === 31 && b[1] === 139 ? require('node:zlib').gunzipSync(b).length : b.length; assert.equal(real, tam, n); assert.equal(f.partes.reduce((s, p) => s + p.i, 0), f.i); assert.ok(f.i / 3 < 30000, `${n}: ${f.i / 3} triángulos`); suma[n] = kb(n + '.bin') + kb(n + '.webp'); }
  const primero = suma.aula + suma.mesa + kb('aula-piso.webp') + kb('loseta.webp'), otro = kb('aula-letras.webp') + kb('aula-letras-piso.webp'), patio = suma.patio + kb('patio-piso.webp');
  assert.ok(primero < 1000, `el primer salón pesa ${primero.toFixed(0)} KB`); assert.ok(otro < 330, `la luz del otro salón pesa ${otro.toFixed(0)} KB`); assert.ok(patio < 460, `el patio pesa ${patio.toFixed(0)} KB`);
});
test('los dos salones comparten malla: la luz de cada uno es otra, las medidas no', () => {
  const aula = fs.readFileSync(path.join(__dirname, 'aula.js'), 'utf8'); assert.ok(!fs.existsSync(path.join(D, 'aula-letras.bin')), 'sobra: los salones son gemelos'); assert.match(aula, /gemela/);
});
test('salones.js dice lo mismo que el plano: quién va en cada salón, en qué orden y con quién comparte sitio', () => {
  assert.deepEqual(Salones.LISTA.map(s => s.id), SALAS);
  for (const s of Salones.LISTA) { const p = plano.salones[s.id], filas = []; assert.equal(s.nombre, p.nombre); for (let i = 0; i < 4; i++) filas.push(...(p.orden.o[i] || []), ...(p.orden.e[i] || [])); assert.deepEqual([...s.cursos].sort(), filas.sort(), s.id); assert.deepEqual([...s.cursos].sort(), del(s.id).sort()); }
  for (const s of Salones.LISTA) { const z = id => plano.modulos[id].sitio[1]; for (let i = 1; i < s.cursos.length; i++) assert.ok(z(s.cursos[i]) > z(s.cursos[i - 1]) - 1.5, `${s.cursos[i]} va antes que ${s.cursos[i - 1]}`); }
  for (const [id, m] of Object.entries(plano.modulos)) { assert.deepEqual(Salones.con(id), m.con ? m.con[0] : null, id); assert.ok(/^[0-9a-f]{6}$/.test(Salones.LUZ[id]), id); if (m.con) assert.deepEqual(m.sitio, plano.modulos[m.con[0]].sitio); assert.equal(m.nombre, Salones.NOMBRES[id], id); assert.ok(m.nombre || cat.cursos.some(c => c.id === id), `${id} no tiene nombre`); }
});
test('un curso sin lecciones está a la vista como pendiente y deja de estarlo solo, cuando el catálogo lo trae', () => {
  const p = Salones.pendientes(cat), ids = p.map(c => c.id); assert.equal(ids.length + cat.cursos.length, 17); for (const c of p) { assert.equal(c.pendiente, true); assert.deepEqual(c.unidades, []); const f = ficha(c.id); assert.equal(f.pendiente, true, c.id); assert.deepEqual(f.temas, [], `${c.id} no promete temas que no existen`); }
  const con = { cursos: [...cat.cursos, { id: 'biologia', nombre: 'Biología', unidades: [{ id: 'biologia.x' }] }] }; assert.ok(!Salones.pendientes(con).some(c => c.id === 'biologia')); for (const c of cat.cursos) assert.ok(!ficha(c.id).pendiente, c.id);
});
test('por la puerta se pasa al patio y por el patio a la otra puerta; las paredes paran', () => {
  const L = plano.largo, m = plano.mesa[1], patio = { centro: -plano.entre / 2, abierta: true }; let c = { x: 0, z: -2, giro: Math.PI };
  const anda = (d, l = 0, n = 200, p = patio) => { for (let i = 0; i < n; i++) Object.assign(c, Aula.pisar(c, d, l, L, m, p)); return c; };
  anda(0.05, 0, 200, null); assert.ok(c.z <= -0.6, 'sin el patio cargado la puerta no se abre al vacío');
  anda(0.05); assert.ok(c.z > 1, `sale: ${c.z.toFixed(2)}`); anda(0.05, 0, 900); assert.ok(c.z < 16, 'el patio tiene fin');
  c = { x: 4, z: -2, giro: Math.PI }; anda(0.05); assert.ok(c.z <= -0.5, 'por la pared no se sale'); c = { x: 4, z: 3, giro: 0 }; anda(0.05); assert.ok(c.z >= 0.5, 'por la pared no se entra');
});
