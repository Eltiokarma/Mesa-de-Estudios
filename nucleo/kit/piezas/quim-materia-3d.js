/*
 * Pieza «quim-materia-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): una mesada de laboratorio con seis montajes que
 * funcionan solos: filtro de papel, matraz con mechero y tubo frío, imán sobre una bandeja, embudo con llave, y un frasco
 * cerrado donde el yodo se vuelve gas o el papel arde. Las partículas van dibujadas enormes, dentro del aparato.
 * No calcula química (regla 1): dónde está cada partícula y cuánto hay de cada cosa lo da nucleo/materia3d.js.
 *
 * datos = { escena, caso, m, t, vista, alt,
 *   grupos: [{ id, el (símbolo de elemento, o 'arena' | 'hierro'), r, puntos, ejes, largo }]  siempre los mismos en un caso
 *   liquidos: [{ id, x, y (base), r, alto, mat }]   iman: [x, y]   gas: 0..1   papel: 0..1   llama: sí o no
 *   rotulos: [{ en, texto, oculto }] }
 * Los átomos llevan el color de su elemento (nucleo/elementos.js). Los objetos son de prueba (data-prueba), con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, nodo ? require('../../elementos.js') : root.Elementos, nodo ? require('../../materia3d.js') : root.Materia3D);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El, M) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const OBJ = {
    mesada: '#cdbfae', pared: '#dcd5ca', paredOsc: '#4b4553', junta: '#c3baac', juntaOsc: '#5d5666', repisa: '#a08a72', metal: '#8b939b', metalOsc: '#4a5058',
    vidrio: '#cfe3ea', borde: '#8fb0bd', papel: '#f7f3ea', arena: '#d8b36a', hierro: '#3d4249', hierroOsc: '#aab2bc', agua: '#7db7dc', aceite: '#e8c33c', llama: '#f6a531', llamaIn: '#fff0b0',
    imanRojo: '#c8423b', polo: '#dfe3e7', bandeja: '#eef0f1', carbon: '#4a4038', gas: '#a04fc0', frasco1: '#8fa89a', frasco2: '#b59a86',
  };
  const K = 0.98, C = [0, 1.33, 0], lista = x => (Array.isArray(x) ? x : []);
  const aEsc = p => [(p[0] - C[0]) * K, (p[1] - C[1]) * K, (p[2] - C[2]) * K];
  const vistaDe = d => d.vista || { giro: -24, inclinacion: 14 };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un montaje de laboratorio con sus partículas: se gira con el dedo.';
  const colorDe = (el, osc) => (el === 'arena' ? OBJ.arena : el === 'hierro' ? (osc ? OBJ.hierroOsc : OBJ.hierro) : El.color(el, osc ? 'oscuro' : 'claro'));
  // Vidrios de cada caso: cilindros o conos { x, z, y0, y1, r0, r1 }, compartidos por el plano y el 3D.
  function vidrios(caso) {
    const F = M.FRASCO, E = M.EMBUDO, Q = M.COLUMNA, v = M.VASO[caso], l = [];
    if (v) l.push({ x: v.x, y0: 0.04, y1: 0.04 + v.alto, r0: v.r, r1: v.r });
    if (caso === 'filtrar') l.push({ x: 0, y0: E.y0, y1: E.y1 + 0.08, r0: 0.07, r1: E.r + 0.06 }, { x: 0, y0: 1.1, y1: E.y0, r0: 0.07, r1: 0.07 });
    if (caso === 'destilar') l.push({ x: M.MATRAZ.x, y0: M.MATRAZ.y + 0.5, y1: M.MATRAZ.cuello + 0.12, r0: 0.16, r1: 0.16 });
    if (caso === 'decantar') l.push({ x: 0, y0: Q.y0, y1: Q.y0 + Q.alto, r0: Q.r, r1: Q.r }, { x: 0, y0: Q.y0 - 0.14, y1: Q.y0, r0: 0.06, r1: Q.r }, { x: 0, y0: 1.08, y1: Q.y0 - 0.14, r0: 0.06, r1: 0.06 });
    if (caso === 'yodo' || caso === 'papel') l.push({ x: 0, y0: F.y0, y1: F.y0 + F.alto, r0: F.r + 0.08, r1: F.r + 0.08 });
    return l;
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 300, E = 88, out = [];
    const p2 = p => { const q = girar(aEsc(p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const pol = (ps, relleno, extra) => out.push(`<polygon points="${ps.map(p => `${n(p2(p)[0])},${n(p2(p)[1])}`).join(' ')}" fill="${relleno}" ${extra || ''}/>`);
    const cx = Math.cos(rad(v.giro)), sx = Math.sin(rad(v.giro));
    const tubo = (o, relleno, extra) => pol([[o.x - o.r0 * cx, o.y0, -o.r0 * sx], [o.x + o.r0 * cx, o.y0, o.r0 * sx], [o.x + o.r1 * cx, o.y1, o.r1 * sx], [o.x - o.r1 * cx, o.y1, -o.r1 * sx]], relleno, extra);
    pol([[-1.8, 0, -0.9], [1.8, 0, -0.9], [1.8, 0, 0.9], [-1.8, 0, 0.9]], OBJ.mesada, 'data-prueba="1"');
    for (const q of lista(d.liquidos)) tubo({ x: q.x, y0: q.y, y1: q.y + q.alto, r0: q.r, r1: q.r }, OBJ[q.mat], 'fill-opacity="0.45"');
    if (d.iman) { const [x, y] = d.iman; for (const s of [-1, 1]) pol([[x + s * 0.27 - 0.09, y, 0], [x + s * 0.27 + 0.09, y, 0], [x + s * 0.27 + 0.09, y + 0.6, 0], [x + s * 0.27 - 0.09, y + 0.6, 0]], OBJ.imanRojo, 'data-prueba="1"'); }
    if (d.papel) pol([[-0.5, 0.3, -0.45], [0.5, 0.3, -0.45], [0.5, 0.3 + d.papel, -0.45], [-0.5, 0.3 + d.papel, -0.45]], OBJ.papel, 'stroke="currentColor" stroke-opacity="0.5"');
    if (d.caso === 'destilar') { const c = p2([M.MATRAZ.x, M.MATRAZ.y, 0]); out.push(`<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(M.MATRAZ.r * K * E)}" fill="${OBJ.vidrio}" fill-opacity="0.35" stroke="${OBJ.borde}"/>`);
      const [a, b] = M.TUBO.map(p2); out.push(`<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${OBJ.borde}" stroke-width="9" stroke-opacity="0.6"/>`); }
    for (const o of vidrios(d.caso)) tubo(o, OBJ.vidrio, `fill-opacity="0.25" stroke="${OBJ.borde}"`);
    const ps = lista(d.grupos).flatMap(g => g.puntos.map(p => ({ q: p2(p), r: g.r * K * E * (g.ejes ? 1.6 : 1), el: g.el }))).sort((a, b) => a.q[2] - b.q[2]);
    for (const p of ps) out.push(`<circle class="kit-particula" cx="${n(p.q[0])}" cy="${n(p.q[1])}" r="${n(p.r)}" fill="${colorDe(p.el)}"/>`);
    for (const r of lista(d.rotulos).filter(x => !x.oculto)) { const q = p2(r.en); out.push(`<text x="${n(Math.max(50, Math.min(W - 50, q[0])))}" y="${n(q[1])}" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">${esc(r.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // Lo que se arma una vez: mientras el caso y la cantidad no cambien, el tiempo solo mueve.
  const forma = d => JSON.stringify([d.caso, lista(d.grupos).map(g => [g.id, g.puntos.length])]);
  // Rótulos que no se pisan: de arriba abajo, el que choca baja.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[a].y - cajas[b].y || a - b).forEach(i => {
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - cajas[i].x) < (cajas[q].w + cajas[i].w) / 2 + 3 && Math.abs(y[q] - y[i]) < (cajas[q].h + cajas[i].h) / 2 + 2);
        if (j === undefined) break;
        y[i] = y[j] + (cajas[j].h + cajas[i].h) / 2 + 3;
      }
      puestos.push(i);
    });
    return y;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: vistaDe,
    clave: d => d.caso,
    distancia: () => 7.5,
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), V = p => new T.Vector3(...aEsc(p)), mat = (c, o) => h.material(c, o), tocables = [], SEG = h.SEG;
      const pon = (geo, m, p, g) => { const x = new T.Mesh(geo, m); if (p) x.position.copy(V(p)); (g || grupo).add(x); return x; };
      const caja = (p, t, c, o, g) => pon(new T.BoxGeometry(t[0] * K, t[1] * K, t[2] * K), mat(c, o), p, g);
      const cil = (p, r0, r1, alto, c, o, abierto) => pon(new T.CylinderGeometry(r1 * K, r0 * K, alto * K, SEG, 1, !!abierto), mat(c, o), p);
      const dice = (m, texto) => { m.userData.texto = texto; tocables.push(m); return m; };
      const vidrio = o => ({ transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide });
      const aro = (x, y, r, gr, c) => { const m = pon(new T.TorusGeometry(r * K, gr * K, 6, 28), mat(c || OBJ.borde), [x, y, 0]); m.rotation.x = Math.PI / 2; return m; };
      // Mesada, pared de azulejos y repisa con frascos (se esconden al mirar desde atrás).
      const mesada = caja([0, -0.06, 0], [3.7, 0.12, 2.1], OBJ.mesada);
      const fondo = new T.Group(); grupo.add(fondo);
      caja([0, 1.35, -1.1], [3.7, 2.8, 0.06], osc ? OBJ.paredOsc : OBJ.pared, null, fondo);
      const js = []; for (let y = 0.35; y < 2.7; y += 0.4) js.push(V([-1.85, y, -1.06]), V([1.85, y, -1.06])); for (let x = -1.6; x < 1.8; x += 0.4) js.push(V([x, -0.05, -1.06]), V([x, 2.75, -1.06]));
      fondo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(js), new T.LineBasicMaterial({ color: new T.Color(osc ? OBJ.juntaOsc : OBJ.junta) })));
      caja([-1.05, 2.12, -0.95], [1.3, 0.05, 0.26], OBJ.repisa, null, fondo);
      [[-1.5, 0.3, OBJ.frasco1], [-1.2, 0.4, OBJ.frasco2], [-0.75, 0.26, OBJ.frasco1]].forEach(([x, a, c]) => pon(new T.CylinderGeometry(0.1 * K, 0.1 * K, a * K, 14), mat(c), [x, 2.145 + a / 2, -0.95], fondo));
      // Soporte: base, varilla y aro.
      const soporte = (x, y, r) => { caja([x, 0.03, -0.62], [0.7, 0.06, 0.4], OBJ.metalOsc); cil([x, 1.35, -0.72], 0.03, 0.03, 2.7, OBJ.metal); caja([x, y, -0.72 + (0.72 - r) / 2], [0.05, 0.05, 0.74 - r], OBJ.metal); aro(x, y, r, 0.025, OBJ.metal); };
      const caso = d.caso, vivos = { liquidos: [], grupos: [] };
      if (caso === 'filtrar') {
        const E = M.EMBUDO; soporte(0, 2.05, 0.5);
        dice(cil([0, (E.y0 + E.y1) / 2 + 0.03, 0], 0.03, E.r, E.y1 - E.y0, OBJ.papel, vidrio(0.5), true), 'Papel filtro: sus huecos dejan pasar las moléculas de agua, pero no los granos de arena.');
      }
      if (caso === 'destilar') {
        const Q = M.MATRAZ;
        // Trípode, mechero y llama; el matraz; el tubo con su camisa de agua fría.
        aro(Q.x, 0.68, 0.36, 0.03, OBJ.metal);
        for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5; cil([Q.x + 0.36 * Math.cos(a), 0.34, 0.36 * Math.sin(a)], 0.025, 0.025, 0.68, OBJ.metal); }
        cil([Q.x, 0.04, 0], 0.2, 0.16, 0.08, OBJ.metalOsc); cil([Q.x, 0.2, 0], 0.06, 0.06, 0.28, OBJ.metal);
        vivos.llama = [pon(new T.ConeGeometry(0.1 * K, 0.32 * K, 16), mat(OBJ.llama, { transparent: true, opacity: 0.85 }), [Q.x, 0.49, 0]), pon(new T.ConeGeometry(0.05 * K, 0.18 * K, 12), mat(OBJ.llamaIn), [Q.x, 0.43, 0])];
        dice(pon(new T.SphereGeometry(Q.r * K, SEG, 18), mat(OBJ.vidrio, vidrio(0.28)), [Q.x, Q.y, 0]), 'Matraz: el agua se vuelve vapor y sube; los iones de la sal se quedan.');
        const [a, b] = M.TUBO.map(V), largo = a.distanceTo(b), eje = b.clone().sub(a).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), eje);
        const tubo = (r, l, c, o) => { const m = new T.Mesh(new T.CylinderGeometry(r * K, r * K, l, SEG, 1, true), mat(c, vidrio(o))); m.position.copy(a).lerp(b, 0.5); m.quaternion.copy(q); grupo.add(m); return m; };
        tubo(0.085, largo, OBJ.vidrio, 0.4); dice(tubo(0.18, largo * 0.62, OBJ.agua, 0.3), 'Tubo frío: con agua fría por fuera, el vapor de adentro se vuelve líquido.');
        cil([0.55, 0.75, -0.3], 0.03, 0.03, 1.5, OBJ.metal); caja([0.55, 0.03, -0.3], [0.45, 0.06, 0.35], OBJ.metalOsc); caja([0.55, 1.5, -0.17], [0.06, 0.06, 0.3], OBJ.metal);
      }
      if (caso === 'iman') {
        caja([0, 0.08, 0], [2.6, 0.05, 1.25], OBJ.bandeja);
        for (const s of [-1, 1]) { caja([0, 0.16, s * 0.61], [2.6, 0.2, 0.04], OBJ.bandeja); caja([s * 1.29, 0.16, 0], [0.04, 0.2, 1.25], OBJ.bandeja); }
        const im = new T.Group(); grupo.add(im); vivos.iman = im;
        const arco = new T.Mesh(new T.TorusGeometry(0.27 * K, 0.1 * K, 12, 24, Math.PI), mat(OBJ.imanRojo)); arco.position.y = 0.55 * K; im.add(arco);
        for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(0.1 * K, 0.1 * K, 0.35 * K, 18), mat(OBJ.imanRojo)); p.position.set(s * 0.27 * K, 0.375 * K, 0); im.add(p);
          const u = new T.Mesh(new T.CylinderGeometry(0.1 * K, 0.1 * K, 0.2 * K, 18), mat(OBJ.polo)); u.position.set(s * 0.27 * K, 0.1 * K, 0); im.add(u); }
        im.userData.texto = 'Imán: atrae al hierro, no a la arena.'; tocables.push(im);
      }
      if (caso === 'decantar') {
        const Q = M.COLUMNA; soporte(0, 1.78, Q.r + 0.05);
        const ll = cil([0, 1.28, 0], 0.045, 0.045, 0.34, OBJ.metalOsc); ll.rotation.z = Math.PI / 2;
        vivos.llave = caja([0.22, 1.28, 0], [0.05, 0.24, 0.08], OBJ.imanRojo); dice(vivos.llave, 'Llave: se abre para que baje el agua y se cierra antes de que baje el aceite.');
        cil([0, Q.y0 + Q.alto + 0.06, 0], 0.13, 0.17, 0.14, OBJ.metalOsc);
      }
      if (caso === 'yodo' || caso === 'papel') {
        const F = M.FRASCO, tapa = F.y0 + F.alto;
        cil([0, tapa + 0.05, 0], F.r + 0.12, F.r + 0.12, 0.1, OBJ.vidrio, vidrio(0.45)); aro(0, tapa + 0.1, F.r + 0.12, 0.025, OBJ.metal);   // tapa de vidrio: se ve adentro desde arriba
        if (caso === 'yodo') { cil([0, 0.09, 0], F.r + 0.1, F.r + 0.1, 0.18, OBJ.metalOsc);
          vivos.gas = cil([0, F.y0 + F.alto / 2, 0], F.r + 0.04, F.r + 0.04, F.alto - 0.04, OBJ.gas, vidrio(0)); }
        else {
          cil([0, 0.1, 0], F.r + 0.1, F.r + 0.1, 0.2, OBJ.repisa);
          const p = vivos.papel = new T.Group(); p.position.copy(V([0, 0.24, -0.45])); grupo.add(p);
          const hoja = new T.Mesh(new T.BoxGeometry(1 * K, 1 * K, 0.025), mat(OBJ.papel)); hoja.position.y = 0.5 * K; p.add(hoja);
          const quemado = new T.Mesh(new T.BoxGeometry(1.01 * K, 0.06 * K, 0.035), mat(OBJ.carbon)); p.add(quemado); vivos.borde = quemado; vivos.hoja = hoja;
          vivos.llama = [-0.34, -0.1, 0.13, 0.36].map((x, i) => { const c = new T.Mesh(new T.ConeGeometry(0.11 * K, (i % 2 ? 0.42 : 0.32) * K, 12), mat(OBJ.llama, { transparent: true, opacity: 0.85 })); c.userData.x = x; grupo.add(c); return c; });
        }
      }
      // Líquidos y vidrios.
      for (const q of lista(d.liquidos)) { const m = new T.Mesh(new T.CylinderGeometry(q.r * K, q.r * K, 1, SEG), mat(OBJ[q.mat], { transparent: true, opacity: q.mat === 'aceite' ? 0.5 : 0.36, depthWrite: false })); grupo.add(m); vivos.liquidos.push(m); }
      for (const o of vidrios(caso)) { cil([o.x, (o.y0 + o.y1) / 2, 0], o.r0, o.r1, o.y1 - o.y0, OBJ.vidrio, vidrio(osc ? 0.16 : 0.24), true); if (o.r1 > 0.1) aro(o.x, o.y1, o.r1, 0.014); }
      // Partículas: una malla repetida por clase.
      const SOBRE = { O: 'Oxígeno', H: 'Hidrógeno', C: 'Carbono', I: 'Yodo: dos átomos por molécula', Na: 'Ion sodio, Na⁺', Cl: 'Ion cloruro, Cl⁻', arena: 'Grano de arena', hierro: 'Limadura de hierro' };
      for (const g of lista(d.grupos)) {
        const geo = g.ejes ? new T.CylinderGeometry(g.r * K, g.r * K, g.largo * K, 6) : g.el === 'arena' ? new T.IcosahedronGeometry(g.r * K, 0) : new T.SphereGeometry(g.r * K, g.r <= 0.05 ? 8 : g.puntos.length > 60 ? 10 : 12, g.r <= 0.05 ? 6 : g.puntos.length > 60 ? 7 : 8);
        const x = new T.InstancedMesh(geo, mat(colorDe(g.el, osc)), g.puntos.length); x.frustumCulled = false; grupo.add(x); vivos.grupos.push(x);
        dice(x, (SOBRE[g.el] || g.el) + '.');
      }
      const rotulos = vivos.rotulos = lista(d.rotulos).map(r => { const pos = V(r.en); return { el: h.etiqueta(pos, r.texto, {}), pos, texto: r.texto }; });
      // Antes de cada cuadro: la pared se esconde vista desde atrás y los rótulos se separan.
      mesada.onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        fondo.visible = grupo.worldToLocal(camara.position.clone()).z > -1;
        const nd = [], cs = rotulos.map((q, i) => {
          if (q.mide !== q.texto) { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; q.mide = q.texto; }
          const v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(q.w / 2 + 2, Math.min(W - q.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(q.h / 2 + 2, Math.min(H - q.h / 2 - 2, (1 - v.y) / 2 * H)), w: q.w, h: q.h };
        });
        separar(cs).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(rotulos[i].el, rotulos[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(rotulos[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = vivos;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const o = new T.Object3D(), arriba = new T.Vector3(0, 1, 0), u = new T.Vector3();
      lista(d.grupos).forEach((g, i) => {
        g.puntos.forEach((p, j) => {
          o.position.set(...aEsc(p)); if (g.ejes) o.quaternion.setFromUnitVectors(arriba, u.set(...g.ejes[j]));
          o.updateMatrix(); q.grupos[i].setMatrixAt(j, o.matrix);
        });
        q.grupos[i].instanceMatrix.needsUpdate = true; q.grupos[i].boundingSphere = null;
      });
      lista(d.liquidos).forEach((l, i) => { const m = q.liquidos[i]; m.visible = l.alto > 0.01; m.scale.set(1, l.alto * K, 1); m.position.set(...aEsc([l.x, l.y + l.alto / 2, 0])); });
      if (q.iman) q.iman.position.set(...aEsc([d.iman[0], d.iman[1], 0]));
      if (q.gas) q.gas.material.opacity = 0.34 * d.gas;
      if (q.llave) q.llave.rotation.x = d.t > 0.3 && d.t < 0.92 ? 0 : Math.PI / 2;
      const late = 1 + 0.1 * Math.sin(d.t * 90);
      if (q.papel) {
        q.papel.visible = d.papel > 0.01; q.hoja.scale.y = Math.max(0.01, d.papel); q.hoja.position.y = d.papel * 0.5 * K; q.borde.position.y = d.papel * K; q.borde.visible = d.papel < 1;
        q.llama.forEach((c, i) => { c.visible = !!d.llama; c.scale.set(1, 1 + 0.18 * Math.sin(d.t * 90 + i * 2), 1); c.position.set(...aEsc([c.userData.x, 0.24 + d.papel + 0.16, -0.45])); });
      } else if (q.llama) q.llama.forEach(c => c.scale.set(1, late, 1));
      lista(d.rotulos).forEach((r, i) => { const w = q.rotulos[i]; if (!w) return; w.pos.set(...aEsc(r.en)); w.texto = r.texto; w.el.style.visibility = r.oculto ? 'hidden' : ''; h.moverEtiqueta(w.el, w.pos, r.texto); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-materia-3d', dibujar, alt, montar, girar, forma, separar, vidrios, colorDe, OBJ, SPEC };
});
