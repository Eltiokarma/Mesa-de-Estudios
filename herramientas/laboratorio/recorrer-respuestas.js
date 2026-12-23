/*
 * Recorre Práctica y el simulacro de una unidad respondiendo de verdad (acierto, error, «No sé», en blanco) y deja
 * capturas y medidas (docs/auditoria-respuestas.md). Sirve la app con `python3 -m http.server 4174` desde la raíz.
 *   node herramientas/laboratorio/recorrer-respuestas.js <pc|cel> <modulo> <unidad> [todo|largo|practica|examen]
 * «largo» sigue hasta la prueba final y su resultado. Las capturas van a SALIDA (por defecto ./capturas-respuestas).
 * Solo para saber cuál es la correcta, expone el problema en window.__p y window.__preg al servir app.js y practica.js.
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [, , pant, mod, uni, modo = 'todo'] = process.argv;
const P = { pc: { width: 1366, height: 768 }, cel: { width: 360, height: 780, tactil: true } }[pant];
const OUT = process.env.SALIDA || path.join(process.cwd(), 'capturas-respuestas'); fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:4174';
const tag = `${uni.split('.')[1]}-${pant}`;
const info = { pant, mod, uni, pasos: [] };
(async () => {
  const nav = await chromium.launch();
  const ctx = await nav.newContext({ viewport: { width: P.width, height: P.height }, hasTouch: !!P.tactil, isMobile: !!P.tactil, deviceScaleFactor: 2, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('lab-v1')) localStorage.setItem('lab-v1', JSON.stringify({ uni: 'unmsm', grado: 'pre' })); } catch (e) {} });
  await ctx.route('**/app/app.js', async r => { const res = await r.fetch(); let t = await res.text();
    t = t.replace('if (!st.abierta) return vCerrada(c, u, st.faltan);', '');
    t = t.replace("const resp = guardado ? preguntas.map", "window.__preg = preguntas; const resp = guardado ? preguntas.map");
    await r.fulfill({ response: res, body: t }); });
  await ctx.route('**/app/practica.js', async r => { const res = await r.fetch(); let t = await res.text();
    t = t.replace("const p = gen.generar(`${est.alumno}-${n}${idea ? '-' + idea : ''}`, opcionesGen);", "const p = gen.generar(`${est.alumno}-${n}${idea ? '-' + idea : ''}`, opcionesGen); window.__p = p;");
    await r.fulfill({ response: res, body: t }); });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  const medir = (nombre) => pg.evaluate((nombre) => {
    const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height), w: Math.round(b.width) }; };
    const alts = [...document.querySelectorAll('.alt')].map(e => { const b = e.getBoundingClientRect(); return { t: e.innerText.replace(/\s+/g, ' ').slice(0, 60), top: Math.round(b.top), bottom: Math.round(b.bottom), cls: e.className }; });
    const nav = document.getElementById('nav'); const navTop = nav && !nav.hidden && getComputedStyle(nav).display !== 'none' ? Math.round(nav.getBoundingClientRect().top) : null;
    const desb = document.documentElement.scrollWidth > innerWidth;
    return { nombre, scrollY: Math.round(scrollY), alto: document.documentElement.scrollHeight, pantallas: +(document.documentElement.scrollHeight / innerHeight).toFixed(2), vh: innerHeight, navTop, desb,
      enun: r('.enun'), datos: r('.datos, .caja-datos'), fig: r('.fig-gen, .kit-escena'), preg: r('.preg'), alts, retro: r('#retro .retro'), retroTxt: (document.querySelector('#retro') || {}).innerText || '', sol: r('#sol, #extra'), otro: r('#otro'), mascota: r('.retro-fila > :first-child'),
      h1: (document.querySelector('h1') || {}).innerText, subs: [...document.querySelectorAll('#app > .sub, #app > p.sub')].map(e => e.innerText) };
  }, nombre);
  const cap = async (nombre, full) => { await pg.waitForTimeout(350); const m = await medir(nombre); info.pasos.push(m);
    await pg.screenshot({ path: path.join(OUT, `${tag}-${nombre}.png`) });
    if (full) await pg.screenshot({ path: path.join(OUT, `${tag}-${nombre}-full.png`), fullPage: true }); return m; };
  const tocar = async sel => { const l = pg.locator(sel).first(); await l.scrollIntoViewIfNeeded(); if (P.tactil) await l.tap(); else await l.click(); };

  if (modo !== 'examen') {
    await pg.goto(`${BASE}/app/#/practica/${mod}/${uni}`);
    await pg.waitForSelector('.alt', { timeout: 20000 });
    await cap('p0-entrada1');
    for (let k = 0; k < 3; k++) { await pg.waitForTimeout(600); await tocar(k === 1 ? '.alt.nose' : '.alt'); }
    await pg.waitForSelector('.alt'); await pg.waitForTimeout(700);
    info.viva = await pg.evaluate(() => !!document.querySelector('.practica.viva')); info.arrastra = await pg.evaluate(() => !!document.querySelector('#comprobar'));
    // 1: acierto
    await cap('p1-pregunta');
    const responder = async (tipo) => {
      await pg.waitForTimeout(600);
      if (await pg.evaluate(() => !!document.querySelector('#comprobar'))) {
        if (tipo === 'nose') return tocar('#nose');
        const ok = await pg.evaluate(() => window.__p.alternativas.find(a => a.correcta).valor);
        if (tipo === 'bien') { await pg.evaluate(v => { const l = document.getElementById('lienzo'); l.focus(); }, ok);
          // mueve con teclado hasta el valor
          for (let j = 0; j < 400; j++) { const now = await pg.evaluate(() => +document.getElementById('lienzo').getAttribute('aria-valuenow')); if (Math.abs(now - ok) < 1e-9) break; await pg.keyboard.press(now < ok ? 'ArrowUp' : 'ArrowDown'); await pg.waitForTimeout(25); } }
        else { const mal = await pg.evaluate(() => window.__p.alternativas.find(a => !a.correcta).valor); await pg.evaluate(() => document.getElementById('lienzo').focus());
          for (let j = 0; j < 400; j++) { const now = await pg.evaluate(() => +document.getElementById('lienzo').getAttribute('aria-valuenow')); if (Math.abs(now - mal) < 1e-9) break; await pg.keyboard.press(now < mal ? 'ArrowUp' : 'ArrowDown'); await pg.waitForTimeout(25); } }
        return tocar('#comprobar');
      }
      if (tipo === 'nose') return tocar('.alt.nose');
      const letra = await pg.evaluate(t => { const a = window.__p.alternativas; return (t === 'bien' ? a.find(x => x.correcta) : a.find(x => !x.correcta && x.error)).letra; }, tipo);
      return tocar(`.alt[data-letra="${letra}"]`);
    };
    await responder('bien'); await pg.waitForTimeout(900); await cap('p1-acierto', true);
    await tocar('#otro'); await pg.waitForSelector('.alt:not(:disabled), #comprobar'); await pg.waitForTimeout(500);
    await cap('p2-pregunta');
    await responder('mal'); await pg.waitForTimeout(900); await cap('p2-error', true);
    await tocar('#otro'); await pg.waitForTimeout(700);
    await responder('nose'); await pg.waitForTimeout(900); await cap('p3-nose', true);
    if (modo === 'largo') { // hasta la prueba final y el resultado
      for (let k = 0; k < 4; k++) { await tocar('#otro'); await pg.waitForTimeout(700); await responder(k % 2 ? 'mal' : 'bien'); await pg.waitForTimeout(700);
        if (await pg.evaluate(() => !!document.getElementById('irSalida'))) break; }
      await tocar('#otro'); await pg.waitForTimeout(700);
      if (await pg.evaluate(() => !!document.getElementById('irSalida'))) { await pg.evaluate(() => scrollTo(0, 0)); await cap('p4-aviso-salida'); await tocar('#irSalida'); await pg.waitForTimeout(600); await cap('p5-salida1');
        for (let k = 0; k < 3; k++) { await pg.waitForTimeout(600); await tocar('.alt'); } await pg.waitForTimeout(600); await cap('p6-resultado', true); }
    }
  }
  if (modo !== 'practica') {
    await pg.goto('about:blank'); await pg.goto(`${BASE}/app/#/unidad/${uni}/examen`);
    await pg.waitForSelector('#empezar', { timeout: 20000 }); await cap('x0-intro');
    await tocar('#empezar'); await pg.waitForSelector('.ex-preg');
    const plan = ['bien', 'mal', 'blanco', 'mal', 'bien'];
    const n = await pg.evaluate(() => window.__preg.length);
    for (let k = 0; k < n; k++) {
      await pg.waitForTimeout(300); if (k < 2) await cap(`x${k + 1}-pregunta`, k === 0);
      const t = plan[k] || 'bien';
      if (t !== 'blanco') { const letra = await pg.evaluate(([k, t]) => { const a = window.__preg[k].p.alternativas; return (t === 'bien' ? a.find(x => x.correcta) : (a.find(x => !x.correcta && x.error) || a.find(x => !x.correcta))).letra; }, [k, t]); await tocar(`.alt[data-letra="${letra}"]`); }
      if (k === 0) await cap('x1-marcada');
      if (k === n - 1) await cap('x5-ultima');
      await tocar('#sig');
    }
    await pg.waitForSelector('.ex-nota'); await cap('x6-resultado', true);
    info.rev = await pg.evaluate(() => [...document.querySelectorAll('.ex-rev')].map(e => ({ h: Math.round(e.getBoundingClientRect().height), txt: e.innerText.slice(0, 700) })));
    // abre la solución de la pregunta 2 (errada)
    await pg.evaluate(() => { const d = document.querySelectorAll('.ex-rev details')[1]; if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } });
    await cap('x7-solucion-abierta');
    await pg.evaluate(() => scrollTo(0, 0)); await tocar('#otro'); await pg.waitForSelector('#empezar'); await cap('x8-otro-intro');
  }
  info.errores = errs;
  fs.writeFileSync(path.join(OUT, `${tag}.json`), JSON.stringify(info, null, 1));
  await nav.close(); console.log(tag, 'ok', info.pasos.length, 'pasos', errs.length, 'errores');
})().catch(e => { console.error(tag, 'FALLA', e.message.split('\n')[0]); process.exit(1); });
