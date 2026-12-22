#!/usr/bin/env node
/*
 * Busca fórmulas de «Ver el camino» que no caben a lo ancho en un celular de 360 px.
 *   python3 -m http.server 4174   (desde la raíz del repo; otro puerto con PUERTO=)
 *   node herramientas/camino/desborde.js [semillas=30] [curso/unidad]
 */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const K = require('../../nucleo/camino.js'), RAIZ = path.join(__dirname, '../../contenido/camino'), N = +process.argv[2] || 30, solo = process.argv[3];
(async () => {
  const nav = await chromium.launch(), pg = await nav.newPage({ viewport: { width: 360, height: 760 } });
  await pg.goto(`http://localhost:${process.env.PUERTO || 4174}/app/estilos.css`);
  let total = 0;
  for (const curso of fs.readdirSync(RAIZ).filter(c => !c.includes('.'))) for (const f of fs.readdirSync(path.join(RAIZ, curso))) {
    if (solo && `${curso}/${f}` !== `${solo}.js`) continue;
    const def = require(path.join(RAIZ, curso, f)), L = [];
    for (const fam of def.familias) {
      if (fam.regla) L.push([`${fam.id} regla`, `<p class="cm-regla">${K.expr(fam.regla)}</p>`, 'senal']);
      for (let i = 0; i < N; i++) { const k = K.armar(fam, `ancho-${i}`), d = `${fam.id} ${i}`;
        if (k.cierre.ec) L.push([`${d} cuenta`, `<p class="cm-cuenta">${K.expr(k.cierre.ec)}</p>`]);
        if (k.expresion) for (let h = 0; h <= k.pasos.length; h++) L.push([`${d} expresión ${h}`, K.lienzo(k, h), 'lienzo']);
        for (const p of k.pasos) for (const o of p.opciones) if (o.ec) L.push([`${d} opción`, `<div class="alts"><button class="alt"><span class="letra">A</span><span class="cm-op-ec">${K.expr(o.ec)}</span></button></div>`]); }
    }
    const malas = await pg.evaluate(async L => {
      document.documentElement.innerHTML = '<head><link rel="stylesheet" href="/app/estilos.css"></head><body><div class="cm" id="c" style="width:328px;box-sizing:border-box;padding:20px"></div></body>';
      await new Promise(r => { document.querySelector('link').onload = r; }); const c = document.getElementById('c'), m = [];
      for (const [d, h, t] of L) { c.innerHTML = t === 'lienzo' ? `<div class="cm-lienzo">${h}</div>` : t === 'senal' ? `<div class="cm-senal">${h}</div>` : h;
        for (const x of [c, ...c.querySelectorAll('*')]) if (x.scrollWidth > x.clientWidth + 2 && x.clientWidth > 0 && getComputedStyle(x).display !== 'inline' && !x.closest('sup')) { m.push(`${d}: ${x.scrollWidth} > ${x.clientWidth} · ${c.innerText.replace(/\s+/g, ' ').trim().slice(0, 90)}`); break; } }
      return m; }, L);
    const vistas = new Set(); for (const x of malas) { const fam = x.split(' ')[0] + x.replace(/ \d+ /, ' ').split(':')[0]; if (!vistas.has(fam)) { vistas.add(fam); console.log(`${curso}/${f} ${x}`); } }
    total += malas.length;
  }
  console.log(`${total} fórmulas no caben`); await nav.close();
})().catch(e => { console.error(e); process.exit(1); });
