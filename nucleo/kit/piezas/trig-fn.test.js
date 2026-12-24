// Pruebas de la pieza «trig-fn»: se registra, es pura, la marca de π va en su valor real, el objeto comparte la escala
// vertical con la gráfica (el enlace sale del objeto y llega al punto de la gráfica a la misma altura), todo cabe en el
// lienzo con 4 de margen y los rótulos que acomoda la pieza no se pisan.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const T = require('../trazo.js');
const P = require('./trig-fn.js');

const PI = Math.PI;
const muestra = (f, a, b, n = 120) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, f(x)]; });
const cajas = svg => [...svg.matchAll(/<text[^>]*?x="([-\d.]+)" y="([-\d.]+)"[^>]*?font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)].map(m => {
  const tam = +m[3], peso = /font-weight="700"/.test(m[4]) ? 700 : 400, ancla = (m[4].match(/text-anchor="(\w+)"/) || [])[1] || 'start';
  const w = T.ancho(m[5], tam, peso), x0 = ancla === 'middle' ? +m[1] - w / 2 : ancla === 'end' ? +m[1] - w : +m[1];
  return { t: m[5], c: [x0, +m[2] - 0.72 * tam, x0 + w, +m[2] + 0.18 * tam] };
});
const pisan = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
const casos = [
  { x: { min: 0, max: 2 * PI, cada: 2 }, y: { min: -1.6, max: 1.6, paso: 1 }, objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 150 }, enlace: { x: 5 * PI / 6, y: 0.5 },
    curvas: [{ puntos: muestra(Math.sin, 0, 5 * PI / 6), color: 'o', rotulo: 'sen x' }], puntos: [{ x: 5 * PI / 6, y: 0.5, color: 'o', rotulo: '1/2' }], marcas: [{ x: 5 * PI / 6 }] },
  { x: { min: 0, max: 2 * PI, cada: 2 }, y: { min: 0, max: 22, paso: 2 }, objeto: { tipo: 'rueda', r: 7, cy: 8, ang: 90, suelo: 0 }, enlace: { x: PI / 2, y: 15 },
    rectas: [{ y: 8, rotulo: 'línea media', lado: 'no' }], curvas: [{ puntos: muestra(t => 7 * Math.sin(t) + 8, 0, 2 * PI), color: 'o' }],
    puntos: [{ x: PI / 2, y: 15, color: 'o', rotulo: '15 m' }, { x: 3 * PI / 2, y: 1, color: 'o', rotulo: '1 m', lado: 'se' }] },
  { x: { min: 0, max: 2 * PI, cada: 2 }, y: { min: -1.6, max: 1.6, paso: 1 }, objeto: { tipo: 'bici', B: 3, ang: 40 }, curvas: [{ puntos: muestra(t => Math.sin(3 * t), 0, 2 * PI), color: 'o' }] },
  { x: { min: -PI / 2, max: 3 * PI / 2, cada: 2 }, y: { min: -3, max: 3, paso: 1 }, objeto: { tipo: 'lampara', ang: 225 }, enlace: { x: 5 * PI / 4, y: 1 }, asintotas: [{ x: PI / 2 }] },
  { x: { min: -PI / 2, max: PI / 2, cada: 4 }, y: { min: -1, max: 4, paso: 1 }, objeto: { tipo: 'pan', ang: 60 }, rectas: [{ y: 1, rotulo: 'grosor', lado: 'no' }] },
  { x: { min: 0, max: 2 * PI, cada: 2 }, y: { min: -1.6, max: 1.6, paso: 1 }, objeto: { tipo: 'rueda', r: 1, cy: 0, ang: 120, tramo: [30, 120] }, franjas: [{ de: PI / 6, a: 2 * PI / 3, color: 'h' }, { eje: 'y', de: 0.5, a: 1, color: 'f' }] },
];

test('se registra en el kit y es pura (el mismo dato da el mismo SVG)', () => {
  assert.equal(Kit.piezas['trig-fn'], P);
  for (const d of casos) assert.equal(P.dibujar(d), P.dibujar(d));
});

test('objetos de prueba marcados, sin NaN ni colores fijos', () => {
  for (const d of casos) {
    const s = P.dibujar(d);
    assert.match(s, new RegExp(`data-objeto="${d.objeto.tipo}" data-prueba="si"`));
    assert.ok(!/NaN|undefined|Infinity/.test(s));
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(s), 'sin colores sueltos');
  }
});

test('fidelidad: la marca de π está donde x vale 3,14…, y el enlace llega a la misma altura en la gráfica', () => {
  const d = casos[0], g = P.geometria(d), s = P.dibujar(d);
  const m = s.match(/x="([\d.]+)" y="[\d.]+" fill="currentColor" font-size="\d+" text-anchor="middle"[^>]*>π</);
  assert.ok(m && Math.abs(+m[1] - g.X(PI)) < 1);
  const e = [...s.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="3 4"\/>/g)];
  assert.equal(e.length, 1);
  assert.ok(Math.abs(+e[0][2] - g.Y(0.5)) < 0.6 && Math.abs(+e[0][4] - g.Y(0.5)) < 0.6, 'la raya del enlace es horizontal, a la altura del valor');
});

test('todo cabe en el lienzo con 4 de margen y los rótulos no se pisan', () => {
  for (const d of casos) {
    const s = P.dibujar(d), H = P.geometria(d).alto, cs = cajas(s);
    for (const c of cs) assert.ok(c.c[0] >= 0 && c.c[2] <= 320 && c.c[1] >= 0 && c.c[3] <= H, `«${c.t}» se sale`);
    for (let a = 0; a < cs.length; a++) for (let b = a + 1; b < cs.length; b++) assert.ok(!pisan(cs[a].c, cs[b].c), `«${cs[a].t}» pisa a «${cs[b].t}»`);
    const g = P.geometria(d), R = (d.objeto.r || 1) * g.ky;
    if (d.objeto.tipo === 'rueda') assert.ok(g.xc - R >= 4 && g.xc + R <= g.PX0 - 4, `la rueda de radio ${d.objeto.r} cabe a la izquierda de la gráfica`);
  }
});

// Lector en frío (1 dic): el plato, el piñón y la cadena no se reconocían; la lámpara mostraba un solo haz; «2√3/3» quedaba
// pegado a «grosor»; el pan no mostraba desde dónde se mide la inclinación.
test('la bicicleta trae plato, piñón y cadena, y el piñón se achica con B', () => {
  const s3 = P.dibujar(casos[2]), s1 = P.dibujar({ ...casos[2], objeto: { tipo: 'bici', B: 1, ang: 40 } });
  assert.match(s3, />plato</); assert.match(s3, />piñón</);
  assert.equal((s3.match(/stroke-dasharray="3 2"/g) || []).length, 2, 'dos tramos de cadena');
  const r = s => +[...s.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="currentColor" fill-opacity="0.1"/g)].map(m => m[3]).sort((a, b) => a - b)[0];
  assert.ok(r(s3) < r(s1), 'con B = 3 el piñón es más chico que con B = 1');
});

test('la lámpara muestra sus dos haces, con un tramo visible cada uno, y su pie', () => {
  for (const ang of [-60, -30, 0, 45, 80, 135, 225]) {
    const d = { ...casos[3], objeto: { tipo: 'lampara', ang } }, s = P.dibujar(d);
    const hz = [...s.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="var\(--c-o\)" stroke-opacity="0.5"/g)];
    assert.equal(hz.length, 2, `dos haces con ${ang}°`);
    for (const m of hz) assert.ok(Math.hypot(m[3] - m[1], m[4] - m[2]) >= 20, `cada haz se ve al menos 20 px con ${ang}°`);
    assert.match(s, />lámpara</);
  }
});

test('los rótulos de la gráfica dejan aire entre ellos (al menos 3 px)', () => {
  const d = { ...casos[4], curvas: [{ puntos: muestra(t => 1 / Math.cos(t), -1.4, 1.4), color: 'i' }], puntos: [{ x: PI / 6, y: 2 / Math.sqrt(3), color: 'i', rotulo: '2√3/3' }] };
  const cs = cajas(P.dibujar(d)), a = cs.find(c => c.t === '2√3/3').c, b = cs.find(c => c.t === 'grosor').c;
  const aire = Math.max(b[0] - a[2], a[0] - b[2], b[1] - a[3], a[1] - b[3]);
  assert.ok(aire >= 3, `«2√3/3» y «grosor» quedan a ${aire.toFixed(1)} px`);
});

test('el pan muestra la vertical y el ángulo x en carmín', () => {
  const s = P.dibujar(casos[4]);
  assert.match(s, />vertical</);
  assert.match(s, /<path d="[^"]+" fill="none" stroke="var\(--c-h\)" stroke-width="2.5"\/>/);
});

// 24 dic: con la solución plegada, la rueda a la altura de un eje numerado ya mostraba el rango.
test('y.sinNumeros quita solo los números del eje vertical', () => {
  const d = { x: { min: 0, max: 2 * PI, cada: 2 }, y: { min: 0, max: 24, paso: 4 }, objeto: { tipo: 'rueda', r: 7, cy: 9, ang: 270, suelo: 0 } };
  const con = P.dibujar(d), sin = P.dibujar({ ...d, y: { ...d.y, sinNumeros: true } });
  for (const v of [4, 8, 12, 16, 20, 24]) { assert.ok(con.includes(`>${v}<`), String(v)); assert.ok(!sin.includes(`>${v}<`), String(v)); }
  assert.ok(sin.includes('>2π<'), 'el eje x conserva sus marcas');
});
