/*
 * Pieza «fis-pista-3d» (Mesa 1.0, 15 dic 2026, docs/3d.md): la pista de energía en 3D. Dos lomas lisas con un tramo plano
 * áspero en medio; una caja que va y viene, y detrás, tres barras de energía (potencial gravitatoria, cinética y calor).
 * No calcula física (regla 1): la posición de la caja, la altura de partida y la energía de cada barra salen del motor
 * plantillas/energia/motor.js (pista) y llegan aquí ya calculadas por la mesa de fisica.trabajo-y-energia.
 *
 * Coordenadas de física: x a lo largo de la pista (0 en el centro del tramo plano), y la altura, z hacia el fondo.
 * datos = {
 *   escena, vista: { giro, inclinacion }, escala (metros → unidades de la escena),
 *   D, H, tg                         largo del tramo plano, alto de las lomas y tangente de su inclinación
 *   aspero: 0…1                      cuánto se tiñe el tramo plano (0: liso)
 *   rotuloAspero                     texto del rótulo del tramo plano («μₖ = 0,3» o «liso»)
 *   h0, rotuloH                      altura de partida (la línea punteada) y su rótulo
 *   caja: { x, y, lado, tam }        lado: −1 en la loma izquierda, 0 en el plano, 1 en la derecha; tam: lado del cubo (m)
 *   barras: [{ alto, color, nombre, sub, valor }]  alto en metros de altura equivalente (E / m·g): suman h0; nombre con
 *                                    su subíndice (E y PG) o una palabra sola (Calor); valor ya escrito («40 J»)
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
  const XB = [-3.2, 0, 3.2];                                 // dónde va cada barra a lo largo de la pista (m)
  const BAJA = 0.55;                                       // la escena baja un poco para quedar al centro del cuadro
  const vistaDe = d => d.vista || { giro: 0, inclinacion: 14 };
  const lista = x => (Array.isArray(x) ? x : []);
  // Misma rotación que la escena viva (giro alrededor del eje vertical y después inclinación), en coordenadas de three.js.
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const aTres = (d, x, y, z) => { const k = d.escala || 0.4; return [x * k, y * k - BAJA, -(z || 0) * k]; };
  // Perfil de la pista: de la cima izquierda a la cima derecha.
  const perfil = d => { const a = d.D / 2, b = a + d.H / d.tg; return [[-b, d.H], [-a, 0], [a, 0], [b, d.H]]; };
  // Donde la línea de partida toca cada loma.
  const nivel = d => { const a = d.D / 2 + d.h0 / d.tg; return [[-a, d.h0], [a, d.h0]]; };
  // Centro y giro (grados, alrededor del eje que mira al fondo) de la caja apoyada en la pista.
  function cajaEn(d) {
    const c = d.caja || { x: 0, y: 0, lado: 0, tam: 0.6 }, th = Math.atan(d.tg), s = c.tam / 2;
    if (!c.lado) return { x: c.x, y: s, giro: 0 };
    return { x: c.x + c.lado * -Math.sin(th) * s, y: c.y + Math.cos(th) * s, giro: c.lado * th * 180 / Math.PI };
  }

  function alt(d) { return d.alt || 'Una pista con dos lomas y un tramo plano; una caja va y viene. Se gira con el dedo.'; }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 240, E = 52;
    const p2 = (x, y, z) => { const q = girar(aTres(d, x, y, z), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H * 0.72 - (q[1] + BAJA) * E]; };
    const cj = cajaEn(d), s = ((d.caja && d.caja.tam) || 0.6) / 2, cg = rad(cj.giro);
    const esquina = (u, w) => p2(cj.x + u * Math.cos(cg) - w * Math.sin(cg), cj.y + u * Math.sin(cg) + w * Math.cos(cg), 0);
    return {
      W, H,
      pista: perfil(d).map(p => p2(p[0], p[1], 0)),
      plano: [p2(-d.D / 2, 0, 0), p2(d.D / 2, 0, 0)],
      nivel: nivel(d).map(p => p2(p[0], p[1], 0)),
      caja: [esquina(-s, -s), esquina(s, -s), esquina(s, s), esquina(-s, s)],
      barras: lista(d.barras).map((b, k) => ({ pie: p2(XB[k], 0, ZB), tope: p2(XB[k], b.alto, ZB), lleno: p2(XB[k], d.h0, ZB), color: b.color, nombre: b.nombre, sub: b.sub, valor: b.valor })),
    };
  }
  function dibujar(d) {
    const pl = plano(d), partes = [];
    for (const b of pl.barras) {
      partes.push(`<line x1="${n(b.pie[0])}" y1="${n(b.pie[1])}" x2="${n(b.lleno[0])}" y2="${n(b.lleno[1])}" stroke="currentColor" stroke-opacity="0.18" stroke-width="16"/>`);
      if (Math.abs(b.tope[1] - b.pie[1]) > 0.2) partes.push(`<line class="kit-barra" x1="${n(b.pie[0])}" y1="${n(b.pie[1])}" x2="${n(b.tope[0])}" y2="${n(b.tope[1])}" stroke="${col(b.color)}" stroke-width="16"/>`);
      partes.push(`<text x="${n(b.lleno[0])}" y="${n(b.lleno[1] - 6)}" fill="${col(b.color)}" font-size="11" font-weight="700" text-anchor="middle">${esc(b.nombre)}${b.sub ? `<tspan baseline-shift="sub" font-size="8">${esc(b.sub)}</tspan>` : ''} ${esc(b.valor)}</text>`);
    }
    const pts = pl.pista.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    partes.push(`<polygon points="${n(pl.pista[0][0])},${n(pl.pista[2][1] + 8)} ${pts} ${n(pl.pista[3][0])},${n(pl.pista[2][1] + 8)}" fill="currentColor" fill-opacity="0.12" stroke="none"/>`);
    partes.push(`<polyline class="kit-pista" points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`);
    if (d.aspero > 0) partes.push(`<line class="kit-aspero" x1="${n(pl.plano[0][0])}" y1="${n(pl.plano[0][1])}" x2="${n(pl.plano[1][0])}" y2="${n(pl.plano[1][1])}" stroke="${col('c-i')}" stroke-width="6" stroke-opacity="${n(0.35 + 0.65 * d.aspero)}"/>`);
    partes.push(`<line class="kit-nivel" x1="${n(pl.nivel[0][0])}" y1="${n(pl.nivel[0][1])}" x2="${n(pl.nivel[1][0])}" y2="${n(pl.nivel[1][1])}" stroke="currentColor" stroke-dasharray="5 4" stroke-width="1.5"/>`);
    partes.push(`<text x="${n(pl.nivel[1][0] + 4)}" y="${n(pl.nivel[1][1] - 6)}" fill="currentColor" font-size="12" font-weight="700">${esc(d.rotuloH || '')}</text>`);
    partes.push(`<text x="${n((pl.plano[0][0] + pl.plano[1][0]) / 2)}" y="${n(pl.plano[0][1] + 20)}" fill="currentColor" font-size="12" font-weight="700" text-anchor="middle">${esc(d.rotuloAspero || '')}</text>`);
    partes.push(`<polygon class="kit-caja" data-prueba="1" points="${pl.caja.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="#6d6478" stroke="currentColor" stroke-width="1.5"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Qué objetos arma la escena: si no cambia, la animación solo mueve (docs/3d.md §6).
  const forma = d => JSON.stringify([d.escena || '', d.vista || null, d.escala || 0.4, d.D, d.H, d.tg, d.aspero > 0 ? Math.round(d.aspero * 100) : 0, lista(d.barras).map(b => b.color)]);
  // Cuántas mallas arma la escena viva (presupuesto: 60 como máximo). Lo usa la prueba.
  const mallas = d => 2 /* lomas */ + 1 /* plano */ + 1 /* suelo */ + 2 /* caja y su zona de toque */ + lista(d.barras).length * 2 + 1 /* tablero */;

  // ---------- En vivo ----------
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: 8.6, distMin: 4.5, distMax: 14,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340');
      const color = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const k = d.escala || 0.4, V = (x, y, z) => new T.Vector3(...aTres(d, x, y, z));
      const tierra = h.oscuro() ? '#6a6176' : '#d8cdc1', fondo = 1.6;
      // Lomas: un triángulo extruido hacia el fondo.
      const perf = perfil(d);
      for (const lado of [-1, 1]) {
        const a = d.D / 2, b = perf[3][0];
        const sh = new T.Shape();
        sh.moveTo(lado * a * k, 0); sh.lineTo(lado * b * k, d.H * k); sh.lineTo(lado * b * k, 0); sh.lineTo(lado * a * k, 0);
        const g = new T.ExtrudeGeometry(sh, { depth: fondo * 2 * k, bevelEnabled: false });
        g.translate(0, 0, -fondo * k);
        const loma = new T.Mesh(g, h.material(tierra)); loma.position.y = -BAJA; grupo.add(loma);
      }
      // Tramo plano: más turquesa cuanto más áspero.
      const cPlano = new T.Color(tierra).lerp(new T.Color(color('c-i')), d.aspero > 0 ? 0.35 + 0.55 * d.aspero : 0);
      const pl = new T.Mesh(new T.BoxGeometry(d.D * k, 0.06, fondo * 2 * k), h.material(cPlano));
      pl.position.set(0, -0.03 - BAJA, 0); grupo.add(pl);
      const suelo = new T.Mesh(new T.BoxGeometry((perf[3][0] - perf[0][0]) * k + 0.3, 0.08, (fondo + ZB + 1) * k * 1.3), h.material(tierra));
      suelo.position.set(0, -0.1 - BAJA, -(ZB - fondo) * k * 0.5); grupo.add(suelo);
      // Línea de partida (punteada) de loma a loma.
      const nv = nivel(d);
      const linea = new T.Line(new T.BufferGeometry().setFromPoints([V(nv[0][0], nv[0][1], 0.01), V(nv[1][0], nv[1][1], 0.01)]),
        new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.12, gapSize: 0.09 }));
      linea.computeLineDistances(); grupo.add(linea);
      // Caja (de prueba) y una zona de toque más grande, invisible, para arrastrarla con el dedo.
      const caja = new T.Mesh(new T.BoxGeometry(1, 1, 1), h.material('#6d6478'));
      const toque = new T.Mesh(new T.SphereGeometry(0.5, 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      toque.userData.arrastre = true;
      grupo.add(caja); grupo.add(toque);
      // Barras: un tubo claro hasta h0 (la energía de partida) y la barra de color dentro.
      const tablero = new T.Mesh(new T.BoxGeometry(7 * k, 0.05, 1.2 * k), h.material(h.oscuro() ? '#3c3448' : '#efe7dc'));
      tablero.position.copy(V(0, 0, ZB)); tablero.position.y = -0.02 - BAJA; grupo.add(tablero);
      const barras = lista(d.barras).map((b, i) => {
        const tubo = new T.Mesh(new T.BoxGeometry(0.62 * k * 1.6, 1, 0.62 * k * 1.6), h.material(tinta, { transparent: true, opacity: 0.12, depthWrite: false }));
        const lleno = new T.Mesh(new T.BoxGeometry(0.62 * k * 1.4, 1, 0.62 * k * 1.4), h.material(color(b.color)));
        grupo.add(tubo); grupo.add(lleno);
        const el = h.etiqueta(V(XB[i], d.h0, ZB), '', b.color && VAR[b.color] ? { color: b.color } : {});
        return { tubo, lleno, el };
      });
      const rotH = h.etiqueta(V(nv[1][0] + 0.5, nv[1][1] + 0.25, -2), d.rotuloH || '', {});
      const rotA = h.etiqueta(V(0, -0.1, -fondo - 0.2), d.rotuloAspero || '', {});
      grupo.userData.vivos = { caja, toque, linea, barras, rotH, rotA };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [toque], aria: alt(d) };
    },
    tocar: () => 'La caja: arrástrala por la loma izquierda para cambiar la altura de partida.',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const k = d.escala || 0.4, V = (x, y, z) => new T.Vector3(...aTres(d, x, y, z));
      const cj = cajaEn(d), tam = ((d.caja && d.caja.tam) || 0.6) * k;
      q.caja.position.copy(V(cj.x, cj.y, 0)); q.caja.rotation.set(0, 0, rad(cj.giro)); q.caja.scale.set(tam, tam, tam);
      q.toque.position.copy(q.caja.position); q.toque.scale.setScalar(Math.max(0.8, tam * 2.4));
      const nv = nivel(d), at = q.linea.geometry.getAttribute('position');
      at.setXYZ(0, ...aTres(d, nv[0][0], nv[0][1], 0.01)); at.setXYZ(1, ...aTres(d, nv[1][0], nv[1][1], 0.01));
      at.needsUpdate = true; q.linea.geometry.computeBoundingSphere(); q.linea.computeLineDistances();
      h.moverEtiqueta(q.rotH, V(nv[1][0] + 0.5, nv[1][1] + 0.25, -2), d.rotuloH || '');
      h.moverEtiqueta(q.rotA, V(0, -0.1, -1.8), d.rotuloAspero || '');
      lista(d.barras).forEach((b, i) => {
        const r = q.barras[i]; if (!r) return;
        const alto = Math.max(1e-3, d.h0 * k), lleno = Math.max(1e-3, Math.min(d.h0, Math.max(0, b.alto)) * k);
        r.tubo.scale.y = alto; r.tubo.position.copy(V(XB[i], 0, ZB)); r.tubo.position.y = alto / 2 - BAJA;
        r.lleno.scale.y = lleno; r.lleno.position.copy(V(XB[i], 0, ZB)); r.lleno.position.y = lleno / 2 - BAJA; r.lleno.visible = b.alto > 1e-6;
        h.moverEtiqueta(r.el, V(XB[i], d.h0 + (i === 1 ? 1.2 : 0.45), ZB));   // la del medio, más arriba: no choca
        if (r.el._t !== `${b.nombre}|${b.sub}|${b.valor}`) { r.el._t = `${b.nombre}|${b.sub}|${b.valor}`; r.el.innerHTML = `${esc(b.nombre)}${b.sub ? `<sub>${esc(b.sub)}</sub>` : ''} ${esc(b.valor)}`; }
      });
      return true;
    },
    // Arrastrar la caja: la altura del dedo sobre el plano de la pista, en metros (la mesa la ajusta al paso del control).
    arrastrar(obj, rayo, d, T) {
      const a = d && d.arrastre; if (!a) return null;
      const dz = rayo.direction.z; if (Math.abs(dz) < 1e-6) return null;
      const s = -rayo.origin.z / dz; if (!(s > 0)) return null;
      const y = (rayo.origin.y + s * rayo.direction.y + BAJA) / (d.escala || 0.4);
      return Object.assign({ [a.control]: Math.max(a.min, Math.min(a.max, y)) }, a.ademas || {});
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-pista-3d', dibujar, alt, montar, plano, girar, forma, mallas, cajaEn, arrastrar: SPEC.arrastrar };
});
