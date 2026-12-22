/*
 * Pieza «alg-recipiente-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): un recipiente que se llena sobre una mesada y,
 * al lado, una pizarra que dibuja la altura del agua en función del volumen. El recipiente y el eje h de la pizarra usan la
 * misma escala: la línea turquesa sale del nivel del agua y llega, horizontal, al punto de la curva. La barra naranja del
 * eje V es el dominio y la turquesa del eje h, el rango. No calcula (regla 1): datos = nucleo/recipientes3d.js, escena().datos.
 * Los objetos son de prueba, armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, () => (nodo ? require('../../recipientes3d.js') : root.Recipientes3D));
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, motor) {
  'use strict';
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e' };
  const OBJ = { agua: '#4f93d1', vidrio: '#b9cfdb', borde: '#7d93a1', madera: '#c9a272', maderaOsc: '#5a4a3e', acero: '#9aa4ae', aceroOsc: '#41474f', pared: '#e7e0d6', junta: '#cfc5b8', loseta: '#d9e6ec' };
  // Escenario, en cm: el 0 de las alturas está en la base del recipiente y en el eje V.
  const K = 0.1, CX = -13, CY = 9, X0 = 5, PASO = 4.6, SUELO = -8, TECHO = 27;
  const xDe = V => X0 + V * PASO;
  const VISTA = { giro: -14, inclinacion: 9 };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const n = x => Math.round(x * 10) / 10;
  const alt = d => d.alt || 'Un recipiente que se llena y la gráfica de su altura.';

  // ---------- Respaldo plano ----------
  function dibujar(d) {
    const X = x => n(160 + (x + 1) * 5.4), Y = y => n(190 - y * 5.4), M = motor();
    const silueta = hasta => (d.caso === 'piscina' ? M.contornoPiscina(hasta).map(([x, z]) => [CX - 12.5 + x, z])
      : (p => p.map(([r, z]) => [CX - r, z]).concat(p.slice().reverse().map(([r, z]) => [CX + r, z])))(M.perfil(d.caso, hasta)));
    const pts = l => l.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
    const nivel = d.h === null ? d.alto : d.h, o = `var(--c-o, ${VAR['c-o']})`, i = `var(--c-i, ${VAR['c-i']})`;
    const lin = (a, b, c, w, extra = '') => `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${c}" stroke-width="${w}"${extra}/>`;
    const txt = (x, y, t, c, an = 'start') => `<text x="${X(x)}" y="${Y(y)}" fill="${c}" font-size="12" font-weight="700" text-anchor="${an}">${esc(t)}</text>`;
    const s = [`<polygon class="kit-agua" points="${pts(silueta(nivel))}" fill="${OBJ.agua}"/>`, `<polygon class="kit-recipiente" data-prueba="1" points="${pts(silueta(d.alto))}" fill="none" stroke="currentColor" stroke-width="2"/>`,
      lin([X0, 0], [xDe(d.vmax), 0], 'currentColor', 1), lin([X0, 0], [X0, 25], 'currentColor', 1), lin([X0, 0], [xDe(d.cap), 0], o, 4), lin([X0, 0], [X0, d.alto], i, 4)];
    if (d.h !== null) {
      s.push(`<polyline class="kit-curva" points="${pts(d.curva.filter(p => p[0] <= d.V).concat([[d.V, d.h]]).map(([V, h]) => [xDe(V), h]))}" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
        lin([CX, d.h], [xDe(d.V), d.h], i, 1.5, ' stroke-dasharray="4 3"'), lin([xDe(d.V), 0], [xDe(d.V), d.h], o, 1.5, ' stroke-dasharray="4 3"'), `<circle cx="${X(xDe(d.V))}" cy="${Y(d.h)}" r="4" fill="currentColor"/>`);
    }
    s.push(txt(X0, 26.5, d.rotRan, i), txt(X0, -7, d.rotDom, o), txt(xDe(d.V), -3.2, d.rotV, o, 'middle'), txt(CX, 27.5, d.rotH, i, 'middle'));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d), vista: () => VISTA, clave: d => d.caso, distancia: () => 8.6,
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), M = motor(), tinta = h.varCss('--ink', '#2d2340');
      const V3 = (x, y, z) => new T.Vector3((x + 1) * K, (y - CY) * K, (z || 0) * K);
      const cv = c => h.varCss(`--${c}`, VAR[c]);
      const pon = (geo, c, p, o) => { const m = new T.Mesh(geo, h.material(c, o)); if (p) m.position.copy(V3(...p)); grupo.add(m); return m; };
      const caja = (p, t, c, o) => pon(new T.BoxGeometry(t[0] * K, t[1] * K, t[2] * K), c, p, o);
      const lineas = (pares, c) => { const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(pares.map(p => V3(...p))), new T.LineBasicMaterial({ color: new T.Color(c) })); grupo.add(l); return l; };
      // Mesada y pared de losetas. La pared es una cara simple: vista desde atrás no se dibuja y no tapa nada.
      caja([-1, SUELO - 0.8, 0], [62, 1.6, 30], OBJ.madera);
      pon(new T.PlaneGeometry(62 * K, 38 * K), osc ? '#4d4659' : OBJ.pared, [-1, SUELO + 19, -14.9]);
      const j = [], cj = osc ? '#5d5569' : OBJ.junta;
      for (let x = -32; x <= 30; x += 10.33) j.push([x, SUELO, -14.8], [x, 30, -14.8]);
      for (let y = SUELO; y <= 30; y += 9.5) j.push([-32, y, -14.8], [30, y, -14.8]);
      lineas(j, cj);
      // Pedestal del recipiente y charco de lo que rebalsa.
      const piscina = d.caso === 'piscina';
      if (piscina) caja([CX, SUELO / 2, 0], [27, -SUELO, 12], OBJ.maderaOsc);
      else pon(new T.CylinderGeometry(8.6 * K, 9.4 * K, -SUELO * K, h.SEG), OBJ.maderaOsc, [CX, SUELO / 2, 0]);
      const charco = pon(new T.CylinderGeometry(K, K, 0.3 * K, h.SEG), OBJ.agua, [CX, SUELO + 0.2, 0]);
      // Recipiente de vidrio. El agua se arma en mover, con la forma del recipiente cortada en el nivel.
      const vid = { transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false };
      const agua = pon(new T.BufferGeometry(), OBJ.agua, [CX, 0, 0], { side: T.DoubleSide });
      const extruir = (cont, ancho) => { const s = new T.Shape(); cont.forEach(([x, z], i) => { const a = (x - 12.5) * K, b = z * K; if (i) s.lineTo(a, b); else s.moveTo(a, b); }); const g = new T.ExtrudeGeometry(s, { depth: ancho * K, bevelEnabled: false }); g.translate(0, 0, -ancho * K / 2); return g; };
      const torno = (p, f) => new T.LatheGeometry(p.map(([r, z]) => new T.Vector2(r * f * K, z * K)), h.SEG);
      if (piscina) {
        const cont = M.contornoPiscina(18), g = extruir(cont, 10.3);
        pon(g, OBJ.vidrio, [CX, 0, 0], vid);
        const ar = new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: new T.Color(osc ? '#d6e2ea' : OBJ.aceroOsc) })); ar.position.copy(V3(CX, 0, 0)); grupo.add(ar);
        // Relleno bajo el lado poco hondo: así se ve el desnivel del fondo.
        const cu = new T.Shape(); cu.moveTo(2.5 * K, 0); cu.lineTo(12.5 * K, 0); cu.lineTo(12.5 * K, 10 * K); cu.lineTo(2.5 * K, 0);
        const gc = new T.ExtrudeGeometry(cu, { depth: 10.2 * K, bevelEnabled: false }); gc.translate(0, 0, -5.1 * K); pon(gc, OBJ.loseta, [CX, 0, 0]);
        // Escalerita en el lado hondo.
        for (const z of [-1.5, 1.5]) caja([CX - 11.9, 14.5, z], [0.4, 12, 0.4], OBJ.acero);
        for (const y of [10, 13, 16]) caja([CX - 11.9, y, 0], [0.4, 0.4, 3], OBJ.acero);
      } else {
        pon(torno([[0, 0]].concat(M.perfil(d.caso, d.alto, 40)), 1.03), OBJ.vidrio, [CX, 0, 0], vid);
        const aro = pon(new T.TorusGeometry(M.radio(d.caso, d.alto) * 1.03 * K, 0.28 * K, 8, h.SEG * 2), OBJ.borde, [CX, d.alto, 0]); aro.rotation.x = Math.PI / 2;
        if (d.caso === 'cono') {
          // Soporte de laboratorio: un aro a media altura y tres patas.
          const r = M.radio('cono', 13) * 1.08, a2 = pon(new T.TorusGeometry(r * K, 0.35 * K, 8, h.SEG * 2), OBJ.aceroOsc, [CX, 13, 0]); a2.rotation.x = Math.PI / 2;
          for (const g of [90, 210, 330]) { const t = g * Math.PI / 180; pon(new T.CylinderGeometry(0.3 * K, 0.3 * K, 13 * K, 8), OBJ.aceroOsc, [CX + r * Math.cos(t), 6.5, -r * Math.sin(t)]); }
        }
      }
      // Caño: sale de la pared y cae al centro.
      const YC = 27.5;
      const tubo = pon(new T.CylinderGeometry(0.8 * K, 0.8 * K, 15 * K, 12), OBJ.acero, [CX, YC + 1, -7.4]); tubo.rotation.x = Math.PI / 2;
      pon(new T.CylinderGeometry(0.8 * K, 0.8 * K, 2 * K, 12), OBJ.acero, [CX, YC, 0]);
      const chorro = pon(new T.CylinderGeometry(0.35 * K, 0.35 * K, 1, 10), OBJ.agua);
      // Pizarra con cuadrícula: una raya por litro y otra cada 5 cm.
      const xf = X0 + 22.5;
      pon(new T.PlaneGeometry(24.5 * K, (TECHO - SUELO) * K), osc ? '#2f2a3a' : '#fbf8f1', [X0 + 10.6, (TECHO + SUELO) / 2, -0.6]);
      for (const x of [X0 - 1.8, xf + 0.5]) caja([x, (TECHO + SUELO) / 2, -0.6], [0.7, TECHO - SUELO, 0.9], OBJ.maderaOsc);
      caja([X0 + 10.6, TECHO, -0.6], [25, 0.7, 0.9], OBJ.maderaOsc);
      const q = []; for (let v = 0; v <= 4; v++) q.push([xDe(v), 0, -0.45], [xDe(v), 25, -0.45]); for (let y = 0; y <= 25; y += 5) q.push([X0, y, -0.45], [xf - 0.6, y, -0.45]);
      lineas(q, osc ? '#5d5569' : '#cfc8bb');
      const barra = (a, b, r, c) => { const m = pon(new T.CylinderGeometry(r * K, r * K, 1, 8), c); estira(T, m, a, b); return m; };
      barra(V3(X0, 0, 0), V3(xDe(d.cap), 0, 0), 0.42, cv('c-o')); barra(V3(X0, 0, 0), V3(X0, d.alto, 0), 0.42, cv('c-i'));
      // La curva: un tubo entero del que se muestra solo lo recorrido.
      const SEG = 120, cur = new T.CatmullRomCurve3(d.curva.map(([V, z]) => V3(xDe(V), z, 0)));
      const curva = pon(new T.TubeGeometry(cur, SEG, 0.36 * K, 6, false), tinta);
      const punto = pon(new T.SphereGeometry(0.85 * K, 16, 12), tinta);
      const guiaH = barra(V3(0, 0, 0), V3(1, 0, 0), 0.16, cv('c-i')), guiaV = barra(V3(0, 0, 0), V3(0, 1, 0), 0.16, cv('c-o'));
      const et = (p, t, c) => h.etiqueta(V3(...p), t, { color: c });
      const eV = et([xDe(d.V), -2.8, 0.6], d.rotV, 'c-o'), eH = et([-1, 0, 0.6], d.rotH, 'c-i');
      et([X0 + 10.4, -6.6, 0.6], d.rotDom, 'c-o'); et([X0 + 10.4, 25.6, 0.6], d.rotRan, 'c-i');
      grupo.userData.vivos = { V3, agua, charco, chorro, curva, punto, guiaH, guiaV, eV, eH, extruir, torno, YC, SEG, cur, antes: null, reloj: 0 };
      agua.userData.dice = true;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [agua], aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma: d => d.caso,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const M = motor(), nivel = d.h === null ? d.alto : d.h, { V3 } = q;
      q.agua.visible = nivel > 0.05;
      if (q.agua.visible && q.nivel !== nivel) {
        q.agua.geometry.dispose(); q.nivel = nivel;
        q.agua.geometry = d.caso === 'piscina' ? q.extruir(M.contornoPiscina(nivel), 9.9) : q.torno([[0, 0]].concat(M.perfil(d.caso, nivel), [[0, nivel]]), 0.97);
      }
      q.agua.userData.texto = alt(d);
      q.charco.visible = d.sobra > 0; const rc = 9.4 + 5 * Math.sqrt(d.sobra); q.charco.scale.set(rc, 1, rc);
      // El chorro cae solo mientras el volumen crece; al pausar se corta.
      const crece = q.antes !== null && d.V > q.antes; q.antes = d.V;
      q.chorro.visible = crece; if (crece) estira(T, q.chorro, V3(CX, nivel, 0), V3(CX, q.YC - 1, 0));
      clearTimeout(q.reloj);
      if (crece) q.reloj = setTimeout(() => { q.chorro.visible = false; if (h.pedir) h.pedir(); }, 250);
      const dentro = d.h !== null;
      // Cuántos tramos del tubo van hasta V: la altura avanza pareja en los puntos de la curva.
      const ult = q.curva.geometry.parameters.tubularSegments; let k = 0;
      const xV = V3(xDe(Math.min(d.V, d.cap)), nivel, 0);
      while (k < ult) { const p = q.cur.getPointAt((k + 1) / ult); if (p.x > xV.x + 1e-6 || p.y > xV.y + 1e-6) break; k++; }
      q.curva.geometry.setDrawRange(0, k * 36);
      for (const m of [q.punto, q.guiaH, q.guiaV]) m.visible = dentro;
      if (dentro) {
        q.punto.position.copy(xV);
        estira(T, q.guiaH, V3(CX + (d.caso === 'piscina' ? 12.5 : M.radio(d.caso, nivel)), nivel, 0), xV); estira(T, q.guiaV, V3(xDe(d.V), 0, 0), xV);
      }
      h.moverEtiqueta(q.eV, V3(xDe(d.V), -2.8, 0.6), d.rotV);
      h.moverEtiqueta(q.eH, V3(-1, Math.min(nivel + 1.8, 22), 0.6), d.rotH);
      return true;
    },
  };
  function estira(T, m, a, b) {
    const v = b.clone().sub(a), L = v.length(); m.visible = L > 1e-6; if (!m.visible) return;
    m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1);
  }
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'alg-recipiente-3d', dibujar, alt, montar, forma: SPEC.forma, OBJ, VAR };
});
