// Pruebas de la pieza arit-datos: determinística, sin NaN, y ningún texto se sale del lienzo ni pisa a otro.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
require('./arit-datos.js'); require('./arit-tabla.js');
const P = Kit.piezas['arit-datos'];
const u = require('../../../contenido/teoria/aritmetica/estadistica.js');

// Cajas aproximadas de los textos: 0,56 em por letra.
function textos(svg) {
  const W = 320, H = +svg.match(/viewBox="0 0 [\d.]+ ([\d.]+)"/)[1], out = [];
  let dy = 0;   // cada zona va en un <g transform="translate(0 y)">
  for (const m of svg.matchAll(/<text([^>]*)>([\s\S]*?)<\/text>|translate\(0[ ,]([\d.]+)\)/g)) {
    if (m[3] !== undefined) { dy = +m[3]; continue; }
    if (/rotate/.test(m[1])) continue;
    const at = k => (m[1].match(new RegExp(`${k}="([^"]+)"`)) || [])[1], t = m[2].replace(/<[^>]+>/g, ''), tam = +(at('font-size') || (m[1].match(/font-size:\s*([\d.]+)/) || [])[1] || 13), w = t.length * tam * (/font-weight[=:]"?\s*[67]00/.test(m[1]) ? 0.57 : 0.54), x = +at('x'), y = dy + +at('y'), an = at('text-anchor') || 'start';
    const x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x; out.push({ t, x0, x1: x0 + w, y0: y - tam * 0.75, y1: y + tam * 0.2 });
  }
  return { W, H, out };
}
function revisar(d, estado, donde) {
  const a = P.dibujar(d, estado), b = P.dibujar(d, estado);
  assert.equal(a, b, `${donde}: no es determinística`); assert.ok(!/NaN|undefined|null/.test(a), `${donde}: valor roto`);
  const { W, H, out } = textos(a);
  for (const c of out) assert.ok(c.x0 >= -3 && c.x1 <= W + 3 && c.y0 >= 0 && c.y1 <= H + 1, `${donde}: «${c.t}» se sale (${c.x0.toFixed(0)}–${c.x1.toFixed(0)}, y ${c.y1.toFixed(0)} de ${H})`);
  for (let i = 0; i < out.length; i++) for (let j = 0; j < i; j++) { const p = out[i], q = out[j]; assert.ok(p.x1 - 2 <= q.x0 || q.x1 - 2 <= p.x0 || p.y1 <= q.y0 || q.y1 <= p.y0, `${donde}: «${p.t}» pisa «${q.t}»`); }
}
const esMia = d => d && d.pieza === 'arit-datos';
function* controles(cs, i = 0, v = {}) {
  if (i === cs.length) { yield Object.assign({}, v); return; }
  const c = cs[i]; if (c.opciones) { for (const o of c.opciones) { v[c.id] = o.valor; yield* controles(cs, i + 1, v); } } else for (let k = c.min; k <= c.max; k += c.paso) { v[c.id] = k; yield* controles(cs, i + 1, v); }
}

test('todos los estados de los seis juegos se dibujan sin choques', () => {
  for (const it of u.ideas) for (const v of controles(it.juega.controles)) { const d = it.juega.dibujo(v); revisar(d.datos, d.estado, `${it.id} ${JSON.stringify(v)}`); }
});
test('Lee, Predice, Mira, Regla, ejemplos y 200 ejercicios por idea se dibujan sin choques', () => {
  for (const it of u.ideas) {
    const ds = [it.predice.dibujo, it.predice.revelar, it.regla.dibujo].concat(it.lee.tarjetas.map(t => t.dibujo), it.ejemplos.map(e => e.figura));
    ds.filter(esMia).forEach((d, k) => revisar(d.datos, d.estado, `${it.id} figura ${k}`));
    if (it.mira.pieza === 'arit-datos') it.mira.pasos.forEach((p, k) => revisar(it.mira.datos, p.estado, `${it.id} mira ${k}`));
    for (let s = 0; s < 200; s++) for (const m of ['ahoraTu', 'resuelve']) { const d = it[m].generar(s).dibujo; if (esMia(d)) revisar(d.datos, d.estado, `${it.id} ${m} ${s}`); }
  }
});
test('cada escena tiene texto alternativo', () => { for (const it of u.ideas) { const v = Object.fromEntries(it.juega.controles.map(c => [c.id, c.inicio])); assert.ok(P.alt(it.juega.dibujo(v).datos).length > 10, it.id); } });
