const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), P = require('./indice.js'), cat = JSON.parse(fs.readFileSync(path.join(R, 'app/datos/catalogo.json'), 'utf8'));
const DE = { fisica: 'Tilo', quimica: 'Bruna', aritmetica: 'Luma', algebra: 'Nox', geometria: 'Neri', trigonometria: 'Mara', 'razonamiento-matematico': 'Faro', 'razonamiento-verbal': 'Iris' };
// Los cursos que todavía no están en el catálogo y ya tienen una lección de muestra.
const MUESTRAS = { cebolla: ['biologia', 'Kaira'], comas: ['lenguaje', 'Iris'] };
const lee = f => fs.readFileSync(path.join(R, f), 'utf8');

test('los ocho cursos tienen su lección de pizarra y la da el compañero de ese curso', () => {
  for (const c of cat.cursos) { const l = P.de(c.id); assert.ok(l.length, `${c.id} no tiene lección`); for (const q of l) assert.equal(q.quien, DE[c.id], q.id); }
  assert.equal(new Set(P.LISTA.map(q => q.id)).size, P.LISTA.length);
});

test('cada lección apunta a un tema que existe y todos sus archivos están', () => {
  const us = new Set(cat.cursos.flatMap(c => c.unidades.map(u => u.id)));
  for (const q of P.LISTA) { assert.ok(q.muestra || us.has(q.unidad), `${q.id}: no existe ${q.unidad}`); for (const f of [...P.archivos(q.id), ...P.archivos(q.id, true)]) assert.ok(fs.existsSync(path.join(R, f)), `${q.id}: falta ${f}`); }
  assert.deepEqual(P.archivos('no-existe'), []); assert.equal(P.por('no-existe'), null);
});

test('una lección de muestra es de un curso en preparación, dice quién la da y su tema todavía no existe: no cuenta en el avance', () => {
  const { LISTA } = require('../sala/salones.js'), sitios = LISTA.flatMap(s => s.cursos), us = new Set(cat.cursos.flatMap(c => c.unidades.map(u => u.id))), cursos = new Set(cat.cursos.map(c => c.id));
  assert.deepEqual(P.LISTA.filter(q => q.muestra).map(q => q.id).sort(), Object.keys(MUESTRAS).sort());
  for (const [id, [curso, quien]] of Object.entries(MUESTRAS)) { const q = P.por(id); assert.equal(q.curso, curso); assert.equal(q.quien, quien); assert.ok(!cursos.has(curso), `${curso} ya está en el catálogo: dale su tema a la lección`); assert.ok(!us.has(q.unidad), id); assert.ok(q.pregunta.length > 10, id); assert.ok(sitios.includes(curso), curso); }
});

test('la lección que pasa en un mundo baja lo suyo y nada más: en la pizarra no se piden los mundos, ni al revés', () => {
  for (const q of P.LISTA) { const m = P.archivos(q.id, true), z = P.archivos(q.id); if (q.mundo) { assert.ok(m.includes(`/app/mundos/${q.id}.js`), q.id); assert.ok(!m.some(f => /lector|escenario/.test(f)), q.id); } if (!q.sinPizarra) assert.ok(!z.some(f => f.includes('mundos/')), q.id); }
});

test('la lista de voces solo nombra lecciones y archivos que existen: sin entrada, la lección va con subtítulos', () => {
  const v = JSON.parse(lee('app/pizarra/voz/voces.json'));
  for (const [id, f] of Object.entries(v)) { assert.ok(P.por(id), id); assert.ok(fs.existsSync(path.join(R, 'app/pizarra/voz', f)), f); }
  for (const q of P.LISTA) assert.equal(P.voz(q.id), v[q.id] ? `/app/pizarra/voz/${v[q.id]}` : null);
});

test('si la lista de voces no llega, la lección se abre igual', async () => {
  const f = globalThis.fetch, pedidos = []; globalThis.fetch = () => Promise.reject(new Error('sin red'));
  try { await P.traer('agua', u => { pedidos.push(u); return Promise.resolve(); }); } finally { globalThis.fetch = f; }
  assert.deepEqual(pedidos, P.archivos('agua')); assert.equal(P.voz('agua'), null);
});

test('el salón carga solo el índice: el lector, el 3D y las lecciones llegan al abrir una', () => {
  const sala = /\n  sala: \[(.*?)\]/.exec(lee('app/app.js'))[1]; assert.ok(sala.includes('/app/pizarra/indice.js'));
  assert.ok(!/pizarra\/(lector|escenario|kit|leccion|guion)/.test(sala + lee('app/index.html')));
  assert.ok(lee('app/sw.js').includes('indice.js'));
});

test('las reglas de estilo de la lección no salen de su caja', () => {
  const css = lee('app/pizarra/pizarra.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  for (const [, sel] of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) for (const s of sel.trim().split(/,(?![^(]*\))/)) if (s.trim() && s.trim()[0] !== '@') assert.match(s, /\.pizarra-l/, `«${s.trim()}» toca toda la app`);
});

test('las que salen de sin-voz con su grabación: cada frase tiene sus tiempos de verdad y el texto es el mismo', () => {
  const con = P.LISTA.filter(q => q.mas.includes('sin-voz') && q.mas.includes(`guion-${q.id}`)).map(q => q.id); assert.deepEqual(con, ['agua', 'angulos', 'letreros']);
  for (const id of con) { const L = require(`./leccion-${id}.js`), G = require(`./guion-${id}.js`); assert.deepEqual(G.map(f => [f.id, f.sub, f.cara]), L.guion.map(f => [f.id, f.sub, f.cara])); G.forEach((f, i) => { assert.equal(L.guion[i].dur, f.dur); assert.equal(f.palabras.length, f.sub.split(' ').length, `${id} ${f.id}`); for (let k = 0; k < f.palabras.length; k++) assert.ok(f.palabras[k][1] < f.palabras[k][2] && f.palabras[k][2] <= f.dur + .01 && (!k || f.palabras[k][1] >= f.palabras[k - 1][1]), `${id} ${f.id} ${f.palabras[k][0]}`); }); }
});
