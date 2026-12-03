/*
 * Pieza «rm-cronos» (3 dic 2026, etapa 14): los objetos de «Relojes y calendarios», dibujados por la sesión como prueba
 * (data-prueba; Gerson decide después cuáles reemplaza). La usa contenido/teoria/razonamiento-matematico/
 * cronometria-y-calendarios.js. No reemplaza a rm-reloj ni a rm-tablero, que siguen sirviendo a otras unidades.
 *
 * Afirmación de la figura: lo que dice el enunciado se ve como objeto (la barra del día partida en lo que pasó y lo que
 * falta, el reloj de pared con el horario corrido según los minutos, el reloj del puesto junto al celular, la tira de
 * los siete días, la hoja del mes y la lista de años); lo que se pide va con «?» hasta resolver.
 *
 * Escenas:
 *   'dia'       la barra del tiempo de «desde» a «hasta» (horas; por defecto 0 a 24): t (hora actual, con decimales)
 *               la parte; lo que pasó va en naranja y lo que falta en turquesa (papelPaso, papelFalta); rotHora (encima
 *               de la marca), rotPaso, rotFalta y rotTotal (la cota de abajo). Sin t, la barra va entera y sin partir.
 *               escala: 'puntas' numera solo el inicio y el final (para no escribir la hora que se pide).
 *   'reloj'     uno o dos relojes de pared: relojes: [{ h, m, rotulo, arco, tinta, fantasmaH, quieto }]. h (0–23) y m
 *               (0–59,99) fijan las agujas: minutero 6° por minuto, horario 30° por hora más 0,5° por minuto. arco:
 *               { t, papel } dibuja el ángulo menor (carmín) con su rótulo. tinta: agujas sin color (en los relojes
 *               de adelantos, donde el color es de otras letras). fantasmaH: un horario punteado sobre esa hora (el
 *               error de dejarlo quieto). celular: { t } dibuja un celular con esa hora al lado de un solo reloj.
 *   'semana'    la tira de los siete días (lun … dom): inicio (0 = lunes) marcado en naranja con su rótulo («hoy»), fin
 *               (índice o null) con su papel, salto: { t, papel } (una flecha de inicio a fin con su rótulo), cuenta:
 *               { t, papel } (una línea bajo la tira).
 *   'mes'       la hoja de un mes: titulo, inicio (día de la semana del 1; 0 = lunes), dias (28 a 31), marcas:
 *               [{ d, papel, pregunta }] (un aro en ese día; con pregunta, el número se cambia por «?»).
 *   'anios'     la lista de años: fecha (el título), filas: [{ anio, dia, salto, cruza, papel, pregunta }] (modo
 *               'dias': año, día de la semana de esa fecha, salto desde el año anterior y si pasó por un 29 de febrero)
 *               o, con modo 'regla', filas: [{ anio, d4, d100, d400, dias, papel, pregunta }] (sí o no por columna).
 *
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato ..... naranja (o): el primer dato (lo que pasó, M y el minutero, t, D, el día de partida)
 *   factor ... turquesa (i): el segundo dato o el factor (lo que falta, H y el horario, g, r)
 *   seguro ... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   angulo ... carmín (h): el ángulo entre las agujas
 *   tenue .... gris: lo que ya no cuenta
 *   (sin papel) tinta
 * Sin verde: el verde no va junto al naranja. PAPELES lo exporta para las pruebas.
 *
 * datos = { escena, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }], notas: n (líneas reservadas),
 *   … los de su escena }. Por corte (pasos de «Mira»): t, rotHora, rotPaso, rotFalta, rotTotal, relojes, fin, salto, cuenta,
 *   marcas y filas pueden ser una lista (un valor por corte).
 * estado = { corte: 0..n }: se ve lo que tiene desde ≤ corte. El alto no cambia con el estado.
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Todo texto lo trae quien llama.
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
  const W = 320, M = 4, TAM = 14, NOTA = 22, TENUE = 0.45;
  const PAPELES = { dato: 'o', factor: 'i', seguro: 'f', angulo: 'h', tenue: 'tenue' };
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || (x.desde || 0) <= corte;
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota.map(x => (typeof x === 'string' ? { t: x } : x)) : [{ t: d.nota }]);
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  function rot(x, cx, y, corte, o = {}) {
    const c = norm(x);
    if (!c || !ve(c, corte) || c.t === undefined || c.t === '') return '';
    return g(c.papel, txt(cx, y, c.t, Object.assign({ peso: 700, color: tok(c.papel) }, o)));
  }
  const objeto = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;

  // ---------- La barra del día o de la jornada ----------
  // Una barra de «desde» a «hasta» (horas): lo que pasó (naranja) a la izquierda de la hora actual y lo que falta
  // (turquesa) a la derecha; encima, la hora actual con su marca; debajo, las horas de la escala y la cota del total.
  const DX0 = 24, DX1 = 296;
  function geoDia(d, y) { return { yHora: y + 16, yPaso: y + 42, yB: y + 50, yEsc: y + 104, yFalta: y + 126, yCota: y + 136, alto: 176 }; }
  function dia(d, G, corte) {
    const a = Number.isFinite(d.desde) ? d.desde : 0, b = Number.isFinite(d.hasta) ? d.hasta : 24, J = Math.max(1, b - a);
    const x = h => DX0 + (h - a) / J * (DX1 - DX0);
    const t = Number.isFinite(d.t) ? Math.max(a, Math.min(b, d.t)) : null;
    let s = '';
    // La barra entera, tenue; encima, lo que pasó y lo que falta.
    s += `<rect${CAJA} x="${n(DX0)}" y="${n(G.yB)}" width="${n(DX1 - DX0)}" height="26" rx="4" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.5"/>`;
    if (t !== null) {
      const pp = d.papelPaso || 'dato', pf = d.papelFalta || 'factor';
      if (t > a) s += `<rect${CAJA} x="${n(DX0)}" y="${n(G.yB)}" width="${n(x(t) - DX0)}" height="26" rx="4" fill="${col(pp)}" fill-opacity="0.3" stroke="${col(pp)}" stroke-width="2"/>`;
      if (t < b) s += `<rect${CAJA} x="${n(x(t))}" y="${n(G.yB)}" width="${n(DX1 - x(t))}" height="26" rx="4" fill="${col(pf)}" fill-opacity="0.22" stroke="${col(pf)}" stroke-width="2"/>`;
      // La marca de la hora actual: una raya que cruza la barra y un triángulo encima.
      const ph = 'papelHora' in d ? d.papelHora : 'seguro';
      s += g(ph, `<line${CAJA} x1="${n(x(t))}" y1="${n(G.yB - 6)}" x2="${n(x(t))}" y2="${n(G.yB + 32)}" stroke="${col(ph)}" stroke-width="3" stroke-linecap="round"/>`
        + `<path${CAJA} d="M${n(x(t) - 6)} ${n(G.yB - 14)}L${n(x(t) + 6)} ${n(G.yB - 14)}L${n(x(t))} ${n(G.yB - 6)}Z" fill="${col(ph)}"/>`);
      const ch = norm(d.rotHora);
      if (ch && ve(ch, corte)) s += g(ch.papel, txt(x(t), G.yHora, ch.t, { ancla: 'middle', peso: 700, color: tok(ch.papel) }));
      const cp = norm(d.rotPaso), cf = norm(d.rotFalta);
      if (cp && ve(cp, corte) && t > a) s += g(cp.papel, txt(Math.max(DX0, x(t) - 18), G.yPaso, cp.t, { ancla: 'end', peso: 700, color: tok(cp.papel) }));
      if (cf && ve(cf, corte) && t < b) s += g(cf.papel, txt(Math.min(DX1, x(t) + 18), G.yFalta, cf.t, { ancla: 'start', peso: 700, color: tok(cf.papel) }));
    } else {
      const ch = norm(d.rotHora);
      if (ch && ve(ch, corte)) s += g(ch.papel, txt(W / 2, G.yHora, ch.t, { ancla: 'middle', peso: 700, color: tok(ch.papel) }));
    }
    // La escala: una marca por hora y el número de las horas que caben sin pisarse.
    const paso = [1, 2, 3, 4, 6, 12].find(p => (DX1 - DX0) / J * p >= 34) || 12;
    for (let h = Math.ceil(a); h <= b + 1e-9; h++) {
      const xx = x(h), larga = (h - a) % paso === 0 || h === b;
      s += `<line${CAJA} x1="${n(xx)}" y1="${n(G.yB + 26)}" x2="${n(xx)}" y2="${n(G.yB + (larga ? 34 : 30))}" stroke="currentColor" stroke-width="1"${larga ? '' : ' stroke-opacity="0.5"'}/>`;
      if (d.escala === 'puntas' ? h === a : ((h - a) % paso === 0 && (h === b || b - h >= paso * 0.6))) s += txt(xx, G.yEsc - 4, String(h), { ancla: 'middle', tam: 14, min: M, max: W - M });
      else if (h === b) s += txt(xx, G.yEsc - 4, String(h), { ancla: 'middle', tam: 14, min: M, max: W - M });
    }
    const cT = norm(d.rotTotal);
    if (cT && ve(cT, corte)) {
      const yc = G.yCota + 8, c = col(cT.papel);
      s += g(cT.papel, `<path${CAJA} d="M${n(DX0)} ${n(yc - 5)}L${n(DX0)} ${n(yc + 5)}M${n(DX0)} ${n(yc)}L${n(DX1)} ${n(yc)}M${n(DX1)} ${n(yc - 5)}L${n(DX1)} ${n(yc + 5)}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`
        + txt(W / 2, yc + 22, cT.t, { ancla: 'middle', peso: 700, color: tok(cT.papel) }));
    }
    return objeto('jornada', s);
  }

  // ---------- Relojes ----------
  const angM = m => (m % 60) * 6;
  const angH = (h, m) => ((h % 12) * 30 + m * 0.5) % 360;
  const P = (cx, cy, r, a) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  function geoReloj(d, y) {
    const rs = d.relojes || [];
    if (rs.length >= 2) return { R: 60, cs: [[84, y + 6 + 60], [236, y + 6 + 60]], yRot: y + 6 + 120 + 22, alto: 6 + 120 + 30 };
    const R = 86, cel = rs[0] && rs[0].celular;
    return { R, cs: [[cel ? 120 : W / 2, y + 6 + R]], yRot: y + 6 + 2 * R + 22, alto: 6 + 2 * R + 30, cel };
  }
  function esfera(cx, cy, R, rel, corte) {
    let s = `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${R + 5}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2"/>`;
    s += `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${R}" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>`;
    for (let k = 0; k < 60; k++) {
      const [x1, y1] = P(cx, cy, R - (k % 5 ? 4 : 9), k * 6), [x2, y2] = P(cx, cy, R - 1, k * 6);
      s += `<line${CAJA} x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="currentColor" stroke-width="1" stroke-linecap="round"${k % 5 ? ' stroke-opacity="0.45"' : ''}/>`;
    }
    const rN = R >= 80 ? R - 20 : R - 19;
    for (let k = 1; k <= 12; k++) { const [x, y] = P(cx, cy, rN, k * 30); s += txt(x, y + 5, String(k), { ancla: 'middle', clase: 'kit-num', tam: 14, peso: 400, min: 0, max: W }); }
    const m = rel.m || 0, am = angM(m), ah = angH(rel.h || 0, m);
    const arco = norm(rel.arco === true ? { t: '' } : rel.arco);
    if (arco && ve(arco, corte)) {
      let dd = ((am - ah) % 360 + 360) % 360, desde = ah;
      if (dd > 180) { dd = 360 - dd; desde = am; }
      const r = R * 0.36, [x1, y1] = P(cx, cy, r, desde), [x2, y2] = P(cx, cy, r, desde + dd);
      s += g(arco.papel, `<path${CAJA} d="M${n(cx)} ${n(cy)}L${n(x1)} ${n(y1)}A${n(r)} ${n(r)} 0 0 1 ${n(x2)} ${n(y2)}Z" fill="var(--c-h)" fill-opacity="0.22" stroke="var(--c-h)" stroke-width="1.5"/>`);
      if (arco.t) {
        // El rótulo del ángulo, en el lado del arco, entre el centro y los números. Un rótulo ancho hacia los lados (3,
        // 9) se acerca al centro para no tocar los números.
        const am2 = desde + dd / 2, ancho = String(arco.t).length * 8.5;
        const [tx, ty] = P(cx, cy, R * 0.5 - Math.abs(Math.sin(am2 * Math.PI / 180)) * ancho * 0.12, am2);
        s += g(arco.papel, txt(tx, ty + 5, arco.t, { ancla: 'middle', peso: 700, color: tok(arco.papel) || 'h', min: 0, max: W }));
      }
    }
    if (Number.isFinite(rel.fantasmaH)) {
      const [x, y] = P(cx, cy, R * 0.5, angH(rel.fantasmaH, 0));
      s += `<g class="kit-fantasma"><line${CAJA} x1="${n(cx)}" y1="${n(cy)}" x2="${n(x)}" y2="${n(y)}" stroke="var(--c-i)" stroke-width="3" stroke-dasharray="4 5" stroke-linecap="round" opacity="0.7"/></g>`;
    }
    const cH = rel.tinta ? 'currentColor' : 'var(--c-i)', cM = rel.tinta ? 'currentColor' : 'var(--c-o)';
    const [hx, hy] = P(cx, cy, R * 0.52, ah), [mx, my] = P(cx, cy, R * 0.82, am);
    s += `<line${CAJA} x1="${n(cx)}" y1="${n(cy)}" x2="${n(hx)}" y2="${n(hy)}" stroke="${cH}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<line${CAJA} x1="${n(cx)}" y1="${n(cy)}" x2="${n(mx)}" y2="${n(my)}" stroke="${cM}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="4" fill="currentColor"/>`;
    return s;
  }
  function celular(x, y, t) {
    // Un celular parado, con la hora exacta en su pantalla.
    let s = `<rect${CAJA} x="${n(x)}" y="${n(y)}" width="70" height="120" rx="10" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2"/>`;
    s += `<rect${CAJA} x="${n(x + 6)}" y="${n(y + 14)}" width="58" height="88" rx="4" fill="var(--card)" stroke="currentColor" stroke-width="1"/>`;
    s += `<line${CAJA} x1="${n(x + 28)}" y1="${n(y + 8)}" x2="${n(x + 42)}" y2="${n(y + 8)}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    if (t) s += txt(x + 35, y + 64, t, { ancla: 'middle', peso: 700, tam: 16 });
    return s;
  }
  function reloj(d, G, corte) {
    const rs = (d.relojes || []).slice(0, 2);
    let s = '';
    rs.forEach((r, k) => {
      if (!ve(r, corte)) return;
      const [cx, cy] = G.cs[k];
      s += esfera(cx, cy, G.R, r, corte);
      s += rot(r.rotulo, cx, G.yRot, corte, { ancla: 'middle' });
    });
    if (G.cel && rs[0] && ve(rs[0], corte)) s += celular(232, G.cs[0][1] - 60, norm(rs[0].celular).t);
    return objeto('reloj', s);
  }

  // ---------- Semana ----------
  const DIAS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
  const BW = 42, BG = 2, BX = (W - (7 * BW + 6 * BG)) / 2;
  const bx = k => BX + k * (BW + BG);
  function geoSemana(d, y) { return { yS: y + 30, alto: 30 + 52 + (d.cuenta !== undefined ? 30 : 0) + 4 }; }
  function semana(d, G, corte) {
    let s = '';
    const y = G.yS, ini = d.inicio, fin = d.fin;
    for (let k = 0; k < 7; k++) {
      const esIni = k === ini, esFin = Number.isInteger(fin) && k === fin;
      const p = esFin ? (d.finPapel || 'seguro') : esIni ? 'dato' : null;
      const caja = `<rect${CAJA} x="${n(bx(k))}" y="${n(y)}" width="${BW}" height="30" rx="4" fill="${col(p)}" fill-opacity="${p ? 0.18 : 0.05}" stroke="${col(p)}" stroke-width="${p ? 2.5 : 1.2}"/>`
        + txt(bx(k) + BW / 2, y + 20, DIAS[k], { ancla: 'middle', peso: p ? 700 : 400, color: tok(p) });
      s += p === 'seguro' ? g(p, caja) : caja;
    }
    if (Number.isInteger(ini) && d.hoy) s += txt(bx(ini) + BW / 2, y + 48, d.hoy, { ancla: 'middle', peso: 700, color: 'o' });
    if (Number.isInteger(fin) && d.finRotulo) s += g(d.finPapel || 'seguro', txt(bx(fin) + BW / 2, y + 48, d.finRotulo, { ancla: 'middle', peso: 700, color: tok(d.finPapel || 'seguro') }));
    const sal = norm(d.salto);
    if (sal && ve(sal, corte) && Number.isInteger(ini) && Number.isInteger(fin) && fin !== ini) {
      const a = bx(ini) + BW / 2, b = bx(fin) + BW / 2, ya = y - 8, c = col(sal.papel);
      s += g(sal.papel, `<path${CAJA} d="M${n(a)} ${n(y - 2)}L${n(a)} ${n(ya)}L${n(b)} ${n(ya)}L${n(b)} ${n(y - 2)}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`
        + `<path${CAJA} d="M${n(b - 4)} ${n(y - 7)}L${n(b)} ${n(y - 1)}L${n(b + 4)} ${n(y - 7)}Z" fill="${c}"/>`
        + txt((a + b) / 2, ya - 6, sal.t, { ancla: 'middle', peso: 700, color: tok(sal.papel) }));
    }
    const cu = norm(d.cuenta);
    if (cu && ve(cu, corte)) s += g(cu.papel, txt(W / 2, y + 76, cu.t, { ancla: 'middle', peso: 700, color: tok(cu.papel) }));
    return objeto('agenda', s);
  }

  // ---------- Mes ----------
  const CW = 42, CH = 27, CX = (W - 7 * CW) / 2;
  function geoMes(d, y) { return { yTit: y + 24, yCab: y + 48, yG: y + 56, alto: 56 + 6 * CH + 6 }; }
  function mes(d, G) {
    const ini = ((d.inicio || 0) % 7 + 7) % 7, dias = Math.max(1, Math.min(31, d.dias || 30));
    let s = `<rect${CAJA} x="${n(CX - 6)}" y="${n(G.yTit - 16)}" width="${n(7 * CW + 12)}" height="${n(G.yG + 6 * CH + 2 - (G.yTit - 16))}" rx="6" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.5"/>`;
    // Los dos aros del calendario de pared, arriba.
    for (const x of [CX + 40, CX + 7 * CW - 40]) s += `<circle${CAJA} cx="${n(x)}" cy="${n(G.yTit - 16)}" r="4" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>`;
    if (d.titulo) s += txt(W / 2, G.yTit + 2, d.titulo, { ancla: 'middle', peso: 700 });
    ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach((c, k) => { s += txt(CX + k * CW + CW / 2, G.yCab + 4, c, { ancla: 'middle', peso: 700 }); });
    const marcas = new Map((d.marcas || []).map(x => [x.d, x]));
    for (let k = 1; k <= dias; k++) {
      const pos = ini + k - 1, f = Math.floor(pos / 7), c = pos % 7, x = CX + c * CW, y = G.yG + f * CH;
      const mk = marcas.get(k), p = mk ? mk.papel : null;
      const num = txt(x + CW / 2, y + 19, mk && mk.pregunta ? '?' : String(k), { ancla: 'middle', peso: mk ? 700 : 400, color: tok(p) });
      s += mk ? g(p, `<rect${CAJA} x="${n(x + 3)}" y="${n(y + 2)}" width="${CW - 6}" height="${CH - 4}" rx="10" fill="${col(p)}" fill-opacity="0.18" stroke="${col(p)}" stroke-width="2"/>` + num) : num;
    }
    return objeto('calendario', s);
  }

  // ---------- Años ----------
  const COLS = {
    dias: { x: [12, 82, 188, 258], cab: ['Año', 'Día', 'Salto', '29 feb'] },
    regla: { x: [12, 82, 148, 214, 270], cab: ['Año', '÷ 4', '÷ 100', '÷ 400', 'Días'] },
  };
  function geoAnios(d, y) { const nf = Math.max(1, d.filasMax || (d.filas || []).length); return { yTit: y + 16, yCab: y + 42, y0: y + 50, fila: 24, alto: 50 + nf * 24 + 6 }; }
  function anios(d0, G, corte) {
    const d = d0, modo = d.modo === 'regla' ? 'regla' : 'dias', C = COLS[modo];
    let s = '';
    if (d.fecha) s += txt(W / 2, G.yTit, d.fecha, { ancla: 'middle', peso: 700 });
    C.cab.forEach((c, k) => { s += txt(C.x[k], G.yCab, c, { peso: 700 }); });
    s += `<line${CAJA} x1="8" y1="${n(G.yCab + 6)}" x2="312" y2="${n(G.yCab + 6)}" stroke="currentColor" stroke-width="1"/>`;
    (d.filas || []).forEach((f, i) => {
      if (!ve(f, corte)) return;
      const y = G.y0 + i * G.fila + 16, p = f.papel || null;
      let fila = p ? `<rect${CAJA} x="6" y="${n(y - 15)}" width="308" height="21" rx="4" fill="${col(p)}" fill-opacity="0.12"/>` : '';
      const cel = modo === 'dias'
        ? [String(f.anio), f.pregunta ? '?' : (f.dia || ''), f.salto || '', f.cruza ? 'pasa' : '']
        : [String(f.anio), f.d4 ? 'sí' : 'no', f.d100 ? 'sí' : 'no', f.d400 ? 'sí' : 'no', f.pregunta ? '?' : String(f.dias || '')];
      cel.forEach((t, k) => {
        if (!t) return;
        const color = (modo === 'dias' && k === 1 && p) ? tok(p) : (modo === 'dias' && k === 2 ? 'i' : (modo === 'dias' && k === 3 ? 'i' : undefined));
        fila += txt(C.x[k], y, t, { peso: k === 0 || (k === 1 && p) ? 700 : 400, color });
      });
      s += p ? g(p, fila) : fila;
    });
    return objeto('anios', s);
  }

  const DIB = { dia, reloj, semana, mes, anios };
  const GEO = { dia: geoDia, reloj: geoReloj, semana: geoSemana, mes: geoMes, anios: geoAnios };
  function geometria(d) {
    let y = M;
    const G = { yMeta: y };
    if (d.meta) y += 24;
    if (GEO[d.escena]) { Object.assign(G, GEO[d.escena](d, y)); y += G.alto; }
    const nNotas = Math.max(d.notas || 0, notasDe(d).length);
    G.yNota = y; G.nNotas = nNotas;
    y += nNotas * NOTA;
    G.altoTotal = Math.max(y + M, 40);
    return G;
  }
  const POR_CORTE = ['t', 'rotHora', 'rotPaso', 'rotFalta', 'rotTotal', 'relojes', 'fin', 'salto', 'cuenta', 'marcas', 'filas', 'finRotulo'];
  const esLista = (k, v) => Array.isArray(v) && (k === 'relojes' || k === 'marcas' || k === 'filas' ? Array.isArray(v[0]) : true);
  function resolver(d, corte) {
    const r = Object.assign({}, d);
    for (const k of POR_CORTE) if (esLista(k, d[k])) r[k] = d[k][Math.min(corte, d[k].length - 1)];
    return r;
  }
  // El alto se mide con lo más grande de cada lista por corte (las filas de los años), para que no cambie con el corte.
  function geoFija(d0) {
    const d = resolver(d0, 0);
    if (esLista('filas', d0.filas)) d.filasMax = Math.max(...d0.filas.map(f => f.length));
    if (esLista('cuenta', d0.cuenta)) d.cuenta = d0.cuenta.find(x => x !== undefined && x !== null) || '';
    return geometria(d);
  }
  function dibujar(d0, e = {}) {
    const corte = e.corte || 0, d = resolver(d0, corte), G = geoFija(d0);
    let s = '';
    if (d.meta) s += txt(M + 2, G.yMeta + 16, d.meta, { peso: 700 });
    if (DIB[d.escena]) s += DIB[d.escena](d, G, corte);
    notasDe(d).forEach((x, k) => { if (ve(x, corte)) s += g(x.papel, txt(M + 2, G.yNota + 16 + k * NOTA, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); });
    return T.svg(W, G.altoTotal, s, { alt: alt(d0) });
  }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t); };
  const NOM = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const hhmm = r => `${(r.h % 12) || 12}:${String(Math.floor(r.m || 0)).padStart(2, '0')}`;
  function alt(d0) {
    const d = resolver(d0, 0), partes = [];
    if (d.meta) partes.push(d.meta);
    if (d.escena === 'dia') partes.push(`Barra del tiempo de las ${d.desde || 0} a las ${Number.isFinite(d.hasta) ? d.hasta : 24} horas${Number.isFinite(d.t) ? `, partida en la hora actual: a la izquierda lo que pasó, a la derecha lo que falta` : ', sin marcar la hora actual'}${[d.rotHora, d.rotPaso, d.rotFalta, d.rotTotal].filter(Boolean).length ? `: ${[d.rotHora, d.rotPaso, d.rotFalta, d.rotTotal].filter(Boolean).map(tt).join(', ')}` : ''}`);
    if (d.escena === 'reloj') partes.push((d.relojes || []).map(r => `reloj de pared que marca ${hhmm(r)}${r.rotulo ? ` (${tt(r.rotulo)})` : ''}${r.arco && tt(r.arco) ? `, con el ángulo menor entre las agujas rotulado ${tt(r.arco)}` : ''}${r.celular ? `; al lado, un celular con la hora exacta ${tt(r.celular)}` : ''}`).join('; ') || 'Reloj de pared');
    if (d.escena === 'semana') partes.push(`Tira de los siete días, de lunes a domingo${Number.isInteger(d.inicio) ? `; marcado el ${NOM[d.inicio]}${d.hoy ? ` (${d.hoy})` : ''}` : ''}${Number.isInteger(d.fin) ? `; marcado también el ${NOM[d.fin]}${d.finRotulo ? ` (${d.finRotulo})` : ''}` : ''}${d.salto ? `; una flecha ${tt(d.salto)}` : ''}${d.cuenta ? `; ${tt(d.cuenta)}` : ''}`);
    if (d.escena === 'mes') partes.push(`Hoja de calendario${d.titulo ? ` de ${d.titulo}` : ''} con ${d.dias || 30} días; el 1 cae ${NOM[((d.inicio || 0) % 7 + 7) % 7]}${(d.marcas || []).length ? `; marcados: ${(d.marcas || []).map(x => (x.pregunta ? 'un día con «?»' : `el ${x.d}`)).join(', ')}` : ''}`);
    if (d.escena === 'anios') partes.push(`Lista de años${d.fecha ? ` para ${d.fecha}` : ''}: ${(d.filas || []).map(f => (d.modo === 'regla' ? `${f.anio}, ${f.pregunta ? '¿cuántos días?' : `${f.dias} días`}` : `${f.anio}, ${f.pregunta ? '?' : f.dia || ''}${f.salto ? ` (${f.salto})` : ''}`)).join('; ')}`);
    for (const x of notasDe(d)) partes.push(x.t);
    return (partes.length ? partes.join('. ') : 'Objetos de un problema de relojes y calendarios') + '.';
  }

  return { id: 'rm-cronos', dibujar, alt, geometria: geoFija, PAPELES, angulos: { minutero: angM, horario: angH } };
});
