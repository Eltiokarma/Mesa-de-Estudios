/*
 * Pieza «geo-torno-3d» (Mesa 2.0, 17 dic 2026): un torno de alfarero. Una región plana parada sobre el plato, pegada al
 * eje (o apartada de él, en el tubo), gira con el plato y va dejando la superficie que barre. El ángulo girado avanza
 * solo (control con `auto` en la mesa) o se arrastra con el tirador rojo del borde del plato.
 *
 * Afirmación de la figura: lo barrido crece parejo con el ángulo, y la vuelta entera es el sólido de revolución (cilindro,
 * cono, esfera o esferoide, tronco de cono, tubo) con su volumen y su área. Perfil, volumen y área los calcula
 * nucleo/torno3d.js (regla 1); la pieza solo dibuja.
 *
 * datos = { caso: 'rectangulo' | 'triangulo' | 'semielipse' | 'trapecio' | 'anillo', r, h, grados: 0 a 360, vista? }
 * Colores (los de la unidad): radio r naranja (c-o), altura h turquesa (c-i), superficie barrida verde (c-d), ángulo θ
 * carmín (c-h). La región, el plato y el eje van en tonos neutros: no son variables.
 * Arrastres (spec.arrastrar, nucleo/kit/vivo3d.js): el tirador del plato pide { th } (grados), la bolita naranja del radio
 * pide { r } y la turquesa de la altura pide { h }: la mesa nombra así sus controles.
 * Convención: el punto (x, y) de la región, girado φ, queda en (x cos φ, y, −x sin φ); con φ = 0, en el plano xy.
 * Los objetos (plato, marcas, eje) son de prueba, armados con código (docs/plan-calidad.md, M4).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) { require('../vivo3d.js'); require('../ambiente3d.js'); }
  const M = nodo ? require('../../torno3d.js') : root.Torno3D;
  const api = fabrica(Kit, M);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, M) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const rad = g => g * Math.PI / 180;
  const K = 0.55;              // unidades del dibujo por unidad de medida (r hasta 3 y h hasta 6 caben en el encuadre)
  const Y0 = -1.55;            // altura del plato: la región se para ahí
  const PLATO = 2.05;          // radio del plato
  const vistaDe = d => d.vista || { giro: 24, inclinacion: 24 };
  const torno = d => M.torno(d.caso, d.r, d.h, d.grados);
  const girado = (x, y, phi) => [x * Math.cos(phi), y, -x * Math.sin(phi)];
  const aMundo = ([x, y]) => [x * K, Y0 + y * K];
  const anillo = d => d.r * K + 0.2;   // radio del arco del ángulo y del tirador, junto a la huella del sólido
  const enPi = k => M.enPi(k);
  const un = s => (/^esfera/.test(s) ? 'una' : 'un');

  function alt(d) {
    const R = torno(d);
    const medidas = `(radio ${f(d.r)}, altura ${f(d.h)})`;
    if (R.entero) return `Un ${R.region} ${medidas} da la vuelta entera en el torno y engendra ${un(R.solido)} ${R.solido}: volumen ${enPi(R.Vpi)} y área ${enPi(R.Api)}.`;
    return `Un ${R.region} ${medidas} gira ${f(d.grados, 0)}° de 360° en el torno: barrió un volumen de ${enPi(R.Vg)} de ${enPi(R.Vpi)}.`;
  }

  // ---------- Respaldo plano (sin WebGL, en Node y en las miniaturas) ----------
  function girar(p, giro, inc) {
    const a = rad(giro), b = rad(inc);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  function plano(d) {
    const v = vistaDe(d), R = torno(d), phi = rad(R.grados), E = 50, W = 320, H = 260;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 + 6 - q[1] * E]; };
    const punto = ([x, y], a) => { const [X, Y] = aMundo([x, y]); return p2(girado(X, Y, a)); };
    const pasos = Math.max(1, Math.round(R.grados / 15));
    // Meridianos cada 30° (y el último) y paralelos de los vértices del borde, hasta el ángulo girado.
    const meridianos = [];
    for (let g = 30; g < R.grados; g += 30) meridianos.push(R.perfil.map(p => punto(p, rad(g))));
    const altas = [...new Set(R.perfil.filter(p => p[0] > 1e-9).map(p => `${p[0]}|${p[1]}`))].map(s => s.split('|').map(Number));
    const paralelos = R.grados > 0 ? altas.filter((_, i) => i % Math.max(1, Math.floor(altas.length / 6)) === 0 || i === altas.length - 1)
      .map(p => Array.from({ length: pasos * 2 + 1 }, (_, k) => punto(p, phi * k / (pasos * 2)))) : [];
    const plato = Array.from({ length: 49 }, (_, k) => p2([PLATO * Math.cos(rad(7.5 * k)), Y0, -PLATO * Math.sin(rad(7.5 * k))]));
    const arco = R.grados > 0 ? Array.from({ length: pasos * 2 + 1 }, (_, k) => p2(girado(anillo(d), Y0 + 0.01, phi * k / (pasos * 2)))) : [];
    return { W, H, R, eje: [p2([0, Y0, 0]), p2([0, Y0 + 6 * K + 0.35, 0])], inicio: R.perfil.map(p => punto(p, 0)), fin: R.perfil.map(p => punto(p, phi)),
      meridianos, paralelos, plato, arco, radio: [p2([0, Y0, 0]), p2([d.r * K, Y0, 0])],
      altura: [p2([d.r * K + 0.3, Y0, 0]), p2([d.r * K + 0.3, Y0 + d.h * K, 0])], tirador: p2(girado(anillo(d), Y0, phi)) };
  }
  function dibujar(d) {
    const pl = plano(d), n = x => Math.round(x * 100) / 100, pts = c => c.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
    const linea = (c, color, w, extra = '') => `<polyline points="${pts(c)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
    const seg = ([a, b], color, w, extra = '') => `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
    const verde = 'var(--c-d, #3d6b0c)', tinta = 'var(--ink, #2d2340)';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">`
      + `<g data-prueba="plato"><polygon points="${pts(pl.plato)}" fill="${tinta}" fill-opacity="0.08" stroke="${tinta}" stroke-opacity="0.35" stroke-width="1.4"/></g>`
      + seg(pl.eje, tinta, 1.6, ' stroke-dasharray="6 4"')
      + pl.paralelos.map(c => linea(c, verde, 1.6)).join('') + pl.meridianos.map(c => linea(c, verde, 1.2, ' stroke-opacity="0.7"')).join('')
      + (pl.R.grados > 0 ? `<polygon points="${pts(pl.fin)}" fill="var(--card, #fff)" fill-opacity="0.85" stroke="${tinta}" stroke-width="1.6"/>` : '')
      + `<polygon points="${pts(pl.inicio)}" fill="var(--card, #fff)" fill-opacity="0.6" stroke="${tinta}" stroke-width="1.6"/>`
      + seg(pl.radio, 'var(--c-o, #a95300)', 3.4) + seg(pl.altura, 'var(--c-i, #07746e)', 3.4)
      + (pl.arco.length ? linea(pl.arco, 'var(--c-h, #c02a5c)', 3.4) : '')
      + `<circle cx="${n(pl.tirador[0])}" cy="${n(pl.tirador[1])}" r="5" fill="var(--c-h, #c02a5c)"/></svg>`;
  }

  // ---------- En vivo ----------
  const SEG_GIRO = h => (h.ahorro ? 60 : 120);   // pasos de la vuelta entera: 3° (6° en ahorro); se muestran hasta θ
  function chispas(T, d) {
    const n = 64, pos = new Float32Array(n * 3), base = [];
    for (let i = 0; i < n; i++) {
      const a = 2 * Math.PI * i / n, y = Y0 + (0.15 + 0.85 * ((i * 7) % 11) / 10) * d.h * K, r0 = d.r * K + 0.05;
      base.push([a, y, r0]); pos.set([r0 * Math.cos(a), y, -r0 * Math.sin(a)], i * 3);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    const p = new T.Points(g, new T.PointsMaterial({ color: new T.Color('#fff4d6'), size: 0.09, transparent: true, opacity: 0, depthWrite: false }));
    p.userData.base = base; p.raycast = () => {};
    return p;
  }
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.vista || null]),
    distancia: 9.4, distMin: 5, distMax: 15,
    forma: d => `${d.caso}|${d.r}|${d.h}`,
    construir(T, grupo, d, e, h) {
      const R = torno(d);
      const osc = h.oscuro(), tinta = h.varCss('--ink', '#2d2340');
      const nar = h.varCss('--c-o', '#a95300'), turq = h.varCss('--c-i', '#07746e'), verde = h.varCss('--c-d', '#3d6b0c'), carmin = h.varCss('--c-h', '#c02a5c');
      // El torno: plato de piedra con su canto claro y doce marcas que giran con él; un pie corto debajo.
      const rueda = new T.Group();
      const plato = new T.Mesh(new T.CylinderGeometry(PLATO, PLATO * 0.97, 0.2, h.SEG * 3), h.material(osc ? '#5a5168' : '#6e6478'));
      plato.position.y = Y0 - 0.1; rueda.add(plato);
      const canto = new T.Mesh(new T.TorusGeometry(PLATO, 0.045, 8, h.SEG * 3), h.material(osc ? '#d8cbbb' : '#efe4d6'));
      canto.rotation.x = Math.PI / 2; canto.position.y = Y0; rueda.add(canto);
      const marca = new T.BoxGeometry(0.2, 0.012, 0.05), matMarca = h.material(osc ? '#d8cbbb' : '#f6eee3');
      for (let k = 0; k < 12; k++) {
        const m = new T.Mesh(marca, matMarca), a = 2 * Math.PI * k / 12;
        m.position.set((PLATO - 0.18) * Math.cos(a), Y0 + 0.006, -(PLATO - 0.18) * Math.sin(a)); m.rotation.y = a; rueda.add(m);
      }
      grupo.add(rueda);
      const pie = new T.Mesh(new T.CylinderGeometry(0.55, 0.75, 0.35, h.SEG), h.material(osc ? '#433b4f' : '#4f4659'));
      pie.position.y = Y0 - 0.38; grupo.add(pie);
      // El eje: una varilla fina de metal, más alta que la región más alta de la mesa.
      grupo.add(h.barra(new T.Vector3(0, Y0, 0), new T.Vector3(0, Y0 + 6 * K + 0.35, 0), 0.028, osc ? '#cfc6d8' : '#8a8296'));

      // La superficie que barre cada tramo del borde (sin los que están sobre el eje): un torno por tramo, armado una vez
      // con la vuelta entera; en mover solo cambia cuánto se dibuja (drawRange), sin rearmar.
      const n = SEG_GIRO(h), matSup = h.material(verde, { side: T.DoubleSide, transparent: true, opacity: 0.5, depthWrite: false });
      const superficies = R.borde.map(tramo => {
        const pts = tramo.map(p => new T.Vector2(Math.max(p[0] * K, 1e-4), Y0 + p[1] * K));
        const s = new T.Mesh(new T.LatheGeometry(pts, n, Math.PI / 2, 2 * Math.PI), matSup);
        s.userData.porPaso = 6 * (pts.length - 1); s.renderOrder = 1; s.raycast = () => {};
        grupo.add(s); return s;
      });
      // La región: una lámina clara con su borde de tinta, donde empezó (fija) y donde va (gira).
      const forma = new T.Shape(R.perfil.map(p => new T.Vector2(...aMundo(p))));
      const lamina = op => new T.Mesh(new T.ShapeGeometry(forma), h.material(osc ? '#efe6da' : '#fffaf2', { side: T.DoubleSide, transparent: true, opacity: op }));
      const contorno = () => new T.LineLoop(new T.BufferGeometry().setFromPoints(R.perfil.map(p => new T.Vector3(...aMundo(p), 0))), new T.LineBasicMaterial({ color: new T.Color(tinta) }));
      const quieta = new T.Group(); quieta.add(lamina(0.35), contorno()); grupo.add(quieta);
      const va = new T.Group(); va.add(lamina(0.88), contorno()); grupo.add(va);
      // Cotas: r sobre el plato, del eje al borde (naranja); h al costado de la región (turquesa), en el plano de partida.
      const rx = d.r * K, hy = d.h * K;
      grupo.add(h.barra(new T.Vector3(0, Y0 + 0.03, 0.02), new T.Vector3(rx, Y0 + 0.03, 0.02), 0.04, nar));
      const xh = rx + 0.32;
      grupo.add(h.barra(new T.Vector3(xh, Y0, 0), new T.Vector3(xh, Y0 + hy, 0), 0.035, turq));
      for (const y of [Y0, Y0 + hy]) grupo.add(h.barra(new T.Vector3(xh - 0.1, y, 0), new T.Vector3(xh + 0.1, y, 0), 0.02, turq));
      // El ángulo girado: un arco carmín sobre el plato, junto a la huella del sólido; el tirador va en su punta.
      const ra = anillo(d), arco = new T.Mesh(new T.RingGeometry(ra - 0.05, ra + 0.05, n, 1, 0, 2 * Math.PI), h.material(carmin, { side: T.DoubleSide }));
      arco.rotation.x = -Math.PI / 2; arco.position.y = Y0 + 0.012; arco.raycast = () => {}; grupo.add(arco);
      // Manijas: la bolita se ve; la esfera invisible, más grande, es la zona de toque (44 px o más).
      const manija = (color, radio, cual) => {
        const g = new T.Group();
        g.add(new T.Mesh(new T.SphereGeometry(radio, h.SEG, h.SEG / 2), h.material(color)));
        const toque = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
        toque.userData.arrastre = cual; g.add(toque);
        grupo.add(g); return { g, toque };
      };
      const mTh = manija(carmin, 0.13, 'th'), mR = manija(nar, 0.1, 'r'), mH = manija(turq, 0.1, 'h');
      mR.g.position.set(rx, Y0 + 0.03, 0.02); mH.g.position.set(xh, Y0 + hy, 0);
      const chis = h.ahorro ? null : chispas(T, d); if (chis) grupo.add(chis);
      const etq = {
        r: h.etiqueta(new T.Vector3(rx / 2, Y0 - 0.3, 0.3), `r = ${f(d.r)}`, { color: 'c-o' }),
        h: h.etiqueta(new T.Vector3(xh + 0.45, Y0 + hy / 2, 0), `h = ${f(d.h)}`, { color: 'c-i' }),
        th: h.etiqueta(new T.Vector3(0, Y0, 0), '', { color: 'c-h' }),
        eje: h.etiqueta(new T.Vector3(0, Y0 + 6 * K + 0.6, 0), 'eje', {}),
      };
      grupo.userData.torno = { rueda, superficies, va, arco, mTh, etq, chis, n, matSup, antes: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [mTh.toque, mR.toque, mH.toque], aria: alt(d) };
    },
    tocar: o => ({ th: 'El tirador del ángulo: llévalo alrededor del plato.', r: 'El radio r: arrástralo hacia afuera o hacia el eje.', h: 'La altura h: súbela o bájala.' })[o && o.userData && o.userData.arrastre] || '',
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.torno;
      if (!q) return false;
      const R = torno(d), phi = rad(R.grados), k = Math.round(q.n * R.grados / 360);
      for (const s of q.superficies) { s.geometry.setDrawRange(0, s.userData.porPaso * k); s.visible = k > 0; }
      q.arco.geometry.setDrawRange(0, 6 * k); q.arco.visible = k > 0;
      q.va.rotation.y = phi; q.rueda.rotation.y = phi;
      const ra = anillo(d), [tx, , tz] = girado(ra, Y0, phi);
      q.mTh.g.position.set(tx, Y0 + 0.05, tz);
      const [lx, , lz] = girado(ra + 0.42, Y0, phi);
      h.moverEtiqueta(q.etq.th, new T.Vector3(lx, Y0 + 0.2, lz), `θ = ${f(R.grados, 0)}°`);
      // Vuelta entera: la superficie se enciende un momento y suben unas chispas (lo excepcional de la mesa).
      // Una sola vez por sólido armado: lo que deleita una vez estorba repetido en cada vuelta automática.
      const llego = R.entero && q.antes !== null && q.antes < 360 && !q.celebrado;
      q.antes = R.grados;
      if (llego) { q.celebrado = true; celebrar(q, h); }
      return true;
    },
    // Arrastre directo: el punto del dedo en el plato (ángulo) o en el plano de la región (radio y altura).
    arrastrar(obj, rayo, d) {
      const cual = obj && obj.userData && obj.userData.arrastre, o = rayo.origin, v = rayo.direction;
      if (cual === 'th') {
        if (Math.abs(v.y) < 1e-6) return null;
        const s = (Y0 - o.y) / v.y; if (!(s > 0)) return null;
        let g = M.anguloDe(o.x + s * v.x, o.z + s * v.z);
        if (d.grados >= 300 && g < 60) g = 360;          // no salta de la vuelta entera a cero al pasar el punto de partida
        if (d.grados <= 60 && g > 300) g = 0;
        return { th: g };
      }
      if (cual === 'r' || cual === 'h') {
        if (Math.abs(v.z) < 1e-6) return null;
        const s = -o.z / v.z, x = o.x + s * v.x, y = o.y + s * v.y;
        return cual === 'r' ? { r: x / K } : { h: (y - Y0) / K };
      }
      return null;
    },
  };
  function celebrar(q, h) {
    const A = Kit.ambiente3d;
    if (!A || h.ahorro) return;
    const brillo = q.matSup.emissive;
    A.transicion({ x: 0 }, { x: 1 }, A.DUR.paso, 'lineal', v => {
      const t = v.x, sube = A.curvas.llegar(Math.min(1, t * 1.6));
      if (brillo) brillo.setRGB(0.22 * (1 - t), 0.3 * (1 - t), 0.12 * (1 - t));
      if (q.chis) {
        const at = q.chis.geometry.getAttribute('position');
        q.chis.userData.base.forEach(([a, y, r0], i) => { const r = r0 + 0.5 * sube; at.setXYZ(i, r * Math.cos(a), y + 0.35 * sube, -r * Math.sin(a)); });
        at.needsUpdate = true; q.chis.material.opacity = t < 1 ? 0.95 * Math.sin(Math.PI * Math.min(1, t * 1.2)) : 0;
      }
      if (h.pedir) h.pedir();
    });
  }
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'geo-torno-3d', dibujar, alt, montar, plano, arrastrar: SPEC.arrastrar, K, Y0 };
});
