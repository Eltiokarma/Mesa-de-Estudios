/*
 * Piezas comunes para probar la pestaña «Laboratorio» de la teoría con Playwright (docs/laboratorio.md).
 * Sirve la app con `python3 -m http.server <puerto>` desde la raíz del repo (herramientas/servidor.js se cuelga con carga).
 */
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..', '..');
const BASE = process.env.LAB_BASE || 'http://localhost:4174';

const PANTALLAS = {
  'pc-1366': { width: 1366, height: 768 },
  'pc-1333': { width: 1333, height: 790 },
  'pc-1920': { width: 1920, height: 1080 },
  'tableta': { width: 820, height: 1180, tactil: true },
  'tableta-echada': { width: 1180, height: 820, tactil: true },
  'cel-360': { width: 360, height: 780, tactil: true },
  'cel-390': { width: 390, height: 844, tactil: true },
};

// Todas las unidades del catálogo que tienen teoría: [{ id, curso }].
function unidades() {
  const cat = JSON.parse(fs.readFileSync(path.join(RAIZ, 'app/datos/catalogo.json'), 'utf8'));
  const ids = [];
  for (const c of cat.cursos) for (const u of c.unidades || []) if (u.teoria) ids.push({ id: u.id, curso: c.id });
  return ids;
}

async function navegador(chromium) {
  return chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
}

// Una página con la app abierta sin registro y con las unidades cerradas abiertas (solo para la prueba).
async function pagina(nav, pantalla, { tema = 'light', reducido = true } = {}) {
  const p = PANTALLAS[pantalla] || pantalla;
  const ctx = await nav.newContext({ viewport: { width: p.width, height: p.height }, hasTouch: !!p.tactil, isMobile: !!p.tactil,
    deviceScaleFactor: p.dsf || 1, colorScheme: tema, reducedMotion: reducido ? 'reduce' : 'no-preference', serviceWorkers: 'block' });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('lab-v1')) localStorage.setItem('lab-v1', JSON.stringify({ uni: 'unmsm', grado: 'pre' })); } catch (e) { /* nada */ } });
  await ctx.route('**/app/app.js', async r => {
    const res = await r.fetch(); let t = await res.text();
    t = t.replace('if (!st.abierta) return vCerrada(c, u, st.faltan);', '');
    await r.fulfill({ response: res, body: t });
  });
  const pg = await ctx.newPage();
  pg.errores = [];
  pg.on('pageerror', e => pg.errores.push(String(e)));
  return pg;
}

// Abre el laboratorio de una unidad y, si se pide, una mesa por su id. Devuelve los ids de las mesas.
async function abrirLab(pg, unidad, mesa) {
  const url = `${BASE}/app/#/unidad/${unidad}/teoria/laboratorio`;
  const nueva = pg.url() !== url;
  if (nueva) { await pg.goto('about:blank'); await pg.goto(url); }
  await pg.waitForSelector('.te-labo .te-fig svg, .te-labo .te-fig canvas', { timeout: 20000 });
  // Dónde deja la página el laboratorio al entrar (en el celular baja sola hasta la barra de la mesa): la «primera pantalla».
  if (nueva) await pg.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => { window.__labEntrada = scrollY; r(); }))));
  if (mesa) {
    await pg.evaluate(id => { const b = document.querySelector(`.te-labo [data-mesa="${CSS.escape(id)}"]`); if (b) b.click(); }, mesa);
    await pg.waitForTimeout(60);
  }
  return pg.evaluate(() => [...new Set([...document.querySelectorAll('.te-labo [data-mesa]')].map(b => b.dataset.mesa))]);
}

// «Juega» o «Mira» de cada idea de una unidad: deja todas las ideas en ese momento (como si el alumno hubiera llegado
// ahí) y devuelve sus ids. Después, `irIdea` pasa de una idea a otra sin recargar.
async function abrirIdeas(pg, unidad, momento) {
  await pg.goto('about:blank');
  await pg.goto(`${BASE}/app/#/unidad/${unidad}/teoria/ficha`);
  await pg.waitForFunction(u => window.Teoria && window.Teoria.unidades && window.Teoria.unidades[u], unidad, { timeout: 20000 });
  const ideas = await pg.evaluate(([u, m]) => {
    const def = window.Teoria.unidades[u], ids = def.ideas.filter(i => i[m === 'juega' ? 'juega' : 'mira']).map(i => i.id);
    const est = JSON.parse(localStorage.getItem('lab-v1') || '{}');
    est.uni = est.uni || 'unmsm'; est.grado = est.grado || 'pre'; est.prefs = Object.assign({}, est.prefs, { pistaGlo: true });
    est.teoria = est.teoria || {}; est.teoria[u] = { ideas: {} };
    for (const id of ids) est.teoria[u].ideas[id] = { casos: 0, momento: m, prediccion: m === 'mira' ? 'x' : undefined };
    localStorage.setItem('lab-v1', JSON.stringify(est));
    return ids;
  }, [unidad, momento]);
  if (ideas.length) { await pg.goto('about:blank'); await pg.goto(`${BASE}/app/#/unidad/${unidad}/teoria/${ideas[0]}`); await pg.waitForSelector(`.te-idea[data-m="${momento}"]`, { timeout: 20000 }); }
  return ideas;
}
async function irIdea(pg, unidad, idea, momento) {
  const h = `#/unidad/${unidad}/teoria/${idea}`;
  if (await pg.evaluate(() => location.hash) !== h) await pg.evaluate(x => { location.hash = x; }, h);
  await pg.waitForFunction(([x, m]) => location.hash === x && document.querySelector(`.te-idea[data-m="${m}"] .te-fig`), [h, momento], { timeout: 15000 });
  // Dónde deja la página la app al entrar a ese momento (en «Juega» y «Mira» sube la tarjeta al borde).
  await pg.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { window.__labEntrada = scrollY; r(); }, 30)))));
}

module.exports = { RAIZ, BASE, PANTALLAS, unidades, navegador, pagina, abrirLab, abrirIdeas, irIdea };
