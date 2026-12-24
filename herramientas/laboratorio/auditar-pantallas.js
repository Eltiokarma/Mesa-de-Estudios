#!/usr/bin/env node
/*
 * Auditoría de las otras pantallas de una unidad (docs/pantallas.md): captura cada pantalla en computadora y celular y
 * mide lo que estorba: cuántas pantallas de alto tiene, cuánto ancho usa, botones principales a la vista, zonas de toque
 * de menos de 44 px, texto cortado y desborde horizontal.
 *   node herramientas/laboratorio/auditar-pantallas.js <carpeta> [unidad] [pantallas] [light|dark]
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const L = require('./lib.js');
const [dir, U = 'fisica.estatica', pants = 'pc-1366,cel-360', tema = 'light'] = process.argv.slice(2);
if (!dir) { console.error('uso: auditar-pantallas.js <carpeta> [unidad] [pantallas] [light|dark]'); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });

const medir = () => {
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const app = document.querySelector('#app'), nav = document.querySelector('#nav'), rn = nav.getBoundingClientRect();
  const lateral = rn.height > innerHeight * 0.8 ? rn.width : 0;
  const hijos = [...app.children].filter(vis), anchoMax = Math.max(0, ...hijos.map(h => h.getBoundingClientRect().width));
  const toques = [...app.querySelectorAll('button, a[href], input, select, summary, [role=button]')].filter(vis);
  const chicos = toques.filter(e => { const r = e.getBoundingClientRect(); return (r.height < 43.5 || r.width < 43.5) && !(e.tagName === 'INPUT' && /text|search|password/.test(e.type)); });
  const cortados = [...app.querySelectorAll('*')].filter(e => vis(e) && !e.closest('.lector') && e.children.length === 0 && e.scrollWidth > e.clientWidth + 1 && /hidden|clip/.test(getComputedStyle(e).overflowX) && e.textContent.trim().length > 3);
  const fuera = [...app.querySelectorAll('*')].filter(e => vis(e) && e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('[style*="overflow"], .te-ideas, .glo-mazo, .carrusel, .te-lee-carril'));
  const principales = [...app.querySelectorAll('.btn.morado, .btn.te-sig')].filter(vis);
  const letra = [...app.querySelectorAll('p, li, span, button, a, td, dd, dt, label')].filter(e => vis(e) && e.children.length === 0 && e.textContent.trim().length > 2).map(e => parseFloat(getComputedStyle(e).fontSize));
  return { pantallasDeAlto: +(document.documentElement.scrollHeight / innerHeight).toFixed(1), anchoUsado: Math.round(100 * anchoMax / (innerWidth - lateral)),
    principales: principales.length, principalesArriba: principales.filter(e => e.getBoundingClientRect().top < innerHeight).length,
    toques: toques.length, toquesChicos: chicos.length, ejemplosChicos: chicos.slice(0, 4).map(e => `${(e.textContent || e.getAttribute('aria-label') || e.className).trim().slice(0, 24)} ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`),
    cortados: cortados.slice(0, 4).map(e => e.textContent.trim().slice(0, 40)), desborde: fuera.length, letraChica: letra.filter(x => x > 0 && x < 13).length, letras: letra.length };
};

(async () => {
  const nav = await L.navegador(chromium);
  const res = [];
  for (const pant of pants.split(',')) {
    const pg = await L.pagina(nav, pant, { tema });
    const tactil = !!L.PANTALLAS[pant].tactil;
    const toma = async n => { await pg.waitForTimeout(350); await pg.screenshot({ path: path.join(dir, `${pant}-${n}.png`) });
      const m = await pg.evaluate(medir); res.push(Object.assign({ pantalla: pant, vista: n }, m)); console.log(pant, n, JSON.stringify(m)); };
    const ir = async h => { await pg.goto('about:blank'); await pg.goto(`${L.BASE}/app/${h}`); await pg.waitForTimeout(900); };
    const tocar = async sel => { const l = pg.locator(sel).first(); if (!(await l.count())) return false; await l.scrollIntoViewIfNeeded(); if (tactil) await l.tap(); else await l.click(); return true; };
    try {
      await ir(`#/unidad/${U}`); await toma('unidad');
      await ir(`#/unidad/${U}/teoria/ficha`); await toma('ideas');
      // Con todas las ideas hechas: Ejemplos abiertos y la ficha de repaso completa.
      await pg.evaluate(u => { const est = JSON.parse(localStorage.getItem('lab-v1')); est.prefs = { pistaGlo: true }; est.teoria = { [u]: { ideas: {} } };
        for (const i of window.Teoria.unidades[u].ideas) est.teoria[u].ideas[i.id] = { casos: 3, hecha: true, prediccion: i.predice.opciones[0].id, momento: 'regla' };
        localStorage.setItem('lab-v1', JSON.stringify(est)); }, U);
      await ir(`#/unidad/${U}/teoria/ficha`); await toma('ideas-hechas');
      await ir(`#/unidad/${U}/teoria/ejemplos`); await toma('ejemplos');
      if (await tocar('.te-ej-ver>summary')) await toma('ejemplos-solucion');
      await ir(`#/unidad/${U}/teoria/glosario`); await toma('glosario');
      if (await tocar('.glo-repasar, button:has-text("Repasar con tarjetas")')) await toma('glosario-tarjetas');
      await ir(`#/unidad/${U}/ejercicios`); await toma('ejercicios');
      const hrefs = await pg.evaluate(() => [...document.querySelectorAll('#app a[href]')].map(a => a.getAttribute('href')));
      const practica = hrefs.find(h => /^#\/practica\//.test(h)), papel = hrefs.find(h => /^#\/papel\//.test(h));
      if (practica) { await ir(practica); await toma('practica');
        if (await tocar('#app .alt')) { await tocar('#app .btn.morado'); await toma('practica-respondida'); } }
      if (papel) { await ir(papel); await toma('papel'); }
      await ir(`#/unidad/${U}/examen`); await toma('examen');
      if (await tocar('#empezar')) { await toma('examen-pregunta'); if (await tocar('#app .alt')) await toma('examen-elegida'); }
      await ir(`#/unidad/${U}/pregunta`); await toma('pregunta');
    } catch (e) { console.log('ERROR', pant, String(e).slice(0, 200)); }
    if (pg.errores.length) console.log('JS', pg.errores.join(' | ').slice(0, 300));
    await pg.context().close();
  }
  await nav.close();
  fs.writeFileSync(path.join(dir, 'medidas.json'), JSON.stringify(res, null, 1));
})();
