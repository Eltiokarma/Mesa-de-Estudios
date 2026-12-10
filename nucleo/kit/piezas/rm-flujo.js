/*
 * Pieza «rm-flujo» (10 dic 2026, etapa 17): los diagramas y los objetos de «Diagramas de flujo y operadores», dibujados
 * por la sesión como prueba (data-prueba; Gerson decide después cuáles reemplaza). La usa
 * contenido/teoria/razonamiento-matematico/diagramas-de-flujo.js. No reemplaza a rm-tablero, que sigue en otras unidades.
 *
 * Afirmación de la figura: el diagrama dice qué se hace y en qué orden (cajas, rombos y flechas que no se cruzan), y a
 * su derecha se ve lo que el diagrama cambia (la pizarra del puesto, la balanza de la agencia, el frasco de monedas, la
 * libreta); lo que se pide va con «?» hasta resolver.
 *
 * Escenas:
 *   'flujo'    nodos: [{ k, t, papel, pd, sigue }] de arriba abajo. k: 'ini' y 'fin' (píldora), 'pro' (caja), 'dec'
 *              (rombo), 'sal' (caja inclinada: mostrar). papel pinta el texto desde el corte pd. sigue: false quita la
 *              flecha hacia el nodo de abajo. saltos: [{ de, a, lado: 'der' | 'izq', rot }] flechas por un riel lateral,
 *              que entran por encima del nodo «a» (hacia atrás, el retorno de un bucle; hacia adelante, la rama que se
 *              salta cajas). activo: índice del nodo resaltado (o lista por corte). apagados: índices en tenue (o lista
 *              de listas por corte): la rama que no se recorre.
 *              objeto: { tipo: 'pizarra' | 'balanza' | 'frasco', dentro, monedas, t, papel } (o lista por corte), a la
 *              derecha. tabla: { cols: [{ t, papel }], filas: [{ c: [texto | { t, papel }], desde }], reserva, libreta }
 *              la tabla de estados (con libreta: true, dibujada como una libreta de espiral).
 *   'maquina'  maquinas: [{ a, b, sale, rot, simbolo }] (una o dos): dos tarjetas que entran y una que sale; a, b y sale
 *              son { t, papel, desde, antes } (antes: lo que se ve mientras el corte es menor que desde).
 *   'tabla'    la tabla de una operación: simbolo, elems: [..], celdas: [[..]], marcas: [{ fila, col, celda: [i, j],
 *              papel, desde }], ocultas: [[i, j]] (van con «?»), perilla: { pos, desde, rot } (una perilla de cuatro
 *              posiciones a la izquierda; solo con cuatro elementos).
 *
 * Papeles de color (quien llama dice el papel, no el color):
 *   dato ..... naranja (o): x, el valor que cambia; a, el primer dato de un operador
 *   factor ... turquesa (i): S, el acumulador; y, el segundo registro; b, el segundo dato
 *   seguro ... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue .... gris: lo que no se recorre
 *   (sin papel) tinta: C, las condiciones y los números de todos los días
 * Sin verde ni carmín. PAPELES lo exporta para las pruebas.
 *
 * datos = { escena, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }], … los de su escena }.
 * estado = { corte: 0..n }. El alto no cambia con el estado. Función pura: sin ids, sin azar, sin reloj.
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
  const W = 320, M = 4, TAM = 14, NOTA = 22, TENUE = 0.35;
  const PAPELES = { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' };
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || (x.desde || 0) <= corte;
  const elige = (x, corte) => (Array.isArray(x) ? x[Math.min(corte, x.length - 1)] : x);
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota.map(x => (typeof x === 'string' ? { t: x } : x)) : [{ t: d.nota }]);
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  const objeto = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;
  const ln = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.c || 'currentColor'}" stroke-width="${o.g || 2}" stroke-linecap="round"${o.dash ? ' stroke-dasharray="4 4"' : ''}/>`;

  // ---------- El diagrama de flujo ----------
  const ALTO = { ini: 24, fin: 24, pro: 28, sal: 28, dec: 44 }, GAP = 24, BW = 156, PW = 150, RIEL = 10;
  const ROMBO_UTIL = BW * (1 - 8 / (ALTO.dec / 2));   // ancho libre del rombo a la altura del texto
  const derecha = d => !!(d.objeto || d.tabla);
  function geoFlujo(d, y0) {
    const cx = derecha(d) ? 100 : 160, nodos = d.nodos || [], ys = [];
    let y = y0 + 4;
    for (const nd of nodos) { ys.push(y); y += ALTO[nd.k] + GAP; }
    const altoDiagrama = y - GAP + 4 - y0;
    const hayObj = !!d.objeto, tb = d.tabla;
    const filas = tb ? Math.max(tb.reserva || 0, (tb.filas || []).length) : 0;
    const yTabla = y0 + 4 + (hayObj ? 96 : 0), altoTabla = tb ? 24 + filas * 20 + 6 : 0;
    const altoDer = (hayObj ? 96 : 0) + altoTabla + 8;
    return { cx, ys, yTabla, alto: Math.max(altoDiagrama, altoDer) };
  }
  function nodoSvg(nd, cx, y, activo, corte) {
    const h = ALTO[nd.k], sw = activo ? 3 : 1.5, fo = activo ? 0.16 : 0.05, at = `${CAJA} fill="currentColor" fill-opacity="${fo}" stroke="currentColor" stroke-width="${sw}" stroke-linejoin="round"`;
    let s;
    if (nd.k === 'ini' || nd.k === 'fin') s = `<rect${at} x="${n(cx - PW / 2)}" y="${n(y)}" width="${PW}" height="${h}" rx="12"/>`;
    else if (nd.k === 'dec') s = `<path${at} d="M${n(cx)} ${n(y)}L${n(cx + BW / 2)} ${n(y + h / 2)}L${n(cx)} ${n(y + h)}L${n(cx - BW / 2)} ${n(y + h / 2)}Z"/>`;
    else if (nd.k === 'sal') s = `<path${at} d="M${n(cx - BW / 2 + 10)} ${n(y)}L${n(cx + BW / 2)} ${n(y)}L${n(cx + BW / 2 - 10)} ${n(y + h)}L${n(cx - BW / 2)} ${n(y + h)}Z"/>`;
    else s = `<rect${at} x="${n(cx - BW / 2)}" y="${n(y)}" width="${BW}" height="${h}" rx="3"/>`;
    const p = nd.papel && corte >= (nd.pd || 0) ? nd.papel : null;
    const t = txt(cx, y + h / 2 + 5, nd.t, { ancla: 'middle', peso: activo || p ? 700 : 400, color: tok(p) });
    return s + (p === 'seguro' ? g('seguro', t) : t);
  }
  function flujo(d, G, corte) {
    const nodos = d.nodos || [], cx = G.cx, ys = G.ys;
    const activo = elige(d.activo, corte), apPorCorte = Array.isArray(d.apagados) && Array.isArray(d.apagados[0]);
    const apagados = new Set((apPorCorte ? elige(d.apagados, corte) : d.apagados) || []);
    const op = k => (apagados.has(k) ? ` opacity="${TENUE}"` : '');
    let s = '';
    nodos.forEach((nd, k) => {
      const y = ys[k], h = ALTO[nd.k];
      let parte = nodoSvg(nd, cx, y, activo === k, corte);
      if (k + 1 < nodos.length && nd.sigue !== false) {
        parte += T.flecha(cx, y + h, cx, ys[k + 1], { grosor: 2 });
        if (nd.k === 'dec') parte += txt(cx + 9, y + h + 16, nd.si || 'sí', { peso: 700 });
      }
      s += `<g${op(k)}>${parte}</g>`;
    });
    for (const st of d.saltos || []) {
      const a = nodos[st.de], b = nodos[st.a];
      if (!a || !b) continue;
      const sg = st.lado === 'izq' ? -1 : 1, x0 = cx + sg * BW / 2, xr = cx + sg * (BW / 2 + RIEL), ya = ys[st.de] + ALTO[a.k] / 2, ym = ys[st.a] - 14;
      // El sentido va en una punta a media altura del riel: así ninguna punta cae sobre otra al llegar al eje.
      const medio = (ya + ym) / 2 + (ym > ya ? 6 : -6);
      let parte = ln(x0, ya, xr, ya) + T.flecha(xr, ya, xr, medio, { grosor: 2 }) + ln(xr, medio, xr, ym) + ln(xr, ym, cx, ym);
      // Si la caja de encima del destino no baja a él, el salto llega hasta el eje y baja con su propia flecha.
      const libre = st.a > 0 && nodos[st.a - 1].sigue === false;
      if (libre) parte += T.flecha(cx, ym, cx, ys[st.a], { grosor: 2 });
      if (st.rot) parte += txt(x0 + sg * 2, ya - 5, st.rot, { ancla: sg > 0 ? 'start' : 'end', peso: 700 });
      s += `<g${apagados.has(st.de) || (st.rot && apagados.has('salto-' + st.de)) ? ` opacity="${TENUE}"` : ''}>${parte}</g>`;
    }
    // A la derecha: el objeto y la tabla de estados.
    const ob = elige(d.objeto, corte);
    // Sin cajas (la primera tarjeta de Lee), el objeto va solo y centrado.
    if (ob && OBJ[ob.tipo]) s += (d.nodos || []).length ? OBJ[ob.tipo](ob, G.y0 + 4) : `<g transform="translate(${160 - OX} 0)">${OBJ[ob.tipo](ob, G.y0 + 4)}</g>`;
    if (d.tabla) s += tablaEstados(d.tabla, G.yTabla, corte);
    return s;
  }
  // Los objetos (112 × 96, de x = 204 a 316): el rótulo «t» va debajo, en negrita.
  const OX = 260;
  const rotObj = (ob, y) => (ob.t === undefined || ob.t === '' ? '' : g(ob.papel, txt(OX, y + 88, ob.t, { ancla: 'middle', peso: 700, color: tok(ob.papel) })));
  const OBJ = {
    // La pizarra del puesto: un tablero con marco y dos patas; dentro, lo que tiene escrito.
    pizarra(ob, y) {
      return objeto('pizarra', `<rect${CAJA} x="212" y="${n(y + 2)}" width="96" height="50" rx="3" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="3"/>`
        + ln(226, y + 53, 220, y + 68, { g: 3 }) + ln(294, y + 53, 300, y + 68, { g: 3 })
        + (ob.dentro ? txt(OX, y + 33, ob.dentro, { ancla: 'middle', peso: 700, tam: 18, color: tok(ob.papelDentro) }) : '')) + rotObj(ob, y);
    },
    // La balanza de la agencia: el paquete sobre el plato y la pantalla con la masa.
    balanza(ob, y) {
      return objeto('balanza', `<rect x="240" y="${n(y + 4)}" width="40" height="30" rx="2" fill="var(--c-o)" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5"/>`
        + ln(260, y + 4, 260, y + 34, { g: 1.5 }) + ln(214, y + 37, 306, y + 37, { g: 3 }) + ln(260, y + 38, 260, y + 44, { g: 3 })
        + `<rect${CAJA} x="222" y="${n(y + 44)}" width="76" height="24" rx="4" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.5"/>`
        + (ob.dentro ? txt(OX, y + 61, ob.dentro, { ancla: 'middle', peso: 700 }) : '')) + rotObj(ob, y);
    },
    // El frasco de las monedas: hasta ocho monedas en dos pilas.
    frasco(ob, y) {
      let m = '';
      for (let k = 0; k < Math.min(8, ob.monedas || 0); k++) m += `<ellipse cx="${k % 2 ? 272 : 248}" cy="${n(y + 62 - Math.floor(k / 2) * 9)}" rx="10" ry="3.5" fill="var(--c-o)" fill-opacity="0.35" stroke="currentColor" stroke-width="1.2"/>`;
      return objeto('frasco', `<rect x="238" y="${n(y + 4)}" width="44" height="8" rx="2" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5"/>`
        + `<rect${CAJA} x="230" y="${n(y + 12)}" width="60" height="58" rx="9" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="2"/>` + m) + rotObj(ob, y);
    },
  };
  function tablaEstados(tb, y, corte) {
    const cols = tb.cols || [], x0 = tb.libreta ? 216 : 206, w = 316 - x0, cw = w / Math.max(1, cols.length);
    const filas = Math.max(tb.reserva || 0, (tb.filas || []).length), alto = 24 + filas * 20 + 4;
    let s = `<rect${CAJA} x="${n(x0 - 2)}" y="${n(y)}" width="${n(w)}" height="${n(alto)}" rx="3" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.5"/>`
      + `<line${CAJA} x1="${n(x0 - 2)}" y1="${n(y + 24)}" x2="${n(x0 - 2 + w)}" y2="${n(y + 24)}" stroke="currentColor" stroke-width="1.5"/>`;
    if (tb.libreta) for (let k = 0; k * 16 + 10 < alto - 4; k++) s += `<circle cx="${n(x0 - 6)}" cy="${n(y + 10 + k * 16)}" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    cols.forEach((c, k) => { const cc = norm(c); s += txt(x0 - 2 + cw * (k + 0.5), y + 17, cc.t, { ancla: 'middle', peso: 700, color: tok(cc.papel) }); });
    (tb.filas || []).forEach((f, i) => {
      if (!ve(f, corte)) return;
      (f.c || []).forEach((c, k) => {
        const cc = norm(c);
        if (!cc || cc.t === '') return;
        s += g(cc.papel, txt(x0 - 2 + cw * (k + 0.5), y + 24 + i * 20 + 16, cc.t, { ancla: 'middle', peso: cc.papel ? 700 : 400, color: tok(cc.papel) }));
      });
    });
    return tb.libreta ? objeto('libreta', s) : s;
  }

  // ---------- La máquina de las dos tarjetas ----------
  // Antes de su paso, la tarjeta muestra «?» con el color de su lugar (lector en frío, 10 dic: en Mira perdía el color).
  const carta = (x, corte) => { const c = norm(x); return !c ? null : ve(c, corte) ? c : { t: c.antes === undefined ? '?' : c.antes, papel: c.papel }; };
  function maquina(d, G, corte) {
    const ms = d.maquinas || [], cxs = ms.length > 1 ? [88, 232] : [160], y = G.y0 + 4;
    let s = '';
    ms.slice(0, 2).forEach((m, k) => {
      const cx = cxs[k], a = carta(m.a, corte), b = carta(m.b, corte), sale = carta(m.sale, corte);
      const tarjeta = (c, x, yy, w) => `<rect${CAJA} x="${n(x - w / 2)}" y="${n(yy)}" width="${w}" height="28" rx="4" fill="${col(c.papel)}" fill-opacity="0.1" stroke="${col(c.papel)}" stroke-width="2"/>`
        + g(c.papel, txt(x, yy + 19, c.t, { ancla: 'middle', peso: 700, color: tok(c.papel) }));
      let p = '';
      if (a) p += tarjeta(a, cx - 28, y, 50) + T.flecha(cx - 28, y + 28, cx - 28, y + 46, { grosor: 2 });
      if (b) p += tarjeta(b, cx + 28, y, 50) + T.flecha(cx + 28, y + 28, cx + 28, y + 46, { grosor: 2 });
      p += `<rect${CAJA} x="${n(cx - 54)}" y="${n(y + 46)}" width="108" height="40" rx="8" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="2.5"/>`
        + txt(cx, y + 73, m.simbolo || '∗', { ancla: 'middle', peso: 700, tam: 22 })
        + T.flecha(cx, y + 86, cx, y + 106, { grosor: 2 });
      if (sale) p += tarjeta(sale, cx, y + 106, 60);
      if (m.rot) p += txt(cx, y + 156, m.rot, { ancla: 'middle', min: cx - 72, max: cx + 72 });
      s += objeto('maquina', p);
    });
    // enlace: 'a' | 'b' (etapa 17, lector en frío): una flecha lleva la tarjeta que sale de la primera máquina a la
    // tarjeta de la segunda que la recibe; por la izquierda a la tarjeta a, por la derecha a la tarjeta b.
    if (ms.length > 1 && (d.enlace === 'a' || d.enlace === 'b')) {
      const xr = d.enlace === 'a' ? 160 : 306, xc = d.enlace === 'a' ? cxs[1] - 53 : cxs[1] + 53;
      s += `<polyline data-enlace="${d.enlace}" points="${cxs[0]},${n(y + 134)} ${cxs[0]},${n(y + 141)} ${xr},${n(y + 141)} ${xr},${n(y + 14)} ${n(xr + (xc > xr ? 2 : -2))},${n(y + 14)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 3"/>`
        + T.flecha(xr, y + 14, xc, y + 14, { grosor: 1.6 });
    }
    return s;
  }

  // ---------- La tabla de una operación (y la perilla) ----------
  const CW = 34, CH = 28;
  function tablaOp(d, G, corte) {
    const el = d.elems || [], N = el.length, y = G.y0 + 4, ancho = (N + 1) * CW;
    const x0 = d.perilla ? 136 : (W - ancho) / 2;
    const marcas = (d.marcas || []).filter(m => ve(m, corte)), oculta = (i, j) => (d.ocultas || []).some(o => o[0] === i && o[1] === j);
    let s = '';
    for (const m of marcas) {
      if (Number.isInteger(m.fila)) s += `<rect${CAJA} x="${n(x0)}" y="${n(y + (m.fila + 1) * CH)}" width="${n(ancho)}" height="${CH}" fill="var(--c-o)" fill-opacity="0.18"/>`;
      if (Number.isInteger(m.col)) s += `<rect${CAJA} x="${n(x0 + (m.col + 1) * CW)}" y="${n(y)}" width="${CW}" height="${n((N + 1) * CH)}" fill="var(--c-i)" fill-opacity="0.18"/>`;
    }
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const cab = i === 0 || j === 0, x = x0 + j * CW, yy = y + i * CH;
      s += `<rect${CAJA} x="${n(x)}" y="${n(yy)}" width="${CW}" height="${CH}" fill="currentColor" fill-opacity="${cab ? 0.1 : 0}" stroke="currentColor" stroke-width="1"/>`;
      const t = i === 0 && j === 0 ? (d.simbolo || '∗') : i === 0 ? el[j - 1] : j === 0 ? el[i - 1] : oculta(i - 1, j - 1) ? '?' : (d.celdas[i - 1] || [])[j - 1];
      const mc = !cab && marcas.find(m => m.celda && m.celda[0] === i - 1 && m.celda[1] === j - 1);
      const p = mc ? mc.papel || null : i === 0 && j > 0 ? 'factor' : j === 0 && i > 0 ? 'dato' : null;
      if (mc) s += `<rect${CAJA} x="${n(x + 2)}" y="${n(yy + 2)}" width="${CW - 4}" height="${CH - 4}" rx="3" fill="none" stroke="${col(mc.papel)}" stroke-width="3"/>`;
      const tt = txt(x + CW / 2, yy + 19, t, { ancla: 'middle', peso: cab || mc ? 700 : 400, color: tok(p) });
      s += p === 'seguro' ? g('seguro', tt) : tt;
    }
    s = objeto('tabla', s);
    if (d.perilla) {
      const pr = d.perilla, cx = 64, cy = y + 66, R = 30, pt = (k, r) => [cx + r * Math.sin(k * Math.PI / 2), cy - r * Math.cos(k * Math.PI / 2)];
      let p = `<circle${CAJA} cx="${cx}" cy="${n(cy)}" r="${R}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2.5"/>`;
      p += txt(cx, cy - 38, '0', { ancla: 'middle', peso: 700 }) + txt(cx + 42, cy + 5, '1', { ancla: 'middle', peso: 700 })
        + txt(cx, cy + 50, '2', { ancla: 'middle', peso: 700 }) + txt(cx - 42, cy + 5, '3', { ancla: 'middle', peso: 700 });
      const flechita = (k, c, dash) => { const [x, yy] = pt(k, R - 7); return `<line${CAJA} x1="${cx}" y1="${n(cy)}" x2="${n(x)}" y2="${n(yy)}" stroke="${c}" stroke-width="${dash ? 2 : 5}" stroke-linecap="round"${dash ? ' stroke-dasharray="4 4"' : ''}/>`; };
      if (Number.isInteger(pr.desde) && pr.desde !== pr.pos) p += flechita(pr.desde, 'var(--c-o)', true);
      if (Number.isInteger(pr.pos)) p += flechita(pr.pos, 'currentColor', false);
      p += `<circle${CAJA} cx="${cx}" cy="${n(cy)}" r="4" fill="currentColor"/>`;
      if (pr.rot) p += txt(cx, cy + 74, pr.rot, { ancla: 'middle', min: M, max: 128 });
      s += objeto('perilla', p);
    }
    return s;
  }

  // ---------- Geometría, dibujo y texto alternativo ----------
  const DIB = { flujo, maquina, tabla: tablaOp };
  function geo(d) {
    const yMeta = M, y0 = M + (d.meta ? 24 : 0);
    let cuerpo = 60, extra = {};
    if (d.escena === 'flujo') { extra = geoFlujo(d, y0); cuerpo = extra.alto; }
    else if (d.escena === 'maquina') cuerpo = 4 + 134 + ((d.maquinas || []).some(m => m.rot) ? 28 : 0) + 4;
    else if (d.escena === 'tabla') cuerpo = Math.max(((d.elems || []).length + 1) * CH + 8, d.perilla ? 150 : 0);
    const yNota = y0 + cuerpo + 2, nn = Math.max(d.notas || 0, notasDe(d).length);
    return Object.assign({ yMeta, y0, yNota, altoTotal: yNota + nn * NOTA + (nn ? 6 : 0) + M }, extra);
  }
  function dibujar(d, e = {}) {
    const corte = e.corte || 0, G = geo(d);
    let s = '';
    if (d.meta) s += txt(M + 2, G.yMeta + 16, d.meta, { peso: 700 });
    if (DIB[d.escena]) s += DIB[d.escena](d, G, corte);
    notasDe(d).forEach((x, k) => { if (ve(x, corte)) s += g(x.papel, txt(M + 2, G.yNota + 16 + k * NOTA, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); });
    return T.svg(W, G.altoTotal, s, { alt: alt(d) });
  }
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t); };
  function alt(d) {
    const partes = [];
    if (d.meta) partes.push(d.meta);
    if (d.escena === 'flujo') {
      if ((d.nodos || []).length) partes.push(`Diagrama de flujo, de arriba abajo: ${(d.nodos || []).map(x => (x.k === 'dec' ? `rombo «${x.t}»` : x.k === 'sal' ? `salida «${x.t}»` : `«${x.t}»`)).join(', ')}`);
      for (const st of d.saltos || []) partes.push(`Una flecha${st.rot ? ` «${st.rot}»` : ''} va de «${(d.nodos[st.de] || {}).t}» a la entrada de «${(d.nodos[st.a] || {}).t}»`);
      const ob = elige(d.objeto, 0);
      if (ob) partes.push(`${(d.nodos || []).length ? 'Al lado, ' : 'Dibujo: '}${{ pizarra: 'una pizarra', balanza: 'una balanza con un paquete', frasco: 'un frasco con monedas' }[ob.tipo] || 'un objeto'}${ob.dentro ? ` que dice ${ob.dentro}` : ''}${ob.t ? ` (${ob.t})` : ''}`);
      if (d.tabla) partes.push(`${d.tabla.libreta ? 'Libreta' : 'Tabla de estados'} con las columnas ${(d.tabla.cols || []).map(tt).join(', ')} y ${(d.tabla.filas || []).length} filas`);
    }
    if (d.escena === 'maquina') partes.push((d.maquinas || []).map(m => `máquina ${m.simbolo || '∗'} con las tarjetas ${tt(m.a)}${m.b ? ` y ${tt(m.b)}` : ''} que entran y la tarjeta que sale${m.rot ? ` (${m.rot})` : ''}`).join('; '));
    if (d.escena === 'tabla') partes.push(`Tabla de la operación ${d.simbolo || '∗'} con los elementos ${(d.elems || []).join(', ')}: el primer dato elige la fila y el segundo, la columna${d.perilla ? '; al lado, una perilla de cuatro posiciones, de 0 a 3' : ''}`);
    for (const x of notasDe(d)) partes.push(x.t);
    return (partes.length ? partes.join('. ') : 'Diagrama de un problema de diagramas de flujo y operadores') + '.';
  }

  return { id: 'rm-flujo', dibujar, alt, PAPELES, ROMBO_UTIL, CAJA_UTIL: BW - 12, PILDORA_UTIL: PW - 12 };
});
