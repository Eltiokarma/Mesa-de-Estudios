/*
 * Pieza «quim-recursos-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cuatro instalaciones abiertas por delante.
 * Torre de destilación con cinco tanques, celda de flotación, celda de electrorrefinación y alto horno. No calcula
 * química (regla 1): cantidades y posiciones vienen de nucleo/recursos3d.js; aquí solo se arma y se mueve.
 *
 * datos = {
 *   caso: 'torre' | 'flotacion' | 'refino' | 'horno', vista, distancia, centro
 *   bolas: [{ p: [x, y, z], r, mat, oculta }]   cajas: [{ en, tam, mat }]   (lo que se mueve; siempre las mismas por caso)
 *   plato: altura del plato elegido (torre), activos: fracciones que se recogen en él (o los gases arriba, o el residuo al fondo)
 *   rotulos: [{ en, texto, color, fuerte }], alt
 * }
 * Lo que no se mueve está en `fijo(d)`: una lista de cajas y cilindros que comparten el plano y el 3D.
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
  const rad = g => g * Math.PI / 180, lista = x => (Array.isArray(x) ? x : []);
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const OBJ = {
    acero: '#aab3bc', aceroOsc: '#59616b', piso: '#cfc8bd', ladrillo: '#b98a78', pasto: '#b9c0a4', cerro: '#a9a39c',
    gases: '#dfeaf2', gasolina: '#f2d877', queroseno: '#dcb35a', 'diésel': '#9a7b45', residuo: '#33302f',
    mineral: '#e3bf3f', roca: '#8d8a88', burbuja: '#e8f4fb', pulpa: '#9fb0b8', espuma: '#efe9da', cobre: '#d98a62', anodo: '#6e5248',
    ion: '#6fb1ea', bano: '#7db8e8', cable: '#3a3f46', bateria: '#4a5568', hierro: '#c9ced6', carbono: '#2b2b2f', oxigeno: '#ea6a5c',
    hematita: '#a8574a', coque: '#45413f', fundido: '#ffab4a', vidrio: '#d5e6ee',
  };
  const vistaDe = d => d.vista || { giro: -18, inclinacion: 14 };
  const K = 0.72, cen = d => d.centro || [0, 0, 0];
  const aEsc = (d, p) => { const c = cen(d); return [(p[0] - c[0]) * K, (p[1] - c[1]) * K, (p[2] - c[2]) * K]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una instalación abierta por delante, en 3D: se gira con el dedo.';

  // ---------- Lo que no se mueve ----------
  // caja: { en, tam, mat } · cilindro: { en, r, r2 (arriba), h, mat, corte (abierto por delante), eje: 'x'|'z', giro } ·
  // tr: transparencia · fondo: se esconde cuando la cámara pasa detrás · frac: fracción a la que pertenece
  const SAL = [[35, 4.1 - 3.6 * 15 / 400], [100, 4.1 - 3.6 * 115 / 400], [-80, 4.1 - 3.6 * 212.5 / 400], [65, 4.1 - 3.6 * 300 / 400], [-35, 4.1 - 3.6 * 375 / 400]];   // los grados de nucleo/recursos3d.js (GRADOS); la prueba los compara
  const FR = ['gases', 'gasolina', 'queroseno', 'diésel', 'residuo'];
  function fijo(d) {
    const L = [], caja = (en, tam, mat, o) => L.push(Object.assign({ en, tam, mat }, o)), cil = (en, r, h, mat, o) => L.push(Object.assign({ en, r, h, mat }, o));
    if (d.caso === 'torre') {
      cil([0, -0.06, 0], 2.7, 0.12, 'piso');
      cil([0, 2.2, 0], 0.72, 4.2, 'acero', { corte: true }); cil([0, 4.4, 0], 0.72, 0.2, 'aceroOsc', { r2: 0.3 });
      cil([0, 0.12, 0], 0.68, 0.16, 'residuo');
      SAL.forEach(([g, y], i) => {
        const s = Math.sin(rad(g)), c = Math.cos(rad(g)), n = FR[i];
        cil([0, y - 0.06, 0], 0.69, 0.03, n, { tr: 0.8, frac: n });
        cil([s * 1.3, y, c * 1.3], 0.07, 1.15, 'aceroOsc', { hacia: [s, 0, c] });
        cil([s * 1.9, y / 2 + 0.2, c * 1.9], 0.05, Math.max(0.1, y - 0.4), 'aceroOsc');
        cil([s * 1.9, 0.35, c * 1.9], 0.42, 0.7, n, { frac: n });
      });
      caja([-1.5, 1.6, -1.7], [0.16, 3.2, 0.16], 'aceroOsc', { fondo: true }); cil([-1.5, 3.4, -1.7], 0.14, 0.45, 'fundido', { r2: 0, fondo: true });
      cil([1.35, 0.55, -1.75], 0.6, 1.1, 'vidrio', { fondo: true });
    } else if (d.caso === 'flotacion') {
      caja([0, -0.06, 0], [5.6, 0.12, 3.2], 'piso');
      cil([0, 1, 0], 1.15, 1.9, 'acero', { corte: true }); cil([0, 1, 0], 1.08, 1.7, 'pulpa', { tr: 0.28 });
      cil([0, 0.06, 0], 1.12, 0.1, 'aceroOsc'); cil([0, 1.93, 0], 1.1, 0.14, 'espuma', { tr: 0.75 });
      cil([0, 1.7, 0], 0.05, 2.9, 'aceroOsc'); caja([0, 0.3, 0], [0.7, 0.1, 0.1], 'aceroOsc'); caja([0, 0.3, 0], [0.1, 0.1, 0.7], 'aceroOsc'); caja([0, 3.1, 0], [0.4, 0.35, 0.4], 'bateria');
      caja([1.5, 1.7, 0.3], [0.8, 0.05, 0.45], 'acero', { incl: -0.35 }); caja([-1.5, 0.3, 0.3], [0.8, 0.12, 0.2], 'aceroOsc');
      cil([1.9, 0.5, -1.4], 0.9, 1, 'cerro', { r2: 0, fondo: true }); cil([-1.7, 0.7, -1.4], 1.1, 1.4, 'cerro', { r2: 0, fondo: true });
    } else if (d.caso === 'refino') {
      caja([0, -0.12, 0], [4.6, 0.12, 3], 'piso'); caja([0, 0, 0], [3.4, 0.1, 1.9], 'acero');
      caja([0, 0.85, -0.93], [3.4, 1.7, 0.05], 'vidrio', { tr: 0.3 }); caja([-1.68, 0.85, 0], [0.05, 1.7, 1.86], 'vidrio', { tr: 0.3 }); caja([1.68, 0.85, 0], [0.05, 1.7, 1.86], 'vidrio', { tr: 0.3 });
      caja([0, 0.78, 0], [3.3, 1.45, 1.8], 'bano', { tr: 0.22 });
      caja([0, 1.85, -0.75], [3.1, 0.07, 0.07], 'anodo'); caja([0, 1.85, 0.75], [3.1, 0.07, 0.07], 'cable');
      [-1.05, 0, 1.05].forEach(x => { caja([x - 0.25, 1.72, -0.35], [0.08, 0.26, 0.85], 'anodo'); caja([x + 0.25, 1.72, 0.35], [0.05, 0.26, 0.85], 'cobre'); });
      caja([0, 0.3, -1.25], [0.9, 0.6, 0.35], 'bateria', { fondo: true });
    } else {
      cil([0, -0.06, 0], 2, 0.12, 'piso');
      cil([0, 0.45, 0], 0.95, 0.9, 'ladrillo', { corte: true }); cil([0, 1.35, 0], 0.95, 0.9, 'ladrillo', { r2: 1.12, corte: true }); cil([0, 2.9, 0], 1.12, 2.2, 'ladrillo', { r2: 0.7, corte: true });
      cil([0, 4.15, 0], 0.7, 0.3, 'aceroOsc', { r2: 0.4, corte: true });
      // Capas de mineral y coque: medio disco al fondo, para que la reacción se vea delante.
      [1.5, 1.95, 2.4, 2.85, 3.3].forEach((y, i) => cil([0, y, 0], [1.02, 1, 0.9, 0.81, 0.72][i], 0.4, i % 2 ? 'hematita' : 'coque', { medio: true }));
      cil([0, 0.16, 0], 0.88, 0.28, 'fundido');
      [-1, 1].forEach(s => cil([s * 1.3, 0.85, 0], 0.09, 0.8, 'aceroOsc', { eje: 'x' })); cil([0, 0.85, 0], 1.62, 0.12, 'acero', { aro: true });
      caja([1.45, 0.12, 0.85], [1, 0.1, 0.3], 'fundido', { giroY: -0.6 });
      caja([-1.5, 1.5, -1.3], [0.5, 3, 0.5], 'aceroOsc', { fondo: true });
    }
    return L;
  }

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function plano(d) {
    const v = vistaDe(d), E = 56, p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [160 + q[0] * E, 130 - q[1] * E, q[2]]; };
    const silueta = pts => {
      const P = pts.map(p2).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const media = l => { const s = []; for (const p of l) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
      return media(P).concat(media(P.slice().reverse()));
    };
    const puntos = o => {
      const out = [], [x, y, z] = o.en;
      if (o.tam) for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const c of [-0.5, 0.5]) out.push([x + a * o.tam[0], y + b * o.tam[1], z + c * o.tam[2]]);
      else for (let i = 0; i < 12; i++) for (const s of [-0.5, 0.5]) {
        const c = Math.cos(i * Math.PI / 6), e = Math.sin(i * Math.PI / 6), R = s > 0 && o.r2 !== undefined ? o.r2 : o.r;
        if (o.eje === 'x') out.push([x + s * o.h, y + R * c, z + R * e]);
        else if (o.hacia) out.push([x + s * o.h * o.hacia[0] + R * e * o.hacia[2], y + R * c, z + s * o.h * o.hacia[2] - R * e * o.hacia[0]]);
        else out.push([x + R * c, y + s * o.h, z + R * e]);
      }
      return out;
    };
    const prof = en => p2(en)[2];
    return fijo(d).filter(o => !o.aro).map(o => ({ z: prof(o.en) - (o.corte ? 2 : 0), poli: silueta(puntos(o)), mat: o.mat, op: o.tr || (o.corte ? 0.6 : 1) }))
      .concat(lista(d.cajas).map(o => ({ z: prof(o.en), poli: silueta(puntos(o)), mat: o.mat, op: 1 })))
      .concat(lista(d.bolas).filter(b => !b.oculta).map(b => ({ z: prof(b.p) + 1, c: p2(b.p), r: b.r * K * E, mat: b.mat, op: 1 }))).sort((a, b) => a.z - b.z);
  }
  function dibujar(d) {
    const v = vistaDe(d), s = plano(d).map(o => (o.poli
      ? `<polygon data-prueba="1" points="${o.poli.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" fill="${OBJ[o.mat]}" fill-opacity="${o.op}" stroke="currentColor" stroke-opacity="0.35"/>`
      : `<circle cx="${n1(o.c[0])}" cy="${n1(o.c[1])}" r="${n1(o.r)}" fill="${OBJ[o.mat]}" stroke="currentColor" stroke-opacity="0.4"/>`));
    for (const r of lista(d.rotulos)) {
      const q = girar(aEsc(d, r.en), v.giro, v.inclinacion), an = String(r.texto).length * 3.4;
      s.push(`<text x="${n1(Math.max(an, Math.min(320 - an, 160 + q[0] * 56)))}" y="${n1(Math.max(12, Math.min(255, 130 - q[1] * 56)))}" text-anchor="middle" fill="${r.color ? `var(--${r.color}, ${VAR[r.color]})` : 'currentColor'}" font-size="12" font-weight="${r.color || r.fuerte ? 700 : 500}">${esc(r.texto)}</text>`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" width="320" height="260" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }
  const forma = d => JSON.stringify([d.caso, lista(d.bolas).map(b => [b.mat, b.r]), lista(d.cajas).map(c => c.mat), lista(d.rotulos).map(r => r.color || '')]);
  const mallas = d => fijo(d).length + lista(d.bolas).length + lista(d.cajas).length + (d.plato !== undefined ? 1 : 0) + 1;

  // Separa rótulos que se pisan en pantalla: cajas { x, y, w, h } en px (y hacia abajo) → nuevas y. El primero no se mueve.
  function separar(cajas, alto) {
    const ys = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[a].y - cajas[b].y || a - b).forEach(i => {
      const c = cajas[i], choca = y => puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 3 && Math.abs(ys[q] - y) < (cajas[q].h + c.h) / 2 + 2);
      const libre = dir => { let y = c.y; for (let n = 0; n <= puestos.length; n++) { const j = choca(y); if (j === undefined) break; y = ys[j] + dir * ((cajas[j].h + c.h) / 2 + 2.5); } return y; };
      const abajo = libre(1); ys[i] = abajo + c.h / 2 <= alto ? abajo : libre(-1); puestos.push(i);
    });
    return ys;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d), vista: d => vistaDe(d), clave: d => d.caso, distancia: d => d.distancia || 9,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(...aEsc(d, p)), arriba = new T.Vector3(0, 1, 0), oscuro = h.oscuro();
      const color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : h.varCss('--ink', '#2d2340'));
      const tono = m => (oscuro && (m === 'aceroOsc' || m === 'coque' || m === 'carbono' || m === 'residuo' || m === 'cable') ? { aceroOsc: '#8a939e', coque: '#6a6461', carbono: '#5d5d66', residuo: '#5d5755', cable: '#8a8f98' }[m] : OBJ[m]);
      const fondos = [], cascos = [], fracs = [];
      for (const o of fijo(d)) {
        const extra = o.tr ? { transparent: true, opacity: o.tr, depthWrite: false } : {};
        let geo;
        if (o.tam) geo = new T.BoxGeometry(...o.tam.map(x => x * K));
        else if (o.aro) geo = new T.TorusGeometry(o.r * K, o.h * K / 2, 8, h.SEG);
        else {
          // El corte deja abiertos 140° hacia el frente (z positiva).
          const [ini, largo] = o.corte ? [rad(70), rad(220)] : o.medio ? [rad(90), Math.PI] : [0, 2 * Math.PI];
          geo = new T.CylinderGeometry((o.r2 === undefined ? o.r : o.r2) * K, o.r * K, o.h * K, h.SEG, 1, !!o.corte, ini, largo);
          if (o.corte || o.medio) extra.side = T.DoubleSide;
        }
        const m = new T.Mesh(geo, h.material(tono(o.mat), extra));
        m.position.copy(V(o.en));
        if (o.aro) m.rotation.x = Math.PI / 2;
        if (o.eje === 'x') m.rotation.z = Math.PI / 2;
        if (o.hacia) m.quaternion.setFromUnitVectors(arriba, new T.Vector3(...o.hacia));
        if (o.incl) m.rotation.z = o.incl;
        if (o.giroY) m.rotation.y = o.giroY;
        if (o.fondo) { m.material.transparent = true; fondos.push(m); }   // transparente desde el inicio: se dibuja después del faro
        if (o.corte || o.medio) { m.material.transparent = true; cascos.push(m); }
        if (o.frac && !o.tr) { m.userData.frac = o.frac; fracs.push(m); }
        grupo.add(m);
      }
      const bolas = lista(d.bolas).map(b => { const m = new T.Mesh(new T.SphereGeometry(b.r * K, 12, 8), h.material(tono(b.mat), b.mat === 'burbuja' ? { transparent: true, opacity: 0.45, depthWrite: false } : undefined)); grupo.add(m); return m; });
      const cajas = lista(d.cajas).map(c => { const m = new T.Mesh(new T.BoxGeometry(K, K, K), h.material(tono(c.mat))); grupo.add(m); return m; });
      let aro = null;
      if (d.plato !== undefined) { aro = new T.Mesh(new T.TorusGeometry(0.76 * K, 0.045 * K, 8, h.SEG * 2), h.material(color('c-h'))); aro.rotation.x = Math.PI / 2; grupo.add(aro); }
      const rot = lista(d.rotulos).map(r => h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}));
      const q = { bolas, cajas, aro, rot, fracs, base: [] };
      grupo.userData.vivos = q;
      SPEC.mover(T, grupo, d, e, h);
      // En cada cuadro, también al girar con el dedo: esconde el fondo y aclara el casco si la cámara pasó detrás, y
      // separa los rótulos en píxeles.
      const faro = new T.Mesh(new T.BoxGeometry(1e-4, 1e-4, 1e-4), h.material(OBJ.piso)); faro.frustumCulled = false; grupo.add(faro);
      faro.onBeforeRender = (r, escena, cam) => {
        const c = grupo.worldToLocal(cam.position.clone()), atras = c.z < 0;
        fondos.forEach(m => { m.material.opacity = atras ? 0 : 1; m.material.depthWrite = !atras; });
        cascos.forEach(m => { m.material.opacity = atras ? 0.22 : 1; m.material.depthWrite = !atras; });
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight;
        if (!W || !H) return;
        const pr = q.base.map(p => p.clone().applyMatrix4(grupo.matrixWorld).project(cam));
        const cs = pr.map((p, i) => { const w = q.rot[i].offsetWidth || 60, a = q.rot[i].offsetHeight || 20; return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (p.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - p.y) / 2 * H)), w, h: a }; });
        separar(cs, H - 2).forEach((y, i) => { const p = pr[i].clone(); p.x = cs[i].x / W * 2 - 1; p.y = 1 - y / H * 2; h.moverEtiqueta(q.rot[i], grupo.worldToLocal(p.unproject(cam))); });
      };
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const V = p => new T.Vector3(...aEsc(d, p));
      lista(d.bolas).forEach((b, i) => { q.bolas[i].position.copy(V(b.p)); q.bolas[i].visible = !b.oculta; });
      lista(d.cajas).forEach((c, i) => { q.cajas[i].position.copy(V(c.en)); q.cajas[i].scale.set(...c.tam); });
      if (q.aro) q.aro.position.copy(V([0, d.plato, 0]));
      // El tanque de una fracción que se recoge en el plato elegido crece un poco: señala, no mide.
      q.fracs.forEach(m => { const s = lista(d.activos).includes(m.userData.frac) ? 1.18 : 1; m.scale.set(s, 1, s); });
      q.base = lista(d.rotulos).map(r => V(r.en));
      lista(d.rotulos).forEach((r, i) => { h.moverEtiqueta(q.rot[i], q.base[i], r.texto); q.rot[i].style.fontWeight = r.color || r.fuerte ? '800' : '500'; q.rot[i].style.outline = r.fuerte ? `2px solid ${h.varCss('--c-h', VAR['c-h'])}` : ''; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-recursos-3d', dibujar, alt, montar, plano, girar, forma, mallas, fijo, separar, OBJ, VAR };
});
