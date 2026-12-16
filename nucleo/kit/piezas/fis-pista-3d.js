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
    partes.push(`<polygon class="kit-caja" data-prueba="1" points="${pts(pl.caja)}" fill="#6d6478" stroke="currentColor" stroke-width="1.5"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Qué objetos arma la escena: si no cambia, la animación solo mueve (docs/3d.md §6).
  const forma = d => JSON.stringify([d.escena || '', d.vista || null, d.escala || 0.4, d.geo || null, d.aspero > 0 ? Math.round(d.aspero * 100) : 0,
    lista(d.barras).map(b => b.color || ''), lista(d.rotulos).length]);
  // Cuántas mallas arma la escena viva (presupuesto: 60 como máximo). Lo usa la prueba.
  const mallas = d => { const g = d.geo || {};
    return lista(g.macizos).length + lista(g.cintas).length + lista(g.asperos).length + lista(g.paredes).length + (g.resorte ? 2 : 0)
      + 1 /* suelo */ + 2 /* caja y su zona de toque */ + lista(d.barras).length * 2 + 1 /* tablero */; };

  // ---------- En vivo ----------
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: 8.6, distMin: 4.5, distMax: 14,
    construir(T, grupo, d, e, h) {
      const posH = dd => new T.Vector3(...aTres(dd, dd.geo.xmin + 0.9, dd.h0 - 0.35, FONDO + 0.2));   // bajo la línea, a la izquierda
      grupo.userData.posH = posH;
      const tinta = h.varCss('--ink', '#2d2340');
      const color = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const k = d.escala || 0.4, V = (x, y, z) => new T.Vector3(...aTres(d, x, y, z)), g = d.geo;
      const tierra = h.oscuro() ? '#6a6176' : '#d8cdc1', borde = h.oscuro() ? '#857a92' : '#b9ab9c';
      // Macizos: cada polígono bajo la pista, extruido hacia el fondo.
      for (const m of lista(g.macizos)) {
        const sh = new T.Shape();
        m.forEach((p, i) => { const q = aTres(d, p[0], p[1], 0); if (i) sh.lineTo(q[0], q[1] + BAJA); else sh.moveTo(q[0], q[1] + BAJA); });
        const geo = new T.ExtrudeGeometry(sh, { depth: FONDO * 2 * k, bevelEnabled: false });
        geo.translate(0, -BAJA, -FONDO * k);
        grupo.add(new T.Mesh(geo, h.material(tierra)));
      }
      // Cintas (el rizo): una tira de 0,7 m de ancho que sigue la curva, con su leve corrimiento hacia el frente.
      for (const c of lista(g.cintas)) {
        const pos = [];
        for (let i = 0; i + 1 < c.length; i++) {
          const a0 = V(c[i][0], c[i][1], c[i][2] - CINTA / 2), a1 = V(c[i][0], c[i][1], c[i][2] + CINTA / 2);
          const b0 = V(c[i + 1][0], c[i + 1][1], c[i + 1][2] - CINTA / 2), b1 = V(c[i + 1][0], c[i + 1][1], c[i + 1][2] + CINTA / 2);
          pos.push(...a0.toArray(), ...b0.toArray(), ...b1.toArray(), ...a0.toArray(), ...b1.toArray(), ...a1.toArray());
        }
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
        grupo.add(new T.Mesh(geo, h.material(borde, { side: T.DoubleSide })));
      }
      // Tramos ásperos: una tabla teñida de turquesa, más cuanto más áspera.
      const cAsp = new T.Color(tierra).lerp(new T.Color(color('c-i')), d.aspero > 0 ? 0.35 + 0.55 * d.aspero : 0);
      for (const a of lista(g.asperos)) {
        const largo = Math.hypot(a.a[0] - a.de[0], a.a[1] - a.de[1]) * k, ancho = (g.cintas && g.cintas.length ? CINTA * 1.6 : FONDO * 2) * k;
        const t = new T.Mesh(new T.BoxGeometry(largo, 0.06, ancho), h.material(cAsp));
        const m = V((a.de[0] + a.a[0]) / 2, (a.de[1] + a.a[1]) / 2, (a.de[2] + a.a[2]) / 2); m.y -= 0.015; t.position.copy(m);   // asoma 1,5 cm sobre la pista: sin parpadeo con la meseta grupo.add(t);
      }
      for (const w of lista(g.paredes)) {
        const p = new T.Mesh(new T.BoxGeometry(0.15 * k, w.alto * k, (g.cintas && g.cintas.length ? CINTA * 1.6 : FONDO * 2) * k), h.material(borde));
        p.position.copy(V(w.x + 0.075, w.y + w.alto / 2, w.z || 0)); grupo.add(p);
      }
      const ancho = (g.xmax - g.xmin) * k + 0.3;
      const suelo = new T.Mesh(new T.BoxGeometry(ancho, 0.08, (FONDO + ZB + 1) * k * 1.3), h.material(tierra));
      suelo.position.set(0, -0.1 - BAJA, -(ZB - FONDO) * k * 0.5); grupo.add(suelo);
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
      // Caja (de prueba) y una zona de toque más grande, invisible, para arrastrarla con el dedo.
      const caja = new T.Mesh(new T.BoxGeometry(1, 1, 1), h.material('#6d6478'));
      const toque = new T.Mesh(new T.SphereGeometry(0.5, 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      toque.userData.arrastre = true;
      grupo.add(caja); grupo.add(toque);
      // Barras: un tubo claro hasta h0 (la energía de partida) y la barra de color dentro.
      const nb = lista(d.barras).length;
      const tablero = new T.Mesh(new T.BoxGeometry((nb > 3 ? 9 : 7) * k, 0.05, 1.2 * k), h.material(h.oscuro() ? '#3c3448' : '#efe7dc'));
      tablero.position.set(0, -0.02 - BAJA, -ZB * k); grupo.add(tablero);
      const barras = lista(d.barras).map(b => {
        const tubo = new T.Mesh(new T.BoxGeometry(0.62 * k * 1.6, 1, 0.62 * k * 1.6), h.material(tinta, { transparent: true, opacity: 0.12, depthWrite: false }));
        const lleno = new T.Mesh(new T.BoxGeometry(0.62 * k * 1.4, 1, 0.62 * k * 1.4), h.material(color(b.color)));
        grupo.add(tubo); grupo.add(lleno);
        return { tubo, lleno, el: h.etiqueta(V(0, d.h0, -ZB), '', b.color && VAR[b.color] ? { color: b.color } : {}) };
      });
      const rotH = h.etiqueta(posH(d), d.rotuloH || '', {});
      const rots = lista(d.rotulos).map(r => h.etiqueta(V(...r.en), r.texto, {}));
      grupo.userData.vivos = { caja, toque, linea, barras, rotH, rots, resorte };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [toque], aria: alt(d) };
    },
    tocar: () => 'La caja: arrástrala por la primera bajada para cambiar la altura de partida.',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const k = d.escala || 0.4, V = (x, y, z) => new T.Vector3(...aTres(d, x, y, z)), g = d.geo, posH = grupo.userData.posH;
      const cj = cajaEn(d), tam = ((d.caja && d.caja.tam) || 0.6) * k;
      q.caja.position.copy(V(cj.x, cj.y, cj.z)); q.caja.rotation.set(0, 0, rad(cj.giro)); q.caja.scale.set(tam, tam, tam);
      q.toque.position.copy(q.caja.position); q.toque.scale.setScalar(Math.max(0.8, tam * 2.4));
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
      const xb = xbDe(d);
      lista(d.barras).forEach((b, i) => {
        const r = q.barras[i]; if (!r) return;
        const base = V(xb[i] + centro(d), 0, -ZB);
        const alto = Math.max(1e-3, d.h0 * k), lleno = Math.max(1e-3, Math.min(d.h0, Math.max(0, b.alto)) * k);
        r.tubo.scale.y = alto; r.tubo.position.copy(base); r.tubo.position.y = alto / 2 - BAJA;
        r.lleno.scale.y = lleno; r.lleno.position.copy(base); r.lleno.position.y = lleno / 2 - BAJA; r.lleno.visible = b.alto > 1e-6;
        h.moverEtiqueta(r.el, V(xb[i] + centro(d), d.h0 + (i % 2 === 1 ? 1.2 : 0.45), -ZB));   // las impares, más arriba: no chocan
        if (r.el._t !== `${b.nombre}|${b.sub}|${b.valor}`) { r.el._t = `${b.nombre}|${b.sub}|${b.valor}`; r.el.innerHTML = `${esc(b.nombre)}${b.sub ? `<sub>${esc(b.sub)}</sub>` : ''} ${esc(b.valor)}`; }
      });
      return true;
    },
    // Arrastrar la caja: la altura del dedo sobre el plano de la pista, en metros (la mesa la ajusta al paso del control).
    arrastrar(obj, rayo, d) {
      const a = d && d.arrastre; if (!a) return null;
      const dz = rayo.direction.z; if (Math.abs(dz) < 1e-6) return null;
      const s = -rayo.origin.z / dz; if (!(s > 0)) return null;
      const y = (rayo.origin.y + s * rayo.direction.y + BAJA) / (d.escala || 0.4);
      return Object.assign({ [a.control]: Math.max(a.min, Math.min(a.max, y)) }, a.ademas || {});
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-pista-3d', dibujar, alt, montar, plano, girar, forma, mallas, cajaEn, helice, arrastrar: SPEC.arrastrar };
});
