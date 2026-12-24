/*
 * Pieza «trig-conica» (docs/teoria.md, sección 4): el plano de trig-plano, a una sola escala, con los objetos de las
 * cónicas dibujados encima de sus coordenadas: la estaca y la tiza de una jardinera, los clavos y el lápiz del
 * carpintero, el receptor y el plato de una antena, dos postes y una regla apoyada. La usa «Lugar geométrico y
 * cónicas» (trigonometria.conicas). Los objetos son dibujos de prueba (data-prueba): Gerson decide después cuáles
 * reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: cada curva sale de su ecuación con la misma escala en x y en y (la de trig-plano); el objeto
 * marca el punto del problema que representa (la estaca es el centro, el lápiz es P, el receptor es el foco).
 *
 * datos = todo lo de trig-plano, más
 *   objetos: [{ tipo: 'estaca' | 'tiza' | 'clavo' | 'lapiz' | 'receptor' | 'poste', x, y, desde, hasta }],
 *   bandas:  [{ puntos: [[x, y], …], desde, hasta }],      // el plato o la mesa: una franja gruesa y tenue
 *   reglas:  [{ de: [x, y], a: [x, y], desde, hasta }],    // una regla de madera apoyada sobre esa recta
 * Pura: sin ids, sin azar, sin reloj. Colores: currentColor y var(--c-*).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const TP = nodo ? require('./trig-plano.js') : root.Kit.piezas['trig-plano'];
  const T = nodo ? require('../trazo.js') : root.Kit.trazo;
  const api = fabrica(Kit, TP, T);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, TP, T) {
  'use strict';
  const n = T.n;
  // Cada objeto, en píxeles alrededor de su punto (px, py). Devuelve el SVG y su caja [x0, y0, x1, y1] para la prueba.
  const OBJ = {
    // Estaca clavada: una cabeza redonda con su sombra; el punto es el centro.
    estaca: (x, y) => ({ s: `<circle cx="${n(x)}" cy="${n(y)}" r="9" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/><circle cx="${n(x)}" cy="${n(y)}" r="3.5" fill="currentColor"/>`, caja: [x - 9, y - 9, x + 9, y + 9] }),
    // Tiza: un cilindro corto inclinado que apoya su punta en el punto.
    tiza: (x, y) => ({ s: `<path d="M${n(x)} ${n(y)}L${n(x + 5)} ${n(y - 7)}L${n(x + 15)} ${n(y - 21)}L${n(x + 21)} ${n(y - 17)}L${n(x + 11)} ${n(y - 3)}Z" fill="var(--card, #fff)" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`, caja: [x, y - 21, x + 21, y] }),
    // Clavo visto desde arriba: cabeza con un brillo.
    clavo: (x, y) => ({ s: `<circle cx="${n(x)}" cy="${n(y)}" r="7" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="2"/><path d="M${n(x - 3)} ${n(y - 2)}L${n(x + 1)} ${n(y - 4)}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`, caja: [x - 7, y - 7, x + 7, y + 7] }),
    // Lápiz: la punta en el punto y el cuerpo hacia arriba a la izquierda.
    lapiz: (x, y) => ({ s: `<path d="M${n(x)} ${n(y)}L${n(x - 3)} ${n(y - 9)}L${n(x - 17)} ${n(y - 27)}L${n(x - 23)} ${n(y - 23)}L${n(x - 9)} ${n(y - 5)}Z" fill="var(--card, #fff)" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M${n(x)} ${n(y)}L${n(x - 3)} ${n(y - 9)}L${n(x - 9)} ${n(y - 5)}Z" fill="currentColor"/>`, caja: [x - 23, y - 27, x, y] }),
    // Receptor de la antena: una cajita con su brazo hacia abajo.
    receptor: (x, y) => ({ s: `<rect x="${n(x - 8)}" y="${n(y - 6)}" width="16" height="12" rx="3" fill="var(--card, #fff)" stroke="currentColor" stroke-width="2"/><path d="M${n(x)} ${n(y + 6)}L${n(x)} ${n(y + 16)}" stroke="currentColor" stroke-width="2" stroke-opacity="0.6"/>`, caja: [x - 8, y - 6, x + 8, y + 16] }),
    // Poste visto de lado: un palo con su base, que se levanta sobre el punto.
    poste: (x, y) => ({ s: `<rect x="${n(x - 2.5)}" y="${n(y - 26)}" width="5" height="26" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/><path d="M${n(x - 8)} ${n(y)}L${n(x + 8)} ${n(y)}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>`, caja: [x - 8, y - 26, x + 8, y + 1.25] }),
  };
  const TIPOS = Object.keys(OBJ);

  function dibujar(d, estado = {}) {
    const g = TP.geometria(d), corte = Math.max(0, estado.corte || 0);
    const ve = e => (e.desde || 0) <= corte && !(e.hasta < corte);
    let s = '';
    for (const b of d.bandas || []) if (ve(b)) {
      let p = '', nueva = true;
      for (const q of b.puntos || []) { if (!q) { nueva = true; continue; } p += `${nueva ? 'M' : 'L'}${n(g.X(q[0]))} ${n(g.Y(q[1]))}`; nueva = false; }
      if (p) s += `<path d="${p}" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    for (const r of d.reglas || []) if (ve(r)) {
      const x1 = g.X(r.de[0]), y1 = g.Y(r.de[1]), x2 = g.X(r.a[0]), y2 = g.Y(r.a[1]), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy * 9, ny = ux * 9;
      s += `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}L${n(x2 + nx)} ${n(y2 + ny)}L${n(x1 + nx)} ${n(y1 + ny)}Z" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.45" stroke-width="1"/>`;
      for (let t = 8; t < L - 4; t += 8) s += `<path d="M${n(x1 + ux * t)} ${n(y1 + uy * t)}L${n(x1 + ux * t + nx * (t % 40 ? 0.35 : 0.7))} ${n(y1 + uy * t + ny * (t % 40 ? 0.35 : 0.7))}" stroke="currentColor" stroke-opacity="0.45" stroke-width="1"/>`;
    }
    let o2 = '';
    for (const o of d.objetos || []) if (ve(o) && OBJ[o.tipo]) o2 += OBJ[o.tipo](g.X(o.x), g.Y(o.y)).s;
    // Las franjas y la regla van debajo de todo; los objetos, encima de las curvas.
    let base = TP.dibujar(d, estado);
    const i = base.indexOf('>') + 1, marca = ' data-prueba="objetos de prueba de las cónicas"';
    if (s) base = `${base.slice(0, i)}<g class="kit-fondo"${marca}>${s}</g>${base.slice(i)}`;
    if (o2) base = base.replace(/<\/svg>$/, `<g class="kit-objetos"${marca}>${o2}</g></svg>`);
    return cederNumeros(base, d, g);
  }
  // Los números de los ejes ceden el sitio: si uno cae sobre un rótulo o sobre un objeto, no se escribe (los puntos se
  // mueven por toda la rejilla y un «2» encima de «PF₂» no se lee).
  function cajaTexto(t) {
    const x = +/ x="([-\d.]+)"/.exec(t)[1], y = +/ y="([-\d.]+)"/.exec(t)[1], tam = +(/font-size="([\d.]+)"/.exec(t) || [0, T.TEXTO])[1];
    const ancla = (/text-anchor="(\w+)"/.exec(t) || [0, 'start'])[1], peso = +(/font-weight="(\d+)"/.exec(t) || [0, 400])[1];
    const txt = t.replace(/^<text[^>]*>|<\/text>$/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const w = T.ancho(txt, tam, peso), x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x;
    return [x0, y - tam * 0.8, x0 + w, y + tam * 0.2];
  }
  function cederNumeros(svg, d, g) {
    const textos = svg.match(/<text[^>]*>[^<]*<\/text>/g) || [];
    const fijas = textos.filter(t => !/kit-num/.test(t)).map(cajaTexto).concat(cajas(d).map(c => c.caja));
    const pisa = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    return svg.replace(/<text[^>]*kit-num[^>]*>[^<]*<\/text>/g, t => (fijas.some(c => pisa(cajaTexto(t), c)) ? '' : t));
  }
  // Caja en píxeles de cada objeto (para la prueba de encuadre).
  function cajas(d) { const g = TP.geometria(d); return (d.objetos || []).map(o => ({ tipo: o.tipo, caja: OBJ[o.tipo](g.X(o.x), g.Y(o.y)).caja })); }

  return { id: 'trig-conica', dibujar, alt: TP.alt, geometria: TP.geometria, enPx: TP.enPx, delPx: TP.delPx, anguloDe: TP.anguloDe, cajas, TIPOS, ANCHO: 320 };
});
