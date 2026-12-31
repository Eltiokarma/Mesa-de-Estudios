// De lejos: el compañero queda al costado, es diestro y lo que mueve la pizarra es su mano (docs/pizarra-viva.md).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const P = require('./personaje.js'), M = require('./pizarra-magica.js'), L = require('../app/pizarra/leccion-rampa.js'), F = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/personajes/tilo.json'), 'utf8'));
const B = [-1.18, .22], arma = (vista, quieto) => { const pl = M.PLANO[vista], a = P.actor(F, { quieto, semilla: 8 }), d = M.director(a, L.def, { mundo: (x, y, z) => [(B[0] + x / 100) / pl.tam, (B[1] + y / 100) / pl.tam, z / pl.tam], alumno: () => [.2, 1.1, 4], quieto: () => quieto, vista: () => vista }); d.ponte(0, false, true); a.asentar(1); return { a, d, pl }; };
const S0 = () => ({ V: Object.assign({}, L.def.inicio), u: Object.fromEntries(L.def.hay.map(i => [i, 1])) });
const corre = ({ a, d }, id, S, ve) => { const p = d.frase({ id, dur: 0, sub: '', mudo: true }, L.frases[id].map(q => Object.assign({}, q, { en: undefined, hasta: undefined })), S); for (let t = 0; t < p.dur + .3; t += .03) { const e = d.en(t); a.paso(.03); ve(e, t, p); } return p.S1; };

test('la zona pedida entra entera en la parte libre de la pizarra', () => { for (const v of ['pc', 'cel']) { const R = M.PLANO[v].R; for (const c of ['todo', [4, 0, 134, 72], [146, 24, 233, 88]]) { const w = M.ventana(c, v), z = M.zona(c, v), a = M.enTabla(w, z[0], z[1]), b = M.enTabla(w, z[2], z[3]); assert.ok(a[0] > R[0] - .1 && a[1] > R[1] - .1 && b[0] < R[2] + .1 && b[1] < R[3] + .1, `${v} ${c}`); } } });
for (const quieto of [false, true]) test(`escribe con la derecha, mueve con la izquierda y no se pone delante${quieto ? ', con movimiento reducido' : ''}`, () => {
  const o = arma('pc', quieto), { a, d, pl } = o; let S = S0(), der = 0, izq = 0, antes = null;
  for (const id of ['k1', 'k2', 'k3', 'l1']) S = corre(o, id, S, (e, t, p) => {
    const p0 = e.activa; if (p0 && p0.util === 'plumon' && !quieto) { assert.ok(d.util.I, `${id}: escribe sin la derecha`); der++; } if (p0 && p0.util !== 'plumon' && p0.haz !== 'corre' && !quieto) { assert.ok(d.util.D, `${id}: mueve sin la izquierda`); izq++; }
    const w = JSON.stringify(M.cuadro(p, t, 'pc', quieto)); if (antes && antes !== w && !quieto) assert.ok(d.util.D, `${id}: la pizarra se corre sola en ${t.toFixed(2)}`); antes = w;
    const x = a.lugar.x * pl.tam * 100 - B[0] * 100; assert.ok(x > 246, `${id}: se mete delante, ${x.toFixed()}`); assert.equal(a.volando, false);
  }); if (!quieto) assert.ok(der > 40 && izq > 20);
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
      const r = e.activa; if (r && r.haz === 'cuenta') { assert.ok(o.d.util.D && !o.d.util.I, `${id}: cuenta sin la izquierda`); const n = e.S.V[r.a.va]; if (id === 'c1' && r.a.va === 'aH' && e.S.u.nHa && n !== sube[sube.length - 1]) sube.push(n); }
      if (r && r.haz === 'enfrenta' && e.u > .55 && e.u < .62) { const m = o.a.info.mano; alto[r.a.dif] = m.D[1] - m.I[1]; assert.ok(o.d.util.P); }
      const x = o.a.lugar.x * o.pl.tam * 100 - B[0] * 100; assert.ok(x > o.pl.cerca - 7, `${id}: se mete delante, ${x.toFixed()}`); void p; });
    assert.deepEqual(sube, [1, 2]); assert.ok(alto[1] > .04, `con 2 y 1, la mano de «antes» baja: ${alto[1]}`); assert.ok(Math.abs(alto[0]) < .02, `con 2 y 2 quedan parejas: ${alto[0]}`); assert.equal(S.V.dO, 2); }
});
test('la cuenta sale igual si se salta a la mitad o se repite', () => { const D = AG.def, S = { V: Object.assign({}, D.inicio), u: {}, c: D.mira }, p = V.planear(D, S, G.c1, AG.frases.c1, { vista: 'pc' }), r = p.l[0], a = V.en(p, r.t0 + (r.t1 - r.t0) * .6), b = V.en(p, r.t0 + (r.t1 - r.t0) * .6); assert.deepEqual(a.S, b.S); assert.equal(a.S.V.aH, 1); assert.equal(p.S1.V.aH, 2); });
