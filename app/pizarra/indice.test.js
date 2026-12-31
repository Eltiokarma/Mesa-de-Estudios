const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), P = require('./indice.js'), cat = JSON.parse(fs.readFileSync(path.join(R, 'app/datos/catalogo.json'), 'utf8'));
const DE = { fisica: 'Tilo', quimica: 'Bruna', aritmetica: 'Luma', algebra: 'Nox', geometria: 'Neri', trigonometria: 'Mara', 'razonamiento-matematico': 'Faro', 'razonamiento-verbal': 'Iris' };
const lee = f => fs.readFileSync(path.join(R, f), 'utf8');

test('los ocho cursos tienen su lección de pizarra y la da el compañero de ese curso', () => {
  for (const c of cat.cursos) { const l = P.de(c.id); assert.ok(l.length, `${c.id} no tiene lección`); for (const q of l) assert.equal(q.quien, DE[c.id], q.id); }
  assert.equal(new Set(P.LISTA.map(q => q.id)).size, P.LISTA.length);
});

test('cada lección apunta a un tema que existe y todos sus archivos están', () => {
  const us = new Set(cat.cursos.flatMap(c => c.unidades.map(u => u.id)));
  for (const q of P.LISTA) { assert.ok(us.has(q.unidad), `${q.id}: no existe ${q.unidad}`); for (const f of P.archivos(q.id)) assert.ok(fs.existsSync(path.join(R, f)), `${q.id}: falta ${f}`); }
  assert.deepEqual(P.archivos('no-existe'), []); assert.equal(P.por('no-existe'), null);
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
