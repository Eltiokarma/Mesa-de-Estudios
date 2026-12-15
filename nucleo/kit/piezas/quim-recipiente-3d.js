/*
 * Pieza «quim-recipiente-3d» (15 dic 2026, escena 1.0 de Estequiometría): un matraz cerrado sobre una balanza, con las
 * moléculas adentro como esferas del color de cada elemento. La reacción ocurre sola, paquete por paquete: en cada
 * paquete se juntan las moléculas que pide la ecuación y salen las del producto; lo que sobra queda con aro. La balanza
 * marca lo mismo de principio a fin (el matraz está cerrado). Se gira con el dedo. Va sobre nucleo/kit/vivo3d.js.
 *
 * Afirmación de la figura: en cada momento hay dentro exactamente las moléculas que da el motor
 * (plantillas/limitante-particulas: porParticulas y avance, regla 1), y la balanza marca la masa que da el motor (masa).
 * La pieza no sabe química: cuántos paquetes ocurren (veces), qué hay dentro (cuentas) y qué marca la balanza (masa) le
 * llegan hechos. Solo decide dónde dibuja cada molécula y cómo se mueve; la prueba comprueba que lo que dibuja coincide
 * con el motor en cada instante. Las esferas son un modelo: ni el tamaño de los átomos ni la cantidad son reales.
 *
 * datos = {
 *   reactivos: [{ f: 'H2', c: 2, n: 4 }, …],   // fórmula, coeficiente de la ecuación y moléculas al inicio
 *   productos: [{ f: 'H2O', c: 2 }, …],
 *   veces:     número de paquetes que ocurren (el motor: porParticulas(...).veces)
 *   avance:    0 … veces + 0,5: el paquete j (desde 0) se forma en avance = j + 1. Entre j + 0,5 y j + 1 sus reactivos se
 *              juntan; entre j + 1 y j + 1,5 sus productos se separan. Lo que hay dentro en cada avance es
 *              avance(motor, inicial, mín(veces, piso(avance))): eso pasa la unidad en `cuentas`.
 *   cuentas:   { H2: 2, O2: 3, H2O: 2 }        // lo que hay dentro ahora (motor.avance)
 *   masa:      '136 u'                         // lo que marca la balanza (motor.masa, con su unidad), siempre igual
 *   t:         segundos (agitación: cada molécula tiembla y gira un poco, con fase propia; no cambia nada más)
 *   nombres:   { H2: 'H₂', … }                 // opcional: cómo se escribe cada fórmula (por defecto, con subíndices)
 *   electrodos: true                          // opcional: dos electrodos que bajan por el tapón (la electrólisis del agua)
 *   vista:     { giro, inclinacion }           // opcional
 *   alt
 * }
 * Lo que sobra (reactivo que no entró en ningún paquete) lleva aro cuando la reacción terminó (avance ≥ veces).
 *
 * Colores (regla 4 y decisión del 17 nov, «un dibujo es de partículas o de variables, nunca de los dos»): los átomos con
 * la paleta de elementos (nucleo/elementos.js); el aro, la balanza, el vidrio y los rótulos en tinta. La masa de la
 * balanza es la lectura del aparato, en tinta: el color de la variable m va en la lectura del juego, fuera del dibujo.
 *
 * Animación (docs/3d.md §6): forma(datos) depende de qué moléculas hay al inicio y de cuántos paquetes ocurren, no del
 * avance ni de t; mover solo cambia las matrices de las esferas (una InstancedMesh por elemento) y el texto del rótulo.
 * Presupuesto: las esferas de cada elemento son una sola malla; en total, unas 10 mallas y menos de 20 000 triángulos.
 *
 * Respaldo (dibujar): la misma escena proyectada desde la vista de partida (círculos), para Node, las miniaturas y los
 * equipos sin WebGL 2.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const El = nodo ? require('../../elementos.js') : root.Elementos;
  const api = fabrica(Kit, El);
  Kit.registrar(api);
  if (nodo) module.exports = api;
  // Variables --el-* para el respaldo plano en el navegador (una vez por página), como quim-particulas.
  else if (El && root.document && root.document.head && !root.document.querySelector('style[data-elementos]')) {
    const st = root.document.createElement('style');
    st.setAttribute('data-elementos', '');
    st.textContent = El.css();
    root.document.head.appendChild(st);
  }
})(typeof self !== 'undefined' ? self : this, function (Kit, El) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VISTA = { giro: 20, inclinacion: 16 };
  const vistaDe = d => d.vista || VISTA;

  // ---------- Átomos y moléculas (modelo de esferas que se tocan) ----------
  const RADIO = { H: 0.1, C: 0.16, N: 0.16, O: 0.16, S: 0.18, Fe: 0.19, Cl: 0.18, Na: 0.18, Mg: 0.18, Al: 0.18, Ca: 0.19 };
  const radio = e => RADIO[e] || 0.17;
  const pega = (a, b) => 0.78 * (radio(a) + radio(b));        // distancia entre centros: se tocan y se montan un poco
  // Desplazamientos de cada átomo en su molécula (unidades de la escena). Las que no están aquí se arman en fila.
  function formaDe(f) {
    const at = atomosDe(f);
    const cuantos = Object.values(at).reduce((s, n) => s + n, 0);
    if (cuantos === 1) return [[Object.keys(at)[0], 0, 0, 0]];
    const ks = Object.keys(at);
    if (ks.length === 1 && cuantos === 2) { const e = ks[0], d = pega(e, e) / 2; return [[e, -d, 0, 0], [e, d, 0, 0]]; }
    if (ks.length === 2 && cuantos === 2) { const [a, b] = ks, d = pega(a, b); return [[a, -d / 2, 0, 0], [b, d / 2, 0, 0]]; }
    // Un central con hidrógenos (H₂O doblada, NH₃ piramidal, CH₄ tetraédrica).
    const centro = ks.find(e => e !== 'H'), nH = at.H || 0;
    if (ks.length === 2 && at[centro] === 1 && nH >= 2 && nH <= 4) {
      const d = pega(centro, 'H'), r = [[centro, 0, 0, 0]];
      const dirs = {
        2: [[Math.sin(rad(52)), -Math.cos(rad(52)), 0], [-Math.sin(rad(52)), -Math.cos(rad(52)), 0]],
        3: [0, 120, 240].map(a => [Math.cos(rad(a)) * 0.94, -0.34, Math.sin(rad(a)) * 0.94]),
        4: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => v.map(x => x / Math.sqrt(3))),
      }[nH];
      for (const v of dirs) r.push(['H', v[0] * d, v[1] * d, v[2] * d]);
      return r;
    }
    // En fila, centrada.
    const lista = [];
    for (const e of ks) for (let i = 0; i < at[e]; i++) lista.push(e);
    let x = 0; const r = [];
    lista.forEach((e, i) => { if (i) x += pega(lista[i - 1], e); r.push([e, x, 0, 0]); });
    return r.map(([e, x0]) => [e, x0 - x / 2, 0, 0]);
  }
  // Átomos de una fórmula simple ('H2O' → { H: 2, O: 1 }); paréntesis incluidos.
  function atomosDe(formula) {
    const f = String(formula);
    let i = 0;
    const grupo = () => {
      const r = {};
      while (i < f.length && f[i] !== ')') {
        let parte;
        if (f[i] === '(') { i++; parte = grupo(); i++; }
        else { const m = /^[A-Z][a-z]?/.exec(f.slice(i)); if (!m) throw new Error(`quim-recipiente-3d: fórmula inválida ${formula}`); parte = { [m[0]]: 1 }; i += m[0].length; }
        const n = /^\d+/.exec(f.slice(i)); const k = n ? Number(n[0]) : 1; if (n) i += n[0].length;
        for (const [e, c] of Object.entries(parte)) r[e] = (r[e] || 0) + c * k;
      }
      return r;
    };
    return grupo();
  }
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const nombre = (d, f) => (d.nombres && d.nombres[f]) || String(f).replace(/\d/g, x => SUB[x]);

  // ---------- El matraz y la balanza ----------
  // Perfil del matraz (Erlenmeyer) para LatheGeometry: [radio, altura]. La base se apoya en el plato de la balanza.
  const PERFIL = [[0, -1.35], [1.5, -1.35], [1.62, -1.24], [1.64, -1.08], [0.56, 0.78], [0.5, 0.92], [0.5, 1.32], [0.6, 1.38], [0.6, 1.44], [0.47, 1.44]];
  const Y_BASE = -1.35, Y_TAPON = [1.2, 1.62];
  const BALANZA = { x: 2.1, z: 1.45, y0: -1.98, y1: -1.43 };     // medio ancho, media profundidad, abajo y arriba
  const PANTALLA = [0.75, BALANZA.y0 + 0.14, BALANZA.z, 1.85, BALANZA.y1 - 0.1];   // x0, y0, z, x1, y1 (cara de adelante)
  // Radio de adentro del vidrio a la altura y (la parte cónica).
  const radioEn = y => (y < -1.08 ? 1.5 : y > 0.78 ? 0.5 : 1.64 + (0.56 - 1.64) * (y + 1.08) / (0.78 + 1.08));
  // Lugares de las moléculas: azar con semilla fija, dentro del cono y separados. Siempre los mismos.
  const LUGARES = (() => {
    let q = 20261215 >>> 0;
    const azar = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    const r = [];
    for (const minimo of [0.5, 0.44, 0.38, 0.32]) {
      for (let k = 0; k < 6000 && r.length < 40; k++) {
        const y = -0.98 + azar() * 1.36, x = (azar() * 2 - 1) * 1.5, z = (azar() * 2 - 1) * 1.5;
        if (Math.hypot(x, z) > radioEn(y) - 0.4) continue;
        if (r.some(p => Math.hypot(p[0] - x, p[1] - y, p[2] - z) < minimo)) continue;
        r.push([x, y, z]);
      }
    }
    return r;
  })();
  const LUGAR_ARRIBA = [0, 1.98, 0];
  const ELECTRODOS = [[-0.24, -0.75], [0.24, -0.75]].map(([x, y]) => ({ x, y0: y, y1: 1.95 }));   // x, punta y arriba                                  // el rótulo de lo que hay dentro, sobre el tapón

  // ---------- La escena en un instante (función pura: la usan el 3D, el plano y las pruebas) ----------
  const suave = s => s * s * (3 - 2 * s);
  const lerp = (a, b, s) => a.map((x, i) => x + (b[i] - x) * s);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // Rotación de un vector alrededor de un eje unitario (fórmula de Rodrigues).
  function rotar(v, eje, a) {
    const c = Math.cos(a), s = Math.sin(a), k = eje, d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
    const cr = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
    return [0, 1, 2].map(i => v[i] * c + cr[i] * s + k[i] * d * (1 - c));
  }
  // Quién es quién: un lugar por molécula de reactivo (las especies mezcladas), los grupos de cada paquete (el primero
  // libre de la primera especie y, para el resto, los más cercanos) y un lugar por molécula de producto (los de su
  // paquete y, si salen más moléculas de las que entran, lugares nuevos). Depende solo de la forma.
  function reparto(d) {
    const R = d.reactivos, total = R.reduce((s, r) => s + r.n, 0);
    const mols = [];
    R.forEach((r, s) => { for (let i = 0; i < r.n; i++) mols.push({ s, f: r.f, orden: (i + 0.5) / r.n + s * 1e-3 }); });
    mols.sort((a, b) => a.orden - b.orden);
    mols.forEach((m, i) => { m.lugar = LUGARES[i % LUGARES.length]; m.k = i; m.paquete = -1; });
    const grupos = [];
    for (let j = 0; j < d.veces; j++) {
      const libres = s => mols.filter(m => m.s === s && m.paquete < 0);
      const ancla = libres(0)[0];
      if (!ancla) break;
      const g = [ancla]; ancla.paquete = j;
      R.forEach((r, s) => {
        for (let c = s === 0 ? 1 : 0; c < r.c; c++) {
          const m = libres(s).sort((a, b) => dist(a.lugar, ancla.lugar) - dist(b.lugar, ancla.lugar))[0];
          if (m) { m.paquete = j; g.push(m); }
        }
      });
      grupos.push({ mols: g, centro: [0, 1, 2].map(i => g.reduce((t, m) => t + m.lugar[i], 0) / g.length) });
    }
    const prods = [];
    let extra = total;
    grupos.forEach((g, j) => {
      let k = 0;
      for (const p of d.productos) for (let c = 0; c < p.c; c++) {
        const lugar = k < g.mols.length ? g.mols[k].lugar : LUGARES[extra++ % LUGARES.length];
        prods.push({ f: p.f, paquete: j, lugar }); k++;
      }
    });
    return { mols, grupos, prods };
  }
  // Las moléculas a la vista en el avance a, con su centro, giro, tamaño y aro. Cada átomo, en `atomos`.
  function escena(d) {
    const rp = reparto(d), a = Math.max(0, Number(d.avance) || 0), t = Number(d.t) || 0, fin = a >= d.veces;
    const vistas = [];
    const tiembla = (k, p) => {
      const f = [1.3 + (k * 0.37) % 0.9, 1.7 + (k * 0.53) % 0.8, 1.1 + (k * 0.29) % 1.0];
      return p.map((x, i) => x + 0.05 * Math.sin(f[i] * t * 2.2 + k * 1.7 + i * 2.1));
    };
    const ejeDe = k => { const v = [Math.sin(k * 2.4), 0.6 + 0.3 * Math.cos(k * 1.3), Math.cos(k * 3.1)], n = Math.hypot(...v); return v.map(x => x / n); };
    rp.mols.forEach(m => {
      const j = m.paquete;
      let p = m.lugar;
      if (j >= 0) {
        if (a >= j + 1) return;                                              // ya reaccionó
        if (a > j + 0.5) p = lerp(m.lugar, rp.grupos[j].centro, 0.72 * suave((a - j - 0.5) / 0.5));
      }
      vistas.push({ f: m.f, tipo: 'reactivo', p: tiembla(m.k, p), eje: ejeDe(m.k), giro: 0.6 * t + m.k, escala: 1, aro: j < 0 && fin, paquete: j });
    });
    rp.prods.forEach((m, i) => {
      const j = m.paquete, k = 100 + i;
      if (a < j + 1) return;                                                 // todavía no se forma
      const s = a < j + 1.5 ? suave((a - j - 1) / 0.5) : 1;
      const p = lerp(rp.grupos[j].centro, m.lugar, s);
      vistas.push({ f: m.f, tipo: 'producto', p: tiembla(k, p), eje: ejeDe(k), giro: 0.6 * t + k, escala: 1 + 0.35 * (1 - s), aro: false, paquete: j });
    });
    const atomos = [];
    vistas.forEach((v, i) => {
      for (const [e, x, y, z] of formaDe(v.f)) {
        const o = rotar([x, y, z], v.eje, v.giro).map(c => c * v.escala);
        atomos.push({ e, m: i, p: [v.p[0] + o[0], v.p[1] + o[1], v.p[2] + o[2]], r: radio(e) * v.escala });
      }
    });
    return { moleculas: vistas, atomos, fin };
  }
  // Cuántas moléculas de cada fórmula se ven (la prueba lo compara con el motor).
  function conteo(d) {
    const c = {};
    for (const m of escena(d).moleculas) c[m.f] = (c[m.f] || 0) + 1;
    return c;
  }
  // Lo que hay dentro, en palabras: «2 H₂O + 3 O₂» (las especies de la ecuación, en su orden, sin las que no hay).
  function dentro(d) {
    const q = d.cuentas || {}, partes = [];
    for (const x of [...d.productos, ...d.reactivos]) if (q[x.f] > 0) partes.push(`${q[x.f]} ${nombre(d, x.f)}`);
    return partes.join(' + ') || 'nada';
  }
  // Tamaño del grupo de cada elemento: cuántas esferas hacen falta como máximo (todas las moléculas posibles).
  function cupos(d) {
    const c = {};
    const suma = (f, n) => { for (const [e] of formaDe(f)) c[e] = (c[e] || 0) + n; };
    for (const r of d.reactivos) suma(r.f, r.n);
    for (const p of d.productos) suma(p.f, p.c * d.veces);
    return c;
  }

  function alt(d) {
    if (d.alt) return d.alt;
    const fin = (Number(d.avance) || 0) >= d.veces;
    const sobra = d.reactivos.filter(r => (d.cuentas || {})[r.f] > 0).map(r => nombre(d, r.f));
    return `Matraz cerrado sobre una balanza (un modelo de esferas): dentro hay ${dentro(d)}. La balanza marca ${d.masa}.`
      + (fin && sobra.length ? ` Sobra ${sobra.join(' y ')}, con aro.` : '');
  }

  // ---------- Respaldo plano: la escena proyectada desde la vista de partida ----------
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const W = 320, H = 300, E = 62, CX = W / 2, CY = 148;
  function plano(d) {
    const v = vistaDe(d), pr = p => { const q = girar(p, v.giro, v.inclinacion); return [CX + q[0] * E, CY - q[1] * E, q[2]]; };
    const es = escena(d);
    const atomos = es.atomos.map(x => ({ e: x.e, c: pr(x.p), r: x.r * E })).sort((a, b) => a.c[2] - b.c[2]);
    const aros = es.moleculas.filter(m => m.aro).map(m => ({ c: pr(m.p), r: 0.34 * E }));
    const lado = s => PERFIL.slice(1).map(([r, y]) => pr([s * r, y, 0]));
    const B = BALANZA, caja = [[-B.x, B.y1, B.z], [B.x, B.y1, B.z], [B.x, B.y0, B.z], [-B.x, B.y0, B.z]].map(pr);
    const tapa = [[-B.x, B.y1, -B.z], [B.x, B.y1, -B.z], [B.x, B.y1, B.z], [-B.x, B.y1, B.z]].map(pr);
    const P = PANTALLA, pantalla = [[P[0], P[4], P[2]], [P[3], P[4], P[2]], [P[3], P[1], P[2]], [P[0], P[1], P[2]]].map(pr);
    const electrodos = d.electrodos ? ELECTRODOS.map(e => [pr([e.x, e.y0, 0]), pr([e.x, e.y1, 0])]) : [];
    return { W, H, atomos, aros, contorno: [...lado(1), ...lado(-1).reverse()], caja, tapa, pantalla, electrodos,
      tapon: [pr([0, Y_TAPON[0], 0]), pr([0, Y_TAPON[1], 0])], masa: { texto: d.masa, c: pr([(P[0] + P[3]) / 2, (P[1] + P[4]) / 2, P[2]]) },
      dentro: { texto: dentro(d), c: pr(LUGAR_ARRIBA) } };
  }
  const k = x => Math.round(x * 10) / 10;
  const pts = l => l.map(p => `${k(p[0])},${k(p[1])}`).join(' ');
  const escTxt = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function dibujar(d) {
    const pl = plano(d);
    const at = pl.atomos.map(a => {
      const c = (El && El.COLORES[a.e]) ? El.COLORES[a.e].claro : '#6b5f78';
      return `<circle cx="${k(a.c[0])}" cy="${k(a.c[1])}" r="${k(a.r)}" fill="var(--el-${a.e}, ${c})" stroke="currentColor" stroke-opacity="0.3" class="kit-atomo"/>`;
    }).join('');
    const ar = pl.aros.map(a => `<circle cx="${k(a.c[0])}" cy="${k(a.c[1])}" r="${k(a.r)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3" class="kit-aro"/>`).join('');
    const ta = pl.tapon;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escTxt(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">`
      + `<polygon points="${pts(pl.tapa)}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.4"/>`
      + `<polygon points="${pts(pl.caja)}" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-opacity="0.5"/>`
      + `<polygon points="${pts(pl.pantalla)}" fill="currentColor" fill-opacity="0.75"/>`
      + `<text x="${k(pl.masa.c[0])}" y="${k(pl.masa.c[1])}" dy="4.5" font-size="13" font-weight="700" text-anchor="middle" fill="var(--card, #fff)" class="kit-masa">${escTxt(pl.masa.texto)}</text>`
      + `<polygon points="${pts(pl.contorno)}" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.4"/>`
      + `<line x1="${k(ta[0][0])}" y1="${k(ta[0][1])}" x2="${k(ta[1][0])}" y2="${k(ta[1][1])}" stroke="currentColor" stroke-opacity="0.55" stroke-width="${k(0.9 * E)}"/>`
      + pl.electrodos.map(([a, b]) => `<line x1="${k(a[0])}" y1="${k(a[1])}" x2="${k(b[0])}" y2="${k(b[1])}" stroke="currentColor" stroke-opacity="0.6" stroke-width="4" class="kit-electrodo"/>`).join('')
      + `<g class="kit-atomos">${at}</g><g class="kit-aros">${ar}</g>`
      + `<text x="${k(pl.dentro.c[0])}" y="${k(Math.max(14, pl.dentro.c[1]))}" font-size="14" font-weight="700" text-anchor="middle" fill="currentColor" class="kit-dentro">${escTxt(pl.dentro.texto)}</text>`
      + '</svg>';
  }

  // ---------- En vivo, sobre la base común ----------
  const formaClave = d => JSON.stringify([d.reactivos, d.productos, d.veces, !!d.electrodos]);
  const m4 = (T, m, p, r) => m.makeScale(r, r, r).setPosition(p[0], p[1], p[2]);
  function ponerEsferas(T, u, d) {
    const es = escena(d), m = new T.Matrix4(), cero = new T.Matrix4().makeScale(0, 0, 0), usados = {};
    for (const a of es.atomos) {
      const im = u.esferas[a.e]; if (!im) continue;
      const i = usados[a.e] || 0; usados[a.e] = i + 1;
      if (i < im.count) im.setMatrixAt(i, m4(T, m, a.p, a.r));
    }
    for (const [e, im] of Object.entries(u.esferas)) { for (let i = usados[e] || 0; i < im.count; i++) im.setMatrixAt(i, cero); im.instanceMatrix.needsUpdate = true; }
    if (u.aros) {
      const aros = es.moleculas.filter(x => x.aro);
      for (let i = 0; i < u.aros.count; i++) {
        if (i < aros.length) { const p = aros[i].p; m.makeRotationX(Math.PI / 2).premultiply(new T.Matrix4().makeScale(0.36, 0.36, 0.36)).setPosition(p[0], p[1], p[2]); u.aros.setMatrixAt(i, m); }
        else u.aros.setMatrixAt(i, cero);
      }
      u.aros.instanceMatrix.needsUpdate = true;
    }
  }
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify(d.vista || null),
    forma: d => formaClave(d),
    mover(T, grupo, d, e, h) {
      const u = grupo.userData.recipiente;
      if (!u) return false;
      ponerEsferas(T, u, d);
      h.moverEtiqueta(u.dentro, new T.Vector3(...LUGAR_ARRIBA), dentro(d));
      h.moverEtiqueta(u.masa, u.posMasa, String(d.masa));
      return true;
    },
    distancia: 9.4, distMin: 5, distMax: 15,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), oscuro = h.oscuro();
      const colorDe = s => { try { return El.color(s, oscuro ? 'oscuro' : 'claro'); } catch (err) { return oscuro ? '#c9bfd6' : '#6b5f78'; } };
      const u = { esferas: {} };
      grupo.userData.recipiente = u;
      // Balanza: el cuerpo, el plato y la pantalla de adelante.
      const B = BALANZA;
      const cuerpo = new T.Mesh(new T.BoxGeometry(2 * B.x, B.y1 - B.y0, 2 * B.z), h.material(oscuro ? '#4a3f58' : '#d9cfc6'));
      cuerpo.position.set(0, (B.y0 + B.y1) / 2, 0); grupo.add(cuerpo);
      const plato = new T.Mesh(new T.CylinderGeometry(1.8, 1.8, 0.08, h.SEG * 2), h.material(oscuro ? '#6b6078' : '#efe7df'));
      plato.position.set(0, B.y1 + 0.04, 0); grupo.add(plato);
      const P = PANTALLA;
      const pant = new T.Mesh(new T.PlaneGeometry(P[3] - P[0], P[4] - P[1]), new T.MeshBasicMaterial({ color: new T.Color(oscuro ? '#120d18' : '#2d2340') }));
      pant.position.set((P[0] + P[3]) / 2, (P[1] + P[4]) / 2, P[2] + 0.01); grupo.add(pant);
      // Matraz de vidrio (transparente, sin escribir profundidad para que se vean las moléculas) y su tapón.
      const perfil = PERFIL.map(([r, y]) => new T.Vector2(r, y));
      const vidrio = new T.Mesh(new T.LatheGeometry(perfil, h.SEG * 2), new T.MeshPhongMaterial({ color: new T.Color(oscuro ? '#cfe6ff' : '#9fc3d6'),
        transparent: true, opacity: oscuro ? 0.16 : 0.22, side: T.DoubleSide, depthWrite: false, shininess: 80 }));
      vidrio.renderOrder = 2; grupo.add(vidrio);
      const borde = [];
      for (const y of [-1.24, 0.78, 1.38]) {
        const r = y === -1.24 ? 1.62 : y === 0.78 ? 0.56 : 0.6;
        for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * Math.PI, b = (i + 1) / 48 * 2 * Math.PI; borde.push(r * Math.cos(a), y, r * Math.sin(a), r * Math.cos(b), y, r * Math.sin(b)); }
      }
      const gb = new T.BufferGeometry(); gb.setAttribute('position', new T.Float32BufferAttribute(borde, 3));
      grupo.add(new T.LineSegments(gb, new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.35 })));
      const tapon = new T.Mesh(new T.CylinderGeometry(0.52, 0.44, Y_TAPON[1] - Y_TAPON[0], h.SEG), h.material(oscuro ? '#9a7b62' : '#a8825f'));
      tapon.position.set(0, (Y_TAPON[0] + Y_TAPON[1]) / 2, 0); grupo.add(tapon);
      if (d.electrodos) for (const x of ELECTRODOS) grupo.add(h.barra(new T.Vector3(x.x, x.y0, 0), new T.Vector3(x.x, x.y1, 0), 0.045, oscuro ? '#9a92a6' : '#5d556a'));
      // Esferas: una malla por elemento, con lugar para todas las moléculas posibles (las que no están, en tamaño 0).
      const seg = h.ahorro ? 8 : 12, geo = new T.SphereGeometry(1, seg, Math.round(seg * 0.7));
      for (const [el, n] of Object.entries(cupos(d))) {
        const im = new T.InstancedMesh(geo, h.material(colorDe(el)), n);
        im.renderOrder = 1; u.esferas[el] = im; grupo.add(im);
      }
      const nAros = d.reactivos.reduce((s, r) => s + r.n, 0);
      if (nAros) {
        u.aros = new T.InstancedMesh(new T.TorusGeometry(1, 0.07, 6, h.ahorro ? 18 : 28), new T.MeshBasicMaterial({ color: new T.Color(tinta) }), nAros);
        grupo.add(u.aros);
      }
      ponerEsferas(T, u, d);
      u.dentro = h.etiqueta(new T.Vector3(...LUGAR_ARRIBA), dentro(d));
      u.posMasa = new T.Vector3((P[0] + P[3]) / 2, (P[1] + P[4]) / 2, P[2] + 0.02);
      u.masa = h.etiqueta(u.posMasa, String(d.masa));
      if (u.masa && u.masa.classList) u.masa.classList.add('kit-3d-balanza');
      return { aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'quim-recipiente-3d', dibujar, alt, montar, plano, escena, conteo, reparto, dentro, cupos, formaDe, atomosDe, girar,
    forma: SPEC.forma, LUGARES, spec: SPEC };
});
