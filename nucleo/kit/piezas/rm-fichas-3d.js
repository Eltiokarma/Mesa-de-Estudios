/*
 * Pieza «rm-fichas-3d» (Mesa 5, 17 dic 2026): la mesa de trabajo de «Movimiento y comparación de figuras» en 3D. Sobre
 * un tapete de corte, una ficha de madera que se gira, se voltea como una carta y se arrastra hasta calzar en su meta;
 * una copa de fósforos que se da vuelta moviendo pocos palitos; y una hoja de papel doblada dos veces que se corta y se
 * abre sola. Se gira con el dedo; la ficha y la copa nueva se arrastran por el tapete (nucleo/kit/vivo3d.js, manijas).
 * Objetos dibujados por la sesión como prueba (data-prueba en el respaldo; Gerson decide después si los reemplaza).
 *
 * Afirmación de la figura: cada casilla, cada palito y cada hueco están donde dice el motor (nucleo/transformaciones3d.js:
 * ficha, copa, huecos). La pieza no calcula ninguna imagen: recibe la pose (giro, volteo y traslación) y las casillas, y
 * lo único que hace por su cuenta es ir de la pose anterior a la nueva (la ficha gira, se da vuelta y se desliza).
 *
 * datos = {
 *   caso: 'giro' | 'espejo' | 'dos' | 'fosforos' | 'papel',
 *   ficha (giro, espejo, dos): { pieza: [[c, f]] (la original, la marcada primero), pose: { g, v, t }, celdas, meta,
 *          metaMarcada, original, calza, reflejo?, espejo?, reflejoEnMeta? }   (lo que da Transformaciones.ficha)
 *   tablero: { columnas, filas },
 *   copa (fosforos): { a, b, quedan, llegan, mover, aceituna, fuera, alReves }   (Transformaciones.copa)
 *   papel (papel): { huecos, meta, muesca, calza, piezas }                        (Transformaciones.huecos)
 *   rotulos: { ficha?, meta?, giro? }  textos de los rótulos (los escribe quien llama)
 *   alt,
 * }
 * Coordenadas de la escena (para las manijas, aCasilla): el tapete en el plano y = 0; una casilla del tablero mide 1 y
 * el tablero queda centrado; en los fósforos, medio fósforo mide 0,75; en el papel, una casilla mide 0,6.
 * Colores (los papeles de la unidad): la ficha y lo que se queda, turquesa (c-i); la meta y la copa nueva, naranja (c-o);
 * la esquina marcada, el giro y lo que se mueve, carmín (c-h). El tapete, la mesa, el espejo y la tijera, en neutros.
 *
 * Respaldo (dibujar): la mesa vista desde arriba, en SVG, con las mismas casillas, palitos y huecos.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PI = Math.PI;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const n2 = x => Math.round(x * 100) / 100;
  const alt = d => d.alt || 'Mesa de transformaciones.';
  const esFicha = d => d.caso === 'giro' || d.caso === 'espejo' || d.caso === 'dos';
  const vistaDe = d => d.vista || (d.caso === 'espejo' ? { giro: -26, inclinacion: 44 } : { giro: 0, inclinacion: d.caso === 'papel' ? 58 : 52 });
  const MF = 0.75, MP = 0.6;           // medio fósforo y casilla de papel, en unidades de la escena
  const tab = d => d.tablero || { columnas: 9, filas: 6 };
  // Centro de la escena de cada caso (para centrar lo que se ve).
  const CF = [4.2, 2.4];             // fósforos: el campo va de 0 a 10 medios fósforos en x y de 0 a 7 en y; la cámara
                                     // mira a (4,2, 2,4), cerca de la copa original (arriba)
  const CP = 4;                      // papel: hoja de 8 × 8 casillas

  // Escena → casilla (para las manijas: el juego lo usa para saber dónde quedó el dedo).
  function aCasilla(d, p) {
    if (d.caso === 'fosforos') return [p.x / MF + CF[0], p.z / MF + CF[1]];
    if (d.caso === 'papel') return [p.x / MP + CP, p.z / MP + CP];
    const t = tab(d); return [p.x + t.columnas / 2, p.z + t.filas / 2];
  }
  // Borde de una figura de casillas: los lados que no tocan otra casilla de la figura (para el contorno).
  function borde(cs) {
    const s = new Set(cs.map(c => `${c[0]},${c[1]}`)), out = [];
    for (const [c, f] of cs) {
      if (!s.has(`${c},${f - 1}`)) out.push([[c, f], [c + 1, f]]);
      if (!s.has(`${c},${f + 1}`)) out.push([[c, f + 1], [c + 1, f + 1]]);
      if (!s.has(`${c - 1},${f}`)) out.push([[c, f], [c, f + 1]]);
      if (!s.has(`${c + 1},${f}`)) out.push([[c + 1, f], [c + 1, f + 1]]);
    }
    return out;
  }

  // ---------- Respaldo plano: la mesa vista desde arriba ----------
  const COL = { i: 'var(--c-i, #07746e)', o: 'var(--c-o, #a95300)', h: 'var(--c-h, #c02a5c)' };
  function planoFicha(d) {
    const t = tab(d), k = 30, m = 14, W = t.columnas * k + 2 * m, H = t.filas * k + 2 * m, F = d.ficha;
    const X = c => n2(m + c * k), Y = f => n2(m + f * k);
    const cuad = Array.from({ length: t.columnas + 1 }, (_, i) => `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(t.filas)}"/>`).join('')
      + Array.from({ length: t.filas + 1 }, (_, i) => `<line x1="${X(0)}" y1="${Y(i)}" x2="${X(t.columnas)}" y2="${Y(i)}"/>`).join('');
    const celdas = (cs, color, op, marca) => cs.map((c, i) => `<rect x="${X(c[0]) + 1}" y="${Y(c[1]) + 1}" width="${k - 2}" height="${k - 2}" rx="3" fill="${i === 0 && marca ? COL.h : color}" fill-opacity="${op}"/>`).join('');
    const contorno = (cs, color, extra) => borde(cs).map(([a, b]) => `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${color}" stroke-width="2.6" stroke-linecap="round"${extra || ''}/>`).join('');
    let espejo = '';
    if (F.espejo) espejo = `<line x1="${X(F.espejo)}" y1="${Y(0) - 6}" x2="${X(F.espejo)}" y2="${Y(t.filas) + 6}" stroke="currentColor" stroke-width="3" stroke-opacity="0.55" data-espejo="si"/>`
      + (F.reflejo ? `<g data-reflejo="si">${celdas(F.reflejo, COL.i, 0.18, false)}${contorno(F.reflejo, COL.i, ' stroke-dasharray="4 4"')}</g>` : '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista desde arriba." class="kit-svg" font-family="inherit" data-prueba="si">`
      + `<rect x="${m - 6}" y="${m - 6}" width="${t.columnas * k + 12}" height="${t.filas * k + 12}" rx="8" fill="currentColor" fill-opacity="0.06"/>`
      + `<g stroke="currentColor" stroke-opacity="0.18" stroke-width="1">${cuad}</g>`
      + `<g data-huella="si">${contorno(F.original, COL.i, ' stroke-opacity="0.45" stroke-dasharray="3 4"')}</g>`
      + `<g data-meta="si">${celdas(F.meta, COL.o, 0.22, false)}<rect x="${X(F.metaMarcada[0]) + 1}" y="${Y(F.metaMarcada[1]) + 1}" width="${k - 2}" height="${k - 2}" rx="3" fill="${COL.h}" fill-opacity="0.22"/>${contorno(F.meta, COL.o)}</g>`
      + espejo
      + `<g data-ficha="si">${celdas(F.celdas, COL.i, F.pose.v ? 0.55 : 0.85, true)}${contorno(F.celdas, 'currentColor')}</g></svg>`;
  }
  function planoFosforos(d) {
    const C = d.copa, k = 26, m = 16, W = 10 * k + 2 * m, H = 7 * k + 2 * m;
    const X = x => n2(m + x * k), Y = y => n2(m + y * k);
    const palo = (s, color, op, extra) => `<line x1="${X(s[0][0])}" y1="${Y(s[0][1])}" x2="${X(s[1][0])}" y2="${Y(s[1][1])}" stroke="${color}" stroke-opacity="${op}" stroke-width="6" stroke-linecap="round"${extra || ''}/>`;
    const nueva = C.b.map((s, i) => palo(s, COL.o, C.llegan[i] ? 0.45 : 0.25, ' stroke-dasharray="7 5" data-nueva="si"')).join('');
    const vieja = C.a.map((s, i) => palo(s, C.quedan[i] ? COL.i : COL.h, 1, ` data-${C.quedan[i] ? 'queda' : 'mueve'}="si"`)).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista desde arriba." class="kit-svg" font-family="inherit" data-prueba="si">`
      + `<rect x="${m - 8}" y="${m - 8}" width="${10 * k + 16}" height="${7 * k + 16}" rx="8" fill="currentColor" fill-opacity="0.06"/>`
      + `${nueva}${vieja}<circle cx="${X(C.aceituna[0])}" cy="${Y(C.aceituna[1])}" r="7" fill="currentColor"/></svg>`;
  }
  function planoPapel(d) {
    const P = d.papel, k = 24, m = 14, W = 8 * k + 2 * m;
    const X = c => n2(m + c * k);
    const hue = new Set(P.huecos.map(c => `${c[0]},${c[1]}`));
    let celdas = '';
    for (let c = 0; c < 8; c++) for (let f = 0; f < 8; f++) if (!hue.has(`${c},${f}`)) celdas += `<rect x="${X(c)}" y="${X(f)}" width="${k}" height="${k}"/>`;
    const meta = borde(P.meta).map(([a, b]) => `<line x1="${X(a[0])}" y1="${X(a[1])}" x2="${X(b[0])}" y2="${X(b[1])}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" role="img" aria-label="${esc(alt(d))} Vista desde arriba." class="kit-svg" font-family="inherit" data-prueba="si">`
      + `<g fill="currentColor" fill-opacity="0.1" data-papel="si">${celdas}</g>`
      + `<g stroke="currentColor" stroke-opacity="0.45" stroke-dasharray="5 4"><line x1="${X(4)}" y1="${X(0)}" x2="${X(4)}" y2="${X(8)}"/><line x1="${X(0)}" y1="${X(4)}" x2="${X(8)}" y2="${X(4)}"/></g>`
      + `<g stroke="${COL.o}" stroke-width="2.6" stroke-linecap="round" data-meta="si">${meta}</g>`
      + `<g fill="${COL.h}" fill-opacity="0.35" data-muesca="si">${P.muesca.map(c => `<rect x="${X(c[0])}" y="${X(c[1])}" width="${k}" height="${k}"/>`).join('')}</g></svg>`;
  }
  function dibujar(d) {
    if (d.caso === 'fosforos') return planoFosforos(d);
    if (d.caso === 'papel') return planoPapel(d);
    return planoFicha(d);
  }

  // ---------- En vivo ----------
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sinToque = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };
  // Texturas de lienzo (sin archivos): veta de la mesa, reverso rayado de la ficha, chispa.
  const texturas = {};
  function lienzo(T, clave, w, h, pintar) {
    if (texturas[clave]) return texturas[clave];
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    pintar(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    texturas[clave] = t; return t;
  }
  const veta = (T, oscuro) => lienzo(T, `veta${oscuro}`, 256, 256, (g, w, h) => {
    g.fillStyle = oscuro ? '#3b3140' : '#d9cbbd'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const y = (i * 37) % h, a = 0.05 + 0.05 * ((i * 7) % 5) / 5;
      g.strokeStyle = oscuro ? `rgba(0,0,0,${a * 2})` : `rgba(110,84,64,${a})`; g.lineWidth = 1 + (i % 3);
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + 4 * Math.sin(x / 40 + i)); g.stroke();
    }
  });
  const tapete = (T, oscuro) => lienzo(T, `tapete${oscuro}`, 512, 384, (g, w, h) => {
    g.fillStyle = oscuro ? '#1f2a2e' : '#40525a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = oscuro ? 'rgba(220,235,240,0.10)' : 'rgba(235,245,248,0.16)'; g.lineWidth = 1;
    for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, h); g.stroke(); }
    for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); g.stroke(); }
    g.strokeStyle = oscuro ? 'rgba(220,235,240,0.35)' : 'rgba(240,248,250,0.5)';
    for (let x = 0; x <= w; x += 16) { const l = x % 80 === 0 ? 14 : 6; g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, l); g.moveTo(x + 0.5, h); g.lineTo(x + 0.5, h - l); g.stroke(); }
  });
  const rayas = (T, color) => lienzo(T, `rayas${color}`, 64, 64, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.38)'; g.lineWidth = 7;
    for (let i = -w; i < w * 2; i += 18) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
  });
  const chispa = T => lienzo(T, 'chispa', 32, 32, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });

  // Barras finas sobre los lados de un contorno (una InstancedMesh): un contorno grueso, que se ve a 360 px.
  function contornoMalla(T, h, lados, color, o) {
    const geo = new T.BoxGeometry(1, o.alto || 0.06, o.grueso || 0.09);
    const mat = new T.MeshBasicMaterial({ color: new T.Color(color), transparent: (o.opacidad || 1) < 1, opacity: o.opacidad || 1, depthWrite: (o.opacidad || 1) >= 1 });
    const m = new T.InstancedMesh(geo, mat, Math.max(1, lados.length)), M = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3();
    lados.forEach((l, i) => {
      const [a, b] = l, dx = b[0] - a[0], dz = b[1] - a[1], largo = Math.hypot(dx, dz) + (o.grueso || 0.09);
      q.setFromAxisAngle(new T.Vector3(0, 1, 0), -Math.atan2(dz, dx));
      p.set((a[0] + b[0]) / 2, o.y || 0, (a[1] + b[1]) / 2); s.set(largo, 1, 1);
      m.setMatrixAt(i, M.compose(p, q, s));
    });
    m.count = lados.length; m.instanceMatrix.needsUpdate = true;
    return m;
  }

  // Colores del tema (los de las variables, de la cáscara).
  function paleta(h) {
    const oscuro = h.oscuro();
    return { oscuro, i: h.varCss('--c-i', '#07746e'), o: h.varCss('--c-o', '#a95300'), hh: h.varCss('--c-h', '#c02a5c'),
      tinta: h.varCss('--ink', '#2d2340'), marca: h.varCss('--brand', '#7f5ae0'),
      papel: oscuro ? '#3a3046' : '#fbf6ee', tablero: oscuro ? '#2b2335' : '#fbf6ee', linea: oscuro ? '#4c4060' : '#ded3c6' };
  }

  // La mesa de madera y el tapete de corte (el mundo de la escena).
  function escenario(T, grupo, h, c, ancho, fondo) {
    const mesa = sinToque(new T.Mesh(new T.BoxGeometry(ancho + 7, 0.5, fondo + 6), new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: veta(T, c.oscuro), shininess: h.ahorro ? 0 : 18, specular: new T.Color('#3a2a22') })));
    mesa.position.y = -0.33; grupo.add(mesa);
    const tp = sinToque(new T.Mesh(new T.BoxGeometry(ancho + 1.4, 0.08, fondo + 1.4), new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: tapete(T, c.oscuro), shininess: h.ahorro ? 0 : 6 })));
    tp.position.y = -0.04; grupo.add(tp);
  }

  // Chispas breves al calzar (Points); nada se queda en bucle.
  function chispas(T, grupo, h, vivos) {
    const n = 28, geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
    const p = sinToque(new T.Points(geo, new T.PointsMaterial({ map: chispa(T), color: new T.Color(h.varCss('--brand', '#7f5ae0')), size: 0.55, transparent: true, opacity: 0, depthWrite: false })));
    p.visible = false; p.renderOrder = 4; grupo.add(p);
    p.userData.dir = Array.from({ length: n }, (_, k) => { const a = 2 * PI * k / n + 0.4 * Math.sin(5 * k); return [Math.cos(a), 0.6 + 0.8 * ((k * 37) % 11) / 11, Math.sin(a)]; });
    vivos.chispas = p;
  }
  function lanzarChispas(vivos, centro) {
    const A = Kit.ambiente3d, p = vivos.chispas;
    if (!p || vivos.quieto || !A) return;
    const pos = p.geometry.attributes.position, dir = p.userData.dir;
    p.visible = true;
    A.transicion({ k: 0 }, { k: 1 }, A.DUR.paso, 'llegar', x => {
      dir.forEach(([dx, dy, dz], k) => { const r = 0.6 + 2.2 * x.k; pos.setXYZ(k, centro[0] + dx * r, 0.3 + dy * 2.2 * x.k - 1.4 * x.k * x.k, centro[2] + dz * r); });
      pos.needsUpdate = true; p.material.opacity = x.k < 0.2 ? x.k / 0.2 : 1 - (x.k - 0.2) / 0.8; vivos.h.pedir();
    }, () => { p.visible = false; vivos.h.pedir(); });
  }

  // ---------- Ficha (giro, espejo, dos movimientos) ----------
  const ALTO = 0.34;
  function construirFicha(T, grupo, d, h, c, vivos, manijas) {
    const t = tab(d), F = d.ficha, W = t.columnas, H = t.filas;
    escenario(T, grupo, h, c, W, H);
    // El tablero: papel cuadriculado claro, apoyado en el tapete (todo lo de las casillas va en este grupo, que tiene su
    // origen en la esquina de arriba a la izquierda del tablero).
    const base = new T.Group(); base.position.set(-W / 2, 0, -H / 2); grupo.add(base); vivos.base = base;
    const papel = sinToque(new T.Mesh(new T.BoxGeometry(W, 0.03, H), h.material(c.tablero)));
    papel.position.set(W / 2, 0.015, H / 2); base.add(papel);
    const ls = [];
    for (let i = 0; i <= W; i++) ls.push(i, 0.032, 0, i, 0.032, H);
    for (let j = 0; j <= H; j++) ls.push(0, 0.032, j, W, 0.032, j);
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(ls, 3));
    base.add(sinToque(new T.LineSegments(lg, new T.LineBasicMaterial({ color: new T.Color(c.linea) }))));
    // Huella: dónde empezó la ficha (antes), en turquesa tenue.
    base.add(sinToque(contornoMalla(T, h, borde(F.original), c.i, { y: 0.05, opacidad: 0.4, grueso: 0.07, alto: 0.02 })));
    // La meta: casillas naranjas translúcidas, su esquina carmín y un contorno naranja grueso.
    const metaG = new T.Group(); base.add(metaG); vivos.meta = metaG;
    const caja = new T.BoxGeometry(0.96, 0.04, 0.96);
    const mm = new T.InstancedMesh(caja, new T.MeshBasicMaterial({ color: new T.Color(c.o), transparent: true, opacity: 0.32, depthWrite: false }), F.meta.length);
    const M = new T.Matrix4();
    F.meta.forEach((q, i) => mm.setMatrixAt(i, M.makeTranslation(q[0] + 0.5, 0.05, q[1] + 0.5)));
    metaG.add(sinToque(mm));
    const mk = sinToque(new T.Mesh(caja, new T.MeshBasicMaterial({ color: new T.Color(c.hh), transparent: true, opacity: 0.3, depthWrite: false })));
    mk.position.set(F.metaMarcada[0] + 0.5, 0.055, F.metaMarcada[1] + 0.5); metaG.add(mk);
    metaG.add(sinToque(contornoMalla(T, h, borde(F.meta), c.o, { y: 0.07, grueso: 0.11, alto: 0.05 })));
    // El espejo de pie (caso «espejo»): una lámina de vidrio sobre la recta c = espejo, con su marco; detrás, el reflejo
    // de la ficha que da el motor, en turquesa translúcido.
    if (F.espejo) {
      const vidrio = sinToque(new T.Mesh(new T.BoxGeometry(0.06, 1.5, H + 0.4), new T.MeshPhongMaterial({ color: new T.Color(c.oscuro ? '#8fa9b4' : '#cfe3ea'), transparent: true, opacity: 0.5, shininess: h.ahorro ? 0 : 120, specular: new T.Color('#ffffff'), depthWrite: false })));
      vidrio.position.set(F.espejo, 0.75, H / 2); base.add(vidrio);
      const marco = sinToque(new T.Mesh(new T.BoxGeometry(0.16, 0.12, H + 0.6), h.material(c.oscuro ? '#6d6478' : '#8a8296')));
      marco.position.set(F.espejo, 1.52, H / 2); base.add(marco);
      const pata = sinToque(new T.Mesh(new T.BoxGeometry(0.5, 0.1, H + 0.6), h.material(c.oscuro ? '#6d6478' : '#8a8296')));
      pata.position.set(F.espejo, 0.05, H / 2); base.add(pata);
      const ref = new T.InstancedMesh(new T.BoxGeometry(0.94, ALTO, 0.94), new T.MeshBasicMaterial({ color: new T.Color(c.i), transparent: true, opacity: 0.28, depthWrite: false }), 5);
      ref.count = 0; base.add(sinToque(ref)); vivos.reflejo = ref;
    }
    // La ficha: un grupo exterior (traslación y giro) y uno interior (volteo como una carta, sobre su propio centro).
    const P = F.pieza, cx = (Math.max(...P.map(q => q[0])) + 1) / 2, cz = (Math.max(...P.map(q => q[1])) + 1) / 2;
    const ext = new T.Group(), int = new T.Group(); ext.add(int); base.add(ext);
    // El cuerpo, de un solo color; debajo, una lámina rayada (el reverso), que solo se ve cuando la ficha está volteada.
    const cuerpo = new T.InstancedMesh(new T.BoxGeometry(0.97, ALTO, 0.97), h.material(c.i), P.length - 1);
    P.slice(1).forEach((q, i) => cuerpo.setMatrixAt(i, M.makeTranslation(q[0] + 0.5 - cx, 0, q[1] + 0.5 - cz)));
    cuerpo.userData.arrastre = 'ficha'; cuerpo.userData.normal = [0, 1, 0]; cuerpo.userData.que = 'ficha';
    const lamina = new T.BoxGeometry(0.95, 0.004, 0.95);
    const reverso = sinToque(new T.InstancedMesh(lamina, new T.MeshLambertMaterial({ color: new T.Color('#ffffff'), map: rayas(T, c.i) }), P.length - 1));
    P.slice(1).forEach((q, i) => reverso.setMatrixAt(i, M.makeTranslation(q[0] + 0.5 - cx, -ALTO / 2 - 0.004, q[1] + 0.5 - cz)));
    const marcada = new T.Mesh(new T.BoxGeometry(0.97, ALTO + 0.002, 0.97), h.material(c.hh));
    marcada.position.set(P[0][0] + 0.5 - cx, 0, P[0][1] + 0.5 - cz);
    marcada.userData.arrastre = 'ficha'; marcada.userData.normal = [0, 1, 0]; marcada.userData.que = 'esquina';
    const revM = sinToque(new T.Mesh(lamina, new T.MeshLambertMaterial({ color: new T.Color('#ffffff'), map: rayas(T, c.hh) })));
    revM.position.set(P[0][0] + 0.5 - cx, -ALTO / 2 - 0.005, P[0][1] + 0.5 - cz);
    int.add(reverso); int.add(revM);
    int.add(cuerpo); int.add(marcada);
    // Contorno de la ficha, arriba y abajo (con la tinta del tema), para que se lea como una sola pieza.
    const ladosP = borde(P).map(l => l.map(q => [q[0] - cx, q[1] - cz]));
    int.add(sinToque(contornoMalla(T, h, ladosP, c.tinta, { y: ALTO / 2 + 0.006, grueso: 0.05, alto: 0.012 })));
    int.add(sinToque(contornoMalla(T, h, ladosP, c.tinta, { y: -ALTO / 2 - 0.006, grueso: 0.05, alto: 0.012 })));
    manijas.push(cuerpo, marcada);
    vivos.ext = ext; vivos.int = int; vivos.centro = [cx, cz];
    // El arco del giro: carmín, alrededor de la ficha, tanto como lo que giró (la huella del giro).
    const arco = sinToque(new T.Mesh(new T.TorusGeometry(1, 0.045, 6, 40, 0.01), new T.MeshBasicMaterial({ color: new T.Color(c.hh) })));
    arco.rotation.order = 'YXZ'; arco.rotation.set(PI / 2, PI / 2, 0); arco.visible = false; base.add(arco); vivos.arco = arco;
    const punta = sinToque(new T.Mesh(new T.ConeGeometry(0.13, 0.3, 10), new T.MeshBasicMaterial({ color: new T.Color(c.hh) })));
    punta.visible = false; base.add(punta); vivos.punta = punta;
    chispas(T, base, h, vivos);
    // Rótulos: la ficha, la meta y el giro (textos de quien llama), del color de su papel.
    const r = d.rotulos || {};
    const mc = F.meta.reduce((a, q) => [a[0] + q[0] / F.meta.length, a[1] + q[1] / F.meta.length], [0.5, 0.5]);
    if (r.meta) vivos.etqMeta = h.etiqueta(new T.Vector3(mc[0] - W / 2, 0.3, Math.max(...F.meta.map(q => q[1])) + 1.25 - H / 2), r.meta, { color: 'c-o' });
    vivos.etqFicha = h.etiqueta(new T.Vector3(0, 0, 0), r.ficha || 'tu ficha', { color: 'c-i' });
    vivos.etqGiro = h.etiqueta(new T.Vector3(0, 0, 0), '', { color: 'c-h' });
    if (F.espejo) h.etiqueta(new T.Vector3(F.espejo - W / 2, 1.75, -H / 2 - 0.1), 'espejo', {});
    vivos.x = { tx: 0, tz: 0, gy: 0, fz: 0, alza: 0 };
    ponerFicha(T, vivos, d, true);
  }
  // Pose de la ficha (motor) → lo que se ve: centro, giro (en radianes, sentido de three.js) y volteo.
  function metaFicha(d, x) {
    const ps = d.ficha.pose, [cx, cz] = x || [0, 0];
    // El centro de la original pasa por F (espejo) y R (giros) y se traslada: como cada casilla (pose del motor).
    let q = [cx, cz]; if (ps.v) q = [-q[0], q[1]];
    for (let k = 0; k < Math.round(ps.g / 90) % 4; k++) q = [-q[1], q[0]];
    return { tx: q[0] + ps.t[0], tz: q[1] + ps.t[1], gy: -ps.g * PI / 180, fz: ps.v ? PI : 0 };
  }
  const masCerca = (de, a) => a + 2 * PI * Math.round((de - a) / (2 * PI));
  function pintarFicha(vivos) {
    const x = vivos.x, ext = vivos.ext, int = vivos.int, d = vivos.d, F = d.ficha, t = tab(d);
    ext.position.set(x.tx, ALTO / 2 + 0.035 + x.alza, x.tz); ext.rotation.set(0, x.gy, 0);
    int.rotation.set(0, 0, x.fz);
    const h = vivos.h, T = vivos.T;
    h.moverEtiqueta(vivos.etqFicha, new T.Vector3(x.tx - 2.6 - t.columnas / 2, 0.5 + x.alza, x.tz - t.filas / 2), (d.rotulos && d.rotulos.ficha) || 'tu ficha');
    // El arco del giro, alrededor del centro de la ficha.
    const g = Math.abs(F.pose.g);
    if (g > 0 && d.caso !== 'espejo') {
      const r = 1.75, a = g * PI / 180;
      vivos.arco.geometry.dispose(); vivos.arco.geometry = new T.TorusGeometry(r, 0.045, 6, 40, a);
      vivos.arco.position.set(x.tx, 0.08, x.tz); vivos.arco.visible = true;
      // El arco arranca arriba de la ficha (hacia el fondo de la mesa) y avanza en sentido horario visto desde arriba.
      const fin = [x.tx + r * Math.sin(a), x.tz - r * Math.cos(a)];
      vivos.punta.position.set(fin[0], 0.08, fin[1]);
      vivos.punta.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(a), 0, Math.sin(a)));
      vivos.punta.visible = true;
      const med = [x.tx + (r + 0.55) * Math.sin(a / 2), x.tz - (r + 0.55) * Math.cos(a / 2)];
      h.moverEtiqueta(vivos.etqGiro, new T.Vector3(med[0] - t.columnas / 2, 0.2, med[1] - t.filas / 2), `${g}°`);
      vivos.etqGiro.style.visibility = '';
    } else { vivos.arco.visible = false; vivos.punta.visible = false; vivos.etqGiro.style.visibility = 'hidden'; }
    // El reflejo en el espejo (del motor): en su lugar, sin animar.
    if (vivos.reflejo) {
      const M = new T.Matrix4(), rf = F.reflejo || [];
      rf.forEach((q, i) => vivos.reflejo.setMatrixAt(i, M.makeTranslation(q[0] + 0.5, ALTO / 2 + 0.04, q[1] + 0.5)));
      vivos.reflejo.count = rf.length; vivos.reflejo.instanceMatrix.needsUpdate = true;
    }
  }
  function ponerFicha(T, vivos, d, primera) {
    const antes = vivos.d && vivos.d.ficha.pose;
    vivos.d = d;
    const meta = metaFicha(d, vivos.centro), x = vivos.x;
    meta.gy = masCerca(x.gy, meta.gy);
    const A = Kit.ambiente3d, voltea = antes && antes.v !== d.ficha.pose.v;
    if (vivos.anim) vivos.anim.parar();
    if (primera || vivos.quieto || !A || vivos.est.arrastra) {
      Object.assign(x, meta, { alza: 0 }); pintarFicha(vivos); vivos.h.pedir();
    } else {
      // Gira, se voltea (se alza mientras pasa de cara) y se desliza: «trasladar», un recorrido corto.
      const de = { tx: x.tx, tz: x.tz, gy: x.gy, fz: x.fz }, dur = voltea ? A.DUR.paso * 0.8 : A.DUR.largo;
      vivos.anim = A.transicion({ k: 0 }, { k: 1 }, dur, 'trasladar', v => {
        const k = v.k;
        for (const c in de) x[c] = de[c] + (meta[c] - de[c]) * k;
        x.alza = voltea ? 1.1 * Math.sin(PI * k) : 0.25 * Math.sin(PI * k);
        pintarFicha(vivos); vivos.h.pedir();
      }, () => { x.alza = 0; pintarFicha(vivos); vivos.h.pedir(); });
    }
    // Calza: la ficha late, la meta destella y salen chispas (una vez por encuentro).
    if (d.ficha.calza && !vivos.calzaba && !primera) {
      setTimeout(() => { if (vivos.soltado) return; if (A && !vivos.quieto) A.pulso(vivos.ext); lanzarChispas(vivos, [x.tx, 0, x.tz]); }, vivos.quieto ? 0 : A ? A.DUR.largo : 0);
    }
    vivos.calzaba = d.ficha.calza;
  }

  // ---------- Fósforos: la copa ----------
  const aEsc = (p, y) => [(p[0] - CF[0]) * MF, y || 0, (p[1] - CF[1]) * MF];
  function fosforo(T, h, color, oscuro) {
    const g = new T.Group();
    const palo = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 2 * MF - 0.2, Math.max(8, h.SEG / 2)), h.material(color));
    palo.rotation.z = PI / 2; g.add(palo);
    const cabeza = new T.Mesh(new T.SphereGeometry(0.15, Math.max(8, h.SEG / 2), 8), h.material(oscuro ? '#d8cfe0' : '#3b2f45'));
    cabeza.scale.set(1.35, 1, 1); cabeza.position.x = MF - 0.1; g.add(cabeza);
    return g;
  }
  function ubicarFosforo(g, s, y) {
    const a = aEsc(s[0]), b = aEsc(s[1]);
    g.position.set((a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2);
    g.rotation.set(0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0);
  }
  function construirFosforos(T, grupo, d, h, c, vivos, manijas) {
    escenario(T, grupo, h, c, 10 * MF + 0.4, 7 * MF + 0.4);
    // Un papel cuadriculado claro bajo los fósforos (medio fósforo por cuadro): ahí se leen los palitos y sus colores.
    const pw = 10 * MF + 0.4, pd = 7 * MF + 0.4;
    const hoja = sinToque(new T.Mesh(new T.BoxGeometry(pw, 0.03, pd), h.material(c.tablero))); hoja.position.set((5 - CF[0]) * MF, 0.015, (3.5 - CF[1]) * MF); grupo.add(hoja);
    const ls = [];
    for (let i = 0; i <= 10; i++) ls.push((i - CF[0]) * MF, 0.032, -CF[1] * MF, (i - CF[0]) * MF, 0.032, (7 - CF[1]) * MF);
    for (let j = 0; j <= 7; j++) ls.push(-CF[0] * MF, 0.032, (j - CF[1]) * MF, (10 - CF[0]) * MF, 0.032, (j - CF[1]) * MF);
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(ls, 3));
    grupo.add(sinToque(new T.LineSegments(lg, new T.LineBasicMaterial({ color: new T.Color(c.linea) }))));
    const C = d.copa;
    // La copa nueva (meta móvil): palitos naranjas translúcidos, que se arrastran.
    vivos.nueva = C.b.map(() => {
      const g = new T.Group(), m = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 2 * MF - 0.06, 8), new T.MeshBasicMaterial({ color: new T.Color(c.o), transparent: true, opacity: 0.55, depthWrite: false }));
      m.rotation.z = PI / 2; g.add(m);
      const toque = new T.Mesh(new T.BoxGeometry(2 * MF, 0.3, 0.5), new T.MeshBasicMaterial({ visible: false }));
      g.add(toque); toque.userData.arrastre = 'copa'; toque.userData.normal = [0, 1, 0]; manijas.push(toque);
      grupo.add(g); return g;
    });
    // La copa de fósforos (la original): turquesa lo que se queda, carmín lo que hay que mover (alzado).
    vivos.vieja = C.a.map((s, i) => { const g = fosforo(T, h, C.quedan[i] ? c.i : c.hh, c.oscuro); grupo.add(g); return g; });
    vivos.colores = C.a.map((s, i) => C.quedan[i]);
    // La aceituna (botija): oscura, dentro de la copa original.
    const ac = sinToque(new T.Mesh(new T.SphereGeometry(0.24, h.SEG, 12), h.material(c.oscuro ? '#cfc2dc' : '#3b2a45')));
    ac.scale.set(1, 0.85, 1.25); ac.position.set(...aEsc(C.aceituna, 0.17)); grupo.add(ac); vivos.aceituna = ac;
    // Una caja de fósforos al costado (marco, neutra).
    const cajita = sinToque(new T.Mesh(new T.BoxGeometry(1.3, 0.35, 0.85), h.material(c.oscuro ? '#5a5066' : '#e9e1d6')));
    cajita.position.set(-5.2, 0.175, 2.9); cajita.rotation.y = 0.35; grupo.add(cajita);
    const lija = sinToque(new T.Mesh(new T.BoxGeometry(1.31, 0.12, 0.86), h.material(c.oscuro ? '#2d2535' : '#6b5a52')));
    lija.position.set(-5.2, 0.2, 2.9); lija.rotation.y = 0.35; lija.scale.set(1, 1, 1); grupo.add(lija);
    chispas(T, grupo, h, vivos);
    vivos.etqQueda = h.etiqueta(new T.Vector3(0, 0, 0), 'se quedan', { color: 'c-i' });
    vivos.etqMueve = h.etiqueta(new T.Vector3(0, 0, 0), 'se mueven', { color: 'c-h' });
    vivos.etqNueva = h.etiqueta(new T.Vector3(0, 0, 0), 'copa nueva', { color: 'c-o' });
    vivos.x = null;
    ponerFosforos(T, vivos, d, true);
  }
  const centroDe = ss => { const ps = ss.flat(); return [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length]; };
  function pintarFosforos(vivos) {
    const T = vivos.T, h = vivos.h, C = vivos.d.copa, x = vivos.x;
    // La copa nueva: solo los lugares a los que hay que llevar un fósforo (los demás ya los ocupa uno que se queda).
    C.b.forEach((s, i) => { ubicarFosforo(vivos.nueva[i], s.map(p => [p[0] + x.dx, p[1] + x.dy]), 0.09); vivos.nueva[i].visible = C.llegan[i] || x.dx !== 0 || x.dy !== 0; });
    // Los que se mueven vuelan a su lugar nuevo cuando la copa queda al revés con 2 (x.vuela de 0 a 1).
    const destinos = C.b.filter((s, i) => C.llegan[i]);
    let k = 0;
    C.a.forEach((s, i) => {
      const g = vivos.vieja[i];
      if (C.quedan[i]) { ubicarFosforo(g, s, 0.07); return; }
      const dst = destinos[k++], al = x.alza;
      if (dst && x.vuela > 0) {
        const a0 = aEsc(centroDe([s])), a1 = aEsc(centroDe([dst])), v = x.vuela;
        ubicarFosforo(g, v < 0.5 ? s : dst, 0.07);
        g.position.set(a0[0] + (a1[0] - a0[0]) * v, 0.07 + al + 0.9 * Math.sin(PI * v), a0[2] + (a1[2] - a0[2]) * v);
      } else { ubicarFosforo(g, s, 0.07 + al); g.rotation.x = 0.18 * (al / 0.35); }
    });
    const q = C.a.filter((s, i) => C.quedan[i]), m = C.a.filter((s, i) => !C.quedan[i]);
    // Rótulos al costado de lo que nombran (no encima de la aceituna): los que se quedan a la izquierda, los que se
    // mueven a la derecha.
    const lado = (ss, izq) => { const xs = ss.flat().map(p => p[0]), ys = ss.flat().map(p => p[1]);
      const p = aEsc([izq ? Math.min(...xs) - 1.6 : Math.max(...xs) + 1.6, (Math.min(...ys) + Math.max(...ys)) / 2]); return new T.Vector3(p[0], 0.3, p[2]); };
    if (q.length) { h.moverEtiqueta(vivos.etqQueda, lado(q, true)); vivos.etqQueda.style.visibility = ''; } else vivos.etqQueda.style.visibility = 'hidden';
    if (m.length && !x.vuela) { h.moverEtiqueta(vivos.etqMueve, lado(m, false)); vivos.etqMueve.style.visibility = ''; } else vivos.etqMueve.style.visibility = 'hidden';
    const bb = C.b.map(s => s.map(p => [p[0] + x.dx, p[1] + x.dy]));
    const pn = aEsc([centroDe(bb)[0], Math.max(...bb.flat().map(p => p[1])) + 0.9]);
    h.moverEtiqueta(vivos.etqNueva, new T.Vector3(pn[0], 0.2, pn[2]));
  }
  function ponerFosforos(T, vivos, d, primera) {
    const A = Kit.ambiente3d, antes = vivos.d && vivos.d.copa;
    // Si cambió qué palitos se quedan, se rearma el color (la forma no cambia).
    const C = d.copa;
    C.a.forEach((s, i) => {
      if (vivos.colores[i] === C.quedan[i]) return;
      vivos.colores[i] = C.quedan[i];
      vivos.vieja[i].children[0].material.color.set(C.quedan[i] ? vivos.c.i : vivos.c.hh);
    });
    // La copa nueva se desliza de su lugar anterior al nuevo: lo que hay que comparar se ve en movimiento.
    const desp = antes ? [antes.b[0][0][0] - C.b[0][0][0], antes.b[0][0][1] - C.b[0][0][1]] : [0, 0];
    const mismaForma = antes && JSON.stringify(antes.b.map(s => [s[0][0] - antes.b[0][0][0], s[0][1] - antes.b[0][0][1], s[1][0] - antes.b[0][0][0], s[1][1] - antes.b[0][0][1]]))
      === JSON.stringify(C.b.map(s => [s[0][0] - C.b[0][0][0], s[0][1] - C.b[0][0][1], s[1][0] - C.b[0][0][0], s[1][1] - C.b[0][0][1]]));
    vivos.d = d;
    const resuelta = C.alReves && C.mover === 2 && C.fuera;
    vivos.x = { dx: mismaForma ? desp[0] : 0, dy: mismaForma ? desp[1] : 0, alza: 0.35, vuela: 0 };
    if (vivos.anim) vivos.anim.parar();
    const x = vivos.x;
    if (primera || vivos.quieto || !A || vivos.est.arrastra) { x.dx = 0; x.dy = 0; x.vuela = resuelta && !primera ? 1 : 0; pintarFosforos(vivos); vivos.h.pedir(); }
    else {
      vivos.anim = A.transicion({ dx: x.dx, dy: x.dy }, { dx: 0, dy: 0 }, A.DUR.medio, 'trasladar', v => { x.dx = v.dx; x.dy = v.dy; pintarFosforos(vivos); vivos.h.pedir(); }, () => {
        if (!resuelta || vivos.soltado) return;
        // Resuelta: los dos fósforos vuelan a su lugar nuevo, se asientan y salen chispas.
        vivos.anim = A.transicion({ v: 0 }, { v: 1 }, A.DUR.paso, 'trasladar', v => { x.vuela = v.v; x.alza = 0.35 * (1 - v.v); pintarFosforos(vivos); vivos.h.pedir(); },
          () => { const p = aEsc(centroDe(C.b)); lanzarChispas(vivos, p); });
      });
    }
  }

  // ---------- Papel doblado ----------
  function construirPapel(T, grupo, d, h, c, vivos) {
    escenario(T, grupo, h, c, 6.2, 5.6);
    const base = new T.Group(); base.position.set(-CP * MP, 0.02, -CP * MP); grupo.add(base); vivos.base = base;
    // Cuatro cuartos de hoja: arriba-izquierda fijo; abajo-izquierda gira sobre el doblez horizontal; la mitad derecha
    // (con su cuarto de abajo) gira sobre el doblez vertical. Cada cuarto, 16 casillas (InstancedMesh, sin los huecos).
    const E = 0.012, geo = new T.BoxGeometry(MP, E, MP);
    const mat = new T.MeshPhongMaterial({ color: new T.Color(c.papel), shininess: h.ahorro ? 0 : 10, side: T.DoubleSide });
    const cuarto = () => new T.InstancedMesh(geo, mat, 16);
    const TL = cuarto(), BL = cuarto(), TR = cuarto(), BR = cuarto();
    const pBL = new T.Group(), pR = new T.Group(), pBR = new T.Group();
    pBL.position.set(0, 0.008, CP * MP); pR.position.set(CP * MP, 0.016, 0); pBR.position.set(0, 0.008, CP * MP);
    base.add(TL); base.add(pBL); pBL.add(BL); base.add(pR); pR.add(TR); pR.add(pBR); pBR.add(BR);
    vivos.cuartos = { TL, BL, TR, BR }; vivos.pivotes = { pBL, pR, pBR };
    [TL, BL, TR, BR].forEach(m => sinToque(m));
    // Pliegues marcados en la hoja abierta (líneas de tinta tenue) y la meta (contorno naranja, sobre la hoja abierta).
    const pl = new T.BufferGeometry();
    pl.setAttribute('position', new T.Float32BufferAttribute([CP * MP, 0.03, 0, CP * MP, 0.03, 2 * CP * MP, 0, 0.03, CP * MP, 2 * CP * MP, 0.03, CP * MP], 3));
    const pliegues = sinToque(new T.LineSegments(pl, new T.LineBasicMaterial({ color: new T.Color(c.linea) })));
    base.add(pliegues); vivos.pliegues = pliegues;
    const metaG = new T.Group(); metaG.scale.set(MP, 1, MP); base.add(metaG); vivos.meta = metaG;
    metaG.add(sinToque(contornoMalla(T, h, borde(d.papel.meta), c.o, { y: 0.05, grueso: 0.16, alto: 0.04 })));
    // El corte: la muesca marcada en carmín sobre el bloque doblado.
    vivos.corteG = new T.Group(); vivos.corteG.scale.set(MP, 1, MP); base.add(vivos.corteG);
    // Una tijera (marco, neutra) junto al bloque: dos hojas y dos anillos.
    const tij = new T.Group(); tij.position.set(-CP * MP - 1.3, 0.05, 1.9); tij.rotation.y = 2.2; grupo.add(tij);
    const metal = h.material(c.oscuro ? '#9a94a6' : '#b9b3c2'), mango = h.material(c.oscuro ? '#5b5168' : '#5d556b');
    for (const s of [-1, 1]) {
      const hoja = sinToque(new T.Mesh(new T.BoxGeometry(1.5, 0.04, 0.16), metal)); hoja.position.set(0.75, 0.03 * (s + 1), 0); hoja.rotation.y = s * 0.13; tij.add(hoja);
      const anillo = sinToque(new T.Mesh(new T.TorusGeometry(0.22, 0.06, 6, 16), mango)); anillo.rotation.x = PI / 2; anillo.position.set(-0.25, 0.03 * (s + 1), s * 0.26); tij.add(anillo);
    }
    vivos.huecosG = new T.Group(); vivos.huecosG.scale.set(MP, 1, MP); base.add(vivos.huecosG);
    vivos.etqMeta = h.etiqueta(new T.Vector3(0, 0.1, CP * MP + 0.5), 'meta', { color: 'c-o' });
    vivos.etqCorte = h.etiqueta(new T.Vector3(0, 0, 0), 'corte', { color: 'c-h' });
    vivos.x = { k: 1 };
    ponerPapel(T, vivos, d, true);
  }
  function pintarPapel(vivos) {
    const T = vivos.T, h = vivos.h, P = vivos.d.papel, k = vivos.x.k, p = vivos.pivotes;
    // k = 0: doblado (la mitad derecha encima, y la de abajo debajo de ella); k = 1: abierto. Se abre primero la mitad
    // derecha (k de 0 a 0,5) y después la de abajo (k de 0,5 a 1).
    const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);
    p.pR.rotation.z = PI * (1 - a);
    p.pBL.rotation.x = -PI * (1 - b); p.pBR.rotation.x = -PI * (1 - b);
    const abierto = k > 0.98;
    vivos.meta.visible = abierto; vivos.pliegues.visible = abierto;
    vivos.etqMeta.style.visibility = abierto ? '' : 'hidden';
    vivos.corteG.visible = k < 0.02; vivos.huecosG.visible = abierto;
    const mc = P.muesca.reduce((s, q) => [s[0] + q[0] / P.muesca.length, s[1] + q[1] / P.muesca.length], [0.5, 0.5]);
    h.moverEtiqueta(vivos.etqCorte, new T.Vector3((mc[0] - CP) * MP, 0.5, (mc[1] - CP) * MP - 0.55));
    vivos.etqCorte.style.visibility = k < 0.02 ? '' : 'hidden';
  }
  function ponerPapel(T, vivos, d, primera) {
    const P = d.papel, C = vivos.cuartos, M = new T.Matrix4(), hue = new Set(P.huecos.map(q => `${q[0]},${q[1]}`));
    const llenar = (m, c0, f0, toLocal) => {
      let n = 0;
      for (let c = c0; c < c0 + 4; c++) for (let f = f0; f < f0 + 4; f++) {
        if (hue.has(`${c},${f}`)) continue;
        const [x, z] = toLocal(c, f); m.setMatrixAt(n++, M.makeTranslation(x, 0, z));
      }
      m.count = n; m.instanceMatrix.needsUpdate = true;
    };
    const cen = q => (q + 0.5) * MP;
    llenar(C.TL, 0, 0, (c, f) => [cen(c), cen(f)]);
    llenar(C.BL, 0, 4, (c, f) => [cen(c), cen(f - 4)]);
    llenar(C.TR, 4, 0, (c, f) => [cen(c - 4), cen(f)]);
    llenar(C.BR, 4, 4, (c, f) => [cen(c - 4), cen(f - 4)]);
    // Contorno del corte sobre el bloque doblado.
    const g = vivos.corteG; while (g.children.length) { const o = g.children.pop(); o.geometry.dispose(); o.material.dispose(); }
    g.add(sinToque(contornoMalla(T, vivos.h, borde(P.muesca), vivos.c.hh, { y: 0.09, grueso: 0.12, alto: 0.04 })));
    // Ya abierta, cada hueco con su borde carmín: lo cortado, repetido en los cuatro cuartos.
    const hg = vivos.huecosG; while (hg.children.length) { const o = hg.children.pop(); o.geometry.dispose(); o.material.dispose(); }
    hg.add(sinToque(contornoMalla(T, vivos.h, borde(P.huecos), vivos.c.hh, { y: 0.03, grueso: 0.1, alto: 0.03 })));
    vivos.d = d;
    const A = Kit.ambiente3d, x = vivos.x;
    if (vivos.anim) vivos.anim.parar();
    if (vivos.quieto || !A || vivos.est.arrastra) { x.k = 1; pintarPapel(vivos); vivos.h.pedir(); return; }
    // Cada corte nuevo: el bloque doblado con su muesca, una pausa para verla y luego se abre, primero la mitad derecha y
    // después la de abajo: cada hueco aparece como el reflejo del corte sobre un doblez.
    x.k = 0; pintarPapel(vivos); vivos.h.pedir();
    let espera = setTimeout(() => {
      if (vivos.soltado) return;
      vivos.anim = A.transicion({ k: 0 }, { k: 1 }, 2 * A.DUR.paso, a => (a < 0.5 ? A.curvas.trasladar(a * 2) / 2 : 0.5 + A.curvas.trasladar(a * 2 - 1) / 2), v => { x.k = v.k; pintarPapel(vivos); vivos.h.pedir(); },
        () => { if (P.calza && !vivos.soltado) { A.pulso(vivos.meta); lanzarChispas(vivos, [0, 0, 0]); } });
    }, primera ? 700 : 500);
    vivos.anim = { parar() { clearTimeout(espera); } };
  }

  // ---------- SPEC ----------
  const forma = d => JSON.stringify([d.caso, esFicha(d) ? d.ficha.pieza : 0]);
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    ambiente: 'mesa',
    clave: d => d.caso,
    distancia: d => (d.caso === 'fosforos' ? 9.4 : d.caso === 'papel' ? 10.4 : 16.5), distMin: 4, distMax: 22,
    forma,
    construir(T, grupo, d, e, h) {
      const c = paleta(h), est = this.est || {}, manijas = [];
      const vivos = { T, h, c, est, quieto: !!h.ahorro || sinMovimiento() || typeof requestAnimationFrame !== 'function' };
      grupo.userData.vivos = vivos; est.grupo = grupo;
      if (d.caso === 'fosforos') construirFosforos(T, grupo, d, h, c, vivos, manijas);
      else if (d.caso === 'papel') construirPapel(T, grupo, d, h, c, vivos);
      else construirFicha(T, grupo, d, h, c, vivos, manijas);
      return { tocables: manijas, manijas, aria: alt(d) };
    },
    tocar: o => (o && o.userData.que === 'esquina' ? 'La esquina roja dice cómo quedó la ficha: síguela al girar y al voltear.' : ''),
    mover(T, grupo, d, e, h) {
      const vivos = grupo.userData.vivos;
      if (!vivos) return false;
      vivos.h = h;
      if (d.caso === 'fosforos') ponerFosforos(T, vivos, d, false);
      else if (d.caso === 'papel') ponerPapel(T, vivos, d, false);
      else ponerFicha(T, vivos, d, false);
      return true;
    },
  };

  // Cada montaje lleva su estado: si el dedo arrastra (entonces la ficha sigue sin transición).
  function montar(el, op) {
    const est = { arrastra: false };
    const spec = Object.create(SPEC); spec.est = est;
    const enArrastre = ev => { const dd = ev.detail || {}; if (dd.punto) est.arrastra = true; if (dd.fin) est.arrastra = false; };
    el.addEventListener('kit3d:arrastra', enArrastre);
    const m = Kit.vivo3d.montar(el, spec, op), soltar = m.soltar;
    m.soltar = function () { el.removeEventListener('kit3d:arrastra', enArrastre); const v = est.grupo && est.grupo.userData.vivos; if (v) { v.soltado = true; if (v.anim) v.anim.parar(); } return soltar.apply(this, arguments); };
    return m;
  }

  return { id: 'rm-fichas-3d', dibujar, alt, montar, forma, aCasilla, borde };
});
