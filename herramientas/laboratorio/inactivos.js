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
let mesas = 0, con = 0;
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
      console.log(`${def.unidad} · ${m.id}: ${ks.map(k => `${k} (${apagados[k].length === casos.length ? 'nunca actúa' : `${apagados[k].length} de ${casos.length} casos`})`).join(', ')}`);
    }
  }
}
console.log(`\n${con} de ${mesas} mesas y juegos tienen algún control que no actúa en algún caso.`);
