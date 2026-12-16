#!/usr/bin/env node
/*
 * Graba una mesa recorriendo las opciones de uno de sus controles (Mesa 1.0, segunda vuelta, 16 dic 2026): para cada
 * opción, la elige sin mover la página y toma unos cuadros de la figura mientras se anima; al final, un giro con el dedo.
 *   node herramientas/mesa-1/ciclar.js <url> <carpeta> <etiqueta del control> [cuadros por opción=8] [ms=200] [botón]
 *   [botón]: parte del aria-label de un botón (p. ej. «Más esquinas») que se aprieta una vez por cuadro tras cada opción.
 *   python3 herramientas/mesa-1/animar.py <carpeta> <nombre>   → el WebP animado para la mesa de revisión
 */
'use strict';
const { chromium } = require('playwright');
const [url, dir, etiqueta, porOp = '8', ms = '200', boton] = process.argv.slice(2);
if (!url || !dir || !etiqueta) { console.error('Uso: node herramientas/mesa-1/ciclar.js <url> <carpeta> <etiqueta> [cuadros] [ms]'); process.exit(1); }
require('fs').mkdirSync(dir, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
  const errores = [];
  p.on('pageerror', e => errores.push(e.message));
  p.on('console', m => m.type() === 'error' && errores.push(m.text()));
  await p.goto(url);
  await p.waitForSelector('canvas', { timeout: 20000 });
  await p.waitForTimeout(2500);
  const arriba = () => p.evaluate(() => (document.querySelector('.te-consigna-arriba') || document.querySelector('canvas')).scrollIntoView({ block: 'start' }));
  // Los botones de opción del control cuya etiqueta contiene el texto dado.
  const ops = await p.evaluate(et => {
    const grupos = [...document.querySelectorAll('.te-controles > *')];
    const g = grupos.find(x => (x.textContent || '').toLowerCase().includes(et.toLowerCase()) && x.querySelectorAll('button').length > 2);
    if (!g) return [];
    [...g.querySelectorAll('button')].forEach((bt, i) => bt.setAttribute('data-ciclar', i));
    return [...g.querySelectorAll('button')].map(bt => bt.textContent.trim());
  }, etiqueta);
  if (!ops.length) { console.error('No encontré el control «' + etiqueta + '»'); await b.close(); process.exit(1); }
  let k = 0;
  const cuadro = () => p.screenshot({ path: `${dir}/c${String(k++).padStart(3, '0')}.png` });
  for (let i = 0; i < ops.length; i++) {
    await p.evaluate(i => document.querySelector(`[data-ciclar="${i}"]`).click(), i);
    await arriba();
    for (let j = 0; j < Number(porOp); j++) {
      if (boton) await p.evaluate(t => { const b = [...document.querySelectorAll('.te-controles button')].find(x => (x.getAttribute('aria-label') || '').includes(t)); if (b) b.click(); }, boton);
      await p.waitForTimeout(Number(ms)); await cuadro();
    }
  }
  const cv = await p.locator('canvas').first().boundingBox();
  if (cv) {
    const y = cv.y + cv.height / 2, x0 = cv.x + cv.width * 0.3;
    await p.mouse.move(x0, y); await p.mouse.down();
    for (let i = 1; i <= 10; i++) { await p.mouse.move(x0 + i * cv.width * 0.04, y - i * 2); await cuadro(); }
    await p.mouse.up();
  }
  console.log(`${k} cuadros (${ops.join(' | ')}) en ${dir}`, errores.length ? '\nErrores:\n' + errores.join('\n') : '(sin errores)');
  await b.close();
})();
