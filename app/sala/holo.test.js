// Pruebas del holograma: dónde cae la lente, el paso entre estados y las escenas de Álgebra (docs/holograma.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Holo = require('./holo.js');
const Escenas = require('./holo-escenas.js');
const RAIZ = path.join(__dirname, '..', '..');
const css = fs.readFileSync(path.join(__dirname, 'holo.css'), 'utf8');

const finitos = (x, donde) => { if (typeof x === 'number') assert.ok(Number.isFinite(x), donde); else if (Array.isArray(x)) x.forEach((y, i) => finitos(y, `${donde}[${i}]`)); else if (x && typeof x === 'object') for (const k in x) finitos(x[k], `${donde}.${k}`); };
const revisa = (es, donde) => {
  assert.ok(es.cuerpos.length > 3 && es.alto > 0 && es.ancho > 0, donde); finitos(es, donde);
  const ks = es.cuerpos.map(c => c.k); assert.equal(new Set(ks).size, ks.length, `${donde}: cada cuerpo tiene su clave, para poder pasar de un estado a otro`);
};

test('la lente queda centrada en celular y a la altura pedida, en pantallas chicas y grandes', () => {
  for (const [an, al] of [[320, 568], [360, 640], [360, 780], [412, 915], [768, 1024]]) for (const h of [0.27, 0.405, 0.5, 0.84]) {
    const c = Holo.camara('celular', an, al, h); assert.ok(Math.abs(c.lente[0] - an / 2) < 2, `${an}: ${c.lente[0]}`); assert.ok(Math.abs(c.lente[1] - al * h) < 0.5); assert.ok(c.img[0] >= an - 0.5);
  }
  for (const [an, al] of [[1024, 768], [1366, 768], [1920, 1080]]) { const c = Holo.camara('pc', an, al, 0.72); assert.ok(c.lente[0] > 200 && c.lente[0] < an * 0.38, `${an}: ${c.lente[0]}`); }
});

test('la figura se lee sobre el haz claro: cada color de variable pasa 4,5:1, y es el del tema claro', () => {
  const lin = c => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4), lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  for (const k of ['t', 'o', 'i', 'h', 'd', 'f']) assert.ok((lum(Holo.COLOR.luz) + 0.05) / (lum(Holo.COLOR[k]) + 0.05) >= 4.5, k);
  for (const k of ['o', 'i', 'h', 'd', 'f']) assert.ok(css.includes(`--c-${k}:#${Holo.COLOR[k].map(v => v.toString(16).padStart(2, '0')).join('')}`), k);
});

test('el paso entre dos estados empieza en uno y termina en el otro', () => {
  const a = [{ k: 'x', t: 'caja', p: [0, 0, 0, 1, 1, 1], c: 'f' }], b = [{ k: 'x', t: 'caja', p: [2, 0, 0, 1, 1, 1], c: 'f' }];
  assert.equal(Holo.entre(a, b, 0).find(c => c.k === 'x').p[0], 0); assert.equal(Holo.entre(a, b, 1).find(c => c.k === 'x').p[0], 2);
});

const unidad = require('../../contenido/teoria/algebra/ecuaciones-lineales-y-cuadraticas.js');
const Kit = require('../../nucleo/kit/kit.js');
for (const r of unidad.requiere) require(path.join(RAIZ, r));

test('la balanza: todos los estados del juego dan una escena completa', () => {
  const i = unidad.ideas[0], j = i.juega; let n = 0;
  const casos = j.controles.reduce((l, c) => l.flatMap(v => { const s = []; for (let x = c.min; x <= c.max; x += c.paso || 1) s.push(Object.assign({}, v, { [c.id]: x })); return s; }), [{}]);
  for (const v of casos) { const dib = j.dibujo(v), P = Kit.piezas[dib.pieza || j.pieza || i.pieza]; if (!Escenas[P.id] || !Escenas[P.id].sirve(dib.datos)) continue; n++; revisa(Escenas[P.id].cuerpos(dib.datos, dib.estado || {}, P), JSON.stringify(v)); }
  assert.ok(n > 3, `solo ${n} casos con escena`);
});

test('la familia de parábolas no muestra el k de la respuesta antes de responder', () => {
  const F = Escenas.familia, d = { tipo: 'k-doble', b: -12, c: 0, k: 36, signo: 1 };
  if (!F.sirve(d)) return assert.fail('la escena ya no reconoce los datos de la plantilla');
  const L = F.limites(d); assert.ok(L.min < d.k && L.max > d.k);
  const antes = F.cuerpos(d, { k: 0 }), despues = F.cuerpos(d, { k: 36, abierta: true }); revisa(antes, 'antes'); revisa(despues, 'después');
  assert.ok(!/\b36\b/.test(JSON.stringify(antes.cuerpos.map(c => [c.txt, c.partes]))), 'la respuesta estaba a la vista');
});

test('cada curso tiene la foto de su mesa, para cuando el aula no está, y ninguna pesa más de 110 KB', () => {
  for (const f of fs.readdirSync(path.join(RAIZ, 'catalogo', 'cursos')).filter(f => f.endsWith('.json'))) for (const v of ['celular', 'pc']) {
    const a = path.join(__dirname, 'holo', `${f.replace('.json', '')}-${v}.webp`); assert.ok(fs.existsSync(a), a); assert.ok(fs.statSync(a).size < 110000, `${a}: ${fs.statSync(a).size}`);
  }
});

test('todo estilo del holograma se apaga con el modo plano: cuelga de data-holo o de su escenario', () => {
  const reglas = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]+\{/g, '').match(/[^{}]+(?=\{)/g).flatMap(s => s.split(/,(?![^(]*\))/)).map(s => s.trim()).filter(s => s && !/^(from|to|\d+%|@)/.test(s));
  for (const s of reglas) assert.match(s, /data-holo|#holo|\.h-|h-ideas/, s);
});
