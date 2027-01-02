/* Lo arma herramientas/teoria-mundos/a-la-app.js: no se edita aquí. Lo abre app/mundos/abrir.js. */
(function (M) {
const G = M.guiones || (M.guiones = {});
M["cuadrado"] = {"var":"LeccionCuadradoMundo","guiones":["nucleo/letra-de-mano.js","nucleo/pizarra-viva.js","nucleo/pizarra-magica.js","app/pizarra/kit.js","app/pizarra/sin-voz.js","app/pizarra/leccion-cuadrado.js","herramientas/teoria-mundos/viaje.js","herramientas/teoria-mundos/acciones.js","herramientas/teoria-mundos/leccion-cuadrado-mundo.js","herramientas/teoria-mundos/taller3d.js","herramientas/teoria-mundos/lugar-3d.js","herramientas/teoria-mundos/mundo-escritorio.js","herramientas/teoria-mundos/salon-3d.js","herramientas/teoria-mundos/pizarra-3d.js","herramientas/teoria-mundos/mundo-pizarra.js","herramientas/teoria-mundos/escenario.js","herramientas/teoria-mundos/app.js"],"css":".mundo-l{color-scheme:light;--papel:#fffaf2;--tinta:#241c38;--gris:#5f5670;--linea:#dccdbb;--marca:#6b46b8;--marca-s:#efe6ff;--base:#cdb9a0;--ok:#17784f;--ok-s:#dff3e8;--pot:#a8124a;--cin:#0a6a96;--seg:env(safe-area-inset-bottom,0px)}\n.mundo-l *{box-sizing:border-box;min-width:0}\n.mundo-l{-webkit-text-size-adjust:100%;height:100%}\n.mundo-l{margin:0;height:100%;overflow:hidden;background:#24443e;color:var(--tinta);font:400 17px/1.4 Archivo,system-ui,sans-serif}\n.mundo-l button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}\n.mundo-l [hidden]{display:none!important}\n.mundo-l p,.mundo-l h1,.mundo-l h2{margin:0}\n.mundo-l #mundo{position:fixed;inset:0;width:100%;height:100%;display:block}\n.mundo-l #velo{position:fixed;inset:0;background:#24443e;opacity:1;pointer-events:none;transition:opacity .5s ease-out}\n.mundo-l.m-lista #velo{opacity:0}\n.mundo-l header{position:fixed;left:10px;right:10px;top:calc(8px + env(safe-area-inset-top,0px));padding:8px 14px 6px;border-radius:16px;background:rgba(255,250,242,.94)}\n.mundo-l header>div{display:flex;gap:12px;justify-content:space-between;align-items:baseline}\n.mundo-l h1{font-size:16px;line-height:1.25;white-space:nowrap}\n.mundo-l #cual{font-size:14px;color:var(--gris);text-align:right}\n.mundo-l #partes{list-style:none;margin:2px 0 0;padding:0;display:flex;gap:4px}\n.mundo-l #partes li{flex:1 1 0}\n.mundo-l #partes button{display:block;width:100%;height:24px;padding:0;border:0;background:none}\n.mundo-l #partes i{display:block;height:6px;border-radius:3px;background:var(--linea)}\n.mundo-l #partes .hecho i{background:var(--marca)}\n.mundo-l #partes .aqui i{background:var(--marca);height:10px;border-radius:5px}\n.mundo-l #hoja{position:fixed;left:0;right:0;bottom:0;padding:12px 14px calc(8px + var(--seg));border-radius:22px 22px 0 0;background:var(--papel);max-height:64cqh;overflow-y:auto}\n.mundo-l #sub{min-height:72px;display:flex;align-items:center;font-size:18px;line-height:1.36;text-wrap:pretty}\n.mundo-l #mandos{display:flex;gap:4px;margin-top:6px}\n.mundo-l #mandos button{flex:1 1 0;min-height:48px;background:none;border:0;border-radius:12px;padding:4px 0;font-size:13px;line-height:1.2}\n.mundo-l #mandos button:disabled{opacity:.45;cursor:default}\n.mundo-l #mandos svg{display:block;margin:0 auto 1px}\n.mundo-l #mandos b{display:block;font-size:16px;line-height:23px}\n.mundo-l #panel>*{margin:0 0 10px}\n.mundo-l .btn{display:block;width:100%;min-height:50px;border:2px solid var(--tinta);border-radius:999px;background:var(--marca);color:#fff;font-weight:700;padding:8px 18px;box-shadow:0 4px 0 var(--base)}\n.mundo-l .btn.claro{background:var(--papel);color:var(--tinta)}\n.mundo-l .btn:active,.mundo-l .op:active{transform:translateY(2px);box-shadow:0 2px 0 var(--base)}\n.mundo-l .btn:disabled{opacity:.6;cursor:default}\n.mundo-l .preg{font-weight:700;font-size:18px;line-height:1.32}\n.mundo-l .ops{display:grid;grid-template-columns:1fr 1fr;gap:8px 8px}\n.mundo-l .ops.larga{grid-template-columns:1fr}\n.mundo-l .op{min-height:48px;border:2px solid var(--linea);border-radius:14px;background:#fff;padding:6px 12px;font-weight:700;box-shadow:0 3px 0 var(--base)}\n.mundo-l .op.nose{font-weight:400}\n.mundo-l .op:disabled{color:var(--gris);box-shadow:none;cursor:default}\n.mundo-l .op.elegida{border:2px dashed var(--tinta);color:var(--tinta)}\n.mundo-l .op.correcta{border:2px solid var(--ok);background:var(--ok-s);color:var(--tinta)}\n.mundo-l .alturas{display:flex;gap:6px}\n.mundo-l .alturas button{flex:1 1 0;min-height:48px;border:2px solid var(--linea);border-radius:14px;background:#fff;font-weight:700;padding:0}\n.mundo-l .alturas [aria-pressed=true]{border-color:var(--marca);background:var(--marca-s);color:#4b2fa8}\n.mundo-l .enun{font-size:17px}\n.mundo-l .chico{font-size:15px;color:var(--gris)}\n.mundo-l .cuaderno{border:2px solid var(--linea);border-radius:14px;padding:10px 14px;background:#fff}\n.mundo-l .cuaderno h2{font-size:16px}\n.mundo-l .cuaderno dl{margin:6px 0 0;display:grid;gap:6px}\n.mundo-l .cuaderno dt{font-size:15px;color:var(--gris)}\n.mundo-l .cuaderno dd{margin:0;font-weight:700}\n.mundo-l .cuaderno p{font-size:15px;margin-top:8px}\n.mundo-l textarea{display:block;width:100%;min-height:84px;resize:none;font:inherit;color:inherit;background:#fff;border:2px solid var(--gris);border-radius:14px;padding:8px 12px}\n.mundo-l label.preg{display:block}\n.mundo-l #t-propio~.fila{display:flex;gap:8px}\n.mundo-l #t-propio~.fila .btn{padding:8px 12px}\n.mundo-l .casa{background:var(--marca-s);border-color:#cdb9ee}\n.mundo-l .casa ol{margin:6px 0 0;padding-left:22px}\n.mundo-l .casa li{margin-bottom:4px}\n.mundo-l .mio{padding-bottom:8px;border-bottom:2px solid var(--linea)}\n.mundo-l #nota{font-size:15px;color:var(--gris)}\n.mundo-l #nota:empty{display:none}\n.mundo-l #nota button{border:0;background:none;padding:0 2px;min-height:44px;font-weight:700;text-decoration:underline;text-underline-offset:3px;color:#4b2fa8}\n.mundo-l :focus-visible{outline:3px solid var(--marca);outline-offset:2px}\n.mundo-l dialog{border:0;border-radius:20px;padding:18px 20px 24px;max-width:640px;width:calc(100% - 24px);max-height:86cqh;background:var(--papel);color:var(--tinta)}\n.mundo-l dialog::backdrop{background:rgba(20,30,28,.6)}\n.mundo-l dialog h2{font-size:22px;line-height:1.2;margin:0 60px 12px 0}\n.mundo-l dialog h3{font-size:17px;margin:18px 0 4px}\n.mundo-l dialog p{margin:0 0 6px;max-width:62ch}\n.mundo-l #t-cierra{float:right;min-height:44px;border:0;background:none;font-weight:700;color:#4b2fa8}\n.mundo-l .leve{font-weight:400!important}\n.mundo-l .perilla{display:block;font-size:17px}\n.mundo-l .perilla input{display:block;width:100%;height:44px;margin:0;accent-color:var(--marca)}\n.mundo-l .perilla .marcas{position:relative;display:block;height:18px;margin:-6px 10px 0;font-size:13px;color:var(--gris)}\n.mundo-l .perilla .marcas i{position:absolute;transform:translateX(-50%);font-style:normal}\n.mundo-l .pista{font-weight:700}\n.mundo-l #p-razon p{margin:0 0 8px}\n.mundo-l #escala{position:fixed;left:10px;max-width:calc(100% - 20px);min-height:44px;padding:9px 14px;border:0;border-radius:22px;background:#08262e;font:inherit;font-size:17px;line-height:1.35;color:#fff;text-align:left;cursor:pointer}\n.mundo-l #escala[hidden],.mundo-l #escala span{display:none}\n.mundo-l #escala b::after{content:\"?\";display:inline-block;width:24px;margin-left:10px;border-radius:12px;background:#bfe9e3;color:#08262e;text-align:center;line-height:24px}\n.mundo-l #escala[aria-expanded=true]{border-radius:16px}\n.mundo-l #escala[aria-expanded=true] span{display:block;margin-top:6px}\n.mundo-l #escala[aria-expanded=true] b::after{content:\"×\"}\n@media (min-width:900px){\n  .mundo-l #escala{left:24px;top:112px;max-width:380px}\n  .mundo-l header{left:24px;right:auto;top:18px;width:430px;padding:10px 18px 8px}\n  .mundo-l h1{font-size:18px}\n  .mundo-l #hoja{left:50%;right:auto;bottom:18px;transform:translateX(-50%);width:min(860px,calc(100cqw - 48px));border-radius:22px;padding:14px 20px 10px;display:grid;grid-template-columns:1fr auto;column-gap:18px;align-items:center;max-height:56cqh}\n  .mundo-l #sub{min-height:56px;font-size:21px}\n  .mundo-l #panel{grid-column:1/-1;order:3}\n  .mundo-l #panel:empty{display:none}\n  .mundo-l #nota{grid-column:1/-1;order:4}\n  .mundo-l #mandos{margin:0}\n  .mundo-l #mandos button{min-width:76px;font-size:14px}\n  .mundo-l .ops,.mundo-l .ops.larga{grid-template-columns:repeat(4,1fr)}\n  .mundo-l .btn{width:auto;min-width:280px;margin-inline:auto!important}\n  .mundo-l .fila{display:flex;gap:16px;align-items:center}\n  .mundo-l .fila .alturas{flex:1}\n  .mundo-l #panel:has(.cuaderno){display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}\n  .mundo-l #panel:has(.cuaderno)>*{margin:0}\n  .mundo-l #panel:has(.cuaderno)>.btn{grid-column:1/-1}\n  .mundo-l .cuaderno:first-child{grid-row:span 2}\n  .mundo-l #p-razon{grid-column:1/-1}\n  .mundo-l .cuaderno dl{grid-template-columns:1fr 1fr}\n}","html":"<canvas id=\"mundo\" role=\"img\" aria-label=\"Una escena en tres dimensiones\"></canvas>\n<i id=\"velo\" aria-hidden=\"true\"></i>\n<header id=\"cab\"><div><h1 id=\"titulo\"></h1><p id=\"cual\"></p></div><ol id=\"partes\" aria-label=\"Partes de la lección\"></ol></header>\n<button type=\"button\" id=\"escala\" aria-expanded=\"false\" hidden></button>\n<main id=\"hoja\">\n  <p id=\"sub\" aria-live=\"polite\" hidden></p>\n  <section id=\"panel\" aria-label=\"Tu turno\"></section>\n  <p id=\"nota\" role=\"status\"></p>\n  <div id=\"mandos\" role=\"group\" aria-label=\"Controles\" hidden><button type=\"button\" id=\"b-pausa\"></button><button type=\"button\" id=\"b-frase\"></button><button type=\"button\" id=\"b-vel\"></button><button type=\"button\" id=\"b-voz\" hidden></button><button type=\"button\" id=\"b-texto\"></button></div>\n</main>\n<dialog id=\"texto\" aria-labelledby=\"t-tit\"><button type=\"button\" id=\"t-cierra\">Cerrar</button><h2 id=\"t-tit\">El texto de la lección</h2><div id=\"t-cuerpo\"></div></dialog>"};
G["app/pizarra/leccion-cuadrado.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* «El cuadrado más grande que entra justo», para que Luma lo haga en su pizarra: por qué restar una y otra vez da el máximo común divisor (docs/pizarra-viva.md). Va con subtítulos. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./kit.js') : root.KitPizarra, n ? require('./sin-voz.js') : root.SinVoz); if (n) module.exports = api; else (root.LECCIONES = root.LECCIONES || {}).cuadrado = api; })(typeof self !== 'undefined' ? self : this, function (K, SinVoz) {
'use strict';
const { texto, trazo, franja, ESCRIBE, DIBUJA, BORRA, RESALTA, TOCA, CUENTA, ENFRENTA, CAMARA, NS } = K;
// ---------- La cartulina, en centímetros de cartulina: u crece a la derecha y v hacia arriba ----------
const hoja = (x, y, e) => ({ x: u => x + e * u, y: v => y + e * v, p: (u, v) => [x + e * u, y + e * v], e }), A = hoja(40, 13, 4.5), H2 = 150, B = hoja(H2 + 29.7, 14, 4.3);
const caja = (h, u, v, a, b = a) => [[h.p(u, v), h.p(u + a, v), h.p(u + a, v + b), h.p(u, v + b), h.p(u, v)]], pinta = (h, u, v, a, b = a) => [[h.p(u, v + b / 2), h.p(u + a, v + b / 2)]];
/** Tarjetas iguales, en el orden en que se cuentan: [u, v] de su esquina. */
const centro = (h, l, a) => l.map(([u, v]) => h.p(u + a / 2, v + a / 2));
const AL = 8, C4 = [[0, 0], [0, 4], [0, 8]], C6 = [[12, 0], [12, 6], [0, 0], [6, 0], [0, 6], [6, 6]], D4 = [[12, 0], [16, 0]];
const de4 = V => { const l = []; for (let i = 0; i < Math.max(V.kb, V.ka ? 1 : 0); i++) for (let j = 0; j < V.ka; j++) l.push([4 * i, 4 * j]); return l; }, de6 = V => C6.slice(0, V.k6), dD = V => D4.slice(0, V.kd), velo = (tinta, a, de, h, f = .3) => trazo(V => de(V).flatMap(([u, v]) => pinta(h, u, v, a)), tinta, a * h.e, { velo: f }), orilla = (tinta, a, de, h) => trazo(V => de(V).flatMap(([u, v]) => caja(h, u, v, a)), tinta, 1.2, { encima: 1 });
/** Lo que todavía no tapa ninguna tarjeta de la lista: la tira, que son las dos primeras, y el cuadrado de 12. */
const falta = (desde, hasta) => V => C6.slice(desde, hasta).filter((_, i) => i + desde >= V.k6);
/** El cuadrado de 12 va marcado y sin cortar: a rayitas, un poco adentro del borde. Cada tarjeta que se pone encima tapa las suyas. */
const RAYAS = [[[.4, 11.6], [12, 11.6]], [[12, 11.6], [12, .4]], [[12, .4], [.4, .4]], [[.4, .4], [.4, 11.6]]].flatMap(([a, b]) => K.rayitas(a, b, 8)), sinTapar = V => RAYAS.filter(([a, b]) => { const u = (a[0] + b[0]) / 2, v = (a[1] + b[1]) / 2; return !de6(V).some(([x, y]) => u >= x && u <= x + 6 && v >= y && v <= y + 6); });
/** Tarjetas sin medida: solo para ver que terminan justo en el borde del cuadrado de 12. */
const GRIS = 3, rejilla = Array.from({ length: 12 / GRIS - 1 }, (_, i) => GRIS * (i + 1));
/** Cuántas van, siempre con lo que se cuenta: un número suelto dentro de un cuadrado parece la medida de su lado. */
const van = (k, x) => texto(V => `${V[k] || 1} tarjeta${V[k] > 1 ? 's' : ''}`, x, 81.4, 'o', AL);
/** Lo que enciende al señalarlo. Se apaga apenas empieza otra cosa (`g` y `k` los pone «cuenta»). */
const luz = de => trazo(V => de(V) || [], 'lapiz', 5.4, { velo: .75 });
const P = {
  luzA: luz(V => V.g === 'lado' && [[A.p(0, 0), A.p(12, 0)]]), luzB: luz(V => (V.g === 'todo' ? caja(B, 0, 0, 20, 12) : V.g === 'sobra' ? [...caja(B, 12, 0, 8, 12), ...(V.k > 1 ? caja(B, 12, 0, 8, 4) : [])] : null)),
  p4: velo('e', 4, de4, A), q12: velo('e', 6, falta(2), A, .22), tira: velo('o', 6, falta(0, 2), A, .16), p6: velo('o', 6, de6, A), sobra: trazo(pinta(A, 16, 0, 2, 12), 'v', 12 * A.e, { velo: .24 }),
  b12: trazo(pinta(B, 0, 0, 12), 'e', 12 * B.e, { velo: .22 }), b8: trazo(pinta(B, 12, 4, 8), 'i', 8 * B.e, { velo: .26 }), resto: velo('o', 4, V => D4.slice(V.kd), B, .16), p4b: velo('o', 4, dD, B),
  r1: trazo(caja(A, 0, 0, 18, 12), 't', 1.5), l1: texto('18 cm', A.x(9), 70.2, 't', AL, { centro: 1 }), l2: texto('12 cm', 11.5, 36, 't', AL),
  l4: trazo([[A.p(0, 0), A.p(4, 0)]], 'e', 2.4, { encima: 1 }), m4: texto('4 cm', A.x(2), 2.4, 'e', AL, { centro: 1 }), o4: orilla('e', 4, de4, A), n4: texto(V => (V.kb ? `${V.kb} a lo largo` : `${V.ka || 1} a lo alto`), 80, 81.4, 'e', AL), ns: texto('sobran 2 cm', A.x(18), 2.4, 'v', AL),
  c12: trazo(V => sinTapar(V).map(l => l.map(q => A.p(...q))), 'e', 1.5, { encima: 1 }), m12: texto('12 cm', A.x(6), 2.4, 'e', AL, { centro: 1 }), m6: texto('6 cm', A.x(15), 2.4, 'o', AL, { centro: 1 }), gris: trazo([...rejilla.map(u => [A.p(u, 12), A.p(u, 0)]), ...rejilla.map(v => [A.p(0, v), A.p(12, v)])], 'metal2', 1, { encima: 1 }), corte: trazo([[A.p(12, 12), A.p(12, 0)]], 'e', 3, { encima: 1 }),
  o6: orilla('o', 6, de6, A), n6: van('k6', 80), resta: texto('18 − 12 = [o:6]', 12, 81.4, 't', AL), ancho: trazo([[A.p(12, 0), A.p(18, 0)]], 'o', 3, { encima: 1 }), mcd: texto('MCD(18, 12) = [o:6]', 80, 81.4, 't', AL),
  r2: trazo(caja(B, 0, 0, 20, 12), 't', 1.5), t1: texto('20 cm', B.x(10), 68.8, 't', AL, { centro: 1 }), t2: texto('12 cm', H2 + 2.4, 35.8, 't', AL), c12b: trazo(caja(B, 0, 0, 12), 'e', 1.5, { encima: 1 }), m8: texto('8 cm', B.x(16), 2.4, 'i', AL, { centro: 1 }), alto: trazo([[B.p(20.9, 12), B.p(20.9, 0)], [B.p(20.5, 12), B.p(21.3, 12)], [B.p(20.5, 0), B.p(21.3, 0)]], 't', 1), t3: texto('12 cm', B.x(21.7), B.y(8) - 4, 't', AL),
  c8: trazo(caja(B, 12, 4, 8), 'i', 1.5, { encima: 1 }), resta2: texto('12 − 8 = [o:4]', B.x(21.7), B.y(2) - 4, 't', AL), o4b: orilla('o', 4, dD, B), n4b: van('kd', H2 + 40),
  red: trazo([4, 8, 16].map(u => [B.p(u, 0), B.p(u, 12)]).concat([4, 8].map(v => [B.p(0, v), B.p(20, v)])), 'o', 1.2, { encima: 1 }), mcd2: texto('MCD(20, 12) = [o:4]', H2 + 40, 81.4, 't', AL),
};
P.ns.x = A.x(18) - K.ancho('sobran 2 cm', AL) + 1;
const piezas = Object.assign({ f6: franja(P, 'm6'), fm: franja(P, 'mcd', undefined, undefined, 'o'), fm2: franja(P, 'mcd2', undefined, undefined, 'o') }, P);
const UNA = { pc: [4, 0, 150, 90], cel: [4, -20, 150, 90] }, DOS = { pc: [H2 + 2.4, 0, H2 + 164.6, 90], cel: [H2 + 2.4, -20, H2 + 164.6, 90] };
const def = { quien: 'luma', mira: UNA, w: 320, h: 92, magia: true, sitios: [[146, 128], [999, 246]], inicio: { ka: 0, kb: 0, k6: 0, kd: 0, g: '', k: 0, z: 0 }, hay: ['p4', 'o4', 'p6', 'o6', 'p4b', 'o4b'], piezas }, L = { rapidez: 1.2 };
const base4 = [0, 4, 8, 12].map(u => A.p(u + 2, 2)), LARGO = [A.x(9), 73.4], ALTO = [23, 40], ENCIENDE = (que, p, g, en) => CUENTA(que, 'z', p, en, { cada: .7, g });
const frases = {
  a2: [DIBUJA('r1', 'cartulina')],
  a1: [ESCRIBE('l1', '18 cm', undefined, L), ESCRIBE('l2', '12 cm', undefined, L)],
  a0: [],
  a3: [DIBUJA('l4', 'lado'), ESCRIBE('m4', '4 cm', undefined, L), CUENTA('n4', 'ka', centro(A, C4, 4), 'entran', { cada: .62, g: 'x' })],
  a4: [CUENTA('n4', 'kb', base4, 'entran', { cada: .42, g: 'x' }), RESALTA('sobra', 'sobran', L), ESCRIBE('ns', undefined, undefined, { rapidez: 1.5 })],
  aq: [], qmenor: [], quno: [], qdos: [], qns: [],
  b0: [BORRA(['p4', 'o4', 'l4', 'm4', 'n4', 'sobra', 'ns'], 'mejor', { ancho: 15, rapidez: 1.2, luego: { ka: 0, kb: 0 } })],
  b1: [DIBUJA('c12', 'cuadrado', undefined, L), ESCRIBE('m12', '12 cm', undefined, L), TOCA(ALTO, 'alto', .6)],
  b1b: [RESALTA('q12', 'llena', L), ENCIENDE('luzA', [A.p(6, 0)], 'lado', 'exacto')],
  b2: [ESCRIBE('m6', '6 cm'), ESCRIBE('resta', '18')],
  b2b: [DIBUJA('gris', 'lado', undefined, { rapidez: 1.9 }), DIBUJA('corte', 'ninguna')],
  b2c: [RESALTA('tira', 'tira')],
  b3: [BORRA(['gris', 'corte'], 0, { ancho: 15, rapidez: 1.4 }), CUENTA('n6', 'k6', centro(A, C6.slice(0, 2), 6), 'entran', { cada: .7, g: 'x' })],
  b4: [CUENTA('n6', 'k6', centro(A, C6, 6), 'entran', { cada: .62, g: 'x', desde: 2 })],
  b5: [ENFRENTA(LARGO, ALTO, 0, '3 veces', { dura: 2.2 })],
  bq: [], smitad: [], stira: [], sdiv: [], sns: [],
  c1: [TOCA([34, 80.4], 'sobra', .8)],
  c2: [DIBUJA('ancho', 'cabe'), RESALTA('f6')],
  c3: [BORRA('n6', 0, { rapidez: 1.6 }), ESCRIBE('mcd', 'se llama'), RESALTA('fm')],
  d1: [CAMARA(DOS, 0, 1.5), DIBUJA('r2', 'con otra', undefined, { rapidez: 1.8 }), ESCRIBE('t1', '20 cm', undefined, L), ESCRIBE('t2', '12 cm', undefined, L)],
  d2: [DIBUJA('c12b', 'cuadrado', undefined, L), RESALTA('b12', undefined, L), ESCRIBE('m8', '8 cm')],
  dq: [DIBUJA('alto', 'tira'), ESCRIBE('t3', '12 cm', undefined, L)],
  t8: [], t4: [], t2: [], tns: [],
  e1: [DIBUJA('c8', 'cuadrado', undefined, L), RESALTA('b8', undefined, L), RESALTA('resto', 'sobran', L), ESCRIBE('resta2', '12')],
  e2: [CUENTA('n4b', 'kd', centro(B, D4, 4), 'dos', { cada: .7, g: 'x' })],
  e4: [BORRA('n4b', 0, { rapidez: 1.6 }), DIBUJA('red', 'cubren', undefined, { rapidez: 2 }), ENFRENTA([B.x(10), 72.4], [H2 + 14, 39.4], 0, '5 veces', { dura: 2.2 })],
  e3: [TOCA(B.p(16, 2), 'último', .7), ESCRIBE('mcd2', 'máximo'), RESALTA('fm2')],
  e5: [ENCIENDE('luzB', [B.p(6, 6)], 'todo', 'todo'), ENCIENDE('luzB', [B.p(16, 8), B.p(16, 2)], 'sobra', 'lo que')],
  e6: [], e7: [],
};
const UN = { pausa: 1 }, DOS_S = { pausa: 2 };
const guion = SinVoz.frases([
  ['a2', 0, 'calma', 'Soy Luma. Con esta cartulina haré tarjetas de repaso, cuadradas y todas iguales.'],
  ['a1', 0, 'explica', 'Mide 18 cm de largo y 12 cm de alto, y no quiero que sobre ningún pedazo.', UN],
  ['a0', 0, 'curioso', 'Las quiero lo más grandes que se pueda. ¿Cuánto debe medir el lado?', UN],
  ['a3', 0, 'explica', 'Pruebo con un lado de 4 cm. A lo alto entran tres tarjetas, justas.'],
  ['a4', 0, 'curioso', 'Pero a lo largo entran cuatro y sobran 2 cm. El lado de 4 cm no sirve.', UN],
  ['aq', 0, 'escucha', 'Entonces, ¿qué debe cumplir el lado para que no sobre nada?'],
  ['qdos', 0, 'alegria', 'Dividir a los dos: debe entrar un número exacto de veces en 18, y también en 12.'], ['qmenor', 0, 'piensa', 'El 4 es menor que 12, y con él sobraron 2 cm.'], ['quno', 0, 'piensa', 'El 4 divide a 12, y aun así sobró un pedazo a lo largo.'], ['qns', 0, 'calma', 'Mira los dos lados de la cartulina: en ninguno puede sobrar.'],
  ['b0', 1, 'complice', 'Yo seguiría probando lado por lado. Mejor quito un pedazo que seguro se llena y miro qué sobra.'],
  ['b1', 1, 'explica', 'Marco, sin cortar, el cuadrado más grande que entra: 12 cm de lado, como el alto.', UN],
  ['b1b', 1, 'piensa', 'Ese cuadrado seguro se llena, porque el lado de mi tarjeta entra exacto en 12.', UN],
  ['b2', 1, 'explica', 'Lo quito de la cuenta, y al costado queda una tira de 6 cm de ancho, porque 18 − 12 = 6.', UN],
  ['b2b', 1, 'piensa', 'Como el lado entra exacto en 12, ninguna tarjeta del cuadrado pasa a medias a la tira.', UN],
  ['b2c', 1, 'explica', 'Por eso, la tira también tiene que llenarse con tarjetas enteras.', DOS_S],
  ['b3', 1, 'curioso', 'La tira mide 6 cm por 12 cm: ahí entran justas dos tarjetas de 6 cm.'],
  ['b4', 1, 'explica', '¿Y en el cuadrado de 12 cm? También: entran otras cuatro tarjetas de 6 cm.'],
  ['b5', 1, 'alegria', 'La cuenta coincide: 3 veces 6 son 18, y 2 veces 6 son 12. El lado de 6 cm sirve.', UN],
  ['bq', 1, 'escucha', 'Pero ¿cómo sé que no hay una tarjeta más grande que también sirva?'],
  ['stira', 1, 'alegria', 'No entraría: la tira se llena con tarjetas enteras, y solo tiene 6 cm de ancho.'], ['smitad', 1, 'piensa', 'El 9 es la mitad de 18 y no sirve: en los 12 cm de alto entra una vez y sobran 3.'], ['sdiv', 1, 'piensa', 'Con eso sabes que el 6 sirve, pero no que sea el más grande.'], ['sns', 1, 'calma', 'Las tarjetas tienen que llenar la tira. ¿Qué tan ancha es?'],
  ['c1', 2, 'explica', 'El lado que entra exacto en 18 y en 12 también entra exacto en lo que sobra: 6.', UN],
  ['c2', 2, 'explica', 'Y un lado de más de 6 cm no cabe ahí. Por eso la tarjeta más grande es de 6 cm.', UN],
  ['c3', 2, 'complice', 'El 6 es el mayor que divide a 18 y a 12. Se llama máximo común divisor.', UN],
  ['d1', 3, 'explica', 'Falta tu turno, con otra cartulina: mide 20 cm de largo y 12 cm de alto.', UN],
  ['d2', 3, 'explica', 'Quito el cuadrado de 12 cm, y al costado queda una tira de 8 cm de ancho.', UN],
  ['dq', 3, 'escucha', 'La tira mide 12 cm de alto. Repite el paso: ¿qué lado tiene la tarjeta más grande?'],
  ['t4', 3, 'alegria', 'El lado mide 4 cm. Mira de dónde sale.'], ['t8', 3, 'piensa', 'El de 8 entra en el ancho de la tira, pero en los 12 cm de alto sobran 4.'], ['t2', 3, 'piensa', 'El 2 divide a 20 y a 12, pero hay uno más grande.'], ['tns', 3, 'calma', 'Haz lo mismo en la tira: quita el cuadrado más grande y mira qué queda.'],
  ['e1', 3, 'explica', 'En la tira entra un cuadrado de 8 cm. Del alto sobran 4 cm, porque 12 − 8 = 4.', UN],
  ['e2', 3, 'curioso', 'En ese pedazo, de 8 cm por 4 cm, entran justas dos tarjetas de 4 cm, y ya no sobra nada.', UN],
  ['e4', 3, 'alegria', 'La cuenta coincide, y cubren todo: 5 veces 4 son 20, y 3 veces 4 son 12.', UN],
  ['e3', 3, 'explica', 'Una más grande no cabe en el último pedazo: el máximo común divisor es 4.', UN],
  ['e5', 3, 'piensa', 'Funciona porque el lado que entra exacto en todo también entra exacto en lo que sobra.', UN],
  ['e6', 3, 'complice', 'Quita el cuadrado más grande, y repite con lo que sobra hasta que no quede nada.', UN],
  ['e7', 3, 'complice', 'El lado del último cuadrado es el máximo común divisor.'],
]);
const o = (c, t) => `<b class="${c}">${t}</b>`, dice = id => guion.find(f => f.id === id).sub;
const pasos = { partes: ['La cartulina', 'Quitar cuadrados', 'Por qué el 6', 'Te toca'], ini: ['a2', 'b0', 'c1', 'd1'], cierre: 'Quita el cuadrado más grande una y otra vez: el lado del último que entra justo es el máximo común divisor.',
  enunciado: `Luma hará tarjetas cuadradas, todas iguales, con una cartulina de ${o('t', '18 cm por 12 cm')}, sin que sobre nada. ¿Cuánto mide ${o('o', 'el lado más grande')} que puede usar?`,
  pasos: [{ d: ['a2', 'a1', 'a0', 'a3', 'a4', 'aq'] }, { op: 'q', preg: dice('aq'), ops: [['menor', 'Ser menor que 12'], ['uno', 'Dividir solo a 12'], ['dos', 'Dividir a 18 y a 12'], NS], ok: 'dos', luego: ['b0', 'b1', 'b1b', 'b2', 'b2b', 'b2c', 'b3', 'b4', 'b5', 'bq'] },
    { op: 's', preg: dice('bq'), ops: [['mitad', 'Porque 6 es la mitad de 12'], ['tira', 'Porque no entraría en la tira'], ['div', 'Porque 6 divide a 18 y a 12'], NS], ok: 'tira', luego: ['c1', 'c2', 'c3'] },
    { btn: 'Probar con otra cartulina' }, { d: ['d1', 'd2', 'dq'] }, { op: 't', preg: dice('dq'), ops: [['8', '8 cm'], ['4', '4 cm'], ['2', '2 cm'], NS], ok: '4', luego: ['e1', 'e2', 'e4', 'e3', 'e5', 'e6', 'e7'] }] };
return { id: 'cuadrado', nombre: 'El cuadrado más grande que entra justo', corto: 'El cuadrado', tema: 'Máximo común divisor', quien: { id: 'luma', nombre: 'Luma' }, sinVoz: true, guion, def, frases, pasos, geo: { A, B, C4, C6, D4, GRIS } };
});

};
G["herramientas/teoria-mundos/leccion-cuadrado-mundo.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* «El cuadrado más grande que entra justo», fuera de la pizarra: las mismas frases de Luma (app/pizarra/leccion-cuadrado.js), con todo su contenido. Va con subtítulos.
   Ocurre en su escritorio, con la cartulina sobre el tapete de corte y una regla por lado. El alumno prueba lados de tarjeta y, al final, quita él mismo los cuadrados de otra cartulina.
   `FORMA` dice con qué se explica cada frase, y `leccion-cuadrado-mundo.test.js` cuida que no falte ninguna (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('../../app/pizarra/leccion-cuadrado.js') : root.LECCIONES.cuadrado, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje, n ? require('./acciones.js') : root.AccionesMundo); if (n) module.exports = api; else root.LeccionCuadradoMundo = api; })(typeof self !== 'undefined' ? self : globalThis, function (VIEJA, K, V, A) {
'use strict';
const GUION = VIEJA.guion, { texto } = K;
/** Quita el cuadrado más grande una y otra vez: [u, v, lado] de cada uno, y lo que va quedando. */
function quita(a, b) { const cuadrados = [], quedan = [[a, b]]; let u = 0, w = a, h = b; while (w > 0 && h > 0) { const l = Math.min(w, h); cuadrados.push(w >= h ? [u, 0, l] : [u, h - l, l]); if (w >= h) { u += l; w -= l; } else h -= l; quedan.push([w, h]); } return { a, b, cuadrados, quedan, mcd: cuadrados[cuadrados.length - 1][2] }; }
const mcd = (a, b) => (b ? mcd(b, a % b) : a), TRES = quita(15, 9), SEIS = [[12, 0], [12, 6], [0, 0], [6, 0], [0, 6], [6, 6]], CUATRO = (() => { const o = [[12, 0], [16, 0]]; for (const v of [0, 4, 8]) for (const u of [0, 4, 8, 12, 16]) if (v || u < 12) o.push([u, v]); return o; })(), D = { UNA: quita(18, 12), DOS: quita(20, 12), TRES, SEIS, CUATRO, UNA_4: 12, MIN: 2, MAX: 12, mcd, quita };

// ---------- Lo que se escribe, una sola vez ----------
const piezas = {
  a1: texto('18 − 12 = [o:6],   12 − 6 − 6 = 0', 14, 42, 't', 7.4), a2: texto('MCD(18, 12) = [o:6]', 140, 42, 't', 7),
  b1: texto('20 − 12 = 8,   12 − 8 = [o:4],   8 − 4 − 4 = 0', 14, 25, 't', 7.6), b2: texto('MCD(20, 12) = [o:4]', 14, 9, 't', 7.6),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], izq: [20, 54, 130, 115] }, puntos: { dibujo: [75, 84], ultimo: [110, 66] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('escritorio'), camara: V.quieta('cuarto'), tilo: V.quieta('piso:llega:lado=D:talla=.62'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'escritorio', toma: 'dibujo', marco: 'izq' }, w_dib: 0,
  hx: 0, tl: 4, nt: 0, so: 0, q1: 0, f1: 0, ti: 0, ft: 0, fi: 0, gr: 0, n6: 0, gd: 0, gl: 8, gu: 12, p1: 0, p8: 0, p4: 0, nb: 0, lz: 0, ct: 0,
  r18: 0, r12: 0, rDu: 0, rL4: 0, r3j: 0, rS2: 0, rPr: 0, rE12: 0, rSe: 0, rE6: 0, rR1: 0, rMe: 0, rTi: 0, r36: 0, r26: 0, rNo: 0, rBq: 0, rM1: 0, r20: 0, r12b: 0, rB12: 0, rB8: 0, rAl: 0, rR2: 0, r54: 0, r34: 0, rM2: 0, rE1: 0, rE2: 0, rC3: 0, rM3: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));

// ---------- Las acciones ----------
const { pon, ya, escribe, mira, senala, suelta, cero, entra, vuelve, ve, pisa, casa, mudas } = A(piezas, inicio, 'escritorio'), LETRAS = Object.keys(inicio).filter(k => /^r[A-Z0-9]/.test(k)), calla = (en = 0, mas) => ({ en, dura: .3, pon: cero(LETRAS, mas) }), cam = (camara, en = 0, dura = 1.6) => ({ en, camara, dura });
/** Luma desliza las cosas sin apuro: salen despacio y se posan (docs/pizarra-viva.md). */
const posa = z => 1 - (1 - z) * (1 - z) * (1 + .4 * Math.sin(Math.PI * z));
const arriba = { lado: 'arriba', al: .3, dura: 1.9 }, der = { lado: 'D', al: .5, dura: 1.9 };
const HACE = {
  a2: [mira('alumno'), pisa('papel', 'cartulina', { lado: 'D', talla: .62, camina: 1, dura: 2.2 }), cam('hoja', 'cartulina', 2.4), senala('papel', 'hare'), suelta('cuadradas')],
  a1: [ve('papel', 0, der), pon({ r18: 1 }, '18', .3), senala('largo', '18'), pon({ r12: 1 }, '12', .3), senala(['largo', 'alto'], '12'), suelta('no')],
  a0: [ve('papel', 'mas', arriba), pon({ rDu: 1 }, 'Cuanto', .4), suelta('Cuanto', 'abre')],
  a3: [calla(0), ya({ tl: 4 }), ve('papel', 0, der), pon({ nt: 1 }, 'lado', .8, { lineal: 1 }), pon({ rL4: 1 }, '4', .3), senala('lado4', '4'), senala('columna', 'alto'), pon({ nt: 3 }, 'alto', undefined, { hasta: 'tres', lineal: 1 }), pon({ r3j: 1 }, 'tarjetas', .3), suelta()],
  a4: [pon({ r3j: 0, rL4: 0 }, 0, .3), senala('fila', 'largo'), pon({ nt: D.UNA_4 }, 'largo', undefined, { hasta: 'cuatro', lineal: 1 }), pon({ so: 1, rS2: 1 }, 'sobran', .5), senala('sobra', 'sobran'), suelta('El')],
  aq: [casa(0, 1.5), suelta('que', 'abre')],
  qdos: [mira('alumno', 0, 'asiente'), senala('largoM', '18'), senala(['largoM', 'altoM'], '12'), suelta()], qmenor: [mira('alumno'), senala('sobra', 'sobraron'), suelta()], quno: [mira('alumno'), senala('altoM', '12'), senala('sobra', 'sobro'), suelta()], qns: [mira('alumno', 0, 'asiente'), senala(['largoM', 'altoM'], 'dos'), suelta('ninguno', 'abre')],
  '~prueba': [calla(0), ya({ nt: 99 }), pon({ rPr: 1 }, .1, .3), casa(0, 1.2), suelta(0)],
  '~justo': [mira('papel'), suelta(1.6, 'abre')],
  b0: [calla(0), pon({ so: 0 }, 0, .3), ve('papel', 0, der), pon({ nt: 0 }, 'Mejor', 1.5), senala('papel', 'quito'), ya({ tl: 4 }, 'miro'), suelta('miro', 'abre')],
  b1: [pon({ q1: 1 }, 'cuadrado', 1.5), senala('q12', 'cuadrado'), pon({ rE12: 1 }, '12', .3), senala('lado12', '12'), pon({ r12: 1 }, 'alto', .3), senala(['lado12', 'esq12'], 'como'), suelta()],
  b1b: [pon({ r12: 0 }, 0, .2), ve('papel', 0, arriba), pon({ f1: 1, rSe: 1 }, 'llena', .6), senala('q12', 'llena'), senala('lado12', 'entra'), suelta()],
  b2: [calla(0), cam('tira', 'costado', 1.9), ve('papel', 'cuenta', der), pon({ ti: 1, ft: .6 }, 'tira', 1), senala('tira', 'tira'), pon({ rE6: 1 }, '6', .3), senala('anchoT', '6'), pon({ rR1: 1 }, '18', .4), suelta()],
  b2b: [calla(0), pon({ gr: 1 }, 'lado', 1.4, { lineal: 1 }), senala('q12', 'lado'), pon({ fi: 1 }, 'ninguna', .5), senala('filo', 'ninguna'), pon({ rMe: 1 }, 'medias', .3), suelta()],
  b2c: [pon({ rMe: 0, fi: 0 }, 0, .3), pon({ ft: 1, rTi: 1 }, 'tira', .6), senala(['q12', 'tira'], 'tambien'), suelta()],
  b3: [calla(0), pon({ gr: 0 }, 0, .5), senala('tira', 'tira'), pon({ rE6: 1 }, '6', .3), pon({ n6: 2 }, 'entran', undefined, { hasta: 'tarjetas', lineal: 1 }), senala(['tarj', 'tarj2'], 'dos'), suelta()],
  b4: [calla(0), cam('hoja', 0, 1.5), ve('papel', 'cuadrado', arriba), pon({ n6: 6 }, 'Tambien', undefined, { hasta: 'tarjetas', lineal: 1 }), senala('otras', 'otras'), suelta()],
  b5: [ve('papel', 0, der), pon({ r36: 1 }, '3', .4), senala('largoM', '3'), pon({ r26: 1 }, '2', .4), senala(['largoM', 'altoM'], '2'), suelta('El', 'abre')],
  bq: [calla(0), casa(0, 1.5), pon({ rBq: 1 }, 'grande', .4), suelta('Pero', 'abre')],
  stira: [mira('alumno', 0, 'asiente'), senala('tira', 'tira'), senala('anchoT', '6'), suelta()], smitad: [mira('alumno'), pon({ rBq: 0 }, 0, .2), ya({ gl: 9, gu: 0 }), pon({ gd: 1, rNo: 1 }, '9', .4), senala('grande', '9'), suelta()], sdiv: [mira('alumno'), senala('tarj', '6'), suelta('pero', 'abre')], sns: [mira('alumno', 0, 'asiente'), senala('tira', 'tira'), suelta()],
  c1: [calla(0), pon({ gd: 0, n6: 0 }, 0, .7), ya({ gl: 8, gu: 12 }, .75), ve('papel', 0, der), senala('largoM', '18'), senala(['largoM', 'altoM'], '12'), senala('tira', 'sobra'), pon({ rE6: 1 }, '6', .3), suelta()],
  c2: [pon({ gd: 1, rNo: 1 }, 'mas', .7), senala('grande', 'mas'), suelta('ahi'), pon({ gd: 0, rNo: 0 }, 'Por', .4), pon({ n6: 2 }, 'tarjeta', 1.3, { lineal: 1 }), senala('tarj', 'es'), suelta()],
  c3: [calla(0), pon({ n6: 6 }, 'mayor', 1.8, { lineal: 1 }), senala('largoM', '18'), senala(['largoM', 'altoM'], '12'), pon({ rM1: 1 }, 'llama', .4), suelta()],
  d1: [calla(0), ve('papel', 0, { lado: 'D', al: .5, dura: 1.9 }), pon({ hx: 1 }, 'otra', 1.9, { curva: posa }), cam('dos', 'otra', 1.9), pon({ r20: 1 }, '20', .3), senala('lado20', '20'), pon({ r12b: 1 }, '12', .3), senala(['lado20', 'alto'], '12'), suelta(), ya({ q1: 0, f1: 0, ti: 0, ft: 0, n6: 0 }, 'alto')],
  d2: [calla(0), pon({ p1: 1, rB12: 1 }, 'cuadrado', 1.1), senala('q12', 'cuadrado'), pon({ rB8: 1 }, '8', .4), senala('tira8', 'tira'), suelta()],
  dq: [casa(0, 1.5), pon({ rB12: 0 }, 0, .2), senala('tira8', 'tira'), pon({ rAl: 1 }, '12', .4), suelta('Repite', 'abre')],
  t4: [mira('alumno', 0, 'asiente'), senala('tira8', 'Mira'), suelta()], t8: [mira('alumno'), senala('tira8', 'ancho'), suelta('sobran', 'abre')], t2: [mira('alumno'), senala(['largoM', 'altoM'], 'divide'), suelta()], tns: [mira('alumno', 0, 'asiente'), senala('tira8', 'tira'), suelta('mira', 'abre')],
  e1: [calla(0), ya({ rB8: 1 }), ve('papel', 0, der), pon({ p8: 1 }, 'cuadrado', 1.2), senala('q8', 'cuadrado'), pon({ p4: 1 }, 'sobran', .9), senala('resto', 'sobran'), pon({ rR2: 1, rB8: 0 }, '12', .4), suelta()],
  e2: [calla(0), pon({ nb: 2 }, 'entran', undefined, { hasta: 'tarjetas', lineal: 1 }), senala('resto', 'pedazo'), senala(['ult1', 'ult2'], 'dos'), suelta()],
  e4: [pon({ nb: CUATRO.length }, 'cuenta', undefined, { hasta: 'todo', lineal: 1 }), pon({ r54: 1 }, '5', .4), senala('largoM', '5'), pon({ r34: 1 }, '3', .4), senala(['largoM', 'altoM'], '3'), suelta()],
  e3: [calla(0), ve('papel', 0, der), pon({ nb: 2 }, 0, 1, { lineal: 1 }), senala('resto', 'ultimo'), pon({ rM2: 1 }, 'maximo', .4), suelta()],
  e5: [calla(0), pon({ nb: 0 }, 0, .6, { lineal: 1 }), pon({ lz: 1, rE1: 1 }, 'lado', .7), senala('todo', 'todo'), pon({ rE1: 0 }, 'tambien', .2), pon({ lz: 3 }, 'tambien', undefined, { hasta: 'sobra', lineal: 1 }), pon({ rE2: 1 }, 'sobra', .3), senala(['todo', 'resto'], 'sobra'), suelta()],
  e6: [calla(0), pon({ lz: 0 }, 0, .3), ...vuelve('dibujo', 'izq', 0, 1.6), escribe('a1', 'cuadrado', 1.7), escribe('a2', undefined, .8), escribe('b1', 'hasta', 1.6), suelta()],
  e7: [escribe('b2', 'ultimo', 1.4), suelta()],
  '~otra': [...entra('tres', 'izq', 0, 1.4), ya({ hx: 2, ct: 0, p1: 0, p8: 0, p4: 0 }), pon({ rC3: 1 }, 1.3, .3), suelta(0)],
  '~sale': [calla(0), pon({ rM3: 1 }, .1, .3), ve('pila', 0, { lado: 'D', al: .44, dura: 2 }), senala('pila', .8), suelta(3.2, 'celebra'), casa(3.6, 1.6)],
};
/** Con qué se explica cada frase: P pizarra · M mundo · A manos del alumno, justo antes · Q pregunta. */
const FORMA = { P: ['e6', 'e7'], Q: ['qdos', 'qmenor', 'quno', 'qns', 'stira', 'smitad', 'sdiv', 'sns', 't4', 't8', 't2', 'tns'], A: ['b0'], M: ['a2', 'a1', 'a0', 'a3', 'a4', 'aq', 'b1', 'b1b', 'b2', 'b2b', 'b2c', 'b3', 'b4', 'b5', 'bq', 'c1', 'c2', 'c3', 'd1', 'd2', 'dq', 'e1', 'e2', 'e4', 'e3', 'e5'] };
const frases = Object.assign(Object.fromEntries(GUION.map(f => [f.id, f])), mudas({ '~prueba': [1.9, 0, 'Prueba tú con otros lados.'], '~justo': [3.4, 0, 'Con ese lado no sobra nada. ¿Será el más grande?'], '~otra': [2.8, 3, 'Ahora tú, con una de 15 cm por 9 cm.'], '~sale': [5.6, 3, 'El último cuadrado mide 3 cm: es el máximo común divisor de 15 y 9.'] }));
const CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', uy: 'E6', escucha: 'E3', duda: 'E5' };
const dice = id => frases[id].sub, NO = ['ns', 'No sé'], entran = (l, a) => { const n = Math.floor(a / l), s = a - n * l; return `${n === 1 ? 'entra 1' : `entran ${n}`} y ${s ? `${s === 1 ? 'sobra' : 'sobran'} ${s} cm` : 'no sobra nada'}`; }, cm = ([a, b]) => `${a} cm por ${b} cm`;
const PASOS = [
  { d: ['a2', 'a1', 'a0', 'a3', 'a4', 'aq'] }, { id: 'q', preg: dice('aq'), ok: 'dos', ops: [['menor', 'Ser menor que 12'], ['uno', 'Dividir solo a 12'], ['dos', 'Dividir a 18 y a 12'], NO], va: { dos: 'qdos', menor: 'qmenor', uno: 'quno', ns: 'qns' } },
  { d: ['~prueba'] },
  // El alumno prueba lado por lado: la cartulina se llena con ese y se ve lo que sobra.
  { mueve: { id: 'm', clave: 'tl', nombre: 'Lado', unidad: 'cm', min: D.MIN, max: D.MAX, paso: 1, marcas: [[2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10'], [12, '12']], lee: S => `A lo largo ${entran(S.tl, 18)}. A lo alto ${entran(S.tl, 12)}.`, sigue: S => ({ so: 1, nt: 99, rPr: 1, tl: Math.round(S.tl) }), misiones: [{ preg: 'Elige un lado que llene toda la cartulina sin que sobre nada.', logro: S => 18 % S.tl === 0 && 12 % S.tl === 0, dice: '~justo', pista: 'Tiene que entrar un número exacto de veces en 18 y también en 12.' }], deja: { tl: 6, so: 1, nt: 99 } } },
  { d: ['b0', 'b1', 'b1b', 'b2', 'b2b', 'b2c', 'b3', 'b4', 'b5', 'bq'] },
  { id: 's', preg: dice('bq'), ok: 'tira', ops: [['mitad', 'Porque 6 es la mitad de 12'], ['tira', 'Porque no entraría en la tira'], ['div', 'Porque 6 divide a 18 y a 12'], NO], va: { tira: 'stira', mitad: 'smitad', div: 'sdiv', ns: 'sns' } },
  { d: ['c1', 'c2', 'c3'] }, { btn: 'Probar con otra cartulina' }, { d: ['d1', 'd2', 'dq'] },
  { id: 't', preg: dice('dq'), ok: '4', ops: [['8', '8 cm'], ['4', '4 cm'], ['2', '2 cm'], NO], va: { 4: 't4', 8: 't8', 2: 't2', ns: 'tns' } },
  { d: ['e1', 'e2', 'e4', 'e3', 'e5', 'e6', 'e7', '~otra'] },
  // Y ahora los quita él: cada toque se lleva el cuadrado más grande que entra.
  { corta: { id: 'c', clave: 'ct', con: [], hasta: TRES.cuadrados.length, dura: 1.3, preg: 'Quita el cuadrado más grande, hasta que no quede nada.', btn: 'Quitar un cuadrado', todos: 'Quitar todos', lee: n => (n === 0 ? `La cartulina mide ${cm(TRES.quedan[0])}.` : n < TRES.cuadrados.length ? `Quitaste uno de ${TRES.cuadrados[n - 1][2]} cm. Queda un pedazo de ${cm(TRES.quedan[n])}.` : `El último mide ${TRES.mcd} cm, y no queda nada.`), dijo: `quitaste cuadrados de ${TRES.cuadrados.map(q => q[2]).join(', ')} cm, y el último dice el MCD` } },
  { d: ['~sale'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: ¿por qué puedes quitar el cuadrado grande y mirar solo lo que sobra?', luego: 'Luma lo diría así: «Porque la tarjeta entra exacto en ese cuadrado: seguro se llena. Entonces ninguna tarjeta pasa a medias, y lo que sobra también tiene que llenarse con tarjetas enteras. Basta con encontrar la que llena lo que sobra».' },
];
const INICIA = ['a2', 'b0', 'c1', 'd1'];
const CASA = { titulo: 'Pruébalo con una hoja', pasos: ['Corta una hoja para que mida 20 cm por 8 cm.', 'Antes de doblarla, apuesta: ¿cuánto medirá el cuadrado más grande que la llena sin que sobre nada?', 'Dobla el cuadrado más grande que entra, córtalo y repite con lo que sobra. Mide el último.'] };
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['El lado que no deja sobras', 'divide a los dos: entra exacto en el largo y en el alto'], ['Por qué se puede quitar el cuadrado', 'se llena seguro, y ninguna tarjeta pasa a medias a lo que sobra'], ['18 cm por 12 cm', '18 − 12 = 6, y el 6 llena la tira: MCD(18, 12) = 6'], ['20 cm por 12 cm', '20 − 12 = 8 y 12 − 8 = 4: MCD(20, 12) = 4'], ['La que quitaste tú', `15 − 9 = 6 y 9 − 6 = 3: MCD(15, 9) = ${TRES.mcd}`], ['Por qué no hay una más grande', 'no cabe en el último pedazo']], vale: 'Vale para dos medidas enteras, en la misma unidad.' };
async function mundos(T3, op, root) { return { escritorio: root.MundoEscritorio.abrir(T3, api, root.Lugar3D), salon: await root.MundoPizarra.abrir(T3, api, op) }; }
const api = { id: 'cuadrado', unidad: 'aritmetica.mcd-y-mcm', titulo: 'El cuadrado más grande que entra justo', nombre: 'Luma', tema: 'Máximo común divisor', quien: 'luma', partes: ['La cartulina', 'Quitar cuadrados', 'Por qué el 6', 'Te toca'], enunciado: 'Luma hará tarjetas cuadradas, todas iguales, con una cartulina de <b>18 cm por 12 cm</b>, sin que sobre nada. ¿Cuánto mide <b>el lado más grande</b> que puede usar?', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, inicio, D, mundos, conVoz: 0, pasea: 1, respaldo: 'cuadrado' };
return api;
});

};
G["herramientas/teoria-mundos/mundo-escritorio.js"] = function (window, self, document, module, globalThis, requestAnimationFrame, setTimeout, matchMedia, Audio) {
/* El escritorio de Luma, donde ella es del tamaño de un borrador: diez centímetros de verdad son un metro. La cartulina está sobre un tapete de corte, con una regla por lado.
   La cartulina se mide en centímetros: u a la derecha y v hacia el fondo, desde su esquina de abajo a la izquierda. Las tres cartulinas entran deslizándose y quedan en el mismo sitio (S.hx).
   Todo sale del estado: tl y nt, el lado de las tarjetas de prueba y cuántas van; n6 y nb, las tarjetas buenas; ct, cuántos cuadrados ya quitó el alumno de la tercera. */
(function (root, fabrica) { root.MundoEscritorio = fabrica(); if (typeof module === 'object' && module.exports) module.exports = root.MundoEscritorio; })(typeof window !== 'undefined' ? window : globalThis, function () {
'use strict';
// e: el cuadrado que se quita · o: la tarjeta que llena · n: la tira de 8 · v: lo que sobra · i: cuando no sobra nada.
const C3 = { e: '#2aa6e0', o: '#ff9d2b', n: '#9a7be8', v: '#e0382a', i: '#3fbf74' }, TX = { t: '#2d2340', e: '#0f6690', o: '#a95300', n: '#5141a8', v: '#9c1f19', i: '#1d7a45', g: '#5f5670' };
const C = .1, X0 = -.95, Z0 = .62, YP = .016, PASA = 4.2, PI = Math.PI;      // C: metros por centímetro · X0, Z0: la esquina de la cartulina · YP: su grosor · PASA: cuánto corre al cambiar
function abrir(K, L, Lu) {
  const T = K.T, esc = new T.Scene(), M = K.pos, lim = K.lim, su = K.suave, caja = K.caja, palo = K.palo, bola = K.bola, LG = Lu.abrir(K), D = L.D, x = u => X0 + u * C, z = v => Z0 - v * C;
  const liso = o => ({ mat: new T.MeshBasicMaterial(Object.assign({ vertexColors: true, fog: false }, o)), sombra: false, recibe: false }); K.semilla(57); esc.fog = K.niebla('#e9d9c2', 16, 60);

  // ---------- El cuarto: la pared, la ventana y el tablero con tarjetas colgadas ----------
  const A = [[caja(40, 16, .3), M(0, 6, -6.2), '#e7cfae', [-1, 9, .18]], [caja(6.4, 5.2, .2), M(-3.4, 4.4, -6.02), '#b98a5f'], [caja(5.8, 4.6, .22), M(-3.4, 4.4, -6), '#a9d3ea'], [caja(.16, 4.6, .3), M(-3.4, 4.4, -5.96), '#c99a6c'], [caja(5.8, .16, .3), M(-3.4, 4.5, -5.96), '#c99a6c'], [caja(6.8, .24, .7), M(-3.4, 1.72, -5.8), '#c99a6c']];
  for (const [a, b, r, c] of [[-5, 2.5, .9, '#7fae74'], [-4.1, 2.35, .75, '#6c9c66'], [-2.3, 2.6, .95, '#86b57a'], [-1.3, 2.3, .7, '#6c9c66']]) A.push([bola(r, 12), M(a, b + .2, -5.9, [0, 0, 0], [1, .8, .1]), c]); A.push([bola(.34, 18), M(-1.7, 5.9, -5.92, [0, 0, 0], [1, 1, .1]), '#fff6d8']);
  const cor = LG.cordel([.7, 4.9, -5.9], [7.6, 5.0, -5.9], .5, {}); esc.add(cor.g); for (let i = 0; i < 6; i++) { const p = cor.en((i + .5) / 6), c = ['#f6b36a', '#8fcfe8', '#c9b6f2', '#9fdcb2', '#f3a6a0', '#f7dd8b'][i]; A.push([caja(.78, .78, .03), M(p[0], p[1] - .46, p[2] + .05, [0, 0, .05 * Math.sin(i * 2)]), c], [caja(.5, .05, .04), M(p[0], p[1] - .36, p[2] + .06), '#ffffff'], [caja(.36, .05, .04), M(p[0] - .05, p[1] - .5, p[2] + .06), '#ffffff'], [caja(.09, .2, .06), M(p[0], p[1] - .06, p[2] + .07), '#a3724a']); }
  // La mesa y lo que hay encima, del tamaño que de verdad tiene.
  const mesa = LG.plano(15, 8.4, LG.madera('#c79667', 7, [1, 1])); mesa.rotation.x = -PI / 2; mesa.position.set(.6, -.035, -1.6); esc.add(mesa); A.push([caja(15, 5, .2), M(.6, -2.54, 2.6), '#a87850', [-5, 0, .4]]);
  const tap = LG.plano(4.7, 2.75, LG.pinta(1024, 600, (q, w, h) => { q.fillStyle = '#2b5a63'; q.fillRect(0, 0, w, h); const c = w / 47; for (let i = 0; i <= 47; i++) { q.globalAlpha = i % 5 ? .13 : .3; q.fillStyle = '#d8f3ee'; q.fillRect(i * c, 0, i % 5 ? 1.2 : 2, h); if (i * c <= h) q.fillRect(0, h - i * c, w, i % 5 ? 1.2 : 2); } q.globalAlpha = .5; q.strokeStyle = '#d8f3ee'; q.lineWidth = 5; q.strokeRect(9, 9, w - 18, h - 18); })); tap.rotation.x = -PI / 2; tap.position.set(.42, -.018, .1); esc.add(tap); A.push([caja(4.74, .03, 2.79), M(.42, -.036, .1), '#1f444b']);
  // Un lapicero con sus lápices, libros, una cinta y un borrador.
  const LX = -3.5, LZ = -2.5; A.push([palo(.42, .95, 26), M(LX, .44, LZ), '#d9694f', [0, .9, .2]], [new T.TorusGeometry(.42, .035, 8, 30), M(LX, .92, LZ, [PI / 2, 0, 0]), '#b94f3a']); for (const [a, b, h, c, q] of [[-.16, .1, 1.7, '#f4c24a', .1], [.12, .14, 1.55, '#4f9fd0', -.12], [.02, -.15, 1.85, '#6fb27e', .03], [.2, -.06, 1.45, '#b58be0', -.2]]) A.push([palo(.062, h, 6), M(LX + a + q * -.5, h / 2 + .1, LZ + b, [0, 0, q]), c], [cono0(K, .062, .17), M(LX + a + q * -.5 - Math.sin(q) * (h / 2 + .08), h / 2 + .1 + Math.cos(q) * (h / 2 + .08), LZ + b, [0, 0, q]), '#f2dcb8']);
  [[3.3, .34, 2.3, 1.6, '#3f7f8c', .05], [3.2, .3, 2.1, 1.5, '#d9694f', -.06], [3.35, .26, 1.9, 1.4, '#e7b54a', .1]].reduce((y, [a, h, w, d, c, g]) => { A.push([caja(w, h, d), M(a, y + h / 2, -2.9, [0, g, 0]), c], [caja(w - .12, h - .1, .04), M(a + Math.sin(g) * d / 2, y + h / 2, -2.9 + Math.cos(g) * d / 2, [0, g, 0]), '#f6ecd8']); return y + h; }, 0);
  A.push([new T.TorusGeometry(.3, .11, 12, 34), M(-3.05, .1, -.7, [PI / 2, 0, 0], [1, 1, 1.5]), '#e8d9a8'], [new T.TorusGeometry(.22, .03, 8, 30), M(-3.05, .1, -.7, [PI / 2, 0, 0], [1, 1, 4]), '#b98a5f'], [caja(.5, .17, .26), M(3.4, .07, .2, [0, .35, 0]), '#f4f0ea'], [caja(.27, .172, .264), M(3.3, .071, .24, [0, .35, 0]), '#4f78c0']);
  // Las tijeras, abiertas, a un lado del tapete.
  for (const s of [-1, 1]) A.push([caja(.07, .025, .95), M(3.25 + s * .11, .02 + s * .012, -1.1, [0, s * .2, 0]), '#cfd6dc'], [new T.TorusGeometry(.15, .04, 8, 24), M(3.25 - s * .2, .03, -.45, [PI / 2, 0, 0]), '#d9694f']); esc.add(K.malla(A));
  function cono0(k, r, h) { return k.cono(r, h, 6); }
  /** Una regla de madera con sus centímetros; `pie` es la de parada, con las marcas del lado de la cartulina. */
  function regla(n, pie) { const w = (n + 1) * C, P = 64, l = P * (n + 1), m = LG.plano(pie ? .2 : w, pie ? w : .2, LG.pinta(pie ? 128 : l, pie ? l : 128, (q, a, b) => { q.fillStyle = '#f0c877'; q.fillRect(0, 0, a, b); q.fillStyle = '#5a3a1e'; for (let i = 0; i <= n * 2; i++) { const g = i % 2 ? 22 : i % 10 ? 34 : 48, p = 32 + i * 32; pie ? q.fillRect(a - g, b - p - 1.5, g, 3) : q.fillRect(p - 1.5, 0, 3, g); } q.textAlign = 'center'; q.textBaseline = 'middle'; for (let i = 0; i <= n; i++) { q.font = `700 ${i > 9 ? 37 : 44}px "Archivo",system-ui,sans-serif`; pie ? q.fillText(String(i), 42, b - 32 - i * P) : q.fillText(String(i), 32 + i * P, 86); } })); m.rotation.x = -PI / 2; return m; }
  const rH = regla(22, 0); rH.position.set(x(11), .03, Z0 + .135); esc.add(rH); const rV = regla(13, 1); rV.position.set(X0 - .135, .03, z(6.5)); esc.add(rV); esc.add(K.malla([[caja(23 * C, .028, .2), M(x(11), .013, Z0 + .135), '#c99a50'], [caja(.2, .028, 14 * C), M(X0 - .135, .013, z(6.5)), '#c99a50']]));

  // ---------- Las cartulinas ----------
  const papel = LG.pinta(256, 256, (q, w, h) => { q.fillStyle = '#fff3d6'; q.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { q.globalAlpha = .09; q.fillStyle = K.azar() < .5 ? '#ffffff' : '#c9a86a'; q.fillRect(K.azar() * w, K.azar() * h, 1 + K.azar() * 5, 1); } q.globalAlpha = 1; }), hojas = [[18, 12], [20, 12], [D.TRES.a, D.TRES.b]].map(([a, b], i) => { const g = new T.Group(); esc.add(g); if (i < 2) { const m = new T.Mesh(caja(a * C, YP, b * C), new T.MeshLambertMaterial({ map: papel, color: '#ffffff' })); m.position.set(x(a / 2), YP / 2 - .01, z(b / 2)); m.castShadow = m.receiveShadow = true; g.add(m); } return g; });
  /** Un rectángulo pintado encima de la cartulina: [u, v, ancho, alto], que se puede mover. */
  function manto(c, g, y = .012) { const m = new T.Mesh(caja(1, .004, 1), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .4, depthWrite: false, fog: false })); m.geometry.translate(.5, 0, -.5); m.renderOrder = 2; g.add(m); return { m, pon([u, v, a, b], k, o = .4) { m.visible = k > .01 && a * b > .001; if (!m.visible) return; m.position.set(x(u), YP + y, z(v)); m.scale.set(Math.max(.001, a * C), 1, Math.max(.001, b * C)); m.material.opacity = o * k; } }; }
  /** Un marco: cuatro listones finos que dicen hasta dónde llega. */
  function marco(c, g, gr = .022, y = .02) { const l = Array.from({ length: 4 }, () => { const m = new T.Mesh(caja(1, .018, 1), new T.MeshBasicMaterial({ color: c, fog: false })); g.add(m); return m; }); return { pon([u, v, a, b], k) { const w = k > .01; l.forEach((m, i) => { m.visible = w; if (!w) return; const h = i < 2, t = su(lim(k * 4 - i, 0, 1)), La = (h ? a : b) * C, p = [[u + a / 2 * t, v], [u + a - a / 2 * t, v + b], [u, v + b - b / 2 * t], [u + a, v + b / 2 * t]][i]; m.visible = t > .01; m.position.set(x(p[0]), YP + y, z(p[1])); m.scale.set(h ? La * t + gr : gr, 1, h ? gr : La * t + gr); }); } }; }
  const GT = K.junta([[caja(.965, .02, .965), M(0, 0, 0), '#ffffff'], [caja(.84, .004, .84), M(0, .0115, 0), '#f1f1f1'], [caja(.5, .003, .06), M(-.08, .014, -.2), '#b5b5b5'], [caja(.62, .003, .05), M(-.02, .014, 0), '#cfcfcf'], [caja(.4, .003, .05), M(-.13, .014, .16), '#cfcfcf']]), O = new T.Object3D(), col = new T.Color();
  /** Tarjetas iguales: cada una baja del aire y cae en su sitio. `lista` da las esquinas [u, v]; `n`, cuántas ya cayeron. */
  function tarjetas(max, g) { const m = new T.InstancedMesh(GT, new T.MeshLambertMaterial({ vertexColors: true }), max); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; for (let i = 0; i < max; i++) m.setColorAt(i, col.set('#ffffff')); g.add(m); return (lista, lado, n, c, y = .012) => { m.visible = n > .01; if (!m.visible) return; col.set(c); for (let i = 0; i < max; i++) { const q = lista[i], f = q ? lim(n - i, 0, 1) : 0; if (f <= 0) { O.scale.setScalar(1e-5); O.position.set(0, -5, 0); } else { const w = su(f), b = 1 - w; O.position.set(x(q[0] + lado / 2), YP + y + .55 * b, z(q[1] + lado / 2) + .25 * b); O.rotation.set(.5 * b, .7 * b * (i % 2 ? 1 : -1), 0); const k = lado * C * Math.min(1, f * 3); O.scale.set(k, 1, k); } O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, col); } m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }; }
  const [h1, h2, h3] = hojas, llena = (a, b, l) => { const o = []; for (let i = 0; i < Math.floor(a / l + 1e-9); i++) for (let j = 0; j < Math.floor(b / l + 1e-9); j++) o.push([i * l, j * l]); return o; };
  // La primera: 18 por 12.
  const tP = tarjetas(60, h1), t6 = tarjetas(6, h1), sD = manto(C3.v, h1), sA = manto(C3.v, h1), q12 = marco(C3.e, h1), f12 = manto(C3.e, h1), ti = marco(C3.o, h1), fti = manto(C3.o, h1), filo = manto('#ffffff', h1, .03), gri = Array.from({ length: 6 }, () => manto('#ffffff', h1, .016)), gd = manto(C3.v, h1, .06), gdM = marco(C3.v, h1, .022, .07);
  // La segunda: 20 por 12.
  const t4 = tarjetas(15, h2), p12 = marco(C3.e, h2), g12 = manto(C3.e, h2), p8 = marco(C3.n, h2), g8 = manto(C3.n, h2), p4 = marco(C3.o, h2), g4 = manto(C3.o, h2), luz = marco('#ffe27a', h2, .05, .05);
  // La tercera se hace por pedazos: los que el alumno va quitando.
  const TR = D.TRES, tonos = [C3.e, C3.n, C3.o, C3.o], peds = TR.cuadrados.map(([u, v, l], i) => { const g = new T.Group(), m = new T.Mesh(caja(l * C, YP, l * C), new T.MeshLambertMaterial({ map: papel })); m.castShadow = m.receiveShadow = true; const b = new T.Mesh(caja(l * C - .05, .004, l * C - .05), new T.MeshBasicMaterial({ color: tonos[i], transparent: true, opacity: 0, fog: false })); b.position.y = YP / 2 + .004; g.add(m, b); h3.add(g); return { g, b, u, v, l }; }), mar3 = TR.cuadrados.map((q, i) => marco(tonos[i], h3));

  // ---------- Letreros ----------
  const letras = new T.Group(), hechos = {}; esc.add(letras); const rot = (l, op = {}) => { const k = JSON.stringify([l, op]); return hechos[k] || (hechos[k] = (() => { const s = K.letrero(l, Object.assign({ borde: K.COLOR.tinta, px: .9 }, op)); letras.add(s); return s; })()); }, arriba = { ancla: [.5, 0] }, abajo = { ancla: [.5, 1] }, der = { ancla: [0, .5] }, izq = { ancla: [1, .5] }, gris = t => [t, TX.g, 400], uno = (t, k, op) => rot([[t, TX[k] || TX.t]], Object.assign(C3[k] ? { borde: C3[k] } : {}, op));
  let alta = false; const hem = new T.HemisphereLight('#fff6e8', '#b08a68', 1.9), sol = new T.DirectionalLight('#fff0d2', 2.3); sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); sol.shadow.bias = -.0004; sol.shadow.normalBias = .008; esc.add(hem, sol, sol.target);
  const prueba = S => { const l = Math.max(1, Math.round(S.tl)), a = Math.floor(18 / l), b = Math.floor(12 / l); return { l, a, b, sa: 18 - a * l, sb: 12 - b * l, n: a * b }; }, mez = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
  const W = {
    nombre: 'escritorio', delante: 1, letra: 1.12, escena: esc, sol, foco: 2.2, dirSol: [-.55, .8, .35], letras, apoyo: 'disco', sitios: [], luces: { sol: [.92, .84, .7], cielo: [.72, .68, .64], piso: [.5, .42, .34], borde: [.6, .54, .46], dir: [-.55, .8, .35] }, C3,
    tomas: ['cuarto', 'hoja', 'tira', 'dos', 'tres', 'dibujo'],
    gira(a) { alta = a; },
    mueve(S) {
      hojas.forEach((g, i) => { const d = i - S.hx; g.position.x = d * PASA; g.visible = Math.abs(d) < .98; });
      // La primera.
      const p = prueba(S), lis = llena(18, 12, p.l), todo = S.nt >= p.n - .01, justo = p.sa + p.sb === 0; tP(lis, p.l, Math.min(S.nt, 60), todo && justo && S.nt > 90 ? C3.i : '#9ad4f2'); const so = S.so; sD.pon([p.a * p.l, 0, p.sa, 12], so, .62); sA.pon([0, p.b * p.l, p.a * p.l, p.sb], so, .62);
      q12.pon([0, 0, 12, 12], S.q1); f12.pon([0, 0, 12, 12], S.f1, .3); ti.pon([12, 0, 6, 12], S.ti); fti.pon([12, 0, 6, 12], S.ft, .34); filo.pon([11.85, 0, .3, 12], S.fi, .95); gri.forEach((m, i) => m.pon(i < 3 ? [3 * (i + 1) - .07, 0, .14, 12] : [0, 3 * (i - 2) - .07, 12, .14], lim(S.gr * 6 - i, 0, 1), .9)); t6(D.SEIS, 6, S.n6, '#ffc98a'); gd.pon([S.gu, 0, S.gl, S.gl], S.gd, .5); gdM.pon([S.gu, 0, S.gl, S.gl], S.gd > .3 ? 1 : 0);
      // La segunda.
      p12.pon([0, 0, 12, 12], S.p1); g12.pon([0, 0, 12, 12], S.p1, .3); p8.pon([12, 4, 8, 8], S.p8); g8.pon([12, 4, 8, 8], S.p8, .32); p4.pon([12, 0, 8, 4], S.p4); g4.pon([12, 0, 8, 4], S.p4, .34); t4(D.CUATRO, 4, S.nb, '#ffc98a'); const LU = [[0, 0, 20, 12], [0, 0, 20, 12], [12, 0, 8, 12], [12, 0, 8, 4]], li = lim(S.lz, 0, 3), i0 = Math.min(2, Math.floor(li)); luz.pon(mez(LU[i0], LU[i0 + 1], su(li - i0)), lim(li, 0, 1));
      // La tercera: lo que se quita sube y se va al fondo, a una ruma.
      peds.forEach((q, i) => { const k = lim(S.ct - i, 0, 1), w = su(k), s = Math.sin(PI * w); q.g.position.set(x(q.u + q.l / 2) + ((alta ? .5 : 1.2) + i * .05 - x(q.u + q.l / 2)) * w, YP / 2 - .01 + .75 * s + .05 * i * w, z(q.v + q.l / 2) + (-.72 - z(q.v + q.l / 2)) * w); q.g.rotation.set(0, .5 * s + .12 * i * w, 0); q.g.scale.setScalar(1 - .25 * w); q.b.material.opacity = .45 * lim(S.ct - i + .999, 0, 1) * (S.hx > 1.5 ? 1 : 0); }); mar3.forEach((m, i) => { const [u, v, l] = TR.cuadrados[i]; m.pon([u, v, l, l], S.hx > 1.9 && S.ct >= i - .01 && S.ct < i + .02 ? 1 : 0); });
      // Lo que se lee ahora.
      const r = this.rot = [], pon = (s, v, q) => { if (v > .02) r.push([s, Math.min(1, v), q]); }, P = (u, v, h = .05) => [x(u), h, z(v)], iz = X0 - .27, an = (u, v = 12) => (alta ? [x(u), .05, z(v + .5)] : [x(u), .03, Z0 + .27]), AN = alta ? arriba : abajo, al = (v = 2.6) => (alta ? [X0 + .04, .05, z(v)] : [iz, .05, z(6)]); // en celular Luma va debajo de la cartulina: las medidas del largo suben al otro borde, y la luz no las cruza
      
      pon(uno('18 cm', 't', AN), S.r18, an(9)); pon(uno('12 cm', 't', alta ? der : izq), S.r12, al()); pon(rot([['¿cuánto el lado?', TX.o]], Object.assign({ borde: C3.o }, arriba)), S.rDu, P(9, 6.4));
      pon(uno('lado: 4 cm', 'e', AN), S.rL4, an(2.6)); pon(uno('3 justas', 'e', alta ? der : izq), S.r3j, al()); pon(uno('sobran 2 cm', 'v', AN), S.rS2, an(16.6));
      if (S.rPr > .5) { const tx = justo ? [['no sobra nada', TX.i]] : [[`sobran ${[p.sa, p.sb].filter(q => q).join(' y ')} cm`, TX.v]]; pon(rot([[`lado: ${p.l} cm`, TX.e], ...tx], Object.assign({ borde: justo ? C3.i : C3.v }, arriba)), 1, P(9, 12.3)); }
      pon(uno('12 cm', 'e', AN), S.rE12, an(6)); pon(rot([['se llena seguro', TX.e]], Object.assign({ borde: C3.e }, arriba)), S.rSe, P(6, 5.2)); pon(uno('6 cm', 'o', AN), S.rE6, an(15)); pon(uno('18 − 12 = 6', 'o', arriba), S.rR1, P(alta ? 6 : 15, 12.3)); pon(rot([['ninguna pasa a medias']], arriba), S.rMe, P(9, 12.3)); pon(rot([['también se llena', TX.o]], Object.assign({ borde: C3.o }, arriba)), S.rTi, P(alta ? 13 : 15, 12.3));
      pon(uno('3 × 6 = 18', 'o', AN), S.r36, an(9)); pon(uno('2 × 6 = 12', 'o', alta ? der : izq), S.r26, al()); pon(uno(`${String(S.gl).replace('.', ',')} cm: no entra`, 'v', arriba), S.rNo, P(S.gu + S.gl / 2, S.gl + .2)); pon(rot([['¿y una más grande?', TX.o]], Object.assign({ borde: C3.o }, arriba)), S.rBq, P(9, 12.3)); pon(uno('MCD(18, 12) = 6', 'o', arriba), S.rM1, P(9, 12.3));
      const h = S.hx > .9 && S.hx < 1.1; if (h) { pon(uno('20 cm', 't', AN), S.r20, an(10)); pon(uno('12 cm', 't', alta ? der : izq), S.r12b, al()); pon(uno('12 cm', 'e', AN), S.rB12, an(6)); pon(uno('8 cm', 'n', AN), S.rB8, an(16)); pon(uno('12 cm de alto', 'n', alta ? arriba : der), S.rAl, alta ? P(16, 5) : P(20.4, 6)); pon(uno('12 − 8 = 4', 'o', arriba), S.rR2, P(alta ? 14.5 : 16, 12.3)); pon(uno('5 × 4 = 20', 'o', AN), S.r54, an(10)); pon(uno('3 × 4 = 12', 'o', alta ? der : izq), S.r34, al()); pon(uno('MCD(20, 12) = 4', 'o', arriba), S.rM2, P(10, 12.3)); pon(rot([['entra exacto en todo…']], arriba), S.rE1, P(9, 12.3)); pon(rot([['…y en lo que sobra', TX.o]], Object.assign({ borde: C3.o }, arriba)), S.rE2, P(alta ? 12 : 15, 12.3)); }
      if (S.hx > 1.9) { const [u, v, l] = TR.cuadrados[Math.min(3, Math.floor(S.ct + .01))]; if (S.ct < 3.99) { pon(uno(`${l} cm`, 't', arriba), S.rC3, P(u + l / 2, v + l / 2, .06)); pon(uno('15 cm', 't', AN), S.rC3 * (S.ct < .5), an(7.5, 9)); pon(uno('9 cm', 't', alta ? der : izq), S.rC3 * (S.ct < .5), alta ? P(.3, 2) : [iz, .05, z(4.5)]); } pon(uno('MCD(15, 9) = 3', 'o', arriba), S.rM3, P(7.5, 5)); }
    },
    punto(m, S) { const P = (u, v, h = .05) => [x(u), h, z(v)], q = prueba(S); return { llega: [1.45, .4, -.2], papel: P(14, 3), lado4: P(2, .1), columna: P(2, 11.2), fila: P(14.4, 1.6), sobra: P(17, 9), largo: P(17.6, .1), alto: P(.15, 11.6), largoM: P(9, -.2), altoM: P(.1, 9), q12: P(6, 9.6), lado12: P(11.6, .2), esq12: P(.4, 11.6), tira: P(15, 9.4), anchoT: P(15, .2), filo: P(12, 7), tarj: P(15, 2.2), tarj2: P(15, 8.2), otras: P(3, 8), grande: P(S.gu + S.gl * .8, 2), tira8: P(16, 9), lado20: P(19.6, .1), alto8: P(19.8, 11.5), q8: P(16, 10.6), resto: P(16, 2), ult1: P(14, 2), ult2: P(18, 2), todo: P(3, 10.5), pila: [alta ? .6 : 1.3, .12, -.6], centro: P(9, 6), prueba: P(q.l / 2, q.l / 2) }[m] || P(9, 6); },
    /** La cartulina entera es lo que no se tapa: Luma se pone a un lado, encima o delante de ella. */
    bulto(q, S) { const P = (u, v) => [x(u), .05, z(v)]; if (q === 'pila') return { c: [alta ? .55 : 1.25, .1, -.72], r: .42, h: .2, piso: 0 }; if (q === 'llega') return { c: this.punto(q, S), r: .02, piso: 0 }; const a = S.hx > .5 && S.hx < 1.5 ? 20 : S.hx > 1.5 ? 15 : 18, b = S.hx > 1.5 ? 9 : 12; if (/^(papel|largo|alto|centro|todo|columna|fila|q12|tira|tira8|resto|lado4)$/.test(q)) return { c: P(a / 2, b / 2), r: a * C / 2 + .05, h: b * C * .5, piso: 0 }; return { c: this.punto(q, S), r: .1, h: .1, piso: 0 }; },
    toma(q, S, alta) { const a = alta ? 54 : 50; return {
      cuarto: { c: [-.1, .8, -2], w: alta ? 5.4 : 7.6, h: alta ? 4.4 : 3.9, gir: 0, alz: 15, fov: 32, al: 1 }, hoja: { c: [x(alta ? 9 : 9.5), .05, z(alta ? 5.6 : 5.7)], w: alta ? 2.36 : 2.9, h: alta ? 2.1 : 1.72, gir: 0, alz: a, fov: 32, al: 1 }, tira: { c: [x(alta ? 10.5 : 11.3), .05, z(5.6)], w: alta ? 1.9 : 2.4, h: alta ? 1.9 : 1.46, gir: 0, alz: a, fov: 32, al: 1 }, dos: { c: [x(alta ? 10 : 10.5), .05, z(alta ? 5.6 : 5.7)], w: alta ? 2.5 : 2.9, h: alta ? 2.1 : 1.72, gir: 0, alz: a, fov: 32, al: 1 },
      tres: { c: [x(alta ? 6 : 6.5), .1, z(6)], w: alta ? 2.5 : 3, h: alta ? 2.2 : 1.75, gir: 0, alz: a - 4, fov: 32, al: 1 }, dibujo: { c: [x(10), .03, z(6)], w: 2.1, h: 1.3, gir: 0, alz: 84, fov: 26 },
    }[q]; },
    lineas() { const l = [], R = (t, g, u, v, a, b) => l.push({ t, g, p: [[u, v], [u + a, v], [u + a, v + b], [u, v + b], [u, v]].map(([p, q]) => [x(p), 0, z(q)]) }); R('t', 1.6, 0, 0, 20, 12); R('e', 1.3, .3, .3, 11.4, 11.4); R('n', 1.3, 12.3, 4.3, 7.4, 7.4); R('o', 1.3, 12.3, .3, 3.5, 3.4); R('o', 1.3, 16.2, .3, 3.5, 3.4); return l; },
    clave: () => 'fija',
  };
  return W;
}
return { abrir, C3, TX, C };
});

};
})(window.MundosApp || (window.MundosApp = {}));
