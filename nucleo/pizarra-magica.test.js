// De lejos: el compañero queda al costado, es diestro y lo que mueve la pizarra es su mano (docs/pizarra-viva.md).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const P = require('./personaje.js'), M = require('./pizarra-magica.js'), L = require('../app/pizarra/leccion-rampa.js'), F = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/personajes/tilo.json'), 'utf8'));
const B = [-1.18, .22], arma = (vista, quieto) => { const pl = M.PLANO[vista], a = P.actor(F, { quieto, semilla: 8 }), d = M.director(a, L.def, { mundo: (x, y, z) => [(B[0] + x / 100) / pl.tam, (B[1] + y / 100) / pl.tam, z / pl.tam], alumno: () => [.2, 1.1, 4], quieto: () => quieto, vista: () => vista }); d.ponte(0, false, true); a.asentar(1); return { a, d, pl }; };
const S0 = () => ({ V: Object.assign({}, L.def.inicio), u: Object.fromEntries(L.def.hay.map(i => [i, 1])) });
const corre = ({ a, d }, id, S, ve) => { const p = d.frase({ id, dur: 0, sub: '', mudo: true }, L.frases[id].map(q => Object.assign({}, q, { en: undefined, hasta: undefined })), S); for (let t = 0; t < p.dur + .3; t += .03) { const e = d.en(t); a.paso(.03); ve(e, t, p); } return p.S1; };

test('la zona pedida entra entera en la parte libre de la pizarra', () => { for (const v of ['pc', 'cel']) { const R = M.PLANO[v].R; for (const c of ['todo', [4, 0, 134, 72], [146, 24, 233, 88]]) { const w = M.ventana(c, v), z = M.zona(c, v), a = M.enTabla(w, z[0], z[1]), b = M.enTabla(w, z[2], z[3]); assert.ok(a[0] > R[0] - .1 && a[1] > R[1] - .1 && b[0] < R[2] + .1 && b[1] < R[3] + .1, `${v} ${c}`); } } });
for (const quieto of [false, true]) test(`escribe con la derecha, mueve con la mano libre más cercana y no se pone delante${quieto ? ', con movimiento reducido' : ''}`, () => {
  const o = arma('pc', quieto), { a, d, pl } = o; let S = S0(), der = 0, izq = 0, antes = null; const con = {};
  for (const id of ['k1', 'k2', 'k3', 'l1']) S = corre(o, id, S, (e, t, p) => {
    const p0 = e.activa; if (p0 && p0.util === 'plumon' && !quieto) { assert.ok(d.util.I, `${id}: escribe sin la derecha`); der++; } if (p0 && p0.util !== 'plumon' && p0.haz !== 'corre' && !quieto) { assert.ok(d.util.D, `${id}: mueve sin ninguna mano`); izq++; con[d.util.D.m] = (con[d.util.D.m] || 0) + 1; } if (d.util.I && d.util.D) assert.equal(d.util.D.m, 'D', `${id}: la que escribe también mueve`);
    const w = JSON.stringify(M.cuadro(p, t, 'pc', quieto)); if (antes && antes !== w && !quieto) { assert.ok(d.util.D || d.util.I && p.cam.some(c => t > c.t + .7 * c.dura && t < c.t + c.dura + .1), `${id}: la pizarra se corre sola en ${t.toFixed(2)}`); if (d.util.D) con[d.util.D.m] = (con[d.util.D.m] || 0) + 1; } antes = w;
    const x = a.lugar.x * pl.tam * 100 - B[0] * 100; assert.ok(x > 246, `${id}: se mete delante, ${x.toFixed()}`); assert.equal(a.volando, false);
  }); if (!quieto) { assert.ok(der > 40 && izq > 20); assert.ok(con.I > 20 && con.ID > 10, `usa las dos manos: ${JSON.stringify(con)}`); }
});
test('la mano no pega tirones', () => { const o = arma('pc', false); let S = S0(), m = null, v = null, peor = 0; for (const id of ['k1', 'k2', 'k3', 'l1', 'l2', 'l3']) S = corre(o, id, S, () => { for (const l of ['I', 'D']) { const q = o.a.info.mano[l].slice(); m = m || {}; v = v || {}; if (m[l]) { const n = q.map((x, i) => (x - m[l][i]) / .03); if (v[l]) peor = Math.max(peor, Math.hypot(...n.map((x, i) => x - v[l][i])) / .03); v[l] = n; } m[l] = q; } }); assert.ok(peor < 70, `${peor.toFixed()} m/s²`); });

// ---------- Cada uno a su manera: Bruna (docs/pizarra-viva.md) ----------
const AG = require('../app/pizarra/leccion-agua.js'), FB = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/personajes/bruna.json'), 'utf8')), V = require('./pizarra-viva.js');
const bruna = vista => { const pl = M.PLANO[vista], a = P.actor(M.diestra(FB), { quieto: false, semilla: 8 }), d = M.director(a, AG.def, { mundo: (x, y, z) => [(B[0] + x / 100) / pl.tam, (B[1] + y / 100) / pl.tam, z / pl.tam], alumno: () => [.2, 1.1, 4], quieto: () => false, vista: () => vista }); d.ponte(0, false, true); a.asentar(1); return { a, d, pl }; };
// Una balanza desigual, 2 contra 1: no sale en la lección, pero el gesto tiene que saber hacerla.
const PESA = [{ haz: 'enfrenta', a: [37, 12], b: [113, 12], dif: 1, dura: 1.6 }];
const G = Object.fromEntries(AG.guion.map(f => [f.id, f])), MUDA = id => ({ id, dur: 0, palabras: [], boca: '' }), da = (o, id, S, ve) => { const p = o.d.frase(G[id] || MUDA(id), AG.frases[id] || PESA, S); for (let t = 0; t < p.dur + .3; t += .03) { const e = o.d.en(t); o.a.paso(.03); ve(e, t, p); } return p.S1; };
test('Bruna espera con la izquierda en la cintura, porque la derecha lleva el plumón', () => { const { a } = bruna('pc'), i = a.info; assert.ok(Math.abs(i.mano.D[0]) < Math.abs(i.mano.I[0]) - .05, 'la izquierda no está en la cintura'); assert.equal(M.diestra(F), F, 'a Tilo no hay que cambiarlo'); });
test('Bruna cuenta átomo por átomo y enfrenta las palmas como una balanza', () => {
  for (const vista of ['pc', 'cel']) { const o = bruna(vista); let S = { V: Object.assign({}, AG.def.inicio), u: Object.fromEntries(AG.def.hay.map(i => [i, 1])), c: AG.def.mira }; const sube = [], alto = {};
    for (const id of ['a0', 'a2', 'a3', 'a4', 'b1', 'b2', 'a1', '~cuenta', 'c1', 'pesa', 'd0', 'd0b', 'd1', 'd2', 'e1', 'e3', 'e4']) S = da(o, id, S, (e, t, p) => {
      const r = e.activa; if (r && r.haz === 'cuenta') { assert.ok(o.d.util.D && !o.d.util.I, `${id}: cuenta sin la mano libre`); const n = e.S.V[r.a.va]; if (id === 'c1' && r.a.va === 'aH' && e.S.u.nHa && n !== sube[sube.length - 1]) sube.push(n); }
      if (r && r.haz === 'enfrenta' && e.u > .55 && e.u < .62) { const m = o.a.info.mano; alto[r.a.dif] = m.D[1] - m.I[1]; assert.ok(o.d.util.P); }
      const x = o.a.lugar.x * o.pl.tam * 100 - B[0] * 100; assert.ok(x > o.pl.cerca - 7, `${id}: se mete delante, ${x.toFixed()}`); void p; });
    assert.deepEqual(sube, [1, 2]); assert.ok(alto[1] > .04, `con 2 y 1, la mano de «antes» baja: ${alto[1]}`); assert.ok(Math.abs(alto[0]) < .02, `con 2 y 2 quedan parejas: ${alto[0]}`); assert.equal(S.V.dO, 2); }
});
test('la cuenta sale igual si se salta a la mitad o se repite', () => { const D = AG.def, S = { V: Object.assign({}, D.inicio), u: {}, c: D.mira }, p = V.planear(D, S, G.c1, AG.frases.c1, { vista: 'pc' }), r = p.l[0], a = V.en(p, r.t0 + (r.t1 - r.t0) * .6), b = V.en(p, r.t0 + (r.t1 - r.t0) * .6); assert.deepEqual(a.S, b.S); assert.equal(a.S.V.aH, 1); assert.equal(p.S1.V.aH, 2); });

// ---------- Las dos manos: valen para los ocho, en la pizarra y en los mundos 3D (docs/pizarra-viva.md) ----------
const OCHO = ['tilo', 'bruna', 'neri', 'iris', 'mara', 'luma', 'nox', 'faro'].map(n => M.diestra(JSON.parse(fs.readFileSync(path.join(__dirname, `../app/personajes/${n}.json`), 'utf8'))));
const cruza = (a, b, c, d) => { const g = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return g(a, b, c) * g(a, b, d) < 0 && g(c, d, a) * g(c, d, b) < 0; };
const hombros = f => ({ I: f.j.braI, D: f.j.braD }), LEJOS = [-2.4, -1.2, -.7, .7, 1.2, 2.4], ALTO = [.1, .5, .9, 1.4];
test('una cosa la lleva el brazo que le queda más cerca, y la luz no le cruza la cabeza ni el pecho', () => { for (const f of OCHO) for (const x of LEJOS) for (const y of ALTO) { const q = [x, y, 0], { r, b } = M.reparte([q], hombros(f)), l = x < 0 ? 'I' : 'D', m = b[l]; assert.deepEqual(r, [l], `${f.id} ${x} ${y}`); for (let z = 0; z <= 1; z += .05) { const c = M.camino(m, q, z, .7, 'onda'); assert.ok(Math.abs(c[0]) >= Math.abs(m[0]) - .01 && Math.abs(c[0]) > .15, `${f.id} ${x} ${y}: la luz pasa por encima de él`); } } });
test('no cambia de mano por una diferencia chica', () => { const h = hombros(OCHO[2]); assert.deepEqual(M.reparte([[.02, .5, 0]], h, ['I']).r, ['I']); assert.deepEqual(M.reparte([[-.02, .5, 0]], h, ['D']).r, ['D']); });
test('con dos, tres o cuatro cosas trabajan las dos manos, ninguna lleva más de dos y las líneas de una no cruzan las de la otra', () => {
  for (const f of OCHO) for (const n of [2, 3, 4]) for (let k = 0; k < 60; k++) {
    const az = i => { const v = Math.sin((k * 7 + i * 13 + n) * 12.9898) * 43758.5453; return v - Math.floor(v); }, lado = [-1, 1, 0][k % 3], qs = Array.from({ length: n }, (_, i) => [lado ? lado * (.9 + 1.6 * az(i)) : (i % 2 ? 1 : -1) * (.5 + 1.6 * az(i)), .1 + 1.2 * az(i + 9), 0]), { r, b, gira } = M.reparte(qs, hombros(f)), de = l => r.filter(x => x === l).length;
    assert.ok(de('I') && de('D') && de('I') <= 2 && de('D') <= 2, `${f.id} ${n}: ${r}`); assert.equal(gira, lado); qs.forEach((p, i) => qs.forEach((q, j) => { if (r[i] === 'I' && r[j] === 'D') assert.ok(!cruza(b.I, p, b.D, q), `${f.id} ${n}: se cruzan ${JSON.stringify(qs)}`); }));
  }
});
