/*
 * Pieza «arit-datos» (aritmética, «Estadística descriptiva», tanda B1, 22 dic 2026): los objetos de la unidad y sus
 * gráficos. Dibujos de prueba (data-prueba): Gerson decide después cuáles reemplaza.
 *
 * Afirmación de la figura: cada marca es un dato o cuenta datos; nada se dibuja fuera de escala salvo que se diga.
 *
 * datos = { escena, … } | { escenas: [{ escena, zona, desde, hasta, … }] }   (zonas: una debajo de otra)
 *   desde, hasta: la escena se ve con desde ≤ corte ≤ hasta; su lugar se reserva siempre.
 *   papelitos  { grupos: [{ t, n, marca }], modo: 'monton' | 'pilas', conF, xnombre, alto }   un papelito por respuesta
 *   barras     { cats: [{ t, v, marca }], min, max, cada, conV, ynombre }                    eje desde `min` (0 si no se dice)
 *   sectores   { cats: [{ t, v, marca, rotulo }] }                                            tajadas en orden, desde arriba
 *   histograma { limites: [150, 155, …], f: [3, …], marca: [k], conV, xnombre, max }          barras pegadas
 *   columnas   { cosas: [{ t, v, papel: 'centro' | 'tenue', oculto }], nivel: { v, t }, max } pilas de cajas (una caja, una unidad)
 *   fila       { personas: [{ v, t, sub, marca, centro }], cortes: [{ en, t }], caja: { a, b, t }, min, nombre } personas en orden; `en` es un lugar (2,5: entre el 2.º y el 3.º)
 *   balanza    { min, max, cada, pesos: [{ x, w }], apoyo: { x, t }, nombre }                 fichas (peso) sobre su dato y el apoyo
 *   puntos     { min, max, cada, series: [{ nombre, xs, media, distancias }], nombre }        una fila de datos por serie
 *   partes     { partes: [{ t, v, sub }], total }                                             una barra partida en proporción
 *   rectangulo { a, b, lado }                                                                 un rectángulo a × b y el cuadrado de igual área
 *   nota       { t, color }                                                                   una línea de texto
 * estado = { corte }
 * Colores: los datos, naranja (o); las veces, los pesos y las distancias, turquesa (i); la media, violeta (f); la mediana y
 * los cuartiles, carmín (h). Función pura de (datos, estado): sin ids, sin azar, sin reloj.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../kit.js') : root.Kit, nodo ? require('../trazo.js') : root.Kit.trazo);
  (nodo ? require('../kit.js') : root.Kit).registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, T) {
  'use strict';
  const W = 320, n = T.n, C = c => T.color(c);
  const f = v => Kit.formatear(v, 2);
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, t, Object.assign({ ancla: 'middle', min: 6, max: W - 6 }, o));
  const rect = (x, y, w, h, c, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.rx === undefined ? 2 : o.rx}" fill="${C(c)}" fill-opacity="${o.op === undefined ? 0.16 : o.op}" stroke="${C(c)}" stroke-width="${o.g || 1.5}"${o.disc ? ' stroke-dasharray="4 4"' : ''}${o.giro ? ` transform="rotate(${n(o.giro)} ${n(x + w / 2)} ${n(y + h / 2)})"` : ''}/>`;
  const suma = xs => xs.reduce((a, b) => a + b, 0);

  const doble = e => 306 / e.personas.length < 9.5 * Math.max(...e.personas.map(p => String(p.t === undefined ? '' : p.t).length)) + 4;

  // Cada escena: { alto(e), dibujar(e) } con el origen arriba a la izquierda de su zona.
  const E = {
    papelitos: {
      alto: e => (e.modo === 'monton' ? 18 + 34 * Math.ceil(suma(e.grupos.map(g => g.n)) / 8) : 18 + 17 * (e.alto || Math.max(...e.grupos.map(g => g.n))) + 46),
      dibujar(e) {
        let s = '';
        if (e.modo === 'monton') {
          const xs = e.grupos.flatMap(g => Array(g.n).fill(g.t)), N = xs.length, paso = [7, 11, 13, 3].find(k => N % k && k < N) || 1;
          for (let i = 0; i < N; i++) {
            const t = xs[(i * paso) % N], x = 22 + (i % 8) * 36 + ((i * 7) % 5), y = 12 + Math.floor(i / 8) * 34 + ((i * 5) % 4), gi = ((i * 37) % 17) - 8;
            s += rect(x, y, 24, 20, null, { op: 0.05, giro: gi }) + txt(x + 12, y + 15, t, { color: 'o', peso: 700 });
          }
          return s;
        }
        const k = e.grupos.length, w = Math.min(60, 300 / k), x0 = (W - w * k) / 2, piso = 18 + 17 * (e.alto || Math.max(...e.grupos.map(g => g.n)));
        s += T.linea(x0, piso, x0 + w * k, piso);
        e.grupos.forEach((g, j) => {
          const xc = x0 + w * (j + 0.5);
          for (let i = 0; i < g.n; i++) s += rect(xc - 13, piso - 17 * (i + 1) + 1, 26, 15, g.marca ? 'i' : null, { op: g.marca ? 0.22 : 0.05 });
          if (e.conF !== false) s += txt(xc, piso - 17 * g.n - 4, String(g.n), { color: 'i', peso: 700 });
          s += txt(xc, piso + 19, g.t, { color: 'o', peso: 700 });
        });
        if (e.xnombre) s += txt(W / 2, piso + 39, e.xnombre, { color: 'o' });
        return s;
      },
    },
    barras: {
      alto: () => 164,
      dibujar(e) {
        const min = e.min || 0, max = e.max, Y = v => 126 - 96 * (v - min) / (max - min), k = e.cats.length, w = 262 / k, salta = Math.ceil(16 * (max - min) / (96 * e.cada));
        let s = '';
        for (let v = min, i = 0; v <= max + 1e-9; v += e.cada, i++) s += `<g class="kit-tenue">${T.linea(46, Y(v), 312, Y(v), { grosor: 1 })}</g>` + (i % salta ? '' : txt(40, Y(v) + 5, f(v), { ancla: 'end' }));
        e.cats.forEach((c, j) => {
          const xc = 50 + w * (j + 0.5), a = Math.min(38, w * 0.6);
          s += rect(xc - a / 2, Y(c.v), a, 126 - Y(c.v), c.marca ? 'i' : null, { op: c.marca ? 0.3 : 0.1 });
          if (e.conV) s += txt(xc, Y(c.v) - 5, f(c.v), { color: 'i', peso: 700 });
          s += txt(xc, 145, c.t, { peso: c.marca ? 700 : 400 });
        });
        s += T.linea(46, 126, 312, 126);
        if (e.ynombre) s += txt(8, 14, e.ynombre, { ancla: 'start', color: 'i' });
        return s;
      },
    },
    sectores: {
      alto: () => 176,
      dibujar(e) {
        const R = 62, cx = 160, cy = 88, tot = suma(e.cats.map(c => c.v)); let a = -Math.PI / 2, s = ''; const rs = [];
        for (const c of e.cats) {
          const b = a + 2 * Math.PI * c.v / tot, m = (a + b) / 2, gr = (b - a) > Math.PI ? 1 : 0, P = t => `${n(cx + R * Math.cos(t))} ${n(cy + R * Math.sin(t))}`;
          s += `<path d="M${cx} ${cy}L${P(a)}A${R} ${R} 0 ${gr} 1 ${P(b)}Z" fill="${C(c.marca ? 'i' : null)}" fill-opacity="${c.marca ? 0.3 : 0.07}" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`;
          const cs = Math.cos(m); rs.push({ t: c.t, marca: c.marca, lado: cs < 0 ? -1 : 1, y: cy + (R + 8) * Math.sin(m) });
          if (c.rotulo) s += txt(cx + R * 0.58 * cs, cy + R * 0.58 * Math.sin(m) + 5, c.rotulo, { color: c.marca ? 'f' : null, peso: 700 });
          a = b;
        }
        // Los nombres van a cada lado del círculo, separados al menos 17 px, pegados al borde a su altura.
        for (const lado of [-1, 1]) {
          const q = rs.filter(z => z.lado === lado).sort((u, v) => u.y - v.y);
          q.forEach((z, i) => { z.y = Math.max(z.y, i ? q[i - 1].y + 17 : 12); });
          for (let i = q.length - 1; i >= 0; i--) q[i].y = Math.min(q[i].y, i === q.length - 1 ? 164 : q[i + 1].y - 17);
          for (const z of q) { const dy = Math.max(0, Math.abs(z.y - cy) - 8), h = Math.max(0, R * R - dy * dy); s += txt(cx + lado * (Math.sqrt(h) + 10), z.y + 5, z.t, { ancla: lado > 0 ? 'start' : 'end', peso: z.marca ? 700 : 400 }); }
        }
        return s;
      },
    },
    histograma: {
      alto: () => 170,
      dibujar(e) {
        const L = e.limites, k = e.f.length, max = e.max || Math.max(...e.f), x0 = 44, w = 262 / k, X = i => x0 + w * i, Y = v => 118 - 90 * v / max;
        let s = '';
        e.f.forEach((v, i) => { const mk = (e.marca || []).includes(i);
          s += rect(X(i), Y(v), w, 118 - Y(v), mk ? 'i' : null, { op: mk ? 0.3 : 0.1, rx: 0 });
          if (e.conV !== false) s += txt(X(i) + w / 2, Y(v) - 5, v === null ? '?' : f(v), { color: 'i', peso: 700 }); });
        L.forEach((v, i) => { s += T.linea(X(i), 118, X(i), 123, { grosor: 1 }) + txt(X(i), 138, f(v), { color: 'o' }); });
        s += T.linea(x0 - 4, 118, 310, 118);
        s += txt(8, 14, e.ynombre || 'f', { ancla: 'start', color: 'i', peso: 700 });
        if (e.xnombre) s += txt(175, 159, e.xnombre, { color: 'o' });
        return s;
      },
    },
    columnas: {
      alto: () => 184,
      dibujar(e) {
        const max = e.max || Math.max(...e.cosas.map(c => c.v), e.nivel ? e.nivel.v : 0), u = 120 / max, k = e.cosas.length, w = Math.min(54, 250 / k), x0 = 18, piso = 142;
        let s = '';
        e.cosas.forEach((c, j) => {
          const xc = x0 + w * (j + 0.5), a = Math.min(34, w * 0.72), col = c.papel === 'centro' ? 'h' : 'o';
          if (c.oculto) s += rect(xc - a / 2, piso - 44, a, 44, null, { op: 0, disc: true }) + txt(xc, piso - 16, '?', { peso: 700 });
          else {
            for (let i = 0; i < c.v; i++) s += rect(xc - a / 2, piso - u * (i + 1), a, u - 0.8, col, { op: c.papel === 'centro' ? 0.34 : 0.2, g: 1, rx: 1 });
            s += txt(xc, piso + 34, f(c.v), { color: col, peso: 700 });
          }
          s += txt(xc, piso + 18, c.t);
        });
        s += T.linea(x0 - 6, piso, x0 + w * k + 6, piso);
        if (e.nivel) { const y = piso - u * e.nivel.v, x1 = x0 + w * k + 4; s += T.linea(x0 - 6, y, x1, y, { color: 'f', discontinua: true, grosor: 2.5 }) + txt(x1 + 4, y + 5, e.nivel.t, { ancla: 'start', color: 'f', peso: 700, max: W - 2 }); }
        return s;
      },
    },
    fila: {
      alto: e => 24 + 78 + 22 + (e.personas.some(p => p.sub) || doble(e) ? 18 : 0) + (e.nombre ? 18 : 0) + 10,
      dibujar(e) {
        const P = e.personas, k = P.length, w = Math.min(44, 306 / k), x0 = (W - w * k) / 2, piso = 102, vs = P.map(p => p.v), lo = e.min === undefined ? Math.min(...vs) : e.min, hi = Math.max(...vs, lo + 1);
        const X = l => x0 + w * (l - 0.5); let s = '';
        if (e.caja) s += `<rect x="${n(X(e.caja.a))}" y="22" width="${n(X(e.caja.b) - X(e.caja.a))}" height="82" fill="${C('h')}" fill-opacity="0.09"/>` + (e.caja.t ? txt((X(e.caja.a) + X(e.caja.b)) / 2, 15, e.caja.t, { color: 'h' }) : '');
        P.forEach((p, i) => {
          const x = X(i + 1), h = p.v === undefined ? 56 : 44 + 30 * (p.v - lo) / (hi - lo), r = Math.min(6.5, w * 0.24), c = p.centro ? 'h' : p.marca ? 'i' : null, a = Math.min(8, w * 0.3);
          s += `<g fill="${C(c)}" fill-opacity="${p.centro || p.marca ? 0.4 : 0.13}" stroke="${C(c)}" stroke-width="1.5"><circle cx="${n(x)}" cy="${n(piso - h + r)}" r="${n(r)}"/><path d="M${n(x - a)} ${n(piso - h * 0.38)}V${n(piso - h + 2 * r + 5)}q0 -4 4 -4H${n(x + a - 4)}q4 0 4 4V${n(piso - h * 0.38)}H${n(x + a * 0.6)}V${piso}H${n(x - a * 0.6)}V${n(piso - h * 0.38)}Z" stroke-linejoin="round"/></g>`;
          if (p.t !== undefined) s += txt(x, piso + 18 + (doble(e) && i % 2 ? 17 : 0), p.t, { color: 'o', peso: 700 });
          if (p.sub) s += txt(x, piso + 36, p.sub);
        });
        s += T.linea(x0 - 3 < 4 ? 4 : x0 - 3, piso, Math.min(316, x0 + w * k + 3), piso);
        if (e.nombre) s += txt(W / 2, piso + 37 + (P.some(p => p.sub) || doble(e) ? 18 : 0), e.nombre, { color: 'o' });
        for (const c of e.cortes || []) s += T.linea(X(c.en), 24, X(c.en), piso, { color: 'h', discontinua: true, grosor: 2 }) + (c.t ? txt(X(c.en), 17, c.t, { color: 'h', peso: 700 }) : '');
        return s;
      },
    },
    balanza: {
      alto: e => 26 + 13 * Math.max(...e.pesos.map(p => p.w)) + 74,
      dibujar(e) {
        const X = v => 24 + 272 * (v - e.min) / (e.max - e.min), y = 26 + 13 * Math.max(...e.pesos.map(p => p.w)); let s = '';
        for (const p of e.pesos) {
          for (let i = 0; i < p.w; i++) s += rect(X(p.x) - 13, y - 13 * (i + 1) + 1, 26, 11.5, 'i', { op: 0.25 });
          s += txt(X(p.x), y - 13 * p.w - 5, p.t || String(p.w), { color: 'i', peso: 700 });
        }
        s += rect(14, y, 292, 8, null, { op: 0.12 });
        for (let v = e.min; v <= e.max + 1e-9; v += e.cada) { const esDato = e.pesos.some(p => p.x === v); s += T.linea(X(v), y + 8, X(v), y + 13, { grosor: 1 }); if (!e.apoyo || Math.abs(X(v) - X(e.apoyo.x)) > 13 || esDato) s += txt(X(v), y + 28, f(v), esDato ? { color: 'o', peso: 700 } : { clase: 'kit-tenue' }); }
        if (e.apoyo) { const x = X(e.apoyo.x); s += `<path d="M${n(x)} ${y + 10}L${n(x + 11)} ${y + 34}H${n(x - 11)}Z" fill="${C('f')}" fill-opacity="0.35" stroke="${C('f')}" stroke-width="2" stroke-linejoin="round"/>` + txt(x, y + 53, e.apoyo.t, { color: 'f', peso: 700 }); }
        if (e.nombre) s += txt(8, y + 68, e.nombre, { ancla: 'start', color: 'o' });
        return s;
      },
    },
    puntos: {
      alto: e => suma(e.series.map(q => 46 + (q.distancias ? 11 * new Set(q.xs.filter(x => x !== q.media)).size : 0) + 15 * (Math.max(...q.xs.map(v => q.xs.filter(x => x === v).length)) - 1))) + 48,
      dibujar(e) {
        const X = v => 20 + 280 * (v - e.min) / (e.max - e.min); let s = '', y = 0;
        for (const q of e.series) {
          const rep = Math.max(...q.xs.map(v => q.xs.filter(x => x === v).length)), d = q.distancias ? [...new Set(q.xs.filter(x => x !== q.media))].sort((a, b) => Math.abs(b - q.media) - Math.abs(a - q.media)) : [];
          const base = y + 22 + 11 * d.length + 15 * (rep - 1) + 14, ya = y + 24;
          s += txt(8, y + 14, q.nombre || '', { ancla: 'start', peso: 700 });
          d.forEach((v, i) => { const yy = ya + 11 * i; s += T.linea(X(v), yy, X(q.media), yy, { color: 'i', grosor: 3 }) + T.linea(X(v), yy, X(v), base - 6, { color: 'i', grosor: 1, discontinua: true }); });
          if (q.media !== undefined && q.media !== null) s += T.linea(X(q.media), ya - 6, X(q.media), base + 6, { color: 'f', grosor: 2.5 }) + (q.rotulo ? txt(X(q.media), y + 14, q.rotulo, { color: 'f', peso: 700, min: 90 }) : '');
          const vistos = {};
          q.xs.forEach(v => { const k = vistos[v] = (vistos[v] || 0) + 1; s += `<circle cx="${n(X(v))}" cy="${n(base - 15 * (k - 1))}" r="6" fill="${C('o')}" stroke="var(--card)" stroke-width="1.5"/>`; });
          s += T.linea(14, base + 8, 306, base + 8, { grosor: 1 });
          y = base + 10;
        }
        for (let v = e.min; v <= e.max + 1e-9; v += e.cada) s += T.linea(X(v), y - 2, X(v), y + 4, { grosor: 1 }) + txt(X(v), y + 19, f(v));
        if (e.nombre) s += txt(W / 2, y + 37, e.nombre, { color: 'o' });
        return s;
      },
    },
    partes: {
      alto: e => 74 + (e.partes.some(p => p.sub) ? 18 : 0),
      dibujar(e) {
        const tot = suma(e.partes.map(p => p.v)); let x = 14, s = '';
        for (const p of e.partes) { const w = 292 * p.v / tot; s += rect(x, 10, w, 30, 'i', { op: 0.18 }) + txt(x + w / 2, 31, p.t, { color: 'o', peso: 700 }) + (p.sub ? txt(x + w / 2, 58, p.sub, { color: 'i' }) : ''); x += w; }
        if (e.total) s += txt(W / 2, e.partes.some(p => p.sub) ? 80 : 62, e.total);
        return s;
      },
    },
    rectangulo: {
      alto: e => 34 + 14 * Math.max(Math.min(e.a, e.b), e.lado || 0) + 20,
      dibujar(e) {
        const u = 14, L = Math.max(e.a, e.b), H = Math.min(e.a, e.b), x0 = 44; let s = '';
        const caja = (x, y, w, h, c) => { let q = rect(x, y, w * u, h * u, c, { op: 0.16, rx: 0 }); for (let i = 1; i < w; i++) q += T.linea(x + i * u, y, x + i * u, y + h * u, { grosor: 1, opacidad: 0.35 }); for (let j = 1; j < h; j++) q += T.linea(x, y + j * u, x + w * u, y + j * u, { grosor: 1, opacidad: 0.35 }); return q; };
        s += caja(x0, 26, L, H, 'o') + txt(x0 + L * u / 2, 19, `${L} m`, { color: 'o', peso: 700 }) + txt(x0 - 7, 26 + H * u / 2 + 5, `${H} m`, { color: 'o', peso: 700, ancla: 'end' });
        if (e.lado) { const x1 = x0 + L * u + 26; s += caja(x1, 26, e.lado, e.lado, 'f') + txt(x1 + e.lado * u / 2, 19, `${e.lado} m`, { color: 'f', peso: 700 }); }
        return s;
      },
    },
    nota: { alto: () => 26, dibujar: e => txt(W / 2, 18, e.t, { color: e.color, peso: 700 }) },
  };

  const lista = d => (d.escenas || [d]).map((e, i) => Object.assign({ zona: e.zona === undefined ? i : e.zona }, e));
  function geometria(d) {
    const zs = {}; for (const e of lista(d)) zs[e.zona] = Math.max(zs[e.zona] || 0, E[e.escena].alto(e));
    const y = {}; let t = 4; for (const k of Object.keys(zs).sort((a, b) => a - b)) { y[k] = t; t += zs[k]; }
    return { y, alto: t + 4 };
  }
  function dibujar(d, estado = {}) {
    const g = geometria(d), c = estado.corte || 0; let s = '';
    for (const e of lista(d)) {
      if ((e.desde || 0) > c || (e.hasta !== undefined && c > e.hasta)) continue;
      s += `<g transform="translate(0 ${n(g.y[e.zona])})" data-prueba="arit-datos">${E[e.escena].dibujar(e)}</g>`;
    }
    return T.svg(W, g.alto, s, { alt: alt(d) });
  }
  const NOMBRE = { papelitos: 'Papelitos con respuestas', barras: 'Gráfico de barras', sectores: 'Gráfico de sectores', histograma: 'Histograma', columnas: 'Pilas de cajas', fila: 'Personas en fila', balanza: 'Fichas sobre una tabla con marcas', puntos: 'Datos sobre una recta', partes: 'Barra partida', rectangulo: 'Rectángulo', nota: 'Nota' };
  const cosas = e => (e.grupos || e.cats || e.cosas || []).map(c => `${c.t}: ${c.oculto ? '?' : c.n === undefined ? c.v : c.n}`).join(', ') || (e.f || []).map((v, i) => `de ${e.limites[i]} a ${e.limites[i + 1]}: ${v}`).join(', ') || (e.personas || []).map(p => p.t).filter(Boolean).join(', ') || (e.pesos || []).map(p => `${p.w} en ${p.x}`).join(', ') || (e.series || []).map(q => `${q.nombre || 'datos'}: ${q.xs.join(', ')}`).join('; ') || (e.partes || []).map(p => p.t).join(', ') || (e.a ? `${e.a} por ${e.b}${e.lado ? `, y un cuadrado de lado ${e.lado}` : ''}` : '') || e.t || '';
  function alt(d) { return d.alt || lista(d).filter(e => !e.desde).map(e => `${NOMBRE[e.escena]}: ${cosas(e)}`).join('. '); }

  return { id: 'arit-datos', dibujar, alt, geometria, ESCENAS: Object.keys(E) };
});
