/*
 * Pieza «trig-noria-3d» (Mesa 2.0, 17 dic 2026): la circunferencia trigonométrica hecha noria. La rueda mide 1 de radio
 * (en la escena, R), su centro es O y la canastilla cuelga del punto P, el extremo del arco θ medido desde A. Se gira con
 * el dedo; la canastilla es una manija (nucleo/kit/vivo3d.js, arrastres3d) que se arrastra por la rueda. La usa la mesa
 * «La noria» de trigonometria.circunferencia-trigonometrica, en cinco casos:
 *   lineas     el seno es la altura de P (flecha vertical) y el coseno su corrimiento a la derecha o a la izquierda
 *              (flecha horizontal); el sol, arriba, deja la sombra de la canastilla en el piso, a cos θ del pie de O.
 *   signos     los cuatro cuadrantes en la rueda; el de P se enciende y las flechas dicen su signo.
 *   notables   marcas en los ángulos notables (la canastilla salta a ellas) y los valores exactos.
 *   vueltas    el arco θ, en espiral, cuenta las vueltas (negativas en sentido horario): coterminales, mismo P.
 *   tangente   una lámpara de dos haces en O y la pared x = 1 (tangente a la rueda en A): la luz marca T, a la
 *              altura tan θ.
 * Objetos dibujados por la sesión como prueba (data-prueba en el respaldo; Gerson decide después si los reemplaza).
 *
 * Afirmación de la figura: P = (cos θ, sen θ) y T = (1, tan θ), con los valores de plantillas/circunferencia-trig/
 * motor.js (punto: seno, coseno, tangente, cuadrante, vueltas y textos exactos), no de la pieza (regla 1). La pieza dibuja
 * lo que el motor da. Girar la vista no cambia la figura; la canastilla se mece al arrancar y al frenar (marco: el punto
 * del que cuelga, P, nunca se mueve por eso).
 *
 * datos = { caso: 'lineas' | 'signos' | 'notables' | 'vueltas' | 'tangente', g (grados, con signo y vueltas), vista?, alt? }
 * Manija: el juego recibe el punto del dedo en coordenadas de la escena, con O en el origen y la rueda en el plano z = 0.
 *
 * Colores (los de la unidad): el arco θ en carmín (c-h); lo vertical, sen θ y tan θ, en naranja (c-o); lo horizontal,
 * cos θ, en turquesa (c-i). Ejes, rueda, canastillas, radio OP, el haz y la pared, en tinta y tonos neutros.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) { require('../vivo3d.js'); require('../ambiente3d.js'); }
  const M = nodo ? require('../../../plantillas/circunferencia-trig/motor.js') : root.MotorCircTrig;
  const api = fabrica(Kit, M);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, M) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const f = (n, d = 2) => Kit.formatear(n, d);
  const R = 1.5;                                  // radio de la rueda en la escena (la C.T. mide 1: todo se escala por R)
  const PISO = -(R + 0.6), TECHO = R + 0.8;      // piso de la plataforma y alto de la pared de la tangente
  const TMAX = Math.min(-PISO, TECHO) / R;        // |tan θ| que cabe en la pared
  const NOTABLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  const CASOS = ['lineas', 'signos', 'notables', 'vueltas', 'tangente'];
  const ROM = ['', 'I', 'II', 'III', 'IV'];
  const vistaDe = d => d.vista || { giro: -16, inclinacion: 7 };
  const casoDe = d => (CASOS.includes(d.caso) ? d.caso : 'lineas');
  // El arco θ en espiral: el radio crece con cada vuelta para que se puedan contar.
  const ATRAS = -0.24, CUELGA = ATRAS / 2;       // aro de atrás; las canastillas cuelgan entre los dos aros
  const RA0 = 0.36 * R, RA1 = 0.075 * R, AMAX = 720;
  const rArco = a => RA0 + RA1 * Math.min(AMAX, Math.abs(a)) / 360;
  const signo = v => (v > 1e-12 ? '+' : v < -1e-12 ? '−' : '0');
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // ---------- Lo que se dibuja, con los valores del motor (puro: lo prueban las pruebas en Node) ----------
  function escena(d) {
    const p = M.punto(d.g || 0), caso = casoDe(d);
    const c = p.cos, s = p.sen, t = p.tan;
    const tVisible = t !== null && Math.abs(t) <= TMAX + 1e-12;
    const arco = [], n = Math.max(2, Math.ceil(Math.abs(d.g || 0) / 3));
    for (let k = 0; k <= n; k++) { const a = (d.g || 0) * k / n; arco.push([rArco(a) * Math.cos(rad(a)), rArco(a) * Math.sin(rad(a)), 0]); }
    return {
      caso, p, P: [R * c, R * s, 0],
      seno: { de: [R * c, 0, 0], a: [R * c, R * s, 0], valor: s },
      coseno: { de: [0, R * s, 0], a: [R * c, R * s, 0], valor: c },
      sombra: { de: [0, PISO, 0], a: [R * c, PISO, 0], valor: c },
      tangente: t === null ? null : { de: [R, 0, 0], a: [R, R * t, 0], valor: t, visible: tVisible },
      arco,
    };
  }

  function alt(d) {
    if (d.alt) return d.alt;
    const e = escena(d), p = e.p, g = d.g || 0;
    const donde = p.cuadrante ? `en el cuadrante ${ROM[p.cuadrante]}` : 'sobre un eje';
    const val = (x, ex) => (ex ? `= ${ex}` : `${Math.abs(x - Math.round(x * 100) / 100) < 1e-9 ? '=' : '≈'} ${f(x)}`);
    const base = `Noria de radio 1 con la canastilla P en θ = ${f(g, 0)}°, ${donde}: sen θ ${val(p.sen, p.textos.sen)} (la altura de P) y cos θ ${val(p.cos, p.textos.cos)} (lo que se corre la sombra en el piso).`;
    if (e.caso === 'vueltas') return `${base} ${f(g, 0)}° = 360° · (${String(p.vueltas).replace('-', '−')}) + ${f(p.reducido, 0)}°: el mismo P que ${f(p.reducido, 0)}°.`;
    if (e.caso === 'tangente') return `${base} La lámpara en O ilumina la pared x = 1 ${p.tan === null ? 'en ningún punto: el haz es vertical, no hay tangente' : `en T, a la altura tan θ ${val(p.tan, p.textos.tan)}`}.`;
    if (e.caso === 'notables' && p.textos.sen && p.textos.cos) return `${base} Valores exactos: sen θ = ${p.textos.sen} y cos θ = ${p.textos.cos}.`;
    if (e.caso === 'signos') return `${base} Signos: seno ${signo(p.sen)}, coseno ${signo(p.cos)}.`;
    return base;
  }

  // ---------- Respaldo plano: la noria vista de frente (o desde la vista pedida) ----------
  function dibujar(d) {
    const v = vistaDe(d), e = escena(d), E = 46, W = 320, H = 260, n = x => Math.round(x * 10) / 10;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [n(W / 2 + q[0] * E), n(H / 2 - 10 - q[1] * E)]; };
    const pts = l => l.map(p2).map(q => q.join(',')).join(' ');
    const linea = (a, b, color, ancho, extra = '') => { const [x1, y1] = p2(a), [x2, y2] = p2(b); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round"${extra}/>`; };
    const rueda = Array.from({ length: 73 }, (_, k) => [R * Math.cos(rad(5 * k)), R * Math.sin(rad(5 * k)), 0]);
    const partes = [];
    partes.push(`<polygon points="${pts([[-2.4, PISO, -0.8], [2.4, PISO, -0.8], [2.4, PISO, 0.8], [-2.4, PISO, 0.8]])}" fill="currentColor" fill-opacity="0.07"/>`);
    partes.push(linea([0, 0, 0], [-1.05, PISO, 0], 'currentColor', 2, ' stroke-opacity="0.45"'), linea([0, 0, 0], [1.05, PISO, 0], 'currentColor', 2, ' stroke-opacity="0.45"'));
    partes.push(linea([-R - 0.35, 0, 0], [R + 0.35, 0, 0], 'currentColor', 1, ' stroke-dasharray="4 3" stroke-opacity="0.6"'), linea([0, -R - 0.35, 0], [0, R + 0.35, 0], 'currentColor', 1, ' stroke-dasharray="4 3" stroke-opacity="0.6"'));
    partes.push(`<polyline points="${pts(rueda)}" fill="none" stroke="currentColor" stroke-width="2"/>`);
    if (e.caso === 'tangente') {
      partes.push(`<polygon points="${pts([[R, PISO, 0], [R, TECHO, 0], [R + 0.01, TECHO, 0], [R + 0.01, PISO, 0]])}" fill="none" stroke="currentColor" stroke-width="2" stroke-opacity="0.5"/>`);
      const dir = [Math.cos(rad(d.g || 0)), Math.sin(rad(d.g || 0))];
      partes.push(linea([-2.6 * dir[0], -2.6 * dir[1], 0], [2.6 * dir[0], 2.6 * dir[1], 0], 'currentColor', 1.2, ' stroke-opacity="0.7"'));
      if (e.tangente && e.tangente.visible) {
        if (Math.abs(e.tangente.valor) > 1e-9) partes.push(linea(e.tangente.de, e.tangente.a, 'var(--c-o, #a95300)', 3.5));
        const [tx, ty] = p2(e.tangente.a); partes.push(`<circle cx="${tx}" cy="${ty}" r="4.5" fill="var(--c-o, #a95300)"/>`);
      }
    } else {
      if (e.caso === 'signos' && e.p.cuadrante) {
        const q = e.p.cuadrante, sector = [[0, 0, 0], ...Array.from({ length: 19 }, (_, k) => { const a = 90 * (q - 1) + 5 * k; return [R * Math.cos(rad(a)), R * Math.sin(rad(a)), 0]; })];
        partes.push(`<polygon points="${pts(sector)}" fill="currentColor" fill-opacity="0.12"/>`);
      }
      if (e.caso === 'notables') for (const a of NOTABLES) { const [x, y] = p2([(R + 0.1) * Math.cos(rad(a)), (R + 0.1) * Math.sin(rad(a)), 0]); partes.push(`<circle cx="${x}" cy="${y}" r="2" fill="currentColor"/>`); }
      if (Math.abs(e.seno.valor) > 1e-9) partes.push(linea(e.seno.de, e.seno.a, 'var(--c-o, #a95300)', 3.5));
      if (Math.abs(e.coseno.valor) > 1e-9) {
        partes.push(linea(e.coseno.de, e.coseno.a, 'var(--c-i, #07746e)', 3.5));
        partes.push(linea(e.sombra.de, e.sombra.a, 'var(--c-i, #07746e)', 3.5));
      }
      partes.push(linea(e.P, [e.P[0], PISO, 0], 'currentColor', 1, ' stroke-dasharray="3 3" stroke-opacity="0.6"'));
    }
    if (e.arco.length > 1 && Math.abs(d.g || 0) > 0) partes.push(`<polyline points="${pts(e.arco)}" fill="none" stroke="var(--c-h, #c02a5c)" stroke-width="3" stroke-linejoin="round"/>`);
    partes.push(linea([0, 0, 0], e.P, 'currentColor', 2));
    const [px, py] = p2(e.P);
    partes.push(`<g data-prueba="canastilla de prueba"><line x1="${px}" y1="${py}" x2="${px}" y2="${n(py + 8)}" stroke="currentColor" stroke-width="2"/><rect x="${n(px - 8)}" y="${n(py + 8)}" width="16" height="12" rx="3" fill="currentColor"/></g>`);
    partes.push(`<circle cx="${px}" cy="${py}" r="4" fill="currentColor"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // ---------- En vivo, sobre la base común (nucleo/kit/vivo3d.js) y la atmósfera de las mesas ----------
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function brillo(T) {      // textura de lienzo para las bombillas, la luz en T y las chispas (sin archivos)
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  // El fondo de la feria: cielo de atardecer (de noche, con estrellas), carpas lejanas y una guirnalda de luces. Tonos
  // de la cáscara (crema, durazno apagado, ciruela): ninguno se acerca a un color de variable. Textura de lienzo.
  function feria(T, oscuro) {
    if (typeof document === 'undefined') return null;
    const W = 512, H = 384, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), cielo = g.createLinearGradient(0, 0, 0, H);
    if (oscuro) { cielo.addColorStop(0, '#1d1629'); cielo.addColorStop(0.62, '#33263f'); cielo.addColorStop(1, '#3d2f49'); }
    else { cielo.addColorStop(0, '#fbeee2'); cielo.addColorStop(0.62, '#f7dfcf'); cielo.addColorStop(1, '#f1d6c6'); }
    g.fillStyle = cielo; g.fillRect(0, 0, W, H);
    let semilla = 7; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
    if (oscuro) { g.fillStyle = 'rgba(255,244,226,0.8)'; for (let k = 0; k < 70; k++) { const r = 0.4 + 1.1 * azar(); g.beginPath(); g.arc(W * azar(), H * 0.55 * azar(), r, 0, 7); g.fill(); } }
    // Colinas y carpas, en dos planos (la de atrás más clara: aire entre ellas).
    const capa = (color, base, alto, n, carpas) => {
      g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) g.lineTo(x, base - alto * (0.5 + 0.5 * Math.sin(x / 60 + n)) * 0.4);
      g.lineTo(W, H); g.fill();
      for (const [x, w, hh] of carpas) {
        g.beginPath(); g.moveTo(x - w / 2, base); g.lineTo(x - w / 2, base - hh * 0.45); g.lineTo(x, base - hh); g.lineTo(x + w / 2, base - hh * 0.45); g.lineTo(x + w / 2, base); g.fill();
        g.fillRect(x - 1, base - hh - 10, 2, 10);
      }
    };
    capa(oscuro ? '#45364f' : '#ecd0c2', H * 0.72, 40, 1, [[70, 70, 60], [430, 90, 74]]);
    capa(oscuro ? '#2b2134' : '#e2bfb2', H * 0.82, 30, 4, [[160, 100, 82], [330, 60, 50], [500, 70, 58]]);
    // Guirnalda: un cable que cuelga en catenaria con bombillas cálidas.
    g.strokeStyle = oscuro ? 'rgba(255,236,200,0.35)' : 'rgba(110,90,110,0.35)'; g.lineWidth = 1.2; g.beginPath();
    const cable = x => H * 0.2 + 26 * Math.pow(Math.sin(Math.PI * ((x % 256) / 256)), 1);
    for (let x = 0; x <= W; x += 4) g[x ? 'lineTo' : 'moveTo'](x, cable(x)); g.stroke();
    for (let x = 12; x < W; x += 24) {
      const y = cable(x) + 3, gr = g.createRadialGradient(x, y, 0, x, y, 9);
      gr.addColorStop(0, oscuro ? 'rgba(255,226,160,0.95)' : 'rgba(250,200,110,0.9)'); gr.addColorStop(1, 'rgba(255,220,150,0)');
      g.fillStyle = gr; g.fillRect(x - 9, y - 9, 18, 18);
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  const forma = (d, e) => casoDe(d);

  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    ambiente: { suelo: false },
    clave: d => JSON.stringify(d.vista || null),
    distancia: 8.3, distMin: 4.2, distMax: 14,
    forma,
    construir(T, grupo, d, st, h) {
      const oscuro = h.oscuro(), e = escena(d), caso = e.caso;
      const tinta = h.varCss('--ink', oscuro ? '#f3edf7' : '#2d2340'), naranja = h.varCss('--c-o', '#a95300'), turquesa = h.varCss('--c-i', '#07746e'), carmin = h.varCss('--c-h', '#c02a5c');
      // Neutros de la cáscara (lejos de los colores de las variables): acero ciruela, crema y arena.
      const acero = oscuro ? '#b9afc6' : '#6f6680', crema = oscuro ? '#4a3f58' : '#f4ebdf', arena = oscuro ? '#3b3147' : '#eadcc8';
      const quieto = !!h.ahorro || sinMovimiento();
      const V = (x, y, z) => new T.Vector3(x, y, z);
      const sinToque = o => { o.traverse(x => { x.raycast = () => {}; }); return o; };
      const vivos = { caso, h, T, quieto, etq: {} };
      grupo.userData.vivos = vivos;
      if (this && this.est) this.est.grupo = grupo;
      const tx = brillo(T);

      // El mundo: el cielo de la feria detrás de la rueda (no se toca ni tapa rótulos).
      const fondoT = feria(T, oscuro);
      if (fondoT) {
        const fondo = sinToque(new T.Mesh(new T.PlaneGeometry(13, 11), new T.MeshBasicMaterial({ map: fondoT, transparent: true, opacity: 0.95, depthWrite: false })));
        fondo.position.set(0, 0.2, -2.6); fondo.renderOrder = -1; grupo.add(fondo);
      }
      // La plataforma y el armazón (fijos).
      const plat = sinToque(new T.Mesh(new T.CylinderGeometry(2.05, 2.2, 0.14, h.SEG * 2), h.material(arena)));
      plat.position.y = PISO - 0.07; grupo.add(plat);
      for (const z of [-0.3, 0.3]) for (const x of [-1.05, 1.05]) grupo.add(sinToque(h.barra(V(0, 0, z), V(x, PISO, z), 0.026, acero)));
      const eje = sinToque(new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.66, h.SEG), h.material(acero))); eje.rotation.x = Math.PI / 2; grupo.add(eje);
      // Ejes x e y de la C.T., en tinta y a trazos.
      const ejes = new T.BufferGeometry(); ejes.setAttribute('position', new T.Float32BufferAttribute([-R - 0.4, 0, 0, R + 0.4, 0, 0, 0, -R - 0.4, 0, 0, R + 0.4, 0], 3));
      const ejesL = sinToque(new T.LineSegments(ejes, new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.09, gapSize: 0.07, transparent: true, opacity: 0.7 }))); ejesL.computeLineDistances(); grupo.add(ejesL);

      // La rueda: dos aros, rayos y bombillas. Gira con θ (la canastilla, en cambio, cuelga siempre derecha).
      const rueda = new T.Group(); grupo.add(rueda); vivos.rueda = rueda;
      // El aro de adelante (z = 0) es la circunferencia trigonométrica; el de atrás, más fino, da el cuerpo de la rueda.
      for (const [z, r] of [[0, 0.034], [ATRAS, 0.022]]) { const aro = sinToque(new T.Mesh(new T.TorusGeometry(R, r, Math.max(6, h.SEG / 3), h.SEG * 4), h.material(acero))); aro.position.z = z; rueda.add(aro); }
      const ray = [];
      for (let k = 0; k < 12; k++) {
        const a = rad(30 * k), x = R * Math.cos(a), y = R * Math.sin(a);
        ray.push(0, 0, ATRAS / 2, x, y, ATRAS, 0, 0, ATRAS / 2, x, y, 0);
        if (k % 3 === 0) ray.push(x, y, 0, x, y, ATRAS);
      }
      const rayG = new T.BufferGeometry(); rayG.setAttribute('position', new T.Float32BufferAttribute(ray, 3));
      rueda.add(sinToque(new T.LineSegments(rayG, new T.LineBasicMaterial({ color: new T.Color(acero), transparent: true, opacity: 0.85 }))));
      if (!h.ahorro && tx) {
        const bomb = [];
        for (let k = 0; k < 24; k++) { const a = rad(15 * k + 7.5); for (const z of [0.02, ATRAS]) bomb.push(R * Math.cos(a), R * Math.sin(a), z); }
        const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(bomb, 3));
        const bm = new T.PointsMaterial({ map: tx, color: new T.Color(oscuro ? '#ffe7b8' : '#f2c66d'), size: oscuro ? 0.2 : 0.15, transparent: true, opacity: oscuro ? 0.95 : 0.8, depthWrite: false });
        rueda.add(sinToque(new T.Points(bg, bm)));
      }

      // El buje es O: tocarlo dice qué es. En «tangente» es una lámpara encendida.
      const buje = new T.Mesh(new T.SphereGeometry(0.11, h.SEG, h.SEG / 2), caso === 'tangente' ? new T.MeshBasicMaterial({ color: new T.Color(oscuro ? '#fff1c4' : '#f7d27a') }) : h.material(acero));
      buje.userData.que = caso === 'tangente' ? 'lampara' : 'centro'; grupo.add(buje);
      if (caso === 'tangente' && tx) {
        const halo = sinToque(new T.Sprite(new T.SpriteMaterial({ map: tx, color: new T.Color(oscuro ? '#ffe7b8' : '#f2b84b'), transparent: true, opacity: oscuro ? 0.75 : 0.55, depthWrite: false })));
        halo.scale.setScalar(0.85); grupo.add(halo);
      }

      // Canastillas de adorno (siete, tenues, cada 45°) y la canastilla P, que se arrastra.
      const cuerpoG = new T.CylinderGeometry(0.15, 0.12, 0.2, h.SEG), techoG = new T.ConeGeometry(0.19, 0.1, h.SEG);
      const adorno = sinToque(new T.InstancedMesh(cuerpoG, h.material(oscuro ? '#c9b7a6' : '#e6cdb4', { transparent: true, opacity: 0.55, depthWrite: false }), 7));
      grupo.add(adorno); vivos.adorno = adorno;
      const canasta = new T.Group(); grupo.add(canasta); vivos.canasta = canasta;
      const colgante = new T.Group(); colgante.position.z = CUELGA; canasta.add(colgante); vivos.colgante = colgante;     // se mece alrededor de P
      const varilla = sinToque(h.barra(V(0, 0, 0), V(0, -0.12, 0), 0.014, tinta)); colgante.add(varilla);
      const cuerpo = new T.Mesh(cuerpoG.clone().scale(1.15, 1.15, 1.15), h.material(tinta)); cuerpo.position.y = -0.24; colgante.add(cuerpo);
      const franja = sinToque(new T.Mesh(new T.CylinderGeometry(0.176, 0.165, 0.06, h.SEG), h.material(crema))); franja.position.y = -0.2; colgante.add(franja);
      const techo = sinToque(new T.Mesh(techoG.clone().scale(1.15, 1.15, 1.15), h.material(tinta))); techo.position.y = -0.08; colgante.add(techo);
      cuerpo.userData.que = 'canastilla'; vivos.cuerpo = cuerpo;
      const gancho = sinToque(new T.Mesh(new T.SphereGeometry(0.065, h.SEG, h.SEG / 2), h.material(tinta))); gancho.position.z = 0.03; canasta.add(gancho);
      const perno = sinToque(new T.Mesh(new T.CylinderGeometry(0.018, 0.018, -ATRAS, 8), h.material(tinta))); perno.rotation.x = Math.PI / 2; perno.position.z = ATRAS / 2; canasta.add(perno);
      // Zona de agarre generosa (transparente): toda la canastilla y un poco más.
      const agarre = new T.Mesh(new T.SphereGeometry(0.36, 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      agarre.position.y = -0.16; agarre.userData.arrastre = 'canastilla'; agarre.userData.normal = [0, 0, 1]; canasta.add(agarre);

      // El radio OP (tinta) y el arco θ (carmín) en espiral: se arma entero y se muestra hasta θ (drawRange).
      const unidad = new T.CylinderGeometry(1, 1, 1, Math.max(8, h.SEG / 2)), punta = new T.ConeGeometry(1, 1, Math.max(8, h.SEG / 2));
      const palo = (color, r) => { const m = sinToque(new T.Mesh(unidad, h.material(color))); m.userData.r = r; grupo.add(m); return m; };
      const cabeza = (color, r) => { const m = sinToque(new T.Mesh(punta, h.material(color))); m.userData.r = r; grupo.add(m); return m; };
      vivos.radio = palo(tinta, 0.016);
      const espiral = [];
      for (let k = 0; k <= 240; k++) { const a = AMAX * k / 240; espiral.push(V(rArco(a) * Math.cos(rad(a)), rArco(a) * Math.sin(rad(a)), 0.02)); }
      const arcoG = new T.TubeGeometry(new T.CatmullRomCurve3(espiral), 240, 0.032, 6, false);
      const arco = sinToque(new T.Mesh(arcoG, h.material(carmin, { side: T.DoubleSide }))); grupo.add(arco); vivos.arco = arco; vivos.arcoPorSeg = 6 * 6;
      vivos.arcoPunta = cabeza(carmin, 0.07);
      // El ángulo θ relleno (tenue) en su primera vuelta: se ve cuánto abre la rueda desde A.
      const sectorG = new T.CircleGeometry(RA0, 120, 0, 2 * Math.PI);
      const sector = sinToque(new T.Mesh(sectorG, new T.MeshBasicMaterial({ color: new T.Color(carmin), transparent: true, opacity: oscuro ? 0.3 : 0.2, depthWrite: false, side: T.DoubleSide })));
      sector.position.z = 0.015; grupo.add(sector); vivos.sector = sector;
      vivos.etq.theta = h.etiqueta(V(0, 0, 0), 'θ', { color: 'c-h', letra: caso !== 'notables' && caso !== 'vueltas' });
      vivos.etq.P = h.etiqueta(V(0, 0, 0), 'P', { letra: true });

      if (caso === 'tangente') {
        const alto = TECHO - PISO;
        const pared = sinToque(new T.Mesh(new T.PlaneGeometry(1.5, alto), h.material(crema, { transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false })));
        pared.rotation.y = Math.PI / 2; pared.position.set(R + 0.005, (TECHO + PISO) / 2, 0); grupo.add(pared);
        const borde = new T.BufferGeometry(); borde.setAttribute('position', new T.Float32BufferAttribute([R, PISO, 0, R, TECHO, 0], 3));
        const bordeL = sinToque(new T.Line(borde, new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.1, gapSize: 0.07 }))); bordeL.computeLineDistances(); grupo.add(bordeL);
        vivos.haz = palo(tinta, 0.012);
        vivos.tan = palo(naranja, 0.05); vivos.tanPunta = cabeza(naranja, 0.1);
        vivos.T = sinToque(new T.Mesh(new T.SphereGeometry(0.07, h.SEG, h.SEG / 2), h.material(naranja))); grupo.add(vivos.T);
        if (tx) { vivos.mancha = sinToque(new T.Sprite(new T.SpriteMaterial({ map: tx, color: new T.Color(oscuro ? '#ffe7b8' : '#f2b84b'), transparent: true, opacity: 0.7, depthWrite: false }))); vivos.mancha.scale.setScalar(0.6); grupo.add(vivos.mancha); }
        vivos.etq.tan = h.etiqueta(V(0, 0, 0), 'tan θ', { color: 'c-o' });
        vivos.etq.T = h.etiqueta(V(0, 0, 0), 'T', { letra: true });
        h.etiqueta(V(R + 0.22, -0.2, 0), 'A', { letra: true });
      } else {
        vivos.sen = palo(naranja, 0.05); vivos.senPunta = cabeza(naranja, 0.1);
        vivos.cos = palo(turquesa, 0.05); vivos.cosPunta = cabeza(turquesa, 0.1);
        vivos.sombraCos = palo(turquesa, 0.045); vivos.sombraPunta = cabeza(turquesa, 0.09);
        const mancha = sinToque(new T.Mesh(new T.CircleGeometry(0.24, h.SEG), new T.MeshBasicMaterial({ color: new T.Color(oscuro ? '#120d18' : '#2d2340'), transparent: true, opacity: oscuro ? 0.5 : 0.22, depthWrite: false })));
        mancha.rotation.x = -Math.PI / 2; mancha.scale.set(1, 0.55, 1); grupo.add(mancha); vivos.sombra = mancha;
        const caida = new T.BufferGeometry(); caida.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, PISO, 0], 3));
        vivos.caida = sinToque(new T.Line(caida, new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.07, gapSize: 0.06, transparent: true, opacity: 0.6 }))); grupo.add(vivos.caida);
        // La regla del piso: −1, 0 y 1 debajo de la rueda; la sombra se lee contra ella.
        const regla = []; for (let k = -10; k <= 10; k++) { const x = R * k / 10, l = k % 5 === 0 ? 0.14 : 0.07; regla.push(x, PISO + 0.004, 0.18, x, PISO + 0.004, 0.18 + l); }
        regla.push(-R, PISO + 0.004, 0.18, R, PISO + 0.004, 0.18);
        const reglaG = new T.BufferGeometry(); reglaG.setAttribute('position', new T.Float32BufferAttribute(regla, 3));
        grupo.add(sinToque(new T.LineSegments(reglaG, new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.75 }))));
        for (const [x, t] of [[-R, '−1'], [0, '0'], [R, '1']]) h.etiqueta(V(x, PISO, 0.55), t);

        vivos.etq.sen = h.etiqueta(V(0, 0, 0), 'sen θ', { color: 'c-o' });
        vivos.etq.cos = h.etiqueta(V(0, 0, 0), 'cos θ', { color: 'c-i' });
        if (caso === 'signos') {
          vivos.cuadros = [1, 2, 3, 4].map(q => {
            const m = sinToque(new T.Mesh(new T.CircleGeometry(R * 0.97, h.SEG, rad(90 * (q - 1)), Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.05, depthWrite: false, side: T.DoubleSide })));
            m.position.z = -0.02; grupo.add(m);
            const a = rad(90 * (q - 1) + 45); h.etiqueta(V(1.24 * R * Math.cos(a), 1.24 * R * Math.sin(a), 0), ROM[q]);
            return m;
          });
        }
        if (caso === 'notables') {
          const marcas = sinToque(new T.InstancedMesh(new T.SphereGeometry(0.045, 10, 6), h.material(tinta), NOTABLES.length));
          const m4 = new T.Matrix4();
          NOTABLES.forEach((a, k) => { m4.makeTranslation((R + 0.11) * Math.cos(rad(a)), (R + 0.11) * Math.sin(rad(a)), 0); marcas.setMatrixAt(k, m4); });
          grupo.add(marcas);
        }
      }
      if (caso === 'vueltas') h.etiqueta(V(R + 0.22, -0.2, 0), 'A', { letra: true });

      // Chispas al lograr un reto (Points; solo el marco, nunca tapan la canastilla).
      if (!quieto && tx) {
        const nCh = 22, pos = new Array(nCh * 3).fill(0), cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        vivos.chispas = sinToque(new T.Points(cg, new T.PointsMaterial({ map: tx, color: new T.Color(oscuro ? '#ffe7b8' : '#e0a23a'), size: 0.18, transparent: true, opacity: 0, depthWrite: false })));
        vivos.chispas.visible = false; vivos.chispas.userData.dir = Array.from({ length: nCh }, (_, k) => { const a = 2 * Math.PI * k / nCh + 0.4 * Math.sin(5 * k); return [Math.cos(a), Math.sin(a), 0.7 + 0.5 * ((k * 37) % 11) / 11]; });
        grupo.add(vivos.chispas);
      }

      colocar(T, vivos, d);
      return { tocables: [buje, cuerpo], manijas: [agarre], aria: alt(d) };
    },
    tocar: o => (o && o.userData.que === 'canastilla' ? 'La canastilla cuelga de P: arrástrala por la rueda.'
      : o && o.userData.que === 'lampara' ? 'La lámpara está en O y alumbra hacia los dos lados de la recta OP.'
        : o && o.userData.que === 'centro' ? 'O, el centro de la rueda. El radio mide 1.' : ''),
    mover(T, grupo, d, e, h) {
      const vivos = grupo.userData.vivos;
      if (!vivos || vivos.caso !== casoDe(d)) return false;
      colocar(T, vivos, d);
      if (this && this.est) mecer(this.est, vivos, d.g || 0);
      return true;
    },
  };

  // Pone cada cosa en su lugar para el θ de los datos (con los valores del motor): sirve al armar y en cada cuadro.
  const Y = { x: 0, y: 1, z: 0 };
  function poner(T, palo, cabeza, de, a) {
    const v = new T.Vector3(a[0] - de[0], a[1] - de[1], a[2] - de[2]), L = v.length(), r = palo.userData.r;
    if (L < 0.03) { palo.visible = false; if (cabeza) cabeza.visible = false; return; }
    const u = v.clone().normalize(), largoP = cabeza ? Math.min(0.17, L * 0.5) : 0, fin = new T.Vector3(...de).addScaledVector(u, L - largoP);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(Y.x, Y.y, Y.z), u);
    palo.visible = true; palo.position.set(de[0], de[1], de[2]).addScaledVector(u, (L - largoP) / 2); palo.quaternion.copy(q); palo.scale.set(r, L - largoP, r);
    if (cabeza) { const rc = cabeza.userData.r; cabeza.visible = true; cabeza.position.copy(fin).addScaledVector(u, largoP / 2); cabeza.quaternion.copy(q); cabeza.scale.set(rc, largoP, rc); }
  }
  function colocar(T, vivos, d) {
    const e = escena(d), g = d.g || 0, p = e.p, h = vivos.h, V = (x, y, z) => new T.Vector3(x, y, z);
    vivos.rueda.rotation.z = rad(g);
    vivos.canasta.position.set(e.P[0], e.P[1], 0);
    const m4 = new T.Matrix4();
    for (let k = 1; k <= 7; k++) { const a = rad(g + 45 * k); m4.makeTranslation(R * Math.cos(a), R * Math.sin(a) - 0.2, CUELGA); vivos.adorno.setMatrixAt(k - 1, m4); }
    vivos.adorno.instanceMatrix.needsUpdate = true;
    poner(T, vivos.radio, null, [0, 0, 0], e.P);
    // El arco θ: la espiral se muestra hasta |θ| (en espejo si θ < 0, para que vaya en sentido horario).
    const seg = Math.round(Math.min(AMAX, Math.abs(g)) / AMAX * 240);
    vivos.arco.geometry.setDrawRange(0, seg * vivos.arcoPorSeg); vivos.arco.scale.y = g < 0 ? -1 : 1; vivos.arco.visible = seg > 0;
    const segS = Math.abs(g) <= 360 ? Math.round(Math.abs(g) / 3) : 0;   // con vueltas, solo la espiral
    vivos.sector.geometry.setDrawRange(0, segS * 3); vivos.sector.scale.y = g < 0 ? -1 : 1; vivos.sector.visible = segS > 0;
    const fin = e.arco[e.arco.length - 1], antes = e.arco[Math.max(0, e.arco.length - 3)];
    // La punta del arco, en su extremo y en la dirección en que avanza (antihoraria si θ > 0).
    const pa = vivos.arcoPunta; pa.visible = Math.abs(g) >= 8;
    if (pa.visible) {
      const u = V(fin[0] - antes[0], fin[1] - antes[1], 0).normalize(), L = 0.16, rc = pa.userData.r;
      pa.position.set(fin[0], fin[1], 0.02).addScaledVector(u, -L / 2); pa.quaternion.setFromUnitVectors(V(0, 1, 0), u); pa.scale.set(rc, L, rc);
    }
    // Rótulos: θ al medio del arco (o al final, si cuenta vueltas o dice el valor); P afuera de la rueda.
    const caso = vivos.caso, aT = caso === 'vueltas' || caso === 'notables' || Math.abs(g) > 360 ? g : g / 2, rT = Math.max(0.3, rArco(aT) - 0.26);
    h.moverEtiqueta(vivos.etq.theta, V(rT * Math.cos(rad(aT)), rT * Math.sin(rad(aT)), 0), caso === 'vueltas' || caso === 'notables' ? `${f(g, 0)}°` : 'θ');
    h.moverEtiqueta(vivos.etq.P, V(e.P[0] * (1 + 0.5 / R), e.P[1] * (1 + 0.5 / R), 0));
    if (caso === 'tangente') {
      const c = Math.cos(rad(g)), s = Math.sin(rad(g)), t = e.tangente;
      // El haz: la recta OP de lado a lado; del lado que toca la pared, termina en ella.
      let t1 = -2.9, t2 = 2.9;
      if (t && t.visible) { const tw = R / c; if (tw > 0) t2 = tw; else t1 = tw; }
      poner(T, vivos.haz, null, [t1 * c, t1 * s, 0], [t2 * c, t2 * s, 0]);
      const hay = !!(t && t.visible);
      vivos.T.visible = hay; if (vivos.mancha) vivos.mancha.visible = hay;
      if (hay) {
        vivos.T.position.set(R + 0.02, t.a[1], 0); if (vivos.mancha) vivos.mancha.position.set(R + 0.03, t.a[1], 0);
        poner(T, vivos.tan, vivos.tanPunta, [R + 0.03, 0, 0], [R + 0.03, t.a[1], 0]);
        h.moverEtiqueta(vivos.etq.tan, V(R + 0.5, t.a[1] / 2 + (Math.abs(t.a[1]) < 0.3 ? 0.3 : 0), 0));
        h.moverEtiqueta(vivos.etq.T, V(R + 0.3, t.a[1] + (t.a[1] >= 0 ? 0.2 : -0.2), 0));
      } else { vivos.tan.visible = false; vivos.tanPunta.visible = false; }
      vivos.etq.tan.style.visibility = hay ? '' : 'hidden'; vivos.etq.T.style.visibility = hay ? '' : 'hidden';
      return;
    }
    const Z = 0.04, z = q => [q[0], q[1], Z];      // las flechas, apenas delante del aro, sobre la canastilla
    poner(T, vivos.sen, vivos.senPunta, z(e.seno.de), z(e.seno.a));
    poner(T, vivos.cos, vivos.cosPunta, z(e.coseno.de), z(e.coseno.a));
    poner(T, vivos.sombraCos, vivos.sombraPunta, [0, PISO + 0.03, 0], [e.sombra.a[0], PISO + 0.03, 0]);
    vivos.sombra.position.set(e.P[0], PISO + 0.012, 0);
    const cp = vivos.caida.geometry.attributes.position; cp.setXYZ(0, e.P[0], e.P[1] - 0.36, 0); cp.setXYZ(1, e.P[0], PISO, 0); cp.needsUpdate = true; vivos.caida.computeLineDistances();
    const sx = Math.abs(p.cos) < 1e-9 ? 1 : Math.sign(p.cos), sy = Math.abs(p.sen) < 1e-9 ? 1 : Math.sign(p.sen);
    h.moverEtiqueta(vivos.etq.sen, V(e.P[0] + 0.72 * sx, e.P[1] / 2, 0), caso === 'signos' ? `sen ${signo(p.sen)}` : caso === 'notables' ? (p.textos.sen || f(p.sen)) : 'sen θ');
    h.moverEtiqueta(vivos.etq.cos, V(e.P[0] / 2, e.P[1] + (caso === 'notables' || Math.abs(p.cos) < 0.6 ? -0.32 : 0.3) * sy, 0),   // cerca de la vertical, adentro: no choca con P
      caso === 'signos' ? `cos ${signo(p.cos)}` : caso === 'notables' ? (p.textos.cos || f(p.cos)) : 'cos θ');
    vivos.etq.sen.style.visibility = Math.abs(p.sen) < 1e-9 && caso !== 'signos' && caso !== 'notables' ? 'hidden' : '';
    vivos.etq.cos.style.visibility = Math.abs(p.cos) < 1e-9 && caso !== 'signos' && caso !== 'notables' ? 'hidden' : '';
    if (vivos.cuadros) vivos.cuadros.forEach((m, k) => { m.material.opacity = p.cuadrante === k + 1 ? 0.2 : 0.03; });
  }

  // La canastilla se mece cuando la rueda arranca, frena o cambia de sentido (péndulo amortiguado, marco). Sin movimiento
  // reducido ni modo ahorro; P, el punto del que cuelga, no se mueve por esto.
  function mecer(est, vivos, g) {
    if (vivos.quieto || typeof requestAnimationFrame !== 'function') return;
    const t = performance.now(), m = est.mece || (est.mece = { x: 0, v: 0, w: 0, g, t, corre: false });
    const dt = Math.max(0.008, Math.min(0.1, (t - m.t) / 1000)), w = Math.max(-400, Math.min(400, (g - m.g) / dt));
    m.v += -0.0009 * (w - m.w); m.w = w; m.g = g; m.t = t;
    m.v = Math.max(-2, Math.min(2, m.v));
    if (m.corre) return;
    m.corre = true; let antes = performance.now();
    const paso = () => {
      const ahora = performance.now(), h = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
      if (!est.grupo || est.grupo.userData.vivos !== vivos || est.soltado) { m.corre = false; return; }
      // Péndulo de 1,1 s con ζ = 0,22: se mece dos o tres veces y se asienta. Sin tirones de entrada (tope de 0,35 rad).
      const w0 = 2 * Math.PI / 1.1, z = 0.22, n = Math.max(1, Math.round(h * 1000));
      for (let i = 0; i < n; i++) { const a = -w0 * w0 * m.x - 2 * z * w0 * m.v; m.v += a / 1000; m.x += m.v / 1000; }
      m.x = Math.max(-0.35, Math.min(0.35, m.x));
      vivos.colgante.rotation.z = m.x; vivos.h.pedir();
      if (Math.abs(m.x) < 0.002 && Math.abs(m.v) < 0.01) { vivos.colgante.rotation.z = 0; m.x = 0; m.v = 0; m.corre = false; vivos.h.pedir(); return; }
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  // Reto logrado: la canastilla late y saltan chispas desde P (un «paso», 900 ms). Nada bloquea.
  function festejar(vivos) {
    const A = Kit.ambiente3d;
    if (!vivos || vivos.quieto || !A) return;
    A.pulso(vivos.cuerpo);
    const p = vivos.chispas; if (!p) return;
    const pos = p.geometry.attributes.position, dir = p.userData.dir, c = vivos.canasta.position;
    p.visible = true;
    A.transicion({ k: 0 }, { k: 1 }, A.DUR.paso, 'llegar', x => {
      dir.forEach(([dx, dy, rap], k) => pos.setXYZ(k, c.x + dx * (0.25 + 0.55 * rap * x.k), c.y - 0.2 + dy * (0.25 + 0.55 * rap * x.k) - 0.25 * x.k * x.k, 0.25));
      pos.needsUpdate = true; p.material.opacity = x.k < 0.2 ? x.k / 0.2 : 1 - (x.k - 0.2) / 0.8; vivos.h.pedir();
    }, () => { p.visible = false; vivos.h.pedir(); });
  }

  // Cada montaje lleva su estado (el péndulo) y, en el laboratorio, festeja cuando aparece un reto logrado
  // («.te-invita.logrado», app/teoria.js) junto a esta figura.
  function montar(el, op) {
    const est = {};
    const spec = Object.create(SPEC); spec.est = est;
    const vivosDe = () => est.grupo && est.grupo.userData.vivos;
    let obs = null;
    if (typeof MutationObserver === 'function') {
      let zona = el; while (zona && !(zona.querySelector && zona.querySelector('.te-zona'))) zona = zona.parentElement;
      zona = zona && zona.querySelector('.te-zona');
      if (zona) {
        obs = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches && n.matches('.te-invita.logrado')) { festejar(vivosDe()); return; } });
        obs.observe(zona, { childList: true, subtree: true });
      }
    }
    const m = Kit.vivo3d.montar(el, spec, op), soltar = m.soltar;
    m.soltar = function () { est.soltado = true; if (obs) obs.disconnect(); return soltar.apply(this, arguments); };
    return m;
  }

  return { id: 'trig-noria-3d', dibujar, alt, montar, escena, girar, forma, NOTABLES, CASOS, TMAX };
});
