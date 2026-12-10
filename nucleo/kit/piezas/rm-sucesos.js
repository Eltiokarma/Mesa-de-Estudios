/*
 * Pieza «rm-sucesos» (10 dic 2026, etapa 15): los objetos de «Frecuencia de sucesos», dibujados por la sesión como prueba
 * (data-prueba; Gerson decide después cuáles reemplaza). La usa contenido/teoria/razonamiento-matematico/
 * frecuencia-de-sucesos.js. No reemplaza a recta ni a rm-tablero, que siguen sirviendo a otras unidades.
 *
 * Afirmación de la figura: cada suceso (un toque de campana, una toma, una salida) es un objeto dibujado sobre la tira
 * del tiempo, y entre dos sucesos seguidos hay un intervalo, que es lo que dura. Lo que se pide va con «?»; cuando se
 * pide cuántos sucesos hay, la tira se corta con «…» para que no se puedan contar.
 *
 * Escenas:
 *   'tira'   una o dos tiras del tiempo con la misma escala (max: el tiempo del borde derecho). filas: [{
 *              icono ('campana' | 'pastilla' | 'combi' | 'altavoz' | 'foco' | 'gota' | 'punto'), papel (color del suceso),
 *              tiempos: [..] o bien n, cada y desde (n sucesos, uno cada «cada», desde «desde»),
 *              rotulo (línea de texto sobre la tira), corta (solo los dos primeros y el último, con «…» en medio),
 *              sigue («…» después del último: la tira continúa), arcos (el intervalo entre sucesos seguidos, turquesa),
 *              rotArco { t, papel } (bajo el primer intervalo), bajo: [{ x, t, papel }] (textos bajo la tira, en su tiempo),
 *              numeros (1, 2, 3… bajo cada suceso), resalta: [tiempos] (sucesos con aro: las coincidencias; violeta,
 *              o del papel resaltaPapel), una fila cortada no va a escala,
 *              total { t, papel } (la llave del primer suceso al último, con su rótulo) }].
 *   'ciclo'  la tira de un ciclo que se repite: etapas: [{ t, dur }] (en tinta, de clara a oscura: no llevan color de variable), vueltas (cuántas se dibujan), unidad,
 *            T (el instante marcado, o null) con rotT { t, papel }, inicio { x, t } (otra marca, en tinta, con su texto
 *            debajo), rotCiclo { t } (la llave de la primera vuelta), escala (los tiempos donde empieza cada vuelta),
 *            sigue («…» al final), leyenda (por defecto sí: un cuadro de color por etapa con su nombre y lo que dura).
 *   cabecera { objeto, t }: el objeto grande con su nombre, arriba (la primera pantalla de cada idea).
 *
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato ..... naranja (o): los sucesos y su número, el suceso A
 *   factor ... turquesa (i): el intervalo, el suceso B, el residuo
 *   seguro ... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue .... gris: lo que ya no cuenta
 *   (sin papel) tinta
 * Sin verde (no va junto al naranja) y sin carmín (en el curso es de los ángulos). PAPELES lo exporta para las pruebas.
 *
 * datos = { escena, cabecera, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }], … los de su escena }.
 *   Por corte (pasos de «Mira»): filas, T, rotT, rotCiclo e inicio pueden ser una lista (un valor por corte).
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
  const W = 320, M = 4, TAM = 14, NOTA = 22, TENUE = 0.45, X0 = 28, X1 = 292;
  const PAPELES = { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' };
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || (x.desde || 0) <= corte;
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota.map(x => (typeof x === 'string' ? { t: x } : x)) : [{ t: d.nota }]);
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  const objeto = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;

  // ---------- Los objetos ----------
  // Cada uno cabe en un cuadro de 22 × 22 por «s», centrado en (cx, cy). Solo M, L, A y Z, en absoluto.
  const ICONOS = {
    campana(cx, cy, s, c) {
      return `<path d="M${n(cx - 7 * s)} ${n(cy + 5 * s)}L${n(cx - 7 * s)} ${n(cy)}A${n(7 * s)} ${n(8 * s)} 0 0 1 ${n(cx + 7 * s)} ${n(cy)}L${n(cx + 7 * s)} ${n(cy + 5 * s)}L${n(cx + 9.5 * s)} ${n(cy + 7.5 * s)}L${n(cx - 9.5 * s)} ${n(cy + 7.5 * s)}Z" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`
        + `<circle cx="${n(cx)}" cy="${n(cy + 9 * s)}" r="${n(1.8 * s)}" fill="${c}"/><circle cx="${n(cx)}" cy="${n(cy - 8.5 * s)}" r="${n(1.6 * s)}" fill="${c}"/>`;
    },
    pastilla(cx, cy, s, c) {
      return `<rect x="${n(cx - 9 * s)}" y="${n(cy - 4.5 * s)}" width="${n(18 * s)}" height="${n(9 * s)}" rx="${n(4.5 * s)}" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5"/>`
        + `<line x1="${n(cx)}" y1="${n(cy - 4.5 * s)}" x2="${n(cx)}" y2="${n(cy + 4.5 * s)}" stroke="${c}" stroke-width="1.5"/>`;
    },
    combi(cx, cy, s, c) {
      return `<rect x="${n(cx - 10 * s)}" y="${n(cy - 6 * s)}" width="${n(20 * s)}" height="${n(11 * s)}" rx="${n(2.5 * s)}" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5"/>`
        + `<rect x="${n(cx - 8 * s)}" y="${n(cy - 4 * s)}" width="${n(11 * s)}" height="${n(4 * s)}" fill="${c}" fill-opacity="0.45"/>`
        + `<circle cx="${n(cx - 5.5 * s)}" cy="${n(cy + 6 * s)}" r="${n(2.4 * s)}" fill="${c}"/><circle cx="${n(cx + 5.5 * s)}" cy="${n(cy + 6 * s)}" r="${n(2.4 * s)}" fill="${c}"/>`;
    },
    altavoz(cx, cy, s, c) {
      return `<path d="M${n(cx - 9 * s)} ${n(cy - 3 * s)}L${n(cx - 4 * s)} ${n(cy - 3 * s)}L${n(cx + 2 * s)} ${n(cy - 8 * s)}L${n(cx + 2 * s)} ${n(cy + 8 * s)}L${n(cx - 4 * s)} ${n(cy + 3 * s)}L${n(cx - 9 * s)} ${n(cy + 3 * s)}Z" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`
        + `<path d="M${n(cx + 5 * s)} ${n(cy - 4 * s)}A${n(5 * s)} ${n(5 * s)} 0 0 1 ${n(cx + 5 * s)} ${n(cy + 4 * s)}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`
        + `<path d="M${n(cx + 8 * s)} ${n(cy - 7 * s)}A${n(8.5 * s)} ${n(8.5 * s)} 0 0 1 ${n(cx + 8 * s)} ${n(cy + 7 * s)}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`;
    },
    // Un foco (bombilla con su rosca) con tres rayitos arriba: que no se lea como un sol (lector en frío, 10 dic 2026).
    foco(cx, cy, s, c) {
      let r = `<circle cx="${n(cx)}" cy="${n(cy - 1.5 * s)}" r="${n(5.5 * s)}" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5"/>`
        + `<rect x="${n(cx - 2.8 * s)}" y="${n(cy + 3.6 * s)}" width="${n(5.6 * s)}" height="${n(5 * s)}" rx="${n(1 * s)}" fill="${c}" fill-opacity="0.45" stroke="${c}" stroke-width="1.5"/>`
        + `<line x1="${n(cx - 2.8 * s)}" y1="${n(cy + 6.1 * s)}" x2="${n(cx + 2.8 * s)}" y2="${n(cy + 6.1 * s)}" stroke="${c}" stroke-width="1"/>`;
      for (const a of [-Math.PI / 2, -Math.PI / 4, -3 * Math.PI / 4]) {
        r += `<line x1="${n(cx + 7.8 * s * Math.cos(a))}" y1="${n(cy - 1.5 * s + 7.8 * s * Math.sin(a))}" x2="${n(cx + 10 * s * Math.cos(a))}" y2="${n(cy - 1.5 * s + 10 * s * Math.sin(a))}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`;
      }
      return r;
    },
    gota(cx, cy, s, c) {
      return `<path d="M${n(cx)} ${n(cy - 9 * s)}L${n(cx + 5 * s)} ${n(cy + 1.5 * s)}A${n(5.6 * s)} ${n(5.6 * s)} 0 1 1 ${n(cx - 5 * s)} ${n(cy + 1.5 * s)}Z" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`;
    },
    punto(cx, cy, s, c) {
      return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(5 * s)}" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5"/>`;
    },
    radio(cx, cy, s, c) {
      return `<rect x="${n(cx - 10 * s)}" y="${n(cy - 5 * s)}" width="${n(20 * s)}" height="${n(13 * s)}" rx="${n(2 * s)}" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5"/>`
        + `<circle cx="${n(cx - 4.5 * s)}" cy="${n(cy + 1.5 * s)}" r="${n(3.4 * s)}" fill="none" stroke="${c}" stroke-width="1.5"/>`
        + `<line x1="${n(cx + 2 * s)}" y1="${n(cy - 1 * s)}" x2="${n(cx + 7 * s)}" y2="${n(cy - 1 * s)}" stroke="${c}" stroke-width="1.5"/><line x1="${n(cx + 2 * s)}" y1="${n(cy + 3 * s)}" x2="${n(cx + 7 * s)}" y2="${n(cy + 3 * s)}" stroke="${c}" stroke-width="1.5"/>`
        + `<line x1="${n(cx + 5 * s)}" y1="${n(cy - 5 * s)}" x2="${n(cx + 9 * s)}" y2="${n(cy - 10 * s)}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`;
    },
  };
  const icono = (nombre, cx, cy, s, c) => (ICONOS[nombre] || ICONOS.punto)(cx, cy, s, c);
  const NOMBRE = { campana: 'campana', pastilla: 'pastilla', combi: 'combi', altavoz: 'altavoz', foco: 'luz', gota: 'gota', punto: 'marca', radio: 'radio' };

  // ---------- La tira del tiempo ----------
  const tiemposDe = f => (Array.isArray(f.tiempos) ? f.tiempos.slice() : Array.from({ length: Math.max(0, f.n || 0) }, (_, k) => (f.desde || 0) + k * (f.cada || 1)));
  const maxDe = d => (Number.isFinite(d.max) && d.max > 0 ? d.max : Math.max(1, ...(d.filas || []).flatMap(tiemposDe)));
  // Qué bandas necesita la escena, mirando todos los cortes: así el alto no cambia.
  function bandas(d0) {
    const todas = (esPorCorte(d0.filas) ? d0.filas : [d0.filas || []]);
    const b = { filas: Math.max(1, ...todas.map(fs => fs.length)), rot: false, bajo: false, arco: false, total: false };
    for (const fs of todas) for (const f of fs) {
      if (f.rotulo) b.rot = true;
      if ((f.bajo && f.bajo.length) || f.numeros) b.bajo = true;
      if (f.rotArco) b.arco = true;
      if (f.total) b.total = true;
    }
    return b;
  }
  const ALTO_FILA = b => (b.rot ? 22 : 0) + 30 + 8 + (b.bajo ? 20 : 0) + (b.arco ? 22 : 0) + (b.total ? 32 : 0) + 8;
  function tira(d, G, corte) {
    const b = G.b, max = maxDe(d), xEsc = t => X0 + t / max * (X1 - X0);
    let s = '';
    (d.filas || []).forEach((f, k) => {
      let y = G.y + k * ALTO_FILA(b);
      const ts = tiemposDe(f), p = f.papel === undefined ? 'dato' : f.papel, c = col(p);
      // Los que se dibujan: todos, o los dos primeros y el último.
      const corta = f.corta && ts.length >= 4, vis = corta ? [ts[0], ts[1], ts[ts.length - 1]] : ts;
      // Una tira cortada no va a escala: el primer intervalo mide siempre lo mismo y el último suceso va al borde, para
      // que lo pedido no se pueda medir en el dibujo.
      const x = !corta ? xEsc : t => (t <= ts[1] ? X0 + (t - ts[0]) / (ts[1] - ts[0]) * 44 : X0 + 44 + (t - ts[1]) / (ts[ts.length - 1] - ts[1]) * (X1 - X0 - 44));
      const hueco = vis.length > 1 ? Math.min(...vis.slice(1).map((t, i) => x(t) - x(vis[i]))) : 40;
      const esc = Math.max(0.55, Math.min(1, hueco / 24));
      if (b.rot) { if (f.rotulo) s += txt(M + 2, y + 15, f.rotulo, { peso: 700, color: tok(p) }); y += 22; }
      const yc = y + 14, yA = y + 34;
      // La tira: una línea, con una raya en cada suceso.
      s += `<line${CAJA} x1="${n(X0 - 10)}" y1="${n(yA)}" x2="${n(X1 + 10)}" y2="${n(yA)}" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.6"/>`;
      // Los intervalos, entre un suceso y el siguiente (no entre los que tapa el «…»).
      if (f.arcos) vis.forEach((t, i) => {
        if (i === 0 || (corta && i === 2)) return;
        s += `<line${CAJA} x1="${n(x(vis[i - 1]) + 3)}" y1="${n(yA)}" x2="${n(x(t) - 3)}" y2="${n(yA)}" stroke="${col('factor')}" stroke-width="5" stroke-linecap="round"/>`;
      });
      for (const t of vis) {
        const junto = (f.resalta || []).includes(t), pr = 'resaltaPapel' in f ? f.resaltaPapel : 'seguro';
        s += `<line${CAJA} x1="${n(x(t))}" y1="${n(yA - 5)}" x2="${n(x(t))}" y2="${n(yA + 5)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
        s += objeto(NOMBRE[f.icono] || 'marca', icono(f.icono, x(t), yc, esc, c));
        if (junto) s += `<g${pr === 'seguro' ? ' data-marca="seguro"' : ''}><circle${CAJA} cx="${n(x(t))}" cy="${n(yc)}" r="${n(13 * esc + 1)}" fill="none" stroke="${col(pr)}" stroke-width="2"/></g>`;
      }
      if (corta) s += txt((x(vis[1]) + x(vis[2])) / 2, yc + 6, '…', { ancla: 'middle', peso: 700, tam: 18 });
      if (f.sigue && vis.length) s += txt(Math.min(x(vis[vis.length - 1]) + 22, W - 12), yc + 6, '…', { ancla: 'middle', peso: 700, tam: 18 });
      y = yA + 8;
      if (b.bajo) {
        if (f.numeros) vis.forEach((t, i) => { s += txt(x(t), y + 14, String(corta && i === 2 ? ts.length : i + 1), { ancla: 'middle' }); });
        for (const q of f.bajo || []) if (ve(q, corte)) s += g(q.papel, txt(x(q.x), y + 14, q.t, { ancla: 'middle', peso: tok(q.papel) ? 700 : 400, color: tok(q.papel) }));
        y += 20;
      }
      if (b.arco) {
        const ra = norm(f.rotArco);
        if (ra && ve(ra, corte) && vis.length > 1) {
          const xm = (x(vis[0]) + x(vis[1])) / 2, pa = ra.papel === undefined ? 'factor' : ra.papel;
          s += g(pa, txt(xm, y + 16, ra.t, { ancla: 'middle', peso: 700, color: tok(pa) }));
        }
        y += 22;
      }
      if (b.total) {
        const rt = norm(f.total);
        if (rt && ve(rt, corte) && vis.length > 1) {
          const xa = x(vis[0]), xb = x(vis[vis.length - 1]), yb = y + 7, ct = col(rt.papel);
          s += g(rt.papel, `<path${CAJA} d="M${n(xa)} ${n(yb - 5)}L${n(xa)} ${n(yb + 5)}M${n(xa)} ${n(yb)}L${n(xb)} ${n(yb)}M${n(xb)} ${n(yb - 5)}L${n(xb)} ${n(yb + 5)}" fill="none" stroke="${ct}" stroke-width="1.5" stroke-linecap="round"/>`
            + txt((xa + xb) / 2, yb + 21, rt.t, { ancla: 'middle', peso: 700, color: tok(rt.papel) }));
        }
      }
    });
    return s;
  }

  // ---------- La tira de un ciclo ----------
  const durCiclo = d => (d.etapas || []).reduce((a, e) => a + (e.dur || 0), 0) || 1;
  // Las etapas de un ciclo no son variables: van en tinta, de más clara a más oscura, para no prestarles el color de una
  // letra (el residuo r es turquesa) ni pintar «verde» de naranja (lector en frío, 10 dic 2026). Su nombre, en la leyenda.
  const TONO_ETAPA = k => [0.06, 0.22, 0.4, 0.58, 0.14][k % 5];
  function ciclo(d, G, corte) {
    const C = durCiclo(d), v = Math.max(1, d.vueltas || 1), tot = C * v, xf = d.sigue ? X1 - 20 : X1, x = t => X0 + t / tot * (xf - X0);
    const yRot = G.y + 16, yB = G.y + 36, alto = 28;
    let s = '', q = '';
    for (let k = 0; k < v; k++) {
      let t0 = k * C;
      for (const e of d.etapas || []) {
        const c = 'currentColor', op = TONO_ETAPA(d.etapas.indexOf(e));
        q += `<rect${CAJA} x="${n(x(t0))}" y="${n(yB)}" width="${n(x(t0 + e.dur) - x(t0))}" height="${alto}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="1.5"/>`;
        t0 += e.dur;
      }
      // Dónde empieza cada vuelta: una raya más larga.
      q += `<line${CAJA} x1="${n(x(k * C))}" y1="${n(yB - 4)}" x2="${n(x(k * C))}" y2="${n(yB + alto + 4)}" stroke="currentColor" stroke-width="2"/>`;
    }
    q += `<line${CAJA} x1="${n(x(tot))}" y1="${n(yB - 4)}" x2="${n(x(tot))}" y2="${n(yB + alto + 4)}" stroke="currentColor" stroke-width="2"/>`;
    s += objeto('ciclo', q);
    if (d.sigue) s += txt(X1 - 4, yB + 20, '…', { ancla: 'middle', peso: 700, tam: 18 });
    // El instante marcado: un triángulo sobre la tira y una raya que la cruza.
    if (Number.isFinite(d.T)) {
      const rt = norm(d.rotT), p = rt && rt.papel !== undefined ? rt.papel : 'seguro', xx = x(Math.max(0, Math.min(tot, d.T)));
      s += g(p, `<line${CAJA} x1="${n(xx)}" y1="${n(yB - 6)}" x2="${n(xx)}" y2="${n(yB + alto + 6)}" stroke="${col(p)}" stroke-width="3" stroke-linecap="round"/>`
        + `<path${CAJA} d="M${n(xx - 6)} ${n(yB - 14)}L${n(xx + 6)} ${n(yB - 14)}L${n(xx)} ${n(yB - 6)}Z" fill="${col(p)}"/>`);
      if (rt && ve(rt, corte)) s += g(rt.papel, txt(xx, yRot, rt.t, { ancla: 'middle', peso: 700, color: tok(rt.papel) }));
    } else {
      const rt = norm(d.rotT);
      if (rt && ve(rt, corte)) s += g(rt.papel, txt(W / 2, yRot, rt.t, { ancla: 'middle', peso: 700, color: tok(rt.papel) }));
    }
    let y = yB + alto + 8;
    const ini = norm(d.inicio);
    if (ini && Number.isFinite(ini.x) && ve(ini, corte)) {
      const xx = x(ini.x);
      s += `<line${CAJA} x1="${n(xx)}" y1="${n(yB - 6)}" x2="${n(xx)}" y2="${n(yB + alto + 6)}" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 5"/>`;
      s += txt(xx, y + 14, ini.t, { ancla: 'middle', peso: 700 });
    } else if (d.escala !== false) {
      for (let k = 0; k <= v; k++) s += txt(x(k * C), y + 14, String(k * C), { ancla: 'middle' });
    }
    y += 22;
    if (G.conCiclo) {
      const rc = norm(d.rotCiclo);
      if (rc && ve(rc, corte)) {
        const xa = x(0), xb = x(C), yb = y + 7;
        s += g(rc.papel, `<path${CAJA} d="M${n(xa)} ${n(yb - 5)}L${n(xa)} ${n(yb + 5)}M${n(xa)} ${n(yb)}L${n(xb)} ${n(yb)}M${n(xb)} ${n(yb - 5)}L${n(xb)} ${n(yb + 5)}" fill="none" stroke="${col(rc.papel)}" stroke-width="1.5" stroke-linecap="round"/>`
          + txt(Math.max((xa + xb) / 2, X0), yb + 21, rc.t, { ancla: (xb - xa) > 90 ? 'middle' : 'start', peso: 700, color: tok(rc.papel) }));
      }
      y += 32;
    }
    // La leyenda: un cuadro de color por etapa, con su nombre y lo que dura, en dos columnas.
    if (d.leyenda !== false) (d.etapas || []).forEach((e, k) => {
      const cx = k % 2 === 0 ? X0 - 16 : 166, cy = y + 4 + Math.floor(k / 2) * 22, c = 'currentColor';
      s += `<rect x="${n(cx)}" y="${n(cy)}" width="12" height="12" fill="${c}" fill-opacity="${TONO_ETAPA(k)}" stroke="${c}" stroke-width="1.5"/>`;
      s += txt(cx + 18, cy + 11, e.sinDur ? e.t : `${e.t}: ${e.dur} ${d.unidad || 'min'}`, { max: k % 2 === 0 ? 162 : W - M });
    });
    return s;
  }
  const DIB = { tira, ciclo };

  // ---------- Geometría y dibujo ----------
  const POR_CORTE = ['filas', 'T', 'rotT', 'rotCiclo', 'inicio'];
  function esPorCorte(v) { return Array.isArray(v) && Array.isArray(v[0]); }
  const esLista = (k, v) => (k === 'filas' ? esPorCorte(v) : Array.isArray(v));
  function resolver(d, corte) {
    const r = Object.assign({}, d);
    for (const k of POR_CORTE) if (esLista(k, d[k])) r[k] = d[k][Math.min(corte, d[k].length - 1)];
    return r;
  }
  function geometria(d0) {
    const d = resolver(d0, 0), G = {};
    let y = M;
    if (d0.cabecera) { G.yCab = y; y += 52; }
    if (d0.meta) { G.yMeta = y; y += 24; }
    G.y = y;
    if ((d.escena || 'tira') === 'ciclo') {
      G.conCiclo = d0.rotCiclo !== undefined && d0.rotCiclo !== null;
      y += 36 + 28 + 8 + 22 + (G.conCiclo ? 32 : 0) + (d0.leyenda === false ? 0 : Math.ceil((d.etapas || []).length / 2) * 22 + 4);
    } else {
      G.b = bandas(d0);
      y += G.b.filas * ALTO_FILA(G.b);
      const max = maxDe(d);
      G.x = t => X0 + t / max * (X1 - X0);
    }
    G.yNota = y;
    y += notasDe(d0).length * NOTA;
    G.altoTotal = Math.max(y + M, 40);
    return G;
  }
  function dibujar(d0, e = {}) {
    const corte = e.corte || 0, d = resolver(d0, corte), G = geometria(d0);
    let s = '';
    const cab = d0.cabecera;
    if (cab) {
      s += objeto(NOMBRE[cab.objeto] || 'marca', icono(cab.objeto, M + 26, G.yCab + 26, 2, col(cab.papel === undefined ? 'dato' : cab.papel)));
      if (cab.t) s += txt(M + 60, G.yCab + 31, cab.t, { peso: 700, tam: 15 });
    }
    if (d.meta) s += txt(M + 2, G.yMeta + 16, d.meta, { peso: 700 });
    s += (DIB[d.escena] || tira)(d, G, corte);
    notasDe(d).forEach((x, k) => { if (ve(x, corte)) s += g(x.papel, txt(M + 2, G.yNota + 16 + k * NOTA, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); });
    return T.svg(W, G.altoTotal, s, { alt: alt(d0) });
  }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t); };
  function alt(d0) {
    const d = resolver(d0, 0), partes = [];
    if (d0.cabecera) partes.push(`${d0.cabecera.t || `Dibujo de ${NOMBRE[d0.cabecera.objeto] || 'un objeto'}`}`);
    if (d.meta) partes.push(d.meta);
    if ((d.escena || 'tira') === 'ciclo') {
      partes.push(`Tira de un ciclo que se repite, con ${d.vueltas || 1} ${(d.vueltas || 1) === 1 ? 'vuelta' : 'vueltas'}: ${(d.etapas || []).map(e => `${e.t}, ${e.dur} ${d.unidad || 'min'}`).join('; ')}${Number.isFinite(d.T) ? `; un instante marcado${tt(d.rotT) ? ` (${tt(d.rotT)})` : ''}` : ''}${tt(d.rotCiclo) ? `; ${tt(d.rotCiclo)}` : ''}`);
    } else {
      for (const f of d.filas || []) {
        const ts = tiemposDe(f), corta = f.corta && ts.length >= 4;
        partes.push(`${f.rotulo ? `${f.rotulo}: ` : ''}tira del tiempo con ${corta ? 'los dos primeros sucesos y el último, y puntos suspensivos en medio' : `${ts.length} ${ts.length === 1 ? 'suceso' : 'sucesos'}`}, cada uno dibujado como ${NOMBRE[f.icono] || 'marca'}${f.arcos ? ', con los intervalos entre ellos marcados' : ''}${tt(f.rotArco) ? `; un intervalo: ${tt(f.rotArco)}` : ''}${tt(f.total) ? `; del primero al último: ${tt(f.total)}` : ''}${(f.bajo || []).length ? `; debajo: ${f.bajo.map(q => q.t).join(', ')}` : ''}`);
      }
    }
    for (const x of notasDe(d)) partes.push(x.t);
    return (partes.length ? partes.join('. ') : 'Sucesos sobre una tira del tiempo') + '.';
  }

  return { id: 'rm-sucesos', dibujar, alt, geometria, PAPELES, ICONOS: Object.keys(ICONOS) };
});
