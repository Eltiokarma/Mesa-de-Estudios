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
