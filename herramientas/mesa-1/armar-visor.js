#!/usr/bin/env node
/*
 * Visor de una mesa del laboratorio para revisarla en el celular (Mesa 1.0, 15 dic 2026).
 *   node herramientas/mesa-1/armar-visor.js <unidad> <carpeta> [mesa]
 *   p. ej. node herramientas/mesa-1/armar-visor.js geometria.poliedros /tmp/visor
 * Copia a <carpeta> lo que el laboratorio de esa unidad necesita (estilos, app/teoria.js, el kit, three.js, los
 * `requiere`, el archivo de la unidad y su glosario) con las mismas rutas del repo, y escribe un index.html que abre el
 * laboratorio con el lector real de la app (Teoria.vista), sin cuentas ni medición. Las rutas absolutas de la app
 * («/nucleo/…») se vuelven relativas, para que la carpeta se pueda servir desde cualquier dirección (por ejemplo, como
 * artifact privado de claude.ai). Lee app/datos/catalogo.json: corre antes `npm run catalogo` si cambió la unidad.
 * [mesa]: el id de la mesa que se abre primero (por defecto, la primera del laboratorio).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..', '..');
const [unidad, destino, mesa] = process.argv.slice(2);
if (!unidad || !destino) { console.error('Uso: node herramientas/mesa-1/armar-visor.js <unidad> <carpeta> [mesa]'); process.exit(1); }

const cat = JSON.parse(fs.readFileSync(path.join(RAIZ, 'app/datos/catalogo.json'), 'utf8'));
const curso = cat.cursos.find(c => c.unidades.some(u => u.id === unidad));
if (!curso) { console.error('No está en el catálogo: ' + unidad); process.exit(1); }
const u = curso.unidades.find(x => x.id === unidad);
if (!u.teoria) { console.error('La unidad no tiene teoría: ' + unidad); process.exit(1); }

// Lo que app/teoria.js carga siempre (BASE y KIT_CSS) más lo que index.html de la app trae de entrada.
const BASE = ['/nucleo/kit/kit.js', '/nucleo/kit/vivo3d.js', '/nucleo/kit/ambiente3d.js', '/nucleo/geometria3d.js', '/nucleo/kit/trazo.js', '/nucleo/kit/linea-tiempo.js',
  '/nucleo/ecuacion.js', '/nucleo/glosario.js', '/nucleo/teoria.js', '/nucleo/kit/kit.css'];
const ENTRADA = ['/app/estilos.css', '/nucleo/mascota.css', '/nucleo/flechas-texto.js', '/nucleo/mapa.js', '/nucleo/mascota.js', '/app/teoria.js',
  '/app/vendor/three/three-mesa.min.js'];
const MASCOTAS = ['/app/mascotas/registro.json', ...fs.readdirSync(path.join(RAIZ, 'app/mascotas'), { withFileTypes: true })
  .filter(d => d.isDirectory()).flatMap(d => fs.readdirSync(path.join(RAIZ, 'app/mascotas', d.name)).map(f => `/app/mascotas/${d.name}/${f}`))];
const archivos = [...new Set([...ENTRADA, ...MASCOTAS, ...BASE, ...(u.teoria.requiere || []), u.teoria.archivo, `/app/datos/glosario/${curso.id}.json`])];

fs.mkdirSync(destino, { recursive: true });
for (const a of archivos) {
  const de = path.join(RAIZ, a);
  if (!fs.existsSync(de)) { console.warn('Falta (se omite): ' + a); continue; }
  const a2 = path.join(destino, a);
  fs.mkdirSync(path.dirname(a2), { recursive: true });
  fs.copyFileSync(de, a2);
}

const datos = { unidad: u.id, titulo: u.titulo || u.nombre || u.id, curso: curso.id, teoria: u.teoria, mesa: mesa || null };
const css = ENTRADA.filter(a => a.endsWith('.css')).map(a => `<link rel="stylesheet" href=".${a}">`).join('\n');
const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mesa 1.0: ${datos.titulo.replace(/</g, '&lt;')}</title>
<meta name="claude:search" content="Visor de una mesa interactiva del laboratorio de Mesa de Estudios. Se gira, se arrastra y se mueven los controles de una escena 3D o animada, con retos que se comprueban solos.">
${css}
<script>
// Las rutas absolutas de la app («/nucleo/…») se vuelven relativas a esta carpeta.
(function () {
  var rel = function (u) { return typeof u === 'string' && u.charAt(0) === '/' && u.charAt(1) !== '/' ? '.' + u : u; };
  var ap = Element.prototype.appendChild;
  Element.prototype.appendChild = function (n) {
    if (n && n.tagName === 'SCRIPT' && n.getAttribute('src')) n.src = rel(n.getAttribute('src'));
    if (n && n.tagName === 'LINK' && n.getAttribute('href')) n.href = rel(n.getAttribute('href'));
    return ap.call(this, n);
  };
  var f = window.fetch;
  window.fetch = function (u, o) { return f.call(this, rel(u), o); };
})();
</script>
<script src="./app/vendor/three/three-mesa.min.js"></script>
<script src="./nucleo/flechas-texto.js" defer></script>
<script src="./nucleo/glosario.js" defer></script>
<script src="./nucleo/teoria.js" defer></script>
<script src="./nucleo/mapa.js" defer></script>
<script src="./nucleo/mascota.js" defer></script>
<script src="./app/teoria.js" defer></script>
<style>.visor-aviso{font:14px/1.4 system-ui,sans-serif;margin:8px 12px;opacity:.75}</style>
</head>
<body>
<p class="visor-aviso">Vista previa de la mesa, fuera de la app: no guarda nada.</p>
<div id="app" aria-live="polite"></div>
<script>
{
  const D = ${JSON.stringify(datos)};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const est = {};
  const u = { id: D.unidad, titulo: D.titulo, teoria: D.teoria };
  const ctx = { $app: document.getElementById('app'), esc, est, sub: 'laboratorio',
    cab: (t, o) => t ? '<header class="cab"><h1>' + esc(t) + '</h1></header>' : '',
    cat: { cursos: [{ id: D.curso, unidades: [u] }] },
    guardar() {}, registrar() {}, marcarDia() {} };
  addEventListener('DOMContentLoaded', () => {
    if (!location.hash) history.replaceState(null, '', '#/unidad/' + D.unidad + '/teoria/laboratorio');
    window.Teoria.vista(ctx, u);
  });
}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(destino, 'index.html'), html);
console.log(`Visor de ${unidad} en ${destino} (${archivos.length} archivos y index.html)`);
