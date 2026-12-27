// De lejos: el compañero queda al costado, es diestro y lo que mueve la pizarra es su mano (docs/pizarra-viva.md).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const P = require('./personaje.js'), M = require('./pizarra-magica.js'), L = require('../herramientas/pizarra-viva/leccion-rampa.js'), F = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/personajes/tilo.json'), 'utf8'));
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
