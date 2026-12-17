#!/usr/bin/env node
/*
 * Graba una mesa del laboratorio para la mesa de revisión (Mesa 1.0, 15 dic 2026): cuadros PNG de la figura mientras
 * se anima sola y mientras se gira con el dedo, más una captura de la pantalla entera. Después:
 *   python3 herramientas/mesa-1/animar.py <carpeta> <nombre>   → herramientas/revision/img/<nombre>.webp (animado)
 * Uso: node herramientas/mesa-1/grabar.js <url del visor o de la app> <carpeta> [segundos=6]
 */
'use strict';
const { chromium } = require('playwright');
const [url, dir, seg = '6'] = process.argv.slice(2);
if (!url || !dir) { console.error('Uso: node herramientas/mesa-1/grabar.js <url> <carpeta> [segundos]'); process.exit(1); }
require('fs').mkdirSync(dir, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, hasTouch: false });
  const errores = [];
  p.on('pageerror', e => errores.push(e.message));
  p.on('console', m => m.type() === 'error' && errores.push(m.text()));
  await p.goto(url);
  await p.waitForSelector('canvas', { timeout: 20000 });
  await p.waitForTimeout(2500);
  const fig = p.locator('.te-figcaja, .kit-3d').first();
  await fig.scrollIntoViewIfNeeded();
  await p.evaluate(() => { const c = document.querySelector('.te-consigna-arriba') || document.querySelector('canvas'); c.scrollIntoView({ block: 'start' }); });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${dir}/pantalla.png` });
  const n = Math.round(Number(seg) * 5);
  const cv = await p.locator('canvas').first().boundingBox();
  let k = 0;
  const cuadro = () => p.screenshot({ path: `${dir}/c${String(k++).padStart(3, '0')}.png` });
  for (let i = 0; i < n; i++) { await cuadro(); await p.waitForTimeout(200); }
  // Un giro con el dedo (arrastre horizontal sobre el lienzo).
  if (cv) {
    const y = cv.y + cv.height / 2, x0 = cv.x + cv.width * 0.3;
    await p.mouse.move(x0, y); await p.mouse.down();
    for (let i = 1; i <= 10; i++) { await p.mouse.move(x0 + i * cv.width * 0.04, y - i * 2); await cuadro(); }
    await p.mouse.up();
    for (let i = 0; i < 5; i++) { await cuadro(); await p.waitForTimeout(200); }
  }
  console.log(`${k} cuadros en ${dir}`, errores.length ? '\nErrores:\n' + errores.join('\n') : '(sin errores)');
  await b.close();
})();
