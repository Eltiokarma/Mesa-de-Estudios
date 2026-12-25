/*
 * Pieza «quim-atomo-3d» (Mesa 2.0, 17 dic 2026): un átomo por dentro, que se gira con el dedo y se llena solo. El núcleo
 * (protones y neutrones, ampliado), los orbitales con electrones (esferas s y lóbulos p y d, tenues) y cada electrón
 * como una flecha ↑ o ↓ junto a su orbital, como en las cajas. Es la figura de la mesa «El átomo por dentro» de
 * quimica.estructura-atomica. Va sobre la base común nucleo/kit/vivo3d.js y usa los ejes de quim-orbital-3d (z arriba).
 *
 * Afirmación de la figura: qué electrones hay, en qué orbital y con qué espín lo calcula el motor de
 * plantillas/atomo-y-tabla (llenado); dónde va cada cosa, nucleo/atomo3d.js (regla 1). La pieza no sabe química: dibuja
 * lo que le pasan. Girar no cambia el átomo. Las distancias no son a escala (el núcleo, ampliado miles de veces).
 *
 * datos = Atomo3D.escena(caso, avance), más:
 *   simbolo: 'Fe³⁺',                opcional: rótulo bajo el núcleo, en la serif de las ecuaciones
 *   vista: { giro, inclinacion },   opcional (30°, 18°)
 *   alt,                            opcional
 * Lo que usa: nucleones [{ tipo, pos }], rNucleon, esferas [{ r, vis }], lobulos [{ centro, eje, largo, ancho, vis }],
 * anillos [{ r, tubo, vis }], flechas [{ pos, ms, vis }], rotulos [{ texto, pos, vis }], y para el alt: nombre, especie,
 * Z, N, estado (abreviada, desapareados, electrones).
 *
 * Colores (regla 4, los de la unidad): protones naranja c-o, neutrones turquesa c-i, electrones violeta c-f. Los
 * orbitales son una nube azul (no es una variable de la unidad; ΔE00 ≥ 20 con los cuatro colores de variable, en claro y
 * en oscuro, lo mira la prueba): pálida la de los subniveles ya llenos, más intensa la del que se está llenando. Los
 * nombres de los subniveles, en tinta.
 *
 * Animación (docs/3d.md §6): forma(datos) depende solo del caso (cuántos nucleones, orbitales y electrones); mover cambia
 * las matrices de las instancias (posición y tamaño: un electrón que no está tiene tamaño cero) y los rótulos, sin
 * rearmar la escena. Todo va en mallas instanciadas: siete mallas en total.
 *
 * Atmósfera (docs/3d.md §7, Mesa 2.0): ambiente de mesa sin sombra en el suelo (el átomo no se apoya en nada) y con
 * respiro al abrir. La cámara se aleja según el orbital más lejano del caso (datos.alcance): el hidrógeno se ve de
 * cerca y el hierro entero; las flechas crecen un poco con el átomo para que se lean a 360 px.
 *
 * Respaldo (dibujar): la proyección plana desde datos.vista, de atrás hacia adelante.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) { require('../vivo3d.js'); require('./quim-orbital-3d.js'); }
  const api = fabrica(Kit, Kit.piezas['quim-orbital-3d']);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, Orb) {
  'use strict';
  const VISTA = { giro: 30, inclinacion: 18 };
  const vistaDe = d => d.vista || VISTA;
  const { girar, aEscena } = Orb;                    // los mismos ejes que la nube del orbital
  const VIS = 1e-3;                                  // por debajo de esto, no se dibuja
  // Flecha del electrón (escena): asta y punta, de largo total 0,27.
  const ASTA = { r: 0.024, largo: 0.17 }, PUNTA = { r: 0.068, largo: 0.12 };
  const tamFlecha = d => 0.8 + 0.25 * (d.alcance || 1.5);
  const NUBE = { claro: '#1d6fa8', oscuro: '#62aee0' };   // la nube de los orbitales
  const PALIDO = { claro: '#8cc0ea', oscuro: '#2c5a80' };  // la nube, más suave, de los subniveles que no se están llenando
  // Segmentos de cada malla (el presupuesto de docs/3d.md: 20 000 triángulos con el Fe).
  const SEGS = SEG => ({ nucleon: [8, 6], lobulo: [14, 10], esfera: [SEG, Math.round(SEG * 2 / 3)], anillo: [6, 24], asta: 6, punta: 8 });

  function alt(d) {
    if (d.alt) return d.alt;
    const e = d.estado || {}, ne = (e.electrones || []).length;
    return `Átomo de ${d.nombre} (${d.especie}) por dentro: un núcleo con ${d.Z} protones y ${d.N} neutrones, ampliado, y ${ne === 1 ? '1 electrón' : `${ne} electrones`}`
      + `${ne ? ` en sus orbitales (${e.abreviada}), ${e.desapareados === 1 ? '1 desapareado' : `${e.desapareados} desapareados`}` : ''}. Cada flecha es un electrón; hacia arriba o hacia abajo, su espín.`;
  }

  // ---------- Respaldo plano ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 280, E = 40;
    const p2 = p => { const q = girar(aEscena(p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const cosas = [];
    for (const s of d.esferas) if (s.vis > VIS) cosas.push({ z: -99, tipo: 'esfera', r: s.r * E * s.vis, activo: s.activo });
    for (const l of d.lobulos) if (l.vis > VIS) {
      const c = p2(l.centro), a = p2(l.centro.map((x, k) => x + l.eje[k] * l.largo));
      cosas.push({ z: c[2] - 5, tipo: 'lobulo', activo: l.activo, c, rx: Math.max(l.ancho * E, Math.hypot(a[0] - c[0], a[1] - c[1])) * l.vis, ry: l.ancho * E * l.vis, ang: Math.atan2(a[1] - c[1], a[0] - c[0]) * 180 / Math.PI });
    }
    for (const n of d.nucleones) { const c = p2(n.pos); cosas.push({ z: c[2], tipo: n.tipo, c, r: d.rNucleon * E }); }
    for (const f of d.flechas) if (f.vis > VIS) { const c = p2(f.pos); cosas.push({ z: c[2] + 1, tipo: 'flecha', c, sube: f.ms > 0, k: f.vis }); }
    cosas.sort((x, y) => x.z - y.z);
    const rotulos = d.rotulos.filter(r => r.vis > 0.5).map(r => ({ texto: r.texto, c: p2(r.pos) }));
    return { W, H, cosas, rotulos, centro: [W / 2, H / 2] };
  }
  function dibujar(d) {
    const pl = plano(d), n = x => Math.round(x * 10) / 10, [cx, cy] = pl.centro;
    let s = '';
    for (const o of pl.cosas) {
      if (o.tipo === 'esfera') s += `<circle cx="${cx}" cy="${cy}" r="${n(o.r)}" fill="${NUBE.claro}" fill-opacity="${o.activo ? 0.12 : 0.05}" stroke="${NUBE.claro}" stroke-opacity="0.3" stroke-dasharray="3 4"/>`;
      else if (o.tipo === 'lobulo') s += `<ellipse cx="${n(o.c[0])}" cy="${n(o.c[1])}" rx="${n(o.rx)}" ry="${n(o.ry)}" transform="rotate(${n(o.ang)} ${n(o.c[0])} ${n(o.c[1])})" fill="${NUBE.claro}" fill-opacity="${o.activo ? 0.3 : 0.12}" stroke="${NUBE.claro}" stroke-opacity="0.35"/>`;
      else if (o.tipo === 'p' || o.tipo === 'n') s += `<circle cx="${n(o.c[0])}" cy="${n(o.c[1])}" r="${n(o.r)}" fill="var(${o.tipo === 'p' ? '--c-o, #b4530f' : '--c-i, #07746e'})" stroke="var(--card, #fff)" stroke-width="0.6"/>`;
      else if (o.tipo === 'flecha') {
        const L = 11 * o.k, y0 = o.c[1] + (o.sube ? L / 2 : -L / 2), y1 = o.c[1] + (o.sube ? -L / 2 : L / 2), dy = o.sube ? 4 : -4;
        s += `<path d="M${n(o.c[0])} ${n(y0)}V${n(y1)}M${n(o.c[0] - 3.5)} ${n(y1 + dy)}L${n(o.c[0])} ${n(y1)}L${n(o.c[0] + 3.5)} ${n(y1 + dy)}" fill="none" stroke="var(--c-f, #6b3dbd)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    }
    for (const r of pl.rotulos) s += `<text x="${n(r.c[0])}" y="${n(r.c[1] + 4)}" font-size="12" text-anchor="middle" fill="currentColor">${r.texto}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s}</svg>`;
  }

  // Mallas y triángulos que arma la escena en vivo (para el presupuesto de docs/3d.md; lo mira la prueba).
  function presupuesto(d, SEG = 24) {
    const g = SEGS(SEG), esf = (w, h) => 2 * w * (h - 1);
    const tri = d.nucleones.length * esf(...g.nucleon) + d.lobulos.length * esf(...g.lobulo) + d.esferas.length * esf(...g.esfera)
      + d.anillos.length * 2 * g.anillo[0] * g.anillo[1] + d.flechas.length * (4 * g.asta + 3 * g.punta);
    return { mallas: 7, triangulos: tri };
  }

  // ---------- En vivo, sobre nucleo/kit/vivo3d.js ----------
  const forma = d => JSON.stringify([d.especie, d.simbolo || null, d.nucleones.length, d.esferas.length, d.lobulos.length, d.anillos.length, d.flechas.length, d.rotulos.map(r => r.texto), d.vista || null]);
  function ubicar(T, u, d, h) {
    const m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
    const fija = (malla, i, pos, quat, esc) => { m.compose(pos, quat, esc); malla.setMatrixAt(i, m); };
    const nada = new T.Vector3(1e-5, 1e-5, 1e-5), q0 = new T.Quaternion();
    d.esferas.forEach((e, i) => fija(u.esferas, i, p.set(0, 0, 0), q0, e.vis > VIS ? s.setScalar(e.r * e.vis) : nada));
    d.lobulos.forEach((l, i) => {
      if (l.vis <= VIS) { fija(u.lobulos, i, p.set(0, 0, 0), q0, nada); return; }
      q.setFromUnitVectors(Y, new T.Vector3(...aEscena(l.eje)).normalize());
      fija(u.lobulos, i, p.set(...aEscena(l.centro)).multiplyScalar(l.vis), q, s.set(l.ancho * l.vis, l.largo * l.vis, l.ancho * l.vis));
    });
    d.anillos.forEach((a, i) => fija(u.anillos, i, p.set(0, 0, 0), q.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2), a.vis > VIS ? s.setScalar(a.r * a.vis) : nada));
    const abajo = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI);
    d.flechas.forEach((f, i) => {
      if (f.vis <= VIS) { fija(u.astas, i, p.set(0, 0, 0), q0, nada); fija(u.puntas, i, p.set(0, 0, 0), q0, nada); return; }
      const c = new T.Vector3(...aEscena(f.pos)), dir = f.ms > 0 ? 1 : -1, k = f.vis * tamFlecha(d), qq = f.ms > 0 ? q0 : abajo;
      fija(u.astas, i, p.copy(c).add(new T.Vector3(0, -dir * 0.06 * k, 0)), qq, s.setScalar(k));
      fija(u.puntas, i, p.copy(c).add(new T.Vector3(0, dir * 0.085 * k, 0)), qq, s.setScalar(k));
    });
    // Color de la nube: intensa la del subnivel activo, pálida la de los demás (otro azul, más claro).
    for (const [malla, lista] of [[u.esferas, d.esferas], [u.lobulos, d.lobulos], [u.anillos, d.anillos]]) {
      lista.forEach((o, i) => malla.setColorAt(i, o.activo ? u.azul : u.palido));
      if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
    }
    for (const x of [u.esferas, u.lobulos, u.anillos, u.astas, u.puntas]) if (x) x.instanceMatrix.needsUpdate = true;
    d.rotulos.forEach((r, i) => { const el = u.rotulos[i]; if (!el) return; h.moverEtiqueta(el, new T.Vector3(...aEscena(r.pos))); el.style.opacity = r.vis > 0.5 ? '' : '0'; });
  }
  const SPEC = {
    inclinacionMin: -85,   // figura suelta, sin mesa: también se mira desde abajo (nucleo/kit/vivo3d.js)
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.especie,
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const u = grupo.userData && grupo.userData.atomo;
      if (!u || u.forma !== forma(d)) return false;
      ubicar(T, u, d, h);
      return true;
    },
    ambiente: { suelo: false, respiro: true },
    distancia: d => 3.4 + 2.05 * (d.alcance || 2), distMin: 2.5, distMax: 16,
    construir(T, grupo, d, e, h) {
      const g = SEGS(h.SEG);
      // Orbitales: volúmenes tenues con la luz de la mesa (se ve su forma); el color va por instancia (ubicar).
      const tenue = op => h.material('#ffffff', { transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide });
      const inst = (geo, mat, k) => { const x = new T.InstancedMesh(geo, mat, Math.max(1, k)); x.count = k; grupo.add(x); return x; };
      const u = { forma: forma(d), rotulos: [], azul: new T.Color(NUBE[h.oscuro() ? 'oscuro' : 'claro']) };
      u.palido = new T.Color(PALIDO[h.oscuro() ? 'oscuro' : 'claro']);
      grupo.userData = { atomo: u };
      // El núcleo: dos mallas instanciadas (protones y neutrones), quietas.
      // En la mesa nueva se ve desde más lejos: el núcleo se agranda (ya era una ampliación, nunca a escala).
      const m = new T.Matrix4(), zN = h.estudio ? 1.35 : 1;
      for (const [t, c] of [['p', h.varCss('--c-o', '#b4530f')], ['n', h.varCss('--c-i', '#07746e')]]) {
        const ns = d.nucleones.filter(x => x.tipo === t);
        if (!ns.length) continue;
        const x = inst(new T.SphereGeometry(d.rNucleon * zN, ...g.nucleon), h.material(c), ns.length);
        ns.forEach((nn, i) => x.setMatrixAt(i, m.makeTranslation(...aEscena(nn.pos.map(x => x * zN)))));
      }
      u.esferas = inst(new T.SphereGeometry(1, ...g.esfera), tenue(0.065), d.esferas.length);
      u.lobulos = inst(new T.SphereGeometry(1, ...g.lobulo), tenue(0.24), d.lobulos.length);
      u.anillos = inst(new T.TorusGeometry(1, 0.17, ...g.anillo), tenue(0.24), d.anillos.length);
      const violeta = h.varCss('--c-f', '#6b3dbd');
      u.astas = inst(new T.CylinderGeometry(ASTA.r, ASTA.r, ASTA.largo, g.asta), h.material(violeta), d.flechas.length);
      u.puntas = inst(new T.CylinderGeometry(0, PUNTA.r, PUNTA.largo, g.punta), h.material(violeta), d.flechas.length);
      u.rotulos = d.rotulos.map(r => h.etiqueta(new T.Vector3(...aEscena(r.pos)), r.texto));
      if (d.simbolo) {
        const rn = (Math.max(0, ...d.nucleones.map(x => Math.hypot(...x.pos))) + d.rNucleon) * zN;
        const el = h.etiqueta(new T.Vector3(0, -rn - 0.22, 0), d.simbolo);
        if (el && el.style && Kit.trazo) { el.style.fontFamily = Kit.trazo.SERIF; el.style.fontWeight = '700'; }
      }
      ubicar(T, u, d, h);
      return { aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'quim-atomo-3d', dibujar, alt, montar, plano, presupuesto, forma, spec: SPEC, NUBE, PALIDO };
});
