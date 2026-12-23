/*
 * Pieza «alg-tipos» (23 dic 2026, Etapa 19): los objetos de la unidad «Tipos de funciones e inversa»
 * (contenido/teoria/algebra/tipos-de-funciones-e-inversa.js; docs/etapa19/propuesta-algebra-funciones-inversa.md). Dibujo
 * de prueba (data-prueba): Gerson decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: cada tipo de función se ve primero en un objeto conocido. El arco de un puente es igual a los
 * dos lados del centro (par); una ruta sube y después baja (monótona por tramos); a cada alumno le toca su casillero y
 * puede sobrar uno (inyectiva sin ser sobreyectiva); un termómetro de dos escalas se lee en los dos sentidos (inversa); un
 * tanque se vacía y ahí termina su fórmula (dominio de un modelo).
 *
 * datos = { objeto: 'puente' | 'ruta' | 'casilleros' | 'termometro' | 'tanque', arriba: segs | texto | null,
 *   nivel: 0 a 1 (solo el tanque: qué fracción está llena) }.
 * segs: [[texto, color, peso], …] (color 'o' | 'i' | 'f' | null). estado = {} (no cambia nada).
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Ancho 320, alto 200. Colores: tinta (currentColor) y
 * var(--c-o | i | f): naranja para la entrada, turquesa para la salida y violeta para lo que se pide. Nunca carmín ni verde.
 * geometria(datos) da las cajas de los objetos que no deben encimarse y de los textos, para la prueba de encuadre.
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
  const W = 320, H = 200, M = 4, TAM = 13;
  const n2 = T.n;
  const segsDe = x => (x === null || x === undefined || x === false ? [] : Array.isArray(x) ? x : [[String(x), null, 700]]);
  const anchoSegs = (segs, tam) => segs.reduce((a, s) => a + T.ancho(s[0], tam, s[2] || 400), 0);
  function ponTexto(textos, que, x, y, segs, ancla = 'start', tam = TAM) {
    const w = anchoSegs(segs, tam), x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
    textos.push({ que, txt: segs.map(s => s[0]).join(''), x0, x1: x0 + w, y0: y - tam * 0.8, y1: y + tam * 0.25, segs, x, y, tam, ancla });
  }
  function texto(t) {
    const spans = t.segs.map(([s, c, p]) => `<tspan fill="${T.color(c)}"${p && p !== 400 ? ` font-weight="${p}"` : ''}>${T.esc(s)}</tspan>`).join('');
    return `<text class="kit-txt" x="${n2(t.x)}" y="${n2(t.y)}" font-size="${t.tam}"${t.ancla !== 'start' ? ` text-anchor="${t.ancla}"` : ''} style="font-variant-numeric:tabular-nums">${spans}</text>`;
  }
  const caja = (que, x0, y0, x1, y1, extra = {}) => Object.assign({ que, x0, y0, x1, y1 }, extra);
  const linea = (pts, c, w = 2, extra = '') => `<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${n2(p[0])} ${n2(p[1])}`).join('')}" fill="none" stroke="${T.color(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

  // ---------- Puente de arco: los cables a la misma distancia del centro miden lo mismo ----------
  // El arco es una parábola sobre el tablero: alto 100 px en el centro y 0 a 120 px de él.
  const P_CX = 160, P_TAB = 156, P_ALTO = 96, P_MEDIO = 124;
  const arcoY = px => P_TAB - P_ALTO * (1 - ((px - P_CX) / P_MEDIO) ** 2);
  function geoPuente(d) {
    const objetos = [], textos = [];
    const arriba = segsDe(d.arriba);
    if (arriba.length) ponTexto(textos, 'arriba', W / 2, M + 14, arriba, 'middle');
    for (const k of [-90, -60, -30, 30, 60, 90]) { const x = P_CX + k; objetos.push(caja('cable', x - 1.5, arcoY(x), x + 1.5, P_TAB, { k, x })); }
    ponTexto(textos, 'menos-x', P_CX - 60, P_TAB + 20, [['−x', 'f', 700]], 'middle');
    ponTexto(textos, 'mas-x', P_CX + 60, P_TAB + 20, [['x', 'o', 700]], 'middle');
    ponTexto(textos, 'centro', P_CX, P_TAB + 20, [['0', null, 400]], 'middle');
    return { tipo: 'puente', d, objetos, textos };
  }
  function dibPuente(g) {
    let s = '';
    const arco = [];
    for (let i = 0; i <= 48; i++) { const x = P_CX - P_MEDIO + (2 * P_MEDIO) * i / 48; arco.push([x, arcoY(x)]); }
    s += linea(arco, null, 3.2);
    // Lector en frío (23 dic): el tablero es una franja gruesa que sigue más allá del arco, y el arco apoya en dos
    // estribos de piedra sobre el río: se lee como un puente, no como un arco suelto.
    s += `<rect x="8" y="${P_TAB - 3}" width="304" height="7" rx="1.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/>`;
    for (const xe of [P_CX - P_MEDIO, P_CX + P_MEDIO]) s += `<path d="M${xe - 9} ${P_TAB + 4}L${xe + 9} ${P_TAB + 4}L${xe + 12} ${P_TAB + 24}L${xe - 12} ${P_TAB + 24}Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4"/>`;
    // El río bajo el tablero: dos ondas tenues.
    s += `<path d="M24 ${P_TAB + 30}q16 -6 32 0t32 0t32 0" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.4"/>`;
    s += `<path d="M200 ${P_TAB + 30}q16 -6 32 0t32 0t32 0" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.4"/>`;
    // El eje de simetría: una línea punteada vertical por el centro.
    s += `<path d="M${P_CX} ${P_TAB - P_ALTO - 10}V${P_TAB + 6}" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    for (const o of g.objetos) {
      const c = o.k === -60 ? 'f' : o.k === 60 ? 'o' : null;
      s += linea([[o.x, arcoY(o.x)], [o.x, P_TAB]], c, c ? 2.6 : 1.4);
    }
    return s;
  }

  // ---------- Ruta en bicicleta: un perfil que sube hasta la cumbre y después baja ----------
  const R_PTS = [[20, 160], [70, 128], [120, 92], [160, 66], [196, 80], [240, 112], [300, 146]];
  function geoRuta(d) {
    const objetos = [], textos = [];
    const arriba = segsDe(d.arriba);
    if (arriba.length) ponTexto(textos, 'arriba', W / 2, M + 14, arriba, 'middle');
    objetos.push(caja('ciclista', 150, 38, 172, 60));
    // Segunda auditoría (23 dic), Regla 4: el perfil entero es la salida (la altura) y va en su color; «sube» y «baja» son
    // rótulos, sin color de variable. Cada eje lleva el color de su variable: la distancia es la entrada.
    ponTexto(textos, 'sube', 70, 156, [['sube', null, 700]], 'middle');
    ponTexto(textos, 'baja', 248, 166, [['baja', null, 700]], 'middle');
    ponTexto(textos, 'km', 300, 188, [['distancia recorrida', 'o', 400]], 'end', 12);
    // Lector en frío (23 dic): el eje vertical también lleva su nombre.
    ponTexto(textos, 'alto', 20, 40, [['altura', 'i', 400]], 'start', 12);
    return { tipo: 'ruta', d, objetos, textos };
  }
  function dibRuta(g) {
    let s = `<path d="M${R_PTS.map(p => `${n2(p[0])} ${n2(p[1])}`).join('L')}L300 176L20 176Z" fill="currentColor" fill-opacity="0.08"/>`;
    // Los dos ejes del perfil: altura (vertical) y distancia recorrida (horizontal), con su flecha.
    s += `<path d="M12 178V48M8 54L12 46L16 54M12 178H306M300 174L308 178L300 182" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += linea(R_PTS, 'i', 3.2);
    // El ciclista en la cumbre: dos ruedas y el cuerpo.
    s += `<circle cx="154" cy="56" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="168" cy="56" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    s += `<path d="M154 56L160 48L168 56M160 48L163 42" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="164" cy="40" r="2.4" fill="currentColor"/>`;
    return s;
  }

  // ---------- Casilleros: a cada alumno, su casillero; uno queda libre ----------
  const C_NOMBRES = ['Ana', 'Beto', 'Carla'], C_Y0 = 64, C_DY = 34;
  function geoCasilleros(d) {
    const objetos = [], textos = [];
    const arriba = segsDe(d.arriba);
    if (arriba.length) ponTexto(textos, 'arriba', W / 2, M + 14, arriba, 'middle');
    ponTexto(textos, 'col-a', 64, 44, [['alumnos', 'o', 700]], 'middle');
    ponTexto(textos, 'col-b', 240, 44, [['casilleros', 'i', 700]], 'middle');
    C_NOMBRES.forEach((nom, k) => ponTexto(textos, `nom-${k}`, 64, C_Y0 + k * C_DY + 5, [[nom, null, 400]], 'middle'));
    for (let k = 0; k < 4; k++) {
      const y = C_Y0 - 13 + k * C_DY;
      objetos.push(caja('casillero', 220, y, 260, y + 26, { k }));
      ponTexto(textos, `num-${k}`, 240, y + 18, [[String(k + 1), k === 3 ? null : 'i', 700]], 'middle');
    }
    return { tipo: 'casilleros', d, objetos, textos };
  }
  function dibCasilleros(g) {
    let s = '';
    for (const o of g.objetos) {
      const lleno = o.k < 3;
      s += `<rect x="${n2(o.x0)}" y="${n2(o.y0)}" width="${n2(o.x1 - o.x0)}" height="${n2(o.y1 - o.y0)}" rx="3" fill="${lleno ? T.color('i') : 'none'}" fill-opacity="0.14" stroke="${lleno ? T.color('i') : 'currentColor'}" stroke-width="2"${lleno ? '' : ' stroke-dasharray="4 3"'}/>`;
    }
    // Las flechas: de cada nombre a su casillero (Ana al 1, Beto al 2, Carla al 3).
    for (let k = 0; k < 3; k++) {
      const y = C_Y0 + k * C_DY;
      s += linea([[96, y], [212, y]], 'o', 1.8);
      s += `<path d="M206 ${n2(y - 4)}L213 ${n2(y)}L206 ${n2(y + 4)}" fill="none" stroke="${T.color('o')}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    return s;
  }

  // ---------- Termómetro de dos escalas: °C a la izquierda, °F a la derecha ----------
  // F = 1,8 · C + 32: 0 °C ↔ 32 °F, 50 °C ↔ 122 °F, 100 °C ↔ 212 °F.
  const TM_X = 160, TM_Y0 = 40, TM_Y1 = 150;   // el tubo va de 100 °C (arriba) a 0 °C (abajo)
  const tmY = c => TM_Y1 - (TM_Y1 - TM_Y0) * c / 100;
  function geoTermometro(d) {
    const objetos = [], textos = [];
    const arriba = segsDe(d.arriba);
    if (arriba.length) ponTexto(textos, 'arriba', W / 2, M + 14, arriba, 'middle');
    for (const c of [0, 50, 100]) {
      ponTexto(textos, `c-${c}`, TM_X - 22, tmY(c) + 5, [[`${c} °C`, 'o', 700]], 'end');
      ponTexto(textos, `f-${c}`, TM_X + 22, tmY(c) + 5, [[`${Math.round(1.8 * c + 32)} °F`, 'i', 700]], 'start');
    }
    objetos.push(caja('tubo', TM_X - 7, TM_Y0 - 8, TM_X + 7, TM_Y1 + 6));
    objetos.push(caja('bulbo', TM_X - 13, TM_Y1 + 8, TM_X + 13, TM_Y1 + 34));
    return { tipo: 'termometro', d, objetos, textos };
  }
  function dibTermometro() {
    let s = `<rect x="${TM_X - 7}" y="${TM_Y0 - 8}" width="14" height="${TM_Y1 - TM_Y0 + 22}" rx="7" fill="none" stroke="currentColor" stroke-width="2"/>`;
    s += `<circle cx="${TM_X}" cy="${TM_Y1 + 21}" r="13" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/>`;
    // La columna del líquido hasta 50 °C.
    s += `<rect x="${TM_X - 3}" y="${n2(tmY(50))}" width="6" height="${n2(TM_Y1 + 12 - tmY(50))}" rx="3" fill="currentColor" fill-opacity="0.55"/>`;
    for (const c of [0, 50, 100]) s += linea([[TM_X - 16, tmY(c)], [TM_X + 16, tmY(c)]], null, 1.6);
    for (let c = 10; c < 100; c += 10) if (c !== 50) s += linea([[TM_X - 11, tmY(c)], [TM_X + 11, tmY(c)]], null, 1, ' stroke-opacity="0.5"');
    return s;
  }

  // ---------- Tanque elevado: el agua baja hasta que se vacía ----------
  const TQ = { x0: 112, x1: 208, y0: 34, y1: 112 };
  function geoTanque(d) {
    const objetos = [], textos = [];
    const arriba = segsDe(d.arriba);
    const nivel = Math.max(0, Math.min(1, d.nivel === undefined ? 0.6 : +d.nivel || 0));
    if (arriba.length) ponTexto(textos, 'arriba', W / 2, M + 14, arriba, 'middle');
    objetos.push(caja('tanque', TQ.x0, TQ.y0, TQ.x1, TQ.y1));
    objetos.push(caja('llave', 224, 150, 246, 166));
    ponTexto(textos, 'v', TQ.x0 - 10, TQ.y1 - (TQ.y1 - TQ.y0) * nivel + 5, [['V', 'i', 700]], 'end');
    return { tipo: 'tanque', d, objetos, textos, nivel };
  }
  function dibTanque(g) {
    const alto = (TQ.y1 - TQ.y0) * g.nivel;
    let s = `<rect x="${TQ.x0}" y="${TQ.y0}" width="${TQ.x1 - TQ.x0}" height="${TQ.y1 - TQ.y0}" rx="6" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
    if (alto > 2) s += `<rect x="${TQ.x0 + 2}" y="${n2(TQ.y1 - alto)}" width="${TQ.x1 - TQ.x0 - 4}" height="${n2(Math.max(0, alto - 2))}" rx="4" fill="${T.color('i')}" fill-opacity="0.35"/>`;
    // Las patas de la torre y el tubo con su llave.
    s += linea([[124, TQ.y1], [116, 190]], null, 2.4) + linea([[196, TQ.y1], [204, 190]], null, 2.4) + linea([[120, 150], [200, 150]], null, 1.4);
    s += linea([[TQ.x1, 100], [236, 100], [236, 150]], null, 2.4);
    s += `<rect x="224" y="150" width="22" height="16" rx="3" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/>`;
    s += `<path d="M236 166v8M232 182v4M240 186v4" stroke="${T.color('i')}" stroke-width="2" stroke-linecap="round"/>`;
    return s;
  }

  const GEO = { puente: geoPuente, ruta: geoRuta, casilleros: geoCasilleros, termometro: geoTermometro, tanque: geoTanque };
  const DIB = { puente: dibPuente, ruta: dibRuta, casilleros: dibCasilleros, termometro: dibTermometro, tanque: dibTanque };
  function geometria(datos) {
    const d = datos || {};
    return (GEO[d.objeto] || geoPuente)(d);
  }
  function dibujar(datos, estado = {}) {
    const g = geometria(datos, estado);
    const cuerpo = DIB[g.tipo](g);
    const ts = g.textos.map(texto).join('');
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${g.tipo}" data-prueba="si">${cuerpo}${ts}</g>`, { alt: alt(datos) });
  }
  const ALT = {
    puente: 'Puente de arco visto de frente: los cables a la misma distancia del centro, en x y en −x, tienen el mismo largo',
    ruta: 'Perfil de una ruta en bicicleta: el camino sube hasta la cumbre, donde está el ciclista, y después baja',
    casilleros: 'Tres alumnos, Ana, Beto y Carla, con una flecha cada uno a su casillero, el 1, el 2 y el 3; el casillero 4 queda libre',
    termometro: 'Termómetro con dos escalas: 0 °C junto a 32 °F, 50 °C junto a 122 °F y 100 °C junto a 212 °F',
    tanque: 'Tanque de agua sobre una torre, con un tubo y una llave abajo; el nivel V del agua baja al abrir la llave',
  };
  function alt(datos) {
    const g = geometria(datos), txt = g.textos.filter(t => t.que === 'arriba').map(t => t.txt).join('; ');
    return `${ALT[g.tipo]}${txt ? `. ${txt}` : ''}.`;
  }
  function cabe(datos) {
    const g = geometria(datos);
    return [...g.objetos, ...g.textos].every(q => q.x0 >= M - 1e-9 && q.y0 >= M - 1e-9 && q.x1 <= W - M + 1e-9 && q.y1 <= H - M + 1e-9);
  }
  return { id: 'alg-tipos', dibujar, alt, geometria, cabe, constantes: { W, H, M } };
});
