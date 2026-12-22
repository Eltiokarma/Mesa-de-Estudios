/*
 * Pieza «alg-volumen-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2 y §6): cuatro cajas cuyo volumen es el valor absoluto de un
 * determinante de 3 × 3: cubos apilados, un mazo de naipes, una caja de cartón que se dobla y un bloque ante un espejo.
 * No calcula (regla 1): los datos son los de nucleo/volumen3d.js. Colores (regla 4): u c-o, v c-i, w en tinta, como en
 * la mesa «La caja de las tres columnas». Cada flecha lleva en su rótulo sus tres números (corrección del 22 dic 2026): son
 * las columnas de A, y con ellas el alumno puede comprobar el determinante. Los objetos son de prueba, armados con código.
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
  const f = x => Kit.formatear(x, 0);
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e' };
  const COLOR = { u: 'c-o', v: 'c-i', w: null };
  const OBJ = { mesa: '#b99a78', mesaOsc: '#75604d', pared: '#e6ddd3', paredOsc: '#3d3547', cuboA: '#e8d3b0', cuboB: '#d6b98d', naipeA: '#fbf8f2', naipeB: '#a9b6cc',
    carton: '#cfab7c', cinta: '#efe6d2', bloque: '#b8a3cf', espejo: '#b9d4e2', marco: '#8a6f58', borde: '#4d4036', taza: '#8fa3b8', suelo: '#a9a39c', sueloOsc: '#625c68' };
  const vistaDe = d => d.vista || (d.caso === 'espejo' ? { giro: -18, inclinacion: 20 } : { giro: -28, inclinacion: 22 });
  const mas = (...ps) => [0, 1, 2].map(i => ps.reduce((s, p) => s + p[i], 0));
  const aEsc = (d, p) => { const c = d.centro, k = d.escala; return [(p[0] - c[0]) * k, (p[2] - c[2]) * k, -(p[1] - c[1]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const CARAS = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5], [0, 1, 5, 4], [2, 3, 7, 6]];   // piso, tapa, lados, frente y fondo
  const ARISTAS = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const esquinas = (d, espejo) => Array.from({ length: 8 }, (_, k) => {
    const p = mas(d.origen, k & 1 ? d.u : [0, 0, 0], k & 2 ? d.v : [0, 0, 0], k & 4 ? d.w : [0, 0, 0]);
    return espejo ? [-p[0], p[1], p[2]] : p;
  });
  const NOMBRE = { cubos: 'Cubos de lado 1 apilados', mazo: 'Un mazo de naipes', carton: 'Una caja de cartón que se dobla', espejo: 'Un bloque y su reflejo en un espejo' };
  const vec = p => `(${p.map(f).join('; ')})`;
  function alt(d) {
    const v = d.det === 0 ? 'quedó aplastado, volumen 0' : `volumen ${f(Math.abs(d.det))}`;
    return `${NOMBRE[d.caso]}: u = ${vec(d.u)}, v = ${vec(d.v)}, w = ${vec(d.w)}; ${v}, determinante ${f(d.det)}${d.caso === 'espejo' && d.det ? ` y el del reflejo ${f(d.detReflejo)}` : ''}.`;
  }
  const rotulo = (d, n) => `${n} = ${vec(d[n])}`;
  const flechasDe = d => ['u', 'v', 'w'].filter(n => Math.hypot(...d[n]) > 1e-9).map(n => ({ n, de: d.origen, a: mas(d.origen, d[n]) }));

  // ---------- Respaldo plano ----------
  function plano(d) {
    const v = vistaDe(d), p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [160 + q[0] * 54, 130 - q[1] * 54]; };
    const caja = esp => { const P = esquinas(d, esp).map(p2); return ARISTAS.map(([i, j]) => [P[i], P[j]]); };
    return { W: 320, H: 260, aristas: caja(false).concat(d.caso === 'espejo' ? caja(true) : []), flechas: flechasDe(d).map(x => ({ n: x.n, de: p2(x.de), a: p2(x.a) })) };
  }
  function dibujar(d) {
    const pl = plano(d), r = x => Math.round(x * 10) / 10;
    const li = (a, b, at) => `<line x1="${r(a[0])}" y1="${r(a[1])}" x2="${r(b[0])}" y2="${r(b[1])}" ${at}/>`;
    const fl = pl.flechas.map(x => { const c = COLOR[x.n], t = c ? `var(--${c}, ${VAR[c]})` : 'currentColor';
      return `<g class="kit-flecha">${li(x.de, x.a, `stroke="${t}" stroke-width="3.5" stroke-linecap="round"`)}<text x="${r(x.a[0] > 200 ? x.a[0] - 5 : x.a[0] + 5)}" y="${r(x.a[1] - 5)}" fill="${t}" font-size="13" font-weight="700"${x.a[0] > 200 ? ' text-anchor="end"' : ''}>${rotulo(d, x.n)}</text></g>`; }).join('')
      + ['u', 'v', 'w'].filter(n => !pl.flechas.some(x => x.n === n)).map(n => `<text x="8" y="250" font-size="13" font-weight="700" fill="currentColor">${rotulo(d, n)}</text>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" width="320" height="260" role="img" aria-label="${alt(d)} Vista plana." class="kit-svg" font-family="inherit" data-prueba="1">${pl.aristas.map(([a, b]) => li(a, b, 'stroke="currentColor" stroke-opacity="0.6" stroke-width="1.4"')).join('')}${fl}</svg>`;
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: vistaDe,
    clave: d => d.caso,
    distancia: 8.4,
    tocar: o => (o && o.userData && o.userData.texto) || '',
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), k = d.escala, V = p => new T.Vector3(...aEsc(d, p)), tinta = h.varCss('--ink', '#2d2340'), tocables = [];
      const borde = new T.LineBasicMaterial({ color: new T.Color(OBJ.borde) });
      // Caja recta de centro y tamaño dados (x, y, z con z arriba).
      const caja = (en, tam, c, conBorde) => {
        const geo = new T.BoxGeometry(tam[0] * k, tam[2] * k, tam[1] * k), m = new T.Mesh(geo, h.material(c));
        m.position.copy(V(en)); grupo.add(m);
        if (conBorde) m.add(new T.LineSegments(new T.EdgesGeometry(geo), borde));
        return m;
      };
      const toca = m => { m.userData.texto = alt(d); tocables.push(m); return m; };
      const cil = (en, r, alto, c) => { const m = new T.Mesh(new T.CylinderGeometry(r * k, r * k, alto * k, h.SEG), h.material(c)); m.position.copy(V(en)); grupo.add(m); return m; };
      // Escenario: tablero (o piso de almacén) y una pared de una sola cara, que no se dibuja vista desde atrás.
      const cx = d.centro[0], almacen = d.caso === 'carton', ancho = 5.2 / k, fondo = 3.6 / k;
      caja([cx, 1, -0.16], [ancho, fondo, 0.3], almacen ? (osc ? OBJ.sueloOsc : OBJ.suelo) : (osc ? OBJ.mesaOsc : OBJ.mesa));
      const pared = new T.Mesh(new T.PlaneGeometry(9, 5), new T.MeshBasicMaterial({ color: new T.Color(osc ? OBJ.paredOsc : OBJ.pared) }));
      pared.position.copy(V([cx, 1 + fondo / 2, 0])); pared.position.y += 2.2; grupo.add(pared);
      // Sólido inclinado con las caras pedidas.
      const solido = (es, caras, c, o) => {
        const pos = []; for (const i of caras) for (const q of [0, 1, 2, 0, 2, 3]) pos.push(...aEsc(d, es[CARAS[i][q]]));
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
        const m = toca(new T.Mesh(g, h.material(c, Object.assign({ side: T.DoubleSide }, o)))); grupo.add(m);
        grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ARISTAS.flatMap(([i, j]) => [V(es[i]), V(es[j])])), new T.LineBasicMaterial({ color: new T.Color(tinta) })));
        return m;
      };
      if (d.caso === 'cubos') {
        d.cubos.forEach(p => toca(caja(p, [0.98, 0.98, 0.98], Math.floor(p[0]) + Math.floor(p[1]) + Math.floor(p[2]) & 1 ? OBJ.cuboB : OBJ.cuboA, true)));
        caja([4.6, 0.2, 0.49], [0.98, 0.98, 0.98], OBJ.cuboA, true);      // el cubo suelto: la unidad de volumen
      }
      if (d.caso === 'mazo') {
        d.naipes.forEach((p, i) => toca(caja(p, [3, 2, 0.094], i % 2 ? OBJ.naipeB : OBJ.naipeA)));
        cil([-1, 2.6, 0.45], 0.45, 0.9, OBJ.taza);
      }
      if (almacen) {
        solido(esquinas(d), [0, 1, 2, 3], OBJ.carton);
        caja([-1.7, 2.7, 0.7], [1.6, 1.4, 1.4], OBJ.carton, true); caja([-1.7, 2.7, 0.7], [0.3, 1.42, 1.42], OBJ.cinta);
      }
      if (d.caso === 'espejo') {
        solido(esquinas(d), [0, 1, 2, 3, 4, 5], OBJ.bloque);
        solido(esquinas(d, true), [0, 1, 2, 3, 4, 5], OBJ.bloque, { transparent: true, opacity: 0.5 });
        const vid = new T.Mesh(new T.PlaneGeometry(3 * k, 3.6 * k), h.material(OBJ.espejo, { transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
        vid.rotation.y = Math.PI / 2; vid.position.copy(V([0, 1, 1.8])); grupo.add(vid);
        for (const y of [-0.55, 2.55]) caja([0, y, 1.8], [0.1, 0.1, 3.7], OBJ.marco);
        for (const z of [0.05, 3.6]) caja([0, 1, z], [0.1, 3.2, 0.1], OBJ.marco);
      }
      // Las columnas, a través de los objetos, con su nombre y sus números pasada la punta. Como la flecha se ve a través
      // de la caja, su rótulo tampoco se atenúa cuando queda detrás: son los números de A.
      const visible = el => { if (el && el.style) el.style.setProperty('opacity', '1', 'important'); return el; };
      for (const x of flechasDe(d)) {
        const c = COLOR[x.n], fl = h.flecha(V(x.de), V(x.a), 0.045, c ? h.varCss(`--${c}`, VAR[c]) : tinta);
        fl.traverse(m => { if (m.material) { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; } });
        grupo.add(fl);
        const a = V(x.a), u = a.clone().sub(V(x.de)).normalize();
        // Si w quedó sobre la recta de u (el cartón aplastado), su rótulo se aleja para no pisar el de u.
        const sobreU = x.n === 'w' && Math.hypot(d.u[1] * d.w[2] - d.u[2] * d.w[1], d.u[2] * d.w[0] - d.u[0] * d.w[2], d.u[0] * d.w[1] - d.u[1] * d.w[0]) < 1e-9;
        visible(h.etiqueta(a.addScaledVector(u, sobreU ? 0.62 : 0.24), rotulo(d, x.n), c ? { color: c } : {}));
      }
      // Una columna de puros ceros no tiene flecha: su rótulo va en el origen, para que A se vea entera.
      for (const n of ['u', 'v', 'w']) if (Math.hypot(...d[n]) <= 1e-9) visible(h.etiqueta(V(mas(d.origen, [0, 0, 0.35 / k])), rotulo(d, n), COLOR[n] ? { color: COLOR[n] } : {}));
      return { tocables, aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'alg-volumen-3d', dibujar, alt, montar, plano, girar, esquinas, OBJ, SPEC };
});
