/*
 * Pieza «alg-logica» (10 dic 2026, etapa 17): los objetos de «Lógica, conjuntos y juegos lógicos», dibujados por la
 * sesión como prueba (data-prueba; Gerson decide después cuáles reemplaza, docs/plan-calidad.md M4). La usa
 * contenido/teoria/algebra/logica-y-conjuntos.js.
 *
 * Afirmación de la figura: cada ficha es un caso (un alumno, un foco, un pedido, un puesto de la cola) con lo que se
 * sabe de él a la vista; el cartel es la regla. Una regla se revisa caso por caso: lo que la rompe es un caso entero,
 * no una palabra del cartel.
 *
 * Escenas (el dibujo de prueba cambia; el armado es el mismo):
 *   'biblioteca'  el cartel de la biblioteca del colegio y los alumnos que salen: cada uno con su libro (si se lleva
 *                 uno) y su carné (si lo dejó en la caja);
 *   'talleres'    el panel de inscripciones: una ficha por alumno con la insignia de cada taller (A, B, C);
 *   'cremas'      el carrito de salchipapas: una botella por crema, y la lista de pedidos distintos en papelitos;
 *   'focos'       la fila de focos del aula: encendidos (con rayos) o apagados;
 *   'cola'        la cola del quiosco: la ventanilla a la izquierda y los puestos numerados desde ella.
 *
 * Papeles de color (un color por variable; quien llama dice el token): naranja (o) la primera proposición o el primer
 * conjunto (el libro, el taller A); turquesa (i) la segunda (el carné, el taller B); violeta (f) lo que se pide o se
 * concluye (un marco o un pie). Lo demás, en tinta. Ni verde ni carmín. Sí y no se distinguen por la forma (insignia
 * llena o hueca punteada; ✓ y ✗ en el pie), no solo por el color (WCAG 1.4.1).
 *
 * datos = {
 *   escena: 'biblioteca' | 'talleres' | 'cremas' | 'focos' | 'cola',
 *   carteles: [{ t: 'texto' | ['renglón', …], rotulo: 'Cartel 1', desde }],     el cartel (o dos, para comparar)
 *   fichas: [{ tipo: 'persona' | 'foco' | 'botella' | 'hueco',  t: 'Ana' (nombre bajo el dibujo),
 *              insignias: [{ forma: 'libro' | 'carne' | 'letra', t: 'A', si: true | false | null (no se sabe), color, desde }],
 *              on: true (foco encendido o botella elegida), numero: '1.º' (puesto bajo la ficha),
 *              pie: 'texto' | { t, color, desde }, marco: 'f' | 'punteado' | { color, desde }, tenue: true, desde,
 *              toque: 'id de control' (zona para tocar) }],
 *   columnas: n,                               fichas por renglón (si no, hasta 4; focos y botellas, hasta 6)
 *   lista: { titulo, items: ['{M, K}' | { t, color, desde, fuera: n }], columnas: n, filas: n },   papelitos (los pedidos, los
 *            subconjuntos, los órdenes); fuera: tachado desde el corte n; filas: renglones que se reservan
 *   nota: 'texto' | [{ t, color, desde, fuerte }], notas: n     líneas al final (se reservan aunque no se vean)
 * }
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
  const W = 320, M = 6, TAM = 14, RENGLON = 19, NOTA = 21;
  const n = T.n, esc = T.esc;
  const CAJA = ' data-caja="si"';
  const col = c => (c === 'o' || c === 'i' || c === 'f' ? `var(--c-${c})` : 'currentColor');
  const tok = c => (c === 'o' || c === 'i' || c === 'f' ? c : undefined);
  const ve = (x, corte) => !x || typeof x !== 'object' || (x.desde || 0) <= corte;
  const obj = x => (x !== null && typeof x === 'object' && !Array.isArray(x) ? x : { t: x });
  const notasDe = d => (d.nota === undefined || d.nota === null ? [] : Array.isArray(d.nota) ? d.nota.map(obj) : [obj(d.nota)]);
  const lineasDe = c => (Array.isArray(c.t) ? c.t : [c.t]).map(String);
  const ALTO_DIB = { persona: 32, foco: 34, botella: 34, hueco: 32 };

  function geometria(d) {
    let y = M;
    const g = { carteles: [] };
    for (const c of (d.carteles || []).map(obj)) {
      const ls = lineasDe(c), h = 10 + RENGLON * (ls.length + (c.rotulo ? 1 : 0));
      g.carteles.push({ y, h, ls, c });
      y += h + 8;
    }
    const fs = (d.fichas || []).map(obj);
    if (fs.length) {
      const chico = fs.every(x => x.tipo === 'foco' || x.tipo === 'botella');
      const conVent = d.escena === 'cola';
      const cols = Math.min(d.columnas || (chico ? 6 : 4), fs.length);
      const x0 = M + (conVent ? 58 : 0), cw = (W - M - x0) / cols;
      const hayIns = fs.some(x => x.insignias && x.insignias.length), hayPie = fs.some(x => x.pie), hayNum = fs.some(x => x.numero);
      const hayNombre = fs.some(x => x.t !== undefined && x.t !== '');
      const hDib = Math.max(...fs.map(x => ALTO_DIB[x.tipo || 'persona']));
      const hc = 6 + hDib + (hayNombre ? 19 : 0) + (hayIns ? 24 : 0) + (hayPie ? 19 : 0) + (hayNum ? 19 : 0) + 4;
      const filas = Math.ceil(fs.length / cols);
      g.rej = { x0, cw, cols, hc, hDib, hayIns, hayPie, hayNum, hayNombre, y0: y, filas, conVent };
      y += filas * hc + (filas - 1) * 6 + 6;
    }
    if (d.lista) {
      const items = (d.lista.items || []).map(obj);
      const maxw = Math.max(40, ...items.map(x => T.ancho(String(x.t), TAM, 400) + 14));
      const cols = Math.max(1, Math.min(d.lista.columnas || 6, Math.floor((W - 2 * M + 6) / (maxw + 6))));
      const filas = Math.max(d.lista.filas || 0, Math.ceil(items.length / cols));
      g.lista = { y, cols, w: maxw, filas, items, conTitulo: !!d.lista.titulo };
      y += (d.lista.titulo ? 22 : 0) + filas * 28 + 4;
    }
    const nNotas = Math.max(d.notas || 0, notasDe(d).length);
    g.yNota = y; g.nNotas = nNotas;
    y += nNotas * NOTA;
    g.alto = Math.max(y + M - 2, 40);
    return g;
  }

  // ---------- Dibujos de prueba ----------
  function cartel(k, corte) {
    const { y, h, ls, c } = k;
    if (!ve(c, corte)) return '';
    let s = `<rect${CAJA} x="${M + 2}" y="${n(y + 1)}" width="${W - 2 * M - 4}" height="${n(h - 2)}" rx="5" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
    s += `<circle${CAJA} cx="${M + 12}" cy="${n(y + 9)}" r="2" fill="currentColor"/><circle${CAJA} cx="${W - M - 12}" cy="${n(y + 9)}" r="2" fill="currentColor"/>`;
    let yy = y + 6 + 14;
    if (c.rotulo) { s += T.rotulo(W / 2, yy, String(c.rotulo), { ancla: 'middle', tam: TAM, peso: 700, min: M + 18, max: W - M - 18 }); yy += RENGLON; }
    for (const l of ls) { s += T.rotulo(W / 2, yy, l, { ancla: 'middle', tam: TAM, peso: c.rotulo ? 400 : 600, min: M + 18, max: W - M - 18 }); yy += RENGLON; }
    return `<g class="kit-aparece" data-cartel="si">${s}</g>`;
  }
  function persona(cx, y, hueco) {
    const dash = hueco ? ' stroke-dasharray="3 3" stroke-opacity="0.6"' : '';
    const fill = hueco ? 'none' : 'var(--card)';
    return `<circle${CAJA} cx="${n(cx)}" cy="${n(y + 8)}" r="7" fill="${fill}" stroke="currentColor" stroke-width="2"${dash}/>`
      + `<path${CAJA} d="M${n(cx - 13)} ${n(y + 31)}A13 14 0 0 1 ${n(cx + 13)} ${n(y + 31)}Z" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"${dash}/>`;
  }
  function foco(cx, y, on) {
    // Lector en frío (10 dic): el foco encendido en gris se veía apagado. Encendido va relleno de naranja, el color de p(x),
    // «x está encendido», en la idea de los focos; el apagado, hueco.
    let s = `<circle${CAJA} cx="${n(cx)}" cy="${n(y + 15)}" r="9" fill="${on ? 'var(--c-o)' : 'none'}"${on ? ' fill-opacity="0.55"' : ''} data-luz="${on ? 'si' : 'no'}" stroke="currentColor" stroke-width="2"/>`;
    s += `<rect${CAJA} x="${n(cx - 4)}" y="${n(y + 25)}" width="8" height="6" rx="1" fill="currentColor" fill-opacity="0.5" stroke="currentColor" stroke-width="1.5"/>`;
    if (on) for (const [dx, dy] of [[0, -1], [-0.8, -0.6], [0.8, -0.6]]) s += `<line${CAJA} x1="${n(cx + dx * 12)}" y1="${n(y + 15 + dy * 12)}" x2="${n(cx + dx * 15.5)}" y2="${n(y + 15 + dy * 15.5)}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    return s;
  }
  function botella(cx, y, on) {
    return `<path${CAJA} d="M${n(cx - 3)} ${n(y + 11)}L${n(cx)} ${n(y + 3)}L${n(cx + 3)} ${n(y + 11)}Z" fill="currentColor" fill-opacity="0.5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<rect${CAJA} x="${n(cx - 8)}" y="${n(y + 11)}" width="16" height="21" rx="4" fill="${on ? 'currentColor' : 'none'}"${on ? ' fill-opacity="0.3"' : ' stroke-dasharray="3 3"'} stroke="currentColor" stroke-width="2"/>`;
  }
  function ventanilla(x, y, h) {
    const w = 46, hh = Math.min(h - 4, 56);
    let s = `<rect${CAJA} x="${n(x)}" y="${n(y + 12)}" width="${w}" height="${n(hh - 12)}" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
    s += `<path${CAJA} d="M${n(x - 3)} ${n(y + 12)}L${n(x + 5)} ${n(y + 2)}L${n(x + w - 5)} ${n(y + 2)}L${n(x + w + 3)} ${n(y + 12)}Z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<rect${CAJA} x="${n(x + 10)}" y="${n(y + 20)}" width="${w - 20}" height="${n(Math.max(8, hh - 40))}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    return s;
  }
  function insignia(ins, cx, cy, corte) {
    if (!ve(ins, corte)) return '';
    const c = tok(ins.color), si = ins.si === true, nose = ins.si === null || ins.si === '?';
    const trazo = si ? col(c) : 'currentColor';
    const estilo = si ? ` fill="${col(c)}" fill-opacity="0.22" stroke="${trazo}" stroke-width="2"` : ` fill="none" stroke="${trazo}" stroke-width="1.5" stroke-dasharray="3 3" stroke-opacity="0.6"`;
    let s = '';
    if (ins.forma === 'libro') {
      s += `<rect${CAJA} x="${n(cx - 11)}" y="${n(cy - 8)}" width="22" height="16" rx="2"${estilo}/>`;
      if (si) s += `<line${CAJA} x1="${n(cx)}" y1="${n(cy - 8)}" x2="${n(cx)}" y2="${n(cy + 8)}" stroke="${trazo}" stroke-width="1.5"/>`;
    } else if (ins.forma === 'carne') {
      s += `<rect${CAJA} x="${n(cx - 11)}" y="${n(cy - 8)}" width="22" height="16" rx="3"${estilo}/>`;
      if (si) s += `<circle${CAJA} cx="${n(cx - 4)}" cy="${n(cy - 1)}" r="2.5" fill="${trazo}"/><line${CAJA} x1="${n(cx + 1)}" y1="${n(cy + 3)}" x2="${n(cx + 6)}" y2="${n(cy + 3)}" stroke="${trazo}" stroke-width="1.5"/>`;
    } else {
      s += `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="9.5"${estilo}/>`;
      if (si && ins.t) s += T.rotulo(cx, cy + 5, String(ins.t), { ancla: 'middle', tam: TAM, peso: 700, color: c });
    }
    if (nose) s += T.rotulo(cx, cy + 5, '?', { ancla: 'middle', tam: TAM, peso: 700 });
    return `<g class="kit-aparece" data-insignia="${esc(ins.forma || 'letra')}" data-si="${si ? 'si' : nose ? 'nose' : 'no'}">${s}</g>`;
  }
  function ficha(f, k, g, corte) {
    if (!ve(f, corte)) return '';
    const r = g.rej, fila = Math.floor(k / r.cols), c = k % r.cols;
    const x = r.x0 + c * r.cw, y = r.y0 + fila * (r.hc + 6), cx = x + r.cw / 2;
    const tipo = f.tipo || 'persona';
    let s = '', yy = y + 5;
    const marco = f.marco ? obj(f.marco) : null, mc = marco && (marco.color || marco.t);
    if (marco && ve(marco, corte)) {
      const punteado = mc === 'punteado';
      s += `<rect${CAJA} class="kit-aparece" data-marco="${punteado ? 'punteado' : 'f'}" x="${n(x + 2)}" y="${n(y + 1)}" width="${n(r.cw - 4)}" height="${n(r.hc - 2)}" rx="6" fill="${punteado ? 'none' : 'var(--c-f)'}"${punteado ? '' : ' fill-opacity="0.08"'} stroke="${punteado ? 'currentColor' : 'var(--c-f)'}" stroke-width="2"${punteado ? ' stroke-dasharray="4 4"' : ''}/>`;
    }
    const top = yy + (r.hDib - ALTO_DIB[tipo]);
    s += tipo === 'foco' ? foco(cx, top, !!f.on) : tipo === 'botella' ? botella(cx, top, !!f.on) : persona(cx, top, tipo === 'hueco');
    if (tipo === 'hueco' && f.signo !== false) s += T.rotulo(cx, top + 27, '?', { ancla: 'middle', tam: TAM, peso: 700 });
    yy += r.hDib;
    if (r.hayNombre) { if (f.t !== undefined && f.t !== '') s += T.rotulo(cx, yy + 15, String(f.t), { ancla: 'middle', tam: TAM, peso: 600, min: x + 1, max: x + r.cw - 1 }); yy += 19; }
    if (r.hayIns) {
      const ins = f.insignias || [], paso = 28, x1 = cx - (ins.length - 1) * paso / 2;
      ins.forEach((q, i) => { s += insignia(q, x1 + i * paso, yy + 12, corte); });
      yy += 24;
    }
    if (r.hayPie) {
      const p = f.pie ? obj(f.pie) : null;
      if (p && ve(p, corte)) s += `<g class="kit-aparece" data-pie="${tok(p.color) || 'tinta'}">${T.rotulo(cx, yy + 14, String(p.t), { ancla: 'middle', tam: TAM, peso: 700, color: tok(p.color), min: x + 1, max: x + r.cw - 1 })}</g>`;
      yy += 19;
    }
    if (r.hayNum && f.numero) s += T.rotulo(cx, yy + 14, String(f.numero), { ancla: 'middle', tam: TAM, min: x + 1, max: x + r.cw - 1 });
    if (f.toque) s += `<rect class="alg-toque" data-toque="${esc(f.toque)}" x="${n(x + 1)}" y="${n(y)}" width="${n(r.cw - 2)}" height="${n(r.hc)}" fill="transparent"><title>Tocar para cambiar</title></rect>`;
    return `<g class="kit-aparece" data-ficha="${tipo}"${f.tenue ? ' opacity="0.55"' : ''}>${s}</g>`;
  }
  function lista(d, g, corte) {
    const L = g.lista;
    let s = '', y = L.y;
    if (L.conTitulo) { s += T.rotulo(M + 2, y + 15, String(d.lista.titulo), { tam: TAM, peso: 700, min: M, max: W - M }); y += 22; }
    const paso = (W - 2 * M) / L.cols;
    L.items.forEach((it, k) => {
      if (!ve(it, corte)) return;
      const cx = M + (k % L.cols) * paso + paso / 2, yy = y + Math.floor(k / L.cols) * 28, c = tok(it.color);
      const fuera = it.fuera !== undefined && it.fuera !== false && (it.fuera === true ? 0 : it.fuera) <= corte;
      s += `<g class="kit-aparece" data-papel="${fuera ? 'fuera' : c || 'tinta'}"${fuera ? ' opacity="0.5"' : ''}><rect${CAJA} x="${n(cx - L.w / 2)}" y="${n(yy + 1)}" width="${n(L.w)}" height="24" rx="4" fill="${c ? col(c) : 'var(--card)'}"${c ? ' fill-opacity="0.1"' : ''} stroke="${col(c)}" stroke-width="${c ? 2 : 1.5}"/>`
        + T.rotulo(cx, yy + 18, String(it.t), { ancla: 'middle', tam: TAM, color: c, peso: c ? 700 : 400 })
        + (fuera ? `<line data-tacha="si"${CAJA} x1="${n(cx - L.w / 2 + 3)}" y1="${n(yy + 13)}" x2="${n(cx + L.w / 2 - 3)}" y2="${n(yy + 13)}" stroke="currentColor" stroke-width="1.5"/>` : '') + '</g>';
    });
    return s;
  }

  function dibujar(d, estado) {
    const corte = (estado && estado.corte) || 0, g = geometria(d);
    let s = g.carteles.map(k => cartel(k, corte)).join('');
    if (g.rej) {
      if (g.rej.conVent) s += ventanilla(M + 4, g.rej.y0, g.rej.hc) + T.rotulo(M + 27, g.rej.y0 + g.rej.hc - 2, 'Quiosco', { ancla: 'middle', tam: TAM, min: M, max: M + 58 });
      s += (d.fichas || []).map(obj).map((f, k) => ficha(f, k, g, corte)).join('');
    }
    if (g.lista) s += lista(d, g, corte);
    notasDe(d).forEach((x, k) => { if (ve(x, corte)) s += `<g class="kit-aparece">${T.rotulo(M + 2, g.yNota + k * NOTA + 16, String(x.t), { tam: TAM, peso: x.fuerte ? 700 : 400, color: tok(x.color), min: M, max: W - M })}</g>`; });
    return T.svg(W, g.alto, `<g class="kit-objeto" data-objeto="${esc(d.escena || 'fichas')}" data-prueba="si">${s}</g>`, { alt: alt(d) });
  }

  const NOMBRE = { biblioteca: 'La salida de la biblioteca', talleres: 'El panel de talleres', cremas: 'El carrito de salchipapas', focos: 'Los focos del aula', cola: 'La cola del quiosco' };
  function alt(d) {
    if (d.alt) return String(d.alt);
    const partes = [NOMBRE[d.escena] || 'Fichas'];
    for (const c of (d.carteles || []).map(obj)) partes.push(`cartel: «${lineasDe(c).join(' ')}»`);
    const fs = (d.fichas || []).map(obj);
    if (fs.length) partes.push(fs.map(f => {
      const ins = (f.insignias || []).map(q => `${q.forma === 'libro' ? 'libro' : q.forma === 'carne' ? 'carné' : q.t}: ${q.si === true ? 'sí' : q.si === false ? 'no' : 'no se sabe'}`).join(', ');
      const base = f.tipo === 'foco' ? `foco ${f.t || ''} ${f.on ? 'encendido' : 'apagado'}` : f.tipo === 'botella' ? `${f.t || 'crema'}${f.on ? ' (va)' : ''}` : f.tipo === 'hueco' ? `puesto ${f.numero || ''} sin decidir` : String(f.t || 'alguien');
      return base.trim() + (ins ? ` (${ins})` : '') + (f.numero && f.tipo !== 'hueco' ? `, ${f.numero}` : '');
    }).join('; '));
    if (d.lista) partes.push(`${d.lista.titulo || 'lista'}: ${(d.lista.items || []).map(x => obj(x).t).join(' ')}`);
    return partes.join('. ') + '. Dibujo de prueba.';
  }

  return { id: 'alg-logica', dibujar, alt, geometria, W };
});
