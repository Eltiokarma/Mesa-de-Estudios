// Lleva una lección en un mundo a la app: node herramientas/teoria-mundos/a-la-app.js        (las arma todas en app/mundos/)
//   Cada lección queda en un archivo que baja recién al abrirla: su página, su estilo y sus guiones, en el orden en que los pide.
//   Los guiones son los mismos de la muestra, sin tocarlos: app/mundos/abrir.js les da su propia ventana y su propio documento, que es
//   la caja donde viven. Lo que el salón ya tiene cargado (el personaje, el aula, su movimiento) no se repite. a-la-app.test.js cuida
//   que lo armado esté al día: si cambias una lección o el lector, vuelve a correr esto.
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..') + '/', H = 'herramientas/', lee = f => fs.readFileSync(R + f, 'utf8');
const MAGIA = ['nucleo/letra-de-mano.js', 'nucleo/pizarra-viva.js', 'nucleo/pizarra-magica.js'];
const TM = H + 'teoria-mundos/', DC = H + 'letras-dos-comas/', de = (base, l) => l.split(' ').map(f => `${base}${f}.js`);
// El guion grabado de Tilo es de sus cuatro lecciones y ya es un archivo de la app: indice.js lo pide tal cual.
const TILO = 'app/pizarra/guion-tilo.js';
// Las que también tienen su versión en la pizarra: sus guiones los dice armar.js, el de la muestra.
const P = require('./armar.js').PAGINAS, mundo = k => ({ pagina: TM + 'index.html', css: TM + 'estilos.css', var: P[k].var, guiones: [...MAGIA, ...P[k].antes.filter(f => f !== TILO), ...P[k].suyos.map(f => path.posix.join(TM, f + '.js')), ...de(TM, 'escenario app')] });
const LECCIONES = {
  cebolla: mundo('osmosis'),
  energia: mundo('energia'), rosa: mundo('rosa'), doble: mundo('doble'), rampa: mundo('rampa'), nico: mundo('nico'),
  huevo: mundo('huevo'), globos: mundo('globos'), farol: mundo('farol'), reloj: mundo('reloj'),
  agua: mundo('agua'), reflejo: mundo('reflejo'), cuadrado: mundo('cuadrado'), letreros: mundo('letreros'), angulos: mundo('angulos'), onda: mundo('onda'), conectores: mundo('conectores'),
  comas: { pagina: DC + 'index.html', css: DC + 'estilos.css', guiones: [...de(TM, 'viaje acciones taller3d'), ...de(DC, 'guion guion-voz motor faja leccion manos mundo-deposito escena app')] },
};
/** Cada regla, colgada de la caja de la lección. El alto y el ancho de la pantalla pasan a ser los de la caja. */
function estilo(css) {
  const caja = '.mundo-l', uno = s => { s = s.trim(); if (/^(:root|html|body)$/.test(s)) return caja; const m = /^\.(lista|corre|practica)\b(.*)$/.exec(s); return m ? `${caja}.m-${m[1]}${m[2]}` : `${caja} ${s}`; };
  css = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@font-face\{[^}]*\}\s*/g, '').replace(/([\d.])vh\b/g, '$1cqh').replace(/([\d.])vw\b/g, '$1cqw');
  return css.replace(/([^{}]+)\{/g, (t, sel) => { const s = sel.trim(); return s[0] === '@' ? t : `${/^\s*/.exec(sel)[0]}${s.split(/,(?![^(]*\))/).map(uno).join(',')}{`; }).trim();
}
/** De la página queda el cuerpo, sin los guiones. */
const cuerpo = html => /<body>([\s\S]*)<\/body>/.exec(html)[1].replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '').trim();
const guion = f => `G[${JSON.stringify(f)}] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {\n${lee(f).replace(/(['"`])app\/(sala|personajes|pizarra)\//g, '$1$2/').replace(/(^|[^.\w])(innerWidth|innerHeight)\b/g, '$1window.$2').replace(/(document\.body\.classList\.\w+\(')/g, '$1m-')}\n};\n`;
// Lo que piden tres lecciones o más va aparte, en comun.js, y baja una sola vez. «Dos comas» usa tan poco de eso que lo lleva consigo.
const SUELTAS = ['comas'], veces = {}; for (const [k, q] of Object.entries(LECCIONES)) if (!SUELTAS.includes(k)) for (const f of q.guiones) veces[f] = (veces[f] || 0) + 1;
const comunes = Object.keys(veces).filter(f => veces[f] > 2), CAB = '/* Lo arma herramientas/teoria-mundos/a-la-app.js: no se edita aquí. Lo abre app/mundos/abrir.js. */\n(function (M) {\nconst G = M.guiones || (M.guiones = {});\n', PIE = '})(window.MundosApp || (window.MundosApp = {}));\n';
function armar(id) {
  if (id === 'comun') return CAB + comunes.map(guion).join('') + PIE;
  const q = LECCIONES[id], suyos = SUELTAS.includes(id) ? q.guiones : q.guiones.filter(f => !comunes.includes(f));
  return `${CAB}M[${JSON.stringify(id)}] = ${JSON.stringify({ var: q.var, guiones: q.guiones, css: estilo(lee(q.css)), html: cuerpo(lee(q.pagina)) })};\n${suyos.map(guion).join('')}${PIE}`;
}
const TODO = ['comun', ...Object.keys(LECCIONES)];
module.exports = { LECCIONES, SUELTAS, TODO, armar, estilo };
if (require.main === module) for (const id of TODO) { const t = armar(id); fs.writeFileSync(`${R}app/mundos/${id}.js`, t); console.log(`${id}: ${(t.length / 1e3).toFixed(0)} KB, ${(require('zlib').gzipSync(t).length / 1e3).toFixed(0)} KB comprimido`); }
