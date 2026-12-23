#!/usr/bin/env node
/*
 * Juega una mesa del laboratorio en la app real para revisarla (22 dic 2026, revisión de Mesas 1 a 6).
 * Sirve la app con `python3 -m http.server 4174` desde la raíz del repo (docs/laboratorio.md).
 *
 *   node herramientas/revision/jugar.js <curso.unidad> <mesa> <carpeta> [--rapido]
 *
 * Con toques reales (dedo en celular, ratón en computadora) y la animación corriendo, deja en <carpeta>:
 *   cel-claro-00-entrada.png      a los 350 ms de abrir (rótulos que se pisan al inicio)
 *   cel-claro-01-corre.png        a los 3 s
 *   cel-claro-NN-<control>-<opción>.png y …-giro.png   cada opción de cada control de opciones, de frente y girada
 *   cel-claro-NN-<control>-min.png / -max.png          cada deslizador en sus extremos
 *   cel-oscuro-…, pc-claro-…, pc-oscuro-… (en oscuro y en computadora: entrada, corre y las opciones del primer control)
 *   echado-claro-00.png           el celular echado (780 × 360)
 *   texto.txt                     lo que lee el alumno en cada paso (consigna, controles, lectura, reto, alt) y los errores de JS
 * --rapido: solo celular claro y la entrada en las otras tres.
 */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const L = require('../laboratorio/lib.js');

const args = process.argv.slice(2), rapido = args.includes('--rapido');
const [unidad, mesa, dir] = args.filter(a => !a.startsWith('--'));
if (!unidad || !mesa || !dir) { console.error('uso: jugar.js <curso.unidad> <mesa> <carpeta> [--rapido]'); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const limpio = s => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 22);
const texto = [];

const leer = pg => pg.evaluate(() => {
  const lab = document.querySelector('.te-labo');
  const t = s => { const e = lab.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; };
  return { mesa: t('.lab-mesa'), consigna: t('.te-consigna-arriba') || t('.te-consigna'), lectura: t('.te-lectura'), reto: t('.te-invita') || t('.te-reto'),
    alt: (document.querySelector('#te-alt') || {}).innerText || (lab.querySelector('.te-fig [aria-label]') || { getAttribute() { return ''; } }).getAttribute('aria-label') || '',
    rotulos: [...lab.querySelectorAll('.te-fig .k3-etq, .te-fig [class*="etiqueta"], .te-fig [class*="rotulo"]')].filter(e => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.3).map(e => e.innerText.trim()).join(' · '),
    controles: [...lab.querySelectorAll('.te-controles .te-control')].map(g => (g.classList.contains('no-actua') ? '[apagado] ' : '') + g.innerText.replace(/\s+/g, ' ').trim()).join(' | ') };
});

// Rótulos de la figura que se pisan (cajas que se cruzan más de 4 px en los dos ejes).
const pisados = pg => pg.evaluate(() => {
  const fig = document.querySelector('.te-labo .te-fig'); if (!fig) return [];
  const es = [...fig.querySelectorAll('*')].filter(e => e.children.length === 0 && e.tagName !== 'CANVAS' && !e.closest('svg') && e.innerText && e.innerText.trim() &&
    e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.3 && !e.closest('button'));
  const cajas = es.map(e => ({ t: e.innerText.trim().slice(0, 24), r: e.getBoundingClientRect() }));
  const out = [];
  for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
    const a = cajas[i].r, b = cajas[j].r;
    const dx = Math.min(a.right, b.right) - Math.max(a.left, b.left), dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (dx > 4 && dy > 4) out.push(`«${cajas[i].t}» con «${cajas[j].t}» (${Math.round(dx)}×${Math.round(dy)} px)`);
  }
  return out;
});

async function pasada(nav, pant, tema, completo) {
  const tactil = !!L.PANTALLAS[pant].tactil;
  const pre = `${pant.startsWith('cel') ? 'cel' : 'pc'}-${tema === 'dark' ? 'oscuro' : 'claro'}`;
  const pg = await L.pagina(nav, pant, { tema, reducido: false });
  let k = 0;
  const toma = async (nombre, nota) => {
    const f = `${pre}-${String(k++).padStart(2, '0')}-${nombre}.png`;
    await pg.evaluate(() => { const b = document.querySelector('.te-labo .lab-mesa') || document.querySelector('.te-labo'); if (b && (b.getBoundingClientRect().top < 0 || b.getBoundingClientRect().top > 200)) b.scrollIntoView({ block: 'start' }); });
    await pg.waitForTimeout(80);
    await pg.screenshot({ path: path.join(dir, f) });
    const d = await leer(pg), p = await pisados(pg);
    texto.push(`\n## ${f}${nota ? ' · ' + nota : ''}\nlectura: ${d.lectura}\nrótulos: ${d.rotulos}\nreto: ${d.reto}${p.length ? '\nSE PISAN: ' + p.join('; ') : ''}`);
    return d;
  };
  const toca = async loc => { await loc.scrollIntoViewIfNeeded(); if (tactil) await loc.tap(); else await loc.click(); };
  const girar = async () => {
    const cv = await pg.locator('.te-labo .te-fig canvas, .te-labo .te-fig svg').first().boundingBox(); if (!cv) return;
    await pg.evaluate(() => { const f = document.querySelector('.te-labo .te-fig'); const r = f.getBoundingClientRect(); if (r.top < 0) f.scrollIntoView({ block: 'start' }); });
    const b = await pg.locator('.te-labo .te-fig canvas, .te-labo .te-fig svg').first().boundingBox();
    const y = b.y + b.height * 0.82, x0 = b.x + b.width * 0.12;   // abajo a la izquierda: lejos de las manijas
    await pg.mouse.move(x0, y); await pg.mouse.down();
    for (let i = 1; i <= 12; i++) await pg.mouse.move(x0 + i * b.width * 0.055, y - i * 2, { steps: 2 });
    await pg.mouse.up(); await pg.waitForTimeout(500);
  };
  try {
    await L.abrirLab(pg, unidad, mesa);
    await pg.waitForTimeout(350);
    const d0 = await toma('entrada');
    if (pre === 'cel-claro') texto.unshift(`# ${unidad} · ${mesa}\nbarra: ${d0.mesa}\nconsigna: ${d0.consigna}\ncontroles: ${d0.controles}\nalt: ${d0.alt}`);
    await pg.waitForTimeout(2700);
    await toma('corre');
    if (completo !== 'entrada') {
      const ctrls = await pg.evaluate(() => [...document.querySelectorAll('.te-labo .te-controles .te-control')].map(c => ({ c: c.dataset.c, ops: [...c.querySelectorAll('button[data-v]')].map(b => b.dataset.v), barra: !!c.querySelector('input[type=range]') })));
      let primero = true;
      for (const c of ctrls) {
        if (c.ops.length >= 2) {
          if (!primero && completo !== 'todo') continue;
          for (const v of c.ops) {
            const b = pg.locator(`.te-labo .te-control[data-c="${c.c}"] button[data-v="${v}"]`);
            if (!(await b.count())) continue;
            await toca(b.first()); await pg.waitForTimeout(350);
            await toma(`${limpio(c.c)}-${limpio(v)}-inicio`);
            await pg.waitForTimeout(2600);
            await toma(`${limpio(c.c)}-${limpio(v)}`);
            if (primero) { await girar(); await toma(`${limpio(c.c)}-${limpio(v)}-giro`, 'girada'); const vi = pg.locator('.te-labo button', { hasText: 'Vista inicial' }); if (await vi.count()) await toca(vi.first()); }
          }
          if (c.ops.length) { const b0 = pg.locator(`.te-labo .te-control[data-c="${c.c}"] button[data-v="${c.ops[0]}"]`); if (primero && await b0.count()) { await toca(b0.first()); await pg.waitForTimeout(300); } }
          primero = false;
        } else if (c.barra && completo === 'todo') {
          const ctl = pg.locator(`.te-labo .te-control[data-c="${c.c}"]`);
          if (!(await ctl.count())) continue;
          const pone = async cual => { await ctl.locator('input[type=range]').evaluate((e, cual) => { e.value = cual === 'min' ? e.min : e.max; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, cual); await pg.waitForTimeout(1500); await toma(`${limpio(c.c)}-${cual}`); };
          const antes = await ctl.locator('input[type=range]').evaluate(e => e.value);
          await pone('min'); await pone('max');
          await ctl.locator('input[type=range]').evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, antes);
        }
      }
    }
  } catch (e) { texto.push(`\nERROR ${pre}: ${String(e).slice(0, 300)}`); }
  if (pg.errores.length) texto.push(`\nERRORES JS ${pre}: ${[...new Set(pg.errores)].join(' | ').slice(0, 600)}`);
  await pg.context().close();
}

(async () => {
  const nav = await L.navegador(chromium);
  await pasada(nav, 'cel-360', 'light', 'todo');
  await pasada(nav, 'cel-360', 'dark', rapido ? 'entrada' : 'primero');
  await pasada(nav, 'pc-1366', 'light', rapido ? 'entrada' : 'primero');
  await pasada(nav, 'pc-1366', 'dark', 'entrada');
  // El celular echado: una sola captura.
  try {
    const pg = await L.pagina(nav, { width: 780, height: 360, tactil: true }, { tema: 'light', reducido: false });
    await L.abrirLab(pg, unidad, mesa); await pg.waitForTimeout(2500);
    await pg.screenshot({ path: path.join(dir, 'echado-claro-00.png') });
    await pg.context().close();
  } catch (e) { texto.push(`\nERROR echado: ${String(e).slice(0, 200)}`); }
  await nav.close();
  fs.writeFileSync(path.join(dir, 'texto.txt'), texto.join('\n') + '\n');
  console.log(`${unidad} · ${mesa}: ${fs.readdirSync(dir).filter(f => f.endsWith('.png')).length} capturas en ${dir}`);
})();
