/*
 * Pieza «geo-triangulo-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): un triángulo de papel que se dobla fuera de la
 * hoja, sobre una plancha con cuadrícula de 1 cm, y dos varillas que giran alrededor de la base. No calcula geometría
 * (regla 1): todo viene de nucleo/triangulos3d.js; aquí solo se arma y se mueve.
 *
 * datos = escena(…).datos del motor. Colores de la unidad: todo ángulo en carmín (A un arco, B dos y C tres); la altura
 * naranja, la bisectriz carmín y la mediana turquesa; en las varillas, BC naranja, AB turquesa y AC en tinta. El papel es
 * crema por una cara y azul gris por la otra, para que se vea qué pedazo ya se dio vuelta.
 * Los rótulos se separan solos en cada cuadro, también al girar con el dedo.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, () => (nodo ? require('../../triangulos3d.js') : root.Triangulos3D));
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, motor) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  const OBJ = { plancha: '#a3b1c2', raya: '#c3ced9', papel: '#f6eedd', reves: '#c5cde2', borde: '#4a4252', regla: '#ead9b0', madera: '#d9b56a', punta: '#3a3340', goma: '#e9e4ee', varilla: '#3a3340', arco: '#f2b632', clavo: '#857b95', noche: '#f4eefb' };
  const LISTA = {
    puntas: { K: 0.43, c: [7.5, 3.4], vista: { giro: -12, inclinacion: 54 }, marco: [-1.3, 16.3, -3.4, 12] },
    doblez: { K: 0.345, c: [4.6, 5.4], vista: { giro: -10, inclinacion: 58 }, marco: [-8.8, 16.3, -3.4, 15] },
    cajita: { K: 0.4, c: [7.5, 1.8], vista: { giro: -20, inclinacion: 38 }, marco: [-1.3, 16.3, -3.4, 9.2] },
    varillas: { K: 0.3, c: null, vista: { giro: -24, inclinacion: 24 }, marco: null },
  };
  const de = d => { const l = LISTA[d.caso]; if (l.c) return l; const m = (d.x - 3.2) / 2; return { K: l.K, vista: l.vista, c: [m, 0], marco: [m - 13, m + 13, -9, 9] }; };
  const Z0 = 0.1;                                      // el papel, apenas sobre la plancha
  const aEsc = (d, p) => { const l = de(d); return [(p[0] - l.c[0]) * l.K, (p[2] || 0) * l.K - (d.caso === 'puntas' || d.caso === 'doblez' ? 0.1 : d.caso === 'cajita' ? 0.5 : 0.9), -(p[1] - l.c[1]) * l.K]; };
  const alt = d => d.alt || 'Un triángulo de papel.';
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Un punto del pedazo de papel `q` ({ eje, ang }) en la plancha; `lado`, un punto del pedazo fuera del doblez.
  const pon = (q, p, n, lado) => { const r = motor().doblar(p, q.eje, q.ang || 0, n, lado); return [r[0], r[1], r[2] + Z0 + 0.12 * (q.ang || 0) / 180]; };
  const ladoDe = (pts, eje) => { if (!eje) return pts[0]; const M = motor(); return pts.reduce((m, p) => { const f = M.pie(p, eje), L = Math.hypot(p[0] - f[0], p[1] - f[1]); return L > m[1] ? [p, L] : m; }, [pts[0], -1])[0]; };
  // Abanico de puntos de un sector o de un arco: del radio r0 al r1, entre las direcciones de sus dos lados.
  function anillo(s, r0, r1) {
    const a = Math.atan2(s.de[1] - s.en[1], s.de[0] - s.en[0]); let b = Math.atan2(s.a[1] - s.en[1], s.a[0] - s.en[0]) - a;
    if (b > Math.PI) b -= 2 * Math.PI; if (b < -Math.PI) b += 2 * Math.PI;
    const N = 14, t = [], en = (r, i) => [s.en[0] + r * Math.cos(a + b * i / N), s.en[1] + r * Math.sin(a + b * i / N)];
    for (let i = 0; i < N; i++) { const p = en(r0, i), q = en(r1, i), u = en(r1, i + 1), v = en(r0, i + 1); if (r0 > 0) t.push(p, q, u, p, u, v); else t.push(p, q, u); }
    return t;
  }
  const arcos = s => Array.from({ length: s.arcos }, (_, i) => { const w = s.r * 0.055, r = s.r * (0.97 - i * 0.17); return anillo(s, r - w, r); }).flat();
  // Los rótulos, siempre los mismos y en el mismo orden: [{ p: [x, y, z], texto, color }].
  function rotulos(d) {
    const M = motor(), l = (d.sectores || []).map(s => { 
      // En la cajita, por fuera de su punta, para no tapar la caja; en los demás, sobre el papel, más allá del sector.
      if (d.caso === 'cajita') { const q = pon(s, s.en, 0, s.en), g = M.interior(s.en, s.de, s.a, -2.4); return { p: [q[0] + g[0] - s.en[0], q[1] + g[1] - s.en[1], q[2] + 0.9], texto: s.texto, color: 'c-h' }; }
      // En las tres puntas, el rótulo no sale de su pedazo: doblado, queda junto a su sector y sobre el papel.
      let lejos = s.r + (d.caso === 'puntas' ? 2 : s.arcos === 1 ? 2.2 : 0.9);
      if (d.caso === 'puntas') { const f = M.pie(s.en, s.eje), g = M.interior(s.en, s.de, s.a, 1), L = Math.hypot(f[0] - s.en[0], f[1] - s.en[1]), c = ((g[0] - s.en[0]) * (f[0] - s.en[0]) + (g[1] - s.en[1]) * (f[1] - s.en[1])) / L; lejos = Math.min(lejos, 0.9 * L / c); }
      const p = pon(s, M.interior(s.en, s.de, s.a, lejos), 0, s.en); return { p: [p[0], p[1], p[2] + 0.3], texto: s.texto, color: 'c-h' };
    });
    return l.concat(d.rotulos.map(r => { let p = r.en; if (r.eje) p = pon(r, r.de, 0, r.de); return { p: [p[0], p[1], (p[2] || 0) + (r.sube || 0.2)], texto: r.texto, color: r.color || null }; }));
  }

  // ---------- Respaldo plano ----------
  const r1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const l = de(d), v = l.vista, W = 320, H = 260, E = 48, out = [];
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [r1(W / 2 + q[0] * E), r1(H / 2 - q[1] * E)]; };
    const pts = q => q.map(p => p2(p).join(',')).join(' '), col = c => (c ? `var(--${c}, ${VAR[c]})` : OBJ.varilla);
    const m = l.marco;
    out.push(`<polygon data-prueba="1" points="${pts([[m[0], m[2]], [m[1], m[2]], [m[1], m[3]], [m[0], m[3]]])}" fill="${OBJ.plancha}"/>`);
    (d.paneles || []).forEach(q => { const L = ladoDe(q.pts, q.eje); out.push(`<polygon class="kit-papel" points="${pts(q.pts.map(p => pon(q, p, 0, L)))}" fill="${q.ang > 90 ? OBJ.reves : OBJ.papel}" stroke="${OBJ.borde}"/>`); });
    (d.sectores || []).forEach(s => { const a = anillo(s, 0, s.r); out.push(`<polygon points="${pts([s.en, ...a.filter((_, i) => i % 3 === 1), a[a.length - 1]].map(p => pon(s, p, 0, s.en)))}" fill="${col('c-h')}" fill-opacity="0.4"/>`); });
    (d.dobleces || []).forEach(k => { const a = p2(k.de), b = p2(k.a); out.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${k.color ? col(k.color) : OBJ.borde}" stroke-width="${k.fuerte ? 3 : 1.5}"/>`); });
    (d.domos || []).forEach(k => out.push(`<ellipse cx="${p2(k.en)[0]}" cy="${p2(k.en)[1]}" rx="${r1(k.r * l.K * E)}" ry="${r1(k.r * l.K * E * Math.sin(rad(v.inclinacion)))}" fill="${col(k.color)}" fill-opacity="0.15" stroke="${col(k.color)}"/>`));
    (d.aros || []).forEach(q => out.push(`<polyline points="${pts(q)}" fill="none" stroke="${OBJ.borde}" stroke-width="1.5" stroke-dasharray="4 3"/>`));
    (d.varillas || []).forEach(k => { const a = p2(k.de), b = p2(k.a); out.push(`<line class="kit-varilla" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col(k.color)}" stroke-width="4" stroke-linecap="round"/>`); });
    const et = separar(rotulos(d).map(r => { const q = p2(r.p), w = r.texto.length * 7; return { r, x: Math.max(w / 2, Math.min(W - w / 2, q[0])), y: q[1], w, h: 13 }; }), H);
    for (const o of et) out.push(`<text x="${r1(o.x)}" y="${r1(o.y + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${o.r.color ? col(o.r.color) : 'currentColor'}">${esc(o.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // La animación solo mueve; otra distancia u otro caso cambian el recorte del papel y rearman la escena.
  const forma = d => JSON.stringify([d.caso, d.x]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: { suelo: false },
    plano: d => dibujar(d),
    vista: d => de(d).vista,
    clave: d => d.caso,
    distancia: () => 9.6,
    forma,
    construir(T, grupo, d, e, h) {
      const l = de(d), K = l.K, tinta = h.oscuro() ? OBJ.noche : OBJ.varilla, color = c => (c ? h.varCss(`--${c}`, VAR[c]) : tinta), mat = (c, o) => h.material(c, o);
      const V = p => new T.Vector3(...aEsc(d, p)), q = { hojas: [], et: [] };
      const add = m => { grupo.add(m); return m; };
      const caja = (x0, x1, y0, y1, z0, z1, c) => { const m = add(new T.Mesh(new T.BoxGeometry((x1 - x0) * K, (z1 - z0) * K, (y1 - y0) * K), mat(c))); m.position.copy(V([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2])); return m; };
      const lineas = (ps, c) => add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ps.map(V)), new T.LineBasicMaterial({ color: new T.Color(c) })));
      // La plancha, con cuadrícula de 1 cm que nace en B.
      const m = l.marco, plancha = caja(m[0], m[1], m[2], m[3], -0.5, 0, OBJ.plancha), cu = [];
      for (let x = Math.ceil(m[0]); x <= m[1]; x++) cu.push([x, m[2], 0.02], [x, m[3], 0.02]);
      for (let y = Math.ceil(m[2]); y <= m[3]; y++) cu.push([m[0], y, 0.02], [m[1], y, 0.02]);
      lineas(cu, OBJ.raya);
      const tubo = (r, c) => add(new T.Mesh(new T.CylinderGeometry(r * K, r * K, 1, 10), mat(c)));
      if (d.paneles) {
        // La regla, pegada a BC, con el cero en B; el lápiz y la goma, a un lado.
        caja(-0.4, 15.4, -1.35, -0.3, 0, 0.12, OBJ.regla);
        lineas(Array.from({ length: 31 }, (_, i) => [[i / 2, -0.32, 0.14], [i / 2, i % 2 ? -0.55 : i % 10 ? -0.75 : -1.05, 0.14]]).flat(), OBJ.borde);
        const ly = m[3] - 0.8, lap = tubo(0.24, OBJ.madera); lap.rotation.z = Math.PI / 2; lap.scale.y = 5 * K; lap.position.copy(V([11.5, ly, 0.25]));
        const pu = add(new T.Mesh(new T.ConeGeometry(0.24 * K, 0.8 * K, 10), mat(OBJ.punta))); pu.rotation.z = Math.PI / 2; pu.position.copy(V([8.6, ly, 0.25]));
        caja(5.6, 7.2, ly - 0.45, ly + 0.45, 0, 0.5, OBJ.goma);
        // Una hoja: puntos del papel que se vuelven a ubicar en cada cuadro con el mismo doblez del motor.
        const hoja = (z, planos, n, material, Clase) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(planos.length * 3), 3)); const o = add(new (Clase || T.Mesh)(g, material)); o.frustumCulled = false; q.hojas.push({ o, z, planos, n }); };
        const orden = t => { const s = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]); return s < 0 ? [t[0], t[2], t[1]] : t; };
        d.paneles.forEach((p, i) => {
          const tri = p.pts.slice(2).flatMap((_, j) => orden([p.pts[0], p.pts[j + 1], p.pts[j + 2]])), z = { l: 'paneles', i, lado: ladoDe(p.pts, p.eje) };
          hoja(z, tri, 0, mat(OBJ.papel, { side: T.FrontSide })); hoja(z, tri, 0, mat(OBJ.reves, { side: T.BackSide }));
          hoja(z, p.pts.flatMap((a, j) => [a, p.pts[(j + 1) % p.pts.length]]), 0, new T.LineBasicMaterial({ color: new T.Color(OBJ.borde) }), T.LineSegments);
        });
        const claro = '#' + new T.Color(color('c-h')).lerp(new T.Color(OBJ.papel), 0.55).getHexString();
        d.sectores.forEach((s, i) => { const z = { l: 'sectores', i, lado: s.en }; for (const n of [0.045, -0.045]) { hoja(z, anillo(s, 0, s.r), n, new T.MeshBasicMaterial({ color: new T.Color(claro), side: T.DoubleSide })); hoja(z, arcos(s), n * 1.7, new T.MeshBasicMaterial({ color: new T.Color(color('c-h')), side: T.DoubleSide })); } });
        d.dobleces.forEach(k => add(h.barra(V([...k.de, Z0]), V([...k.a, Z0]), (k.fuerte ? 0.13 : 0.06) * K, k.color ? color(k.color) : OBJ.borde)));
        if (d.punto) { const b = add(new T.Mesh(new T.SphereGeometry(0.2 * K, 14, 10), mat(OBJ.punta))); b.position.copy(V([...d.punto, Z0 + 0.05])); }
        if (d.aros) q.puntas = d.aros.map(() => add(new T.Mesh(new T.SphereGeometry(0.22 * K, 14, 10), mat(color('c-h')))));
      }
      (d.aros || []).forEach(a => add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(a.map(p => V([p[0], p[1], p[2] + Z0]))), 48, (d.varillas ? 0.24 : 0.07) * K, 8, false), mat(d.varillas ? OBJ.arco : OBJ.clavo))));
      (d.domos || []).forEach((k, i) => {
        const g = new T.SphereGeometry(k.r * K, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), c = color(k.color), o = add(new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false })));
        o.position.copy(V([...k.en, 0.03])); o.renderOrder = 4 + i;
        const an = add(new T.Mesh(new T.TorusGeometry(k.r * K, 0.07 * K, 6, 64), mat(c))); an.rotation.x = Math.PI / 2; an.position.copy(o.position);
        for (const w of [0, Math.PI / 2]) { const me = add(new T.Mesh(new T.TorusGeometry(k.r * K, 0.03 * K, 5, 40, Math.PI), new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: 0.45 }))); me.rotation.y = w; me.position.copy(o.position); }
      });
      if (d.varillas) {
        q.varillas = d.varillas.map(k => tubo(k.a[2] || k.a[1] || k.color === 'c-i' || !k.color ? 0.22 : 0.16, color(k.color)));
        q.puntas = [0, 1].map(i => add(new T.Mesh(new T.SphereGeometry(0.38 * K, 16, 12), mat(color(d.varillas[i].color)))));
        for (const k of d.domos) { const b = add(new T.Mesh(new T.SphereGeometry(0.5 * K, 16, 12), mat(OBJ.clavo))); b.position.copy(V([...k.en, 0.1])); }
      }
      q.et = rotulos(d).map(r => ({ el: h.etiqueta(V(r.p), r.texto, r.color ? { color: r.color } : {}), base: V(r.p) }));
      // Antes de cada cuadro (también al girar con el dedo) se separan los rótulos que se pisan.
      plancha.onBeforeRender = (rd, es, cam) => {
        const W = rd.domElement.clientWidth || 1, H = rd.domElement.clientHeight || 1, inv = new T.Matrix4().copy(grupo.matrixWorld).invert();
        const n = q.et.map(r => { const v = r.base.clone().applyMatrix4(grupo.matrixWorld).project(cam); return { r, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, w: r.el.offsetWidth || 24, h: r.el.offsetHeight || 18 }; });
        for (const o of n) { o.x = Math.max(o.w / 2 + 2, Math.min(W - o.w / 2 - 2, o.x)); o.y = Math.max(o.h / 2 + 2, Math.min(H - o.h / 2 - 2, o.y)); }
        separar(n, H);
        // Se ubican cerca de la cámara: ninguno queda tapado por el papel ni bajo la plancha.
        for (const o of n) h.moverEtiqueta(o.r.el, new T.Vector3(o.x / W * 2 - 1, 1 - o.y / H * 2, 0).unproject(cam).applyMatrix4(inv));
      };
      grupo.userData.vivos = q; SPEC.mover(T, grupo, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...aEsc(d, p)), arriba = new T.Vector3(0, 1, 0);
      for (const w of q.hojas) {
        const s = d[w.z.l][w.z.i], a = w.o.geometry.attributes.position;
        w.planos.forEach((p, i) => { const r = aEsc(d, pon(s, p, w.n, w.z.lado)); a.setXYZ(i, r[0], r[1], r[2]); });
        a.needsUpdate = true; if (w.o.isMesh) w.o.geometry.computeVertexNormals();
      }
      (q.varillas || []).forEach((m, i) => { const k = d.varillas[i], a = V([k.de[0], k.de[1], k.de[2] + 0.1]), v = V([k.a[0], k.a[1], k.a[2] + 0.1]).sub(a), L = v.length(); m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1); });
      if (q.puntas) q.puntas.forEach((m, i) => { const p = d.varillas ? d.varillas[i].a : pon(d.sectores[i], d.sectores[i].en, 0, d.sectores[i].en); m.position.copy(V([p[0], p[1], p[2] + (d.varillas ? 0.1 : 0)])); });
      rotulos(d).forEach((r, i) => { const x = q.et[i]; x.base.copy(V(r.p)); h.moverEtiqueta(x.el, x.base, r.texto); });
      return true;
    },
  };
  // Cajas { x, y, w, h } (centro y tamaño, en px): las que se pisan se apartan a lo alto, sin salir de 0 a H.
  function separar(l, H) {
    for (let v = 0; v < 30; v++) {
      let choca = false;
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
        const a = l[i], b = l[j], dy = (a.h + b.h) / 2 + 2 - Math.abs(a.y - b.y);
        if (Math.abs(a.x - b.x) >= (a.w + b.w) / 2 + 2 || dy <= 0.01) continue;
        choca = true; const s = a.y <= b.y ? 1 : -1; a.y -= s * dy / 2; b.y += s * dy / 2;
      }
      for (const o of l) o.y = Math.max(o.h / 2 + 2, Math.min(H - o.h / 2 - 2, o.y));
      if (!choca) break;
    }
    return l;
  }
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'geo-triangulo-3d', dibujar, alt, montar, girar, forma, rotulos, separar, anillo, pon, OBJ, VAR };
});
