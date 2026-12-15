/*
 * Pieza «rm-cronos-vivo» (15 dic 2026, versión 1.0 de «Relojes y calendarios»): los objetos de los juegos de la unidad,
 * hechos para tocarlos y verlos moverse. La usa contenido/teoria/razonamiento-matematico/cronometria-y-calendarios.js
 * en los momentos «Juega» (con `arrastres` y controles con `auto`, app/teoria.js) y en lo que revela «Predice» (agujas
 * que giran solas hasta la respuesta). Es SVG puro: el 3D no aporta aquí (docs/3d.md, clase «plano»); el volumen es
 * solo un bisel y una sombra suave. No reemplaza a rm-cronos, que sigue en Lee, Mira, la regla y los ejercicios.
 *
 * Toda cuenta viene de quien llama (regla 1): los grados de cada aguja, el ángulo, los días, los saltos y los textos
 * salen del motor de plantillas/relojes-calendarios/motor.js en la unidad. Aquí solo se dibuja lo que llega.
 *
 * Escenas (datos.escena):
 *   'dia'     la barra del día: desde, hasta (horas), t (la hora; puede traer decimales mientras corre sola), cielo (las
 *             horas de noche, sombreadas encima de la barra), copias: 'F' (copias de lo que falta debajo de lo que pasó)
 *             o 'P' (al revés), rotHora, rotPaso, rotFalta, rotCopias (textos), rotTotal (la cota de abajo).
 *   'reloj'   el reloj del aula, grande: horario y minutero (grados desde las 12, en sentido horario), menor (el ángulo
 *             entre las agujas; el arco carmín), rotHora (la hora en cifras), rotAngulo (el ángulo en texto),
 *             fantasmaH (grados de un horario punteado), estelas: { horario: [de, a], minutero: [de, a] } (lo que
 *             giró cada aguja desde una hora de partida), anima: { horario, minutero } (grados de partida: las agujas
 *             giran solas desde ahí hasta donde dicen horario y minutero, y el arco aparece al final), tinta (agujas sin
 *             color).
 *   'puesto'  el celular con la hora real (rotReal) y el reloj del puesto: horario y minutero (lo que marca), real (el
 *             minutero de la hora real, punteado; la cuña entre los dos es lo que va adelantado o atrasado),
 *             rotMarca; abajo, la cinta de las horas reales: t, tMax, bloques (uno por hora real entera, con su texto
 *             rotBloque, «+2» o «−2»), rotT0, rotT1.
 *   'rueda'   la rueda de los siete días: inicio (0 = lunes), D (días que pasan; con decimales mientras corre), vueltas
 *             (semanas completas) y resto (días que sobran), que dibujan los aros de dentro y el arco turquesa;
 *             rotVueltas; mes: { titulo, dias, inicio } (la hoja del mes a la derecha, con el día de partida y el de
 *             llegada marcados) y diaMes (el día del mes adonde llega).
 *   'anios'   la línea de los años y la rueda: anios: [{ anio, salto, feb29 (posición del 29 de febrero en ese tramo,
 *             de 0 a 1, o null) }] (un tramo por año, del 28 de julio al siguiente), n (años que pasan, con decimales
 *             mientras corre), dia (índice del día de la fecha en el año actual) y siguiente (en el año que viene),
 *             inicio (el día del primer año), rotAnio, rotInfo (líneas a la derecha de la rueda), rot29.
 *
 * Papeles de color (un color por variable, el mapa de la unidad): naranja (o) lo que pasó, el minutero, t, D y el día de
 * partida; turquesa (i) lo que falta, el horario, g, los saltos y el residuo r; carmín (h) solo el ángulo entre las
 * agujas; tinta lo demás. Sin violeta: estos dibujos son del juego y de la respuesta que gira sola, no de lo hallado. Sin
 * verde: el verde no va junto al naranja.
 *
 * geo: las medidas que necesitan los arrastres de la unidad (dónde está cada cosa en el lienzo), y punto(cx, cy, r, g).
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. El alto depende solo de la escena.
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
  const W = 320, M = 4;
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const C = { o: 'var(--c-o)', i: 'var(--c-i)', h: 'var(--c-h)', t: 'currentColor' };
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: 14, min: M, max: W - M }, o));
  const objeto = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;
  const fin = x => Number.isFinite(x);
  const punto = (cx, cy, r, g) => [cx + r * Math.sin(g * Math.PI / 180), cy - r * Math.cos(g * Math.PI / 180)];
  const DIAS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
  const NOM = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

  // ---------- Volumen: bisel, sombra y agujas con cuerpo ----------
  function bisel(cx, cy, R) {
    const [a1, b1] = punto(cx, cy, R + 5, 290), [a2, b2] = punto(cx, cy, R + 5, 30);
    return `<circle${CAJA} cx="${n(cx + 2)}" cy="${n(cy + 5)}" r="${R + 9}" fill="currentColor" fill-opacity="0.1"/>`
      + `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${R + 9}" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.5"/>`
      + `<path${CAJA} d="M${n(a1)} ${n(b1)}A${R + 5} ${R + 5} 0 0 1 ${n(a2)} ${n(b2)}" fill="none" stroke="var(--card)" stroke-opacity="0.75" stroke-width="2.5" stroke-linecap="round"/>`
      + `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${R}" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>`
      + `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${R - 2}" fill="none" stroke="currentColor" stroke-opacity="0.08" stroke-width="3"/>`;
  }
  // Una aguja que se afina hacia la punta, con su sombra. En (cx, cy) apuntando a g grados, de largo L y ancho w.
  function aguja(cx, cy, g, L, w, color) {
    const r = g * Math.PI / 180, ux = Math.sin(r), uy = -Math.cos(r), vx = Math.cos(r), vy = Math.sin(r), cola = L * 0.16;
    const p = (l, a) => [cx + ux * l + vx * a, cy + uy * l + vy * a];
    const q = [p(-cola, w / 2), p(L, w * 0.17), p(L, -w * 0.17), p(-cola, -w / 2)];
    const forma = dx => `M${q.map(([x, y]) => `${n(x + dx)} ${n(y + dx * 1.6)}`).join('L')}Z`;
    return `<path${CAJA} d="${forma(1.5)}" fill="currentColor" fill-opacity="0.18"/>`
      + `<path${CAJA} d="${forma(0)}" fill="${color}" stroke="${color}" stroke-width="1" stroke-linejoin="round"/>`;
  }
  function sector(cx, cy, r, de, a, rel) {
    // De «de» a «a» grados, en sentido horario (a > de).
    const d = a - de;
    if (!(d > 0.2)) return '';
    const [x1, y1] = punto(cx, cy, r, de), [x2, y2] = punto(cx, cy, r, a);
    return `<path${CAJA} d="M${n(cx)} ${n(cy)}L${n(x1)} ${n(y1)}A${n(r)} ${n(r)} 0 ${d > 180 ? 1 : 0} 1 ${n(x2)} ${n(y2)}Z" ${rel}/>`;
  }
  function arco(cx, cy, r, de, a, rel) {
    const d = a - de;
    if (!(d > 0.2)) return '';
    if (d >= 359.8) return `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" ${rel}/>`;
    const [x1, y1] = punto(cx, cy, r, de), [x2, y2] = punto(cx, cy, r, a);
    return `<path${CAJA} d="M${n(x1)} ${n(y1)}A${n(r)} ${n(r)} 0 ${d > 180 ? 1 : 0} 1 ${n(x2)} ${n(y2)}" fill="none" ${rel}/>`;
  }
  // El arco del ángulo menor entre dos direcciones (grados), sea cual sea el orden.
  function menorEntre(g1, g2) {
    let d = ((g2 - g1) % 360 + 360) % 360, de = g1;
    if (d > 180) { d = 360 - d; de = g2; }
    return [de, de + d];
  }
  // Las agujas giran solas desde «de» hasta «a» (CSS, sin script); con movimiento reducido quedan quietas en «a».
  const ESTILO = '<style>@media (prefers-reduced-motion:no-preference){.rmv-gira{animation:rmv-gira 2.6s cubic-bezier(.45,0,.25,1) .35s both}.rmv-luego{animation:rmv-luego .45s ease-out 2.95s both}}@keyframes rmv-gira{from{transform:rotate(var(--de))}to{transform:rotate(var(--a))}}@keyframes rmv-luego{from{opacity:0}to{opacity:1}}</style>';
  function girando(cx, cy, de, a, s) {
    return `<g class="rmv-gira" style="--de:${n(de)}deg;--a:${n(a)}deg;transform:rotate(${n(a)}deg);transform-origin:${n(cx)}px ${n(cy)}px">${s}</g>`;
  }

  // ---------- La barra del día ----------
  const X0 = 24, X1 = 296;
  const DIA = { yHora: 20, yTri: 26, yCielo: 34, yB: 40, hB: 30, yNum: 92, yCop: 100, hCop: 14, yRot: 134, yCota: 150, alto: 180 };
  function dia(d) {
    const a = fin(d.desde) ? d.desde : 0, b = fin(d.hasta) ? d.hasta : 24, J = Math.max(1, b - a);
    const x = h => X0 + (Math.max(a, Math.min(b, h)) - a) / J * (X1 - X0);
    const t = fin(d.t) ? Math.max(a, Math.min(b, d.t)) : null, G = DIA;
    let s = '';
    if (d.cielo) {
      // La noche (antes de las 6:00 y después de las 18:00) va sombreada en la franja de encima.
      for (const [p, q, op] of [[a, 6, 0.4], [6, 18, 0.08], [18, b, 0.4]]) if (q > p) s += `<rect${CAJA} x="${n(x(p))}" y="${G.yCielo}" width="${n(x(q) - x(p))}" height="5" fill="currentColor" fill-opacity="${op}"/>`;
    }
    s += `<rect${CAJA} x="${X0}" y="${G.yB}" width="${X1 - X0}" height="${G.hB}" rx="6" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.5"/>`;
    if (t !== null) {
      const xt = x(t);
      if (t > a) s += `<rect${CAJA} x="${X0}" y="${G.yB}" width="${n(xt - X0)}" height="${G.hB}" rx="6" fill="${C.o}" fill-opacity="0.32" stroke="${C.o}" stroke-width="2"/>`;
      if (t < b) s += `<rect${CAJA} x="${n(xt)}" y="${G.yB}" width="${n(X1 - xt)}" height="${G.hB}" rx="6" fill="${C.i}" fill-opacity="0.24" stroke="${C.i}" stroke-width="2"/>`;
      // Brillo de arriba: la barra parece un tubo.
      s += `<line${CAJA} x1="${X0 + 6}" y1="${G.yB + 6}" x2="${X1 - 6}" y2="${G.yB + 6}" stroke="var(--card)" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/>`;
      s += `<line${CAJA} x1="${n(xt)}" y1="${G.yB - 4}" x2="${n(xt)}" y2="${G.yB + G.hB + 4}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
      s += `<path${CAJA} d="M${n(xt - 6)} ${G.yTri}L${n(xt + 6)} ${G.yTri}L${n(xt)} ${G.yTri + 7}Z" fill="currentColor"/>`;
      if (d.rotHora) s += txt(xt, G.yHora, d.rotHora, { ancla: 'middle', peso: 700, tam: 16 });
      // Copias de lo que falta debajo de lo que pasó (o al revés): cuántas veces cabe una en la otra.
      const P = t - a, F = b - t;
      const cop = (largo, unidad, desde, color) => {
        let c = '';
        const w = unidad / J * (X1 - X0);
        if (!(w > 1.5)) return '';
        for (let k = 0; k * unidad < largo - 1e-9 && k < 40; k++) {
          const x0 = desde + k * w, x1 = Math.min(desde + largo / J * (X1 - X0), x0 + w);
          c += `<rect${CAJA} x="${n(x0 + 0.75)}" y="${G.yCop}" width="${n(Math.max(0.5, x1 - x0 - 1.5))}" height="${G.hCop}" rx="3" fill="${color}" fill-opacity="${x1 - x0 < w - 1e-6 ? 0.06 : 0.2}" stroke="${color}" stroke-width="1.5"${x1 - x0 < w - 1e-6 ? ' stroke-dasharray="3 3"' : ''}/>`;
        }
        return c;
      };
      if (d.copias === 'F' && P > 0 && F > 0) s += cop(P, F, X0, C.i);
      if (d.copias === 'P' && P > 0 && F > 0) s += cop(F, P, x(t), C.o);
    }
    // La escala: una marca por hora y los números que caben.
    const paso = [1, 2, 3, 4, 6, 12].find(p => (X1 - X0) / J * p >= 34) || 12;
    for (let h = Math.ceil(a); h <= b + 1e-9; h++) {
      const xx = x(h), larga = (h - a) % paso === 0 || h === b;
      s += `<line${CAJA} x1="${n(xx)}" y1="${G.yB + G.hB}" x2="${n(xx)}" y2="${G.yB + G.hB + (larga ? 8 : 4)}" stroke="currentColor" stroke-width="1"${larga ? '' : ' stroke-opacity="0.5"'}/>`;
      if ((h - a) % paso === 0 && (h === b || b - h >= paso * 0.6)) s += txt(xx, G.yNum, String(h), { ancla: 'middle' });
      else if (h === b) s += txt(xx, G.yNum, String(h), { ancla: 'middle' });
    }
    if (t !== null) {
      if (d.rotPaso && t > a) s += txt(X0, G.yRot, d.rotPaso, { peso: 700, color: 'o' });
      if (d.rotCopias) s += txt(W / 2, G.yRot, d.rotCopias, { ancla: 'middle', peso: 700 });
      if (d.rotFalta && t < b) s += txt(X1, G.yRot, d.rotFalta, { ancla: 'end', peso: 700, color: 'i' });
    }
    if (d.rotTotal) {
      const yc = G.yCota;
      s += `<path${CAJA} d="M${X0} ${yc - 5}L${X0} ${yc + 5}M${X0} ${yc}L${X1} ${yc}M${X1} ${yc - 5}L${X1} ${yc + 5}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`;
      s += txt(W / 2, yc + 22, d.rotTotal, { ancla: 'middle', peso: 700 });
    }
    return objeto('jornada', s);
  }

  // ---------- El reloj del aula ----------
  const RELOJ = { cx: 160, cy: 107, R: 92, yRot: 238, alto: 250 };
  function esfera(cx, cy, R, tam) {
    let s = '';
    for (let k = 0; k < 60; k++) {
      const [x1, y1] = punto(cx, cy, R - (k % 5 ? 4 : 10), k * 6), [x2, y2] = punto(cx, cy, R - 1.5, k * 6);
      s += `<line${CAJA} x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="currentColor" stroke-width="${k % 5 ? 1 : 2}" stroke-linecap="round"${k % 5 ? ' stroke-opacity="0.45"' : ''}/>`;
    }
    const rN = R - (tam >= 16 ? 22 : 19);
    for (let k = 1; k <= 12; k++) { const [x, y] = punto(cx, cy, rN, k * 30); s += txt(x, y + tam * 0.36, String(k), { ancla: 'middle', clase: 'kit-num', tam, min: 0, max: W }); }
    return s;
  }
  function agujas(cx, cy, R, gH, gM, tinta) {
    return aguja(cx, cy, gH, R * 0.54, 9, tinta ? C.t : C.i) + aguja(cx, cy, gM, R * 0.84, 6, tinta ? C.t : C.o)
      + `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="6" fill="currentColor"/><circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="2.5" fill="var(--card)"/>`;
  }
  function reloj(d) {
    const { cx, cy, R } = RELOJ, gH = fin(d.horario) ? d.horario : 0, gM = fin(d.minutero) ? d.minutero : 0;
    let s = bisel(cx, cy, R) + esfera(cx, cy, R, 16);
    const es = d.estelas || {};
    if (Array.isArray(es.minutero)) s += arco(cx, cy, R * 0.64, es.minutero[0], es.minutero[1], `stroke="${C.o}" stroke-opacity="0.45" stroke-width="7" stroke-linecap="round"`);
    if (Array.isArray(es.horario)) s += arco(cx, cy, R * 0.44, es.horario[0], es.horario[1], `stroke="${C.i}" stroke-opacity="0.55" stroke-width="7" stroke-linecap="round"`);
    let ang = '';
    if (fin(d.menor) && d.menor > 0.05) {
      const [de, a] = menorEntre(gH, gM);
      ang = sector(cx, cy, R * 0.32, de, a, `fill="${C.h}" fill-opacity="0.24" stroke="${C.h}" stroke-width="1.5"`);
    }
    if (fin(d.fantasmaH)) {
      const [x, y] = punto(cx, cy, R * 0.5, d.fantasmaH);
      s += `<line${CAJA} x1="${cx}" y1="${cy}" x2="${n(x)}" y2="${n(y)}" stroke="${C.i}" stroke-width="3" stroke-dasharray="4 5" stroke-linecap="round" opacity="0.7"/>`;
    }
    if (d.anima && fin(d.anima.horario) && fin(d.anima.minutero)) {
      // Las agujas se dibujan apuntando a las 12 y giran (CSS) desde la partida hasta su lugar.
      s += ESTILO + (ang ? `<g class="rmv-luego">${ang}</g>` : '');
      s += girando(cx, cy, d.anima.horario, gH, aguja(cx, cy, 0, R * 0.54, 9, d.tinta ? C.t : C.i));
      s += girando(cx, cy, d.anima.minutero, gM, aguja(cx, cy, 0, R * 0.84, 6, d.tinta ? C.t : C.o));
      s += `<circle${CAJA} cx="${cx}" cy="${cy}" r="6" fill="currentColor"/><circle${CAJA} cx="${cx}" cy="${cy}" r="2.5" fill="var(--card)"/>`;
    } else s += ang + agujas(cx, cy, R, gH, gM, d.tinta);
    if (d.rotHora) s += txt(d.rotAngulo ? 108 : W / 2, RELOJ.yRot, d.rotHora, { ancla: 'middle', peso: 700, tam: 18 });
    if (d.rotAngulo) s += (d.anima ? '<g class="rmv-luego">' : '<g>') + txt(212, RELOJ.yRot, d.rotAngulo, { ancla: 'middle', peso: 700, tam: 18, color: d.anguloSeguro ? 'f' : 'h' }) + '</g>';
    return objeto('reloj', s);
  }

  // ---------- El reloj del puesto y el celular ----------
  const PUESTO = { cx: 210, cy: 90, R: 72, yMarca: 194, yCinta: 212, hCinta: 16, yBloq: 234, hBloq: 18, yEje: 270, alto: 278 };
  function puesto(d) {
    const { cx, cy, R } = PUESTO, G = PUESTO;
    let s = '';
    // El celular, con la hora real.
    s += `<rect${CAJA} x="10" y="34" width="70" height="118" rx="11" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/>`;
    s += `<rect${CAJA} x="16" y="48" width="58" height="88" rx="4" fill="var(--card)" stroke="currentColor" stroke-width="1"/>`;
    s += `<line${CAJA} x1="38" y1="41" x2="52" y2="41" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    s += txt(45, 22, 'celular', { ancla: 'middle' });
    if (d.rotReal) s += txt(45, 98, d.rotReal, { ancla: 'middle', peso: 700, tam: 16 });
    // El reloj del puesto: la hora real punteada y la cuña de lo que va adelantado (o atrasado).
    s += bisel(cx, cy, R) + esfera(cx, cy, R, 14);
    const gM = fin(d.minutero) ? d.minutero : 0, gH = fin(d.horario) ? d.horario : 0;
    if (fin(d.real)) {
      const delta = fin(d.desfase) ? d.desfase * 6 : 0;   // grados del minutero: 6 por minuto
      const de = delta >= 0 ? d.real : d.real + delta, a = delta >= 0 ? d.real + Math.min(delta, 359.9) : d.real;
      if (Math.abs(delta) > 0.2) s += sector(cx, cy, R * 0.74, de, a, 'fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-opacity="0.5" stroke-width="1"');
      const [x, y] = punto(cx, cy, R * 0.84, d.real);
      s += `<line${CAJA} x1="${cx}" y1="${cy}" x2="${n(x)}" y2="${n(y)}" stroke="currentColor" stroke-opacity="0.6" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>`;
    }
    s += agujas(cx, cy, R, gH, gM, true);
    if (d.rotMarca) s += txt(cx, G.yMarca, d.rotMarca, { ancla: 'middle', peso: 700 });
    // La cinta de las horas reales (naranja) y un bloque de lo que gana o pierde por cada hora entera (turquesa).
    const tMax = fin(d.tMax) && d.tMax > 0 ? d.tMax : 10, t = fin(d.t) ? Math.max(0, Math.min(tMax, d.t)) : 0;
    const x = h => X0 + h / tMax * (X1 - X0), w = (X1 - X0) / tMax;
    s += `<rect${CAJA} x="${X0}" y="${G.yCinta}" width="${X1 - X0}" height="${G.hCinta}" rx="4" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.2"/>`;
    if (t > 0) s += `<rect${CAJA} x="${X0}" y="${G.yCinta}" width="${n(x(t) - X0)}" height="${G.hCinta}" rx="4" fill="${C.o}" fill-opacity="0.35" stroke="${C.o}" stroke-width="2"/>`;
    for (let h = 0; h <= tMax; h++) s += `<line${CAJA} x1="${n(x(h))}" y1="${G.yCinta + G.hCinta}" x2="${n(x(h))}" y2="${G.yCinta + G.hCinta + 4}" stroke="currentColor" stroke-width="1"/>`;
    const nb = Math.min(tMax, Math.max(0, d.bloques | 0));
    for (let k = 0; k < nb; k++) {
      s += `<rect${CAJA} x="${n(x(k) + 1.5)}" y="${G.yBloq}" width="${n(w - 3)}" height="${G.hBloq}" rx="3" fill="${C.i}" fill-opacity="0.2" stroke="${C.i}" stroke-width="1.5"/>`;
      if (d.rotBloque && w >= 24) s += txt(x(k) + w / 2, G.yBloq + 14, d.rotBloque, { ancla: 'middle', peso: 700, color: 'i', min: 0, max: W });
    }
    if (d.rotT0) s += txt(X0, G.yEje, d.rotT0, { ancla: 'middle' });
    if (d.rotT1) s += txt(X1, G.yEje, d.rotT1, { ancla: 'middle' });
    return objeto('puesto', s);
  }

  // ---------- La rueda de la semana ----------
  // Lunes arriba; cada día ocupa 360/7 grados, en sentido horario.
  const SEC = 360 / 7;
  function rueda7(cx, cy, R, o) {
    let s = bisel(cx, cy, R);
    if (Number.isInteger(o.marcaIni)) s += sector(cx, cy, R, (o.marcaIni - 0.5) * SEC, (o.marcaIni + 0.5) * SEC, `fill="${C.o}" fill-opacity="0.14"`);
    if (Number.isInteger(o.marcaHoy)) s += sector(cx, cy, R, (o.marcaHoy - 0.5) * SEC, (o.marcaHoy + 0.5) * SEC, 'fill="currentColor" fill-opacity="0.1"');
    for (let k = 0; k < 7; k++) {
      const [x1, y1] = punto(cx, cy, R * 0.44, (k + 0.5) * SEC), [x2, y2] = punto(cx, cy, R, (k + 0.5) * SEC);
      s += `<line${CAJA} x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/>`;
      const [x, y] = punto(cx, cy, R * 0.72, k * SEC);
      s += txt(x, y + 5, DIAS[k], { ancla: 'middle', peso: k === o.marcaHoy ? 700 : 400, min: 0, max: W });
    }
    s += `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${n(R * 0.44)}" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/>`;
    return s;
  }
  // La ficha que recorre el borde de la rueda.
  const ficha = (cx, cy, R, g) => { const [x, y] = punto(cx, cy, R + 4.5, g); return `<circle${CAJA} cx="${n(x + 1)}" cy="${n(y + 2)}" r="9" fill="currentColor" fill-opacity="0.2"/><circle${CAJA} cx="${n(x)}" cy="${n(y)}" r="9" fill="${C.o}" stroke="var(--card)" stroke-width="2"/>`; };
  const RUEDA = { cx: 92, cxSolo: 160, cy: 100, R: 74, yVuelta: 206, mx: 188, cw: 18, yTit: 22, yCab: 46, yF: 54, fh: 22, alto: 216 };
  function rueda(d) {
    const G = RUEDA, cx = d.mes ? G.cx : G.cxSolo, { cy, R } = G, ini = Number.isInteger(d.inicio) ? d.inicio : 0;
    const D = fin(d.D) ? Math.max(0, d.D) : 0, hoy = (ini + Math.floor(D + 1e-9)) % 7;
    let s = rueda7(cx, cy, R, { marcaIni: ini, marcaHoy: hoy });
    // Una vuelta entera por cada semana completa: aros de dentro (con muchas, un aro y el número en el centro). Lo que
    // sobra: el arco turquesa del borde, del día de partida a la ficha.
    const q = Math.max(0, d.vueltas | 0);
    let vueltas = '';
    if (q > 5) vueltas = `<circle${CAJA} cx="${cx}" cy="${cy}" r="${n(R * 0.38)}" fill="none" stroke="currentColor" stroke-width="2.5"/>` + (d.rotCentro ? txt(cx, cy + 6, d.rotCentro, { ancla: 'middle', peso: 700, tam: 16, min: 0, max: W }) : '');
    else for (let k = 0; k < q; k++) vueltas += `<circle${CAJA} cx="${cx}" cy="${cy}" r="${n(R * 0.38 - 5 * k)}" fill="none" stroke="currentColor" stroke-width="2.5"/>`;
    const resto = arco(cx, cy, R + 4.5, ini * SEC, (ini + D - 7 * q) * SEC, `stroke="${C.i}" stroke-width="5" stroke-linecap="round" stroke-opacity="0.85"`);
    if (d.anima) {
      // La ficha da todas sus vueltas sola (CSS); al final aparecen las vueltas contadas y lo que sobra.
      const [fx, fy] = punto(cx, cy, R + 4.5, 0);
      s += ESTILO + `<g class="rmv-luego">${vueltas}${resto}</g>`;
      s += girando(cx, cy, ini * SEC, (ini + D) * SEC, `<circle${CAJA} cx="${n(fx + 1)}" cy="${n(fy + 2)}" r="9" fill="currentColor" fill-opacity="0.2"/><circle${CAJA} cx="${n(fx)}" cy="${n(fy)}" r="9" fill="${C.o}" stroke="var(--card)" stroke-width="2"/>`);
    } else s += vueltas + resto + ficha(cx, cy, R, (ini + D) * SEC);
    if (d.rotVueltas) s += (d.anima ? '<g class="rmv-luego">' : '<g>') + txt(cx, G.yVuelta, d.rotVueltas, { ancla: 'middle', peso: 700 }) + '</g>';
    // La hoja del mes, a la derecha: la misma columna es el mismo día de la semana.
    const m = d.mes;
    if (m) {
      const i0 = ((m.inicio || 0) % 7 + 7) % 7, dias = Math.max(28, Math.min(31, m.dias || 30)), xc = k => G.mx + k * G.cw;
      s += `<rect${CAJA} x="${G.mx - 4}" y="6" width="${7 * G.cw + 8}" height="${G.yF + 6 * G.fh - 2}" rx="6" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.2"/>`;
      if (m.titulo) s += txt(G.mx + 3.5 * G.cw, G.yTit, m.titulo, { ancla: 'middle', peso: 700 });
      const dm = fin(d.diaMes) ? d.diaMes : null, colHoy = dm !== null ? (i0 + dm - 1) % 7 : null;
      if (colHoy !== null) s += `<rect${CAJA} x="${xc(colHoy) + 1}" y="${G.yCab - 16}" width="${G.cw - 2}" height="${6 * G.fh + 20}" rx="4" fill="currentColor" fill-opacity="0.07"/>`;
      ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach((c, k) => { s += txt(xc(k) + G.cw / 2, G.yCab, c, { ancla: 'middle', peso: 700, min: 0, max: W }); });
      for (let k = 1; k <= dias; k++) {
        const pos = i0 + k - 1, f = Math.floor(pos / 7), c = pos % 7, x = xc(c), y = G.yF + f * G.fh;
        const esIni = k === 1, esHoy = k === dm;
        if (esHoy) s += `<rect${CAJA} x="${x}" y="${y + 1}" width="${G.cw}" height="${G.fh - 2}" rx="5" fill="${C.o}" fill-opacity="0.85"/>`;
        else if (esIni) s += `<rect${CAJA} x="${x + 0.5}" y="${y + 1.5}" width="${G.cw - 1}" height="${G.fh - 3}" rx="5" fill="none" stroke="${C.o}" stroke-width="2"/>`;
        s += txt(x + G.cw / 2, y + 16, String(k), { ancla: 'middle', peso: esHoy || esIni ? 700 : 400, color: esIni && !esHoy ? 'o' : undefined, min: 0, max: W, tam: 14 });
      }
    }
    return objeto('rueda', s);
  }

  // ---------- Los años y la rueda ----------
  const ANIOS = { yAnio: 18, ySalto: 34, yEje: 46, y29: 68, cx: 96, cy: 166, R: 62, xInfo: 186, yInfo: 128, dInfo: 24, alto: 248 };
  function anios(d) {
    const G = ANIOS, L = (d.anios || []).length || 1, x = k => X0 + k / L * (X1 - X0);
    const nn = fin(d.n) ? Math.max(0, Math.min(L, d.n)) : 0, k0 = Math.floor(nn + 1e-9), fr = nn - k0;
    let s = `<line${CAJA} x1="${X0}" y1="${G.yEje}" x2="${X1}" y2="${G.yEje}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    // Lo recorrido, en naranja.
    if (nn > 0) s += `<line${CAJA} x1="${X0}" y1="${G.yEje}" x2="${n(x(nn))}" y2="${G.yEje}" stroke="${C.o}" stroke-width="5" stroke-linecap="round"/>`;
    for (let k = 0; k <= L; k++) s += `<line${CAJA} x1="${n(x(k))}" y1="${G.yEje - 6}" x2="${n(x(k))}" y2="${G.yEje + 6}" stroke="currentColor" stroke-width="1.5"/>`;
    (d.anios || []).forEach((a, k) => {
      if (fin(a.feb29)) {
        const xx = x(k + a.feb29);
        s += `<path${CAJA} d="M${n(xx)} ${G.yEje - 7}L${n(xx + 6)} ${G.yEje}L${n(xx)} ${G.yEje + 7}L${n(xx - 6)} ${G.yEje}Z" fill="${C.i}" stroke="var(--card)" stroke-width="1"/>`;
        if (d.rot29) s += txt(xx, G.y29, d.rot29, { ancla: 'middle', color: 'i', peso: 700 });
      }
      // El salto de cada tramo aparece cuando el cursor lo termina.
      if (k < k0 && a.salto) s += txt((x(k) + x(k + 1)) / 2, G.ySalto, `+${a.salto}`, { ancla: 'middle', color: 'i', peso: a.salto > 1 ? 700 : 400, min: 0, max: W });
    });
    if (d.rotIni) s += txt(X0, G.y29, d.rotIni, { ancla: 'middle' });
    if (d.rotFin) s += txt(X1, G.y29, d.rotFin, { ancla: 'middle' });
    s += `<circle${CAJA} cx="${n(x(nn))}" cy="${G.yEje}" r="7" fill="${C.o}" stroke="var(--card)" stroke-width="2"/>`;
    if (d.rotAnio) s += txt(x(nn), G.yAnio, d.rotAnio, { ancla: 'middle', peso: 700, tam: 16, color: 'o' });
    // La rueda: la ficha salta de un año al siguiente lo que dice el salto (1 o 2 días).
    const ini = Number.isInteger(d.inicio) ? d.inicio : 0, di = Number.isInteger(d.dia) ? d.dia : ini;
    const sig = Number.isInteger(d.siguiente) ? d.siguiente : di, salto = ((sig - di) % 7 + 7) % 7;
    s += rueda7(G.cx, G.cy, G.R, { marcaIni: ini, marcaHoy: fr > 0.5 ? sig : di });
    const prev = k0 > 0 && d.anios[k0 - 1] ? d.anios[k0 - 1].salto : 0;
    if (prev && fr < 1e-9) s += arco(G.cx, G.cy, G.R + 4.5, (di - prev) * SEC, di * SEC, `stroke="${C.i}" stroke-width="5" stroke-linecap="round"`);
    if (fr > 1e-9 && salto) s += arco(G.cx, G.cy, G.R + 4.5, di * SEC, (di + fr * salto) * SEC, `stroke="${C.i}" stroke-width="5" stroke-linecap="round"`);
    s += ficha(G.cx, G.cy, G.R, (di + fr * salto) * SEC);
    (d.rotInfo || []).slice(0, 5).forEach((l, k) => {
      const c = typeof l === 'object' ? l : { t: l };
      s += txt(G.xInfo, G.yInfo + k * G.dInfo, c.t, { peso: c.peso || 400, color: c.color });
    });
    return objeto('anios', s);
  }

  const DIB = { dia, reloj, puesto, rueda, anios };
  const ALTO = { dia: DIA.alto, reloj: RELOJ.alto, puesto: PUESTO.alto, rueda: RUEDA.alto, anios: ANIOS.alto };
  function dibujar(d) {
    const e = DIB[d.escena] ? d.escena : 'reloj';
    return T.svg(W, ALTO[e], DIB[e](d), { alt: alt(d), clase: 'rmv' });
  }

  // ---------- Texto alternativo ----------
  const tt = x => (x === null || x === undefined ? '' : typeof x === 'object' ? String(x.t) : String(x));
  const g0 = x => Kit.formatear(Math.round(x * 10) / 10, 1);
  function alt(d) {
    if (d.escena === 'dia') return `Barra del día de las ${d.desde || 0} a las ${fin(d.hasta) ? d.hasta : 24} horas${fin(d.t) ? `, partida en ${tt(d.rotHora) || 'la hora actual'}: en naranja lo que pasó${d.rotPaso ? ` (${tt(d.rotPaso)})` : ''}, en turquesa lo que falta${d.rotFalta ? ` (${tt(d.rotFalta)})` : ''}` : ''}${d.rotCopias ? `; debajo, copias de una parte dentro de la otra: ${tt(d.rotCopias)}` : ''}${d.rotTotal ? `; ${tt(d.rotTotal)}` : ''}.`;
    if (d.escena === 'puesto') return `Un celular con la hora real${d.rotReal ? ` ${tt(d.rotReal)}` : ''} y el reloj de pared del puesto${d.rotMarca ? ` (${tt(d.rotMarca)})` : ''}, con el minutero de la hora real punteado y la cuña entre los dos minuteros; abajo, una cinta con ${g0(d.t || 0)} horas reales y ${d.bloques | 0} bloques de ${tt(d.rotBloque) || 'minutos'} por hora.`;
    if (d.escena === 'rueda') return `Rueda de los siete días con una ficha que avanza desde el ${NOM[d.inicio || 0]}${d.rotVueltas ? `: ${tt(d.rotVueltas)}` : ''}${d.mes ? `; al lado, la hoja de ${tt(d.mes.titulo) || 'un mes'}${fin(d.diaMes) ? ` con el día ${d.diaMes} marcado` : ''}` : ''}.`;
    if (d.escena === 'anios') return `Línea de los años${d.rotAnio ? `, el cursor en ${tt(d.rotAnio)}` : ''}, con los 29 de febrero marcados; debajo, la rueda de los siete días con la ficha en el ${NOM[Number.isInteger(d.dia) ? d.dia : 0]}${(d.rotInfo || []).length ? `. ${(d.rotInfo || []).map(tt).join(' ')}` : ''}.`;
    return `Reloj de pared${d.rotHora ? ` que marca ${tt(d.rotHora)}` : ''}${d.anima ? ', con las agujas que giran solas hasta esa hora' : ''}: el minutero a ${g0(d.minutero || 0)}° de las 12 y el horario a ${g0(d.horario || 0)}°${d.rotAngulo ? `; entre las agujas, el ángulo menor ${tt(d.rotAngulo)}` : ''}${fin(d.fantasmaH) ? '; un horario punteado donde estaría si no se moviera' : ''}.`;
  }

  return { id: 'rm-cronos-vivo', dibujar, alt, geo: { dia: DIA, x0: X0, x1: X1, reloj: RELOJ, puesto: PUESTO, rueda: RUEDA, anios: ANIOS, sector: SEC }, punto };
});
