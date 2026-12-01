/*
 * Pieza «alg-taller» (1 dic 2026, Etapa 10): los objetos de la unidad «Ecuaciones de primer y segundo grado»
 * (contenido/teoria/algebra/ecuaciones-lineales-y-cuadraticas.js; docs/etapa10/propuesta-algebra.md §2). Dibujo de prueba
 * (data-prueba): Gerson decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: la letra de una ecuación es un número que se cuenta o se mide en un objeto: los alumnos que
 * caben en unas mesas, el lado de una loseta, el ancho de un marco. Lo que la ecuación dice se ve en el objeto.
 *
 * Objetos:
 *   'aula'      el aula de cómputo vista desde arriba: M mesas con p alumnos cada una (cabezas alrededor de la mesa).
 *               datos = { objeto: 'aula', mesas: M (0 a 6), porMesa: p (0 a 5), arriba: segs | texto | null,
 *                 colorMesa: 'i' | null, colorAlumno: 'o' | null }.
 *   'cuadrado'  una loseta cuadrada de lado x y dos tiras de x por h pegadas a dos lados; en la esquina, la pieza de h por
 *               h que completa el cuadrado grande (o su hueco). El lado x no tiene medida: se dibuja siempre igual.
 *               datos = { objeto: 'cuadrado', h (0,5 a 5), tope: 5 (la escala del juego), esquina: true | '?' | false
 *                 (la pieza en turquesa con su área, el hueco punteado con «?», o nada), areas: true (x², hx dentro de
 *                 cada pieza), medidas: true (x y h en los lados), abajo: segs | texto | null }.
 *               La loseta va en violeta (x es la incógnita), las tiras en naranja (salen de b), la esquina en turquesa.
 *   'marco'     uno o varios rectángulos (un marco de alambre, un tablero), lado a lado y a la misma escala, con el ancho
 *               debajo y el alto a la izquierda.
 *               datos = { objeto: 'marco', rects: [{ w, h, rotW, rotH, dentro, color: 'f' | null }], tope: [w, h] (la
 *                 escala), arriba: segs | texto | null, nota: texto | null (si no hay rectángulos, va en el centro) }.
 *               rotW y rotH: texto, '?' o false; dentro: texto o null (el área, «?»).
 *
 * segs: [[texto, color, peso], …] (color 'o' | 'i' | 'f' | null). datos.pasos: [{ …datos }, …] para «Mira» (estado.paso
 * elige el que se mezcla con los datos). estado = { paso }. Función pura de (datos, estado): sin ids,
 * sin azar, sin reloj. Ancho 320, alto 214. Colores: tinta (currentColor) y var(--c-o | i | f). Nunca carmín ni verde.
 * geometria(datos) da las cajas de todo lo dibujado (objetos y textos) para la prueba numérica de encuadre.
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
  const W = 320, H = 214, M = 4, TAM = 13;
  const n2 = T.n;
  const num = v => (v < 0 ? '−' : '') + String(Math.round(Math.abs(v) * 100) / 100).replace('.', ',');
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
  const ent = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));

  // ---------- Aula: mesas con alumnos ----------
  function geoAula(d) {
    const mesas = ent(d.mesas, 0, 6), p = ent(d.porMesa, 0, 5);
    const objetos = [], textos = [], cabezas = [];
    const arriba = segsDe(d.arriba);
    if (arriba.length) ponTexto(textos, 'arriba', W / 2, M + 14, arriba, 'middle');
    const MW = 64, MH = 30, CX = 98, CY = 82, X0 = 61, Y0 = 70;
    for (let k = 0; k < mesas; k++) {
      const cx = X0 + (k % 3) * CX, cy = Y0 + Math.floor(k / 3) * CY;
      objetos.push({ que: 'mesa', x0: cx - MW / 2, y0: cy - MH / 2, x1: cx + MW / 2, y1: cy + MH / 2, cx, cy });
      // Las sillas: hasta 3 arriba y 2 abajo, repartidas a lo largo de la mesa.
      const arr = Math.min(p, 3), aba = p - arr;
      const pon = (n, y) => { for (let j = 0; j < n; j++) cabezas.push({ x: cx + (j - (n - 1) / 2) * 20, y }); };
      pon(arr, cy - MH / 2 - 11); pon(aba, cy + MH / 2 + 11);
    }
    for (const c of cabezas) objetos.push({ que: 'alumno', x0: c.x - 8, y0: c.y - 8, x1: c.x + 8, y1: c.y + 8 });
    return { tipo: 'aula', d, mesas, p, objetos, textos, cabezas };
  }
  function dibAula(g) {
    const cm = T.color(g.d.colorMesa === undefined ? 'i' : g.d.colorMesa), ca = T.color(g.d.colorAlumno === undefined ? 'o' : g.d.colorAlumno);
    let s = '';
    for (const o of g.objetos) {
      if (o.que === 'mesa') {
        s += `<rect x="${n2(o.x0)}" y="${n2(o.y0)}" width="${n2(o.x1 - o.x0)}" height="${n2(o.y1 - o.y0)}" rx="5" fill="${cm}" fill-opacity="0.16" stroke="${cm}" stroke-width="2"/>`;
        // La computadora sobre la mesa: una pantalla chica.
        s += `<rect x="${n2(o.cx - 9)}" y="${n2(o.cy - 7)}" width="18" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
        s += `<path d="M${n2(o.cx)} ${n2(o.cy + 5)}V${n2(o.cy + 9)}" stroke="currentColor" stroke-width="1.4"/>`;
      } else {
        s += `<circle cx="${n2((o.x0 + o.x1) / 2)}" cy="${n2((o.y0 + o.y1) / 2)}" r="7" fill="${ca}" fill-opacity="0.85" stroke="${ca}" stroke-width="1.2"/>`;
      }
    }
    return s;
  }

  // ---------- Cuadrado: loseta, tiras y esquina ----------
  function geoCuadrado(d) {
    const h = Math.max(0.5, Math.min(5, +d.h || 3)), tope = Math.max(h, +d.tope || 5), LADO = 6;
    const disp = H - 2 * M - 22 - (segsDe(d.abajo).length ? 24 : 0) - 8;
    const s = disp / (LADO + tope);
    const x0 = 70, y0 = M + 26, L = LADO * s, e = h * s;
    const P = { x0, y0, L, e };
    const objetos = [
      { que: 'loseta', x0, y0, x1: x0 + L, y1: y0 + L },
      { que: 'tira-der', x0: x0 + L, y0, x1: x0 + L + e, y1: y0 + L },
      { que: 'tira-aba', x0, y0: y0 + L, x1: x0 + L, y1: y0 + L + e },
    ];
    const esquina = d.esquina === undefined ? true : d.esquina;
    if (esquina !== false) objetos.push({ que: 'esquina', x0: x0 + L, y0: y0 + L, x1: x0 + L + e, y1: y0 + L + e });
    const textos = [];
    const medidas = d.medidas !== false, areas = d.areas !== false, hs = num(h);
    if (medidas) {
      ponTexto(textos, 'x-arriba', x0 + L / 2, y0 - 7, [['x', 'f', 700]], 'middle');
      ponTexto(textos, 'h-arriba', x0 + L + e / 2, y0 - 7, [[hs, 'o', 700]], 'middle');
      ponTexto(textos, 'x-izq', x0 - 8, y0 + L / 2 + 4, [['x', 'f', 700]], 'end');
      ponTexto(textos, 'h-izq', x0 - 8, y0 + L + e / 2 + 4, [[hs, 'o', 700]], 'end');
    }
    if (areas) {
      ponTexto(textos, 'a-loseta', x0 + L / 2, y0 + L / 2 + 5, [['x²', 'f', 700]], 'middle', 16);
      const hx = h === 1 ? 'x' : `${hs}x`;
      if (T.ancho(hx, TAM, 700) + 4 < e) {
        ponTexto(textos, 'a-tira-der', x0 + L + e / 2, y0 + L / 2 + 4, [[hx, 'o', 700]], 'middle');
      }
      ponTexto(textos, 'a-tira-aba', x0 + L / 2, y0 + L + e / 2 + 4, [[hx, 'o', 700]], 'middle', e < 18 ? 11 : TAM);
      if (esquina !== false) {
        const t = esquina === '?' ? '?' : num(h * h);
        const tam = e < 18 ? 10 : TAM;
        if (esquina === '?' || T.ancho(t, tam, 700) + 2 < e) ponTexto(textos, 'a-esquina', x0 + L + e / 2, y0 + L + e / 2 + 4, [[t, esquina === '?' ? null : 'i', 700]], 'middle', tam);
      }
    }
    const abajo = segsDe(d.abajo);
    if (abajo.length) ponTexto(textos, 'abajo', W / 2, H - M - 6, abajo, 'middle');
    return { tipo: 'cuadrado', d, h, s, P, objetos, textos, esquina };
  }
  function dibCuadrado(g) {
    const { x0, y0, L, e } = g.P;
    const r = (x, y, w, h, c, op, extra = '') => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${T.color(c)}" fill-opacity="${op}" stroke="${T.color(c)}" stroke-width="2"${extra}/>`;
    let s = r(x0, y0, L, L, 'f', 0.14);
    s += r(x0 + L, y0, e, L, 'o', 0.18) + r(x0, y0 + L, L, e, 'o', 0.18);
    if (g.esquina === '?') s += r(x0 + L, y0 + L, e, e, null, 0, ' stroke-dasharray="5 4"');
    else if (g.esquina !== false) s += r(x0 + L, y0 + L, e, e, 'i', 0.22);
    // Las vetas de la madera en las tiras: dicen que son tablitas.
    for (let k = 1; k < 3; k++) s += `<path d="M${n2(x0 + L + e * k / 3)} ${n2(y0 + 4)}V${n2(y0 + L - 4)}M${n2(x0 + 4)} ${n2(y0 + L + e * k / 3)}H${n2(x0 + L - 4)}" stroke="var(--c-o)" stroke-opacity="0.35" stroke-width="1"/>`;
    return s;
  }

  // ---------- Marco: rectángulos lado a lado ----------
  const IZQ = 44, GAP = 50;
  function geoMarco(d) {
    const rects = (d.rects || []).filter(Boolean).map(r => ({ w: Math.max(0.2, +r.w || 1), h: Math.max(0.2, +r.h || 1), rotW: r.rotW, rotH: r.rotH, dentro: r.dentro, color: r.color === undefined ? 'f' : r.color }));
    const textos = [], objetos = [];
    const arriba = segsDe(d.arriba);
    if (arriba.length) ponTexto(textos, 'arriba', W / 2, M + 14, arriba, 'middle');
    const sumaW = rects.reduce((a, r) => a + r.w, 0), maxH = Math.max(1, ...rects.map(r => r.h));
    const tope = d.tope || [sumaW, maxH];
    const tw = Math.max(sumaW, tope[0]), th = Math.max(maxH, tope[1]);
    const top = M + (arriba.length ? 28 : 8), abajo = H - M - 24 - (rects.length && d.nota ? 16 : 0);
    const n = rects.length;
    const s = n ? Math.min(28, (abajo - top) / th, (W - 2 * M - IZQ - 6 - (n - 1) * GAP) / tw) : 1;
    const anchoTotal = sumaW * s + (n - 1) * GAP;
    let x = IZQ + M + Math.max(0, (W - 2 * M - IZQ - 6 - anchoTotal) / 2);
    rects.forEach((r, k) => {
      const w = r.w * s, h = r.h * s, x0 = x, y1 = abajo, y0 = y1 - h;
      objetos.push({ que: `rect${k}`, x0, y0, x1: x0 + w, y1, color: r.color });
      const c = r.color;
      if (r.rotW !== false) ponTexto(textos, `w${k}`, x0 + w / 2, y1 + 17, [[r.rotW === undefined ? `${num(r.w)}` : String(r.rotW), r.rotW === '?' ? null : c, 700]], 'middle');
      if (r.rotH !== false) ponTexto(textos, `h${k}`, x0 - 6, y0 + h / 2 + 4, [[r.rotH === undefined ? `${num(r.h)}` : String(r.rotH), r.rotH === '?' ? null : c, 700]], 'end');
      if (r.dentro) {
        const t = String(r.dentro), tam = T.ancho(t, TAM, 700) + 6 < w && h > 18 ? TAM : 0;
        if (tam) ponTexto(textos, `d${k}`, x0 + w / 2, y0 + h / 2 + 5, [[t, null, 700]], 'middle', tam);
      }
      x += w + GAP;
    });
    if (!n && d.nota) ponTexto(textos, 'nota', W / 2, (top + abajo) / 2, segsDe(d.nota).length ? segsDe(d.nota) : [[String(d.nota), null, 700]], 'middle');
    else if (n && d.nota) ponTexto(textos, 'nota', W / 2, H - M - 4, segsDe(d.nota), 'middle', 12);
    return { tipo: 'marco', d, s, rects, objetos, textos };
  }
  function dibMarco(g) {
    let s = '';
    for (const o of g.objetos) {
      const c = T.color(o.color);
      s += `<rect x="${n2(o.x0)}" y="${n2(o.y0)}" width="${n2(o.x1 - o.x0)}" height="${n2(o.y1 - o.y0)}" fill="currentColor" fill-opacity="0.06" stroke="${c}" stroke-width="3.2" stroke-linejoin="round"/>`;
      // Las cuatro esquinas dobladas del alambre (o las uniones del tablero): un punto en cada una.
      for (const [px, py] of [[o.x0, o.y0], [o.x1, o.y0], [o.x0, o.y1], [o.x1, o.y1]]) s += `<circle cx="${n2(px)}" cy="${n2(py)}" r="2.4" fill="currentColor"/>`;
    }
    return s;
  }

  // datos.pasos: [{ …datos }, …] para «Mira»: estado.paso elige qué cambia (se mezcla con los datos).
  function mezcla(datos, estado) {
    const ps = (datos && datos.pasos) || [];
    if (!ps.length) return datos || {};
    const p = ps[Math.max(0, Math.min(ps.length - 1, (estado && estado.paso) | 0))];
    const d = Object.assign({}, datos, p || {});
    delete d.pasos;
    return d;
  }
  function geometria(datos, estado) {
    const d = mezcla(datos, estado);
    if (d.objeto === 'cuadrado') return geoCuadrado(d);
    if (d.objeto === 'marco') return geoMarco(d);
    return geoAula(d);
  }
  function dibujar(datos, estado = {}) {
    const g = geometria(datos, estado);
    const cuerpo = g.tipo === 'cuadrado' ? dibCuadrado(g) : g.tipo === 'marco' ? dibMarco(g) : dibAula(g);
    const ts = g.textos.map(texto).join('');
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${g.tipo}" data-prueba="si">${cuerpo}${ts}</g>`, { alt: alt(datos, estado) });
  }
  function alt(datos, estado) {
    const g = geometria(datos, estado), txt = g.textos.map(t => t.txt).filter(Boolean).join('; ');
    if (g.tipo === 'aula') return `Aula de cómputo vista desde arriba: ${g.mesas} ${g.mesas === 1 ? 'mesa' : 'mesas'} con ${g.p} ${g.p === 1 ? 'alumno' : 'alumnos'} cada una${txt ? `. ${txt}` : ''}.`;
    if (g.tipo === 'cuadrado') return `Loseta cuadrada de lado x con dos tiras de ${num(g.h)} de ancho y ${g.esquina === '?' ? 'el hueco de la esquina' : g.esquina === false ? 'la esquina vacía' : 'la pieza de la esquina'}${txt ? `: ${txt}` : ''}.`;
    return g.rects.length ? `${g.rects.length === 1 ? 'Un rectángulo' : `${g.rects.length} rectángulos`} a la misma escala${txt ? `: ${txt}` : ''}.` : `Ningún rectángulo dibujado en el marco${txt ? `: ${txt}` : ''}.`;
  }
  function cabe(datos, estado = {}) {
    const g = geometria(datos, estado);
    return [...g.objetos, ...g.textos].every(q => q.x0 >= M - 1e-9 && q.y0 >= M - 1e-9 && q.x1 <= W - M + 1e-9 && q.y1 <= H - M + 1e-9);
  }
  return { id: 'alg-taller', dibujar, alt, geometria, cabe, constantes: { W, H, M } };
});
