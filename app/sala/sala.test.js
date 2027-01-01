// Pruebas de la base de la sala: el contraste de los paneles, el papel y las teclas.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const css = fs.readFileSync(path.join(__dirname, 'sala.css'), 'utf8');
const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = h => { const [r, g, b] = h.replace('#', '').match(/../g).map(x => lin(parseInt(x, 16) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contraste = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const v = n => css.match(new RegExp(`${n}:(#[0-9a-f]{6})`))[1];

test('las tintas pasan AA sobre todas las superficies y la luz de cada curso sirve de botón y de texto', () => {
  for (const s of ['--s-panel', '--s-panel-2', '--s-hueco']) for (const t of ['--s-tinta', '--s-tinta-2', '--s-tinta-3']) assert.ok(contraste(v(t), v(s)) >= 4.5, `${t} sobre ${s}: ${contraste(v(t), v(s)).toFixed(2)}`);
  const cursos = [...css.matchAll(/((?:\[data-sala-curso="[^"]+"\],?)+)\{--luz:(#\w{6});--luz-tinta:(#\w{6})/g)].flatMap(([, q, luz, tinta]) => [...q.matchAll(/="([^"]+)"/g)].map(m => [0, m[1], luz, tinta]));
  assert.deepEqual(cursos.map(c => c[1]).sort(), require('./salones.js').LISTA.flatMap(s => s.cursos).sort());
  for (const [, id, luz, tinta] of cursos) { assert.ok(contraste(luz, tinta) >= 6, id); for (const s of ['--s-panel', '--s-panel-2', '--s-hueco']) assert.ok(contraste(luz, v(s)) >= 4.5, `${id} sobre ${s}`); }
});
test('los dos salones están en la lista, en el mapa y en la página de un curso que todavía no tiene lecciones', () => {
  const c = fs.readFileSync(path.join(__dirname, 'cascara.js'), 'utf8'), app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), sala = app.match(/sala: \[(.*)\]/)[1];
  assert.ok(sala.indexOf('salones.js') >= 0 && sala.indexOf('salones.js') < sala.indexOf('cascara.js') && sala.indexOf('salones.js') < sala.indexOf('sala/aula.js'), 'salones.js va antes');
  assert.match(c, /Todavía no tiene lecciones/); assert.match(c, /class="cruza-s"/); assert.match(c, /class="salon-h/); assert.ok(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8').includes("'/app/sala/salones.js'"));
});
test('el papel, las teclas y sus estados se leen: AA en cada par de texto', () => {
  const est = fs.readFileSync(path.join(__dirname, 'estaciones.css'), 'utf8'), papel = '#fdf8ef';
  const bloque = est.slice(est.indexOf('.lista.papel>.card){'), est.indexOf('color-scheme:light')), de = n => bloque.match(new RegExp(`${n}:(#[0-9a-f]{6})`))[1];
  for (const t of ['--ink', '--muted', '--c-o', '--c-i', '--c-h', '--c-d', '--c-f', '--ok', '--warn']) assert.ok(contraste(de(t), papel) >= 4.5, `${t} sobre papel: ${contraste(de(t), papel).toFixed(2)}`);
  const tecla = est.match(/--tecla:(#\w{6})/)[1];
  assert.ok(contraste(v('--s-tinta'), tecla) >= 7);
  for (const f of ['#dcf0e1', '#fbe3df']) { assert.ok(est.includes(f)); assert.ok(contraste(v('--s-tinta'), f) >= 7, f); }
  for (const t of ['--s-bien', '--s-mal', '--s-aviso']) assert.ok(contraste(v('--s-sobre'), v(t)) >= 4.5, t);
});
test('las respuestas cortas van de a dos por fila; una frase, no', () => {
  const { cortas } = require('./estaciones.js');
  assert.equal(cortas(['118°', '6 kg', '4√13 N']), true); assert.equal(cortas(['VVF', 'El agua es un compuesto']), false); assert.equal(cortas([]), false);
});

// ---------- Volver ----------
globalThis.window = globalThis; globalThis.Sala = require('./sala.js'); require('./cascara.js');
const { linaje, norma, pasos } = globalThis.SalaApp, cat = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'datos', 'catalogo.json'), 'utf8'));
const unidadPorId = id => cat.cursos.flatMap(c => c.unidades).find(u => u.id === id);
const x = { cat, unidadPorId, cursoDeUnidad: id => cat.cursos.find(c => c.unidades.some(u => u.id === id)), cursoDeRuta: () => null, unidadDeRuta: h => unidadPorId(decodeURIComponent(h.split('/')[3] || '')) };
const camino = h => [...linaje(x, h).map(z => z.h), h];
test('volver sube un solo nivel desde cualquier parte: lo abierto, su tema, su curso y tu mesa', () => {
  for (const c of cat.cursos) for (const u of c.unidades) {
    const e = encodeURIComponent, U = `#/unidad/${e(u.id)}`, padre = h => linaje(x, h).pop().h;
    for (const s of ['teoria', 'teoria/idea-1', 'teoria/ejemplos', 'teoria/laboratorio', 'teoria/glosario', 'ejercicios', 'examen', 'entrada']) assert.equal(padre(`${U}/${s}`), U, s);
    assert.equal(padre(`#/practica/algo/${e(u.id)}`), `${U}/ejercicios`); assert.equal(padre(U), `#/curso/${c.id}`); assert.equal(padre(`#/curso/${c.id}`), '#/inicio');
  }
  for (const h of ['#/progreso', '#/perfil', '#/cursos', '#/repaso', '#/cierre']) assert.equal(linaje(x, h).pop().h, '#/inicio'); assert.deepEqual(linaje(x, '#/inicio'), []); assert.equal(norma(''), '#/inicio'); assert.equal(norma('#/unidad/a b/'), '#/unidad/a%20b');
});
test('«atrás» del navegador hace lo mismo: por donde se vaya, el historial queda igual al camino de vuelta', () => {
  const us = cat.cursos.slice(0, 3).flatMap(c => c.unidades.slice(0, 2)), h = ['#/inicio', '#/cursos', '#/perfil', ...cat.cursos.slice(0, 3).map(c => `#/curso/${c.id}`), ...us.flatMap(u => ['', '/teoria/uno', '/teoria/dos', '/ejercicios'].map(s => `#/unidad/${encodeURIComponent(u.id)}${s}`)), ...us.map(u => `#/practica/p/${encodeURIComponent(u.id)}`)];
  let pila = ['#/inicio'], i = 0, s = 11; const az = n => (s = s * 16807 % 2147483647) % n;
  for (let n = 0; n < 4000; n++) {
    if (az(5) === 0 && i > 0) { i--; continue; }      // el alumno toca «atrás»: queda un nivel más arriba
    const a = h[az(h.length)], base = pila.slice(0, i + 1); if (a === base[i]) continue; pila = [...base, a]; i++;      // un enlace apila
    const D = camino(a), z = pasos(base, true, D); i += z.ir; assert.ok(i >= 0); pila[i] = D[z.meta]; if (z.meta < D.length - 1) pila = [...pila.slice(0, i + 1), ...D.slice(z.meta + 1)]; i = D.length - 1;
    assert.deepEqual(pila.slice(0, i + 1), D, a);
  }
});
