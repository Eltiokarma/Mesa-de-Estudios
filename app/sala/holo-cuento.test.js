// Pruebas de los cuentos y de las escenas propias de cada unidad (docs/holograma.md, «El molde» y «El cuento»).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Holo = require('./holo.js');
const M = require('./holo-taller.js');
const Cuento = require('./holo-cuento.js');
const RAIZ = path.join(__dirname, '..', '..');
const lista = (dir, fin) => { const d = path.join(RAIZ, dir); return fs.readdirSync(d).flatMap(c => fs.readdirSync(path.join(d, c)).filter(f => f.endsWith(fin)).map(f => `${c}/${f.slice(0, -fin.length)}`)); };
const finitos = (x, donde) => { if (typeof x === 'number') assert.ok(Number.isFinite(x), donde); else if (Array.isArray(x)) x.forEach((y, i) => finitos(y, `${donde}[${i}]`)); else if (x && typeof x === 'object') for (const k in x) finitos(x[k], `${donde}.${k}`); };
const cam = Holo.camara('celular', 360, 780, 0.46);
function revisa(es, donde) {
  assert.ok(es.cuerpos.length > 0 && Array.isArray(es.caja), donde); finitos(es, donde); const ks = es.cuerpos.map(c => c.k), dos = ks.filter((k, i) => ks.indexOf(k) !== i); assert.deepEqual(dos, [], `${donde}: claves repetidas`);
  for (const c of es.cuerpos) for (const t of [...(c.txt === undefined ? [] : [c.txt]), ...(c.partes || []).map(p => p.t)]) assert.ok(!/undefined|NaN|null/.test(String(t)), `${donde}: ${c.k} dice «${t}»`);
  // Los objetos con nombre: sin repetir, ninguno vacío, y todos sus cuerpos están en la escena.
  if (es.actos) { const ns = es.actos.map(x => x[0]); assert.equal(new Set(ns).size, ns.length, `${donde}: dos objetos se llaman igual (${ns})`); for (const [n, l] of es.actos) assert.ok(n && l.length && l.every(k => ks.includes(k)), `${donde}: «${n}»`); }
  const r = Holo.encuadrar(cam, es, { w: 336, techo: 88, pie: 4 }); assert.ok(r.esc > 0 && Number.isFinite(r.esc), `${donde}: no se encuadra`);
}

const cuentos = lista('contenido/cuentos', '.guion.js');
test('cada guion tiene su puesta en escena y la unidad los carga', () => {
  assert.ok(cuentos.length >= 6);
  for (const u of cuentos) { assert.ok(fs.existsSync(path.join(RAIZ, `contenido/cuentos/${u}.js`)), u); const t = require(path.join(RAIZ, `contenido/teoria/${u}.js`)); for (const f of [`/contenido/cuentos/${u}.guion.js`, `/contenido/cuentos/${u}.js`]) assert.ok(t.requiere.includes(f), `${u}: falta ${f} en requiere`); }
});
for (const u of cuentos) test(`el cuento de ${u}: cada frase y cada señal dan una escena completa`, () => {
  const g = require(path.join(RAIZ, `contenido/cuentos/${u}.guion.js`)), c = require(path.join(RAIZ, `contenido/cuentos/${u}.js`)), ids = new Set(g.frases.map(f => f.i)); let antes = null, movidas = 0;
  assert.equal(g.unidad, u.replace('/', '.')); for (const k in c.pasos) assert.ok(ids.has(k), `${u}: el paso ${k} no está en el guion`);
  for (const f of g.frases) {
    const zs = Cuento.trozos(f.t), n = (c.pasos[f.i] || []).length; assert.ok(n <= 1 + 5, f.i); assert.ok(!/\[[a-e]\]|⟦|⟧|\(\d\)/.test(zs.map(z => z.texto + z.voz).join('')), `${f.i}: quedan marcas del guion en el texto`);
    for (const z of zs.filter(z => z.marca)) assert.ok(z.voz, `${f.i}: la señal ${z.marca} no tiene texto`);
    for (let k = 0; k <= Math.max(0, n - 1); k++) { const es = c.escena(Cuento.estado(g, c, f.i, k), M); revisa(es, `${f.i} fase ${k}`); if (antes) for (const modo of ['guion', 'fundido']) for (const t of [0, 0.3, 0.8]) finitos(Holo.entre(antes, es.cuerpos, t, modo), `${f.i} ${modo}`); if (!f.m) { if (JSON.stringify(antes) !== JSON.stringify(es.cuerpos)) movidas++; antes = es.cuerpos; } }
    if (f.o) { const r = Cuento.respuestas(g, f); assert.equal(f.o.filter(o => Cuento.opcion(o).si).length, 1, f.i); for (const o of f.o) assert.ok(r.some(y => y.m === Cuento.opcion(o).texto), `${f.i}: la opción «${o}» no tiene respuesta`); }
  }
  assert.ok(movidas >= Cuento.tronco(g).length * 0.9, `${u}: ${movidas} cambios en ${Cuento.tronco(g).length} frases; cada frase debe mover algo`);
});
test('las respuestas no dejan huella: al seguir, la mesa está como la dejó la pregunta', () => {
  for (const u of cuentos) { const g = require(path.join(RAIZ, `contenido/cuentos/${u}.guion.js`)), c = require(path.join(RAIZ, `contenido/cuentos/${u}.js`)); for (const f of g.frases.filter(x => x.o)) { const a = JSON.stringify(Cuento.estado(g, c, f.i)); for (const r of Cuento.respuestas(g, f)) Cuento.estado(g, c, r.i); assert.equal(JSON.stringify(Cuento.estado(g, c, f.i)), a); } }
});

for (const u of lista('contenido/escenas', '.js')) test(`las escenas de ${u}: apuesta, resultado y pasos`, () => {
  const t = require(path.join(RAIZ, `contenido/teoria/${u}.js`)), G = require(path.join(RAIZ, `contenido/escenas/${u}.js`)); assert.ok(t.requiere.includes(`/contenido/escenas/${u}.js`)); global.window = undefined; for (const r of t.requiere) if (!/\.css$/.test(r)) require(path.join(RAIZ, r));
  let n = 0; const mira = (q, donde) => { const es = G(Object.assign({ unidad: u.replace('/', '.'), estado: {}, valores: {} }, q), M); if (es) { n++; revisa(es, donde); } return es; };
  for (const i of t.ideas) {
    const d = (x, m = {}) => ({ pieza: x.pieza || m.pieza || i.pieza, datos: x.datos, estado: x.estado || {} });
    if (i.predice) { const p = i.predice; mira({ idea: i.id, momento: 'predice', ...d(p.dibujo, p) }, `${i.id} predice`); for (const o of p.opciones) { mira({ idea: i.id, momento: 'predice', apuesta: o.id, ...d(p.dibujo, p) }, `${i.id} apuesta ${o.id}`); if (p.revelar) mira({ idea: i.id, momento: 'predice', apuesta: o.id, real: true, ...d(p.revelar, p) }, `${i.id} real ${o.id}`); } }
    if (i.mira) { const van = i.mira.pasos.filter((p, k) => mira({ idea: i.id, momento: 'mira', paso: k, pieza: i.mira.pieza || i.pieza, datos: i.mira.datos, estado: Object.assign({}, i.mira.base, p.estado) }, `${i.id} paso ${k + 1}`));
      if (van.length || i.mira.haz) assert.equal((i.mira.haz || []).length, i.mira.pasos.length - 1, `${i.id}: un botón por cada paso que viene`); }
    if (i.juega && i.juega.controles) { const ini = Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio === undefined && c.opciones ? c.opciones[0].valor : c.inicio])); for (const c of i.juega.controles) for (const v of c.opciones ? c.opciones.map(o => o.valor) : [c.min, c.max]) { const val = Object.assign({}, ini, { [c.id]: v }); let x; try { x = i.juega.dibujo(val); } catch { continue; } if (x && x.datos) mira({ idea: i.id, momento: 'juega', valores: val, arrastres: i.juega.arrastres, controles: i.juega.controles, ...d(x), pieza: x.pieza || i.juega.pieza || i.pieza }, `${i.id} juega ${c.id}=${v}`); } }
  }
  assert.ok(n > 10, `${u}: solo ${n} escenas`);
});

test('cuando ya hirvió toda el agua, la olla queda vacía', () => {
  const t = require(path.join(RAIZ, 'contenido/teoria/quimica/materia-y-energia.js')), G = require(path.join(RAIZ, 'contenido/escenas/quimica/materia-y-energia.js')), j = t.ideas.find(i => i.id === 'calor-sensible-latente').juega;
  const agua = q => G({ unidad: 'quimica.materia-y-energia', idea: 'calor-sensible-latente', momento: 'juega', valores: { q }, estado: {}, ...j.dibujo({ q }) }, M).cuerpos.find(c => c.k === 'ob.a');
  const alto = q => { const c = agua(q); return c ? c.p[c.p.length - 1] : 0; }; assert.ok(alto(0) > alto(320) && alto(320) > alto(500) && alto(500) > 0); assert.equal(alto(640), 0);
});
