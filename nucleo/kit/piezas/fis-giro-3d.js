/*
 * Pieza «fis-giro-3d» (Mesa 4, 17 dic 2026; docs/3d.md): cinco cosas reales que giran, en 3D y con la atmósfera de las
 * mesas (ambiente: 'mesa'). Una rueda de bicicleta con su horquilla, una rueda de la fortuna con sus cabinas colgadas,
 * un carrusel con caballitos, una mano que hace girar una honda y la suelta, y un taxi en una rotonda. En cada una, el
 * objeto amarillo es el que se sigue (el reflector, el foco, el caballito, la piedra, el taxi) y lleva sus dos flechas:
 * v (naranja, tangente) y a_c (fucsia, hacia el eje). El arco violeta es lo girado en la vuelta que va.
 *
 * No calcula física (regla 1): todo llega de nucleo/circular3d.js (Circular3D.escena), que usa el motor de la plantilla
 * movimiento-circular. Coordenadas de física, z hacia arriba; aquí se pasan a three.js (x, z, −y).
 *
 * datos = { escena, objeto, plano: 'vertical' | 'horizontal', RS, rS, p, ang (rad), sentido, vista, distancia,
 *           punto: [x, y, z], v: { de, a }, ac: { de, a }, arco: [[x, y, z]…] (49), recta: [de, a] | null,
 *           suelta, fuera, rotuloR, alt }
 * Los objetos son de prueba, armados con código (docs/plan-calidad.md, M4): Gerson decide si se reemplazan.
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
  // Colores propios de los objetos (no de variables): lejos del naranja, el fucsia y el violeta de las flechas.
  const OBJ = {
    amarillo: '#f2c230', caucho: '#2f2b33', acero: '#aab3bd', aceroOscuro: '#5d6773', marco: '#2c4f8a', cabina: '#5ba7e0',
    techo: '#2f6aa3', concreto: '#d9d3ca', madera: '#cfa26a', maderaOscura: '#7a5a3e', dorado: '#c9a24a', blanco: '#f7f3ea',
    lona: '#f1e4c8', piel: '#e2b48d', manga: '#4a6fa5', cuerda: '#8a6a45', piedra: '#8b8f96', pasto: '#9cc47c',
    asfalto: '#585c63', vereda: '#e4ded3', vidrio: '#34465c', tronco: '#7a5a3e',
  };
  const vistaDe = d => d.vista || { giro: 20, inclinacion: 20 };
  const aTres = p => [p[0], p[2], -p[1]];
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Cuánto se levanta lo que se mide (punto, flechas, arco) sobre el plano del giro, para que no quede dentro del objeto.
  const ALTO = { bici: 0, fortuna: 0, carrusel: 0.5, honda: 0, curva: 0.22 };
  const FRENTE = 0.14;                                            // en las ruedas de pie: hacia la cámara
  const subir = (d, p) => (d.plano === 'vertical' ? [p[0], p[1] - FRENTE, p[2]] : [p[0], p[1], p[2] + (ALTO[d.objeto] || 0)]);
  const vale = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 1e-6;

  function alt(d) { return d.alt || 'Un objeto que gira, en 3D: se gira con el dedo.'; }

  // ---------- Respaldo plano ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 56;
    const p2 = p => { const q = girar(aTres(p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const circ = (R, alto = 0) => Array.from({ length: 49 }, (_, k) => {
      const a = 2 * Math.PI * k / 48;
      return p2(d.plano === 'vertical' ? [R * Math.cos(a), 0, R * Math.sin(a)] : [R * Math.cos(a), R * Math.sin(a), alto]);
    });
    const P = subir(d, d.punto), centro = subir(d, [0, 0, 0]);
    return {
      W, H,
      objeto: d.objeto === 'honda' ? [] : circ(d.objeto === 'curva' ? d.rS : d.RS),
      camino: circ(d.rS, d.plano === 'vertical' ? 0 : ALTO[d.objeto] || 0),
      arco: d.arco.map(q => p2(subir(d, q))),
      radio: d.suelta ? null : [p2(centro), p2(P)],
      recta: d.recta ? d.recta.map(q => p2(subir(d, q))) : null,
      punto: d.fuera ? null : p2(P),
      v: vale(d.v.de, d.v.a) && !d.fuera ? [p2(subir(d, d.v.de)), p2(subir(d, d.v.a))] : null,
      ac: vale(d.ac.de, d.ac.a) && !d.fuera ? [p2(subir(d, d.ac.de)), p2(subir(d, d.ac.a))] : null,
    };
  }
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pts = xs => xs.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  function flechaSVG(f, c, t) {
    const [a, b] = f, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = Math.min(10, L * 0.4);
    return `<g class="kit-flecha"><line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${col(c)}" stroke-width="3" stroke-linecap="round"/>`
      + `<polygon points="${n(b[0])},${n(b[1])} ${n(b[0] - ux * s - uy * s * 0.5)},${n(b[1] - uy * s + ux * s * 0.5)} ${n(b[0] - ux * s + uy * s * 0.5)},${n(b[1] - uy * s - ux * s * 0.5)}" fill="${col(c)}"/></g>`
      + `<text x="${n(b[0] + 6)}" y="${n(b[1] - 6)}" fill="${col(c)}" font-size="14" font-weight="700">${t}</text>`;
  }
  function dibujar(d) {
    const pl = plano(d), x = [];
    if (pl.objeto.length) x.push(`<polyline points="${pts(pl.objeto)}" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="${d.objeto === 'curva' ? 14 : 4}"/>`);
    x.push(`<polyline points="${pts(pl.camino)}" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="4 4"/>`);
    x.push(`<polyline class="kit-trazo" points="${pts(pl.arco)}" fill="none" stroke="${col('c-f')}" stroke-width="3"/>`);
    if (pl.radio) x.push(`<line x1="${n(pl.radio[0][0])}" y1="${n(pl.radio[0][1])}" x2="${n(pl.radio[1][0])}" y2="${n(pl.radio[1][1])}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>`,
      `<text x="${n((pl.radio[0][0] + pl.radio[1][0]) / 2 + 4)}" y="${n((pl.radio[0][1] + pl.radio[1][1]) / 2 + 16)}" fill="currentColor" font-size="13" font-weight="700">${esc(d.rotuloR)}</text>`);
    if (pl.recta) x.push(`<line x1="${n(pl.recta[0][0])}" y1="${n(pl.recta[0][1])}" x2="${n(pl.recta[1][0])}" y2="${n(pl.recta[1][1])}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 4"/>`);
    if (pl.punto) x.push(`<circle class="kit-bola" cx="${n(pl.punto[0])}" cy="${n(pl.punto[1])}" r="6" fill="${OBJ.amarillo}" stroke="currentColor" stroke-width="1.5"/>`);
    if (pl.v) x.push(flechaSVG(pl.v, 'c-o', 'v'));
    if (pl.ac) x.push(flechaSVG(pl.ac, 'c-h', 'a<tspan dy="4" font-size="11">c</tspan>'));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit" data-prueba="1">${x.join('')}</svg>`;
  }

  // Qué se arma: cambia con el objeto y con la distancia del punto al eje (la rotonda y el caballito dependen de ella).
  const forma = d => JSON.stringify([d.objeto, d.p, d.plano]);

  // ---------- En vivo ----------
  function armar(T, grupo, d, h) {
    const M = (c, o) => h.material(c, o);
    const Y = new T.Vector3(0, 1, 0);
    const u = { forma: forma(d), rotor: new T.Group(), cabinas: [], punto: null, cuerda: null, giraConRotor: false };
    const add = (m, padre = grupo) => { padre.add(m); return m; };
    const malla = (geo, c, padre, o) => add(new T.Mesh(geo, M(c, o)), padre);
    const S = h.SEG, RS = d.RS, rS = d.rS;
    const barra = (a, b, r, c, padre = grupo) => add(h.barra(new T.Vector3(...a), new T.Vector3(...b), r, c), padre);
    const tocables = [];
    const nombra = (o, texto) => { o.userData.dice = texto; tocables.push(o); return o; };
    add(u.rotor);
    if (d.objeto === 'bici') {
      const llanta = malla(new T.TorusGeometry(RS, 0.075, 10, S * 2), OBJ.caucho, u.rotor);
      malla(new T.TorusGeometry(RS - 0.09, 0.03, 8, S * 2), OBJ.acero, u.rotor);
      malla(new T.CylinderGeometry(0.09, 0.09, 0.26, S), OBJ.aceroOscuro, u.rotor).rotation.x = Math.PI / 2;
      const rayos = [];
      for (let k = 0; k < 18; k++) {
        const a = 2 * Math.PI * k / 18, z = k % 2 ? 0.1 : -0.1;
        rayos.push(0, 0, z, (RS - 0.1) * Math.cos(a), (RS - 0.1) * Math.sin(a), 0);
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(rayos, 3));
      add(new T.LineSegments(g, new T.LineBasicMaterial({ color: new T.Color(OBJ.acero) })), u.rotor);
      // Horquilla y manubrio (quietos): la rueda gira dentro de ellos.
      const corona = [-0.3, RS + 0.32, 0];
      barra([0, 0, 0.13], [corona[0], corona[1], 0.11], 0.035, OBJ.marco); barra([0, 0, -0.13], [corona[0], corona[1], -0.11], 0.035, OBJ.marco);
      barra(corona, [-0.42, RS + 0.58, 0], 0.05, OBJ.marco);
      barra([-0.42, RS + 0.58, -0.42], [-0.42, RS + 0.58, 0.42], 0.035, OBJ.aceroOscuro);
      barra([-0.42, RS + 0.58, 0.3], [-0.42, RS + 0.58, 0.46], 0.05, OBJ.caucho); barra([-0.42, RS + 0.58, -0.46], [-0.42, RS + 0.58, -0.3], 0.05, OBJ.caucho);
      barra([-0.42, RS + 0.58, 0], [-1.5, RS + 0.42, 0], 0.045, OBJ.marco);                      // tubo superior
      barra(corona, [-1.5, -0.1, 0], 0.05, OBJ.marco);                                          // tubo inferior
      malla(new T.BoxGeometry(4.6, 0.04, 1.3), OBJ.vereda).position.set(-0.4, -RS - 0.095, 0);
      nombra(llanta, 'La llanta: todos sus puntos dan la vuelta en el mismo tiempo.');
    } else if (d.objeto === 'fortuna') {
      for (const z of [-0.24, 0.24]) {
        malla(new T.TorusGeometry(RS, 0.035, 8, S * 2), OBJ.acero, u.rotor).position.z = z;
        malla(new T.TorusGeometry(RS * 0.55, 0.025, 8, S * 2), OBJ.acero, u.rotor).position.z = z;
      }
      malla(new T.CylinderGeometry(0.12, 0.12, 0.7, S), OBJ.aceroOscuro, u.rotor).rotation.x = Math.PI / 2;
      const rayos = [];
      for (let k = 0; k < 16; k++) {
        const a = 2 * Math.PI * k / 16, c = Math.cos(a), s = Math.sin(a);
        for (const z of [-0.24, 0.24]) rayos.push(0, 0, z, RS * c, RS * s, z);
        rayos.push(RS * c, RS * s, -0.24, RS * c, RS * s, 0.24);
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(rayos, 3));
      add(new T.LineSegments(g, new T.LineBasicMaterial({ color: new T.Color(OBJ.aceroOscuro) })), u.rotor);
      for (const sx of [-1, 1]) for (const z of [-0.36, 0.36]) barra([0, 0, z], [sx * 1.0, -RS - 0.42, z * 1.8], 0.05, OBJ.aceroOscuro);
      malla(new T.BoxGeometry(2.9, 0.1, 1.8), OBJ.concreto).position.set(0, -RS - 0.47, 0);
      // Ocho cabinas que cuelgan siempre derechas (no giran con la rueda: mover las ubica).
      for (let k = 0; k < 8; k++) {
        const c = new T.Group();
        malla(new T.BoxGeometry(0.3, 0.26, 0.34), OBJ.cabina, c).position.y = -0.24;
        malla(new T.BoxGeometry(0.36, 0.05, 0.4), OBJ.techo, c).position.y = -0.09;
        add(c); u.cabinas.push(c);
      }
      nombra(u.cabinas[0].children[0], 'Una cabina: cuelga derecha mientras la rueda gira.');
    } else if (d.objeto === 'carrusel') {
      malla(new T.CylinderGeometry(RS, RS, 0.12, S * 2), OBJ.madera, u.rotor).position.y = -0.06;
      const borde = malla(new T.TorusGeometry(RS, 0.035, 8, S * 2), OBJ.dorado, u.rotor); borde.rotation.x = Math.PI / 2;
      malla(new T.CylinderGeometry(RS + 0.08, RS + 0.12, 0.12, S * 2), OBJ.maderaOscura).position.y = -0.18;
      malla(new T.CylinderGeometry(0.11, 0.11, 1.4, S), OBJ.dorado, u.rotor).position.y = 0.7;
      malla(new T.ConeGeometry(0.75, 0.38, S * 2), OBJ.lona, u.rotor).position.y = 1.55;
      const caballo = (r, a, color) => {
        const c = new T.Group(); c.position.set(r * Math.cos(a), 0, -r * Math.sin(a)); c.rotation.y = a;
        malla(new T.CylinderGeometry(0.02, 0.02, 1.2, 8), OBJ.dorado, c).position.y = 0.6;
        // Caballito de feria: cuerpo ovalado, cuello y cabeza, patas al galope y cola (mira hacia donde avanza, −z).
        const cuerpo = malla(new T.SphereGeometry(1, S, S / 2), color, c); cuerpo.scale.set(0.1, 0.11, 0.22); cuerpo.position.y = 0.45;
        const cab = malla(new T.BoxGeometry(0.08, 0.24, 0.12), color, c); cab.position.set(0, 0.6, -0.2); cab.rotation.x = -0.5;
        const pd = malla(new T.BoxGeometry(0.1, 0.22, 0.04), color, c); pd.position.set(0, 0.32, -0.14); pd.rotation.x = 0.6;
        const pt = malla(new T.BoxGeometry(0.1, 0.22, 0.04), color, c); pt.position.set(0, 0.32, 0.15); pt.rotation.x = -0.6;
        const cola = malla(new T.ConeGeometry(0.035, 0.16, 8), OBJ.maderaOscura, c); cola.position.set(0, 0.46, 0.25); cola.rotation.x = 2.2;
        add(c, u.rotor); return c;
      };
      for (let k = 0; k < 6; k++) caballo(0.86 * RS, Math.PI / 6 + k * Math.PI / 3, OBJ.blanco);
      u.punto = caballo(rS, 0, OBJ.amarillo); u.giraConRotor = true;
      nombra(u.punto.children[1], 'El caballito amarillo: su v⃗ apunta adonde va; su a⃗c, al centro.');
    } else if (d.objeto === 'honda') {
      const pasto = malla(new T.CircleGeometry(2.4, S * 2), OBJ.pasto); pasto.rotation.x = -Math.PI / 2; pasto.position.y = -1.15;
      const mano = malla(new T.SphereGeometry(0.14, S, S / 2), OBJ.piel); mano.scale.set(1, 0.85, 1.1);
      barra([0, -0.05, 0], [-0.35, -0.85, 0.55], 0.075, OBJ.piel);
      barra([-0.3, -0.75, 0.47], [-0.5, -1.1, 0.8], 0.1, OBJ.manga);
      u.cuerda = add(new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 1, 6), M(OBJ.cuerda)));
      u.punto = malla(new T.IcosahedronGeometry(0.13, 1), OBJ.piedra, grupo, { flatShading: true });
      nombra(mano, 'La mano jala la cuerda hacia el centro: esa es la a⃗c.');
      nombra(u.punto, 'La piedra: si la cuerda la suelta, sigue derecho.');
    } else if (d.objeto === 'curva') {
      malla(new T.CircleGeometry(RS + 0.7, S * 2), OBJ.vereda).rotation.x = -Math.PI / 2;
      const pista = malla(new T.RingGeometry(Math.max(0.05, rS - 0.24), rS + 0.24, S * 3), OBJ.asfalto); pista.rotation.x = -Math.PI / 2; pista.position.y = 0.005;
      if (rS > 0.5) {
        const isla = malla(new T.CircleGeometry(rS - 0.26, S * 2), OBJ.pasto); isla.rotation.x = -Math.PI / 2; isla.position.y = 0.01;
        malla(new T.CylinderGeometry(0.05, 0.06, 0.3, 8), OBJ.tronco).position.y = 0.15;
        malla(new T.ConeGeometry(0.22, 0.5, S), '#5f8f4a').position.y = 0.5;
      }
      const lin = []; for (let k = 0; k <= 96; k++) { const a = 2 * Math.PI * k / 96; lin.push(new T.Vector3(rS * Math.cos(a), 0.015, -rS * Math.sin(a))); }
      const l = new T.Line(new T.BufferGeometry().setFromPoints(lin), new T.LineDashedMaterial({ color: 0xffffff, dashSize: 0.1, gapSize: 0.09 }));
      l.computeLineDistances(); add(l);
      const auto = new T.Group(); auto.position.set(rS, 0, 0);
      malla(new T.BoxGeometry(0.26, 0.12, 0.5), OBJ.amarillo, auto).position.y = 0.11;
      malla(new T.BoxGeometry(0.22, 0.1, 0.26), OBJ.vidrio, auto).position.set(0, 0.22, 0.03);
      for (const [px, pz] of [[0.13, 0.16], [-0.13, 0.16], [0.13, -0.16], [-0.13, -0.16]]) {
        const r = malla(new T.CylinderGeometry(0.055, 0.055, 0.04, 12), OBJ.caucho, auto); r.rotation.z = Math.PI / 2; r.position.set(px, 0.055, pz);
      }
      add(auto, u.rotor); u.punto = auto; u.giraConRotor = true;
      nombra(auto.children[0], 'El taxi: va a la misma rapidez, pero su velocidad cambia de dirección.');
    }
    if (!u.punto) {
      const brilla = d.objeto === 'fortuna';
      u.punto = malla(new T.SphereGeometry(brilla ? 0.1 : 0.085, S, S / 2), OBJ.amarillo, grupo, brilla ? { emissive: new T.Color('#5a4300') } : undefined);
      nombra(u.punto, d.objeto === 'bici' ? 'El reflector: da la vuelta junto con la llanta.' : 'Un foco del rayo: misma ω que las cabinas.');
    }
    // Lo que se mide: camino (punteado), arco de la vuelta actual (violeta), radio, flechas, recta de salida y ω.
    const V = p => new T.Vector3(...aTres(subir(d, p)));
    const linea = (pts, c, punteado, o) => {
      const g = new T.BufferGeometry().setFromPoints(pts);
      const m = punteado ? new T.LineDashedMaterial(Object.assign({ color: new T.Color(c), dashSize: 0.1, gapSize: 0.08 }, o || {})) : new T.LineBasicMaterial(Object.assign({ color: new T.Color(c) }, o || {}));
      const l = new T.Line(g, m); if (punteado) l.computeLineDistances(); return add(l);
    };
    const tinta = h.varCss('--ink', '#2d2340'), cv = c => h.varCss(`--${c}`, VAR[c]);
    const camino = []; for (let k = 0; k <= 64; k++) { const a = 2 * Math.PI * k / 64; camino.push(V(d.plano === 'vertical' ? [rS * Math.cos(a), 0, rS * Math.sin(a)] : [rS * Math.cos(a), rS * Math.sin(a), 0])); }
    if (d.objeto !== 'curva') linea(camino, tinta, true, { transparent: true, opacity: 0.55 });
    // El arco de la vuelta que va: un tubo violeta (se ve mejor que una línea de un píxel); mover lo rehace (49 puntos).
    u.arco = malla(new T.BufferGeometry(), cv('c-f'));
    u.tubo = pts => (pts.length > 1 && pts[0].distanceTo(pts[pts.length - 1]) + pts[0].distanceTo(pts[1]) > 1e-4
      ? new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.028, 6, false) : new T.BufferGeometry());
    u.radio = linea([V([0, 0, 0]), V(d.punto)], tinta, true);
    u.recta = linea([V([0, 0, 0]), V([0.01, 0, 0])], tinta, true);
    const flecha = (f, c) => {
      const g = h.flecha(V([0, 0, 0]), V([1, 0, 0]), 0.04, cv(c)); add(g);
      return { g, cuerpo0: 1 - 0.32, punta0: 0.32 };
    };
    u.fv = flecha(d.v, 'c-o'); u.fa = flecha(d.ac, 'c-h');
    u.ev = h.etiqueta(new T.Vector3(), 'v', { color: 'c-o', letra: true });
    u.ea = h.etiqueta(new T.Vector3(), 'ac', { color: 'c-h', letra: true });
    if (u.ea && u.ea.innerHTML !== undefined) u.ea.innerHTML = 'a<sub>c</sub>';
    u.er = h.etiqueta(new T.Vector3(), d.rotuloR);
    // ω: una flecha curva alrededor del eje, en el sentido del giro (no se mueve: el sentido no cambia).
    const w = new T.Group(), ra = 0.34;
    malla(new T.TorusGeometry(ra, 0.022, 6, 24, 1.5 * Math.PI), cv('c-o'), w);
    const punta = malla(new T.ConeGeometry(0.06, 0.16, 10), cv('c-o'), w);
    punta.position.set(0.06, -ra, 0); punta.rotation.z = -Math.PI / 2;   // al final del arco, en el sentido del giro
    if (d.sentido < 0) w.scale.y = -1;
    if (d.plano === 'vertical') w.position.z = 0.42;
    else { w.rotation.x = -Math.PI / 2; w.position.y = d.objeto === 'carrusel' ? 1.95 : d.objeto === 'honda' ? 0.3 : 0.9; }
    add(w);
    u.ew = h.etiqueta(new T.Vector3(...(d.plano === 'vertical' ? [-ra - 0.1, ra + 0.1, 0.42] : [-ra - 0.15, w.position.y + 0.05, 0])), 'ω', { color: 'c-o', letra: true });
    grupo.userData.giro3d = u;
    return tocables;
  }

  function ubicar(T, u, d, h) {
    const V = p => new T.Vector3(...aTres(subir(d, p)));
    const ejeV = d.plano === 'vertical';
    if (ejeV) u.rotor.rotation.z = d.ang; else u.rotor.rotation.y = d.ang;
    if (u.cabinas.length) u.cabinas.forEach((c, k) => { const a = d.ang + Math.PI / 8 + k * Math.PI / 4; c.position.set(d.RS * Math.cos(a), d.RS * Math.sin(a), 0); });
    const P = new T.Vector3(...aTres(d.punto));
    if (!u.giraConRotor) { u.punto.position.copy(ejeV ? P.clone().add(new T.Vector3(0, 0, FRENTE)) : P); u.punto.visible = !d.fuera; }
    if (u.punto.rotation && d.objeto === 'honda') u.punto.rotation.set(d.ang * 2, d.ang, 0);
    if (u.cuerda) {
      u.cuerda.visible = !d.suelta;
      if (!d.suelta) { const L = P.length(); u.cuerda.position.copy(P).multiplyScalar(0.5); u.cuerda.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), P.clone().normalize()); u.cuerda.scale.set(1, Math.max(1e-3, L), 1); }
    }
    if (d.suelta && !u.yaSuelta && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(u.punto);
    u.yaSuelta = !!d.suelta;
    const pon = (l, pts) => {
      const at = l.geometry.getAttribute('position');
      if (at.count !== pts.length) { l.geometry.dispose(); l.geometry = new T.BufferGeometry().setFromPoints(pts); }
      else { pts.forEach((p, i) => at.setXYZ(i, p.x, p.y, p.z)); at.needsUpdate = true; }
      l.geometry.computeBoundingSphere(); if (l.material.isLineDashedMaterial) l.computeLineDistances();
    };
    u.arco.geometry.dispose(); u.arco.geometry = u.tubo(d.arco.map(V));
    u.radio.visible = !d.suelta; if (!d.suelta) pon(u.radio, [V([0, 0, 0]), V(d.punto)]);
    u.recta.visible = !!d.recta; if (d.recta) pon(u.recta, d.recta.map(V));
    const arriba = new T.Vector3(0, 1, 0);
    // v se rotula pasada su punta; a_c, junto a su mitad y hacia atrás (del lado contrario a v); r, a media distancia y
    // hacia adelante: así los tres rótulos quedan en lados distintos y no se pisan.
    const dv = V(d.v.a).sub(V(d.v.de)), adelante = dv.lengthSq() > 1e-9 ? dv.normalize() : new T.Vector3();
    const mover = (q, f, el, junto) => {
      const de = V(f.de), a = V(f.a), v = a.clone().sub(de), largo = v.length(), ve = largo > 1e-4 && !d.fuera;
      q.g.visible = ve; if (el) el.style.visibility = ve ? '' : 'hidden';
      if (!ve) return;
      const uu = v.clone().normalize(), punta = Math.min(0.28, largo * 0.4), fin = de.clone().addScaledVector(uu, largo - punta);
      const [cuerpo, cono] = q.g.children;
      cuerpo.position.copy(de).add(fin).multiplyScalar(0.5); cuerpo.quaternion.setFromUnitVectors(arriba, uu);
      cuerpo.scale.set(1, Math.max(1e-4, (largo - punta) / q.cuerpo0), 1);
      cono.position.copy(fin).addScaledVector(uu, punta / 2); cono.quaternion.setFromUnitVectors(arriba, uu); cono.scale.set(1, punta / q.punta0, 1);
      h.moverEtiqueta(el, junto ? de.clone().add(a).multiplyScalar(0.5).addScaledVector(adelante, -0.28) : a.clone().addScaledVector(uu, 0.2));
    };
    mover(u.fv, d.v, u.ev); mover(u.fa, d.ac, u.ea, true);
    if (u.er) {
      u.er.style.visibility = d.suelta ? 'hidden' : '';
      // A un tercio del radio, del lado contrario a v (para no pisar las flechas ni sus rótulos).
      h.moverEtiqueta(u.er, V(d.punto.map(x => x * 0.5)).addScaledVector(adelante, 0.3));
    }
  }

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.objeto,
    distancia: d => d.distancia || 7.2,
    forma: d => forma(d),
    tocar: o => (o && o.userData && o.userData.dice) || '',
    construir(T, grupo, d, e, h) {
      const tocables = armar(T, grupo, d, h);
      // La flecha se arma de largo 1 (cuerpo 0,68 y punta 0,32); ubicar la estira a su largo.
      ubicar(T, grupo.userData.giro3d, d, h);
      return { tocables, aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const u = grupo.userData && grupo.userData.giro3d;
      if (!u || u.forma !== forma(d)) return false;
      ubicar(T, u, d, h);
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  // Cuántas mallas arma cada objeto (presupuesto de docs/3d.md: 60). Lo usa la prueba.
  const MALLAS = { bici: 3 + 8 + 1 + 1, fortuna: 4 + 1 + 4 + 1 + 16 + 1, carrusel: 5 + 7 * 6, honda: 1 + 1 + 2 + 1 + 1, curva: 2 + 1 + 2 + 2 + 4 + 1 };
  const mallas = d => MALLAS[d.objeto] + 2 * 2 + 2 + 1;

  return { id: 'fis-giro-3d', dibujar, alt, montar, plano, girar, aTres, forma, mallas, spec: SPEC };
});
