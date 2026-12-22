#!/usr/bin/env node
/*
 * Barrido ligero del laboratorio (22 dic 2026): una captura por mesa de cada unidad, como abre, y su texto.
 *   node herramientas/auditoria-lab/barrido.js <carpeta> [curso] [parte/de]     p. ej. … /tmp/barrido fisica 1/2
 * Por unidad deja <carpeta>/<curso>/<unidad>.png (las mesas una al lado de la otra, 360 × 640 cada una, en el orden del
 * laboratorio) y <unidad>.txt (título, pieza, consigna, controles, lectura y reto de cada mesa). Usa el visor de
 * herramientas/mesa-1/armar-visor.js y clics reales en la ficha de cada mesa.
 */
'use strict';
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const RAIZ = path.join(__dirname, '..', '..');
const [dir, soloCurso, parte] = process.argv.slice(2);
if (!dir) { console.error('Uso: node herramientas/auditoria-lab/barrido.js <carpeta> [curso] [parte/de]'); process.exit(1); }
const cat = JSON.parse(fs.readFileSync(path.join(RAIZ, 'app/datos/catalogo.json'), 'utf8'));
let unidades = cat.cursos.filter(c => !soloCurso || c.id === soloCurso).flatMap(c => c.unidades.filter(u => u.teoria).map(u => ({ curso: c.id, id: u.id })));
if (parte) { const [k, n] = parte.split('/').map(Number); unidades = unidades.filter((_, i) => i % n === k - 1); }
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
let raizVisor = '';
const srv = http.createServer((q, r) => {
  const f = path.join(raizVisor, decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); r.end(b); } });
});
srv.listen(0, async () => {
  const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const u of unidades) {
    const nombre = u.id.split('.')[1], salida = path.join(dir, u.curso);
    if (fs.existsSync(path.join(salida, nombre + '.txt'))) continue;
    fs.mkdirSync(salida, { recursive: true });
    raizVisor = path.join(dir, '_visor' + process.pid);
    fs.rmSync(raizVisor, { recursive: true, force: true });
    const errores = [], texto = [], tomas = [];
    try {
      execFileSync('node', [path.join(RAIZ, 'herramientas/mesa-1/armar-visor.js'), u.id, raizVisor], { stdio: 'ignore' });
      const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1 });
      p.on('pageerror', e => errores.push(e.message));
      await p.goto(url);
      await p.waitForSelector('.te-controles, .te-labo', { timeout: 15000 });
      await p.waitForTimeout(1200);
      const mesas = (await p.evaluate(() => [...document.querySelectorAll('[data-mesa]')].map(x => [x.getAttribute('data-mesa'), x.textContent.trim()]))).filter((m, i, t) => t.findIndex(x => x[0] === m[0]) === i);
      for (const [id, titulo] of mesas) {
        await p.click(`[data-mesa="${id}"]`); await p.waitForTimeout(1700);
        await p.evaluate(() => { const e = document.querySelector('.te-consigna-arriba:not([hidden])') || document.querySelector('.te-fig'); if (e) e.scrollIntoView({ block: 'start' }); });
        await p.waitForTimeout(300);
        const f = path.join(salida, `_${nombre}-${tomas.length}.png`);
        await p.screenshot({ path: f }); tomas.push(f);
        const t = await p.evaluate(() => {
          const q = s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; };
          return { consigna: q('.te-consigna-arriba') || q('.te-consigna'), lectura: q('.te-lectura'), reto: q('.te-invita'), alt: q('#te-alt').slice(0, 300),
            controles: [...document.querySelectorAll('.te-controles > *')].map(g => g.innerText.replace(/\s+/g, ' ').trim()).join(' | '), vivo: !!document.querySelector('.te-fig canvas') };
        });
        texto.push(`== ${tomas.length}. ${titulo} (id ${id}; ${t.vivo ? '3D' : '2D'})\n` + Object.entries(t).filter(([k]) => k !== 'vivo').map(([k, v]) => `${k}: ${v}`).join('\n'));
      }
      await p.close();
      if (tomas.length) execFileSync('python3', ['-c', `
import sys
from PIL import Image
fs = sys.argv[2:]
h = Image.new('RGB', (360 * len(fs), 640), 'white')
for i, f in enumerate(fs): h.paste(Image.open(f), (360 * i, 0))
h.save(sys.argv[1])`, path.join(salida, nombre + '.png'), ...tomas]);
      for (const f of tomas) fs.unlinkSync(f);
    } catch (e) { errores.push('barrido: ' + e.message.split('\n')[0]); }
    fs.writeFileSync(path.join(salida, nombre + '.txt'), `# ${u.id}\n` + texto.join('\n\n') + (errores.length ? '\n\nERRORES:\n' + [...new Set(errores)].join('\n') : '') + '\n');
    console.log(u.id, tomas.length, errores.length ? 'ERRORES ' + errores[0] : '');
  }
  await b.close(); srv.close();
});
