/*
 * Pinta en SVG lo que dice nucleo/pizarra-viva.js (docs/pizarra-viva.md). No decide nada: recibe el estado y lo que se está haciendo ahora mismo.
 *   const v = PizarraVista.abrir(svg, def)      v.pinta(e)   e = lo que devuelve en(): { S, activa, u }      v.texto()  lo escrito, para quien no ve
 * Los colores son variables de la página: --t, --o, --e, --h, --i, --n y --m.
 */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./pizarra-viva.js') : root.PizarraViva); if (n) module.exports = api; else root.PizarraVista = api; })(typeof self !== 'undefined' ? self : this, function (P) {
'use strict';
const APAGADA = .1, NS = 'http://www.w3.org/2000/svg', r2 = x => Math.round(x * 100) / 100;
function abrir(svg, def) {
  const H = def.h, doc = svg.ownerDocument || document, nuevo = (t, a, en) => { const e = doc.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (en) en.appendChild(e); return e; };
  const camino = l => l.map(t => 'M' + t.map(p => `${r2(p[0])} ${r2(H - p[1])}`).join('L')).join('');
  svg.setAttribute('viewBox', `0 0 ${def.w} ${H}`); while (svg.firstChild) svg.removeChild(svg.firstChild);
  const id = 'borra' + Math.round(def.w * 7 + H), defs = nuevo('defs', {}, svg), ms = nuevo('mask', { id, maskUnits: 'userSpaceOnUse', x: -10, y: -10, width: def.w + 20, height: H + 20 }, defs); nuevo('rect', { x: -10, y: -10, width: def.w + 20, height: H + 20, fill: '#fff' }, ms); const mota = nuevo('path', { fill: 'none', stroke: '#000', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ms);
  const N = {}; for (const [k, p] of Object.entries(def.piezas)) {
    const g = nuevo('g', { display: 'none' }, svg), n = N[k] = { g, p, llave: '', ver: false, tapada: false };
    if (p.tipo === 'imagen') g.innerHTML = p.svg;
    else if (p.tipo === 'granos' && p.formas) n.l = Array.from({ length: p.n }, () => ({ g: nuevo('g', {}, g), t: '' })); // cada grano es un recorte, y cambia de forma según su tinta
    else if (p.tipo === 'granos') { n.l = Array.from({ length: p.n }, () => nuevo('rect', { rx: .5, stroke: 'var(--papel)', 'stroke-width': .3 }, g)); }
    else { const a = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, w = p.g || (p.alto || 7) * .135; if (p.halo) n.h = nuevo('path', Object.assign({ stroke: 'var(--papel)', 'stroke-width': r2(w + 1.8) }, a), g); n.d = {}; for (const c of new Set([p.tinta, ...(p.tintas || []).filter(Boolean)])) n.d[c] = nuevo('path', Object.assign({ stroke: `var(--${c})`, 'stroke-width': r2(w) }, a, p.velo ? { 'stroke-opacity': p.velo, 'stroke-linecap': 'butt' } : {}), g); }
  }
  const pon = (n, a) => { for (const k in a) n.setAttribute(k, a[k]); };
  function pinta(e) {
    const S = e.S, a = e.activa, borra = a && a.haz === 'borra' ? a : null, V = JSON.stringify(S.V);
    for (const k in N) {
      const n = N[k], p = n.p, u = S.u[k] || 0, ver = u > 0; if (ver !== n.ver) { n.ver = ver; if (ver) n.g.removeAttribute('display'); else n.g.setAttribute('display', 'none'); } const tapada = !!(borra && borra.que.includes(k)); if (tapada !== n.tapada) { n.tapada = tapada; if (tapada) n.g.setAttribute('mask', `url(#${id})`); else n.g.removeAttribute('mask'); } if (!ver) continue;
      const mueve = p.tipo === 'imagen' || p.tipo === 'granos' || typeof p.de === 'function' || typeof p.x === 'function' || typeof p.t === 'function', q = u + (mueve ? V : ''); if (q === n.llave) continue; n.llave = q;
      if (p.tipo === 'imagen') { const [x, y, g] = p.en(S.V); n.g.setAttribute('transform', `translate(${r2(x)} ${r2(H - y)}) rotate(${r2(-(g || 0))})`); }
      else if (p.tipo === 'granos' && p.formas) n.l.forEach((c, i) => { const f = Math.max(0, Math.min(1, u * p.n - i)), q = p.en(i, S.V), k = q ? f * (f < 1 ? 1.15 : 1) : 0, t = q && q[2] || p.tinta; if (t !== c.t) { c.t = t; c.g.innerHTML = p.formas[t]; } pon(c.g, { transform: q ? `translate(${r2(q[0])} ${r2(H - q[1])}) scale(${r2(k * (q[3] === undefined ? 1 : q[3]))} ${r2(k)})` : 'scale(0)' }); });
      else if (p.tipo === 'granos') n.l.forEach((c, i) => { const f = Math.max(0, Math.min(1, u * p.n - i)), [x, y, t] = p.en(i, S.V) || [0, 0], l = p.en(i, S.V) ? p.q * (f < 1 ? f * 1.15 : 1) : 0; pon(c, { x: r2(x - l / 2), y: r2(H - y - l / 2), width: r2(l), height: r2(l), fill: `var(--${t || p.tinta})` }); });
      else { const T = P.trazosDe(p, S.V), l = u < 1 ? P.hasta(T, a && a.a.que === k ? a.R : P.ruta(T), u) : T; for (const c in n.d) n.d[c].setAttribute('d', camino(p.tintas ? l.filter(q => (q.tinta || p.tinta) === c) : l)); if (n.h) n.h.setAttribute('d', camino(l)); }
    }
    if (borra) { mota.setAttribute('d', camino(P.hasta(borra.trazos, borra.R, e.u))); mota.setAttribute('stroke-width', borra.ancho * 1.3); }
  }
  let dicho = null; /** Lo que está escrito ahora, renglón por renglón. null si no cambió. */
  function texto(S) {
    const r = {}; for (const [k, p] of Object.entries(def.piezas)) { if (p.tipo !== 'texto' || !(S.u[k] >= 1)) continue; const c = P.cajaDe(def, k, S.V), t = typeof p.t === 'function' ? p.t(S.V) : p.t; let q = t; if (p.letras) { let i = -1; q = [...t].filter(x => (x !== ' ' && i++, i >= p.letras[0] && i < p.letras[1])).join(''); } const y = Math.round(p.x && typeof p.y === 'number' ? p.y : c[1]); (r[y] = r[y] || []).push([c[0], q.trim()]); }
    const l = Object.keys(r).map(Number).sort((x, y) => y - x).map(y => r[y].sort((a, b) => a[0] - b[0]).map(q => q[1]).join(' ')).join('. '); if (l === dicho) return null; return dicho = l;
  }
  let marco = ''; /** Qué parte de lo escrito llena la pizarra: [x0, y0, x1, y1]. Con la mano mágica es esto lo que se desplaza y se acerca. */
  let foco = {}; /** `luz`: de 0 a 1, cuánto le toca a cada pieza. Lo que quedó fuera de la zona se apaga, para que no compita ni se lea cortado en el borde. */
  function alumbra(l) { for (const k in N) { const o = N[k].ver && l && l[k] !== undefined ? Math.max(0, Math.round((APAGADA + (1 - APAGADA) * l[k]) * 50) / 50) : 1; if (foco[k] !== o) { foco[k] = o; if (o === 1) N[k].g.removeAttribute('opacity'); else N[k].g.setAttribute('opacity', o); } } }
  function encuadra(w, luz) { alumbra(luz); const v = `${r2(w[0])} ${r2(H - w[3])} ${r2(w[2] - w[0])} ${r2(w[3] - w[1])}`; if (v !== marco) { marco = v; svg.setAttribute('viewBox', v); } }
  svg.style.overflow = def.magia ? 'hidden' : ''; return { pinta, texto, encuadra, piezas: N };
}
return { abrir };
});
