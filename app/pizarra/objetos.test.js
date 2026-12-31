// Lo que sale de la pizarra: en cada momento de cada lección, y por cualquier camino, se arma sin errores, cabe en la pizarra y no se queda tapando la hoja siguiente.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), P = require('./indice.js'), V = require('../../nucleo/pizarra-viva.js'), M = require('../../nucleo/pizarra-magica.js'), O = require('./objetos.js');
const T = new Function(fs.readFileSync(path.join(__dirname, '../vendor/three/three-mesa.min.js'), 'utf8') + ';return THREE;')(), LEC = P.LISTA.filter(q => q.mas.includes('objetos')).map(q => require(`./leccion-${q.id}.js`)), PIZ = [-1.18, .7, 2.36, 1.28];
function camino(L, n) { const G = Object.fromEntries(L.guion.map(f => [f.id, f])), l = []; let s = { V: Object.assign({}, L.def.inicio), u: Object.fromEntries(L.def.hay.map(i => [i, 1])), c: L.def.mira }; for (const q of L.pasos.pasos) for (const id of [...(q.d || []), ...(q.op ? [q.op + q.ops[n % q.ops.length][0]] : []), ...(q.luego || [])]) { s = V.planear(L.def, s, G[id] || { id, dur: 0, palabras: [], boca: '' }, L.frases[id] || [], { vista: 'pc' }).S1; l.push([id, s]); } return l; }
test('hay cuatro lecciones con objetos', () => assert.deepEqual(LEC.map(l => l.id), ['huevo', 'globos', 'farol', 'reloj']));
for (const L of LEC) test(`${L.nombre}: sus objetos`, () => {
  const o = O.abrir(T, { sol: [-1, 2, 2], pizarra: PIZ }), usa = new Set(), mal = []; o.carga(L.def);
  for (let n = 0; n < 4; n++) for (const [id, s] of camino(L, n)) for (const vista of ['pc', 'cel']) {
    for (const [k, v] of Object.entries(s.V)) assert.ok(Number.isFinite(v), `${id}: ${k} no es un número`); const w = M.ventana(s.c, vista), R = M.PLANO[vista].R, k = 236 / (w[2] - w[0]); o.pon(w, R, s.V, 1.3);
    for (const q of o.lista) { if (!q.g.visible) continue; usa.add(q.id); q.g.updateMatrixWorld(true); q.g.traverse(m => { if (m.visible && m.matrixWorld.elements.some(x => !Number.isFinite(x))) mal.push(`${id} ${q.id} no se puede dibujar`); }); const c = q.o.caja(s.V), t = [(c[0] - w[0]) * k, (c[1] - w[1]) * k, (c[2] - w[0]) * k, (c[3] - w[1]) * k]; if (t[0] < R[0] - 9 || t[2] > R[2] + 9 || t[1] < R[1] - 9 || t[3] > R[3] + 9) mal.push(`${id} ${q.id} se sale en ${vista}: ${t.map(x => x.toFixed()).join()}`); } }
  assert.deepEqual([...new Set(mal)], []); assert.deepEqual(Object.keys(L.def.objetos).filter(k => !usa.has(k)), [], 'objetos que nunca salen'); o.cerrar(); assert.equal(o.lista.length, 0);
});
test('sin WebGL se dibujan los mismos objetos', () => {
  const o = O.abrir(T, { sol: [-1, 2, 2], pizarra: PIZ }), L = LEC[2], [, s] = camino(L, 0).find(q => q[0] === 'po04'), cam = new T.PerspectiveCamera(40, 2, .1, 20); cam.position.set(0, 1.3, 4); cam.updateProjectionMatrix(); let im = null; const g = { clearRect() {}, createImageData: (a, b) => ({ width: a, height: b, data: new Uint8ClampedArray(a * b * 4) }), putImageData(q) { im = q; } };
  o.carga(L.def); o.pon(M.ventana(s.c, 'pc'), M.PLANO.pc.R, s.V, 0); o.pintaPlano(g, cam, 240, 120); const lleno = im.data.filter((x, i) => i % 4 === 3 && x > 0).length; assert.ok(lleno > 300, `solo ${lleno} puntos`);
});
