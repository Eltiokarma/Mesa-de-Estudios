#!/usr/bin/env node
/*
 * Mira «Ver el camino» como el alumno: por cada familia de una unidad deja el «Mira» y un caso en cada momento.
 *   python3 -m http.server 4174   (desde la raíz del repo, una sola vez; otro puerto con PUERTO=)
 *   node herramientas/camino/ver-camino.js <curso.unidad> <carpeta> [familia,familia…] [--oscuro] [--ancho=360]
 * Deja <familia>.png (tira: enunciado, opción a prueba, error con su porqué, caso resuelto), texto.txt y los errores de JS.
 */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), oscuro = args.includes('--oscuro'), ancho = +((args.find(a => a.startsWith('--ancho=')) || '=360').split('=')[1]);
const [unidad, dir, pedidas] = args.filter(a => !a.startsWith('--'));
if (!unidad || !dir) { console.error('uso: ver-camino.js <curso.unidad> <carpeta> [familias]'); process.exit(1); }
const base = `http://localhost:${process.env.PUERTO || 4174}`;
const def = require(path.join(__dirname, '../../contenido/camino', unidad.replace('.', '/') + '.js'));
fs.mkdirSync(dir, { recursive: true });
// Todos los temas vistos: «Ver el camino» respeta el candado y, sin esto, una unidad cerrada manda a su página.
const abiertas = Object.fromEntries(require('../../app/datos/catalogo.json').cursos.flatMap(c => c.unidades.map(u => [u.id, '2026-12-01'])));
(async () => {
  const nav = await chromium.launch(), texto = [], errores = [];
  for (const fam of def.familias.filter(f => !pedidas || pedidas.split(',').includes(f.id))) {
    const cx = await nav.newContext({ viewport: { width: ancho, height: 760 }, deviceScaleFactor: +(process.env.DSF || 1), colorScheme: oscuro ? 'dark' : 'light', reducedMotion: 'reduce', serviceWorkers: 'block' });
    const pg = await cx.newPage(); pg.on('pageerror', e => errores.push(`${fam.id}: ${e}`));
    // Las otras familias ya vistas y dominadas: la sesión abre con esta.
    const lejos = '2999-01-01', camino = Object.fromEntries(def.familias.filter(f => f !== fam).map(f => [f.id, { mirada: true, vistos: 5, bien: 5, racha: 5, plazo: 3, toca: lejos }]));
    await pg.addInitScript(s => { if (!localStorage.getItem('lab-v1')) localStorage.setItem('lab-v1', s); }, JSON.stringify({ alumno: 'captura', uni: 'unmsm', grado: '5', dias: [], vistas: abiertas, camino: { [unidad]: camino } }));
    // Una unidad nueva se puede mirar antes de correr npm run catalogo.
    await cx.route('**/app/datos/catalogo.json', async r => { const res = await r.fetch(), cat = await res.json(); for (const c of cat.cursos) for (const u of c.unidades) if (u.id === unidad) u.camino = `/contenido/camino/${unidad.replace('.', '/')}.js`; await r.fulfill({ response: res, json: cat }); });
    await pg.goto(`${base}/app/#/camino/${unidad}`); await pg.waitForSelector('.cm'); await pg.addStyleTag({ content: 'nav{display:none!important}.cm-lienzo{position:static!important}' });
    const tomas = [], toma = async n => { await pg.waitForTimeout(120); const f = path.join(dir, `.${fam.id}-${tomas.length}.png`); await pg.locator('.cm').screenshot({ path: f }); tomas.push(f); texto.push(`== ${fam.id} · ${n}\n${(await pg.locator('.cm').innerText()).replace(/\n+/g, '\n')}`); };
    const clic = s => pg.locator(s).first().click();
    while (!(await pg.locator('#cm-listo').isVisible())) await clic('#cm-paso');
    await toma('mira'); await clic('#cm-listo');
    await toma('enunciado');
    // Elige la opción buena o una mala del paso actual; dice si hay que confirmarla.
    const elige = async quiere => {
      await pg.waitForTimeout(380);
      const j = await pg.evaluate(q => window.CaminoVista.paso.opciones.findIndex(o => !!o.bien === q), quiere);
      const confirma = (await pg.locator('#cm-ok').count()) > 0;
      await clic(`#cm-pregunta .alt[data-j="${j}"]`); return confirma;
    };
    if (await elige(false)) { await toma('opción a prueba'); await clic('#cm-ok'); }
    await toma('después de fallar');
    for (let i = 0; i < 9 && !(await pg.locator('#cm-sig').count()); i++) { if (await elige(true)) await clic('#cm-ok:not(:disabled)'); }
    await toma('resuelto');
    await cx.close();
    // Tira con las tomas, lado a lado.
    const c2 = await nav.newContext({ viewport: { width: tomas.length * (ancho + 12), height: 400 }, deviceScaleFactor: +(process.env.DSF || 1) }), p2 = await c2.newPage();
    await p2.setContent(`<body style="margin:0;display:flex;gap:12px;align-items:flex-start;background:#ddd">${tomas.map(f => `<img style="width:${ancho}px" src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`).join('')}`);
    await p2.screenshot({ path: path.join(dir, `${fam.id}.png`), fullPage: true }); await c2.close(); tomas.forEach(f => fs.unlinkSync(f));
  }
  fs.writeFileSync(path.join(dir, 'texto.txt'), texto.join('\n\n') + (errores.length ? `\n\nERRORES\n${errores.join('\n')}` : '')); console.log(`${dir}: ${errores.length} errores de JS`); errores.forEach(e => console.log(e));
  await nav.close();
})().catch(e => { console.error(e); process.exit(1); });
