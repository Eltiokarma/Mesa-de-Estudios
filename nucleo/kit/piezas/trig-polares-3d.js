/*
 * Pieza «trig-polares-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): el largo r y el giro θ en tres lugares.
 * Un radar de barco en el mar de noche, una grúa torre en una obra y una escalera de caracol cuyos escalones son las
 * potencias de un complejo. No calcula (regla 1): los puntos, la antena, la pluma y los escalones los da
 * nucleo/polares3d.js. Colores (tanda B3, 23 dic): r y |z| naranja (c-o), θ carmín (c-h), x e y turquesa (c-i); el número de
 * escalón, en tinta.
 * Los objetos son de prueba (data-prueba en el respaldo), armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c' };
  const OBJ = { mar: '#b9d2e6', aro: '#f4f8fb', casco: '#39435c', cubierta: '#eee6d8', cabina: '#fbfaf7', rojo: '#e79a90', haz: '#a9f0cf', luz: '#ffe27a',
    tierra: '#e6dccb', loza: '#c9c5bf', amarillo: '#f0c545', acero: '#aeb6bf', cable: '#3c4048', ladrillo: '#e2ab92', vidrio: '#b4d0e4',
    madera: '#d8b88c', poste: '#5d4a3f', piso: '#efe8dc', raya: '#aaa196', persona: '#6f86d6', piel: '#f0cda8' };
  const rad = g => g * Math.PI / 180, f = (x, d = 2) => Kit.formatear(x, d);
  const K = d => (d.caso === 'escalera' ? 0.72 : 0.5);
  const ALTO = 0.36;             // subida de cada escalón
  const PLUMA = 2.75;            // altura de la pluma de la grúa
  const vistaDe = d => (d.caso === 'radar' ? { giro: -14, inclinacion: 42 } : d.caso === 'grua' ? { giro: -18, inclinacion: 30 } : { giro: -14, inclinacion: 38 });
  const cy = d => (d.caso === 'radar' ? 0 : d.caso === 'grua' ? 1.1 : 0.9);
  const aEsc = (d, [x, y, h]) => { const k = K(d); return [x * k, ((h || 0) - cy(d)) * k, -y * k]; };
  const pol = (r, g, h) => [r * Math.cos(rad(g)), r * Math.sin(rad(g)), h || 0];
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un largo y un giro en 3D: se gira con el dedo.';
  const escalon = q => q.k * ALTO;
  // Rótulos de cada caso: [punto, texto, color]. Los mismos en el plano y en 3D.
  function rotulos(d) {
    // El escalón k es zᵏ; el primero es z mismo, y su rótulo lo dice (auditoría del 22 dic: nada decía qué es z).
    if (d.caso === 'escalera') { const q = d.ps[d.k]; return [[[q.x, q.y, escalon(q) + 0.62], `z${sup(q.k)}${q.k === 1 ? ' = z' : ''}: ${f(q.largo)} y ${f(q.giro)}°`, null], [[1.95, 0, 0.05], '0°', null]]; }
    const g = d.caso === 'grua', u = g ? 10 : 1, uni = g ? 'm' : 'km';
    // x e y no llevan rótulo: sus tramos turquesa se leen en la lectura, y con cuatro rótulos se tapaba la figura.
    return [[pol(d.r + 0.35, d.th, 0.75), `r = ${f(d.r * u)} ${uni}`, 'c-o'], [pol(1.5, -75, 0.05), `θ = ${f(d.th)}°`, 'c-h'], [[4.3, 0, 0.05], '0°', null]];
  }
  const sup = k => String(k).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10, col = c => (c ? `var(--${c}, ${VAR[c]})` : 'currentColor'), esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const v = vistaDe(d), E = 66, p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [n1(160 + q[0] * E), n1(150 - q[1] * E)]; };
    const linea = (l, c, w, o) => `<polyline points="${l.map(p => p2(p).join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}"${o || ''}/>`;
    const arco = (r, a, b) => Array.from({ length: 37 }, (_, i) => pol(r, a + (b - a) * i / 36)), s = [];
    const R = d.caso === 'escalera' ? 1.8 : 4.4;
    s.push(`<polygon points="${arco(R, 0, 360).map(p => p2(p).join(',')).join(' ')}" fill="${d.caso === 'radar' ? OBJ.mar : d.caso === 'grua' ? OBJ.tierra : OBJ.piso}" stroke="currentColor" stroke-opacity="0.4"/>`);
    s.push(linea([[0, 0, 0], [R, 0, 0]], 'currentColor', 1.5));
    if (d.caso === 'escalera') {
      s.push(linea([[0, 0, 0], [0, 0, 7 * ALTO]], OBJ.poste, 6));
      for (const q of d.ps) s.push(linea([[0, 0, escalon(q)], [q.x, q.y, escalon(q)]], OBJ.madera, 8, ' data-prueba="1"'), linea([[0, 0, escalon(q)], [q.x, q.y, escalon(q)]], col('c-o'), 2.5));
    } else {
      if (d.caso === 'grua') s.push(linea([[0, 0, 0], [0, 0, 3.2]], OBJ.amarillo, 8, ' data-prueba="1"'), linea([pol(-1.2, d.pluma, PLUMA), pol(4.3, d.pluma, PLUMA)], OBJ.amarillo, 5), linea([pol(d.carro, d.pluma, PLUMA), pol(d.carro, d.pluma, d.alto)], OBJ.cable, 1.5));
      else s.push(linea([[0, 0, 0], pol(4.4, d.haz)], OBJ.haz, 5));
      s.push(linea([[0, 0, 0], [d.x, 0, 0], [d.x, d.y, 0]], col('c-i'), 2, ' stroke-dasharray="5 4"'), linea(arco(0.8, 0, d.th), col('c-h'), 3), linea([[0, 0, 0], [d.x, d.y, 0]], col('c-o'), 3.5));
      const q = p2([d.x, d.y, 0]); s.push(`<circle data-prueba="1" cx="${q[0]}" cy="${q[1]}" r="6" fill="${d.caso === 'radar' ? OBJ.rojo : OBJ.ladrillo}" stroke="currentColor"/>`);
    }
    const cs = rotulos(d).map(([p, t, c]) => ({ x: p2(p)[0], y: p2(p)[1], w: t.length * 7, h: 14, t, c }));
    separar(cs).forEach((y, i) => s.push(`<text x="${cs[i].x}" y="${n1(y)}" text-anchor="middle" fill="${col(cs[i].c)}" font-size="12" font-weight="700">${esc(cs[i].t)}</text>`));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 300" width="320" height="300" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  // Sube los rótulos que se pisarían (misma idea que la pieza quim-mol-3d de Mesa 7).
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 1);
        if (j === undefined) break;
        y[i] = y[j] - (cajas[j].h + c.h) / 2 - 2;
      }
      puestos.push(i);
    });
    return y;
  }
  // Mientras no cambien r, θ ni las potencias, el tiempo solo mueve.
  const forma = d => JSON.stringify([d.caso, d.r, d.th, d.m, d.ps ? d.ps.length : 0]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa', plano: d => dibujar(d), vista: vistaDe, clave: d => d.caso, distancia: d => (d.caso === 'escalera' ? 6.8 : 7.4),
    construir(T, grupo, d, e, h) {
      const k = K(d), osc = h.oscuro(), V = p => new T.Vector3(...aEsc(d, p)), mat = (c, o) => h.material(c, o), cv = c => h.varCss(`--${c}`, VAR[c]), tinta = h.varCss('--ink', '#2d2340');
      const oscurece = c => (osc ? '#' + new T.Color(c).multiplyScalar(0.42).getHexString() : c);
      const pon = (geo, c, p, padre, o) => { const m = new T.Mesh(geo, mat(c, o)); if (padre && padre !== grupo) m.position.set(p[0] * k, (p[2] || 0) * k, -p[1] * k); else m.position.copy(V(p)); (padre || grupo).add(m); return m; };
      const caja = (p, t, c, padre, o) => pon(new T.BoxGeometry(t[0] * k, t[2] * k, t[1] * k), c, p, padre, o);   // t: ancho, fondo, alto
      const cil = (p, r1, r2, a, c, padre, o) => pon(new T.CylinderGeometry(r1 * k, r2 * k, a * k, h.SEG), c, p, padre, o);
      const tubo = (a, b, r, c) => { const A = V(a), B = V(b), w = B.clone().sub(A), L = w.length(); if (L < 1e-6) return null; const m = new T.Mesh(new T.CylinderGeometry(r * k, r * k, L, 8), mat(c)); m.position.copy(A).addScaledVector(w, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), w.normalize()); grupo.add(m); return m; };
      const sector = (r, a, g, c, op, padre) => { const m = new T.Mesh(new T.CylinderGeometry(r * k, r * k, 0.02 * k, 48, 1, false, Math.PI / 2 + rad(a), rad(g)), mat(c, { transparent: true, opacity: op })); (padre || grupo).add(m); return m; };
      const aro = (r, c, p) => { const m = pon(new T.TorusGeometry(r * k, 0.012 * k, 6, 64), c, p || [0, 0, 0.02]); m.rotation.x = Math.PI / 2; return m; };
      const grupoEn = p => { const g = new T.Group(); g.position.copy(V(p)); grupo.add(g); return g; };
      const q = { caso: d.caso }, tocables = [], dice = (o, t) => { o.userData.dice = true; o.userData.texto = t; tocables.push(o); return o; };

      if (d.caso === 'escalera') {
        cil([0, 0, -0.05], 2.1, 2.1, 0.1, oscurece(OBJ.piso));
        const base = [0.6, 1.2, 1.8].map(r => aro(r, OBJ.raya)); q.base = base;
        tubo([0, 0, 0.02], [2.05, 0, 0.02], 0.02, tinta); tubo([0, -2.05, 0.02], [0, 2.05, 0.02], 0.01, OBJ.raya); tubo([0, 0, 0.02], [-2.05, 0, 0.02], 0.01, OBJ.raya);
        const top = d.ps.length * ALTO + 0.75; cil([0, 0, top / 2], 0.07, 0.07, top, OBJ.poste); pon(new T.SphereGeometry(0.12 * k, h.SEG, 12), OBJ.amarillo, [0, 0, top]);
        q.pasos = d.ps.map(p => {
          const g = grupoEn([0, 0, escalon(p)]); g.rotation.y = rad(p.giro);
          // Tabla del escalón: más ancha en la punta, como en una escalera de caracol; su largo es el de zᵏ.
          const sh = new T.Shape(); sh.moveTo(0, -0.05 * k); sh.lineTo(p.largo * k, -0.2 * k); sh.lineTo(p.largo * k, 0.2 * k); sh.lineTo(0, 0.05 * k);
          const geo = new T.ExtrudeGeometry(sh, { depth: 0.06 * k, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(0, -0.06 * k, 0);
          g.add(new T.Mesh(geo, mat(OBJ.madera)));
          const l = new T.Mesh(new T.BoxGeometry(p.largo * k, 0.03 * k, 0.05 * k), mat(cv('c-o'))); l.position.set(p.largo * k / 2, 0.015 * k, 0); g.add(l);
          dice(g, `Escalón ${p.k}: es z${sup(p.k)}, mide ${f(p.largo)} y está girado ${f(p.giro)}°.`);
          pon(new T.SphereGeometry(0.05 * k, 12, 8), cv('c-i'), [p.x, p.y, 0.05]);   // la potencia, vista en el plano del piso
          if (p.k > 1) { const a = d.ps[p.k - 2]; tubo([a.x, a.y, 0.03], [p.x, p.y, 0.03], 0.014, cv('c-i')); }
          return g;
        });
        // El giro θ que agrega cada escalón: un sector carmín que acompaña a la persona.
        q.sector = sector(0.5, 0, Math.max(0.5, d.th), cv('c-h'), 0.75);
        q.persona = grupoEn([0, 0, 0]);
        cil([0, 0, 0.17], 0.05, 0.085, 0.3, OBJ.persona, q.persona); pon(new T.SphereGeometry(0.075 * k, h.SEG, 12), OBJ.piel, [0, 0, 0.4], q.persona);
      } else {
        const radar = d.caso === 'radar';
        cil([0, 0, -0.06], 4.5, 4.5, 0.12, oscurece(radar ? OBJ.mar : OBJ.tierra));
        for (const r of [1, 2, 3, 4]) aro(r, radar ? (osc ? '#7f9bb0' : OBJ.aro) : OBJ.loza);
        tubo([0, 0, 0.03], [4.4, 0, 0.03], 0.025, tinta);
        if (d.th > 0) { const s = sector(0.8, 0, d.th, cv('c-h'), 0.6); s.position.copy(V([0, 0, 0.04])); }
        tubo([0, 0, 0.07], [d.x, d.y, 0.07], 0.04, cv('c-o'));
        if (Math.abs(d.y) > 1e-6 && Math.abs(d.x) > 1e-6) { tubo([0, 0, 0.06], [d.x, 0, 0.06], 0.03, cv('c-i')); tubo([d.x, 0, 0.06], [d.x, d.y, 0.06], 0.03, cv('c-i')); }
        const barco = (g, L, c) => {
          const sh = new T.Shape(); sh.moveTo(-L, -0.3 * L); sh.lineTo(0.45 * L, -0.3 * L); sh.lineTo(L, 0); sh.lineTo(0.45 * L, 0.3 * L); sh.lineTo(-L, 0.3 * L);
          const s2 = new T.ExtrudeGeometry(new T.Shape(sh.getPoints().map(p => new T.Vector2(p.x * k, p.y * k))), { depth: 0.35 * L * k, bevelEnabled: false }); s2.rotateX(-Math.PI / 2);
          g.add(new T.Mesh(s2, mat(c))); caja([-0.35 * L, 0, 0.52 * L], [0.6 * L, 0.42 * L, 0.36 * L], OBJ.cabina, g); caja([-0.2 * L, 0, 0.58 * L], [0.32 * L, 0.44 * L, 0.12 * L], OBJ.vidrio, g);
        };
        if (radar) {
          const b = grupoEn([0, 0, 0]); barco(b, 0.62, OBJ.casco); cil([-0.22, 0, 0.7], 0.03, 0.03, 0.6, OBJ.acero, b);
          q.antena = grupoEn([-0.22, 0, 1.02]); caja([0, 0, 0], [0.1, 0.6, 0.12], OBJ.rojo, q.antena);
          dice(b, 'Tu barco: el polo, desde donde se mide r.');
          q.haz = new T.Group(); grupo.add(q.haz); q.haz.position.copy(V([0, 0, 0.05]));
          sector(4.4, -26, 26, OBJ.haz, osc ? 0.3 : 0.5, q.haz);
          const o = grupoEn([d.x, d.y, 0]); barco(o, 0.42, OBJ.rojo); dice(o, d.alt); q.bote = o;
          q.eco = aro(0.6, OBJ.luz, [d.x, d.y, 0.1]); q.luz = pon(new T.SphereGeometry(0.09 * k, 12, 8), OBJ.luz, [-0.12, 0, 0.42], o);
        } else {
          // Obra: losa de la torre, torre de celosía, pluma con contrapeso y cabina, carro, cable y carga de ladrillos.
          caja([0, 0, 0.05], [0.9, 0.9, 0.1], OBJ.loza);
          for (const sx of [-1, 1]) for (const sy of [-1, 1]) caja([sx * 0.15, sy * 0.15, 1.35], [0.05, 0.05, 2.6], OBJ.amarillo);
          const cel = []; for (let i = 0; i < 6; i++) { const a = 0.1 + i * 0.43, b = a + 0.43, s = i % 2 ? 1 : -1; for (const u of [-0.15, 0.15]) cel.push(V([-0.15 * s, u, a]), V([0.15 * s, u, b]), V([u, -0.15 * s, a]), V([u, 0.15 * s, b])); }
          grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(cel), new T.LineBasicMaterial({ color: new T.Color(osc ? OBJ.amarillo : '#a88414') })));
          q.pluma = grupoEn([0, 0, PLUMA]);
          for (const y of [-0.08, 0.08]) caja([1.55, y, 0], [5.5, 0.04, 0.05], OBJ.amarillo, q.pluma);
          caja([1.9, 0, 0.2], [4.4, 0.04, 0.04], OBJ.amarillo, q.pluma); caja([-1, 0, -0.08], [0.4, 0.34, 0.36], OBJ.loza, q.pluma);
          caja([0.28, 0.22, -0.16], [0.32, 0.24, 0.3], OBJ.vidrio, q.pluma); cil([0, 0, 0.3], 0.02, 0.12, 0.6, OBJ.amarillo, q.pluma);
          const zig = []; for (let i = 0; i < 20; i++) { const a = -0.2 + i * 0.22, u = i % 2; zig.push(new T.Vector3(a * k, (u ? 0.2 : 0) * k, 0), new T.Vector3((a + 0.22) * k, (u ? 0 : 0.2) * k, 0)); }
          q.pluma.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(zig), new T.LineBasicMaterial({ color: new T.Color(osc ? OBJ.amarillo : '#a88414') })));
          q.carro = caja([1, 0, -0.06], [0.26, 0.24, 0.08], OBJ.cable, q.pluma);
          q.cable = new T.Mesh(new T.CylinderGeometry(0.015 * k, 0.015 * k, 1, 6), mat(osc ? OBJ.acero : OBJ.cable)); q.pluma.add(q.cable);
          q.carga = new T.Group(); q.pluma.add(q.carga); caja([0, 0, -0.17], [0.5, 0.42, 0.06], OBJ.madera, q.carga); caja([0, 0, 0], [0.42, 0.36, 0.28], OBJ.ladrillo, q.carga);
          dice(q.carga, d.alt); aro(0.36, OBJ.ladrillo, [d.x, d.y, 0.05]);
          // Fuera del alcance de la grúa: un edificio a medio hacer, bajo, que da el lugar.
          for (let i = 0; i < 3; i++) caja([-3.6, 3.7, 0.05 + i * 0.5], [1.3, 0.9, 0.08], OBJ.loza);
          for (const sx of [-0.55, 0.55]) for (const sy of [-0.35, 0.35]) caja([-3.6 + sx, 3.7 + sy, 0.55], [0.08, 0.08, 1], OBJ.loza);
        }
      }
      const rot = rotulos(d).map(([p, t, c]) => ({ el: h.etiqueta(V(p), t, c ? { color: c } : {}), pos: V(p) }));
      q.rot = rot;
      // Antes de cada cuadro, con la vista del momento, se separan los rótulos que se pisarían.
      const testigo = grupo.children.find(o => o.isMesh);
      testigo.onBeforeRender = (r, esc3, cam) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight, nd = []; if (!W || !H) return;
        const cs = rot.map((s, i) => { const w = s.el.offsetWidth, a = s.el.offsetHeight, v = nd[i] = grupo.localToWorld(s.pos.clone()).project(cam);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a }; });
        separar(cs).forEach((y, i) => { if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(rot[i].el, rot[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(rot[i].el, grupo.worldToLocal(nd[i].unproject(cam))); });
      };
      grupo.userData.vivos = q;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q || q.caso !== d.caso) return false;
      const k = K(d), V = p => new T.Vector3(...aEsc(d, p));
      if (d.caso === 'escalera') {
        const p = d.ps[d.k]; q.persona.position.copy(V([p.x * 0.85, p.y * 0.85, escalon(p) + 0.03]));
        q.sector.position.copy(V([0, 0, escalon(p) + 0.05])); q.sector.rotation.y = rad(p.giro - d.th);
        const [pos, txt] = rotulos(d)[0]; q.rot[0].pos.copy(V(pos)); h.moverEtiqueta(q.rot[0].el, q.rot[0].pos, txt);
      } else if (d.caso === 'radar') {
        q.antena.rotation.y = rad(d.haz); q.haz.rotation.y = rad(d.haz);
        q.eco.visible = d.eco > 0; q.eco.scale.setScalar(1 + 0.5 * (1 - d.eco)); q.luz.visible = d.eco > 0;
      } else {
        q.pluma.rotation.y = rad(d.pluma); q.carro.position.x = d.carro * k;
        const cae = PLUMA - d.alto - 0.14; q.carga.position.set(d.carro * k, (d.alto - PLUMA) * k, 0);
        q.cable.position.set(d.carro * k, -cae * k / 2, 0); q.cable.scale.set(1, Math.max(0.01, cae * k), 1);
      }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'trig-polares-3d', dibujar, alt, montar, girar, forma, separar, rotulos, OBJ, VAR, SPEC };
});
