/*
 * Pieza «fis-pista-3d» (Mesa 1.0, 15 y 16 dic 2026, docs/3d.md): la pista de energía en 3D. Una pista (dos lomas, medio
 * tubo, meseta, rizo, resorte o tobogán) con sus tramos ásperos teñidos, una caja que la recorre y, detrás, las barras de
 * energía (potencial gravitatoria, cinética, calor y, con resorte, elástica). No calcula física (regla 1): la forma de la
 * pista, la posición de la caja y la energía de cada barra salen del motor plantillas/energia/motor.js (pista) y llegan
 * aquí ya calculadas por la mesa de fisica.trabajo-y-energia.
 *
 * Coordenadas de física: x a lo largo de la pista, y la altura, z hacia el que mira (en metros).
 * datos = {
 *   escena, vista: { giro, inclinacion }, escala (metros → unidades de la escena),
 *   geo: { xmin, xmax,                    la geometría que da el motor (pista().geometria):
 *          macizos: [[[x, y]…]…]          polígonos macizos bajo la pista (se extruyen hacia el fondo)
 *          asperos: [{ de, a }]           tramos planos ásperos ([x, y, z])
 *          cintas:  [[[x, y, z]…]]        tramos de pista sin macizo (el rizo)
 *          paredes: [{ x, y, alto, z }]   topes
 *          resorte: { x0, x1, y } | null } resorte: extremo libre sin comprimir y pared
 *   aspero: 0…1                           cuánto se tiñen los tramos ásperos (0: lisos)
 *   resorteX                              dónde está ahora el extremo libre del resorte
 *   h0, rotuloH                           altura de partida (la línea punteada) y su rótulo
 *   rotulos: [{ en: [x, y, z], texto }]   rótulos fijos de la pista (μₖ, R, k)
 *   caja: { x, y, z, ang, tam }           punto de apoyo, inclinación de la pista ahí (grados) y lado del cubo (m)
 *   barras: [{ alto, color, nombre, sub, valor }]  alto en metros de altura equivalente (E / m·g): suman h0; nombre con
 *                                         su subíndice (E y PG) o una palabra sola (Calor); valor ya escrito («40 J»)
 *   arrastre: { control, ademas, min, max }    arrastrar la caja pide { [control]: altura del dedo, ...ademas }
 *   alt
 * }
 * La caja es de prueba (data-prueba en el respaldo): un cubo armado con código.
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
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const ZB = 2.6;                                          // fondo (m) donde están las barras
  const XB = { 3: [-3.2, 0, 3.2], 4: [-3.9, -1.3, 1.3, 3.9] };   // dónde va cada barra a lo largo de la pista (m)
  const BAJA = 0.55;                                       // la escena baja un poco para quedar al centro del cuadro
  const FONDO = 1.6, CINTA = 0.7, VUELTAS = 9, PTS_VUELTA = 10;
  const vistaDe = d => d.vista || { giro: 0, inclinacion: 14 };
  const lista = x => (Array.isArray(x) ? x : []);
  const xbDe = d => XB[lista(d.barras).length] || XB[3];
  // Misma rotación que la escena viva (giro alrededor del eje vertical y después inclinación), en coordenadas de three.js.
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const centro = d => (d.geo ? (d.geo.xmin + d.geo.xmax) / 2 : 0);
  // Física (z hacia el que mira) → three.js (z hacia el que mira también; la escena se centra en x y baja un poco).
  const aTres = (d, x, y, z) => { const k = d.escala || 0.4; return [(x - centro(d)) * k, y * k - BAJA, (z || 0) * k]; };
  // Centro de la caja: el punto de apoyo más medio lado hacia arriba de la pista (la normal a su izquierda).
  function cajaEn(d) {
    const c = d.caja || { x: 0, y: 0, z: 0, ang: 0, tam: 0.6 }, a = rad(c.ang || 0), s = (c.tam || 0.6) / 2;
    return { x: c.x - Math.sin(a) * s, y: c.y + Math.cos(a) * s, z: c.z || 0, giro: c.ang || 0 };
  }
  // El resorte: una hélice del extremo libre a la pared, a media altura de la caja.
  function helice(d) {
    const r = d.geo && d.geo.resorte; if (!r) return [];
    const x0 = d.resorteX === undefined ? r.x0 : d.resorteX, n = VUELTAS * PTS_VUELTA, yc = r.y + 0.3, R = 0.22, pts = [];
    for (let i = 0; i <= n; i++) { const f = i / n, a = 2 * Math.PI * VUELTAS * f; pts.push([x0 + (r.x1 - x0) * f, yc + R * Math.sin(a), R * Math.cos(a)]); }
    return pts;
  }
  const nivel = d => [[d.geo.xmin, d.h0, 0], [d.geo.xmax, d.h0, 0]];

  function alt(d) { return d.alt || 'Una pista con una caja que la recorre y las barras de su energía. Se gira con el dedo.'; }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 240, E = 52, g = d.geo;
    const p2 = (x, y, z) => { const q = girar(aTres(d, x, y, z), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H * 0.72 - (q[1] + BAJA) * E]; };
    const cj = cajaEn(d), s = ((d.caja && d.caja.tam) || 0.6) / 2, cg = rad(cj.giro);
    const esquina = (u, w) => p2(cj.x + u * Math.cos(cg) - w * Math.sin(cg), cj.y + u * Math.sin(cg) + w * Math.cos(cg), cj.z);
    const xb = xbDe(d);
    return {
      W, H,
      macizos: lista(g.macizos).map(m => m.map(p => p2(p[0], p[1], 0))),
      cintas: lista(g.cintas).map(c => c.map(p => p2(p[0], p[1], p[2]))),
      asperos: lista(g.asperos).map(a => [p2(...a.de), p2(...a.a)]),
      paredes: lista(g.paredes).map(w => [p2(w.x, w.y, w.z || 0), p2(w.x, w.y + w.alto, w.z || 0)]),
      resorte: helice(d).map(p => p2(p[0], p[1], 0)),
      nivel: nivel(d).map(p => p2(...p)),
      caja: [esquina(-s, -s), esquina(s, -s), esquina(s, s), esquina(-s, s)],
      rotulos: lista(d.rotulos).map(r => ({ en: p2(...r.en), texto: r.texto })),
      barras: lista(d.barras).map((b, k) => ({ pie: p2(xb[k] + centro(d), 0, -ZB), tope: p2(xb[k] + centro(d), b.alto, -ZB), lleno: p2(xb[k] + centro(d), d.h0, -ZB),
        color: b.color, nombre: b.nombre, sub: b.sub, valor: b.valor, arriba: k % 2 === 1 })),
    };
  }
  const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  function dibujar(d) {
    const pl = plano(d), partes = [];
    for (const b of pl.barras) {
      partes.push(`<line x1="${n(b.pie[0])}" y1="${n(b.pie[1])}" x2="${n(b.lleno[0])}" y2="${n(b.lleno[1])}" stroke="currentColor" stroke-opacity="0.18" stroke-width="14"/>`);
      if (Math.abs(b.tope[1] - b.pie[1]) > 0.2) partes.push(`<line class="kit-barra" x1="${n(b.pie[0])}" y1="${n(b.pie[1])}" x2="${n(b.tope[0])}" y2="${n(b.tope[1])}" stroke="${col(b.color)}" stroke-width="14"/>`);
      partes.push(`<text x="${n(b.lleno[0])}" y="${n(b.lleno[1] - (b.arriba ? 18 : 6))}" fill="${col(b.color)}" font-size="11" font-weight="700" text-anchor="middle">${esc(b.nombre)}${b.sub ? `<tspan baseline-shift="sub" font-size="8">${esc(b.sub)}</tspan>` : ''} ${esc(b.valor)}</text>`);
    }
    for (const m of pl.macizos) partes.push(`<polygon class="kit-pista" points="${pts(m)}" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`);
    for (const c of pl.cintas) partes.push(`<polyline class="kit-pista" points="${pts(c)}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`);
    if (d.aspero > 0) for (const a of pl.asperos) partes.push(`<line class="kit-aspero" x1="${n(a[0][0])}" y1="${n(a[0][1])}" x2="${n(a[1][0])}" y2="${n(a[1][1])}" stroke="${col('c-i')}" stroke-width="6" stroke-opacity="${n(0.35 + 0.65 * d.aspero)}"/>`);
    for (const w of pl.paredes) partes.push(`<line class="kit-pared" x1="${n(w[0][0])}" y1="${n(w[0][1])}" x2="${n(w[1][0])}" y2="${n(w[1][1])}" stroke="currentColor" stroke-width="4"/>`);
    if (pl.resorte.length) partes.push(`<polyline class="kit-resorte" points="${pts(pl.resorte)}" fill="none" stroke="${col('c-o')}" stroke-width="1.5"/>`);
    partes.push(`<line class="kit-nivel" x1="${n(pl.nivel[0][0])}" y1="${n(pl.nivel[0][1])}" x2="${n(pl.nivel[1][0])}" y2="${n(pl.nivel[1][1])}" stroke="currentColor" stroke-dasharray="5 4" stroke-width="1.5"/>`);
    partes.push(`<text x="${n(pl.nivel[0][0] + 4)}" y="${n(pl.nivel[0][1] + 14)}" fill="currentColor" font-size="12" font-weight="700">${esc(d.rotuloH || '')}</text>`);
    for (const r of pl.rotulos) partes.push(`<text x="${n(r.en[0])}" y="${n(r.en[1])}" fill="currentColor" font-size="12" font-weight="700" text-anchor="middle">${esc(r.texto)}</text>`);
    partes.push(`<polygon class="kit-caja" data-prueba="1" points="${pts(pl.caja)}" fill="#2f66b3" stroke="currentColor" stroke-width="1.5"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Qué objetos arma la escena: si no cambia, la animación solo mueve (docs/3d.md §6).
  const forma = d => JSON.stringify([d.escena || '', d.vista || null, d.escala || 0.4, d.geo || null, d.aspero > 0 ? Math.round(d.aspero * 100) : 0,
    lista(d.barras).map(b => b.color || ''), lista(d.rotulos).length]);
  // Cuántas mallas arma la escena viva (presupuesto: 60 como máximo). Lo usa la prueba.
  const mallas = d => { const g = d.geo || {};
    return lista(g.macizos).length + lista(g.cintas).length + lista(g.asperos).length + lista(g.paredes).length + (g.resorte ? 2 : 0)
      + 1 /* pista */ + 1 /* suelo */ + 4 /* dos árboles */ + 2 /* caja y su zona de toque */ + lista(d.barras).length * 2 + 1 /* tablero */ + 1 /* chispas */; };

  // ---------- Mundo (Mesa 1.0, tercera vuelta, 17 dic 2026) ----------
  // Un parque al aire libre: cielo, arena, pista amarilla de tobogán y una caja azul de juguete. Los planos se separan por
  // valor (cielo claro, arena, cuerpo de las pendientes un paso más oscuro, pista luminosa); ningún tono del mundo es un
  // color de variable (regla 4; distancias OKLab medidas: pista y caja quedan a ≥ 0,13 de E_PG, E_C, calor y E_PE en los
  // dos temas). De noche el cielo es de atardecer y la pista baja de luz para no confundirse con el naranja de E_PE.
  const MUNDO = {
    claro: { cielo: ['#a9d3f0', '#d7ebf8', '#f3f9fc'], nube: 'rgba(255,255,255,.75)', campo: '#dccaa2', arena: '#e9d8b4', cuerpo: '#b98b5e', pista: '#f2c12e',
      pared: '#8d6a4a', caja: '#2f66b3', lija: '#8f8a80', tablero: '#f6efe4', copa: '#a9c79b', tronco: '#a07a58' },
    oscuro: { cielo: ['#1c2440', '#2c3356', '#463f66'], nube: 'rgba(255,255,255,.08)', campo: '#3a3040', arena: '#5b4d3d', cuerpo: '#7a5a3c', pista: '#a8861f',
      pared: '#5d4636', caja: '#6fa0ea', lija: '#6d675e', tablero: '#3c3448', copa: '#4f6a55', tronco: '#5d4636' },
  };
  const mundoDe = h => (h.oscuro() ? MUNDO.oscuro : MUNDO.claro);
  const cieloCss = M => `radial-gradient(38% 16% at 22% 20%, ${M.nube}, transparent 70%), radial-gradient(30% 12% at 74% 13%, ${M.nube}, transparent 70%), `
    + `linear-gradient(to bottom, ${M.cielo[0]} 0%, ${M.cielo[1]} 40%, ${M.cielo[2]} 58%, ${M.campo} 66%, ${M.campo} 100%)`;
  // Bordes de pista de un macizo: los lados que no son verticales ni están en el piso.
  const bordesPista = m => {
    const out = [];
    for (let i = 0; i < m.length; i++) {
      const p = m[i], q = m[(i + 1) % m.length];
      if (Math.abs(p[0] - q[0]) < 1e-9 || (Math.abs(p[1]) < 1e-9 && Math.abs(q[1]) < 1e-9)) continue;
      out.push([[p[0], p[1], 0], [q[0], q[1], 0]]);
    }
    return out;
  };
  // Granos de lija para los tramos ásperos (textura de lienzo, sin archivos). Más granos cuanto más áspero.
  function lija(T, aspero) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64);
    let s = 7; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90 + 260 * aspero; i++) { const v = az() < 0.5 ? 150 : 225; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(az() * 64, az() * 64, 1.6, 1.6); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = 1000; /* RepeatWrapping */ t.colorSpace = 'srgb';
    return t;
  }
  // Movimiento de la escena: lo que se mueve solo entre dos estados (la caja que se asienta tras soltarla, las barras que
  // pasan de un valor a otro) y la vida secundaria (chispas de calor donde roza, el golpe del rizo). La física sigue siendo
  // la del motor: mientras corre t, la caja y las barras van exactamente donde dice el motor; el asentamiento solo une dos
  // estados quietos (el dedo suelta y el control redondea al paso; un botón − o +).
  const quieto = h => h.ahorro || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ahoraMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const CHISPAS = 36;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: 8.6, distMin: 4.5, distMax: 14,
    construir(T, grupo, d, e, h) {
      const posH = dd => new T.Vector3(...aTres(dd, dd.geo.xmin + 0.9, dd.h0 - 0.35, FONDO + 0.2));   // bajo la línea, a la izquierda
      grupo.userData.posH = posH;
      const tinta = h.varCss('--ink', '#2d2340');
      const color = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const k = d.escala || 0.4, V = (x, y, z) => new T.Vector3(...aTres(d, x, y, z)), g = d.geo, M = mundoDe(h);
      const ancho = (g.cintas && g.cintas.length ? CINTA * 1.6 : FONDO * 2);
      // Cuerpo de las pendientes: cada polígono bajo la pista, extruido hacia el fondo, un paso más oscuro que la arena.
      for (const m of lista(g.macizos)) {
        const sh = new T.Shape();
        m.forEach((p, i) => { const q = aTres(d, p[0], p[1], 0); if (i) sh.lineTo(q[0], q[1] + BAJA); else sh.moveTo(q[0], q[1] + BAJA); });
        const geo = new T.ExtrudeGeometry(sh, { depth: FONDO * 2 * k, bevelEnabled: false });
        geo.translate(0, -BAJA, -FONDO * k);
        grupo.add(new T.Mesh(geo, h.material(M.cuerpo)));
      }
      // La pista: una sola malla de cintas amarillas sobre lo que recorre la caja (lomas, rampas, piso y rizo).
      const pos = [];
      const cinta = (a, b, w, alza) => {
        const a0 = V(a[0], a[1], a[2] - w / 2), a1 = V(a[0], a[1], a[2] + w / 2), b0 = V(b[0], b[1], b[2] - w / 2), b1 = V(b[0], b[1], b[2] + w / 2);
        for (const v of [a0, a1, b0, b1]) v.y += alza;
        pos.push(...a0.toArray(), ...b0.toArray(), ...b1.toArray(), ...a0.toArray(), ...b1.toArray(), ...a1.toArray());
      };
      for (const m of lista(g.macizos)) for (const [a, b] of bordesPista(m)) cinta(a, b, FONDO * 2, 0.008);
      for (const p of lista(g.piso)) cinta(p.de, p.a, ancho, 0.008);
      for (const c of lista(g.cintas)) for (let i = 0; i + 1 < c.length; i++) cinta(c[i], c[i + 1], CINTA, 0);
      if (pos.length) {
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
        grupo.add(new T.Mesh(geo, h.material(M.pista, { side: T.DoubleSide })));
      }
      // Tramos ásperos: lija (granos de lienzo) teñida de turquesa, el color del calor que nace ahí; lisos, no se ven.
      if (d.aspero > 0) {
        const cAsp = new T.Color(M.lija).lerp(new T.Color(color('c-i')), (0.3 + 0.45 * d.aspero) * (h.oscuro() ? 0.6 : 1)), tex = typeof document !== 'undefined' ? lija(T, d.aspero) : null;
        for (const a of lista(g.asperos)) {
          const largo = Math.hypot(a.a[0] - a.de[0], a.a[1] - a.de[1]) * k;
          const mat = h.material(cAsp, tex ? { map: tex.clone() } : {});
          if (mat.map) { mat.map.needsUpdate = true; mat.map.repeat.set(largo / 0.35, ancho * k / 0.35); }
          const t = new T.Mesh(new T.BoxGeometry(largo, 0.06, ancho * k), mat);
          const m = V((a.de[0] + a.a[0]) / 2, (a.de[1] + a.a[1]) / 2, (a.de[2] + a.a[2]) / 2); m.y -= 0.012; t.position.copy(m);   // asoma sobre la pista
          grupo.add(t);
        }
      }
      for (const w of lista(g.paredes)) {
        const p = new T.Mesh(new T.BoxGeometry(0.15 * k, w.alto * k, ancho * k), h.material(M.pared));
        p.position.copy(V(w.x + 0.075, w.y + w.alto / 2, w.z || 0)); grupo.add(p);
      }
      const largoSuelo = (g.xmax - g.xmin) * k + 0.3;
      const suelo = new T.Mesh(new T.BoxGeometry(largoSuelo, 0.08, (FONDO + ZB + 1) * k * 1.3), h.material(M.arena));
      suelo.position.set(0, -0.1 - BAJA, -(ZB - FONDO) * k * 0.5); grupo.add(suelo);
      // Dos árboles al fondo, en las puntas: claros y poco saturados (lo lejano se aclara), no tapan barras ni pista.
      for (const x of [g.xmin + 0.5, g.xmax - 0.5]) {
        const tronco = new T.Mesh(new T.CylinderGeometry(0.08, 0.11, 1.1 * k * 2, 6), h.material(M.tronco));
        const copa = new T.Mesh(new T.IcosahedronGeometry(0.5 * k * 2, 0), h.material(M.copa, { flatShading: true }));
        tronco.position.copy(V(x, 1.1, -ZB - 1.3)); copa.position.copy(V(x, 2.5, -ZB - 1.3));
        tronco.raycast = copa.raycast = () => {};
        grupo.add(tronco); grupo.add(copa);
      }
      // Resorte: la hélice y la placa del extremo libre (se mueven en mover).
      let resorte = null;
      if (g.resorte) {
        const linea = new T.Line(new T.BufferGeometry().setFromPoints(helice(d).map(p => V(...p))), new T.LineBasicMaterial({ color: new T.Color(color('c-o')) }));
        const placa = new T.Mesh(new T.BoxGeometry(0.06, 0.55 * k * 1.6, 0.55 * k * 1.6), h.material(color('c-o')));
        grupo.add(linea); grupo.add(placa); resorte = { linea, placa };
      }
      // Línea de partida (punteada) de punta a punta.
      const nv = nivel(d);
      const linea = new T.Line(new T.BufferGeometry().setFromPoints(nv.map(p => V(...p))), new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.12, gapSize: 0.09 }));
      linea.computeLineDistances(); grupo.add(linea);
      // Caja (de prueba): un bloque azul de juguete, y una zona de toque más grande, invisible, para arrastrarla con el dedo.
      const caja = new T.Mesh(new T.BoxGeometry(1, 1, 1), h.material(M.caja));
      const toque = new T.Mesh(new T.SphereGeometry(0.5, 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      toque.userData.arrastre = 'caja';
      grupo.add(caja); grupo.add(toque);
      // Barras: un tubo claro hasta h0 (la energía de partida) y la barra de color dentro, sobre un tablero.
      const nb = lista(d.barras).length;
      const tablero = new T.Mesh(new T.BoxGeometry((nb > 3 ? 9 : 7) * k, 0.05, 1.2 * k), h.material(M.tablero));
      tablero.position.set(0, -0.02 - BAJA, -ZB * k); grupo.add(tablero);
      const barras = lista(d.barras).map(b => {
        const tubo = new T.Mesh(new T.BoxGeometry(0.62 * k * 1.6, 1, 0.62 * k * 1.6), h.material(tinta, { transparent: true, opacity: 0.12, depthWrite: false }));
        const lleno = new T.Mesh(new T.BoxGeometry(0.62 * k * 1.4, 1, 0.62 * k * 1.4), h.material(color(b.color)));
        grupo.add(tubo); grupo.add(lleno);
        return { tubo, lleno, color: b.color, el: h.etiqueta(V(0, d.h0, -ZB), '', b.color && VAR[b.color] ? { color: b.color } : {}) };
      });
      // Chispas de calor: puntos turquesa que nacen donde la caja roza (o donde choca) y suben un poco.
      const chPos = new Float32Array(CHISPAS * 3).fill(-100);
      const chGeo = new T.BufferGeometry(); chGeo.setAttribute('position', new T.Float32BufferAttribute(chPos, 3));
      const chispas = new T.Points(chGeo, new T.PointsMaterial({ color: new T.Color(color('c-i')).lerp(new T.Color('#ffffff'), h.oscuro() ? 0.25 : 0.45), size: 0.11, transparent: true, opacity: 0.95, depthWrite: false }));
      chispas.frustumCulled = false; chispas.raycast = () => {}; grupo.add(chispas);
      const latido = new T.Object3D(); grupo.add(latido);           // pide cuadros mientras algo se mueve (Kit.ambiente3d.pulso)
      const rotH = h.etiqueta(posH(d), d.rotuloH || '', {});
      const rots = lista(d.rotulos).map(r => h.etiqueta(V(...r.en), r.texto, {}));
      // El cielo: detrás del lienzo, quieto (está lejos: no gira con la escena).
      const raiz = rotH && rotH.parentNode && rotH.parentNode.parentNode, lienzo = raiz && raiz.querySelector('canvas');
      if (lienzo) lienzo.style.background = cieloCss(M);
      grupo.userData.vivos = { caja, toque, linea, barras, rotH, rots, resorte, chispas, latido, lienzo,
        vivo: { previo: null, caja: null, barras: null, chispas: Array.from({ length: CHISPAS }, () => ({ vida: 0 })), proxima: 0, destello: 0, ultimo: 0 } };
      const esc = grupo.parent;
      if (esc) { esc.userData.pistaGrupo = grupo; esc.onBeforeRender = () => { const gg = esc.userData.pistaGrupo; if (gg && gg.parent === esc) SPEC.paso(gg, h); }; }
      SPEC.mover(T, grupo, d, e, h);
      return { manijas: [toque], aria: alt(d) };
    },
    tocar: () => 'La caja: arrástrala por la primera bajada para cambiar la altura de partida.',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const k = d.escala || 0.4, V = (x, y, z) => new T.Vector3(...aTres(d, x, y, z)), g = d.geo, posH = grupo.userData.posH, vv = q.vivo;
      const cj = cajaEn(d), tam = ((d.caja && d.caja.tam) || 0.6) * k;
      const meta = { p: V(cj.x, cj.y, cj.z), giro: rad(cj.giro), tam };
      const xb = xbDe(d), altos = lista(d.barras).map(b => Math.max(0, Math.min(d.h0, Math.max(0, b.alto))));
      // ¿Corre el tiempo, se arrastra con el dedo o es un salto entre dos estados quietos?
      const ant = vv.previo, arrastra = !!(q.lienzo && q.lienzo.classList.contains('arrastrando'));
      const corre = ant && d.t !== undefined && ant.t !== undefined && d.t !== ant.t && !(d.t === 0 && ant.h0 !== d.h0);
      const salto = ant && !corre && !arrastra && !quieto(h) && (ant.h0 !== d.h0 || ant.tam !== tam);
      vv.previo = { t: d.t, h0: d.h0, tam, calor: d.calor || 0, golpe: d.golpe || 0 };
      if (salto && vv.cajaVista) vv.caja = { de: vv.cajaVista, a: meta, s: { x: 0, v: 0 } };
      else { vv.caja = null; SPEC.ponerCaja(q, meta); }
      if (salto && vv.altosVista) vv.barras = { de: vv.altosVista.slice(), a: altos, t0: ahoraMs() };
      else { vv.barras = null; SPEC.ponerBarras(q, d, altos); }
      vv.d = d; vv.altos = altos;
      // Calor: late cuando aparece (la caja empieza a rozar o choca); mientras roza con t corriendo, chispas donde roza.
      if (ant && !quieto(h)) {
        const iCalor = lista(d.barras).findIndex(b => b.color === 'c-i'), Q = d.calor || 0, golpe = d.golpe || 0;
        const aparece = ant.calor < 1e-6 && Q > 1e-6, choca = golpe > ant.golpe + 1e-6;
        if ((aparece || choca) && iCalor >= 0) SPEC.latirCalor(q, iCalor);
        if (corre && Q > ant.calor + 1e-6) SPEC.chispear(q, meta.p, tam, choca ? 26 : Math.min(5, 2 + Math.round((Q - ant.calor) / Math.max(1, d.h0) * 2)));
      }
      const nv = nivel(d), at = q.linea.geometry.getAttribute('position');
      nv.forEach((p, i) => at.setXYZ(i, ...aTres(d, ...p)));
      at.needsUpdate = true; q.linea.geometry.computeBoundingSphere(); q.linea.computeLineDistances();
      h.moverEtiqueta(q.rotH, posH(d), d.rotuloH || '');
      lista(d.rotulos).forEach((r, i) => { if (q.rots[i]) h.moverEtiqueta(q.rots[i], V(...r.en), r.texto); });
      if (q.resorte) {
        const hp = helice(d), ar = q.resorte.linea.geometry.getAttribute('position');
        hp.forEach((p, i) => ar.setXYZ(i, ...aTres(d, ...p)));
        ar.needsUpdate = true; q.resorte.linea.geometry.computeBoundingSphere();
        q.resorte.placa.position.copy(V(hp[0][0], g.resorte.y + 0.3, 0));
      }
      lista(d.barras).forEach((b, i) => {
        const r = q.barras[i]; if (!r) return;
        h.moverEtiqueta(r.el, V(xb[i] + centro(d), d.h0 + (i % 2 === 1 ? 1.9 : 0.45), -ZB));   // las impares, un rótulo entero más arriba: a 360 px no se pisan
        if (r.el._t !== `${b.nombre}|${b.sub}|${b.valor}`) { r.el._t = `${b.nombre}|${b.sub}|${b.valor}`; r.el.innerHTML = `${esc(b.nombre)}${b.sub ? `<sub>${esc(b.sub)}</sub>` : ''} ${esc(b.valor)}`; }
      });
      if (vv.caja || vv.barras) SPEC.seguir(q);
      return true;
    },
    ponerCaja(q, c) {
      q.caja.position.copy(c.p); q.caja.rotation.set(0, 0, c.giro); q.caja.scale.set(c.tam, c.tam, c.tam);
      q.toque.position.copy(c.p); q.toque.scale.setScalar(Math.max(0.8, c.tam * 2.4));
      q.vivo.cajaVista = { p: c.p.clone(), giro: c.giro, tam: c.tam };
    },
    ponerBarras(q, d, altos) {
      const k = d.escala || 0.4, xb = xbDe(d), alto = Math.max(1e-3, d.h0 * k);
      altos.forEach((a, i) => {
        const r = q.barras[i]; if (!r) return;
        const base = new r.tubo.position.constructor(...aTres(d, xb[i] + centro(d), 0, -ZB)), lleno = Math.max(1e-3, a * k);
        r.tubo.scale.y = alto; r.tubo.position.copy(base); r.tubo.position.y = alto / 2 - BAJA;
        r.lleno.scale.y = lleno; r.lleno.position.copy(base); r.lleno.position.y = lleno / 2 - BAJA; r.lleno.visible = a > 1e-6;
      });
      q.vivo.altosVista = altos.slice();
    },
    // Pide cuadros mientras haya algo en movimiento (el latido de un objeto vacío hace que la escena se redibuje).
    seguir(q) { if (Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.latido); },
    latirCalor(q, i) {
      const r = q.barras[i]; if (!r) return;
      q.vivo.destello = { i, t0: ahoraMs() };
      if (r.el && r.el.animate) r.el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 480, easing: 'cubic-bezier(0, 0, 0.2, 1)', composite: 'add' });
      SPEC.seguir(q);
    },
    chispear(q, p, tam, n) {
      const v = q.vivo; let hechas = 0;
      for (const c of v.chispas) {
        if (hechas >= n) break; if (c.vida > 0) continue;
        const a = Math.random() * Math.PI * 2, r = Math.random();
        c.x = p.x + (Math.random() - 0.5) * tam; c.y = p.y - tam * 0.45; c.z = p.z + (Math.random() - 0.5) * tam;
        c.vx = Math.cos(a) * 0.35 * r; c.vz = Math.sin(a) * 0.35 * r; c.vy = 0.35 + Math.random() * 0.45; c.vida = 0.55 + Math.random() * 0.25;
        hechas++;
      }
      SPEC.seguir(q);
    },
    // Un cuadro: asentar la caja, llevar las barras, mover las chispas y apagar el destello del calor.
    paso(grupo, h) {
      const q = grupo.userData.vivos; if (!q) return;
      const v = q.vivo, t1 = ahoraMs(), dt = Math.min(0.05, v.ultimo ? (t1 - v.ultimo) / 1000 : 0.016); v.ultimo = t1;
      let sigue = false;
      const A = Kit.ambiente3d;
      if (v.caja && A) {
        const s = A.resorte(v.caja.s, 1, dt, 'asentar'); v.caja.s = s;
        const f = s.x, de = v.caja.de, a = v.caja.a;
        SPEC.ponerCaja(q, { p: de.p.clone().lerp(a.p, f), giro: de.giro + (a.giro - de.giro) * f, tam: de.tam + (a.tam - de.tam) * f });
        if (Math.abs(1 - s.x) < 2e-3 && Math.abs(s.v) < 2e-2) { SPEC.ponerCaja(q, a); v.caja = null; } else sigue = true;
      }
      if (v.barras) {
        const f = Math.min(1, (t1 - v.barras.t0) / ((A && A.DUR.corto) || 200));     // lineal: son cantidades
        SPEC.ponerBarras(q, v.d, v.barras.de.map((x, i) => x + (v.barras.a[i] - x) * f));
        if (f >= 1) v.barras = null; else sigue = true;
      }
      if (v.destello) {
        const r = q.barras[v.destello.i], f = (t1 - v.destello.t0) / 480;
        if (r && r.lleno.material.emissive) r.lleno.material.emissive.copy(r.lleno.material.color).multiplyScalar(f < 1 ? 0.55 * (1 - f) : 0);
        if (f >= 1) v.destello = 0; else sigue = true;
      }
      const at = q.chispas.geometry.getAttribute('position'); let vivas = 0;
      v.chispas.forEach((c, i) => {
        if (c.vida > 0) {
          c.vida -= dt; c.vy -= 0.4 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
          if (c.vida > 0) { at.setXYZ(i, c.x, c.y, c.z); vivas++; return; }
        }
        at.setXYZ(i, 0, -100, 0);
      });
      at.needsUpdate = true;
      if (vivas) sigue = true;
      grupo.updateMatrixWorld(true);
      if (sigue) SPEC.seguir(q);
    },
    // Arrastrar la caja: la altura del dedo sobre el plano de la pista, en metros (la mesa la ajusta al paso del control).
    alSoltar: 'sigue',
    arrastrar(obj, rayo, d) {
      const a = d && d.arrastre; if (!a) return null;
      const dz = rayo.direction.z; if (Math.abs(dz) < 1e-6) return null;
      const s = -rayo.origin.z / dz; if (!(s > 0)) return null;
      const y = (rayo.origin.y + s * rayo.direction.y + BAJA) / (d.escala || 0.4);
      return Object.assign({ [a.control]: Math.max(a.min, Math.min(a.max, y)) }, a.ademas || {});
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-pista-3d', dibujar, alt, montar, plano, girar, forma, mallas, cajaEn, helice, arrastrar: SPEC.arrastrar, MUNDO };
});
