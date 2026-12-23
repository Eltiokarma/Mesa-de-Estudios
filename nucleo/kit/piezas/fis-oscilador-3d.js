/*
 * Pieza «fis-oscilador-3d» (Mesa 3.0, 17 dic 2026): seis osciladores en un banco de laboratorio, que se giran con el dedo
 * y se mueven solos. Es la figura de la mesa «Seis osciladores en el laboratorio» de fisica.oscilaciones.
 *
 * Afirmación de la figura: el período, la posición en cada instante, las vueltas del cronómetro y el estiramiento del
 * resorte colgado los calcula nucleo/osciladores3d.js con el motor del MAS (plantillas/mas/motor.js); la pieza no sabe
 * física: dibuja lo que le pasan (regla 1). Las longitudes van a una escala fija por caso (metros → unidades de la
 * escena), la misma en los dos osciladores que se comparan: no se exagera ninguna medida. Girar no cambia nada.
 *
 * datos = escena de Osciladores3D.escena(valores) (caso, g, nombreLugar, osc: [{ id, tipo, rotulo, T, x, … }]) más alt.
 * estado = {} (no se usa).
 *
 * Escenario (atmósfera de la Mesa 1.0, docs/3d.md §7): pared de azulejos de laboratorio, banco de madera con veta, riel
 * de aluminio, soporte universal, resortes de acero con brillo, pesas de hierro, bolita cromada, pantalla blanca para la
 * sombra y un cronómetro por oscilador. Texturas de lienzo, sin archivos.
 *
 * Colores (regla 4, los de la unidad): A y x turquesa (c-i); T violeta (c-f): el cronómetro se llena en violeta y su
 * rótulo dice T; L y δ verde (c-d). Lo demás en tonos de la cáscara (madera, acero, crema, ciruela), nunca un color de
 * variable. La masa se ve en el tamaño de la pesa (hierro: el volumen crece con la masa), no en su color.
 *
 * Vida (tercera vuelta de la Mesa 1.0): cada vez que un oscilador completa una oscilación, su cronómetro destella y
 * late: «una vuelta del cronómetro es un período». Con movimiento reducido o en modo ahorro, no destella ni late.
 * Animación (docs/3d.md §6): forma(datos) depende del caso; mover corre pesas, resortes, hilos, la clavija, la sombra,
 * los cronómetros y los rótulos, sin rearmar la escena.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) { require('../vivo3d.js'); require('../trazo.js'); }
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const f = (x, d = 2) => Kit.formatear(x, d);
  const lista = x => (Array.isArray(x) ? x : []);
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Medidas de la escena (unidades de three.js) ----------
  // Cara de arriba del banco: depende del caso, para que lo que oscila quede en el centro del cuadro (fijarYB).
  const YBS = { acostado: -0.3, serie: -0.35, paralelo: -0.35, sombra: -0.6, colgado: -1.85, pendulo: -1.75 };
  let YB = -1.45;
  const fijarYB = d => { YB = YBS[d.caso] !== undefined ? YBS[d.caso] : -1.45; };
  // Escala de cada caso (unidades por metro) y largo natural de cada resorte (m). La misma en los dos de una comparación.
  const ESC = { acostado: 6, serie: 6, paralelo: 6, sombra: 6, colgado: 2.4, pendulo: 1.55 };
  const L0 = { h: 0.2, v: 0.25 };
  const REPISA = 1.0;                        // altura de la repisa del riel de comparación
  const X0S = { acostado: -1.6, serie: -2.3, paralelo: -1.45 };   // tope fijo de los rieles
  const VISTAS = { acostado: { giro: -14, inclinacion: 16 }, serie: { giro: -10, inclinacion: 30 }, paralelo: { giro: -10, inclinacion: 30 },
    colgado: { giro: -20, inclinacion: 8 }, pendulo: { giro: -16, inclinacion: 8 }, sombra: { giro: -8, inclinacion: 26 } };
  const DIST = { acostado: 5.6, serie: 8.2, paralelo: 6.8, colgado: 7.6, pendulo: 8.2, sombra: 6.6 };
  const vistaDe = d => d.vista || VISTAS[d.caso] || VISTAS.acostado;
  // Lado de la pesa: hierro, el volumen crece con la masa (0,5 kg → 0,4 unidades).
  const lado = m => 0.4 * Math.cbrt(m / 0.5);
  const radioBola = m => 0.18 * Math.cbrt(m / 0.5);
  // El péndulo lleva milésimas: así se ve que Juliaca y Lima difieren apenas (como en la lectura de la mesa).
  const tTxt = (T, fino) => `T = ${f(T, fino ? 3 : 2)} s`;
  const cm = x => `${f(x * 100, 1)} cm`;
  // «≈»: la g de Lima y de Juliaca es una estimación (nucleo/osciladores3d.js), no una medición.
  const gTxt = d => `${d.nombreLugar}: g ≈ ${f(d.g, 3)} m/s²`;

  // Dónde va cada oscilador (fila del riel, péndulo o soporte) según el caso y su lugar en la lista.
  function lugarDe(d, k) {
    const c = d.caso, o = d.osc[k];
    if (c === 'serie' || c === 'paralelo') return k === 0 ? { z: 0.35 } : { z: -0.8, dy: REPISA };
    if (c === 'acostado') return { z: 0.05 };
    if (c === 'sombra') return { z: 0.95 };
    if (c === 'pendulo') return { x: d.osc.length > 1 ? (k === 0 ? -0.75 : 1.05) : 0.1 };
    return { x: 0.15 };                      // colgado
    // (o no se usa: el lugar depende solo del caso y del orden)
  }
  // Posición de equilibrio del centro de la pesa en un riel (x de la escena).
  function xEq(d, k) {
    const o = d.osc[k], S = ESC[d.caso], n = o.tipo === 'serie' ? 2 : 1;
    if (d.caso === 'sombra') return 0;
    return X0S[d.caso] + 0.1 + n * L0.h * S + lado(o.m) / 2;
  }

  // Fin de los rieles (el mismo para las dos filas): pasa el extremo +A de la pesa más adelantada.
  const finDe = d => Math.max(...d.osc.map((o, k) => (o.tipo === 'pendulo' || o.tipo === 'colgado' ? 0 : xEq(d, k) + o.A * ESC[d.caso] + lado(o.m) / 2 + 0.25)));

  // ---------- Texto alternativo ----------
  function alt(d) {
    if (d.alt) return d.alt;
    const o = d.osc[0], r = d.osc[1];
    const comp = r ? `; al lado, ${o.tipo === 'pendulo' ? `en ${r.rotulo}` : 'con un resorte solo'}: ${tTxt(r.T, o.tipo === 'pendulo')}` : '';
    if (d.caso === 'pendulo') return `Péndulo de ${f(o.L)} m en ${o.rotulo}: ${tTxt(o.T, true)}${comp}.`;
    if (d.caso === 'colgado') return `Pesa de ${f(o.m)} kg colgada de un resorte de ${f(o.k, 0)} N/m en ${d.nombreLugar}: se estira ${cm(o.deq)} y oscila con ${tTxt(o.T)}.`;
    if (d.caso === 'sombra') return `Una clavija gira en un círculo de radio ${cm(o.A)}; su sombra va y viene igual que un bloque con resorte: ${tTxt(o.T)}.`;
    return `${o.rotulo}: bloque de ${f(o.m)} kg, resorte de ${f(o.keq || o.k, 0)} N/m, ${tTxt(o.T)}${comp}.`;
  }

  // ---------- Respaldo plano: vista de frente ----------
  function plano(d) {
    fijarYB(d);
    const W = 340, H = 260, c = d.caso, S = ESC[c], E = 52;
    const X = x => W / 2 + x * E, Y = y => H / 2 - (y - (c === 'colgado' || c === 'pendulo' ? 0.2 : -0.6)) * E;
    const cosas = [];
    d.osc.forEach((o, k) => {
      const L = lugarDe(d, k), fant = o.id === 'referencia';
      if (o.tipo === 'pendulo') {
        const px = L.x, py = YB + 3.35, l = o.L * S, th = rad(o.theta);
        cosas.push({ t: 'pend', px: X(px), py: Y(py), bx: X(px + l * Math.sin(th)), by: Y(py - l * Math.cos(th)), r: radioBola(o.m) * E, fant, o });
      } else if (o.tipo === 'colgado') {
        const top = YB + 3.45, largo = (L0.v + o.estiramiento) * S;
        cosas.push({ t: 'colg', x: X(L.x), y0: Y(top), y1: Y(top - largo), b: lado(o.m) * E, o });
      } else {
        const fila = c === 'sombra' ? 0 : (k === 0 ? 0 : 1.1), x0 = X(c === 'sombra' ? -1.6 : X0S[c]), xb = X(xEq(d, k) + o.x * S), y = Y(YB + 0.3) + fila * E;
        cosas.push({ t: 'riel', x0, xb, y, b: lado(o.m) * E, fant, o, eq: X(xEq(d, k)), a: o.A * S * E });
        if (c === 'sombra') cosas.push({ t: 'sombra', cx: X(0), cy: Y(YB + 2.1), sx: X(o.sombra * S), r: o.A * S * E, px: X(o.clavija[0] * S) });
      }
    });
    return { W, H, cosas };
  }
  function resorteZig(x1, y1, x2, y2, n = 10) {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l * 6, ny = dx / l * 6, pts = [[x1, y1]];
    for (let i = 1; i < n; i++) { const s = i / n, q = i % 2 ? 1 : -1; pts.push([x1 + dx * s + nx * q, y1 + dy * s + ny * q]); }
    pts.push([x2, y2]);
    return pts.map(p => `${Kit.trazo.n(p[0])},${Kit.trazo.n(p[1])}`).join(' ');
  }
  function dibujar(d) {
    const T = Kit.trazo, n = x => T.n(x), pl = plano(d);
    let s = '';
    for (const q of pl.cosas) {
      const op = q.fant ? ' opacity="0.5"' : '';
      if (q.t === 'riel') {
        s += `<g${op}><line x1="${n(q.x0)}" y1="${n(q.y + q.b / 2)}" x2="${n(q.x0 + 240)}" y2="${n(q.y + q.b / 2)}" stroke="var(--muted)" stroke-width="3"/>`;
        s += `<polyline points="${resorteZig(q.x0, q.y, q.xb - q.b / 2, q.y, 12)}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
        s += `<rect x="${n(q.xb - q.b / 2)}" y="${n(q.y - q.b / 2)}" width="${n(q.b)}" height="${n(q.b)}" rx="2" fill="currentColor" opacity="0.8"/>`;
        s += `<line x1="${n(q.eq - q.a)}" y1="${n(q.y + q.b / 2 + 6)}" x2="${n(q.eq + q.a)}" y2="${n(q.y + q.b / 2 + 6)}" stroke="var(--c-i)" stroke-width="2"/>`;
        s += T.rotulo(q.x0 + 250, q.y + 5, tTxt(q.o.T), { color: 'f', peso: 700 }) + '</g>';
      } else if (q.t === 'colg') {
        s += `<polyline points="${resorteZig(q.x, q.y0, q.x, q.y1, 14)}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
        s += `<rect x="${n(q.x - q.b / 2)}" y="${n(q.y1)}" width="${n(q.b)}" height="${n(q.b)}" rx="2" fill="currentColor" opacity="0.8"/>`;
        s += T.rotulo(q.x + 40, q.y0 + 30, tTxt(q.o.T), { color: 'f', peso: 700 });
        s += T.rotulo(q.x + 40, q.y0 + 52, `δ = ${cm(q.o.deq)}`, { color: 'd', peso: 700 });
      } else if (q.t === 'pend') {
        s += `<g${op}><line x1="${n(q.px)}" y1="${n(q.py)}" x2="${n(q.bx)}" y2="${n(q.by)}" stroke="currentColor" stroke-width="1.5"/>`;
        s += `<circle cx="${n(q.bx)}" cy="${n(q.by)}" r="${n(Math.max(5, q.r))}" fill="currentColor"/>`;
        s += T.rotulo(q.px, q.py - 8, `${q.o.rotulo}: ${tTxt(q.o.T, true)}`, { color: 'f', ancla: 'middle', peso: 700 }) + '</g>';
      } else if (q.t === 'sombra') {
        s += `<ellipse cx="${n(q.cx)}" cy="${n(q.cy + 30)}" rx="${n(q.r)}" ry="${n(q.r * 0.35)}" fill="none" stroke="var(--muted)" stroke-width="2"/>`;
        s += `<circle cx="${n(q.px)}" cy="${n(q.cy + 30)}" r="5" fill="currentColor"/><circle cx="${n(q.sx)}" cy="${n(q.cy - 20)}" r="6" fill="currentColor" opacity="0.55"/>`;
        s += `<line x1="${n(q.px)}" y1="${n(q.cy + 30)}" x2="${n(q.sx)}" y2="${n(q.cy - 20)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')}" class="kit-svg" font-family="inherit" data-prueba="1">${s}</svg>`;
  }

  // ---------- Texturas de lienzo (sin archivos) ----------
  const lienzo = (w, h2, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; pinta(c.getContext('2d'), w, h2); return c; };
  function texturas(T, oscuro) {
    const P = oscuro
      ? { azulejo: '#3a3046', junta: '#322940', brillo: '#3f344c', madera: '#9a7462', veta: '#7c5a4b', luz: '#b08a76', cara: '#322840', tinta: '#f1ebf7' }
      : { azulejo: '#f7f0e7', junta: '#e3d6c7', brillo: '#fffaf4', madera: '#8a5d45', veta: '#6a4433', luz: '#a57a5f', cara: '#fffaf2', tinta: '#2d2340' };
    const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping || 1000; t.repeat.set(rep[0], rep[1]); } return t; };
    // Azulejos de laboratorio: cuadrados con junta y un brillo suave arriba a la izquierda de cada uno.
    const azulejos = lienzo(128, 128, (g, w) => {
      g.fillStyle = P.junta; g.fillRect(0, 0, w, w);
      for (const [x, y] of [[0, 0], [64, 0], [0, 64], [64, 64]]) {
        g.fillStyle = P.azulejo; g.fillRect(x + 2, y + 2, 60, 60);
        const gr = g.createLinearGradient(x, y, x + 60, y + 60); gr.addColorStop(0, P.brillo); gr.addColorStop(0.6, 'rgba(255,255,255,0)');
        g.globalAlpha = 0.5; g.fillStyle = gr; g.fillRect(x + 2, y + 2, 60, 60); g.globalAlpha = 1;
      }
    });
    const veta = lienzo(256, 64, (g, w, h2) => {
      g.fillStyle = P.madera; g.fillRect(0, 0, w, h2);
      for (let k = 0; k < 16; k++) {
        g.strokeStyle = k % 3 ? P.veta : P.luz; g.lineWidth = k % 3 ? 1.3 : 0.8; g.globalAlpha = 0.5; g.beginPath();
        for (let x = 0; x <= w; x += 8) { const y = 2 + k * 3.9 + 1.4 * Math.sin(x / 27 + k * 1.7) + 0.6 * Math.sin(x / 7 + k); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    const sombra = lienzo(64, 64, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, w * 0.1, w / 2, w / 2, w / 2), c = oscuro ? '6,3,10' : '60,38,52';
      gr.addColorStop(0, `rgba(${c},0.55)`); gr.addColorStop(0.6, `rgba(${c},0.2)`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    // Regla de laboratorio: marcas de centímetro, más largas cada 5 y cada 10 (1,5 m a lo alto).
    const regla = lienzo(48, 600, (g, w, h2) => {
      g.fillStyle = oscuro ? '#cdbfa6' : '#efe2c4'; g.fillRect(0, 0, w, h2);
      g.fillStyle = '#2d2340';
      for (let i = 0; i <= 150; i++) { const y = i * h2 / 150, l = i % 10 === 0 ? 26 : i % 5 === 0 ? 17 : 9; g.fillRect(0, Math.min(h2 - 1.5, y), l, i % 10 === 0 ? 2 : 1); }
    });
    return { P, azulejos: rep => tex(azulejos, rep), veta: rep => tex(veta, rep), sombra: tex(sombra), regla: tex(regla) };
  }

  // Un resorte de acero: una hélice de largo 1 a lo largo de +x (la pieza la estira con scale.x).
  function helice(T, h, vueltas, radio, alambre) {
    const pts = [], n = vueltas * 14;
    pts.push(new T.Vector3(0, 0, 0));
    for (let i = 0; i <= n; i++) { const a = 2 * Math.PI * vueltas * i / n, s = 0.04 + 0.92 * i / n; pts.push(new T.Vector3(s, radio * Math.cos(a), radio * Math.sin(a))); }
    pts.push(new T.Vector3(1, 0, 0));
    return new T.TubeGeometry(new T.CatmullRomCurve3(pts), Math.round(n * 1.3), alambre, h.ahorro ? 4 : 6, false);
  }

  // ---------- En vivo, sobre nucleo/kit/vivo3d.js ----------
  const forma = d => JSON.stringify([d.caso, d.osc.map(o => [o.id, o.tipo])]);

  function construir(T, grupo, d, e, h) {
    fijarYB(d);
    const oscuro = h.oscuro(), tx = texturas(T, oscuro), c = d.caso, S = ESC[c];
    const tinta = h.varCss('--ink', '#2d2340'), turquesa = h.varCss('--c-i', '#07746e'), violeta = h.varCss('--c-f', '#6b3dbd'), verde = h.varCss('--c-d', '#3d6b0c');
    const quieto = !!h.ahorro || sinMovimiento();
    const u = { forma: forma(d), osc: [], quieto };
    grupo.userData = { osciladores: u };
    const sinToque = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };
    const fantasma = (mat, si) => { if (si) { mat.transparent = true; mat.opacity = 0.42; mat.depthWrite = false; } return mat; };
    const acero = si => fantasma(new T.MeshPhongMaterial({ color: new T.Color(oscuro ? '#c3c7d1' : '#9aa0ad'), specular: new T.Color('#ffffff'), shininess: h.ahorro ? 0 : 90 }), si);
    const hierro = si => fantasma(new T.MeshPhongMaterial({ color: new T.Color(oscuro ? '#7a7290' : '#5e5770'), specular: new T.Color('#c9c2d6'), shininess: h.ahorro ? 0 : 60 }), si);
    const cromo = si => fantasma(new T.MeshPhongMaterial({ color: new T.Color('#d9dbe2'), specular: new T.Color('#ffffff'), shininess: h.ahorro ? 0 : 140, emissive: new T.Color(oscuro ? '#3a3a44' : '#202028') }), si);
    const aluminio = () => new T.MeshPhongMaterial({ color: new T.Color(oscuro ? '#9c9aa6' : '#c9ccd4'), specular: new T.Color('#ffffff'), shininess: h.ahorro ? 0 : 60 });
    const oscuroMat = () => h.material(oscuro ? '#4a4058' : '#3b3445');

    // Pared de azulejos y banco de madera.
    const pared = sinToque(new T.Mesh(new T.PlaneGeometry(11, 7.5), new T.MeshLambertMaterial({ color: new T.Color('#ffffff'), map: tx.azulejos([11 / 0.75, 7.5 / 0.75]), emissive: new T.Color('#ffffff'), emissiveIntensity: oscuro ? 0.12 : 0.32, emissiveMap: tx.azulejos([11 / 0.75, 7.5 / 0.75]) })));
    pared.position.set(0, YB + 3.2, -1.55); grupo.add(pared);
    const madera = rep => new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: tx.veta(rep), shininess: h.ahorro ? 0 : 25, specular: new T.Color('#3a2a22') });
    const banco = sinToque(new T.Mesh(new T.BoxGeometry(7.2, 0.22, 3.1), madera([3, 2])));
    banco.position.set(0.1, YB - 0.11, 0); grupo.add(banco);
    // Sombras de contacto (texturas) bajo lo que se mueve.
    const sombraEn = (w, dd) => { const m = sinToque(new T.Mesh(new T.PlaneGeometry(w, dd), new T.MeshBasicMaterial({ map: tx.sombra, transparent: true, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.y = YB + 0.005; grupo.add(m); return m; };

    // Cronómetro: cuerpo, cara, anillo violeta que se llena con el período, aguja y botón. Mira a la cámara.
    const cronometro = (x, z, fant) => {
      const g = new T.Group(); g.position.set(x, YB + 0.3, z); g.rotation.x = -0.12;
      const cuerpo = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.1, h.SEG), fantasma(h.material(oscuro ? '#55496a' : '#3b3445'), fant)); cuerpo.rotation.x = Math.PI / 2; g.add(cuerpo);
      const cara = new T.Mesh(new T.CircleGeometry(0.23, h.SEG), fantasma(new T.MeshLambertMaterial({ color: new T.Color(tx.P.cara), emissive: new T.Color(tx.P.cara), emissiveIntensity: 0.35 }), fant)); cara.position.z = 0.051; g.add(cara);
      const fondo = new T.Mesh(new T.RingGeometry(0.15, 0.21, h.SEG), new T.MeshBasicMaterial({ color: new T.Color(violeta), transparent: true, opacity: 0.18, depthWrite: false })); fondo.position.z = 0.053; g.add(fondo);
      const anillo = new T.Mesh(new T.RingGeometry(0.15, 0.21, h.SEG, 1, Math.PI / 2, 0.01), new T.MeshBasicMaterial({ color: new T.Color(violeta), transparent: !!fant, opacity: fant ? 0.6 : 1 }));
      anillo.position.z = 0.055; anillo.scale.x = -1; g.add(anillo);
      const aguja = new T.Group(); aguja.position.z = 0.06;
      const barra = new T.Mesh(new T.BoxGeometry(0.022, 0.2, 0.01), h.material(tinta)); barra.position.y = 0.09; aguja.add(barra); g.add(aguja);
      const boton = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.08, 10), h.material(oscuro ? '#8d82a0' : '#7a7088')); boton.position.y = 0.31; g.add(boton);
      const pata = new T.Mesh(new T.BoxGeometry(0.22, 0.05, 0.16), h.material(oscuro ? '#55496a' : '#3b3445')); pata.position.set(0, -0.28, -0.02); g.add(pata);
      const destello = sinToque(new T.Mesh(new T.RingGeometry(0.22, 0.27, h.SEG), new T.MeshBasicMaterial({ color: new T.Color(violeta), transparent: true, opacity: 0, depthWrite: false })));
      destello.position.z = 0.07; destello.visible = false; g.add(destello);
      grupo.add(g);
      return { g, anillo, aguja, destello, fraccion: -1 };
    };

    // La repisa de madera para el riel de comparación (serie y paralelo), con dos escuadras de metal.
    if (c === 'serie' || c === 'paralelo') {
      const x1 = X0S[c] - 0.3, x2 = finDe(d) + 0.8, rep = new T.Mesh(new T.BoxGeometry(x2 - x1, 0.08, 0.9), madera([2, 1]));
      rep.position.set((x1 + x2) / 2, YB + REPISA - 0.04, -0.8); grupo.add(rep);
      for (const xx of [x1 + 0.3, x2 - 0.3]) grupo.add(h.barra(new T.Vector3(xx, YB, -1.2), new T.Vector3(xx, YB + REPISA - 0.08, -1.2), 0.03, oscuro ? '#c3c7d1' : '#9aa0ad'));
    }
    d.osc.forEach((o, k) => {
      const L = lugarDe(d, k), fant = o.id === 'referencia' && o.tipo === 'pendulo', v = { k, fant };
      if (o.tipo === 'pendulo') {
        // Soporte: barra horizontal común (se arma una vez, con el primero) y una varilla al costado.
        if (k === 0) {
          const top = YB + 3.35, xi = d.osc.length > 1 ? -1.55 : -0.85, xf = d.osc.length > 1 ? 1.6 : 0.6;
          const base = new T.Mesh(new T.BoxGeometry(0.75, 0.07, 0.55), oscuroMat()); base.position.set(xi, YB + 0.035, -0.2); grupo.add(base);
          grupo.add(h.barra(new T.Vector3(xi, YB, -0.2), new T.Vector3(xi, top + 0.08, -0.2), 0.045, oscuro ? '#c3c7d1' : '#9aa0ad'));
          grupo.add(h.barra(new T.Vector3(xi, top, -0.2), new T.Vector3(xf, top, 0), 0.035, oscuro ? '#c3c7d1' : '#9aa0ad'));
          u.top = top; u.xi = xi; u.xf = xf;
        }
        const top = YB + 3.35, piv = new T.Group(); piv.position.set(L.x, top, 0); grupo.add(piv);
        const nudo = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), h.material(tinta)); piv.add(nudo);
        v.hilo = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 6), fantasma(h.material(oscuro ? '#e6dfee' : '#5a5266'), fant)); piv.add(v.hilo);
        v.bola = new T.Mesh(new T.SphereGeometry(1, h.SEG, Math.round(h.SEG * 0.7)), cromo(fant)); piv.add(v.bola);
        v.bola.userData = { que: 'bola' };
        v.piv = piv;
        // La vertical del punto de suspensión: el equilibrio del péndulo (tinta, translúcida).
        v.vert = sinToque(new T.Mesh(new T.CylinderGeometry(0.007, 0.007, 1, 6), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.3, depthWrite: false })));
        v.vert.position.set(L.x, 0, -0.03); grupo.add(v.vert);
        v.sombra = sombraEn(0.6, 0.45);
        v.crono = cronometro(L.x + (d.osc.length > 1 ? 0 : 1.6), 1.05, fant);
        v.etqT = h.etiqueta(new T.Vector3(), tTxt(o.T, true), { color: 'c-f' });
        v.etqN = h.etiqueta(new T.Vector3(L.x, top + 0.35, 0), o.rotulo);
        if (k === 0) v.etqL = h.etiqueta(new T.Vector3(), `L = ${f(o.L)} m`, { color: 'c-d' });
      } else if (o.tipo === 'colgado') {
        const top = YB + 3.45, xs = -0.95;
        const base = new T.Mesh(new T.BoxGeometry(0.8, 0.07, 0.6), oscuroMat()); base.position.set(xs, YB + 0.035, -0.25); grupo.add(base);
        grupo.add(h.barra(new T.Vector3(xs, YB, -0.25), new T.Vector3(xs, top + 0.15, -0.25), 0.045, oscuro ? '#c3c7d1' : '#9aa0ad'));
        grupo.add(h.barra(new T.Vector3(xs, top + 0.08, -0.25), new T.Vector3(L.x + 0.1, top + 0.08, 0), 0.035, oscuro ? '#c3c7d1' : '#9aa0ad'));
        // Regla vertical detrás de la pesa (1,5 m), a la escala del caso.
        const regla = sinToque(new T.Mesh(new T.BoxGeometry(0.16, 1.5 * S, 0.02), new T.MeshLambertMaterial({ color: new T.Color('#ffffff'), map: tx.regla })));
        regla.position.set(L.x - 0.55, top - 0.75 * S, -0.35); grupo.add(regla);
        v.res = new T.Group(); v.res.position.set(L.x, top, 0); v.res.rotation.z = -Math.PI / 2; grupo.add(v.res);
        v.res.add(new T.Mesh(helice(T, h, 12, 0.13, 0.02), acero(false)));
        v.pesa = new T.Group(); grupo.add(v.pesa);
        const cil = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 1, h.SEG), hierro(false)); v.pesa.add(cil);
        const gancho = new T.Mesh(new T.TorusGeometry(0.05, 0.014, 6, 12), acero(false)); gancho.position.y = -0.03; v.pesa.add(gancho);
        cil.userData = { que: 'pesa' };
        v.cuerpoPesa = cil;
        // Marcas: largo natural (tinta, punteada), equilibrio (tinta) y δ (verde) entre las dos; A turquesa en la regla.
        v.nat = sinToque(new T.Mesh(new T.BoxGeometry(0.9, 0.012, 0.012), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.45 }))); grupo.add(v.nat);
        v.eq = sinToque(new T.Mesh(new T.BoxGeometry(0.9, 0.018, 0.018), h.material(tinta))); grupo.add(v.eq);
        v.delta = new T.Mesh(new T.BoxGeometry(0.035, 1, 0.035), h.material(verde)); grupo.add(v.delta);
        v.aMas = new T.Mesh(new T.BoxGeometry(0.28, 0.03, 0.03), h.material(turquesa)); v.aMenos = v.aMas.clone(); grupo.add(v.aMas, v.aMenos);
        v.sombra = sombraEn(0.9, 0.6);
        v.crono = cronometro(1.45, 0.3, false);
        v.etqT = h.etiqueta(new T.Vector3(1.45, YB + 0.78, 0.3), tTxt(o.T), { color: 'c-f' });
        v.etqD = h.etiqueta(new T.Vector3(), `δ = ${cm(o.deq)}`, { color: 'c-d' });
        v.etqNat = h.etiqueta(new T.Vector3(), 'sin pesa');
        v.etqN = h.etiqueta(new T.Vector3(xs, top + 0.45, -0.25), gTxt(d));
      } else {
        // Un riel: tope fijo, riel de aluminio, resorte(s) y la pesa (un bloque de hierro sobre ruedas escondidas). El de
        // comparación va en una repisa, más arriba y más atrás: así uno no tapa al otro.
        const ybFila = YB; YB += L.dy || 0;
        const z = L.z, x0 = c === 'sombra' ? -(0.1 + L0.h * S + lado(o.m) / 2) - 0.1 : X0S[c], fin = finDe(d);
        v.x0 = x0;
        const riel = new T.Mesh(new T.BoxGeometry(fin - x0 + 0.3, 0.06, 0.3), aluminio()); riel.position.set((x0 + fin) / 2, YB + 0.03, z); grupo.add(riel);
        const tope = new T.Mesh(new T.BoxGeometry(0.16, 0.7, 0.5), oscuroMat()); tope.position.set(x0 + 0.02, YB + 0.35, z); grupo.add(tope);
        const n = o.tipo === 'serie' ? 2 : 1, filas = o.tipo === 'paralelo' ? [-0.14, 0.14] : [0];
        v.res = [];
        for (const dz of filas) for (let q = 0; q < n; q++) {
          const g = new T.Group(); g.position.set(0, YB + 0.28, z + dz); grupo.add(g);
          g.add(new T.Mesh(helice(T, h, 9, o.tipo === 'paralelo' ? 0.1 : 0.14, 0.022), acero(false)));
          v.res.push({ g, q, n });
        }
        if (n === 2) { v.union = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.05, 16), oscuroMat()); v.union.rotation.z = Math.PI / 2; v.union.position.set(0, YB + 0.28, z); grupo.add(v.union); }
        v.bloque = new T.Mesh(new T.BoxGeometry(1, 1, 1), hierro(false)); v.bloque.userData = { que: 'bloque' }; grupo.add(v.bloque);
        // Cuatro ruedas (el carrito del laboratorio): hijas del bloque, crecen con él.
        for (const [wx, wz] of [[-0.3, -0.52], [0.3, -0.52], [-0.3, 0.52], [0.3, 0.52]]) {
          const w = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.06, 14), oscuroMat()); w.rotation.x = Math.PI / 2; w.position.set(wx, -0.5, wz); v.bloque.add(w);
        }
        v.z = z;
        // Equilibrio (tinta) y amplitud (turquesa) marcados en el riel.
        const xe = xEq(d, k); v.xe = xe;
        const eq = new T.Mesh(new T.BoxGeometry(0.03, 0.02, 0.46), h.material(tinta)); eq.position.set(xe, YB + 0.065, z); grupo.add(eq);
        // Un poste fino y translúcido marca el equilibrio también en el aire (la pesa pasa por él).
        const poste = sinToque(new T.Mesh(new T.BoxGeometry(0.014, 0.9, 0.014), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.35, depthWrite: false })));
        poste.position.set(xe, YB + 0.45, z - 0.24); grupo.add(poste);
        // El recorrido de −A a +A: una franja turquesa al frente del riel y dos topes en sus extremos.
        for (const sg of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(0.04, 0.12, 0.08), h.material(turquesa)); p.position.set(xe + sg * o.A * S, YB + 0.1, z + 0.2); grupo.add(p); }
        const franja = new T.Mesh(new T.BoxGeometry(2 * o.A * S, 0.025, 0.05), h.material(turquesa)); franja.position.set(xe, YB + 0.07, z + 0.2); grupo.add(franja);
        if (c === 'acostado') v.etqM = h.etiqueta(new T.Vector3(), `m = ${f(o.m)} kg`);
        v.sombra = sombraEn(0.8, 0.6);
        v.xc = finDe(d) + 0.42; v.crono = cronometro(v.xc, z, false);
        v.etqT = h.etiqueta(new T.Vector3(v.xc, YB + 0.78, z), tTxt(o.T), { color: 'c-f' });
        if (k === 0) v.etqA = h.etiqueta(new T.Vector3(xe + o.A * S, YB + 0.12, z + 0.32), `A = ${cm(o.A)}`, { color: 'c-i' });
        if (c === 'serie' || c === 'paralelo') v.etqN = h.etiqueta(new T.Vector3(x0, YB + 0.95, z), `${o.rotulo}: k = ${f(o.keq, 0)} N/m`);
        if (c === 'sombra') {
          // El disco que gira (círculo de referencia), la clavija, la pantalla y el rayo de la lámpara hasta la sombra.
          const yd = YB + 0.75, zd = -0.25, R = o.A * S;
          const ped = new T.Mesh(new T.CylinderGeometry(0.07, 0.16, 0.73, 16), oscuroMat()); ped.position.set(0, YB + 0.37, zd); grupo.add(ped);
          const disco = new T.Mesh(new T.CylinderGeometry(R + 0.12, R + 0.12, 0.05, h.SEG * 2), madera([1, 1])); disco.position.set(0, yd, zd); grupo.add(disco);
          const borde = new T.Mesh(new T.TorusGeometry(R, 0.012, 6, h.SEG * 2), h.material(turquesa)); borde.rotation.x = Math.PI / 2; borde.position.set(0, yd + 0.03, zd); grupo.add(borde);
          v.clavija = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.3, 12), h.material(tinta)); v.clavija.userData = { que: 'clavija' }; grupo.add(v.clavija);
          v.yd = yd; v.zd = zd; v.R = R;
          const pant = sinToque(new T.Mesh(new T.BoxGeometry(3.2, 1.3, 0.04), new T.MeshLambertMaterial({ color: new T.Color(oscuro ? '#d9d2e2' : '#fffdf8'), emissive: new T.Color(oscuro ? '#6a6276' : '#fff6ea'), emissiveIntensity: 0.35 })));
          pant.position.set(0, YB + 0.95, -1.25); grupo.add(pant);
          const patas = [-1.5, 1.5].map(px => { const p = new T.Mesh(new T.BoxGeometry(0.05, 0.3, 0.05), oscuroMat()); p.position.set(px, YB + 0.15, -1.25); return p; }); grupo.add(...patas);
          v.sombraClavija = new T.Mesh(new T.CircleGeometry(0.075, 20), new T.MeshBasicMaterial({ color: new T.Color(oscuro ? '#1d1626' : '#3b3445'), transparent: true, opacity: 0.75 }));
          v.sombraClavija.scale.y = 1.9; grupo.add(v.sombraClavija);
          v.rayo = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 1, 6), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.35 })); grupo.add(v.rayo);
          v.guia = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 1, 6), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.3 })); grupo.add(v.guia);
          v.etqS = h.etiqueta(new T.Vector3(), 'sombra');
        }
        YB = ybFila;
      }
      v.vueltas = o.vueltas;
      u.osc.push(v);
    });
    // Equilibrio del caso con una sola fila: su rótulo.
    if (c === 'acostado') u.etqEq = h.etiqueta(new T.Vector3(xEq(d, 0), YB + 1.5, lugarDe(d, 0).z - 0.24), 'equilibrio');
    ubicar(T, u, d, h, true);
    const tocables = [];
    u.osc.forEach(v => { for (const o of [v.bola, v.bloque, v.cuerpoPesa, v.clavija]) if (o) tocables.push(o); });
    return { tocables, aria: alt(d) };
  }

  // Lleva cada objeto a su lugar (construir y mover): así, mover deja la escena igual que armarla de nuevo.
  function ubicar(T, u, d, h, primera) {
    fijarYB(d);
    const c = d.caso, S = ESC[c];
    d.osc.forEach((o, k) => {
      const v = u.osc[k];
      if (!v) return;
      if (o.tipo === 'pendulo') {
        const l = o.L * S, r = radioBola(o.m), th = rad(o.theta);
        v.piv.rotation.z = th;
        v.vert.scale.y = l + r; v.vert.position.y = v.piv.position.y - (l + r) / 2;                         // gira el hilo y la bolita alrededor del punto de suspensión
        v.hilo.scale.y = l; v.hilo.position.y = -l / 2;
        v.bola.scale.setScalar(r); v.bola.position.y = -l - r * 0.6;
        const bx = v.piv.position.x + Math.sin(th) * (l + r * 0.6);
        v.sombra.position.set(bx, YB + 0.005, 0); v.sombra.scale.setScalar(0.6 + r * 2);
        h.moverEtiqueta(v.etqT, new T.Vector3(v.crono.g.position.x, YB + 0.78, v.crono.g.position.z), tTxt(o.T, true));
        if (v.etqL) h.moverEtiqueta(v.etqL, new T.Vector3(v.piv.position.x - Math.sin(th) * l * 0.5 - 0.35, v.piv.position.y - l * 0.5, 0), `L = ${f(o.L)} m`);
        if (v.etqN) h.moverEtiqueta(v.etqN, new T.Vector3(v.piv.position.x, v.piv.position.y + 0.35, 0), o.rotulo);
      } else if (o.tipo === 'colgado') {
        const top = YB + 3.45, x = lugarDe(d, k).x, largo = (L0.v + o.estiramiento) * S, b = lado(o.m);
        v.res.scale.x = largo;
        v.pesa.position.set(x, top - largo, 0); v.cuerpoPesa.scale.set(b * 0.8, b, b * 0.8); v.cuerpoPesa.position.y = -b / 2 - 0.06;
        const yNat = top - L0.v * S, yEq = top - (L0.v + o.deq) * S;
        v.nat.position.set(x, yNat, 0.02); v.eq.position.set(x, yEq, 0.02);
        const dl = Math.max(0.001, yNat - yEq); v.delta.scale.y = dl; v.delta.position.set(x + 0.5, (yNat + yEq) / 2, 0.02);
        v.aMas.position.set(x - 0.55, yEq + o.A * S, -0.32); v.aMenos.position.set(x - 0.55, yEq - o.A * S, -0.32);
        v.sombra.position.set(x, YB + 0.005, 0); v.sombra.scale.setScalar(0.5 + 0.5 * Math.max(0, 1 - (top - largo - b - YB) / 2.5));
        h.moverEtiqueta(v.etqD, new T.Vector3(x + 0.95, Math.min(yNat - 0.2, (yNat + yEq) / 2), 0.02), `δ = ${cm(o.deq)}`);
        h.moverEtiqueta(v.etqNat, new T.Vector3(x - 1.05, yNat, 0.02));
        h.moverEtiqueta(v.etqT, new T.Vector3(1.45, YB + 0.78, 0.3), tTxt(o.T));
        h.moverEtiqueta(v.etqN, new T.Vector3(-0.95, top + 0.45, -0.25), gTxt(d));
      } else {
        const ybFila = YB; YB += lugarDe(d, k).dy || 0;
        const b = lado(o.m), xb = (c === 'sombra' ? 0 : v.xe) + o.x * S, izq = v.x0 + 0.1, der = xb - b / 2, largo = Math.max(0.05, der - izq);
        v.bloque.scale.setScalar(b); v.bloque.position.set(xb, YB + 0.06 + b * 0.63, v.z);
        for (const r of v.res) { r.g.position.x = izq + largo * r.q / r.n; r.g.scale.x = largo / r.n; }
        if (v.union) v.union.position.x = izq + largo / 2;
        v.sombra.position.set(xb, YB + 0.005, v.z); v.sombra.scale.setScalar(0.4 + b * 1.4);
        if (v.etqA) h.moverEtiqueta(v.etqA, new T.Vector3(v.xe + o.A * S, YB + 0.12, v.z + 0.4), `A = ${cm(o.A)}`);
        // Sobre el bloque y un poco a la izquierda: no lo tapa ni se pisa con el rótulo del cronómetro (a 360 px).
        if (v.etqM) h.moverEtiqueta(v.etqM, new T.Vector3(xb - 0.3, YB + 0.34 + 1.13 * b, v.z), `m = ${f(o.m)} kg`);
        h.moverEtiqueta(v.etqT, new T.Vector3(v.xc, YB + 0.78, v.z), tTxt(o.T));
        if (v.etqN) h.moverEtiqueta(v.etqN, new T.Vector3(v.x0 + 0.9, YB + 0.95, v.z), `${o.rotulo}: k = ${f(o.keq, 0)} N/m`);
        if (v.clavija) {
          const px = o.clavija[0] * S, pz = v.zd - o.clavija[1] * S, yc = v.yd + 0.17;
          v.clavija.position.set(px, yc, pz);
          const zs = -1.22;
          v.sombraClavija.position.set(o.sombra * S, yc + 0.15, zs);
          v.rayo.position.set(px, yc + 0.1, (pz + zs) / 2); v.rayo.scale.y = Math.max(0.01, pz - zs); v.rayo.rotation.x = Math.PI / 2;
          // Guía vertical: la sombra y el bloque comparten la x.
          const yb = YB + 0.06 + b + 0.02, ys = YB + 0.3;
          v.guia.position.set(px, (v.yd + yb) / 2, v.z); v.guia.scale.y = Math.max(0.01, v.yd - yb); v.guia.visible = false;
          h.moverEtiqueta(v.etqS, new T.Vector3(o.sombra * S, yc + 0.5, zs));
          void ys;
        }
        YB = ybFila;
      }
      // El cronómetro: el anillo violeta se llena con la fracción del período; la aguja da una vuelta por período.
      const cr = v.crono;
      if (Math.abs(cr.fraccion - o.fraccion) > 1e-4) {
        cr.anillo.geometry.dispose();
        cr.anillo.geometry = new T.RingGeometry(0.15, 0.21, h.SEG, 1, Math.PI / 2, Math.max(0.01, o.fraccion * 2 * Math.PI));
        cr.fraccion = o.fraccion;
      }
      cr.aguja.rotation.z = -2 * Math.PI * o.fraccion;
      // Una oscilación completa: destello y latido del cronómetro (no con movimiento reducido ni en modo ahorro).
      if (!primera && o.vueltas > v.vueltas && !u.quieto) destellar(cr, h);
      v.vueltas = o.vueltas;
    });
    if (u.etqEq) h.moverEtiqueta(u.etqEq, new T.Vector3(u.osc[0].xe, YB + 1.5, lugarDe(d, 0).z - 0.24));
  }

  function destellar(cr, h) {
    const A = Kit.ambiente3d;
    if (!A) return;
    if (A.pulso) A.pulso(cr.g);
    cr.destello.visible = true;
    A.transicion({ x: 0 }, { x: 1 }, A.DUR.paso, 'irse', q => {
      cr.destello.material.opacity = 0.85 * (1 - q.x);
      cr.destello.scale.setScalar(1 + 0.9 * q.x);
      h.pedir();
    }, () => { cr.destello.visible = false; h.pedir(); });
  }

  const SPEC = {
    ambiente: { suelo: false },               // el banco es el suelo; las sombras de contacto las pone la pieza
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const u = grupo.userData && grupo.userData.osciladores;
      if (!u || u.forma !== forma(d)) return false;
      ubicar(T, u, d, h, false);
      return true;
    },
    distancia: d => DIST[d.caso] || 9, distMin: 4.5, distMax: 15,
    tocar: o => {
      const q = o && o.userData && o.userData.que;
      return q === 'bola' ? 'La bolita: su masa no cambia el período del péndulo.'
        : q === 'bloque' || q === 'pesa' ? 'La pesa: más masa, vaivén más lento.'
        : q === 'clavija' ? 'La clavija gira parejo; su sombra hace un MAS.' : '';
    },
    construir,
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-oscilador-3d', dibujar, alt, montar, plano, forma, ESC, SPEC };
});
