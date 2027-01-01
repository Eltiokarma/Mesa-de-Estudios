/* Lo arma herramientas/teoria-mundos/a-la-app.js: no se edita aquí. Lo abre app/mundos/abrir.js. */
(window.MundosApp || (window.MundosApp = {}))["cebolla"] = { css: ".mundo-l{color-scheme:light;--papel:#fffaf2;--tinta:#241c38;--gris:#5f5670;--linea:#dccdbb;--marca:#6b46b8;--marca-s:#efe6ff;--base:#cdb9a0;--ok:#17784f;--ok-s:#dff3e8;--pot:#a8124a;--cin:#0a6a96;--seg:env(safe-area-inset-bottom,0px)}\n.mundo-l *{box-sizing:border-box;min-width:0}\n.mundo-l{-webkit-text-size-adjust:100%;height:100%}\n.mundo-l{margin:0;height:100%;overflow:hidden;background:#24443e;color:var(--tinta);font:400 17px/1.4 Archivo,system-ui,sans-serif}\n.mundo-l button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}\n.mundo-l [hidden]{display:none!important}\n.mundo-l p,.mundo-l h1,.mundo-l h2{margin:0}\n.mundo-l #mundo{position:fixed;inset:0;width:100%;height:100%;display:block}\n.mundo-l #velo{position:fixed;inset:0;background:#24443e;opacity:1;pointer-events:none;transition:opacity .5s ease-out}\n.mundo-l.m-lista #velo{opacity:0}\n.mundo-l header{position:fixed;left:10px;right:10px;top:calc(8px + env(safe-area-inset-top,0px));padding:8px 14px 6px;border-radius:16px;background:rgba(255,250,242,.94)}\n.mundo-l header>div{display:flex;gap:12px;justify-content:space-between;align-items:baseline}\n.mundo-l h1{font-size:16px;line-height:1.25;white-space:nowrap}\n.mundo-l #cual{font-size:14px;color:var(--gris);text-align:right}\n.mundo-l #partes{list-style:none;margin:2px 0 0;padding:0;display:flex;gap:4px}\n.mundo-l #partes li{flex:1 1 0}\n.mundo-l #partes button{display:block;width:100%;height:24px;padding:0;border:0;background:none}\n.mundo-l #partes i{display:block;height:6px;border-radius:3px;background:var(--linea)}\n.mundo-l #partes .hecho i{background:var(--marca)}\n.mundo-l #partes .aqui i{background:var(--marca);height:10px;border-radius:5px}\n.mundo-l #hoja{position:fixed;left:0;right:0;bottom:0;padding:12px 14px calc(8px + var(--seg));border-radius:22px 22px 0 0;background:var(--papel);max-height:64cqh;overflow-y:auto}\n.mundo-l #sub{min-height:72px;display:flex;align-items:center;font-size:18px;line-height:1.36;text-wrap:pretty}\n.mundo-l #mandos{display:flex;gap:4px;margin-top:6px}\n.mundo-l #mandos button{flex:1 1 0;min-height:48px;background:none;border:0;border-radius:12px;padding:4px 0;font-size:13px;line-height:1.2}\n.mundo-l #mandos button:disabled{opacity:.45;cursor:default}\n.mundo-l #mandos svg{display:block;margin:0 auto 1px}\n.mundo-l #mandos b{display:block;font-size:16px;line-height:23px}\n.mundo-l #panel>*{margin:0 0 10px}\n.mundo-l .btn{display:block;width:100%;min-height:50px;border:2px solid var(--tinta);border-radius:999px;background:var(--marca);color:#fff;font-weight:700;padding:8px 18px;box-shadow:0 4px 0 var(--base)}\n.mundo-l .btn.claro{background:var(--papel);color:var(--tinta)}\n.mundo-l .btn:active,.mundo-l .op:active{transform:translateY(2px);box-shadow:0 2px 0 var(--base)}\n.mundo-l .btn:disabled{opacity:.6;cursor:default}\n.mundo-l .preg{font-weight:700;font-size:18px;line-height:1.32}\n.mundo-l .ops{display:grid;grid-template-columns:1fr 1fr;gap:8px 8px}\n.mundo-l .ops.larga{grid-template-columns:1fr}\n.mundo-l .op{min-height:48px;border:2px solid var(--linea);border-radius:14px;background:#fff;padding:6px 12px;font-weight:700;box-shadow:0 3px 0 var(--base)}\n.mundo-l .op.nose{font-weight:400}\n.mundo-l .op:disabled{color:var(--gris);box-shadow:none;cursor:default}\n.mundo-l .op.elegida{border:2px dashed var(--tinta);color:var(--tinta)}\n.mundo-l .op.correcta{border:2px solid var(--ok);background:var(--ok-s);color:var(--tinta)}\n.mundo-l .alturas{display:flex;gap:6px}\n.mundo-l .alturas button{flex:1 1 0;min-height:48px;border:2px solid var(--linea);border-radius:14px;background:#fff;font-weight:700;padding:0}\n.mundo-l .alturas [aria-pressed=true]{border-color:var(--marca);background:var(--marca-s);color:#4b2fa8}\n.mundo-l .enun{font-size:17px}\n.mundo-l .chico{font-size:15px;color:var(--gris)}\n.mundo-l .cuaderno{border:2px solid var(--linea);border-radius:14px;padding:10px 14px;background:#fff}\n.mundo-l .cuaderno h2{font-size:16px}\n.mundo-l .cuaderno dl{margin:6px 0 0;display:grid;gap:6px}\n.mundo-l .cuaderno dt{font-size:15px;color:var(--gris)}\n.mundo-l .cuaderno dd{margin:0;font-weight:700}\n.mundo-l .cuaderno p{font-size:15px;margin-top:8px}\n.mundo-l textarea{display:block;width:100%;min-height:84px;resize:none;font:inherit;color:inherit;background:#fff;border:2px solid var(--gris);border-radius:14px;padding:8px 12px}\n.mundo-l label.preg{display:block}\n.mundo-l #t-propio~.fila{display:flex;gap:8px}\n.mundo-l #t-propio~.fila .btn{padding:8px 12px}\n.mundo-l .casa{background:var(--marca-s);border-color:#cdb9ee}\n.mundo-l .casa ol{margin:6px 0 0;padding-left:22px}\n.mundo-l .casa li{margin-bottom:4px}\n.mundo-l .mio{padding-bottom:8px;border-bottom:2px solid var(--linea)}\n.mundo-l #nota{font-size:15px;color:var(--gris)}\n.mundo-l #nota:empty{display:none}\n.mundo-l #nota button{border:0;background:none;padding:0 2px;min-height:44px;font-weight:700;text-decoration:underline;text-underline-offset:3px;color:#4b2fa8}\n.mundo-l :focus-visible{outline:3px solid var(--marca);outline-offset:2px}\n.mundo-l dialog{border:0;border-radius:20px;padding:18px 20px 24px;max-width:640px;width:calc(100% - 24px);max-height:86cqh;background:var(--papel);color:var(--tinta)}\n.mundo-l dialog::backdrop{background:rgba(20,30,28,.6)}\n.mundo-l dialog h2{font-size:22px;line-height:1.2;margin:0 60px 12px 0}\n.mundo-l dialog h3{font-size:17px;margin:18px 0 4px}\n.mundo-l dialog p{margin:0 0 6px;max-width:62ch}\n.mundo-l #t-cierra{float:right;min-height:44px;border:0;background:none;font-weight:700;color:#4b2fa8}\n.mundo-l .leve{font-weight:400!important}\n.mundo-l .perilla{display:block;font-size:17px}\n.mundo-l .perilla input{display:block;width:100%;height:44px;margin:0;accent-color:var(--marca)}\n.mundo-l .perilla .marcas{position:relative;display:block;height:18px;margin:-6px 10px 0;font-size:13px;color:var(--gris)}\n.mundo-l .perilla .marcas i{position:absolute;transform:translateX(-50%);font-style:normal}\n.mundo-l .pista{font-weight:700}\n.mundo-l #p-razon p{margin:0 0 8px}\n.mundo-l #escala{position:fixed;left:10px;max-width:calc(100% - 20px);min-height:44px;padding:9px 14px;border:0;border-radius:22px;background:#08262e;font:inherit;font-size:17px;line-height:1.35;color:#fff;text-align:left;cursor:pointer}\n.mundo-l #escala[hidden],.mundo-l #escala span{display:none}\n.mundo-l #escala b::after{content:\"?\";display:inline-block;width:24px;margin-left:10px;border-radius:12px;background:#bfe9e3;color:#08262e;text-align:center;line-height:24px}\n.mundo-l #escala[aria-expanded=true]{border-radius:16px}\n.mundo-l #escala[aria-expanded=true] span{display:block;margin-top:6px}\n.mundo-l #escala[aria-expanded=true] b::after{content:\"×\"}\n@media (min-width:900px){\n  .mundo-l #escala{left:24px;top:112px;max-width:380px}\n  .mundo-l header{left:24px;right:auto;top:18px;width:430px;padding:10px 18px 8px}\n  .mundo-l h1{font-size:18px}\n  .mundo-l #hoja{left:50%;right:auto;bottom:18px;transform:translateX(-50%);width:min(860px,calc(100cqw - 48px));border-radius:22px;padding:14px 20px 10px;display:grid;grid-template-columns:1fr auto;column-gap:18px;align-items:center;max-height:56cqh}\n  .mundo-l #sub{min-height:56px;font-size:21px}\n  .mundo-l #panel{grid-column:1/-1;order:3}\n  .mundo-l #panel:empty{display:none}\n  .mundo-l #nota{grid-column:1/-1;order:4}\n  .mundo-l #mandos{margin:0}\n  .mundo-l #mandos button{min-width:76px;font-size:14px}\n  .mundo-l .ops,.mundo-l .ops.larga{grid-template-columns:repeat(4,1fr)}\n  .mundo-l .btn{width:auto;min-width:280px;margin-inline:auto!important}\n  .mundo-l .fila{display:flex;gap:16px;align-items:center}\n  .mundo-l .fila .alturas{flex:1}\n  .mundo-l #panel:has(.cuaderno){display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}\n  .mundo-l #panel:has(.cuaderno)>*{margin:0}\n  .mundo-l #panel:has(.cuaderno)>.btn{grid-column:1/-1}\n  .mundo-l .cuaderno:first-child{grid-row:span 2}\n  .mundo-l #p-razon{grid-column:1/-1}\n  .mundo-l .cuaderno dl{grid-template-columns:1fr 1fr}\n}", html: "<canvas id=\"mundo\" role=\"img\" aria-label=\"Una escena en tres dimensiones\"></canvas>\n<i id=\"velo\" aria-hidden=\"true\"></i>\n<header id=\"cab\"><div><h1 id=\"titulo\"></h1><p id=\"cual\"></p></div><ol id=\"partes\" aria-label=\"Partes de la lección\"></ol></header>\n<button type=\"button\" id=\"escala\" aria-expanded=\"false\" hidden></button>\n<main id=\"hoja\">\n  <p id=\"sub\" aria-live=\"polite\" hidden></p>\n  <section id=\"panel\" aria-label=\"Tu turno\"></section>\n  <p id=\"nota\" role=\"status\"></p>\n  <div id=\"mandos\" role=\"group\" aria-label=\"Controles\" hidden><button type=\"button\" id=\"b-pausa\"></button><button type=\"button\" id=\"b-frase\"></button><button type=\"button\" id=\"b-vel\"></button><button type=\"button\" id=\"b-voz\" hidden></button><button type=\"button\" id=\"b-texto\"></button></div>\n</main>\n<dialog id=\"texto\" aria-labelledby=\"t-tit\"><button type=\"button\" id=\"t-cierra\">Cerrar</button><h2 id=\"t-tit\">El texto de la lección</h2><div id=\"t-cuerpo\"></div></dialog>",
montar: function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
window.LECCION_MUNDO = 'LeccionOsmosis';
// nucleo/letra-de-mano.js
;(function () {
/*
 * La letra de quien escribe en la pizarra: cada letra son trazos, en el orden y el sentido en que los hace una mano (docs/pizarra-viva.md).
 * No es una fuente: aquí no hay contornos que rellenar, sino el camino de la punta. Por eso se puede escribir de a poco.
 *
 *   LetraDeMano.escribe('0,6 × 200 N', { x, y, alto })  →  { trazos: [[[x, y], …], …], ancho, letras }
 *      x, y: dónde empieza el renglón; y crece hacia arriba. alto: lo que mide una mayúscula, en la unidad que uses
 *      letras: por cada letra, en qué trazo empieza (sirve para saber por dónde va la mano)
 *
 * La letra es de molde, abierta y sin adornos: 1 con bandera, 4 abierto y 7 sin raya, como se enseña en la primaria del Perú.
 * Diseño propio.
 */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.LetraDeMano = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
// Mayúscula: 10 de alto; minúscula: 6,4; renglón en 0. Cada trazo es una lista de puntos por donde pasa una curva; «!» marca una esquina.
// [ancho, trazo, trazo…]
const AA = '5 5.2 3.2 6.4 .9 5.2 .2 3.1 .9 1 2.9 0 4.6 .9 5 2.2', o = '2.9 6.4 .7 5.3 .2 3.2 .8 1 2.9 0 5 1 5.6 3.2 5 5.4 2.9 6.4', V = s => s;
const L = {
  0: [6, '3 10 .9 8.4 .2 5 .9 1.6 3 0 5.1 1.6 5.8 5 5.1 8.4 3 10'], 1: [3.6, '.2 7.6 1.6 8.6 2.8 10! 2.8 0'], 2: [5.8, '.3 7.7 1.2 9.5 3 10 4.9 9.2 5.2 7.2 3.9 4.6 .2 0! 5.6 0'],
  3: [5.6, '.4 8.8 2 10 4.2 9.7 4.9 7.9 4.1 6 2.1 5.4! 4.4 4.9 5.4 2.9 4.4 .7 2.2 0 .2 1.2'], 4: [6, '3.8 10 .2 3.1! 5.9 3.1', '4.3 5.9 4.3 0'], 5: [5.7, '4.9 10 .9 10! .5 5.4! 2.5 6.2 4.6 5.4 5.4 3.2 4.6 .9 2.4 0 .2 .9'],
  6: [5.7, '4.6 9.9 2 8.2 .5 5 .4 2.4 1.5 .4 3.2 0 5 1 5.4 3 4.4 5 2.6 5.5 .8 4.2'], 7: [5.5, '.2 10 5.4 10! 3.4 5.2 2 0'], 8: [5.7, '4.7 8.6 3 10 1.1 9.2 .9 7.2 2.8 5.4 4.8 3.8 5.2 1.7 3.6 .1 1.6 .3 .4 2 1.2 4 3 5.4 4.6 6.8 4.7 8.6'], 9: [5.7, '5 7.6 4 9.6 2.2 10 .6 8.8 .3 6.8 1.4 5 3.2 4.7 4.9 6 5.2 8 5 4 3.9 0'],
  a: [5.4, AA, '5 6.3 5 1.3 5.6 0'], b: [5.6, '.5 10 .5 0', '.5 4.6 2.6 6.4 4.8 5.4 5.4 3.2 4.7 .9 2.6 0 .5 1.5'], c: [4.9, '4.8 5.4 3.2 6.4 1 5.4 .2 3.2 1 .9 3 0 4.9 1'], d: [5.4, AA, '5 10 5 0'], e: [5.4, '.4 3.2! 5.1 3.4 4.8 5.4 3 6.4 1 5.4 .2 3.1 1 .9 3 0 5 .9'], f: [3.8, '3.9 9.6 2.6 10 1.6 8.8 1.5 6 1.5 0', '.1 6.2 3.4 6.2'],
  g: [5.4, AA, '5 6.3 5 -1.4 3.9 -3.2 2 -3.4 .4 -2.5'], h: [5.2, '.5 10 .5 0', '.5 4.2 2.4 6.3 4.3 5.8 4.8 3.8 4.8 0'], i: [1.2, '.6 6.3 .6 0', '.6 8.9 .6 8.6'], j: [2.4, '1.8 6.3 1.8 -2 .8 -3.4 -.4 -3', '1.8 8.9 1.8 8.6'], k: [4.9, '.5 10 .5 0', '4.5 6.3 .6 2.6! 4.9 0'], l: [1.6, '.5 10 .5 1.2 1.5 0'],
  m: [8.2, '.5 6.3 .5 0', '.5 4.2 2 6.2 3.7 5.8 4.1 4 4.1 0', '4.1 4.2 5.7 6.2 7.3 5.8 7.7 4 7.7 0'], n: [5.2, '.5 6.3 .5 0', '.5 4.2 2.4 6.3 4.3 5.8 4.8 3.8 4.8 0'], o: [5.8, o], p: [5.6, '.5 6.3 .5 -3.3', '.5 4.6 2.6 6.4 4.8 5.4 5.4 3.2 4.7 .9 2.6 0 .5 1.5'], q: [5.6, AA, '5 6.3 5 -3.3'], r: [3.8, '.5 6.3 .5 0', '.5 3.8 1.7 5.9 3.7 6.2'], s: [4.5, '4.1 5.5 2.6 6.4 .9 5.9 .7 4.4 2.2 3.4 3.9 2.6 4.1 1 2.6 0 .3 .8'],
  t: [3.8, '1.6 9 1.6 1.5 2.5 .1 3.8 .5', '.1 6.2 3.5 6.2'], u: [5.3, '.5 6.3 .5 2.4 1.1 .5 2.7 0 4.2 .8 4.8 2.4', '4.8 6.3 4.8 0'], v: [5, '.2 6.3 2.5 0! 4.8 6.3'], w: [7.6, '.2 6.3 2 0! 3.8 5.4! 5.6 0! 7.4 6.3'], x: [4.9, '.3 6.3 4.7 0', '4.6 6.3 .2 0'], y: [5, '.3 6.3 2.6 .4', '4.8 6.3 2.4 -.6 .8 -3.3'], z: [4.8, '.4 6.3 4.5 6.3! .3 0! 4.7 0'],
  A: [6.6, '3.3 10 .1 0', '3.3 10 6.5 0', '1.2 3.4 5.4 3.4'], B: [6, '.5 10 .5 0', '.5 10 3.4 9.9 4.8 8 3.8 5.7 .5 5.4! 4.2 5.1 5.6 2.8 4.2 .3 .5 0'], C: [6.6, '6.2 8.4 4.2 10 1.6 9.2 .2 5 1.6 .8 4.2 0 6.4 1.6'], D: [6.6, '.5 10 .5 0', '.5 10 4.2 9.4 6.2 5 4.2 .6 .5 0'], E: [5.4, '.5 10 .5 0! 5.2 0', '.5 10 5 10', '.5 5.3 4.3 5.3'], F: [5.2, '.5 10 .5 0', '.5 10 5.1 10', '.5 5.3 4.2 5.3'],
  G: [6.8, '6.2 8.4 4.2 10 1.6 9.2 .2 5 1.6 .8 4.2 0 6.4 1.6! 6.4 4.6! 4 4.6'], H: [6.4, '.5 10 .5 0', '5.8 10 5.8 0', '.5 5.3 5.8 5.3'], I: [1.4, '.7 10 .7 0'], J: [5, '4.3 10 4.3 2.4 2.8 0 .8 .4 .1 2'], K: [6, '.5 10 .5 0', '5.4 10 .6 4.4! 5.8 0'], L: [5, '.5 10 .5 0! 4.9 0'], M: [8, '.5 0 .9 10! 4 3.4! 7.1 10! 7.5 0'], N: [6.6, '.5 0 .5 10! 6 0! 6 10'], O: [7.2, '3.6 10 1 8.6 .2 5 1 1.4 3.6 0 6.2 1.4 7 5 6.2 8.6 3.6 10'],
  P: [5.8, '.5 10 .5 0', '.5 10 3.8 9.8 5.4 7.4 3.8 5 .5 4.7'], Q: [7.2, '3.6 10 1 8.6 .2 5 1 1.4 3.6 0 6.2 1.4 7 5 6.2 8.6 3.6 10', '4.4 2.4 7 -.6'], R: [6, '.5 10 .5 0', '.5 10 3.8 9.8 5.2 7.6 3.8 5.4 .5 5.1! 2.8 5.1! 5.8 0'], S: [5.8, '5.3 8.6 3.4 10 1.1 9.3 .7 7 2.8 5.3 5.1 3.6 5 1.2 3 0 .3 1.4'], T: [6, '.1 10 5.9 10', '3 10 3 0'], U: [6.4, '.5 10 .5 3 1.4 .7 3.2 0 5 .7 5.9 3 5.9 10'], V: [6.4, '.1 10 3.2 0! 6.3 10'], W: [9, '.1 10 2.4 0! 4.5 7.4! 6.6 0! 8.9 10'], X: [6, '.3 10 5.8 0', '5.7 10 .2 0'], Y: [6, '.1 10 3 5!', '5.9 10 3 5! 3 0'], Z: [5.8, '.3 10 5.4 10! .3 0! 5.6 0'],
  ',': [1.6, '.9 .6 .9 0 .2 -1.8'], '.': [1.4, '.7 .3 .7 0'], ':': [1.4, '.7 4.6 .7 4.3', '.7 .9 .7 .6'], ';': [1.6, '.9 4.6 .9 4.3', '.9 .6 .9 0 .2 -1.8'], '?': [4.8, '.3 7.9 1.2 9.6 2.9 10 4.5 8.8 4.4 7 2.6 5.2 2.4 3', '2.4 .5 2.4 .2'], '¿': [4.8, '2.4 6.4 2.4 6.1', '2.4 3.4 2.2 1.4 .4 -.6 .3 -2.4 1.9 -3.6 3.6 -3.2 4.5 -1.6'], '!': [1.4, '.7 10 .7 3', '.7 .5 .7 .2'], '¡': [1.4, '.7 6.4 .7 6.1', '.7 3.4 .7 -3.6'],
  '+': [5.4, '.2 4.4 5.2 4.4', '2.7 7 2.7 1.8'], '−': [5.2, '.2 4.4 5 4.4'], '-': [3.4, '.2 4 3.2 4'], '×': [4.6, '.4 6.3 4.2 2.5', '4.2 6.3 .4 2.5'], '÷': [5.4, '.2 4.4 5.2 4.4', '2.7 7.3 2.7 7', '2.7 1.8 2.7 1.5'], '=': [5.4, '.2 5.7 5.2 5.7', '.2 3.1 5.2 3.1'], '≈': [5.6, '.2 5.3 1.4 6.4 2.8 5.8 4.2 5.2 5.4 6.2', '.2 2.6 1.4 3.7 2.8 3.1 4.2 2.5 5.4 3.5'],
  '(': [2.8, '2.6 10.6 .6 7.4 .3 4.4 .8 1.2 2.6 -1.4'], ')': [2.8, '.2 10.6 2.2 7.4 2.5 4.4 2 1.2 .2 -1.4'], '/': [4.4, '4.2 10.6 .2 -1'], '°': [2.8, '1.4 10 .3 8.9 1.4 7.8 2.5 8.9 1.4 10'], '·': [1.6, '.8 4.6 .8 4.3'], '²': [3, '.2 9.4 1.4 10.4 2.5 9.4 .2 6.2! 2.8 6.2'], '³': [3, '.3 10.4 2.6 10.4! 1.3 8.7 2.6 7.6 1.4 6.1 .2 6.6'], '₂': [3.5, '.2 3 1.7 4.2 3.1 3 .2 -1.2! 3.4 -1.2'], '₃': [3.4, '.4 4.2 3 4.2! 1.5 2.1 3.1 .7 1.6 -1.3 .2 -.7'], '%': [6.8, '6 10 .8 0', '1.6 9.8 .4 8.5 1.6 7.2 2.8 8.5 1.6 9.8', '5.2 2.8 4 1.5 5.2 .2 6.4 1.5 5.2 2.8'], 'θ': [5.4, '2.7 10 1 8.4 .2 5 1 1.6 2.7 0 4.5 1.6 5.2 5 4.5 8.4 2.7 10', '.5 5 4.9 5'], '<': [5, '4.8 7 .3 4.4! 4.8 1.8'], '>': [5, '.2 7 4.7 4.4! .2 1.8'], '→': [7.4, '.2 4.4 7 4.4', '4.8 6.6 7.1 4.4! 4.8 2.2'],
};
void V; const HUECO = 1.5, ESPACIO = 3.2;
for (const [k, b, t] of [['á', 'a', '2.6 8 4 9.8'], ['é', 'e', '2.6 8 4 9.8'], ['ó', 'o', '2.6 8 4 9.8'], ['ú', 'u', '2.4 8 3.8 9.8'], ['í', 'i', '.5 8 1.7 9.8'], ['ñ', 'n', '.8 8 1.9 8.9 3.1 8.3 4.4 9.1']]) L[k] = [...L[b].slice(0, k === 'í' ? 2 : undefined), t];
L['ü'] = [...L.u, '1.7 8.8 1.7 8.5', '3.7 8.8 3.7 8.5'];

/** La curva que pasa por los puntos (Catmull-Rom), partida en las esquinas. */
function curva(p, paso) {
  const r = [p[0].slice(0, 2)]; for (let i = 0; i < p.length - 1; i++) {
    const a = p[i], b = p[i + 1], cerrada = p.length > 3 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1], q = !a[2] && (p[i - 1] || (cerrada && p[p.length - 2])) || a, w = !b[2] && (p[i + 2] || (cerrada && p[1])) || b, d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = p.length === 2 ? 1 : Math.max(1, Math.ceil(d / paso));
    const m = (k, u) => { const u2 = u * u, u3 = u2 * u; return .5 * (2 * a[k] + (b[k] - q[k]) * u + (2 * q[k] - 5 * a[k] + 4 * b[k] - w[k]) * u2 + (3 * a[k] - q[k] - 3 * b[k] + w[k]) * u3); };
    for (let j = 1; j <= n; j++) r.push([m(0, j / n), m(1, j / n)]);
  } return r;
}
const puntos = s => { const r = [], n = s.split(' '); for (let i = 0; i < n.length; i += 2) r.push([+n[i], parseFloat(n[i + 1]), n[i + 1].endsWith('!')]); return r; };
const HECHAS = {}, letra = c => HECHAS[c] || (HECHAS[c] = { ancho: L[c][0], trazos: L[c].slice(1).map(t => curva(puntos(t), .9)) });

/** Un renglón. Con `centro` o `fin`, x es su centro o su final. */
function escribe(texto, o = {}) {
  const k = (o.alto || 10) / 10, trazos = [], letras = []; let x = 0;
  for (const c of String(texto)) { if (c === ' ' || c === ' ') { x += ESPACIO; continue; } if (!L[c]) throw new Error(`La letra «${c}» todavía no tiene trazos`); const g = letra(c); letras.push({ c, i: trazos.length, x: x * k }); for (const t of g.trazos) trazos.push(t.map(([a, b]) => [(x + a) * k, b * k])); x += g.ancho + HUECO; }
  const ancho = Math.max(0, x - HUECO) * k, X = (o.x || 0) - (o.centro ? ancho / 2 : o.fin ? ancho : 0), Y = o.y || 0; for (const t of trazos) for (const p of t) { p[0] += X; p[1] += Y; } for (const l of letras) l.x += X;
  return { trazos, ancho, letras, x: X, y: Y };
}
return { escribe, curva, tiene: c => c === ' ' || !!L[c], letras: Object.keys(L) };
});

})();
// nucleo/pizarra-viva.js
;(function () {
/*
 * La pizarra viva (docs/pizarra-viva.md): nada aparece si el compañero no lo hace. Él escribe, dibuja, arrastra, borra y pregunta;
 * esto dice en qué segundo, por dónde va la punta y dónde tiene que pararse para no tapar lo que se lee.
 *
 *   const p = PizarraViva.planear(def, S, frase, acciones, { x })     pura: la frase entera, en segundos
 *   PizarraViva.en(p, t)  →  { S, activa, punta: { x, y, aire, util, tinta } | null }      lo que hay en ese instante
 *   const d = PizarraViva.director(actor, def, { mundo, alumno, quieto })                    lo actúa con el cuerpo de nucleo/personaje.js
 *
 * def = { w, h, sitios, inicio, piezas }: centímetros, x a la derecha, y hacia arriba desde el borde de abajo. S = { V, u, c }: V son las variables del
 * dibujo (un ángulo, por dónde va el cajón), u cuánto se ve de cada pieza, de 0 a 1, y c a qué parte está mirando la cámara.
 * El único reloj es el de la voz. Aquí no hay azar ni relojes propios: pausar, repetir o saltar a la mitad da siempre lo mismo.
 */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./letra-de-mano.js') : root.LetraDeMano, n ? require('./personaje-guion.js') : root.PersonajeGuion); if (n) module.exports = api; else root.PizarraViva = api; })(typeof self !== 'undefined' ? self : this, function (Letra, Guion) {
'use strict';
const { min, max, abs, hypot, sqrt, ceil } = Math, lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const PI2 = Math.PI * 2, lee = (v, V) => (typeof v === 'function' ? v(V) : v), PASO = .04;

// ---------- Las piezas ----------
// texto { t, x, y, alto, tinta, tintas, letras: [desde, hasta] para una parte del renglón } · trazo { de: [[[x, y]…]…] o V => …, tinta, g, velo: de resaltador }
// imagen { svg, w, h, dx: cuánto se corre su centro, en: V => [x, y, giro] } · granos { n, en: (i, V) => [x, y, tinta] } o, con formas: { tinta: svg }, [x, y, forma, giro de 1 a 0]

/** '[o:0,6] × [h:200 N]' → { t: '0,6 × 200 N', tintas: [por letra, sin contar espacios] }: en una misma cuenta, cada cantidad con su color. */
function conTinta(s) { let t = ''; const tintas = [], suma = (x, c) => { t += x; for (const q of x) if (q !== ' ') tintas.push(c); }; let i = 0; for (const m of s.matchAll(/\[(\w):([^\]]*)\]/g)) { suma(s.slice(i, m.index), undefined); suma(m[2], m[1]); i = m.index + m[0].length; } suma(s.slice(i), undefined); return { t, tintas }; }
/** Los trazos de una pieza, tal como está el dibujo. */
function trazosDe(p, V) {
  if (p.tipo === 'texto') { if (p._l && !p._v) return p._l; const o = {}; for (const k of ['x', 'y', 'alto', 'centro', 'fin']) o[k] = lee(p[k], V); const e = Letra.escribe(lee(p.t, V), o), n = e.letras; if (p.tintas) n.forEach((q, j) => { for (let i = q.i; i < (j + 1 < n.length ? n[j + 1].i : e.trazos.length); i++) if (p.tintas[j]) e.trazos[i].tinta = p.tintas[j]; }); const l = p.letras ? e.trazos.slice(n[p.letras[0]].i, p.letras[1] < n.length ? n[p.letras[1]].i : undefined) : e.trazos; p._l = l; p._v = ['x', 'y', 't'].some(k => typeof p[k] === 'function'); return l; }
  return p.tipo === 'trazo' ? lee(p.de, V) : [];
}
function cajaDe(def, id, V) {
  const p = def.piezas[id]; let l; if (p.tipo === 'imagen') { const q = p.en(V), x = q[0] + (p.dx || 0), y = q[1]; return [x - p.w / 2, y, x + p.w / 2, y + p.h]; }
  if (p.tipo === 'granos') l = [Array.from({ length: p.n }, (_, i) => p.en(i, V)).filter(Boolean)]; else l = trazosDe(p, V); const a = [1e9, 1e9, -1e9, -1e9]; for (const t of l) for (const q of t) { a[0] = min(a[0], q[0]); a[1] = min(a[1], q[1]); a[2] = max(a[2], q[0]); a[3] = max(a[3], q[1]); } return a;
}
const junta = l => l.reduce((a, b) => [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]);

// ---------- El recorrido de la punta ----------
// Cada trazo frena al empezar y al terminar; entre uno y otro la punta se levanta un poco.
const largoDe = t => { let s = 0; for (let i = 1; i < t.length; i++) s += hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); return s; };
function ruta(trazos, salto = .45) {
  const r = []; let w = 0, a = null; trazos.forEach((t, i) => { const b = t[0]; if (a) { const d = hypot(b[0] - a[0], b[1] - a[1]); if (d > .05) { const k = d * salto + .5; r.push({ w0: w, w1: w += k, i, a, b, aire: 1, d }); } } const l = largoDe(t); r.push({ w0: w, w1: w += l + 1, i, t, l }); a = t[t.length - 1]; }); return { tramos: r, w, n: trazos.length, largo: trazos.reduce((s, t) => s + largoDe(t), 0) };
}
const alLargo = (t, s) => { for (let i = 1; i < t.length; i++) { const d = hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (s <= d || i === t.length - 1) { const u = d ? min(1, s / d) : 1; return [mez(t[i - 1][0], t[i][0], u), mez(t[i - 1][1], t[i][1], u), i]; } s -= d; } return [t[0][0], t[0][1], 0]; };
/** Dónde va la punta con u de 0 a 1: { x, y, aire, i, corte }: i trazos enteros y, del siguiente, hasta `corte` de su largo. */
function enRuta(R, u) {
  const w = lim(u, 0, 1) * R.w; let q = R.tramos[R.tramos.length - 1]; for (const s of R.tramos) if (w <= s.w1) { q = s; break; } const v = q.w1 > q.w0 ? lim((w - q.w0) / (q.w1 - q.w0), 0, 1) : 1;
  if (q.aire) { const e = suave(v); return { x: mez(q.a[0], q.b[0], e), y: mez(q.a[1], q.b[1], e), aire: Math.sin(Math.PI * v) * min(1, q.d / 14 + .16), i: q.i, corte: 0 }; }
  const e = v * .55 + suave(v) * .45, p = alLargo(q.t, e * q.l); return { x: p[0], y: p[1], aire: 0, i: q.i, corte: e };
}
/** La parte de los trazos que ya está hecha. */
function hasta(trazos, R, u) {
  if (u >= 1) return trazos; if (u <= 0) return []; const q = enRuta(R, u), r = trazos.slice(0, q.i); if (q.corte > 0) { const t = trazos[q.i], p = alLargo(t, q.corte * largoDe(t)); const c = [...t.slice(0, p[2]), [p[0], p[1]]]; if (t.tinta) c.tinta = t.tinta; r.push(c); } return r;
}
/** De un lado al otro, bajando: así se borra. Lo ancho se borra de arriba abajo, avanzando hacia su sitio: el cuerpo pasa una sola vez. */
function vaiven([x0, y0, x1, y1], ancho, hacia = 0) {
  if (hacia && x1 - x0 > 30 && y1 - y0 > ancho * 1.2) return [vaiven([y0, x0, y1, x1], ancho)[0].map(([a, b]) => [hacia > 0 ? x0 + x1 - b : b, a])];
  const h = max(.01, y1 - y0), n = max(1, Math.round((h + ancho * .3) / (ancho * .82))), a = x0 + min(ancho * .25, (x1 - x0) / 2), b = x1 - min(ancho * .25, (x1 - x0) / 2), r = []; for (let i = 0; i < n; i++) { const y = n === 1 ? (y0 + y1) / 2 : y1 - ancho * .32 - (h - ancho * .64) * i / (n - 1), p = [[a, y], [b, y]]; if (i % 2 === 0) p.reverse(); r.push(...p); } return [Letra.curva(r.map(p => [p[0], p[1], true]), 2)];
}

// ---------- La voz ----------
const plano = s => String(s).toLowerCase().normalize('NFC').replace(/[^a-z0-9áéíóúüñ ]/g, '').trim();
/** El segundo de un ancla: un número · 'a' una marca · 'fin' · 'una palabra o varias' (con '#2', la segunda vez que se dice) · [ancla, corre] */
function cuando(f, q, final) {
  if (typeof q === 'number') return q; if (Array.isArray(q)) return cuando(f, q[0], final) + q[1]; if (q === 'fin') return f.dur; if (f.cues && f.cues[q] !== undefined) return f.cues[q];
  const [s, nv] = q.split('#'), w = plano(s).split(' '), P = f.palabras || []; let v = +(nv || 1); for (let i = 0; i + w.length <= P.length; i++) if (w.every((x, j) => plano(P[i + j][0]) === x) && --v === 0) return final ? P[i + w.length - 1][2] : P[i][1]; throw new Error(`«${q}» no se dice en ${f.id}`);
}
/** Cuánto avanza la mano en cada tramo de voz: corre mientras habla y casi se detiene en las pausas. */
function compas(f, t0, t1) {
  const n = max(1, ceil((t1 - t0) / PASO)), c = [0]; for (let i = 0; i < n; i++) { const t = t0 + (i + .5) * (t1 - t0) / n, b = f.boca ? f.boca[Math.floor(t / PASO)] : '1', b2 = f.boca ? f.boca[Math.floor(t / PASO) + 3] : '1'; c.push(c[i] + (t > f.dur ? .8 : b !== '0' || (b2 && b2 !== '0') ? 1 : .34)); } const T = c[n];
  return t => { const x = lim((t - t0) / (t1 - t0 || 1), 0, 1) * n, i = min(n - 1, x | 0); return mez(c[i], c[i + 1], x - i) / T; };
}

// ---------- Las acciones ----------
/* Cada uno mueve las cosas con su genio (docs/pizarra-viva.md, «Cada compañero, a su manera»). cam: cuánto tarda en correr la pizarra, contra lo normal · mano: qué tan rápido va su trazo ·
   lleva: cómo llega lo que mueve, de 0 a 1. Bruna frena en seco; Faro sale disparado, se pasa un poquito y regresa; los demás salen y llegan suave. Todas empiezan en 0 y terminan en 1: cambia el camino, no dónde queda. */
const pasado = c => u => { const v = Math.pow(lim(u, 0, 1), 1.25) - 1; return 1 + (c + 1) * v * v * v + c * v * v; }, enSeco = u => { u = lim(u, 0, 1); return u * u * (2.25 - 1.25 * u); }, parejo = u => { u = lim(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
const MANERAS = { bruna: { cam: .86, mano: 1.06, lleva: enSeco, corre: enSeco }, faro: { cam: .74, mano: 1.24, lleva: pasado(1.3), corre: pasado(.85) }, neri: { cam: 1.06, mano: 1, lleva: suave, corre: parejo } }, LISA = { cam: 1, mano: 1, lleva: suave, corre: parejo }, manera = def => MANERAS[def.quien] || LISA;
const UTIL = { escribe: 'plumon', dibuja: 'plumon', siembra: 'plumon', resalta: 'plumon', toca: 'plumon', recorre: 'plumon', borra: 'mota', mueve: 'mano', corre: 'mano', cuenta: 'mano', enfrenta: 'palmas', enlaza: 'mano', proyecta: 'mano', encuadra: 'mano', elige: 'mano', senala: 'mano' };
const MOTA = 9;
const copia = S => { const r = { V: Object.assign({}, S.V), u: Object.assign({}, S.u) }; if (S.c) r.c = S.c; return r; };
/** Prepara una acción sobre el dibujo como está: por dónde va la punta, cuánto tarda a gusto y cómo queda todo. */
function arma(def, S, a, prisa = 1) {
  const Mn = manera(def);
  if (S.V.g && a.haz !== 'cuenta') { S = copia(S); S.V.g = ''; }      // lo que se contó deja de estar marcado apenas empieza otra cosa
  const V = S.V, P = def.piezas, h = a.haz, que = a.que, p = typeof que === 'string' ? P[que] : null; if (typeof que === 'string' && !p) throw new Error(`No hay una pieza «${que}»`);
  const r = { a, haz: h, util: UTIL[h], tinta: a.tinta || (p && lee(p.tinta, V)) || 't', S0: S, S1: copia(S) };
  if (!r.util) throw new Error(`La pizarra no sabe «${h}»`);
  if (h === 'escribe' || h === 'dibuja' || h === 'resalta' || h === 'enlaza') { const T = trazosDe(p, V); r.T = T; r.R = ruta(T, h === 'escribe' ? .5 : .32); const v = h === 'escribe' ? 52 * (p.alto || 7) / 7 : h === 'resalta' ? 58 : h === 'enlaza' ? 70 : 92; r.gusto = r.R.w / v; r.poco = r.gusto * .6; r.S1.u[que] = 1; r.pinta = (s, u) => { s.u[que] = u; }; }
  else if (h === 'siembra') { const n = p.n, d = Math.round((S.u[que] || 0) * n), al = a.al === undefined ? n : a.al, l = []; for (let i = d; i < al; i++) { const q = p.en(i, V); if (q) l.push(q.slice(0, 2)); } r.R = ruta([l.length > 1 ? l : [l[0], [l[0][0] + .1, l[0][1]]]]); r.gusto = .1 * l.length + .2; r.poco = r.gusto * .6; r.S1.u[que] = al / n; r.pinta = (s, u) => { s.u[que] = (d + (al - d) * u) / n; }; }
  else if (h === 'borra') { const l = [].concat(que).filter(i => S.u[i] > 0); r.que = l; const c = a.caja || (l.length ? junta(l.map(i => cajaDe(def, i, V))) : [0, 0, 1, 1]), z = [c[0] - 1, c[1] - 1, c[2] + 1, c[3] + 1]; r.ancho = def.magia ? max(a.ancho || 0, lim((z[3] - z[1]) * .9, 6, 15)) : a.ancho || lim((z[3] - z[1]) * .9, 6, MOTA); r.trazos = vaiven(z, r.ancho, (z[0] + z[2]) / 2 < def.sitio ? 1 : -1); r.R = ruta(r.trazos); r.gusto = max(.35, r.R.w / 150); r.poco = r.gusto * .6; for (const i of l) r.S1.u[i] = 0; for (const [k, v] of Object.entries(a.luego || {})) r.S1.V[k] = v; r.pinta = () => {}; }
  else if (h === 'toca') { const q = lee(a.p, V) || (c => [(c[0] + c[2]) / 2, c[1] - 1])(cajaDe(def, que, V)); r.punta = () => ({ x: q[0], y: q[1], aire: 0 }); r.xs = [q]; r.gusto = a.dura || .5; r.poco = .3; r.pinta = () => {}; }
  // De una a cuatro cosas a la vez, cada una con la mano que le queda más cerca. Solo la hace quien trabaja de lejos (nucleo/pizarra-magica.js).
  else if (h === 'senala') { const l = lee(a.p, V).map(q => q.slice(0, 2)), m = [0, 1].map(i => l.reduce((s, q) => s + q[i], 0) / l.length); r.xs = l; r.gusto = a.dura || .8 + .2 * l.length; r.poco = r.gusto * .6; r.punta = () => ({ x: m[0], y: m[1], aire: 0, varias: l }); r.pinta = () => {}; }
  else if (h === 'recorre') { const t = [Letra.curva(lee(a.camino, V).map(q => [q[0], q[1]]), 2)]; r.R = ruta(t); r.gusto = r.R.w / 45; r.poco = r.R.w / 90; r.aire = .22; r.pinta = () => {}; }
  else if (h === 'mueve') { const de = {}, a1 = a.V; for (const k in a1) de[k] = V[k]; const en = u => Object.assign({}, V, Object.fromEntries(Object.keys(a1).map(k => [k, mez(de[k], a1[k], u)]))); r.punta = u => { const W = en(Mn.lleva(u)), q = lee(a.agarra, W); return Object.assign({ x: q[0], y: q[1], aire: 0 }, a.con ? { varias: [q, ...lee(a.con, W)] } : {}, a.gira || a.dos ? { gira: a.gira, dos: a.dos, u: Mn.lleva(u), vuelta: a.vuelta || 180, desde: a.desde } : {}); }; r.xs = Array.from({ length: 13 }, (_, i) => a.agarra(en(i / 12))); let l = 0; for (let i = 1; i < 13; i++) l += hypot(r.xs[i][0] - r.xs[i - 1][0], r.xs[i][1] - r.xs[i - 1][1]); r.gusto = a.dura || max(.5, l / 42); r.poco = a.dura ? a.dura * .75 : r.gusto * .6; Object.assign(r.S1.V, a1); Object.assign(r.S1.u, a.luego); r.pinta = (s, u) => { Object.assign(s.V, en(Mn.lleva(u))); }; }
  else if (h === 'corre') { r.gusto = r.poco = a.dura; r.fijo = true; const q = a.agarra ? lee(a.agarra, V) : null; r.punta = u => (q ? { x: q[0], y: q[1], aire: lim(u * a.dura / .16, 0, 1) } : null); r.xs = q ? [q] : []; Object.assign(r.S1.V, a.V(a.dura)); Object.assign(r.S1.u, a.luego); r.pinta = (s, u) => { Object.assign(s.V, a.V(u * a.dura)); }; }
  // Cuenta con la mano: un toque por cada punto de `p`, y con cada uno sube el número. que: la pieza que lo muestra · va: su variable · g: el grupo que se está contando (V.g) y por cuál va (V.k) · desde: cuántos ya estaban contados.
  else if (h === 'cuenta') { const d0 = a.desde || 0, l = lee(a.p, V).slice(d0), n = l.length, van = u => d0 + Math.floor(lim(u, 0, 1) * n + .5); r.xs = l; r.gusto = n * (a.cada || .46); r.poco = r.gusto * .7; r.punta = u => { const x = lim(u, 0, 1) * n, i = min(n - 1, x | 0), v = min(1, x - i), e = suave(v * 2), p = l[max(0, i - 1)], q = l[i]; return { x: mez(p[0], q[0], e), y: mez(p[1], q[1], e), aire: v < .5 ? (i ? .7 * Math.sin(PI2 * v) : .7 * (1 - e)) : 0, golpe: v < .5 ? -1 : v * 2 - 1, n: i }; }; const deja = (s, c) => { s.V.g = a.g || que; s.V.k = c; if (c) { s.V[a.va] = c; s.u[que] = 1; } }; deja(r.S1, d0 + n); r.pinta = (s, u) => deja(s, van(u)); }
  // Enfrenta las palmas: compara dos lados. a y b: dónde está cada uno · dif: + si pesa más el primero, 0 si son iguales.
  else if (h === 'enfrenta') { const m = [(a.a[0] + a.b[0]) / 2, (a.a[1] + a.b[1]) / 2]; r.xs = [m]; r.gusto = a.dura || 1.3; r.poco = r.gusto * .75; r.punta = u => ({ x: m[0], y: m[1], aire: 0, a: a.a, b: a.b, dif: Math.sign(a.dif || 0), v: u }); r.pinta = () => {}; }
  // Proyecta un punto sobre los dos ejes, a la vez. que: [la línea que va de costado, la que baja o sube] · x, y: a dónde llega cada una.
  else if (h === 'proyecta') { const q = lee(a.p, V), z = [lee(a.x, V), lee(a.y, V)]; r.xs = [q]; r.gusto = a.dura || 1.7; r.poco = r.gusto * .75; r.punta = u => ({ x: q[0], y: q[1], aire: 0, proy: z, v: u }); for (const k of que) r.S1.u[k] = 1; r.pinta = (s, u) => { for (const k of que) s.u[k] = suave(lim((u - .25) / .55, 0, 1)); }; }
  // Encuadra con las dos manos: se abren desde el centro hasta las esquinas. que: las mitades del marco · p: el centro.
  else if (h === 'encuadra') { const q = lee(a.p, V); r.xs = [q]; r.gusto = a.dura || 1.5; r.poco = r.gusto * .75; r.punta = u => ({ x: q[0], y: q[1], aire: 0, marco: 1, v: u }); for (const k of que) r.S1.u[k] = 1; r.pinta = (s, u) => { for (const k of que) s.u[k] = suave(lim((u - .3) / .5, 0, 1)); }; }
  // Elige entre dos caminos, uno en cada palma. a y b: dónde está cada uno · fuera: 'a' o 'b', el que se descarta (sin él, solo los muestra) · que: lo que lo tacha.
  else if (h === 'elige') { const m = a.fuera ? a[a.fuera] : [(a.a[0] + a.b[0]) / 2, (a.a[1] + a.b[1]) / 2]; r.xs = [m]; r.gusto = a.dura || (a.fuera ? 1.9 : 1.6); r.poco = r.gusto * .75; r.punta = u => ({ x: m[0], y: m[1], aire: 0, elige: a, v: u }); for (const k of que || []) r.S1.u[k] = 1; r.pinta = (s, u) => { for (const k of que || []) s.u[k] = suave(lim((u - .6) / .35, 0, 1)); }; }
  if (Mn.mano !== 1 && r.R && !r.fijo) { r.gusto /= Mn.mano; r.poco /= Mn.mano; }
  if (a.rapidez) { r.gusto /= a.rapidez; r.poco /= a.rapidez; }
  if (h === 'borra' && !def.magia) { const x = r.trazos.flat().map(q => q[0]), z = (max(...x) - min(...x) - 40) / 80; r.poco = max(r.poco, z); r.gusto = max(r.gusto, z); }   // lo muy ancho se borra caminando, y nadie camina más rápido que esto
  if (prisa > 1 && !r.fijo) { const k = h === 'mueve' || h === 'toca' ? Math.sqrt(prisa) : prisa; r.gusto /= k; r.poco /= k; }
  if (r.R) { const R = r.R, ai = r.aire || 0; r.punta = u => { const q = enRuta(R, u), o = { x: q.x, y: q.y, aire: max(ai, q.aire) }, c = r.T && r.T[q.i] && r.T[q.i].tinta; if (c) o.tinta = c; return o; }; r.xs = Array.from({ length: 17 }, (_, i) => { const q = enRuta(R, i / 16); return [q.x, q.y]; }); }
  return r;
}

// ---------- Dónde se pone ----------
// Vuela: su sitio es un punto cualquiera alrededor de lo que hace, y puede echarse en el aire. Una pose es [x, y, giro]: dónde queda su hombro, en centímetros de la pizarra,
// y cuánto se ladea (en radianes; con + los pies van hacia la derecha). Se elige la que deja ver más: primero lo escrito, después el dibujo, y después el viaje más corto.
const TAM = .8, CUERPO = { hombro: 69 * TAM - 22, cadera: 33 * TAM, brazo: { plumon: 56 * TAM, mota: 48 * TAM, mano: 46 * TAM }, fondo: 8 * TAM, suelo: -22 };
const DEPIE = x => [x, CUERPO.hombro, 0], enPiso = q => q[1] <= CUERPO.hombro + .5 && !q[2], alcance = (util = 'plumon') => .9 * sqrt(CUERPO.brazo[util] ** 2 - CUERPO.fondo ** 2);
const viaje = (a, b) => hypot(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * 40), tarda = d => (d < 3 ? 0 : .3 + .0078 * d);
/** Su silueta sobre la pizarra, vista desde donde mira el alumno: cabeza, tronco, cadera y piernas, en círculos. */
const OJO = [130, 78], LEJOS = 1.08; function silueta([x, y, r]) { const T = TAM, a = r * .4, l = [[x - Math.sin(a) * 26 * T, y + Math.cos(a) * 26 * T, 20 * T]], s = Math.sin(r), c = Math.cos(r); for (const [d, w] of [[7, 13], [22, 13], [36, 11], [50, 8]]) l.push([x + s * d * T, y - c * d * T, w * T]); return l.map(([a, b, w]) => [OJO[0] + (a - OJO[0]) * LEJOS, OJO[1] + (b - OJO[1]) * LEJOS, w * LEJOS]); }
/** Cuánto le queda detrás: puntos [x, y, área]. */
function tapado(pts, pose) { const l = silueta(pose); let s = 0, a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y, w] of l) { a = min(a, x - w); b = min(b, y - w); c = max(c, x + w); d = max(d, y + w); } for (const q of pts) { if (q[0] < a || q[0] > c || q[1] < b || q[1] > d) continue; for (const [x, y, w] of l) if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < w * w) { s += q[2]; break; } } return s; }
/** Una caja de letras hecha puntos, cada uno con su pedacito de área. */
const enPuntos = ([a, b, c, d]) => { const n = max(1, Math.round((c - a) / 3.5)), m = max(1, Math.round((d - b) / 3.5)), w = (c - a) * (d - b) / n / m, r = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) r.push([a + (c - a) * (i + .5) / n, b + (d - b) * (j + .5) / m, w]); return r; };
const escrito = (def, S) => Object.keys(def.piezas).filter(k => S.u[k] > 0 && /^(texto|granos)$/.test(def.piezas[k].tipo)).map(k => cajaDe(def, k, S.V)).filter(c => c[2] >= c[0]);
/** Lo que hay que dejar ver: las letras enteras y, con menos peso, las líneas del dibujo. `menos`: las piezas que se están borrando. */
function porVer(def, S, menos = []) {
  const r = []; for (const k in def.piezas) { const p = def.piezas[k]; if (!(S.u[k] > 0) || p.velo || menos.includes(k)) continue; if (p.tipo === 'texto' || p.tipo === 'granos') { const c = cajaDe(def, k, S.V); if (c[2] >= c[0]) r.push(...enPuntos(p.tipo === 'granos' ? [c[0] - 2, c[1] - 2, c[2] + 2, c[3] + 2] : c)); } else if (p.tipo === 'trazo') for (const t of trazosDe(p, S.V)) { let d = 0; for (let i = 1; i < t.length; i++) { const l = hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]), n = max(1, Math.round(l / 4)); d = l / n; for (let j = 0; j < n; j++) r.push([mez(t[i - 1][0], t[i][0], (j + .5) / n), mez(t[i - 1][1], t[i][1], (j + .5) / n), d * 1.6]); } } } return r;
}
const TAPA = 25;           // más que esto, en centímetros cuadrados, y se corre a un lado apenas deja de escribir
const GIROS = [0, .5, -.5, 1, -1, 1.35, -1.35], CABEN = 104, bajo = r => CUERPO.suelo + 7 + 50 * TAM * Math.cos(r);       // qué tan abajo puede tener el hombro sin meterse en el piso
const asomado = (pose, w) => { if (!w) return 0; const [x, y, r] = silueta(pose)[0], f = max(0, w[0] - x, x - w[2], w[1] - y, y - w[3]); return min(1, f / r); };
/** Dónde espera sin tapar: donde está, si no estorba, o el hueco más a mano. */
function aparte(def, S, pose, w) {
  const l = porVer(def, S), cuesta = q => tapado(l, q) + .3 * viaje(q, pose) + 45 * asomado(q, w); let m = pose, v = cuesta(pose) - 12; const [a, b] = w ? [max(-6, w[0]), min(250, w[2] + 24)] : [-6, 250];
  for (let x = a; x <= b; x += 12) for (const y of [CUERPO.hombro + 7, 56, 72, 88]) { const q = [x, y, 0], z = cuesta(q); if (z < v) { v = z; m = q; } } return m;
}
/** Desde dónde hace una cosa. → { st: [[u, pose]…], lado }: un solo sitio, o varios si es tan larga que la va siguiendo por el aire. lado: 'I' si queda a la derecha de la punta. */
function paradas(r, X, def, lado, w, sig) {
  const R = alcance(r.util), P = r.xs, x0 = min(...P.map(q => q[0])), x1 = max(...P.map(q => q[0])), y0 = min(...P.map(q => q[1])), y1 = max(...P.map(q => q[1])), n = P.length, fijo = hypot(x1 - x0, y1 - y0) < R * .8;
  const k = fijo ? 1 : lim(ceil(hypot(x1 - x0, y1 - y0) / (R * .8)), 2, 6), c = fijo ? [[(x0 + x1) / 2, (y0 + y1) / 2]] : Array.from({ length: k }, (_, i) => { const l = P.slice(Math.floor(i * n / k), ceil((i + 1) * n / k)); return [l.reduce((s, q) => s + q[0], 0) / l.length, l.reduce((s, q) => s + q[1], 0) / l.length]; });
  const hecho = porVer(def, r.S0, r.haz === 'borra' ? r.que : []), propio = r.haz === 'escribe' || r.haz === 'dibuja' ? porVer(def, { V: r.S0.V, u: { [r.a.que]: 1 } }) : [], final = hecho.concat(propio), m = r.haz === 'escribe' ? propio.length : 0;
  let mejor = null, v = 1e9; for (let a = 0; a < 24; a++) for (const f of [.62, .82, 1]) { const t = a * Math.PI / 12, dx = Math.cos(t) * R * f, dy = Math.sin(t) * R * f; for (const g of GIROS) {
    if (g * dx < -4) continue; const l = abs(g) > .4 ? (g > 0 ? 'I' : 'D') : dx >= 0 ? 'I' : 'D', de = l === 'I' ? 1 : -1; if (de * (dx * Math.cos(g) + dy * Math.sin(g)) < -.1 * R) continue;      // la punta le queda por delante, no a la espalda
    { const h = g * .4, c = (dx * Math.sin(h) - dy * Math.cos(h)) / hypot(dx, dy); if (c > .66) continue; }      // si la punta le queda encima de la cabeza, no se ve ni la mano ni la cara
    const st = c.map(q => [q[0] + dx, q[1] + dy, g]); if (st.some(q => q[1] < bajo(g) || q[1] > CABEN || q[0] < -26 || q[0] > 262)) continue;
    // Llega a todo, y no se tapa la punta con el cuerpo.
    let mal = false; for (let i = 0; i < n && !mal; i++) { const q = st[min(k - 1, Math.floor(i * k / n))], d = hypot(P[i][0] - q[0], P[i][1] - q[1]); if (d > R * (fijo ? 1 : r.haz === 'borra' ? 1.35 : 1.12) || d < (r.haz === 'borra' && !fijo ? 7 : 11)) mal = true; else if (!(i % 3)) for (const [x, y, z] of silueta(q)) if (hypot(P[i][0] - x, P[i][1] - y) < (r.haz === 'borra' && !fijo ? z * .7 : z + 3)) { mal = true; break; } } if (mal) continue;
    let s = .8 * tapado(final, st[k - 1]) + .4 * tapado(hecho, st[0]) + (m ? .4 * tapado(propio.slice(0, m >> 1), st[0]) : 0); if (k > 2) s += .4 * tapado(hecho, st[k >> 1]);
    // Si desde ahí también alcanza lo que sigue, mejor: así no anda de un lado a otro.
    if (sig) { const z = st[k - 1]; let ya = 0; for (const q of sig.xs) { const d = hypot(q[0] - z[0], q[1] - z[1]); if (d < R && d > 13) ya++; } s -= 34 * ya / sig.xs.length; }
    s += .22 * tapado(hecho, [(st[0][0] + X[0]) / 2, (st[0][1] + X[1]) / 2, (g + X[2]) / 2]);      // y mejor si de camino no pasa por delante
    s += .5 * viaje(st[0], X) + (l === lado ? 0 : 34) + 9 * abs(g) + 62 * asomado(st[0], w) + (abs(dx) < 9 ? 12 : 0) + max(0, dy - 22) * .5; if (s < v) { v = s; mejor = { st: st.map((q, i) => [i ? (i + .1) / k : 0, q]), lado: l }; } } }
  if (mejor) return mejor; const s = lado === 'I' ? 1 : -1; return { st: c.map((q, i) => [i / k, [q[0] + s * R * .8, lim(q[1], bajo(0), CABEN), 0]]), lado };
}

// ---------- La cámara ----------
// { haz: 'camara', a: 'todo' | [x0, y0, x1, y1] | { pc: …, cel: … }, en, dura }: acerca la vista a una parte de la pizarra. No ocupa la mano: va mientras
// él habla o escribe. Sale medio segundo antes de la palabra que la llama, cuando ya terminó lo anterior, y lo que se escribe ahí espera a que haya llegado casi del todo.
const ACERCA = 1.25, mismo = (a, b) => JSON.stringify(a || 'todo') === JSON.stringify(b || 'todo');
/** { de, a, u }: entre qué dos vistas está en el segundo t. */
function camara(P, t, quieto) { let c = null; for (const q of P.cam) if (t >= q.t) c = q; if (!c) return { de: P.S0.c || 'todo', a: P.S0.c || 'todo', u: 1 }; const u = quieto ? 1 : lim((t - c.t) / c.dura, 0, 1), e = manera(P.def).corre(u); return { de: c.de, a: c.a, u: e, r: u }; }

/** Lo que deja ver la cámara, en centímetros de la pizarra. En PC la escena mide 1,83 a 1; en celular es casi cuadrada y «todo» es la mitad donde se trabaja (x). */
function ventana(c, vista, x = 0) { const cel = vista === 'cel', a = cel ? 150 / 156 : 2464 / 1344, z = (c && !Array.isArray(c) && typeof c === 'object' ? c[cel ? 'cel' : 'pc'] || c.pc : c) || 'todo'; if (z === 'todo') return cel ? (x < 146 ? [-4, -29, 146, 131] : [148, -29, 298, 131]) : [-18, -35, 298, 137]; const w = max(z[2] - z[0], (z[3] - z[1]) * a), h = w / a, m = lim((z[0] + z[2] - w) / 2, -18, 298 - w), n = lim((z[1] + z[3] - h) / 2, -35, 137 - h); return [m, n, m + w, n + h]; }

// ---------- El plan de una frase ----------
const PRISAS = [1, 1.2, 1.45, 1.75, 2.1, 2.5], JUNTAS = .5, MUDA = 3.6;           // cuánto puede apurar, y cuánto puede durar la mano sola: después de la voz, o en una frase sin voz
const VUELVE = 1.8;           // si no tiene nada que hacer por más de esto, vuelve a su sitio y le habla al alumno
const vuela = (a, b) => (a ? lim(.14 + hypot(a.x - b.x, a.y - b.y) / 150, .16, .75) : .34);
/** acciones: [{ haz, que, en, hasta, … }] en el orden en que se hacen, o S => […] si dependen de cómo quedó la pizarra (lo que respondió el alumno). op.p: su pose; op.vista: 'pc' o 'cel', para saber qué deja ver la cámara. */
function planear(def, S0, f, acciones = [], op = {}) {
  if (typeof acciones === 'function') acciones = acciones(S0);
  // De lejos no hay que viajar: si a la mano le va a faltar después de la voz, apura el trazo en toda la frase, lo justo para terminar juntas.
  if (def.magia && op.prisa === undefined) { let m = null; for (const prisa of PRISAS) { const p = planear(def, S0, f, acciones, Object.assign({}, op, { prisa })); p.prisa = prisa; if (!m || p.dur < m.dur - .05) m = p; if (p.dur - (f.dur || 0) <= (f.dur ? JUNTAS : MUDA)) break; } return m; }
  const prisa = op.prisa || 1;
  // Con `def.magia` él no viaja: trabaja de lejos (nucleo/pizarra-magica.js). La izquierda mueve la pizarra y las cosas; la derecha escribe.
  const magia = !!def.magia; let izq = 0, zona = S0.c;
  let S = S0, fin = 0, X = op.p || DEPIE(op.x === undefined ? def.sitios[1][1] : op.x), hace = !!op.hace, lado = op.lado || 'I', antes = null, mitad = 0; const l = [], pasos = [], cam = [], ve = (t, x) => { let c = S0.c; for (const q of cam) if (q.t < t + .6) c = q.a; return ventana(c, op.vista, x); };
  const va = (t, q, mas) => { pasos.push(Object.assign({ t, p: q, x: q[0], hace: true, lado, dur: tarda(viaje(q, X)) }, mas)); X = q; };
  // Primero se arma todo, porque para elegir dónde ponerse mira también lo que viene.
  const arm = []; { let Q = S0; for (const a of acciones) if (a.haz !== 'camara') { const q = arma(def, Q, a, prisa); arm.push(q); Q = q.S1; } } let ia = 0;
  for (const a of acciones) {
    if (a.haz === 'camara' && magia) { const u = cam[cam.length - 1], de = zona, cel = op.vista === 'cel', cual = c => JSON.stringify((c && !Array.isArray(c) && typeof c === 'object' ? c[cel ? 'cel' : 'pc'] || c.pc : c) || 'todo'); zona = a.a; if (cual(de) === cual(a.a)) continue; const dura = (a.dura || ACERCA) * manera(def).cam * (prisa > 1.3 ? .84 : 1); cam.push({ t: max(.5, u ? u.t + u.dura + .45 : 0, l.length ? fin - .1 : 0, izq ? izq + .3 : 0, a.en === undefined ? fin + .1 : cuando(f, a.en) - .5), dura, de, a: a.a }); continue; }
    if (a.haz === 'camara') { const u = cam[cam.length - 1], de = u ? u.a : S0.c || 'todo', dura = a.dura || ACERCA; if (!mismo(de, a.a)) cam.push({ t: max(u ? u.t + u.dura : 0, l.length ? fin - .15 : 0, a.en === undefined ? fin : cuando(f, a.en) - .5), dura, de, a: a.a }); continue; }
    const r = arm[ia++], sig = arm[ia], p0 = r.punta(0), x = r.xs.length ? r.xs.reduce((s, q) => s + q[0], 0) / r.xs.length : mitad; let t0 = a.en === undefined ? (l.length ? fin + .02 : 0) : cuando(f, a.en); mitad = x;
    const pa = r.xs.length && !magia ? paradas(r, X, def, lado, ve(max(fin, t0), x), sig && sig.xs.length ? sig : null) : { st: [], lado }, st = pa.st; if (st.length === 1 && hace && viaje(st[0][1], X) < 7) st[0][1] = X; const d = st.length ? tarda(viaje(st[0][1], X)) + (enPiso(X) ? .2 : 0) : 0; r.lado = pa.lado;
    if (magia && r.util !== 'plumon') { const c = cam[cam.length - 1]; if (c) t0 = max(t0, c.t + c.dura + .3); }
    if (p0) t0 = max(t0, fin + max(vuela(antes, p0) / Math.sqrt(prisa), d * (d > .6 ? .94 : .8))); else t0 = max(t0, fin); { const c = cam[cam.length - 1]; if (c && c.t <= t0 + .4) t0 = max(t0, c.t + c.dura * (magia ? .84 : .6)); }
    const tarde = a.en === undefined ? 0 : max(0, t0 - cuando(f, a.en) - .3); let t1 = a.hasta === undefined ? t0 + max(r.poco, r.gusto - tarde) : max(t0 + r.poco, min(cuando(f, a.hasta, true), t0 + r.gusto * (a.lento || 2.2))); if (r.fijo) t1 = t0 + r.gusto;
    r.t0 = t0; r.t1 = t1; r.p = st.length ? st[st.length - 1][1] : null; r.x = r.p && r.p[0]; r.u = r.fijo || /^(mueve|cuenta|enfrenta|proyecta|encuadra|elige|senala)$/.test(r.haz) ? t => lim((t - t0) / (t1 - t0), 0, 1) : compas(f, t0, t1);
    // Si hubo un buen rato libre, en medio se aparta para que se lea.
    if (!magia && l.length && (t0 - fin > VUELVE + .5 || t0 - fin > 1.2 && tapado(porVer(def, S), X) > TAPA)) { const q = aparte(def, S, X, ve(fin, x)); if (viaje(q, X) > 6) va(fin + .15, q, { hace: false }); hace = false; }
    lado = r.lado; const en1 = u => { let t = t0; while (t < t1 && r.u(t) < u) t += .04; return t; };
    if (st.length && (viaje(st[0][1], X) > 1 || !hace)) { const D = tarda(viaje(st[0][1], X)) + (enPiso(X) ? .2 : 0); va(max(l.length ? fin : 0, t0 - D * 1.02), st[0][1], { dur: D }); hace = true; }
    if (st.length > 1) { va(max(t0, pasos.length ? pasos[pasos.length - 1].t + pasos[pasos.length - 1].dur : 0), st[st.length - 1][1], { riel: { r, st }, dur: t1 - t0 }); }
    l.push(r); fin = t1; if (r.util !== 'plumon') izq = t1; S = r.S1; antes = r.haz === 'corre' ? null : r.punta(1); void en1;
  }
  const zu = cam[cam.length - 1]; if (zu || magia && zona !== S0.c) { S = copia(S); S.c = magia ? zona : zu.a; }
  const dur = max(f.dur || 0, fin + (l.length ? .12 : 0), zu ? zu.t + zu.dura : 0); if (!magia && l.length && (dur - fin > VUELVE || tapado(porVer(def, S), X) > TAPA)) { const q = aparte(def, S, X, ve(dur, mitad)); if (viaje(q, X) > 6) va(fin + .12, q, { hace: false }); }
  return { f, l, pasos, cam, dur, S0, S1: S, fin, def, lado, p0: op.p || DEPIE(op.x === undefined ? def.sitios[1][1] : op.x), p1: X, mitad };
}
/** Por dónde va el cuerpo cuando sigue una cosa larga. */
function enRiel({ r, st }, t) { const u = r.u(t), n = st.length; let i = 0; const c = j => (j + .5) / n; if (u <= c(0)) return st[0][1]; while (i < n - 1 && u > c(i + 1)) i++; if (i >= n - 1) return st[n - 1][1]; const v = (u - c(i)) / (c(i + 1) - c(i)), a = st[i][1], b = st[i + 1][1]; return [mez(a[0], b[0], v), mez(a[1], b[1], v), mez(a[2], b[2], v)]; }
/** Su pose en el segundo t, a grandes rasgos: la que cuidan las pruebas. */
function donde(P, t) { let x = P.p0; for (let k = 0; k < P.pasos.length && P.pasos[k].t <= t; k++) { const q = P.pasos[k], s = P.pasos[k + 1], z = s && s.t <= t ? s.t : t; if (q.riel) x = enRiel(q.riel, z); else { const u = lim((z - q.t) / max(.01, q.dur), 0, 1), e = u * u * u * (u * (u * 6 - 15) + 10); x = x.map((v, i) => mez(v, q.p[i], e)); } } return x; }
/** Todo lo que hay en el segundo t. Con `quieto`, cada cosa aparece entera y la mano ya está en su final. */
function en(P, t, quieto) {
  let k = -1; while (k + 1 < P.l.length && P.l[k + 1].t0 <= t) k++; const r = P.l[k], sig = P.l[k + 1];
  if (!r) return { S: P.S0, activa: null, punta: sig && !quieto ? llegando(null, sig, t) : null, k };
  if (quieto) return { S: r.S1, activa: null, punta: r.haz === 'corre' ? null : Object.assign({ util: r.util, tinta: r.tinta, haz: r.haz, lado: r.lado }, r.punta(1)), k, hecha: r };
  if (t < r.t1) { const u = r.u(t), S = copia(r.S0); r.pinta(S, u); const p = r.punta(u); return { S, activa: r, u, punta: p && (r.haz !== 'corre' || p.aire < 1) ? Object.assign({ util: r.util, tinta: r.tinta, haz: r.haz, lado: r.lado }, p) : null, k }; }
  return { S: r.S1, activa: null, punta: llegando(r.haz === 'corre' ? null : r, sig, t), k, hecha: r };
}
// Entre una cosa y la otra la mano va por el aire; si falta mucho o queda lejos, la baja y camina.
function llegando(r, s, t) {
  const b = s && s.punta(0), a = r && r.punta(1), cual = q => { const z = (q === r ? a : b), o = { util: q.util, tinta: q.tinta, haz: q.haz, lado: q.lado }; if (z && z.varias) o.varias = z.varias; return o; };
  if (a && b && s.t0 - r.t1 < VUELVE + .5 && hypot(a.x - b.x, a.y - b.y) < 44 && r.lado === s.lado) { const d = vuela(a, b), i = max(r.t1, s.t0 - d - .05), u = lim((t - i) / (s.t0 - i || 1), 0, 1), e = suave(u); return Object.assign({ x: mez(a.x, b.x, e), y: mez(a.y, b.y, e), aire: max(mez(a.aire, b.aire, u), min(1, Math.sin(Math.PI * u) * lim(hypot(a.x - b.x, a.y - b.y) / 16, .25, 1) + (t < i ? .18 * suave((t - r.t1) / .15) : 0))) }, cual(u < .5 ? r : s)); }
  if (b && s.t0 - t < .42) { const u = suave(1 - (s.t0 - t) / .42); return Object.assign({ x: b.x, y: b.y, aire: max(b.aire, 1 - u) }, cual(s)); }
  if (a && t - r.t1 < .2) return Object.assign({ x: a.x, y: a.y, aire: max(a.aire, suave((t - r.t1) / .2)) }, cual(r)); return null;
}

// ---------- El cuerpo ----------
const G = Math.PI / 180, FRENTE = -14, PERFIL = -57;
/* Une el plan con el actor. op: { mundo(x, y, z) → [X, Y, Z] del salón, alumno(), quieto(), z: a cuánto de la pizarra se para }
   Devuelve en cada cuadro lo mismo que en(): la página pinta con eso la pizarra, y con `util` pone lo que lleva en la mano. */
function director(actor, def, op = {}) {
  const quieto = () => !!op.quieto && !!op.quieto(), mundo = op.mundo, Z = op.z === undefined ? .25 : op.z;
  let P = null, S = op.S || { V: Object.assign({}, def.inicio), u: {} }, k = 0, antes = 0, X = DEPIE(def.sitios[1][1]), hace = false, cola = [], kg = 0, fijo = false, viendo = '', util = null, cual = -2, lado = 'I', riel = null;
  const vista = () => (op.vista ? op.vista() : 'pc'), CAD = .33;
  // De perfil, pero siempre con la cara a la vista de quien mira, esté donde esté. Con los pies en el piso si la pose es la de estar parado.
  const sitio = (q, h) => { const o = op.alumno(), r = q[2], s = mundo(q[0], q[1], Z), g = h ? (lado === 'D' ? -PERFIL : PERFIL) * G + .7 * Math.atan2(o[0] - s[0], o[2]) : (q[0] < 118 ? -FRENTE : FRENTE) * G, y = s[1] - CAD * Math.cos(r) - (.69 - CAD); return { x: s[0] + CAD * Math.sin(r), y: max(0, y), z: s[2], g, r }; };
  /** Dónde está de verdad, aunque todavía vaya en camino. */
  const aqui = () => { const l = actor.lugar, o = mundo(0, 0, 0), e = mundo(1, 0, 0)[0] - o[0], p = [(l.x - CAD * Math.sin(l.r) - o[0]) / e, (l.y + .69 - CAD + CAD * Math.cos(l.r) - o[1]) / e, l.r]; return viaje(p, X) < 6 ? X : p; };
  const ponte = (p, h, ya, dura, l) => { if (typeof p === 'number') p = DEPIE(p); if (l) lado = l; const d = sitio(p, h), piso = enPiso(p); riel = null; if (ya) actor.poner(d.x, d.z, d.g, piso ? 0 : d.y, d.r); else actor.vuela(d, { dura: dura || max(.35, tarda(viaje(p, X))) }); X = p; hace = h; };
  const mira = (a, x, y) => { if (a === 'alumno') { if (viendo !== a) actor.mirar(op.alumno()); } else actor.mirar(mundo(x, y, Z + .2)); viendo = a; };   // hacia la punta, sin darle la espalda al alumno
  const suelta = () => { if (fijo) { fijo = false; actor.soltar(); } };
  /** El brazo llega con lo que lleva en la mano: la punta queda justo donde nace el trazo. */
  function brazo(p) {
    if (!p) { actor.toca('I', null); actor.toca('D', null); actor.postura(null); util = null; return; } const M = p.lado || 'I'; actor.toca(M === 'I' ? 'D' : 'I', null); lado = M;
    const T = mundo(p.x, p.y, .012 + p.aire * .06), l = actor.lugar, h0 = actor.info.hombro[M], C = Math.cos(l.g), s = Math.sin(l.g), h = [l.x + h0[0] * C + h0[2] * s, h0[1], l.z - h0[0] * s + h0[2] * C], D = [h[0] - T[0], h[1] - T[1], h[2] - T[2]], d = hypot(...D) || 1, al = T[1] - h[1] + .69;      // a qué altura le queda, como si estuviera parado
    // El plumón se toma como para escribir: la cola asoma por encima de la mano, y por debajo si el trazo queda muy alto. La mota y las cosas, con la palma.
    const lap = p.util === 'plumon', sube = mez(.6, -.5, lim((al - .66) / .32, 0, 1)), eje = lap ? [D[0] / d * .8, sube, D[2] / d * .5 + .42] : [D[0] / d, D[1] / d, D[2] / d + .25], n = hypot(...eje), g = eje.map((x, i) => T[i] + x / n * (lap ? .145 : p.util === 'mota' ? .045 : .02)), r = [h[0] - g[0], h[1] - g[1], h[2] - g[2]], m = hypot(...r) || 1, W = g.map((x, i) => x + r[i] / m * (lap ? .085 : .075)); W[2] = max(.05, W[2]);
    actor.toca(M, W, lap ? 1 : p.util === 'mota' ? .55 : p.aire > .3 ? .2 : .45); const falta = lim((hypot(W[0] - h[0], W[1] - h[1], W[2] - h[2]) - .24) / .1, 0, 1.3), alto = lim((al - .86) / .2, 0, 1), bajo = lim((.52 - al) / .2, 0, 1), echa = 1 - lim(abs(l.r || 0) / .8, 0, 1);
    actor.postura({ cz: .03 * falta, ci: (6 * falta - 3 * alto + 5 * bajo) * echa, hi: (-5 * falta - 4 * bajo) * echa, est: .02 * alto, pi: 2 * bajo * echa }); util = { T, W, tinta: p.tinta, que: p.util, aire: p.aire, lado: M };
  }
  function empieza(plan) { // un plan ya hecho
    P = plan; k = 0; kg = 0; antes = 0; const f = P.f, c = (Guion.CARAS[f.cara] || Guion.CARAS.calma); actor.expresion(c[0]);
    // Las manos que acompañan solo salen cuando no está haciendo nada en la pizarra.
    const libre = (t, h) => !P.l.some(r => t < r.t1 + .5 && t + h > r.t0 - .7); fijo = false; actor.soltar(); cual = -2; cola = f.boca ? Guion.plan(f, []).filter(a => a.haz === 'gesto' && libre(a.t, 1.2)) : []; if (!f.mudo) mira('alumno');
  }
  return {
    get S() { return S; }, set S(v) { S = v; }, get x() { return X[0]; }, get pose() { return X; }, get plan() { return P; }, get util() { return util; }, get lado() { return lado; },
    frase(f, acciones, S0) { if (S0) S = S0; empieza(planear(def, S, f, acciones, { p: aqui(), hace, lado, vista: vista() })); return P; },
    en(t) {
      if (!P) return { S, activa: null, punta: null }; const q = quieto(), salto = t < antes - .25 || t > antes + 1; if (t < antes - .25) { k = 0; kg = 0; suelta(); } antes = t;
      const e = en(P, t, q); let ps = null; while (k < P.pasos.length && P.pasos[k].t <= t) ps = P.pasos[k++];
      // Con movimiento reducido no camina: aparece donde termina cada cosa.
      if (q) { if (e.k !== cual) { cual = e.k; if (e.hecha && e.hecha.p) ponte(e.hecha.p, true, false, 0, e.hecha.lado); } if (ps && !ps.hace && t > P.fin) { ponte(ps.p, false); e.punta = null; } if (e.hecha && !hace) e.punta = null; }
      else { if (ps) { if (ps.riel) { riel = ps.riel; lado = ps.lado; X = ps.p; hace = true; } else ponte(ps.p, ps.hace, salto, ps.dur, ps.lado); } if (riel) { if (t > riel.r.t1 + .3) riel = null; else actor.vuela(sitio(enRiel(riel, t + .2), true), { sigue: true }); } }
      S = e.S; const p = e.punta; if (p) suelta(); brazo(p);
      const r = e.activa || e.hecha, sig = P.l[e.k + 1], libre = !p || (!e.activa && e.hecha && t > e.hecha.t1 + .12 && (!sig || sig.t0 - t > .5));
      if (libre || (r && r.a.mira === 'alumno')) mira('alumno'); else mira('punta', p.x, p.y);
      while (kg < cola.length && cola[kg].t <= t) { const a = cola[kg++]; if (t - a.t > .6 || p || q && !a.sostiene) continue; fijo = !!a.sostiene; actor.gesto(a.gesto, { sostiene: a.sostiene, lado: lado === 'I' ? 'D' : 'I' }); }
      actor.hablar(P.f.boca && t < P.f.dur ? +(P.f.boca[Math.floor((t + PASO) / PASO)] || 0) : P.f.boca ? 0 : null); return e;
    },
    calla() { actor.hablar(null); },
    /** Mientras calla, va caminando a donde empieza lo que sigue. */
    prepara(f, acciones, S1) { const q = planear(def, S1 || S, f, acciones, { p: X, hace, lado, vista: vista() }), a = q.pasos[0], r = q.l[0]; if (!a || !r || quieto() || r.t0 - a.t > 2.6 || a.t > .9) return; ponte(a.p, a.hace, false, a.dur, a.lado); },
    termina() { if (P) S = P.S1; brazo(null); actor.hablar(null); },
    espera(cara) { brazo(null); actor.hablar(null); actor.expresion((Guion.CARAS[cara || 'escucha'] || ['E1'])[0]); { const x = P && P.mitad; const v = aparte(def, S, X, ventana(S.c, vista(), x || X[0])); if (viaje(X, v) > 4 || hace) ponte(v, false); } P = null; mira('alumno'); if (!fijo) { fijo = true; actor.gesto('espera', { sostiene: true, lado: lado === 'I' ? 'D' : 'I' }); } },
    cara(c, gesto) { P = null; brazo(null); suelta(); actor.hablar(null); actor.expresion((Guion.CARAS[c] || Guion.CARAS.calma)[0]); mira('alumno'); if (gesto) actor.gesto(gesto, { lado: lado === 'I' ? 'D' : 'I' }); },
    ponte, mira,
  };
}

/** Cuánto de lo escrito tapa en el segundo t, de 0 a 1, contando solo lo que deja ver la ventana [x0, y0, x1, y1]. Es la medida que cuida la prueba de cada lección. */
function cubierto(P, t, w) {
  const r = [...P.l].reverse().find(z => z.t0 <= t), S = r ? (t < r.t1 ? r.S0 : r.S1) : P.S0; w = w || [-99, -99, 999, 999]; const c = escrito(P.def, S).flatMap(enPuntos).filter(q => q[0] > w[0] && q[0] < w[2] && q[1] > w[1] && q[1] < w[3]), T = c.reduce((s, b) => s + b[2], 0); return T ? tapado(c, donde(P, t)) / T : 0;
}

return { planear, en, manera, porVer, donde, camara, ventana, cubierto, aparte, conTinta, tapado, escrito, enPuntos, silueta, viaje, TAM, CUERPO, DEPIE, director, trazosDe, cajaDe, ruta, enRuta, hasta, vaiven, cuando, compas, arma, alcance, MOTA };
});

})();
// nucleo/pizarra-magica.js
;(function () {
/*
 * La pizarra mágica (docs/pizarra-viva.md): el compañero se para al costado y no tapa nada. El brazalete desplaza y acerca la pizarra;
 * el plumón, siempre en la derecha, escribe de lejos. La cámara no se mueve: lo que se mueve es lo que está escrito.
 *
 *   PizarraMagica.ventana(c, 'pc' | 'cel')      qué parte de lo escrito deja ver la pizarra, [x0, y0, x1, y1], si se pide la zona c
 *   PizarraMagica.cuadro(plan, t, vista)        lo mismo en el segundo t de una frase, a mitad del movimiento si hace falta
 *   PizarraMagica.director(actor, def, { mundo, alumno, quieto, vista })     lo actúa. Mismo trato que el director de pizarra-viva.js
 *
 * El plan de la frase es el de siempre (planear): con `def.magia` no viaja, y ninguna mano hace dos cosas a la vez. Mueve con la mano más cercana, la del plumón; si está escribiendo, con la otra; y para acercar o alejar, con las dos.
 * Ojo con los nombres del cuerpo: 'I' es el lado que se ve a la izquierda, o sea SU mano derecha.
 */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./pizarra-viva.js') : root.PizarraViva, n ? require('./personaje-guion.js') : root.PersonajeGuion, n ? require('./personaje.js') : root.Personaje); if (n) module.exports = api; else root.PizarraMagica = api; })(typeof self !== 'undefined' ? self : this, function (Viva, Guion, Cuerpo) {
'use strict';
const { min, max, abs, hypot, sin, cos, tanh, PI } = Math, lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const W = 236, H = 90, NADA = 1 / 9;
/* El encuadre, en centímetros de la pizarra del salón. ver: lo que deja ver la cámara · R: donde se escribe, que es todo menos el sitio de él ·
   tam: su tamaño · cerca y lejos: dónde se para para trabajar y para mirar el conjunto. */
const PLANO = {
  pc: { ver: [72, -27, 298, 96], R: [81, 5.5, 223, 84.5], tam: .8, cerca: 253, lejos: 262, z: .1 },
  cel: { ver: [136, -34.6, 248, 107.3], R: [142.5, 3, 226, 87], tam: .4, cerca: 221, lejos: 222, z: .3 },
};
const zona = (c, vista) => { const z = (c && !Array.isArray(c) && typeof c === 'object' ? c[vista] || c.pc : c) || 'todo'; return z === 'todo' ? [0, 0, W, H] : z; };
/** Qué parte de lo escrito ocupa la pizarra entera cuando la zona c llena la parte libre. */
function ventana(c, vista) { const [a, b, x, y] = zona(c, vista), R = PLANO[vista].R, k = min((R[2] - R[0]) / (x - a), (R[3] - R[1]) / (y - b)), x0 = (a + x) / 2 - (R[0] + R[2]) / 2 / k, y0 = (b + y) / 2 - (R[1] + R[3]) / 2 / k; return [x0, y0, x0 + W / k, y0 + H / k]; }
/** De una ventana a otra. El tamaño cambia en proporción, para que se acerque parejo y no de golpe al final. */
function entre(p, q, u) { if (u <= 0) return p; if (u === 1) return q; const a = p[2] - p[0], b = q[2] - q[0], s = abs(b - a) < 1 ? u : (a * Math.pow(b / a, u) - a) / (b - a); return p.map((x, i) => mez(x, q[i], s)); }
function cuadro(P, t, vista, quieto) { const c = Viva.camara(P, t, quieto); return rumbo(P.def, ventana(c.de, vista), ventana(c.a, vista), c.u, c.r); }
/** El camino de una vista a la otra: recto, o en curva si es de quien la lleva como en el agua (`onda`). r: cuánto del tiempo va, de 0 a 1. */
function rumbo(def, w0, w1, e, r = e) { const w = entre(w0, w1, e), E = ESTILOS[def.quien]; if (!E || !E.onda || !(r > 0 && r < 1)) return w; const k = w[2] - w[0], dx = (w1[0] + w1[2] - w0[0] - w0[2]) / 2, dy = (w1[1] + w1[3] - w0[1] - w0[3]) / 2, l = hypot(dx, dy); if (l < 4) return w; const a = .035 * k * sin(PI * r) ** 2 * min(1, l / 60), x = -dy / l * a, y = Math.abs(dx) / l * a; return [w[0] + x, w[1] - y, w[2] + x, w[3] - y]; }
const GUARDA = new WeakMap();      // mientras nada se mueve, la luz no se vuelve a calcular
/** Cuánta luz le toca a cada pieza si se está mirando la zona c: 1 si cae adentro, 0 si queda afuera o cortada en el borde. Si está apagada y el marco o él la cortarían, desaparece (NADA). Lo grande, como un camión, se deja ver aunque no entre todo. */
function dentro(def, S, c, vista) {
  const z = zona(c, vista); if (z[2] - z[0] >= W) return {}; const cual = z + vista, hay = JSON.stringify(S.V) + Object.keys(S.u).filter(k => S.u[k] > 0), ya = GUARDA.get(def) || {}; if (ya[cual] && ya[cual].hay === hay) return ya[cual].r; const r = {}; ya[cual] = { hay, r }; GUARDA.set(def, ya); const v = ventana(c, vista), R = PLANO[vista].R, k = (v[2] - v[0]) / W, tope = v[0] + (R[2] + 4) * k; const [a, b, x, y] = [z[0] - 3, z[1] - 4, z[2] + 3, z[3] + 4];
  for (const id in def.piezas) { if (!(S.u[id] > 0)) continue; const q = Viva.cajaDe(def, id, S.V); if (q[2] < q[0]) continue; const m = max(q[0], a), n = max(q[1], b), an = q[2] - q[0] + 2, al = q[3] - q[1] + 2, i = max(0, min(q[2], x) - m + 2) * max(0, min(q[3], y) - n + 2); const u = suave((i / min(an * al, max(an, x - a) * al, an * max(al, y - b), (x - a) * al, an * (y - b)) - (/^(imagen|granos)$/.test(def.piezas[id].tipo) && an > .4 * (x - a) ? .3 : .68)) / .28); const t = def.piezas[id].tipo, g = def.piezas[id].velo ? def.piezas[id].g / 2 : 0, corta = q[0] < v[0] + PLANO[vista].ver[0] * k || q[2] > tope || q[1] - g < v[1] || q[3] + g > v[3]; r[id] = !corta ? u : t === 'texto' || g || t === 'trazo' && u < .97 || t === 'imagen' && u < .5 ? -NADA : u - NADA * (1 - u); } 
  // Un renglón escrito en varias partes se va entero.
  const juntos = {}; for (const id in r) { const p = def.piezas[id]; if (p.letras) (juntos[p.t + p.y] = juntos[p.t + p.y] || []).push(id); } for (const l of Object.values(juntos)) { const m = min(...l.map(id => r[id])); for (const id of l) r[id] = m; }
  return r;
}
/** La luz en el segundo t: pasa de una zona a la otra junto con el movimiento. Lo que está haciendo siempre se ve. */
function luz(P, S, t, vista, quieto, activa) { const c = Viva.camara(P, t, quieto), p = c.u < 1 ? dentro(P.def, S, c.de, vista) : null, q = c.u > 0 ? dentro(P.def, S, c.a, vista) : null, r = {}; for (const k in S.u) if (S.u[k] > 0) { const x = p ? (p[k] === undefined ? 1 : p[k]) : 1, y = q ? (q[k] === undefined ? 1 : q[k]) : 1; r[k] = !p ? y : !q ? x : mez(x, y, c.u); } if (activa) for (const k of [].concat(activa.a.que || [])) r[k] = 1; return r; }
/** Un punto de lo escrito, en centímetros de la pizarra del salón. */
const enTabla = ([a, b, c, d], x, y) => [(x - a) / (c - a) * W, (y - b) / (d - b) * H];

// ---------- El cuerpo ----------
const PUBLICO = -.16, TABLA = -.62;            // hacia dónde gira: al alumno, o a la pizarra sin darle la espalda
const ALZA = .34, PREPARA = .5, SUELTA = .34;            // la mano se alza y toma antes de mover, y se abre después
/* Cada uno mueve la pizarra a su manera. palma: la empuja con la mano abierta, en vez de cerrarla y jalarla · w y z: qué tan firme llega la mano y cuánto se pasa ·
   barre: cuánto se abre el brazo, en grados · cuerpo: cuánto lo acompaña con el cuerpo · firme: se planta, y no se da vuelta por una pausa corta ·
   abierta: mueve las cosas sin cerrar la mano · onda: la mano hace un rizo al correr la pizarra, como en el agua · hoja: la corre por arriba, como quien pasa una página ·
   compas: el brazo estirado es el radio y la mano traza el arco · orejas: también hablan · mece: la corre con el peso, de un pie al otro · desliza: cuenta pasando el índice, sin levantarlo ·
   seco: un gesto corto y preciso, y el resto del cuerpo quieto · brio: cuánto más pone el cuerpo · quiebra: cambia de rumbo a mitad de camino · pluma: qué tan amplio mueve el plumón. */
const ESTILOS = { tilo: { palma: 0, w: 13, z: .64, cuerpo: 1 }, bruna: { palma: 1, w: 21, z: .95, cuerpo: .3, firme: 1, abierta: 1, pluma: .8 }, neri: { w: 14, z: .58, cuerpo: 1.15, abierta: 1, onda: 1, pluma: 1.7 }, iris: { w: 10, z: .92, cuerpo: .35, firme: 1, abierta: 1, hoja: 1 }, mara: { w: 16, z: .8, cuerpo: .5, abierta: 1, hoja: 1, compas: 1, orejas: 1 }, luma: { w: 9, z: .95, cuerpo: .5, abierta: 1, mece: 1, desliza: 1 }, nox: { w: 22, z: .95, cuerpo: .2, firme: 1, abierta: 1, seco: 1 }, faro: { w: 13, z: .56, cuerpo: 1.4, abierta: 1, brio: 1.4, quiebra: 1, pluma: 1.25 } };
/** La derecha lleva el plumón: si en su postura de siempre esa mano va a la cintura, aquí va la otra. */
const diestra = f => (f.reposo && f.reposo.eI ? Object.assign({}, f, { reposo: Cuerpo.espejo(f.reposo) }) : f);
/** Lo que llevaba en la mano del plumón pasa a su costado izquierdo: el libro de Iris va bajo el ala, colgado de la cadera. */
function guarda(m, f) {
  if (f.id !== 'iris') return m; const es = i => Cuerpo.N.manI === m.hue[4 * i] && /^(140,63,58|243,234,214|224,180,90)$/.test([m.col[4 * i], m.col[4 * i + 1], m.col[4 * i + 2]].join()), va = new Uint8Array(m.n);
  for (let i = 0; i < m.n; i++) if (es(i)) { va[i] = 1; m.pos[3 * i] = -m.pos[3 * i] - .035; m.pos[3 * i + 1] += .03; m.pos[3 * i + 2] -= .02; m.nor[3 * i] *= -1; for (let k = 0; k < 4; k++) m.hue[4 * i + k] = Cuerpo.N.cadera; }
  for (let i = 0; i + 2 < m.ix.length; i += 3) if (va[m.ix[i]]) { const t = m.ix[i + 1]; m.ix[i + 1] = m.ix[i + 2]; m.ix[i + 2] = t; } return m;
}
// ---------- Las dos manos: las usan la pizarra y los mundos 3D ----------
/* Cada cosa va con la mano que le queda más cerca; si son dos o más trabajan las dos, y con cuatro cada una lleva dos. Todo en los metros de él, de frente: 'I' es el lado de x negativa. */
/** Dónde queda la muñeca para llevar algo hacia q desde el hombro h. Hacia su lado se estira; si cruza por delante va corta, y si apunta alto se abre, para no taparse la cara. */
function brazo(l, h, q, r = .28) { const s = l === 'I' ? -1 : 1, dx = q[0] - h[0], dy = q[1] - h[1], n = hypot(dx, dy) || 1, c = s * dx / n, y = lim(dy / n, -.55, .8), x = mez(c > 0 ? max(c, .3) : .42 * c, .62, suave((y - .2) / .4)), w = hypot(x, y, .42); return [h[0] + s * r * x / w, h[1] + r * y / w - (y < 0 ? 0 : .02), h[2] + r * .42 / w]; }
/** Qué mano lleva cada cosa y dónde se pone: los puntos → { r: ['I', 'D', …], b: { I, D }, gira }. Prueba los repartos y se queda con el de líneas que no se cruzan y son más cortas.
    `antes`: el de hace un rato; no cambia de mano por una diferencia chica. Si son varias y todas quedan al mismo lado, se voltea hacia allá (`gira`, −1 o 1): la mano de ese lado va alta, y la otra, baja y delante del pecho. */
const cruzan = (a, b, c, d) => { const g = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return g(a, b, c) * g(a, b, d) < 0 && g(c, d, a) * g(c, d, b) < 0; };
function reparte(qs, h, antes = []) {
  const n = qs.length, xs = qs.map(q => q[0]), gira = n > 1 ? (max(...xs) < .12 ? -1 : min(...xs) > -.12 ? 1 : 0) : 0, cerca = gira < 0 ? 'I' : 'D'; let r = [], b = { I: null, D: null }, menos = Infinity;
  const pone = (l, qs) => { const m = brazo(l, h[l], [0, 1].map(i => qs.reduce((a, q) => a + q[i], 0) / qs.length)), o = h[cerca]; return !gira ? m : l === cerca ? [m[0], max(m[1] + .03, o[1] + .05), m[2]] : [gira * .07, o[1] - .17, o[2] + .27]; };
  for (let k = 0; n && k < 1 << n; k++) {
    const p = qs.map((_, i) => 'ID'[k >> i & 1]), de = l => qs.filter((_, i) => p[i] === l), A = de('I'), B = de('D'); if (n > 1 && (!A.length || !B.length) || A.length > 2 || B.length > 2) continue; const c = { I: A.length ? pone('I', A) : null, D: B.length ? pone('D', B) : null }; let t = 0;
    qs.forEach((q, i) => { const m = c[p[i]]; t += hypot(q[0] - m[0], q[1] - m[1]) - (antes[i] === p[i] ? .05 : 0); }); for (const q of A) for (const w of B) if (cruzan(c.I, q, c.D, w)) t += 9; if (t < menos - 1e-9) { menos = t; r = p; b = c; }
  } return { r, b, gira };
}
/** La luz va derecho de la mano a la cosa, con la manera de cada quien en chico: Bruna recta, Neri en onda, Faro con un quiebre, los demás apenas en arco. `k`: con varias a la vez, más chico, para que no se enreden. */
const zig = z => (z < .3 ? z / .3 : z < .62 ? 1 - (z - .3) / .16 : z < .9 ? -1 + (z - .62) / .19 : .47 * (1 - (z - .9) / .1));
function camino(a, b, z, t, luz, k = 1) { const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), s = sin(PI * z), y = luz === 'recta' ? 0 : luz === 'quiebra' ? zig(z) * min(L * .04, .13) : luz === 'onda' ? s * (min(L * .025, .1) + sin(z * 3 * PI - t * 5) * min(L * .022, .07)) : s * min(L * .05, .2); return [mez(a[0], b[0], z), mez(a[1], b[1], z) + y * k, mez(a[2], b[2], z)]; }
const LARGO = .285;                            // hasta dónde llega el brazo, sin estirarse del todo
function director(actor, def, op = {}) {
  const E = ESTILOS[def.quien] || ESTILOS.tilo, corre = Viva.manera(def).corre, quieto = () => !!op.quieto && !!op.quieto(), mundo = op.mundo, vista = () => (op.vista ? op.vista() : 'pc'), pl = () => PLANO[vista()];
  let P = null, S = op.S || { V: Object.assign({}, def.inicio), u: {} }, antes = 0, cola = [], kg = 0, fijo = false, viendo = '', util = { I: null, D: null, P: null }, turnos = [], caras = [], reloj = 0, lejos = true, lento = null, pasa = null, mh = 'D', ant = [];
  // Cada mano llega con un poco de peso: persigue su punto, se pasa apenas y se asienta. El codo y la muñeca salen de ahí.
  const manos = { I: null, D: null };
  function lleva(l, q, dt, w = 17, z = .72) { let m = manos[l]; if (m && actor.reloj - m.t > .42) m = null; if (!m || quieto()) { const o = actor.lugar, b = actor.info.mano[l], C = cos(o.g), s = sin(o.g); m = manos[l] = quieto() || !b ? { p: q.slice(), v: [0, 0, 0] } : { p: [o.x + b[0] * C + b[2] * s, b[1], o.z - b[0] * s + b[2] * C], v: [0, 0, 0] }; } const n = Math.ceil(dt / .01), h = dt / (n || 1); for (let j = 0; j < n; j++) for (let i = 0; i < 3; i++) { m.v[i] += (w * w * (q[i] - m.p[i]) - 2 * z * w * m.v[i]) * h; m.p[i] += m.v[i] * h; } m.t = actor.reloj; return m; }      // si la vuelve a alzar antes de bajarla del todo, sigue desde donde iba
  const hombro = l => { const o = actor.lugar, h = actor.info.hombro[l], C = cos(o.g), s = sin(o.g); return [o.x + h[0] * C + h[2] * s, h[1], o.z - h[0] * s + h[2] * C]; };
  const alcanza = (h, q) => { const d = q.map((x, i) => x - h[i]), n = hypot(...d); return n > LARGO ? h.map((x, i) => x + d[i] / n * LARGO) : q; };
  /** El brazo gira desde el hombro, así la mano viaja en arco: az, en grados, hacia dónde (0 es al alumno, + a la derecha); al, cuánto se alza (menos si cruza por delante, para no taparse la cara); r, cuánto se estira. */
  const arco = (h, az, al, r) => { const A = az * PI / 180, L = (al + .45 * min(0, az)) * PI / 180; return [h[0] + r * sin(A) * cos(L), h[1] + r * sin(L), h[2] + r * cos(A) * cos(L)]; };
  /** Lo mismo con cualquiera de las dos manos (mh): `c` es hacia afuera de ese lado y `s`, hacia la derecha de quien mira. La que queda junto a la pizarra se estira hacia ella. */
  const hacia = (h, c, s, al, r) => { const k = mh === 'I' ? -1 : 1, q = k < 0 ? arco([0, 0, 0], c + 42 - .55 * s, al * .8 - 4, r + .02) : arco([0, 0, 0], c + s, al, r); return [h[0] + k * q[0], h[1] + q[1], h[2] + q[2]]; };
  /** ¿Con cuál corre la pizarra? Con la del plumón, que es la más cercana, salvo que esté escribiendo a la vez. */
  const conCual = c => (P.l.some(r => r.util === 'plumon' && r.t0 < c.t + .8 * c.dura && r.t1 > c.t - .15) ? 'D' : 'I');
  const mira = (a, p) => { if (a === 'alumno') { if (viendo !== a) actor.mirar(op.alumno()); } else actor.mirar(p); viendo = a; };
  const suelta = () => { if (fijo) { fijo = false; actor.soltar(); } };
  const sitio = () => mundo(lejos ? pl().lejos : pl().cerca, 0, pl().z);
  /** Se acomoda con pasos de verdad: nunca gira ni se corre patinando. */
  function pisa(g, ya) { const s = sitio(), l = actor.lugar, dx = abs(l.x - s[0]), dg = abs(l.g - g); if (ya || quieto()) { if (dx > .01 || dg > .01) actor.poner(s[0], s[2], g); return; } if (actor.andando || dx < .06 && dg < .22) return; actor.andar(dx < .06 ? [[l.x, l.z]] : [[s[0], s[2]]], { frente: true, giro: g, prisa: .92 }); }

  /** La derecha escribe en el aire lo mismo que aparece allá: el plumón apunta y el trazo sale de su punta. */
  function escribe(p, w, dt) {
    const s = enTabla(w, p.x, p.y), T = mundo(s[0], s[1], .012 + p.aire * .05), R = pl().R, h = hombro('I'), k = 1 - Math.exp(-dt / .3); if (!lento || hypot(lento[0] - s[0], lento[1] - s[1]) > 60) lento = s.slice(); lento = lento.map((x, i) => mez(x, s[i], quieto() ? 1 : k));
    const a = (lento[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (lento[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, f = x => .085 * tanh(x / 100 / pl().tam * 1.1 / .085), G = E.pluma || 1, q = [h[0] - .195 + .035 * G * a + f(s[0] - lento[0]) * mez(1, G, .6) + .014 * p.aire * G, h[1] - .015 + .05 * mez(1, G, .7) * b + f(s[1] - lento[1]) * mez(1, G, .6) + .016 * p.aire * G, h[2] + .13];
    const m = lleva('I', alcanza(h, q), dt, 22, .8); actor.toca('I', m.p, .92, ALZA); util.I = { T, s, aire: p.aire, tinta: p.tinta, k: 1 }; return { a, b, v: m.v };
  }
  /** La mano toma algo de lejos (arrastrar, sembrar, soltar) o lo limpia con la palma abierta. */
  function mueve(p, w, dt) {
    const s = enTabla(w, p.x, p.y), T = mundo(s[0], s[1], .02), R = pl().R, h = hombro(mh), a = (s[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (s[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, limpia = p.util === 'mota', k = 1 - Math.exp(-dt / .35); if (!pasa || hypot(pasa[0] - s[0], pasa[1] - s[1]) > 70) pasa = s.slice(); pasa = pasa.map((x, i) => mez(x, s[i], quieto() ? 1 : k)); const vx = 30 * tanh((s[0] - pasa[0]) / 16), vy = 14 * tanh((s[1] - pasa[1]) / 12);
    const m = lleva(mh, hacia(h, E.palma ? 2 : 10, E.palma ? (vista() === 'cel' ? 12 : 28) * lim(a, -1.1, 1.1) + vx * .6 : 44 * lim(a, -1.1, 1.1) + vx, 6 + 20 * lim(b, -1, 1) + vy, limpia ? .27 : .24), dt, 14, .7); actor.toca(mh, m.p, limpia || E.abierta ? 0 : .8 * (1 - p.aire), ALZA); util.D = { m: mh, T, s, aire: p.aire, k: 1 - .8 * p.aire, limpia }; return { a, b, v: mh === 'I' ? [-m.v[0], m.v[1], m.v[2]] : m.v };
  }
  /** El gesto que mueve la pizarra: alza la mano, la cierra, y lo escrito va con ella. Hacia él, se acerca; empujando, se aleja; de lado, se corre. */
  function jala(c, t, dt) {
    const v = vista(), R = pl().R, w0 = ventana(c.de, v), w1 = ventana(c.a, v), z = zona(c.a, v), g = [(z[0] + z[2]) / 2, (z[1] + z[3]) / 2], s0 = enTabla(w0, ...g), s1 = enTabla(w1, ...g), cerca = Math.log((w0[2] - w0[0]) / (w1[2] - w1[0]));
    // Cuánto barre: hacia su lado si acerca o corre a la derecha, hacia la pizarra si aleja o corre a la izquierda. Nunca menos de un gesto que se note.
    if (E.hoja) return hojea(c, t, dt, { w0, w1, g, s0, s1, cerca }); if (E.palma) return empuja(c, t, dt, { w0, w1, g, s0, s1, cerca }); const zo = lim(cerca / .55, -1, 1), px = lim((s1[0] - s0[0]) / 90, -1, 1), py = lim((s1[1] - s0[1]) / 45, -1, 1); let A = 40 * zo + 48 * px; A = (A < 0 ? -1 : 1) * lim(abs(A), 32, 64); const m = [A / 64, py];
    const u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / PREPARA), post = suave((t - c.t - c.dura) / SUELTA), h = hombro(mh), atras = -.13 * sin(PI * lim((t - c.t + .3) / .42, 0, 1)), av = e - .5 + atras;
    if (E.seco) { const s = A < 0 ? -1 : 1, q = hacia(h, 12, 17 * s * (e - .5) * 2, 10 + 9 * py * (e - .5) * 2 + 5 * sin(PI * e), mez(.2, .25, pre)), o = lleva(mh, q, dt, E.w, E.z), z = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(z[0], R[0] + 5, R[2] - 5), lim(z[1], R[1] + 5, R[3] - 5)]; actor.toca(mh, o.p, 0, .24); util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: 1, zoom: cerca }; return { m: [s, py], e, pre, post, av: e - .5, seco: 1 }; }
    // Faro la lleva en zigzag: amaga hacia el otro lado, corta en diagonal, se pasa y regresa.
    if (E.quiebra) { const s = A < 0 ? -1 : 1, k = vista() === 'cel' ? .7 : 1, z = quieto() ? 1 : u, L = [[0, -.55, -4], [.16, -1, 14], [.42, .25, -6], [.68, 1.12, 20], [1, .8, 8]], i = L.findIndex(q => z <= q[0]) || 1, p = L[i - 1], q = L[i], v = suave((z - p[0]) / (q[0] - p[0])), o = lleva(mh, hacia(h, 14, 38 * k * s * mez(p[1], q[1], v), mez(p[2], q[2], v) + 14 * py * av * 2, mez(.2, .275, pre) - .05 * (1 - pre)), dt, 25, .62); actor.toca(mh, o.p, 0, .2); const g1 = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(g1[0], R[0] + 5, R[2] - 5), lim(g1[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: 1, zoom: cerca }; return { m: [s, py], e: z, pre, post, av: mez(p[1], q[1], v) / 2, brinco: sin(PI * lim((z - .3) / .5, 0, 1)) }; }
    const rizo = E.onda ? sin(PI * e) : 0, q = hacia(h, 8, A * av * 2 + 15 * rizo * cos(2 * PI * e), 8 + 16 * py * av * 2 + 14 * sin(PI * e) - 10 * post + 17 * rizo * sin(2 * PI * e), mez(.25, zo > 0 ? .285 - .09 * e : .195 + .09 * e, abs(zo)) - .05 * (1 - pre)), o = lleva(mh, q, dt, E.w, E.z), puño = suave((t - c.t + .2) / .2) * (1 - suave((t - c.t - c.dura + .05) / .2)); actor.toca(mh, o.p, E.abierta ? 0 : .92 * puño, ALZA);
    const s = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(s[0], R[0] + 5, R[2] - 5), lim(s[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), puño: E.abierta ? 0 : puño, onda: E.onda ? e : undefined, zoom: cerca }; return { m, e, pre, post, av };
  }
  /** Lo mismo, con la palma abierta: carga corto, empuja derecho, frena en seco y la baja. Lo escrito va con el canto de su mano. */
  function empuja(c, t, dt, { w0, w1, g, s0, s1, cerca }) {
    const R = pl().R, h = hombro(mh), u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / (PREPARA * .8)), post = suave((t - c.t - c.dura - .16) / SUELTA), px = lim((s1[0] - s0[0]) / 60, -1, 1), py = lim((s1[1] - s0[1]) / 32, -1, 1), zo = lim(cerca / .5, -1, 1), lado = abs(px) > .3 ? px : 0;
    // De lado, el brazo barre; hacia arriba o abajo, sube o baja; si acerca, la trae hacia ella, y si aleja, la empuja.
    const q = hacia(h, 4 - 10 * (1 - abs(lado)), 34 * lado * (e - .5) * 2, 2 + 26 * py * (e - .5) * 2 + 6 * sin(PI * e), mez(.2, zo > .15 && !lado ? .285 - .1 * e : .185 + .1 * e, pre)), o = lleva(mh, q, dt, E.w, E.z); actor.toca(mh, o.p, 0, .26);
    const plana = abs(px) <= abs(py), zd = zona(c.de, vista()), s = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), g[0], plana ? (py > 0 ? zd[1] - 2 : zd[3] + 2) : g[1]), en = [lim(s[0], R[0] + 5, R[2] - 5), lim(s[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: plana ? 2 : 1, zoom: cerca }; return { m: [px, py], e, pre, post, av: e - .5, palma: 1, freno: sin(PI * lim((t - c.t - c.dura * .8) / .4, 0, 1)) };
  }
  /** Como quien pasa una página: el ala sube, viaja por arriba y baja del otro lado, sin apuro. */
  function hojea(c, t, dt, { w0, w1, g, s0, s1, cerca }) {
    const R = pl().R, h = hombro(mh), u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / PREPARA), post = suave((t - c.t - c.dura) / (SUELTA * 1.4)), px = lim((s1[0] - s0[0]) / 60, -1, 1), s = px > .2 || abs(px) <= .2 && cerca > 0 ? 1 : -1, k = vista() === 'cel' ? .55 : 1;
    const q = E.compas ? radio(h, s > 0 ? mez(128, 18, e) : mez(18, 128, e), mez(.2, .27, pre)) : hacia(h, 14, 34 * k * s * (e - .5) * 2, 0 + 40 * sin(PI * e) - 6 * post, mez(.2, .265, pre)), o = lleva(mh, q, dt, E.w, E.z); actor.toca(mh, o.p, 0, .4);
    const z = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(z[0], R[0] + 5, R[2] - 5), lim(z[1], R[1] + 5, R[3] - 5)]; util.D = { m: mh, T: mundo(en[0], en[1], .02), s: en, aire: 0, k: pre * (1 - post), palma: 1, zoom: cerca }; return { m: [s, 0], e, pre, post, av: e - .5, hoja: 1 };
  }
  /** El brazo como un radio: la mano queda en el ángulo a, visto de frente. Lo que cruza por delante va más corto, para no taparse la cara. */
  const radio = (h, a, r) => { if (mh === 'I') a = 180 - a; const c = cos(a * PI / 180), s = sin(a * PI / 180), x = c > 0 ? c : .42 * c, n = hypot(x, s, .42), f = mh === 'I' ? -1 : 1; return [h[0] + f * (r * x / n + (s < 0 ? -.05 * s : 0)), h[1] + r * s / n + (c < 0 ? .07 * c * (1 - abs(s)) : 0), h[2] + r * .42 / n]; };
  /** Gira algo de lejos: la mano da la vuelta con ello alrededor de su centro. */
  function rota(p, w, dt) {
    const s = enTabla(w, p.x, p.y), o = enTabla(w, ...p.gira), h = hombro(mh), k = vista() === 'cel' ? .6 : 1, g = p.desde === undefined ? 200 + p.vuelta * p.u : p.desde + p.vuelta * p.u, A = g * PI / 180, q = lleva(mh, E.compas ? radio(h, g, .27) : hacia(h, 16, 24 * k * cos(A), 14 + 24 * sin(A), .25), dt, 20, .8); actor.toca(mh, q.p, 0, .3);
    util.D = { m: mh, T: mundo(s[0], s[1], .02), O: mundo(o[0], o[1], .02), s, aire: 0, k: 1, limpia: 0, gira: p.u, vuelta: p.vuelta }; return { c: cos(A), s: sin(A) };
  }
  /** Traslada con las dos manos, parejas, sin soltar lo que hay entre ellas. */
  function traslada(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), s = enTabla(w, p.x, p.y), R = pl().R, a = (s[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (s[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, hy = (hombro('I')[1] + hombro('D')[1]) / 2, x = .05 + .07 * lim(a, -1, 1), y = hy - .03 + .07 * lim(b, -1, 1);
    for (const [q, d] of [['I', -1], ['D', 1]]) { const X = x + d * .085, o = lleva(q, [l.x + X * C + .23 * S, y - d * .05, l.z - X * S + .23 * C], dt, 18, .75); actor.toca(q, o.p, 0, .3); }
    util.P = { mano: 1, T: mundo(s[0], s[1], .02), k: suave(p.u * 6), varias: [{ m: 'I', T: mundo(s[0] - 5, s[1] + 3, .02) }, { m: 'D', T: mundo(s[0] + 5, s[1] - 3, .02) }] }; return { a, b };
  }
  /** Proyecta: las manos salen juntas del punto y se separan en escuadra, una de costado y la otra derecho hacia abajo (o hacia arriba, si el punto está debajo del eje). */
  function proyecta(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = quieto() ? 1 : p.v, c = suave((v - .25) / .55), a = enTabla(w, p.x, p.y), x = enTabla(w, ...p.proy[0]), y = enTabla(w, ...p.proy[1]), sx = y[0] < a[0] ? -1 : 1, sy = x[1] < a[1] ? -1 : 1, hy = (hombro('I')[1] + hombro('D')[1]) / 2, lado = sx < 0 ? 'I' : 'D';
    for (const q of ['I', 'D']) { const d = q === 'I' ? -1 : 1, X = .055 + d * .05 + (q === lado ? sx * .14 * c : 0), Y = hy + .01 - sy * .06 + (q === lado ? 0 : sy * .17 * c), o = lleva(q, [l.x + X * C + .24 * S, Y, l.z - X * S + .24 * C], dt, 18, .8); actor.toca(q, o.p, 0, .28); }
    util.P = { mano: 1, T: mundo(a[0], a[1], .02), X: mundo(x[0], x[1], .02), Y: mundo(y[0], y[1], .02), c, k: suave(v * 6) }; return { c, lado, sy };
  }
  /** Encuadra: las manos salen juntas y se abren hacia dos esquinas, arriba a un lado y abajo al otro. */
  function encuadra(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = quieto() ? 1 : p.v, c = suave((v - .3) / .5), s = enTabla(w, p.x, p.y), hy = (hombro('I')[1] + hombro('D')[1]) / 2;
    for (const [q, d] of [['I', -1], ['D', 1]]) { const X = .02 + d * mez(.045, .16, c), Y = hy - .01 - d * mez(.01, .085, c), o = lleva(q, [l.x + X * C + .235 * S, Y, l.z - X * S + .235 * C], dt, 20, .9); actor.toca(q, o.p, 0, .28); }
    util.P = { mano: 1, T: mundo(s[0], s[1], .02), k: suave(v * 6) * (1 - .6 * c) }; return { c };
  }
  /** Elige: un camino en cada palma, hacia arriba. Los sopesa, y el que se descarta se va hacia abajo y afuera con la mano dada vuelta. */
  function elige(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = quieto() ? 1 : p.v, q = p.elige, a = enTabla(w, ...q.a), b = enTabla(w, ...q.b), hy = (hombro('I')[1] + hombro('D')[1]) / 2, bota = q.fuera ? suave((v - .52) / .26) : 0, pesa = .028 * sin(PI * 2 * lim((v - .16) / .4, 0, 1)), malo = q.fuera === 'a' ? 'I' : 'D';
    for (const [m, d] of [['I', -1], ['D', 1]]) { const es = q.fuera && m === malo, X = d * (.17 + (es ? .07 * bota : -.03 * bota)), Y = hy - .05 + d * pesa * (1 - bota) + (es ? -.15 : .035) * bota, o = lleva(m, [l.x + X * C + .2 * S, Y, l.z - X * S + .2 * C], dt, E.w + 4, .74); actor.toca(m, o.p, 0, .28); }
    util.P = { mano: 1, T: mundo(...(q.fuera ? q.fuera === 'a' ? a : b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), .02), A: mundo(a[0], a[1], .02), B: mundo(b[0], b[1], .02), fuera: q.fuera, bota, k: suave(v * 6) }; return { bota, malo, d: malo === 'I' ? -1 : 1, hay: !!q.fuera, pesa: pesa / .028 };
  }
  /** Cuenta con la mano: un golpecito por cada cosa. */
  function golpea(p, w, dt) {
    const s = enTabla(w, p.x, p.y), T = mundo(s[0], s[1], .02), R = pl().R, h = hombro(mh), a = (s[0] - (R[0] + R[2]) / 2) / (R[2] - R[0]) * 2, b = (s[1] - (R[1] + R[3]) / 2) / (R[3] - R[1]) * 2, g = p.golpe >= 0 ? Math.exp(-5 * p.golpe) : 0;
    const o = lleva(mh, hacia(h, -4, (vista() === 'cel' ? 14 : 26) * lim(a, -1, 1) + 5 * (p.n % 2), 14 + 12 * lim(b, -1, 1) + (E.desliza ? 0 : 22 * p.aire - 9 * g), .25 + (E.desliza ? .02 : .03 * g)), dt, E.desliza ? 13 : 24, .85); actor.toca(mh, o.p, 0, .24); util.D = { m: mh, T, s, aire: p.aire, k: 1, golpe: p.golpe, n: p.n }; return { a, b, g: E.desliza ? .25 * g : g };
  }
  /** Acerca o aleja la pizarra con las dos manos: se abren para acercarla y se juntan para alejarla, cada quien a su manera. */
  function estira(c, t, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), v = vista(), R = pl().R, w0 = ventana(c.de, v), w1 = ventana(c.a, v), z = zona(c.a, v), g = [(z[0] + z[2]) / 2, (z[1] + z[3]) / 2], cerca = Math.log((w0[2] - w0[0]) / (w1[2] - w1[0])), u = quieto() ? 1 : lim((t - c.t) / c.dura, 0, 1), e = corre(u), pre = suave((t - c.t + PREPARA) / PREPARA), post = suave((t - c.t - c.dura) / SUELTA);
    const a = cerca > 0 ? e : 1 - e, hy = (hombro('I')[1] + hombro('D')[1]) / 2, tam = E.seco ? .11 : E.palma ? .14 : .165, alto = E.onda ? .05 * sin(2 * PI * e) : E.quiebra ? .05 * sin(3 * PI * e) : E.hoja ? .07 * sin(PI * e) : 0;
    for (const [q, d] of [['I', -1], ['D', 1]]) { const X = -.02 + d * mez(.055, tam, a), Y = hy - .02 + .03 * a + (E.hoja ? alto : d * alto), o = lleva(q, [l.x + X * C + .24 * S, Y, l.z - X * S + .24 * C], dt, E.w + 2, E.z); actor.toca(q, o.p, 0, .28); }
    const s = enTabla(rumbo(def, w0, w1, quieto() ? 1 : e, u), ...g), en = [lim(s[0], R[0] + 5, R[2] - 5), lim(s[1], R[1] + 5, R[3] - 5)], k = pre * (1 - post); util.D = { m: 'ID', T: mundo(en[0], en[1], .02), s: en, aire: 0, k, limpia: 0, zoom: cerca, varias: ['I', 'D'].map((m, i) => ({ m, T: mundo(lim(en[0] + (i ? 1 : -1) * mez(7, 20, a), R[0] + 2, R[2] - 2), en[1], .02) })) }; return { dos: 1, a, k, e };
  }
  /** Señala o lleva de una a cuatro cosas a la vez: cada una con la mano que le queda más cerca. */
  function varias(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), S = sin(l.g), T = p.varias.map(q => { const s = enTabla(w, ...q); return mundo(s[0], s[1], .02); }), H = actor.info.hombro, r = reparte(T.map(q => [(q[0] - l.x) * C - (q[2] - l.z) * S, q[1], 0]), { I: H.I, D: H.D }, ant); ant = r.r;
    for (const m of ['I', 'D']) if (r.b[m]) { const [x, y, z] = r.b[m], o = lleva(m, [l.x + x * C + z * S, y, l.z - x * S + z * C], dt, E.w + 4, E.z); actor.toca(m, o.p, 0, .28); } else actor.toca(m, null, 0, .3);
    const k = 1 - p.aire; util.D = { m: ['I', 'D'].filter(m => r.b[m]).join(''), T: mundo(...enTabla(w, p.x, p.y), .02), aire: p.aire, k, limpia: 0, varias: T.map((q, i) => ({ m: r.r[i], T: q })) }; return { gira: r.gira, dos: r.b.I && r.b.D };
  }
  /** Enfrenta las palmas: una por cada lado. Si pesan igual quedan a la misma altura y se juntan; si no, una baja y la otra sube, como una balanza. */
  function palmas(p, w, dt) {
    const l = actor.lugar, C = cos(l.g), s = sin(l.g), hy = (hombro('I')[1] + hombro('D')[1]) / 2, v = quieto() ? 1 : p.v, k = suave((v - .3) / .25), j = p.dif ? 0 : suave((v - .62) / .16), en = (x, y, z) => [l.x + x * C + z * s, y, l.z - x * s + z * C], A = mez(.2, .06, j);
    for (const [q, d] of [['I', -1], ['D', 1]]) { const y = hy - .03 + .055 * k * p.dif * d, o = lleva(q, en(d * A, y, .235), dt, E.mece ? 12 : 20, .85); actor.toca(q, o.p, 0, .28); }
    const a = enTabla(w, ...p.a), b = enTabla(w, ...p.b); util.P = { a: mundo(a[0], a[1], .03), b: mundo(b[0], b[1], .03), dif: p.dif, k: suave(v / .2), baja: k, junta: j }; return { k, j };
  }
  /** En qué ratos trabaja mirando la pizarra. Si la pausa es corta no se da vuelta. */
  const ratos = p => { const l = [...p.l.filter(r => r.util !== 'palmas').map(r => [r.t0 - .5, r.t1 + .45]), ...p.cam.map(c => [c.t - PREPARA, c.t + c.dura + .3])].sort((a, b) => a[0] - b[0]), r = []; for (const q of l) { const u = r[r.length - 1]; if (u && q[0] - u[1] < 1.7) u[1] = max(u[1], q[1]); else r.push(q.slice()); } return r; };
  function empieza(plan) {
    P = plan; kg = 0; antes = 0; const f = P.f, c = Guion.CARAS[f.cara] || Guion.CARAS.calma; actor.expresion(c[0]); turnos = ratos(P); if (E.firme && turnos.length) { const u = turnos[turnos.length - 1]; if (abs(actor.lugar.g - TABLA) < .2 && turnos[0][0] < 1.8) turnos[0][0] = -1; if (P.dur - u[1] < 1.6) u[1] = 1e9; } caras = P.l.filter(r => r.util === 'palmas').map(r => [r.t0 - .6, r.t1 + .3]);
    const libre = (t, h) => !turnos.some(r => t < r[1] + .2 && t + h > r[0] - .3); fijo = false; actor.soltar(); cola = f.boca ? Guion.plan(f, []).filter(a => a.haz === 'gesto' && libre(a.t, 1.2)) : []; if (!f.mudo) mira('alumno');
  }
  const baja = l => { actor.toca(l, null, 0, .4); util[l] = null; if (manos[l]) manos[l].v = [0, 0, 0]; if (l === 'I') lento = null; };
  /** Termina de mover. Si esa mano ya se puso a escribir, no se la quita. */
  const termina = () => { const m = util.D.m; util.D = null; pasa = null; ant = []; for (const l of m) if (!(l === 'I' && util.I)) { actor.toca(l, null, 0, .4); if (manos[l]) manos[l].v = [0, 0, 0]; } };
  return {
    magia: true, get S() { return S; }, set S(v) { S = v; }, get x() { return lejos ? pl().lejos : pl().cerca; }, get plan() { return P; }, get util() { return util; }, get lado() { return 'I'; },
    frase(f, acciones, S0) { if (S0) S = S0; empieza(Viva.planear(def, S, f, acciones, { vista: vista() })); return P; },
    en(t) {
      if (!P) return { S, activa: null, punta: null }; const q = quieto(), dt = lim(actor.reloj - reloj, 0, .06); reloj = actor.reloj; if (t < antes - .25) { kg = 0; suelta(); } antes = t;
      const e = Viva.en(P, t, q), v = vista(), w = cuadro(P, t, v, q); S = e.S; let p = e.punta; if (q && t > P.fin + .3) p = null; const ac = e.activa; if (ac && ac.haz === 'corre' && ac.a.agarra) { const z = ac.a.agarra(e.S.V); p = e.u < .7 ? { x: z[0], y: z[1], aire: lim((e.u - .45) / .25, 0, 1), util: 'mano' } : null; }      // lo empuja y lo suelta
       const c = P.cam.find(c => t >= c.t - PREPARA && t < c.t + c.dura + SUELTA), trabaja = turnos.some(r => t >= r[0] && t < r[1]) && !caras.some(r => t >= r[0] && t < r[1]);
      { const u = P.cam.filter(c => t >= c.t - .1).pop(), z = zona(u ? u.a : P.S0.c, v); lejos = z[2] - z[0] > 200; } pisa(trabaja ? TABLA : PUBLICO, q);
      let I = null, D = null, J = null, N = null, F = null, Z = null, U = null; if (p && p.util === 'palmas' && !p.a) p = null; if (p && (p.util === 'palmas' || p.dos || p.proy || p.marco || p.elige)) { suelta(); util.I = util.D = null; mh = 'D'; F = p.proy ? proyecta(p, w, dt) : p.marco ? encuadra(p, w, dt) : p.elige ? elige(p, w, dt) : p.dos ? traslada(p, w, dt) : palmas(p, w, dt); } else if (util.P) { util.P = null; baja('I'); baja('D'); }
      const cm = c && conCual(c), cw = c && [ventana(c.de, v), ventana(c.a, v)], zoom = c && cm === 'I' && abs(Math.log((cw[0][2] - cw[0][0]) / (cw[1][2] - cw[1][0]))) > .28; if (p && p.util === 'plumon' && cm === 'I' && t < c.t + c.dura && !(e.activa && e.activa.util === 'plumon')) { const s = P.l[e.k + 1]; if (!s || t < s.t0 - .12) p = null; }      // pasa de mover a escribir de un solo gesto
      if (F) { /* las dos manos están ocupadas */ } else if (p && p.util === 'plumon') { suelta(); if (util.D && util.D.m.includes('I')) { util.I = { T: util.D.T }; termina(); } I = escribe(p, w, dt); } else if (util.I) baja('I');
      const mano = m => { if (util.D && util.D.m !== m) termina(); mh = m; suelta(); };
      if (F) { /* nada más */ } else if (p && p.varias) { suelta(); if (util.D && !util.D.varias) termina(); U = varias(p, w, dt); } else if (p && p.golpe !== undefined) { mano('I'); N = golpea(p, w, dt); } else if (p && p.gira) { mano('I'); Z = rota(p, w, dt); } else if (p && p.util !== 'plumon') { mano('I'); D = mueve(p, w, dt); } else if (c && !(I && cm === 'I')) { if (zoom && !I) { suelta(); if (util.D && util.D.m !== 'ID') termina(); U = estira(c, t, dt); } else { mano(cm); J = jala(c, t, dt); } } else if (util.D) termina();
      // El cuerpo acompaña a la mano: se inclina hacia lo que escribe, y para jalar carga el peso y lo pasa de una pierna a la otra.
      const o = {}, mas = (k, x) => { if (mh === 'I' && !I && !F && /^[rfde]D$/.test(k)) { if (k[0] === 'r') x = -x; k = k[0] + 'I'; } o[k] = (o[k] || 0) + x; }; if (U) { const g = U.gira || 0; if (U.dos) { o.rI = -40; o.rD = 40; } o.pg = 10 * g; o.cg = 6 * g; o.pi = 1.5; if (U.e !== undefined) { o.est = .014 * sin(PI * U.e); if (E.mece) o.pl = 5 * sin(2 * PI * U.e); } } if (I) { mas('cx', -.014); mas('pg', -7 + 4 * I.a); mas('pi', 1.5 - 2.5 * I.b); mas('pl', 2 * I.b); mas('hl', -3); mas('fI', lim(-(I.v[0] + I.v[1]) * 26, -22, 22)); mas('eI', 14); }
      if (D) { mas('cx', .012 * D.a); mas('pg', 7 * D.a); mas('pi', 1 - 3 * D.b); mas('pl', -3 * D.a); mas('fD', lim((D.v[0] - D.v[1]) * 24, -26, 26)); mas('eD', 12); if (E.abierta) mas('rD', 60); }
      if (N) { mas('pg', 5 * N.a); mas('hi', 5 * N.g); mas('pi', 1.5 * N.g); mas('rD', 40); mas('dD', .8); } if (Z) { mas('rD', 50); mas('pg', 5 * Z.c); mas('pl', -3 * Z.c); mas('cx', .012 * Z.c); mas('hl', 3 * Z.c); if (E.orejas) { mas('oIr', 12 - 16 * Z.c); mas('oDr', 12 + 16 * Z.c); } mas('fD', 18 * Z.s); mas('qg', -14 * Z.c); } if (F && p.marco) { mas('rI', -60); mas('rD', 120); mas('fI', 25 * F.c); mas('fD', -20 * F.c); mas('hi', 3 * F.c); mas('hl', 6 * F.c); } else if (F && p.elige) { const d = F.d * F.bota; mas('rI', F.malo === 'I' && F.hay ? 88 - 170 * F.bota : 88); mas('rD', F.malo === 'D' && F.hay ? -88 + 170 * F.bota : -88); mas('cx', -.022 * d); mas('pl', 5 * d + 4 * F.pesa * (1 - F.bota)); mas('cl', -3 * d); mas('pg', 9 * d); mas('hg', 5 * d); mas('hl', -5 * d); mas('qg', 18 * d); mas('est', .02 * sin(PI * F.bota)); } else if (F && p.proy) { const s = F.lado === 'I' ? 1 : -1, o = F.lado, q = o === 'I' ? 'D' : 'I'; mas('r' + o, -s * 8); mas('f' + o, -10 * F.c); mas('r' + q, s * 75); mas('pg', -5 * F.c * s); mas('hl', 4 * s * F.c); if (E.orejas) { mas('o' + o + 'r', 62 * F.c); mas('o' + q + 'r', -8 * F.c); mas('op', -6 * F.c); } } else if (F && p.dos) { mas('rI', -70); mas('rD', 70); mas('pg', 9 * F.a); mas('cx', .016 * F.a); mas('est', .014 * F.b); mas('qg', -12 * F.a); } else if (F) { mas('rI', -80); mas('rD', 80); mas('hi', 3 * F.j); mas('pi', 2); }
      if (J && J.palma) { const k = J.pre * (1 - J.post), s = J.m[0] >= 0 ? 1 : -1; mas('pg', s * 9 * J.av * k); mas('cx', s * .012 * J.av * k); mas('rD', 78 * k); mas('fD', -26 * k); mas('eD', 10 * k); mas('hi', 4 * J.freno); mas('pi', 2 * k); }
      else if (J && J.hoja) { const k = J.pre * (1 - J.post), s = J.m[0]; mas('pg', s * 8 * J.av * k); if (E.orejas) { mas('oIr', (10 - 26 * s * J.av) * k); mas('oDr', (10 + 26 * s * J.av) * k); mas('oIa', -8 * k); mas('oDa', -8 * k); } mas('hl', -6 * k); mas('hi', -4 * sin(PI * J.e) * k); mas('rD', (40 - 80 * s * J.av) * k); mas('fD', -14 * k); }
      else if (J && J.seco) { const k = J.pre * (1 - J.post), s = J.m[0]; mas('rD', (30 + 90 * s * J.av) * k); mas('fD', -30 * s * J.av * k); mas('eD', 12 * k); mas('pg', s * 4 * J.av * k); mas('hl', 7 * s * J.av * k); mas('hz', .012 * k); }
      else if (J) { const B = E.brio || 1, k = J.pre * (1 - J.post) * B, s = (J.m[0] >= 0 ? 1 : -1); if (E.mece) { mas('cx', s * .03 * J.av * k); mas('cl', s * 7 * J.av * k); mas('pl', -s * 9 * J.av * k); mas('hl', -s * 5 * J.av * k); } mas('cx', s * .034 * J.av * k); mas('cg', s * 7 * J.av * k); mas('pg', s * (E.mece ? 9 : 19) * J.av * k); mas('pl', -s * 4 * J.av * k); mas('cy', -.012 * k * sin(PI * J.e)); mas('pi', (2 - 5 * J.m[1] * J.av) * k); mas('est', .016 * k * sin(PI * J.e)); if (J.brinco) { mas('cy', .02 * k * J.brinco); mas('hl', -s * 7 * J.av * k); mas('hg', s * 6 * J.av * k); } mas('eD', 18 * k); mas('qg', -s * 16 * J.av * k); }
      actor.postura(I || D || J || N || F || Z || U ? o : null);
      const libre = !p && !c, quien = (e.activa || e.hecha || { a: {} }).a.mira; if (F && !p.dos && !p.proy && !p.marco && !p.elige) mira('alumno'); else if (F) mira('punta', util.P.T); else if (libre || quien === 'alumno') { const s = P.l[e.k + 1]; if (trabaja && s && s.t0 - t < .7) { const b = s.punta(0); if (b) { const u = enTabla(w, b.x, b.y); mira('punta', mundo(u[0], u[1], .1)); } } else mira('alumno'); } else mira('punta', ((J || U) && !p ? util.D : util.I || util.D).T);
      while (kg < cola.length && cola[kg].t <= t) { const a = cola[kg++]; if (t - a.t > .6 || p || c || q && !a.sostiene) continue; fijo = !!a.sostiene; actor.gesto(a.gesto === 'enmarca' ? 'abre' : a.gesto, { sostiene: a.sostiene, lado: 'D' }); }
      actor.hablar(P.f.boca && t < P.f.dur ? +(P.f.boca[Math.floor((t + .04) / .04)] || 0) : P.f.boca ? 0 : null); return e;
    },
    calla() { actor.hablar(null); }, prepara() {},
    termina() { if (P) S = P.S1; if (util.D) termina(); baja('I'); baja('D'); actor.postura(null); actor.hablar(null); },
    espera(cara) { this.termina(); actor.expresion((Guion.CARAS[cara || 'escucha'] || ['E1'])[0]); P = null; mira('alumno'); pisa(PUBLICO, quieto()); if (!fijo) { fijo = true; actor.gesto('espera', { sostiene: true, lado: 'D' }); } },
    cara(c, gesto) { this.termina(); P = null; suelta(); actor.expresion((Guion.CARAS[c] || Guion.CARAS.calma)[0]); mira('alumno'); pisa(PUBLICO, quieto()); if (gesto) actor.gesto(gesto, { lado: 'D' }); },
    ponte(x, h, ya) { pisa(PUBLICO, ya); }, mira,
  };
}
return { PLANO, ESTILOS, diestra, guarda, ventana, entre, cuadro, dentro, luz, enTabla, zona, director, brazo, reparte, camino };
});

})();
// app/pizarra/kit.js
;(function () {
/* Lo que comparten las lecciones de la pizarra viva (docs/pizarra-viva.md): formas, textos, recortes de papel y las acciones de Tilo. Aquí solo hay datos y geometría. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../nucleo/letra-de-mano.js') : root.LetraDeMano, n ? require('../../nucleo/pizarra-viva.js') : root.PizarraViva); if (n) module.exports = api; else root.KitPizarra = api; })(typeof self !== 'undefined' ? self : this, function (Letra, Pizarra) {
'use strict';
const suma = (p, dx, dy) => [p[0] + dx, p[1] + dy], r1 = x => Math.round(x * 10) / 10;
const flecha = (p, dx, dy, pu = 4.2) => { const l = Math.hypot(dx, dy); if (l < 1.5) return [[p, suma(p, dx || .01, dy)]]; const u = [dx / l, dy / l], q = suma(p, dx, dy), k = Math.min(pu, l * .6), a = s => [q[0] - u[0] * k - s * u[1] * k * .62, q[1] - u[1] * k + s * u[0] * k * .62]; return [[p, q], [a(1), q, a(-1)]]; };
const rayitas = (a, b, k = 7) => { const r = []; for (let i = 0; i < k; i++) r.push([[a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k], [a[0] + (b[0] - a[0]) * (i + .5) / k, a[1] + (b[1] - a[1]) * (i + .5) / k]]); return r; };
const cortes = (a, b, k, w = 2.6) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), r = []; for (let i = 1; i < k; i++) { const q = [a[0] + d[0] * i / k, a[1] + d[1] * i / k]; r.push([[q[0] - d[1] / l * w, q[1] + d[0] / l * w], [q[0] + d[1] / l * w, q[1] - d[0] / l * w]]); } return r; };
const arco = (c, r, a, b, k = 12) => [Array.from({ length: k + 1 }, (_, i) => { const g = (a + (b - a) * i / k) * Math.PI / 180; return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]; })];
/** Una medida: la línea con sus dos topes. */
const cota = (x0, x1, y, w = 2) => [[[x0, y], [x1, y]], [[x0, y - w], [x0, y + w]], [[x1, y - w], [x1, y + w]]];
// Cada idea lleva su color en la flecha, en la palabra y en la cuenta: '[o:50 N] × 3 m'.
const texto = (t, x, y, tinta, alto = 6, mas) => { const c = typeof t === 'string' ? Pizarra.conTinta(t) : { t, tintas: [] }; return Object.assign({ tipo: 'texto', t: c.t, x, y, tinta, alto }, c.tintas.some(Boolean) ? { tintas: c.tintas } : {}, mas); };
const trazo = (de, tinta, g, mas) => Object.assign({ tipo: 'trazo', de, tinta, g }, mas), letras = (t, alto) => { const r = Letra.escribe(t, { alto }); return { l: r.trazos, ancho: r.ancho }; }, ancho = (t, alto) => Letra.escribe(Pizarra.conTinta(t).t, { alto }).ancho + .32 * alto + .6;
/** Un renglón que se escribe en varias partes, al ritmo de la voz: partes('r', '3 ÷ 5 = 0,6', [3, 7], …) → { r_0, r_1 } */
const partes = (id, t, cortes, x, y, tinta, alto, mas) => { const n = Pizarra.conTinta(t).tintas.length, c = [0, ...cortes, n], r = {}; for (let i = 0; i + 1 < c.length; i++) r[`${id}_${i}`] = texto(t, x, y, tinta, alto, Object.assign({ letras: [c[i], c[i + 1]] }, mas)); return r; };
/** El resaltador: una franja clara detrás de lo escrito. Va primero en la lista de piezas, para quedar debajo. */
const franja = (P, k, a, b, tinta) => { const p = Object.assign({}, P[k]); if (a !== undefined) { p.letras = [a, b]; p._l = undefined; } const c = Pizarra.cajaDe({ piezas: { q: p } }, 'q', {}); return trazo([[[c[0] - 1, (c[1] + c[3]) / 2], [c[2] + 1, (c[1] + c[3]) / 2]]], tinta || (p.tinta === 't' ? 'o' : p.tinta), c[3] - c[1] + 2.6, { velo: .24 }); };

// ---------- Recortes de papel, en centímetros y con la y hacia abajo desde su base ----------
const T = 'var(--trazo)', p = (d, f, w = .55, m = '') => `<path d="${d}" fill="${f}" stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${m}/>`;
const via = (l, c, w) => `<path d="M${l.map(q => q.map(r1).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const codo = (a, b, l, s) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.hypot(dx, dy) || 1, D = Math.min(2 * l - .01, k), h = Math.sqrt(l * l - D * D / 4); return [a[0] + dx / 2 - s * h * dy / k, a[1] + dy / 2 + s * h * dx / k]; };
/** Una persona de perfil, mirando a la derecha, de 78 unidades de alto. o: { inc, m1, m2, ropa, ropa2, gorra | sombrero, mandil, trenza, feliz } */
function gente(o) {
  const inc = o.inc || 1, cad = [0, -33], hom = [3 + inc, -55], cab = [6 + inc * 1.35, -68.5], P = 'var(--piel)', c0 = cab[0], c1 = cab[1], h0 = hom[0], h1 = hom[1];
  const pierna = (b, c) => { const a = [b, -3]; return via([cad, codo(cad, a, 16.5, -1), a], c, 7.5) + `<path d="M${b - 4} 0q0 -5 5 -5q7 1 8 5z" fill="var(--zapato)"/>`; }, brazo = (m, c, w) => via([hom, codo(hom, m, 14.5, 1), m], c, w) + `<circle cx="${m[0]}" cy="${m[1]}" r="3.4" fill="${P}"/>`;
  let s = brazo(o.m2, o.ropa2, 6) + pierna(-5, 'var(--pant2)') + pierna(5, 'var(--pant)') + p(`M${h0 - 8} ${h1 - 1}Q${h0} ${h1 - 6} ${h0 + 7} ${h1}L8 -30Q0 -27 -8 -30Z`, o.ropa, 1.5);
  if (o.mandil) s += p(`M${h0 + 1} ${h1 + 5}L${h0 + 7} ${h1 + 5}L9 -20Q4 -18 -2 -20L-3 -38Z`, o.mandil, 1.2); if (o.trenza) s += via([[c0 - 7, c1 + 1], [c0 - 11, c1 + 9], [c0 - 11, c1 + 19]], 'var(--pelo)', 4.5);
  s += `<path d="M${h0 + 1} ${h1}L${c0 - 1} ${c1 + 6}" stroke="${P}" stroke-width="6"/><circle cx="${c0}" cy="${c1}" r="8.6" fill="${P}" stroke="${T}" stroke-width="1.3"/><path d="M${c0 - 8.6} ${c1 + 1}A8.6 8.6 0 0 1 ${c0 + 6} ${c1 - 6}Q${c0 - 2} ${c1 - 4} ${c0 - 4} ${c1 + 3}Z" fill="var(--pelo)"/>`;
  s += o.sombrero ? `<path d="M${c0 - 13} ${c1 - 5.5}q13 -4.5 26 0" stroke="${o.sombrero}" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="M${c0 - 7} ${c1 - 6.5}q0 -9 7 -9t7 9z" fill="${o.sombrero}"/>` : p(`M${c0 - 8.5} ${c1 - 3}a8.7 8.7 0 0 1 17 -1h5q1 2 -1 2.5z`, o.gorra, 1);
  const x = c0 + 4.6, y = c1 - .3; s += `<ellipse cx="${x}" cy="${y}" rx="1.05" ry="1.45" fill="${T}"/>` + via([[x - 2, y - 3.3], [x + 1.6, y - 3.5]], T, .9) + `<path d="M${x - 1.2} ${y + 4.5}q1.6 ${.6 + 1.7 * (o.feliz || .4)} 3.2 -.2" fill="none" stroke="${T}" stroke-width="1.1" stroke-linecap="round"/>`; return s + brazo(o.m1, o.ropa, 6.6);
}

// ---------- Las acciones. `en` y `hasta` son palabras que dice; si no van, sigue apenas termina lo anterior ----------
const ESCRIBE = (que, en, hasta, mas) => Object.assign({ haz: 'escribe', que }, en === undefined ? {} : { en }, hasta ? { hasta } : {}, mas), DIBUJA = (que, en, hasta, mas) => Object.assign(ESCRIBE(que, en, hasta, mas), { haz: 'dibuja' }), SIEMBRA = (que, en, hasta, mas) => Object.assign(ESCRIBE(que, en, hasta, mas), { haz: 'siembra' });
const BORRA = (que, en, mas) => Object.assign({ haz: 'borra', que }, en === undefined ? {} : { en }, mas), RESALTA = (que, en, mas) => Object.assign({ haz: 'resalta', que }, en === undefined ? {} : { en }, mas), TOCA = (q, en, dura, mas) => Object.assign({ haz: 'toca', p: q, en, dura }, mas);
const RECORRE = (camino, en, hasta) => Object.assign({ haz: 'recorre', camino }, en === undefined ? {} : { en }, hasta ? { hasta } : {}), MUEVE = (V, agarra, en, dura, mas) => Object.assign({ haz: 'mueve', V, agarra }, en === undefined ? {} : { en }, dura ? { dura } : {}, mas), CAMARA = (a, en, dura) => Object.assign({ haz: 'camara', a }, en === undefined ? {} : { en }, dura ? { dura } : {});
// Con la mano: contar de a uno, comparar dos lados, tender un arco de una idea a otra, girar algo sobre un centro.
const CUENTA = (que, va, p, en, mas) => Object.assign({ haz: 'cuenta', que, va, p }, en === undefined ? {} : { en }, mas), ENFRENTA = (a, b, dif, en, mas) => Object.assign({ haz: 'enfrenta', a, b, dif }, en === undefined ? {} : { en }, mas), ENLAZA = (que, en, hasta, mas) => Object.assign(ESCRIBE(que, en, hasta, mas), { haz: 'enlaza' }), GIRA = (V, centro, agarra, en, dura, mas) => MUEVE(V, agarra, en, dura, Object.assign({ gira: centro }, mas)), PROYECTA = (que, p, x, y, en, mas) => Object.assign({ haz: 'proyecta', que, p, x, y }, en === undefined ? {} : { en }, mas), ENCUADRA = (que, p, en, mas) => Object.assign({ haz: 'encuadra', que, p }, en === undefined ? {} : { en }, mas), ELIGE = (a, b, fuera, que, en, mas) => Object.assign({ haz: 'elige', a, b }, fuera ? { fuera } : {}, que ? { que: [].concat(que) } : {}, en === undefined ? {} : { en }, mas);
/** Señala de una a cuatro cosas a la vez, para comparar: SENALA([[x, y], …], 'palabra'). En MUEVE, `con: V => [[x, y], …]` dice qué más lleva la otra mano. */
const SENALA = (p, en, dura, mas) => Object.assign({ haz: 'senala', p }, en === undefined ? {} : { en }, dura ? { dura } : {}, mas);
const NS = ['ns', 'No sé'];
return { suma, flecha, rayitas, cortes, arco, cota, texto, trazo, letras, ancho, partes, franja, T, p, via, gente, ESCRIBE, DIBUJA, SIEMBRA, BORRA, RESALTA, TOCA, RECORRE, MUEVE, CAMARA, CUENTA, ENFRENTA, ENLAZA, GIRA, PROYECTA, ENCUADRA, ELIGE, SENALA, NS };
});

})();
// app/pizarra/sin-voz.js
;(function () {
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

})();
// herramientas/teoria-mundos/viaje.js
;(function () {
/* El guion de un mundo: qué cambia en cada frase y cuándo. Sin DOM ni dibujo. El estado es una lista de números y nombres, y sale entero
   de (frase, segundo): por eso se puede pausar, repetir una frase o saltar sin que nada quede a medias.
     Viaje.planear(S, frase, acciones) → plan { l, dur, S0, S1 }      Viaje.en(plan, t) → { S, hecho }
   Una acción: { en, dura, pon: { variable: valor }, lineal }   y, aparte de `pon`, los tres traslados: `camara`, `tilo` y `mundo` (a dónde va).
     en: segundo, palabra que se dice en la frase («metros», «metros#2») o nada (apenas acaba la anterior); `mas` suma segundos.
     gesto, lado, cara, mira, senala: qué hace Tilo desde ese momento.
     hasta: la palabra en que termina, en vez de `dura`. curva: cómo avanza, de 0 a 1 (por ejemplo, un frenado).
   Los números van de donde estaban al valor pedido; los nombres y sí/no cambian al empezar. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Viaje = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = u => u * u * u * (u * (6 * u - 15) + 10), limpia = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const TRASLADO = ['camara', 'tilo', 'mundo'], DURA = { camara: 1.4, tilo: 1.1, mundo: 1.6 }, HACE = ['gesto', 'lado', 'cara', 'mira', 'senala'];
function cuando(f, en, antes, final) {
  if (en === undefined) return antes; if (typeof en === 'number') return en; if (en === 'fin') return f.dur;
  const [w, n] = en.split('#'), l = (f.palabras || []).filter(p => limpia(p[0]) === limpia(w)), p = l[(+n || 1) - 1]; if (!p) throw new Error(`${f.id}: no dice «${en}»`); return p[final ? 2 : 1];
}
function planear(S0, f, acciones) {
  let antes = 0, fin = 0; const l = (acciones || []).map(a => { const t0 = Math.max(0, cuando(f, a.en, antes) + (a.mas || 0)), tr = TRASLADO.find(k => a[k] !== undefined), d = a.hasta !== undefined ? Math.max(.1, cuando(f, a.hasta, antes, 1) - t0) : a.dura === undefined ? (tr ? DURA[tr] : a.pon ? .5 : 0) : a.dura; antes = t0 + d; fin = Math.max(fin, antes); return Object.assign({}, a, { t0, t1: t0 + d }); });
  const p = { f, l, S0, dur: Math.max(f.dur || 0, fin) }; p.S1 = en(p, p.dur + 1e-6).S; return p;
}
/** El estado en el segundo t. `hecho`: cuántas acciones de Tilo ya empezaron, para disparar cada gesto una sola vez. */
function en(p, t) {
  const S = Object.assign({}, p.S0); let hecho = 0;
  p.l.forEach((a, i) => { if (t < a.t0) return; const z = a.t1 > a.t0 ? lim((t - a.t0) / (a.t1 - a.t0), 0, 1) : 1, u = a.curva ? a.curva(z) : a.lineal ? z : suave(z);
    for (const [k, v] of Object.entries(a.pon || {})) S[k] = typeof v === 'number' && typeof S[k] === 'number' ? S[k] + (v - S[k]) * u : v;
    for (const k of TRASLADO) if (a[k] !== undefined) S[k] = a[k] === S[k].a ? S[k] : Object.assign({ de: S[k].a, a: a[k], u, modo: a.modo }, a.marco ? { marco: a.marco } : {});
    for (const k of HACE) if (a[k] !== undefined) { if (k === 'cara' || k === 'mira' || k === 'senala') S[k] = a[k]; hecho = i + 1; } });
  return { S, hecho };
}
const quieta = a => ({ de: a, a, u: 1 });
return { planear, en, quieta, suave };
});

})();
// herramientas/biologia/motor-osmosis.js
;(function () {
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

})();
// herramientas/biologia/guion-osmosis.js
;(function () {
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

})();
// herramientas/biologia/practica-osmosis.js
;(function () {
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

})();
// herramientas/biologia/leccion-osmosis.js
;(function () {
/* «La cebolla y la sal»: dos platos → la maqueta de la piel → dentro de una célula → la membrana → las manos del alumno → dos preguntas en la pizarra → un glóbulo rojo → de vuelta al plato.
   Los volúmenes salen de motor-osmosis.js; lo que se oye, de guion-osmosis.js. FORMA dice con qué se explica cada frase (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./guion-osmosis.js') : root.GuionOsmosis, n ? require('./motor-osmosis.js') : root.MotorOsmosis, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('../teoria-mundos/viaje.js') : root.Viaje, n ? require('./practica-osmosis.js') : root.PracticaOsmosis); if (n) module.exports = api; else root.LeccionOsmosis = api; })(typeof self !== 'undefined' ? self : this, function (GUION, M, Kit, V, PRACTICA) {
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
const suelto = [pon({ corre: 1 }, 'mirala', .3), senala('membrana', 'cruza'), suelta()], sueltoNs = [pon({ corre: 1 }, 'soltamos', .3), senala('membrana', 'cruza'), suelta()];
const adentro = [senala('conSal', 'dentro'), suelta()];
const HACE = {
  a1: [mira('alumno', 0), camara('abre', 0, .01), senala('conSal', 'cebolla'), suelta('nadie', 'abre')],
  a2: [camara('platos', 0, 1.4), mira('alumno', 0, 'saluda'), senala('conSal', 'aqui'), senala('sinSal', 'dos'), suelta()],
  a3: [senala('conSal', 'uno'), pon({ rSal: 1 }, 'sal', .3), senala('sinSal', 'otro'), pon({ rSin: 1 }, 'otro', .3), suelta('fin', 'ofrece')],
  '~sal': [camara('conSal', 0, .8), pon({ echa: 1 }, .5, 2.3, { lineal: 1 }), mira('conSal', 0)],
  a4: [camara('platos', 0, 1), pon({ min: 15 }, 0, 2.6), pon({ blanda: 1, charco: 1, disuelve: 1 }, .3, 3.4), mira('reloj', 0), pon({ rMin: 1 }, 1.4, .3), senala('sinSal', 'plato'), pon({ rMin: 0 }, 'casi', .3), camara('conSal', 'casi', 1.3), senala('conSal', 'cebolla'), senala('charco', 'charquito'), suelta()],
  a5: [mira('alumno', 0, 'duda')], qdentro: adentro, qsal: adentro, qaire: adentro, qns: adentro,
  a6: [camara('mesaFin', 0, 1.2), senala('conSal', 'cebolla'), mira('charco', 'raro'), suelta('ver', 'abre')],
  b1: [calla(), camara('maqueta', 0, 1.6), pon({ maq: 1 }, .1, 1.5), mira('maqueta', .3, 'proyecta'), pon({ rMil: 1 }, 'mil', .3), senala('celula', 'cada'), pon({ rCel: 1 }, 'celula', .3), suelta()],
  b2: [mira('celula', 0), pon({ rCel: 0, rMil: 0 }, 'antes', .2), { en: 'sal', camara: 'celula', dura: 2.2 }, { en: 'sal', tilo: 'disco', dura: 2.2 }, { en: 'sal', mas: .35, mundo: 'celula', modo: 'crece', dura: 1.85 }],
  b3: [mira('alumno', 0), senala('agua', 'morado'), suelta()],
  b4: [senala('particula', 'puntos'), pon({ rPart: 1 }, 'particulas', .3), suelta()],
  b5: [pon({ rPart: 0 }, 0, .2), camara('orilla', 0, 1.5), senala('membrana', 'membrana'), pon({ rMem: 1 }, 'membrana', .3), suelta()],
  b6: [camara('capas', 0, 1.6), pon({ rMem: 0 }, 0, .2), senala('pared', 'pared'), pon({ rPared: 1 }, 'pared', .3), suelta()],
  b7: [camara('celula', 0, 1.5), pon({ rPared: 0 }, 0, .2), pon({ sal: SAL }, 'sal', 2.6), pon({ rSalC: 1 }, 'disolvio', .3), senala('sal', 'disolvio'), senala('membrana', 'membrana'), suelta()],
  b8: [pon({ rSalC: 0 }, 0, .2), pon({ flujo: -1 }, 0, .4), pon({ V: vol(SAL) }, 'despega', 4.6), senala('membrana', 'membrana'), pon({ rAgua: 1 }, 'perdiendo', .3), senala('hueco', 'encoge'), suelta(), pon({ flujo: 0 }, 'fin', .8)],
  b9: [pon({ rAgua: 0 }, 0, .2), camara('orilla', 0, 1.6), senala('membrana', 'membrana'), suelta('muchisimo'), { en: 'muchisimo', mas: .4, camara: 'membrana', dura: 2.4 }, { en: 'muchisimo', mas: .6, mundo: 'membrana', modo: 'crece', dura: 2.2 }],
  c1: [senala('membrana', 'membrana'), pon({ rMe: 1 }, 'membrana', .3), senala('adentro', 'izquierda'), pon({ rAd: 1 }, 'interior', .3), senala('afuera', 'derecha'), pon({ rAf: 1 }, 'afuera', .3), suelta()],
  c2: [pon({ rMe: 0 }, 0, .2), senala('agua', 'celestes'), senala('azucar', 'particulas'), senala('afuera', 'afuera'), suelta()],
  c3: [mira('alumno', 0, 'duda')], wigual: suelto, wpara: suelto, wsale: suelto, wns: sueltoNs,
  c4: [ya({ cuenta: .001, entran: 8 }), pon({ rCu: 1 }, 0, .3), pon({ cuenta: 1 }, .1, undefined, { lineal: 1, hasta: 'entran' }), mira('membrana', 0), suelta('agua', 'abre')],
  c5: [ya({ cuenta: 0 }), pon({ rCu: 0 }, 0, .2), pon({ salM: 1 }, 'ponemos', 1.6), ya({ entran: 3 }, 'ponemos'), senala('sal', 'sal'), pon({ rSa: 1 }, 'afuera', .3), senala('sal', 'chocan'), suelta()],
  c6: [pon({ rSa: 0 }, 0, .2), camara('choque', 0, 1.4), senala('choque', 'particula'), pon({ reb: .42 }, 'sal', undefined, { lineal: 1, hasta: 'rebotar' }), pon({ reb: 1 }, 'aparta', 2.6, { lineal: 1 }), suelta()],
  c6b: [ya({ reb: 0 }), camara('choqueAdentro', 0, 1.2), pon({ reb2: .42 }, .5, undefined, { lineal: 1, hasta: 'hacen' }), pon({ reb2: 1 }, 'mismo', 2.2, { lineal: 1 }), senala('choque2', 'adentro'), camara('membrana', 'pero', 1.3), senala('afuera', 'mas'), suelta()],
  c7: [ya({ reb2: 0, cuenta: .001, entran: 3 }), pon({ rCu: 1 }, 0, .3), pon({ cuenta: 1 }, .1, undefined, { lineal: 1, hasta: 'entran' }), mira('membrana', 0), suelta('celula', 'abre')],
  c8: [ya({ cuenta: 0 }), pon({ rCu: 0 }, 0, .2), mira('alumno', 0, 'abre'), senala('membrana', 'cruza'), suelta()],
  c9: [mira('alumno', 0), senala('membrana', 'membrana'), senala('afuera', 'lado'), suelta()],
  d1: [calla(), ya({ sal: 10, V: vol(10), flujo: 0 }), { en: 0, camara: 'celula', dura: 1.8 }, { en: 0, mundo: 'celula', modo: 'puerta', gesto: 'barre', dura: 1.8 }, senala('sal', 'sal'), pon({ rSalC: 1 }, 'afuera', .3), suelta('fin', 'ofrece'), pon({ rSalC: 0 }, 'fin', .2)],
  m1: [senala('hueco', 'despego'), senala('sal', 'afuera'), suelta('fin', 'asiente')], m2: [senala('agua', 'lleno'), suelta('fin', 'celebra')],
  d2: [pon({ sal: 0, V: vol(0), flujo: 0 }, 0, 1.2), senala('particula', 'adentro'), senala('sal', 'afuera'), suelta('que', 'duda')],
  d3: [senala('pared', 'pared'), pon({ rPared: 1 }, 'pared', .3), pon({ prieta: 1 }, 'aprieta', .7), suelta()],
  d4: [pon({ rPared: 0 }, 0, .2), mira('alumno', 0, 'abre'), senala('pared', 'apretar'), suelta()],
  e1: [ya(Object.assign(cero(LET), { w_dib: 1, mesa: 0, tab: 1, maq: 0 })), { en: 0, camara: 'tabla', dura: 1.7 }, { en: 0, tilo: 'tabla', dura: 1.7 }, { en: 0, mundo: 'salon', modo: 'marco', marco: 'izq', dura: 1.7 }, pon({ prieta: 0 }, 1.75, 0), senala('celula', 'celula'), escribe('p1', 'primera', 'afuera'), escribe('r1', 'hacia', 'agua'), suelta()],
  e2: [escribe('p2', 'segunda', 'pared'), escribe('r2', 'evita', 'reviente'), suelta()],
  e3: [ya({ Vg: 1, salG: 0, ladeo: 0, abre: 0, flujoG: 0 }), escribe('glo', 'globulo', 1), escribe('pun', undefined, .8), suelta('fin'), { en: 'fin', mas: .1, camara: 'frente', dura: 1.7 }, { en: 'fin', mas: .1, tilo: 'disco', dura: 1.7 }, { en: 'fin', mas: .1, mundo: 'globulo', modo: 'marco', marco: 'der', dura: 1.7 }],
  e4: [camara('globulo', 0, 1.5), pon({ ladeo: 1 }, 0, 1.8), senala('adentro', 'particulas'), senala('borde', 'membrana'), pon({ rGm: 1 }, 'pared', .3), suelta()],
  e5: [calla(), ya({ otros: 0 }, 'poner'), pon({ rGp: 1 }, 'pura', .3), senala('afuera', 'pura'), suelta('fin', 'duda')],
  xrompe: [mira('globulo', 'mira')], xpara: [senala('borde', 'este'), suelta()], xencoge: [senala('adentro', 'aqui'), suelta()], xns: [mira('alumno', 0, 'asiente'), mira('globulo', 'ahora')],
  e6: [calla({ rGp: 1 }), senala('adentro', 'adentro'), pon({ flujoG: 1, rGe: 1 }, 'entra', .4), pon({ Vg: 1.62 }, 'entra', 4.2), senala('borde', 'hincha'), suelta()],
  e7: [pon({ rGe: 0 }, 0, .2), pon({ Vg: 1.65 }, 0, 1), pon({ abre: 1 }, 'rompe', 3.2, { curva: z => 1 - (1 - z) * (1 - z) }), pon({ flujoG: 0 }, 'rompe', .3), senala('boca', 'derrama'), suelta()],
  e8: [calla(), mira('alumno', 0, 'abre'), pon({ salG: M.D.suero }, 'sal', 1.4), ya({ abre: 0, Vg: 1.0, otros: 1 }, 'nueve'), pon({ rGs: 1 }, 'nueve', .3), senala('sal', 'nueve'), suelta()],
  e9: [senala('adentro', 'adentro'), senala('sal', 'afuera'), senala('borde', 'entra'), suelta('fin', 'asiente')],
  f1: [calla({ rSal: 1, rSin: 1 }), ya(Object.assign(cero(LET), { w_dib: 0, tab: 0, mesa: 1, maq: 0 })), { en: 0, camara: 'mesaFin', dura: 1.7 }, { en: 0, tilo: 'mesa', dura: 1.7 }, { en: 0, mundo: 'salon', modo: 'puerta', gesto: 'barre', dura: 1.7 }, senala('charco', 'charquito'), suelta()],
  f2: [senala('conSal', 'sal'), senala('charco', 'agua'), senala('conSal', 'ablando'), suelta()],
  f3: [mira('alumno', 0, 'celebra')],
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
  enunciado: 'Le echas sal a la cebolla y al rato hay agua en el plato. <b>¿De dónde salió, si nadie se la puso?</b>', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, EXAMEN, ESCALA, PRACTICA, PIZARRA, MANOS, inicio, SAL, num, mundos, conVoz: 0 };
return api;
});

})();
// herramientas/teoria-mundos/taller3d.js
;(function () {
/* Las piezas con que se arma cualquier mundo de la teoría: mallas juntas en una sola, cielo, niebla, árboles, la barra de energía,
   letreros que siempre se leen y la luz que sale de la mano. Recibe three.js y no sabe de lecciones. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Taller3D = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, mez = (a, b, u) => a + (b - a) * u;
/** Un color por idea, y nada más los usa: carmín la potencial, celeste la cinética, oro lo que Tilo señala. */
const COLOR = { pot: '#d3245f', cin: '#1fb4ea', oro: '#ffcf45', tinta: '#241c38', crema: '#fff6e6', texpot: '#a8124a', texcin: '#0a6a96' };
function abrir(T) {
  const At = Object.getPrototypeOf(T.Float32BufferAttribute), v3 = (x, y, z) => new T.Vector3(x, y, z), col = c => new T.Color(c);
  let az = 7; const azar = (a = 0, b = 1) => { az = az * 16807 % 2147483647; return a + (b - a) * az / 2147483647; }, semilla = n => { az = n; };
  const pos = (x = 0, y = 0, z = 0, r = [0, 0, 0], s = 1) => new T.Matrix4().compose(v3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? v3(...s) : v3(s, s, s));
  /** Junta mallas en una: [[geometría, matriz, color, sombra?]…]. `sombra` oscurece hacia abajo: [y0, y1, cuánto]. Un mundo entero queda en pocas llamadas. */
  function junta(l) {
    let n = 0, m = 0; for (const [g] of l) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), I = n > 65535 ? new Uint32Array(m) : new Uint16Array(m), p = v3(), q = new T.Matrix4(), c2 = new T.Color(); let a = 0, b = 0;
    for (const [g, M, c, so] of l) {
      const gp = g.attributes.position, gn = g.attributes.normal, k = gp.count; q.copy(M).invert().transpose(); if (!Array.isArray(c)) c2.set(c);
      for (let i = 0; i < k; i++) { p.fromBufferAttribute(gp, i).applyMatrix4(M); P.set([p.x, p.y, p.z], (a + i) * 3); let o = 1; if (so) o = mez(1 - so[2], 1, suave((p.y - so[0]) / (so[1] - so[0]))); p.fromBufferAttribute(gn, i).transformDirection(q); N.set([p.x, p.y, p.z], (a + i) * 3); C.set([c2.r * o, c2.g * o, c2.b * o], (a + i) * 3); }
      if (g.index) for (let i = 0; i < g.index.count; i++) I[b + i] = a + g.index.getX(i); else for (let i = 0; i < k; i++) I[b + i] = a + i; a += k; b += g.index ? g.index.count : k;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(new At(I, 1)); g.computeBoundingSphere(); return g;
  }
  const mate = (op = {}) => new T.MeshLambertMaterial(Object.assign({ vertexColors: true }, op)), malla = (l, op = {}) => { const m = new T.Mesh(junta(l), op.mat || mate(op.lado ? { side: T.DoubleSide } : {})); m.castShadow = op.sombra !== false; m.receiveShadow = op.recibe !== false; return m; };
  const caja = (x, y, z) => new T.BoxGeometry(x, y, z), palo = (r, h, n = 8, r2 = r) => new T.CylinderGeometry(r2, r, h, n), bola = (r, n = 10) => new T.SphereGeometry(r, n, Math.max(5, n * .7 | 0)), cono = (r, h, n = 9) => new T.ConeGeometry(r, h, n);
  /** De a hasta b: la matriz de un palo de largo 1. */
  const entre = (a, b, g = 1) => { const A = v3(...a), B = v3(...b), d = B.clone().sub(A), l = d.length() || 1; return new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.multiplyScalar(1 / l)), v3(g, l, g)); };
  /** Un tubo por una lista de marcos [{ p, u, r }] (punto, arriba, derecha), corrido (x, y) del centro. */
  function tubo(F, x, y, rad, n = 6) {
    const P = [], N = [], I = []; F.forEach((f, i) => { for (let j = 0; j < n; j++) { const a = j / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), e = [0, 1, 2].map(k => f.r[k] * c + f.u[k] * s); N.push(...e); P.push(...[0, 1, 2].map(k => f.p[k] + f.r[k] * x + f.u[k] * y + e[k] * rad)); } if (i) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  }
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  /** El marco del riel en `s`: hacia dónde va, arriba (con peralte hacia donde dobla) y la derecha. */
  const marco = (R, s, peralte = .5) => { const e = R.en(s), u0 = uni([e.c[0] * peralte, 1, e.c[2] * peralte]), r = uni(cruz(e.d, u0)); return { p: e.p, d: e.d, r, u: cruz(r, e.d) }; };
  /** La montaña rusa: dos rieles, su viga, durmientes y patas hasta el piso. */
  function riel(R, op = {}) {
    const g = new T.Group(), F = [], paso = op.paso || .9, piso = op.piso || (() => 0); for (let s = 0; s <= R.largo + .01; s += paso) F.push(marco(R, Math.min(s, R.largo), op.peralte));
    const M = new T.Matrix4(), l = [[tubo(F, -.62, 0, .115), M, op.riel || '#fff3df'], [tubo(F, .62, 0, .115), M, op.riel || '#fff3df'], [tubo(F, 0, -.42, .23, 8), M, op.viga || '#7a4fd0']];
    const tr = caja(1.42, .1, .2), q = new T.Matrix4(); for (let s = .6; s < R.largo; s += op.durmiente || 1.5) { const f = marco(R, s, op.peralte); q.makeBasis(v3(...f.r), v3(...f.u), v3(...f.d.map(x => -x))); q.setPosition(...f.p.map((x, k) => x - f.u[k] * .16)); l.push([tr, q.clone(), op.viga || '#7a4fd0']); }
    const pa = palo(1, 1, 7), PA = op.pata || '#e9dcc9'; for (let s = 2; s < R.largo - 1; s += op.cada || 7) { const f = marco(R, s, op.peralte), y0 = piso(f.p[0], f.p[2]), top = f.p.map((x, k) => x - f.u[k] * .5 - (k === 1 ? .32 : 0)); if (top[1] - y0 < 1.1) continue; if (op.muro && op.muro(l, top, pa, entre, PA)) continue; const ab = Math.min(2.2, .5 + (top[1] - y0) * .09); for (const z of [-1, 1]) l.push([pa, entre([top[0], y0 - .1, top[2] + z * ab], top, .13), PA, [y0 - .5, y0 + 4, .35]]); if (top[1] - y0 > 9) { const m = (top[1] + y0) / 2; l.push([pa, entre([top[0], m, top[2] - ab / 2], [top[0], m, top[2] + ab / 2], .09), PA]); } }
    g.add(malla(l)); return g;
  }
  /** El carrito: 2,3 m de largo, abierto arriba. El origen está sobre el riel y avanza hacia +z. */
  function carrito(c = '#f39a1c') {
    const s = new T.Shape(); s.moveTo(-1.1, .25); s.quadraticCurveTo(-1.32, .7, -1.12, 1.12); s.lineTo(.25, .92); s.quadraticCurveTo(.95, 1.0, 1.28, .5); s.quadraticCurveTo(1.36, .25, 1.1, .2); s.lineTo(-1.1, .25);
    const lado = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 2, curveSegments: 6 }), y = Math.PI / 2, l = [];
    for (const x of [-.72, .6]) l.push([lado, new T.Matrix4().makeRotationY(-y).setPosition(x + .12, 0, 0), c]);
    l.push([caja(1.3, .1, 2.2), pos(0, .3, 0), '#5a3d2b'], [caja(1.32, .8, .1), pos(0, .72, -1.14, [-.12, 0, 0]), c], [caja(1.3, .62, .1), pos(0, .55, 1.1, [.5, 0, 0]), c], [new T.TorusGeometry(.34, .05, 6, 16), pos(0, .62, 1.27, [.35, 0, 0], [1, .6, 1]), '#fff3df']);
    l.push([caja(.03, .1, 1.7), pos(-.775, .55, -.1), '#fff3df'], [caja(.03, .1, 1.7), pos(.775, .55, -.1), '#fff3df'], [palo(.045, 1.24, 8), pos(0, 1.24, .42, [0, 0, y]), '#e8edf2'], [palo(.04, .9, 6), pos(-.55, .8, .45), '#e8edf2'], [palo(.04, .9, 6), pos(.55, .8, .45), '#e8edf2']);
    for (const x of [-.62, .62]) for (const z of [-.75, .75]) l.push([palo(.19, .12, 14), pos(x, .19, z, [0, 0, y]), '#3a3348'], [palo(.09, .14, 10), pos(x, .19, z, [0, 0, y]), '#e8edf2']);
    const g = new T.Group(); g.add(malla(l)); return g;
  }
  const M4 = new T.Matrix4();
  /** Pone algo sobre el riel, mirando hacia donde avanza. */
  function enRiel(o, R, s, peralte) { const f = marco(R, s, peralte); M4.makeBasis(v3(...f.r).negate(), v3(...f.u), v3(...f.d)); o.position.set(...f.p.map((x, k) => x + f.u[k] * .12)); o.quaternion.setFromRotationMatrix(M4); return f; }

  // ---------- Cielo, niebla y plantas ----------
  function cielo(r, tonos) { const g = new T.SphereGeometry(r, 28, 18), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color(), b = new T.Color(); for (let i = 0; i < p.count; i++) { const u = lim(p.getY(i) / r * 1.05 + .06, 0, 1), k = tonos.findIndex(q => u <= q[0]), q1 = tonos[k < 0 ? tonos.length - 1 : k], q0 = tonos[Math.max(0, k - 1)]; a.set(q0[1]); b.set(q1[1]); a.lerp(b, q1[0] === q0[0] ? 1 : suave((u - q0[0]) / (q1[0] - q0[0]))); c.set([a.r, a.g, a.b], i * 3); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false })); m.renderOrder = -10; m.frustumCulled = false; return m; }
  const niebla = (c, cerca, lejos) => ({ isFog: true, name: '', color: col(c), near: cerca, far: lejos });
  /** Árboles en una sola malla: [[x, y, z, alto, tono]…]. Copas de bolas, más oscuras abajo. */
  function bosque(l, op = {}) { const a = [], b = bola(1, op.lejos ? 7 : 9), t = palo(.09, 1, 6, .06); for (const [x, y, z, h, c] of l) { a.push([t, pos(x, y + h * .25, z, [0, 0, 0], [h, h * .5, h]), op.tronco || '#7b5637']); if (op.pino) for (let i = 0; i < 3; i++) a.push([cono(1, 1, 8), pos(x, y + h * (.42 + i * .2), z, [0, azar(0, 3), 0], [h * (.3 - i * .07), h * .36, h * (.3 - i * .07)]), c, [y + h * .2, y + h, .4]]); else for (const [dx, dy, dz, r] of [[0, .68, 0, .3], [.17, .56, .08, .21], [-.17, .57, -.05, .22], [.02, .55, -.17, .2], [-.03, .56, .18, .2]].slice(0, op.lejos ? 3 : 5)) a.push([b, pos(x + dx * h, y + dy * h, z + dz * h, [0, azar(0, 6), 0], h * r * azar(.92, 1.08)), c, [y + h * .3, y + h * .9, .42]]); } return malla(a, op.lejos ? { sombra: false } : undefined); }
  function nube(l) { const a = [], b = bola(1, 10); for (const [x, y, z, s] of l) for (const [dx, dy, r] of [[0, 0, 1], [1.1, -.15, .75], [-1.1, -.12, .8], [2, -.3, .5], [-1.95, -.3, .52], [.5, .45, .7]]) a.push([b, pos(x + dx * s, y + dy * s, z, [0, 0, 0], [r * s, r * s * .72, r * s * .7]), '#ffffff', [y - s * .9, y + s * .6, .16]]); const m = malla(a, { sombra: false, recibe: false }); m.material.fog = false; m.material.emissive = col('#8f98a8'); return m; }

  // ---------- La barra de energía ----------
  /** Del piso hasta la altura de salida. `pon(altura del que baja, k)`: abajo, carmín, lo que le queda; arriba, celeste, lo que ya bajó. Una raya por metro. */
  function barra(H, op = {}) {
    const g = new T.Group(), r = op.r || .42, plano = (c, e = .42) => new T.MeshPhongMaterial({ color: c, emissive: col(c).multiplyScalar(e), shininess: 60, specular: '#8a8a8a', fog: false }), base = new T.CylinderGeometry(1, 1, 1, 20, 1, true); base.translate(0, .5, 0);
    const pot = new T.Mesh(base, plano(COLOR.pot)), cin = new T.Mesh(base, plano(COLOR.cin)), funda = new T.Mesh(base, new T.MeshBasicMaterial({ color: COLOR.tinta, side: T.BackSide, fog: false }));
    const ra = []; for (let y = H / 4; y < H; y += H / 4) ra.push([new T.TorusGeometry(r + .01, .075, 5, 20), pos(0, y, 0, [Math.PI / 2, 0, 0]), COLOR.crema]); const rayas = malla(ra, { mat: new T.MeshBasicMaterial({ vertexColors: true, fog: false }), sombra: false, recibe: false });
    const aro = new T.Mesh(new T.TorusGeometry(r + .1, .13, 8, 24), new T.MeshBasicMaterial({ color: COLOR.crema, fog: false })), tapa = new T.Mesh(new T.CylinderGeometry(r + .2, r + .2, .3, 20), new T.MeshBasicMaterial({ color: COLOR.oro, fog: false })), pie = new T.Mesh(new T.CylinderGeometry(r + .35, r + .5, .35, 20), new T.MeshBasicMaterial({ color: COLOR.tinta, fog: false })), brazo = new T.Mesh(new T.CylinderGeometry(.09, .09, 1, 8), aro.material);
    aro.rotation.x = Math.PI / 2; for (const m of [pot, cin, funda, aro, tapa, pie, brazo, rayas]) { m.castShadow = false; m.frustumCulled = false; g.add(m); }
    return { g, H, pon(y, k = 1, a) { const h = Math.max(.001, H * suave(k)); y = lim(y, 0, h); pot.scale.set(r, Math.max(.001, y), r); cin.scale.set(r, Math.max(.001, h - y), r); cin.position.y = y; cin.visible = h - y > .02; pot.visible = y > .02; funda.scale.set(r + .09, h, r + .09); tapa.position.y = h; aro.position.y = y; aro.visible = k > .98; rayas.visible = k > .98; g.visible = k > .01; brazo.visible = !!a && k > .98; if (a) { const d = v3(a[0] - g.position.x, 0, a[2] - g.position.z), l = d.length(); brazo.position.set(d.x / 2, y, d.z / 2); brazo.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); brazo.scale.set(1, l, 1); } } };
  }

  // ---------- Letreros ----------
  const LETRA = '"Archivo",system-ui,sans-serif';
  /** Un letrero de tamaño fijo en pantalla: `mide(px)` es su alto de letra. Líneas: [[texto, color, peso]…]. */
  function letrero(lineas, op = {}) {
    const E = 3, tam = 30, c = document.createElement('canvas'), x = c.getContext('2d'), f = (p, t) => `${p || 700} ${t * E}px ${LETRA}`, alto = i => (i && op.chica ? .74 : 1) * tam; let w = 0; lineas.forEach(([t, , p], i) => { x.font = f(p, alto(i)); w = Math.max(w, x.measureText(t).width / E); }); const pad = 13, H = lineas.reduce((a, _, i) => a + alto(i) * 1.18, 0) + pad * 1.3, W = w + pad * 2.4; c.width = Math.ceil(W * E); c.height = Math.ceil(H * E);
    const r = 13 * E; x.fillStyle = op.fondo || 'rgba(255,250,242,.96)'; x.beginPath(); x.moveTo(r, 0); x.arcTo(c.width, 0, c.width, c.height, r); x.arcTo(c.width, c.height, 0, c.height, r); x.arcTo(0, c.height, 0, 0, r); x.arcTo(0, 0, c.width, 0, r); x.closePath(); x.fill(); if (op.borde) { x.lineWidth = 3.2 * E; x.strokeStyle = op.borde; x.save(); x.clip(); x.lineWidth *= 2; x.stroke(); x.restore(); }
    let y = pad * .72 * E; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; lineas.forEach(([t, k, p], i) => { const a = alto(i); x.font = f(p, a); x.fillStyle = k || COLOR.tinta; y += a * 1.18 * E; x.fillText(t, c.width / 2, y - a * .28 * E); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false })); s.renderOrder = 50; s.center.set(...(op.ancla || [.5, .5])); s.visible = false;
    s.userData = { W: W / tam, H: H / tam, px: op.px || 1, t: lineas.map(l => l[0]).join(' ') }; return s;
  }
  /** Después de mover la cámara: cada letrero toma su tamaño en píxeles. `u`: metros por píxel a un metro del ojo. Con `ancho` (px de pantalla), el letrero se corre lo justo para no salirse por un lado. */
  const v = v3(); function escala(s, cam, u, px, k = 1, ancho = 0) { s.visible = k > .02; if (!s.visible) return; s.getWorldPosition(v); const d = v.applyMatrix4(cam.matrixWorldInverse).z * -1, e = Math.max(.01, d) * u * px * s.userData.px * (.72 + .28 * suave(k)); s.scale.set(s.userData.W * e, s.userData.H * e, 1); s.material.opacity = suave(k); const o = s.userData, a = o.ancla || (o.ancla = s.center.x); s.center.x = a; if (ancho && d > .01) { const x = s.getWorldPosition(v).project(cam).x, w = 2 * s.scale.x / (d * u) / ancho, m = 1 - 16 / ancho; if (Math.abs(x) < 1.1 && w < 2 * m) s.center.x = a + Math.max(0, (x + (1 - a) * w - m) / w) - Math.max(0, (-m - x + a * w) / w); } }

  // ---------- La luz de la mano ----------
  /** Un hilo de luz de la mano a lo que señala, con chispas que van hacia allá. `op.tinta`: el color del plumón cuando escribe. */
  function hilo() {
    const n = 24, g = new T.BufferGeometry(), p = new T.Float32BufferAttribute(new Float32Array((n + 1) * 6), 3), c = new T.Float32BufferAttribute(new Float32Array((n + 1) * 8), 4), I = []; for (let i = 0; i < n; i++) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setAttribute('position', p); g.setAttribute('color', c); g.setIndex(I);
    const G = new T.Group(), m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, fog: false })), k0 = col(COLOR.oro), ch = []; let prende = 0, antes = null; m.frustumCulled = false; m.renderOrder = 40; G.add(m);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,232,150,.95)'); d.addColorStop(1, 'rgba(255,200,60,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const mt = () => new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false });
    for (let i = 0; i < 7; i++) { const s = new T.Sprite(mt()); s.renderOrder = 41; G.add(s); ch.push(s); }
    /** e(d): metros por píxel a una distancia d del ojo. */
    return { g: G, textura: tx, pon(a, b, k, t, cam, u, op = {}) { G.visible = k > .02; if (!G.visible) return; const kc = op.tinta ? col(op.tinta) : k0, gr = op.tinta ? 1.5 : 2.1; prende = b === antes ? prende + 1 / 60 : 0; antes = b; const A = v3(...a), B = v3(...b), L = A.distanceTo(B), o = cam.position, q = v3(), w = v3(), an = v3(), dist = z => Math.max(.05, z.distanceTo(o));
      const en = z => { if (op.camino) return v3(...op.camino(z)); const r = A.clone().lerp(B, z); r.y += Math.sin(Math.PI * z) * Math.min(L * .05, .2); return r; }; // `op.camino`: cada quien lanza su luz como mueve la pizarra (PizarraMagica.camino)
      for (let i = 0; i <= n; i++) { const z = i / n, r = en(z), s = en(Math.min(1, z + .02)).sub(en(Math.max(0, z - .02))); q.copy(r).sub(o); w.copy(s).cross(q).normalize().multiplyScalar(dist(r) * u * gr); p.setXYZ(2 * i, r.x + w.x, r.y + w.y, r.z + w.z); p.setXYZ(2 * i + 1, r.x - w.x, r.y - w.y, r.z - w.z); const al = z > k * 1.02 ? 0 : .92; for (const j of [0, 1]) c.setXYZW(2 * i + j, kc.r, kc.g, kc.b, op.tinta ? al * .7 : al); } p.needsUpdate = c.needsUpdate = true;
      ch.forEach((s, i) => { const z = i === 0 ? 0 : i === 1 ? k : ((t * .55 + i / 5) % 1), r = en(Math.min(z, k)), px = i === 0 ? (op.tinta ? 18 : 30) : i === 1 ? (op.tinta ? 22 : 46 + 6 * Math.sin(t * 5)) : op.tinta ? 11 : 20; s.position.copy(r); s.scale.setScalar(dist(r) * u * px); s.material.opacity = z > k ? 0 : 1; }); void an; } };
  }
  return { T, At, COLOR, v3, col, azar, semilla, pos, junta, mate, malla, caja, palo, bola, cono, entre, tubo, marco, riel, carrito, enRiel, cielo, niebla, bosque, nube, barra, letrero, escala, hilo, lim, suave, mez, uni, cruz };
}
return { abrir, COLOR, lim, suave, mez };
});

})();
// herramientas/teoria-mundos/salon-3d.js
;(function () {
/* El salón de Mesa en 3D (app/sala/aula, sin tocarlo), para cualquier lección que empiece o termine en él.
     Salon3D.abrir(K, { json, aula, Aula, Modulo }) → { escena, mat }      `mat`: sus materiales, para bajarle la luz */
(function (root, fabrica) { root.Salon3D = fabrica(); if (typeof module === 'object' && module.exports) module.exports = root.Salon3D; })(typeof window !== 'undefined' ? window : globalThis, function () {
'use strict';
async function abrir(K, op) {
  const T = K.T, esc = new T.Scene(); let mat = null; const base = op.aula, plano = await op.json(base + 'plano.json');
  const [A, ...mod] = await Promise.all([op.Aula.malla(T, base + 'aula'), ...['fisica', 'quimica', 'razonamiento-verbal', 'razonamiento-matematico'].map(c => op.Modulo.cargar(c, { THREE: T, base }).catch(() => null))]);
  esc.add(A.grupo); mat = [A.mat]; for (const m of mod) if (m) { const s = plano.modulos[m.curso].sitio; m.grupo.position.set(s[0], 0, -s[1]); m.grupo.rotation.y = s[2] * Math.PI / 180; m.grupo.traverse(o => { if (o.material && o.material.map) mat.push(o.material); }); esc.add(m.grupo); }
  // El piso es aparte, como en la app: losetas con su luz horneada (aquí sin el encerado).
  { const [iL, iP] = await Promise.all([op.Aula.imagen(base + 'loseta.webp'), op.Aula.imagen(base + 'aula-piso.webp')]), A2 = plano.ancho / 2, L2 = plano.largo, gp = new T.BufferGeometry(); gp.setAttribute('position', new T.Float32BufferAttribute([-A2, 0, 0, A2, 0, 0, A2, 0, -L2, -A2, 0, -L2], 3)); gp.setAttribute('uv', new T.Float32BufferAttribute([-A2 / 2, 0, A2 / 2, 0, A2 / 2, L2 / 2, -A2 / 2, L2 / 2], 2)); gp.setAttribute('uv1', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); gp.setIndex([0, 1, 2, 0, 2, 3]);
    const suelo = new T.MeshBasicMaterial({ map: op.Aula.textura(T, iL, { repite: true, lineal: true, anis: 8 }), lightMap: op.Aula.textura(T, iP, { canal: 1 }), lightMapIntensity: 2 * Math.PI }); mat.push(suelo); esc.add(new T.Mesh(gp, suelo)); }
  return { escena: esc, mat };
}
return { abrir };
});

})();
// herramientas/teoria-mundos/pizarra-3d.js
;(function () {
/* La pizarra como un objeto más del lugar: se escribe en ella con la letra del compañero (nucleo/letra-de-mano.js) y puede abrirse como ventana.
     Pizarra3D.abrir(K, { w, h, piezas, marcos }) → { g, pinta(S), punta(S), punto(x, y), esquinas(marco), textura, dibujo(marco, trazos) }
   w, h y todo lo escrito van en centímetros, con la y hacia arriba. Las piezas son las de app/pizarra/kit.js: texto, trazo y granos.
   Cuánto se ve de cada una lo dice el estado: S.w_<pieza>, de 0 a 1. Nada aparece sin su acción. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../nucleo/pizarra-viva.js') : root.PizarraViva); if (n) module.exports = api; else root.Pizarra3D = api; })(typeof self !== 'undefined' ? self : this, function (P) {
'use strict';
const TINTA = { t: '#2d2340', o: '#a95300', e: '#0f6690', h: '#b02352', i: '#0a6f67', n: '#6b46b8', v: '#9c1f19', m: '#8a6236' }, PAPEL = '#fbf7ee', lim = (x, a, b) => Math.max(a, Math.min(b, x));
/** El pintor, sin 3D: sirve igual para un lienzo suelto. `k`: píxeles por centímetro. */
function pintor(x, def, k) {
  const X = a => a * k, Y = b => (def.h - b) * k, camino = t => { x.beginPath(); t.forEach((p, i) => (i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1])))); }, rutas = new Map(), ruta = (id, T) => { const r = rutas.get(id); if (r && r.T === T) return r.R; const R = P.ruta(T); rutas.set(id, { T, R }); return R; };
  const luz = (S, p) => (p.apaga ? 1 - .82 * lim(S[p.apaga] || 0, 0, 1) : 1);
  function una(id, p, u, S) {
    x.globalAlpha = luz(S, p); x.lineCap = p.velo ? 'butt' : 'round'; x.lineJoin = 'round';
    if (p.tipo === 'granos' && p.vuela) { const V = 5; for (let i = 0; i < p.n; i++) { const f = lim((u * (p.n + V) - i) / V, 0, 1); if (f <= 0) continue; const a = p.vuela, b = p.en(i, S), e = f * f * (3 - 2 * f), l = p.q * (.55 + .45 * e) * k; x.fillStyle = TINTA[b[2] || p.tinta]; x.beginPath(); x.roundRect(X(a[0] + (b[0] - a[0]) * e) - l / 2, Y(a[1] + (b[1] - a[1]) * e + Math.sin(Math.PI * e) * 6) - l / 2, l, l, .5 * k); x.fill(); } return; }      // vienen volando de donde se vieron
    if (p.tipo === 'granos') { for (let i = 0; i < p.n; i++) { const f = lim(u * p.n - i, 0, 1), q = p.en(i, S); if (!q || f <= 0) continue; const l = p.q * (f < 1 ? f * 1.12 : 1) * k; x.fillStyle = TINTA[q[2] || p.tinta]; x.beginPath(); x.roundRect(X(q[0]) - l / 2, Y(q[1]) - l / 2, l, l, .5 * k); x.fill(); } return; }
    const T = P.trazosDe(p, S), l = u >= 1 ? T : P.hasta(T, ruta(id, T), u), w = (p.g || (p.alto || 7) * .135) * k; if (p.velo) x.globalAlpha *= p.velo; x.lineWidth = w; for (const t of l) { x.strokeStyle = TINTA[t.tinta || p.tinta] || TINTA.t; camino(t); x.stroke(); }
  }
  return { TINTA, limpia() { x.globalAlpha = 1; x.fillStyle = PAPEL; x.fillRect(0, 0, def.w * k, def.h * k); }, una, ruta };
}
const dentro = q => q[0] >= 0 && q[0] <= 1 && q[1] >= 0 && q[1] <= 1;
/** La parte de un segmento que cae dentro del cuadro de 0 a 1, o null. */
function corta(a, b) { let u = 0, v = 1; for (const i of [0, 1]) { const d = b[i] - a[i]; if (Math.abs(d) < 1e-9) { if (a[i] < 0 || a[i] > 1) return null; continue; } const p = (0 - a[i]) / d, q = (1 - a[i]) / d; u = Math.max(u, Math.min(p, q)); v = Math.min(v, Math.max(p, q)); } if (u > v) return null; const en = z => [a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z]; return [en(u), en(v)]; }
function abrir(K, def) {
  const T = K.T, k = def.pixeles || 9, c = document.createElement('canvas'); c.width = Math.round(def.w * k); c.height = Math.round(def.h * k); const x = c.getContext('2d'), pin = pintor(x, def, k), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter;
  const g = new T.Group(), W = def.w / 100, H = def.h / 100, hoja = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tx })); g.add(hoja);
  const B = .055, m = '#b77f45', l = [[K.caja(W + 2 * B, B, .05), K.pos(0, H / 2 + B / 2, 0), m], [K.caja(W + 2 * B, B, .07), K.pos(0, -H / 2 - B / 2, .01), m], [K.caja(B, H, .05), K.pos(-W / 2 - B / 2, 0, 0), m], [K.caja(B, H, .05), K.pos(W / 2 + B / 2, 0, 0), m], [K.caja(W + 2 * B, H + 2 * B, .02), K.pos(0, 0, -.03), '#8d5f33']]; if (def.patas) for (const s of [-1, 1]) l.push([K.caja(.05, def.patas, .05), K.pos(s * W * .4, -H / 2 - B - def.patas / 2, -.02), '#8d5f33'], [K.caja(.06, .05, .5), K.pos(s * W * .4, -H / 2 - B - def.patas + .03, 0), '#8d5f33'], ...[-.2, .2].map(z => [K.bola(.035, 8), K.pos(s * W * .4, -H / 2 - B - def.patas + .01, z), '#3a3348'])); g.add(K.malla(l));
  const vivo = def.piezas; let visto = '', puntaU = [def.w * .6, def.h * .5], tintaU = 't';
  /** El dibujo que viene de un mundo: trazos ya puestos en centímetros. */
  const dib = { tipo: 'trazo', de: () => dib.T, T: [], tinta: 't', g: .95 };
  const mia = (id, S) => { const u = S['w_' + id]; return u === undefined ? 0 : u; };
  return { g, hoja, textura: tx, lienzo: c, def, PAPEL, piezas: vivo, marcos: def.marcos,
    pinta(S) {
      const act = [], q = ['dib' + (S.w_dib || 0).toFixed(3) + dib.llave]; for (const id in vivo) { const u = mia(id, S); if (u > 0) { act.push([id, vivo[id], u]); q.push(id + u.toFixed(3)); } } if (def.llave) q.push(def.llave(S)); const s = q.join('|'); if (s === visto) return; visto = s; pin.limpia(); if (S.w_dib > 0) pin.una('dib', Object.assign(dib, { apaga: 'apaga' }), S.w_dib, S); for (const [id, p, u] of act) pin.una(id, p, u, S); x.globalAlpha = 1; tx.needsUpdate = true;
    },
    /** Los trazos del mundo, vistos desde su toma, puestos en un marco. */
    dibujo(marco, trazos, llave) { if (dib.llave === marco + llave) return; const [x0, y0, x1, y1] = def.marcos[marco], T = [], en = q => [x0 + q[0] * (x1 - x0), y0 + q[1] * (y1 - y0)]; for (const t of trazos) { let l = []; const pon = () => { if (l.length > 1) { l.tinta = t.t; T.push(l); } l = []; }; t.p.forEach((q, i) => { const e = i && corta(t.p[i - 1], q); if (!i) { if (dentro(q)) l.push(en(q)); return; } if (!e) return pon(); if (!l.length) l.push(en(e[0])); l.push(en(e[1])); if (!dentro(q)) pon(); }); pon(); } dib.T = T; dib.llave = marco + llave; },
    /** Por dónde va la punta: el trazo que se está haciendo, o el último. */
    punta(S) { for (const id of ['dib', ...Object.keys(vivo)]) { const u = mia(id, S); if (u > 0 && u < 1) { const p = id === 'dib' ? dib : vivo[id]; tintaU = p.tinta || 't'; if (p.tipo === 'granos') { const q = p.en(Math.min(p.n - 1, Math.floor(u * p.n)), S); if (q) puntaU = q; } else { const T = P.trazosDe(p, S); if (T.length) { const e = P.enRuta(pin.ruta(id, T), u); puntaU = [e.x, e.y]; } } } } return puntaU; },
    /** El color con que está escribiendo: el de la tapa del plumón. */
    tinta(S) { this.punta(S); return TINTA[tintaU]; },
    punto(a, b) { return K.v3((a - def.w / 2) / 100, (b - def.h / 2) / 100, .01).applyMatrix4(g.matrixWorld).toArray(); },
    esquinas(m) { const [x0, y0, x1, y1] = def.marcos[m]; return [this.punto(x0, y0), this.punto(x1, y1)]; }, razon(m) { const [x0, y0, x1, y1] = def.marcos[m]; return (x1 - x0) / (y1 - y0); },
    /** Lo escrito, para quien no ve. */
    texto: S => Object.entries(vivo).filter(([id, p]) => p.tipo === 'texto' && mia(id, S) >= 1).map(([, p]) => (typeof p.t === 'function' ? p.t(S) : p.t)).join('. ') };
}
return { abrir, pintor, TINTA };
});

})();
// herramientas/biologia/piezas-celula.js
;(function () {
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

})();
// herramientas/biologia/mundo-celula.js
;(function () {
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
const ADENTRO = reparte(N_DENTRO, .9, .84, .8), AFUERA = reparte(260, 19.5, 5.4, 2.4), POR_SAL = N_DENTRO / (P.volumen(L.a, L.b, L.c, L.n) * M.D.osmCebolla), VOL_AFUERA = 8 * 19.5 * 5.4 * 2.4;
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
    nombre: 'celula', escena: esc, sol: null, letras, rot: [], apoyo: 1, delante: 1, tomas: ['celula', 'capas', 'orilla', 'dibujo'], sitios: [], ESC, luces: { sol: [.75, .7, .6], cielo: [.6, .72, .75], piso: [.2, .36, .4], borde: [.5, .7, .75], dir: [-.45, .7, .55] },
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
    punto(n) { return { celula: [0, 0, L.c], agua: [-5, .4, f.c], particula: [ADENTRO[3][0] * f.a, ADENTRO[3][1] * f.b, f.c], pared: [-9, L.b + .2, L.c], membrana: [4, -f.b, f.c * .6], sal: [8.5, 4.6, 1], hueco: [-f.a - .4, 0, f.c * .5] }[n] || [0, 0, 0]; },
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

})();
// herramientas/biologia/mundo-membrana.js
;(function () {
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
    nombre: 'membrana', escena: esc, sol: null, letras, rot: [], apoyo: 1, delante: 1, tomas: ['membrana', 'choque', 'choqueAdentro'], sitios: [], ESC, luces: { sol: [.75, .7, .6], cielo: [.6, .72, .75], piso: [.2, .36, .4], borde: [.5, .7, .75], dir: [-.45, .7, .55] },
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
      this.rot = [[RT.ad, S.rAd, [-5.6, 3.15, 1.5]], [RT.af, S.rAf, [5.4, 3.15, 1.5]], [RT.me, S.rMe, [0, 3.15, 1.6]], [RT.sal, S.rSa, [SALES[1][0], SALES[1][1] - .5, 1.6]]];
      for (const s of Object.values(hechos)) s.visible = false; if (S.rCu > .02 && c > 0) this.rot.push([cifra(`salen ${contadas(c, N)}`, { ancla: [.5, 1] }), S.rCu, [5.4, -3.0, 1.6]], [cifra(`entran ${contadas(c, n)}`, { ancla: [.5, 1] }), S.rCu, [-5.6, -3.0, 1.6]]);
    },
    punto(n) { return { membrana: [0, .5, 1.6], adentro: [-5.6, 1, 1.5], afuera: [5.4, 1, 1.5], agua: AGUA[1][3], azucar: AD[1], sal: SALES[1], choque: [q.r1.x, q.r1.y, 1.6], choque2: [q.r2.x, q.r2.y, 1.6] }[n] || [0, 0, 1]; },
    toma(n) { return { membrana: { c: [0, .1, .4], w: 16.6, h: 8.4, gir: 0, alz: 3, fov: 30, al: 1 }, choque: { c: [3.4, .4, 1], w: 7.2, h: 4, gir: 0, alz: 3, fov: 30, al: 1 }, choqueAdentro: { c: [-3.4, -.4, 1], w: 7.2, h: 4, gir: 0, alz: 3, fov: 30, al: 1 } }[n]; },
  };
}
return { abrir, N, X, contadas, avance, cruza, R_AGUA, R_SAL, R_AZ, ESC, ORILLA };
});

})();
// herramientas/biologia/mundo-globulo.js
;(function () {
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
    nombre: 'globulo', escena: esc, sol: null, letras, rot: [], apoyo: 1, delante: 1, tomas: ['globulo', 'frente'], sitios: [], luces: { sol: [.8, .68, .58], cielo: [.7, .58, .58], piso: [.4, .24, .26], borde: [.7, .5, .5], dir: [-.45, .7, .55] },
    mueve(S, t) {
      reloj += lim(t - antes, 0, .1); antes = t; const ab = S.abre; vestir(S.Vg, ab); cuerpo.rotation.set(.32 * S.ladeo, -.95 * S.ladeo + .05 * Math.sin(reloj * .7) * S.ladeo, 0); const r = f[n][0], h = Math.max(f[0][1], .75), pal = suave(ab * 1.4 - .3); mat.color.set(C.rojo).lerp(K.col('#f3d3cc'), pal); mat.emissive.set('#5a0f10').lerp(K.col('#7a4a44'), pal); mat.opacity = mez(.74, .45, pal);
      lej.visible = S.otros > .5; const sale = suave(ab * 1.2 - .15), rn = q => f[Math.min(n, Math.round(Math.asin(lim(Math.hypot(q[0], q[1]), 0, 1)) / (Math.PI / 2) * n))][1];
      part.limpia(); PART.forEach((p, i) => { const b = bulle([p[0] * r * .84, p[1] * r * .84, p[2] * rn(p) * .72], i, .08), u = suave(sale * 1.5 - (i % 7) * .09) * (i % 3 ? 1 : .2); part.pon([b[0] + u * p[0] * 2.4, b[1] + u * p[1] * 2.4, b[2] + u * (4 + 3 * (i % 5) / 4)], .21); }); part.cierra();
      hb.limpia(); if (sale > 0) HB.forEach((p, i) => { const u = suave(sale * 1.7 - (i % 11) * .06), ex = 1 + u * 1.1; hb.pon([p[0] * r * .5 * ex, p[1] * r * .5 * ex, mez(h * .3, h + 1 + 5.4 * ((i * .618) % 1), u)], .17 * Math.min(1, u * 6)); }); hb.cierra();
      const k = M.osm(S.salG) / M.osm(M.D.suero); sal.limpia(); SUERO.forEach((p, i) => sal.pon(bulle(p, i, .16), .22 * lim(k * SUERO.length - i, 0, 1))); sal.cierra();
      agua.limpia(); const w = Math.abs(S.flujoG), v = S.flujoG > 0 ? -1 : 1; cuerpo.updateMatrixWorld(true); for (let i = 0; i < 46; i++) { if (i / 46 >= w) break; const a = i * 2.399, c = 1 - 2 * (i + .5) / 46, j = Math.acos(Math.abs(c)) / (Math.PI / 2) * n, q = f[Math.round(j)], u = (reloj * .6 + i * .618) % 1, z = mez(-.9, 2.1, u) * v, m = Math.hypot(q[0] / r, q[1] / h) || 1; E.set(q[0] * Math.cos(a) + q[0] / r / m * Math.cos(a) * z, q[0] * Math.sin(a) + q[0] / r / m * Math.sin(a) * z, Math.sign(c) * (q[1] + q[1] / h / m * z)).applyMatrix4(cuerpo.matrixWorld); agua.pon([E.x, E.y, E.z], .15 * Math.sin(Math.PI * u) ** .5); } agua.cierra();
      this.rot = [[RT.g, S.rG, [0, r + .35, 0]], [RT.m, S.rGm, [0, -r - .35, 0]], [RT.p, S.rGp, [-4.8, -3.7, 0]], [RT.s, S.rGs, [0, -r - .4, 0]], [RT.e, S.rGe, [0, -r - .5, 0]]];
    },
    punto(m) { return { globulo: [0, 0, 1], borde: giro([-f[n][0] * .97, .3, 0]), adentro: giro([.6, .4, .3]), afuera: [-5.4, 2.2, 0], boca: [-3.4, -.4, 2.6], sal: SUERO[cual] }[m] || [0, 0, 0]; },
    toma(m) { return { globulo: { c: [0, 0, 0], w: 13.5, h: 9.6, gir: 0, alz: 4, fov: 30, al: 1 }, frente: { c: [0, 0, 0], w: 9, h: 9.4, gir: 0, alz: 0, fov: 26 } }[m]; },
    lineas: () => [], clave: () => '',
  };
}
return { abrir, R, RE, V0, vol, perfil, forma };
});

})();
// herramientas/biologia/mundo-salon.js
;(function () {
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
      this.rot = [[R.min, S.rMin, [0, YM + .3, Z0 - .2]], [R.sal, S.rSal * S.mesa, [-PX, YM - .02, Z0 + .3]], [R.sin, S.rSin * S.mesa, [PX, YM - .02, Z0 + .3]], [R.cel, S.rCel, [0, MAQ[1] - .13, MAQ[2] + .03]], [R.mil, S.rMil, [0, MAQ[1] + .16, MAQ[2] + .03]]];
    },
    punto(n, S) { if (n === 'pluma') return tab.punto(...tab.punta(S)); const p = Lec.PIZARRA.puntos[n]; if (p) return tab.punto(...p); return { conSal: [-PX, YM + .05, Z0 + .05], sinSal: [PX, YM + .05, Z0 + .05], charco: [-PX + .06, YM + .02, Z0 + .12], reloj: [0, YM + .16, Z0 - .18], maqueta: [.2, MAQ[1], MAQ[2]], celula: [.1, MAQ[1] - .02, MAQ[2] + .03] }[n] || [0, YM, Z0]; },
    toma(n, S, alta) { return { tabla: { c: alta ? [0, cy - .28, ZT] : [cx + .43, cy - .02, ZT], w: alta ? W + .16 : W + 1.02, h: alta ? H + .75 : H + .2, gir: 0, alz: 0, fov: 30 }, platos: { c: [alta ? .1 : .34, .86, Z0], w: alta ? 1.66 : 2.2, h: 1.16, gir: 0, alz: 17, fov: 30 }, abre: { c: [alta ? .13 : .06, alta ? .84 : .76, Z0], w: alta ? 1.42 : 1.6, h: .98, gir: -10, alz: alta ? 22 : 28, fov: 30 }, conSal: { c: [alta ? -.16 : .06, .76, Z0], w: alta ? 1 : 1.6, h: .98, gir: -10, alz: 28, fov: 30 }, maqueta: { c: [alta ? .06 : .3, 1.0, Z0], w: alta ? 1.35 : 1.75, h: .92, gir: 0, alz: 7, fov: 30 }, mesaFin: { c: [alta ? .1 : .3, .84, Z0], w: 1.8, h: .98, gir: -4, alz: 18, fov: 30 } }[n]; },
    sitio(n, S, alta) { return n === 'tabla' ? K.pos(alta ? .66 : cx + W / 2 + .4, 0, alta ? ZT + .75 : ZT + .28, [0, alta ? -.35 : -.3, 0], alta ? .85 : 1.14) : K.pos(alta ? .62 : 1.02, 0, Z0 - (alta ? .62 : .32), [0, -.34, 0], 1.12); },
    baja: () => K.pos(MAQ[0] + .04, MAQ[1] - .02, MAQ[2] + .03, [0, 0, 0], .02),
  };
}
return { abrir, MAQ, ESC };
});

})();
// herramientas/teoria-mundos/escenario.js
;(function () {
/* Quien pinta: los mundos, la cámara, Tilo y los dos traslados. Recibe el estado de viaje.js y no guarda nada de la lección.
     «crece»: la cámara baja hasta la maqueta y, desde el centro, se abre el mundo de verdad. Las dos pistas calzan porque son la misma a otra escala.
     «puerta»: Tilo barre con la mano derecha y de ahí se abre un círculo con el otro lugar.
     «marco»: la pizarra es una ventana. Lo dibujado es el otro lugar visto desde su toma, así que al abrirse el trazo calza con la cosa; al volver,
     el lugar se encoge hasta su sitio en la pizarra y queda en trazos, al lado de la cuenta (docs/formas-de-explicar.md).
   El compañero no se queda sentado en su disco: se acerca a lo que explica, pasa por detrás, sube flotando o camina, y vuelve (nucleo/paseo.js). A dónde va lo dice la lección con `junto` y `piso`
     de acciones.js, al lado de un punto del mundo; dónde queda exactamente se calcula aquí, con la toma que se está viendo, para que no tape la cosa ni salga del cuadro.
   Cada mundo dice qué es suyo: `tomas` (dónde mira la cámara) y `sitios` (dónde se para el compañero). La lección trae sus mundos en `L.mundos(K, op, root)`.
   Escenario.abrir({ lienzo | contexto, THREE, medida, quieto, … }) → { cargar(leccion), pinta(S, dt, gestos), tocar… } */
(function (root) {
'use strict';
const P = root.Personaje, A = root.AulaPersonajes, Mg = root.PizarraMagica, Ps = root.Paseo, lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, u) => a + (b - a) * u, G = Math.PI / 180, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const NH = P.NB * 3;
// Gestos de este sitio, escritos para el lado D y hechos con la derecha de Tilo (lado I: la izquierda de quien lo mira).
const LADO = { aDx: null, aDy: null, aDz: null, rD: null, fD: null, dD: null, eD: null };
const GESTOS = {
  proyecta: [[0, { aDx: .2, aDy: -.4, aDz: .5, rD: 40, pi: 4 }], [.2, { aDx: .3, aDy: .1, aDz: .86, rD: 86, fD: -16, pi: -2, hl: -3 }], [.9, { aDx: .5, aDy: .02, aDz: .8, fD: -4 }], [1.7, Object.assign({ pi: 0, hl: 0 }, LADO)]],
  llama: [[0, { aDx: .5, aDy: .2, aDz: .6, rD: 60, hl: 6 }], [.24, { aDx: .3, aDy: .42, aDz: .4, fD: 40 }], [.5, { aDx: .5, aDy: .2, aDz: .62, fD: -10 }], [.76, { aDx: .3, aDy: .42, aDz: .4, fD: 40 }], [1.15, Object.assign({ hl: 0 }, LADO)]],
  barre: [[0, { aDx: -.3, aDy: .1, aDz: .7, pg: -14, rD: 30, pi: 3 }], [.26, { aDx: .95, aDy: .3, aDz: .4, pg: 16, rD: 60, fD: -14, pi: -2 }], [.85, { aDx: .85, aDy: .2 }], [1.35, Object.assign({ pg: 0, pi: 0 }, LADO)]],
};
/** Cómo se mueve cada quien dentro de un mundo (docs/pizarra-viva.md): la forma de su luz, lo que tarda su brazo y si la cámara va en curva. Bruna frena en seco: eso lo pone su lección. */
const MANERA = { faro: { luz: 'quiebra', brazo: .2 }, neri: { luz: 'onda', brazo: .36, arco: .16 }, bruna: { luz: 'recta', brazo: .17, derecho: 1 } }, LISA = { brazo: .28 };
const UNA = new Set(['abre', 'saluda', 'espera', 'ofrece', 'proyecta', 'llama', 'barre', 'acompaña']);

function abrir(op) {
  const T = op.THREE, K = root.Taller3D.abrir(T), quieto = op.quieto || (() => false), r = new T.WebGLRenderer(Object.assign({ antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' }, op.contexto ? { canvas: op.lienzo, context: op.contexto } : { canvas: op.lienzo })); r.info.autoReset = false;
  r.outputColorSpace = T.SRGBColorSpace; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = 1; r.setClearColor('#efe6da');
  let L = null, mundos = {}, W = 1, H = 1, util = 1, techo = 0, dpr = 1, hora = 0, suyo, nodo, som, actor, ficha, uH, uB, uL, uDaSol, hilos, aros, apoyo = {}, ultima = {}, reparto = { clave: '', r: [] }, puerta = null, sen = 0;
  /** Cada mano: cuánto va alzada (k), dónde va la muñeca (b) y hasta qué puntos lanza su luz (p, hasta dos). */
  const mano = { I: { k: 0, b: null, p: [] }, D: { k: 0, b: null, p: [] } };
  const cam = new T.PerspectiveCamera(40, 1, .1, 900), M4 = () => new T.Matrix4(), v3 = K.v3;

  // ---------- Medidas ----------
  /** Lo útil es la franja de arriba: abajo van el subtítulo y las opciones. El mundo sigue por detrás. */
  /** `u`: alto libre para el mundo; `t`: dónde empieza (debajo del título). */
  function medida(w, h, u, d = 1, t = 0) { techo = t; if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; r.setPixelRatio(d); r.setSize(w, h, false); } util = u || h; for (const m of Object.values(mundos)) if (m.gira) m.gira(alta()); }
  const alta = () => W / util < 1.4;

  // ---------- Tilo ----------
  async function traerTilo(json, malla) {
    const quien = L.quien || 'tilo', f = await json(`personajes/${quien}.json`), b = await malla(`personajes/${quien}-0`); ficha = Object.assign({}, Mg.diestra(f), { gestos: Object.assign({}, f.gestos, GESTOS) });
    const geo = A.geometria(T, Mg.guarda(P.abrir(Object.assign({}, f.niveles[0], { colores: f.colores }), b), f)); actor = P.actor(ficha, { quieto, semilla: 8 }); uH = { value: new Float32Array(NH * 4) }; uB = { value: new Float32Array(P.NBOCA * 3) }; uDaSol = { value: 1 };
    uL = { uSol: { value: v3(0, 1, 0) }, uColorSol: { value: v3(1, 1, 1) }, uCielo: { value: v3(1, 1, 1) }, uPiso: { value: v3(1, 1, 1) }, uBorde: { value: v3(1, 1, 1) } }; nodo = new T.Mesh(geo, A.material(T, Object.assign({ uH, uB, uDaSol }, uL))); nodo.frustumCulled = false; nodo.castShadow = true;
    // La sombra sigue al cuerpo que se mueve, no a la malla quieta.
    const md = new T.MeshBasicMaterial(); md.onBeforeCompile = s => { s.uniforms.uH = uH; s.uniforms.uB = uB; s.vertexShader = `attribute vec4 hue, pes, extra; uniform vec4 uH[${NH}]; uniform vec3 uB[${P.NBOCA}];\n` + s.vertexShader.replace('#include <begin_vertex>', 'vec3 p0 = position; int bo = int(extra.x + .5); if (bo > 0) p0 = uB[bo - 1]; vec4 f0 = vec4(0.), f1 = vec4(0.), f2 = vec4(0.); for (int k = 0; k < 4; k++) { int h = int(hue[k] + .5) * 3; f0 += pes[k] * uH[h]; f1 += pes[k] * uH[h + 1]; f2 += pes[k] * uH[h + 2]; } vec4 q0 = vec4(p0, 1.); vec3 transformed = vec3(dot(f0, q0), dot(f1, q0), dot(f2, q0));'); }; md.customProgramCacheKey = () => 'personaje-hondo'; nodo.customDepthMaterial = md;
    som = A.sombras(T, 1); suyo = new T.Group(); suyo.matrixAutoUpdate = false; suyo.add(som.nodo, nodo, hacerPlumon(), hacerAros()); actor.poner(0, 0, 0); actor.asentar(1);
  }
  const doble = (m, uno, s) => { const a = v3(), q = new T.Quaternion(), e = v3(), b = v3(), q2 = new T.Quaternion(), e2 = v3(); m.decompose(a, q, e); uno.decompose(b, q2, e2); return { a, q, e, b, q2, e2, s }; };
  /** De un sitio a otro, por el aire: sube un arco y cambia de tamaño en proporción. */
  function entre(A0, B0, u) { if (u >= 1) return B0; if (u <= 0) return A0; const d = doble(A0, B0), l = d.a.distanceTo(d.b), p = d.a.clone().lerp(d.b, u), k = Math.pow(d.e2.x / d.e.x, u) * d.e.x; if (Math.abs(d.e2.x / d.e.x) < .2 || Math.abs(d.e2.x / d.e.x) > 5) { const w = (k - d.e.x) / (d.e2.x - d.e.x); p.copy(d.a).lerp(d.b, w); } p.y += (MANERA[L.quien] || LISA).derecho ? 0 : Math.sin(Math.PI * u) * Math.min(l * .16, 3); return M4().compose(p, d.q.slerp(d.q2, suave(u)), v3(k, k, k)); }

  // ---------- La cámara ----------
  /** Una toma se vuelve una mirada: { c, d, gir, alz, fov, dx, dy }. Cabe en lo que haya de pantalla; en PC lo que se explica va a la izquierda y Tilo a la derecha. */
  function mirada(m, n, S, a = W / util) {
    const q = m.toma(n, S, alta()), t = Math.tan(q.fov * G / 2), pc = !alta(), w = q.w / (pc && q.al ? .62 : 1), d = Math.max(q.h / 2 / t / .97, w / 2 / (t * a));
    // En celular, lo que se explica sube hasta el borde y deja abajo el sitio de Tilo.
    return { c: q.c, d, gir: q.gir * G, alz: q.alz * G, fov: q.fov, dx: pc && q.al ? -.24 : 0, dy: !pc && q.al ? lim(.95 - q.h / 2 / (t * d), 0, .43) : 0, q };
  }
  const aMundo = (q, M, esc, giro) => ({ c: v3(...q.c).applyMatrix4(M).toArray(), d: q.d * esc, gir: q.gir + giro, alz: q.alz, fov: q.fov, dx: q.dx, dy: q.dy });
  function mezcla(a, b, u) { if (u <= 0) return a; if (u >= 1) return b; const f = b.d / a.d, lejos = f > 2.2 || f < .45, d = Math.pow(f, u) * a.d, w = lejos ? (d - a.d) / (b.d - a.d) : u, o = { c: a.c.map((x, i) => mez(x, b.c[i], w)), d }; for (const k of ['gir', 'alz', 'fov', 'dx', 'dy']) o[k] = mez(a[k], b[k], u); const ar = (MANERA[L.quien] || LISA).arco; if (ar) o.gir += ar * Math.sin(Math.PI * u) * (b.c[0] < a.c[0] ? -1 : 1); return o; }
  /** `F`: el marco por donde se mira, si no es la pantalla entera: { v, u } en píxeles (lo que se pinta y lo útil). */
  function pon(q, F) {
    const v = F ? F.v : [0, 0, W, H], z = F ? F.u : [0, techo, W, util];
    const f = [Math.sin(q.gir) * Math.cos(q.alz), Math.sin(q.alz), Math.cos(q.gir) * Math.cos(q.alz)], C = v3(...q.c); cam.fov = q.fov; cam.aspect = z[2] / z[3]; cam.position.copy(C).addScaledVector(v3(...f), q.d); cam.up.set(0, 1, 0); cam.lookAt(C); cam.near = q.d < 1 ? q.d * .12 : Math.min(.5, q.d * .05); cam.far = q.d < 1 ? Math.max(14, q.d * 900) : 900;
    // El encuadre se corre sin girar la cámara: así la altura no se deforma.
    cam.setViewOffset(z[2], z[3], v[0] - z[0] - q.dx * z[2] / 2, v[1] - z[1] + q.dy * z[3] / 2, v[2], v[3]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return 2 * Math.tan(q.fov * G / 2) / z[3];
  }
  /** Tilo cerca del vidrio, de pie sobre su disco (o su roca): siempre en la misma esquina y del mismo tamaño, mire a donde mire la toma. */
  function alFrente(q, m, a = W / util) {
    const t = Math.tan(q.fov * G / 2), pc = !alta(), al = pc ? .66 : m.nombre === 'cascada' ? .345 : .37, z = 1.24 * 1.6 / (2 * t * al), nx = pc ? .62 : .6, ny = pc ? -.86 : -.93, f = v3(-Math.sin(q.gir) * Math.cos(q.alz), -Math.sin(q.alz), -Math.cos(q.gir) * Math.cos(q.alz)), d = v3(Math.cos(q.gir), 0, -Math.sin(q.gir)), u = d.clone().cross(f), o = v3(...q.c).addScaledVector(f, -q.d);
    o.addScaledVector(f, z).addScaledVector(d, (nx - q.dx) * t * z * a).addScaledVector(u, (ny - q.dy) * t * z); // Si la toma mira desde arriba, su disco se inclina con ella: se le ve de pie y no caído.
    const vuelca = new T.Quaternion().setFromAxisAngle(d, -Math.max(0, q.alz - .42) * .95); return M4().compose(o, vuelca.multiply(new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), q.gir - (pc ? .3 : .2))), v3(1.6, 1.6, 1.6));
  }

  // ---------- Dónde está Tilo ----------
  /** «junto:farol:lado=D:al=.5» → { en: 'aire', punto, lado, al… }. «piso:…» es lo mismo, de pie. */
  const leidos = {}; function lugarDe(n) {
    if (leidos[n] !== undefined) return leidos[n]; const [en, punto, ...l] = n.split(':'); if (en !== 'junto' && en !== 'piso') return leidos[n] = null;
    return leidos[n] = Object.assign({ en, punto }, Object.fromEntries(l.map(x => x.split('=')).map(([k, v]) => [k, k === 'lado' ? v : +v])));
  }
  /* De la cámara al mundo y al revés. Un lugar en la cámara: x e y en la pantalla (el alto útil va de −1 a 1), d la distancia, al qué parte del alto mide él. Así, aunque la toma se mueva, no se sale del cuadro. */
  const ALTO = 1.24; function ejes(q) { const f = v3(-Math.sin(q.gir) * Math.cos(q.alz), -Math.sin(q.alz), -Math.cos(q.gir) * Math.cos(q.alz)), d = v3(Math.cos(q.gir), 0, -Math.sin(q.gir)); return { f, d, u: d.clone().cross(f), o: v3(...q.c).addScaledVector(f, -q.d), t: Math.tan(q.fov * G / 2), a: W / util }; }
  function enCamara(p, q, e = ejes(q)) { const w = v3(...p).sub(e.o), z = Math.max(1e-3, w.dot(e.f)); return { x: w.dot(e.d) / (e.t * z) + q.dx * e.a, y: w.dot(e.u) / (e.t * z) + q.dy, d: z }; }
  const deCamara = (v, q, e = ejes(q)) => e.o.clone().addScaledVector(e.f, v.d).addScaledVector(e.d, (v.x - q.dx * e.a) * e.t * v.d).addScaledVector(e.u, (v.y - q.dy) * e.t * v.d);
  const tamano = (al, d, e) => al * 2 * e.t * d / ALTO;
  /** La cosa a la que se acerca: { c: su centro, r: su medio ancho, h: su medio alto, piso: la altura de lo que la sostiene, o null si cuelga }. La da el mundo (`m.bulto`); si no, es el punto que se señala. */
  const cosa = (n, m, S) => Object.assign({ c: m.punto(n, S), piso: null }, m.bulto && m.bulto(n, S));
  /** Al lado de una cosa: en el aire o de pie. Nunca más abajo que lo que la sostiene. */
  function alLado(L0, m, S, q) {
    const e = ejes(q), bu = cosa(L0.punto, m, S), P = bu.c, c = enCamara(P, q, e), cel = alta(), al = (L0.al || .5) * (cel ? .62 : 1), ra = L0.r === undefined ? (bu.r ? bu.r / (e.t * c.d) : .18 * (cel ? .8 : 1)) : L0.r, r = [ra, bu.h ? bu.h / (e.t * c.d) : ra], v = Ps.junto({ x: c.x, y: c.y, r, al, a: e.a, lado: L0.lado, alto: L0.alto || 0, an: cel ? .26 : .3 }), izq = v.x < c.x, g = q.gir + (v.lado === 'arriba' || v.lado === 'abajo' ? 0 : izq ? .42 : -.42);
    v.d = c.d * (1 - .06 * (L0.en === 'junto')); let p = deCamara(v, q, e); const s = bu.piso, k = tamano(al, v.d, e), min = L0.en === 'piso' ? (s === null ? 0 : s) : s === null ? -1e9 : s + .1 * k;
    // De pie, baja por la línea de la vista hasta lo que pisa; en el aire, sube si quedaría metido en la mesa.
    if (L0.en === 'piso') { p = v3(...P).addScaledVector(e.d, (v.x - c.x) * e.t * c.d).addScaledVector(v3(Math.sin(q.gir), 0, Math.cos(q.gir)), (L0.hacia || 0)); p.y = min; } else if (p.y < min) p.y = min;
    const vuelca = L0.en === 'piso' ? new T.Quaternion() : new T.Quaternion().setFromAxisAngle(e.d, -Math.max(0, q.alz - .42) * .95); return M4().compose(p, vuelca.multiply(new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), g)), v3(1, 1, 1).multiplyScalar(L0.talla || k));
  }
  function sitio(n, m, S, q) {
    const L0 = lugarDe(n); if (L0) return alLado(L0, m, S, q); const de = Object.values(mundos).find(w => w.sitios && w.sitios.includes(n)); if (de) return de.sitio(n, S, alta()); if (n === 'carro') { const a = mundos.parque.asiento(S); return m === mundos.aula ? M4().multiplyMatrices(mundos.aula.MA, a) : a; } return alFrente(q, m);
  }
  /** ¿En ese sitio está en el aire? En el disco, en `piso` y en los sitios de siempre pisa. */
  const enAire = (n, m) => { const q = lugarDe(n); return q ? q.en === 'junto' : !!(m.vuelan && m.vuelan.includes(n)); };
  /** El disco es donde espera: aparece cuando vuelve y se va cuando sale. */
  const enDisco = (n, m) => n !== 'carro' && !lugarDe(n) && !(m.delante && m.sitios && m.sitios.includes(n));
  /* El viaje. Se calcula en la cámara: el camino es el de cada uno (Paseo), pasa por detrás de la cosa si queda al medio y no se sale del cuadro. Devuelve dónde va y qué hace el cuerpo. */
  let cuerpo = { va: null, rueda: 0, pliega: 0, aire: 0, detras: 0, anda: null }, antesV = null, paseando = null;
  function viaje(S, m, q, dt) {
    const n = S.tilo, b = sitio(n.a, m, S, q), e = ejes(q), v3de = M => { const p = v3(), g = new T.Quaternion(), s = v3(); M.decompose(p, g, s); return Object.assign(enCamara(p.toArray(), q, e), { g, k: s.x, p }); }, B = v3de(b), va = n.u < 1 && n.de !== n.a, Lb = lugarDe(n.a), La = va ? lugarDe(n.de) : null; B.al = B.k * ALTO / (2 * e.t * B.d);
    let M = b, V = B, c = { rueda: 0, pliega: 0, aire: +enAire(n.a, m), detras: 0, anda: null };
    if (!va) paseando = null; else {
      const a = sitio(n.de, m, S, q), A0 = v3de(a); A0.al = A0.k * ALTO / (2 * e.t * A0.d); const aPie = n.modo === 'camina' && Math.abs(A0.k / B.k - 1) < .25 && Math.abs(A0.p.y - B.p.y) < .02 * B.k;
      if (aPie) { c = { rueda: 0, pliega: 0, aire: 0, detras: 0, anda: { clave: n.de + n.a, a, b, u: n.u } }; M = a; V = B; }
      else {
        // Si la cámara ya se le fue encima o lo dejó de lado, parte de ahí y enseguida entra en cuadro: no pasa gigante delante del vidrio.
        { const z = suave(n.u * 5), al = Math.min(A0.al, Math.max(.62, B.al)), an = .3 * 2 * al; A0.al = mez(A0.al, al, z); A0.x = mez(A0.x, lim(A0.x, -e.a + an, e.a - an), z); A0.y = mez(A0.y, lim(A0.y, -1.05, Math.max(-1.05, .97 - 2 * al)), z); A0.d = mez(A0.d, Math.max(A0.d, B.d * .3), z); }
        const u = n.u, w = Ps.paso(ficha.id || L.quien, u), al = mez(A0.al, B.al, w.s), h = 2 * al, lar = Math.min(3.2 * h, Math.hypot(B.x - A0.x, B.y - A0.y) + .12 * h), dx = B.x - A0.x, dy = B.y - A0.y, l = Math.hypot(dx, dy) || 1; V = { al, g: A0.g.clone().slerp(B.g, suave(w.s)) };
        V.x = mez(A0.x, B.x, w.s) - dy / l * w.lado * lar; V.y = mez(A0.y, B.y, w.s) + w.sube * lar + dx / l * w.lado * lar; let d = A0.d * Math.pow(B.d / A0.d, w.s) * (1 - .5 * w.hondo);
        // Si la cosa queda al medio, da la vuelta por detrás: nunca cruza por delante.
        const Lq = Lb || La; if (Lq) { const Cm = cosa(Lq.punto, m, S), C = enCamara(Cm.c, q, e), x0 = A0.x - C.x, x1 = B.x - C.x; if (x0 * x1 < 0 && Math.abs(B.y - C.y) < 1.3) { const R = Math.max(Math.abs(x1), .3) * e.t * C.d, por = suave(1 - Math.abs(V.x - C.x) / Math.max(.25, Math.min(Math.abs(x0), Math.abs(x1)))), atras = C.d + R * 1.05; if (q.alz > .6) V.y = mez(V.y, Math.max(V.y, Math.min(.97 - 2 * V.al, C.y + (Cm.h || Cm.r || .2) / (e.t * C.d) + .04)), por); /* vista desde arriba, «detrás» quedaría fuera de cuadro: le pasa por encima */ else { d = mez(d, Math.max(d, atras), por); V.al = al * mez(1, mez(A0.d, B.d, w.s) / atras, por * (B.d / A0.d > .5 && B.d / A0.d < 2 ? 1 : 0)); c.detras = +(d > C.d * 1.02 && por > .02); } } }
        V.d = d; const an = .3 * 2 * V.al; V.x = lim(V.x, Math.min(A0.x, B.x, -e.a + an), Math.max(A0.x, B.x, e.a - an)); V.y = lim(V.y, Math.min(A0.y, B.y), Math.max(A0.y, B.y, .97 - 2 * V.al));
        const p = deCamara(V, q, e), s = Lq ? cosa(Lq.punto, m, S).piso : null, k = tamano(V.al, V.d, e); if (s !== null && c.detras && p.y < s + .1 * k) p.y = s + .1 * k; M = M4().compose(p, V.g, v3(k, k, k));
        c.rueda = w.rueda; c.pliega = w.pliega; c.aire = +(u > .02 && (u < .94 || enAire(n.a, m)) || enAire(n.de, m) && u < .94);
      }
    }
    // Qué tan rápido va, en metros de su cuerpo: con eso se inclina y lo que cuelga se atrasa.
    const y = { x: V.x, y: V.y, d: Math.log(V.d), al: V.al }; if (dt > 0 && antesV && dt < .2) { const k = ALTO / (2 * y.al) / dt; c.va = [(y.x - antesV.x) * k, (y.y - antesV.y) * k, (antesV.d - y.d) / dt * .5]; } else c.va = [0, 0, 0]; c.nuevo = !antesV; if (dt > 0) antesV = y; cuerpo = c; c.V = V; return M;
  }
  /** Lo que dice el viaje, hecho cuerpo: flota, pisa o camina. Devuelve la matriz con que se pinta. */
  function mueveCuerpo(base, calma) {
    const c = cuerpo; if (c.anda) {
      const k = c.anda.clave; if (paseando !== k) { paseando = k; actor.lleva(null); actor.poner(0, 0, 0); const p = v3(), g = new T.Quaternion(), s = v3(); M4().copy(c.anda.a).invert().multiply(c.anda.b).decompose(p, g, s); const f = v3(0, 0, 1).applyQuaternion(g); actor.andar([[p.x, p.z]], { giro: Math.atan2(f.x, f.z) }); } actor.avance(c.anda.u); return;
    }
    if (actor.andando || actor.lugar.x || actor.lugar.z || actor.lugar.g) actor.poner(0, 0, 0); if (c.aire) actor.lleva(c.va, { rueda: c.rueda, pliega: c.pliega, calma, ya: c.nuevo }); else actor.lleva(null);
  }
  const MUNDO = n => { for (const [k, m] of Object.entries(mundos)) if (m.tomas.includes(n)) return k; throw new Error(`Ningún mundo tiene la toma «${n}»`); };
  /** La mirada de una toma, dicha en los metros de otro mundo. Un mundo que nace dentro de otro lo dice con `ancla`: { en, M, esc, giro }. */
  function miradaEn(m, n, S) { const de = mundos[MUNDO(n)], q = mirada(de, n, S); if (de === m) return q; const an = de.ancla, bn = m.ancla; if (an && mundos[an.en] === m) return aMundo(q, an.M, an.esc, an.giro); if (bn && mundos[bn.en] === de) return aMundo(q, bn.M.clone().invert(), 1 / bn.esc, -bn.giro); const au = mundos.aula; if (!au) return null; if (m === au && de === mundos.parque) return aMundo(q, au.MA, au.ESC, au.GIRO); if (m === mundos.parque && de === au) return aMundo(q, au.MA.clone().invert(), 1 / au.ESC, -au.GIRO); return null; }

  function luces(m) { const l = m.luces; uL.uSol.value.set(...l.dir).normalize(); uL.uColorSol.value.set(...l.sol); uL.uCielo.value.set(...l.cielo); uL.uPiso.value.set(...l.piso); uL.uBorde.value.set(...l.borde); }
  function sombra(m, q) { if (!m.sol) return; const s = m.sol, R = lim(q.d * .62, m.foco || 9, 34), c = s.shadow.camera, p = v3(...q.c); s.target.position.copy(p); s.position.copy(p).addScaledVector(v3(...m.dirSol).normalize(), 90); if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 190; c.updateProjectionMatrix(); } s.target.updateMatrixWorld(); }

  // ---------- Lo que lleva: el plumón escribe y el brazalete mueve, con la mano que esté más cerca ----------
  /** El mismo plumón de la pizarra (app/pizarra/escenario.js). La punta está en el origen y el cuerpo sube por y. */
  let plumon; const eje = v3(0, 1, 0);
  function hacerPlumon() {
    const torno = (...p) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 14), b = c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, fog: false }), tinta = [torno([.0015, 0], [.0042, .004], [.0045, .012], [.0085, .022]), torno([0, .18], [.0124, .18], [.0124, .222], [.0095, .23], [0, .23]), torno([.0122, .046], [.0122, .06])].map(g => new T.Mesh(g, b('#2d2340')));
    plumon = new T.Group(); plumon.add(new T.Mesh(torno([0, .022], [.0085, .022], [.0115, .034], [.0118, .185], [0, .185]), b('#f6f1e7')), ...tinta); plumon.traverse(m => { m.frustumCulled = false; }); plumon.tinta = c => { for (const m of tinta) m.material.color.set(c); }; plumon.scale.setScalar(1.5); plumon.visible = false; return plumon;
  }
  /** Un punto dicho en un hueso, en los metros de Tilo. */
  function enHueso(p, hueso) { const M = actor.huesos, o = P.N[hueso] * 12; return v3(...[0, 1, 2].map(i => M[o + 4 * i] * p[0] + M[o + 4 * i + 1] * p[1] + M[o + 4 * i + 2] * p[2] + M[o + 4 * i + 3])); }
  const palma = (q, l = .62) => [0, 1, 2].map(i => ficha.j['man' + q][i] + (ficha.j['ded' + q][i] - ficha.j['man' + q][i]) * l);
  /** El plumón va en la derecha, y solo en la pizarra: apunta a donde escribe, un poco alzado para que se le vea entero. Si con esa mano mueve algo, lo recuesta sobre el antebrazo. */
  let escribe = false;
  function empuna(S, m) {
    plumon.visible = !!m.tablero; if (!plumon.visible) return; const C = enHueso(palma('I'), 'manI'), suelto = enHueso([palma('I')[0], palma('I')[1] + .3, palma('I')[2] + 1], 'manI').sub(C).normalize(), w = mano.I, k = suave(w.k);
    if (k > 0 && w.p[0]) suelto.lerp(escribe ? v3(...w.p[0]).applyMatrix4(inv).sub(C).normalize().multiplyScalar(.8).add(v3(-.1, .5, .3)).normalize() : enHueso(ficha.j.antI, 'antI').sub(C).normalize(), k).normalize(); plumon.position.copy(C).addScaledVector(suelto, escribe ? .15 : .15 + .09 * k); plumon.quaternion.setFromUnitVectors(eje, suelto.negate()); const c = m.tablero.tinta(S); if (plumon.c !== c) plumon.tinta(plumon.c = c);
  }
  /** El brazalete presta su luz: un aro se prende en la muñeca que trabaja, sea la suya o la otra. Así se ve con cuál mueve. */
  function hacerAros() { const g = new T.Group(); aros = {}; for (const l of ['I', 'D']) { const a = new T.Mesh(new T.TorusGeometry(1, .13, 8, 40), new T.MeshBasicMaterial({ color: '#ffc94a', transparent: true, depthWrite: false, fog: false })); a.frustumCulled = false; a.renderOrder = 39; a.visible = false; g.add(a); aros[l] = a; } return g; }
  function prendeAros() {
    const B = ficha.brazalete; if (!B) return; for (const l of ['I', 'D']) { const a = aros[l], k = l === 'I' && escribe ? 0 : suave(mano[l].k), s = l === 'I' ? -1 : 1, c = [s * B.c[0], B.c[1], B.c[2]], o = enHueso(c, 'ant' + l); a.visible = k > .02; if (!a.visible) continue; a.position.copy(o); a.quaternion.setFromUnitVectors(v3(0, 0, 1), enHueso([c[0] + s * B.u[0], c[1] + B.u[1], c[2] + B.u[2]], 'ant' + l).sub(o).normalize()); a.scale.setScalar(B.r * (l === 'I' ? .86 : 1.06) * (1 + .05 * Math.sin(hora * 5))); a.material.opacity = .9 * k; }
  }

  // ---------- Los brazos y la mirada ----------
  const inv = M4(), loc = v3(); let ultGesto = '', miro = null;
  function actua(S, m, base, dt) {
    inv.copy(base).invert(); const a = p => loc.set(...p).applyMatrix4(inv).toArray(), ojo = cam.position.toArray(), carro = S.tilo.a === 'carro' && S.tilo.u > .5;
    const lista = q => [].concat(q || []), centro = l => [0, 1, 2].map(i => l.reduce((t, p) => t + p[i], 0) / l.length);
    let mi = S.mira === 'alumno' || S.mira === 'camara' || !S.mira ? a(ojo) : a(centro(lista(S.mira).map(n => m.punto(n, S)))); const l = Math.hypot(...mi) || 1; if (l > 6) mi = mi.map(x => x * 6 / l); if (S.mira !== 'alumno' && S.mira) mi[2] = Math.max(mi[2], .5 * Math.abs(mi[0]), .3 * Math.abs(mi[1])); actor.mirar(mi); actor.expresion(L.CARA[S.cara] || S.cara || 'E0');
    // Escribe con la derecha, la del plumón. Lo demás lo señala la mano más cercana, y si son varias cosas, las dos (PizarraMagica.reparte). Cerca se mide como lo ve el alumno: en la pantalla, a la distancia de él.
    const quiere = carro || cuerpo.anda ? [] : lista(S.senala).slice(0, 4), J = ficha.j, h = { I: J.braI, D: J.braD }, v = m.parqueV || 0, en = cam.position, fondo = p => { const o = v3(0, .6, 0).applyMatrix4(base).sub(en), d = v3(...p).sub(en), f = v3(0, 0, -1).applyQuaternion(cam.quaternion), z = d.dot(f); return z > .01 ? en.clone().addScaledVector(d, o.dot(f) / z).applyMatrix4(inv).toArray() : a(p); };
    const P = quiere.map(n => m.punto(n, S)), toma = { I: [], D: [] }; escribe = quiere[0] === 'pluma'; let gira = 0;
    if (escribe) { const q = a(P[0]), o = h.I, d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], n = Math.hypot(...d) || 1, z = Math.max(d[2] / n, .16), y = d[1] / n, u = [Math.min(d[0] / n, -.62 * Math.abs(y), -.12), y, z], k = Math.hypot(...u); toma.I = [P[0]]; mano.I.q = u.map((x, i) => o[i] + x / k * Math.min(.3, n)); }
    else if (P.length) {
      const Q = P.map(fondo), cl = quiere.join(), R = Mg.reparte(Q, h, quiere.length > 1 && reparto.clave !== cl ? [] : reparto.clave === cl ? reparto.r : quiere.map(() => reparto.r[0])); reparto = { clave: cl, r: R.r }; gira = R.gira; R.r.forEach((w, i) => toma[w].push(P[i])); for (const w of ['I', 'D']) if (R.b[w]) mano[w].q = R.b[w];
    }
    // La luz barre de una cosa a la otra en vez de saltar.
    const M = MANERA[L.quien] || LISA, pasa = quieto() || dt > .2 ? 1 : 1 - Math.exp(-dt * 4 / M.brazo); for (const w of ['I', 'D']) { const o = mano[w], si = toma[w].length > 0; if (si) { const nuevo = o.k < .05; o.b = nuevo || !o.b ? o.q : o.b.map((x, i) => mez(x, o.q[i], pasa)); o.p = toma[w].map((p, i) => { const d = o.p[i]; return nuevo || !d || escribe ? p : d.map((x, j) => mez(x, p[j], pasa)); }); } o.k = quieto() ? +si : lim(o.k + (si ? dt / M.brazo : -dt / .16), 0, 1); if (!si && o.k <= 0) o.p = []; }
    if (!carro) mueveCuerpo(base, reposa ? .12 : toma.I.length + toma.D.length ? .45 : 1);
    if (carro) { const agarre = [[-.2, .55, .2], [.2, .55, .2]]; actor.toca('I', agarre[0], .9, .3); actor.toca('D', agarre[1], .9, .3); const w = suave(v / 16) * (1 - S.hielo); actor.postura({ pi: -4 * w, hi: 4 * w, oIa: -30 * w, oDa: -30 * w, oIr: 12 * w, oDr: 12 * w, qa: 16 * w, est: .02 * w }); }
    else { for (const w of ['I', 'D']) actor.toca(w, toma[w].length ? mano[w].b : null, 0, .3); const I = toma.I.length, D = toma.D.length; actor.postura(I && D ? { cg: 15 * gira, pg: 24 * gira, pi: 1.5, rI: -30, rD: 30 } : I ? { dI: 1, pg: -5, pi: 1 } : D ? { dD: 1, pg: 5, pi: 1 } : mano.I.k + mano.D.k > .02 ? { pi: 1 } : (m.actitud && m.sitios.includes(S.tilo.a) && m.actitud(S)) || {}); }
    if (dt > 0) { let d = Math.min(dt, .1); while (d > 0) { actor.paso(Math.min(.025, d)); d -= .025; } } else actor.paso(0); uH.value.set(actor.huesos); uB.value.set(actor.boca); { const g = actor.lugar; if (g.x || g.z || g.g) { suyo.matrix.copy(base).multiply(K.pos(g.x, 0, g.z, [0, g.g, 0])); suyo.updateMatrixWorld(true); } }
    if (carro && v > 2 && !S.hielo) aire(v); // la punta de la bufanda aletea con el viento
    ['I', 'D'].forEach((q, j) => { const p = actor.info['pie' + q], al = Math.max(0, p[1] - ficha.suela), k = .125 + al * .5; som.pon(0, j, p[0], p[2] + .022, k, 0, 0, k * 1.32, .42 / (1 + al * 13)); }); som.pon(0, 2, .05, .02, .3, 0, 0, .16, .16); som.nodo.visible = !carro && !cuerpo.aire;
  }
  function aire(v) { const w = suave(v / 14), an = (.5 + .35 * Math.sin(hora * 17)) * w; for (const [h, k] of [['tel1', .55], ['tel2', 1.1]]) { const o = P.N[h] * 12, X = uH.value, j = ficha.j[h], c = Math.cos(an * k), s = Math.sin(an * k), p = [0, 1, 2].map(i => X[o + 4 * i] * j[0] + X[o + 4 * i + 1] * j[1] + X[o + 4 * i + 2] * j[2] + X[o + 4 * i + 3]); for (let q = 0; q < 4; q++) { const x = X[o + q] - (q === 3 ? p[0] : 0), y = X[o + 4 + q] - (q === 3 ? p[1] : 0); X[o + q] = x * c - y * s + (q === 3 ? p[0] : 0); X[o + 4 + q] = x * s + y * c + (q === 3 ? p[1] : 0); } } }
  const manoEnMundo = (w, base) => (w === 'I' && escribe && plumon.visible ? plumon.position.clone() : enHueso(palma(w, 1.5), 'man' + w)).applyMatrix4(base).toArray();

  // ---------- Un cuadro ----------
  const capa = new T.Scene(), orto = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1); let hueco, borde;
  function hacerCapa() { hueco = new T.Mesh(new T.CircleGeometry(1, 72), new T.MeshBasicMaterial({ color: '#000' })); Object.assign(hueco.material, { depthTest: false, depthWrite: false, colorWrite: false, stencilWrite: true, stencilFunc: 519, stencilRef: 1, stencilZPass: 7681, stencilZFail: 7681, stencilFail: 7681 }); borde = new T.Mesh(new T.RingGeometry(.985, 1.03, 72), new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, depthTest: false })); capa.add(hueco, borde); }
  const enCirculo = (m, si) => { m.escena.traverse(o => { for (const x of o.material ? [].concat(o.material) : []) { x.stencilWrite = si; x.stencilFunc = si ? 514 : 519; x.stencilRef = 1; } }); };
  function unMundo(m, q, S, base, dt, conTilo, F) {
    const u = pon(q, F), LA = lugarDe(S.tilo.a), suelta = !F && (LA || S.tilo.u < 1 && lugarDe(S.tilo.de)), pisa = LA && LA.en === 'piso' && (S.tilo.u > .96 || cuerpo.anda), aparte = suelta ? !cuerpo.detras && !pisa : m.delante && !Object.values(mundos).some(w => w.sitios && w.sitios.includes(S.tilo.a) && w === m && S.tilo.u > .9), en = aparte ? delante : m.escena; luces(m); en.add(suyo, hilos.g); suyo.matrix.copy(base); suyo.updateMatrixWorld(true); nodo.castShadow = S.tilo.a === 'carro' || !!pisa || !!(m.delante && m.sitios && m.sitios.includes(S.tilo.a)); if (conTilo) actua(S, m, base, dt); empuna(S, m); prendeAros(); const luz = (MANERA[L.quien] || LISA).luz; let j = 0;
    for (const w of ['I', 'D']) for (let i = 0; i < 2; i++) { const o = mano[w], b = o.p[i], x = hilos[j++]; if (!b) { x.pon([0, 0, 0], [0, 0, 0], 0, hora, cam, u); continue; } const c = manoEnMundo(w, base), va = mano.I.p.length + mano.D.p.length; x.pon(c, b, suave((o.k - .35) / .65), hora, cam, u, w === 'I' && escribe ? { tinta: plumon.c } : { camino: z => Mg.camino(c, b, z, hora, luz, va > 1 ? .45 : 1) }); }
    for (const [n, k] of Object.entries(apoyo)) k.visible = false; const ap = apoyo[m.nombre]; if (ap) { en.add(ap); const k = S.tilo.a !== 'carro' && enDisco(S.tilo.a, m) ? (S.tilo.u >= 1 || enDisco(S.tilo.de, m) ? 1 : suave((S.tilo.u - .4) / .45)) : enDisco(S.tilo.de, m) ? 1 - suave(S.tilo.u / .26) : 0; ap.visible = k > .01; ap.matrix.copy(ultima[m.nombre + 'A'] || base).scale(v3(k, k, k)); ap.matrixWorldNeedsUpdate = true; }
    m.letras.traverse(o => { if (o.isSprite) o.visible = false; }); const px = (alta() ? 17 : 22) * (m.letra || 1); for (const [s, k, p] of m.rot || []) { s.position.set(...p); K.escala(s, cam, u, px, k, F ? 0 : W); } sombra(m, q); if (F) vista(F.v); r.render(m.escena, cam); if (aparte) { r.clearDepth(); r.render(delante, cam); } if (F) vista(null);
  }
  // Quien está al frente va en su propia capa: así ningún piso le corta las piernas cuando la toma se acerca mucho.
  const delante = new T.Scene(); { const s = new T.DirectionalLight('#ffe8c8', 1.6); s.position.set(-2, 5, 4); delante.add(new T.HemisphereLight('#fff3e4', '#a08c80', 1.9), s, s.target); }
  const vista = v => { if (v) { const y = H - v[1] - v[3]; r.setViewport(v[0], y, v[2], v[3]); r.setScissor(v[0], y, v[2], v[3]); r.setScissorTest(true); } else { r.setScissorTest(false); r.setViewport(0, 0, W, H); } };

  // ---------- La pizarra que se abre ----------
  /** Lo que se dibuja en la pizarra es el otro mundo visto desde una toma: S.estampa = { mundo, toma, marco }. Por eso el trazo y la cosa calzan. */
  const conTabla = () => Object.values(mundos).find(m => m.tablero); let ultEst = '';
  function trazar(S) {
    const e = S.estampa, m = conTabla(); if (!e || !m || !(S.w_dib > 0)) return; const w = mundos[e.mundo], tb = m.tablero, ll = [e.mundo, e.toma, w.clave(S), alta()].join('/'); if (ultEst === e.marco + ll) return; ultEst = e.marco + ll; w.mueve(S, hora);
    const a = tb.razon(e.marco), q = mirada(w, e.toma, S, a); pon(q, { v: [0, 0, 1000 * a, 1000], u: [0, 0, 1000 * a, 1000] }); const p = v3(); tb.dibujo(e.marco, w.lineas(S).map(l => ({ t: l.t, p: l.p.map(z => { p.set(...z).project(cam); return [(p.x + 1) / 2, (p.y + 1) / 2]; }) })), ll);
  }
  const lienzo2 = new T.Scene(), orto2 = new T.OrthographicCamera(0, 1, 1, 0, -1, 1); let velo = null, lados = [];
  function hacerVelo() { const u = new T.PlaneGeometry(1, 1); u.translate(.5, .5, 0); velo = new T.Mesh(u, new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); lados = [0, 1, 2, 3].map(() => new T.Mesh(u, new T.MeshBasicMaterial({ color: '#b77f45', depthTest: false, depthWrite: false }))); lienzo2.add(velo, ...lados); lados.forEach(l => { l.renderOrder = 2; }); }
  /** Entra por la pizarra o vuelve a ella. El compañero se mete primero y sale después: nunca hay dos a la vista. */
  function porMarco(S, dt, A0, B) {
    const entra = !!A0.tablero, P0 = entra ? A0 : B, O = entra ? B : A0, tb = P0.tablero, mc = S.mundo.marco || 'todo', cam1 = S.camara, u = S.mundo.u, k = suave(lim((entra ? u : 1 - u) * 1.08, 0, 1));
    const qP = miradaEn(P0, entra ? (ultima[P0.nombre + 'N'] || casa(P0)) : cam1.a, S) || mirada(P0, casa(P0), S), bP = sitio(P0.sitios[0], P0, S, qP), chico = z => bP.clone().scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, z)));
    // La pizarra, de frente, dice dónde está su marco en la pantalla.
    unMundo(P0, qP, S, chico(entra ? 1 - suave(u * 3.4) : suave((u - .72) / .28)), entra ? dt : 0, entra); const [a, b] = tb.esquinas(mc).map(p => v3(...p).project(cam)), r0 = [(a.x + 1) / 2 * W, (1 - b.y) / 2 * H, (b.x - a.x) / 2 * W, (b.y - a.y) / 2 * H], F = { v: r0.map((x, i) => mez(x, [0, 0, W, H][i], k)), u: r0.map((x, i) => mez(x, [0, techo, W, util][i], k)) };
    // Junto a la pizarra se mira desde la toma del dibujo; ya lejos de ella, desde la que pide la lección.
    const e = S.estampa, est = S.w_dib > 0 && e && mundos[e.mundo] === O ? e.toma : null, nO = entra ? cam1.a : (ultima[O.nombre + 'N'] || casa(O)), a1 = F.u[2] / F.u[3], q1 = mirada(O, nO, S, a1), qO = est && est !== nO ? mezcla(mirada(O, est, S, a1), q1, suave(lim((k - .3) / .7, 0, 1))) : q1, bO = alFrente(qO, O, a1).scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, entra ? suave((u - .66) / .3) : 1 - suave(u * 3.4))));
    ultima[O.nombre + 'A'] = bO; r.setScissorTest(false); vista(F.v); r.clear(true, true, true); vista(null); unMundo(O, qO, S, bO, entra ? 0 : dt, !entra, F);
    // Encima, el papel con su dibujo: se aclara al entrar y vuelve al salir. Y el marco de madera, que crece con la ventana.
    const [x, y, w, h] = F.v, papel = 1 - suave(lim(k / .42, 0, 1)), [x0, y0, x1, y1] = tb.def.marcos[mc], uv = velo.geometry.attributes.uv; [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([p, q], i) => { const j = [2, 3, 0, 1][i]; uv.setXY(j, p / tb.def.w, q / tb.def.h); }); uv.needsUpdate = true; velo.material.map = tb.textura; velo.material.opacity = papel; velo.visible = papel > .01; velo.position.set(x, H - y - h, 0); velo.scale.set(w, h, 1);
    const g = Math.max(3, h * .024) * (1 - k * .5); [[x - g, H - y, w + 2 * g, g], [x - g, H - y - h - g, w + 2 * g, g], [x - g, H - y - h, g, h], [x + w, H - y - h, g, h]].forEach((q, i) => { lados[i].position.set(q[0], q[1], 0); lados[i].scale.set(q[2], q[3], 1); }); orto2.right = W; orto2.top = H; orto2.updateProjectionMatrix(); r.render(lienzo2, orto2);
    ultima[B.nombre] = entra ? mirada(O, nO, S) : qP; ultima[B.nombre + 'N'] = cam1.a;
  }
  /** Para revisar sin mirar cuadro por cuadro (mirar.js mide): dónde cae su cuerpo en la pantalla, cuánto de cada letrero y de la cosa tapa, y si se sale. */
  function mide(S) {
    const m = mundos[S.mundo.a]; if (!actor || S.mundo.u < 1 || m.tablero || S.tilo.a === 'carro') return null; const J = ficha.j, pt = (p, h) => enHueso(p, h).applyMatrix4(suyo.matrix), w = v3(), e = suyo.matrix.getMaxScaleOnAxis(), px = p => { w.copy(p).project(cam); return [(w.x + 1) / 2 * W, (1 - w.y) / 2 * H]; }, z = p => cam.position.distanceTo(p), esc = p => H / util * util / (2 * Math.tan(cam.fov * G / 2) * z(p));
    const ci = [[[0, J.cabeza[1] + .13, 0], 'cabeza', .17], [J.pecho, 'pecho', .14], [[0, J.cadera[1], 0], 'cadera', .13], [J.pieI, 'pieI', .05], [J.pieD, 'pieD', .05]].map(([p, h, r]) => { const q = pt(p, h); return [...px(q), r * e * esc(q)]; }), dentro = (x, y) => ci.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2]), parte = (x0, y0, x1, y1) => { let n = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) n += dentro(x0 + (x1 - x0) * (i + .5) / 12, y0 + (y1 - y0) * (j + .5) / 6); return n / 72; };
    const letras = []; for (const [s, k] of m.rot || []) { if (k < .5 || !s.visible) continue; const p = s.getWorldPosition(v3()), c = px(p), f = esc(p), a = s.scale.x * f, b = s.scale.y * f, x = c[0] - a * s.center.x, y = c[1] - b * (1 - s.center.y), t = parte(x, y, x + a, y + b); if (t > .05) letras.push([s.userData.t || '', +t.toFixed(2)]); }
    const n = lugarDe(S.tilo.a), q = [].concat(S.senala || [])[0], de = q && q !== 'pluma' ? q : n ? n.punto : null; let tapa = 0; if (de && !cuerpo.detras) { const b = cosa(de, m, S), p = v3(...b.c), c = px(p), r = (b.r || 0) * esc(p) * .8 || 6, h = (b.h || b.r || 0) * esc(p) * .8 || 6; tapa = parte(c[0] - r, c[1] - h, c[0] + r, c[1] + h); }
    const x = ci.map(c => c[0]), y = ci.map(c => c[1]); return { letras, tapa: +tapa.toFixed(2), sale: Math.min(...x) < 4 || Math.max(...x) > W - 4 || ci[0][1] - ci[0][2] < techo - 30 || Math.max(...y) > techo + util + 30, caja: [Math.min(...x), ci[0][1] - ci[0][2], Math.max(...x), Math.max(...y)].map(Math.round), aire: cuerpo.aire, lejos: !enDisco(S.tilo.a, m) || S.tilo.u < 1 };
  }
  /** La toma de cada mundo cuando se llega de golpe (al saltar a una parte). */
  const CASA = { aula: 'maqueta', parque: 'loma', cascada: 'cascada' }, casa = m => CASA[m.nombre] || m.tomas[0];
  /** `calma`: el alumno está leyendo, contestando o mirando en pausa. Ahí nadie se mece ni se pasea. */
  let reposa = false; const QUIETO = { va: [0, 0, 0], rueda: 0, pliega: 0, aire: 0, detras: 0, anda: null };
  function pinta(S, dt, gestos, calma) {
    hora += dt; reposa = !!calma; cuerpo = QUIETO; for (const g of gestos || []) if (g.gesto) actor.gesto(g.gesto, { lado: g.lado || (UNA.has(g.gesto) ? 'I' : 'D') });
    const pasa = S.mundo.u < 1 && S.mundo.de !== S.mundo.a, B = mundos[S.mundo.a], A0 = pasa ? mundos[S.mundo.de] : null, crece = S.mundo.modo === 'crece'; if (mundos.parque) { mundos.parque.mueve(S, hora); mundos.parque.parqueV = mundos.parque.q.v; mundos.aula.parqueV = 0; } trazar(S); for (const m of new Set([A0, B])) if (m && m !== mundos.parque) m.mueve(S, hora);
    const cam1 = S.camara, enB = miradaEn(B, cam1.a, S), deB = cam1.u < 1 ? miradaEn(B, cam1.de, S) : null, qB = enB ? (deB ? mezcla(deB, enB, cam1.u) : enB) : ultima[B.nombre] || mirada(B, casa(B), S);
    // Dónde va Tilo en el mundo que manda: si está al frente, va con la cámara también mientras ella se mueve.
    const lugar = (m, q) => { const n = S.tilo, b = sitio(n.a, m, S, q); if (n.u >= 1 || n.de === n.a) return b; const ini = sitio(n.de, m, S, deB && m === B ? deB : q); return entre(ini, b, n.u); }, enCarro = S.tilo.a === 'carro' || S.tilo.u < 1 && S.tilo.de === 'carro';
    r.clear(); r.info.reset && r.info.reset();
    if (!pasa) { puerta = null; const b = enCarro ? lugar(B, qB) : viaje(S, B, qB, dt); if (S.tilo.a !== 'carro') ultima[B.nombre + 'A'] = enDisco(S.tilo.a, B) ? sitio(S.tilo.a, B, S, qB) : alFrente(qB, B); if (mundos.aula) mundos.aula.cerca = B === mundos.aula && S.tilo.a === 'carro' ? S.tilo.u : 0; unMundo(B, qB, S, b, dt, true); ultima[B.nombre] = qB; ultima[B.nombre + 'N'] = cam1.a; ultima[B.nombre + 'T'] = b; return; }
    if (S.mundo.modo === 'marco') return porMarco(S, dt, A0, B);
    const u = S.mundo.u; let qA, bA; if (crece) { qA = miradaEn(A0, cam1.a, S); const de = miradaEn(A0, cam1.de, S); qA = mezcla(de, qA, cam1.u); bA = A0.baja ? entre(sitio(S.tilo.de, A0, S, qA), A0.baja(S), suave(lim(u * 1.5, 0, 1))) : lugar(A0, qA); if (mundos.aula) mundos.aula.cerca = 1; } else { qA = ultima[A0.nombre] || mirada(A0, casa(A0), S); bA = ultima[A0.nombre + 'T'] || alFrente(qA, A0);
      // Si al otro lado aparece en otro sitio, se mete por la puerta: nunca hay dos Tilos a la vista.
      if (!puerta) puerta = actor ? v3(...manoEnMundo(mano.D.k > mano.I.k ? 'D' : 'I', bA)) : v3().setFromMatrixPosition(bA); if (B === mundos.aula || B.casa) bA = bA.clone().scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, 1 - u * 4))); }
    // El mundo de antes y, dentro del círculo, el nuevo.
    unMundo(A0, qA, S, bA, dt, true); const w = (crece ? (B.ancla ? v3().setFromMatrixPosition(B.ancla.M) : v3(...qA.c)) : v3().copy(puerta)).project(cam), a = W / H, cx = crece ? w.x : lim(w.x, -1, 1), cy = lim(w.y, -1, 1), max = Math.hypot((1 + Math.abs(cx)) * a, 1 + Math.abs(cy)) * 1.05, e = max * Math.pow(u, crece ? 1.5 : 1.7);
    orto.left = -a; orto.right = a; orto.updateProjectionMatrix(); for (const c of [hueco, borde]) { c.position.set(cx * a, cy, 0); c.scale.set(e, e, 1); } hueco.visible = true; borde.visible = false; r.clearDepth(); r.render(capa, orto);
    enCirculo(B, true); [nodo, som.nodo].forEach(o => { o.material.stencilWrite = true; o.material.stencilFunc = 514; o.material.stencilRef = 1; }); const bB = lugar(B, qB); if (S.tilo.a !== 'carro') ultima[B.nombre + 'A'] = bB; unMundo(B, qB, S, bB, 0, false); enCirculo(B, false); [nodo, som.nodo].forEach(o => { o.material.stencilWrite = false; o.material.stencilFunc = 519; });
    hueco.visible = false; borde.visible = true; borde.material.opacity = 1 - u * u; r.render(capa, orto); ultima[B.nombre] = qB; ultima[B.nombre + 'T'] = bB;
  }

  async function cargar(lec) {
    L = lec; hacerCapa(); hacerVelo(); hilos = Array.from({ length: 4 }, () => K.hilo()); hilos.g = new T.Group(); hilos.g.add(...hilos.map(h => h.g)); if (lec.mundos) { const o = Object.assign({ aula: 'sala/aula/', Aula: root.Aula, Modulo: root.Modulo }, op); await Promise.all([traerTilo(op.json, op.malla), Promise.resolve(lec.mundos(K, o, root)).then(m => { mundos = m; })]); for (const m of Object.values(mundos)) if (m.gira) m.gira(alta()); apoyos(); return; } const pq = mundos.parque = root.MundoParque.abrir(K, L); mundos.cascada = root.MundoCascada.abrir(K, L, root.Pista); await Promise.all([traerTilo(op.json, op.malla), root.MundoAula.abrir(K, L, pq, { json: op.json, aula: op.aula || 'sala/aula/', Aula: root.Aula, Modulo: root.Modulo }).then(m => { mundos.aula = m; })]); apoyos(); }
  function apoyos() {
    // En qué se para: un disco de luz en el parque y una roca en la cascada.
    const d = new T.Group(); d.add(K.malla([[K.palo(.44, .05, 32, .5), K.pos(0, -.027, 0), '#fff3df'], [new T.TorusGeometry(.47, .028, 8, 40), K.pos(0, -.02, 0, [Math.PI / 2, 0, 0]), K.COLOR.oro], [K.palo(.02, .16, 24, .36), K.pos(0, -.13, 0, [Math.PI, 0, 0], [1, 1, 1]), '#e9c98a']], { mat: new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a4a28', fog: false }), sombra: false })); apoyo = {}; for (const m of Object.values(mundos)) if (m.apoyo) apoyo[m.nombre] = d.clone(); for (const k of Object.values(apoyo)) { k.matrixAutoUpdate = false; k.traverse(o => { if (o.material) o.material.fog = false; }); }
  }
  return { cargar, medida, pinta, hablar: f => actor && actor.hablar(f), get actor() { return actor; }, get mundos() { return mundos; }, K, r, cam, alta, mide, olvida() { ultima = {}; puerta = null; antesV = null; paseando = null; }, get medidas() { return { llamadas: r.info.render.calls, triangulos: r.info.render.triangles }; } };
}
root.Escenario3D = { abrir };
})(typeof window !== 'undefined' ? window : globalThis);

})();
// herramientas/teoria-mundos/app.js
;(function () {
/* La lección dentro de un mundo: un reloj, una cola de frases y las preguntas. Todo lo que se ve sale de (frase, segundo) con viaje.js.
   El reloj es la voz si la lección la trae (`conVoz` y window.VOZ3); si no, el del subtítulo. Qué lección: window.LECCION_MUNDO.
   Los pasos: { d } frases · { ops, va } pregunta · { busca } prueba un valor · { juega } suelta desde una altura · { btn, aparte } pausa · { propio } lo dice el alumno ·
     { corta } el alumno aparta de a uno hasta que no queda · { mueve } el alumno mueve un valor y el mundo le sigue hasta que logra lo que se le pide. Al final, si la lección los trae: EXAMEN, CASA y PRACTICA. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), L = window[window.LECCION_MUNDO || 'LeccionEnergia'], V = window.Viaje, ahora = () => performance.now() / 1000, lim = (x, a, b) => Math.max(a, Math.min(b, x)), PRIMERO = Object.assign({}, L.inicio, L.juegaDesde ? { rElige: 0 } : {});
  let quieto = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), E = null, S = Object.assign({}, PRIMERO), plan = null, cola = [], k = 0, act = null, modo = 'quieto', luego = null, ultima = null, reloj = { t: 0, antes: 0, audio: false }, hechas = 0, hueco = 0, previo = 0, util = 0, vel = 1, mudo = false, parado = false;
  const guarda = (q, v) => { try { localStorage.setItem('mundo-' + q, v); } catch (e) { /* sin almacenamiento */ } }, lee = q => { try { return localStorage.getItem('mundo-' + q); } catch (e) { return null; } }; vel = +lee('vel') || 1;
  const VEL = [.75, 1, 1.25];

  // ---------- La voz ----------
  const VOZ = window.VOZ3 || {}, audio = L.conVoz && window.Audio ? new Audio() : null, urls = new Map(); let sinAudio = !audio;
  function fuente(id) { if (!VOZ[id]) return null; if (!urls.has(id)) { const b = atob(VOZ[id]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); urls.set(id, URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' }))); } return urls.get(id); }
  function fallo() { sinAudio = true; if (reloj.audio) reloj = { t: audio.currentTime || 0, antes: ahora(), audio: false }; $('nota').textContent = 'No se pudo abrir la voz. La lección sigue con los subtítulos.'; }
  if (audio) { audio.preload = 'auto'; audio.addEventListener('error', () => { if (modo === 'suena' && reloj.audio) fallo(); }); }
  const suena = () => { const p = audio.play(); if (p && p.catch) p.catch(e => { if (!e || e.name !== 'AbortError') fallo(); }); }, calla = () => { if (audio) audio.pause(); };

  // ---------- Reproductor ----------
  const conCara = (s, id) => Object.assign({}, s, { cara: L.frases[id].cara }), alFinal = (s, id) => V.planear(conCara(s, id), L.frases[id], L.HACE[id]).S1;
  function tocar(lista, alTerminar) { calla(); cola = lista.slice(); k = 0; luego = alTerminar || null; sigue(); }
  function sigue() {
    if (k >= cola.length) return acabar(); const f = L.frases[cola[k]]; act = f; const S0 = S; plan = V.planear(conCara(S, f.id), f, L.HACE[f.id]); if (f.sub) ultima = { id: f.id, S0 }; hechas = 0; reloj = { t: 0, antes: ahora(), audio: false }; modo = 'suena'; if (f.sub) { $('sub').textContent = f.sub; $('sub').hidden = false; } parte(f.p);
    const src = sinAudio || f.mudo ? null : fuente(f.id); if (src) { reloj.audio = true; audio.src = src; audio.muted = mudo; audio.defaultPlaybackRate = audio.playbackRate = vel; suena(); } mandos();
  }
  function acabar() { modo = 'quieto'; act = null; if (E) E.hablar(null); const f = luego; luego = null; mandos(); if (f) f(); }
  /** Si la voz terminó y a la escena le falta, el reloj sigue solo hasta que acabe. */
  function segundo() { if (reloj.audio && audio.ended) reloj = { t: Math.max(act.dur, reloj.t), antes: ahora(), audio: false }; if (reloj.audio) return reloj.t = audio.currentTime || 0; const a = ahora(); reloj.t += Math.min(.25, a - reloj.antes) * vel; reloj.antes = a; return reloj.t; }
  function corta() { calla(); if (modo !== 'quieto') { for (; k < cola.length; k++) S = alFinal(S0de(k), cola[k]); } modo = 'quieto'; act = null; plan = null; luego = null; if (E) E.hablar(null); } const S0de = i => (i === k && ultima && act && ultima.id === act.id ? ultima.S0 : S);
  function pausar() { if (modo !== 'suena' && modo !== 'hueco') return; pausar.era = modo; modo = 'pausa'; calla(); if (E) E.hablar(null); mandos(); }
  function seguir() { if (modo !== 'pausa') return; modo = pausar.era; reloj.antes = ahora(); if (reloj.audio && modo === 'suena') suena(); mandos(); }
  function repetir() { if (!ultima) return; if (modo === 'quieto') { const f = pendiente, q = S, c = corre; corre = null; S = ultima.S0; E.olvida(); return tocar([ultima.id], () => { S = q; corre = c; E.olvida(); if (f) f(); }); } calla(); k = Math.max(0, cola.lastIndexOf(ultima.id, k)); S = ultima.S0; E.olvida(); sigue(); }
  /** Con movimiento reducido los traslados y la cámara cambian de una vez, con un fundido corto. */
  let lugar = ''; const calma = s => { if (!quieto) return s; const o = Object.assign({}, s); for (const q of ['camara', 'tilo', 'mundo']) o[q] = { de: s[q].a, a: s[q].a, u: 1 }; const n = s.mundo.a + s.camara.a; if (lugar && n !== lugar && $('mundo').animate) $('mundo').animate([{ opacity: .15 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); lugar = n; return o; };
  function cuadro(ms) {
    if (parado) return; requestAnimationFrame(cuadro); if (!E || ms - previo < 14) return; const dt = lim((ms - previo) / 1000, 0, .1); previo = ms; let s = S, gestos = null;
    if (modo === 'suena') { const t = segundo(), e = V.en(plan, t); s = e.S; if (e.hecho > hechas) { gestos = plan.l.slice(hechas, e.hecho); hechas = e.hecho; } E.hablar(t < act.dur ? +((act.boca || '')[Math.floor(t / .04)] || 0) : null); if (t >= plan.dur && !(reloj.audio && !audio.ended)) { S = plan.S1; s = S; E.hablar(null); modo = 'hueco'; hueco = (act.aire === undefined ? .45 : act.aire) / vel; reloj.antes = ahora(); } }
    else if (modo === 'hueco') { const a = ahora(); hueco -= a - reloj.antes; reloj.antes = a; if (hueco <= 0) { k++; sigue(); } }
    else if (modo === 'pausa') { s = V.en(plan, reloj.t).S; if (pausar.era === 'hueco') s = S; }
    if (corre && (modo === 'quieto' || corre.siempre) && modo !== 'pausa') s = corre(dt, s);
    acomoda(dt); escala(s); E.pinta(calma(s), modo === 'pausa' ? 0 : dt, gestos, modo === 'quieto' || modo === 'pausa'); vigila(dt);
  }

  // ---------- Pantalla ----------
  let meta = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), lento = 0, vistos = 0;
  /** El mundo cabe en lo que deja libre la hoja de abajo; si la hoja crece, la cámara se acomoda sin salto. */
  function acomoda(dt) { const h = window.innerHeight, y = $('hoja').getBoundingClientRect().top, top = $('cab').getBoundingClientRect().bottom; meta = Math.max(h * .28, y - top - 4); if (!util) util = meta; util += (meta - util) * (quieto ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(meta - util) < .5) util = meta; E.medida(window.innerWidth, h, util, dpr, top); if (L.ESCALA) $('escala').style.bottom = window.innerWidth < 900 ? `${h - y + 8}px` : ''; }
  function vigila(dt) { if (dt >= .1) return; vistos++; lento += (dt - lento) * .05; if (vistos > 60 && lento > .036 && dpr > 1) { dpr = Math.max(1, dpr - .35); lento = .016; vistos = 0; } }
  /** Qué es de verdad y qué es ayuda para ver, según el lugar: a la vista mientras se está ahí. */
  let dicho = ''; function escala(s) { if (!L.ESCALA || !$('escala')) return; const t = s.mundo.u > .6 ? L.ESCALA[s.mundo.a] || '' : ''; if (t !== dicho) { dicho = t; const b = $('escala'); b.hidden = !t; b.setAttribute('aria-expanded', 'false'); b.innerHTML = t ? `<b>${t.corta}</b><span>${t.larga}</span>` : ''; b.onclick = () => b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true')); } }      // se lee de una mirada; al tocarla cuenta qué es real y qué es para enseñar
  let parteVista = -2; function parte(p) { if (p === parteVista) return; parteVista = p; $('partes').innerHTML = L.partes.map((t, i) => `<li class="${i < p ? 'hecho' : i === p ? 'aqui' : ''}"><button type="button" data-p="${i}" aria-label="${i + 1}. ${t}"${i === p ? ' aria-current="step"' : ''}><i></i></button></li>`).join(''); $('cual').textContent = p < 0 ? L.tema : `${p + 1} de ${L.partes.length}`; if (p >= 0) $('titulo').textContent = L.partes[p]; else $('titulo').textContent = L.titulo; for (const b of $('partes').querySelectorAll('button')) b.onclick = () => ir(+b.dataset.p); }
  const ICO = { pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', sigue: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', frase: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v4.500h4.500"/>', texto: '<path d="M5 5h14M5 10h14M5 15h14M5 20h8"/>', son: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>' }, ico = q => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[q]}</svg>`;
  const boton = (id, i, t, aria) => { const b = $(id); b.innerHTML = `${i}<span>${t}</span>`; b.setAttribute('aria-label', aria); };
  function mandos() { const c = modo === 'suena' || modo === 'hueco'; boton('b-pausa', ico(c ? 'pausa' : 'sigue'), c ? 'Pausar' : 'Seguir', c ? 'Pausar' : 'Seguir'); $('b-pausa').disabled = modo === 'quieto'; boton('b-frase', ico('frase'), 'Repetir', 'Repetir la última frase'); const v = String(vel).replace('.', ','); boton('b-vel', `<b>${v}×</b>`, 'Velocidad', `Velocidad ${v}. Tocar para cambiarla`); boton('b-texto', ico('texto'), 'Texto', 'Leer el texto de la lección'); if ($('b-voz')) { $('b-voz').hidden = sinAudio; boton('b-voz', ico(mudo ? 'mudo' : 'son'), mudo ? 'Sin voz' : 'Voz', mudo ? 'Prender la voz' : 'Apagar la voz'); } }
  $('b-pausa').onclick = () => (modo === 'pausa' ? seguir() : pausar()); $('b-frase').onclick = repetir; $('b-vel').onclick = () => { if (modo === 'suena') segundo(); vel = VEL[(VEL.indexOf(vel) + 1) % VEL.length]; if (audio) audio.defaultPlaybackRate = audio.playbackRate = vel; guarda('vel', vel); mandos(); }; if ($('b-voz')) $('b-voz').onclick = () => { mudo = !mudo; if (audio) audio.muted = mudo; mandos(); };
  $('b-texto').onclick = () => { pausar(); $('texto').showModal(); }; $('t-cierra').onclick = () => $('texto').close(); $('texto').addEventListener('close', () => { if (modo === 'pausa') seguir(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !parado) pausar(); });
  document.addEventListener('keydown', e => { if (parado || e.ctrlKey || e.metaKey || e.altKey || $('texto').open || /TEXTAREA|INPUT/.test(e.target.tagName)) return; const n = +e.key; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); (modo === 'pausa' ? seguir : pausar)(); } else if (e.key === 'r' || e.key === 'R') repetir(); else if (n > 0 && n < 6) { const b = $('panel').querySelectorAll('.op:not(:disabled)')[n - 1]; if (b) b.click(); } });
  const panel = h => { $('panel').innerHTML = h; }, btn = (id, t, claro) => `<button type="button" class="btn${claro ? ' claro' : ''}" id="${id}">${t}</button>`, limpio = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /** Lo que la lección guarda sola: sus cuentas y lo que contestó el alumno. Nada que copiar. */
  const suyo = {}, descubriste = conSuyo => { const q = L.DESCUBRISTE, m = conSuyo ? L.PASOS.map(p => p.corta || p).filter(p => p.id && suyo[p.id] !== undefined).map(p => [p.preg, limpio(suyo[p.id]), !p.ok || suyo[p.id] === p.ops.find(o => o[0] === p.ok)[1]]) : []; return `<div class="cuaderno"><h2>${q.titulo}</h2>${m.length ? `<dl class="mio">${m.map(([a, b, bien]) => `<div><dt>${a}</dt><dd>Tú: ${b}${bien ? '' : ' <span class="chico">(antes de verlo)</span>'}</dd></div>`).join('')}</dl>` : ''}<dl>${q.lineas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>${q.vale}</p></div>`; }, casa = () => (L.CASA ? `<div class="cuaderno casa"><h2>${L.CASA.titulo}</h2><ol>${L.CASA.pasos.map(t => `<li>${t}</li>`).join('')}</ol></div>` : '');

  // ---------- El camino ----------
  let pendiente = null, corre = null; const buena = p => p.d || (p.va ? [p.va[p.ok]] : p.mueve ? p.mueve.misiones.map(m => m.dice) : p.busca ? [p.dice[p.busca]] : p.juega ? ['js'] : []);
  const valor = (s, v) => Object.assign({}, s, L.valor ? L.valor(v) : { l: v, vel: v, ej: 10 * v * v });
  const todo = (s, q, n) => Object.assign({}, s, { [q.clave]: n }, Object.fromEntries((q.con || []).map(k => [k, n])));
  function antesDe(id) { let s = Object.assign({}, PRIMERO); for (const p of L.PASOS) { for (const q of buena(p)) { if (q === id) return s; if (q === 'js') s = Object.assign({}, s, L.juegaDesde); if (p.busca) s = valor(s, p.busca); s = alFinal(s, q); if (p.mueve) s = Object.assign({}, s, p.mueve.deja); } if (p.corta) s = todo(s, p.corta, p.corta.hasta); } return s; }
  function ir(p) { const id = L.INICIA[p], i = L.PASOS.findIndex(q => q.d && q.d.includes(id)); corta(); corre = null; pendiente = null; S = antesDe(id); E.olvida(); panel(''); $('mandos').hidden = false; const l = L.PASOS[i].d; tocar(l.slice(l.indexOf(id)), () => paso(i + 1)); }
  function paso(i) {
    const q = L.PASOS[i], sig = () => paso(i + 1); corre = null; pendiente = null; if (!q) return fin(); if (q.d) { panel(''); return tocar(q.d, sig); } if (q.juega) return juega(q, sig); if (q.busca) return busca(q, sig); if (q.mueve) return mueve(q.mueve, sig); if (q.corta) return aparta(q.corta, sig); if (q.btn) return pausa(q, sig); if (q.propio) return propio(q, sig);
    const muestra = () => { $('sub').hidden = true; }; muestra(); pendiente = muestra; const larga = q.ops.some(o => o[1].length > 17); panel(`<p class="preg">${q.preg}</p><div class="ops${larga ? ' larga' : ''}">${q.ops.map(o => `<button type="button" class="op${/^ns?$/.test(o[0]) ? ' nose' : ''}" data-op="${o[0]}">${o[1]}</button>`).join('')}</div>`); const bs = [...$('panel').querySelectorAll('.op')];
    for (const b of bs) b.onclick = () => { corta(); pendiente = null; if (q.id) suyo[q.id] = b.textContent; for (const x of bs) x.disabled = true; b.classList.add('elegida'); tocar([q.va[b.dataset.op]], () => { panel(''); sig(); }); };
  }
  function pausa(q, sig) { const ver = () => { $('sub').hidden = true; panel(`<div class="fila">${btn('b-sig', q.btn)}${q.aparte ? btn('b-aparte', q.aparte[0], 1) : ''}</div>`); $('b-sig').onclick = () => { panel(''); pendiente = null; sig(); }; if (q.aparte) $('b-aparte').onclick = () => { const s = S; panel(''); pendiente = null; tocar(q.aparte[1], () => { S = s; ver(); pendiente = ver; }); }; }; ver(); pendiente = ver; }
  /** El alumno mueve un valor y el mundo responde con él; Tilo comenta el que deja puesto. */
  function busca(q, sig) {
    let v = q.van[0]; S = valor(S, v); const n = x => String(x).replace('.', ','), prob = [];
    const ver = () => { panel(`<p class="preg">${q.preg}</p><div class="fila"><div class="alturas" role="group" aria-label="Valor">${q.van.map(a => `<button type="button" data-v="${a}" aria-pressed="${a === v}">${n(a)} ${q.unidad}</button>`).join('')}</div></div>`); for (const b of $('panel').querySelectorAll('[data-v]')) b.onclick = () => pon(+b.dataset.v); };
    const pon = x => { v = x; if (!prob.includes(x)) prob.push(x); calla(); S = valor(S, v); for (const b of $('panel').querySelectorAll('[data-v]')) b.setAttribute('aria-pressed', String(+b.dataset.v === v)); const bien = v === q.busca; tocar([q.dice[v]], () => { if (bien) { S = Object.assign({}, S, quieto ? {} : { x }); corre = null; pendiente = null; suyo[q.id] = `probaste ${prob.map(n).join(', ')} ${q.unidad}, y era ${n(v)}`; panel(''); sig(); } }); };
    let x = S.x; $('sub').hidden = true; ver(); pendiente = () => {}; corre = (dt, s) => { x += v * dt * vel * .8; if (x > 6.6) x = -.4; return Object.assign({}, s, quieto ? {} : { x, gira: 0 }); }; corre.siempre = true;
  }
  /** Aparta de a uno: cada toque es uno más, y se lee cuánto queda. Sigue cuando ya no sobra nada. */
  function aparta(q, sig) {
    let n = Math.round(S[q.clave]), v = n; const ver = () => { $('sub').hidden = true; const fin = n >= q.hasta; panel(`<p class="preg">${q.preg}</p><p id="c-lee" aria-live="polite">${q.lee(n)}</p><div class="fila">${fin ? btn('b-sig', 'Seguir') : btn('b-corta', q.btn) + btn('b-todos', q.todos, 1)}</div>`); if (fin) { $('b-sig').onclick = () => { S = todo(S, q, q.hasta); corre = null; pendiente = null; suyo[q.id] = q.dijo; panel(''); sig(); }; return $('b-sig').focus(); } $('b-corta').onclick = () => { n++; const f = document.activeElement === $('b-corta'); ver(); if (f && $('b-corta')) $('b-corta').focus(); }; $('b-todos').onclick = () => { n = q.hasta; ver(); }; };
    ver(); pendiente = ver; corre = (dt, s) => { if (modo !== 'quieto') return s; v = quieto ? n : Math.min(n, v + dt * vel / q.dura); return S = todo(S, q, v); };
  }
  /** Una perilla y una misión: `sigue(S, dt)` dice cómo responde el mundo y `logro(S)` cuándo está hecho. Después de cada logro puede seguir jugando. */
  function mueve(q, sig) {
    let i = 0, hecho = false, espera = 0; const num = x => String(x).replace('.', ','), M = q.misiones, pinta = () => { const e = $('m-lee'); if (e) { const t = q.lee(S); if (e.textContent !== t) e.textContent = t; $('m-val').textContent = `${num(S[q.clave])} ${q.unidad}`; } };
    const ver = () => { $('sub').hidden = true; const m = M[i]; panel(`<p class="preg">${hecho ? '¡Logrado! Puedes seguir moviendo.' : m.preg}</p><label class="perilla"><span>${q.nombre}: <b id="m-val"></b></span><input type="range" id="m-rango" min="${q.min}" max="${q.max}" step="${q.paso}" value="${S[q.clave]}" list="m-marcas"><datalist id="m-marcas">${q.marcas.map(a => `<option value="${a[0]}"></option>`).join('')}</datalist><span class="marcas" aria-hidden="true">${q.marcas.map(a => `<i style="left:${(a[0] - q.min) / (q.max - q.min) * 100}%">${a[1]}</i>`).join('')}</span></label><p id="m-lee" class="chico" aria-live="polite"></p>${hecho ? btn('b-sig', i + 1 < M.length ? 'Siguiente reto' : 'Seguir') : ''}`); $('m-rango').oninput = () => { S = Object.assign({}, S, { [q.clave]: +$('m-rango').value }); espera = 0; pinta(); }; if (hecho) $('b-sig').onclick = () => { hecho = false; espera = 0; i++; if (i < M.length) return ver(); corre = null; pendiente = null; suyo[q.id] = 1; S = Object.assign({}, S, { flujo: 0 }); panel(''); sig(); }; pinta(); };
    ver(); pendiente = ver; corre = (dt, s) => { if (modo === 'quieto') { S = Object.assign({}, S, q.sigue(S, dt * vel)); pinta(); if (!hecho && M[i].logro(S)) { hecho = true; const c = corre, v = { V: S.V }; void v; corre = null; tocar([M[i].dice], () => { corre = c; ver(); }); } else if (!hecho && (espera += dt) > 14) { espera = -1e9; $('m-lee').insertAdjacentHTML('afterend', `<p class="chico pista">${M[i].pista}</p>`); } } return S; };
  }
  /** Preguntas para después: una a la vez, con la razón de la que eligió y, si falló, la de la buena. */
  function practica() {
    const l = L.PRACTICA; let i = 0, bien = 0; const ver = () => { const p = l[i]; $('sub').hidden = true; panel(`<p class="chico">Práctica, ${i + 1} de ${l.length}</p><p class="preg">${p.preg}</p><div class="ops larga">${p.ops.map(o => `<button type="button" class="op" data-op="${o[0]}">${o[1]}</button>`).join('')}</div><div id="p-razon" aria-live="polite"></div>`); const bs = [...$('panel').querySelectorAll('.op')]; for (const b of bs) b.onclick = () => { const o = p.ops.find(q => q[0] === b.dataset.op), ok = p.ops.find(q => q[0] === p.ok), si = o === ok; if (si) bien++; for (const x of bs) { x.disabled = true; if (x.dataset.op === p.ok) x.classList.add('correcta'); } b.classList.add('elegida'); $('p-razon').innerHTML = `<p><b>${si ? 'Sí.' : 'Todavía no.'}</b> ${o[2]}</p>${si ? '' : `<p><b>La que vale: ${ok[1].charAt(0).toLowerCase() + ok[1].slice(1)}.</b> ${ok[2]}</p>`}${btn('b-sig', i + 1 < l.length ? 'Siguiente' : 'Terminar')}`; $('b-sig').onclick = () => { i++; if (i < l.length) return ver(); suyo.practica = bien; fin(); }; $('b-sig').focus(); }; }; ver(); pendiente = () => { $('sub').hidden = true; };
  }
  /** Lo explica él primero; recién después puede comparar con la de Tilo. Se queda en su equipo. */
  function propio(q, sig) { $('sub').hidden = true; panel(`<label class="preg" for="t-propio">${q.preg}</label><textarea id="t-propio" rows="3" maxlength="400">${limpio(suyo[q.propio + 'x'] || lee(`${L.id}-${q.propio}`) || '')}</textarea><div class="fila">${btn('b-compara', `Comparar con la de ${L.nombre || 'Tilo'}`)}${btn('b-sig', 'Seguir', 1)}</div><p id="t-luego" class="chico" hidden></p>`); $('b-compara').disabled = $('t-propio').value.trim().length < 12; $('t-propio').oninput = () => { guarda(`${L.id}-${q.propio}`, $('t-propio').value); $('b-compara').disabled = $('t-propio').value.trim().length < 12; }; $('b-compara').onclick = () => { $('t-luego').textContent = q.luego; $('t-luego').hidden = false; }; $('b-sig').onclick = () => { const t = $('t-propio').value.trim(); if (t) suyo[q.propio + 'x'] = t; mio = t; panel(''); sig(); }; pendiente = () => { $('sub').hidden = true; }; }
  let mio = ''; const lista = q => `<div class="cuaderno"><h2>${q.titulo}</h2><dl>${q.lineas.map(([a, b]) => `<div><dt>${a}</dt><dd class="leve">${b}</dd></div>`).join('')}</dl></div>`;
  /** Prueba tú: elige desde qué altura lo sueltas. Puede seguir apenas lo suelta una vez. */
  function juega(q, sig) {
    let h = 5, suelta = false, veces = 0, T = 0, va = null; const n = x => x.replace('.', ',');
    const ver = () => { $('sub').hidden = true; panel(`<p class="preg">${q.preg}</p><div class="fila"><div class="alturas" role="group" aria-label="Altura de salida">${L.ALTURAS.map(a => `<button type="button" data-h="${a}" aria-pressed="${a === h}">${n(String(a))} m</button>`).join('')}</div>${btn('b-suelta', 'Suéltalo')}</div>${veces ? btn('b-sig', 'Seguir', 1) : ''}`); for (const b of $('panel').querySelectorAll('[data-h]')) b.onclick = () => { if (suelta) return; h = +b.dataset.h; for (const x of $('panel').querySelectorAll('[data-h]')) x.setAttribute('aria-pressed', String(x === b)); S = Object.assign({}, S, { t: 0 }); }; $('b-suelta').onclick = () => { if (suelta) return; suelta = true; va = L.alturaDe(h); T = va.sube ? va.fin * 2 : va.fin; S = Object.assign({}, S, { h, t: 0, mira: 'carro' }); panel(''); $('sub').hidden = false; $('sub').textContent = `Sale quieto, desde ${n(String(h))} metros.`; }; if (veces) $('b-sig').onclick = () => { corre = null; S = Object.assign({}, S, { rElige: 0 }); panel(''); sig(); }; };
    S = Object.assign({}, S, { modo: 'viaje', t: 0, h: 5, rElige: 1, rLoma: 1, techo: 0 }); ver(); pendiente = ver;
    corre = dt => { if (!suelta) { const d = h - S.h; S = Object.assign({}, S, { h: Math.abs(d) < .06 || quieto ? h : S.h + d * (1 - Math.exp(-dt * 9)), techo: 1 }); return S; } S = Object.assign({}, S, { t: Math.min(T, S.t + dt * vel * 1.15) }); if (S.t >= T) { suelta = false; veces++; const id = L.responde(h), c = corre; corre = null; pendiente = null; tocar([id], () => { corre = c; ver(); pendiente = ver; }); } return S; };
  }
  function fin() { $('sub').hidden = true; panel(`${descubriste(true)}${mio ? `<div class="cuaderno"><h2>Tu explicación</h2><p>${limpio(mio)}</p></div>` : ''}${L.EXAMEN ? lista(L.EXAMEN) : ''}${casa()}${L.PRACTICA ? btn('b-practica', suyo.practica === undefined ? `Practicar con ${L.PRACTICA.length} preguntas` : `Practicar otra vez (${suyo.practica} de ${L.PRACTICA.length})`) : ''}${btn('b-otra', 'Verlo otra vez', 1)}`); if (L.PRACTICA) $('b-practica').onclick = practica; pendiente = () => { $('sub').hidden = true; }; $('b-otra').onclick = inicio; }
  function inicio() { corta(); corre = null; pendiente = null; S = Object.assign({}, PRIMERO); if (E) E.olvida(); parte(-1); $('sub').hidden = true; $('mandos').hidden = true; panel(`<p class="enun">${L.enunciado}</p>${btn('b-va', E ? 'Empezar' : 'Preparando el mundo…')}${sinAudio ? '<p class="chico">Va con subtítulos, todavía sin voz.</p>' : ''}`); const b = $('b-va'); b.disabled = !E; b.onclick = () => { $('mandos').hidden = false; paso(0); }; }
  $('t-cuerpo').innerHTML = L.partes.map((t, i) => `<h3>${t}</h3><p>${L.PASOS.flatMap(p => p.d || []).map(id => L.frases[id]).filter(f => f.p === i && f.sub).map(f => f.sub).join(' ')}</p>`).join('') + descubriste(false) + (L.EXAMEN ? lista(L.EXAMEN) : '');
  $('mundo').setAttribute('aria-label', `${L.nombre || 'Tilo'} explica dentro de una escena en tres dimensiones`);
  function aviso() { $('nota').innerHTML = quieto ? 'Tu equipo pide menos movimiento: la cámara cambia sin viajar. <button type="button" id="mover">Ver con movimiento</button>' : ''; if (quieto) $('mover').onclick = () => { quieto = false; aviso(); }; }

  // ---------- Arranque ----------
  mandos(); inicio(); aviso(); requestAnimationFrame(cuadro);
  /** Sin 3D: la misma lección y la misma voz en la pizarra de siempre, si la tiene; si no, en texto. */
  const enTexto = () => { $('b-va').remove(); $('nota').textContent = 'Este equipo no pudo abrir el mundo en 3D. Aquí está la lección en texto.'; const d = document.createElement('div'); d.innerHTML = $('t-cuerpo').innerHTML; $('panel').append(d); };
  const trae = u => new Promise((si, no) => { const s = document.createElement('script'); s.src = u; s.onload = si; s.onerror = no; document.body.append(s); });
  async function sin3D(e) {
    console.warn(e); document.body.classList.add('m-lista'); const r = window.RESPALDO; if (!r) return enTexto();
    try {
      for (const u of r.guiones) await trae(u); await new Promise((si, no) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = r.css; c.onload = si; c.onerror = no; document.head.append(c); });
      for (const q of document.querySelectorAll('link[href="estilos.css"]')) q.disabled = true; for (const id of ['mundo', 'velo', 'cab', 'hoja', 'texto']) $(id).remove(); E = null; parado = true;
      const c = document.createElement('main'); document.body.append(c); window.LectorPizarra.abrir(c, { id: L.respaldo, base: 'pizarra/', personajes: 'personajes/', voz: () => (sinAudio ? null : 'voz.js'), quieto: () => quieto, salir() {} });
    } catch (x) { console.warn(x); if ($('b-va')) enTexto(); }
  }
  (async () => { const op = { THREE: window.THREE, lienzo: $('mundo'), quieto: () => quieto, json: u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }), malla: async u => { const b = new Uint8Array(await (await fetch(u + '.bin')).arrayBuffer()); return b[0] === 31 && b[1] === 139 ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b; }, aula: 'sala/aula/' };
    if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('700 20px Archivo'), document.fonts.load('400 20px Archivo')]).catch(() => {});
    const e = window.Escenario3D.abrir(op); e.medida(window.innerWidth, window.innerHeight, window.innerHeight * .6, dpr, 60); await e.cargar(L); E = e; document.body.classList.add('m-lista'); if (modo === 'quieto' && !pendiente) inicio(); })().catch(sin3D);
  window.Muestra3D = { get S() { return S; }, get modo() { return modo; }, get frase() { return act && act.id; }, ir, inicio, paso, get escenario() { return E; } };
})();

})();
} };
