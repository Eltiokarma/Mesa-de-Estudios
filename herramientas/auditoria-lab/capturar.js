#!/usr/bin/env node
/*
 * Capturas de una mesa del laboratorio para auditarla (22 dic 2026): arma el visor (herramientas/mesa-1/armar-visor.js),
 * lo sirve en un puerto libre y, con clics reales, recorre las opciones del primer control de opciones.
 *   node herramientas/auditoria-lab/capturar.js <curso.unidad> <carpeta> [mesa] [--oscuro] [--todo]
 * Por cada opción deja: NN-<opción>.png (360 × 780, tras dejar correr la animación), NN-<opción>-giro.png (después de
 * arrastrar la figura para girarla unos 130°) y, en texto.txt, lo que lee el alumno (consigna, controles, lectura, reto).
 * --oscuro repite las capturas de frente en tema oscuro. --todo recorre además cada opción de los demás controles de
 * opciones (con el primero en su valor inicial). Los errores de consola salen al final.
 */
'use strict';
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), [unidad, dir, mesa] = args.filter(a => !a.startsWith('--'));
if (!unidad || !dir) { console.error('Uso: node herramientas/auditoria-lab/capturar.js <curso.unidad> <carpeta> [mesa] [--oscuro] [--todo]'); process.exit(1); }
const visor = path.join(dir, 'visor');
execFileSync('node', [path.join(__dirname, '..', 'mesa-1', 'armar-visor.js'), unidad, visor], { stdio: 'ignore' });
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.riv': 'application/octet-stream', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const f = path.join(visor, decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); r.end(b); } });
});
const limpio = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
srv.listen(0, async () => {
  const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errores = [], texto = [];
  const pasada = async (oscuro) => {
    const p = await b.newPage({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 1, colorScheme: oscuro ? 'dark' : 'light' });
    p.on('pageerror', e => errores.push(e.message));
    p.on('console', m => m.type() === 'error' && errores.push(m.text()));
    await p.goto(url);
    await p.waitForSelector('.te-controles', { timeout: 20000 });
    await p.waitForTimeout(1500);
    // El visor abre la primera mesa: la pedida se elige con un clic real en su ficha.
    if (mesa) { await p.click(`[data-mesa="${mesa}"]`); await p.waitForTimeout(800); }
    await p.waitForTimeout(1000);
    const arriba = () => p.evaluate(() => { const e = document.querySelector('.te-consigna-arriba:not([hidden])') || document.querySelector('.te-fig'); if (e) e.scrollIntoView({ block: 'start' }); });
    const grupos = await p.evaluate(() => [...document.querySelectorAll('.te-controles > *')].map((g, i) => {
      const bs = [...g.querySelectorAll('button')].filter(x => !/^[−+-]$/.test(x.textContent.trim()) && !x.getAttribute('aria-label'));
      bs.forEach((x, j) => x.setAttribute('data-aud', i + '-' + j));
      return { i, ops: bs.map(x => x.textContent.trim()), txt: (g.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160) };
    }));
    const conOps = grupos.filter(g => g.ops.length >= 2);
    const leer = () => p.evaluate(() => {
      const t = s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; };
      return { titulo: t('.te-labo h2, .te-labo h3, h1'), consigna: t('.te-consigna-arriba') || t('.te-consigna'), lectura: t('.te-lectura'), reto: t('.te-invita'), alt: t('#te-alt'),
        controles: [...document.querySelectorAll('.te-controles > *')].map(g => g.innerText.replace(/\s+/g, ' ').trim()).join(' | ') };
    });
    const girar = async () => {
      const cv = await p.locator('.te-fig').first().boundingBox();
      if (!cv) return;
      const y = cv.y + cv.height * 0.5, x0 = cv.x + cv.width * 0.25;
      await p.mouse.move(x0, y); await p.mouse.down();
      for (let i = 1; i <= 12; i++) await p.mouse.move(x0 + i * cv.width * 0.045, y - i, { steps: 2 });
      await p.mouse.up(); await p.waitForTimeout(400);
    };
    let k = 0;
    const toma = async (nombre, conGiro) => {
      await arriba(); await p.waitForTimeout(1600);
      const base = `${String(k++).padStart(2, '0')}-${limpio(nombre)}${oscuro ? '-oscuro' : ''}`;
      await p.screenshot({ path: path.join(dir, base + '.png') });
      if (!oscuro) texto.push(`== ${nombre}\n` + Object.entries(await leer()).map(([a, v]) => `${a}: ${v}`).join('\n'));
      if (conGiro && !oscuro) { await girar(); await arriba(); await p.screenshot({ path: path.join(dir, base + '-giro.png') }); }
    };
    if (!conOps.length) await toma('inicio', true);
    else {
      const g0 = conOps[0];
      for (let j = 0; j < g0.ops.length; j++) { await p.click(`[data-aud="${g0.i}-${j}"]`); await toma(g0.ops[j], true); }
      if (flags.includes('--todo') && !oscuro) {
        await p.click(`[data-aud="${g0.i}-0"]`);
        for (const g of conOps.slice(1)) for (let j = 0; j < g.ops.length; j++) { await p.click(`[data-aud="${g.i}-${j}"]`); await toma(`${g.txt.split(' ')[0]}-${g.ops[j]}`, false); }
      }
    }
    if (!oscuro) texto.push('== página completa\n' + await p.evaluate(() => document.querySelector('#app').innerText.replace(/\n{2,}/g, '\n')));
    await p.close();
  };
  try { await pasada(false); if (flags.includes('--oscuro')) await pasada(true); }
  catch (e) { errores.push('capturar.js: ' + e.message); }
  fs.writeFileSync(path.join(dir, 'texto.txt'), texto.join('\n\n'));
  console.log(`${unidad}${mesa ? ' · ' + mesa : ''}: capturas en ${dir}`, errores.length ? '\nErrores:\n' + [...new Set(errores)].join('\n') : '(sin errores de consola)');
  await b.close(); srv.close();
});
