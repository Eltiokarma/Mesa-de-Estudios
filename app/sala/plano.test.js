// El plano (contenido 2D dentro de la sala 3D): se comprueba con las figuras reales de los cinco cursos 2D.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const RAIZ = path.join(__dirname, '../..');
const Kit = require('../../nucleo/kit/kit.js');
const T = require('../../nucleo/teoria.js');
const Plano = require('./plano.js');

const CURSOS = ['aritmetica', 'algebra', 'trigonometria', 'razonamiento-matematico', 'razonamiento-verbal'];
const ideas = [];
for (const c of CURSOS) for (const f of fs.readdirSync(path.join(RAIZ, 'contenido/teoria', c)).filter(f => f.endsWith('.js') && !f.endsWith('.test.js'))) {
  const def = require(path.join(RAIZ, 'contenido/teoria', c, f));
  for (const r of def.requiere || []) if (/\/kit\/piezas\//.test(r)) require(path.join(RAIZ, r));
  for (const i of def.ideas) ideas.push({ donde: `${def.unidad}/${i.id}`, i });
}
// Las figuras de cada idea: cada paso de «Mira» y el arranque de «Juega».
function* figuras({ i }) {
  const m = i.mira, id = m.pieza || i.pieza;
  for (let k = 0; k < m.pasos.length; k++) yield { id, datos: m.datos, estado: Object.assign({}, m.base || {}, m.pasos[k].estado || {}) };
  const d = i.juega.dibujo(T.inicio(i.juega));
  yield { id: i.juega.pieza || i.pieza, datos: d.datos, estado: d.estado || {} };
}
const planas = xs => xs.filter(x => Kit.piezas[x.id] && !Kit.piezas[x.id].montar);
const textos = s => [...s.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map(m => m[1].replace(/<[^>]+>/g, '')).sort();

test('cada idea de los cinco cursos 2D tiene su tipo', () => {
  assert.ok(ideas.length >= 500);
  const sin = ideas.filter(({ i }) => !Plano.tipoDe(i.mira.pieza || i.pieza)).map(x => `${x.donde} (${x.i.mira.pieza || x.i.pieza})`);
  assert.deepEqual(sin, []);
});

test('las láminas de una gráfica tienen todo lo del dibujo, una sola vez', () => {
  let n = 0, separables = 0;
  for (const x of ideas) for (const f of planas([...figuras(x)])) {
    if (Plano.tipoDe(f.id) !== 'grafica') continue;
    const svg = Kit.piezas[f.id].dibujar(f.datos, f.estado), { laminas, caja } = Plano.laminas(svg, f.id);
    n++; if (laminas.length >= 3) separables++;
    const cuenta = (s, t) => (s.match(new RegExp(`<${t}\\b`, 'g')) || []).length;
    for (const t of ['path', 'line', 'circle', 'rect', 'polygon', 'polyline', 'ellipse']) {
      const fuera = svg.replace(/<defs[\s\S]*?<\/defs>/g, '').replace(/<clipPath[\s\S]*?<\/clipPath>/g, '');
      const dentro = laminas.map(l => l.svg.replace(/<defs[\s\S]*?<\/defs>/g, '').replace(/<clipPath[\s\S]*?<\/clipPath>/g, '')).join('');
      assert.equal(cuenta(dentro, t), cuenta(fuera, t), `${x.donde}: ${t}`);
    }
    assert.deepEqual(textos(laminas.map(l => l.svg).join('')), textos(svg), `${x.donde}: rótulos`);
    assert.ok(caja.w > 0 && caja.h > 0, x.donde);
    assert.ok(laminas.length <= 5, `${x.donde}: ${laminas.length} láminas`);
  }
  assert.ok(n > 500, `solo ${n} gráficas`);
  assert.ok(separables / n > 0.5, `solo ${separables} de ${n} se pueden separar`);
});

test('las tablillas dicen lo mismo que la tabla de la pieza, y sacarlas no quita nada más', () => {
  let n = 0;
  for (const x of ideas) for (const f of planas([...figuras(x)])) {
    if (f.id !== 'rm-veraz' || !f.datos.casos) continue;
    n++;
    const P = Kit.piezas[f.id], con = textos(P.dibujar(f.datos, f.estado)).join('|'), sin = textos(P.dibujar(Plano.sinTablillas(f.datos), f.estado));
    for (const t of sin) assert.ok(con.includes(t), `${x.donde}: ${t}`);
    for (const t of Plano.tablillas(f.datos, f.estado)) for (const fila of t.filas) if (fila.vista) for (const c of fila.celdas) assert.ok(con.includes(Kit.plano(c.t).replace(/&/g, '&amp;')), `${x.donde}: falta «${c.t}»`);
  }
  assert.ok(n >= 20, `${n}`);
});

test('la hoja de lectura lleva todas las oraciones, enteras y en orden', () => {
  let n = 0, total = 0;
  for (const x of ideas) for (const f of figuras(x)) {
    if (f.id !== 'rv-soporte') continue;
    total++;
    const H = Plano.hoja(f.datos, f.estado);
    if (!H) continue;
    n++;
    assert.deepEqual(H.hojas.flatMap(h => h.oraciones.map(o => o.t)), f.datos.hojas.flatMap(h => h.oraciones.map(o => String(o.t))), x.donde);
    for (const [id, m] of Object.entries((f.estado || {}).marcas || {})) {
      const todas = [...H.hojas.flatMap(h => h.oraciones.flatMap(o => [o, ...(o.trozos || [])])), ...H.alternativas, ...(H.frase ? [H.frase] : [])];
      const o = todas.find(y => y.id === id);
      if (o) assert.equal(o.marca, m, `${x.donde}: ${id}`);
    }
  }
  assert.ok(n / total > 0.85, `${n} de ${total}`);
});

test('toda figura de los cinco cursos 2D se puede ver, y nada la deja en blanco', () => {
  for (const x of ideas) for (const f of planas([...figuras(x)])) {
    const v = Plano.ver(Kit.piezas[f.id], f.datos, f.estado);
    assert.ok(v.H || /<svg[\s\S]*<\/svg>/.test(v.svg), `${x.donde}: ${f.id} no se ve`);
    assert.ok(v.tipo, `${x.donde}: ${f.id} sin tipo`);
  }
});
