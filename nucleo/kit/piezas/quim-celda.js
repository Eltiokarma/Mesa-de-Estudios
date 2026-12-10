/*
 * Pieza «quim-celda» (teoría de «Electroquímica», la única unidad que la usa): una celda electroquímica. La galvánica
 * tiene dos vasos con su electrodo y su disolución, el alambre con un voltímetro arriba y el puente salino; la
 * electrolítica, un solo vaso con dos electrodos y una fuente. Sirve para ánodo y cátodo, los polos, el recorrido de los
 * electrones (por el alambre) y de los iones (por el puente o el líquido), la fem y los productos de una electrólisis.
 *
 * Rehecha el 10 dic 2026 (etapa 17, docs/etapa17/propuesta-quimica.md §8): los electrodos y los iones van en tinta (los
 * iones, con su signo escrito dentro de un círculo; antes eran naranja y verde, que no pueden ir juntos), los electrones
 * en turquesa y la lectura del voltímetro en violeta, dentro del aparato. Cada electrodo puede llevar su polo y su
 * producto, y el circuito puede estar sin alambre o sin puente.
 *
 * Afirmación de la figura: los electrones solo viajan por el alambre; dentro del líquido y del puente la carga la
 * llevan iones.
 *
 * Fidelidad: las flechas de electrones van sobre el alambre y en el sentido de los datos; las de iones, solo junto al
 * puente o dentro del líquido. Ningún electrón se dibuja dentro de un líquido. Los nombres de los electrodos (ánodo,
 * cátodo), los polos y los productos los decide la unidad.
 *
 * datos = {
 *   tipo: 'galvanica' | 'electrolitica',
 *   izq: { electrodo: 'Zn', disolucion: 'Zn²⁺', rol: 'ánodo', polo: '−', proceso: 'oxidación', producto: 'Cl₂', gas: true },
 *   der: { electrodo: 'Cu', disolucion: 'Cu²⁺', rol: 'cátodo', polo: '+', proceso: 'reducción' },
 *        // producto: lo que sale en ese electrodo (electrolítica); con gas, burbujas a su lado
 *   electrones: 'der' | 'izq' | null,        // hacia dónde van por el alambre
 *   iones: true,                             // flechas de cationes (⊕) y aniones (⊖) junto al puente o en el líquido
 *   cationes: 'Na⁺', aniones: 'Cl⁻',         // electrolítica: el nombre de cada ion junto a su flecha
 *   medidor: '1,10 V',                       // lectura del voltímetro (galvánica) o de la fuente (electrolítica)
 *   alambre: false, puente: false,           // galvánica: lo que todavía no está conectado se dibuja punteado
 *   fuente: 'izq' | 'der',                   // electrolítica: de qué lado queda el polo positivo de la fuente
 *   desde: { electrones, iones, roles, medidor, productos },   // en qué paso aparece cada cosa (0 por defecto)
 *   flujo: s,                                // opcional (animación): cuánto avanzó la carga, en «espacios» entre
 *                                            // puntos. Con electrones, puntos turquesa por el alambre; con iones,
 *                                            // puntos en tinta por el puente o el líquido. Puro de s.
 *   grosor: { izq: 1, der: 1 },              // opcional: ancho de cada electrodo, en veces el normal
 *   alt
 * }
 * estado = { corte }. Alto fijo: 236. geometria(datos, estado) → { W, H, M, textos }: las cajas de los rótulos con las
 * mismas cuentas del dibujo, para la prueba numérica (docs/molde-unidad.md §6).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const T = nodo ? require('../trazo.js') : root.Kit.trazo;
  const api = fabrica(Kit, T);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, T) {
  'use strict';
  const W = 320, ALTO = 236, M = 4, YA = 40, YV = 96, HV = 92, n = T.n;

  function armar(d, estado = {}) {
    const corte = Math.max(0, estado.corte || 0), dd = d.desde || {};
    const ve = k => (dd[k] || 0) <= corte;
    const nuevo = k => ((dd[k] || 0) === corte && corte > 0 ? ' kit-nuevo kit-aparece' : '');
    const galv = d.tipo !== 'electrolitica';
    const L = d.izq || {}, R = d.der || {};
    const textos = [];
    // Todo rótulo pasa por aquí: queda su caja para la prueba.
    const rot = (x, y, t, o = {}) => {
      const tam = Math.max(14, o.tam || 16), peso = o.peso || 400, ancla = o.ancla || 'start';
      const xx = T.encajar(x, t, ancla, { tam, peso, min: M, max: W - M }), w = T.ancho(t, tam, peso), x0 = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
      textos.push({ txt: String(t), x0, x1: x0 + w, y0: y - 0.78 * tam, y1: y + 0.22 * tam });
      return T.rotulo(x, y, t, Object.assign({ min: M, max: W - M }, o));
    };
    // Un ion: círculo en tinta con su signo dentro.
    const ionG = (x, y, signo, r = 7) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="var(--card)" stroke="currentColor" stroke-width="1.6"/><path d="M${n(x - r + 3)} ${n(y)}H${n(x + r - 3)}${signo === '+' ? `M${n(x)} ${n(y - r + 3)}V${n(y + r - 3)}` : ''}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`;
    let s = '';
    // Vasos y electrodos.
    const vasos = galv ? [[14, 120], [186, 120]] : [[50, 220]];
    for (const [x, w] of vasos) {
      s += `<rect x="${x + 2}" y="${YV + 16}" width="${w - 4}" height="${HV - 18}" fill="currentColor" fill-opacity="0.07"/>`;
      s += `<path d="M${x} ${YV}L${x} ${YV + HV}L${x + w} ${YV + HV}L${x + w} ${YV}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
    }
    const ex = galv ? [50, 270] : [100, 220];
    const gr = d.grosor || {};
    [L, R].forEach((e, k) => {
      const x = ex[k], gk = gr[k ? 'der' : 'izq'], w = Number.isFinite(gk) ? 14 * Math.max(0.2, Math.min(2.4, gk)) : 14, fuera = k ? 1 : -1;
      s += `<rect class="kit-electrodo" x="${n(x - w / 2)}" y="${YA + 22}" width="${n(w)}" height="${YV + HV - 14 - (YA + 22)}" rx="2" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="2"/>`;
      if (e.electrodo) s += rot(x + fuera * (6 + w / 2), YV - 6, e.electrodo, { ancla: k ? 'start' : 'end', peso: 700 });
      if (galv && e.disolucion) s += rot(k ? 240 : 80, YV + HV - 12, e.disolucion, { ancla: 'middle', peso: 600 });
    });
    if (!galv && (d.disolucion || L.disolucion || R.disolucion)) s += rot(160, YV + HV - 10, d.disolucion || L.disolucion || R.disolucion, { ancla: 'middle', tam: 14, peso: 600 });
    // Alambre y medidor (voltímetro o fuente).
    const sinAlambre = galv && d.alambre === false, sinPuente = galv && d.puente === false;
    s += `<path class="kit-alambre" d="M${ex[0]} ${YA + 22}L${ex[0]} ${YA}L${ex[1]} ${YA}L${ex[1]} ${YA + 22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"${sinAlambre ? ' stroke-dasharray="3 6" stroke-opacity="0.45"' : ''}/>`;
    if (galv) {
      // El voltímetro: una caja con su lectura dentro (o «V» si todavía no marca).
      s += `<rect x="124" y="${YA - 15}" width="72" height="30" rx="6" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
      const lee = d.medidor && ve('medidor');
      s += `<g class="kit-medidor${lee ? nuevo('medidor') : ''}">${rot(160, YA + 5.5, lee ? d.medidor : 'V', { ancla: 'middle', peso: 700, color: lee ? 'f' : undefined, clase: 'kit-num' })}</g>`;
    } else {
      // La fuente: dos rayas (la larga es el polo positivo) y sus signos debajo.
      const posIzq = d.fuente !== 'der', xl = posIzq ? 153 : 167, xc = posIzq ? 167 : 153;
      s += `<rect x="140" y="${YA - 15}" width="40" height="30" fill="var(--card)" stroke="none"/>`;
      s += T.linea(xl, YA - 14, xl, YA + 14, { grosor: 3 }) + T.linea(xc, YA - 7, xc, YA + 7, { grosor: 3 });
      s += rot(xl + (posIzq ? -11 : 11), YA + 21, '+', { ancla: 'middle', peso: 700 }) + rot(xc + (posIzq ? 11 : -11), YA + 21, '−', { ancla: 'middle', peso: 700 });
      if (d.medidor && ve('medidor')) s += `<g class="kit-medidor${nuevo('medidor')}">${rot(160, YA + 40, d.medidor, { ancla: 'middle', peso: 700, clase: 'kit-num' })}</g>`;
    }
    // Puente salino.
    if (galv) {
      const p = `M102 ${YV + 36}L102 ${YV - 6}L218 ${YV - 6}L218 ${YV + 36}`;
      s += sinPuente ? `<path class="kit-puente" d="${p}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.45" stroke-dasharray="3 6" stroke-linejoin="round"/>`
        : `<path class="kit-puente" d="${p}" fill="none" stroke="currentColor" stroke-width="12" stroke-opacity="0.18" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.6" stroke-linejoin="round"/>`;
      s += rot(160, YV + 18, 'puente', { ancla: 'middle', tam: 14 }) + rot(160, YV + 34, 'salino', { ancla: 'middle', tam: 14 });
    }
    // Electrones por el alambre.
    if (d.electrones && ve('electrones')) {
      const der = d.electrones === 'der';
      let q = '';
      for (const xm of [ex[0] + 34, ex[1] - 34]) {
        const a = der ? xm - 14 : xm + 14, b = der ? xm + 14 : xm - 14;
        q += T.flecha(a, YA - 11, b, YA - 11, { color: 'i', grosor: 2.5 });
      }
      q += rot(ex[0] + 34, YA - 21, 'e⁻', { ancla: 'middle', color: 'i', peso: 700 }) + rot(ex[1] - 34, YA - 21, 'e⁻', { ancla: 'middle', color: 'i', peso: 700 });
      s += `<g class="kit-electrones${nuevo('electrones')}">${q}</g>`;
    }
    // Iones: junto al puente (galvánica) o en el líquido (electrolítica). Los cationes van hacia el cátodo.
    const catDer = (R.rol || '').startsWith('cát');
    if (d.iones && ve('iones')) {
      let q = '';
      if (galv) {
        // Cationes sobre el puente; aniones bajo el rótulo, entre las dos patas.
        const y1 = YV - 22, y2 = YV + 52;
        q += T.flecha(catDer ? 148 : 172, y1, catDer ? 188 : 132, y1, { grosor: 2 }) + ionG(catDer ? 136 : 184, y1, '+');
        q += T.flecha(catDer ? 172 : 148, y2, catDer ? 132 : 188, y2, { grosor: 2 }) + ionG(catDer ? 184 : 136, y2, '−');
      } else {
        const y1 = YV + 30, y2 = YV + 52, a = 124, b = 196;
        q += T.flecha(catDer ? a + 14 : b - 14, y1, catDer ? b : a, y1, { grosor: 2 }) + ionG(catDer ? a : b, y1, '+');
        q += T.flecha(catDer ? b - 14 : a + 14, y2, catDer ? a : b, y2, { grosor: 2 }) + ionG(catDer ? b : a, y2, '−');
        if (d.cationes) q += rot(160, y1 - 8, d.cationes, { ancla: 'middle', tam: 14, peso: 600 });
        if (d.aniones) q += rot(160, y2 - 8, d.aniones, { ancla: 'middle', tam: 14, peso: 600 });
      }
      s += `<g class="kit-iones${nuevo('iones')}">${q}</g>`;
    }
    // Productos de cada electrodo (electrolítica): su fórmula del lado de afuera y, si es un gas, burbujas.
    if (!galv && ve('productos')) {
      let q = '';
      [L, R].forEach((e, k) => {
        if (!e.producto) return;
        const x = ex[k], fuera = k ? 1 : -1;
        // El rótulo va fuera del vaso, con una raya fina hasta su electrodo.
        q += rot(k ? 276 : 44, YV + 44, e.producto, { ancla: k ? 'start' : 'end', peso: 700 });
        q += `<path d="M${k ? 273 : 47} ${YV + 39}H${n(x + fuera * 10)}" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.55"/>`;
        if (e.gas) for (const [dx, dy, r] of [[12, 30, 3], [15, 48, 2.5], [11, 64, 3.5], [16, 14, 2.5]]) q += `<circle cx="${n(x + fuera * dx)}" cy="${n(YV + dy + 8)}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
        else q += `<rect x="${n(x - 10)}" y="${YV + 22}" width="20" height="${HV - 38}" rx="3" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 3"/>`;
      });
      if (q) s += `<g class="kit-productos${nuevo('productos')}">${q}</g>`;
    }
    // Flujo (animación): puntos que avanzan con s. Los electrones solo sobre el alambre (arriba de los vasos); los
    // iones solo dentro del puente o del líquido.
    if (Number.isFinite(d.flujo)) {
      const fr = x => x - Math.floor(x);
      const sobre = (pts, paso, s0, salta) => {
        const seg = [];
        let largo = 0;
        for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push([largo, l]); largo += l; }
        const out = [];
        for (let u = fr(s0) * paso; u < largo; u += paso) {
          const i = seg.findIndex(([a, l]) => u <= a + l), [a, l] = seg[i], q = (u - a) / l;
          const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q;
          if (!salta || !salta(x, y)) out.push([x, y]);
        }
        return out;
      };
      const bolas = (ps, r, c, hueca) => ps.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${hueca ? 'var(--card)' : T.color(c)}"${hueca ? ' stroke="currentColor" stroke-width="1.4"' : ''}/>`).join('');
      if (d.electrones && ve('electrones')) {
        const ida = [[ex[0], YA + 20], [ex[0], YA], [ex[1], YA], [ex[1], YA + 20]];
        const ps = sobre(d.electrones === 'izq' ? ida.reverse() : ida, 22, d.flujo, x => Math.abs(x - 160) < (galv ? 40 : 26));
        s += `<g class="kit-flujo-e">${bolas(ps, 3.5, 'i')}</g>`;
      }
      if (d.iones && ve('iones')) {
        if (galv) {
          let cat, an;
          // Dos carriles dentro del puente (12 px de ancho): cationes (llenos) por el de adentro, aniones (huecos) por el de afuera.
          const carril = o => [[102 + o, YV + 30], [102 + o, YV - 6 + o], [218 - o, YV - 6 + o], [218 - o, YV + 30]];
          const c1 = carril(3), c2 = carril(-3);
          cat = sobre(catDer ? c1 : c1.reverse(), 26, d.flujo);
          an = sobre(catDer ? c2.reverse() : c2, 26, d.flujo + 0.5);
          s += `<g class="kit-flujo-iones">${bolas(cat, 3, null)}${bolas(an, 2.6, null, true)}</g>`;
        }
        // En la electrolítica, los iones van solo con sus flechas: el líquido lleva su nombre abajo y no queda sitio.
      }
    }
    // Roles bajo cada electrodo: el nombre con su polo y, debajo, el proceso.
    if (ve('roles')) {
      let q = '';
      [L, R].forEach((e, k) => {
        const x = galv ? (k ? 246 : 74) : (k ? 244 : 76);
        if (e.rol) q += rot(x, YV + HV + 20, e.polo ? `${e.rol} (${e.polo})` : e.rol, { ancla: 'middle', peso: 700 });
        if (e.proceso) q += rot(x, YV + HV + 38, e.proceso, { ancla: 'middle', tam: 14 });
      });
      if (q) s += `<g class="kit-roles${nuevo('roles')}">${q}</g>`;
    }
    return { svg: T.svg(W, ALTO, s, { alt: alt(d) }), textos };
  }
  const dibujar = (d, estado) => armar(d, estado).svg;
  const geometria = (d, estado) => ({ W, H: ALTO, M, textos: armar(d, estado).textos });

  function alt(d) {
    if (d.alt) return d.alt;
    const L = d.izq || {}, R = d.der || {};
    const tipo = d.tipo === 'electrolitica' ? 'Celda electrolítica con fuente' : 'Celda galvánica con voltímetro y puente salino';
    const lado = e => `${e.electrodo || '?'} (${e.rol ? `${e.rol}${e.polo ? `, polo ${e.polo === '+' ? 'positivo' : 'negativo'}` : ''}` : 'sin rol'}${e.producto ? `, sale ${e.producto}` : ''})`;
    return `${tipo}: electrodo de ${lado(L)} a la izquierda y de ${lado(R)} a la derecha${d.alambre === false ? '; falta conectar el alambre' : ''}${d.puente === false ? '; falta el puente salino' : ''}${d.electrones ? `; los electrones van por el alambre hacia la ${d.electrones === 'der' ? 'derecha' : 'izquierda'}` : ''}${d.iones ? '; los iones llevan la carga dentro del líquido' : ''}${d.medidor ? `; lectura ${d.medidor}` : ''}.`;
  }

  return { id: 'quim-celda', dibujar, alt, geometria };
});
