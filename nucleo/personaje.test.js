// Los compañeros en 3D: malla, huesos, caras, gestos y paso (docs/personajes-3d.md).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const P = require('./personaje.js'), L = require('./personaje-lienzo.js'), { GUION, ACTUACION } = require('./teoria.js'), D = path.join(__dirname, '..', 'app', 'personajes');
const registro = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'app', 'mascotas', 'registro.json'), 'utf8')), IDS = [...new Set(Object.values(registro.cursos))];
const ficha = id => JSON.parse(fs.readFileSync(path.join(D, id + '.json'), 'utf8')), malla = (id, n, f = ficha(id)) => P.abrir(Object.assign({}, f.niveles[n], { colores: f.colores }), new Uint8Array(zlib.gunzipSync(fs.readFileSync(path.join(D, `${id}-${n}.bin`)))));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), F = Object.fromEntries(IDS.map(id => [id, ficha(id)]));
void GUION;

test('hay ocho compañeros, uno por curso, con cuatro mallas dentro del tope', () => {
  assert.equal(IDS.length, 8); let total = 0;
  for (const id of IDS) { const n = F[id].niveles; assert.equal(n.length, 4, id); [14300, 5100, 2100, 780].forEach((t, k) => assert.ok(n[k].i / 3 <= t, `${id} nivel ${k}: ${n[k].i / 3}`)); const kb = [0, 1, 2, 3].reduce((s, k) => s + fs.statSync(path.join(D, `${id}-${k}.bin`)).size, 0) / 1024; assert.ok(kb < 170, `${id}: ${kb} KB`); total += kb; }
  assert.ok(total < 1260, 'los ocho, con todo: ' + total);
});
test('cada malla abre bien: índices en rango, pesos completos, huesos que existen', () => {
  for (const id of IDS) for (const k of [0, 1, 2, 3]) { const m = malla(id, k, F[id]); for (const i of m.ix) if (i >= m.n) assert.fail(id + ' índice'); for (let i = 0; i < m.n; i++) { let s = 0; for (let j = 0; j < 4; j++) { s += m.pes[4 * i + j]; if (m.pes[4 * i + j] && m.hue[4 * i + j] >= P.NB) assert.fail(id + ' hueso'); } if (s !== 255) assert.fail(`${id} nivel ${k}: pesos ${s}`); } assert.ok(Math.min(...m.pos.filter((v, i) => i % 3 === 1)) > -.02, id + ' se hunde en el piso'); }
});
test('tiene las poses y expresiones del contrato, y toda actuación de la lección existe', () => {
  for (const p of ['reposo', 'saluda', 'señala', 'espera', 'celebra', 'acompaña', 'ayuda', 'hito']) assert.ok(P.GESTOS[p], p);
  assert.deepEqual(Object.keys(P.EXPRESIONES), ['E0', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9']);
  for (const [m, a] of Object.entries(ACTUACION)) { assert.ok(P.EXPRESIONES[a.expresion], m); assert.ok(P.GESTOS[a.pose], m); }
  for (const id of IDS) assert.ok(F[id].gestos.propio, id + ' tiene su gesto propio');
});
test('ninguna cara regaña: el lado de adentro de la ceja nunca baja del reposo', () => { for (const [n, e] of Object.entries(P.EXPRESIONES)) for (const k of ['gI', 'gD']) assert.ok((e[k] || 0) >= -4, n + ' ' + k); for (const id of IDS) for (const e of Object.values(F[id].expresiones || {})) for (const k of ['gI', 'gD']) assert.ok((e[k] || 0) >= -4, id); });

const huesos = (E, id) => { const I = E.info, J = F[id].j, r = {}; for (const l of ['I', 'D']) { r['pierna' + l] = dist(I['rod' + l], I['pie' + l]) - dist(J['can' + l], J['pie' + l]); } return r; };
test('nada se estira: piernas y brazos conservan su largo en todas las poses', () => {
  for (const id of IDS) for (const g of [...Object.keys(P.GESTOS), 'propio']) { const a = P.actor(F[id], { semilla: 5 }); a.asentar(.6); a.gesto(g); for (let t = 0; t < 2; t += .033) { a.paso(.033); for (const [n, d] of Object.entries(huesos(a, id))) assert.ok(Math.abs(d) < .004, `${id} ${g} ${n} ${d}`); const b = dist(a.info.hombro.D, a.info.mano.D), J = F[id].j, mx = dist(J.braD, J.antD) + dist(J.antD, J.manD); assert.ok(b <= mx + 1e-3, `${id} ${g} brazo`); } }
});
// Una lección puede mover dos cosas a la vez: los dos brazos señalan, se abren y se cruzan, y ninguna arista de la piel se estira de más.
test('con los dos brazos en acción la piel no se rompe', () => {
  const POSES = { señalan: [.55, .5, .6], abiertos: [.93, .25, .25], arriba: [.3, .92, .2], abajo: [.5, -.6, .6], cruzados: [-.35, .05, .85] };
  for (const id of IDS) { const m = malla(id, 0, F[id]); for (const [n, [x, y, z]] of Object.entries(POSES)) { const a = P.actor(Object.assign({}, F[id], { gestos: Object.assign({}, F[id].gestos, { dos: [[0, { aDx: x, aDy: y, aDz: z, aIx: -x, aIy: y, aIz: z, dD: 1, dI: 1 }]] }) }), { semilla: 5 }); a.asentar(.6); a.gesto('dos', { sostiene: true }); a.asentar(.8); const q = L.mover(m, a).P; let peor = 0;
    for (let t = 0; t < m.m; t += 3) for (let k = 0; k < 3; k++) { const i = m.ix[t + k], j = m.ix[t + (k + 1) % 3]; if (m.boca[i] || m.boca[j]) continue; peor = Math.max(peor, Math.hypot(q[3 * i] - q[3 * j], q[3 * i + 1] - q[3 * j + 1], q[3 * i + 2] - q[3 * j + 2]) - Math.hypot(m.pos[3 * i] - m.pos[3 * j], m.pos[3 * i + 1] - m.pos[3 * j + 1], m.pos[3 * i + 2] - m.pos[3 * j + 2])); } assert.ok(peor < .02, `${id}, brazos ${n}: una arista crece ${(peor * 100).toFixed(1)} cm`); } }
});
test('todo gesto termina y vuelve al reposo; «espera», «señala», «acompaña» y «ayuda» se sostienen', () => {
  for (const id of IDS) for (const g of ['saluda', 'celebra', 'hito', 'propio', 'asiente']) { const a = P.actor(F[id], { semilla: 5 }); a.asentar(1); const p0 = a.pose; a.gesto(g); for (let t = 0; t < 6.5; t += .033) a.paso(.033); const p1 = a.pose; for (const k of ['aDx', 'aDy', 'aDz', 'aIy', 'pi', 'cy']) assert.ok(Math.abs(p1[k] - p0[k]) < (k[0] === 'p' ? 1.5 : .12), `${id} ${g} ${k}: ${p0[k]} → ${p1[k]}`); }
  const a = P.actor(F.tilo, { semilla: 5 }); a.gesto('señala'); a.asentar(3); assert.ok(a.pose.aDx > .7, 'sigue señalando');
});
test('camina sin patinar: el pie apoyado no se mueve, la cadera no se desploma y llega a donde iba', () => {
  for (const id of IDS) for (const dt of [.0167, .045]) {
    const a = P.actor(F[id], { semilla: 3 }), J = F[id].j; a.poner(-.6, 0, 0); a.asentar(.6); const alto = a.info.cabeza[7] + J.cabeza[1]; let llego = false; a.andar([[.6, .1]], { giro: 0, al: () => { llego = true; } });
    const antes = {}; let baja = 0; for (let t = 0; t < 9 && !llego; t += dt) { a.paso(dt); const l = a.lugar, C = Math.cos(l.g), S = Math.sin(l.g);
      for (const q of ['I', 'D']) { const p = a.info['pie' + q], x = l.x + p[0] * C + p[2] * S, z = l.z - p[0] * S + p[2] * C, planta = p[1] < J.pieI[1] + .002; if (planta && antes[q] && antes[q].planta) assert.ok(Math.hypot(x - antes[q].x, z - antes[q].z) < .012, `${id} dt ${dt}: patina ${Math.hypot(x - antes[q].x, z - antes[q].z)}`); antes[q] = { x, z, planta }; }
      const c = a.info.cabeza, y = c[4] * J.cabeza[0] + c[5] * J.cabeza[1] + c[6] * J.cabeza[2] + c[7]; baja = Math.max(baja, J.cabeza[1] - y); }
    void alto; assert.ok(llego, id + ' no llegó'); assert.ok(baja < .085, `${id}: se agacha ${baja.toFixed(3)} m`); assert.ok(Math.hypot(a.lugar.x - .6, a.lugar.z - .1) < .01, id);
  }
});
test('las rodillas doblan hacia adelante', () => { for (const id of IDS) { const a = P.actor(F[id], { semilla: 3 }); a.gesto('hito'); for (let t = 0; t < 1; t += .033) { a.paso(.033); for (const l of ['I', 'D']) { const r = a.info['rod' + l], p = a.info['pie' + l]; assert.ok(r[2] > p[2] - .01, `${id} ${l}`); } } } });
test('con pocos cuadros por segundo no revienta: los resortes siguen en su rango', () => { for (const id of IDS) { const a = P.actor(F[id], { semilla: 2 }); a.mirar([2, 1.6, 1]); a.gesto('saluda'); for (let i = 0; i < 200; i++) { a.paso(.05); const p = a.pose; for (const k of ['ox', 'oy', 'ab', 'bo']) assert.ok(Math.abs(p[k]) < 2.2, `${id} ${k} ${p[k]}`); } } });
test('con movimiento reducido la pose cambia de una vez y nada se mueve solo', () => {
  const a = P.actor(F.tilo, { quieto: true }); a.expresion('E6'); a.gesto('señala'); a.paso(.02); const h = Array.from(a.huesos); for (let i = 0; i < 60; i++) a.paso(.05); assert.deepEqual(Array.from(a.huesos), h); assert.ok(a.pose.aDx > .7); assert.ok(a.asentado);
  a.andar([[1, 1]], { giro: 0 }); assert.equal(a.lugar.x, 1); assert.equal(a.andando, false);
});
test('mira a donde se le pide y señala con el brazo de ese lado', () => { for (const id of IDS) { const a = P.actor(F[id], { semilla: 3 }); a.mirar([1.4, 1, 1.4]); a.asentar(2); assert.ok(a.pose.hg > 20, id + ' gira la cabeza ' + a.pose.hg); assert.equal(a.apunta([1.5, 1, .6]), 'D'); assert.equal(a.apunta([-1.5, 1, .6]), 'I'); a.asentar(2); assert.ok(a.pose.aIx < -.6, id); } });
test('la boca abre con las vocales y cierra con m, b y p', () => { const a = P.actor(F.tilo, { semilla: 3 }); assert.equal(P.SONIDO.length, 8); a.hablar(2); a.asentar(.5); assert.ok(a.pose.bo > .6); a.hablar(0); a.asentar(.5); assert.ok(a.pose.bo < .05); a.hablar(null); });
test('se asienta solo a los pocos segundos: la lección puede dejar de pintar', () => { for (const id of IDS) for (const g of ['saluda', 'celebra', 'hito', 'espera']) { const a = P.actor(F[id], { semilla: 3 }); a.asentar(1); a.gesto(g); let t = 0; do { a.paso(.033); t += .033; } while (!a.asentado && t < 8); assert.ok(t < 5.5, `${id} ${g}: ${t.toFixed(1)} s`); } });
test('el lienzo pinta el cuerpo entero dentro del cuadro de la lección y con fondo transparente', () => {
  for (const id of IDS) { const f = F[id], m = malla(id, 1, f), a = P.actor(f, { quieto: true }); a.paso(.02); const r = L.pintar(m, a, { ojo: [.07 * f.alto, f.alto * .8, 3], a: [.07 * f.alto, f.alto * .645, 0], campo: Math.max(f.alto * 15.6, f.ancho * 24) }, 72, { bordes: 1, giro: .24 }); let n = 0, arriba = 0; for (let i = 0; i < 72 * 72; i++) { if (r.data[4 * i + 3] > 200) { n++; if (i < 72) arriba++; } } assert.ok(n > 1000 && n < 3600, `${id}: ${n} puntos`); assert.equal(arriba, 0, id + ' se corta por arriba'); assert.equal(r.data[3], 0); }
});

test('vuela: se impulsa, llega justo a tiempo, cuelgan las piernas y aterriza de pie', () => {
  const a = P.actor(F.tilo, { semilla: 8 }), corre = s => { for (let i = 0; i < s / .02; i++) a.paso(.02); }; a.asentar(1); const h0 = a.info.hombro.I[1]; a.vuela({ x: .8, y: .5, z: .25, g: -.9, r: .6 }, { dura: 1 }); corre(.12); assert.ok(a.info.hombro.I[1] < h0 - .01, 'primero se agacha'); corre(.94);
  assert.ok(Math.hypot(a.lugar.x - .8, a.lugar.y - .5) < .03, `${a.lugar.x} ${a.lugar.y}`); corre(.6); assert.ok(Math.abs(a.lugar.r - .6) < .06); for (const l of ['I', 'D']) assert.ok(a.info['pie' + l][1] > .3, 'los pies, en el aire'); assert.ok(a.volando);
  a.vuela({ x: -.4 }, { dura: .8 }); let paso = 0, x = a.lugar.x; for (let i = 0; i < 60; i++) { a.paso(.02); paso = Math.max(paso, Math.abs(a.lugar.x - x)); x = a.lugar.x; } assert.ok(paso < .075, `sin saltos: ${paso}`); assert.ok(Math.abs(a.lugar.x + .4) < .01);
  a.vuela(null); corre(2); assert.equal(a.volando, false); assert.ok(Math.abs(a.info.pieI[1] - F.tilo.j.pieI[1]) < .004); assert.ok(Math.abs(a.info.hombro.I[1] - h0) < .03);
});
test('con movimiento reducido, volar es aparecer allá', () => { const a = P.actor(F.tilo, { quieto: true }); a.vuela({ x: .5, y: .4, z: .2, g: 0, r: .3 }, { dura: 1 }); a.paso(.02); assert.deepEqual([a.lugar.x, a.lugar.y, a.lugar.r], [.5, .4, .3]); const h = a.info.hombro.I[1]; a.paso(.5); assert.equal(a.info.hombro.I[1], h); });
test('si empieza un gesto a mitad del paso, el brazo no salta', () => { for (const id of ['tilo', 'bruna', 'neri', 'iris', 'luma', 'mara', 'nox', 'faro']) { const F = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, `../app/personajes/${id}.json`), 'utf8')), a = require('./personaje.js').actor(F, { semilla: 8 }); a.asentar(1); a.andar([[.3, 0]], { frente: true }); let q = null, v = 0; for (let t = 0; t < 1.4; t += .02) { if (Math.abs(t - .5) < .011) a.gesto('abre', { lado: 'D' }); a.paso(.02); const m = a.info.mano.D.slice(); if (q) v = Math.max(v, Math.hypot(...m.map((x, i) => x - q[i])) / .02); q = m; } assert.ok(v < 4.5, `${id}: la mano va a ${v.toFixed(1)} m/s`); } });
