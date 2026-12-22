#!/usr/bin/env node
/*
 * Capturas del laboratorio con toques reales (docs/laboratorio.md): la entrada de cada mesa, la pantalla al usar su último
 * control y una tira de cuadros moviéndolo (ratón en computadora, dedo en celular). Sirve para comparar antes y después.
 *
 *   LAB_BASE=http://localhost:4174 node herramientas/laboratorio/capturar.js <carpeta> <etiqueta> [pantallas] [tema]
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const L = require('./lib.js');

const MUESTRA = [
  ['fisica.estatica', 'caja-con-masa'], ['fisica.estatica', 'equilibrio-3d'],
  ['fisica.movimiento-rectilineo', 'pista-y-grafica-3d'], ['fisica.movimiento-rectilineo', 'encuentro-libre'],
  ['trigonometria.recta-en-el-plano', 'triangulo-libre'], ['geometria.geometria-analitica', 'reparto-libre'],
  ['quimica.recursos-naturales', 'plantas-3d'], ['quimica.propiedades-periodicas', 'tres-propiedades'],
  ['aritmetica.magnitudes-proporcionales', 'parejas-3d'], ['algebra.numeros-reales', 'dos-intervalos'],
  ['razonamiento-matematico.razonamiento-deductivo', 'marca-tu-cuadro'], ['razonamiento-verbal.analogias', 'taller'],
];
const [dir, etq, pants = 'pc-1333,cel-360', tema = 'light'] = process.argv.slice(2);
if (!dir || !etq) { console.error('uso: capturar.js <carpeta> <etiqueta> [pantallas] [tema]'); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });

(async () => {
  const nav = await L.navegador(chromium);
  const medidas = [];
  for (const pant of pants.split(',')) {
    const tactil = !!L.PANTALLAS[pant].tactil;
    for (const [u, m] of MUESTRA) {
      const pg = await L.pagina(nav, pant, { tema });
      const base = path.join(dir, `${etq}-${pant}-${m}`);
      try {
        await L.abrirLab(pg, u, m);
        await pg.waitForTimeout(await pg.$('.te-labo .te-fig canvas') ? 900 : 250);
        await pg.screenshot({ path: `${base}-entrada.png` });
        // El último deslizador que actúa (o, si no hay, el último control): ahí se nota si el dibujo se queda a la vista.
        const sel = await pg.evaluate(() => {
          const cs = [...document.querySelectorAll('.te-labo .te-controles .te-control:not(.no-actua)')];
          const d = cs.filter(c => c.querySelector('input[type=range]')).pop() || cs.pop();
          return d ? d.dataset.c : null;
        });
        if (sel) {
          const ctl = pg.locator(`.te-labo .te-control[data-c="${sel}"]`);
          const mas = ctl.locator('button[data-paso="1"], button[data-v]').last();
          const cuadro = async k => pg.screenshot({ path: `${base}-c${k}.png` });
          await mas.scrollIntoViewIfNeeded();
          if (tactil) { for (let k = 0; k < 6; k++) { await mas.tap(); await pg.waitForTimeout(120); await cuadro(k); } }
          else {
            const barra = ctl.locator('input[type=range]');
            if (await barra.count()) {
              const b = await barra.boundingBox();
              await pg.mouse.move(b.x + b.width * 0.15, b.y + b.height / 2); await pg.mouse.down();
              for (let k = 0; k < 6; k++) { await pg.mouse.move(b.x + b.width * (0.15 + 0.14 * (k + 1)), b.y + b.height / 2, { steps: 3 }); await pg.waitForTimeout(120); await cuadro(k); }
              await pg.mouse.up();
            } else { for (let k = 0; k < 6; k++) { await mas.click(); await pg.waitForTimeout(120); await cuadro(k); } }
          }
          await pg.waitForTimeout(200);
          await pg.screenshot({ path: `${base}-control.png` });
          medidas.push(Object.assign({ etq, pant, unidad: u, mesa: m, control: sel }, await pg.evaluate(s => {
            const r = e => { const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
            const lab = document.querySelector('.te-labo'), fig = lab.querySelector('.te-fig svg, .te-fig canvas');
            return { alto: innerHeight, dibujo: r(fig), lectura: r(lab.querySelector('.te-lectura')), control: r(lab.querySelector(`.te-control[data-c="${s}"]`)),
              botones: [...lab.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 0).length };
          }, sel)));
        }
      } catch (e) { console.log('ERROR', pant, u, m, String(e).slice(0, 160)); }
      if (pg.errores.length) console.log('JS', u, m, pg.errores.join(' | ').slice(0, 200));
      await pg.context().close();
    }
  }
  await nav.close();
  fs.writeFileSync(path.join(dir, `${etq}-medidas.json`), JSON.stringify(medidas, null, 1));
  for (const x of medidas) console.log(x.pant, x.mesa, 'dibujo', x.dibujo.join('–'), 'lectura', x.lectura.join('–'), 'control', x.control.join('–'), 'botones', x.botones);
})();
