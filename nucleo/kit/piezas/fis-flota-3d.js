/*
 * Pieza «fis-flota-3d» (Mesa 3.0, 17 dic 2026): un tanque de vidrio con uno o dos líquidos sobre un mesón de madera, y
 * un cubo que baja despacio hasta flotar, quedar entre dos líquidos o irse al fondo. Es la figura de la mesa «El cubo en
 * el tanque» de fisica.fluidos.
 *
 * Afirmación de la figura: dónde queda el cubo, cuánto de él está sumergido (V_s) y cuánto valen el empuje, el peso y la
 * fuerza del fondo los calcula nucleo/flotacion3d.js (regla 1); la pieza no sabe física: dibuja lo que le pasan. Girar
 * no cambia la figura.
 *
 * datos = {                                  (largos en metros, desde el fondo del tanque; fuerzas en newtons)
 *   tanque:   { base, alto },
 *   capas:    [{ id, nombre, de, a }],       // líquidos de abajo hacia arriba: 'agua', 'mar', 'aceite' o 'mercurio'
 *   cuerpo:   'madera',                      // corcho, madera, hielo, aluminio, hierro u oro (su material)
 *   lado, z,                                 // lado del cubo y altura de su base
 *   E, W, N,                                 // empuje, peso (m · g) y fuerza del fondo (0 si no se apoya)
 *   t, toque,                                // avance de la bajada (0–100) y el t en que la base toca la superficie
 *   quieto,                                  // llegó a su lugar: la pieza lo marca con un destello de V_s
 *   textos:   { E, W, N, V, cuerpo, capas: [texto por capa], final },   // los rótulos, con los números de la lectura
 *   vista, alt,
 * }
 *
 * Colores (regla 4, los de la unidad): E violeta (c-f), el peso m · g carmín (c-h), V_s turquesa (c-i): la parte hundida
 * del cubo va envuelta en un turquesa translúcido. N, los líquidos y el resto, en tonos de la cáscara o del material
 * (agua celeste pálido, agua de mar gris verdoso, aceite paja, mercurio plata), separados de los colores de variable
 * (ΔE00 ≥ 15 en claro y en oscuro; lo comprueba la prueba). Cada líquido lleva su nombre y su densidad escritos.
 *
 * Escenario (tercera vuelta de la Mesa 1.0 como vara): la atmósfera común (luz de estudio, brillo, entrada, inercia), un
 * mesón de madera que se pierde hacia el fondo con la sombra del tanque pintada, una pared de azulejos atrás, el vidrio
 * del tanque con reflejo y una regla grabada de 10 en 10 cm. El cubo tiene su material: vetas en la madera, granos en el
 * corcho, el hielo translúcido, los metales con brillo.
 *
 * Momentos que explican solos: cuando el cubo toca el líquido sale una onda desde sus bordes (la calcula la pieza a partir
 * de t y toque, sin reloj propio); cuando llega a su lugar, el volumen sumergido destella una vez (0,6 s) y aparece el
 * rótulo final («Flota: E = m · g»). Las medidas no se exageran: el destello solo aclara el turquesa. Sin onda ni
 * destello en modo ahorro o con movimiento reducido.
 *
 * Presupuesto (docs/3d.md): mesón, pared, tanque (vidrio, reflejo, aristas, regla), hasta 2 líquidos con su superficie,
 * cubo y su envoltura, 3 flechas y la onda: unas 22 mallas, pocos cientos de triángulos.
 * Animación (docs/3d.md §6): forma(datos) depende del cuerpo, del líquido y del lado; mover sube o baja el cubo, estira
 * las flechas, cambia la envoltura, la onda y el texto de los rótulos, sin rearmar la escena.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, root);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, root) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const S = 7.5;                                     // unidades de la escena por metro
  const VISTA = { giro: -24, inclinacion: 14 };
  const LARGO_W = 1.25;                            // largo de la flecha del peso (las otras, en proporción)
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  // Líquidos y cuerpos: color del material (no de variable), opacidad y brillo.
  const LIQ = {
    agua: { claro: '#86b8dc', oscuro: '#5f93b8', op: 0.5 },
    mar: { claro: '#8db3c0', oscuro: '#628a99', op: 0.56 },
    aceite: { claro: '#ecd27c', oscuro: '#b9a55a', op: 0.52 },
    mercurio: { claro: '#b4b8bf', oscuro: '#9aa0a8', op: 0.56, brillo: 120 },
  };
  const CUERPO = {
    corcho: { color: '#d6c3a5', veta: 'granos', brillo: 4 },
    madera: { color: '#8f7560', veta: 'vetas', brillo: 10 },
    hielo: { color: '#e6f0f6', op: 0.78, brillo: 110 },
    aluminio: { color: '#c3c7cc', brillo: 90 },
    hierro: { color: '#55585f', brillo: 60 },
    oro: { color: '#d4bc5a', brillo: 120 },
  };
  const MUNDO = {
    claro: { meson: '#caa47c', veta: '#b58d66', sombra: '52,36,58', azulejo: '#efe7df', junta: '#ded2c6', arista: '#5b4d68', aristaA: 0.5,
      vidrio: '#e9eef3', vidrioA: 0.08, reflejoA: 0.8, regla: '#5b4d68', onda: '#ffffff' },
    oscuro: { meson: '#5a4638', veta: '#4a392d', sombra: '8,4,14', azulejo: '#33293f', junta: '#2a2234', arista: '#d8cfe4', aristaA: 0.45,
      vidrio: '#c9c2d6', vidrioA: 0.06, reflejoA: 0.35, regla: '#d8cfe4', onda: '#f1ebf7' },
  };
  const DESTELLO = 600;
  const SEPARA = 0.46;                             // distancia mínima entre dos rótulos de la columna (u de la escena)                             // ms
  const vistaDe = d => d.vista || VISTA;
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lista = x => (Array.isArray(x) ? x : []);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Física (z hacia arriba, desde el fondo del tanque) → escena (y hacia arriba, centrada en el tanque).
  const yDe = (d, z) => (z - d.tanque.alto * 0.56) * S;     // el centro, un poco arriba: ahí pasa lo importante
  const hundido = d => { const sup = lista(d.capas).length ? d.capas[d.capas.length - 1].a : 0; return Math.max(0, Math.min(d.z + d.lado, sup) - d.z); };
  // El peso mide LARGO_W, o menos en un cubo chico: que su punta no pase mucho del fondo cuando el cubo se apoya ahí.
  const largos = d => { const L = Math.min(LARGO_W, d.lado * S / 2 + 0.45), k = d.W > 0 ? L / d.W : 0; return { E: d.E * k, W: d.W * k, N: d.N * k }; };
  // La onda: de 0 a 1 en los 30 % de bajada que siguen al toque; null fuera de ese tramo.
  const ondaDe = d => { const p = (d.t - d.toque) / 30; return d.t < 100 && p >= 0 && p <= 1 ? p : null; };

  function alt(d) { return d.alt || 'Un cubo en un tanque con líquido: se gira con el dedo.'; }

  // ---------- Respaldo plano (vista de frente) ----------
  function plano(d) {
    const W = 320, H = 300, k = 300, x0 = W / 2, y0 = 250;
    const X = x => x0 + x * k, Y = z => y0 - z * k, b = d.tanque.base / 2;
    const l = largos(d), sube = hundido(d);
    return {
      W, H,
      tanque: { x: X(-b), y: Y(d.tanque.alto), w: 2 * b * k, h: d.tanque.alto * k },
      capas: lista(d.capas).map((c, i) => ({ id: c.id, x: X(-b), y: Y(c.a), w: 2 * b * k, h: (c.a - c.de) * k, texto: lista((d.textos || {}).capas)[i] || c.nombre })),
      cubo: { x: X(-d.lado / 2), y: Y(d.z + d.lado), w: d.lado * k, h: d.lado * k },
      sumergido: sube > 0 ? { x: X(-d.lado / 2), y: Y(d.z + sube), w: d.lado * k, h: sube * k } : null,
      flechas: [
        { id: 'E', de: [X(0), Y(d.z + sube / 2)], a: [X(0), Y(d.z + sube / 2) - l.E * 60], color: 'c-f' },
        { id: 'W', de: [X(0), Y(d.z + d.lado / 2)], a: [X(0), Y(d.z + d.lado / 2) + l.W * 60], color: 'c-h' },
        { id: 'N', de: [X(d.lado * 0.36), Y(d.z)], a: [X(d.lado * 0.36), Y(d.z) - l.N * 60], color: null },
      ].filter(f => Math.abs(f.a[1] - f.de[1]) > 1),
    };
  }
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  function dibujar(d) {
    const p = plano(d), T = d.textos || {}, partes = [];
    for (const c of p.capas) {
      const L = LIQ[c.id] || LIQ.agua;
      partes.push(`<rect x="${n(c.x)}" y="${n(c.y)}" width="${n(c.w)}" height="${n(c.h)}" fill="${L.claro}" fill-opacity="${L.op + 0.2}"/>`);
      partes.push(`<text x="${n(c.x + c.w - 6)}" y="${n(c.y + c.h - 8)}" text-anchor="end" font-size="13" fill="currentColor">${esc(c.texto)}</text>`);
    }
    partes.push(`<rect x="${n(p.tanque.x)}" y="${n(p.tanque.y)}" width="${n(p.tanque.w)}" height="${n(p.tanque.h)}" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="2"/>`);
    const m = CUERPO[d.cuerpo] || CUERPO.madera;
    partes.push(`<rect class="kit-cubo" x="${n(p.cubo.x)}" y="${n(p.cubo.y)}" width="${n(p.cubo.w)}" height="${n(p.cubo.h)}" fill="${m.color}" stroke="currentColor" stroke-width="1.5"/>`);
    if (p.sumergido) {
      const s = p.sumergido;
      partes.push(`<rect class="kit-vs" x="${n(s.x - 2)}" y="${n(s.y)}" width="${n(s.w + 4)}" height="${n(s.h)}" fill="${col('c-i')}" fill-opacity="0.3" stroke="${col('c-i')}" stroke-width="2"/>`);
      if (T.V) partes.push(`<text x="${n(s.x + s.w + 8)}" y="${n(s.y + s.h / 2 + 5)}" font-size="14" font-weight="700" fill="${col('c-i')}">${esc(T.V)}</text>`);
    }
    for (const f of p.flechas) {
      const dir = Math.sign(f.a[1] - f.de[1]);
      partes.push(`<g class="kit-flecha"><line x1="${n(f.de[0])}" y1="${n(f.de[1])}" x2="${n(f.a[0])}" y2="${n(f.a[1] - dir * 8)}" stroke="${col(f.color)}" stroke-width="3"/><polygon points="${n(f.a[0])},${n(f.a[1])} ${n(f.a[0] - 6)},${n(f.a[1] - dir * 10)} ${n(f.a[0] + 6)},${n(f.a[1] - dir * 10)}" fill="${col(f.color)}"/></g>`);
      const t = T[f.id];
      if (t) partes.push(`<text x="${n(f.a[0] + (f.id === 'W' ? 10 : -10))}" y="${n(f.a[1] + 4)}" text-anchor="${f.id === 'W' ? 'start' : 'end'}" font-size="14" font-weight="700" fill="${col(f.color)}">${esc(t)}</text>`);
    }
    if (T.cuerpo) partes.push(`<text x="${n(p.cubo.x + p.cubo.w / 2)}" y="${n(p.cubo.y - 8)}" text-anchor="middle" font-size="13" fill="currentColor">${esc(T.cuerpo)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.W} ${p.H}" width="${p.W}" height="${p.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista de frente." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // ---------- Texturas de lienzo (mesón, azulejos, reflejo, material del cubo) ----------
  const lienzo = n => { const cv = document.createElement('canvas'); cv.width = cv.height = n; return [cv, cv.getContext('2d')]; };
  const textura = (T, cv) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
  function azar(s) { let q = s >>> 0; return () => { q = (q * 1664525 + 1013904223) >>> 0; return q / 4294967296; }; }
  // Mesón de madera: tablones con vetas, la sombra suave del tanque al centro y un borde que se funde con el fondo.
  function texturaMeson(T, M, mancha) {
    const N = 512, [cv, g] = lienzo(N), r = azar(7);
    g.fillStyle = M.meson; g.fillRect(0, 0, N, N);
    const tablon = N / 8;
    for (let i = 0; i < 8; i++) {
      g.strokeStyle = M.veta; g.globalAlpha = 0.55; g.lineWidth = 1.2;
      for (let k = 0; k < 6; k++) {
        const y = i * tablon + 6 + r() * (tablon - 12), a = 2 + r() * 4, f = 0.01 + r() * 0.02;
        g.beginPath(); for (let x = 0; x <= N; x += 8) g.lineTo(x, y + a * Math.sin(x * f + i)); g.stroke();
      }
      g.globalAlpha = 0.9; g.lineWidth = 2; g.beginPath(); g.moveTo(0, i * tablon); g.lineTo(N, i * tablon); g.stroke();
    }
    g.globalAlpha = 1;
    const s = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N * mancha * 0.85);
    s.addColorStop(0, `rgba(${M.sombra},0.34)`); s.addColorStop(0.6, `rgba(${M.sombra},0.16)`); s.addColorStop(1, `rgba(${M.sombra},0)`);
    g.fillStyle = s; g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = 'destination-in';
    const a = g.createRadialGradient(N / 2, N / 2, N * 0.16, N / 2, N / 2, N / 2);
    a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.6, 'rgba(0,0,0,0.8)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = a; g.fillRect(0, 0, N, N);
    return textura(T, cv);
  }
  // Pared de azulejos detrás del tanque, que se funde hacia arriba y a los lados.
  function texturaPared(T, M) {
    const N = 256, [cv, g] = lienzo(N), paso = N / 8;
    g.fillStyle = M.azulejo; g.fillRect(0, 0, N, N);
    g.strokeStyle = M.junta; g.lineWidth = 2;
    for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * paso, 0); g.lineTo(k * paso, N); g.moveTo(0, k * paso); g.lineTo(N, k * paso); g.stroke(); }
    g.globalCompositeOperation = 'destination-in';
    const a = g.createRadialGradient(N / 2, N * 0.95, N * 0.1, N / 2, N * 0.95, N * 0.75);
    a.addColorStop(0, 'rgba(0,0,0,0.9)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = a; g.fillRect(0, 0, N, N);
    return textura(T, cv);
  }
  let reflejoTex = null;
  function texturaReflejo(T) {
    if (reflejoTex) return reflejoTex;
    const N = 256, [cv, g] = lienzo(N);
    const franja = (x0, x1, inclina, a) => {
      g.save(); g.beginPath(); g.moveTo(x0, N); g.lineTo(x0 + inclina, 0); g.lineTo(x1 + inclina, 0); g.lineTo(x1, N); g.closePath(); g.clip();
      const gr = g.createLinearGradient(x0, 0, x1 + inclina, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, N, N); g.restore();
    };
    franja(N * 0.02, N * 0.08, N * 0.05, 0.6);
    franja(N * 0.1, N * 0.12, N * 0.05, 0.45);
    franja(N * 0.92, N * 0.97, 0, 0.4);
    reflejoTex = textura(T, cv);
    return reflejoTex;
  }
  // Luz del agua en el fondo del tanque (cáusticas): una red de líneas claras y suaves, sobre transparente.
  let causticaTex = null;
  function texturaCaustica(T) {
    if (causticaTex) return causticaTex;
    const N = 256, [cv, g] = lienzo(N), r = azar(11);
    g.lineCap = 'round';
    for (let k = 0; k < 34; k++) {
      let x = r() * N, y = r() * N; const a = r() * Math.PI * 2;
      g.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.35})`; g.lineWidth = 1.5 + r() * 2.5;
      g.beginPath(); g.moveTo(x, y);
      for (let i = 0; i < 5; i++) { const c = a + (r() - 0.5) * 1.6; x += Math.cos(c) * 22; y += Math.sin(c) * 22; g.quadraticCurveTo(x - 6, y + 6, x, y); }
      g.stroke();
    }
    causticaTex = textura(T, cv);
    return causticaTex;
  }
  // Material del cubo: vetas (madera) o granos (corcho), sobre el color del material.
  function texturaCuerpo(T, m) {
    const N = 128, [cv, g] = lienzo(N), r = azar(m.veta === 'vetas' ? 3 : 5);
    g.fillStyle = m.color; g.fillRect(0, 0, N, N);
    if (m.veta === 'vetas') {
      g.strokeStyle = 'rgba(60,40,25,0.35)'; g.lineWidth = 1.5;
      for (let k = 0; k < 9; k++) { const y = 6 + k * 14 + r() * 6; g.beginPath(); for (let x = 0; x <= N; x += 6) g.lineTo(x, y + 3 * Math.sin(x * 0.06 + k)); g.stroke(); }
    } else {
      for (let k = 0; k < 260; k++) { g.fillStyle = r() < 0.5 ? 'rgba(90,60,30,0.3)' : 'rgba(255,255,255,0.25)'; g.fillRect(r() * N, r() * N, 1 + r() * 2.5, 1 + r() * 2.5); }
    }
    return textura(T, cv);
  }

  const forma = d => JSON.stringify([d.cuerpo, lista(d.capas).map(c => [c.id, c.de, c.a]), d.lado, vistaDe(d)]);

  // Ubica lo que se mueve: el cubo, su envoltura turquesa, las flechas, la onda y los rótulos.
  function ubicar(T, u, d, h) {
    const a = d.lado * S, yc = yDe(d, d.z + d.lado / 2), sube = hundido(d) * S, yb = yDe(d, d.z);
    u.cubo.position.set(0, yc, 0);
    u.aristas.position.copy(u.cubo.position);
    u.env.visible = u.envA.visible = sube > 1e-6;
    if (sube > 1e-6) {
      u.env.scale.set(a * 1.06, sube, a * 1.06); u.env.position.set(0, yb + sube / 2, 0);
      u.envA.scale.copy(u.env.scale); u.envA.position.copy(u.env.position);
    }
    const l = largos(d), arriba = new T.Vector3(0, 1, 0), abajo = new T.Vector3(0, -1, 0);
    const poner = (f, de, dir, largo) => {
      f.g.visible = largo > 0.04;
      if (!f.g.visible) return;
      const punta = Math.min(0.26, largo * 0.45);
      f.cuerpo.scale.set(1, Math.max(1e-4, largo - punta), 1); f.cuerpo.position.copy(de).addScaledVector(dir, (largo - punta) / 2);
      f.cuerpo.quaternion.setFromUnitVectors(arriba, dir);
      f.cono.scale.set(1, punta, 1); f.cono.position.copy(de).addScaledVector(dir, largo - punta / 2);
      f.cono.quaternion.setFromUnitVectors(arriba, dir);
    };
    // E y m · g, en el eje del cubo, apenas corridas a cada lado para que no se tapen entre sí.
    const deE = new T.Vector3(-0.08, yb + sube / 2, 0), deW = new T.Vector3(0.08, yc, 0), deN = new T.Vector3(a * 0.36, yb, 0);
    poner(u.fE, deE, arriba, l.E);
    poner(u.fW, deW, abajo, l.W);
    // La fuerza del fondo, desde la cara de abajo del cubo y hacia arriba (sobre el cubo, como en un diagrama de cuerpo libre).
    poner(u.fN, deN, arriba, l.N);
    const T0 = d.textos || {}, lado = a / 2 + 0.34;
    const rot = (el, pos, texto, ver) => { if (!el) return; h.moverEtiqueta(el, pos, texto || ''); if (el.style) el.style.visibility = ver && texto ? '' : 'hidden'; };
    // Los rótulos del cubo, en una columna a su derecha y en el orden de la figura (E arriba, Vₛ al medio, m · g abajo),
    // separados lo justo para no pisarse; los de los líquidos y la fuerza del fondo, a la izquierda.
    const yV = yb + sube / 2, yE = Math.max(yb + sube / 2 + l.E * 0.8, yV + SEPARA), yW = Math.min(yc - l.W * 0.8, yV - SEPARA);
    const xd = lado + 0.3;
    rot(u.rE, new T.Vector3(xd, yE, 0), T0.E, l.E > 0.04);
    rot(u.rV, new T.Vector3(xd, yV, 0), T0.V, sube > 1e-6);
    rot(u.rW, new T.Vector3(xd, yW, 0), T0.W, true);
    rot(u.rN, new T.Vector3(-lado - 0.9, yDe(d, 0) - 0.3, 0), T0.N, l.N > 0.04);
    // El cubo y lo que le pasó, arriba del tanque y quieto: no choca con los rótulos que se mueven con el cubo.
    rot(u.rC, new T.Vector3(0, yDe(d, d.tanque.alto) + 0.75, 0), d.quieto && T0.final ? T0.final : T0.cuerpo, true);
    // La onda: un anillo que sale desde los bordes del cubo sobre la superficie, y se apaga.
    if (u.onda) {
      const p = u.extras ? ondaDe(d) : null;
      u.onda.visible = p !== null;
      if (p !== null) { const r = 1 + p * 2.2; u.onda.scale.set(r, r, 1); u.onda.material.opacity = 0.95 * (1 - p); }
    }
    // El destello del volumen sumergido al llegar (una vez por llegada), con el reloj de la página.
    if (d.quieto && !u.llego && u.extras && h.pedir) {
      const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
      const paso = () => {
        if (!u.env.parent) return;
        const k = ((typeof performance !== 'undefined' ? performance : Date).now() - t0) / DESTELLO;
        const b = k >= 1 ? 0 : Math.sin(Math.PI * k);
        u.env.material.opacity = 0.16 + 0.34 * b;
        u.env.material.emissive.copy(u.turquesa).multiplyScalar(0.6 * b);
        h.pedir();
        if (k < 1 && typeof requestAnimationFrame === 'function') requestAnimationFrame(paso);
      };
      paso();
    }
    u.llego = !!d.quieto;
  }

  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([lista(d.capas).map(c => c.id), d.vista || null]),
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const u = grupo.userData && grupo.userData.flota;
      if (!u || u.forma !== forma(d)) return false;
      ubicar(T, u, d, h);
      return true;
    },
    distancia: 8.6, distMin: 4.5, distMax: 15,
    // Atmósfera común: luz de estudio, brillo, entrada y giro con inercia. La sombra la trae el mesón, pintada.
    ambiente: { suelo: false },
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), M = MUNDO[osc ? 'oscuro' : 'claro'], tinta = h.varCss('--ink', '#2d2340');
      const extras = !h.ahorro && !reducido();
      const u = { forma: forma(d), extras, llego: !!d.quieto, turquesa: new T.Color(h.varCss('--c-i', VAR['c-i'])) };
      grupo.userData = { flota: u };
      const B = d.tanque.base * S, Al = d.tanque.alto * S, yF = yDe(d, 0), vidrio = 0.05;
      // El lugar: mesón de madera y pared de azulejos (tonos de la cáscara; acompañan y no compiten).
      // En la mesa nueva (h.estudio) no se pintan: el lugar lo pone ella, y pintarlos en cada cambio del lado costaba caro.
      if (!h.estudio) {
      const meson = new T.Mesh(new T.PlaneGeometry(12, 12), new T.MeshBasicMaterial({ map: texturaMeson(T, M, (B + 0.8) / 12), transparent: true, depthWrite: false }));
      meson.rotation.x = -Math.PI / 2; meson.position.y = yF - vidrio - 0.01; meson.renderOrder = -2; meson.raycast = () => {};
      grupo.add(meson);
      const pared = new T.Mesh(new T.PlaneGeometry(9, 6), new T.MeshBasicMaterial({ map: texturaPared(T, M), transparent: true, depthWrite: false }));
      pared.position.set(0, yF + 3 - 0.02, -B / 2 - 1.6); pared.renderOrder = -2; pared.raycast = () => {};
      grupo.add(pared);
      }
      // El tanque: base de vidrio grueso, caras muy tenues, aristas, reflejo y una regla de 10 en 10 cm.
      const fondo = new T.Mesh(new T.BoxGeometry(B + 0.08, vidrio * 2, B + 0.08), h.material(M.vidrio, { transparent: true, opacity: 0.45 }));
      fondo.position.y = yF - vidrio; grupo.add(fondo);
      const caja = new T.BoxGeometry(B, Al, B);
      const paredes = new T.Mesh(caja, h.material(M.vidrio, { transparent: true, opacity: M.vidrioA, depthWrite: false, side: T.DoubleSide }));
      paredes.position.y = 0; paredes.raycast = () => {}; grupo.add(paredes);
      const aristas = new T.LineSegments(new T.EdgesGeometry(caja), new T.LineBasicMaterial({ color: new T.Color(M.arista), transparent: true, opacity: M.aristaA }));
      grupo.add(aristas);
      if (!h.ahorro) {
        const reflejo = new T.Mesh(caja, new T.MeshBasicMaterial({ map: texturaReflejo(T), transparent: true, opacity: M.reflejoA, depthWrite: false }));
        reflejo.renderOrder = 3; reflejo.raycast = () => {}; grupo.add(reflejo);
      }
      const marcas = [];
      for (let k = 0; k <= Math.round(d.tanque.alto * 10); k++) {
        const y = yDe(d, k / 10), x = -B / 2, z = B / 2, l = k % 5 === 0 ? 0.22 : 0.12;
        marcas.push(new T.Vector3(x, y, z), new T.Vector3(x + l, y, z));
      }
      grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(marcas), new T.LineBasicMaterial({ color: new T.Color(M.regla), transparent: true, opacity: 0.6 })));
      // Los líquidos: cada capa con su color, y su superficie un poco más clara. Su nombre y su densidad, escritos.
      const T0 = d.textos || {};
      lista(d.capas).forEach((c, i) => {
        const L = LIQ[c.id] || LIQ.agua, alto = (c.a - c.de) * S, en = 0.015;
        const m = new T.Mesh(new T.BoxGeometry(B - 2 * en, alto, B - 2 * en), h.material(L[osc ? 'oscuro' : 'claro'], Object.assign({ transparent: true, opacity: L.op, depthWrite: false }, !h.ahorro && L.brillo ? { shininess: L.brillo } : {})));
        m.position.y = yDe(d, (c.de + c.a) / 2); m.renderOrder = 1; m.raycast = () => {}; grupo.add(m);
        const sup = new T.Mesh(new T.PlaneGeometry(B - 2 * en, B - 2 * en), h.material(L[osc ? 'oscuro' : 'claro'], Object.assign({ transparent: true, opacity: Math.min(0.9, L.op + 0.18), depthWrite: false, side: T.DoubleSide }, h.ahorro ? {} : { shininess: 140 })));
        sup.rotation.x = -Math.PI / 2; sup.position.y = yDe(d, c.a) - 0.002; sup.renderOrder = 1; sup.raycast = () => {}; grupo.add(sup);
        // El borde de la superficie, claro: dice «aquí empieza el líquido» desde cualquier lado.
        const yS = yDe(d, c.a), h2 = B / 2 - en;
        grupo.add(new T.LineLoop(new T.BufferGeometry().setFromPoints([[-h2, -h2], [h2, -h2], [h2, h2], [-h2, h2]].map(([x, z]) => new T.Vector3(x, yS, z))),
          new T.LineBasicMaterial({ color: new T.Color(M.onda), transparent: true, opacity: osc ? 0.5 : 0.85 })));
        // Agua o agua de mar en el fondo: la luz que dibuja la superficie sobre el fondo del tanque.
        if (i === 0 && (c.id === 'agua' || c.id === 'mar') && !h.ahorro) {
          const cau = new T.Mesh(new T.PlaneGeometry(B - 2 * en, B - 2 * en), new T.MeshBasicMaterial({ map: texturaCaustica(T), transparent: true, opacity: osc ? 0.25 : 0.55, depthWrite: false }));
          cau.rotation.x = -Math.PI / 2; cau.position.y = yF + 0.005; cau.renderOrder = 0; cau.raycast = () => {}; grupo.add(cau);
        }
        const texto = lista(T0.capas)[i] || c.nombre;
        // Fuera del tanque, a la izquierda y hacia el fondo de su capa (22 dic 2026): junto a la superficie chocaba con
        // los rótulos del cubo que flota (Vₛ y m · g), sobre todo en el celular y al girar.
        h.etiqueta(new T.Vector3(-B / 2 - 1.0, yDe(d, c.a) - alto * 0.72, 0), texto);
      });
      // El cubo: su material, y la envoltura turquesa de la parte hundida (V_s).
      const m = CUERPO[d.cuerpo] || CUERPO.madera, a = d.lado * S;
      const opc = {};
      if (m.veta) opc.map = texturaCuerpo(T, m);
      if (m.op) Object.assign(opc, { transparent: true, opacity: m.op });
      if (!h.ahorro && m.brillo) opc.shininess = m.brillo;
      if (d.cuerpo === 'hielo' || d.cuerpo === 'oro') opc.emissive = new T.Color(m.color).multiplyScalar(0.12);
      u.cubo = new T.Mesh(new T.BoxGeometry(a, a, a), h.material(m.veta ? '#ffffff' : m.color, opc));
      u.cubo.renderOrder = m.op ? 2 : 0;
      u.aristas = new T.LineSegments(new T.EdgesGeometry(u.cubo.geometry), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.35 }));
      grupo.add(u.cubo, u.aristas);
      const uno = new T.BoxGeometry(1, 1, 1);
      u.env = new T.Mesh(uno, h.material(u.turquesa.getStyle(), { transparent: true, opacity: 0.16, depthWrite: false, emissive: new T.Color(0, 0, 0) }));
      u.env.renderOrder = 2; u.env.raycast = () => {};
      u.envA = new T.LineSegments(new T.EdgesGeometry(uno), new T.LineBasicMaterial({ color: u.turquesa.clone() }));
      grupo.add(u.env, u.envA);
      // Flechas: asta y punta de largo 1, que ubicar estira. Encima de todo (como en el papel): el cubo no las tapa.
      const flecha = (c, r) => {
        // Transparentes de opacidad 1 para dibujarse después de los líquidos (renderOrder 6), sin que ellos las laven.
        const mat = () => { const x = h.material(c, { transparent: true, opacity: 1 }); x.depthTest = false; x.depthWrite = false; return x; };
        const g = new T.Group(), cuerpo = new T.Mesh(new T.CylinderGeometry(r, r, 1, Math.max(8, h.SEG / 2)), mat()), cono = new T.Mesh(new T.CylinderGeometry(0, r * 2.7, 1, Math.max(8, h.SEG / 2)), mat());
        cuerpo.renderOrder = cono.renderOrder = 6; g.add(cuerpo, cono); grupo.add(g);
        return { g, cuerpo, cono };
      };
      u.fE = flecha(h.varCss('--c-f', VAR['c-f']), 0.045);
      u.fW = flecha(h.varCss('--c-h', VAR['c-h']), 0.045);
      u.fN = flecha(tinta, 0.04);
      // La onda (solo con movimiento): un anillo en la superficie de arriba.
      if (extras && lista(d.capas).length) {
        const sup = d.capas[d.capas.length - 1].a;
        u.onda = new T.Mesh(new T.RingGeometry(a * 0.55, a * 0.55 + 0.09, 40), new T.MeshBasicMaterial({ color: new T.Color(M.onda), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
        u.onda.rotation.x = -Math.PI / 2; u.onda.position.y = yDe(d, sup) + 0.01; u.onda.renderOrder = 4; u.onda.raycast = () => {};
        grupo.add(u.onda);
      }
      // Rótulos con los números de la lectura, del color de su variable; el del cubo, en tinta.
      const ancho = el => { if (el && el.style) el.style.background = 'linear-gradient(color-mix(in srgb,currentColor 8%,transparent),color-mix(in srgb,currentColor 8%,transparent)),var(--card,#fff)'; return el; };
      u.rE = ancho(h.etiqueta(new T.Vector3(), T0.E || '', { color: 'c-f' }));
      u.rW = ancho(h.etiqueta(new T.Vector3(), T0.W || '', { color: 'c-h' }));
      u.rN = h.etiqueta(new T.Vector3(), T0.N || '');
      u.rV = ancho(h.etiqueta(new T.Vector3(), T0.V || '', { color: 'c-i' }));
      u.rC = h.etiqueta(new T.Vector3(), T0.cuerpo || '');
      ubicar(T, u, d, h);
      return { aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-flota-3d', dibujar, alt, montar, plano, girar, forma, ondaDe, largos, LIQ, CUERPO, MUNDO, spec: SPEC };
});
