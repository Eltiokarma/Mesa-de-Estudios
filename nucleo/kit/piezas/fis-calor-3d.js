/*
 * Pieza «fis-calor-3d» (Mesa 4, 17 dic 2026; docs/3d.md): «El calor en marcha», la mesa 3D de Temperatura y calor.
 * Cinco objetos de cocina y de laboratorio, armados con código, donde se ve el calor pasar mientras corre el tiempo:
 *   olla     una olla de vidrio con agua sobre la hornilla de gas (llama azul);
 *   hielo    la misma olla con cubos de hielo que se encogen al fundirse;
 *   mezcla   un vaso con agua caliente dentro de una fuente con agua fría;
 *   varilla  una varilla de fierro sobre un mechero, sujeta por un extremo: el otro avanza;
 *   metal    un bloque de aluminio caliente dentro de un calorímetro de tecnopor con agua.
 *
 * Afirmación de la figura: las partículas se agitan más mientras más alta es la temperatura de su cuerpo (esquema: la
 * amplitud se exagera para que se vea); cada bolita de agua vale 5 g, así que más masa es más bolitas; en el hielo las
 * partículas quedan en su red, en el agua se mueven y en el vapor se van de la olla. Las temperaturas, los gramos de
 * cada fase, el calor y lo que crece la varilla los calcula el motor de plantillas/calorimetria (escenario; regla 1):
 * la pieza solo los dibuja. Girar no cambia nada.
 *
 * datos = {
 *   caso: 'olla' | 'hielo' | 'mezcla' | 'varilla' | 'metal',  m (g, el control de la mesa), t (min, para la agitación),
 *   cuerpos: [{ T, m, hielo?, liquido?, vapor? }],              // como los da el motor (en mezcla y metal: caliente, frío)
 *   ritmo: cal/s (en mezcla y metal escala las flechas de Q), ritmo0: el del inicio,
 *   dl: mm que creció la varilla,  fase: la del motor (al cambiar, el bulbo del termómetro late una vez),
 *   rotulos: { T: ['T = 63,3 °C', …] (uno por cuerpo), Q: 'Q = 4192 cal', L?: 'L_f: el hielo se funde', dl?: 'Δℓ = …' },
 *   vista?, alt
 * }
 * Colores (regla 4): la columna del termómetro y su rótulo, T carmín (c-h); las flechas del calor y su rótulo, Q violeta
 * (c-f); lo que crece la varilla, Δℓ turquesa (c-i); el rótulo de la meseta, L naranja (c-o). Los objetos llevan su
 * color real, lejos de los de las variables: agua azul, hielo celeste pálido, fierro y aluminio grises, vidrio claro,
 * tecnopor crema, madera parda apagada, llama azul de gas.
 * Animación (docs/3d.md §6): forma(datos) depende solo del caso y la masa; mover pone cada partícula, el nivel del agua,
 * los cubos de hielo, el largo de la varilla, las columnas de los termómetros, las flechas y los rótulos.
 * Atmósfera (docs/3d.md §7): ambiente 'mesa'.
 * Respaldo (dibujar): la misma disposición vista de frente, en SVG.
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
  const PI = Math.PI;
  // Colores reales de los objetos (no son colores de variable; la prueba lo comprueba).
  const OBJ = { agua: '#3f8fd8', bolita: '#1f63b4', hielo: '#c4e4f6', bolitaHielo: '#8fc4e6', vapor: '#f4f7fa', vidrio: '#dce8ee',
    acero: '#9aa3ab', hornilla: '#34353a', llama: '#7fb2ff', fierro: '#6c737b', aluminio: '#b9c1c9', tecnopor: '#f1ece2', madera: '#8c7360' };
  const GRAMOS = 5;                                                     // cada bolita de agua vale 5 g
  // Azar con semilla (la misma figura en cada cuadro).
  const azar = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  // Agitación (esquema): crece con la temperatura absoluta; los sólidos vibran menos que el líquido.
  const agitacion = (T, solido) => Math.min(0.09, (solido ? 0.02 : 0.032) * Math.pow((T + 273) / 293, 3));
  const fr = x => x - Math.floor(x);
  const vistaDe = d => d.vista || (d.caso === 'varilla' ? { giro: 14, inclinacion: 18 } : d.caso === 'metal' ? { giro: 24, inclinacion: 34 } : { giro: 24, inclinacion: 24 });
  const DIST = { olla: 7.4, hielo: 7.4, mezcla: 7.6, varilla: 7.6, metal: 7.0 };
  const EXAG = 100;                                                      // la varilla crece 100 veces más en el dibujo
  const LARGO = 3.0;                                                     // 1 m de varilla en la escena

  // ---------- Disposición: lo fijo de cada caso (depende del caso y la masa) ----------
  function armado(d) {
    const m = d.m, r = azar(7919 + Math.round(m) * 31 + d.caso.length);
    if (d.caso === 'olla' || d.caso === 'hielo') {
      const n = Math.round(m / GRAMOS), bolitas = [];
      for (let i = 0; i < n; i++) bolitas.push({ u: r(), v: r(), w: r(), f: r() });
      const cubo = 0.4 * Math.cbrt(m / 200);
      return { tipo: 'olla', R: 1.0, H: 1.5, yb: 0.42, n, bolitas, cubo, centro: 1.35,
        termo: { x: -0.62, z: 0.5, y0: 0.55, y1: 2.55 } };
    }
    if (d.caso === 'mezcla') {
      const nc = Math.round(200 / GRAMOS), nf = Math.round(m / GRAMOS), cal = [], fri = [];
      for (let i = 0; i < nc; i++) cal.push({ u: r(), v: r(), w: r(), f: r() });
      for (let i = 0; i < nf; i++) fri.push({ u: r(), v: r(), w: r(), f: r() });
      return { tipo: 'mezcla', R: 1.75, H: 1.15, r: 0.55, h: 1.7, hc: 0.95, hf: 0.3 + 0.62 * m / 500, cal, fri, centro: 0.95,
        termoC: { x: -0.18, z: 0.2, y0: 0.2, y1: 2.35 }, termoF: { x: 1.2, z: 0.55, y0: 0.15, y1: 1.95 } };
    }
    if (d.caso === 'metal') {
      const s = 0.62 * Math.cbrt(m / 300), k = Math.max(2, Math.round(Math.cbrt(m / GRAMOS))), nw = Math.round(200 / GRAMOS), agua = [];
      while (agua.length < nw) {
        const b = { u: r(), v: r(), w: r(), f: r() }, rr = 0.95 * Math.sqrt(b.u), x = rr * Math.cos(2 * PI * b.v), z = rr * Math.sin(2 * PI * b.v);
        if (Math.abs(x - 0.25) < s / 2 + 0.08 && Math.abs(z) < s / 2 + 0.08 && b.w * 0.9 < s + 0.08) continue;   // fuera del bloque
        agua.push(b);
      }
      return { tipo: 'metal', R: 1.1, H: 1.5, yb: 0.06, hw: 0.95, s, k, agua, centro: 0.95,
        termo: { x: -0.6, z: 0.35, y0: 0.2, y1: 1.85 }, bloque: { x: 0.25, z: 0 } };
    }
    // varilla
    return { tipo: 'varilla', y: 1.35, x0: -1.75, radio: 0.1 + 0.08 * Math.sqrt(m / 500), filas: 3, nx: 20, centro: 1.2,
      termo: { x: 0.55, z: 0, y0: 1.35, y1: 2.6 } };
  }

  // Posición de cada partícula en este instante (pura: la usan el 3D, el plano y las pruebas).
  function particulas(d, a) {
    a = a || armado(d);
    const t = d.t || 0, out = [], c = d.cuerpos;
    const jit = (b, amp, k) => [amp * Math.sin(2 * PI * (2.6 + b.f) * t + 6.28 * b.u + k),
      amp * Math.sin(2 * PI * (3.1 + b.f) * t + 6.28 * b.v + 1.7 + k), amp * Math.sin(2 * PI * (3.7 - b.f) * t + 6.28 * b.w + 3.1 + k)];
    if (a.tipo === 'olla') {
      const b0 = c[0], m = b0.m, nh = Math.round(a.n * (b0.hielo || 0) / m), nv = Math.round(a.n * (b0.vapor || 0) / m);
      const hw = nivelOlla(d, a), s = cuboOlla(d, a), cubos = cubosOlla(d, a, s, hw);
      a.bolitas.forEach((b, i) => {
        if (i < nh) {                                      // en la red del hielo: cubo i % 4, sitio i / 4
          const q = cubos[i % 4], j = Math.floor(i / 4), e = s * 0.3, o = jit(b, agitacion(b0.T, true), 0);
          out.push({ tipo: 'hielo', p: [q[0] + ((j % 3) - 1) * e + o[0], q[1] + ((Math.floor(j / 3) % 3) - 1) * e + o[1], q[2] + (Math.floor(j / 9) - 1) * e + o[2]] });
        } else if (i >= a.n - nv) {                        // vapor que sube y se va
          const ph = fr(0.45 * t + b.w), rr = 0.75 * Math.sqrt(b.u) * (1 + ph * 0.6), th = 2 * PI * b.v + ph * 1.5;
          out.push({ tipo: 'vapor', p: [rr * Math.cos(th), a.yb + a.H * 0.8 + ph * 2.0, rr * Math.sin(th)], escala: 1 - ph * 0.7 });
        } else {
          const rr = a.R * 0.84 * Math.sqrt(b.u), o = jit(b, agitacion(b0.T, false), 0), y = a.yb + 0.07 + b.w * Math.max(0.02, hw - 0.14);
          out.push({ tipo: 'agua', p: [rr * Math.cos(2 * PI * b.v) + o[0], y + o[1], rr * Math.sin(2 * PI * b.v) + o[2]] });
        }
      });
      return out;
    }
    if (a.tipo === 'mezcla') {
      a.cal.forEach(b => { const rr = (a.r - 0.1) * Math.sqrt(b.u), o = jit(b, agitacion(c[0].T, false), 0);
        out.push({ tipo: 'agua', cuerpo: 0, p: [rr * Math.cos(2 * PI * b.v) + o[0], 0.14 + b.w * (a.hc - 0.18) + o[1], rr * Math.sin(2 * PI * b.v) + o[2]] }); });
      a.fri.forEach(b => { const rr = a.r + 0.12 + (a.R - a.r - 0.24) * Math.sqrt(b.u), o = jit(b, agitacion(c[1].T, false), 1);
        out.push({ tipo: 'agua', cuerpo: 1, p: [rr * Math.cos(2 * PI * b.v) + o[0], 0.12 + b.w * (a.hf - 0.16) + o[1], rr * Math.sin(2 * PI * b.v) + o[2]] }); });
      return out;
    }
    if (a.tipo === 'metal') {
      const k = a.k, e = a.s / k, bq = a.bloque;
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) for (let l = 0; l < k; l++) {
        const b = { u: i / k, v: j / k, w: l / k, f: ((i * 7 + j * 3 + l) % 5) / 5 }, o = jit(b, agitacion(c[0].T, true), 2);
        out.push({ tipo: 'metal', cuerpo: 0, p: [bq.x - a.s / 2 + e * (i + 0.5) + o[0], a.yb + e * (j + 0.5) + o[1], bq.z - a.s / 2 + e * (l + 0.5) + o[2]] });
      }
      a.agua.forEach(b => { const rr = 0.95 * Math.sqrt(b.u), o = jit(b, agitacion(c[1].T, false), 3);
        out.push({ tipo: 'agua', cuerpo: 1, p: [rr * Math.cos(2 * PI * b.v) + o[0], a.yb + 0.08 + b.w * (a.hw - 0.16) + o[1], rr * Math.sin(2 * PI * b.v) + o[2]] }); });
      return out;
    }
    // varilla: la red de fierro se estira con la varilla (crece Δℓ · EXAG en el dibujo)
    const L = largoVarilla(d), dx = L / a.nx;
    for (let i = 0; i < a.nx; i++) for (let f = 0; f < a.filas; f++) {
      const b = { u: i / a.nx, v: f / 3, w: 0.5, f: ((i * 3 + f) % 7) / 7 }, o = jit(b, agitacion(c[0].T, true), 4), th = 2 * PI * f / a.filas + (i % 2) * PI / a.filas;
      out.push({ tipo: 'metal', p: [a.x0 + dx * (i + 0.5) + o[0], a.y + a.radio * 0.55 * Math.cos(th) + o[1], a.radio * 0.55 * Math.sin(th) + o[2]] });
    }
    return out;
  }
  const largoVarilla = d => LARGO + (d.dl || 0) / 1000 * LARGO * EXAG;
  // Alto del agua líquida en la olla: 1,25 de escena por cada 500 g (el hielo flota encima).
  const nivelOlla = (d, a) => 0.06 + 1.25 * (d.cuerpos[0].liquido || 0) / 500;
  const cuboOlla = (d, a) => a.cubo * Math.cbrt(Math.max(0, (d.cuerpos[0].hielo || 0) / d.cuerpos[0].m));
  function cubosOlla(d, a, s, hw) {
    const y = a.yb + (hw > s * 0.9 ? hw - s * 0.4 : s / 2 + 0.01), e = 0.3;
    return [[-e, y, -e], [e, y + 0.03, -e], [-e, y + 0.02, e], [e, y, e]];
  }
  const columna = T => Math.max(0.04, Math.min(1, (T + 20) / 320));    // escala del termómetro: −20 °C a 300 °C

  function alt(d) { return d.alt || 'El calor en marcha.'; }

  // ---------- Respaldo plano (de frente) ----------
  function dibujar(d) {
    const a = armado(d), W = 320, H = 260, E = 58, cx = W / 2, cy = H - 26;
    const P = p => [cx + p[0] * E + p[2] * 0.25 * E, cy - (p[1] - (a.tipo === 'varilla' ? 0.4 : 0)) * E + p[2] * 0.12 * E];
    const k = x => Math.round(x * 10) / 10, out = [];
    const rect = (x0, y0, x1, y1, fill, op, extra) => { const A = P([x0, y1, 0]), B = P([x1, y0, 0]); out.push(`<rect x="${k(A[0])}" y="${k(A[1])}" width="${k(B[0] - A[0])}" height="${k(B[1] - A[1])}" fill="${fill}" fill-opacity="${op}" ${extra || ''}/>`); };
    if (a.tipo === 'olla') { rect(-1.1, 0, 1.1, 0.4, OBJ.hornilla, 1); rect(-a.R, a.yb, a.R, a.yb + nivelOlla(d, a), OBJ.agua, 0.35); rect(-a.R, a.yb, a.R, a.yb + a.H, 'none', 1, 'stroke="currentColor" stroke-opacity="0.5"'); }
    if (a.tipo === 'mezcla') { rect(-a.R, 0.05, a.R, a.hf, OBJ.agua, 0.3); rect(-a.r, 0.05, a.r, a.hc, OBJ.agua, 0.45); rect(-a.R, 0.05, a.R, a.H, 'none', 1, 'stroke="currentColor" stroke-opacity="0.5"'); rect(-a.r, 0.05, a.r, a.h, 'none', 1, 'stroke="currentColor" stroke-opacity="0.5"'); }
    if (a.tipo === 'metal') { rect(-a.R, a.yb, a.R, a.yb + a.hw, OBJ.agua, 0.35); rect(-a.R, a.yb, a.R, a.yb + a.H, 'none', 1, 'stroke="currentColor" stroke-opacity="0.5"'); rect(a.bloque.x - a.s / 2, a.yb, a.bloque.x + a.s / 2, a.yb + a.s, OBJ.aluminio, 0.5); }
    if (a.tipo === 'varilla') { const L = largoVarilla(d); rect(a.x0, a.y - a.radio, a.x0 + L, a.y + a.radio, OBJ.fierro, 0.4); rect(a.x0 + LARGO, a.y - a.radio * 1.6, a.x0 + L, a.y + a.radio * 1.6, 'var(--c-i, #07746e)', 0.9); }
    const COL = { agua: OBJ.bolita, hielo: OBJ.bolitaHielo, vapor: '#9fb3c4', metal: OBJ.fierro };
    for (const q of particulas(d, a)) { const c = P(q.p); out.push(`<circle cx="${k(c[0])}" cy="${k(c[1])}" r="${k(4 * (q.escala || 1))}" fill="${COL[q.tipo]}" class="kit-${q.tipo}"/>`); }
    const ts = (d.rotulos && d.rotulos.T) || [];
    const txt = ts.map((s, i) => `<text x="${12}" y="${20 + i * 18}" font-size="14" font-weight="700" fill="var(--c-h, #c02a5c)">${s}</text>`).join('')
      + (d.rotulos && d.rotulos.Q ? `<text x="${W - 12}" y="20" text-anchor="end" font-size="14" font-weight="700" fill="var(--c-f, #6b3dbd)">${d.rotulos.Q}</text>` : '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}${txt}</svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: d => DIST[d.caso] || 8,
    forma: d => JSON.stringify([d.caso, d.m]),
    construir(T, grupo, d, e, h) {
      const a = armado(d), V = (x, y, z) => new T.Vector3(x, y, z), seg = h.SEG;
      const carmin = h.varCss('--c-h', '#c02a5c'), violeta = h.varCss('--c-f', '#6b3dbd'), turquesa = h.varCss('--c-i', '#07746e');
      const piv = new T.Group(); piv.userData = { pivote: true, a, fase: d.fase }; piv.position.y = -a.centro; grupo.add(piv);
      const U = piv.userData, baja = q => q.clone().setY(q.y - a.centro), etq = (q, o) => h.etiqueta(baja(q), '', o), mat = (c, o) => h.material(c, o), vid = o => mat(OBJ.vidrio, Object.assign({ transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }, o || {}));
      const malla = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); piv.add(o); return o; };
      // Termómetro de vidrio: tubo, columna carmín (se escala en mover) y bulbo.
      const termometro = q => {
        malla(new T.CylinderGeometry(0.075, 0.075, q.y1 - q.y0, 12, 1, true), vid({ opacity: 0.45 }), q.x, (q.y0 + q.y1) / 2, q.z);
        malla(new T.SphereGeometry(0.075, 10, 6, 0, 2 * PI, 0, PI / 2), vid({ opacity: 0.45 }), q.x, q.y1, q.z);
        const col = malla(new T.CylinderGeometry(0.042, 0.042, 1, 10), mat(carmin), q.x, q.y0, q.z);
        const bulbo = malla(new T.SphereGeometry(0.1, 12, 8), mat(carmin), q.x, q.y0, q.z);
        return { col, bulbo, q };
      };
      // Llama de gas: un anillo de conos azules (una sola malla instanciada).
      const llama = (n, rr, y, alto) => {
        const im = new T.InstancedMesh(new T.ConeGeometry(0.09, alto, 8), new T.MeshBasicMaterial({ color: OBJ.llama, transparent: true, opacity: 0.9 }), n), mm = new T.Matrix4();
        for (let i = 0; i < n; i++) { const th = 2 * PI * i / n; mm.makeTranslation(rr * Math.cos(th), y + alto / 2, rr * Math.sin(th)); im.setMatrixAt(i, mm); }
        piv.add(im); return im;
      };
      const flechaQ = (de, a2) => { const f = h.flecha(de, a2, 0.045, violeta); f.userData.de = de.clone(); piv.add(f); return f; };
      const rotQ = pos => { U.qpos = pos; U.rot.Q = etq(pos, { color: 'c-f' }); };
      // Partículas: una malla instanciada con color por partícula.
      const parts = particulas(d, a), geoP = new T.IcosahedronGeometry(a.tipo === 'varilla' ? 0.05 : a.tipo === 'metal' ? 0.065 : 0.06, h.ahorro ? 0 : 1);
      const ip = new T.InstancedMesh(geoP, mat('#ffffff'), parts.length); ip.instanceMatrix.setUsage && ip.instanceMatrix.setUsage(35048);
      const COLP = { agua: OBJ.bolita, hielo: OBJ.bolitaHielo, vapor: OBJ.vapor, metal: a.tipo === 'metal' ? '#66717c' : '#848c95' };
      parts.forEach((q, i) => ip.setColorAt(i, new T.Color(COLP[q.tipo])));
      piv.add(ip); U.ip = ip; U.COLP = COLP;
      U.termos = []; U.rot = {};

      if (a.tipo === 'olla') {
        malla(new T.CylinderGeometry(1.15, 1.2, 0.3, seg), mat(OBJ.hornilla), 0, 0.15, 0);
        malla(new T.BoxGeometry(3.4, 0.12, 2.4), mat('#e4ddd2'), 0, -0.06, 0);                 // la mesada de la cocina
        malla(new T.TorusGeometry(0.62, 0.05, 6, seg), mat('#55565c'), 0, 0.32, 0).rotation.x = PI / 2;
        for (const k of [0, 1]) { const r = malla(new T.BoxGeometry(2.1, 0.05, 0.07), mat('#3e3f45'), 0, 0.39, 0); r.rotation.y = k * PI / 2; }   // la rejilla
        U.llama = llama(20, 1.04, 0.3, 0.26);
        malla(new T.CylinderGeometry(a.R, a.R, 0.04, seg), mat(OBJ.acero), 0, a.yb, 0);
        malla(new T.CylinderGeometry(a.R, a.R, a.H, seg, 1, true), vid(), 0, a.yb + a.H / 2, 0);
        malla(new T.TorusGeometry(a.R, 0.035, 6, seg), mat(OBJ.acero), 0, a.yb + a.H, 0).rotation.x = PI / 2;
        for (const s of [-1, 1]) malla(new T.TorusGeometry(0.17, 0.04, 6, 12, PI), mat(OBJ.acero), s * (a.R + 0.02), a.yb + a.H - 0.25, 0).rotation.set(0, 0, s * PI / 2);
        U.agua = malla(new T.CylinderGeometry(a.R - 0.03, a.R - 0.03, 1, seg), mat(OBJ.agua, { transparent: true, opacity: 0.3, depthWrite: false }), 0, a.yb, 0);
        if (d.caso === 'hielo') U.cubos = [0, 1, 2, 3].map(() => malla(new T.BoxGeometry(1, 1, 1), mat(OBJ.hielo, { transparent: true, opacity: 0.72, depthWrite: false })));
        U.termos.push(termometro(a.termo));
        U.flechas = [flechaQ(V(1.55, 0.25, 0.3), V(1.08, 0.95, 0.3))];
        rotQ(V(1.6, 1.25, 0.3));
        U.rot.L = etq(V(0.2, -0.1, 1.5), { color: 'c-o' });
      } else if (a.tipo === 'mezcla') {
        malla(new T.CylinderGeometry(a.R, a.R * 0.92, 0.06, seg), mat(OBJ.vidrio, { transparent: true, opacity: 0.5 }), 0, 0.03, 0);
        malla(new T.CylinderGeometry(a.R, a.R * 0.92, a.H, seg, 1, true), vid(), 0, a.H / 2, 0);
        malla(new T.TorusGeometry(a.R, 0.03, 6, seg), mat(OBJ.vidrio), 0, a.H, 0).rotation.x = PI / 2;
        malla(new T.CylinderGeometry(a.R - 0.06, a.R * 0.92 - 0.04, a.hf - 0.06, seg), mat(OBJ.agua, { transparent: true, opacity: 0.22, depthWrite: false }), 0, 0.06 + (a.hf - 0.06) / 2, 0);
        malla(new T.CylinderGeometry(a.r, a.r * 0.9, a.h, seg, 1, true), vid({ opacity: 0.4 }), 0, 0.05 + a.h / 2, 0);
        malla(new T.TorusGeometry(a.r, 0.03, 6, seg), mat(OBJ.vidrio), 0, 0.05 + a.h, 0).rotation.x = PI / 2;
        malla(new T.CylinderGeometry(a.r - 0.03, a.r * 0.9 - 0.03, a.hc - 0.06, seg), mat(OBJ.agua, { transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.08 + (a.hc - 0.06) / 2, 0);
        U.termos.push(termometro(a.termoC), termometro(a.termoF));
        U.flechas = [0, 1, 2].map(i => { const th = PI / 6 + i * 2 * PI / 3; return flechaQ(V(a.r * 0.6 * Math.cos(th), 0.55, a.r * 0.6 * Math.sin(th)), V((a.r + 0.45) * Math.cos(th), 0.55, (a.r + 0.45) * Math.sin(th))); });
        rotQ(V(-1.25, a.H + 0.55, 0.4));
      } else if (a.tipo === 'metal') {
        malla(new T.CylinderGeometry(a.R + 0.12, a.R + 0.12, 0.1, seg), mat(OBJ.tecnopor), 0, 0, 0);
        malla(new T.CylinderGeometry(a.R + 0.12, a.R + 0.05, a.H, seg, 1, true), mat(OBJ.tecnopor, { transparent: true, opacity: 0.38, depthWrite: false, side: T.DoubleSide }), 0, a.H / 2, 0);
        malla(new T.TorusGeometry(a.R + 0.085, 0.05, 6, seg), mat(OBJ.tecnopor), 0, a.H, 0).rotation.x = PI / 2;
        malla(new T.CylinderGeometry(a.R, a.R, a.hw, seg), mat(OBJ.agua, { transparent: true, opacity: 0.28, depthWrite: false }), 0, a.yb + a.hw / 2, 0);
        malla(new T.BoxGeometry(a.s, a.s, a.s), mat(OBJ.aluminio, { transparent: true, opacity: 0.38, depthWrite: false }), a.bloque.x, a.yb + a.s / 2, a.bloque.z);
        const aristas = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(a.s, a.s, a.s)), new T.LineBasicMaterial({ color: '#4c555e' }));
        aristas.position.set(a.bloque.x, a.yb + a.s / 2, a.bloque.z); piv.add(aristas);
        malla(new T.CylinderGeometry(0.012, 0.012, a.H + 0.6 - a.s, 6), mat('#7b6a5a'), a.bloque.x, a.yb + a.s + (a.H + 0.6 - a.s) / 2, a.bloque.z);   // el hilo
        U.termos.push(termometro({ x: a.bloque.x, z: a.bloque.z + a.s / 2 + 0.08, y0: a.yb + a.s * 0.5, y1: 2.5 }), termometro(a.termo));
        U.flechas = [[1, 0], [0, 1], [-1, 0]].map(([ux, uz]) => flechaQ(V(a.bloque.x + ux * (a.s / 2 + 0.04), a.yb + a.s * 0.5, uz * (a.s / 2 + 0.04)), V(a.bloque.x + ux * (a.s / 2 + 0.5), a.yb + a.s * 0.5, uz * (a.s / 2 + 0.5))));
        rotQ(V(1.25, a.H + 0.4, 0.3));
      } else {
        // Soporte: pie de madera, prensa a la izquierda y un apoyo de rodillo a la derecha.
        malla(new T.BoxGeometry(5.2, 0.16, 1.0), mat(OBJ.madera), 0.2, 0.08, 0);
        malla(new T.BoxGeometry(0.35, a.y + 0.15, 0.5), mat(OBJ.acero), a.x0 - 0.12, (a.y + 0.15) / 2, 0);
        malla(new T.BoxGeometry(0.22, a.y - a.radio - 0.12, 0.3), mat(OBJ.madera), 1.0, (a.y - a.radio - 0.12) / 2 + 0.12, 0);
        malla(new T.CylinderGeometry(0.06, 0.06, 0.32, 10), mat(OBJ.acero), 1.0, a.y - a.radio - 0.06, 0).rotation.x = PI / 2;
        // Mechero: base, tubo y llama.
        malla(new T.CylinderGeometry(0.28, 0.32, 0.1, seg), mat(OBJ.hornilla), -0.2, 0.21, 0);
        malla(new T.CylinderGeometry(0.07, 0.07, 0.6, 12), mat(OBJ.acero), -0.2, 0.55, 0);
        U.llama = malla(new T.ConeGeometry(0.11, 0.4, 12), new T.MeshBasicMaterial({ color: OBJ.llama, transparent: true, opacity: 0.85 }), -0.2, 1.05, 0);
        U.varilla = malla(new T.CylinderGeometry(a.radio, a.radio, 1, seg), mat(OBJ.fierro, { transparent: true, opacity: 0.5, depthWrite: false }), 0, a.y, 0);
        U.varilla.rotation.z = PI / 2;
        // Marca del largo inicial (tinta) y lo que creció (turquesa, Δℓ).
        malla(new T.BoxGeometry(0.02, 0.7, 0.02), mat(h.varCss('--ink', '#2d2340')), a.x0 + LARGO, a.y + 0.05, 0.3);
        U.dl = malla(new T.BoxGeometry(1, 0.07, 0.07), mat(turquesa), 0, a.y + 0.42, 0.3);
        U.rot.dl = etq(V(a.x0 + LARGO + 0.3, a.y + 0.75, 0.3), { color: 'c-i' });
        U.termos.push(termometro(a.termo));
        U.flechas = [flechaQ(V(0.25, 0.5, 0.5), V(0.0, a.y - 0.1, 0.2))];
        rotQ(V(0.7, 0.45, 0.7));
      }
      U.rot.T = U.termos.map(x => etq(V(x.q.x, x.q.y1 + 0.2, x.q.z), { color: 'c-h' }));
      SPEC.mover(T, grupo, d, e, h);
      return { aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.pivote);
      if (!piv) return false;
      const U = piv.userData, a = U.a, mm = new T.Matrix4(), V = (x, y, z) => new T.Vector3(x, y, z);
      const mov = (el, q, txt) => h.moverEtiqueta(el, q.clone().setY(q.y - a.centro), txt);
      const parts = particulas(d, a), q0 = new T.Quaternion(), col = new T.Color();
      if (parts.length !== U.ip.count) return false;
      parts.forEach((q, i) => {
        const s = q.escala || 1;
        mm.compose(V(...q.p), q0, V(s, s, s)); U.ip.setMatrixAt(i, mm);
        U.ip.setColorAt(i, col.set(U.COLP[q.tipo]));
      });
      U.ip.instanceMatrix.needsUpdate = true; if (U.ip.instanceColor) U.ip.instanceColor.needsUpdate = true;
      const cs = d.cuerpos, R = d.rotulos || {};
      U.termos.forEach((x, i) => {
        const Tt = cs[Math.min(i, cs.length - 1)].T, alto = columna(Tt) * (x.q.y1 - x.q.y0 - 0.1);
        x.col.scale.y = alto; x.col.position.y = x.q.y0 + alto / 2;
        mov(U.rot.T[i], V(x.q.x, x.q.y1 + 0.22, x.q.z), (R.T || [])[i] || '');
      });
      if (a.tipo === 'olla') {
        const hw = nivelOlla(d, a); U.agua.scale.y = hw; U.agua.position.y = a.yb + hw / 2;
        if (U.cubos) { const s = cuboOlla(d, a), cb = cubosOlla(d, a, s, hw); U.cubos.forEach((c, i) => { c.visible = s > 0.01; c.scale.set(s, s, s); c.position.set(...cb[i]); }); }
      }
      if (U.llama && !U.llama.isInstancedMesh) U.llama.scale.y = 1 + 0.08 * Math.sin(2 * PI * 4 * (d.t || 0));
      if (a.tipo === 'varilla') {
        const L = largoVarilla(d), g = L - LARGO;
        U.varilla.scale.y = L; U.varilla.position.x = a.x0 + L / 2;
        U.dl.visible = g > 0.005; U.dl.scale.x = Math.max(0.001, g); U.dl.position.x = a.x0 + LARGO + g / 2;
        mov(U.rot.dl, V(a.x0 + LARGO + g / 2 + 0.2, a.y + 0.78, 0.3), R.dl || '');
      }
      if ((a.tipo === 'mezcla' || a.tipo === 'metal') && d.ritmo0) {
        const k = Math.max(0.05, Math.min(1, Math.abs(d.ritmo) / d.ritmo0));
        // La flecha se acorta hacia su arranque con el ritmo del calor (K · diferencia de temperaturas).
        const s = 0.3 + 0.7 * k;
        U.flechas.forEach(f => { f.visible = k > 0.06; f.scale.set(s, s, s); f.position.copy(f.userData.de).multiplyScalar(1 - s); });
      }
      if (U.rot.Q) mov(U.rot.Q, U.qpos, R.Q || '');
      if (U.rot.L) mov(U.rot.L, V(0.2, -0.1, 1.5), R.L || '');
      if (U.rot.L) U.rot.L.style.visibility = R.L ? '' : 'hidden';
      // Cambió la fase (empezó a fundirse, a hervir, llegó al equilibrio): el bulbo del termómetro late una vez.
      if (d.fase !== U.fase) { U.fase = d.fase; const A = Kit.ambiente3d; if (A && A.pulso && U.termos[0]) A.pulso(U.termos[0].bulbo); }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-calor-3d', dibujar, alt, montar, armado, particulas, agitacion, largoVarilla, columna, OBJ, EXAG, GRAMOS, forma: SPEC.forma, SPEC };
});
