// Lleva una lección en un mundo a la app: node herramientas/teoria-mundos/a-la-app.js        (las arma todas en app/mundos/)
//   Cada lección queda en un solo archivo, que baja recién al abrirla: su página, su estilo y sus guiones, en el orden en que los pide.
//   Los guiones son los mismos de la muestra, sin tocarlos: app/mundos/abrir.js les da su propia ventana y su propio documento, que es
//   la caja donde viven. Lo que el salón ya tiene cargado (el personaje, el aula, su movimiento) no se repite. a-la-app.test.js cuida
//   que lo armado esté al día: si cambias una lección o el lector, vuelve a correr esto.
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..') + '/', H = 'herramientas/', lee = f => fs.readFileSync(R + f, 'utf8');
const MAGIA = ['nucleo/letra-de-mano.js', 'nucleo/pizarra-viva.js', 'nucleo/pizarra-magica.js'];
const TM = H + 'teoria-mundos/', BIO = H + 'biologia/', DC = H + 'letras-dos-comas/', de = (base, l) => l.split(' ').map(f => `${base}${f}.js`);
const LECCIONES = {
  cebolla: { pagina: TM + 'index.html', css: TM + 'estilos.css', var: 'LeccionOsmosis', guiones: [...MAGIA, 'app/pizarra/kit.js', 'app/pizarra/sin-voz.js', ...de(TM, 'viaje'), ...de(BIO, 'motor-osmosis guion-osmosis practica-osmosis leccion-osmosis'), ...de(TM, 'taller3d salon-3d pizarra-3d'), ...de(BIO, 'piezas-celula mundo-celula mundo-membrana mundo-globulo mundo-salon'), ...de(TM, 'escenario app')] },
  comas: { pagina: DC + 'index.html', css: DC + 'estilos.css', guiones: ['app/pizarra/sin-voz.js', ...de(TM, 'viaje taller3d'), ...de(DC, 'guion motor faja leccion mundo-deposito escena app')] },
};
/** Cada regla, colgada de la caja de la lección. El alto y el ancho de la pantalla pasan a ser los de la caja. */
function estilo(css) {
  const caja = '.mundo-l', uno = s => { s = s.trim(); if (/^(:root|html|body)$/.test(s)) return caja; const m = /^\.(lista|corre|practica)\b(.*)$/.exec(s); return m ? `${caja}.m-${m[1]}${m[2]}` : `${caja} ${s}`; };
  css = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@font-face\{[^}]*\}\s*/g, '').replace(/([\d.])vh\b/g, '$1cqh').replace(/([\d.])vw\b/g, '$1cqw');
  return css.replace(/([^{}]+)\{/g, (t, sel) => { const s = sel.trim(); return s[0] === '@' ? t : `${/^\s*/.exec(sel)[0]}${s.split(/,(?![^(]*\))/).map(uno).join(',')}{`; }).trim();
}
/** De la página queda el cuerpo, sin los guiones. */
const cuerpo = html => /<body>([\s\S]*)<\/body>/.exec(html)[1].replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '').trim();
const guion = f => `// ${f}\n;(function () {\n${lee(f).replace(/(['"`])app\/(sala|personajes|pizarra)\//g, '$1$2/').replace(/(^|[^.\w])(innerWidth|innerHeight)\b/g, '$1window.$2').replace(/(document\.body\.classList\.\w+\(')/g, '$1m-')}\n})();\n`;
function armar(id) {
  const q = LECCIONES[id];
  return `/* Lo arma herramientas/teoria-mundos/a-la-app.js: no se edita aquí. Lo abre app/mundos/abrir.js. */
(window.MundosApp || (window.MundosApp = {}))[${JSON.stringify(id)}] = { css: ${JSON.stringify(estilo(lee(q.css)))}, html: ${JSON.stringify(cuerpo(lee(q.pagina)))},
montar: function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
${q.var ? `window.LECCION_MUNDO = '${q.var}';\n` : ''}${q.guiones.map(guion).join('')}} };
`;
}
module.exports = { LECCIONES, armar, estilo };
if (require.main === module) for (const id of Object.keys(LECCIONES)) { const t = armar(id); fs.writeFileSync(`${R}app/mundos/${id}.js`, t); console.log(`${id}: ${(t.length / 1e3).toFixed(0)} KB, ${(require('zlib').gzipSync(t).length / 1e3).toFixed(0)} KB comprimido`); }
