/* Lo que se repite de un lugar a otro: palabras pintadas, telas y maderas con su textura, casas, cerros y guirnaldas de focos y banderines.
   Recibe el taller (taller3d.js) y no sabe de lecciones.   Lugar3D.abrir(K) → { cartel, pinta, madera, estera, papel, casa, cerro, cordel, plano } */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Lugar3D = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PI = Math.PI, lim = (x, a, b) => Math.max(a, Math.min(b, x));
function abrir(K) {
  const T = K.T, M = K.pos, caja = K.caja, palo = K.palo;
  /** Una textura dibujada a mano: `dibuja(x, ancho, alto)`. */
  function pinta(w, h, dibuja, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; dibuja(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = 1000; t.repeat.set(...rep); } return t; }
  /** Una palabra pintada en una cosa, no un letrero: se achica con ella. */
  function cartel(t, alto, color, fondo) { let ancho = 1; const f = '700 96px "Archivo",system-ui,sans-serif', c = document.createElement('canvas'), x = c.getContext('2d'); x.font = f; ancho = Math.ceil(x.measureText(t).width + 40); c.width = ancho; c.height = 124; if (fondo) { x.fillStyle = fondo; x.fillRect(0, 0, ancho, 124); } x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(t, ancho / 2, 66); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(alto * ancho / 124, alto), new T.MeshLambertMaterial({ map: tx, transparent: !fondo, depthWrite: !!fondo })); }
  const tono = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
  /** Tablas con su veta. `n`: cuántas tablas a lo ancho. */
  const madera = (c, n = 5, rep) => pinta(512, 512, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const y0 = i * h / n; x.fillStyle = tono(c, .93 + .12 * K.azar()); x.fillRect(0, y0, w, h / n); for (let k = 0; k < 16; k++) { const y = y0 + K.azar() * h / n, a = 1.5 + 4 * K.azar(), q = K.azar() * 6; x.strokeStyle = tono(c, .8 + .28 * K.azar()); x.globalAlpha = .4; x.lineWidth = .8 + 1.4 * K.azar(); x.beginPath(); for (let s = 0; s <= w; s += 16) x.lineTo(s, y + a * Math.sin(s / 70 + q)); x.stroke(); } x.globalAlpha = .55; x.fillStyle = tono(c, .5); x.fillRect(0, y0, w, 2.5); x.globalAlpha = 1; } }, rep);
  /** Un tejido de paja: tiras cruzadas. */
  const estera = (c, n = 26) => pinta(512, 512, (x, w, h) => { const q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (i + j) % 2; x.fillStyle = tono(c, (v ? .98 : .84) + .1 * K.azar()); x.fillRect(i * q, j * q, q, q); x.strokeStyle = tono(c, .66); x.globalAlpha = .5; x.lineWidth = 1; for (let k = 1; k < 4; k++) { x.beginPath(); if (v) { x.moveTo(i * q, (j + k / 4) * q); x.lineTo((i + 1) * q, (j + k / 4) * q); } else { x.moveTo((i + k / 4) * q, j * q); x.lineTo((i + k / 4) * q, (j + 1) * q); } x.stroke(); } x.globalAlpha = 1; } });
  /** Papel de seda: más claro al centro, por donde pasa la luz, con sus fibras y sus arrugas. */
  const papel = () => pinta(256, 256, (x, w, h) => { const d = x.createRadialGradient(w / 2, h * .62, 4, w / 2, h * .62, w * .62); d.addColorStop(0, '#ffffff'); d.addColorStop(.45, '#f1f1f1'); d.addColorStop(1, '#bdbdbd'); x.fillStyle = d; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = K.azar() < .5 ? '#ffffff' : '#a2a2a2'; x.globalAlpha = .16; x.lineWidth = .7 + K.azar(); const a = K.azar() * w, b = K.azar() * h; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + K.azar(-20, 20), b + K.azar(-20, 20), a + K.azar(-46, 46), b + K.azar(-46, 46)); x.stroke(); } x.globalAlpha = 1; });
  /** Una pared con puertas y ventanas: [x, y, ancho, alto, tipo]. Mira hacia +z. */
  function casa(A, x, z, w, h, c, { d = 4, huecos, techo = '#7d6a62', zocalo, vidrio = '#57667c' } = {}) {
    A.push([caja(w, h, d), M(x, h / 2, z), c, [0, h, .2]], [caja(w + .3, .14, d + .5), M(x, h + .05, z), techo], [caja(w + .16, .1, d + .3), M(x, h - .07, z), tono(techo, .8)]); if (zocalo) A.push([caja(w + .04, .62, d + .04), M(x, .31, z), zocalo]);
    const l = huecos || (() => { const o = []; for (let f = 0; f < Math.floor(h / 2.5); f++) for (let i = 0; i < Math.floor(w / 1.7); i++) o.push([-w / 2 + 1 + i * 1.7, 1.45 + f * 2.5, .8, 1.05]); return o; })(), zf = z + d / 2;
    for (const [a, b, an, al, puerta] of l) { A.push([caja(an + .14, al + .14, .06), M(x + a, b, zf + .01), tono(c, .72)], [caja(an, al, .06), M(x + a, b, zf + .03), puerta || vidrio]); if (puerta) A.push([K.bola(.035, 8), M(x + a + an * .36, b, zf + .08), '#e2c27a']); else A.push([caja(.045, al, .03), M(x + a, b, zf + .07), '#efe6d6'], [caja(an, .045, .03), M(x + a, b, zf + .07), '#efe6d6'], [caja(an + .22, .07, .16), M(x + a, b - al / 2 - .07, zf + .06), tono(c, 1.1)]); }
  }
  const cerro = (z, h, c, n, k = 0) => { const s = new T.Shape(); s.moveTo(-120, -1); for (let i = 0; i <= n; i++) s.lineTo(-120 + i / n * 240, h * (.5 + .3 * Math.sin(i * 1.1 + z + k) + .2 * Math.sin(i * .47 + z * .3))); s.lineTo(120, -1); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.z = z; return m; };
  /** Un cordel que cuelga de a hasta b. `banderas`: colores de los banderines · `focos`: cuántos. Devuelve { g, luz(k) }. */
  function cordel(a, b, baja, { banderas, focos = 0, r = .008, alto = .2 } = {}) {
    const g = new T.Group(), en = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - baja * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u], cu = new T.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => K.v3(...en(i / 16)))); g.add(new T.Mesh(new T.TubeGeometry(cu, 40, r, 6), new T.MeshLambertMaterial({ color: '#4a4048' })));
    if (banderas) { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.floor(L / (alto * 1.15)), s = new T.Shape(); s.moveTo(-alto * .42, 0); s.lineTo(alto * .42, 0); s.lineTo(alto * .3, -alto * .55); s.lineTo(0, -alto); s.lineTo(-alto * .3, -alto * .55); const gs = new T.ShapeGeometry(s), l = [], an = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); for (let i = 0; i < n; i++) { const p = en((i + .5) / n); l.push([gs, M(...p, [.12 * Math.sin(i * 2.3), an, .05 * Math.sin(i * 1.7)]), banderas[i % banderas.length]]); } g.add(K.malla(l, { lado: 1 })); }
    let mt = null; if (focos) { const l = []; for (let i = 0; i < focos; i++) { const p = en((i + .5) / focos); l.push([K.bola(.042, 12), M(p[0], p[1] - .06, p[2]), '#ffffff']); } mt = new T.MeshBasicMaterial({ color: '#cbb98e', fog: false }); g.add(K.malla(l, { mat: mt, sombra: false, recibe: false })); }
    const f = new T.Color('#cbb98e'), p = new T.Color('#ffe7a6'); return { g, en, luz(k) { if (mt) mt.color.copy(f).lerp(p, lim(k, 0, 1)); } };
  }
  /** Una superficie con textura: la cara de arriba de una mesa, una estera, una cartulina. */
  const plano = (w, h, mapa, op = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial(Object.assign({ map: mapa }, op))); m.receiveShadow = true; return m; };
  return { cartel, pinta, madera, estera, papel, casa, cerro, cordel, plano, tono };
}
return { abrir, PI };
});
