// Mesa (1 dic, ilave): «Ilave» se lee «llave» en pantalla (la I mayúscula se confunde con la l), así que no sale en lo que
// ve el alumno de razonamiento verbal ni en las escenas. Prueba común: recorre contenido/teoria/razonamiento-verbal/,
// contenido/razonamiento-verbal/ y plantillas/*/index.html. Los comentarios del código no cuentan (no los ve el alumno).
// Excepción declarada: el boletín real del IGP en contenido/teoria/fisica/vectores.js («21 km al SO de Ilave»), que es un
// dato real y cambiarlo lo falsearía; también se revisa ese archivo para que no aparezca Ilave fuera del boletín.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..', '..');
const ILAVE = /Ilave/g;

// Lo que sí puede nombrar Ilave: archivo (relativo a la raíz) y el trozo exacto que lo contiene.
const EXCEPCIONES = [
  { archivo: 'contenido/teoria/fisica/vectores.js', trozo: '21 km al SO de Ilave' },
];

function recorrer(dir, filtro) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? recorrer(p, filtro) : (filtro(p) ? [p] : []);
  });
}

// Quita comentarios de bloque, de HTML y de línea (los «//» que empiezan la línea o siguen a un signo de cierre).
function sinComentarios(texto) {
  return texto
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(^|[\s;,{}()[\]])\/\/[^\n]*/g, '$1');
}

const deTexto = p => /\.(js|json|html|md|txt)$/.test(p) && !p.endsWith('.test.js');
const archivos = [
  ...recorrer(path.join(RAIZ, 'contenido', 'teoria', 'razonamiento-verbal'), deTexto),
  ...recorrer(path.join(RAIZ, 'contenido', 'razonamiento-verbal'), deTexto),
  ...fs.readdirSync(path.join(RAIZ, 'plantillas'), { withFileTypes: true }).filter(d => d.isDirectory())
    .map(d => path.join(RAIZ, 'plantillas', d.name, 'index.html')).filter(p => fs.existsSync(p)),
  ...EXCEPCIONES.map(e => path.join(RAIZ, e.archivo)),
];

test('se revisan razonamiento verbal (teoría y banco) y las escenas', () => {
  assert.ok(archivos.some(p => p.includes(path.join('teoria', 'razonamiento-verbal'))));
  assert.ok(archivos.some(p => p.includes(path.join('contenido', 'razonamiento-verbal'))));
  assert.ok(archivos.filter(p => p.endsWith('index.html')).length >= 50);
});

test('nadie ve «Ilave» (se lee «llave»), salvo la excepción declarada', () => {
  const malos = [];
  for (const p of new Set(archivos)) {
    const rel = path.relative(RAIZ, p).split(path.sep).join('/');
    let t = sinComentarios(fs.readFileSync(p, 'utf8'));
    for (const e of EXCEPCIONES.filter(x => x.archivo === rel)) t = t.split(e.trozo).join('');
    t.split('\n').forEach((l, i) => { if (ILAVE.test(l)) malos.push(`${rel}: ${l.trim().slice(0, 100)}`); ILAVE.lastIndex = 0; });
  }
  assert.deepEqual(malos, [], `aparece Ilave:\n${malos.join('\n')}`);
});

test('la excepción sigue en su sitio: el boletín real del IGP no se toca', () => {
  for (const e of EXCEPCIONES) {
    const t = fs.readFileSync(path.join(RAIZ, e.archivo), 'utf8');
    assert.ok(t.includes(e.trozo), `${e.archivo} ya no trae «${e.trozo}»: si cambió, actualiza EXCEPCIONES`);
  }
});
