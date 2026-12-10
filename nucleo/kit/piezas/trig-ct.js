/*
 * Pieza «trig-ct» (1 dic 2026, Etapa 10): la circunferencia trigonométrica con un objeto reconocible detrás, para la
 * teoría de «Circunferencia trigonométrica» (contenido/teoria/trigonometria/circunferencia-trigonometrica.js). El plano,
 * los arcos y sus rótulos los dibuja trig-pos (sin tocarla); esta pieza solo agrega el objeto y las regiones pintadas.
 * Dibujos de prueba (data-prueba): Gerson decide después cuáles reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: el radio 1 es algo que se ve (el carrete, la biela del pedal, la distancia a la pared, la
 * pileta, el aspa, la ventana) y cada línea trigonométrica es un tramo de esa figura, con su signo.
 *
 * Fidelidad: el objeto se dibuja a la misma escala que el plano, en las coordenadas del problema, tenue y detrás.
 *
 * datos = los de trig-pos (ventana, ejes, circulos, arcos, rayos, segmentos, rectas, puntos, rotulos, alt) y además
 *   objeto: { tipo, ... }   uno de:
 *     carrete     un carrete de hilo visto de frente: el tambor de radio r (el hilo se enrolla sobre él) y su ala
 *     pedal       el plato de una bicicleta (radio 0,55 r, con dientes), la biela hasta el ángulo pedal (grados) y el pedal
 *     pared       paredes largas, vistas desde arriba: paredes: ['x'] (la recta x = r) y/o 'y' (la recta y = r), con su
 *                 rayado del lado de afuera, y la lámpara de dos haces en el origen. Con foco: true (vista de lado,
 *                 «Suma y diferencia de ángulos», 10 dic): un foco de un solo haz sobre su pie, en vez de la lámpara de dos haces
 *     pileta      el cruce de dos calles (bandas sobre los ejes) con una pileta redonda de radio r en el centro
 *     molino      un aerogenerador: la torre que baja del eje, la góndola y tres aspas de largo r, la primera en aspa (grados)
 *     ventana     una ventana redonda de radio r, con su marco
 *   poligonos: [{ puntos: [[x, y], …], color: 'f', desde, hasta }]   regiones pintadas (el vidrio de un área), detrás de
 *               las líneas y encima del objeto
 * estado = { corte } (el de trig-plano).
 * El dibujo es una función pura de (datos, estado): sin ids, sin azar, sin reloj. Alto fijo para unos datos (el de
 * trig-plano). Para las manijas: geometria, enPx, delPx y anguloDe de trig-plano.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const T = nodo ? require('../trazo.js') : root.Kit.trazo;
  const TP = nodo ? require('./trig-plano.js') : root.Kit.piezas['trig-plano'];
  const TPOS = nodo ? require('./trig-pos.js') : root.Kit.piezas['trig-pos'];
  const api = fabrica(Kit, T, TP, TPOS);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, T, TP, TPOS) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const n = T.n;
  const TENUE = 'stroke="currentColor" stroke-opacity="0.35"';

  function carrete(g, o) {
    const R = (o.r || 1) * g.k, X0 = g.X(0), Y0 = g.Y(0);
    // El ala del carrete (un poco más grande que el tambor) y el tambor, con unas vueltas de hilo dibujadas por dentro.
    let s = `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R * 1.16)}" fill="currentColor" fill-opacity="0.06" ${TENUE} stroke-width="1.5"/>`;
    for (const f of [0.92, 0.84, 0.76]) s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R * f)}" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="2"/>`;
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R * 0.3)}" fill="currentColor" fill-opacity="0.12" ${TENUE} stroke-width="1.5"/>`;
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R * 0.12)}" fill="var(--card)" ${TENUE} stroke-width="1.5"/>`;
    return s;
  }

  function pedal(g, o) {
    const R = (o.r || 1) * g.k, X0 = g.X(0), Y0 = g.Y(0), rp = R * 0.55;
    let s = `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(rp)}" fill="currentColor" fill-opacity="0.07" ${TENUE} stroke-width="2"/>`;
    // Los dientes del plato: rayitas cortas hacia afuera.
    for (let k = 0; k < 30; k++) {
      const a = rad(6 + 12 * k), ux = Math.cos(a), uy = -Math.sin(a);
      s += `<line x1="${n(X0 + ux * rp)}" y1="${n(Y0 + uy * rp)}" x2="${n(X0 + ux * (rp + 5))}" y2="${n(Y0 + uy * (rp + 5))}" ${TENUE} stroke-width="2"/>`;
    }
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(rp * 0.35)}" fill="none" ${TENUE} stroke-width="1.5"/>`;
    if (o.pedal !== undefined) {
      const a = rad(o.pedal), x = X0 + R * Math.cos(a), y = Y0 - R * Math.sin(a);
      // La biela (el brazo) y el pedal, que queda siempre horizontal, con sus dos tacos.
      s += `<line x1="${n(X0)}" y1="${n(Y0)}" x2="${n(x)}" y2="${n(y)}" stroke="currentColor" stroke-opacity="0.3" stroke-width="9" stroke-linecap="round"/>`;
      s += `<rect x="${n(x - 15)}" y="${n(y - 5)}" width="30" height="10" rx="3" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.5"/>`;
    }
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="5" fill="currentColor" fill-opacity="0.45"/>`;
    return s;
  }

  function pared(g, o) {
    const R = (o.r || 1) * g.k, X0 = g.X(0), Y0 = g.Y(0);
    let s = '';
    for (const p of o.paredes || ['x']) {
      if (p === 'x') {
        const X = X0 + R;
        s += `<line x1="${n(X)}" y1="${n(g.y0)}" x2="${n(X)}" y2="${n(g.y1)}" stroke="currentColor" stroke-opacity="0.5" stroke-width="5"/>`;
        for (let y = g.y0 + 6; y < g.y1 - 4; y += 12) s += `<line x1="${n(X + 3)}" y1="${n(y)}" x2="${n(X + 11)}" y2="${n(y - 8)}" ${TENUE} stroke-width="1.5"/>`;
      } else {
        const Y = Y0 - R;
        s += `<line x1="${n(g.x0)}" y1="${n(Y)}" x2="${n(g.x1)}" y2="${n(Y)}" stroke="currentColor" stroke-opacity="0.5" stroke-width="5"/>`;
        for (let x = g.x0 + 6; x < g.x1 - 4; x += 12) s += `<line x1="${n(x)}" y1="${n(Y - 3)}" x2="${n(x + 8)}" y2="${n(Y - 11)}" ${TENUE} stroke-width="1.5"/>`;
      }
    }
    // La lámpara: una caja redonda con dos bocas opuestas (los dos haces salen en sentidos contrarios). Los haces son dos
    // conos de luz tenues que se abren desde las bocas (lector en frío, 1 dic: sin ellos, la lámpara era «un moñito»).
    const a = rad(o.lampara || 0), ux = Math.cos(a), uy = -Math.sin(a), px = -uy, py = ux;
    const cono = sg => { const L = R * 1.05, w0 = 8, w1 = R * 0.2;
      return `<path d="M${n(X0 + sg * ux * 15 + px * w0)} ${n(Y0 + sg * uy * 15 + py * w0)}L${n(X0 + sg * ux * L + px * w1)} ${n(Y0 + sg * uy * L + py * w1)}L${n(X0 + sg * ux * L - px * w1)} ${n(Y0 + sg * uy * L - py * w1)}L${n(X0 + sg * ux * 15 - px * w0)} ${n(Y0 + sg * uy * 15 - py * w0)}Z" fill="currentColor" fill-opacity="0.09" stroke="none"/>`; };
    if (o.foco) {   // un foco de pie, visto de lado: la cabeza abierta hacia el haz, el pie y su base
      const q = (f, w) => `${n(X0 + ux * f + px * w)} ${n(Y0 + uy * f + py * w)}`;
      s += cono(1) + `<line x1="${n(X0)}" y1="${n(Y0)}" x2="${n(X0)}" y2="${n(Y0 + 22)}" stroke="currentColor" stroke-opacity="0.6" stroke-width="3" stroke-linecap="round"/>`;
      s += `<line x1="${n(X0 - 11)}" y1="${n(Y0 + 22)}" x2="${n(X0 + 11)}" y2="${n(Y0 + 22)}" stroke="currentColor" stroke-opacity="0.6" stroke-width="3" stroke-linecap="round"/>`;
      s += `<path d="M${q(-9, 5)}L${q(14, 10)}L${q(14, -10)}L${q(-9, -5)}Z" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.5" stroke-linejoin="round"/>`;
      return s;
    }
    s += cono(1) + cono(-1);
    const boca = sg => `<path d="M${n(X0 + sg * ux * 6 + px * 5)} ${n(Y0 + sg * uy * 6 + py * 5)}L${n(X0 + sg * ux * 15 + px * 8)} ${n(Y0 + sg * uy * 15 + py * 8)}L${n(X0 + sg * ux * 15 - px * 8)} ${n(Y0 + sg * uy * 15 - py * 8)}L${n(X0 + sg * ux * 6 - px * 5)} ${n(Y0 + sg * uy * 6 - py * 5)}Z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.2"/>`;
    s += boca(1) + boca(-1) + `<circle cx="${n(X0)}" cy="${n(Y0)}" r="7" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.2"/>`;
    return s;
  }

  function pileta(g, o) {
    const R = (o.r || 1) * g.k, X0 = g.X(0), Y0 = g.Y(0), w = Math.max(14, R * 0.34);
    // Las dos calles: bandas que se cruzan en el centro, con su línea de borde.
    let s = `<rect x="${n(g.x0)}" y="${n(Y0 - w / 2)}" width="${n(g.x1 - g.x0)}" height="${n(w)}" fill="currentColor" fill-opacity="0.08"/>`;
    s += `<rect x="${n(X0 - w / 2)}" y="${n(g.y0)}" width="${n(w)}" height="${n(g.y1 - g.y0)}" fill="currentColor" fill-opacity="0.08"/>`;
    for (const d of [-1, 1]) {
      s += `<line x1="${n(g.x0)}" y1="${n(Y0 + d * w / 2)}" x2="${n(g.x1)}" y2="${n(Y0 + d * w / 2)}" stroke="currentColor" stroke-opacity="0.22" stroke-width="1"/>`;
      s += `<line x1="${n(X0 + d * w / 2)}" y1="${n(g.y0)}" x2="${n(X0 + d * w / 2)}" y2="${n(g.y1)}" stroke="currentColor" stroke-opacity="0.22" stroke-width="1"/>`;
    }
    // La pileta: el agua con dos ondas y el borde de piedra.
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R)}" fill="var(--c-i)" fill-opacity="0.08" ${TENUE} stroke-width="4"/>`;
    for (const f of [0.62, 0.34]) s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R * f)}" fill="none" stroke="var(--c-i)" stroke-opacity="0.25" stroke-width="1.2" stroke-dasharray="5 6"/>`;
    return s;
  }

  function molino(g, o) {
    const R = (o.r || 1) * g.k, X0 = g.X(0), Y0 = g.Y(0), p = o.aspa === undefined ? 90 : o.aspa;
    // La torre baja del eje hasta el suelo, al pie de la figura: más ancha abajo, con su base y la línea del suelo, para
    // que no se lea como un aspa más larga (lector en frío, 1 dic).
    const Yb = g.y1 - 6;
    let s = `<path d="M${n(X0 - 5)} ${n(Y0 + 8)}L${n(X0 - 16)} ${n(Yb)}L${n(X0 + 16)} ${n(Yb)}L${n(X0 + 5)} ${n(Y0 + 8)}Z" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    s += `<line x1="${n(X0 - 46)}" y1="${n(Yb)}" x2="${n(X0 + 46)}" y2="${n(Yb)}" stroke="currentColor" stroke-opacity="0.4" stroke-width="2"/>`;
    for (let k = 0; k < 3; k++) {
      const a = rad(p + 120 * k), ux = Math.cos(a), uy = -Math.sin(a), px = -uy, py = ux;
      const pt = (d, w) => `${n(X0 + ux * d * R + px * w * R)} ${n(Y0 + uy * d * R + py * w * R)}`;
      s += `<path d="M${pt(0.08, 0.05)}Q${pt(0.35, 0.1)} ${pt(0.98, 0.015)}L${pt(0.98, -0.015)}Q${pt(0.4, -0.04)} ${pt(0.08, -0.05)}Z" fill="currentColor" fill-opacity="${k ? 0.1 : 0.2}" ${TENUE} stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="8" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"/>`;
    return s;
  }

  function ventana(g, o) {
    const R = (o.r || 1) * g.k, X0 = g.X(0), Y0 = g.Y(0);
    let s = `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R + 7)}" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-width="10"/>`;
    s += `<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(R)}" fill="currentColor" fill-opacity="0.04"/>`;
    // Cuatro remaches del marco, entre los ejes (no tapan A, B, A′ ni B′).
    for (let k = 0; k < 4; k++) { const a = rad(45 + 90 * k); s += `<circle cx="${n(X0 + (R + 7) * Math.cos(a))}" cy="${n(Y0 - (R + 7) * Math.sin(a))}" r="2.5" fill="currentColor" fill-opacity="0.5"/>`; }
    return s;
  }

  const OBJETOS = { carrete, pedal, pared, pileta, molino, ventana };
  const NOMBRE = { carrete: 'un carrete de hilo visto de frente, con su centro en el origen', pedal: 'el plato y el pedal de una bicicleta, con el eje en el origen',
    pared: 'una lámpara de dos haces en el origen, frente a paredes largas vistas desde arriba', pileta: 'una pileta redonda en el cruce de dos calles, vista desde arriba',
    molino: 'un aerogenerador con el eje de sus aspas en el origen', ventana: 'una ventana redonda con su centro en el origen' };

  function poligonosSVG(g, datos, estado) {
    const corte = Math.max(0, estado.corte || 0), ve = e => (e.desde || 0) <= corte && !(e.hasta < corte);
    let s = '';
    for (const p of datos.poligonos || []) if (ve(p) && p.puntos.length >= 3) {
      const d = p.puntos.map(([x, y], i) => `${i ? 'L' : 'M'}${n(g.X(x))} ${n(g.Y(y))}`).join('') + 'Z';
      s += `<path class="kit-region" d="${d}" fill="${p.color ? `var(--c-${p.color})` : 'currentColor'}" fill-opacity="0.22" stroke="${p.color ? `var(--c-${p.color})` : 'currentColor'}" stroke-opacity="0.6" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    return s;
  }

  // Los rótulos de los puntos (A, B, P, T, M…) se ponen del lado que no pisa otro texto: primero se dibuja sin ellos, se
  // miden las cajas de los demás textos (ejes, tramos, arcos, rótulos sueltos) y cada rótulo de punto prueba sus ocho
  // lados, empezando por el que pidió la unidad. Los puntos de la unidad van antes que A, B, A′ y B′, que ceden.
  const LADOS = { n: [0, -12], s: [0, 22], e: [10, 5], o: [-10, 5], ne: [8, -8], no: [-8, -8], se: [8, 20], so: [-8, 20] };
  const FIJOS = ['A', 'B', 'A′', 'B′', 'O'];
  const cajasDe = svg => [...svg.matchAll(/<text[^>]*?x="([-\d.]+)" y="([-\d.]+)"[^>]*?font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)].map(m => {
    const tam = +m[3], peso = /font-weight="700"/.test(m[4]) ? 700 : 400, ancla = (m[4].match(/text-anchor="(\w+)"/) || [])[1] || 'start';
    const w = T.ancho(m[5], tam, peso), x0 = ancla === 'middle' ? +m[1] - w / 2 : ancla === 'end' ? +m[1] - w : +m[1];
    return [x0, +m[2] - 0.72 * tam, x0 + w, +m[2] + 0.18 * tam];
  });
  const pisa = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0;
  // Los trazos también ocupan lugar (lector en frío, 1 dic: «B» bajo la punta del eje y, «T» sobre la pared, «A′» bajo la
  // recta, la O bajo la flecha de 240°): cada tramo recto de las líneas y de los caminos M…L (ejes y sus puntas, rectas,
  // flechas, arcos) se muestrea cada 3 px como cajitas de 3 px. Del objeto solo cuentan sus trazos gruesos (paredes, biela).
  function cajasTrazos(svg, grueso) {
    const cajas = [], tramo = (x1, y1, x2, y2) => {
      const L = Math.hypot(x2 - x1, y2 - y1), m = Math.max(1, Math.ceil(L / 3));
      for (let i = 0; i <= m; i++) { const x = x1 + (x2 - x1) * i / m, y = y1 + (y2 - y1) * i / m; cajas.push([x - 1.5, y - 1.5, x + 1.5, y + 1.5]); }
    };
    for (const m of svg.matchAll(/<line\b([^>]*)>/g)) {
      const at = k => +((m[1].match(new RegExp(`\\b${k}="([-\\d.]+)"`)) || [])[1]);
      const w = +((m[1].match(/stroke-width="([\d.]+)"/) || [])[1] || 1);
      if (grueso && w < 4) continue;
      tramo(at('x1'), at('y1'), at('x2'), at('y2'));
    }
    if (!grueso) for (const m of svg.matchAll(/<path\b[^>]*?\bd="([^"]*)"/g)) {
      if (/[^MLZ\d.\s-]/.test(m[1])) continue;   // solo caminos rectos (M, L, Z)
      const pts = [...m[1].matchAll(/([ML])\s*([-\d.]+)[ ,]([-\d.]+)/g)].map(x => [x[1], +x[2], +x[3]]);
      for (let i = 1; i < pts.length; i++) if (pts[i][0] === 'L') tramo(pts[i - 1][1], pts[i - 1][2], pts[i][1], pts[i][2]);
      if (/Z\s*$/.test(m[1]) && pts.length > 2) tramo(pts[pts.length - 1][1], pts[pts.length - 1][2], pts[0][1], pts[0][2]);
    }
    return cajas;
  }
  function ladosLibres(datos, estado, objeto) {
    const ps = datos.puntos || [];
    if (!ps.some(p => p.rotulo)) return datos;
    const g = TP.geometria(datos), corte = Math.max(0, estado.corte || 0), ve = e => (e.desde || 0) <= corte && !(e.hasta < corte);
    const sin = Object.assign({}, datos, { puntos: ps.map(p => Object.assign({}, p, { rotulo: undefined })) });
    const svgSin = TPOS.dibujar(sin, estado);
    const ocupadas = cajasDe(svgSin).map(c => [c[0] - 2, c[1] - 2, c[2] + 2, c[3] + 2]);
    const trazos = cajasTrazos(svgSin, false).concat(objeto && OBJETOS[objeto.tipo] ? cajasTrazos(OBJETOS[objeto.tipo](g, objeto), true) : []);
    const H = g.alto, orden = ps.map((p, k) => k).filter(k => ps[k].rotulo && ve(ps[k])).sort((a, b) => FIJOS.includes(ps[a].rotulo) - FIJOS.includes(ps[b].rotulo));
    const nuevos = ps.map(p => Object.assign({}, p));
    // Los puntos (sus círculos) también ocupan lugar: ningún rótulo encima de otro punto.
    const discos = ps.filter(ve).map(p => [g.X(p.x) - 6, g.Y(p.y) - 6, g.X(p.x) + 6, g.Y(p.y) + 6]);
    for (const k of orden) {
      const p = ps[k], X = g.X(p.x), Y = g.Y(p.y), w = T.ancho(p.rotulo, Math.max(14, T.TEXTO), 700);
      const caja = lado => { const [dx, dy] = LADOS[lado], x0 = dx > 0 ? X + dx : dx < 0 ? X + dx - w : X - w / 2, yb = Y + dy; return [x0, yb - 0.72 * 16, x0 + w, yb + 0.18 * 16]; };
      const prueba = [p.lado || 'ne'].concat(Object.keys(LADOS).filter(l => l !== (p.lado || 'ne')));
      const libre = (l, conTrazos) => { const c = caja(l); return c[0] >= 4 && c[2] <= 316 && c[1] >= 4 && c[3] <= H - 4 && !ocupadas.some(o => pisa(c, o)) && !discos.some((d, j) => d && pisa(c, d) && !(Math.abs(d[0] + 6 - X) < 1e-6 && Math.abs(d[1] + 6 - Y) < 1e-6)) && !(conTrazos && trazos.some(t => pisa(c, t))); };
      // Primero un lado que no pise texto, puntos ni trazos; si no hay, uno que no pise texto ni puntos (A, B, A′, B′ y O
      // no se conforman con eso: ceden su rótulo).
      const ok = prueba.find(l => libre(l, true)) || (FIJOS.includes(p.rotulo) ? undefined : prueba.find(l => libre(l, false)));
      if (ok) { nuevos[k].lado = ok; ocupadas.push(caja(ok)); }
      else if (FIJOS.includes(p.rotulo)) nuevos[k].rotulo = undefined;   // A, B, A′ y B′ ceden su rótulo si no hay lugar
      else ocupadas.push(caja(p.lado || 'ne'));
    }
    return Object.assign({}, datos, { puntos: nuevos });
  }

  function dibujar(datos, estado = {}) {
    const o = datos.objeto, conObjeto = o && OBJETOS[o.tipo];
    const g = TP.geometria(datos);
    const capa = (conObjeto ? `<g class="kit-objeto" data-objeto="${o.tipo}" data-prueba="si">${OBJETOS[o.tipo](g, o)}</g>` : '') + poligonosSVG(g, datos, estado);
    const base = ladosLibres(Object.assign({}, datos, { objeto: undefined, poligonos: undefined, alt: datos.alt || alt(datos) }), estado, conObjeto ? o : null);
    const svg = TPOS.dibujar(base, estado);
    if (!capa) return svg;
    const i = svg.indexOf('>') + 1;   // el objeto y las regiones van primero: quedan detrás de los ejes y las líneas
    return svg.slice(0, i) + capa + svg.slice(i);
  }

  function alt(datos) {
    const base = TP.alt(Object.assign({}, datos, { objeto: undefined })), o = datos.objeto;
    return o && NOMBRE[o.tipo] && !datos.alt ? `${NOMBRE[o.tipo][0].toUpperCase()}${NOMBRE[o.tipo].slice(1)}. ${base}` : base;
  }

  return { id: 'trig-ct', dibujar, alt, geometria: TP.geometria, enPx: TP.enPx, delPx: TP.delPx, anguloDe: TP.anguloDe, OBJETOS: Object.keys(OBJETOS) };
});
