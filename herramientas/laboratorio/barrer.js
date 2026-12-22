#!/usr/bin/env node
/*
 * Barrido del laboratorio (docs/laboratorio.md): abre todas las mesas de todas las unidades en cada pantalla y comprueba
 * el punto 1 del encargo del 22 dic 2026: al llevar cada control a la vista, el dibujo completo, la lectura y ese
 * control se ven a la vez (nada tapado ni cortado). También anota la primera pantalla, los botones y los controles
 * que no actúan.
 *
 *   python3 -m http.server 4174 &            (desde la raíz del repo)
 *   node herramientas/laboratorio/barrer.js [--que laboratorio|juega|mira] [--pantallas pc-1366,cel-360] [--unidades fisica.estatica,…] [--hilos 4] [--salida archivo.json]
 */
const { chromium } = require('playwright');
const fs = require('fs');
const L = require('./lib.js');

const arg = n => { const k = process.argv.indexOf(`--${n}`); return k > 0 ? process.argv[k + 1] : null; };
const pantallas = (arg('pantallas') || 'pc-1366,pc-1333,pc-1920,tableta-echada,tableta,cel-390,cel-360').split(',');
const filtro = arg('unidades') ? arg('unidades').split(',') : null;
const HILOS = +(arg('hilos') || 4);
const salida = arg('salida');
const QUE = arg('que') || 'laboratorio';      // laboratorio | juega | mira

// Corre dentro de la página: mide la mesa abierta.
const medir = (raizSel = '.te-labo') => new Promise(fin => {
  // La barra de «Atrás / Siguiente», cuando no va pegada al borde (computadora), no puede quedar encima de nada (22 dic: tapaba al gato).
  const barraTapa = () => { const b = document.querySelector('.te-idea .te-accion'); if (!b || getComputedStyle(b).position === 'sticky') return [];
    const r = b.getBoundingClientRect(); return [...document.querySelectorAll('.te-idea .te-dice, .te-idea .te-control, .te-idea .te-paso, .te-idea .te-reinicio')].filter(e => { const q = e.getBoundingClientRect(); return q.height && q.top < r.bottom - 2 && q.bottom > r.top + 2 && q.left < r.right && q.right > r.left; }).map(e => `botones encima de ${e.className}`); };
  const lab = document.querySelector(raizSel);
  const q = s => lab.querySelector(s);
  const nav = document.querySelector('#nav'), rn = nav && nav.getBoundingClientRect();
  const limite = rn && rn.width < innerWidth * 0.9 && rn.top > innerHeight / 2 ? rn.top : (rn && rn.top > innerHeight / 2 ? rn.top : innerHeight);
  const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const dentro = el => { const r = el.getBoundingClientRect(); return r.top >= -1 && r.bottom <= limite + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
  const destapado = (el, caja) => { const r = el.getBoundingClientRect();
    return [[r.left + r.width / 2, r.top + 4], [r.left + r.width / 2, r.bottom - 4]].every(([x, y]) => { const t = document.elementFromPoint(x, y); return !!t && (el.contains(t) || t.contains(el) || (!!caja && caja.contains(t))); }); };
  const fig = q('.te-fig'), lec = q('.te-lectura');
  const dibujo = fig.querySelector('svg, canvas') || fig;
  // Lo que se toca: cada deslizador con sus − y + (la fila entera) y cada botón de un grupo de opciones.
  const controles = [...lab.querySelectorAll('.te-controles .te-control:not(.te-opc), .te-controles .te-opc button[data-v]')].filter(visible);
  const botones = [...lab.querySelectorAll('button')].filter(visible);
  const r = { controles: lab.querySelectorAll('.te-controles .te-control').length, inactivos: lab.querySelectorAll('.te-controles .te-control.no-actua').length,
    botones: botones.length, principales: [...lab.querySelectorAll('.btn.morado')].filter(visible).length,
    manijas: fig.querySelectorAll('.te-manija').length, vivo: !!fig.querySelector('canvas'),
    figAlto: Math.round(dibujo.getBoundingClientRect().height), figAncho: Math.round(dibujo.getBoundingClientRect().width),
    lecAlto: Math.round(lec.getBoundingClientRect().height), limite: Math.round(limite), fallas: [] };
  const entrada = window.__labEntrada || 0;
  scrollTo(0, entrada);
  const paso = (k) => {
    if (k === 0) {   // primera pantalla: el dibujo entero y, si hay controles, el primero
      r.primera = dentro(dibujo) && (!controles.length || dentro(controles[0]));
      r.primeraFig = dentro(dibujo);
      const t = barraTapa(); if (t.length) r.fallas.push({ control: 'al entrar', que: t });
    }
    if (k >= controles.length) { scrollTo(0, entrada); return fin(r); }
    const c = controles[k];
    // Como lo haría alguien: desplazar lo mínimo para ver el control; si así queda tapado o cortado, centrarlo.
    const mirar = () => {
      const f = [];
      if (!dentro(dibujo)) f.push('dibujo fuera');
      else if (!destapado(dibujo, fig)) f.push('dibujo tapado');   // un rótulo de la escena 3D encima del lienzo es parte del dibujo
      if (lec.textContent.trim()) { if (!dentro(lec)) f.push('lectura fuera'); else if (!destapado(lec)) f.push('lectura tapada'); }
      if (!dentro(c)) f.push('control fuera'); else if (!destapado(c)) f.push('control tapado');
      return f;
    };
    c.scrollIntoView({ block: 'nearest' });
    requestAnimationFrame(() => {
      let f = mirar();
      if (!f.length) return paso(k + 1);
      c.scrollIntoView({ block: 'center' });
      requestAnimationFrame(() => {
        f = mirar();
        if (f.length) r.fallas.push({ control: c.dataset.c || `${c.closest('.te-control').dataset.c}=${c.dataset.v}`, que: f });
        paso(k + 1);
      });
    });
  };
  requestAnimationFrame(() => paso(0));
});

// «Mira»: en cada paso, el dibujo entero, el texto del paso y el botón que avanza se ven juntos.
const medirMira = () => new Promise(fin => {
  // La barra de «Atrás / Siguiente», cuando no va pegada al borde (computadora), no puede quedar encima de nada (22 dic: tapaba al gato).
  const barraTapa = () => { const b = document.querySelector('.te-idea .te-accion'); if (!b || getComputedStyle(b).position === 'sticky') return [];
    const r = b.getBoundingClientRect(); return [...document.querySelectorAll('.te-idea .te-dice, .te-idea .te-control, .te-idea .te-paso, .te-idea .te-reinicio')].filter(e => { const q = e.getBoundingClientRect(); return q.height && q.top < r.bottom - 2 && q.bottom > r.top + 2 && q.left < r.right && q.right > r.left; }).map(e => `botones encima de ${e.className}`); };
  const idea = document.querySelector('.te-idea'), fig = idea.querySelector('.te-fig'), sig = idea.querySelector('.te-sig');
  const dibujo = () => fig.querySelector('svg, canvas') || fig, pie = () => idea.querySelector('.te-paso');
  const dentro = el => { const r = el.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
  const destapado = el => { const r = el.getBoundingClientRect();
    return [[r.left + r.width / 2, r.top + 4], [r.left + r.width / 2, r.bottom - 4]].every(([x, y]) => { const t = document.elementFromPoint(x, y); return !!t && (el.contains(t) || t.contains(el)); }); };
  const mirar = () => { const f = [], d = dibujo(), p = pie();
    if (!dentro(d)) f.push('dibujo fuera'); else if (!destapado(d)) f.push('dibujo tapado');
    if (p && p.textContent.trim()) { if (!dentro(p)) f.push('paso fuera'); else if (!destapado(p)) f.push('paso tapado'); }
    f.push(...barraTapa());
    if (!dentro(sig)) f.push('botón fuera'); else if (!destapado(sig)) f.push('botón tapado');
    return f; };
  const vis = b => b.getBoundingClientRect().width > 0;
  const r = { pasos: 0, figAlto: Math.round(dibujo().getBoundingClientRect().height), vivo: !!fig.querySelector('canvas'), fallas: [], controles: 0,
    botones: [...idea.querySelectorAll('button')].filter(vis).length, principales: [...idea.querySelectorAll('.btn.morado')].filter(vis).length };
  scrollTo(0, window.__labEntrada || 0);
  const espera = fn => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(fn, 40)));
  espera(() => {
    const f0 = mirar(); r.primera = !f0.length; r.primeraFig = !f0.some(x => x.startsWith('dibujo'));
    if (f0.length) r.fallas.push({ control: 'paso 1 (al entrar)', que: f0 });
    const paso = () => {
      if (!/^Paso /.test(sig.textContent) || r.pasos > 12) return fin(r);
      r.pasos++; const n = sig.textContent; sig.click();
      espera(() => { const f = mirar(); if (f.length) r.fallas.push({ control: n.trim(), que: f }); paso(); });
    };
    paso();
  });
});

async function trabajadorIdeas(nav, pantalla, cola, res, que) {
  let pg = await L.pagina(nav, pantalla);
  for (let u; (u = cola.shift());) {
    try {
      const ideas = await L.abrirIdeas(pg, u.id, que);
      for (const i of ideas) {
        await L.irIdea(pg, u.id, i, que);
        await pg.waitForTimeout(100);
        if (await pg.$('.te-idea .te-fig canvas')) await pg.waitForTimeout(250);
        const r = await Promise.race([que === 'mira' ? pg.evaluate(medirMira) : pg.evaluate(medir, '.te-idea'), new Promise((_, no) => setTimeout(() => no(new Error(`la idea ${i} no respondió en 20 s`)), 20000))]);
        res.push(Object.assign({ unidad: u.id, mesa: i, pantalla }, r));
      }
    } catch (e) {
      res.push({ unidad: u.id, pantalla, error: String(e).slice(0, 200) });
      const errs = pg.errores; await pg.context().close().catch(() => {}); pg = await L.pagina(nav, pantalla); pg.errores.push(...errs);
    }
    if (pg.errores.length) { res.push({ unidad: u.id, pantalla, error: 'JS: ' + pg.errores.join(' | ').slice(0, 300) }); pg.errores.length = 0; }
  }
  await pg.context().close();
}

async function trabajador(nav, pantalla, cola, res) {
  let pg = await L.pagina(nav, pantalla);
  for (let u; (u = cola.shift());) {
    try {
      const mesas = await L.abrirLab(pg, u.id);
      for (const m of mesas) {
        await L.abrirLab(pg, u.id, m).catch(() => {});
        await pg.evaluate(id => { const b = document.querySelector(`.te-labo [data-mesa="${CSS.escape(id)}"]`); if (b && b.getAttribute('aria-pressed') !== 'true' && b.getAttribute('aria-current') !== 'true') b.click(); }, m);
        await pg.waitForTimeout(120);
        if (await pg.$('.te-labo .te-fig canvas')) await pg.waitForTimeout(250);
        // Si la página se cuelga (un bucle de medidas, por ejemplo), no se espera para siempre: se anota y se sigue.
        const r = await Promise.race([pg.evaluate(medir), new Promise((_, no) => setTimeout(() => no(new Error(`la mesa ${m} no respondió en 15 s`)), 15000))]);
        res.push(Object.assign({ unidad: u.id, mesa: m, pantalla }, r));
      }
    } catch (e) {
      res.push({ unidad: u.id, pantalla, error: String(e).slice(0, 200) });
      const errs = pg.errores; await pg.context().close().catch(() => {}); pg = await L.pagina(nav, pantalla); pg.errores.push(...errs);
    }
    if (pg.errores.length) { res.push({ unidad: u.id, pantalla, error: 'JS: ' + pg.errores.join(' | ').slice(0, 300) }); pg.errores.length = 0; }
  }
  await pg.context().close();
}

(async () => {
  const us = L.unidades().filter(u => !filtro || filtro.includes(u.id));
  const nav = await L.navegador(chromium);
  const res = [];
  for (const p of pantallas) {
    const cola = us.slice();
    await Promise.all(Array.from({ length: HILOS }, () => (QUE === 'laboratorio' ? trabajador(nav, p, cola, res) : trabajadorIdeas(nav, p, cola, res, QUE))));
    const de = res.filter(x => x.pantalla === p && !x.error);
    const ok = de.filter(x => !x.fallas.length).length;
    console.log(`${p}: ${ok} de ${de.length} ${QUE === 'laboratorio' ? 'mesas' : `ideas (${QUE})`} pasan · primera pantalla lista: ${de.filter(x => x.primera).length} · errores: ${res.filter(x => x.pantalla === p && x.error).length}`);
  }
  await nav.close();
  if (salida) fs.writeFileSync(salida, JSON.stringify(res));
  const mal = res.filter(x => x.error);
  for (const x of mal.slice(0, 20)) console.log('ERROR', x.unidad, x.pantalla, x.error);
})();
