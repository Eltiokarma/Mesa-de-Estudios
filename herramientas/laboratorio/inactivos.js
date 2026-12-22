#!/usr/bin/env node
/*
 * Lista las mesas del laboratorio que tienen, en algún caso, un control que no actúa (Teoria.actuan, docs/laboratorio.md).
 * Recorre todas las combinaciones de los controles de opciones de cada mesa (hasta 400 por mesa).
 *   node herramientas/laboratorio/inactivos.js
 */
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const T = require(path.join(RAIZ, 'nucleo/teoria.js'));
const base = path.join(RAIZ, 'contenido/teoria');
// --verificar: además de listar, busca falsos apagados recorriendo la grilla de la mesa (toda, o la muestra fija de 20 000
// casos de Teoria.grilla) con las opciones del caso fijas: si en algún punto mover el control apagado cambia el dibujo, la
// lectura o una manija, lo dice. Así se revisa lo que el muestreo de Teoria.actuan podría no ver.
const VERIFICAR = process.argv.includes('--verificar');
const firma = (m, v) => { try { return JSON.stringify([m.dibujo(v), m.lectura ? m.lectura(v) : '', (m.arrastres || []).map(a => a.donde(v))], (k, x) => (typeof x === 'function' ? '' : x)); } catch (e) { return 'ERROR'; } };
const valores = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.floor((c.max - c.min) / c.paso + 1e-9) + 1 }, (_, k) => T.ajustar(c, c.min + k * c.paso)));
function falsoApagado(m, caso, id) {
  const ctr = m.controles, c = ctr.find(x => x.id === id), libres = ctr.filter(x => !x.opciones && x.id !== id);
  let puntos = T.grilla(libres);
  if (puntos.length > 3000) { const salto = Math.ceil(puntos.length / 3000); puntos = puntos.filter((_, k) => k % salto === 0); }
  const vs = valores(c).filter((_, k, a) => a.length <= 12 || k % Math.ceil(a.length / 12) === 0 || k === a.length - 1);
  for (const p of puntos) {
    const b = Object.assign({}, T.inicio(m), caso, p), f0 = firma(m, Object.assign({}, b, { [id]: vs[0] }));
    for (const x of vs.slice(1)) if (firma(m, Object.assign({}, b, { [id]: x })) !== f0) return Object.assign({}, b, { [id]: x });
  }
  return null;
}
let mesas = 0, con = 0, falsos = 0;
for (const curso of fs.readdirSync(base)) {
  const dir = path.join(base, curso);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js') && !x.endsWith('.test.js'))) {
    let def;
    try { def = require(path.join(dir, f)); for (const r of def.requiere || []) require(path.join(RAIZ, r)); } catch (e) { continue; }
    if (!def || !def.ideas) continue;
    const lab = (def.laboratorio || []).concat(def.ideas.filter(i => i.juega).map(i => Object.assign({ id: `juego-${i.id}` }, i.juega)));
    for (const m of lab) {
      mesas++;
      const ops = (m.controles || []).filter(c => c.opciones);
      let casos = [{}];
      for (const c of ops) { casos = casos.flatMap(v => c.opciones.map(o => Object.assign({}, v, { [c.id]: o.valor }))); if (casos.length > 400) { casos = casos.slice(0, 400); break; } }
      const apagados = {};
      for (const v of casos) { const a = T.actuan(m, v); for (const k of Object.keys(a)) if (!a[k]) (apagados[k] = apagados[k] || []).push(v); }
      const ks = Object.keys(apagados);
      if (!ks.length) continue;
      con++;
      if (VERIFICAR) for (const k of ks) for (const v of apagados[k].slice(0, 12)) { const f = falsoApagado(m, v, k); if (f) { falsos++; console.log(`  FALSO APAGADO: ${k} sí actúa en ${JSON.stringify(f)}`); break; } }
      console.log(`${def.unidad} · ${m.id}: ${ks.map(k => `${k} (${apagados[k].length === casos.length ? 'nunca actúa' : `${apagados[k].length} de ${casos.length} casos`})`).join(', ')}`);
    }
  }
}
console.log(`\n${con} de ${mesas} mesas y juegos tienen algún control que no actúa en algún caso.`);
if (VERIFICAR) console.log(falsos ? `${falsos} falsos apagados: decláralos con \`actua\` en el control o afina Teoria.actuan.` : 'Sin falsos apagados en la grilla recorrida.');
