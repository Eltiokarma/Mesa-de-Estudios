/* Lo arma herramientas/teoria-mundos/a-la-app.js: no se edita aquí. Lo abre app/mundos/abrir.js. */
(function (M) {
const G = M.guiones || (M.guiones = {});
M["comas"] = {"guiones":["app/pizarra/sin-voz.js","herramientas/teoria-mundos/viaje.js","herramientas/teoria-mundos/acciones.js","herramientas/teoria-mundos/taller3d.js","herramientas/letras-dos-comas/guion.js","herramientas/letras-dos-comas/motor.js","herramientas/letras-dos-comas/faja.js","herramientas/letras-dos-comas/leccion.js","herramientas/letras-dos-comas/manos.js","herramientas/letras-dos-comas/mundo-deposito.js","herramientas/letras-dos-comas/escena.js","herramientas/letras-dos-comas/app.js"],"css":".mundo-l{color-scheme:light;--papel:#fffaf2;--tinta:#241c38;--gris:#5f5670;--linea:#dccdbb;--marca:#6b46b8;--marca-s:#efe6ff;--base:#cdb9a0;--ok:#17784f;--ok-s:#dff3e8;--pot:#a8124a;--cin:#0a6a96;--seg:env(safe-area-inset-bottom,0px)}\n.mundo-l *{box-sizing:border-box;min-width:0}\n.mundo-l{-webkit-text-size-adjust:100%;height:100%}\n.mundo-l{margin:0;height:100%;overflow:hidden;background:#eadcc4;color:var(--tinta);font:400 17px/1.4 Archivo,system-ui,sans-serif}\n.mundo-l button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}\n.mundo-l [hidden]{display:none!important}\n.mundo-l p,.mundo-l h1,.mundo-l h2{margin:0}\n.mundo-l #mundo{position:fixed;inset:0;width:100%;height:100%;display:block}\n.mundo-l #velo{position:fixed;inset:0;background:#eadcc4;opacity:1;pointer-events:none;transition:opacity .5s ease-out}\n.mundo-l.m-lista #velo{opacity:0}\n.mundo-l.m-corre #velo{transition:none}\n.mundo-l header{position:fixed;left:10px;right:10px;top:calc(8px + env(safe-area-inset-top,0px));padding:8px 14px 6px;border-radius:16px;background:rgba(255,250,242,.94)}\n.mundo-l header>div{display:flex;gap:12px;justify-content:space-between;align-items:baseline}\n.mundo-l h1{font-size:16px;line-height:1.25;white-space:nowrap}\n.mundo-l #cual{font-size:14px;color:var(--gris);text-align:right}\n.mundo-l #partes{list-style:none;margin:2px 0 0;padding:0;display:flex;gap:4px}\n.mundo-l #partes li{flex:1 1 0}\n.mundo-l #partes button{display:block;width:100%;height:24px;padding:0;border:0;background:none}\n.mundo-l #partes i{display:block;height:6px;border-radius:3px;background:var(--linea)}\n.mundo-l #partes .hecho i{background:var(--marca)}\n.mundo-l #partes .aqui i{background:var(--marca);height:10px;border-radius:5px}\n.mundo-l #hoja{position:fixed;left:0;right:0;bottom:0;padding:12px 14px calc(8px + var(--seg));border-radius:22px 22px 0 0;background:var(--papel);max-height:64cqh;overflow-y:auto}\n.mundo-l #sub{min-height:72px;display:flex;align-items:center;font-size:18px;line-height:1.36;text-wrap:pretty}\n.mundo-l #mandos{display:flex;gap:4px;margin-top:6px}\n.mundo-l #mandos button{flex:1 1 0;min-height:48px;background:none;border:0;border-radius:12px;padding:4px 0;font-size:13px;line-height:1.2}\n.mundo-l #mandos button:disabled{opacity:.45;cursor:default}\n.mundo-l #mandos svg{display:block;margin:0 auto 1px}\n.mundo-l #mandos b{display:block;font-size:16px;line-height:23px}\n.mundo-l #panel>*{margin:0 0 10px}\n.mundo-l .btn{display:block;width:100%;min-height:50px;border:2px solid var(--tinta);border-radius:999px;background:var(--marca);color:#fff;font-weight:700;padding:8px 18px;box-shadow:0 4px 0 var(--base)}\n.mundo-l .btn.claro{background:var(--papel);color:var(--tinta)}\n.mundo-l .btn:active,.mundo-l .op:active{transform:translateY(2px);box-shadow:0 2px 0 var(--base)}\n.mundo-l .btn:disabled{opacity:.6;cursor:default}\n.mundo-l .preg{font-weight:700;font-size:18px;line-height:1.32}\n.mundo-l .ops{display:grid;grid-template-columns:1fr 1fr;gap:8px 8px}\n.mundo-l .ops.larga{grid-template-columns:1fr}\n.mundo-l .op{min-height:48px;border:2px solid var(--linea);border-radius:14px;background:#fff;padding:6px 12px;font-weight:700;box-shadow:0 3px 0 var(--base)}\n.mundo-l .op.nose{font-weight:400}\n.mundo-l .op:disabled{color:var(--gris);box-shadow:none;cursor:default}\n.mundo-l .op.elegida{border:2px dashed var(--tinta);color:var(--tinta)}\n.mundo-l .op.correcta{border:2px solid var(--ok);background:var(--ok-s);color:var(--tinta)}\n.mundo-l .enun{font-size:17px}\n.mundo-l .chico{font-size:15px;color:var(--gris)}\n.mundo-l .cuaderno{border:2px solid var(--linea);border-radius:14px;padding:10px 14px;background:#fff}\n.mundo-l .cuaderno h2{font-size:16px}\n.mundo-l .cuaderno dl{margin:6px 0 0;display:grid;gap:6px}\n.mundo-l .cuaderno dt{font-size:15px;color:var(--gris)}\n.mundo-l .cuaderno dd{margin:0;font-weight:700}\n.mundo-l .cuaderno p{font-size:15px;margin-top:8px}\n.mundo-l #aviso{font-size:15px;color:var(--gris)}\n.mundo-l #aviso:empty{display:none}\n.mundo-l #aviso button{border:0;background:none;padding:0 2px;min-height:44px;font-weight:700;text-decoration:underline;text-underline-offset:3px;color:#4b2fa8}\n.mundo-l :focus-visible{outline:3px solid var(--marca);outline-offset:2px}\n.mundo-l dialog{border:0;border-radius:20px;padding:18px 20px 24px;max-width:640px;width:calc(100% - 24px);max-height:86cqh;background:var(--papel);color:var(--tinta)}\n.mundo-l dialog::backdrop{background:rgba(20,30,28,.6)}\n.mundo-l dialog h2{font-size:22px;line-height:1.2;margin:0 60px 12px 0}\n.mundo-l dialog h3{font-size:17px;margin:18px 0 4px}\n.mundo-l dialog p{margin:0 0 6px;max-width:62ch}\n.mundo-l #t-cierra{float:right;min-height:44px;border:0;background:none;font-weight:700;color:#4b2fa8}\n@media (min-width:900px){\n  .mundo-l header{left:24px;right:auto;top:18px;width:430px;padding:10px 18px 8px}\n  .mundo-l h1{font-size:18px}\n  .mundo-l #hoja{left:50%;right:auto;bottom:18px;transform:translateX(-50%);width:min(860px,calc(100cqw - 48px));border-radius:22px;padding:14px 20px 10px;display:grid;grid-template-columns:1fr auto;column-gap:18px;align-items:center;max-height:56cqh}\n  .mundo-l #sub{min-height:56px;font-size:21px}\n  .mundo-l #panel{grid-column:1/-1;order:3}\n  .mundo-l #panel:empty{display:none}\n  .mundo-l #aviso{grid-column:1/-1;order:4}\n  .mundo-l #mandos{margin:0}\n  .mundo-l #mandos button{min-width:76px;font-size:14px}\n  .mundo-l .ops,.mundo-l .ops.larga{grid-template-columns:repeat(4,1fr)}\n  .mundo-l .btn{width:auto;min-width:280px;margin-inline:auto!important}\n  .mundo-l .cuaderno dl{grid-template-columns:1fr 1fr}\n}\n\n.mundo-l #papel{position:fixed;left:12px;top:78px;max-width:calc(100cqw - 24px);padding:10px 14px 12px;border-radius:6px;background:#fffdf6;border:1px solid #dccdbb;box-shadow:3px 4px 0 rgba(60,40,20,.2);font-weight:700;font-size:19px;line-height:1.5;transition:opacity .35s ease-out}\n.mundo-l #papel .que{color:#1c62a8;border-radius:5px;transition:opacity .5s ease-out}\n.mundo-l #papel .que.luz{background:#dcebfa}\n.mundo-l #papel .fuera{display:none}\n.mundo-l #papel .coma{display:inline-block;width:.38em;text-align:left;padding-left:1px;color:#9a5b00;font-size:1.3em;line-height:1;border-radius:4px}\n.mundo-l #papel .coma.luz{background:#ffe39a}\n.mundo-l #papel .coma.no.luz{background:#efe8da}\n.mundo-l #papel .coma.no{color:transparent}\n.mundo-l #papel button.coma{width:36px;height:40px;margin:-6px 1px;padding:0;text-align:center;border:2px dashed #b98a2e;border-radius:10px;background:#fff3d0;font-weight:700;line-height:1;vertical-align:middle;padding-bottom:12px}\n.mundo-l #papel button.coma.no{background:#fff}\n.mundo-l #papel button.coma:not(.no){border-style:solid}\n.mundo-l #papel output{position:absolute;right:10px;bottom:-22px;padding:3px 14px 4px;border-radius:999px;background:var(--tinta);color:#fff;font-size:16px;line-height:1.35;white-space:nowrap}\n.mundo-l #papel output:empty{display:none}\n.mundo-l .ejer .texto{font-size:17px;margin:4px 0 8px;max-width:62ch}\n.mundo-l .ejer .cuenta{font-size:14px;color:var(--gris)}\n.mundo-l .op{text-align:left;font-weight:400;line-height:1.3}\n.mundo-l .op.probada{border:2px dashed var(--gris);background:#f6f0e6;box-shadow:none}\n.mundo-l .dice{border-left:4px solid #1c62a8;padding:2px 0 2px 12px;margin:10px 0!important;max-width:62ch}\n.mundo-l .dice b{display:block}\n.mundo-l .figs{display:flex;flex-wrap:wrap;gap:6px 10px;margin:8px 0 0}\n.mundo-l .figs svg{display:block}\n.mundo-l .figs+small{display:block;font-size:14px;color:var(--gris);margin-top:4px}\n.mundo-l .cuaderno .prueba{font-weight:700;font-size:16px}\n@media (min-width:900px){\n  .mundo-l #papel{left:470px;top:18px;max-width:calc(100cqw - 500px);padding:12px 28px 14px;font-size:27px}\n  .mundo-l #papel button.coma{width:44px;height:46px}\n  .mundo-l #papel output{font-size:19px;bottom:-26px}\n  .mundo-l .op{text-align:center}\n  .mundo-l.m-practica #hoja{left:auto;right:24px;transform:none;bottom:24px;top:100px;width:min(620px,52cqw);max-height:none;height:auto;display:block;padding:20px 24px}\n  .mundo-l.m-practica .op{text-align:left}\n  .mundo-l.m-practica .ops{grid-template-columns:1fr}\n  .mundo-l.m-practica .btn{margin-inline:0!important;min-width:220px}\n  .mundo-l.m-practica #mandos{display:none}\n}\n@media (prefers-reduced-motion:reduce){.mundo-l #velo,.mundo-l #papel,.mundo-l #papel .que{transition:none}}","html":"<canvas id=\"mundo\" role=\"img\" aria-label=\"Un depósito con una faja, seis cajas y un camión. Iris, una lechuza con un libro, explica a un lado\"></canvas>\n<i id=\"velo\" aria-hidden=\"true\"></i>\n<header id=\"cab\"><div><h1 id=\"titulo\"></h1><p id=\"cual\"></p></div><ol id=\"partes\" aria-label=\"Partes de la lección\"></ol></header>\n<div id=\"papel\" role=\"group\" aria-label=\"La nota de Elena\" hidden></div>\n<main id=\"hoja\">\n  <p id=\"sub\" aria-live=\"polite\" hidden></p>\n  <section id=\"panel\" aria-label=\"Tu turno\"></section>\n  <p id=\"aviso\" role=\"status\"></p>\n  <div id=\"mandos\" role=\"group\" aria-label=\"Controles\" hidden><button type=\"button\" id=\"b-pausa\"></button><button type=\"button\" id=\"b-frase\"></button><button type=\"button\" id=\"b-vel\"></button><button type=\"button\" id=\"b-texto\"></button></div>\n</main>\n<dialog id=\"texto\" aria-labelledby=\"t-tit\"><button type=\"button\" id=\"t-cierra\">Cerrar</button><h2 id=\"t-tit\">El texto de la lección</h2><div id=\"t-cuerpo\"></div></dialog>"};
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
G["herramientas/teoria-mundos/viaje.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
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

};
G["herramientas/teoria-mundos/acciones.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Las palabras con que se escribe una lección de un mundo: poner un valor, escribir, señalar, entrar por la pizarra y volver.
     AccionesMundo(piezas, inicio, mundo) → { pon, ya, escribe, mira, senala, suelta, calla, cero, entra, vuelve, ve, pisa, casa, mudas, LETRAS }
     ve('farol', 'girar', { lado: 'I' })  se acerca flotando a un punto del mundo · pisa('mesa', …)  lo mismo, de pie · casa('fin')  vuelve a su disco, que es donde se queda quieto
       Se mueve por una razón: ir a lo que toca mirar, mostrarlo desde el otro lado, darle sitio al alumno. Antes de una pregunta, siempre en casa.
   Cada una arma acciones de viaje.js; aquí no hay nada de ninguna lección. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.AccionesMundo = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
return function (piezas, inicio, mundo) {
  const LETRAS = Object.keys(inicio).filter(k => /^(r[A-Z0-9]|r\dq|p\d|w\d)/.test(k)), cero = (l, mas) => Object.assign(Object.fromEntries(l.map(k => [k, 0])), mas), calla = (en = 0, mas) => ({ en, dura: .25, pon: cero(LETRAS, mas) });
  const pon = (o, en, dura = .5, mas) => Object.assign({ en, dura, pon: o }, mas), ya = (o, en = 0) => pon(o, en, 0), escribe = (id, en, hasta, mas) => Object.assign({ en, lineal: 1, pon: { ['w_' + id]: 1 }, senala: 'pluma', mira: 'pluma' }, hasta === undefined ? { dura: .6 } : typeof hasta === 'number' ? { dura: hasta } : { hasta }, mas), mira = (q, en = 0, gesto) => Object.assign({ en, mira: q }, gesto ? { gesto } : {}), senala = (q, en) => ({ en, senala: q, mira: q }), suelta = (en = 'fin', gesto) => Object.assign({ en, senala: null, mira: 'alumno' }, gesto ? { gesto } : {});
  /** lado: 'D', 'I', 'arriba' o 'abajo' (si falta, donde haya sitio) · al: qué parte del alto mide · r: cuánto ocupa la cosa · alto: más arriba o más abajo · dura: segundos · camina: va andando si los dos sitios están en el mismo piso. */
  // Van lineales: el arranque y el frenado los pone cada uno en nucleo/paseo.js.
  const sitio = (en, punto, o) => [en, punto, ...['lado', 'al', 'r', 'ry', 'alto', 'hacia', 'talla'].filter(k => o[k] !== undefined).map(k => `${k}=${o[k]}`)].join(':'), va = (tilo, en, o) => Object.assign({ en, tilo, dura: o.dura === undefined ? 1.3 : o.dura }, o.mas ? { mas: o.mas } : {}, o.hasta ? { hasta: o.hasta } : {}, { lineal: 1 }, o.camina ? { modo: 'camina' } : {}), ve = (punto, en = 0, o = {}) => va(sitio('junto', punto, o), en, o), pisa = (punto, en = 0, o = {}) => va(sitio('piso', punto, o), en, o), casa = (en = 'fin', dura = 1.2, mas) => va('disco', en, { dura, mas });
  /** Por la pizarra hacia el mundo, o del mundo a la pizarra. */
  const entra = (camara, marco, en = 0, dura = 1.7) => [{ en, camara, dura }, { en, tilo: 'disco', dura }, { en, mundo, modo: 'marco', marco, dura }], vuelve = (toma, marco, en = 0, dura = 1.6) => [ya(Object.assign(cero(Object.keys(piezas).map(k => 'w_' + k)), toma ? { estampa: { mundo, toma, marco }, w_dib: 1 } : { w_dib: 0 }), en), { en, camara: 'tabla', dura }, { en, tilo: 'tabla', dura }, { en, mundo: 'salon', modo: 'marco', marco, dura }];
  /** Frases sin voz: { id: [segundos, parte, subtítulo] }. */
  const mudas = l => Object.fromEntries(Object.entries(l).map(([id, [dur, p, sub = '']]) => [id, { id, dur, sub, palabras: [], boca: '', mudo: 1, aire: .1, p, cara: 'calma' }]));
  return { pon, ya, escribe, mira, senala, suelta, calla, cero, entra, vuelve, ve, pisa, casa, mudas, LETRAS };
};
});

};
G["herramientas/teoria-mundos/taller3d.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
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

  /** Una flecha de bulto: `pon(desde, hacia, largo, cuánto se ve)`. Crece desde su origen y la punta no se aplasta. */
  function flecha(en, c, r = .034) { const g = new T.Group(), mt = new T.MeshPhongMaterial({ color: c, emissive: new T.Color(c).multiplyScalar(.4), shininess: 50, specular: '#777777', fog: false }), a = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), mt), b = new T.Mesh(new T.ConeGeometry(r * 2.7, 1, 18), mt); a.geometry.translate(0, .5, 0); g.add(a, b); en.add(g); const Y = v3(0, 1, 0); return { g, pon(p, d, l, k) { g.visible = k > .01 && l > .005; if (!g.visible) return; l *= suave(k); const h = Math.min(r * 5, l * .55); g.position.set(...p); g.quaternion.setFromUnitVectors(Y, v3(...d)); a.scale.set(1, Math.max(.001, l - h * .9), 1); b.scale.set(1, h, 1); b.position.y = l - h / 2; } }; }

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
  return { T, At, COLOR, v3, col, azar, semilla, pos, junta, mate, malla, caja, palo, bola, cono, entre, tubo, marco, riel, carrito, enRiel, cielo, niebla, bosque, nube, barra, flecha, letrero, escala, hilo, lim, suave, mez, uni, cruz };
}
return { abrir, COLOR, lim, suave, mez };
});

};
G["herramientas/letras-dos-comas/guion.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* «Dos comas»: lo que dice Iris. [id, parte, cara, texto]. Lo que se ve en cada frase está en leccion.js.
   Idea: con dos comas la nota habla de todas las cajas, porque esa parte solo añade un dato; sin comas habla de algunas, porque esa parte dice cuáles. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.GuionComas = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PARTES = ['La nota de Elena', 'Prueba tú', 'Qué hacen las comas', 'Otro caso: los sacos', 'La respuesta', 'Practica'];
const FRASES = [
  ['a1', 0, 'calma', 'Hola, soy Iris. Estamos en un depósito, y Elena tiene que mandar hoy dos de estas seis cajas.'],
  ['a2', 0, 'explica', 'Son las dos que tienen vidrio adentro. Las reconoces porque llevan una copa dibujada.'],
  ['a3', 0, 'explica', 'Elena escribe la orden en una nota, y la faja que carga el camión la cumple. Supón que la cumple al pie de la letra.'],
  ['a4', 0, 'explica', 'La nota dice: «Las cajas, que tienen vidrio, suben al camión». Lleva dos comas: una después de «cajas» y otra después de «vidrio».'],
  ['a5', 0, 'escucha', 'Antes de encender la faja: ¿cuántas cajas van a subir?'],
  ['aa', 0, 'piensa', 'Dos es lo que Elena quería. Vamos a ver si es lo que escribió.'],
  ['ab', 0, 'curioso', 'Dices que las seis. Vamos a verlo, y después buscamos por qué.'],
  ['ac', 0, 'piensa', 'La nota sí manda subir cajas. Vamos a ver cuáles.'],
  ['an', 0, 'calma', 'Está bien. La faja nos lo va a mostrar.'],
  ['a6', 0, 'sorpresa', 'La faja arranca… Suben también las que no llevan la copa.'],
  ['a7', 0, 'duda', 'Subieron las seis. Yo también leí rápido y entendí dos. Pero la faja cumplió lo que está escrito.'],
  ['a8', 0, 'curioso', '¿Qué hay que cambiar en la nota para que suban solo las dos cajas con vidrio?'],
  ['b1', 1, 'curioso', 'Prueba tú con las comas. Toca una para quitarla y vuelve a tocarla para ponerla. Después, enciende la faja.'],
  ['jn', 1, 'alegria', 'Subieron solo las dos cajas con vidrio. Sin las comas, la nota ya dice lo que Elena quería.'],
  ['jd', 1, 'piensa', 'Con las dos comas subieron otra vez las seis. Quita alguna y mira qué pasa.'],
  ['jp', 1, 'piensa', 'La faja se detuvo. La primera coma abre un dato añadido, y falta la que lo cierra.'],
  ['js', 1, 'piensa', 'La faja se detuvo. Esa coma quedó sola entre las cajas y lo que hacen, que es subir. Ahí no va una coma suelta.'],
  ['b2', 1, 'explica', 'Van las dos comas o no va ninguna. Con una sola, la faja no entiende la nota y se detiene.'],
  ['c1', 2, 'explica', 'Con dos comas subieron seis cajas, y sin comas subieron dos. Las palabras son las mismas.'],
  ['c2', 2, 'escucha', 'Entonces, ¿por qué con las dos comas suben todas?'],
  ['ca', 2, 'alegria', 'Sí: con las comas, esa parte ya no dice cuáles suben. Ahora mira cómo ocurre.'],
  ['cb', 2, 'piensa', 'Al leer en voz alta suele oírse una pausa, es verdad. Pero la faja no respira, y subieron las seis.'],
  ['cc', 2, 'piensa', 'Dos grupos hubo cuando quitamos las comas. Con las comas, la faja no separó ninguna caja.'],
  ['cn', 2, 'calma', 'Vamos a mirar de cerca la parte «que tienen vidrio», primero sin comas y después con ellas.'],
  ['c3', 2, 'explica', 'Primero, sin comas. Imagina que las palabras «que tienen vidrio» son una puerta sobre la faja.'],
  ['c4', 2, 'explica', 'La puerta revisa caja por caja. Si la caja tiene vidrio, la deja pasar. Si no tiene, la aparta a un lado.'],
  ['c5', 2, 'calma', 'Por eso, sin comas, la nota habla solo de algunas cajas: esa parte dice cuáles.'],
  ['c6', 2, 'explica', 'Ahora pongo las dos comas. Las comas levantan la puerta, y el camino queda libre.'],
  ['c7', 2, 'explica', 'Arriba, la puerta es solo un letrero: cuenta algo de las cajas, pero no detiene a ninguna.'],
  ['c8', 2, 'calma', 'Por eso, con dos comas, la nota habla de todas: esa parte solo añade un dato, ya no dice cuáles.'],
  ['c9', 2, 'curioso', 'En el examen no tendrás una faja, pero puedes hacer esta prueba. Quita esa parte de la nota. Queda «Las cajas suben al camión», y siguen siendo las seis.'],
  ['c10', 2, 'explica', 'Prueba ahora con la nota sin comas. Con esa parte subían dos cajas. Si la quitas, suben seis. Esa parte hacía falta para saber cuáles.'],
  ['c11', 2, 'duda', 'Entonces una coma no es un descanso para respirar: cambia lo que dice la nota. Con las dos, dice que las seis cajas tienen vidrio, y en cuatro no es verdad.'],
  ['c12', 2, 'explica', 'En el examen verás dos nombres. La parte que dice cuáles va sin comas. Se llama especificativa, porque especifica.'],
  ['c13', 2, 'explica', 'La parte que solo añade un dato va entre dos comas. Se llama explicativa, porque explica algo más.'],
  ['d1', 3, 'complice', 'Vamos con otra carga: cinco sacos de papa, y dos están mojados.'],
  ['d2', 3, 'explica', 'Hoy la faja los lleva al patio, donde hay sol. Elena deja esta nota, sin ninguna coma: «Los sacos que están mojados salen al patio».'],
  ['d3', 3, 'escucha', 'Si la faja cumple esa nota, ¿qué sacos salen al patio?'],
  ['da', 3, 'piensa', 'Saldrían los cinco si esa parte fuera entre dos comas. Aquí no hay ninguna. Mira la puerta.'],
  ['db', 3, 'alegria', 'Sí, los dos mojados, porque sin comas esa parte dice cuáles. Mira la puerta.'],
  ['dc', 3, 'piensa', 'A esta nota no le falta nada: sin comas también está bien escrita. Mira la puerta.'],
  ['dn', 3, 'calma', 'Fíjate si hay comas. No hay ninguna, así que esa parte dice cuáles. Mira la puerta.'],
  ['d4', 3, 'explica', 'Salieron los dos mojados. Aquí, «que están mojados» es especificativa: dice cuáles.'],
  ['d5', 3, 'curioso', 'Ahora Elena quiere sacar los cinco sacos, y contar de paso que son de papa. Todos lo son.'],
  ['d6', 3, 'curioso', 'Su nota dice: «Los sacos que son de papa salen al patio». Pon tú las comas que hagan falta.'],
  ['kd', 3, 'alegria', 'Salieron los cinco, y la nota cuenta de paso que son de papa. Aquí, «que son de papa» es explicativa: va entre dos comas.'],
  ['kn', 3, 'piensa', 'Salieron los cinco, porque todos son de papa. Pero así la nota parece decir cuáles, como si hubiera sacos de otra cosa.'],
  ['kp', 3, 'piensa', 'La faja se detuvo. La primera coma abre un dato añadido, y ninguna lo cierra.'],
  ['ks', 3, 'piensa', 'La faja se detuvo. Esa coma quedó sola entre los sacos y lo que hacen, que es salir.'],
  ['f1', 4, 'explica', 'Volvamos: ¿por qué subieron las seis cajas?'],
  ['f2', 4, 'calma', 'Porque, entre dos comas, «que tienen vidrio» solo añadía un dato. Sin comas decía cuáles, y subieron dos.'],
  ['f3', 4, 'explica', 'En tu próximo ejercicio, quita la parte que empieza con «que» y mira de cuántos habla.'],
  ['f4', 4, 'alegria', 'Si hablas de lo mismo, esa parte lleva dos comas. Si ahora hablas de más cosas, no lleva ninguna.'],
];
return { PARTES, FRASES };
});

};
G["herramientas/letras-dos-comas/motor.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* A quiénes alcanza una oración con «que», según sus dos comas. Es la regla, sin dibujo ni palabras de Iris.
   Nota: { antes: 'Las cajas', que: 'que tienen vidrio', resto: 'suben al camión', comas: [sí/no, sí/no] }
   Cosas: una lista de sí/no: si cada una cumple lo que dice la parte con «que».
   Norma: Diccionario panhispánico de dudas, «coma» 2, § 2.1.2 (la explicativa va entre comas; la especificativa, sin ellas) y § 3.1 (ninguna coma separa al sujeto de su verbo). */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.MotorComas = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const TIPOS = { '00': 'especificativa', '11': 'explicativa', '10': 'sin-cerrar', '01': 'separa-sujeto' };
const tipo = n => TIPOS[n.comas.map(c => (c ? 1 : 0)).join('')];
const escrita = n => `${n.antes}${n.comas[0] ? ',' : ''} ${n.que}${n.comas[1] ? ',' : ''} ${n.resto}.`;
/** Lo que queda al quitar la parte con «que». */
const sinQue = n => `${n.antes} ${n.resto}.`;
/** → { tipo, bien, van: índices de los que hace lo que dice la oración, todas: ¿habla de todas?, afirma: ¿dice que todas cumplen?, cierta }. Con una coma sola no hay lectura: van es null. */
function lee(n, cosas) {
  const t = tipo(n), bien = t === 'especificativa' || t === 'explicativa', i = cosas.map((_, k) => k); if (!bien) return { tipo: t, bien, van: null, todas: false, afirma: false, cierta: null };
  const todas = t === 'explicativa', van = todas ? i : i.filter(k => cosas[k]); return { tipo: t, bien, van, todas, afirma: todas, cierta: todas ? cosas.every(Boolean) : null };
}
/** La prueba de quitar la parte con «que»: ¿la oración sigue hablando de los mismos? */
const siguenLosMismos = (n, cosas) => { const r = lee(n, cosas); return r.bien ? r.van.length === cosas.length : null; };
return { tipo, escrita, sinQue, lee, siguenLosMismos };
});

};
G["herramientas/letras-dos-comas/faja.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Cómo viaja cada bulto por la faja, en metros y segundos. Sin dibujo. Quién va lo dice motor.js; aquí solo pasa.
   viaje(cuántos, van) → { fin, en(t) → { cosas: [{ x, y, z }], v, compuerta: 0 cerrada a 1 abierta, empuja, luz } }
     van = todos: corren de largo, y se quedan todos en el camión. van = algunos: la puerta los revisa uno por uno; el que no pasa va a la mesa de al lado.
     unoPorUno: la puerta revisa aunque al final pasen todos.
     van = null: la nota no se entiende. El primero topa con el letrero caído y la faja se detiene. */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Faja = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const M = { alto: .72, puerta: -.35, revisa: -1.02, paso: .7, v: 1.25, v2: 1.9, mesa: -1.25, tam: .52 };
const cola = i => M.revisa - .2 - i * M.paso, sitio = k => 5.62 - k * .64, lado = k => -4.1 + k * .7;
/** Llega frenando en los últimos 30 cm, sin pasarse. */
const llega = (r, e, d = .3) => (r < e - d ? r : e - d * Math.exp(-(r - e + d) / d));
function viaje(n, van, unoPorUno) {
  const todos = van && van.length === n && !unoPorUno, A = .5, arranca = t => (t <= 0 ? 0 : t < A ? t * t / (2 * A) : t - A / 2);
  if (todos) { const fin = A / 2 + (sitio(n - 1, n) - cola(n - 1) + 1.1) / M.v; return { fin, orden: van, en(t) { const p = M.v * arranca(t); return { cosas: Array.from({ length: n }, (_, i) => ({ x: llega(cola(i) + p, sitio(i, n)), y: 0, z: 0 })), v: t > 0 && t < fin ? M.v : 0, corre: p, compuerta: 1, empuja: 0, luz: 'verde' }; } }; }
  if (!van) { const d = .2 + .07, T = A / 2 + d / M.v, fin = T + 1.1; return { fin, orden: [], en(t) { const u = Math.max(0, t - T), p = t < T ? M.v * arranca(t) : d - .05 * (1 - Math.exp(-u * 9)); return { cosas: Array.from({ length: n }, (_, i) => ({ x: cola(i) + (i ? Math.min(p, d - .05) : p), y: 0, z: 0, g: i || t < T ? 0 : .06 * Math.exp(-u * 6) * Math.sin(u * 22) })), v: t > 0 && t < T ? M.v : 0, corre: Math.min(p, d), compuerta: 0, empuja: 0, luz: t > T ? 'roja' : 'verde', topa: t >= T }; } }; }
  // Uno por uno: llega, la puerta lo mira, y pasa o lo aparta el brazo.
  const D = .5, E = .5, ev = []; let t0 = .35, van1 = 0, fuera = 0; for (let i = 0; i < n; i++) { const L = t0 + (i ? M.paso : .2) / M.v * 1.25, si = van.includes(i), d = L + D; ev.push({ sale: t0, llega: L, decide: d, si, k: si ? van1++ : fuera++ }); t0 = d + (si ? .4 : E * .75); }
  const u1 = ev[n - 1], fin = Math.max(...ev.map((q, i) => q.decide + (q.si ? A / 2 + (sitio(q.k, van.length) - M.revisa + .8) / M.v2 : E + Math.abs(M.revisa - lado(q.k)) / 1.9 + .5))); void u1;
  const avance = t => { let p = 0; ev.forEach((q, i) => { p += (i ? M.paso : .2) * suave((t - q.sale) / (q.llega - q.sale)); }); return p; };
  return { fin, orden: van, en(t) {
    const p = avance(t); let comp = 0, emp = 0, mira = -1; const cosas = ev.map((q, i) => {
      if (t < q.decide) { if (t >= q.llega) mira = i; return { x: Math.min(cola(i) + p, M.revisa), y: 0, z: 0 }; } const s = t - q.decide;
      if (q.si) { comp = Math.max(comp, 1 - suave((s - .84) / .22)); return { x: llega(M.revisa + M.v2 * arranca(s), sitio(q.k, van.length)), y: 0, z: 0 }; }
      emp = Math.max(emp, s < E ? suave(s / E) : 1 - suave((s - E) / .3)); return { x: s < E ? M.revisa : (() => { const e = lado(q.k); return -llega(-M.revisa + 1.9 * arranca(s - E), -e, .25); })(), y: 0, z: M.mesa * suave(s / E) };
    });
    if (mira >= 0 && ev[mira].si) comp = Math.max(comp, suave((t - ev[mira].llega - .18) / (D - .2)));
    const mueve = ev.some(q => t > q.sale && t < q.llega); return { cosas, v: mueve ? M.v : 0, corre: p, corre2: Math.max(0, t) * M.v2, compuerta: comp, empuja: emp, mira, luz: mira >= 0 ? (ev[mira].si ? 'verde' : 'ambar') : 'verde' };
  }, llega: i => ev[i].llega, decide: i => ev[i].decide };
}
/** Los que se quedaron en la mesa vuelven a la faja, ya sin puerta, y suben detrás de los que estaban arriba. */
function resto(n, van) {
  const fuera = Array.from({ length: n }, (_, i) => i).filter(i => !van.includes(i)), ev = fuera.map((i, k) => ({ i, k })).reverse().map((q, j) => { const s = .1 + j * .62, a = s + (M.revisa - lado(q.k)) / 1.7 + .2, b = a + .55; return Object.assign(q, { s, a, b, slot: van.length + j }); }), fin = Math.max(...ev.map(q => q.b + A2(sitio(q.slot, n) - M.revisa + .8)));
  return { fin, en(t) { const cosas = []; van.forEach((i, k) => { cosas[i] = { x: sitio(k, n), y: 0, z: 0 }; }); for (const q of ev) { const x0 = lado(q.k); cosas[q.i] = t < q.b ? { x: x0 + (M.revisa - x0) * suave((t - q.s) / (q.a - q.s)), y: 0, z: M.mesa * (1 - suave((t - q.a) / (q.b - q.a))) } : { x: llega(M.revisa + M.v2 * ((t - q.b) < .5 ? (t - q.b) ** 2 : t - q.b - .25), sitio(q.slot, n)), y: 0, z: 0 }; } return { cosas, v: t > 0 && t < fin ? M.v2 : 0, corre: 0, corre2: Math.max(0, Math.min(t, fin)) * M.v2, compuerta: 1, empuja: 0, luz: 'verde' }; } };
}
const A2 = d => .25 + d / M.v2;
return { M, viaje, resto, cola, sitio, lado };
});

};
G["herramientas/letras-dos-comas/leccion.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* «Dos comas»: qué pasa en cada frase, qué se pregunta, qué se practica y qué queda en el cuaderno.
   Las palabras de Iris están en guion.js; a quiénes alcanza cada nota lo decide motor.js, y cómo viajan, faja.js. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./guion.js') : root.GuionComas, n ? require('./motor.js') : root.MotorComas, n ? require('./faja.js') : root.Faja, n ? require('../../app/pizarra/sin-voz.js') : root.SinVoz, n ? require('../teoria-mundos/viaje.js') : root.Viaje, n ? require('../teoria-mundos/acciones.js') : root.AccionesMundo); if (n) module.exports = api; else root.LeccionComas = api; })(typeof self !== 'undefined' ? self : this, function (G, M, F, Voz, V, A) {
'use strict';
const CASOS = [
  { nombre: 'cajas', antes: 'Las cajas', que: 'que tienen vidrio', resto: 'suben al camión', cosas: [0, 1, 0, 0, 1, 0], quiere: '00', respuestas: { '00': 'jn', '11': 'jd', '10': 'jp', '01': 'js' } },
  { nombre: 'sacos', antes: 'Los sacos', que: 'que están mojados', resto: 'salen al patio', cosas: [0, 0, 1, 0, 1] },
  { nombre: 'papas', antes: 'Los sacos', que: 'que son de papa', resto: 'salen al patio', cosas: [1, 1, 1, 1, 1], quiere: '11', respuestas: { '00': 'kn', '11': 'kd', '10': 'kp', '01': 'ks' } },
];
const nota = (k, a, b) => ({ antes: CASOS[k].antes, que: CASOS[k].que, resto: CASOS[k].resto, comas: [!!a, !!b] }), clave = (a, b) => `${a ? 1 : 0}${b ? 1 : 0}`;
/** Los viajes de cada caso: por cada par de comas, el que manda el motor. */
const VIAJES = CASOS.map((c, k) => { const o = {}; for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 1]]) { const r = M.lee(nota(k, a, b), c.cosas); o[clave(a, b)] = F.viaje(c.cosas.length, r.van, r.tipo === 'especificativa'); } if (k < 2) o.resto = F.resto(c.cosas.length, M.lee(nota(k, 0, 0), c.cosas).van); return o; });
const van = (k, a, b) => M.lee(nota(k, a, b), CASOS[k].cosas).van, fin = (k, v) => VIAJES[k][v].fin;
const inicio = { camara: V.quieta('lugar'), caso: 0, c1: 1, c2: 1, quitada: 0, letrero: 0, viaje: '11', t: 0, nota: 0, brilla: '', cuenta: -1, rDice: 0, rNo: 0, rEsp: 0, rExp: 0, corte: 0, tilo: V.quieta('disco'), cara: 'calma', mira: 'alumno', senala: null };
const corre = (k, v, o = {}) => ({ en: o.en === undefined ? 0 : o.en, mas: o.mas || 0, dura: fin(k, v) / (o.ritmo || 1), lineal: 1, pon: { t: fin(k, v) } });
/** Un corte: la pantalla se cubre, cambia lo que haya que cambiar y se descubre. */
const corte = (en, pon, cam) => [{ en, pon: { corte: 1 }, dura: .32 }, { en, mas: .34, pon, dura: 0 }, ...(cam ? [{ en, mas: .34, camara: cam, dura: 0 }] : []), { en, mas: .42, pon: { corte: 0 }, dura: .4 }];
/* Iris se mueve por una razón: ir a lo que toca mirar o mostrarlo desde el otro lado. Antes de una pregunta, de un juego o de la práctica vuelve a su disco y ahí se queda (docs/teoria-en-un-mundo.md). */
const { ve, casa } = A({}, {}, 'deposito'), DOS = ['coma1', 'coma2'], VIDRIO = ['copa', 'copa2'], MOJADOS = ['mojado', 'mojado2'];
const sobreCola = (en, dura) => ve('cola', en, { lado: 'arriba', al: .38, dura }), sobreCamion = (en, dura) => ve('camion', en, { lado: 'arriba', al: .32, r: 1.6, dura }), junto = (en, dura, alto = .34) => ve('letrero', en, { lado: 'I', al: .42, alto, dura }), entreComas = (en, dura) => ve('letrero', en, { lado: 'abajo', al: .36, r: .02, dura });
const HACE = {
  a1: [{ en: 0, mira: 'alumno', gesto: 'saluda', lado: 'I' }, { en: .4, camara: 'todo', dura: 3 }, { en: 'dos', gesto: 'abre' }, sobreCola('Estamos', 2.4), { en: 'dos', mira: 'cola' }, { en: 'fin', mira: 'alumno' }],
  a2: [{ en: 0, camara: 'cola', dura: 1.6 }, { en: 'dos', mira: 'copa' }, { en: 'copa', senala: VIDRIO, mira: VIDRIO }, { en: 'fin', senala: null, mira: 'alumno' }],
  a3: [{ en: 0, camara: 'todo', dura: 1.8 }, { en: 'faja', senala: 'faja', mira: 'faja' }, sobreCamion('que', 2), { en: 'camion', senala: 'camion', mira: 'camion' }, { en: 'Supon', senala: null, mira: 'alumno', gesto: 'abre' }, casa('Supon', 1.8)],
  a4: [{ en: 0, pon: { nota: 1 }, dura: .5 }, { en: 0, mira: 'nota' }, { en: 'Lleva', pon: { brilla: 'comas' }, dura: 0 }, { en: 'Lleva', mira: 'alumno', gesto: 'abre' }],
  a5: [{ en: 0, pon: { brilla: '' }, dura: 0 }, { en: 0, mira: 'faja' }, { en: 'cuantas', mira: 'alumno', gesto: 'espera', lado: 'I' }],
  aa: [{ en: 0, mira: 'alumno', gesto: 'abre' }], ab: [{ en: 0, mira: 'alumno', gesto: 'asiente' }], ac: [{ en: 0, mira: 'alumno', gesto: 'abre' }], an: [{ en: 0, mira: 'alumno', gesto: 'asiente' }],
  a6: [{ en: 0, camara: 'todo', dura: 1 }, { en: 0, mira: 'faja' }, corre(0, '11', { en: .3, ritmo: 1.15 }), sobreCamion(.3, 2.8), { en: 'Suben', mira: 'camion' }, { en: 6, pon: { cuenta: 6 }, dura: 0 }],
  a7: [{ en: 0, senala: 'camion', mira: 'camion' }, { en: 'Yo', senala: null, mira: 'alumno', gesto: 'propio' }, casa('Yo', 1.8), { en: 'Pero', mira: 'nota' }, { en: 'escrito', mira: 'alumno' }],
  a8: [{ en: 0, mira: 'alumno', gesto: 'abre' }, { en: 'nota', pon: { brilla: 'comas' }, dura: 0 }],
  b1: [{ en: 0, pon: { t: 0, cuenta: -1 }, dura: 1.2 }, { en: 0, mira: 'alumno' }, { en: 'comas', pon: { brilla: 'comas' }, dura: 0 }, { en: 'enciende', mira: 'faja', gesto: 'abre' }],
  jn: [{ en: 0, senala: 'camion', mira: 'camion' }, { en: 'Sin', senala: null, mira: 'alumno', gesto: 'asiente' }],
  jd: [{ en: 0, mira: 'camion' }, { en: 'Quita', mira: 'alumno', gesto: 'abre' }],
  jp: [{ en: 0, senala: 'puerta', mira: 'puerta' }, { en: 'falta', senala: null, mira: 'alumno' }], js: [{ en: 0, senala: 'puerta', mira: 'puerta' }, { en: 'hacen', senala: null, mira: 'alumno' }],
  b2: [{ en: 0, mira: 'alumno', gesto: 'abre' }, { en: 'dos', pon: { brilla: 'comas' }, dura: 0 }],
  c1: [...corte(0, { t: fin(0, '11'), viaje: '11', c1: 1, c2: 1, cuenta: 6, quitada: 0, brilla: 'comas' }, 'todo'), { en: 0, mira: 'camion' }, sobreCamion(0, 1.5), { en: 'seis', senala: 'camion' }, { en: 'sin', senala: null }, { en: 'dos#2', senala: 'camion' }, casa('palabras', 1.6), ...corte('sin', { t: fin(0, '00'), viaje: '00', c1: 0, c2: 0, cuenta: 2 }).map(a => Object.assign(a, { mas: (a.mas || 0) - .3 })), { en: 'palabras', senala: null, mira: 'alumno' }],
  c2: [...corte(0, { t: fin(0, '11'), viaje: '11', c1: 1, c2: 1, cuenta: 6 }), { en: 0, mira: 'alumno', gesto: 'espera', lado: 'I' }],
  ca: [{ en: 0, mira: 'alumno', gesto: 'asiente' }], cb: [{ en: 0, mira: 'alumno', gesto: 'abre' }], cc: [{ en: 0, mira: 'alumno', gesto: 'abre' }], cn: [{ en: 0, mira: 'alumno', gesto: 'asiente' }],
  c3: [...corte(0, { t: 0, viaje: '00', c1: 0, c2: 0, cuenta: -1, brilla: 'que' }, 'puerta'), { en: 'palabras', pon: { letrero: 1 }, dura: 1.6 }, junto('Imagina', 1.9), { en: 'son', senala: 'letrero', mira: 'letrero' }, { en: 'fin', senala: null, mira: 'alumno' }],
  c4: [{ en: 0, mira: 'caja' }, corre(0, '00', { en: .1, ritmo: 1.05 })],
  c5: [{ en: 0, camara: 'todo', dura: 1.8 }, { en: 0, mira: 'camion' }, sobreCamion(0, 2.2), { en: 'algunas', pon: { cuenta: 2 }, senala: 'camion', dura: 0 }, { en: 'esa', senala: 'letrero', mira: 'letrero' }, { en: 'fin', senala: null, mira: 'alumno' }],
  c6: [...corte(0, { t: 0, viaje: '11', cuenta: -1, brilla: 'comas' }, 'puerta'), { en: 'dos', pon: { c1: 1 }, dura: 2 }, { en: 'dos', mas: .5, pon: { c2: 1 }, dura: 2 }, junto(0, 2.6, -.12), { en: 'dos', senala: DOS, mira: DOS }, { en: 'camino', senala: null, mira: 'faja' }],
  c7: [corre(0, '11', { en: .1, ritmo: 1.1 }), { en: 0, mira: 'caja' }, { en: 'letrero', senala: 'letrero', mira: 'letrero' }, { en: 'fin', senala: null, mira: 'alumno' }],
  c8: [{ en: 0, camara: 'todo', dura: 1.8 }, entreComas(0, 1.9), { en: 'dos', mas: .2, senala: DOS, mira: DOS }, { en: 'todas', pon: { cuenta: 6 }, senala: 'camion', mira: 'camion', dura: 0 }, { en: 'esa', senala: DOS, mira: DOS }, { en: 'fin', senala: null, mira: 'alumno' }],
  c9: [{ en: 0, mira: 'alumno', gesto: 'abre' }, { en: 'Quita', pon: { quitada: 1, brilla: '' }, dura: 1.3 }, casa(0, 1.8), { en: 'Quita', senala: DOS, mira: DOS }, { en: 'Quita', mas: 1, senala: null }, { en: 'siguen', senala: 'camion', mira: 'camion' }, { en: 'fin', senala: null, mira: 'alumno' }],
  c10: [...corte(0, { t: fin(0, '00'), viaje: '00', c1: 0, c2: 0, quitada: 0, cuenta: 2, brilla: 'que' }), sobreCamion('Con', 1.5), { en: 'dos', senala: 'camion' }, { en: 'Si', senala: null, mira: 'camion' }, { en: 'seis', senala: 'camion' }, { en: 'quitas', pon: { quitada: 1 }, dura: .9 }, { en: 'quitas', mas: .8, pon: { viaje: 'resto', t: 0, cuenta: -1 }, dura: 0 }, corre(0, 'resto', { en: 'quitas', mas: .85, ritmo: 1.35 }), { en: 'quitas', mas: .85 + fin(0, 'resto') / 1.35, pon: { cuenta: 6 }, dura: 0 }, { en: 'Esa', senala: null, mira: 'alumno', gesto: 'abre' }],
  c11: [{ en: 0, mira: 'alumno', gesto: 'propio' }, { en: 'cambia', pon: { quitada: 0, c1: 1, c2: 1, brilla: 'comas' }, dura: 1.2 }, { en: 'cambia', camara: 'camion', dura: 1.6 }, ve('camion', 'cambia', { lado: 'I', al: .5, dura: 1.9 }), { en: 'seis', pon: { rDice: 1 }, senala: 'camion', mira: 'camion' }, { en: 'cuatro', pon: { rNo: 1 } }, { en: 'fin', senala: null, mira: 'alumno' }],
  c12: [{ en: 0, pon: { rDice: 0, rNo: 0, cuenta: -1 }, dura: .3 }, { en: 0, camara: 'nombres', dura: 1.5 }, { en: 0, mira: 'alumno' }, junto(0, 1.9, -.22), { en: 'sin', pon: { c1: 0, c2: 0, brilla: 'que' }, dura: 1.2 }, { en: 'llama', pon: { rEsp: 1 }, senala: 'letrero', mira: 'letrero' }, { en: 'fin', senala: null }],
  c13: [{ en: 0, pon: { rEsp: 0 }, dura: .3 }, { en: 0, mira: 'alumno' }, { en: 'dos', pon: { c1: 1, c2: 1, brilla: 'comas' }, dura: 1.2 }, { en: 'comas', mas: .6, senala: DOS, mira: DOS }, { en: 'llama', pon: { rExp: 1 } }, { en: 'fin', senala: null, mira: 'alumno' }],
  d1: [...corte(0, { caso: 1, t: 0, viaje: '00', c1: 0, c2: 0, quitada: 0, letrero: 0, nota: 0, rExp: 0, brilla: '', cuenta: -1 }, 'cola'), sobreCola(0, 1.6), { en: 'cinco', mira: 'cola' }, { en: 'mojados', senala: MOJADOS, mira: MOJADOS }, { en: 'fin', senala: null, mira: 'alumno' }],
  d2: [{ en: 0, camara: 'todo', dura: 1.8 }, { en: 'patio', senala: 'camion', mira: 'camion' }, sobreCamion('faja', 2), casa('Elena', 1.9), { en: 'Elena', senala: null, mira: 'nota' }, { en: 'Elena', pon: { nota: 1, letrero: 1 }, dura: 1 }, { en: 'ninguna', mira: 'alumno', gesto: 'abre' }],
  d3: [{ en: 0, mira: 'alumno', gesto: 'espera', lado: 'I' }],
  da: [{ en: 0, mira: 'alumno', gesto: 'abre' }], db: [{ en: 0, mira: 'alumno', gesto: 'asiente' }], dc: [{ en: 0, mira: 'alumno', gesto: 'abre' }], dn: [{ en: 0, mira: 'alumno', gesto: 'abre' }],
  d4: [corre(1, '00', { en: 0, ritmo: 1.7 }), { en: 0, mira: 'caja' }, sobreCamion(.2, 2.6), { en: 'mojados#2', pon: { brilla: 'que' }, dura: 0 }, { en: 'dice', mira: 'alumno' }, { en: fin(1, '00') / 1.7, pon: { cuenta: 2 }, dura: 0 }],
  d5: [...corte(0, { caso: 2, t: 0, viaje: '00', cuenta: -1, brilla: '', nota: 0, letrero: 0 }), { en: 0, mira: 'alumno' }, sobreCola(0, 1.8), { en: 'cinco', senala: 'cola', mira: 'cola' }, { en: 'Todos', senala: null, mira: 'alumno', gesto: 'abre' }],
  d6: [{ en: 0, pon: { nota: 1, letrero: 1 }, dura: 1 }, casa(0, 1.8), { en: 0, mira: 'nota' }, { en: 'Pon', mira: 'alumno', gesto: 'abre' }, { en: 'comas', pon: { brilla: 'comas' }, dura: 0 }],
  kd: [{ en: 0, senala: 'camion', mira: 'camion' }, { en: 'Aqui', senala: null, mira: 'alumno', gesto: 'asiente' }], kn: [{ en: 0, mira: 'camion' }, { en: 'Pero', mira: 'alumno', gesto: 'abre' }],
  kp: [{ en: 0, senala: 'letrero', mira: 'letrero' }, { en: 'ninguna', senala: null, mira: 'alumno' }], ks: [{ en: 0, senala: 'letrero', mira: 'letrero' }, { en: 'hacen', senala: null, mira: 'alumno' }],
  f1: [...corte(0, { caso: 0, t: fin(0, '11'), viaje: '11', c1: 1, c2: 1, quitada: 0, brilla: '', cuenta: 6, nota: 1, letrero: 1 }, 'todo'), sobreCamion(0, 1.5), { en: 'por', mas: .3, senala: 'camion', mira: 'camion' }, { en: 'fin', senala: null, mira: 'alumno' }],
  f2: [{ en: 0, pon: { brilla: 'comas' }, dura: 0 }, entreComas(0, 1.6), { en: 'dos', senala: DOS, mira: DOS }, { en: 'dato', senala: null, mira: 'alumno' }, ...corte('Sin', { c1: 0, c2: 0, viaje: '00', t: fin(0, '00'), cuenta: 2, brilla: 'que' }).map(a => Object.assign(a, { mas: (a.mas || 0) - .3 })), { en: 'dos#2', senala: 'camion', mira: 'camion' }, { en: 'fin', senala: null, mira: 'alumno' }],
  f3: [{ en: 0, mira: 'alumno' }, { en: 'quita', pon: { quitada: 1, brilla: '', cuenta: -1 }, dura: .9 }, { en: 'quita', mas: .7, pon: { viaje: 'resto', t: 0 }, dura: 0 }, corre(0, 'resto', { en: 'quita', mas: .75, ritmo: 1.7 }), { en: 'quita', mas: .75 + fin(0, 'resto') / 1.7, pon: { cuenta: 6 }, dura: 0 }, casa(0, 1.8), { en: 'mira', mira: 'camion' }],
  f4: [{ en: 0, mira: 'alumno' }, { en: 'esa', pon: { quitada: 0, c1: 1, c2: 1, brilla: 'comas' }, dura: 1 }, { en: 'dos', senala: DOS, mira: DOS }, { en: 'ahora', mas: -.1, senala: null, mira: 'alumno' }, ...corte('ahora', { viaje: '00', t: fin(0, '00'), c1: 0, c2: 0, cuenta: 2, brilla: 'que' }), { en: 'fin', mas: -.4, gesto: 'celebra' }],
};
const frases = Object.fromEntries(Voz.frases(G.FRASES).map(f => [f.id, f])), CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', escucha: 'E3', duda: 'E5' };
const PASOS = [
  { d: ['a1', 'a2', 'a3', 'a4', 'a5'] },
  { preg: '¿Cuántas cajas van a subir con esa nota?', ok: 'b', ops: [['a', 'Solo las dos con vidrio'], ['b', 'Las seis'], ['c', 'Ninguna'], ['n', 'No sé']], va: { a: 'aa', b: 'ab', c: 'ac', n: 'an' } },
  { d: ['a6', 'a7', 'a8', 'b1'] },
  { juega: 0, preg: 'Haz que suban solo las dos cajas con vidrio' },
  { d: ['b2', 'c1', 'c2'] },
  { preg: '¿Por qué con las dos comas suben todas?', ok: 'b', ops: [['a', 'Porque marcan una pausa para respirar'], ['b', 'Porque esa parte ya no dice cuáles'], ['c', 'Porque hacen dos grupos de cajas'], ['n', 'No sé']], va: { a: 'cb', b: 'ca', c: 'cc', n: 'cn' } },
  { d: ['c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12', 'c13', 'd1', 'd2', 'd3'] },
  { preg: '¿Qué sacos salen al patio?', ok: 'b', ops: [['a', 'Los cinco sacos'], ['b', 'Solo los dos mojados'], ['c', 'Ninguno: a la nota le faltan comas'], ['n', 'No sé']], va: { a: 'da', b: 'db', c: 'dc', n: 'dn' } },
  { d: ['d4', 'd5', 'd6'] },
  { juega: 2, preg: 'Haz que salgan los cinco y que la nota solo cuente, de paso, que son de papa' },
  { d: ['f1', 'f2', 'f3', 'f4'] },
  { practica: 1 },
];
const INICIA = ['a1', 'b1', 'c1', 'd1', 'f1', null];
/** Siete oraciones nuevas. `cosas`: cuántas hay y cuáles cumplen; `comas`: las que lleva bien escrita, para que el motor diga a quiénes alcanza. */
const EJERCICIOS = [
  { id: 'buses', texto: 'Una empresa tiene cinco buses, y dos salen de noche. En la oficina hay un aviso: «Los buses que salen de noche llevan mantas».', preg: '¿Qué buses llevan mantas?', nota: ['Los buses', 'que salen de noche', 'llevan mantas'], comas: [0, 0], cosas: [0, 1, 0, 0, 1], figura: 'bus', cumple: 'de noche', ok: 0,
    ops: [['Los dos que salen de noche', '«Que salen de noche» va sin comas, así que dice cuáles: el aviso habla solo de esos dos.'], ['Los cinco', 'Serían los cinco si esa parte fuera entre dos comas. Aquí va sin comas y dice cuáles: los de noche.'], ['Los tres que salen durante el día', 'De esos tres el aviso no dice nada. Habla de los que salen de noche.']] },
  { id: 'polos', texto: 'Una tienda tiene ocho polos, y tres están manchados. La dueña cuelga un cartel: «Los polos, que están manchados, cuestan la mitad».', preg: '¿Qué dice su cartel?', nota: ['Los polos', 'que están manchados', 'cuestan la mitad'], comas: [1, 1], cosas: [0, 1, 0, 0, 1, 0, 1, 0], figura: 'polo', cumple: 'manchado', ok: 1,
    ops: [['Que los tres manchados cuestan la mitad', 'Eso diría sin las comas. Con ellas, «que están manchados» ya no dice cuáles.'], ['Que los ocho cuestan la mitad', 'Quita la parte que va entre comas: «Los polos cuestan la mitad». Habla de los ocho. De paso, el cartel dice que todos están manchados.'], ['Que los cinco sin mancha no se venden', 'El cartel no dice qué se vende. Dice cuánto cuestan los polos, y habla de todos.']] },
  { id: 'carpetas', texto: 'Al aula llegaron ayer treinta carpetas, y todas son nuevas. Quieres contarlo en una oración.', preg: '¿Cuál está bien escrita y no deja pensar que hay otras?', nota: ['Las carpetas', 'que son nuevas', 'llegaron ayer'], comas: [1, 1], cosas: [1, 1, 1, 1, 1, 1], figura: 'carpeta', cumple: 'nueva', ok: 2,
    ops: [['«Las carpetas que son nuevas llegaron ayer».', 'Sin comas, esa parte dice cuáles, y quien lee piensa que hay otras que no son nuevas.'], ['«Las carpetas, que son nuevas llegaron ayer».', 'La primera coma abre un dato añadido, pero ninguna lo cierra. Falta la que va después de «nuevas».'], ['«Las carpetas, que son nuevas, llegaron ayer».', 'Todas son nuevas, así que no hace falta decir cuáles. Esa parte solo añade un dato y va entre dos comas.']] },
  { id: 'hermano', texto: 'Una compañera te escribe: «Mi hermano que vive en Arequipa llega mañana». No puso ninguna coma.', preg: 'Si lo escribió bien, ¿qué te da a entender?', nota: ['Mi hermano', 'que vive en Arequipa', 'llega mañana'], comas: [0, 0], cosas: [0, 1, 0], figura: 'persona', cumple: 'en Arequipa', ok: 0,
    ops: [['Que tiene más de un hermano', 'Sin comas, esa parte dice cuál: el de Arequipa. Si hace falta decir cuál, es que hay otros.'], ['Que tiene un solo hermano, y vive en Arequipa', 'Con un solo hermano no hace falta decir cuál. Lo escribiría con dos comas: «Mi hermano, que vive en Arequipa, llega mañana».'], ['Que todos sus hermanos viven en Arequipa', 'Habla de uno, «mi hermano», y dice cuál es. De los demás no dice dónde viven.']] },
  { id: 'sol', texto: 'Lee esta oración: «El Sol, que es una estrella, nos da luz».', preg: '¿Por qué lleva las dos comas?', nota: ['El Sol', 'que es una estrella', 'nos da luz'], comas: [1, 1], cosas: [1], figura: 'sol', cumple: 'estrella', ok: 1,
    ops: [['Porque la oración es larga y ahí hay que respirar', 'El largo no decide. «El perro que duerme en la puerta del mercado es mío» es más larga y va sin comas.'], ['Porque hay un solo Sol y no hace falta decir cuál', 'Nadie confunde el Sol con otro. Esa parte no dice cuál: solo añade que es una estrella.'], ['Porque «Sol» es un nombre y va con mayúscula inicial', 'La mayúscula no pide comas. Las comas van porque esa parte solo añade un dato.']] },
  { id: 'calles', texto: 'En dos de estas oraciones, la parte con «que» es explicativa. En la otra es especificativa: dice cuáles.', preg: '¿En cuál es especificativa?', nota: ['Las calles', 'que no tienen pista', 'se llenaron de barro'], comas: [0, 0], cosas: [0, 1, 1, 0, 1], figura: 'calle', cumple: 'sin pista', ok: 1,
    ops: [['«Mi mamá, que es enfermera, trabaja de noche».', 'Va entre dos comas y solo añade un dato. Si lo quitas, sigues hablando de la misma mamá.'], ['«Las calles que no tienen pista se llenaron de barro».', 'Va sin comas y dice cuáles. Si la quitas, la oración habla de todas las calles.'], ['«Puno, que está junto al lago Titicaca, tiene un puerto».', 'Va entre dos comas: «Puno» ya dice de qué ciudad hablas, y lo del lago es un dato añadido.']] },
  { id: 'perros', texto: 'Todos los perros de una cuadra ladran de noche. Un vecino escribe: «Los perros, que ladran de noche no nos dejan dormir».', preg: '¿Cómo la corriges para que hable de todos los perros?', nota: ['Los perros', 'que ladran de noche', 'no nos dejan dormir'], comas: [1, 1], cosas: [1, 1, 1, 1], figura: 'perro', cumple: 'ladra de noche', ok: 2,
    ops: [['Quito la coma que va después de «perros»', 'Quedaría bien escrita, pero daría a entender otra cosa: que solo algunos perros ladran de noche.'], ['Paso esa coma y la pongo después de «noche»', 'Quedaría sola entre los perros y lo que hacen, que es no dejar dormir. Ahí no va una coma suelta.'], ['Agrego una coma después de «noche»', 'La segunda coma cierra el dato añadido. Ahora la oración habla de todos los perros y cuenta que ladran de noche.']] },
];
const CUADERNO = { titulo: 'Para tu cuaderno', lineas: [['Dice cuáles: especificativa', 'sin comas'], ['Solo añade un dato: explicativa', 'entre dos comas']], prueba: 'La prueba: quita la parte con «que». Si hablas de lo mismo, va entre dos comas. Si ahora hablas de más cosas, va sin comas.', vale: 'Vale si esa parte acompaña a un nombre, como «cajas» o «sacos». Si hablas de uno solo, pregúntate si hace falta decir cuál: «mi hermano que vive en Arequipa» da a entender que hay otros.', tuya: 'Ahora con algo tuyo: escribe una oración con «que» sobre tus cuadernos, primero sin comas y después con dos. ¿De cuántos habla cada una?' };
return { id: 'dos-comas', curso: 'lenguaje', titulo: 'Dos comas', tema: 'La parte con «que»: con comas y sin comas', quien: 'iris', partes: G.PARTES, frases, HACE, CARA, PASOS, INICIA, EJERCICIOS, CUADERNO, CASOS, VIAJES, inicio, nota, clave, van, fin };
});

};
G["herramientas/letras-dos-comas/manos.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Las dos manos de Iris: cuál lleva cada cosa y qué hace con el libro. Solo cuentas, sin dibujo.
   Es lo mismo que usan la pizarra y los mundos (nucleo/pizarra-magica.js, `reparte`, `guarda` y `diestra`). Va aparte porque esta lección no usa
   pizarra, y cargarla entera pesaría más que la lección. dos-comas.test.js compara las dos: si allá cambia, aquí avisa.
     ManosComas.reparte(puntos, hombros, antes) → { r: ['I', 'D', …], b: { I, D }, gira }      ManosComas.libres(ficha)      ManosComas.libro(malla, P) */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.ManosComas = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const { max, min, hypot } = Math, lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
/** Dónde queda la muñeca para señalar q desde el hombro h. Hacia su lado se estira; si cruza por delante va corta, y si apunta alto se abre, para no taparse la cara. */
function brazo(l, h, q, r = .28) { const s = l === 'I' ? -1 : 1, dx = q[0] - h[0], dy = q[1] - h[1], n = hypot(dx, dy) || 1, c = s * dx / n, y = lim(dy / n, -.55, .8), x = mez(c > 0 ? max(c, .3) : .42 * c, .62, suave((y - .2) / .4)), w = hypot(x, y, .42); return [h[0] + s * r * x / w, h[1] + r * y / w - (y < 0 ? 0 : .02), h[2] + r * .42 / w]; }
const cruzan = (a, b, c, d) => { const g = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return g(a, b, c) * g(a, b, d) < 0 && g(c, d, a) * g(c, d, b) < 0; };
/** Cada cosa, con la mano que le queda más cerca; si son dos, trabajan las dos y sus luces no se cruzan. Si todas quedan al mismo lado, se voltea hacia allá. */
function reparte(qs, h, antes = []) {
  const n = qs.length, xs = qs.map(q => q[0]), gira = n > 1 ? (max(...xs) < .12 ? -1 : min(...xs) > -.12 ? 1 : 0) : 0, cerca = gira < 0 ? 'I' : 'D'; let r = [], b = { I: null, D: null }, menos = Infinity;
  const pone = (l, qs) => { const m = brazo(l, h[l], [0, 1].map(i => qs.reduce((a, q) => a + q[i], 0) / qs.length)), o = h[cerca]; return !gira ? m : l === cerca ? [m[0], max(m[1] + .03, o[1] + .05), m[2]] : [gira * .07, o[1] - .17, o[2] + .27]; };
  for (let k = 0; n && k < 1 << n; k++) {
    const p = qs.map((_, i) => 'ID'[k >> i & 1]), de = l => qs.filter((_, i) => p[i] === l), A = de('I'), B = de('D'); if (n > 1 && (!A.length || !B.length) || A.length > 2 || B.length > 2) continue; const c = { I: A.length ? pone('I', A) : null, D: B.length ? pone('D', B) : null }; let t = 0;
    qs.forEach((q, i) => { const m = c[p[i]]; t += hypot(q[0] - m[0], q[1] - m[1]) - (antes[i] === p[i] ? .05 : 0); }); for (const q of A) for (const w of B) if (cruzan(c.I, q, c.D, w)) t += 9; if (t < menos - 1e-9) { menos = t; r = p; b = c; }
  } return { r, b, gira };
}
/** El libro va bajo el ala, colgado de la cadera, y las dos manos quedan libres. El cuerpo de la app no cambia: se hace al abrir la malla. */
const libres = (f, P) => (f.reposo && f.reposo.eI ? Object.assign({}, f, { reposo: P.espejo(f.reposo) }) : f);
function libro(m, P) {
  const es = i => P.N.manI === m.hue[4 * i] && /^(140,63,58|243,234,214|224,180,90)$/.test([m.col[4 * i], m.col[4 * i + 1], m.col[4 * i + 2]].join()), va = new Uint8Array(m.n);
  for (let i = 0; i < m.n; i++) if (es(i)) { va[i] = 1; m.pos[3 * i] = -m.pos[3 * i] - .035; m.pos[3 * i + 1] += .03; m.pos[3 * i + 2] -= .02; m.nor[3 * i] *= -1; for (let k = 0; k < 4; k++) m.hue[4 * i + k] = P.N.cadera; }
  for (let i = 0; i + 2 < m.ix.length; i += 3) if (va[m.ix[i]]) { const t = m.ix[i + 1]; m.ix[i + 1] = m.ix[i + 2]; m.ix[i + 2] = t; } return m;
}
return { reparte, libres, libro };
});

};
G["herramientas/letras-dos-comas/mundo-deposito.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* El depósito: la faja, la puerta con las palabras de la nota, el camión y el patio. Metros; y arriba; la faja va hacia +x y se mira desde +z.
   Adentro hay sombra y afuera sol: el camión espera donde empieza la luz. Un azul para las palabras con «que» y oro para las comas; nada más los usa. */
(function (root, fabrica) { root.MundoDeposito = fabrica(); if (typeof module === 'object' && module.exports) module.exports = root.MundoDeposito; })(typeof window !== 'undefined' ? window : globalThis, function () {
'use strict';
const AZUL = '#1c62a8', ORO = '#ffc02e', TINTA = '#241c38', CARTON = ['#c99a63', '#d3a56d', '#c4945c', '#cfa069'], LETRA = '"Archivo",system-ui,sans-serif';
function abrir(K, L, F) {
  const T = K.T, esc = new T.Scene(), M = F.M, H = M.alto, PI = Math.PI, col = c => new T.Color(c);
  esc.add(K.cielo(160, [[0, '#fbeed5'], [.12, '#f3ead6'], [.34, '#a9d3e6'], [1, '#4f9fd0']])); esc.fog = K.niebla('#ead9bd', 26, 95);
  const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

  // ---------- El edificio ----------
  K.semilla(5); const A = [], X1 = 2.05, ZF = -3.4;
  A.push([K.caja(9.6, .1, 11), K.pos(-2.75, -.05, 1.4), '#b9a78d'], [K.caja(9.6, 1.25, .2), K.pos(-2.75, .62, ZF), '#5f8f86', [-.4, 1.3, .22]], [K.caja(9.6, 3.1, .2), K.pos(-2.75, 2.8, ZF), '#e4d3b2'], [K.caja(9.6, .07, .24), K.pos(-2.75, 1.27, ZF), '#3f6a63'], [K.caja(.2, 4.4, 11), K.pos(-7.5, 2.2, 1.4), '#d8c5a2', [-1, 3, .25]]);
  for (let i = 0; i < 9; i++) A.push([K.caja(.02, .012, 11), K.pos(-7 + i * 1.1, .004, 1.4), '#a08f76']); // juntas del piso
  // Tijerales y la calamina del techo, con dos planchas claras por donde entra luz.
  for (const x of [-6.4, -3.7, -1, 1.75]) A.push([K.caja(.12, .2, 9), K.pos(x, 4.25, .9), '#6d4a33'], [K.caja(.1, .5, .1), K.pos(x, 4.5, -1), '#6d4a33']);
  for (let i = 0; i < 32; i++) A.push([K.palo(.155, 9.4, 6), K.pos(-7.2 + i * .3, 4.62 + (i % 2) * .03, .8, [PI / 2, 0, 0], [1, 1, .55]), i % 11 === 5 ? '#fff4d2' : i % 2 ? '#9fa9a6' : '#aab4b0']);
  // La columna donde acaba el techo.
  for (const z of [ZF + .1]) A.push([K.caja(.34, 4.6, .34), K.pos(X1, 2.3, z), '#e4d3b2', [-1, 2, .3]], [K.caja(.38, 1.2, .38), K.pos(X1, .6, z), '#5f8f86']);
  A.push([K.caja(.3, .34, 8.2), K.pos(X1, 4.4, .6), '#d3bf98']);
  // Contra la pared: el estante, la escoba, una carretilla y la casaca que Elena dejó colgada.
  const E = -5.6; for (const x of [E - 1, E + 1]) for (const z of [-3.15, -2.65]) A.push([K.caja(.06, 2.3, .06), K.pos(x, 1.15, z), '#5a6d74']); for (const y of [.35, 1.1, 1.85]) A.push([K.caja(2.1, .05, .6), K.pos(E, y, -2.9), '#77898f']);
  for (const [x, y, r, h, c] of [[-.7, .35, .17, .42, '#8a9a5b'], [-.25, .35, .17, .42, '#8a9a5b'], [.35, .35, .22, .3, '#9a6a4a'], [-.6, 1.1, .13, .3, '#c06a4a'], [-.28, 1.1, .13, .3, '#c06a4a'], [.1, 1.1, .1, .22, '#e6ddc8'], [.6, 1.1, .2, .36, '#6b8590'], [-.5, 1.85, .24, .2, '#a58a5e'], [.4, 1.85, .16, .34, '#7d8f86']]) A.push([K.palo(r, h, 14), K.pos(E + x, y + h / 2 + .02, -2.9), c]);
  A.push([K.palo(.02, 1.4, 6), K.pos(-4.05, .72, -3.2, [.09, 0, .06]), '#8d6a43'], [K.caja(.34, .2, .1), K.pos(-4.01, .1, -3.14), '#c9a24e']);
  A.push([K.caja(.9, .04, .04), K.pos(-.4, 1.95, ZF + .13), '#6d4a33']); for (const x of [-.7, -.4, -.1]) A.push([K.palo(.015, .12, 5), K.pos(x, 1.9, ZF + .18, [.9, 0, 0]), '#3b3b44']);
  A.push([K.palo(.19, .62, 12, .15), K.pos(-.7, 1.54, ZF + .24, [0, 0, 0], [1, 1, .5]), '#a5482f', [1.1, 1.9, .25]], [K.palo(.06, .56, 8, .05), K.pos(-.91, 1.53, ZF + .24, [0, 0, -.12]), '#a5482f'], [K.palo(.06, .56, 8, .05), K.pos(-.49, 1.53, ZF + .24, [0, 0, .12]), '#a5482f'], [K.bola(.15, 12), K.pos(-.1, 1.83, ZF + .24, [0, 0, 0], [1, .7, 1]), '#ecece4']);
  const casa = K.malla(A); esc.add(casa);

  // ---------- Afuera ----------
  const B = [[K.palo(1, .06, 48), K.pos(16, -.05, -6, [0, 0, 0], [60, 1, 46]), '#d9bf90'], [K.caja(17, 1.7, .3), K.pos(10.6, .85, -6.6), '#c99867', [-.3, 1.6, .28]], [K.caja(17, .14, .44), K.pos(10.6, 1.76, -6.6), '#a8744b']];
  for (let i = 0; i < 26; i++) B.push([K.caja(K.azar(.3, .5), .03, .02), K.pos(K.azar(2.6, 18), K.azar(.3, 1.5), -6.44), '#b5844f']); // adobes que asoman
  for (const [x, y, z, w, h, d, c, t] of [[7.5, 0, -14, 6, 3, 5, '#d8a878', '#b9674a'], [14.5, 0, -15, 7, 4.4, 5, '#e6cfa6', '#98a5a3'], [22, 0, -13, 5, 2.8, 5, '#c88f66', '#b9674a']]) { B.push([K.caja(w, h, d), K.pos(x, y + h / 2, z), c, [0, h, .15]], [K.caja(w + .5, .16, d + .5), K.pos(x, y + h + .08, z, [.06, 0, 0]), t]); for (const q of [-.28, .2]) B.push([K.caja(w * .13, h * .28, .06), K.pos(x + q * w, h * .55, z + d / 2 + .02), '#5a4a48']); }
  esc.add(K.malla(B, { sombra: false }));
  const cerro = (z, h, c, n, f) => { const s = new T.Shape(); s.moveTo(-90, -2); for (let i = 0; i <= n; i++) s.lineTo(-90 + i / n * 200, h * (.55 + .27 * Math.sin(i * 1.1 + f) + .18 * Math.sin(i * .43 + f * 2))); s.lineTo(110, -2); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.z = z; return m; }; esc.add(cerro(-88, 19, '#cdbf9d', 40, 1), cerro(-70, 12, '#b9a57a', 34, 4));
  esc.add(K.nube([[2, 30, -96, 3], [34, 36, -98, 3.6], [58, 27, -95, 2.8]]));
  // El cordel del patio, con ropa que se mueve.
  const cuerda = [[K.palo(.05, 2.6, 7), K.pos(8.2, 1.3, -4.6), '#8d6a43'], [K.palo(.05, 2.6, 7), K.pos(12.4, 1.3, -4.6), '#8d6a43'], [K.palo(.012, 1, 4), K.entre([8.2, 2.5, -4.6], [12.4, 2.5, -4.6]), '#efe6d2']]; esc.add(K.malla(cuerda)); const ropa = [['#7fae9e', 9], ['#e9e2d0', 9.9], ['#b9674a', 10.9], ['#e9e2d0', 11.7]].map(([c, x], i) => { const g = new T.PlaneGeometry(.62, .8 + (i % 2) * .15, 4, 5); g.translate(0, -.42, 0); const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, 2.5, -4.6); m.castShadow = true; esc.add(m); return m; });

  // ---------- La faja ----------
  const C = [], x0 = -6.6, x1 = X1 + .15, L0 = x1 - x0; C.push([K.caja(L0, .16, .07), K.pos((x0 + x1) / 2, H - .1, .47), '#d98a3a'], [K.caja(L0, .16, .07), K.pos((x0 + x1) / 2, H - .1, -.47), '#d98a3a']);
  for (let x = x0 + .3; x < x1; x += 1.3) for (const z of [-.44, .44]) C.push([K.caja(.08, H - .1, .08), K.pos(x, (H - .1) / 2, z), '#5a6d74']); for (let x = x0 + .1; x < x1; x += .32) C.push([K.palo(.055, .86, 8), K.pos(x, H - .1, 0, [PI / 2, 0, 0]), '#8d9a9c']);
  // La mesa de al lado, donde quedan las que la puerta aparta.
  const m0 = -4.55, m1 = -.62; C.push([K.caja(m1 - m0, .07, .74), K.pos((m0 + m1) / 2, H - .045, M.mesa), '#b98a58'], [K.caja(m1 - m0, .16, .04), K.pos((m0 + m1) / 2, H - .06, M.mesa - .39), '#8d6a43']); for (const x of [m0 + .1, (m0 + m1) / 2, m1 - .1]) for (const z of [-.3, .3]) C.push([K.caja(.08, H - .08, .08), K.pos(x, (H - .08) / 2, M.mesa + z), '#8d6a43']);
  C.push([K.caja(.86, .05, .44), K.pos(M.revisa, H - .035, -.68), '#b98a58']);
  // La caja de mando: ahí entra la nota.
  C.push([K.caja(.1, .6, .1), K.pos(1.15, .3, .78), '#5a6d74'], [K.caja(.46, .34, .14), K.pos(1.15, .72, .78, [-.45, 0, 0]), '#46565c']); esc.add(K.malla(C));
  const luz = new T.Mesh(new T.SphereGeometry(.07, 14, 10), new T.MeshBasicMaterial({ color: '#39b36a' })); luz.position.set(1.3, .96, .72); esc.add(luz); const papelito = new T.Mesh(new T.PlaneGeometry(.2, .24), new T.MeshLambertMaterial({ color: '#fffaf0', side: T.DoubleSide })); papelito.position.set(1.06, .78, .885); papelito.rotation.set(-.45, 0, .05); esc.add(papelito);
  const banda = lienzo(256, 64, (x, w, h) => { x.fillStyle = '#4c4a56'; x.fillRect(0, 0, w, h); x.fillStyle = '#5b5966'; for (let i = 0; i < 8; i++) x.fillRect(i * 32, 0, 5, h); x.fillStyle = '#6d6a78'; x.fillRect(10, 14, 9, 36); }); banda.wrapS = 1000; const hacia = (a, b, n) => { const t = banda.clone(); t.wrapS = 1000; t.repeat.set((b - a) / 1.6, 1); t.needsUpdate = true; const m = new T.Mesh(new T.BoxGeometry(b - a, .05, .82), [0, 1, 2, 3, 4, 5].map(i => new T.MeshLambertMaterial(i === 2 ? { map: t } : { color: '#4c4a56' }))); m.position.set((a + b) / 2, H - .025, 0); m.receiveShadow = true; esc.add(m); void n; return t; }; const b1 = hacia(x0, -.68), b2 = hacia(-.66, x1);
  const brazo = K.malla([[K.caja(.5, .12, .05), K.pos(0, .08, 0), '#d98a3a'], [K.caja(.06, .06, 1.1), K.pos(0, .06, .56), '#5a6d74']]); brazo.position.set(M.revisa, H, .5); esc.add(brazo); esc.add(K.malla([[K.caja(.22, .2, .24), K.pos(M.revisa, H + .02, .98), '#46565c'], [K.caja(.08, H, .08), K.pos(M.revisa, H / 2, .98), '#5a6d74']]));

  // ---------- La puerta: las palabras con «que» ----------
  const LG = 2.3, PU = M.puerta, YB = 1.62, YA = 2.72, YC = 1.02; esc.add(K.malla([[-.56, 1.95], [.56, 1.34]].flatMap(([z, al]) => [[K.caja(.08, al, .08), K.pos(PU, al / 2, z), '#46565c'], [K.caja(.3, .05, .3), K.pos(PU, .025, z), '#46565c']])));
  const tabla = new T.Group(); esc.add(tabla); const cara = i => lienzo(1150, 260, (x, w, h) => { x.fillStyle = AZUL; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 8; x.strokeRect(16, 16, w - 32, h - 32); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${i === 2 ? 128 : 122}px ${LETRA}`; x.fillText(L.CASOS[i].que, w / 2, h / 2 + 6); }), caras = L.CASOS.map((_, i) => cara(i)), liso = new T.MeshLambertMaterial({ color: '#15497d' }), frente = new T.MeshBasicMaterial({ map: caras[0], toneMapped: false }), tab = new T.Mesh(new T.BoxGeometry(LG, .52, .1), [liso, liso, liso, liso, frente, frente]); tab.castShadow = true; tabla.add(tab);
  const hoja = K.malla([[K.caja(.07, .5, .9), K.pos(0, -.25, 0), '#8795a0'], ...[-.3, 0, .3].map(z => [K.caja(.085, .5, .06), K.pos(0, -.25, z), '#e8edf0'])]); esc.add(hoja);
  // Una coma: la cabeza redonda y la cola que baja hacia la izquierda.
  const sh = new T.Shape(); sh.absarc(0, 0, .2, -.55, PI * 1.28, false); sh.quadraticCurveTo(-.02, -.26, -.2, -.5); sh.quadraticCurveTo(.2, -.42, .2 * Math.cos(-.55), .2 * Math.sin(-.55)); const gComa = new T.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 14 }); gComa.translate(0, 0, -.06);
  const comas = [0, 1].map(() => { const g = new T.Group(), m = new T.Mesh(gComa, new T.MeshPhongMaterial({ color: ORO, emissive: '#7a5200', shininess: 70, specular: '#fff2c4' })), hi = new T.Mesh(new T.CylinderGeometry(.014, .014, 1, 5), new T.MeshBasicMaterial({ color: '#463a2c' })); m.scale.setScalar(1.25); m.castShadow = true; g.add(m, hi); esc.add(g); return { g, hi }; });

  // ---------- El camión, y el tendal del patio ----------
  const camion = new T.Group(), R = [], ROJO = '#c8432e', cx = 2.35, cl = 4.05; R.push([K.caja(cl, .12, 1.7), K.pos(cx + cl / 2, H - .07, 0), '#8d6a43'], [K.caja(cl + 1.7, .16, .5), K.pos(cx + cl / 2 + .8, H - .24, 0), '#3b3b44']);
  // Barandas de madera: la de atrás entera; la de adelante, abatida, para ver la carga.
  for (let i = 0; i < 4; i++) R.push([K.caja(cl, .15, .05), K.pos(cx + cl / 2, H + .14 + i * .24, -.84), i % 2 ? '#e7c15a' : '#3f7f74']); for (let i = 0; i < 6; i++) R.push([K.caja(.08, 1.02, .07), K.pos(cx + .08 + i * (cl - .16) / 5, H + .48, -.8), '#6d4a33']); for (let i = 0; i < 2; i++) R.push([K.caja(cl, .15, .05), K.pos(cx + cl / 2, H - .22 - i * .2, .9), i % 2 ? '#e7c15a' : '#3f7f74']);
  for (let i = 0; i < 4; i++) R.push([K.caja(.05, .15, 1.66), K.pos(cx + cl - .02, H + .14 + i * .24, 0), i % 2 ? '#e7c15a' : '#3f7f74']);
  const cb = cx + cl + .1, perfil = new T.Shape(); perfil.moveTo(0, .38); perfil.lineTo(0, 2.12); perfil.quadraticCurveTo(.02, 2.24, .16, 2.24); perfil.lineTo(.92, 2.2); perfil.quadraticCurveTo(1.1, 2.16, 1.2, 1.42); perfil.quadraticCurveTo(1.72, 1.36, 1.76, 1.1); perfil.lineTo(1.78, .38); perfil.lineTo(0, .38); const gc = new T.ExtrudeGeometry(perfil, { depth: 1.56, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 2, curveSegments: 6 }); gc.translate(0, 0, -.78); R.push([gc, K.pos(cb, 0, 0), ROJO, [.3, 1.6, .22]]);
  R.push([K.caja(.62, .52, .02), K.pos(cb + .6, 1.76, .845), '#bfdde6'], [K.caja(.02, .5, 1.3), K.pos(cb + 1.12, 1.76, 0, [0, 0, .16]), '#bfdde6'], [K.caja(1.6, .1, .02), K.pos(cb + .88, 1.12, .845), '#f2e6c8'], [K.caja(.12, .22, 1.7), K.pos(cb + 1.84, .5, 0), '#d8dcd8'], [K.caja(.04, .04, .1), K.pos(cb + .25, 1.36, .87), '#d8dcd8']); for (const z of [-.55, .55]) R.push([K.palo(.13, .06, 14), K.pos(cb + 1.8, .92, z, [0, 0, PI / 2]), '#fff3cf']);
  for (const [x, z] of [[cb + 1.05, .74], [cb + 1.05, -.74], [cx + .95, .74], [cx + .95, -.74]]) R.push([K.palo(.35, .28, 20), K.pos(x, .35, z, [PI / 2, 0, 0]), '#2e2c35'], [K.palo(.17, .3, 12), K.pos(x, .35, z, [PI / 2, 0, 0]), '#e7c15a']); R.push([K.palo(.54, .3, 16), K.pos(cb + 1.05, .5, .72, [PI / 2, 0, 0], [1, .5, .8]), '#7d2a1c']); camion.add(K.malla(R)); esc.add(camion);
  const tendal = new T.Group(), Q = [[K.caja(4.1, .07, 1.5), K.pos(cx + 2.05, H - .04, 0), '#c9a06a']]; for (let i = 0; i < 9; i++) Q.push([K.caja(.03, .075, 1.5), K.pos(cx + .45 * (i + 1) - .2, H - .038, 0), '#a67f4e']); for (const x of [cx + .15, cx + 2.05, cx + 3.95]) for (const z of [-.6, .6]) Q.push([K.caja(.1, H - .06, .1), K.pos(x, (H - .06) / 2, z), '#8d6a43']); tendal.add(K.malla(Q)); esc.add(tendal);

  // ---------- La carga ----------
  const copa = lienzo(256, 256, (x, w) => { x.clearRect(0, 0, w, w); x.strokeStyle = x.fillStyle = '#3a2417'; x.lineWidth = 13; x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.moveTo(70, 34); x.lineTo(186, 34); x.bezierCurveTo(186, 110, 166, 146, 128, 150); x.bezierCurveTo(90, 146, 70, 110, 70, 34); x.stroke(); x.beginPath(); x.moveTo(80, 84); x.lineTo(176, 84); x.bezierCurveTo(170, 122, 154, 140, 128, 143); x.bezierCurveTo(102, 140, 86, 122, 80, 84); x.fill(); x.beginPath(); x.moveTo(128, 150); x.lineTo(128, 216); x.moveTo(84, 222); x.lineTo(172, 222); x.stroke(); });
  const calco = (t, s) => new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false })), tam = [[.54, .5, .52], [.52, .52, .5], [.5, .44, .52], [.54, .54, .5], [.52, .5, .52], [.5, .47, .5]], rec = lienzo(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#23483f'; x.textAlign = 'center'; x.font = `700 74px ${LETRA}`; x.fillText('PAPA', w / 2, 88); x.fillRect(38, 18, 180, 7); x.fillRect(38, 106, 180, 7); });
  const cajas = L.CASOS[0].cosas.map((v, i) => { const [a, b, c] = tam[i], g = new T.Group(); g.add(K.malla([[K.caja(a, b, c), K.pos(0, b / 2, 0), CARTON[i % 4], [-.1, b, .16]], [K.caja(a + .004, .004, .08), K.pos(0, b, 0), '#e8d5ae'], [K.caja(.08, .14, .004), K.pos(0, b - .07, c / 2), '#e8d5ae'], [K.caja(a + .002, .006, c + .002), K.pos(0, b - .012, 0), '#a87b49']])); if (v) { const m = calco(copa, .36); m.position.set(0, b / 2 - .03, c / 2 + .006); g.add(m); const n = calco(copa, .3); n.rotation.set(-PI / 2, 0, 0); n.position.set(.09, b + .006, .1); g.add(n); } esc.add(g); return { g, alto: b }; });
  const gs = new T.SphereGeometry(1, 20, 14), ps = gs.attributes.position; for (let i = 0; i < ps.count; i++) { let x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i); const e = v => Math.sign(v) * Math.pow(Math.abs(v), .62), o = 1 + .03 * Math.sin(x * 9 + z * 5) * Math.cos(y * 7); x = e(x) * o; z = e(z) * o; y = e(y); ps.setXYZ(i, x, y, z); } gs.computeVertexNormals();
  const sacos = L.CASOS[1].cosas.map((v, i) => { const g = new T.Group(), c = v ? '#b39c7c' : '#ece0c6', b = .5 + (i % 3) * .02, l = [[gs, K.pos(0, b / 2, 0, [0, (i % 2 - .5) * .1, 0], [.25, b / 2, .25]), c, [-.05, b, .25]], [K.palo(.06, .14, 10, .11), K.pos(.02, b + .04, 0, [0, 0, .12]), c], [new T.TorusGeometry(.066, .016, 6, 14), K.pos(.015, b + .005, 0, [PI / 2, 0, 0]), '#a8744b']]; if (v) for (const [x, y] of [[-.13, .3], [.12, .22], [-.02, .13], [.17, .38]]) l.push([K.bola(.022, 8), K.pos(x, y * b * 1.9, .245, [0, 0, 0], [1, 1.5, .6]), '#a9d8ee']); g.add(K.malla(l)); const m = calco(rec, .34); m.scale.y = .5; m.position.set(0, b * .58, .262); g.add(m); let ch = null; if (v) { ch = new T.Mesh(new T.CircleGeometry(.3, 24), new T.MeshLambertMaterial({ color: '#6f8f9c', transparent: true, opacity: .55, depthWrite: false })); ch.rotation.x = -PI / 2; ch.position.y = .006; g.add(ch); } esc.add(g); return { g, alto: b }; });

  // ---------- Luz y letreros ----------
  const cieloL = new T.HemisphereLight('#e6f0f6', '#b08d5e', 1.75), sol = new T.DirectionalLight('#ffe3b0', 2.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; esc.add(cieloL, sol, sol.target);
  const letras = new T.Group(); esc.add(letras); const pon = s => { letras.add(s); return s; }, dice = cajas.map(() => pon(K.letrero([['tiene vidrio', '#ffffff']], { fondo: AZUL, px: .62, ancla: [.5, 0] }))), no = cajas.map(() => pon(K.letrero([['no es verdad', '#a8321f']], { borde: '#a8321f', px: .66, ancla: [.5, 0] })));
  const rEsp = pon(K.letrero([['Especificativa', TINTA], ['dice cuáles · sin comas', '#4a4060', 700]], { borde: AZUL, chica: 1, ancla: [.5, 0] })), rExp = pon(K.letrero([['Explicativa', TINTA], ['añade un dato · entre dos comas', '#4a4060', 700]], { borde: AZUL, chica: 1, ancla: [.5, 0] }));
  const LUZ = { verde: '#35c277', ambar: '#ffab2e', roja: '#ff3d2e' }; let q = null, carga = cajas; const lim = K.lim, su = K.suave, mez = K.mez;
  /** Dónde queda la tabla según sus dos comas: abajo es puerta; con las dos sube y es letrero; con una sola cuelga de un lado y tapa la faja. */
  function tablaEn(S) { const u1 = su((S.c1 - .5) * 2), u2 = su((S.c2 - .5) * 2), yI = mez(YB, YA, u1) - (YB - YC) * u2 * (1 - u1), yD = mez(YB, YA, u2) - (YB - YC) * u1 * (1 - u2), dy = yD - yI, dx = Math.sqrt(Math.max(.2, LG * LG - dy * dy)), x = PU + ((dx - LG) / 2) * (u1 - u2); return { x, y: (yI + yD) / 2, a: Math.atan2(dy, dx), u1, u2 }; }
  const M3 = { nombre: 'deposito', escena: esc, sol, dirSol: [.62, .74, .5], letras, luces: { sol: [.86, .74, .54], cielo: [.6, .64, .7], piso: [.44, .33, .2], borde: [.46, .46, .5], dir: [.62, .74, .5] },
    mueve(S, t) {
      const v = L.VIAJES[S.caso][S.viaje] || L.VIAJES[S.caso]['11']; q = v.en(Math.max(0, S.t)); carga = S.caso ? sacos : cajas; for (const c of cajas) c.g.visible = !S.caso; for (const c of sacos) c.g.visible = !!S.caso; camion.visible = !S.caso; tendal.visible = !!S.caso;
      q.cosas.forEach((p, i) => { const g = carga[i].g; g.position.set(p.x, H + p.y, p.z); g.rotation.z = -(p.g || 0); }); b1.offset.x = -(q.corre || 0) / 1.6; b2.offset.x = -(q.corre2 === undefined ? q.corre || 0 : q.corre2) / 1.6; brazo.position.z = .5 - q.empuja * (.86 + .1); luz.material.color.set(LUZ[q.luz]);
      const P = tablaEn(S), sale = Math.max(su(S.quitada), 1 - su(S.letrero)); frente.map = caras[S.caso]; tabla.position.set(P.x, P.y + sale * 2.6, .5); tabla.rotation.z = P.a; tabla.visible = sale < .98;
      // La hoja: cierra el paso cuando esa parte dice cuáles, y se levanta con las dos comas o si se quita esa parte.
      const libre = Math.max(su(S.c1) * su(S.c2), su(S.quitada), S.viaje === '00' ? su(q.compuerta) : 0); hoja.position.set(PU, H + .56 + .62 * libre, 0); hoja.scale.y = 1 - .5 * libre;
      [[S.c1, -1], [S.c2, 1]].forEach(([c, s], i) => { const o = comas[i], x = P.x + s * (LG / 2 + .16) * Math.cos(P.a), y = P.y + s * (LG / 2 + .16) * Math.sin(P.a) + .06, b = su(Math.min(1, c * 2)); o.g.visible = c > .02 && sale < .98; o.g.position.set(x, mez(6.2, y, b) + sale * 2.6, .54); o.hi.position.y = 1.2 + .25; o.hi.scale.y = 2.4; });
      ropa.forEach((m, i) => { m.rotation.x = .16 * Math.sin(t * 1.3 + i * 1.7) + .08 * Math.sin(t * 2.9 + i); });
      const arr = i => [q.cosas[i].x, H + carga[i].alto + .1, q.cosas[i].z]; this.rot = [[rEsp, S.rEsp, [P.x, P.y + .36, .5]], [rExp, S.rExp, [P.x, P.y - 1, .5]]]; if (!S.caso && S.rDice > .02) cajas.forEach((_, i) => { const e = L.CASOS[0].cosas[i], a = arr(i); a[1] += (q.cosas.filter(p => p.x > q.cosas[i].x + .1).length % 2) * .34; if (!e && S.rNo > .5) this.rot.push([no[i], S.rNo, a]); else this.rot.push([dice[i], S.rDice, a]); });
    },
    get q() { return q; },
    punto(n, S) { const P = tablaEn(S), c = n === 'copa' ? q.cosas[1] : n === 'copa2' || n === 'mojado2' ? q.cosas[4] : n === 'mojado' ? q.cosas[2] : n === 'caja' ? q.cosas.reduce((a, b) => (Math.abs(b.x - PU) < Math.abs(a.x - PU) ? b : a)) : null; if (c) return [c.x, H + .3, c.z + .26]; const o = n === 'coma1' ? comas[0] : n === 'coma2' ? comas[1] : null; if (n === 'camion') { const l = q.cosas.filter(c => c.x > 1.8); return [l.length ? l.reduce((t, c) => t + c.x, 0) / l.length : 4.2, H + .3, .3]; } if (o) return [o.g.position.x, Math.min(3.5, o.g.position.y - .3), .66]; return { cola: [-2.6, H + .35, .3], faja: [-1, H, .4], puerta: [PU, H + .4, .4], letrero: [P.x - 1.25, P.y - .1, .6], nota: [0, 4.2, 2] }[n] || [0, 1, 0]; },
    /** Cuánto ocupa cada cosa a la que Iris se acerca, para que se ponga al lado y no encima: c, su centro; r y h, medio ancho y medio alto; piso, lo que la sostiene. */
    bulto(n, S) { const P = tablaEn(S); return { cola: { c: [-2.97, H + .28, 0], r: .3, h: .32, piso: H }, camion: { c: [4.3, H + .28, 0], r: 1.9, h: .36, piso: null }, letrero: { c: [P.x, P.y, .5], r: LG / 2 + .5, h: .5, piso: null }, puerta: { c: [PU, H + .6, 0], r: .5, h: .7, piso: 0 } }[n]; },
    toma(n, S, alta) { void S; return alta ? {
      lugar: { c: [.4, 1.5, -.2], w: 7.5, h: 4.4, gir: -36, alz: 13, fov: 44 }, todo: { c: [.05, 1.4, -.2], w: 7.7, h: 4.1, gir: -38, alz: 15, fov: 44 }, cola: { c: [-2.5, 1.15, 0], w: 3.7, h: 1.8, gir: -24, alz: 14, fov: 38 }, puerta: { c: [-.45, 1.85, -.2], w: 3.5, h: 2.95, gir: -16, alz: 9, fov: 38 }, nombres: { c: [-.35, 1.95, 0], w: 3.2, h: 2.6, gir: -10, alz: 5, fov: 38 }, camion: { c: [4.1, 1.35, 0], w: 4.4, h: 1.9, gir: -14, alz: 15, fov: 38 } }[n] : {
      lugar: { c: [1.4, 1.75, -.4], w: 13, h: 5.6, gir: -20, alz: 11, fov: 38 }, todo: { c: [.72, 1.5, -.3], w: 11.3, h: 4.6, gir: -9, alz: 11, fov: 36 }, cola: { c: [-2.3, 1.15, 0], w: 5, h: 2.5, gir: -10, alz: 13, fov: 34 }, puerta: { c: [-.25, 1.78, -.3], w: 5.4, h: 3.7, gir: -12, alz: 10, fov: 34 }, nombres: { c: [-.2, 2, 0], w: 5, h: 3.2, gir: -6, alz: 5, fov: 34 }, camion: { c: [4.35, 1.35, 0], w: 5, h: 2.5, gir: 4, alz: 13, fov: 34 } }[n]; },
  };
  void col; return M3;
}
return { abrir };
});

};
G["herramientas/letras-dos-comas/escena.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* Quien pinta «Dos comas»: el depósito, la cámara e Iris. Recibe el estado de viaje.js y no guarda nada de la lección. Es el escenario de herramientas/teoria-mundos, con un solo mundo.
   Iris escucha y pregunta desde su disco, abajo a la izquierda. Cuando explica, va volando a lo que nombra y se queda al lado, sin taparlo (docs/teoria-en-un-mundo.md); el vuelo es
   el suyo de nucleo/paseo.js. Señala con la mano que le queda más cerca, y con las dos si son dos cosas (manos.js). Su cuerpo es el de la app y aquí no se toca: solo cuelga el libro de la cadera.
   EscenaComas.abrir({ lienzo | contexto, THREE, json, malla, quieto }) → { cargar(leccion), medida(ancho, alto, útil, dpr, techo), pinta(S, dt, gestos, calma), hablar(forma), mide(S) }
     calma: el alumno lee, contesta o puso pausa. Ahí Iris no se mece. */
(function (root) {
'use strict';
const P = root.Personaje, A = root.AulaPersonajes, Ps = root.Paseo, Mn = root.ManosComas, lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, u) => a + (b - a) * u, G = Math.PI / 180, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, NH = P.NB * 3, ALTO = 1.01, LADOS = ['I', 'D'];
function abrir(op) {
  const T = op.THREE, K = root.Taller3D.abrir(T), quieto = op.quieto || (() => false), r = new T.WebGLRenderer(Object.assign({ antialias: true, alpha: false, powerPreference: 'high-performance' }, op.contexto ? { canvas: op.lienzo, context: op.contexto } : { canvas: op.lienzo })); r.autoClear = false; r.info.autoReset = false;
  r.outputColorSpace = T.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = 1; r.setClearColor('#eadcc4'); const cam = new T.PerspectiveCamera(40, 1, .1, 300), v3 = K.v3, M4 = () => new T.Matrix4();
  let L = null, m = null, W = 1, H = 1, util = 1, techo = 0, dpr = 1, hora = 0, nodo, som, actor, ficha, uH, uB, uL, disco, reposa = false; const suyo = new T.Group(), luces = new T.Group(), hilos = {}, aros = {}; suyo.matrixAutoUpdate = false;
  function medida(w, h, u, d = 1, t = 0) { techo = t; if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; r.setPixelRatio(d); r.setSize(w, h, false); } util = u || h; } const alta = () => W / util < 1.4;
  async function traerIris() {
    const f = await op.json('personajes/iris.json'), b = await op.malla('personajes/iris-0'); ficha = Mn.libres(f, P); const geo = A.geometria(T, Mn.libro(P.abrir(Object.assign({}, f.niveles[0], { colores: f.colores }), b), P)); actor = P.actor(ficha, { quieto, semilla: 5 }); uH = { value: new Float32Array(NH * 4) }; uB = { value: new Float32Array(P.NBOCA * 3) };
    uL = { uSol: { value: v3(0, 1, 0) }, uColorSol: { value: v3(1, 1, 1) }, uCielo: { value: v3(1, 1, 1) }, uPiso: { value: v3(1, 1, 1) }, uBorde: { value: v3(1, 1, 1) } }; const l = m.luces; uL.uSol.value.set(...l.dir).normalize(); uL.uColorSol.value.set(...l.sol); uL.uCielo.value.set(...l.cielo); uL.uPiso.value.set(...l.piso); uL.uBorde.value.set(...l.borde);
    nodo = new T.Mesh(geo, A.material(T, Object.assign({ uH, uB, uDaSol: { value: 1 } }, uL))); nodo.frustumCulled = false; som = A.sombras(T, 1);
    // El disco de luz donde espera, el mismo de los otros mundos: dice que nos acompaña y no es parte del depósito. Se recoge cuando sale.
    disco = K.malla([[K.palo(.32, .05, 32, .36), K.pos(0, -.027, 0), '#fff3df'], [new T.TorusGeometry(.34, .022, 8, 40), K.pos(0, -.02, 0, [Math.PI / 2, 0, 0]), K.COLOR.oro], [K.palo(.02, .13, 24, .26), K.pos(0, -.13, 0, [Math.PI, 0, 0]), '#e9c98a']], { mat: new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a4a28', fog: false }), sombra: false, recibe: false }); disco.matrixAutoUpdate = false; m.escena.add(disco);
    // El brazalete presta su luz: un aro se prende en la muñeca que trabaja, sea la suya o la otra.
    for (const q of LADOS) { const a = new T.Mesh(new T.TorusGeometry(1, .13, 8, 40), new T.MeshBasicMaterial({ color: '#ffc94a', transparent: true, depthWrite: false, fog: false })); a.frustumCulled = false; a.renderOrder = 39; a.visible = false; aros[q] = a; hilos[q] = K.hilo(); luces.add(hilos[q].g); }
    suyo.add(som.nodo, nodo, aros.I, aros.D); actor.poner(0, 0, 0); actor.asentar(1);
  }
  // ---------- La cámara ----------
  /** En PC lo que se explica va a la derecha e Iris a la izquierda; en celular sube y deja abajo el sitio de Iris. */
  function mirada(n, S) { const q = m.toma(n, S, alta()), a = W / util, t = Math.tan(q.fov * G / 2), pc = !alta(), an = pc ? .7 : 1, al = pc ? 1 : .64, d = Math.max(q.h / 2 / t / al, q.w / an / 2 / (t * a)); return { c: q.c, d, gir: q.gir * G, alz: q.alz * G, fov: q.fov, dx: pc ? .3 : 0, dy: pc ? 0 : .34 }; }
  function mezcla(a, b, u) { if (u <= 0) return a; if (u >= 1) return b; const o = { c: a.c.map((x, i) => mez(x, b.c[i], u)), d: a.d * Math.pow(b.d / a.d, u) }; for (const k of ['gir', 'alz', 'fov', 'dx', 'dy']) o[k] = mez(a[k], b[k], u); return o; }
  function pon(q) { const f = v3(Math.sin(q.gir) * Math.cos(q.alz), Math.sin(q.alz), Math.cos(q.gir) * Math.cos(q.alz)), C = v3(...q.c); cam.fov = q.fov; cam.aspect = W / util; cam.position.copy(C).addScaledVector(f, q.d); cam.up.set(0, 1, 0); cam.lookAt(C); cam.setViewOffset(W, util, -q.dx * W / 2, q.dy * util / 2 - techo, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return 2 * Math.tan(q.fov * G / 2) / util; }
  function sombra(q) { const s = m.sol, c = s.shadow.camera, p = v3(q.c[0] < 0 ? .6 : 1.6, 0, 0), R = 7.2; s.target.position.copy(p); s.position.copy(p).addScaledVector(v3(...m.dirSol).normalize(), 30); if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.near = 5; c.far = 60; c.updateProjectionMatrix(); } s.target.updateMatrixWorld(); }
  // ---------- Dónde está Iris ----------
  /* En la pantalla el alto útil va de −1 a 1. De la cámara al mundo y al revés: así, aunque la toma se mueva, no se sale del cuadro. */
  function ejes(q) { const f = v3(-Math.sin(q.gir) * Math.cos(q.alz), -Math.sin(q.alz), -Math.cos(q.gir) * Math.cos(q.alz)), d = v3(Math.cos(q.gir), 0, -Math.sin(q.gir)); return { f, d, u: d.clone().cross(f), o: v3(...q.c).addScaledVector(f, -q.d), t: Math.tan(q.fov * G / 2), a: W / util }; }
  function enCamara(p, q, e) { const w = v3(...p).sub(e.o), z = Math.max(1e-3, w.dot(e.f)); return { x: w.dot(e.d) / (e.t * z) + q.dx * e.a, y: w.dot(e.u) / (e.t * z) + q.dy, d: z }; }
  const deCamara = (v, q, e) => e.o.clone().addScaledVector(e.f, v.d).addScaledVector(e.d, (v.x - q.dx * e.a) * e.t * v.d).addScaledVector(e.u, (v.y - q.dy) * e.t * v.d), tamano = (al, d, e) => al * 2 * e.t * d / ALTO, gira = g => new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), g);
  /** En su disco, siempre en la misma esquina y del mismo tamaño, mire a donde mire la toma. */
  function alFrente(q) { const e = ejes(q), pc = !alta(), d = ALTO / (2 * e.t * (pc ? .62 : .44)); return M4().compose(deCamara({ x: (pc ? -.71 : -.62) * e.a, y: pc ? -.8 : -.92, d }, q, e), gira(q.gir + (pc ? .34 : .26)), v3(1, 1, 1)); }
  /** «junto:camion:lado=arriba:al=.36»: al lado de esa cosa, en el aire. Lo escribe `ve` de acciones.js. */
  const leidos = {}; function lugarDe(n) { if (leidos[n] !== undefined) return leidos[n]; const [en, punto, ...l] = n.split(':'); return leidos[n] = en !== 'junto' ? null : Object.assign({ punto }, Object.fromEntries(l.map(x => x.split('=')).map(([k, v]) => [k, k === 'lado' ? v : +v]))); }
  /** Hasta dónde sube: en PC la nota va sobre el cuadro, y debajo de ella no se le vería la cara. */
  const tope = S => (!alta() && S.nota > .5 ? .7 : .97), cosa = (n, S) => Object.assign({ c: m.punto(n, S), piso: null }, m.bulto(n, S));
  function sitio(n, S, q) {
    const o = lugarDe(n); if (!o) return alFrente(q); const e = ejes(q), cel = alta(), bu = cosa(o.punto, S), c = enCamara(bu.c, q, e), al = (o.al || .42) * (cel ? .66 : 1), ra = o.r === undefined ? (bu.r || .2) / (e.t * c.d) : o.r, rh = bu.h ? bu.h / (e.t * c.d) : ra, v = Ps.junto({ x: c.x, y: c.y, r: [ra, rh], al, a: e.a, lado: o.lado, alto: o.alto || 0, an: .34, techo: tope(S), pecho: cel ? .9 : .58 });
    // En celular la cosa ocupa todo el ancho: en vez de ponerse al costado, se pone debajo de la faja, donde solo hay piso.
    if (cel && /^[ID]$/.test(o.lado)) { v.lado = 'abajo'; v.x = lim(c.x, -e.a + .6 * al, e.a - .6 * al); v.y = Math.max(-.97, enCamara([bu.c[0], .3, .9], q, e).y - 2 * al); }
    v.d = c.d * .94; const p = deCamara(v, q, e), k = tamano(al, v.d, e); if (bu.piso !== null && p.y < bu.piso + .1 * k) p.y = bu.piso + .1 * k; const vert = v.lado === 'arriba' || v.lado === 'abajo'; return M4().compose(p, gira(q.gir + (vert ? 0 : v.x < c.x ? .42 : -.42)), v3(k, k, k));
  }
  /* El vuelo se calcula en la cámara: pasa por detrás de la cosa si queda al medio y no se sale del cuadro. Devuelve dónde va y qué hace el cuerpo. */
  let cuerpo = {}, antesV = null;
  function vuelo(S, q, dt) {
    const n = S.tilo, b = sitio(n.a, S, q), e = ejes(q), lee = M => { const p = v3(), g = new T.Quaternion(), s = v3(); M.decompose(p, g, s); const o = Object.assign(enCamara(p.toArray(), q, e), { g, k: s.x }); o.al = o.k * ALTO / (2 * e.t * o.d); return o; }, B = lee(b), va = n.u < 1 && n.de !== n.a, Lb = lugarDe(n.a), La = va ? lugarDe(n.de) : null, c = { rueda: 0, pliega: 0, aire: +!!Lb, detras: 0, tras: 0 }; let M = b, V = B;
    if (va) {
      const A0 = lee(sitio(n.de, S, q)), u = n.u, w = Ps.paso('iris', u), h = 2 * mez(A0.al, B.al, w.s), dx = B.x - A0.x, dy = B.y - A0.y, l = Math.hypot(dx, dy) || 1, lar = Math.min(3.2 * h, l + .12 * h); V = { al: h / 2, g: A0.g.clone().slerp(B.g, suave(w.s)), x: mez(A0.x, B.x, w.s) - dy / l * w.lado * lar, y: mez(A0.y, B.y, w.s) + w.sube * lar + dx / l * w.lado * lar, d: A0.d * Math.pow(B.d / A0.d, w.s) * (1 - .5 * w.hondo) };
      // Si la cosa queda al medio, da la vuelta por detrás: nunca cruza por delante.
      const Lq = Lb || La, Cm = cosa(Lq.punto, S), C = enCamara(Cm.c, q, e), x0 = A0.x - C.x, x1 = B.x - C.x; if (x0 * x1 < 0 && Math.abs(B.y - C.y) < 1.3 && Math.min(Math.abs(x0), Math.abs(x1)) > .15) { const R = Math.max(Math.abs(x1), .3) * e.t * C.d, por = suave(1 - Math.abs(V.x - C.x) / Math.max(.25, Math.min(Math.abs(x0), Math.abs(x1)))), atras = C.d + R * .6; V.d = mez(V.d, Math.max(V.d, atras), por); V.al *= mez(1, mez(A0.d, B.d, w.s) / atras, por * (B.d / A0.d > .5 && B.d / A0.d < 2 ? 1 : 0)); c.detras = +(V.d > C.d * 1.02 && por > .02); c.tras = c.detras * por; }
      const an = .6 * V.al, techo1 = alta() ? .92 : mez(tope(S) - .05, .7, suave((-.2 * e.a - V.x) / (.25 * e.a))); /* arriba a la izquierda está el título */ V.x = lim(V.x, Math.min(A0.x, B.x, -e.a + an), Math.max(A0.x, B.x, e.a - an)); V.y = lim(V.y, Math.min(A0.y, B.y), Math.max(mez(A0.y, B.y, w.s), techo1 - 2 * V.al)); const k = tamano(V.al, V.d, e); M = M4().compose(deCamara(V, q, e), V.g, v3(k, k, k)); c.rueda = w.rueda; c.pliega = w.pliega; c.aire = +(u > .02 && (u < .94 || !!Lb) || !!La && u < .94);
    }
    // Qué tan rápido va, en metros de su cuerpo: con eso se inclina y lo que cuelga se atrasa.
    const y = { x: V.x, y: V.y, d: Math.log(V.d), al: V.al }; c.nuevo = !antesV; if (dt > 0 && antesV && dt < .2) { const k = ALTO / (2 * y.al) / dt; c.va = [(y.x - antesV.x) * k, (y.y - antesV.y) * k, (antesV.d - y.d) / dt * .5]; } else c.va = [0, 0, 0]; if (dt > 0) antesV = y; cuerpo = c; return M;
  }
  // ---------- Los brazos y la mirada ----------
  /** Cada mano: cuánto va alzada (k), dónde va la muñeca (b) y hasta qué punto lanza su luz (p). */
  const inv = M4(), loc = v3(), mano = { I: { k: 0, b: null, p: null }, D: { k: 0, b: null, p: null } }; let reparto = { clave: '', r: [] }, vira = 0;
  const enHueso = (p, hueso) => { const M = actor.huesos, o = P.N[hueso] * 12; return v3(...[0, 1, 2].map(i => M[o + 4 * i] * p[0] + M[o + 4 * i + 1] * p[1] + M[o + 4 * i + 2] * p[2] + M[o + 4 * i + 3])); };
  function actua(S, base, dt) {
    inv.copy(base).invert(); const a = p => loc.set(...p).applyMatrix4(inv).toArray(), lista = q => [].concat(q || []); let mi = !S.mira || S.mira === 'alumno' ? a(cam.position.toArray()) : (l => a([0, 1, 2].map(i => l.reduce((t, n) => t + m.punto(n, S)[i], 0) / l.length)))(lista(S.mira)); const l = Math.hypot(...mi) || 1; if (l > 6) mi = mi.map(x => x * 6 / l); if (S.mira && S.mira !== 'alumno') mi[2] = Math.max(mi[2], .5 * Math.abs(mi[0]), .3 * Math.abs(mi[1])); actor.mirar(mi); actor.expresion(L.CARA[S.cara] || 'E0');
    // Cerca se mide como lo ve el alumno: en la pantalla, a la distancia de ella.
    const quiere = lista(S.senala).slice(0, 2), J = ficha.j, h = { I: J.braI, D: J.braD }, fondo = p => { const en = cam.position, o = v3(0, .6, 0).applyMatrix4(base).sub(en), d = v3(...p).sub(en), f = v3(0, 0, -1).applyQuaternion(cam.quaternion), z = d.dot(f); return z > .01 ? en.clone().addScaledVector(d, o.dot(f) / z).applyMatrix4(inv).toArray() : a(p); }, Q = quiere.map(n => m.punto(n, S)), toma = { I: null, D: null }; if (Q.length) vira = 0;
    if (Q.length) { const cl = quiere.join(), R = Mn.reparte(Q.map(fondo), h, reparto.clave === cl ? reparto.r : []); reparto = { clave: cl, r: R.r }; vira = R.gira; R.r.forEach((w, i) => { toma[w] = Q[i]; }); for (const w of LADOS) if (R.b[w]) mano[w].q = R.b[w]; }
    // La luz barre de una cosa a la otra en vez de saltar.
    const pasa = quieto() || dt > .2 ? 1 : 1 - Math.exp(-dt * 14); for (const w of LADOS) { const o = mano[w], t = toma[w]; if (t) { const nuevo = o.k < .05 || !o.b; o.b = nuevo ? o.q : o.b.map((x, i) => mez(x, o.q[i], pasa)); o.p = nuevo || !o.p ? t : o.p.map((x, i) => mez(x, t[i], pasa)); } o.k = quieto() ? +!!t : lim(o.k + (t ? dt / .28 : -dt / .16), 0, 1); if (!t && o.k <= 0) o.p = null; }
    if (actor.lugar.x || actor.lugar.z || actor.lugar.g) actor.poner(0, 0, 0); if (cuerpo.aire) actor.lleva(cuerpo.va, { rueda: cuerpo.rueda, pliega: cuerpo.pliega, calma: reposa ? .12 : Q.length ? .45 : 1, ya: cuerpo.nuevo }); else actor.lleva(null);
    for (const w of LADOS) actor.toca(w, toma[w] ? mano[w].b : null, 0, .3); actor.postura(toma.I && toma.D ? { cg: 15 * vira, pg: 24 * vira, pi: 1.5, rI: -30, rD: 30 } : toma.I ? { dI: 1, pg: -5, pi: 1 } : toma.D ? { dD: 1, pg: 5, pi: 1 } : {});
    if (dt > 0) { let d = Math.min(dt, .1); while (d > 0) { actor.paso(Math.min(.025, d)); d -= .025; } } else actor.paso(0); uH.value.set(actor.huesos); uB.value.set(actor.boca);
    LADOS.forEach((q, j) => { const p = actor.info['pie' + q], al = Math.max(0, p[1] - ficha.suela), k = .12 + al * .5; som.pon(0, j, p[0], p[2] + .02, k, 0, 0, k * 1.3, .42 / (1 + al * 13)); }); som.pon(0, 2, .04, .02, .26, 0, 0, .15, .16); som.nodo.visible = !cuerpo.aire;
    const Z = ficha.brazalete; for (const w of LADOS) { const o = aros[w], k = suave(mano[w].k), s = w === 'I' ? -1 : 1, c = [s * Z.c[0], Z.c[1], Z.c[2]]; o.visible = k > .02; if (!o.visible) continue; const p = enHueso(c, 'ant' + w); o.position.copy(p); o.quaternion.setFromUnitVectors(v3(0, 0, 1), enHueso([c[0] + s * Z.u[0], c[1] + Z.u[1], c[2] + Z.u[2]], 'ant' + w).sub(p).normalize()); o.scale.setScalar(Z.r * 1.06 * (1 + .05 * Math.sin(hora * 5))); o.material.opacity = .9 * k; }
  }
  const palma = (w, base) => { const a = ficha.j['man' + w], d = ficha.j['ded' + w] || a; return enHueso([0, 1, 2].map(i => a[i] + (d[i] - a[i]) * 1.6), 'man' + w).applyMatrix4(base).toArray(); };
  // Cuando flota va en su propia capa: así ni la faja ni una caja le cortan las piernas. Si pasa por detrás, no.
  const delante = new T.Scene();
  function pinta(S, dt, gestos, calma) {
    hora += dt; reposa = !!calma; for (const g of gestos || []) if (g.gesto) actor.gesto(g.gesto, { lado: g.lado || 'I' }); m.mueve(S, hora); const k = S.camara, B = mirada(k.a, S), q = k.u < 1 ? mezcla(mirada(k.de, S), B, k.u) : B, u = pon(q), base = vuelo(S, q, dt), n = S.tilo, casa = x => !lugarDe(x), aparte = (!casa(n.a) || n.u < 1 && !casa(n.de)) && !cuerpo.detras;
    suyo.matrix.copy(base); (aparte ? delante : m.escena).add(suyo, luces); suyo.updateMatrixWorld(true); actua(S, base, dt); const dos = mano.I.p && mano.D.p, largo = w => Math.hypot(...mano[w].p.map((x, i) => x - palma(w, base)[i])), lejos = dos && vira ? (largo('I') > largo('D') ? 'I' : 'D') : ''; for (const w of LADOS) { const o = mano[w], c = palma(w, base); if (!o.p) { hilos[w].pon(c, c, 0, hora, cam, u); continue; } const b = o.p, n = Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]), al = w === lejos ? -Math.min(n * .055, .17) : Math.min(n * .05, .2) * (dos ? .45 : 1); /* si las dos cosas están al mismo lado, la luz más larga va por debajo y no cruza las palabras */ hilos[w].pon(c, b, suave((o.k - .35) / .65) * (1 - suave(cuerpo.tras * 1.8)), hora, cam, u, { camino: z => [mez(c[0], b[0], z), mez(c[1], b[1], z) + Math.sin(Math.PI * z) * al, mez(c[2], b[2], z)] }); }
    const kd = casa(n.a) ? (n.u >= 1 || casa(n.de) ? 1 : suave((n.u - .4) / .45)) : casa(n.de) ? 1 - suave(n.u / .26) : 0; disco.visible = kd > .01; if (disco.visible) { disco.matrix.copy(alFrente(q)).scale(v3(kd, kd, kd)); disco.matrixWorldNeedsUpdate = true; }
    m.letras.traverse(o => { if (o.isSprite) o.visible = false; }); const px = alta() ? 16 : 23; for (const [s, w, p] of m.rot) { s.position.set(...p); K.escala(s, cam, u, px, w); } sombra(q); r.info.reset(); r.clear(); r.render(m.escena, cam); if (aparte) { r.clearDepth(); r.render(delante, cam); }
  }
  /** Para revisar sin mirar cuadro por cuadro (grabar.js mide): qué letreros y qué cosas tapa su cuerpo, si se sale del cuadro y si está en su disco. Después de pinta. */
  function mide(S) {
    const J = ficha.j, e = suyo.matrix.getMaxScaleOnAxis(), w = v3(), px = p => { w.copy(p).project(cam); return [(w.x + 1) / 2 * W, (1 - w.y) / 2 * H]; }, esc = p => util / (2 * Math.tan(cam.fov * G / 2) * cam.position.distanceTo(p));
    const ci = [[[0, J.cabeza[1] + .13, 0], 'cabeza', .2], [J.pecho, 'pecho', .16], [[0, J.cadera[1], 0], 'cadera', .15], [J.pieI, 'pieI', .05], [J.pieD, 'pieD', .05]].map(([p, h, a]) => { const o = enHueso(p, h).applyMatrix4(suyo.matrix); return [...px(o), a * e * esc(o)]; }), parte = (x0, y0, x1, y1) => { let n = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const x = x0 + (x1 - x0) * (i + .5) / 12, y = y0 + (y1 - y0) * (j + .5) / 6; n += ci.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2]); } return n / 72; }, tapa = [];
    for (const [s, k] of m.rot) { if (k < .5 || !s.visible) continue; const p = s.getWorldPosition(v3()), c = px(p), f = esc(p), a = s.scale.x * f, b = s.scale.y * f, x = c[0] - a * s.center.x, y = c[1] - b * (1 - s.center.y), t = parte(x, y, x + a, y + b); if (t > .05) tapa.push([s.userData.t || 'letrero', +t.toFixed(2)]); }
    const cerca = (n, c, x, y) => { const p = v3(...c), o = px(p), f = esc(p), t = parte(o[0] - x * f, o[1] - y * f, o[0] + x * f, o[1] + y * f); if (t > .1 && !cuerpo.detras) tapa.push([n, +t.toFixed(2)]); }; if (S.letrero > .5 && S.quitada < .5) { const b = m.bulto('letrero', S); cerca('tabla', b.c, b.r * .95, b.h * .8); } m.q.cosas.forEach((c, i) => cerca('caja ' + i, [c.x, .98, c.z], .24, .22));
    const x = ci.flatMap(c => [c[0] - c[2], c[0] + c[2]]), casa = !lugarDe(S.tilo.a) && S.tilo.u >= 1; return { tapa, sale: Math.min(...x) < -6 || Math.max(...x) > W + 6 || ci[0][1] - ci[0][2] < techo - 10 || Math.max(...ci.map(c => c[1])) > techo + util + 10, casa, caja: [Math.min(...x), ci[0][1] - ci[0][2], Math.max(...x), Math.max(...ci.map(c => c[1]))].map(Math.round) };
  }
  return { async cargar(lec) { L = lec; m = root.MundoDeposito.abrir(K, L, root.Faja); const l = new T.DirectionalLight('#ffe3b0', 1.8); l.position.set(3, 4, 3); delante.add(new T.HemisphereLight('#e6f0f6', '#b08d5e', 1.75), l); await traerIris(); }, medida, pinta, mide, hablar: f => actor && actor.hablar(f), olvida() { antesV = null; }, get actor() { return actor; }, get mundo() { return m; }, r, cam, get medidas() { return { llamadas: r.info.render.calls, triangulos: r.info.render.triangles }; } };
}
root.EscenaComas = { abrir };
})(typeof window !== 'undefined' ? window : globalThis);

};
G["herramientas/letras-dos-comas/app.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia) {
/* «Dos comas» en la página: un reloj, una cola de frases, la nota que se toca, las preguntas y los ejercicios. Sale del lector de herramientas/teoria-mundos.
   El reloj todavía es el del subtítulo; cuando haya grabación, `segundo()` lee el del audio. Todo lo que se ve sale de (frase, segundo) con viaje.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), L = window.LeccionComas, V = window.Viaje, M = window.MotorComas, ahora = () => performance.now() / 1000, lim = (x, a, b) => Math.max(a, Math.min(b, x)), VEL = [.75, 1, 1.25];
  let quieto = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), E = null, S = Object.assign({}, L.inicio), plan = null, cola = [], k = 0, act = null, modo = 'quieto', luego = null, ultima = null, reloj = { t: 0, antes: 0 }, hechas = 0, hueco = 0, previo = 0, util = 0, vel = 1, suelto = [], toca = null;
  try { vel = +localStorage.getItem('dos-comas-vel') || 1; } catch (e) { /* sin almacenamiento */ }

  // ---------- Reproductor ----------
  const planea = (s, id) => V.planear(Object.assign({}, s, { cara: L.frases[id].cara }), L.frases[id], L.HACE[id]);
  function tocar(lista, fin) { cola = lista.slice(); k = 0; luego = fin || null; sigue(); }
  function sigue() { if (k >= cola.length) return acabar(); const f = L.frases[cola[k]]; act = f; plan = planea(S, f.id); ultima = { id: f.id, S0: S }; hechas = 0; reloj = { t: 0, antes: ahora() }; modo = 'suena'; $('sub').textContent = f.sub; $('sub').hidden = false; parte(f.p); mandos(); }
  function acabar() { modo = 'quieto'; act = null; if (E) E.hablar(null); const f = luego; luego = null; mandos(); if (f) f(); }
  function segundo() { const a = ahora(); reloj.t += Math.min(.25, a - reloj.antes) * vel; reloj.antes = a; return reloj.t; }
  function corta() { if (modo !== 'quieto') { let s = act && ultima ? ultima.S0 : S; for (; k < cola.length; k++) s = planea(s, cola[k]).S1; S = s; } modo = 'quieto'; act = null; plan = null; luego = null; if (E) E.hablar(null); }
  function pausar() { if (modo !== 'suena' && modo !== 'hueco') return; pausar.era = modo; modo = 'pausa'; if (E) E.hablar(null); mandos(); }
  function seguir() { if (modo !== 'pausa') return; modo = pausar.era; reloj.antes = ahora(); mandos(); }
  function repetir() { if (!ultima || corre) return; if (modo === 'quieto') { const f = pendiente, q = S; S = ultima.S0; return tocar([ultima.id], () => { S = q; if (f) f(); }); } S = ultima.S0; sigue(); }
  const calma = s => (quieto ? Object.assign({}, s, { camara: V.quieta(s.camara.a), tilo: V.quieta(s.tilo.a) }) : s);
  function cuadro(ms) {
    requestAnimationFrame(cuadro); if (!E || ms - previo < 14) return; const dt = lim((ms - previo) / 1000, 0, .1); previo = ms; let s = S, gestos = suelto; suelto = [];
    if (modo === 'suena') { const t = segundo(), e = V.en(plan, t); s = e.S; if (e.hecho > hechas) { gestos = plan.l.slice(hechas, e.hecho); hechas = e.hecho; } E.hablar(t < act.dur ? +(act.boca[Math.floor(t / .04)] || 0) : null); if (t >= plan.dur) { S = plan.S1; s = S; E.hablar(null); modo = 'hueco'; hueco = .45 / vel; reloj.antes = ahora(); } }
    else if (modo === 'hueco') { const a = ahora(); hueco -= a - reloj.antes; reloj.antes = a; if (hueco <= 0) { k++; sigue(); s = modo === 'suena' ? plan.S0 : S; } }
    else if (modo === 'pausa') s = pausar.era === 'hueco' ? S : V.en(plan, reloj.t).S;
    else if (corre) { corre(dt); s = S; }
    acomoda(dt); papel(s); $('velo').style.opacity = s.corte > .01 ? s.corte : ''; E.pinta(calma(s), modo === 'pausa' ? 0 : dt, gestos, modo === 'quieto' || modo === 'pausa'); vigila(dt);
  }

  // ---------- La nota ----------
  let visto = '';
  function papel(s) {
    const q = [s.caso, s.c1 > .5, s.c2 > .5, s.quitada > .5, s.nota > .5, s.brilla, s.cuenta, !!toca].join('|'); if (q === visto) return; visto = q; const P = $('papel'), c = L.CASOS[s.caso]; P.hidden = s.nota <= .5; if (P.hidden) return;
    const coma = (i, si) => (s.quitada > .5 ? '' : toca ? `<button type="button" class="coma${si ? '' : ' no'}" data-c="${i}" aria-pressed="${si}" aria-label="Coma después de «${(i ? c.que : c.antes).split(' ').pop()}»">,</button>` : `<span class="coma${si ? '' : ' no'}${s.brilla === 'comas' ? ' luz' : ''}">${si ? ',' : ''}</span>`), foco = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.c;
    P.innerHTML = `${c.antes}${coma(0, s.c1 > .5)} <span class="que${s.brilla === 'que' ? ' luz' : ''}${s.quitada > .5 ? ' fuera' : ''}">${c.que}</span>${coma(1, s.c2 > .5)} ${c.resto}.<output>${s.cuenta >= 0 ? `${s.caso ? 'Salen' : 'Suben'} ${s.cuenta}` : ''}</output>`;
    if (toca) { for (const b of P.querySelectorAll('button')) b.onclick = () => toca(+b.dataset.c); if (foco) { const b = P.querySelector(`[data-c="${foco}"]`); if (b) b.focus(); } }
  }

  // ---------- Pantalla ----------
  let meta = 0, techo = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), lento = 0, vistos = 0;
  function acomoda(dt) { const h = window.innerHeight, pc = window.innerWidth >= 900, y = $('hoja').getBoundingClientRect().top, P = $('papel'), top = pc ? 0 : (P.hidden ? $('cab') : P).getBoundingClientRect().bottom; if (pc && document.body.classList.contains('m-practica')) meta = h; else meta = Math.max(h * (pc ? .52 : .3), y - top - 4); if (!util) { util = meta; techo = top; } const a = quieto ? 1 : 1 - Math.exp(-dt * 7); util += (meta - util) * a; techo += (top - techo) * a; if (Math.abs(meta - util) < .5) util = meta; E.medida(window.innerWidth, h, util, dpr, techo); }
  function vigila(dt) { if (dt >= .1) return; vistos++; lento += (dt - lento) * .05; if (vistos > 60 && lento > .036 && dpr > 1) { dpr = Math.max(1, dpr - .35); lento = .016; vistos = 0; } }
  let parteVista = -2; function parte(p) { if (p === parteVista) return; parteVista = p; $('partes').innerHTML = L.partes.map((t, i) => `<li class="${i < p ? 'hecho' : i === p ? 'aqui' : ''}"><button type="button" data-p="${i}" aria-label="${i + 1}. ${t}"${i === p ? ' aria-current="step"' : ''}><i></i></button></li>`).join(''); $('cual').textContent = p < 0 ? 'Lenguaje' : `${p + 1} de ${L.partes.length}`; $('titulo').textContent = p < 0 ? L.titulo : L.partes[p]; for (const b of $('partes').querySelectorAll('button')) b.onclick = () => ir(+b.dataset.p); }
  const ICO = { pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', sigue: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', frase: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v4.500h4.500"/>', texto: '<path d="M5 5h14M5 10h14M5 15h14M5 20h8"/>' }, ico = q => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[q]}</svg>`;
  const boton = (id, i, t, aria) => { const b = $(id); b.innerHTML = `${i}<span>${t}</span>`; b.setAttribute('aria-label', aria); };
  function mandos() { const c = modo === 'suena' || modo === 'hueco'; boton('b-pausa', ico(c ? 'pausa' : 'sigue'), c ? 'Pausar' : 'Seguir', c ? 'Pausar' : 'Seguir'); $('b-pausa').disabled = modo === 'quieto'; boton('b-frase', ico('frase'), 'Repetir', 'Repetir la última frase'); const v = String(vel).replace('.', ','); boton('b-vel', `<b>${v}×</b>`, 'Velocidad', `Velocidad ${v}. Tocar para cambiarla`); boton('b-texto', ico('texto'), 'Texto', 'Leer el texto de la lección'); }
  $('b-pausa').onclick = () => (modo === 'pausa' ? seguir() : pausar()); $('b-frase').onclick = repetir; $('b-vel').onclick = () => { if (modo === 'suena') segundo(); vel = VEL[(VEL.indexOf(vel) + 1) % VEL.length]; try { localStorage.setItem('dos-comas-vel', vel); } catch (e) { /* sin almacenamiento */ } mandos(); };
  $('b-texto').onclick = () => { pausar(); $('texto').showModal(); }; $('t-cierra').onclick = () => $('texto').close(); $('texto').addEventListener('close', () => { if (modo === 'pausa') seguir(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  const panel = h => { $('panel').innerHTML = h; }, btn = (id, t, claro) => `<button type="button" class="btn${claro ? ' claro' : ''}" id="${id}">${t}</button>`, calla = () => { $('sub').hidden = true; };
  const cuaderno = () => `<div class="cuaderno"><h2>${L.CUADERNO.titulo}</h2><dl>${L.CUADERNO.lineas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="prueba">${L.CUADERNO.prueba}</p><p>${L.CUADERNO.vale}</p><p>${L.CUADERNO.tuya}</p></div>`;

  // ---------- El camino ----------
  let pendiente = null, corre = null; const buena = p => p.d || (p.va ? [p.va[p.ok]] : p.practica ? [] : ['=' + p.juega]);
  const dejado = (s, v) => Object.assign({}, s, { c1: +v[0], c2: +v[1], viaje: v, t: L.fin(s.caso, v), cuenta: (L.van(s.caso, +v[0], +v[1]) || []).length });
  function antesDe(id) { let s = Object.assign({}, L.inicio); for (const p of L.PASOS) for (const q of buena(p)) { if (q === id) return s; if (q[0] === '=') { const c = L.CASOS[p.juega]; s = planea(dejado(s, c.quiere), c.respuestas[c.quiere]).S1; } else s = planea(s, q).S1; } return s; }
  function limpia() { corta(); corre = null; pendiente = null; toca = null; panel(''); document.body.classList.remove('m-practica'); }
  function ir(p) { limpia(); $('mandos').hidden = false; const id = L.INICIA[p]; S = antesDe(id); if (!id) return paso(L.PASOS.length - 1); const i = L.PASOS.findIndex(q => q.d && q.d.includes(id)), l = L.PASOS[i].d; tocar(l.slice(l.indexOf(id)), () => paso(i + 1)); }
  function paso(i) {
    const q = L.PASOS[i], sig = () => paso(i + 1); corre = null; pendiente = null; toca = null; if (!q) return; if (q.d) { panel(''); return tocar(q.d, sig); } if (q.practica) return practica(0, []); if (q.juega !== undefined) return juega(q, sig);
    calla(); pendiente = calla; const larga = q.ops.some(o => o[1].length > 20); panel(`<p class="preg">${q.preg}</p><div class="ops${larga ? ' larga' : ''}">${q.ops.map(o => `<button type="button" class="op${o[0] === 'n' ? ' nose' : ''}" data-op="${o[0]}">${o[1]}</button>`).join('')}</div>`); const bs = [...$('panel').querySelectorAll('.op')];
    for (const b of bs) b.onclick = () => { corta(); pendiente = null; for (const x of bs) x.disabled = true; b.classList.add('elegida'); tocar([q.va[b.dataset.op]], () => { panel(''); sig(); }); };
  }
  /** «Prueba tú»: las comas de la nota se tocan y la faja cumple lo que quede escrito. */
  function juega(q, sig) {
    const c = L.CASOS[q.juega]; let logro = false, vuelve = false, anda = false, meta1 = S.c1, meta2 = S.c2; const ritmo = v => (v === '00' ? 1.7 : 1.35);
    const mueve = dt => { const z = quieto ? 9 : dt / .55, va = (a, b) => a + lim(b - a, -z, z); S = Object.assign({}, S, { c1: va(S.c1, meta1), c2: va(S.c2, meta2), t: vuelve ? Math.max(0, S.t - dt * L.fin(S.caso, S.viaje) / .5) : S.t }); if (S.t === 0) { vuelve = false; S.viaje = L.clave(meta1, meta2); } };
    const listo = () => { calla(); pendiente = listo; toca = i => { corta(); if (i) meta2 = 1 - meta2; else meta1 = 1 - meta1; vuelve = true; S = Object.assign({}, S, { cuenta: -1, brilla: 'comas', senala: null, mira: 'nota' }); listo(); }; corre = mueve; panel(`<p class="preg">${q.preg}</p><div class="fila">${btn('b-faja', 'Encender la faja')}${logro ? btn('b-sigue', 'Seguir', 1) : ''}</div>`); $('b-faja').onclick = enciende; if (logro) $('b-sigue').onclick = () => { toca = null; corre = null; S = planea(dejado(Object.assign({}, S), c.quiere), c.respuestas[c.quiere]).S1; panel(''); sig(); }; };
    function enciende() {
      corta(); const v = L.clave(meta1, meta2); toca = null; $('b-faja').disabled = true; if ($('b-sigue')) $('b-sigue').disabled = true; S = Object.assign({}, S, { cuenta: -1, senala: null, mira: 'caja' }); vuelve = true; anda = false;
      corre = dt => { if (!anda) { mueve(dt); if (vuelve || S.c1 !== meta1 || S.c2 !== meta2) return; anda = true; } const f = L.fin(S.caso, v); S = Object.assign({}, S, { t: Math.min(f, S.t + dt * ritmo(v)) }); if (S.t < f) return; corre = null; S = dejado(S, v); if (!L.van(S.caso, meta1, meta2)) S.cuenta = -1; if (v === c.quiere) logro = true; tocar([c.respuestas[v]], listo); };
    }
    listo();
  }
  /** Los dibujos de cada ejercicio: azul claro, los que cumplen; con aro, de los que habla la oración. */
  const FIG = { bus: '<rect x="3" y="7" width="26" height="15" rx="3"/><path d="M3 14h26M11 7v7M20 7v7"/><circle cx="10" cy="23" r="2.500"/><circle cx="22" cy="23" r="2.500"/>', polo: '<path d="M11 6l5 3 5-3 8 5-3 5-3-1v11H9V15l-3 1-3-5z"/>', carpeta: '<path d="M4 13h24M7 13v13M25 13v13M9 13l2-7h10l2 7"/>', persona: '<circle cx="16" cy="10" r="4.500"/><path d="M7 27c0-7 4-10 9-10s9 3 9 10z"/>', sol: '<circle cx="16" cy="16" r="6"/><path d="M16 4v3M16 25v3M4 16h3M25 16h3M8 8l2 2M22 22l2 2M8 24l2-2M22 10l2-2"/>', calle: '<path d="M11 5L5 27h22L21 5zM16 8v4M16 15v4M16 22v3"/>', perro: '<path d="M6 13l3-6 4 3h7l5 4v4h-4l-1 8h-3v-6h-6v6H8v-9z"/>' };
  function figuras(e) { const r = M.lee({ antes: e.nota[0], que: e.nota[1], resto: e.nota[2], comas: e.comas.map(Boolean) }, e.cosas); return `<div class="figs" role="img" aria-label="La oración habla de ${r.van.length} de ${e.cosas.length}">${e.cosas.map((v, i) => `<svg viewBox="-3 -3 38 38" width="40" height="40" aria-hidden="true"><g fill="${v ? '#a9cdf0' : '#fff'}" stroke="#241c38" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round">${FIG[e.figura]}</g>${r.van.includes(i) ? '<rect x="-1.500" y="-1.500" width="35" height="35" rx="9" fill="none" stroke="#1c62a8" stroke-width="2.600"/>' : ''}</svg>`).join('')}</div><small>Con fondo celeste: ${e.cumple}. Con recuadro: ${e.cosas.length === 1 ? 'de quién habla' : 'de cuáles habla'} la oración.</small>`; }
  function practica(n, bien) {
    document.body.classList.add('m-practica'); parte(5); calla(); corre = null; toca = null; ultima = null; S = Object.assign({}, S, { nota: 0, cuenta: -1, brilla: '', senala: null, mira: 'alumno', cara: 'curioso', camara: V.quieta('lugar'), tilo: V.quieta('disco') }); const e = L.EJERCICIOS[n]; if (!e) return fin(bien);
    let primera = true, abierto = true; const ops = [...e.ops.map((o, i) => [i, o[0]]), ['n', 'No sé']]; panel(`<div class="ejer"><p class="cuenta">Ejercicio ${n + 1} de ${L.EJERCICIOS.length}</p><p class="texto">${e.texto}</p><p class="preg">${e.preg}</p><div class="ops larga">${ops.map(([i, t]) => `<button type="button" class="op${i === 'n' ? ' nose' : ''}" data-op="${i}">${t}</button>`).join('')}</div><div id="e-dice" aria-live="polite"></div></div>`); $('hoja').scrollTop = 0;
    for (const b of $('panel').querySelectorAll('.op')) b.onclick = () => {
      if (!abierto) return; const i = b.dataset.op, si = +i === e.ok; suelto = [{ gesto: si ? 'asiente' : 'abre', lado: 'I' }]; S = Object.assign({}, S, { cara: si ? 'alegria' : 'piensa' });
      if (si || i === 'n') { abierto = false; if (si && primera) bien = [...bien, e.id]; const ok = $('panel').querySelector(`[data-op="${e.ok}"]`); ok.classList.add('correcta'); for (const x of $('panel').querySelectorAll('.op')) x.disabled = true; $('e-dice').innerHTML = `<p class="dice"><b>${si ? 'Sí' : 'Es esta'}: ${e.ops[e.ok][0].replace(/\.$/, '')}.</b> ${e.ops[e.ok][1]}</p>${figuras(e)}<div style="margin-top:14px">${btn('b-mas', n + 1 < L.EJERCICIOS.length ? 'Siguiente' : 'Terminar')}</div>`; $('b-mas').onclick = () => practica(n + 1, bien); $('b-mas').scrollIntoView({ block: 'nearest' }); }
      else { primera = false; b.classList.add('probada'); b.disabled = true; $('e-dice').innerHTML = `<p class="dice">${e.ops[i][1]} <b>Prueba con otra.</b></p>`; $('e-dice').scrollIntoView({ block: 'nearest' }); }
    };
  }
  function fin(bien) { const n = L.EJERCICIOS.length; panel(`<p class="preg">A la primera: ${bien.length} de ${n}.</p>${bien.length < n ? '<p class="chico">En los otros, haz la prueba de quitar la parte con «que».</p>' : ''}${cuaderno()}<div class="fila">${btn('b-otra', 'Practicar otra vez')}${btn('b-ini', 'Ver la lección desde el inicio', 1)}</div>`); $('hoja').scrollTop = 0; $('b-otra').onclick = () => practica(0, []); $('b-ini').onclick = inicio; }
  function inicio() { limpia(); S = Object.assign({}, L.inicio); parte(-1); calla(); $('mandos').hidden = true; panel(`<p class="enun">Elena quiere mandar dos cajas y su nota manda seis. Iris te muestra qué dicen las comas, tú las mueves y ves qué pasa.</p>${btn('b-va', E ? 'Empezar' : 'Preparando el depósito…')}<p class="chico">Va con subtítulos, todavía sin voz.</p>`); const b = $('b-va'); b.disabled = !E; b.onclick = () => { $('mandos').hidden = false; paso(0); }; }
  $('t-cuerpo').innerHTML = L.partes.slice(0, 5).map((t, i) => `<h3>${t}</h3><p>${Object.values(L.frases).filter(f => f.p === i && L.PASOS.some(p => p.d && p.d.includes(f.id))).map(f => f.sub).join(' ')}</p>`).join('') + cuaderno();
  function aviso() { $('aviso').innerHTML = quieto ? 'Tu equipo pide menos movimiento: la cámara cambia sin viajar. <button type="button" id="mover">Ver con movimiento</button>' : ''; if (quieto) $('mover').onclick = () => { quieto = false; aviso(); }; }

  // ---------- Arranque ----------
  mandos(); inicio(); aviso(); requestAnimationFrame(cuadro);
  const sin3D = e => { console.warn(e); document.body.classList.add('m-lista'); $('aviso').textContent = 'Este equipo no pudo abrir el depósito en 3D. Aquí está la lección en texto, y los ejercicios.'; const a = document.createElement('div'); a.innerHTML = $('t-cuerpo').innerHTML; $('panel').innerHTML = btn('b-ej', 'Ir a los ejercicios'); $('panel').append(a); $('b-ej').onclick = () => practica(0, []); };
  (async () => { const op = { THREE: window.THREE, lienzo: $('mundo'), quieto: () => quieto, json: u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }), malla: async u => { const b = new Uint8Array(await (await fetch(u + '.bin')).arrayBuffer()); return b[0] === 31 && b[1] === 139 ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b; } };
    if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('700 20px Archivo'), document.fonts.load('400 20px Archivo')]).catch(() => {});
    const e = window.EscenaComas.abrir(op); e.medida(window.innerWidth, window.innerHeight, window.innerHeight * .6, dpr, 60); await e.cargar(L); E = e; document.body.classList.add('m-lista'); setTimeout(() => document.body.classList.add('m-corre'), 700); if (modo === 'quieto' && !pendiente) inicio(); })().catch(sin3D);
  window.DosComas = { get S() { return S; }, get modo() { return modo; }, get frase() { return act && act.id; }, ir, inicio, paso, practica, get escena() { return E; } };
})();

};
})(window.MundosApp || (window.MundosApp = {}));
