/*
 * Pieza «quim-ambiente» (Ambiente y química aplicada, 23 dic 2026; dibujo de prueba de la sesión, plan-calidad M4): tres
 * maquetas en corte, contables.
 *   planta: tres tanques en fila (mezclar, asentar, filtrar) y un vaso. Se cuentan los granos de arcilla: sueltos o en
 *           flóculos de cuatro. Con `lupa`, una lupa sobre el vaso muestra los microbios, activos o inactivados.
 *   lago:   una laguna en corte con algas, peces, el fondo y, si se pide, el O₂ disuelto, las algas muertas y las bacterias.
 *   cubo:   un cubo cortado en k partes por arista y dos barras: su área total (crece) y su volumen (no cambia).
 *
 * En la planta cada grano se dibuja una sola vez, donde está en esa etapa (auditoría, 23 dic: antes el mismo flóculo salía en
 * los tres tanques). Afirmación de la figura: lo que se cuenta en el dibujo es lo que dice la lectura (planta(), algas() y areaCubo() dan los
 * dos). Nada está a escala: un grano, un alga o una bacteria del dibujo valen por muchísimos.
 *
 * datos = { modo: 'planta', etapa: 1|2|3, dosis: 'nada'|'poca'|'justa', lupa: null|'activos'|'inactivos', alt }
 *            // con `escena: true` el corte del estado manda: 1 a 3 las etapas, 4 la lupa, 5 el cloro
 *       | { modo: 'lago', nutrientes: 'pocos'|'regular'|'muchos', semana: 0..6, escena: false|true, alt }
 *            // escena: el corte del estado arma la cadena: 1 nutrientes, 2 algas, 3 algas muertas, 4 O₂ que baja, 5 peces
 *       | { modo: 'cubo', a: 1, k: 1..10, tope: área que llena la barra, barras: true, serie: [k…], alt }   // serie: el k de cada corte
 * estado = { corte }. Función pura de (datos, estado), sin ids, sin azar y sin reloj.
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
  const W = 320, n = T.n, tinta = 'currentColor', col = c => `var(--c-${c})`;
  const f = (x, d = 0) => Kit.formatear(x, d);
  const circ = (x, y, r, c, o = {}) => `<circle${o.clase ? ` class="${o.clase}"` : ''} cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${o.hueco ? 'none' : c}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''}${o.borde || o.hueco ? ` stroke="${o.hueco ? c : tinta}" stroke-width="${o.g || 1.2}"` : ''}/>`;
  const camino = (d, o = {}) => `<path${o.clase ? ` class="${o.clase}"` : ''} d="${d}" fill="${o.relleno || 'none'}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || tinta}" stroke-width="${o.g || 2}" stroke-linejoin="round" stroke-linecap="round"/>`;

  // ---------- planta ----------
  const GRANOS = 24, FLOCS = { nada: 0, poca: 3, justa: 6 };
  // Cuenta de la maqueta: cada flóculo junta 4 granos; un flóculo de cada planta llega hasta la arena y los demás se
  // asientan. Los granos sueltos son tan finos que no se asientan ni quedan en la arena.
  function planta(d) {
    const fl = FLOCS[d.dosis || 'nada'], sueltos = GRANOS - 4 * fl, etapa = d.etapa || 1;
    const asentados = etapa >= 2 ? 4 * Math.max(0, fl - 1) : 0, filtrados = etapa >= 3 && fl ? 4 : 0;
    return { total: GRANOS, flocs: fl, sueltos, asentados, filtrados, enAgua: GRANOS - asentados - filtrados };
  }
  // Puntos repartidos sin azar dentro de un rectángulo (sucesión de Halton en bases 2 y 3).
  const halton = (i, b) => { let r = 0, q = 1 / b; for (let k = i; k > 0; k = Math.floor(k / b), q /= b) r += (k % b) * q; return r; };
  const puntos = (m, x, y, w, h, desde = 1) => Array.from({ length: m }, (_, i) => [x + w * halton(i + desde, 2), y + h * halton(i + desde, 3)]);
  const grano = (x, y) => circ(x, y, 2.6, col('o'), { clase: 'amb-grano' });
  const floculo = (x, y) => `<g class="amb-floculo">${[[-2.6, -2.4], [2.8, -2.2], [-2.4, 2.8], [2.6, 2.6]].map(([dx, dy]) => grano(x + dx, y + dy)).join('')}</g>`;
  const TQ = { x: [10, 90, 170], w: 70, y: 46, h: 96, arena: 104 };
  function dPlanta(d) {
    const p = planta(d), et = d.etapa || 1, tope = TQ.y + 14, base = TQ.y + TQ.h;
    let s = '';
    const TIT = ['1 mezclar', '2 asentar', '3 filtrar'];
    TQ.x.forEach((x, i) => {
      const ya = i < et, aca = i === et - 1;
      s += T.rotulo(x + TQ.w / 2, 30, TIT[i], { ancla: 'middle', tam: 14, peso: aca ? 700 : 400, min: x - 4, max: x + TQ.w + 6 });
      if (ya) s += `<rect x="${x}" y="${tope}" width="${TQ.w}" height="${base - tope}" fill="${col('i')}" fill-opacity="0.12"/>`;
      if (i === 2) { s += `<rect x="${x}" y="${TQ.arena}" width="${TQ.w}" height="${base - TQ.arena}" fill="${tinta}" fill-opacity="0.13"/>`; for (const [px, py] of puntos(26, x + 4, TQ.arena + 5, TQ.w - 8, base - TQ.arena - 9, 40)) s += circ(px, py, 1.7, tinta, { op: 0.45 }); }
      s += camino(`M${x} ${TQ.y}V${base}H${x + TQ.w}V${TQ.y}`, { g: aca ? 2.6 : 1.6 });
      if (i) s += T.flecha(x - 9, 88, x - 1, 88, { grosor: 1.6 });
      if (!ya) return;
      // Cada grano se dibuja una sola vez, donde está en esa etapa: el tanque que el agua ya dejó queda sin granos.
      if (i === 0 && et === 1) { p.flocs && puntos(p.flocs, x + 12, tope + 12, TQ.w - 24, base - tope - 24, 3).forEach(([a, b]) => { s += floculo(a, b); }); puntos(p.sueltos, x + 6, tope + 8, TQ.w - 12, base - tope - 16, 11).forEach(([a, b]) => { s += grano(a, b); }); }
      if (i === 1) { for (let k = 0; k < p.flocs - 1; k++) s += floculo(x + 12 + 12 * k, base - 8); if (et === 2) { if (p.flocs) s += floculo(x + 45, tope + 26); puntos(p.sueltos, x + 6, tope + 8, TQ.w - 12, base - tope - 30, 17).forEach(([a, b]) => { s += grano(a, b); }); } }
      if (i === 2 && p.flocs) s += floculo(x + 34, TQ.arena - 5);
    });
    // El vaso: lo que sale de la arena. Los granos que siguen en el agua se cuentan aquí.
    const vx = 262, vw = 48, vy = 84, vb = base;
    s += T.rotulo(vx + vw / 2, 30, 'sale', { ancla: 'middle', tam: 14, peso: et >= 3 ? 700 : 400 });
    if (et >= 3) { s += `<path d="M${vx + 3} ${vy + 10}H${vx + vw - 3}L${vx + vw - 6} ${vb}H${vx + 6}Z" fill="${col('i')}" fill-opacity="0.12"/>`; puntos(p.sueltos, vx + 9, vy + 15, vw - 18, vb - vy - 22, 9).forEach(([a, b]) => { s += grano(a, b).replace('amb-grano', 'amb-grano amb-sale'); }); }
    s += camino(`M${vx} ${vy}L${vx + 6} ${vb}H${vx + vw - 6}L${vx + vw} ${vy}`, { g: et >= 3 ? 2.6 : 1.6 }) + T.flecha(TQ.x[2] + TQ.w + 3, 120, vx + 1, 120, { grosor: 1.6 });
    let alto = d.escena || d.lupa ? 250 : 152;
    if (d.lupa) { const cx = 160, cy = 204, r = 40;
      s += T.linea(vx + 20, vb + 3, cx + 30, cy - 30, { grosor: 1.4, discontinua: true }) + circ(cx, cy, r, col('i'), { op: 0.1 }) + circ(cx, cy, r, tinta, { hueco: true, g: 2.4 });
      [[-18, -12, 20], [12, -18, -35], [-4, 8, 70], [20, 10, 10], [-20, 18, -20]].forEach(([dx, dy, g]) => { s += `<g class="amb-microbio" transform="translate(${cx + dx} ${cy + dy}) rotate(${g})"><rect x="-8" y="-4" width="16" height="8" rx="4" fill="${col('h')}" fill-opacity="${d.lupa === 'activos' ? 0.35 : 0.06}" stroke="${col('h')}" stroke-width="1.8"${d.lupa === 'activos' ? '' : ' stroke-dasharray="3 3"'}/>${d.lupa === 'activos' ? '' : `<path d="M-7 -7L7 7M-7 7L7 -7" stroke="${tinta}" stroke-width="1.8" stroke-linecap="round"/>`}</g>`; });
      s += T.rotulo(12, 200, 'microbios', { tam: 14, peso: 700, color: 'h' }) + T.rotulo(12, 218, d.lupa === 'activos' ? 'activos' : 'inactivados', { tam: 14 }) + T.rotulo(212, 200, 'el vaso,', { tam: 14 }) + T.rotulo(212, 218, 'con lupa', { tam: 14 });
    }
    return [alto, s];
  }
  function altPlanta(d) {
    const p = planta(d), et = d.etapa || 1;
    return `Planta de agua en corte, etapa ${et} de 3. De ${p.total} granos de arcilla, ${p.asentados} están en el fondo, ${p.filtrados} en la arena y ${p.enAgua} siguen en el agua.${d.lupa ? ` Con lupa, en el vaso se ven microbios ${d.lupa === 'activos' ? 'activos' : 'inactivados'}.` : ''}`;
  }

  // ---------- lago ----------
  const FACTOR = { pocos: 1.05, regular: 1.4, muchos: 2 }, LLENO = 90;
  // Algas de la maqueta: 6 al comienzo; cada semana se multiplican por el factor de su nivel, hasta 96.
  const algas = (nut, sem) => Math.min(96, Math.round(6 * FACTOR[nut] ** Math.max(0, sem)));
  const seVe = m => m < LLENO;
  const LG = { y: 44, fondo: 168, x0: 8, x1: 312 };
  const pez = (x, y, dir, muerto) => `<g class="amb-pez${muerto ? ' amb-muerto' : ''}" transform="translate(${x} ${y}) scale(${dir} ${muerto ? -1 : 1})"><path d="M-12 0C-6 -8 6 -8 13 0C6 8 -6 8 -12 0L-20 -6V6Z" fill="${tinta}" fill-opacity="0.16" stroke="${tinta}" stroke-width="1.8" stroke-linejoin="round"/>${muerto ? `<path d="M5 -3L9 1M9 -3L5 1" stroke="${tinta}" stroke-width="1.5"/>` : `<circle cx="7" cy="-1.5" r="1.4" fill="${tinta}"/>`}</g>`;
  const o2 = (x, y) => `<g class="amb-o2">${circ(x - 3, y, 3.4, col('i'))}${circ(x + 3, y, 3.4, col('i'))}</g>`;
  function dLago(d, corte) {
    const esc = !!d.escena, c = esc ? corte : 0, m = esc ? (c >= 2 ? 96 : 12) : algas(d.nutrientes || 'pocos', d.semana || 0), ve = seVe(m), an = LG.x1 - LG.x0;
    let s = `<rect x="${LG.x0}" y="${LG.y}" width="${an}" height="${LG.fondo - LG.y}" fill="${col('i')}" fill-opacity="0.1"/>`;
    // El fondo: arena, piedras y plantas. Cuando las algas lo tapan, deja de dibujarse.
    if (ve) s += `<g class="amb-fondo">${camino(`M${LG.x0} 158Q90 148 160 157T${LG.x1} 154V${LG.fondo}H${LG.x0}Z`, { relleno: tinta, op: 0.14, g: 1.4 })}${circ(70, 158, 6, tinta, { op: 0.25 })}${circ(238, 159, 5, tinta, { op: 0.25 })}${[110, 196, 282].map(x => camino(`M${x} 158Q${x - 6} 146 ${x} 136Q${x + 6} 128 ${x} 120`, { g: 2 })).join('')}</g>`;
    else s += `<rect class="amb-tapado" x="${LG.x0}" y="${LG.y}" width="${an}" height="${LG.fondo - LG.y}" fill="${col('d')}" fill-opacity="0.22"/>`;
    const mu = esc && c >= 5;
    s += mu ? pez(80, 56, 1, true) + pez(170, 58, -1, true) + pez(252, 56, 1, true) : pez(70, 104, 1) + pez(176, 122, -1) + pez(250, 92, 1);
    puntos(m, LG.x0 + 6, LG.y + 6, an - 12, ve ? 96 : 104, 1).forEach(([x, y], i) => { s += circ(x, y, 2.7, col('d'), { clase: 'amb-alga', op: esc && c >= 4 && i % 3 ? 0.35 : 1 }); });
    if (esc && c >= 3) puntos(34, LG.x0 + 6, 155, an - 12, 10, 60).forEach(([x, y]) => { s += circ(x, y, 2.7, tinta, { clase: 'amb-alga-muerta', op: 0.55 }); });
    if (esc && c >= 4) [40, 92, 140, 190, 232, 286].forEach((x, i) => { s += `<rect class="amb-bacteria" x="${x - 6}" y="${148 - (i % 2) * 4}" width="12" height="6" rx="3" fill="${col('f')}" fill-opacity="0.35" stroke="${col('f')}" stroke-width="1.8"/>`; });
    s += T.linea(LG.x0, LG.y, LG.x1, LG.y, { grosor: 2.4 }) + camino(`M${LG.x0} 34V${LG.fondo}H${LG.x1}V34`, { g: 2 });
    if (!esc) return [178, s];
    // La cadena: el desagüe con sus nutrientes arriba y la reserva de O₂ abajo, para contarla.
    if (c >= 1) s += camino('M8 14H44V24H8Z', { g: 1.8, relleno: tinta, op: 0.12 }) + T.flecha(50, 20, 76, 38, { grosor: 1.8 }) + T.rotulo(84, 24, 'desagüe: nitratos y fosfatos', { tam: 14, peso: 600 });
    const queda = c >= 5 ? 1 : c >= 4 ? 3 : 10;
    s += T.rotulo(8, 200, 'O₂ disuelto:', { tam: 14, peso: 600, color: 'i' });
    for (let i = 0; i < 10; i++) s += i < queda ? o2(108 + 21 * i, 195) : `<g class="amb-o2-falta">${circ(105 + 21 * i, 195, 3.2, tinta, { hueco: true, g: 0.8 })}${circ(111 + 21 * i, 195, 3.2, tinta, { hueco: true, g: 0.8 })}</g>`;
    // Leyenda de lo que aparece en el fondo (lector en frío, 23 dic: no se sabía cuáles eran las bacterias).
    if (c >= 3) s += circ(14, 221, 2.7, tinta, { op: 0.55 }) + T.rotulo(24, 226, 'algas muertas', { tam: 14 });
    if (c >= 4) s += `<rect x="150" y="218" width="12" height="6" rx="3" fill="${col('f')}" fill-opacity="0.35" stroke="${col('f')}" stroke-width="1.8"/>` + T.rotulo(170, 226, 'bacterias', { tam: 14, color: 'f' });
    return [236, s];
  }
  function altLago(d, corte = 0) {
    if (!d.escena) { const m = algas(d.nutrientes || 'pocos', d.semana || 0); return `Laguna en corte con ${m} algas y tres peces; el fondo ${seVe(m) ? 'se ve' : 'ya no se ve'}.`; }
    return ['Laguna en corte, con pocas algas y tres peces.', 'Un desagüe lleva nitratos y fosfatos a la laguna.', 'La laguna está llena de algas y su fondo ya no se ve.', 'Muchas algas muertas cubren el fondo.', 'Las bacterias del fondo descomponen las algas muertas: de 10 moléculas de O₂ quedan 3.', 'Queda 1 de las 10 moléculas de O₂ y los tres peces flotan muertos.'][Math.min(5, corte)];
  }

  // ---------- cubo ----------
  const areaCubo = (a, k) => 6 * a * a * k;
  const CB = { x0: 14, w: 290, yA: 196, yV: 240 };
  function dCubo(d) {
    const a = d.a || 1, k = Math.max(1, Math.round(d.k || 1)), L = 62, cx = 160, cy = 88, c30 = Math.cos(Math.PI / 6), A = areaCubo(a, k), tope = d.tope || 60 * a * a;
    // Tres caras visibles en isometría; cada cara lleva su cuadrícula de k por k.
    const P = (x, y, z) => [cx + (x - y) * c30 * L, cy + (x + y) * 0.5 * L - z * L];
    const pol = (...p) => `M${p.map(q => q.map(n).join(' ')).join('L')}Z`, g = k > 6 ? 1 : 1.4;
    let s = camino(pol(P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)), { relleno: col('o'), op: 0.12, g: 2.2 }) + camino(pol(P(1, 0, 1), P(1, 1, 1), P(1, 1, 0), P(1, 0, 0)), { relleno: col('o'), op: 0.3, g: 2.2 }) + camino(pol(P(0, 1, 1), P(1, 1, 1), P(1, 1, 0), P(0, 1, 0)), { relleno: col('o'), op: 0.2, g: 2.2 });
    for (let i = 1; i < k; i++) { const t = i / k; for (const [p, q] of [[[t, 0, 1], [t, 1, 1]], [[0, t, 1], [1, t, 1]], [[1, t, 1], [1, t, 0]], [[1, 0, t], [1, 1, t]], [[t, 1, 1], [t, 1, 0]], [[0, 1, t], [1, 1, t]]]) { const u = P(...p), w = P(...q); s += `<line class="amb-corte" x1="${n(u[0])}" y1="${n(u[1])}" x2="${n(w[0])}" y2="${n(w[1])}" stroke="${tinta}" stroke-width="${g}"/>`; } }
    const e = P(1, 0, 0.5); s += T.rotulo(e[0] + 9, e[1] + 5, `${f(a)} cm`, { tam: 14 });
    if (d.barras === false) return [166, s];
    const w = CB.w * Math.min(1, A / tope);
    s += T.rotulo(CB.x0, CB.yA - 9, 'área total', { tam: 14, peso: 700, color: 'o' }) + (d.sinValor ? '' : T.rotulo(CB.x0 + CB.w, CB.yA - 9, `${f(A)} cm²`, { tam: 15, peso: 700, color: 'o', ancla: 'end' }));
    s += `<rect class="amb-area" x="${CB.x0}" y="${CB.yA}" width="${n(w)}" height="14" rx="3" fill="${col('o')}" fill-opacity="0.35" stroke="${col('o')}" stroke-width="2"/>`;
    s += T.rotulo(CB.x0, CB.yV - 9, 'volumen', { tam: 14, peso: 700 }) + T.rotulo(CB.x0 + CB.w, CB.yV - 9, `${f(a ** 3)} cm³`, { tam: 15, peso: 700, ancla: 'end' });
    s += `<rect class="amb-volumen" x="${CB.x0}" y="${CB.yV}" width="${CB.w / 10}" height="14" rx="3" fill="${tinta}" fill-opacity="0.16" stroke="${tinta}" stroke-width="2"/>`;
    return [264, s];
  }
  const altCubo = d => { const a = d.a || 1, k = Math.max(1, Math.round(d.k || 1)); return `Cubo de ${f(a)} cm de arista${k > 1 ? ` cortado en ${k} partes por arista: ${f(k ** 3)} cubitos` : ', entero'}.${d.barras === false ? '' : d.sinValor ? ` Su volumen es ${f(a ** 3)} cm³.` : ` El área total suma ${f(areaCubo(a, k))} cm² y el volumen sigue en ${f(a ** 3)} cm³.`}`; };
  // El extremo de la barra del área, para la manija.
  const extremo = d => ({ x: CB.x0 + CB.w * Math.min(1, areaCubo(d.a || 1, d.k) / (d.tope || 60 * (d.a || 1) ** 2)), y: CB.yA + 7 });

  const alt = (d, estado = {}) => d.alt || (d.escena === true && d.modo === 'planta' || d.serie) && alt(Object.assign(alPaso(d, estado), { escena: false, serie: null }), estado) || (d.modo === 'lago' ? altLago(d, estado.corte || 0) : d.modo === 'cubo' ? altCubo(d) : altPlanta(d));
  // Con `escena`, el corte del estado manda: la planta avanza de etapa y después abre la lupa; el cubo toma el k de su lista.
  function alPaso(d, estado) {
    const c = Math.max(1, estado.corte || 1);
    if (d.modo === 'planta' && d.escena) return Object.assign({}, d, { etapa: Math.min(3, c), lupa: c >= 5 ? 'inactivos' : c >= 4 ? 'activos' : null });
    if (d.modo === 'cubo' && d.serie) return Object.assign({}, d, { k: d.serie[Math.min(d.serie.length, c) - 1] });
    return d;
  }
  function dibujar(d0, estado = {}) {
    const d = alPaso(d0, estado);
    const [alto, s] = d.modo === 'lago' ? dLago(d, Math.max(0, estado.corte || 0)) : d.modo === 'cubo' ? dCubo(d) : dPlanta(d);
    return T.svg(W, alto, `<g data-prueba="dibujo de prueba">${s}</g>`, { alt: alt(d, estado) });
  }
  return { id: 'quim-ambiente', dibujar, alt, planta, algas, seVe, areaCubo, extremo, CB };
});
