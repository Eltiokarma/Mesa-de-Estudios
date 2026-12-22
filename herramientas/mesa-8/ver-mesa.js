#!/usr/bin/env node
/*
 * Mira una mesa en la app real, con la pantalla nueva del laboratorio (docs/laboratorio.md), en computadora y celular.
 *   python3 -m http.server 4174   (desde la raíz del repo, una sola vez)
 *   node herramientas/auditoria-lab/ver-mesa.js <curso.unidad> <mesa> <carpeta> [pantallas=pc-1333,cel-360] [--oscuro]
 * Con clics o toques reales recorre las opciones del primer control de opciones; por cada una deja
 * <pantalla>-NN-<opción>.png (tras 1,5 s de animación) y, girando la figura con el ratón o el dedo, …-giro.png.
 * texto.txt trae lo que lee el alumno en cada caso (consigna, controles, lectura, reto, controles apagados).
 */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const L = require('../laboratorio/lib.js');
const args = process.argv.slice(2), oscuro = args.includes('--oscuro');
const [unidad, mesa, dir, pants = 'pc-1333,cel-360'] = args.filter(a => !a.startsWith('--'));
if (!unidad || !mesa || !dir) { console.error('uso: ver-mesa.js <curso.unidad> <mesa> <carpeta> [pantallas] [--oscuro]'); process.exit(1); }
if (process.env.DSF) for (const p of Object.values(L.PANTALLAS)) p.dsf = Number(process.env.DSF);   // capturas para que las vea una persona: DSF=2
fs.mkdirSync(dir, { recursive: true });
const limpio = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 22);
(async () => {
  const nav = await L.navegador(chromium), texto = [], errores = [];
  for (const pant of pants.split(',')) {
    const tactil = !!L.PANTALLAS[pant].tactil;
    const pg = await L.pagina(nav, pant, { tema: oscuro ? 'dark' : 'light', reducido: false });
    try {
      await L.abrirLab(pg, unidad, mesa);
      await pg.waitForTimeout(1500);
      const ops = await pg.evaluate(() => {
        const g = [...document.querySelectorAll('.te-labo .te-controles .te-control')].find(c => c.querySelectorAll('button[data-v]').length >= 2);
        return g ? { c: g.dataset.c, ops: [...g.querySelectorAll('button[data-v]')].map(b => [b.dataset.v, b.textContent.trim()]) } : null;
      });
      const leer = () => pg.evaluate(() => {
        const q = s => { const e = document.querySelector('.te-labo ' + s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; };
        return { mesa: q('.lab-mesa'), consigna: q('.te-consigna'), lectura: q('.te-lectura'), reto: q('.te-invita'),
          controles: [...document.querySelectorAll('.te-labo .te-controles .te-control')].map(c => (c.classList.contains('no-actua') ? '[APAGADO] ' : '') + c.innerText.replace(/\s+/g, ' ').trim()).join(' | ') };
      });
      const girar = async () => {
        const b = await pg.locator('.te-labo .te-fig').first().boundingBox(); if (!b) return;
        const y = b.y + b.height * 0.5, x0 = b.x + b.width * 0.3;
        await pg.mouse.move(x0, y); await pg.mouse.down();
        for (let i = 1; i <= 10; i++) await pg.mouse.move(x0 + i * b.width * 0.04, y - i, { steps: 2 });
        await pg.mouse.up(); await pg.waitForTimeout(400);
      };
      let k = 0;
      const toma = async nombre => {
        await pg.waitForTimeout(1500);
        const base = path.join(dir, `${pant}${oscuro ? '-oscuro' : ''}-${String(k++).padStart(2, '0')}-${limpio(nombre)}`);
        await pg.screenshot({ path: base + '.png' });
        texto.push(`== ${pant} · ${nombre}\n` + Object.entries(await leer()).map(([a, v]) => `${a}: ${v}`).join('\n'));
        if (!tactil && await pg.$('.te-labo .te-fig canvas')) { await girar(); await pg.screenshot({ path: base + '-giro.png' }); }
      };
      if (!ops) await toma('inicio');
      else for (const [v, t] of ops.ops) {
        const b = pg.locator(`.te-labo .te-control[data-c="${ops.c}"] button[data-v="${v}"]`);
        await b.scrollIntoViewIfNeeded();
        if (tactil) await b.tap(); else await b.click();
        await toma(t);
      }
    } catch (e) { errores.push(`${pant}: ${String(e).split('\n')[0]}`); }
    errores.push(...pg.errores.map(e => `${pant} JS: ${e}`));
    await pg.context().close();
  }
  fs.writeFileSync(path.join(dir, 'texto.txt'), texto.join('\n\n') + '\n');
  console.log(`${unidad} · ${mesa}: capturas en ${dir}`, errores.length ? '\nErrores:\n' + [...new Set(errores)].join('\n') : '(sin errores)');
  await nav.close();
})();
