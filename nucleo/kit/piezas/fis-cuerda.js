/*
 * Pieza «fis-cuerda» (22 dic 2026, Ondas mecánicas y sonido; docs/etapa18/propuesta-fisica.ondas-mecanicas.md §2): los
 * objetos de la unidad. Dibujos de prueba (data-prueba): Gerson decide después cuáles reemplaza (docs/plan-calidad.md, M4).
 *
 * Escenas (datos.escena):
 *   'soga'     una soga horizontal que sale de la mano (izquierda) y llega a un poste o pasa por una polea con una pesa
 *              (derecha). La forma la da `perfil` (x en m, y en cm); un lazo de color marca un pedazo de soga; marcas
 *              (la cresta), llaves de medida (λ, A), regla en metros y un nudo donde empieza una soga más gruesa.
 *   'resorte'  un resorte largo estirado sobre el piso, empujado por una mano: cada espira es un aro; una pintada.
 *   'fija'     una cuerda de guitarra entre la cejuela y el puente, con su envolvente punteada, nodos y un vibrador.
 *   'parlante' un parlante sobre un trípode, frentes de onda y un alumno con un sonómetro a la distancia r.
 *   'grafica'  una gráfica de un paso de «Mira»: la dibuja la pieza «ejes» con datos.ejes.
 *
 * Afirmación de la figura: la soga, el resorte y la cuerda están donde dicen sus datos, en una sola escala horizontal
 * (metros) y una vertical (cm) por figura; las alturas van aumentadas para que se vean (lo dice el alt). La pieza no
 * calcula física: dibuja lo que le dan (el perfil lo calcula plantillas/ondas/motor.js).
 *
 * datos comunes: { escena, textos?: [{ x, y, t, ancla, color, peso }], alt?, regla?: true }
 *  soga:     { largo (m), perfil: [[x, y]…] o perfiles: [{ puntos, color?, discontinua?, desde? }], escalaY (px/cm, 7),
 *              fin: 'poste' | 'polea' | 'nada' (sin mano ni poste), union?: x (desde ahí la soga es gruesa), lazo?: { x, y, color }, fantasmasLazo?: [y…],
 *              marcas?: [{ x, y, color, rotulo, lado }], llaves?: [{ de, a, y, color, texto }] (horizontales, en m, a la
 *              altura y en cm), alto?: { x, y, color, texto } (llave vertical de 0 a y), avance?: { texto, color } }
 *  resorte:  { largo, espiras: [x…], marcada?: k, color?, fantasmas?: [x…], avance?: { texto, color } }
 *  fija:     { largo, perfil, envolvente?: [[x, a]…], nodos?: [x…], escalaY, vibrador?: true }
 *  parlante: { rmax, r, frentes?: n, textoR?, colorR?, sonometro?: '80 dB', colorS?, dos?: true (dos parlantes), cota?: false (sin la cota de r, si el ejercicio no la usa) }
 * estado = {} o, para «Mira», datos = { pasos: [datos…] } con estado = { paso: k }.
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Solo var(--c-*) y currentColor. Ancho 320, alto 200.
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
  const W = 320, H = 200, X0 = 44, X1 = 292, Y0 = 92, PISO = 158, REGLA = 176, TXT = 14;
  const n = T.n, col = T.color;

  const elegido = (d, e) => (d && Array.isArray(d.pasos) ? d.pasos[Math.max(0, Math.min(d.pasos.length - 1, (e && e.paso) || 0))] : d) || {};
  const ejes = el => (el.escena === 'grafica' && Kit.piezas && Kit.piezas.ejes ? Kit.piezas.ejes : null);

  function caja(ctx, x, y, t, o = {}) {
    const tam = o.tam || TXT, peso = o.peso || 600, ancla = o.ancla || 'middle';
    const w = T.ancho(t, tam, peso), xx = T.encajar(x, t, ancla, { tam, peso, min: 4, max: W - 4 });
    const izq = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
    ctx.cajas.push({ x0: izq, x1: izq + w, y0: y - tam * 0.78, y1: y + tam * 0.22, t });
    return T.rotulo(xx, y, t, { ancla, peso, color: o.color, tam, min: 4, max: W - 4 });
  }

  const escalaX = d => (X1 - X0) / (d.largo || 4);
  const px = (d, x) => X0 + x * escalaX(d);
  const py = (d, y) => Y0 - y * (d.escalaY || 7);
  const camino = (d, pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${n(px(d, p[0]))} ${n(py(d, p[1]))}`).join('');

  function mano(x, y) {
    return `<g class="kit-objeto" data-objeto="mano" data-prueba="si"><path d="M4 ${n(y + 16)}L${n(x - 12)} ${n(y + 4)}" stroke="currentColor" stroke-width="7" stroke-linecap="round" fill="none"/>`
      + `<rect x="${n(x - 16)}" y="${n(y - 9)}" width="16" height="18" rx="7" fill="var(--card)" stroke="currentColor" stroke-width="2"/></g>`;
  }
  function regla(ctx, d) {
    const L = d.largo || 4, paso = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50].find(q => L / q <= 8 + 1e-9) || 100;
    const marcas = [];
    for (let x = 0; x <= L + 1e-9; x += paso) marcas.push(x);
    // El largo entero también lleva su marca, si no queda pegado a la anterior (auditoría, 23 dic: una cuerda de 2,4 m).
    if (L - marcas[marcas.length - 1] >= 0.75 * paso - 1e-9) marcas.push(L);
    let s = T.eje(px(d, 0), px(d, L), REGLA, { marcas: marcas.map(x => px(d, x)) });
    for (const x of marcas) s += caja(ctx, px(d, x), REGLA + 16, `${String(Math.round(x * 100) / 100).replace('.', ',')}`, { peso: 400, tam: 14 });
    s += caja(ctx, W - 6, REGLA - 6, 'x (m)', { ancla: 'end', peso: 400 });
    return s;
  }
  function llave(ctx, d, l) {
    const x1 = px(d, l.de), x2 = px(d, l.a), y = py(d, l.y) - 10;
    let s = `<path d="M${n(x1)} ${n(y + 6)}V${n(y)}H${n(x2)}V${n(y + 6)}" fill="none" stroke="${col(l.color)}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (l.texto) s += caja(ctx, (x1 + x2) / 2, y - 6, l.texto, { color: l.color });
    return s;
  }

  function soga(ctx, d) {
    let s = '';
    const perfiles = d.perfiles || (d.perfil ? [{ puntos: d.perfil }] : []);
    const y0 = perfiles[0] && perfiles[0].puntos.length ? perfiles[0].puntos[0][1] : 0;
    const L = d.largo || 4;
    // el fin de la soga: poste o polea con pesa
    if (d.fin === 'nada') {
      // un tramo de soga larga, sin mano ni poste a la vista
    } else if (d.fin === 'polea') {
      // Polea en el borde de una mesa y pesa colgada, grandes para que se reconozcan (auditoría, 23 dic).
      s += `<g class="kit-objeto" data-objeto="polea" data-prueba="si"><rect x="${X1 - 40}" y="${Y0 + 12}" width="42" height="8" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5"/>`
        + `<path d="M${X1 - 30} ${Y0 + 20}V${PISO}M${X1 + 6} ${Y0 + 12}L${X1 + 4} ${Y0}" stroke="currentColor" stroke-width="3"/>`
        + `<circle cx="${X1 + 4}" cy="${Y0}" r="12" fill="var(--card)" stroke="currentColor" stroke-width="2.5"/><circle cx="${X1 + 4}" cy="${Y0}" r="3" fill="currentColor"/>`
        + `<path d="M${X1 + 16} ${Y0}V${Y0 + 28}" stroke="currentColor" stroke-width="2"/></g>`
        + `<g class="kit-objeto" data-objeto="pesa" data-prueba="si"><path d="M${X1 + 12} ${Y0 + 34}Q${X1 + 16} ${Y0 + 26} ${X1 + 20} ${Y0 + 34}" fill="none" stroke="currentColor" stroke-width="2"/>`
        + `<path d="M${X1 + 6} ${Y0 + 58}L${X1 + 9} ${Y0 + 34}H${X1 + 23}L${X1 + 26} ${Y0 + 58}Z" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></g>`;
    } else {
      s += `<g class="kit-objeto" data-objeto="poste" data-prueba="si"><rect x="${X1}" y="${Y0 - 40}" width="10" height="${PISO - Y0 + 40}" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/></g>`;
    }
    if (d.fin !== 'nada') s += `<line x1="4" y1="${PISO}" x2="${W - 4}" y2="${PISO}" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.5"/>`;
    // la línea de la soga quieta, tenue
    s += `<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4" stroke-opacity="0.45"/>`;
    for (const p of perfiles) {
      const pts = p.puntos.filter(q => q[0] >= -1e-9 && q[0] <= L + 1e-9);
      if (d.union !== undefined && !p.discontinua) {
        const a = pts.filter(q => q[0] <= d.union + 1e-9), b = pts.filter(q => q[0] >= d.union - 1e-9);
        s += `<path d="${camino(d, a)}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`;
        s += `<path d="${camino(d, b)}" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>`;
      } else {
        s += `<path d="${camino(d, pts)}" fill="none" stroke="${p.color ? col(p.color) : 'currentColor'}" stroke-width="${p.discontinua ? 2 : 3}" stroke-linejoin="round"${p.discontinua ? ' stroke-dasharray="6 4" stroke-opacity="0.7"' : ''}/>`;
      }
    }
    if (d.union !== undefined) {
      const yu = perfiles[0] ? (perfiles[0].puntos.find(q => q[0] >= d.union - 1e-9) || [0, 0])[1] : 0;
      s += `<circle cx="${n(px(d, d.union))}" cy="${n(py(d, yu))}" r="5" fill="currentColor"/>`;
    }
    if (d.mano !== false && d.fin !== 'nada') s += mano(X0, py(d, y0));
    if (d.lazo) {
      for (const yf of d.fantasmasLazo || []) s += `<circle cx="${n(px(d, d.lazo.x))}" cy="${n(py(d, yf))}" r="5" fill="none" stroke="${col(d.lazo.color || 'i')}" stroke-width="1.5" stroke-dasharray="2 2"/>`;
      const x = px(d, d.lazo.x), y = py(d, d.lazo.y), c = col(d.lazo.color || 'i');
      s += `<g class="kit-objeto" data-objeto="lazo" data-prueba="si"><path d="M${n(x)} ${n(y)}L${n(x - 8)} ${n(y - 6)}L${n(x - 8)} ${n(y + 6)}ZM${n(x)} ${n(y)}L${n(x + 8)} ${n(y - 6)}L${n(x + 8)} ${n(y + 6)}Z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`
        + `<circle cx="${n(x)}" cy="${n(y)}" r="3" fill="${c}"/></g>`;
    }
    for (const m of d.marcas || []) {
      const x = px(d, m.x), y = py(d, m.y), c = col(m.color);
      s += `<circle cx="${n(x)}" cy="${n(y)}" r="5.5" fill="${c}" stroke="var(--card)" stroke-width="1.5"/>`;
      if (m.rotulo) s += caja(ctx, x, m.lado === 'abajo' ? y + 22 : y - 12, m.rotulo, { color: m.color });
    }
    for (const l of d.llaves || []) s += llave(ctx, d, l);
    if (d.alto) {
      const x = px(d, d.alto.x), y1 = py(d, 0), y2 = py(d, d.alto.y);
      s += `<path d="M${n(x - 5)} ${n(y1)}H${n(x)}V${n(y2)}H${n(x - 5)}" fill="none" stroke="${col(d.alto.color)}" stroke-width="2"/>`;
      if (d.alto.texto) s += caja(ctx, x + 6, (y1 + y2) / 2 + 5, d.alto.texto, { color: d.alto.color, ancla: 'start' });
    }
    if (d.avance) s += avance(ctx, d.avance, 24);
    return s;
  }
  // Flecha de avance arriba a la derecha, con su texto después: la flecha termina antes del texto.
  function avance(ctx, a, y) {
    const w = a.texto ? T.ancho(a.texto, TXT, 600) : 0, x1 = W - 8 - w - (a.texto ? 8 : 0), x0 = Math.max(8, x1 - 70);
    let s = T.flecha(x0, y, x1, y, { color: a.color, grosor: 3 });
    if (a.texto) s += caja(ctx, W - 8, y + 5, a.texto, { color: a.color, ancla: 'end' });
    return s;
  }

  function resorte(ctx, d) {
    let s = `<line x1="4" y1="${PISO}" x2="${W - 4}" y2="${PISO}" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.5"/>`;
    const yc = Y0 + 14;
    s += `<g class="kit-objeto" data-objeto="resorte" data-prueba="si">`;
    (d.espiras || []).forEach((x, k) => {
      if (k === d.marcada) return;
      s += `<ellipse cx="${n(px(d, x))}" cy="${yc}" rx="3" ry="18" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    });
    s += '</g>';
    for (const x of d.fantasmas || []) s += `<ellipse cx="${n(px(d, x))}" cy="${yc}" rx="3.5" ry="18" fill="none" stroke="${col(d.color || 'i')}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    if (d.marcada !== undefined && d.espiras) s += `<ellipse cx="${n(px(d, d.espiras[d.marcada]))}" cy="${yc}" rx="3.5" ry="18" fill="none" stroke="${col(d.color || 'i')}" stroke-width="4"/>`;
    s += `<g class="kit-objeto" data-objeto="mano" data-prueba="si"><rect x="${X0 - 14}" y="${yc - 22}" width="8" height="44" rx="3" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
      + `<path d="M4 ${yc + 8}L${X0 - 14} ${yc}" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></g>`;
    if (d.avance) s += avance(ctx, d.avance, 34);
    return s;
  }

  function fija(ctx, d) {
    let s = `<g class="kit-objeto" data-objeto="guitarra" data-prueba="si"><rect x="${X0 - 18}" y="${Y0 + 30}" width="${X1 - X0 + 36}" height="16" rx="6" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/>`
      + `<path d="M${X0 - 6} ${Y0 + 30}L${X0} ${Y0}L${X0 + 6} ${Y0 + 30}ZM${X1 - 6} ${Y0 + 30}L${X1} ${Y0}L${X1 + 6} ${Y0 + 30}Z" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></g>`;
    if (d.envolvente) {
      s += `<path d="${camino(d, d.envolvente)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4" stroke-opacity="0.7"/>`;
      s += `<path d="${camino(d, d.envolvente.map(p => [p[0], -p[1]]))}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4" stroke-opacity="0.7"/>`;
    }
    if (d.perfil) s += `<path d="${camino(d, d.perfil)}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`;
    for (const x of d.nodos || []) s += `<circle cx="${n(px(d, x))}" cy="${Y0}" r="4" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
    // Vibrador: una caja con una onda dibujada, su cable y la varilla que toca la cuerda (auditoría, 23 dic).
    if (d.vibrador) s += `<g class="kit-objeto" data-objeto="vibrador" data-prueba="si"><rect x="${X0 - 38}" y="${Y0 - 58}" width="34" height="26" rx="4" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
      + `<path d="M${X0 - 33} ${Y0 - 45}q3.5 -7 7 0t7 0t7 0t7 0" fill="none" stroke="currentColor" stroke-width="1.8"/>`
      + `<path d="M${X0 - 38} ${Y0 - 40}C${X0 - 44} ${Y0 - 30} ${X0 - 34} ${Y0 - 22} ${X0 - 42} ${Y0 - 10}" fill="none" stroke="currentColor" stroke-width="1.5"/>`
      + `<path d="M${X0 - 14} ${Y0 - 32}L${X0 + 6} ${Y0 - 2}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></g>`;
    for (const m of d.marcas || []) {
      const x = px(d, m.x), y = py(d, m.y);
      s += `<circle cx="${n(x)}" cy="${n(y)}" r="5" fill="${col(m.color)}"/>`;
      if (m.rotulo) s += caja(ctx, x, m.lado === 'abajo' ? y + 22 : y - 12, m.rotulo, { color: m.color });
    }
    for (const l of d.llaves || []) s += llave(ctx, d, l);
    return s;
  }

  function parlante(ctx, d) {
    const RX = 54, RX1 = 288, rmax = d.rmax || 10, xr = r => RX + (RX1 - RX) * r / rmax, yc = 88;
    let s = `<line x1="4" y1="${PISO}" x2="${W - 4}" y2="${PISO}" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.5"/>`;
    for (let k = 1; k <= (d.frentes || 4); k++) {
      const R = (RX1 - RX) * k / ((d.frentes || 4) + 0.5), a = Math.min(0.7, Math.asin(Math.min(1, 60 / R)));
      s += `<path d="M${n(RX + R * Math.cos(a))} ${n(yc - R * Math.sin(a))}A${n(R)} ${n(R)} 0 0 1 ${n(RX + R * Math.cos(a))} ${n(yc + R * Math.sin(a))}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.35"/>`;
    }
    // Uno o dos parlantes (datos.dos), cada uno con su cono y su tweeter, sobre un trípode.
    const caja1 = (x0, w) => `<rect x="${x0}" y="${yc - 24}" width="${w}" height="48" rx="4" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
      + `<circle cx="${x0 + w / 2}" cy="${yc + 6}" r="${n(w / 3)}" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/><circle cx="${x0 + w / 2}" cy="${yc - 13}" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    s += `<g class="kit-objeto" data-objeto="parlante" data-prueba="si">${d.dos ? caja1(4, 24) + caja1(28, 24) : caja1(22, 30)}`
      + `<path d="M37 ${yc + 24}V${PISO - 22}M37 ${PISO - 22}L24 ${PISO}M37 ${PISO - 22}L50 ${PISO}" stroke="currentColor" stroke-width="2" fill="none"/></g>`;
    if (d.r !== undefined) {
      const x = xr(d.r), cab = PISO - 52;
      // El alumno sostiene el sonómetro en la mano derecha, lejos del parlante: cuerpo con pantalla y micrófono arriba.
      s += `<g class="kit-objeto" data-objeto="persona" data-prueba="si"><circle cx="${n(x)}" cy="${cab}" r="8" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
        + `<path d="M${n(x)} ${cab + 8}V${PISO - 18}M${n(x)} ${PISO - 18}L${n(x - 8)} ${PISO}M${n(x)} ${PISO - 18}L${n(x + 8)} ${PISO}M${n(x)} ${cab + 15}L${n(x + 12)} ${cab + 24}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none"/></g>`
        + `<g class="kit-objeto" data-objeto="sonometro" data-prueba="si"><path d="M${n(x + 16)} ${cab + 12}V${cab + 5}" stroke="currentColor" stroke-width="2"/><circle cx="${n(x + 16)}" cy="${cab + 2}" r="4" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.5"/>`
        + `<rect x="${n(x + 10)}" y="${cab + 12}" width="12" height="22" rx="3" fill="var(--card)" stroke="currentColor" stroke-width="1.8"/><rect x="${n(x + 12)}" y="${cab + 15}" width="8" height="6" fill="currentColor" fill-opacity="0.35"/></g>`;
      if (d.cota !== false) s += `<path d="M${RX} ${PISO + 6}V${PISO + 12}H${n(x)}V${PISO + 6}" fill="none" stroke="${col(d.colorR)}" stroke-width="2"/>`;
      if (d.textoR) s += caja(ctx, (RX + x) / 2, PISO + 30, d.textoR, { color: d.colorR });
      // La lectura del sonómetro va junto al aparato: a su derecha, o a la izquierda de la cabeza si no cabe.
      if (d.sonometro) s += x + 26 + T.ancho(d.sonometro, TXT, 600) <= W - 4 ? caja(ctx, x + 26, cab + 4, d.sonometro, { color: d.colorS, ancla: 'start' })
        : caja(ctx, x - 12, cab + 4, d.sonometro, { color: d.colorS, ancla: 'end' });
    }
    return s;
  }

  function construir(d0, e) {
    const d = elegido(d0, e), ctx = { cajas: [] };
    let s = '';
    if (d.escena === 'resorte') s += resorte(ctx, d);
    else if (d.escena === 'fija') s += fija(ctx, d);
    else if (d.escena === 'parlante') s += parlante(ctx, d);
    else s += soga(ctx, d);
    if (d.regla && d.escena !== 'parlante') s += regla(ctx, d);
    for (const t of d.textos || []) s += caja(ctx, t.x, t.y, t.t, { ancla: t.ancla || 'start', color: t.color, peso: t.peso || 600 });
    return { s, ctx, d };
  }

  function alt(d0, e) {
    const d = elegido(d0, e);
    if (d.alt) return d.alt;
    const nombres = { soga: 'Una soga agitada por una mano, atada a un poste', resorte: 'Un resorte largo estirado sobre el piso, empujado por una mano',
      fija: 'Una cuerda de guitarra fija entre la cejuela y el puente', parlante: 'Un parlante sobre un trípode y un alumno con un sonómetro' };
    const t = (d.textos || []).map(x => x.t).join('; ');
    const finSoga = { poste: 'Una soga agitada por una mano, atada a un poste', polea: 'Una soga agitada por una mano, que pasa por una polea y sostiene una pesa', nada: 'Un tramo de soga con una onda' };
    if (d.escena === 'soga' || !d.escena) nombres.soga = finSoga[d.fin || 'poste'] || nombres.soga;
    return `${nombres[d.escena] || nombres.soga}. Alturas aumentadas para que se vean.${t ? ' ' + t + '.' : ''}`;
  }
  function dibujar(d0, e) {
    const el = elegido(d0, e), E = ejes(el);
    if (E) return E.dibujar(el.ejes, {});
    return T.svg(W, H, construir(d0, e).s, { alt: alt(d0, e) });
  }
  // Para las pruebas: las cajas de los rótulos, en px del lienzo.
  function cajas(d0, e) { const el = elegido(d0, e); return ejes(el) ? [] : construir(d0, e).ctx.cajas; }

  return { id: 'fis-cuerda', dibujar, alt, cajas, constantes: { W, H, X0, X1, Y0 } };
});
