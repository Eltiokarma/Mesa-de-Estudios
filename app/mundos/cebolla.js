/* Lo arma herramientas/teoria-mundos/a-la-app.js: no se edita aquí. Lo abre app/mundos/abrir.js. */
(function (M) {
const G = M.guiones || (M.guiones = {});
M["cebolla"] = {"var":"LeccionOsmosis","guiones":["nucleo/letra-de-mano.js","nucleo/pizarra-viva.js","nucleo/pizarra-magica.js","app/pizarra/kit.js","app/pizarra/sin-voz.js","herramientas/teoria-mundos/viaje.js","herramientas/teoria-mundos/acciones.js","herramientas/biologia/motor-osmosis.js","herramientas/biologia/guion-osmosis.js","herramientas/biologia/practica-osmosis.js","herramientas/biologia/leccion-osmosis.js","herramientas/teoria-mundos/taller3d.js","herramientas/teoria-mundos/salon-3d.js","herramientas/teoria-mundos/pizarra-3d.js","herramientas/biologia/piezas-celula.js","herramientas/biologia/mundo-celula.js","herramientas/biologia/mundo-membrana.js","herramientas/biologia/mundo-globulo.js","herramientas/biologia/mundo-salon.js","herramientas/teoria-mundos/escenario.js","herramientas/teoria-mundos/app.js"],"css":".mundo-l{color-scheme:light;--papel:#fffaf2;--tinta:#241c38;--gris:#5f5670;--linea:#dccdbb;--marca:#6b46b8;--marca-s:#efe6ff;--base:#cdb9a0;--ok:#17784f;--ok-s:#dff3e8;--pot:#a8124a;--cin:#0a6a96;--seg:env(safe-area-inset-bottom,0px)}\n.mundo-l *{box-sizing:border-box;min-width:0}\n.mundo-l{-webkit-text-size-adjust:100%;height:100%}\n.mundo-l{margin:0;height:100%;overflow:hidden;background:#24443e;color:var(--tinta);font:400 17px/1.4 Archivo,system-ui,sans-serif}\n.mundo-l button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}\n.mundo-l [hidden]{display:none!important}\n.mundo-l p,.mundo-l h1,.mundo-l h2{margin:0}\n.mundo-l #mundo{position:fixed;inset:0;width:100%;height:100%;display:block}\n.mundo-l #velo{position:fixed;inset:0;background:#24443e;opacity:1;pointer-events:none;transition:opacity .5s ease-out}\n.mundo-l.m-lista #velo{opacity:0}\n.mundo-l header{position:fixed;left:10px;right:10px;top:calc(8px + env(safe-area-inset-top,0px));padding:8px 14px 6px;border-radius:16px;background:rgba(255,250,242,.94)}\n.mundo-l header>div{display:flex;gap:12px;justify-content:space-between;align-items:baseline}\n.mundo-l h1{font-size:16px;line-height:1.25;white-space:nowrap}\n.mundo-l #cual{font-size:14px;color:var(--gris);text-align:right}\n.mundo-l #partes{list-style:none;margin:2px 0 0;padding:0;display:flex;gap:4px}\n.mundo-l #partes li{flex:1 1 0}\n.mundo-l #partes button{display:block;width:100%;height:24px;padding:0;border:0;background:none}\n.mundo-l #partes i{display:block;height:6px;border-radius:3px;background:var(--linea)}\n.mundo-l #partes .hecho i{background:var(--marca)}\n.mundo-l #partes .aqui i{background:var(--marca);height:10px;border-radius:5px}\n.mundo-l #hoja{position:fixed;left:0;right:0;bottom:0;padding:12px 14px calc(8px + var(--seg));border-radius:22px 22px 0 0;background:var(--papel);max-height:64cqh;overflow-y:auto}\n.mundo-l #sub{min-height:72px;display:flex;align-items:center;font-size:18px;line-height:1.36;text-wrap:pretty}\n.mundo-l #mandos{display:flex;gap:4px;margin-top:6px}\n.mundo-l #mandos button{flex:1 1 0;min-height:48px;background:none;border:0;border-radius:12px;padding:4px 0;font-size:13px;line-height:1.2}\n.mundo-l #mandos button:disabled{opacity:.45;cursor:default}\n.mundo-l #mandos svg{display:block;margin:0 auto 1px}\n.mundo-l #mandos b{display:block;font-size:16px;line-height:23px}\n.mundo-l #panel>*{margin:0 0 10px}\n.mundo-l .btn{display:block;width:100%;min-height:50px;border:2px solid var(--tinta);border-radius:999px;background:var(--marca);color:#fff;font-weight:700;padding:8px 18px;box-shadow:0 4px 0 var(--base)}\n.mundo-l .btn.claro{background:var(--papel);color:var(--tinta)}\n.mundo-l .btn:active,.mundo-l .op:active{transform:translateY(2px);box-shadow:0 2px 0 var(--base)}\n.mundo-l .btn:disabled{opacity:.6;cursor:default}\n.mundo-l .preg{font-weight:700;font-size:18px;line-height:1.32}\n.mundo-l .ops{display:grid;grid-template-columns:1fr 1fr;gap:8px 8px}\n.mundo-l .ops.larga{grid-template-columns:1fr}\n.mundo-l .op{min-height:48px;border:2px solid var(--linea);border-radius:14px;background:#fff;padding:6px 12px;font-weight:700;box-shadow:0 3px 0 var(--base)}\n.mundo-l .op.nose{font-weight:400}\n.mundo-l .op:disabled{color:var(--gris);box-shadow:none;cursor:default}\n.mundo-l .op.elegida{border:2px dashed var(--tinta);color:var(--tinta)}\n.mundo-l .op.correcta{border:2px solid var(--ok);background:var(--ok-s);color:var(--tinta)}\n.mundo-l .alturas{display:flex;gap:6px}\n.mundo-l .alturas button{flex:1 1 0;min-height:48px;border:2px solid var(--linea);border-radius:14px;background:#fff;font-weight:700;padding:0}\n.mundo-l .alturas [aria-pressed=true]{border-color:var(--marca);background:var(--marca-s);color:#4b2fa8}\n.mundo-l .enun{font-size:17px}\n.mundo-l .chico{font-size:15px;color:var(--gris)}\n.mundo-l .cuaderno{border:2px solid var(--linea);border-radius:14px;padding:10px 14px;background:#fff}\n.mundo-l .cuaderno h2{font-size:16px}\n.mundo-l .cuaderno dl{margin:6px 0 0;display:grid;gap:6px}\n.mundo-l .cuaderno dt{font-size:15px;color:var(--gris)}\n.mundo-l .cuaderno dd{margin:0;font-weight:700}\n.mundo-l .cuaderno p{font-size:15px;margin-top:8px}\n.mundo-l textarea{display:block;width:100%;min-height:84px;resize:none;font:inherit;color:inherit;background:#fff;border:2px solid var(--gris);border-radius:14px;padding:8px 12px}\n.mundo-l label.preg{display:block}\n.mundo-l #t-propio~.fila{display:flex;gap:8px}\n.mundo-l #t-propio~.fila .btn{padding:8px 12px}\n.mundo-l .casa{background:var(--marca-s);border-color:#cdb9ee}\n.mundo-l .casa ol{margin:6px 0 0;padding-left:22px}\n.mundo-l .casa li{margin-bottom:4px}\n.mundo-l .mio{padding-bottom:8px;border-bottom:2px solid var(--linea)}\n.mundo-l #nota{font-size:15px;color:var(--gris)}\n.mundo-l #nota:empty{display:none}\n.mundo-l #nota button{border:0;background:none;padding:0 2px;min-height:44px;font-weight:700;text-decoration:underline;text-underline-offset:3px;color:#4b2fa8}\n.mundo-l :focus-visible{outline:3px solid var(--marca);outline-offset:2px}\n.mundo-l dialog{border:0;border-radius:20px;padding:18px 20px 24px;max-width:640px;width:calc(100% - 24px);max-height:86cqh;background:var(--papel);color:var(--tinta)}\n.mundo-l dialog::backdrop{background:rgba(20,30,28,.6)}\n.mundo-l dialog h2{font-size:22px;line-height:1.2;margin:0 60px 12px 0}\n.mundo-l dialog h3{font-size:17px;margin:18px 0 4px}\n.mundo-l dialog p{margin:0 0 6px;max-width:62ch}\n.mundo-l #t-cierra{float:right;min-height:44px;border:0;background:none;font-weight:700;color:#4b2fa8}\n.mundo-l .leve{font-weight:400!important}\n.mundo-l .perilla{display:block;font-size:17px}\n.mundo-l .perilla input{display:block;width:100%;height:44px;margin:0;accent-color:var(--marca)}\n.mundo-l .perilla .marcas{position:relative;display:block;height:18px;margin:-6px 10px 0;font-size:13px;color:var(--gris)}\n.mundo-l .perilla .marcas i{position:absolute;transform:translateX(-50%);font-style:normal}\n.mundo-l .pista{font-weight:700}\n.mundo-l #p-razon p{margin:0 0 8px}\n.mundo-l #escala{position:fixed;left:10px;max-width:calc(100% - 20px);min-height:44px;padding:9px 14px;border:0;border-radius:22px;background:#08262e;font:inherit;font-size:17px;line-height:1.35;color:#fff;text-align:left;cursor:pointer}\n.mundo-l #escala[hidden],.mundo-l #escala span{display:none}\n.mundo-l #escala b::after{content:\"?\";display:inline-block;width:24px;margin-left:10px;border-radius:12px;background:#bfe9e3;color:#08262e;text-align:center;line-height:24px}\n.mundo-l #escala[aria-expanded=true]{border-radius:16px}\n.mundo-l #escala[aria-expanded=true] span{display:block;margin-top:6px}\n.mundo-l #escala[aria-expanded=true] b::after{content:\"×\"}\n@media (min-width:900px){\n  .mundo-l #escala{left:24px;top:112px;max-width:380px}\n  .mundo-l header{left:24px;right:auto;top:18px;width:430px;padding:10px 18px 8px}\n  .mundo-l h1{font-size:18px}\n  .mundo-l #hoja{left:50%;right:auto;bottom:18px;transform:translateX(-50%);width:min(860px,calc(100cqw - 48px));border-radius:22px;padding:14px 20px 10px;display:grid;grid-template-columns:1fr auto;column-gap:18px;align-items:center;max-height:56cqh}\n  .mundo-l #sub{min-height:56px;font-size:21px}\n  .mundo-l #panel{grid-column:1/-1;order:3}\n  .mundo-l #panel:empty{display:none}\n  .mundo-l #nota{grid-column:1/-1;order:4}\n  .mundo-l #mandos{margin:0}\n  .mundo-l #mandos button{min-width:76px;font-size:14px}\n  .mundo-l .ops,.mundo-l .ops.larga{grid-template-columns:repeat(4,1fr)}\n  .mundo-l .btn{width:auto;min-width:280px;margin-inline:auto!important}\n  .mundo-l .fila{display:flex;gap:16px;align-items:center}\n  .mundo-l .fila .alturas{flex:1}\n  .mundo-l #panel:has(.cuaderno){display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}\n  .mundo-l #panel:has(.cuaderno)>*{margin:0}\n  .mundo-l #panel:has(.cuaderno)>.btn{grid-column:1/-1}\n  .mundo-l .cuaderno:first-child{grid-row:span 2}\n  .mundo-l #p-razon{grid-column:1/-1}\n  .mundo-l .cuaderno dl{grid-template-columns:1fr 1fr}\n}","html":"<canvas id=\"mundo\" role=\"img\" aria-label=\"Una escena en tres dimensiones\"></canvas>\n<i id=\"velo\" aria-hidden=\"true\"></i>\n<header id=\"cab\"><div><h1 id=\"titulo\"></h1><p id=\"cual\"></p></div><ol id=\"partes\" aria-label=\"Partes de la lección\"></ol></header>\n<button type=\"button\" id=\"escala\" aria-expanded=\"false\" hidden></button>\n<main id=\"hoja\">\n  <p id=\"sub\" aria-live=\"polite\" hidden></p>\n  <section id=\"panel\" aria-label=\"Tu turno\"></section>\n  <p id=\"nota\" role=\"status\"></p>\n  <div id=\"mandos\" role=\"group\" aria-label=\"Controles\" hidden><button type=\"button\" id=\"b-pausa\"></button><button type=\"button\" id=\"b-frase\"></button><button type=\"button\" id=\"b-vel\"></button><button type=\"button\" id=\"b-voz\" hidden></button><button type=\"button\" id=\"b-texto\"></button></div>\n</main>\n<dialog id=\"texto\" aria-labelledby=\"t-tit\"><button type=\"button\" id=\"t-cierra\">Cerrar</button><h2 id=\"t-tit\">El texto de la lección</h2><div id=\"t-cuerpo\"></div></dialog>"};
G["app/pizarra/sin-voz.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Una lección que todavía no tiene grabación: del subtítulo salen los tiempos de cada palabra y la boca, al paso de quien habla con calma (docs/pizarra-viva.md).
   frases([[id, parte, cara, subtítulo, { pausa }], …]) → lo mismo que trae el guion grabado: [{ id, p, cara, sub, dur, palabras, boca }]. Cuando haya voz, esto se cambia por ella y nada más. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.SinVoz = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PASO = .04, LETRA = .052, PALABRA = .15, PAUSA = { ',': .2, ':': .34, ';': .34, '.': .46, '?': .46, '!': .46 };
// Cómo suena lo que se escribe con cifras y signos, para que la palabra dure lo que dura al decirla.
const U = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' '), D = [, , 'veinti', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'], C = [, 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
const numero = n => (n <= 20 ? U[n] : n < 30 ? 'veinti' + U[n - 20] : n < 100 ? D[n / 10 | 0] + (n % 10 ? ' y ' + U[n % 10] : '') : n === 100 ? 'cien' : n < 1000 ? C[n / 100 | 0] + (n % 100 ? ' ' + numero(n % 100) : '') : numero(n / 1000 | 0) + ' mil' + (n % 1000 ? ' ' + numero(n % 1000) : ''));
const SIGNO = { '+': 'más', '−': 'menos', '=': 'igual a', '×': 'por', '÷': 'entre', '<': 'menor que', '>': 'mayor que', '°': 'grados', '%': 'por ciento', '₂': 'dos', '₃': 'tres', H: 'hache', O: 'o', N: 'ene', x: 'equis', P: 'pe', C: 'ce', '√': 'raíz de' }, FORMA = { a: 2, á: 2, e: 3, é: 3, i: 3, í: 3, y: 3, o: 4, ó: 4, u: 5, ú: 5, m: 1, b: 1, p: 1, v: 1, f: 6, l: 7, r: 7 };
const signos = w => w.replace(/(\d),(\d)/g, '$1 coma $2').replace(/\d+/g, n => ` ${numero(+n)} `).replace(/[+−=×÷<>°%₂₃√]|(?<![a-záéíóúñA-Z])[HONxPC](?![a-záéíóúñ])|[HON](?=[₂₃HON])/g, c => ` ${SIGNO[c]} `);
const suena = w => signos(w).toLowerCase().replace(/[^a-záéíóúüñ ]/g, '').replace(/ +/g, ' ').trim();
function frase([id, p, cara, sub, mas]) {   // mas: { pausa } son los segundos callados al final, para que la idea se asiente
  const palabras = [], boca = []; let t = .3; const hasta = (T, c) => { while (boca.length * PASO < T - 1e-6) boca.push(c); }; hasta(t, 0);
  for (const w of sub.split(/\s+/)) { const s = suena(w), d = PALABRA + LETRA * s.length, a = t; [...s].forEach((c, i) => hasta(a + d * (i + 1) / s.length, FORMA[c] === undefined ? 6 : FORMA[c])); palabras.push([w.replace(/[¿?¡!.,:;«»]/g, ''), +a.toFixed(2), +(a + d).toFixed(2)]); t = a + d; const q = PAUSA[w.slice(-1)]; if (q) { t += q; hasta(t, 0); } }
  if (mas && mas.pausa) { t += mas.pausa; hasta(t, 0); }
  return Object.assign({ id, p, cara, sub, dur: +(t + .1).toFixed(2), palabras, boca: boca.join('') }, mas);
}
return { suena, frase, frases: l => l.map(frase) };
});

};
G["herramientas/biologia/motor-osmosis.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Ósmosis: cuánta agua gana o pierde una célula según la sal que tiene afuera. Sin DOM. Modelo ideal, con lo que supone escrito al lado (docs/biologia-osmosis.md).
   La sal se dice en gramos por litro (S). La concentración que cuenta es la de partículas disueltas que no cruzan: osm, en moles de partículas por litro.
     osm(S)            2 iones por NaCl, coeficiente osmótico 0,93
     cebolla(S)        → { V, sep, P, estado }   V: volumen de la célula viva comparado con el que tiene justo cuando toca la pared (1)
                         sep: 0 si toca la pared; P: presión sobre la pared, en MPa; estado: 'apretada' | 'justa' | 'separada'
     globulo(S)        → { V, rompe }            V: comparado con el que tiene en el suero
     cruces(dentro, fuera) → { salen, entran }   cruces dibujados: exagerados a propósito, para poder contarlos
     cruceReal(dentro, fuera) → qué fracción menos regresa de verdad (actividad del agua) */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.MotorOsmosis = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const D = { masaMolar: 58.44, iones: 2, coef: .93,
  osmCebolla: .45,      // jugo de cebolla: 0,41 a 0,46 osm/kg
  noAguaCebolla: .1,    // parte del volumen que no es agua: supuesta
  RT: 2.45,             // litros · MPa por mol, a 20 °C
  E: 6,                 // MPa: cuánto resiste la pared. Puesta para que en agua pura la presión caiga en lo medido en cebolla (0,3 a 1,0 MPa)
  suero: 9, osmGlobulo: .286, noAguaGlobulo: .5, rompe: 1.65 }, AGUA = 55.5, S_MAX = 40;
const osm = S => D.iones * D.coef * S / D.masaMolar, sal = o => o * D.masaMolar / (D.iones * D.coef);
/** La sal de afuera con que la membrana apenas toca la pared. */
const JUSTA = sal(D.osmCebolla);
function cebolla(S) {
  const f = osm(S), b = D.noAguaCebolla, o = D.osmCebolla;
  if (f >= o - 1e-9) { const V = b + (1 - b) * o / f; return { V, sep: 1 - V, P: 0, estado: 1 - V < 1e-6 ? 'justa' : 'separada' }; }
  // Llena: entra agua hasta que la presión de la pared compensa la diferencia de partículas.
  let a = 1, c = 1.6; for (let i = 0; i < 60; i++) { const V = (a + c) / 2; if (D.RT * (o * (1 - b) / (V - b) - f) > D.E * (V - 1)) a = V; else c = V; } const V = (a + c) / 2; return { V, sep: 0, P: D.E * (V - 1), estado: 'apretada' };
}
function globulo(S) { const f = osm(S), b = D.noAguaGlobulo, V = f > 0 ? b + (1 - b) * D.osmGlobulo / f : Infinity; return { V: Math.min(V, D.rompe), rompe: V > D.rompe }; }
const cruces = (dentro, fuera, n = 8) => { const d = Math.min(1, Math.abs(fuera - dentro) / .5), menos = Math.round(n * (1 - .62 * d)); return fuera > dentro ? { salen: n, entran: menos } : { salen: menos, entran: n }; };
/** Cuánto baja la actividad del agua (solución diluida ideal): por cada 100 que salen, cuántas menos regresan. */
const cruceReal = (dentro, fuera) => { const a = o => AGUA / (AGUA + o); return 1 - a(Math.max(dentro, fuera)) / a(Math.min(dentro, fuera)); };
return { D, S_MAX, osm, sal, JUSTA, cebolla, globulo, cruces, cruceReal };
});

};
G["herramientas/biologia/guion-osmosis.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* «La cebolla y la sal»: lo que dice Kaira. Todavía sin grabar; los tiempos salen del subtítulo (app/pizarra/sin-voz.js).
   [id, parte, cara, subtítulo, { pausa }]. La idea entera, en una oración: el agua sale de la célula porque afuera hay más partículas disueltas que no pueden cruzar la membrana.
   Se cuida (fuentes en docs/biologia-osmosis.md): nada «jala» el agua, el agua nunca se detiene, la pared deja pasar la sal y la membrana no. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../app/pizarra/sin-voz.js') : root.SinVoz); if (n) module.exports = api; else root.GuionOsmosis = api; })(typeof self !== 'undefined' ? self : this, function (S) {
'use strict';
const FRASES = [
  // 0 · Dos platos
  ['a1', 0, 'calma', 'Para la salsa criolla, la cebolla se corta y se le echa sal. Al rato hay agua en el plato, y nadie se la puso.'],
  ['a2', 0, 'curioso', 'Soy Kaira, y hoy vas a averiguar de dónde sale. Aquí tienes dos platos con la misma cebolla, bien escurrida.'],
  ['a3', 0, 'explica', 'A uno le vas a echar sal. Al otro no, para tener con qué comparar.'],
  ['a4', 0, 'calma', 'Pasan quince minutos. El plato sin sal sigue casi igual. En el plato con sal, la cebolla se ablandó y hay un charquito.', { pausa: .6 }],
  ['a5', 0, 'curioso', '¿De dónde salió esa agua?'],
  ['qdentro', 0, 'alegria', 'Sí, estaba dentro de la cebolla. Falta lo más raro: por qué sale.'],
  ['qsal', 0, 'explica', 'La sal desaparece a la vista, pero sigue siendo sal: no se vuelve agua. Esa agua estaba dentro de la cebolla.'],
  ['qaire', 0, 'explica', 'La sal sí junta humedad del aire, pero en quince minutos es muy poquita. Esa agua estaba dentro de la cebolla.'],
  ['qns', 0, 'calma', 'Está bien no saberlo todavía. Esa agua estaba dentro de la cebolla.'],
  ['a6', 0, 'piensa', 'La cebolla es casi toda agua, así que agua tenía. Lo raro es que saliera sola, sin que nadie la exprima. Para ver por qué, hay que entrar.'],
  // 1 · Dentro de la cebolla
  ['b1', 1, 'explica', 'Este es un pedacito de su piel morada, agrandado unas mil veces. Cada cuartito alargado es una célula.'],
  ['b2', 1, 'curioso', 'Vamos a meternos en una, antes de que le llegue la sal.', { pausa: 1.2 }],
  ['b3', 1, 'explica', 'Ya estamos junto a ella. Lo morado es agua con color, y ocupa casi toda la célula.'],
  ['b4', 1, 'explica', 'Los puntos amarillos son azúcares y otras cosas disueltas en esa agua. A todo lo que está disuelto le diremos partículas.'],
  ['b5', 1, 'explica', 'A esa agua la envuelve la membrana, una piel delgadísima. El agua la cruza. Los azúcares y la sal, casi nunca.'],
  ['b6', 1, 'explica', 'Por fuera está la pared, que es firme. Tiene huecos, y por ahí sí pasan el agua y la sal.'],
  ['b7', 1, 'curioso', 'Ahora llega la sal de tu plato. Se disolvió en el poquito de jugo que moja el corte, pasa la pared y no cruza la membrana.'],
  ['b8', 1, 'sorpresa', 'Mira la membrana: se despega de la pared y se encoge con todo lo que envuelve. La célula está perdiendo agua.', { pausa: 1 }],
  ['b9', 1, 'piensa', 'El agua sale cruzando la membrana. Vamos a acercarnos muchísimo más, hasta ver sus moléculas una por una.'],
  // 2 · En la membrana
  ['c1', 2, 'explica', 'Esta es la membrana, vista de costado. A la izquierda queda el interior de la célula, y a la derecha, lo de afuera.'],
  ['c2', 2, 'explica', 'Las bolitas celestes son agua. Empecemos sin sal, con las mismas partículas disueltas adentro y afuera.'],
  ['c3', 2, 'curioso', 'Lo dejé todo quieto a propósito. Cuando lo suelte, ¿qué hará el agua?'],
  ['wigual', 2, 'alegria', 'Así es. Mírala: cruza sin parar, en los dos sentidos.'],
  ['wpara', 2, 'explica', 'Muchos piensan eso. Pero mírala: cruza sin parar, en los dos sentidos.'],
  ['wsale', 2, 'explica', 'Saldría más si hubiera una diferencia, y aquí no la hay. Mírala: cruza sin parar, en los dos sentidos.'],
  ['wns', 2, 'calma', 'Pues la soltamos y miramos. Cruza sin parar, en los dos sentidos.'],
  ['c4', 2, 'explica', 'Contemos un ratito. Salen ocho y entran ocho. El agua no se detiene, pero la célula queda igual.', { pausa: .5 }],
  ['c5', 2, 'curioso', 'Ahora ponemos la sal afuera. Sus partículas chocan con la membrana y rebotan, porque casi nunca logran cruzar.'],
  ['c6', 2, 'piensa', 'Fíjate en una partícula de sal. Al rebotar, aparta de la membrana un poco del agua que iba a entrar a la célula.', { pausa: .4 }],
  ['c6b', 2, 'explica', 'Las partículas de adentro hacen lo mismo con el agua que iba a salir. Pero hay más partículas afuera, y por eso entra menos agua.', { pausa: .4 }],
  ['c7', 2, 'explica', 'Contemos otra vez. Salen ocho y solo entran tres. De a poquitos, la célula va perdiendo agua.', { pausa: .5 }],
  ['c8', 2, 'explica', 'Así que nadie jala el agua. Cruza sola, en los dos sentidos. Solo que entra menos de la que sale.'],
  ['c9', 2, 'calma', 'A eso se le llama ósmosis: el agua cruza una membrana, y pasa más hacia el lado con más partículas disueltas.'],
  // 3 · En tus manos
  ['d1', 3, 'curioso', 'Volvamos a la célula entera. Ahora la sal de afuera la pones tú.'],
  ['m1', 3, 'alegria', 'La membrana se despegó de la pared. Hay más partículas afuera que adentro, así que salió más agua de la que entró.'],
  ['m2', 3, 'alegria', 'La célula se llenó otra vez. Con tan poca sal afuera, hay más partículas adentro, y entra más agua de la que sale.'],
  ['d2', 3, 'piensa', 'Adentro todavía hay más partículas que afuera. Y aun así, la célula ya no crece más. ¿Qué la detiene?', { pausa: .8 }],
  ['d3', 3, 'explica', 'La pared. Deja pasar el agua, pero casi no se estira y aprieta a la célula. Con esa presión sale tanta agua como la que entra.'],
  ['d4', 3, 'calma', 'Por eso una lechuga marchita suele revivir en agua: sus células se llenan y vuelven a apretar sus paredes.'],
  // 4 · Una célula sin pared
  ['e1', 4, 'explica', 'Con dos preguntas puedes adivinar qué le pasa a otra célula. La primera: ¿dónde hay más partículas, adentro o afuera? Hacia ese lado pasa más agua.'],
  ['e2', 4, 'explica', 'La segunda: ¿tiene pared? Si le entra agua, la pared evita que reviente. Si le sale, la pared no lo impide.'],
  ['e3', 4, 'curioso', 'Probemos con una célula tuya: un glóbulo rojo, de los que llevan oxígeno por tu sangre.', { pausa: .8 }],
  ['e4', 4, 'explica', 'Adentro lleva agua con muchas partículas disueltas. Tiene membrana, pero no tiene pared.'],
  ['e5', 4, 'curioso', 'Lo vamos a poner en agua pura, sin nada disuelto. ¿Qué le va a pasar?'],
  ['xrompe', 4, 'alegria', 'Se rompe, sí. Mira cómo pasa.'],
  ['xpara', 4, 'explica', 'Eso haría la célula de cebolla, porque tiene pared. Este no tiene. Mira qué pasa.'],
  ['xencoge', 4, 'explica', 'La cebolla se encogió porque había más partículas afuera. Aquí hay más adentro. Mira qué pasa.'],
  ['xns', 4, 'calma', 'Hazle las dos preguntas: dónde hay más partículas, y si tiene pared. Ahora mira qué pasa.'],
  ['e6', 4, 'explica', 'Adentro hay más partículas, así que entra más agua de la que sale. Se hincha y se pone redondo.', { pausa: .4 }],
  ['e7', 4, 'sorpresa', 'Como no hay pared que lo detenga, la membrana se rompe y se derrama lo que tiñe de rojo la sangre.', { pausa: .8 }],
  ['e8', 4, 'explica', 'Por eso el suero que te ponen en la vena no es agua sola. Lleva nueve gramos de sal por litro.'],
  ['e9', 4, 'calma', 'Con esa sal hay casi las mismas partículas adentro y afuera. Entra tanta agua como la que sale, y el glóbulo queda igual.'],
  // 5 · La respuesta
  ['f1', 5, 'calma', 'Volvamos a tu plato. Ese charquito estaba dentro de las células de la cebolla.'],
  ['f2', 5, 'explica', 'Afuera, con la sal, quedaron más partículas que adentro, y salió más agua de la que entró. Las células ya no aprietan sus paredes: por eso se ablandó.'],
  ['f3', 5, 'complice', 'Cuando veas algo salado y agua, pregunta primero dónde hay más partículas.'],
];
return { FRASES, frases: S.frases(FRASES) };
});

};
G["herramientas/biologia/practica-osmosis.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Seis preguntas propias para después de la lección, cada una con la razón de cada alternativa. `motor` dice qué cálculo la respalda (lo revisa leccion-osmosis.test.js).
   Las malas salen de ideas erróneas documentadas en alumnos (docs/biologia-osmosis.md, «Ideas erróneas»). */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.PracticaOsmosis = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
return [
  { id: 'lechuga', preg: 'Unas hojas de lechuga marchitas pasan media hora en agua fresca y quedan firmes. ¿Qué pasó en sus células?', ok: 'c', ops: [
    ['a', 'La pared absorbió agua y se puso más gruesa', 'La pared deja pasar el agua, pero no se engorda con ella. La firmeza viene de adentro: la célula llena la aprieta.'],
    ['b', 'El agua entró y ya no pudo salir', 'La membrana deja cruzar el agua en los dos sentidos. Entró más de la que salió, pero nunca dejó de salir.'],
    ['c', 'Entró más agua de la que salió, y la célula volvió a apretar su pared', 'Adentro hay más partículas disueltas que en el agua fresca, así que entra más agua. Al llenarse, la célula aprieta su pared y la hoja queda firme.'],
    ['d', 'Las partículas de adentro salieron hacia el agua', 'Los azúcares y las sales de la célula casi no cruzan la membrana. Lo que cruza es el agua.']], motor: { fn: 'cebolla', de: 16, a: 0, espera: 'crece' } },
  { id: 'mar', preg: 'Un náufrago bebe agua de mar, que tiene más partículas disueltas que su sangre. ¿Qué les pasa a sus glóbulos rojos si la sangre se vuelve más salada?', ok: 'b', ops: [
    ['a', 'Se hinchan hasta romperse', 'Eso ocurre cuando afuera hay menos partículas que adentro. Aquí hay más afuera.'],
    ['b', 'Pierden agua y se encogen', 'Con más partículas afuera, sale más agua de la que entra. El glóbulo se encoge.'],
    ['c', 'No cambian, porque la sal no cruza la membrana', 'Justamente porque la sal no cruza, queda de un solo lado y cambia cuánta agua sale y cuánta entra.'],
    ['d', 'Se llenan de sal', 'La sal casi no cruza la membrana. Lo que cambia es la cantidad de agua.']], motor: { fn: 'globulo', de: 9, a: 14, espera: 'baja' } },
  { id: 'equilibrio', preg: 'Una célula lleva un buen rato en una solución y su tamaño ya no cambia. ¿Qué está haciendo el agua?', ok: 'a', ops: [
    ['a', 'Cruza la membrana, tanta hacia adentro como hacia afuera', 'El tamaño no cambia porque lo que entra y lo que sale son iguales, no porque el agua esté quieta.'],
    ['b', 'Dejó de cruzar, porque ya se igualó', 'Que nada cambie a la vista no significa que nada se mueva. El agua sigue cruzando en los dos sentidos.'],
    ['c', 'Solo entra, pero muy despacio', 'Si solo entrara, la célula seguiría creciendo.'],
    ['d', 'Solo sale, y la pared la repone', 'La pared no fabrica ni guarda agua para la célula. Además, el agua cruza en los dos sentidos.']], motor: { fn: 'cruces', args: [.45, .45], espera: 'iguales' } },
  { id: 'vasos', preg: 'Pones tres tiritas iguales de cebolla en vasos con 0, 10 y 30 gramos de sal por litro. ¿En cuál se despega la membrana de la pared?', ok: 'c', ops: [
    ['a', 'En los tres', 'Con 0 gramos la célula está llena: afuera hay menos partículas que adentro.'],
    ['b', 'En los de 10 y 30', 'Con 10 gramos todavía hay más partículas adentro. En la cebolla, la membrana empieza a despegarse entre 12 y 17 gramos por litro.'],
    ['c', 'Solo en el de 30', 'Solo ahí hay más partículas afuera que adentro. Es lo que viste al mover la sal.'],
    ['d', 'Solo en el de 0', 'Sin sal afuera entra más agua de la que sale, y la membrana queda apretada contra la pared.']], motor: { fn: 'cebolla', separa: [30], junta: [0, 10] } },
  { id: 'pared', preg: 'Una célula de cebolla y un glóbulo rojo caen en agua pura. La primera resiste y el segundo se rompe. ¿Por qué?', ok: 'd', ops: [
    ['a', 'La pared no deja entrar el agua', 'La pared tiene huecos por donde el agua pasa. A las dos células les entra agua.'],
    ['b', 'La cebolla no tiene partículas disueltas', 'Tiene azúcares y otras cosas disueltas. Por eso mismo le entra agua.'],
    ['c', 'El glóbulo rojo no tiene membrana', 'Sí la tiene, y es la que se rompe. Lo que no tiene es pared.'],
    ['d', 'La pared casi no se estira, y su presión hace salir tanta agua como la que entra', 'Con esa presión la célula deja de crecer. El glóbulo rojo no tiene quién lo apriete, y sigue hinchándose.']], motor: { fn: 'pura' } },
  { id: 'jamon', preg: 'Las bacterias que malogran la carne tienen membrana y pared. ¿Por qué se conserva mejor la carne muy salada, como el charqui?', ok: 'b', ops: [
    ['a', 'La sal entra en las bacterias y las revienta', 'La sal casi no cruza la membrana. Y con más partículas afuera, el agua sale: no hay cómo reventarlas.'],
    ['b', 'Las bacterias pierden agua, y así casi no pueden crecer', 'Afuera hay más partículas que adentro, sale más agua de la que entra, y sin agua suficiente casi no crecen. La pared no lo impide.'],
    ['c', 'La pared de las bacterias no deja que pierdan agua, y se ahogan', 'La pared evita que una célula reviente, pero no que pierda agua.'],
    ['d', 'La sal jala el agua de la carne y la destruye', 'Nada jala el agua ni la destruye: sale de las células más de la que entra, y luego se escurre o se seca.']], motor: { fn: 'cebolla', de: 0, a: 30, espera: 'baja' } },
];
});

};
G["herramientas/biologia/leccion-osmosis.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* «La cebolla y la sal»: dos platos → la maqueta de la piel → dentro de una célula → la membrana → las manos del alumno → dos preguntas en la pizarra → un glóbulo rojo → de vuelta al plato.
   Los volúmenes salen de motor-osmosis.js; lo que se oye, de guion-osmosis.js. FORMA dice con qué se explica cada frase (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./guion-osmosis.js') : root.GuionOsmosis, n ? require('./motor-osmosis.js') : root.MotorOsmosis, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('../teoria-mundos/viaje.js') : root.Viaje, n ? require('./practica-osmosis.js') : root.PracticaOsmosis, n ? require('../teoria-mundos/acciones.js') : root.AccionesMundo); if (n) module.exports = api; else root.LeccionOsmosis = api; })(typeof self !== 'undefined' ? self : this, function (GUION, M, Kit, V, PRACTICA, A) {
'use strict';
const { texto, trazo } = Kit, SAL = 30, vol = s => M.cebolla(s).V, num = x => String(Math.round(x * 100) / 100).replace('.', ',');
// ---------- La única pizarra: dos preguntas ----------
const DER = [130, 6, 204, 54], CX = 167, CY = 30, RG = 3.91 * (DER[3] - DER[1]) / (9.4 / .97), aro = (x, y, r, n = 40) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
const piezas = {
  p1: texto('1. ¿Dónde hay más [o:partículas]?', 8, 104, 't', 7.6), r1: texto('Hacia ese lado pasa más [e:agua].', 22, 90, 't', 6.6), p2: texto('2. ¿Tiene [i:pared]?', 8, 74, 't', 7.6), r2: texto('Evita que reviente.', 98, 74, 'i', 6.6),
  glo: trazo([aro(CX, CY, RG)], 'h', 1.1), pun: trazo([[-9, 6], [4, 10], [10, -3], [-3, -7], [-12, -5], [3, 1], [1, -14]].map(([x, y]) => aro(CX + x, CY + y, 1.3, 8)), 'o', 1.1),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { izq: [6, 8, 116, 52], der: DER }, puntos: { p1: [60, 106], p2: [40, 77], celula: [61, 30], globulo: [CX, CY] } }, LET = Object.keys(piezas).map(k => 'w_' + k);
const inicio = Object.assign({ mundo: V.quieta('salon'), camara: V.quieta('platos'), tilo: V.quieta('mesa'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'celula', toma: 'dibujo', marco: 'izq' }, w_dib: 0,
  mesa: 1, tab: 0, echa: 0, min: 0, blanda: 0, charco: 0, disuelve: 0, maq: 0, rMin: 0, rSal: 0, rSin: 0, rCel: 0, rMil: 0,
  V: vol(5), sal: 0, flujo: 0, prieta: 0, rPared: 0, rMem: 0, rPart: 0, rSalC: 0, rAgua: 0, corre: 0, cuenta: 0, entran: 8, salM: 0, reb: 0, reb2: 0, rAd: 0, rAf: 0, rMe: 0, rSa: 0, rCu: 0, Vg: 1, salG: 0, flujoG: 0, abre: 0, ladeo: 0, otros: 1, rG: 0, rGm: 0, rGp: 0, rGs: 0, rGe: 0 }, Object.fromEntries(LET.map(k => [k, 0])));
const ROT = Object.keys(inicio).filter(k => /^r[A-Z]/.test(k)), cero = l => Object.fromEntries(l.map(k => [k, 0]));
// ---------- Las acciones ----------
const pon = (o, en, dura = .5, mas) => Object.assign({ en, dura, pon: o }, mas), ya = (o, en = 0, mas) => pon(o, en, 0, mas), calla = (mas = {}, en = 0) => pon(Object.assign(cero(ROT), mas), en, .3), mira = (q, en = 0, gesto) => Object.assign({ en, mira: q }, gesto ? { gesto } : {}), senala = (q, en) => ({ en, senala: q, mira: q }), suelta = (en = 'fin', gesto) => Object.assign({ en, senala: null, mira: 'alumno' }, gesto ? { gesto } : {}), camara = (c, en, dura = 1.5) => ({ en, camara: c, dura }), escribe = (id, en, hasta) => Object.assign({ en, lineal: 1, pon: { ['w_' + id]: 1 }, senala: 'pluma', mira: 'pluma' }, typeof hasta === 'number' ? { dura: hasta } : { hasta });
// Kaira va a donde está la cosa: en el salón salta y en el agua nada. Su casa es la mesa en el salón y su disco en lo demás; ahí espera, quieta, cuando el alumno contesta o mueve la sal.
const { ve, casa } = A({}, inicio, 'salon'), mesa = (en = 'fin', dura = 1.1, mas) => Object.assign(casa(en, dura, mas), { tilo: 'mesa' });
const suelto = [pon({ corre: 1 }, 'mirala', .3), senala('membrana', 'cruza'), suelta()], sueltoNs = [pon({ corre: 1 }, 'soltamos', .3), senala('membrana', 'cruza'), suelta()];
const adentro = [senala('conSal', 'dentro'), suelta()];
const HACE = {
  a1: [mira('alumno', 0), camara('abre', 0, .01), ve('conSal', 'cebolla', { lado: 'arriba', al: .46, dura: 1.5 }), senala('conSal', 'cebolla'), suelta('nadie', 'abre')],
  a2: [camara('platos', 0, 1.4), mira('alumno', 0, 'saluda'), ve('reloj', 'Aqui', { lado: 'arriba', al: .4, dura: 1.3 }), senala(['conSal', 'sinSal'], 'dos'), suelta()],
  a3: [senala('conSal', 'uno'), pon({ rSal: 1 }, 'sal', .3), senala('sinSal', 'otro'), pon({ rSin: 1 }, 'otro', .3), suelta('para', 'ofrece'), mesa('para', 1.2)],
  '~sal': [camara('conSal', 0, .8), pon({ echa: 1 }, .5, 2.3, { lineal: 1 }), mira('conSal', 0)],
  a4: [camara('platos', 0, 1), pon({ min: 15 }, 0, 2.6), pon({ blanda: 1, charco: 1, disuelve: 1 }, .3, 3.4), mira('reloj', 0), pon({ rMin: 1 }, 1.4, .3), ve('sinSal', 'plato', { lado: 'arriba', al: .4, dura: 1.2 }), senala('sinSal', 'plato'), pon({ rMin: 0 }, 'casi', .3), camara('conSal', 'casi', 1.3), ve('conSal', 'casi', { lado: 'arriba', al: .44, dura: 1.4, mas: .5 }), senala('conSal', 'plato#2'), senala('charco', 'charquito'), suelta()],
  a5: [mira('alumno', 0, 'duda'), mesa(0, 1.1)], qdentro: adentro, qsal: adentro, qaire: adentro, qns: adentro,
  a6: [camara('mesaFin', 0, 1.2), ve('conSal', 0, { lado: 'arriba', al: .42, dura: 1.4 }), senala('conSal', 'cebolla'), mira('charco', 'raro'), suelta('ver', 'abre')],
  b1: [calla(), camara('maqueta', 0, 1.6), pon({ maq: 1 }, .1, 1.5), ve('maqueta', 0, { lado: 'D', al: .62, dura: 1.6 }), mira('maqueta', 1.6, 'proyecta'), pon({ rMil: 1 }, 'mil', .3), senala('celdita', 'cada'), pon({ rCel: 1 }, 'celula', .3), suelta()],
  b2: [mira('celdita', 0), pon({ rCel: 0, rMil: 0 }, 'antes', .2), { en: 'sal', camara: 'celula', dura: 2.2 }, { en: 'sal', tilo: 'disco', dura: 2.2, lineal: 1 }, { en: 'sal', mas: .35, mundo: 'celula', modo: 'crece', dura: 1.85 }],
  b3: [mira('alumno', 0), senala('agua', 'morado'), ve('bajoI', 'morado', { lado: 'abajo', al: .32, dura: 3.2 }), suelta()],
  b4: [senala('particula', 'puntos'), ve('bajoC', 'azucares', { lado: 'abajo', al: .32, dura: 1.8 }), senala(['particula', 'particula2'], 'disueltas'), pon({ rPart: 1 }, 'particulas', .3), suelta()],
  b5: [pon({ rPart: 0 }, 0, .2), camara('orilla', 0, 1.5), ve('bajoM', 0, { lado: 'abajo', al: .42, dura: 1.6 }), senala('membranaB', 'membrana'), pon({ rMem: 1 }, 'membrana', .3), suelta()],
  b6: [camara('capas', 0, 1.6), pon({ rMem: 0 }, 0, .2), ve('paredB', 0, { lado: 'D', al: .56, dura: 1.9 }), senala('paredB', 'pared'), pon({ rPared: 1 }, 'pared', .3), suelta()],
  b7: [camara('celula', 0, 1.5), pon({ rPared: 0 }, 0, .2), pon({ sal: SAL }, 'sal', 2.6), ve('huecoD', 'sal', { lado: 'D', al: .5, dura: 1.9 }), pon({ rSalC: 1 }, 'disolvio', .3), senala('sal', 'disolvio'), senala('membrana', 'membrana'), suelta()],
  b8: [pon({ rSalC: 0 }, 0, .2), pon({ flujo: -1 }, 0, .4), pon({ V: vol(SAL) }, 'despega', 4.6), senala('huecoD', 'despega'), pon({ rAgua: 1 }, 'perdiendo', .3), suelta(), pon({ flujo: 0 }, 'fin', .8)],
  b9: [pon({ rAgua: 0 }, 0, .2), camara('orilla', 0, 1.6), ve('orilla', 0, { lado: 'D', al: .56, dura: 1.6 }), senala('orilla', 'membrana'), suelta('muchisimo'), { en: 'muchisimo', mas: .4, camara: 'membrana', dura: 2.4 }, { en: 'muchisimo', mas: .6, tilo: 'disco', dura: 2.2 }, { en: 'muchisimo', mas: .6, mundo: 'membrana', modo: 'crece', dura: 2.2 }],
  c1: [senala('membrana', 'membrana'), pon({ rMe: 1 }, 'membrana', .3), ve('ladoI', 'izquierda', { lado: 'abajo', al: .36, dura: 1.9, mas: -.3 }), senala('adentro', 'interior'), pon({ rMe: 0 }, 'interior', .2), pon({ rAd: 1 }, 'interior', .3), ve('ladoD', 'derecha', { lado: 'abajo', al: .36, dura: 1.9, mas: -.5 }), senala('afuera', 'derecha'), pon({ rAf: 1 }, 'afuera', .3), suelta()],
  c2: [pon({ rMe: 0 }, 0, .2), senala('agua', 'celestes'), ve('centro', 'Empecemos', { lado: 'abajo', al: .3, dura: 1.5 }), camara('conteo', 'Empecemos', 1.5), senala(['azucar', 'azucarF'], 'particulas'), suelta()],
  c3: [mira('alumno', 0, 'duda'), camara('membrana', 0, 1.3), casa(0, 1.3)], wigual: suelto, wpara: suelto, wsale: suelto, wns: sueltoNs,
  c4: [ya({ cuenta: .001, entran: 8 }), pon({ rCu: 1 }, .9, .3), pon({ cuenta: 1 }, .1, undefined, { lineal: 1, hasta: 'entran' }), camara('conteo', 0, 1.2), ve('centro', 0, { lado: 'abajo', al: .3, dura: 1.3 }), senala(['dEntran', 'dSalen'], 'Salen'), suelta('agua', 'abre')],
  c5: [ya({ cuenta: 0 }), pon({ rCu: 0 }, 0, .2), camara('membrana', 0, 1.3), ve('sal', 0, { lado: 'D', al: .5, dura: 1.5 }), pon({ salM: 1 }, 'ponemos', 1.6), ya({ entran: 3 }, 'ponemos'), senala('sal', 'sal'), pon({ rSa: 1 }, 'afuera', .3), senala('sal', 'chocan'), suelta()],
  c6: [pon({ rSa: 0, rAd: 0, rAf: 0 }, 0, .2), camara('choque', 0, 1.4), ve('golpeD', 0, { lado: 'D', al: .56, dura: 1.4 }), senala('choque', 'particula'), pon({ reb: .42 }, 'sal', undefined, { lineal: 1, hasta: 'rebotar' }), pon({ reb: 1 }, 'aparta', 2.6, { lineal: 1 }), suelta()],
  c6b: [ya({ reb: 0 }), camara('choqueAdentro', 0, 1.2), ve('golpeI', 0, { lado: 'I', al: .5, dura: 1.5 }), pon({ reb2: .42 }, .5, undefined, { lineal: 1, hasta: 'hacen' }), pon({ reb2: 1 }, 'mismo', 2.2, { lineal: 1 }), senala('choque2', 'adentro'), suelta('pero'), pon({ rAd: 1, rAf: 1 }, 'pero', .4, { mas: 1 }), camara('membrana', 'pero', 1.3), ve('ladoD', 'pero', { lado: 'abajo', al: .36, dura: 1.6 }), senala('afuera', 'mas'), suelta()],
  c7: [ya({ reb2: 0, cuenta: .001, entran: 3 }), pon({ rCu: 1 }, .9, .3), pon({ cuenta: 1 }, .1, undefined, { lineal: 1, hasta: 'entran' }), camara('conteo', 0, 1.2), ve('centro', 0, { lado: 'abajo', al: .3, dura: 1.3 }), senala(['dEntran', 'dSalen'], 'Salen'), suelta('celula', 'abre')],
  c8: [ya({ cuenta: 0 }), pon({ rCu: 0 }, 0, .2), mira('alumno', 0, 'abre'), senala('membrana', 'cruza'), senala(['dEntran', 'dSalen'], 'dos'), suelta()],
  c9: [mira('alumno', 0), camara('membrana', 0, 1.4), ve('ladoD', 0, { lado: 'abajo', al: .36, dura: 1.5 }), senala('membrana', 'membrana'), senala('afuera', 'lado'), suelta(), casa('fin', 1.3)],
  d1: [calla(), ya({ sal: 10, V: vol(10), flujo: 0 }), { en: 0, camara: 'celula', dura: 1.8 }, { en: 0, mundo: 'celula', modo: 'puerta', gesto: 'barre', dura: 1.8 }, senala('sal', 'sal'), pon({ rSalC: 1 }, 'afuera', .3), suelta('fin', 'ofrece'), pon({ rSalC: 0 }, 'fin', .2)],
  m1: [senala('huecoD', 'despego'), senala('sal', 'afuera'), suelta('fin', 'asiente')], m2: [senala('agua', 'lleno'), suelta('fin', 'celebra')],
  d2: [pon({ sal: 0, V: vol(0), flujo: 0 }, 0, 1.2), ve('bajoC', 0, { lado: 'abajo', al: .32, dura: 1.7 }), senala(['particula', 'particula2'], 'particulas'), suelta('que', 'duda')],
  d3: [ve('huecoD', 0, { lado: 'D', al: .5, dura: 1.6 }), senala('paredDA', 'pared'), pon({ rPared: 1 }, 'pared', .3), senala(['paredDA', 'paredDB'], 'aprieta'), pon({ prieta: 1 }, 'aprieta', .7), suelta()],
  d4: [pon({ rPared: 0 }, 0, .2), mira('alumno', 0, 'abre'), senala('paredDA', 'apretar'), suelta(), casa('fin', 1.2)],
  e1: [ya(Object.assign(cero(LET), { w_dib: 1, mesa: 0, tab: 1, maq: 0 })), { en: 0, camara: 'tabla', dura: 1.7 }, { en: 0, tilo: 'tabla', dura: 1.7 }, { en: 0, mundo: 'salon', modo: 'marco', marco: 'izq', dura: 1.7 }, pon({ prieta: 0 }, 1.75, 0), senala('celula', 'celula'), escribe('p1', 'primera', 'afuera'), escribe('r1', 'hacia', 'agua'), suelta()],
  e2: [escribe('p2', 'segunda', 'pared'), escribe('r2', 'evita', 'reviente'), suelta()],
  e3: [ya({ Vg: 1, salG: 0, ladeo: 0, abre: 0, flujoG: 0 }), escribe('glo', 'globulo', 1), escribe('pun', undefined, .8), suelta('fin'), { en: 'fin', mas: .1, camara: 'frente', dura: 1.7 }, { en: 'fin', mas: .1, tilo: 'disco', dura: 1.7 }, { en: 'fin', mas: .1, mundo: 'globulo', modo: 'marco', marco: 'der', dura: 1.7 }],
  e4: [camara('globulo', 0, 1.5), ve('globulo', 0, { lado: 'D', al: .5, dura: 1.6 }), pon({ ladeo: 1 }, 0, 1.8), senala('adentro', 'particulas'), senala('borde', 'membrana'), pon({ rGm: 1 }, 'pared', .3), suelta()],
  e5: [calla(), ya({ otros: 0 }, 'poner'), casa(0, 1.3), pon({ rGp: 1 }, 'pura', .3), senala('afuera', 'pura'), suelta('fin', 'duda')],
  xrompe: [mira('globulo', 'mira')], xpara: [senala('borde', 'este'), suelta()], xencoge: [senala('adentro', 'aqui'), suelta()], xns: [mira('alumno', 0, 'asiente'), mira('globulo', 'ahora')],
  e6: [calla({ rGp: 1 }), ve('globulo', 0, { lado: 'I', al: .44, dura: 2.4 }), senala('adentro', 'adentro'), pon({ flujoG: 1, rGe: 1 }, 'entra', .4), pon({ Vg: 1.62 }, 'entra', 4.2), senala('borde', 'hincha'), suelta()],
  e7: [pon({ rGe: 0 }, 0, .2), pon({ Vg: 1.65 }, 0, 1), ve('globulo', 0, { lado: 'D', al: .5, dura: 1.8 }), pon({ abre: 1 }, 'rompe', 3.2, { curva: z => 1 - (1 - z) * (1 - z) }), pon({ flujoG: 0 }, 'rompe', .3), mira('boca', 'derrama'), suelta()],
  e8: [calla(), mira('alumno', 0, 'abre'), pon({ salG: M.D.suero }, 'sal', 1.4), ya({ abre: 0, Vg: 1.0, otros: 1 }, 'nueve'), pon({ rGs: 1 }, 'nueve', .3), ve('sal', 'Lleva', { lado: 'abajo', al: .4, dura: 2 }), senala('sal', 'nueve'), suelta()],
  e9: [senala(['adentro', 'sal'], 'mismas'), senala('borde', 'entra'), suelta('fin', 'asiente'), casa('fin', 1.4)],
  f1: [calla({ rSal: 1, rSin: 1 }), ya(Object.assign(cero(LET), { w_dib: 0, tab: 0, mesa: 1, maq: 0 })), { en: 0, camara: 'mesaFin', dura: 1.7 }, { en: 0, tilo: 'mesa', dura: 1.7 }, { en: 0, mundo: 'salon', modo: 'puerta', gesto: 'barre', dura: 1.7 }, ve('conSal', 'charquito', { lado: 'arriba', al: .42, dura: 1.5 }), senala('charco', 'dentro'), suelta()],
  f2: [senala('conSal', 'sal'), senala('charco', 'agua'), senala('conSal', 'ablando'), suelta()],
  f3: [mira('alumno', 0, 'celebra'), mesa(0, 1.2)],
};
const FORMA = { M: ['a1', 'a2', 'a3', 'a4', 'a6', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'c1', 'c2', 'c4', 'c5', 'c6', 'c6b', 'c7', 'c8', 'c9', 'd2', 'd3', 'd4', 'e4', 'e6', 'e7', 'e8', 'e9', 'f1', 'f2', 'f3'], V: ['b1'], P: ['e1', 'e2', 'e3'], A: ['d1', 'm1', 'm2'], Q: ['a5', 'qdentro', 'qsal', 'qaire', 'qns', 'c3', 'wigual', 'wpara', 'wsale', 'wns', 'e5', 'xrompe', 'xpara', 'xencoge', 'xns'] };
const mudas = { '~sal': [3.2, 0] }, frases = Object.assign(Object.fromEntries(GUION.frases.map(f => [f.id, f])), Object.fromEntries(Object.entries(mudas).map(([id, [dur, p]]) => [id, { id, dur, sub: '', palabras: [], boca: '', mudo: 1, aire: .1, p, cara: 'calma' }]))), CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', escucha: 'E3', duda: 'E5' };
/** Lo que mueve el alumno: la célula sigue a la sal como dice el motor, sin saltos. */
const MANOS = { id: 'manos', clave: 'sal', min: 0, max: M.S_MAX, paso: 1, unidad: 'g de sal por litro', nombre: 'Sal en el agua de afuera', marcas: [[9, 'suero'], [35, 'mar']],
  sigue(S, dt) { const m = vol(S.sal), V1 = S.V + (m - S.V) * (1 - Math.exp(-dt * 1.5)); return { V: V1, flujo: Math.max(-1, Math.min(1, (m - V1) * 9)) }; },
  lee: S => (S.V < .985 ? `Membrana despegada: queda ${Math.round(S.V * 100)} % de su volumen` : S.V > 1.02 ? 'Membrana apretada contra la pared' : 'Membrana apenas tocando la pared'),
  misiones: [{ preg: 'Mueve la sal hasta que la membrana se despegue de la pared.', logro: S => S.V < .93 && Math.abs(S.V - vol(S.sal)) < .012, dice: 'm1', pista: 'Prueba con más de 14 gramos por litro.' }, { preg: 'Ahora haz que la célula se vuelva a llenar.', logro: S => S.V > 1.07 && Math.abs(S.V - vol(S.sal)) < .012, dice: 'm2', pista: 'Baja la sal a menos de 8 gramos por litro.' }], deja: { sal: 5, V: vol(5), flujo: 0 } };
const PASOS = [
  { d: ['a1', 'a2', 'a3'] }, { btn: 'Échale la sal' }, { d: ['~sal', 'a4', 'a5'] },
  { id: 'q', preg: '¿De dónde salió el agua?', ok: 'dentro', ops: [['sal', 'La sal se derritió y se hizo agua'], ['dentro', 'Estaba dentro de la cebolla'], ['aire', 'La sal la juntó del aire'], ['ns', 'No sé']], va: { dentro: 'qdentro', sal: 'qsal', aire: 'qaire', ns: 'qns' } },
  { d: ['a6', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'c1', 'c2', 'c3'] },
  { id: 'w', preg: 'Hay las mismas partículas adentro y afuera. ¿Qué hará el agua?', ok: 'igual', ops: [['para', 'Quedarse quieta, sin cruzar la membrana'], ['sale', 'Salir más de lo que entra'], ['igual', 'Cruzar igual en los dos sentidos'], ['ns', 'No sé']], va: { igual: 'wigual', para: 'wpara', sale: 'wsale', ns: 'wns' } },
  { d: ['c4', 'c5', 'c6', 'c6b', 'c7', 'c8', 'c9', 'd1'] }, { mueve: MANOS }, { d: ['d2', 'd3', 'd4'] }, { btn: 'Probar con otra célula' }, { d: ['e1', 'e2', 'e3', 'e4', 'e5'] },
  { id: 'x', preg: 'Un glóbulo rojo, sin pared, cae en agua pura. ¿Qué le pasa?', ok: 'rompe', ops: [['para', 'Se hincha y se detiene a tiempo'], ['rompe', 'Se hincha hasta romperse'], ['encoge', 'Se encoge, como la cebolla'], ['ns', 'No sé']], va: { rompe: 'xrompe', para: 'xpara', encoge: 'xencoge', ns: 'xns' } },
  { d: ['e6', 'e7', 'e8', 'e9', 'f1', 'f2', 'f3'] },
  { propio: 'por', preg: 'Explícaselo a quien cocina en tu casa: ¿por qué la cebolla con sal bota agua?', luego: 'Kaira lo diría así: «La sal queda fuera de las células y casi no cruza su membrana. Como hay más partículas afuera que adentro, sale más agua de la que entra».' },
];
const INICIA = ['a1', 'b1', 'c1', 'd1', 'e1', 'f1'];
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['El charquito', 'es agua de las células de la cebolla'], ['El agua', 'cruza la membrana siempre, en los dos sentidos'], ['Con más partículas afuera', 'sale más agua de la que entra'], ['La cebolla en agua', 'se hincha y su pared evita que reviente'], ['El glóbulo rojo en agua', 'no tiene pared, y se rompe']], vale: 'Vale para partículas disueltas que no cruzan la membrana. Si la cruzan, el agua no se queda de ese lado.' };
const EXAMEN = { titulo: 'Así se llama en el examen', lineas: [['Ósmosis', 'el agua que cruza la membrana hacia el lado con más partículas disueltas'], ['Medio hipertónico', 'el de afuera tiene más partículas: la célula pierde agua'], ['Medio hipotónico', 'el de afuera tiene menos: la célula gana agua'], ['Medio isotónico', 'igual en los dos lados: la célula queda como está, como en el suero'], ['Plasmólisis', 'la membrana se despega de la pared, como en tu cebolla'], ['Turgencia', 'la célula llena, apretando su pared'], ['Hemólisis', 'el glóbulo rojo se rompe']] };
const CASA = { titulo: 'Pruébalo en tu cocina', pasos: ['Corta dos rodajas iguales de pepino, papa o cebolla y sécalas con una servilleta.', 'Échale sal a una sola. Antes de mirar, apuesta: ¿cuál quedará más blanda?', 'Espera quince minutos y dobla las dos con los dedos. ¿Qué cambió, y por qué?'] };
/** Qué es de verdad y qué es ayuda para ver, en cada lugar. Va en pantalla. */
const ESCALA = { salon: null,
  celula: { corta: 'Mide 0,3 mm de verdad', larga: 'El morado es su color real. Los otros colores son para enseñar, y no dibujamos el núcleo.' },
  membrana: { corta: 'Miles de veces más cerca', larga: 'Los colores son para enseñar y dibujamos poquísima agua. La diferencia real es pequeña: con esta sal entra cerca de 1 menos por cada 100.' },
  globulo: { corta: 'Mide 0,008 mm de verdad', larga: 'El rojo es real. Los puntos son para enseñar.' } };
async function mundos(K, op, root) {
  const L = api, T = K.T, salon = await root.MundoSalonBio.abrir(K, L, op), celula = root.MundoCelula.abrir(K, L); celula.ancla = { en: 'salon', M: salon.MA, esc: root.MundoCelula.ESC, giro: 0 }; void T;
  return { salon, celula, membrana: root.MundoMembrana.abrir(K, L), globulo: root.MundoGlobulo.abrir(K, L) };
}
const api = { id: 'osmosis', unidad: 'biologia.membrana-y-transporte', titulo: 'La cebolla y la sal', tema: 'Ósmosis', quien: 'kaira', nombre: 'Kaira', partes: ['Dos platos', 'Dentro de la cebolla', 'En la membrana', 'En tus manos', 'Una célula sin pared', 'De vuelta al plato'],
  enunciado: 'Le echas sal a la cebolla y al rato hay agua en el plato. <b>¿De dónde salió, si nadie se la puso?</b>', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, EXAMEN, ESCALA, PRACTICA, PIZARRA, MANOS, inicio, SAL, num, mundos, conVoz: 0, pasea: 1 };
return api;
});

};
G["herramientas/biologia/piezas-celula.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Piezas de los mundos de Biología: la célula viva como una bolsa de volumen exacto, puntos que se cuentan y agua que cruza. Recibe el taller (taller3d.js) y no sabe de lecciones.
   La parte sin 3D (forma, volumen) sirve también en Node, y sus pruebas la miden. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.PiezasCelula = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, u) => a + (b - a) * u;
/** Un color por cosa, el mismo en los mundos y en la pizarra. El morado es el de verdad; los demás son para enseñar. */
const COLOR = { agua: '#5fd0f5', particula: '#ffb52e', sal: '#fdfcf6', pared: '#8fc46a', membrana: '#f0578c', morado: '#8a2f8f', rojo: '#cf2f2b' }, TINTA = { agua: '#0f6690', particula: '#a95300', sal: '#3b3550', pared: '#3f6d1f', membrana: '#b02352' };
// ---------- La bolsa: |x/a|ⁿ + |y/b|ⁿ + |z/c|ⁿ = 1. Con n grande llena la caja; con n = 2 es un huevo ----------
const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
const gama = z => { if (z < .5) return Math.PI / (Math.sin(Math.PI * z) * gama(1 - z)); z -= 1; let x = .99999999999980993; LG.forEach((c, i) => { x += c / (z + i + 1); }); const t = z + LG.length - .5; return Math.sqrt(2 * Math.PI) * Math.pow(t, z + .5) * Math.exp(-t) * x; };
const volumen = (a, b, c, n) => 8 * a * b * c * Math.pow(gama(1 + 1 / n), 3) / gama(1 + 3 / n);
/** La forma de la célula viva cuando su volumen es V veces el que tiene justo cuando toca la pared. Se encoge más por las puntas, como se ve al microscopio. */
function forma(V, L) { const n0 = L.n || 9, base = volumen(L.a, L.b, L.c, n0); if (V >= 1) { const k = Math.cbrt(V); return { a: L.a * k, b: L.b * k, c: L.c * k, n: n0, k }; } const n = mez(3, n0, lim((V - .55) / .45, 0, 1)); let x = .1, y = 1.6; for (let i = 0; i < 40; i++) { const m = (x + y) / 2, q = Math.min(1, m); if (volumen(L.a * m, L.b * Math.pow(q, .8), L.c * Math.pow(q, .8), n) < V * base) x = m; else y = m; } const m = (x + y) / 2, q = Math.min(1, m); return { a: L.a * m, b: L.b * Math.pow(q, .8), c: L.c * Math.pow(q, .8), n, k: 1 }; }
const dentro = (p, f, mas = 0) => Math.pow(Math.abs(p[0]) / (f.a + mas), f.n) + Math.pow(Math.abs(p[1]) / (f.b + mas), f.n) + Math.pow(Math.abs(p[2]) / (f.c + mas), f.n) < 1;
/** El punto de la piel hacia donde mira d, y hacia dónde sale. */
function piel(d, f) { const t = Math.pow(Math.pow(Math.abs(d[0]), f.n) + Math.pow(Math.abs(d[1]), f.n) + Math.pow(Math.abs(d[2]), f.n), -1 / f.n), q = d.map(x => x * t), l = [f.a, f.b, f.c], N = q.map((x, i) => Math.sign(x) * Math.pow(Math.abs(x), f.n - 1) / l[i]), m = Math.hypot(...N) || 1; return { p: q.map((x, i) => x * l[i]), n: N.map(x => x / m) }; }
const azarDe = s => () => { s = s * 16807 % 2147483647; return s / 2147483647; };

// ---------- Con three.js ----------
function abrir(K) {
  const T = K.T, O = new T.Object3D(), C = new T.Color();
  /** Muchas bolitas en una sola llamada: pon(i, p, radio). Lo que no se pone, no se ve. */
  function puntos(n, color, op = {}) { const m = new T.InstancedMesh(new T.SphereGeometry(1, op.fino || 12, op.fino ? op.fino * .7 | 0 : 8), new T.MeshPhongMaterial(Object.assign({ color, emissive: C.set(color).clone().multiplyScalar(op.brilla || .28), shininess: 70, specular: '#777', fog: false }, op.mat)), n); m.frustumCulled = false; m.renderOrder = op.orden || 0; let u = 0; return { m, limpia() { u = 0; }, pon(p, r) { if (r <= .0005 || u >= n) return; O.position.set(p[0], p[1], p[2]); O.scale.setScalar(r); O.rotation.set(0, 0, 0); O.updateMatrix(); m.setMatrixAt(u++, O.matrix); }, cierra() { m.count = u; m.instanceMatrix.needsUpdate = true; } }; }
  /** La bolsa como malla que cambia de forma. */
  function bolsa(op) { const g = new T.SphereGeometry(1, op.u || 56, op.v || 30), P = g.attributes.position, N = g.attributes.normal, D = Array.from({ length: P.count }, (_, i) => [P.getX(i), P.getY(i), P.getZ(i)]), m = new T.Mesh(g, new T.MeshPhongMaterial(Object.assign({ shininess: 60, specular: '#6a5a78', fog: false }, op.mat))); m.frustumCulled = false; m.renderOrder = op.orden || 0; let era = ''; return { m, pon(f, mas = 0) { const q = [f.a, f.b, f.c, f.n].map(x => x.toFixed(4)).join(); if (q === era) return; era = q; D.forEach((d, i) => { const s = piel(d, f); P.setXYZ(i, ...s.p.map((x, k) => x + s.n[k] * mas)); N.setXYZ(i, ...s.n); }); P.needsUpdate = N.needsUpdate = true; } }; }
  /** El borde de la bolsa, como un cordón: la membrana, para distinguirla de un vistazo. Sigue la misma forma. */
  function cordon(color, r, z = .55) { const U = 120, N = 8, g = new T.BufferGeometry(), P = new T.Float32BufferAttribute(new Float32Array(U * N * 3), 3), Q = new T.Float32BufferAttribute(new Float32Array(U * N * 3), 3), I = []; for (let i = 0; i < U; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N, c = (i + 1) % U * N + j, d = (i + 1) % U * N + (j + 1) % N; I.push(a, c, b, b, c, d); } g.setAttribute('position', P); g.setAttribute('normal', Q); g.setIndex(I); const m = new T.Mesh(g, new T.MeshPhongMaterial({ color, emissive: C.set(color).clone().multiplyScalar(.35), shininess: 60, specular: '#a88', fog: false })); m.frustumCulled = false; let era = ''; return { m, pon(f) { const q = [f.a, f.b, f.c, f.n].map(x => x.toFixed(4)).join(); if (q === era) return; era = q; for (let i = 0; i < U; i++) { const t = i / U * 2 * Math.PI, x = Math.cos(t), y = Math.sin(t), s = piel([Math.sign(x) * Math.abs(x) ** .7, Math.sign(y) * Math.abs(y) ** .7, 0], f), l = Math.hypot(s.n[0], s.n[1]) || 1; for (let j = 0; j < N; j++) { const w = j / N * 2 * Math.PI, nx = s.n[0] / l * Math.cos(w), ny = s.n[1] / l * Math.cos(w), nz = Math.sin(w); P.setXYZ(i * N + j, s.p[0] + nx * r, s.p[1] + ny * r, f.c * z + nz * r); Q.setXYZ(i * N + j, nx, ny, nz); } } P.needsUpdate = Q.needsUpdate = true; } }; }
  /** Un marco de esquinas redondas, extruido: la pared, cortada para ver adentro. */
  function marcoRedondo(a, b, g, fondo, r = 1) { const vuelta = (s, a, b, r) => { s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; }; const s = vuelta(new T.Shape(), a + g, b + g, r + g * .6); s.holes.push(vuelta(new T.Path(), a, b, r)); const q = new T.ExtrudeGeometry(s, { depth: fondo, bevelEnabled: true, bevelThickness: g * .16, bevelSize: g * .16, bevelSegments: 2, curveSegments: 6 }); q.translate(0, 0, -fondo / 2); return q; }
  return { puntos, bolsa, cordon, marcoRedondo };
}
return { COLOR, TINTA, volumen, forma, dentro, piel, azarDe, abrir, lim, mez };
});

};
G["herramientas/biologia/mundo-celula.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Una célula de la piel de la cebolla morada, entera y cortada por delante. 1 unidad = 10 micrómetros: mide 300 × 60, como las de verdad (docs/biologia-osmosis.md).
   La bolsa tiene el volumen exacto que dice el motor (S.V); los puntos de adentro son siempre los mismos, así que al encogerse quedan más juntos; los de sal van con la concentración.
   S: V volumen · sal g/L afuera · flujo de −1 (sale agua) a 1 (entra) · rPared, rMem, rPart, rSal, rAgua letreros · prieta la pared empuja */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./piezas-celula.js') : root.PiezasCelula, n ? require('./motor-osmosis.js') : root.MotorOsmosis); if (n) module.exports = api; else root.MundoCelula = api; })(typeof window !== 'undefined' ? window : globalThis, function (P, M) {
'use strict';
const L = { a: 15, b: 3, c: 2.5, n: 9 }, GROSOR = .34, ESC = 1e-2, N_DENTRO = 34, CIELO = [[0, '#0b3540'], [.3, '#125463'], [.6, '#1b7280'], [1, '#2a8f98']];
/** Dónde van las vecinas: las mismas en la maqueta. */
const VECINAS = [[-15.5, 7], [15.5, 7], [-15.5, -7], [15.5, -7], [-31, 0], [31, 0]];
const { lim, mez } = P, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const az = P.azarDe(71), sitioAzar = (a, b, c) => [(az() * 2 - 1) * a, (az() * 2 - 1) * b, (az() * 2 - 1) * c];
/** Repartidos sin amontonarse: de varios candidatos, el que cae más lejos de los demás. */
function reparte(n, a, b, c, ok = () => true) { const l = []; while (l.length < n) { let mejor = null, d = -1; for (let i = 0; i < 14; i++) { const p = sitioAzar(a, b, c); if (!ok(p)) continue; const q = l.reduce((m, r) => Math.min(m, Math.hypot(p[0] - r[0], (p[1] - r[1]) * 1.6, p[2] - r[2])), 99); if (q > d) { d = q; mejor = p; } } if (mejor) l.push(mejor); } return l; }
const ADENTRO = reparte(N_DENTRO, .9, .84, .8), CERCA2 = ADENTRO.reduce((m, p, i) => (i !== 3 && Math.abs(Math.hypot((p[0] - ADENTRO[3][0]) * 15, (p[1] - ADENTRO[3][1]) * 3) - 4.5) < Math.abs(Math.hypot((ADENTRO[m][0] - ADENTRO[3][0]) * 15, (ADENTRO[m][1] - ADENTRO[3][1]) * 3) - 4.5) ? i : m), 0) /* otra a mano, para señalar dos */, AFUERA = reparte(260, 19.5, 5.4, 2.4), POR_SAL = N_DENTRO / (P.volumen(L.a, L.b, L.c, L.n) * M.D.osmCebolla), VOL_AFUERA = 8 * 19.5 * 5.4 * 2.4;
/** Cuántos puntos de sal hay repartidos en toda la caja para esa concentración: la misma escala que los de adentro. */
const cuantaSal = S => Math.min(AFUERA.length, M.osm(S) * POR_SAL * VOL_AFUERA);
/** La pared, el tejido y la bolsa de una célula, para el mundo y para la maqueta: así una es la otra a otra escala. */
function pared(K, Z, k = 1) { return Z.marcoRedondo(L.a * k, L.b * k, GROSOR * k, L.c * 2 * k, .8 * k); }
function abrir(K, Lec) {
  const T = K.T, Z = P.abrir(K), esc = new T.Scene(), C = P.COLOR; esc.add(K.cielo(260, CIELO));
  const hemi = new T.HemisphereLight('#e8fbff', '#2b5a60', 1.7), sol = new T.DirectionalLight('#fff4dd', 2.0); sol.position.set(-14, 22, 30); esc.add(hemi, sol);
  // ---------- La pared, firme y con huecos ----------
  const gPared = new T.Group(), mPared = new T.MeshPhongMaterial({ color: C.pared, emissive: '#26400f', shininess: 20, fog: false }), aro = new T.Mesh(pared(K, Z), mPared), fondo = new T.Mesh(new T.PlaneGeometry(L.a * 2, L.b * 2), new T.MeshLambertMaterial({ color: '#3d6b4a', fog: false })); fondo.position.z = -L.c - .5; gPared.add(aro, fondo); esc.add(gPared);
  // Los huecos de la pared: muescas oscuras en el corte. De verdad miden nanómetros; aquí se agrandan para verlos.
  { const l = [], q = K.palo(.075, .72, 8); for (let x = -13.6; x <= 13.7; x += 1.36) for (const s of [-1, 1]) l.push([q, K.pos(x, s * (L.b + GROSOR / 2), L.c + .03, [0, 0, 0], [1, 1, .5]), '#2f5a24']); for (let y = -2; y <= 2.1; y += 1) for (const s of [-1, 1]) l.push([q, K.pos(s * (L.a + GROSOR / 2), y, L.c + .03, [0, 0, Math.PI / 2], [1, 1, .5]), '#2f5a24']); gPared.add(K.malla(l, { sombra: false, mat: new T.MeshBasicMaterial({ vertexColors: true, fog: false }) })); }
  // Las vecinas, apagadas: una célula nunca está sola en la piel de la cebolla.
  { const g = Z.marcoRedondo(L.a, L.b, GROSOR * .6, L.c * 1.6, .8), m = new T.MeshLambertMaterial({ color: '#3f7f6d', transparent: true, opacity: .5, fog: false }), b = new T.MeshLambertMaterial({ color: '#8a4aa0', emissive: '#2a1236', transparent: true, opacity: .6, fog: false }), caja = new T.BoxGeometry(L.a * 1.94, L.b * 1.9, 2); for (const [x, y] of VECINAS) { const a = new T.Mesh(g, m), c = new T.Mesh(caja, b); a.position.set(x, y, -3.2); c.position.set(x, y, -4.2); esc.add(a, c); } }
  // ---------- La bolsa viva ----------
  const agua = Z.bolsa({ mat: { color: C.morado, emissive: '#3c0f45', transparent: true, opacity: .5, depthWrite: false }, orden: 4 }), mem = Z.bolsa({ mat: { color: '#7d3388', emissive: '#4a1756', side: T.BackSide }, orden: 1 }), borde = Z.cordon(C.membrana, .2); esc.add(agua.m, mem.m, borde.m);
  const part = Z.puntos(N_DENTRO, C.particula, { fino: 14, orden: 5, brilla: .42, mat: { transparent: true } }), sal = Z.puntos(AFUERA.length, C.sal, { fino: 12, brilla: .5, orden: 3 }), gotas = Z.puntos(150, C.agua, { fino: 10, brilla: .5, orden: 6, mat: { transparent: true, opacity: .95 } }); esc.add(part.m, sal.m, gotas.m);
  // Los hilitos que quedan entre la membrana y la pared (hebras de Hecht).
  const hebra = new T.InstancedMesh(new T.CylinderGeometry(.022, .022, 1, 5), new T.MeshBasicMaterial({ color: '#f7a3c0', fog: false }), 26); hebra.frustumCulled = false; esc.add(hebra); const ANG = Array.from({ length: 26 }, (_, i) => (i + .5) / 26 * 2 * Math.PI);
  // La pared empuja: flechas hacia adentro cuando la célula la aprieta.
  const empuja = new T.Group(); { const l = []; for (const x of [-10, -5, 0, 5, 10]) for (const s of [-1, 1]) l.push([K.palo(.12, .9, 8), K.pos(x, s * 4.5, L.c), C.pared], [K.cono(.34, .6, 10), K.pos(x, s * 3.85, L.c, [s > 0 ? Math.PI : 0, 0, 0]), C.pared]); empuja.add(K.malla(l, { sombra: false, mat: new T.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, depthTest: false }) })); empuja.children[0].renderOrder = 9; esc.add(empuja); }
  const letras = new T.Group(); esc.add(letras); const rot = (t, c, op) => { const s = K.letrero([[t, P.TINTA[c]]], Object.assign({ borde: C[c] }, op)); letras.add(s); return s; };
  const R = { pared: rot('pared', 'pared', { ancla: [.5, 1] }), mem: rot('membrana', 'membrana', { ancla: [.5, 0] }), part: rot('partículas disueltas', 'particula', { ancla: [.5, .5] }), sal: rot('sal disuelta', 'sal', { ancla: [.5, 1] }), agua: rot('sale agua', 'agua', { ancla: [.5, 0] }), entra: rot('entra agua', 'agua', { ancla: [.5, 0] }) };
  let f = P.forma(1, L), reloj = 0, antes = 0;
  const bulle = (p, i, q, t) => [p[0] + Math.sin(t * 1.3 + i * 2.1) * q, p[1] + Math.sin(t * 1.7 + i * 1.3) * q, p[2] + Math.cos(t * 1.1 + i * 3.7) * q];
  const W = {
    nombre: 'celula', agua: 1, escena: esc, sol: null, letras, rot: [], apoyo: 1, delante: 1, tomas: ['celula', 'capas', 'orilla', 'dibujo'], sitios: [], ESC, luces: { sol: [.75, .7, .6], cielo: [.6, .72, .75], piso: [.2, .36, .4], borde: [.5, .7, .75], dir: [-.45, .7, .55] },
    get forma() { return f; },
    mueve(S, t) {
      reloj += lim(t - antes, 0, .1); antes = t; f = P.forma(S.V, L); const k = f.k; agua.pon(f, -.09); mem.pon(f, -.04); borde.pon(Object.assign({}, f, { a: f.a - .16, b: f.b - .16 })); gPared.scale.set(k, k, 1);
      part.limpia(); ADENTRO.forEach((p, i) => part.pon(bulle([p[0] * f.a, p[1] * f.b, p[2] * f.c], i, .09, reloj), .23)); part.cierra();
      // La sal ocupa lo de afuera y también el hueco entre la pared y la membrana.
      const n = cuantaSal(S.sal); sal.limpia(); AFUERA.forEach((p, i) => { const u = lim(n - i, 0, 1); if (!u) return; const q = bulle(p, i, .14, reloj), e = Math.pow(Math.pow(Math.abs(q[0]) / (f.a + .28), f.n) + Math.pow(Math.abs(q[1]) / (f.b + .28), f.n) + Math.pow(Math.abs(q[2]) / (f.c + .5), f.n), 1 / f.n); const enPared = Math.abs(q[1]) > L.b * k - .2 && Math.abs(q[1]) < L.b * k + GROSOR + .2 && Math.abs(q[0]) < L.a * k + .6 || Math.abs(q[0]) > L.a * k - .2 && Math.abs(q[0]) < L.a * k + GROSOR + .2 && Math.abs(q[1]) < L.b * k + .6; if (!enPared) sal.pon(q, .2 * u * lim((e - 1) * 14, 0, 1)); }); sal.cierra();
      // Agua que cruza: gotas por toda la orilla. Sale o entra según S.flujo; quieta, cruzan igual en los dos sentidos.
      gotas.limpia(); const w = S.flujo; for (let i = 0; i < 60; i++) { const d0 = (i + .5) / 60 * 2 * Math.PI, s = P.piel([Math.cos(d0) * 1, Math.sin(d0), Math.sin(i * 7.3) * .3 + .25], f), v = w < 0 ? 1 : -1, fz = Math.abs(w); if (i / 60 >= fz) continue; const u = (reloj * .55 + (i * .618) % 1) % 1, z = mez(-1.1, 1.5, u) * v; gotas.pon(s.p.map((x, j) => x + s.n[j] * z), .21 * Math.sin(Math.PI * u) ** .5); } gotas.cierra();
      const sep = 1 - S.V; hebra.visible = sep > .03; if (hebra.visible) { ANG.forEach((a, i) => { const s = P.piel([Math.cos(a), Math.sin(a), .2], f), q = [Math.cos(a) * 40, Math.sin(a) * 40], e = Math.max(Math.abs(q[0]) / L.a, Math.abs(q[1]) / L.b), b = [lim(s.p[0] + (q[0] / e - s.p[0]) * .55, -L.a, L.a), Math.abs(q[1]) / L.b >= e * .999 ? Math.sign(q[1]) * L.b : lim(q[1] / e, -L.b, L.b), s.p[2] * .9]; if (Math.abs(q[0]) / L.a >= e * .999) b[0] = Math.sign(q[0]) * L.a; hebra.setMatrixAt(i, K.entre(s.p, b)); }); hebra.instanceMatrix.needsUpdate = true; }
      const pr = suave(S.prieta); empuja.visible = pr > .02; empuja.children[0].material.opacity = pr; empuja.children[0].scale.set(1, 1 + .04 * Math.sin(reloj * 4), 1); mPared.emissive.set('#26400f').lerp(K.col('#6b9a2a'), pr * .8);
      this.rot = [[R.pared, S.rPared, [-9, (L.b + GROSOR) * k + .5, L.c]], [R.mem, S.rMem, [4, -f.b * .97 - .35, f.c]], [R.part, S.rPart, [0, 0, f.c]], [R.sal, S.rSal, [8.5, 4.4, L.c]], [w > 0 ? R.entra : R.agua, S.rAgua, [-7.5, -L.b - 1.1, L.c]]];
    },
    punto(n) { return { celula: [0, 0, L.c], agua: [-5, .4, f.c], particula: [ADENTRO[3][0] * f.a, ADENTRO[3][1] * f.b, f.c], pared: [-9, L.b + .2, L.c], membrana: [4, -f.b, f.c * .6], sal: [8.5, 4.6, 1], hueco: [-f.a - .4, 0, f.c * .5], huecoD: [f.a + .3, .6, f.c * .6], orilla: [f.a - .16, .3, 1.6], particula2: [ADENTRO[CERCA2][0] * f.a, ADENTRO[CERCA2][1] * f.b, f.c], paredDA: [12.4, L.b + .2, L.c], paredDB: [12.4, -L.b - .2, L.c], bajoI: [-9, -L.b - .4, L.c], bajoC: [1, -L.b - .4, L.c], membranaB: [7.6, -f.b, f.c * .6], paredB: [-6, L.b + .2, L.c], bajoM: [9.5, -L.b - .4, L.c] }[n] || [0, 0, 0]; },
    /** Cuánto ocupa cada cosa, para que Kaira se ponga al lado y no encima. */
    bulto(n) { const c = this.punto(n); return /^bajo/.test(n) ? { c, r: .1, h: .1 } : n === 'huecoD' || n === 'orilla' ? { c, r: .9, h: 1 } : n === 'membrana' ? { c, r: .6, h: .5 } : { c, r: .8, h: .8 }; },
    toma(n, S, alta) { return { celula: { c: [0, 0, 0], w: 35, h: 13, gir: 0, alz: 9, fov: 30, al: 1 }, capas: { c: [-7.2, 1.2, 1.5], w: 16.5, h: 8.6, gir: -16, alz: 12, fov: 30, al: 1 }, orilla: { c: [8.6, -1.6, 1.6], w: 15, h: 8, gir: 14, alz: 7, fov: 30, al: 1 }, dibujo: { c: [0, 0, 0], w: 37, h: 7.6, gir: 0, alz: 0, fov: 26 } }[n]; },
    /** Kaira entra (o sale) por aquí cuando el mundo que sigue nace dentro de este. */
    baja: () => K.pos(12.9, 0, 1.6, [0, 0, 0], .02),
    /** Para la pizarra: pared, membrana y partículas, vistas de frente. */
    lineas(S) { const l = [], g = P.forma(S.V, L), k = g.k, rr = (a, b, n, z, t) => l.push({ t, p: Array.from({ length: 73 }, (_, i) => { const x = i / 72 * 2 * Math.PI, s = P.piel([Math.cos(x), Math.sin(x), 0], { a, b, c: 1, n }); return [s.p[0], s.p[1], z]; }) }); rr((L.a + GROSOR) * k, (L.b + GROSOR) * k, 9, L.c, 'i'); rr(L.a * k * .985, L.b * k * .97, 9, L.c, 'i'); rr(g.a * .955, g.b * .87, g.n, L.c, 'h'); ADENTRO.slice(0, 18).forEach(p => l.push({ t: 'o', p: Array.from({ length: 9 }, (_, i) => [p[0] * g.a * .88 + .26 * Math.cos(i / 4 * Math.PI), p[1] * g.b * .75 + .26 * Math.sin(i / 4 * Math.PI), L.c]) })); return l; },
    clave: S => S.V.toFixed(3),
  };
  void Lec; return W;
}
return { abrir, L, VECINAS, GROSOR, ESC, pared, cuantaSal, N_DENTRO, ADENTRO, AFUERA };
});

};
G["herramientas/biologia/mundo-membrana.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* La membrana vista de costado, a la medida de las moléculas. 1 unidad = 1 nanómetro. A la izquierda, adentro de la célula; a la derecha, afuera.
   Grosor de cabeza a cabeza 4,4 nm; un lípido cada 0,64 nm²; el agua cruza sobre todo entre los lípidos, como en la cebolla. Dibujamos poquísima agua: de verdad no quedan huecos.
   S: corre 0|1 el agua se mueve · cuenta 0→1 pasan las que se cuentan · entran cuántas entran (8 o 3) · salM 0→1 la sal afuera · reb, reb2 0→1 un rebote, afuera y adentro · rAd, rAf, rMe, rCu letreros */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./piezas-celula.js') : root.PiezasCelula); if (n) module.exports = api; else root.MundoMembrana = api; })(typeof window !== 'undefined' ? window : globalThis, function (P) {
'use strict';
const { lim, mez } = P, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, X = 2.2, N = 8, ESC = .0016, ORILLA = [12.9, 0, 1.55] /* la membrana de la célula encogida, en su mundo */, CIELO = [[0, '#0a2f3b'], [.35, '#114a5a'], [.7, '#1a6675'], [1, '#247f8c']];
const az = P.azarDe(913), R_AGUA = .16, R_SAL = .36, R_AZ = .47;
const ALTO = 7.2;      // alto del pedazo de membrana que se ve
/** Las que se cuentan: cada una cruza por su propio sitio, repartidas de arriba abajo. */
const CARRIL = Array.from({ length: N }, (_, i) => ({ sale: mez(-2.45, 2.35, (i + .25) / N), entra: mez(-2.2, 2.6, (i + .25) / N), z: .9 + .5 * Math.sin(i * 2.4) })), ORDEN = [3, 6, 1, 4, 7, 0, 5, 2];
/** Dónde va la que cruza en el carril i cuando lleva u de su camino (0 a 1). */
const cruza = (i, u, sale) => { const c = CARRIL[i], e = suave(u), x = mez(-4.3, 4.3, e) * (sale ? 1 : -1), y = (sale ? c.sale : c.entra) + Math.sin(u * 9 + i) * .13; return [x, y, c.z]; };
/** Cuántas ya cruzaron cuando la cuenta va en `q`: es lo que dice el letrero. */
const PASA = 1.7, avance = (q, k, n = N) => lim((q * (N + PASA) - k) / PASA, 0, 1), contadas = (q, n) => { let a = 0; for (let k = 0; k < n; k++) if (avance(q, k * N / n) >= .62) a++; return a; };
const nubeDe = (n, x0, x1, r) => { const l = []; let i = 0; while (l.length < n && i++ < 9000) { const p = [mez(x0, x1, az()), (az() * 2 - 1) * 3.6, mez(-1.5, 1.5, az())]; if (l.every(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > r)) l.push(p); } return l; };
const AD = nubeDe(6, -7.6, -3.9, 1.5), AF = nubeDe(6, 3.9, 7.6, 1.5).map((p, i) => [-AD[i][0], -AD[i][1] * .9, p[2]]), SALES = nubeDe(9, 3.6, 7.6, 1.15), AGUA = [nubeDe(75, -8.2, -3.05, .5), nubeDe(75, 3.05, 8.2, .5)];
function abrir(K) {
  const T = K.T, Z = P.abrir(K), C = P.COLOR, esc = new T.Scene(); esc.add(K.cielo(300, CIELO)); const hemi = new T.HemisphereLight('#eefcff', '#33565e', 1.8), sol = new T.DirectionalLight('#fff3da', 1.9); sol.position.set(-6, 12, 16); esc.add(hemi, sol);
  // ---------- Dos filas de lípidos: una cabeza y dos colas cada uno ----------
  const cab = [], col = [], PASO = .8; for (let y = -ALTO; y <= ALTO; y += PASO) for (let z = -5.6; z <= 1.3; z += PASO) for (const s of [-1, 1]) { const a = (Math.round(z / PASO) % 2) * PASO / 2, yy = y + a + (az() - .5) * .14, zz = z + (az() - .5) * .14; cab.push([s * (X + (az() - .5) * .16), yy, zz]); for (const d of [-.15, .15]) col.push([s, yy + d, zz + (az() - .5) * .16, (az() - .5) * .16]); }
  const cabezas = new T.InstancedMesh(new T.SphereGeometry(.4, 16, 11), new T.MeshPhongMaterial({ color: C.membrana, emissive: '#5a1230', shininess: 50, specular: '#8a5a68', fog: false }), cab.length), colas = new T.InstancedMesh(new T.CylinderGeometry(.1, .08, 2.02, 6), new T.MeshLambertMaterial({ color: '#f3c9b0', emissive: '#5a3a2c', fog: false }), col.length), M4 = new T.Matrix4();
  cab.forEach((p, i) => cabezas.setMatrixAt(i, M4.makeTranslation(...p))); col.forEach(([s, y, z, g], i) => colas.setMatrixAt(i, K.pos(s * 1.04, y + g * .4, z, [0, 0, Math.PI / 2 + g]))); for (const m of [cabezas, colas]) { m.frustumCulled = false; esc.add(m); }
  const agua = Z.puntos(170, C.agua, { fino: 10, brilla: .3 }), cuenta = Z.puntos(80, '#3fc6ff', { fino: 12, brilla: .62, orden: 6, mat: { depthTest: false, transparent: true } }), azu = Z.puntos(14, C.particula, { fino: 16 }), sal = Z.puntos(12, C.sal, { fino: 16, brilla: .4 }); esc.add(agua.m, cuenta.m, azu.m, sal.m);
  const letras = new T.Group(); esc.add(letras); const rot = (l, c, op) => { const s = K.letrero(l.map(t => [t, P.TINTA[c] || K.COLOR.tinta]), Object.assign({ borde: C[c] || K.COLOR.tinta }, op)); letras.add(s); return s; }, hechos = {}, cifra = (t, op) => hechos[t] || (hechos[t] = rot([t], 'agua', Object.assign({ px: 1.15 }, op)));
  const RT = { ad: rot(['adentro de la célula'], 'x', { ancla: [.5, 0] }), af: rot(['afuera'], 'x', { ancla: [.5, 0] }), me: rot(['membrana'], 'membrana', { ancla: [.5, 0] }), sal: rot(['sal'], 'sal', { ancla: [.5, 1] }) };
  let reloj = 0, antes = 0, q = {};
  const bulle = (p, i, a, t) => [p[0] + Math.sin(t * 1.1 + i * 2.1) * a, p[1] + Math.sin(t * .9 + i * 1.3) * a, p[2] + Math.cos(t * .7 + i * 3.7) * a];
  /** El rebote que se mira de cerca: llega a la cabeza, choca y se va; el agua que estaba delante se va con ella. */
  const rebote = (u, s) => { const x0 = 5.6, x1 = X + .4 + R_SAL + .1, v = lim(u, 0, 1); return { x: s * (v < .42 ? mez(x0, x1, Math.pow(v / .42, 1.15)) : mez(x1, x0 + .6, suave((v - .42) / .58))), y: s > 0 ? .55 : -.5, z: 1.5, fuera: suave((v - .42) / .5) }; }, JUNTO = [[.05, .62], [-.1, -.6], [.34, .1], [.28, -.25], [.18, .34]];
  return {
    nombre: 'membrana', agua: 1, escena: esc, sol: null, letras, rot: [], apoyo: 1, delante: 1, tomas: ['membrana', 'choque', 'choqueAdentro', 'conteo'], sitios: [], ESC, luces: { sol: [.75, .7, .6], cielo: [.6, .72, .75], piso: [.2, .36, .4], borde: [.5, .7, .75], dir: [-.45, .7, .55] },
    ancla: { en: 'celula', M: new T.Matrix4().makeScale(ESC, ESC, ESC).setPosition(...ORILLA), esc: ESC, giro: 0 },
    mueve(S, t) {
      const d = lim(t - antes, 0, .1) * S.corre; antes = t; reloj += d; const u1 = S.reb > 0 && S.reb < 1, u2 = S.reb2 > 0 && S.reb2 < 1, k = suave(S.salM); q = { r1: rebote(S.reb, 1), r2: rebote(S.reb2, -1) };
      azu.limpia(); AD.forEach((p, i) => { if (u2 && i === 0) azu.pon([q.r2.x, q.r2.y, q.r2.z], R_AZ); else azu.pon(bulle(p, i, .3, reloj), R_AZ); }); AF.forEach((p, i) => azu.pon(bulle(p, i + 9, .3, reloj), R_AZ)); azu.cierra();
      sal.limpia(); SALES.forEach((p, i) => { if (u1 && i === 0) return sal.pon([q.r1.x, q.r1.y, q.r1.z], R_SAL * 1.1); sal.pon(bulle([p[0] + (1 - k) * 9, p[1], p[2]], i + 20, .34, reloj), R_SAL * lim(k * 1.4, 0, 1)); }); sal.cierra();
      agua.limpia(); AGUA.forEach((l, j) => l.forEach((p, i) => agua.pon(bulle(p, i + j * 80, .34, reloj * 1.8), R_AGUA))); agua.cierra();
      cuenta.limpia(); const n = Math.round(S.entran), c = S.cuenta;
      if (c > 0) { for (let i = 0; i < N; i++) cuenta.pon(cruza(ORDEN[i], avance(c, i), 1), .27); for (let i = 0; i < n; i++) cuenta.pon(cruza(ORDEN[(i * 3 + 1) % N], avance(c, i * N / n), 0), .27); }
      else if (S.corre > .5) for (let i = 0; i < N; i++) { const v = (reloj / 5 + i * .618) % 1, w = (reloj / 5 + i * .618 + .37) % 1; cuenta.pon(cruza(i, v, 1), .21 * Math.min(1, 8 * v, 8 * (1 - v))); if (i < mez(N, 3, k)) cuenta.pon(cruza(i, w, 0), .21 * Math.min(1, 8 * w, 8 * (1 - w))); }
      // Junto a la que rebota: agua que iba a cruzar y se aparta con ella.
      for (const [si, r, s] of [[u1, q.r1, 1], [u2, q.r2, -1]]) if (si) JUNTO.forEach(([dx, dy], i) => { const v = s > 0 ? S.reb : S.reb2, llega = suave(v / .4), x = mez(X + 2.0 + i * .22, X + .62 + dx, llega) + r.fuera * (1.7 + .25 * i); cuenta.pon([s * x, r.y + dy * (1 + r.fuera * .5), 1.65], .2); });
      cuenta.cierra();
      const cm = S.camara, yl = 3.15 - 1.1 * (cm.a === 'conteo' ? cm.u : cm.de === 'conteo' ? 1 - cm.u : 0); /* en la toma de contar bajan, o los taparía el título */
      this.rot = [[RT.ad, S.rAd, [-5.6, yl, 1.5]], [RT.af, S.rAf, [5.4, yl, 1.5]], [RT.me, S.rMe, [0, 3.15, 1.6]], [RT.sal, S.rSa, [SALES[1][0], SALES[1][1] - .5, 1.6]]];
      for (const s of Object.values(hechos)) s.visible = false; if (S.rCu > .02 && c > 0) this.rot.push([cifra(`salen ${contadas(c, N)}`, { ancla: [.5, 1] }), S.rCu, [5.4, -3.0, 1.6]], [cifra(`entran ${contadas(c, n)}`, { ancla: [.5, 1] }), S.rCu, [-5.6, -3.0, 1.6]]);
    },
    punto(n) { return { membrana: [0, .5, 1.6], adentro: [-5.6, 1, 1.5], afuera: [5.4, 1, 1.5], agua: AGUA[1][3], azucar: AD[1], sal: SALES[1], choque: [q.r1.x, q.r1.y, 1.6], choque2: [q.r2.x, q.r2.y, 1.6], azucarF: AF[1], dSalen: [5.1, -2.2, 1.6], dEntran: [-5.3, -2.2, 1.6], centro: [0, -2.9, 1.6], ladoD: [5.5, -.6, 1.6], ladoI: [-5.5, -.6, 1.6], golpeD: [5.7, .55, 1.6], golpeI: [-4.9, -.5, 1.6] }[n] || [0, 0, 1]; },
    bulto(n) { const c = this.punto(n); return { c, r: /^golpe/.test(n) ? 1 : n === 'centro' ? .1 : .6, h: n === 'centro' ? .1 : .6 }; },
    toma(n) { return { conteo: { c: [0, -1.2, .4], w: 16.6, h: 11, gir: 0, alz: 3, fov: 30, al: 1 }, membrana: { c: [0, .1, .4], w: 16.6, h: 8.4, gir: 0, alz: 3, fov: 30, al: 1 }, choque: { c: [3.4, .4, 1], w: 7.2, h: 4, gir: 0, alz: 3, fov: 30, al: 1 }, choqueAdentro: { c: [-4.5, -.4, 1], w: 9.4, h: 5, gir: 0, alz: 3, fov: 30, al: 1 } }[n]; },
  };
}
return { abrir, N, X, contadas, avance, cruza, R_AGUA, R_SAL, R_AZ, ESC, ORILLA };
});

};
G["herramientas/biologia/mundo-globulo.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Un glóbulo rojo. 1 unidad = 1 micrómetro: disco de 7,8 de ancho con los lados hundidos (perfil medido por Evans y Fung). Al entrar agua se hincha con el volumen del motor hasta volverse
   casi una esfera; la piel apenas se estira, y al pasar 1,65 veces su volumen se abre. S: Vg volumen · salG g/L afuera · flujoG · abre 0→1 · ladeo · rG, rGp, rGs letreros */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./piezas-celula.js') : root.PiezasCelula, n ? require('./motor-osmosis.js') : root.MotorOsmosis); if (n) module.exports = api; else root.MundoGlobulo = api; })(typeof window !== 'undefined' ? window : globalThis, function (P, M) {
'use strict';
const { lim, mez } = P, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, R = 3.91, n = 40, CIELO = [[0, '#3a1f2c'], [.35, '#5a3140'], [.7, '#8a5058'], [1, '#b8786f']];
const alto = r => { const q = (r / R) ** 2; return .5 * Math.sqrt(Math.max(0, 1 - q)) * (.81 + 7.83 * q - 4.39 * q * q); };
/** Medio perfil, del polo al borde: [radio, altura]. m = 0 el disco, 1 la esfera del tamaño que se rompe. */
const RE = Math.cbrt(3 * M.D.rompe * 94 / 4 / Math.PI), perfil = m => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI / 2, s = Math.sin(a), r = R * s; return [mez(r, RE * s, m), mez(alto(r), RE * Math.cos(a), m)]; });
const vol = p => { let v = 0; for (let i = 1; i < p.length; i++) { const [a, h] = p[i - 1], [b, k] = p[i]; v += Math.PI * (b - a) * (a * h + b * k + (a * k + b * h) / 2) * 2 / 3 * 1; } return v * 2; }, V0 = vol(perfil(0));
/** La forma de volumen V (1 es el del suero). Con menos de 1 se aplasta. */
function forma(V) { let a = -.25, b = 1.2; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (vol(perfil(m)) < V * V0) a = m; else b = m; } return perfil((a + b) / 2); }
const az = P.azarDe(4177), en = (k, r) => { const l = []; while (l.length < k) { const p = [az() * 2 - 1, az() * 2 - 1, az() * 2 - 1]; if (Math.hypot(...p) < 1 && l.every(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > r)) l.push(p); } return l; }, PART = en(26, .28), HB = en(70, .1), SUERO = [], BOCA = .62;
while (SUERO.length < 40) { const p = [(az() * 2 - 1) * 11, (az() * 2 - 1) * 5.5, (az() * 2 - 1) * 4 - 1]; if (Math.hypot(p[0], p[1]) > 4.6 && SUERO.every(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1.4)) SUERO.push(p); }
function abrir(K) {
  const T = K.T, Z = P.abrir(K), C = P.COLOR, esc = new T.Scene(); esc.add(K.cielo(200, CIELO)); const hemi = new T.HemisphereLight('#fff0ea', '#7a4048', 1.6), sol = new T.DirectionalLight('#fff1da', 2.2); sol.position.set(-8, 10, 14); esc.add(hemi, sol);
  const cuerpo = new T.Group(); esc.add(cuerpo); const U = 64, Q = 2 * n + 1, g = new T.BufferGeometry(), pos = new T.Float32BufferAttribute(new Float32Array(U * Q * 3), 3), I = []; for (let j = 0; j + 1 < Q; j++) for (let i = 0; i < U; i++) { const a = j * U + i, b = j * U + (i + 1) % U; I.push(a, a + U, b, b, a + U, b + U); } g.setAttribute('position', pos); g.setIndex(I);
  const mat = new T.MeshPhongMaterial({ color: C.rojo, emissive: '#5a0f10', shininess: 55, specular: '#a86a60', transparent: true, opacity: .74, side: T.DoubleSide, depthWrite: false, fog: false }), piel = new T.Mesh(g, mat); piel.frustumCulled = false; piel.renderOrder = 4; cuerpo.add(piel);
  const part = Z.puntos(26, C.particula, { orden: 5, fino: 12, brilla: .4, mat: { transparent: true } }), hb = Z.puntos(70, '#e0342c', { orden: 5, fino: 9, brilla: .4 }), agua = Z.puntos(90, C.agua, { orden: 6, fino: 10, brilla: .5 }), sal = Z.puntos(40, C.sal, { orden: 1, brilla: .4 }); cuerpo.add(part.m, hb.m); esc.add(agua.m, sal.m);
  // De fondo, otros glóbulos lejanos: tenues, para que se sepa que van muchos.
  const lej = new T.Group(); esc.add(lej); { const l = perfil(0), pts = [...l.map(q => new T.Vector2(q[0], q[1])), ...l.slice(0, -1).reverse().map(q => new T.Vector2(q[0], -q[1]))], gl = new T.LatheGeometry(pts.reverse(), 28), m = new T.MeshLambertMaterial({ color: '#9c3a3a', transparent: true, opacity: .5, fog: false }); for (const [x, y, z, a, b] of [[-16, 7, -22, 1, .4], [15, 8, -26, .6, 1.2], [-20, -7, -30, 1.4, .2], [21, -5, -24, .9, -.6], [3, 12, -34, .3, .9]]) { const o = new T.Mesh(gl, m); o.position.set(x, y, z); o.rotation.set(a, b, 0); lej.add(o); } }
  const letras = new T.Group(); esc.add(letras); const rot = (t, c, op) => { const s = K.letrero([[t, P.TINTA[c] || '#8f1d1d']], Object.assign({ borde: C[c] || C.rojo }, op)); letras.add(s); return s; }, RT = { g: rot('glóbulo rojo', 'x', { ancla: [.5, 0] }), m: rot('membrana, sin pared', 'membrana', { ancla: [.5, 1] }), p: rot('agua pura', 'agua', { ancla: [.5, .5] }), s: rot('suero: 9 gramos de sal por litro', 'sal', { ancla: [.5, 1] }), e: rot('entra agua', 'agua', { ancla: [.5, 1] }) };
  const cual = SUERO.reduce((m, p, i) => (Math.hypot(p[0] + 5, p[1] - 2.6, p[2]) < Math.hypot(SUERO[m][0] + 5, SUERO[m][1] - 2.6, SUERO[m][2]) ? i : m), 0), giro = q => new T.Vector3(...q).applyMatrix4(cuerpo.matrixWorld).toArray(); let f = perfil(0), reloj = 0, antes = 0, era = ''; const E = new T.Vector3();
  /** Deja la piel puesta. Al abrirse, un polo se vuelve boca y la piel se recoge hacia el otro lado. */
  function vestir(V, abre) { const l = V.toFixed(4) + abre.toFixed(3); if (l === era) return; era = l; f = forma(V); const an = BOCA * suave(abre), en = i => (i <= n ? f[i] : [f[2 * n - i][0], -f[2 * n - i][1]]); for (let j = 0; j < Q; j++) { const c = an * 2 * n / Math.PI * 1, q = c + j * (2 * n - c) / (2 * n), i0 = Math.min(2 * n - 1, Math.floor(q)), z = q - i0, a = en(i0), b = en(i0 + 1), r = mez(a[0], b[0], z), h = mez(a[1], b[1], z), en2 = 1 - .16 * suave(abre * 1.1 - .1); for (let i = 0; i < U; i++) { const t = i / U * 2 * Math.PI, o = 1 + .05 * abre * Math.sin(t * 5) * Math.exp(-j / 7); pos.setXYZ(j * U + i, r * Math.cos(t) * en2 * o, r * Math.sin(t) * en2 * o, h * en2); } } pos.needsUpdate = true; g.computeVertexNormals(); }
  const bulle = (p, i, a) => [p[0] + Math.sin(reloj * 1.2 + i * 2.1) * a, p[1] + Math.sin(reloj * 1.5 + i * 1.3) * a, p[2] + Math.cos(reloj + i * 3.7) * a];
  return {
    nombre: 'globulo', agua: 1, escena: esc, sol: null, letras, rot: [], apoyo: 1, delante: 1, tomas: ['globulo', 'frente'], sitios: [], luces: { sol: [.8, .68, .58], cielo: [.7, .58, .58], piso: [.4, .24, .26], borde: [.7, .5, .5], dir: [-.45, .7, .55] },
    mueve(S, t) {
      reloj += lim(t - antes, 0, .1); antes = t; const ab = S.abre; vestir(S.Vg, ab); cuerpo.rotation.set(.32 * S.ladeo, -.95 * S.ladeo + .05 * Math.sin(reloj * .7) * S.ladeo, 0); const r = f[n][0], h = Math.max(f[0][1], .75), pal = suave(ab * 1.4 - .3); mat.color.set(C.rojo).lerp(K.col('#f3d3cc'), pal); mat.emissive.set('#5a0f10').lerp(K.col('#7a4a44'), pal); mat.opacity = mez(.74, .45, pal);
      lej.visible = S.otros > .5; const sale = suave(ab * 1.2 - .15), rn = q => f[Math.min(n, Math.round(Math.asin(lim(Math.hypot(q[0], q[1]), 0, 1)) / (Math.PI / 2) * n))][1];
      part.limpia(); PART.forEach((p, i) => { const b = bulle([p[0] * r * .84, p[1] * r * .84, p[2] * rn(p) * .72], i, .08), u = suave(sale * 1.5 - (i % 7) * .09) * (i % 3 ? 1 : .2); part.pon([b[0] + u * p[0] * 2.4, b[1] + u * p[1] * 2.4, b[2] + u * (4 + 3 * (i % 5) / 4)], .21); }); part.cierra();
      hb.limpia(); if (sale > 0) HB.forEach((p, i) => { const u = suave(sale * 1.7 - (i % 11) * .06), ex = 1 + u * 1.1; hb.pon([p[0] * r * .5 * ex, p[1] * r * .5 * ex, mez(h * .3, h + 1 + 5.4 * ((i * .618) % 1), u)], .17 * Math.min(1, u * 6)); }); hb.cierra();
      const k = M.osm(S.salG) / M.osm(M.D.suero); sal.limpia(); SUERO.forEach((p, i) => sal.pon(bulle(p, i, .16), .22 * lim(k * SUERO.length - i, 0, 1))); sal.cierra();
      agua.limpia(); const w = Math.abs(S.flujoG), v = S.flujoG > 0 ? -1 : 1; cuerpo.updateMatrixWorld(true); for (let i = 0; i < 46; i++) { if (i / 46 >= w) break; const a = i * 2.399, c = 1 - 2 * (i + .5) / 46, j = Math.acos(Math.abs(c)) / (Math.PI / 2) * n, q = f[Math.round(j)], u = (reloj * .6 + i * .618) % 1, z = mez(-.9, 2.1, u) * v, m = Math.hypot(q[0] / r, q[1] / h) || 1; E.set(q[0] * Math.cos(a) + q[0] / r / m * Math.cos(a) * z, q[0] * Math.sin(a) + q[0] / r / m * Math.sin(a) * z, Math.sign(c) * (q[1] + q[1] / h / m * z)).applyMatrix4(cuerpo.matrixWorld); agua.pon([E.x, E.y, E.z], .15 * Math.sin(Math.PI * u) ** .5); } agua.cierra();
      this.rot = [[RT.g, S.rG, [0, r + .35, 0]], [RT.m, S.rGm, [0, -r - .35, 0]], [RT.p, S.rGp, [4.7, 4, 0]], [RT.s, S.rGs, [0, -r - .4, 0]], [RT.e, S.rGe, [0, -r - .5, 0]]];
    },
    punto(m) { return { globulo: [0, 0, 1], borde: giro([-f[n][0] * .97, .3, 0]), adentro: giro([.6, .4, .3]), afuera: [4.7, 2.9, 0], boca: [-3.4, -.4, 2.6], sal: SUERO[cual] }[m] || [0, 0, 0]; },
    bulto(m) { const c = this.punto(m); return /^(globulo|borde|adentro|boca)$/.test(m) ? { c: [0, 0, 1], r: f[n][0], h: f[n][0] } : { c, r: .5, h: .5 }; },
    toma(m) { return { globulo: { c: [0, 0, 0], w: 13.5, h: 9.6, gir: 0, alz: 4, fov: 30, al: 1 }, frente: { c: [0, 0, 0], w: 9, h: 9.4, gir: 0, alz: 0, fov: 26 } }[m]; },
    lineas: () => [], clave: () => '',
  };
}
return { abrir, R, RE, V0, vol, perfil, forma };
});

};
G["herramientas/biologia/mundo-salon.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* El salón de Mesa con lo que se hace en casa: dos platos de cebolla, uno con sal; encima, la maqueta de su piel; y la pizarra, que solo sale para guardar dos preguntas.
   S: mesa, tab (qué está puesto) · echa 0→1 cae la sal · min minutos del reloj · blanda, charco, seco2 · maq 0→1 la maqueta · rMin, rSal, rSin, rCel letreros. Metros. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(root, n ? require('./piezas-celula.js') : root.PiezasCelula, n ? require('./mundo-celula.js') : root.MundoCelula); if (n) module.exports = api; else root.MundoSalonBio = api; })(typeof window !== 'undefined' ? window : globalThis, function (root, P, Cel) {
'use strict';
const lim = P.lim, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, Z0 = -24.35, YM = .62, PX = .36, MAQ = [0, 1.12, -24.3], ESC = Cel.ESC, ZT = -25.35;
async function abrir(K, Lec, op) {
  const T = K.T, { escena: esc, mat } = await root.Salon3D.abrir(K, op), Z = P.abrir(K), C = P.COLOR, M = K.pos, tab = root.Pizarra3D.abrir(K, Object.assign({ patas: .5 }, Lec.PIZARRA)), W = Lec.PIZARRA.w / 100, H = Lec.PIZARRA.h / 100; esc.add(tab.g);
  esc.add(new T.HemisphereLight('#fff7ea', '#b59a78', 1.9)); const sol = new T.DirectionalLight('#ffedcf', 2.1); sol.position.set(-2.5, 5, -21); sol.target.position.set(0, .6, Z0); esc.add(sol, sol.target); let cx = 0, cy = 0, era = null;
  const gira = alta => { if (alta === era) return; era = alta; cx = alta ? 0 : -.42; cy = alta ? 1.62 : 1.18; tab.g.position.set(cx, cy, ZT); tab.g.updateMatrixWorld(true); }; gira(false);
  // ---------- La mesa y los platos ----------
  const mesa = new T.Group(); esc.add(mesa); { const l = [[K.caja(1.62, .045, .74), M(0, YM - .022, Z0), '#c98f55'], [K.caja(1.5, .07, .62), M(0, YM - .075, Z0), '#a9713f']]; for (const x of [-.72, .72]) for (const z of [-.28, .28]) l.push([K.palo(.026, YM - .05, 8, .034), M(x, (YM - .05) / 2, Z0 + z), '#8d5c33']); mesa.add(K.malla(l, { sombra: false })); }
  const plato = [[0, 0], [.1, 0], [.115, .006], [.17, .02], [.205, .036], [.21, .036], [.21, .031], [.172, .013], [.115, -.002], [0, -.004]].map(p => new T.Vector2(...p)), gp = new T.LatheGeometry(plato, 48), mp = new T.MeshPhongMaterial({ color: '#f7f3ea', emissive: '#4a463e', shininess: 60, side: T.DoubleSide });
  const cs = document.createElement('canvas'); cs.width = cs.height = 64; { const x = cs.getContext('2d'), d = x.createRadialGradient(32, 32, 14, 32, 32, 32); d.addColorStop(0, 'rgba(60,35,20,.5)'); d.addColorStop(1, 'rgba(60,35,20,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); } const tsom = new T.CanvasTexture(cs);
  for (const x of [-PX, PX]) { const p = new T.Mesh(gp, mp); p.position.set(x, YM + .006, Z0); const s = new T.Mesh(new T.PlaneGeometry(.52, .52), new T.MeshBasicMaterial({ map: tsom, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(x + .012, YM + .002, Z0 + .012); mesa.add(s, p); }
  // Las rodajas: anillos de cebolla morada, con el borde teñido y lo de adentro casi blanco.
  const rodajas = semilla => { const az = P.azarDe(semilla), l = [], anillo = (r, t) => new T.TorusGeometry(r, t, 7, 30); for (const [dx, dz, y, inc] of [[-.055, -.035, .012, .05], [.06, -.04, .013, -.06], [.0, .06, .014, .08], [-.02, -.005, .03, .28], [.075, .045, .026, -.3], [-.085, .05, .024, .34], [.02, -.075, .032, -.25]]) { const k = .8 + az() * .35, A = M(dx, y, dz, [Math.PI / 2 + inc, az() * .5 - .25, az() * 6]); for (const [r, t, c] of [[.062, .0062, '#7a2673'], [.0555, .0048, '#efd9ec'], [.045, .0052, '#a55a9f'], [.0385, .0044, '#f6eaf3'], [.027, .005, '#c793c1'], [.0155, .0048, '#f3e2ef']]) l.push([anillo(r * k, t), A.clone().multiply(new T.Matrix4().makeScale(1, 1, 1.7)), c]); } const g = new T.Group(); g.add(K.malla(l, { sombra: false, mat: new T.MeshPhongMaterial({ vertexColors: true, emissive: '#2c1a2a', shininess: 70, specular: '#776' }) })); return g; };
  const conSal = rodajas(23), sinSal = rodajas(57); conSal.position.set(-PX, YM + .012, Z0); sinSal.position.set(PX, YM + .012, Z0); mesa.add(conSal, sinSal);
  const charco = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshPhongMaterial({ color: '#a9cfe6', emissive: '#33566a', transparent: true, opacity: .85, shininess: 160, specular: '#ffffff' })); { const p = charco.geometry.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), r = 1 + .07 * Math.sin(3 * a + 1) + .05 * Math.sin(5 * a); p.setXY(i, Math.cos(a) * r, Math.sin(a) * r); } } charco.rotation.x = -Math.PI / 2; charco.position.set(-PX + .005, YM + .0205, Z0 + .012); const gotita = charco.clone(); gotita.position.x = PX + .05; gotita.position.z = Z0 + .06; mesa.add(charco, gotita);
  // El salero y los granos que caen.
  const az = P.azarDe(331), GR = Array.from({ length: 130 }, () => { const a = az() * 6.283, r = Math.sqrt(az()) * .125; return [Math.cos(a) * r, Math.sin(a) * r, az()]; }), grano = new T.InstancedMesh(new T.BoxGeometry(.0052, .0052, .0052), new T.MeshPhongMaterial({ color: '#ffffff', emissive: '#8a8a90' }), GR.length); grano.frustumCulled = false; mesa.add(grano);
  const salero = new T.Group(); salero.add(K.malla([[K.palo(.036, .1, 18, .03), M(0, 0, 0), '#eaf4f5'], [K.palo(.031, .024, 18, .027), M(0, .062, 0), '#b9bec6'], [K.palo(.033, .05, 18, .032), M(0, -.022, 0), '#ffffff']], { sombra: false })); mesa.add(salero);
  // El reloj: una vuelta entera es una hora.
  const reloj = new T.Group(), aguja = new T.Group(); reloj.add(K.malla([[K.palo(.105, .03, 36), M(0, 0, 0, [Math.PI / 2, 0, 0]), '#1f7f86'], [K.palo(.09, .034, 36), M(0, 0, 0, [Math.PI / 2, 0, 0]), '#fffaf0'], ...Array.from({ length: 12 }, (_, i) => [K.caja(.006, i % 3 ? .012 : .022, .004), M(Math.sin(i * Math.PI / 6) * .076, Math.cos(i * Math.PI / 6) * .076, .018, [0, 0, -i * Math.PI / 6]), '#3b3550']), [K.caja(.03, .05, .03), M(-.06, -.11, 0, [0, 0, .3]), '#17636b'], [K.caja(.03, .05, .03), M(.06, -.11, 0, [0, 0, -.3]), '#17636b']], { sombra: false })); aguja.add(K.malla([[K.caja(.008, .07, .004), M(0, .032, .021), '#d2452f'], [K.palo(.009, .008, 12), M(0, 0, .021, [Math.PI / 2, 0, 0]), '#d2452f']], { sombra: false })); reloj.add(aguja); reloj.position.set(0, YM + .13, Z0 - .2); mesa.add(reloj);
  // ---------- La maqueta: la misma célula del mundo que sigue, a su escala, con sus vecinas ----------
  const MA = new T.Matrix4().makeScale(ESC, ESC, ESC).setPosition(...MAQ), maq = new T.Group(); maq.matrixAutoUpdate = false; esc.add(maq); { const g = Cel.pared(K, Z), mw = new T.MeshPhongMaterial({ color: C.pared, emissive: '#2c4a14', shininess: 20 }), b = Z.bolsa({ u: 30, v: 16, mat: { color: C.morado, emissive: '#4a1350', transparent: true, opacity: .82 } }), f = P.forma(1, Cel.L); b.pon(f, -.05); const orden = [[0, 0], ...Cel.VECINAS]; for (const [x, y] of orden) { const a = new T.Mesh(g, mw), c = new T.Mesh(b.m.geometry, b.m.material); a.position.set(x, y, 0); c.position.set(x, y, 0); c.frustumCulled = false; maq.add(a, c); } }
  const marca = new T.Mesh(new T.TorusGeometry(1, .03, 6, 40), new T.MeshBasicMaterial({ color: K.COLOR.oro })); marca.scale.set(16.6, 4.6, 6); marca.position.z = 2.6; maq.add(marca);
  const letras = new T.Group(); esc.add(letras); const rot = (l, o) => { const s = K.letrero(l, Object.assign({ borde: K.COLOR.tinta }, o)); letras.add(s); return s; }, R = { min: rot([['15 minutos después']], { ancla: [.5, 0], borde: '#1f7f86' }), sal: rot([['con sal']], { ancla: [.5, 1] }), sin: rot([['sin sal']], { ancla: [.5, 1] }), cel: rot([['una célula']], { ancla: [.5, 1], borde: K.COLOR.oro }), mil: rot([['agrandado 1000 veces', '#5f5670', 400]], { ancla: [.5, 0], px: .85 }) }, O = new T.Object3D();
  return { nombre: 'salon', casa: 1, escena: esc, sol: null, letras, rot: [], tablero: tab, gira, MA, tomas: ['tabla', 'platos', 'conSal', 'abre', 'maqueta', 'mesaFin'], sitios: ['tabla', 'mesa'], luces: { sol: [.8, .69, .52], cielo: [.6, .635, .7], piso: [.42, .3, .19], borde: [.44, .46, .52], dir: [-.62, .62, .48] },
    mueve(S, t) {
      for (const m of mat) m.color.setScalar(S.tab > .5 ? .8 : .72 - .3 * suave(S.maq)); tab.g.visible = S.tab > .5; tab.pinta(S); mesa.visible = S.mesa > .5;
      const b = suave(S.blanda); conSal.scale.set(1 + .05 * b, 1 - .5 * b, 1 + .05 * b); const q = Math.sqrt(lim(S.charco, 0, 1)); charco.visible = q > .02; charco.scale.set(.166 * q, .152 * q, 1); gotita.visible = S.charco > .3; gotita.scale.setScalar(.022 * suave(S.charco));
      const e = S.echa, cae = e * 1.25, D = 1 - .97 * suave(S.disuelve); grano.visible = e > .001 && D > .04; let u = 0; GR.forEach(([x, z, o]) => { const v = (cae - o) / .22; if (v <= 0) return; const y = v >= 1 ? 0 : .3 * (1 - v * v), alto = .03 + .012 * Math.cos(x * 60) * Math.sin(z * 50); O.position.set(-PX + x * (.45 + .55 * Math.min(1, v)), YM + .02 + alto * (1 - .5 * b) * .8 + y, Z0 + z * (.45 + .55 * Math.min(1, v))); O.scale.setScalar(D); O.rotation.set(x * 90, z * 90, o * 6); O.updateMatrix(); grano.setMatrixAt(u++, O.matrix); }); grano.count = u; grano.instanceMatrix.needsUpdate = true;
      const h = suave(lim(e * 7, 0, 1)) * (1 - suave(lim((e - .88) / .12, 0, 1))); salero.position.set(-PX + .38 - .33 * h, YM + .052 + .33 * h, Z0 + .18 - .16 * h); salero.rotation.z = 2.35 * h + (h > .9 ? Math.sin(t * 26) * .09 : 0);
      aguja.rotation.z = -S.min / 60 * 2 * Math.PI; const k = suave(S.maq); maq.visible = k > .005; maq.matrix.copy(MA); if (k < .999) { const de = [-PX, YM + .05, Z0], kk = Math.max(.001, k); maq.matrix.makeScale(ESC * kk, ESC * kk, ESC * kk).setPosition(...MAQ.map((x, i) => de[i] + (x - de[i]) * k)); } if (S.camara.a !== 'celula') maq.matrix.elements[13] += Math.sin(t * 1.3) * .004; maq.matrixWorldNeedsUpdate = true; marca.visible = S.rCel > .5 && S.camara.a !== 'celula';
      this.rot = [[R.min, S.rMin, [-.26, YM + .3, Z0 - .2]], [R.sal, S.rSal * S.mesa, [-PX, YM - .02, Z0 + .3]], [R.sin, S.rSin * S.mesa, [PX, YM - .02, Z0 + .3]], [R.cel, S.rCel, [0, MAQ[1] - .13, MAQ[2] + .03]], [R.mil, S.rMil, [0, MAQ[1] + .16, MAQ[2] + .03]]];
    },
    punto(n, S) { if (n === 'pluma') return tab.punto(...tab.punta(S)); const p = Lec.PIZARRA.puntos[n]; if (p) return tab.punto(...p); return { conSal: [-PX, YM + .05, Z0 + .05], sinSal: [PX, YM + .05, Z0 + .05], charco: [-PX + .06, YM + .02, Z0 + .12], reloj: [0, YM + .16, Z0 - .18], maqueta: [.2, MAQ[1], MAQ[2]], celdita: [.1, MAQ[1] - .02, MAQ[2] + .03] }[n] || [0, YM, Z0]; },
    bulto(n) { const c = this.punto(n, {}); return /^(conSal|sinSal|charco)$/.test(n) ? { c: [n === 'sinSal' ? PX : -PX, YM + .05, Z0], r: .01, h: .07, piso: YM } : n === 'reloj' ? { c, r: .01, h: .13, piso: YM } : n === 'maqueta' || n === 'celdita' ? { c: MAQ, r: .47, h: .11, piso: null } : { c, piso: YM }; },
    toma(n, S, alta) { return { tabla: { c: alta ? [0, cy - .28, ZT] : [cx + .43, cy - .02, ZT], w: alta ? W + .16 : W + 1.02, h: alta ? H + .75 : H + .2, gir: 0, alz: 0, fov: 30 }, platos: { c: [alta ? .1 : .34, .86, Z0], w: alta ? 1.66 : 2.2, h: 1.16, gir: 0, alz: 17, fov: 30 }, abre: { c: [alta ? .13 : .06, alta ? .84 : .76, Z0], w: alta ? 1.42 : 1.6, h: .98, gir: -10, alz: alta ? 22 : 28, fov: 30 }, conSal: { c: [alta ? -.16 : .06, .76, Z0], w: alta ? 1 : 1.6, h: .98, gir: -10, alz: 28, fov: 30 }, maqueta: { c: [alta ? .06 : .3, 1.0, Z0], w: alta ? 1.35 : 1.75, h: .92, gir: 0, alz: 7, fov: 30 }, mesaFin: { c: [alta ? .1 : .3, .84, Z0], w: 1.8, h: .98, gir: -4, alz: 18, fov: 30 } }[n]; },
    sitio(n, S, alta) { return n === 'tabla' ? K.pos(alta ? .66 : cx + W / 2 + .4, 0, alta ? ZT + .75 : ZT + .28, [0, alta ? -.35 : -.3, 0], alta ? .85 : 1.14) : K.pos(alta ? .62 : 1.02, 0, Z0 - (alta ? .62 : .32), [0, -.34, 0], 1.12); },
    baja: () => K.pos(MAQ[0] + .04, MAQ[1] - .02, MAQ[2] + .03, [0, 0, 0], .02),
  };
}
return { abrir, MAQ, ESC };
});

};
})(window.MundosApp || (window.MundosApp = {}));
