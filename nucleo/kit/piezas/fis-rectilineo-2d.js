/*
 * Pieza «fis-rectilineo-2d» (22 dic 2026, auditoría del laboratorio: la muestra del «2D bello» que pidió Gerson).
 * La pista arriba y su gráfica x–t abajo, con el mismo reloj: cada móvil deja su recta mientras avanza.
 * Es la versión plana de «fis-rectilineo-3d» y dibuja lo que calcula el mismo motor, nucleo/rectilineo3d.js (regla 1).
 *
 * Afirmación de la figura: la altura del punto en la gráfica es la marca de la regla donde está el móvil; a velocidad
 * constante el punto sube lo mismo en cada segundo, y por eso deja una recta. Más rápido, más empinada.
 *
 * datos = Rectilineo3D.escena({ caso, v, d, t }).datos   (caso: 'frente' | 'alcance' | 'tren' | 'vuelta' | 'rio')
 * Función pura de (datos): sin ids, sin azar, sin reloj. Los objetos son dibujos de prueba (data-prueba).
 *
 * Colores (regla 4): posición y distancias, --c-f; tiempo, --c-i; velocidad, --c-o. Los móviles van en tinta y el
 * paisaje en tonos fijos y translúcidos (pasto, cerro, agua), menos saturados que las variables, para que solo ellas
 * resalten; sirven igual sobre el fondo claro y el oscuro.
 *
 * Para los arrastres de la mesa: geometria(datos) → { reloj, pendiente, distancia } (dónde va cada manija, en
 * coordenadas de la figura) y las inversas tDe(px), xDe(py), dDe(px).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const W = 320, H = 330;
  // Pista: la regla va de TX0 a TX1. Gráfica: t de GX0 a GX1; x de GY0 (abajo) a GY1 (arriba).
  const TX0 = 20, TX1 = 300, COTA = 14, PILA = 38, CAMINO = 56, CARRIL = { 1: 74, 0: 88, '-1': 92 }, BORDE = 96, REGLA = 106;
  const GX0 = 38, GX1 = 284, GY1 = 152, GY0 = 296, T_PEND = 5;
  const n = x => String(Math.round(x * 100) / 100);
  const f = (x, d = 1) => Kit.formatear(x, d);
  const TINTA = 'currentColor', CF = 'var(--c-f)', CI = 'var(--c-i)', CO = 'var(--c-o)', PAPEL = 'var(--card)';
  const GRIS = p => `color-mix(in srgb, currentColor ${p}%, var(--card))`;
  const PASTO = '#7fb069', CERRO = '#b79b77', AGUA = '#4f9fd0', AMBAR = '#e9b949', ESC = 1.2;
  const COTAS = { frente: 'separación', alcance: 'ventaja', tren: 'túnel', vuelta: 'mercado', rio: 'muelle' };

  const escalas = d => {
    const [a, b] = d.rango;
    return {
      ex: x => TX0 + (TX1 - TX0) * (x - a) / (b - a), exInv: px => a + (px - TX0) * (b - a) / (TX1 - TX0),
      gy: x => GY0 + (GY1 - GY0) * (x - a) / (b - a), gyInv: py => a + (py - GY0) * (b - a) / (GY1 - GY0),
      gt: t => GX0 + (GX1 - GX0) * t / d.T, gtInv: px => (px - GX0) * d.T / (GX1 - GX0),
    };
  };
  const posicion = (tramos, t) => {
    for (let i = 1; i < tramos.length; i++) {
      const [t0, x0] = tramos[i - 1], [t1, x1] = tramos[i];
      if (t <= t1) return t1 > t0 ? x0 + (x1 - x0) * (t - t0) / (t1 - t0) : x1;
    }
    return tramos[tramos.length - 1][1];
  };
  // La recta de un móvil hasta el instante t: sus quiebres y, al final, el punto donde va.
  function trozo(tramos, t) {
    const p = [tramos[0]];
    for (let i = 1; i < tramos.length && tramos[i - 1][0] < t; i++) p.push(tramos[i][0] <= t ? tramos[i] : [t, posicion(tramos, t)]);
    const u = p[p.length - 1];
    if (u[0] < t) p.push([t, u[1]]);   // ya se detuvo: la recta sigue horizontal
    return p;
  }

  // ---------- Objetos (dibujos de prueba). Origen en el frente del móvil, con las ruedas en y = 0; miran a la derecha. ----------
  // Las ruedas giran con lo avanzado: `giro` (en grados) lo pone objeto() según la posición del móvil.
  let giro = 0;
  const rueda = (cx, r = 3.4) => `<circle cx="${cx}" cy="${-r + 0.6}" r="${r}" fill="${TINTA}"/><path d="M${cx} ${n(-r + 0.6 - r * 0.72)}v${n(r * 1.44)}M${n(cx - r * 0.72)} ${-r + 0.6}h${n(r * 1.44)}" stroke="${PAPEL}" stroke-width="0.9" transform="rotate(${n(giro)} ${cx} ${-r + 0.6})"/>`;
  const OBJ = {
    bus: fondo => `<path d="M-34 -3V-14Q-34 -17 -31 -17H-7Q-1.5 -17 0 -10.5V-3Z" fill="${fondo}" stroke="${TINTA}" stroke-width="1.6" stroke-linejoin="round"/>`
      + [-31, -24, -17].map(x => `<rect x="${x}" y="-14.5" width="5.5" height="5" rx="1" fill="${TINTA}" fill-opacity="0.28"/>`).join('')
      + `<path d="M-9.5 -14.5H-6.5Q-3.5 -14.5 -2.6 -9.5H-9.5Z" fill="${TINTA}" fill-opacity="0.28"/><path d="M-34 -7H0" stroke="${TINTA}" stroke-opacity="0.4" stroke-width="1.2"/>`
      + rueda(-26) + rueda(-8),
    moto: () => `<path d="M-24 -3V-15Q-24 -18 -21 -18H-12.5L-9 -10H-4.5L-1 -3Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.6" stroke-linejoin="round"/>`
      + `<path d="M-21 -15.2H-14.2L-11.8 -9.6H-21Z" fill="${TINTA}" fill-opacity="0.28"/><path d="M-6.5 -10V-13.5H-3.5" fill="none" stroke="${TINTA}" stroke-width="1.5" stroke-linecap="round"/>`
      + rueda(-18.5, 3.2) + rueda(-3.4, 3.2),
    bote: () => `<path d="M-31 -5.5L-27.5 1.5H-6L1 -5.5Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.6" stroke-linejoin="round"/>`
      + `<path d="M-24 -5.5V-11.5H-12L-9.5 -5.5Z" fill="${GRIS(24)}" stroke="${TINTA}" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<path d="M-28.5 -5.5V-16L-22.5 -14L-28.5 -12" fill="${TINTA}" fill-opacity="0.5" stroke="${TINTA}" stroke-width="1.1" stroke-linejoin="round"/>`,
    tronco: () => `<rect x="-22" y="-4" width="22" height="6.5" rx="3.2" fill="${GRIS(36)}" stroke="${TINTA}" stroke-width="1.4"/>`
      + `<ellipse cx="-1.6" cy="-0.75" rx="1.3" ry="2.2" fill="${PAPEL}" stroke="${TINTA}" stroke-width="0.9"/><path d="M-17 -1.2H-9M-13 1H-6" stroke="${TINTA}" stroke-opacity="0.45" stroke-width="0.9" stroke-linecap="round"/>`,
  };
  // El tren mide lo que dice la regla (largo en px): una locomotora y vagones iguales.
  function tren(largo) {
    const k = Math.max(2, Math.round(largo / 24)), w = largo / k;
    let s = '';
    for (let i = 0; i < k; i++) {
      const x1 = -i * w, x0 = x1 - w + 1.6;
      s += i === 0
        ? `<path d="M${n(x0)} -2.5V-15H${n(x1 - 8)}Q${n(x1 - 1.5)} -14.5 ${n(x1)} -7V-2.5Z" fill="${GRIS(22)}" stroke="${TINTA}" stroke-width="1.5" stroke-linejoin="round"/><path d="M${n(x1 - 9.5)} -12.5H${n(x1 - 6.5)}Q${n(x1 - 3.4)} -12 ${n(x1 - 2.6)} -8.2H${n(x1 - 9.5)}Z" fill="${TINTA}" fill-opacity="0.3"/>`
        : `<rect x="${n(x0)}" y="-15" width="${n(w - 1.6)}" height="12.5" rx="1.6" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.5"/>`;
      s += `<rect x="${n(x0 + 3)}" y="-12.5" width="${n(Math.max(2, w - (i === 0 ? 16 : 7.6)))}" height="4.2" rx="1" fill="${TINTA}" fill-opacity="0.28"/>`;
      s += rueda(n(x0 + 4.5), 2.3) + rueda(n(x1 - (i === 0 ? 6 : 4.5)), 2.3);
    }
    return s;
  }
  const objeto = (tipo, x, y, dir, extra) => {
    giro = (x / (3.4 * ESC)) * 180 / Math.PI % 360;
    const dib = tipo === 'tren' ? tren(extra) : tipo === 'bus2' ? OBJ.bus(AMBAR) : tipo === 'bus' ? OBJ.bus(PAPEL) : OBJ[tipo]();
    return `<g class="kit-objeto" data-objeto="${tipo}" data-prueba="si" transform="translate(${n(x)} ${n(y)}) scale(${tipo === 'tren' ? dir : n(dir * ESC)} ${tipo === 'tren' ? 1 : ESC})">${dib}</g>`;
  };

  const pila = (cx, cy, texto, color, ancla = 'middle') => {
    const w = texto.length * 6.4 + 12, x0 = ancla === 'middle' ? cx - w / 2 : ancla === 'end' ? cx - w : cx;
    return `<g class="kit-rotulo"><rect x="${n(x0)}" y="${n(cy - 9)}" width="${n(w)}" height="18" rx="9" fill="${PAPEL}" stroke="${color}" stroke-opacity="0.45" stroke-width="1"/>`
      + `<text x="${n(x0 + w / 2)}" y="${n(cy + 4.2)}" text-anchor="middle" font-size="12" font-weight="700" fill="${color}">${texto}</text></g>`;
  };
  const anchoPila = t => t.length * 6.4 + 12;

  // ---------- La pista ----------
  function pista(d, E) {
    const { ex } = E, rio = d.caso === 'rio', riel = d.caso === 'tren';
    let s = '';
    // Cerros al fondo y la franja del camino, del río o de la vía.
    s += `<path d="M6 ${CAMINO}L46 ${CAMINO - 20}L78 ${CAMINO - 6}L118 ${CAMINO - 27}L160 ${CAMINO - 8}L204 ${CAMINO - 23}L246 ${CAMINO - 7}L284 ${CAMINO - 18}L314 ${CAMINO}Z" fill="${CERRO}" fill-opacity="0.3" data-prueba="si"/>`;
    if (!rio) s += `<rect x="6" y="${CAMINO - 4}" width="${W - 12}" height="${BORDE - CAMINO + 6}" rx="7" fill="${PASTO}" fill-opacity="0.3" data-prueba="si"/>`;
    if (rio) {
      s += `<rect x="6" y="${CAMINO}" width="${W - 12}" height="${BORDE - CAMINO}" rx="6" fill="${AGUA}" fill-opacity="0.3" data-prueba="si"/>`;
      // Las ondas viajan con la corriente: su corrimiento sale de la velocidad del río que da el motor.
      const paso = 28, corr = (((ex(d.moviles[1].v * d.t) - ex(0)) % paso) + paso) % paso;
      for (const [y, d0] of [[CAMINO + 9, 0], [CAMINO + 21, 14], [CAMINO + 33, 5]]) {
        for (let x = 10 - paso + ((corr + d0) % paso); x < W - 22; x += paso) if (x > 9) s += `<path d="M${n(x)} ${y}q3 -2.4 6 0t6 0" fill="none" stroke="${TINTA}" stroke-opacity="0.28" stroke-width="1.2" stroke-linecap="round"/>`;
      }
    } else if (riel) {
      const y = CARRIL[0];
      s += `<rect x="6" y="${y - 2}" width="${W - 12}" height="${BORDE - y + 2}" rx="5" fill="${TINTA}" fill-opacity="0.1" data-prueba="si"/>`;
      for (let x = 12; x < W - 8; x += 9) s += `<path d="M${x} ${y + 0.5}V${y + 5.5}" stroke="${TINTA}" stroke-opacity="0.3" stroke-width="2"/>`;
      s += `<path d="M6 ${y + 1.2}H${W - 6}" stroke="${TINTA}" stroke-opacity="0.65" stroke-width="1.6"/>`;
    } else {
      s += `<rect x="6" y="${CAMINO + 2}" width="${W - 12}" height="${BORDE - CAMINO - 2}" rx="6" fill="${GRIS(30)}" data-prueba="si"/>`;
      if (d.moviles.length > 1) s += `<path d="M12 ${CARRIL[1] + 3.4}H${W - 12}" stroke="${PAPEL}" stroke-width="1.6" stroke-dasharray="9 7"/>`;
      for (const x of [34, 96, 232, 290]) if (d.caso !== 'vuelta' || Math.abs(x - ex(d.largo)) > 22) s += `<g data-prueba="si"><path d="M${x} ${CAMINO + 2}V${CAMINO - 6}" stroke="${TINTA}" stroke-opacity="0.5" stroke-width="1.4"/><circle cx="${x}" cy="${CAMINO - 9}" r="5.5" fill="${PASTO}"/><circle cx="${x}" cy="${CAMINO - 9}" r="5.5" fill="${TINTA}" fill-opacity="0.12"/></g>`;
    }
    // La regla con sus marcas: los mismos números que el eje x de la gráfica.
    const [a, b] = d.rango;
    s += `<path d="M${TX0} ${REGLA}H${TX1}" stroke="${CF}" stroke-width="1.6" stroke-linecap="round"/>`;
    for (let x = Math.ceil(a / 20) * 20; x <= b + 1e-9; x += 20) {
      const g = x % 60 === 0;
      s += `<path d="M${n(ex(x))} ${REGLA}v${g ? 5 : 3}" stroke="${CF}" stroke-width="${g ? 1.6 : 1}"/>`;
      if (g && (b - a <= 300 || x % 120 === 0)) s += `<text x="${n(ex(x))}" y="${REGLA + 16}" text-anchor="middle" font-size="12" fill="${CF}">${f(x, 0)}${x + (b - a <= 300 ? 60 : 120) > b ? ' m' : ''}</text>`;
    }
    return s;
  }

  // Lo propio de cada caso que va detrás de los móviles (el mercado, el muelle) o delante (el túnel).
  function lugar(d, E, delante) {
    const { ex } = E, xD = ex(d.largo);
    if (d.caso === 'tren' && delante) {
      const x0 = ex(0), y = CARRIL[0] + 1;
      const boca = x => `<path d="M${n(x - 5)} ${y}V${y - 12}Q${n(x - 5)} ${y - 19} ${n(x)} ${y - 19}Q${n(x + 5)} ${y - 19} ${n(x + 5)} ${y - 12}V${y}" fill="none" stroke="${TINTA}" stroke-width="1.6"/>`;
      return `<g class="kit-objeto" data-objeto="tunel" data-prueba="si"><path d="M${n(x0 - 5)} ${y}V${y - 13}Q${n(x0 + 4)} ${y - 30} ${n((x0 + xD) / 2)} ${y - 31}Q${n(xD - 4)} ${y - 30} ${n(xD + 5)} ${y - 13}V${y}Z" fill="${CERRO}" fill-opacity="0.55" stroke="${TINTA}" stroke-opacity="0.55" stroke-width="1.4" stroke-linejoin="round"/>${boca(x0)}${boca(xD)}</g>`;
    }
    if (d.caso === 'vuelta' && !delante) {
      const y = CAMINO + 2;
      return `<g class="kit-objeto" data-objeto="mercado" data-prueba="si"><path d="M${n(xD - 9)} ${y}V${y - 13}M${n(xD + 9)} ${y}V${y - 13}" stroke="${TINTA}" stroke-width="1.5"/>`
        + `<path d="M${n(xD - 12)} ${y - 13}L${n(xD - 9)} ${y - 20}H${n(xD + 9)}L${n(xD + 12)} ${y - 13}Z" fill="${GRIS(30)}" stroke="${TINTA}" stroke-width="1.4" stroke-linejoin="round"/>`
        + `<path d="M${n(xD - 4)} ${y - 20}L${n(xD - 5)} ${y - 13}M${n(xD + 4)} ${y - 20}L${n(xD + 5)} ${y - 13}" stroke="${TINTA}" stroke-opacity="0.6" stroke-width="1"/><rect x="${n(xD - 6.5)}" y="${y - 6}" width="13" height="6" rx="1" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.2"/></g>`;
    }
    if (d.caso === 'rio' && !delante) {
      const y = CARRIL[1] - 4;
      return `<g class="kit-objeto" data-objeto="muelle" data-prueba="si"><path d="M${n(xD + 2)} ${y}V${BORDE - 2}M${n(xD + 11)} ${y}V${BORDE - 2}" stroke="${TINTA}" stroke-width="1.6"/>`
        + `<rect x="${n(xD + 0.5)}" y="${y - 3}" width="${n(Math.min(16, W - 8 - xD))}" height="3.6" rx="1" fill="${GRIS(34)}" stroke="${TINTA}" stroke-width="1.2"/></g>`;
    }
    return '';
  }

  // La cota de arriba: qué distancia es D en este caso, con su valor.
  function cota(d, E) {
    const { ex } = E, x0 = ex(0), x1 = ex(d.largo), y = COTA, t = `${COTAS[d.caso] || 'distancia'}: ${f(d.largo, 0)} m`;
    // El extremo derecho se arrastra: el rótulo va en el medio si cabe sin tocarlo; si no, a su derecha o a la izquierda.
    const w = anchoPila(t), cabe = x1 - x0 - 30 >= w;
    const cx = cabe ? (x0 + x1 - 14) / 2 : x1 + 16 + w <= W - 4 ? x1 + 16 + w / 2 : Math.max(4 + w / 2, x0 - 8 - w / 2);
    return `<path d="M${n(x0)} ${y}H${n(x1)}M${n(x0)} ${y - 4}V${y + 6}M${n(x1)} ${y - 4}V${y + 6}" stroke="${CF}" stroke-width="1.6" stroke-linecap="round"/>` + pila(cx, y, t, CF);
  }

  function moviles(d, E) {
    const { ex } = E;
    let s = '', pilas = [];
    for (const m of d.moviles) {
      if (!m.tipo) continue;
      const y = CARRIL[m.carril], x = ex(m.x), dir = m.vAhora < 0 || (m.vAhora === 0 && m.v < 0 && m.vuelve === undefined) ? -1 : 1;
      // Una marca cada 5 s por donde pasó: a velocidad constante quedan a la misma distancia.
      for (let k = 0; k * 5 <= d.t + 1e-9; k++) s += `<circle cx="${n(ex(posicion(m.tramos, k * 5)))}" cy="${y + 2.2}" r="1.7" fill="${CI}"/>`;
      s += objeto(m.tipo, x, m.tipo === 'bote' || m.tipo === 'tronco' ? y - 2 : y, dir, m.tipo === 'tren' ? ex(d.largoTren) - ex(0) : 0);
      const largo = m.tipo === 'tren' ? ex(d.largoTren) - ex(0) : m.tipo === 'moto' || m.tipo === 'tronco' ? 22 : 32;
      pilas.push({ cx: x - dir * Math.min(largo, 60) / 2, t: `${f(m.vAhora, 1)} m/s` });
      // En la regla, la misma marca que en el eje x de la gráfica: ahí está el móvil.
      s += `<path class="fis-marca-regla" d="M${n(x)} ${REGLA - 1.5}l-3.6 -6h7.2Z" fill="${m.tipo === 'bus2' || m.tipo === 'tronco' ? PAPEL : CF}" stroke="${CF}" stroke-width="1.4" stroke-linejoin="round"/>`;
    }
    // Los rótulos de velocidad van en una fila sobre los móviles; si se pisan, se separan hacia los lados.
    pilas.forEach(p => { p.w = anchoPila(p.t); p.cx = Math.max(6 + p.w / 2, Math.min(W - 6 - p.w / 2, p.cx)); });
    if (pilas.length === 2) {
      const [p, q] = pilas[0].cx <= pilas[1].cx ? pilas : [pilas[1], pilas[0]], falta = (p.w + q.w) / 2 + 4 - (q.cx - p.cx);
      if (falta > 0) {
        p.cx -= falta / 2; q.cx += falta / 2;
        if (p.cx < 6 + p.w / 2) { q.cx += 6 + p.w / 2 - p.cx; p.cx = 6 + p.w / 2; }
        if (q.cx > W - 6 - q.w / 2) { p.cx -= q.cx - (W - 6 - q.w / 2); q.cx = W - 6 - q.w / 2; }
      }
    }
    return s + pilas.map(p => pila(p.cx, PILA, p.t, CO)).join('');
  }

  // Ida y vuelta: el desplazamiento es una flecha desde la partida; el recorrido, la línea que fue y volvió.
  function idaVuelta(d, E) {
    if (!d.nado) return '';
    const { ex } = E, x0 = ex(0), x = ex(d.nado.dx), xi = ex(d.nado.ida), y = BORDE + 4;
    let s = `<path d="M${n(x0)} ${CAMINO - 1}H${n(xi)}${d.nado.vuelta > 0 ? `M${n(xi)} ${CAMINO - 3.5}H${n(ex(d.nado.ida - d.nado.vuelta))}` : ''}" fill="none" stroke="${TINTA}" stroke-opacity="0.6" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="1 4"/>`;
    if (x - x0 > 9) s += `<path d="M${n(x0)} ${y}H${n(x - 5)}" stroke="${CF}" stroke-width="3" stroke-linecap="round"/><path d="M${n(x)} ${y}l-7 -3.6v7.2Z" fill="${CF}"/>`;
    else s += `<circle cx="${n(x0)}" cy="${y}" r="2.6" fill="${CF}"/>`;
    return s;
  }

  // La manija de la recta va a los 5 s, o antes si el primer móvil ya llegó (un muelle cercano y un bote rápido).
  const tPend = d => Math.min(T_PEND, d.moviles[0].tramos[1][0]);

  // ---------- La gráfica x–t ----------
  function grafica(d, E) {
    const { gy, gt } = E, [a, b] = d.rango;
    let s = `<rect x="${GX0}" y="${GY1}" width="${GX1 - GX0}" height="${GY0 - GY1}" rx="3" fill="${TINTA}" fill-opacity="0.035"/>`;
    for (let t = 5; t <= d.T; t += 5) s += `<path d="M${n(gt(t))} ${GY1}V${GY0}" stroke="${TINTA}" stroke-opacity="0.12" stroke-width="1"/>`;
    for (let x = Math.ceil(a / 60) * 60; x <= b + 1e-9; x += 60) {
      s += `<path d="M${GX0} ${n(gy(x))}H${GX1}" stroke="${TINTA}" stroke-opacity="${x === 0 ? 0.32 : 0.12}" stroke-width="1"/>`
        + (b - a > 300 && x % 120 !== 0 ? '' : `<text x="${GX0 - 5}" y="${n(gy(x) + 4)}" text-anchor="end" font-size="12" fill="${CF}">${f(x, 0)}</text>`);
    }
    for (let t = 0; t <= d.T; t += 10) s += `<text x="${n(gt(t))}" y="${GY0 + 24}" text-anchor="middle" font-size="12" fill="${CI}">${t}</text>`;
    s += `<path d="M${GX0} ${GY1 - 6}V${GY0}H${GX1 + 6}" fill="none" stroke="${TINTA}" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>`
      + `<text x="6" y="${GY1 - 12}" font-size="12" font-weight="700" fill="${CF}">x (m)</text><text x="${W - 4}" y="${GY0 + 4}" text-anchor="end" font-size="12" font-weight="700" fill="${CI}">t (s)</text>`;
    // La guía de la pendiente: los primeros 5 s del primer móvil, para tomarla con el dedo.
    const m0 = d.moviles[0], tP = tPend(d), x5 = posicion(m0.tramos, tP);
    s += `<path class="fis-guia" d="M${n(gt(0))} ${n(gy(m0.tramos[0][1]))}L${n(gt(tP))} ${n(gy(x5))}" stroke="${CO}" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/>`;
    // El reloj: una línea que barre la gráfica.
    const xt = gt(d.t);
    s += `<path d="M${n(xt)} ${GY1 - 4}V${GY0}" stroke="${CI}" stroke-width="1.5" stroke-opacity="0.8"/>`;
    for (const m of d.moviles) {
      const p = trozo(m.tramos, d.t), u = p[p.length - 1];
      s += `<polyline class="fis-recta" data-movil="${m.id}" points="${p.map(([t, x]) => `${n(gt(t))},${n(gy(x))}`).join(' ')}" fill="none" stroke="${CF}" stroke-width="${m.punteada ? 2.4 : 3.2}" stroke-linecap="round" stroke-linejoin="round"${m.punteada ? ' stroke-dasharray="6 5"' : ''}/>`;
      for (let k = 0; k * 5 <= d.t + 1e-9; k++) s += `<circle cx="${n(gt(k * 5))}" cy="${n(gy(posicion(m.tramos, k * 5)))}" r="2.1" fill="${CI}"/>`;
      // El punto de ahora y su altura llevada al eje x: es la marca de la regla donde está el móvil.
      s += `<path d="M${GX0} ${n(gy(u[1]))}H${n(xt)}" stroke="${CF}" stroke-opacity="0.5" stroke-width="1" stroke-dasharray="2 3"/><path d="M${GX0} ${n(gy(u[1]))}l-6 -3.6v7.2Z" fill="${m.punteada ? PAPEL : CF}" stroke="${CF}" stroke-width="1.4" stroke-linejoin="round"/>`
        + `<circle class="fis-punto" cx="${n(xt)}" cy="${n(gy(u[1]))}" r="4.6" fill="${m.punteada ? PAPEL : CF}" stroke="${m.punteada ? CF : PAPEL}" stroke-width="${m.punteada ? 2.2 : 1.6}"/>`;
    }
    // El instante que importa (encuentro, salida de la cola, vuelta, llegada), cuando ya pasó.
    const M = d.marca;
    if (M && M.ver && Number.isFinite(M.t) && M.t <= d.T + 1e-9) {
      const mx = gt(M.t), my = gy(M.x), der = mx < (GX0 + GX1) / 2, arriba = my > GY1 + 30;
      s += `<path d="M${n(mx)} ${n(my + 7.5)}V${GY0}" stroke="${CI}" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M${n(mx - 7.5)} ${n(my)}H${GX0}" stroke="${CF}" stroke-width="1.4" stroke-dasharray="3 3"/>`
        + `<circle cx="${n(mx)}" cy="${n(my)}" r="7.5" fill="none" stroke="${TINTA}" stroke-width="1.6"/>`
        + `<text x="${n(mx + (der ? 11 : -11))}" y="${n(my + (arriba ? -9 : 17))}" text-anchor="${der ? 'start' : 'end'}" font-size="12" font-weight="700" fill="${TINTA}" stroke="${PAPEL}" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">${M.texto}</text>`;
    }
    const tt = `t = ${f(d.t, 1)} s`, wt = anchoPila(tt);
    s += pila(Math.max(GX0 + wt / 2 + 12, Math.min(W - 4 - wt / 2, xt)), GY1 - 14, tt, CI);
    return s;
  }

  function dibujar(datos) {
    const d = datos, E = escalas(d);
    return `<svg viewBox="0 0 ${W} ${H}" class="kit-svg fis-rectilineo-2d" role="img" aria-label="${String(d.alt || '').replace(/"/g, '&quot;')}" font-family="inherit">`
      + pista(d, E) + lugar(d, E, false) + idaVuelta(d, E) + moviles(d, E) + lugar(d, E, true) + cota(d, E) + grafica(d, E) + '</svg>';
  }

  // Dónde va cada manija y cómo se lee de vuelta lo arrastrado.
  function geometria(datos) {
    const E = escalas(datos), m0 = datos.moviles[0];
    return {
      reloj: { x: E.gt(datos.t), y: GY0 },
      pendiente: { x: E.gt(tPend(datos)), y: E.gy(posicion(m0.tramos, tPend(datos))) }, tPend: tPend(datos),
      distancia: { x: E.ex(datos.largo), y: COTA },
      tDe: px => Math.max(0, Math.min(datos.T, E.gtInv(px))),
      xDe: py => E.gyInv(py), dDe: px => E.exInv(px), x0: m0.tramos[0][1],
    };
  }

  return { id: 'fis-rectilineo-2d', dibujar, alt: d => String((d && d.alt) || ''), geometria, escalas, trozo,
    constantes: { W, H, TX0, TX1, GX0, GX1, GY0, GY1, REGLA, COTA, T_PEND } };
});
