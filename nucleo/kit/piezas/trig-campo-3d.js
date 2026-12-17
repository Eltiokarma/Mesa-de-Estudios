/*
 * Pieza «trig-campo-3d» (15 nov 2026, ronda 4 del 3D, docs/3d.md): una torre de pie sobre un piso plano y dos o más
 * observadores ubicados por su rumbo y su distancia al pie. Se gira con el dedo. La usan las mesas 3D de
 * trigonometria.triangulos-rectangulos («La torre y dos miradas») y trigonometria.triangulos-oblicuangulos
 * («Dos rumbos y la torre»).
 *
 * Afirmación de la figura: cada mirada forma un triángulo rectángulo vertical con la torre; los observadores y el pie
 * forman otro triángulo, acostado en el piso. Elevaciones, rumbos y la distancia AB los calcula el motor
 * plantillas/trig-angulos-verticales/motor.js (MotorCampo, con pruebas), no la pieza (regla 1).
 *
 * datos = {
 *   h, ojo?,                                   // altura de la torre y del ojo (m)
 *   obs: [{ id: 'A', az, d, ang: 'α' }],        // acimut desde el norte (grados), distancia al pie y nombre de su elevación
 *   par?: true,                                // la distancia entre los dos primeros observadores, en el piso
 *   pie?: true,                                // el ángulo en el pie entre los dos primeros
 *   vista?: { giro, inclinacion },
 *   alt?,
 * }
 * estado = { visuales: true|false }             // las visuales y sus arcos (por defecto, a la vista)
 *
 * Colores (regla 4, los de la unidad): la altura h en rojo (c-h), cada distancia al pie en turquesa (c-i), cada
 * visual en verde (c-d), los ángulos en naranja (c-o) y la distancia AB en morado (c-f). Los rótulos son HTML.
 *
 * Respaldo (dibujar): la misma escena proyectada desde datos.vista. Se usa mientras carga three.js, sin WebGL 2, en
 * Node (pruebas) y en las miniaturas de la colección.
 *
 * Pieza hermana «trig-mirada-3d» (Mesa 2.0, 17 dic 2026; mesa «Cinco miradas» de triangulos-rectangulos), en este mismo
 * archivo: UN objeto real (torre, poste, cometa, edificio o faro con su lancha) y el triángulo rectángulo de la mirada
 * amarrado a él: el ojo (o la mano, o lo alto del faro), la horizontal, la vertical y la visual (o la pita).
 *   datos = { caso: 'torre'|'poste'|'cometa'|'edificio'|'faro', d, vista?, alt? }
 * Alturas, catetos, visual, ángulo y razones los calcula el motor (MotorCampo.miradaDe), no la pieza (regla 1). Lleva la
 * atmósfera de las mesas (ambiente: 'mesa', docs/3d.md §7) y se anima con forma/mover: al cambiar d (el control avanza
 * solo) solo se mueven las piezas; el arco de θ late al pasar por 37°, 45° o 53° (tan 3/4, 1 y 4/3).
 * Colores (los de la unidad, su cabecera): el ángulo en carmín (c-h), la vertical CO en naranja (c-o), la horizontal CA
 * en turquesa (c-i); la visual o la pita, la altura de los ojos y la horizontal del ojo, en tinta.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const M = nodo ? require('../../../plantillas/trig-angulos-verticales/motor.js') : root.MotorCampo;
  const api = fabrica(Kit, M);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, M) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const f = (n, d = 1) => Kit.formatear(n, d);
  const vistaDe = d => d.vista || { giro: -25, inclinacion: 24 };
  const RADIO = 2.3;                                  // el campo cabe en un círculo de este radio, en unidades de escena

  // Gira un punto [x, y, z] como la base gira el grupo: primero el giro (eje vertical), después la inclinación.
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // Geometría de la escena (la comparten el 3D y el respaldo): x al este, y arriba, z al sur (el norte queda al fondo).
  function escena(d) {
    const c = M.campo({ h: d.h, ojo: d.ojo || 0, obs: d.obs });
    const k = RADIO / Math.max(d.h * 0.95, ...d.obs.map(o => o.d));
    const ojo = (c.ojo || 0) * k, punta = [0, c.h * k, 0];
    const obs = c.obs.map((o, i) => ({
      ...o, ang: d.obs[i].ang || '', pie: [o.este * k, 0, -o.norte * k], ojo: [o.este * k, ojo, -o.norte * k],
    }));
    const borde = k * Math.max(...d.obs.map(o => o.d)) * 1.18 + 0.25;
    return { c, k, punta, obs, borde, par: c.pares[0] };
  }
  // Arco de un ángulo de elevación, en el plano vertical del observador: de la horizontal a la visual.
  function arcoElev(o, punta, r) {
    const hz = [-o.ojo[0], 0, -o.ojo[2]], L = Math.hypot(hz[0], hz[2]) || 1, u = [hz[0] / L, 0, hz[2] / L];
    const e = rad(o.elev), pts = [];
    for (let s = 0; s <= 16; s++) {
      const t = e * s / 16;
      pts.push([o.ojo[0] + r * Math.cos(t) * u[0], o.ojo[1] + r * Math.sin(t), o.ojo[2] + r * Math.cos(t) * u[2]]);
    }
    return pts;
  }
  // Arco del ángulo en el pie, en el piso: del primer observador al segundo, por el lado corto.
  function arcoPie(a, b, r) {
    const ta = Math.atan2(a.pie[2], a.pie[0]);
    let dt = Math.atan2(b.pie[2], b.pie[0]) - ta;
    while (dt > Math.PI) dt -= 2 * Math.PI;
    while (dt < -Math.PI) dt += 2 * Math.PI;
    const pts = [];
    for (let s = 0; s <= 20; s++) { const t = ta + dt * s / 20; pts.push([r * Math.cos(t), 0.01, r * Math.sin(t)]); }
    return pts;
  }
  const medio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];

  function alt(d) {
    if (d.alt) return d.alt;
    const e = escena(d);
    const cada = e.obs.map(o => `${o.id}, ${o.rumbo.texto === 'N' || o.rumbo.texto.length === 1 ? `al ${o.rumbo.texto}` : `con rumbo ${o.rumbo.texto}`}, a ${f(o.d)} m del pie: elevación de ${f(o.elev)}°`).join('. ');
    const par = d.par && e.par ? ` ${e.par.de}${e.par.a} mide ${f(e.par.distancia)} m en el piso; ángulo en el pie de ${f(e.par.angulo, 0)}°.` : '';
    return `Torre de ${f(d.h)} m sobre un piso plano. ${cada}.${par}`;
  }

  // ---------- Modo «mirada»: un objeto real y el triángulo de la mirada (Mesa 2.0) ----------
  // Cada objeto: su ancho a lo largo de x (m, para el encuadre) y qué es, para los textos.
  const OBJ = {
    torre: { ancho: 3, nombre: 'Torre', visto: 'vista', ojo: 'tus ojos', dice: a => `La torre mide ${a} m.` },
    poste: { ancho: 1.5, nombre: 'Poste', visto: 'visto', ojo: 'tus ojos', dice: a => `El poste mide ${a} m.` },
    cometa: { ancho: 2, nombre: 'Cometa', ojo: 'tu mano', dice: a => `La cometa vuela a ${a} m del suelo.` },
    edificio: { ancho: 12, nombre: 'Edificio', visto: 'visto', ojo: 'tus ojos', dice: a => `El edificio mide ${a} m.` },
    faro: { ancho: 4.5, nombre: 'Faro', ojo: 'tus ojos', dice: a => `Desde lo alto del faro, tus ojos están a ${a} m sobre el mar.` },
  };
  // Geometría de la mirada, en metros y en el plano z = 0 (x a la derecha, y arriba); k pasa a unidades de escena.
  //   elevación: el ojo E a la izquierda; R (el ángulo recto) y la punta P sobre la vertical de la derecha.
  //   depresión (faro): el ojo E arriba a la derecha, R al pie bajo el ojo y la lancha L a la izquierda, en el agua.
  // A es el vértice del ángulo dentro del triángulo (el ojo, o la lancha); top es el extremo de arriba de la vertical.
  function miradaEsc(d) {
    const m = M.miradaDe(d.caso, d.d), o = OBJ[m.objeto];
    const xi = -m.CA / 2, xd = m.CA / 2;
    const dep = m.tipo === 'depresion';
    const A = [xi, m.ojo, 0], R = [xd, m.ojo, 0];
    const top = [xd, m.alto, 0];
    const min = xi - (dep ? 3 : 2), max = xd + o.ancho + (m.objeto === 'faro' ? 1 : 0);
    const k = 5.0 / Math.max(m.alto * 1.05, max - min);
    return { m, o, dep, A, R, top, min, max, k, cx: (min + max) / 2 };
  }
  // Arco del ángulo con vértice v, de la dirección horizontal (sx = +1 a la derecha, −1 a la izquierda) hacia p.
  function arcoEn(v, p, sx, r) {
    const a0 = sx > 0 ? 0 : Math.PI, a1 = Math.atan2(p[1] - v[1], p[0] - v[0]), pts = [];
    let da = a1 - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    for (let s = 0; s <= 16; s++) { const t = a0 + da * s / 16; pts.push([v[0] + r * Math.cos(t), v[1] + r * Math.sin(t), v[2]]); }
    return pts;
  }
  const g1 = x => `${f(x, 1)}°`;
  function altMirada(d) {
    const e = miradaEsc(d), m = e.m, raz = `sen ${f(m.sen, 2)}, cos ${f(m.cos, 2)} y tan ${f(m.tan, 2)}`;
    if (e.dep) return `Faro: tus ojos, a ${f(m.alto)} m sobre el mar, miran una lancha a ${f(m.CA)} m del pie. Visual de ${f(m.H)} m; depresión de ${g1(m.angulo)}, igual a la elevación desde la lancha; ${raz}.`;
    if (m.objeto === 'cometa') return `Cometa a ${f(m.alto)} m del suelo y tu mano a ${f(m.ojo)} m: sube ${f(m.CO)} m sobre la mano, a ${f(m.CA)} m por el suelo. Pita de ${f(m.H)} m; elevación de ${g1(m.angulo)}; ${raz}.`;
    return `${e.o.nombre} de ${f(m.alto)} m ${e.o.visto} desde ${f(m.CA)} m, con tus ojos a ${f(m.ojo)} m: sube ${f(m.CO)} m sobre tus ojos. Visual de ${f(m.H)} m; elevación de ${g1(m.angulo)}; ${raz}.`;
  }
  // Respaldo plano del modo mirada: la misma escena proyectada desde la vista.
  function vistaMirada(d) { return d.vista || VISTAS[d.caso] || { giro: -24, inclinacion: 12 }; }
  function dibujarMirada(d) {
    const e = miradaEsc(d), m = e.m, v = vistaMirada(d), W = 320, H = 260, E = 52, n = x => Math.round(x * 10) / 10;
    const p2 = p => { const q = girar([(p[0] - e.cx) * e.k, p[1] * e.k - m.alto * e.k / 2, p[2] * e.k], v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const C = { h: 'var(--c-h, #c02a5c)', i: 'var(--c-i, #07746e)', o: 'var(--c-o, #a95300)', t: 'currentColor' };
    const lin = (a, b, color, ancho, extra = '') => { const p = p2(a), q = p2(b); return `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round"${extra}/>`; };
    const pol = (pts, fill, extra = '') => `<polygon points="${pts.map(p2).map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="${fill}"${extra}/>`;
    const poli = (pts, color, ancho) => `<polyline points="${pts.map(p2).map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${ancho}"/>`;
    const txt = (p, t, color) => { const q = p2(p); return `<text x="${n(q[0])}" y="${n(q[1])}" fill="${color}" font-size="14" font-weight="700" text-anchor="middle" dominant-baseline="middle">${t}</text>`; };
    const partes = [], z0 = -0.6 * (e.max - e.min), z1 = 0.3 * (e.max - e.min);
    // Suelo (o agua) y el objeto, como silueta de frente.
    partes.push(pol([[e.min - 2, 0, z0], [e.max + 2, 0, z0], [e.max + 2, 0, z1], [e.min - 2, 0, z1]], e.dep ? '#9cc7e0' : 'currentColor', e.dep ? ' fill-opacity="0.5"' : ' fill-opacity="0.07"'));
    const xd = e.R[0], w = e.o.ancho;
    if (m.objeto === 'cometa') partes.push(pol([[xd, m.alto + 1.2, 0], [xd + 0.9, m.alto, 0], [xd, m.alto - 1.6, 0], [xd - 0.9, m.alto, 0]], '#5b7bd5'));
    else if (m.objeto === 'poste') partes.push(lin([xd + 0.3, 0, -0.3], [xd + 0.3, m.alto, -0.3], '#8a8f98', 4));
    else {
      const x0 = m.objeto === 'edificio' ? xd : m.objeto === 'faro' ? xd : xd - w / 2, x1 = x0 + w, alto = m.objeto === 'faro' ? m.alto - 1.5 : m.alto;
      partes.push(pol([[x0, 0, -0.1], [x1, 0, -0.1], [x1, alto, -0.1], [x0, alto, -0.1]], m.objeto === 'faro' ? '#e9e4d8' : m.objeto === 'edificio' ? '#c9ced8' : '#b9ab9b', ' stroke="currentColor" stroke-opacity="0.4"'));
    }
    if (e.dep) partes.push(pol([[e.A[0] - 1.5, 0, 0], [e.A[0] + 1.5, 0, 0], [e.A[0] + 1, 0.8, 0], [e.A[0] - 1, 0.8, 0]], '#555c66'));
    // El triángulo de la mirada: relleno suave, los dos catetos y la visual.
    partes.push(pol([e.A, e.R, e.top], 'currentColor', ' fill-opacity="0.06"'));
    if (!e.dep && m.ojo > 0) partes.push(lin([e.R[0], 0, 0], e.R, C.t, 1.5, ' stroke-dasharray="4 4" stroke-opacity="0.6"'), lin([e.A[0], 0, 0], e.A, C.t, 2));
    if (e.dep) partes.push(lin(e.top, [e.A[0], e.top[1], 0], C.t, 1.5, ' stroke-dasharray="5 4" stroke-opacity="0.7"'));
    partes.push(lin(e.A, e.R, C.i, 4), lin(e.R, e.top, C.o, 4), lin(e.A, e.top, C.t, 2.6));
    partes.push(poli(arcoEn(e.A, e.top, 1, 0.9 / e.k), C.h, 2.4));
    if (e.dep) partes.push(poli(arcoEn(e.top, e.A, -1, 0.9 / e.k), C.h, 2.4));
    const q = 0.25 / e.k;
    partes.push(txt([e.A[0] + 1.4 / e.k, e.A[1] + 0.28 / e.k, 0], 'θ', C.h));
    partes.push(txt([e.R[0] + q * 1.6, (e.R[1] + e.top[1]) / 2, 0], `${f(m.CO)} m`, C.o));
    partes.push(txt([(e.A[0] + e.R[0]) / 2, e.A[1] - q * 1.2, 0], `${f(m.CA)} m`, C.i));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${(d.alt || altMirada(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }
  // ---------- En vivo: el objeto armado con código (sin modelos), la persona y el triángulo de la mirada ----------
  // construir arma todo una vez por caso (forma = el caso); ubicar (también es mover) pone cada pieza según d, así que la
  // animación del control d no rearma la escena. El objeto, la persona y la lancha se arman en metros dentro de un grupo
  // que se escala con k; las barras, el triángulo, los arcos y los rótulos se ponen en unidades de escena.
  const NOTABLES = [3 / 4, 1, 4 / 3];                // tan de 37°, 45° y 53° (los del examen): ahí late el arco de θ
  function construirMirada(T, grupo, d, st, h) {
    const e = miradaEsc(d), m = e.m, oscuro = h.oscuro();
    const col = n => h.varCss(`--c-${n}`, { h: '#c02a5c', i: '#07746e', o: '#a95300' }[n]);
    const tinta = h.varCss('--ink', '#2d2340'), tocables = [], r = {};
    const mat = c => h.material(c);
    const enM = (padre, geo, color, x, y, z) => { const o = new T.Mesh(geo, mat(color)); o.position.set(x, y, z); padre.add(o); return o; };
    const cajaM = (padre, x0, x1, y0, y1, z0, z1, color) => enM(padre, new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), color, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const cilM = (padre, x, y0, y1, z, r0, r1, color, lados) => enM(padre, new T.CylinderGeometry(r1, r0, y1 - y0, lados || h.SEG), color, x, (y0 + y1) / 2, z);
    // Suelo (pasto) o mar: un plano de 1 × 1 que ubicar estira.
    r.piso = new T.Mesh(new T.PlaneGeometry(1, 1), mat(e.dep ? (oscuro ? '#2c5a78' : '#7fb6d9') : (oscuro ? '#3f5a3a' : '#cfe3b8')));
    r.piso.rotation.x = -Math.PI / 2; grupo.add(r.piso);
    // El objeto, en metros, con el origen en el pie de la vertical del triángulo (R en el suelo).
    r.obj = new T.Group(); grupo.add(r.obj);
    const O = r.obj, cuerpo = [];
    if (m.objeto === 'torre') {
      // Torre de piedra redonda, con almenas y una bandera: el triángulo toca el borde de arriba, del lado de la persona.
      const piedra = oscuro ? '#a39684' : '#cdbca3', junta = oscuro ? '#7d715f' : '#a8977d';
      cuerpo.push(cilM(O, 1.6, 0, m.alto - 1, -1.6, 1.75, 1.55, piedra));
      for (const y of [m.alto * 0.25, m.alto * 0.5, m.alto * 0.75]) cuerpo.push(cilM(O, 1.6, y, y + 0.25, -1.6, 1.78 - 0.2 * y / m.alto, 1.78 - 0.2 * y / m.alto, junta));
      cuerpo.push(cilM(O, 1.6, m.alto - 1.4, m.alto - 1, -1.6, 1.85, 1.85, junta));
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; cuerpo.push(cajaM(O, 1.6 + 1.6 * Math.cos(a) - 0.3, 1.6 + 1.6 * Math.cos(a) + 0.3, m.alto - 1, m.alto, -1.6 + 1.6 * Math.sin(a) - 0.3, -1.6 + 1.6 * Math.sin(a) + 0.3, piedra)); }
      cuerpo.push(cajaM(O, 1.25, 1.95, 0, 2.2, -0.2, 0.05, '#5b4636'));                  // la puerta, de madera
      cuerpo.push(cajaM(O, 1.4, 1.8, m.alto * 0.6, m.alto * 0.6 + 1.2, -0.25, 0.02, '#3b3f4a'));   // una ventana
      cilM(O, 1.6, m.alto, m.alto + 3, -1.6, 0.06, 0.06, '#5d6470', 8);
      cajaM(O, 1.6, 3.4, m.alto + 1.8, m.alto + 2.9, -1.62, -1.58, '#e8b923');           // la bandera, amarilla
    } else if (m.objeto === 'poste') {
      // Poste de alumbrado de acero, con su brazo y su foco.
      const acero = oscuro ? '#aab2bd' : '#7d8794';
      cuerpo.push(cilM(O, 0.3, 0, m.alto, -0.3, 0.2, 0.12, acero));
      cuerpo.push(cilM(O, 0.3, 0, 0.6, -0.3, 0.32, 0.3, acero));
      cuerpo.push(cajaM(O, 0.3, 1.8, m.alto - 0.22, m.alto - 0.06, -0.38, -0.22, acero));
      cuerpo.push(cajaM(O, 1.3, 2.1, m.alto - 0.42, m.alto - 0.2, -0.55, -0.05, oscuro ? '#c7ced8' : '#5d6470'));
      cuerpo.push(enM(O, new T.SphereGeometry(0.22, 12, 8), '#fff1b8', 1.7, m.alto - 0.5, -0.3));
    } else if (m.objeto === 'edificio') {
      // Edificio de concreto y vidrio, con su puerta; la calle, entre la persona y el edificio, la estira ubicar.
      cuerpo.push(cajaM(O, 0, 12, 0, m.alto, -10.1, -0.1, oscuro ? '#8a94a3' : '#d9dee6'));
      for (let y = 3; y < m.alto - 1; y += 3) cuerpo.push(cajaM(O, 0.8, 11.2, y, y + 1.6, -0.12, 0.0, oscuro ? '#3a5872' : '#6f9cc3'));
      cuerpo.push(cajaM(O, -0.05, 12.05, m.alto - 0.4, m.alto, -10.15, -0.05, oscuro ? '#6b7480' : '#b5bcc7'));
      cuerpo.push(cajaM(O, 4.5, 7.5, 0, 2.5, -0.12, 0.0, '#5b4636'));
      r.calle = new T.Mesh(new T.PlaneGeometry(1, 1), mat(oscuro ? '#2f3338' : '#6b6f76'));
      r.calle.rotation.x = -Math.PI / 2; grupo.add(r.calle);
      r.raya = new T.Mesh(new T.PlaneGeometry(1, 1), mat('#f4f1ea'));
      r.raya.rotation.x = -Math.PI / 2; grupo.add(r.raya);
    } else if (m.objeto === 'cometa') {
      // Cometa de papel con su cruz y su cola de lazos; se agranda si a escala queda muy chica (ubicar).
      r.cometa = new T.Group(); grupo.add(r.cometa);
      const forma = new T.Shape();
      forma.moveTo(0, 1.2); forma.lineTo(0.9, 0); forma.lineTo(0, -1.6); forma.lineTo(-0.9, 0); forma.closePath();
      const papel = new T.Mesh(new T.ShapeGeometry(forma), h.material('#4f74d9', { side: T.DoubleSide }));
      r.cometa.add(papel); cuerpo.push(papel);
      const mitad = new T.Shape(); mitad.moveTo(0, 1.2); mitad.lineTo(0.9, 0); mitad.lineTo(0, 0); mitad.closePath();
      const m2 = new T.Mesh(new T.ShapeGeometry(mitad), h.material('#e8b923', { side: T.DoubleSide })); m2.position.z = 0.01; r.cometa.add(m2);
      const varilla = (a, b) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b], 3)); r.cometa.add(new T.Line(g, new T.LineBasicMaterial({ color: new T.Color('#5b4636') }))); };
      varilla([0, 1.2, 0.02], [0, -1.6, 0.02]); varilla([-0.9, 0, 0.02], [0.9, 0, 0.02]);
      for (let j = 1; j <= 4; j++) enM(r.cometa, new T.SphereGeometry(0.2, 8, 6), j % 2 ? '#e8b923' : '#4f74d9', 0.3 * Math.sin(j * 1.7), -1.6 - 0.75 * j, 0);
    } else if (m.objeto === 'faro') {
      // Faro blanco con franjas azules sobre una roca; la persona está en su balcón, con los ojos a m.alto.
      const base = m.alto - 1.5, cx = 2.1, cz = -2.1, roca = oscuro ? '#6b655c' : '#8f877b';
      cuerpo.push(cilM(O, cx, -0.6, 1.2, cz, 3.8, 3.3, roca, 10));
      cuerpo.push(cilM(O, cx, 1.2, base, cz, 2.0, 1.4, oscuro ? '#dcd6c9' : '#f7f4ee'));
      for (const y of [0.25, 0.55]) cuerpo.push(cilM(O, cx, 1.2 + (base - 1.2) * y, 1.2 + (base - 1.2) * y + 2.4, cz, 2.03 - 0.6 * y, 2.03 - 0.6 * (y + 0.1), '#2f4b7c'));
      cuerpo.push(cilM(O, cx, base - 0.25, base, cz, 2.45, 2.45, '#2f4b7c'));
      cuerpo.push(cilM(O, cx, base, base + 2.4, cz, 1.0, 1.0, '#fff1b8'));
      cuerpo.push(cilM(O, cx, base + 2.4, base + 3.6, cz, 1.25, 0.05, '#2f4b7c'));
      // La lancha, de madera pintada de verde, con su vela; ubicar la lleva sobre el agua.
      r.lancha = new T.Group(); grupo.add(r.lancha);
      cajaM(r.lancha, -1.6, 1.6, 0, 0.6, -0.6, 0.6, '#2f6b4f');
      cajaM(r.lancha, -1.7, 1.7, 0.6, 0.75, -0.65, 0.65, '#d9c7a3');
      cilM(r.lancha, -0.6, 0.75, 4, 0, 0.05, 0.05, '#5b4636', 8);
      const vela = new T.Shape(); vela.moveTo(0, 0); vela.lineTo(0, 3.1); vela.lineTo(1.9, 0); vela.closePath();
      const mv = new T.Mesh(new T.ShapeGeometry(vela), h.material('#fbfaf6', { side: T.DoubleSide })); mv.position.set(-0.55, 0.85, 0); r.lancha.add(mv);
      r.lancha.children.forEach(c => { c.userData = { dice: 'La lancha, en el agua: desde ella se mira lo alto del faro con el mismo ángulo θ.' }; tocables.push(c); });
    }
    cuerpo.forEach(c => { c.userData = { dice: e.o.dice(f(m.alto)) }; tocables.push(c); });
    // La persona, en metros: el cuerpo hasta los ojos, con la cabeza; en el faro, de pie en el balcón.
    r.persona = new T.Group(); grupo.add(r.persona);
    const ojoY = e.dep ? 1.5 : m.ojo, piel = oscuro ? '#e8c9a8' : '#a5714f';
    const torso = cilM(r.persona, 0, 0, ojoY - 0.25, 0, 0.26, 0.2, oscuro ? '#b7a6d6' : '#4b3f6b', 12);
    const cabeza = enM(r.persona, new T.SphereGeometry(0.2, 12, 8), piel, 0, ojoY - 0.08, 0);
    const dicePersona = { dice: e.dep ? `Tú, en lo alto del faro: tus ojos a ${f(m.alto)} m sobre el mar.` : `Tú: ${e.o.ojo} a ${f(m.ojo)} m del suelo.` };
    torso.userData = cabeza.userData = dicePersona; tocables.push(torso, cabeza);
    // El triángulo de la mirada: relleno suave, la horizontal CA (c-i), la vertical CO (c-o) y la visual o la pita (tinta).
    const triG = new T.BufferGeometry(); triG.setAttribute('position', new T.Float32BufferAttribute(new Array(9).fill(0), 3));
    r.tri = new T.Mesh(triG, new T.MeshBasicMaterial({ color: new T.Color(col('o')), transparent: true, opacity: 0.14, side: T.DoubleSide, depthWrite: false }));
    grupo.add(r.tri);
    const barraU = (rad, color) => { const b = new T.Mesh(new T.CylinderGeometry(rad, rad, 1, 10), mat(color)); grupo.add(b); return b; };
    r.ca = barraU(0.032, col('i')); r.co = barraU(0.032, col('o')); r.vis = barraU(0.024, tinta);
    tocables.push(r.ca, r.co, r.vis);
    const lineaU = (n, color, punteada) => {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Array(3 * n).fill(0), 3));
      const l = new T.Line(g, punteada ? new T.LineDashedMaterial({ color: new T.Color(color), dashSize: 0.1, gapSize: 0.08 }) : new T.LineBasicMaterial({ color: new T.Color(color) }));
      grupo.add(l); return l;
    };
    r.recto = lineaU(3, tinta);
    r.guia = lineaU(2, tinta, true);                    // la horizontal del ojo (faro) o la altura de los ojos (en tierra)
    if (m.objeto === 'cometa') r.plomada = lineaU(2, tinta, true);
    // Los arcos de θ (c-h): un sector suave y su borde, con el vértice en el origen de la malla (así late sin moverse).
    const N = 16, sector = () => {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Array(9 * N).fill(0), 3));
      const s = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(col('h')), transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
      const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(new Array(3 * (N + 1)).fill(0), 3));
      s.add(new T.Line(b, new T.LineBasicMaterial({ color: new T.Color(col('h')) })));
      grupo.add(s); return s;
    };
    r.arcos = [sector()].concat(e.dep ? [sector()] : []);
    // Rótulos HTML, del color de su variable.
    r.etTheta = r.arcos.map(() => h.etiqueta(new T.Vector3(), 'θ', { color: 'c-h', letra: true }));
    r.etCO = h.etiqueta(new T.Vector3(), '', { color: 'c-o' });
    r.etCA = h.etiqueta(new T.Vector3(), '', { color: 'c-i' });
    r.etH = h.etiqueta(new T.Vector3(), '');
    r.etOjo = !e.dep && m.ojo > 0 ? h.etiqueta(new T.Vector3(), `${f(m.ojo)} m`) : null;
    r.caso = d.caso; r.dAntes = null; r.primera = true;
    grupo.userData.mirada = r;
    ubicarMirada(T, grupo, d, h);
    return { tocables, aria: d.alt || altMirada(d) };
  }
  function ubicarMirada(T, grupo, d, h) {
    const r = grupo.userData.mirada;
    if (!r || r.caso !== d.caso) return false;
    const e = miradaEsc(d), m = e.m, k = e.k, V = (x, y, z) => new T.Vector3(x, y, z);
    const U = p => V(p[0] * k, p[1] * k, (p[2] || 0) * k);
    grupo.position.set(-e.cx * k, -m.alto * k / 2 + 0.15, 0);
    // Suelo o mar, más ancho que la escena.
    const ancho = e.max - e.min + 8, hondo = 0.75 * ancho;
    r.piso.scale.set(ancho * k, hondo * k, 1); r.piso.position.set(e.cx * k, -0.005, (-hondo / 2 + 0.25 * ancho) * k);
    // El objeto en su pie; la persona, en el ojo (o en el balcón del faro); la lancha, en A.
    r.obj.scale.setScalar(k); r.obj.position.set(e.R[0] * k, 0, 0);
    const grueso = Math.max(k, 0.03 / 0.26);           // a escala, la persona sería una línea: no baja de un grosor visible
    r.persona.scale.set(grueso, k, grueso);
    r.persona.position.set((e.dep ? e.R[0] : e.A[0]) * k, e.dep ? (m.alto - 1.5) * k : 0, 0);
    if (r.lancha) { const s = Math.max(k, 0.32 / 3.2); r.lancha.scale.setScalar(s); r.lancha.position.set(e.A[0] * k, 0, 0); }
    if (r.cometa) { const s = Math.max(k, 0.8 / 2.8); r.cometa.scale.setScalar(s); r.cometa.position.set(e.top[0] * k, e.top[1] * k, 0.05 * k); }
    if (r.calle) {
      const x0 = e.A[0] + 1.2, x1 = e.R[0] - 1.2, w = Math.max(0.1, x1 - x0);
      r.calle.visible = r.raya.visible = x1 - x0 > 2;
      r.calle.scale.set(w * k, hondo * k, 1); r.calle.position.set((x0 + x1) / 2 * k, 0.004, (-hondo / 2 + 0.25 * ancho) * k);
      r.raya.scale.set(0.25 * k, hondo * k, 1); r.raya.position.set((x0 + x1) / 2 * k, 0.008, (-hondo / 2 + 0.25 * ancho) * k);
    }
    // El triángulo y sus lados.
    const pos = r.tri.geometry.attributes.position;
    [e.A, e.R, e.top].forEach((p, i) => pos.setXYZ(i, p[0] * k, p[1] * k, 0.02));
    pos.needsUpdate = true; r.tri.geometry.computeBoundingSphere();
    const poner = (b, p, q) => {
      const a = U(p), c = U(q), v = c.clone().sub(a), L = Math.max(v.length(), 1e-6);
      b.position.copy(a).addScaledVector(v, 0.5); b.scale.set(1, L, 1); b.quaternion.setFromUnitVectors(V(0, 1, 0), v.divideScalar(L));
    };
    poner(r.ca, e.A, e.R); poner(r.co, e.R, e.top); poner(r.vis, e.A, e.top);
    r.ca.userData = { dice: `Por el suelo: ${f(m.CA)} m (el cateto adyacente a θ).` };
    r.co.userData = { dice: `${f(m.CO)} m de alto (el cateto opuesto a θ).` };
    r.vis.userData = { dice: `${m.objeto === 'cometa' ? 'La pita' : 'La visual'} mide ${f(m.H)} m (la hipotenusa).` };
    const linea = (l, pts) => { const a = l.geometry.attributes.position; pts.forEach((p, i) => a.setXYZ(i, p[0] * k, p[1] * k, (p[2] || 0) * k)); a.needsUpdate = true; l.geometry.computeBoundingSphere(); if (l.material.isLineDashedMaterial) l.computeLineDistances(); };
    const c = 0.16 / k;
    linea(r.recto, [[e.R[0] - c, e.R[1], 0.03], [e.R[0] - c, e.R[1] + c, 0.03], [e.R[0], e.R[1] + c, 0.03]]);
    if (e.dep) linea(r.guia, [e.top, [e.A[0] - 1, e.top[1], 0]]);
    else linea(r.guia, [[e.R[0], 0, 0.02], [e.R[0], m.ojo, 0.02]]);
    if (r.plomada) linea(r.plomada, [[e.top[0], 0, 0.02], [e.top[0], m.ojo, 0.02]]);
    // Arcos de θ: en A, desde la horizontal hacia la punta; en el faro, también bajo la horizontal del ojo.
    const arcos = [[e.A, e.top, 1]].concat(e.dep ? [[e.top, e.A, -1]] : []);
    arcos.forEach(([v, p, sx], i) => {
      const s = r.arcos[i], a = arcoEn([0, 0, 0], [(p[0] - v[0]) * k, (p[1] - v[1]) * k, 0], sx, 0.5);
      s.position.set(v[0] * k, v[1] * k, 0.03);
      const g = s.geometry.attributes.position;
      for (let j = 0; j < 16; j++) { g.setXYZ(3 * j, 0, 0, 0); g.setXYZ(3 * j + 1, a[j][0], a[j][1], 0); g.setXYZ(3 * j + 2, a[j + 1][0], a[j + 1][1], 0); }
      g.needsUpdate = true; s.geometry.computeBoundingSphere();
      const b = s.children[0].geometry.attributes.position;
      a.forEach((q, j) => b.setXYZ(j, q[0], q[1], 0)); b.needsUpdate = true; s.children[0].geometry.computeBoundingSphere();
      const mid = arcoEn(v, p, sx, 0.82 / k)[8];
      h.moverEtiqueta(r.etTheta[i], V(mid[0] * k, mid[1] * k, 0.12));
    });
    // Rótulos de los lados.
    // En el faro, el rótulo de CO va al otro lado de la torre: con la lancha cerca, la visual casi vertical lo taparía.
    h.moverEtiqueta(r.etCO, e.dep ? V((e.R[0] + 4.6) * k + 0.3, e.top[1] * 0.4 * k, 0.15) : V(e.R[0] * k + 0.42, (e.R[1] + e.top[1]) / 2 * k, 0.15), `${f(m.CO)} m`);
    h.moverEtiqueta(r.etCA, V((e.A[0] + e.R[0]) / 2 * k, e.dep ? 0.2 : Math.max(e.A[1] * k - 0.2, 0.08), 0.3), `${f(m.CA)} m`);
    const L = Math.hypot(e.top[0] - e.A[0], e.top[1] - e.A[1]), nx = -(e.top[1] - e.A[1]) / L, ny = (e.top[0] - e.A[0]) / L;
    h.moverEtiqueta(r.etH, V((e.A[0] + e.top[0]) / 2 * k + nx * 0.3, (e.A[1] + e.top[1]) / 2 * k + ny * 0.3, 0.15), `${m.objeto === 'cometa' ? 'pita' : 'visual'} ${f(m.H, 1)} m`);
    if (r.etOjo) h.moverEtiqueta(r.etOjo, V(e.R[0] * k + 0.32, m.ojo * k / 2, 0.12));
    // Señal (docs/3d.md §7: señalar, no adornar): el arco de θ late al pasar por 37°, 45° o 53°, y al cambiar de caso.
    const A3 = typeof Kit !== 'undefined' && Kit.ambiente3d;
    if (A3 && A3.pulso && r.dAntes !== null) {
      const dn = NOTABLES.map(t => m.CO / t);
      if (dn.some(x => (x - r.dAntes) * (x - d.d) <= 0 && r.dAntes !== d.d)) r.arcos.forEach(s => A3.pulso(s));
    }
    r.dAntes = d.d;
    return true;
  }
  // Encuadre de cada caso: la calle se ve desde abajo; el faro, un poco desde arriba; la cometa, de lado.
  const VISTAS = { torre: { giro: -24, inclinacion: 12 }, poste: { giro: -32, inclinacion: 14 }, cometa: { giro: -14, inclinacion: 8 },
    edificio: { giro: -34, inclinacion: 6 }, faro: { giro: -20, inclinacion: 20 } };
  const DIST = { torre: 11.5, poste: 11, cometa: 11.8, edificio: 12, faro: 12 };
  const SPEC_M = {
    ambiente: 'mesa',
    plano: d => dibujarMirada(d),
    vista: d => vistaMirada(d),
    clave: d => `mirada:${d.caso}`,
    distancia: d => DIST[d.caso] || 11.5, distMin: 5, distMax: 18,
    tocar: o => (o && o.userData && o.userData.dice) || '',
    forma: d => `mirada:${d.caso}`,
    construir: construirMirada,
    mover: (T, grupo, d, st, h) => ubicarMirada(T, grupo, d, h),
  };

  // ---------- Respaldo plano: la escena proyectada ----------
  function plano(d) {
    const v = vistaDe(d), e = escena(d), E = 52, W = 320, H = 250;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [W / 2 + q[0] * E, H * 0.62 - q[1] * E]; };
    const piso = [];
    for (let s = 0; s < 48; s++) { const t = s / 48 * 2 * Math.PI; piso.push(p2([e.borde * Math.cos(t), 0, e.borde * Math.sin(t)])); }
    return { e, p2, piso, W, H };
  }
  function dibujar(d, estado) {
    const st = estado || {}, pl = plano(d), { e, p2 } = pl, n = x => Math.round(x * 10) / 10;
    const lin = (a, b, color, ancho, extra = '') => { const p = p2(a), q = p2(b); return `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round"${extra}/>`; };
    const poli = (pts, color, ancho) => `<polyline points="${pts.map(p2).map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${ancho}"/>`;
    const txt = (p, t, color) => { const q = p2(p); return `<text x="${n(q[0])}" y="${n(q[1])}" fill="${color}" font-size="15" font-weight="700" text-anchor="middle" dominant-baseline="middle">${t}</text>`; };
    const C = { h: 'var(--c-h, #c0392b)', i: 'var(--c-i, #0f8b8d)', d: 'var(--c-d, #2e8b3d)', o: 'var(--c-o, #a95300)', f: 'var(--c-f, #7f5ae0)' };
    const partes = [`<polygon points="${pl.piso.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.35"/>`];
    const B = e.borde;
    partes.push(lin([0, 0, -B], [0, 0, B], 'currentColor', 1, ' stroke-opacity="0.35" stroke-dasharray="4 4"'), lin([-B, 0, 0], [B, 0, 0], 'currentColor', 1, ' stroke-opacity="0.35" stroke-dasharray="4 4"'));
    partes.push(txt([0, 0, -B - 0.25], 'N', 'currentColor'));
    for (const o of e.obs) partes.push(lin([0, 0, 0], o.pie, C.i, 3));
    if (d.par && e.obs.length > 1) partes.push(lin(e.obs[0].pie, e.obs[1].pie, C.f, 3, ' stroke-dasharray="7 5"'));
    if (d.pie && e.obs.length > 1) partes.push(poli(arcoPie(e.obs[0], e.obs[1], 0.45), C.o, 2.2));
    partes.push(lin([0, 0, 0], e.punta, C.h, 6));
    if (st.visuales !== false) for (const o of e.obs) {
      partes.push(lin(o.ojo, e.punta, C.d, 2.4));
      partes.push(poli(arcoElev(o, e.punta, 0.55), C.o, 2.4));
    }
    for (const o of e.obs) { const p = p2(o.pie); partes.push(`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="5" fill="currentColor"/>`); }
    for (const o of e.obs) partes.push(txt([o.pie[0] * 1.13, 0, o.pie[2] * 1.13 + 0.05], o.id, 'currentColor'));
    partes.push(txt([0.25, e.punta[1] / 2, 0], 'h', C.h));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // ---------- En vivo, sobre la base común (nucleo/kit/vivo3d.js) ----------
  const V = (T, p) => new T.Vector3(p[0], p[1], p[2]);
  const SPEC = {
    plano: (d, e) => dibujar(d, e),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.obs.length, d.vista || null]),
    distancia: 11.5, distMin: 5, distMax: 18,
    tocar: o => (o && o.userData && o.userData.dice) || '',
    construir(T, grupo, d, st, h) {
      const e = escena(d), col = n => h.varCss(`--c-${n}`, { h: '#c0392b', i: '#0f8b8d', d: '#2e8b3d', o: '#a95300', f: '#7f5ae0' }[n]);
      const tinta = h.varCss('--ink', '#2d2340'), tocables = [];
      grupo.position.set(0, -0.55, 0);
      // El piso: un disco claro con las líneas norte-sur y este-oeste.
      const piso = new T.Mesh(new T.CircleGeometry(e.borde, h.SEG * 2), h.material(h.oscuro() ? '#3b4a3a' : '#e9f0df', { side: T.DoubleSide }));
      piso.rotation.x = -Math.PI / 2; grupo.add(piso);
      const cruz = new T.BufferGeometry();
      cruz.setAttribute('position', new T.Float32BufferAttribute([0, 0.005, -e.borde, 0, 0.005, e.borde, -e.borde, 0.005, 0, e.borde, 0.005, 0], 3));
      const cruzL = new T.LineSegments(cruz, new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0.5 }));
      cruzL.computeLineDistances(); grupo.add(cruzL);
      h.etiqueta(new T.Vector3(0, 0, -e.borde - 0.22), 'N');
      h.etiqueta(new T.Vector3(e.borde + 0.22, 0, 0), 'E');
      // La torre, en el color de su altura h.
      const torre = h.barra(V(T, [0, 0, 0]), V(T, e.punta), 0.09, col('h'));
      torre.userData = { dice: `La torre mide ${f(d.h)} m.` }; grupo.add(torre); tocables.push(torre);
      h.etiqueta(V(T, [0.32, e.punta[1] * 0.55, 0]), 'h', { color: 'c-h', letra: true });
      // Cada observador: su distancia al pie (c-i), su visual (c-d) y el arco de su elevación (c-o).
      e.obs.forEach(o => {
        grupo.add(h.barra(V(T, [0, 0.012, 0]), V(T, [o.pie[0], 0.012, o.pie[2]]), 0.03, col('i')));
        const cuerpo = new T.Mesh(new T.SphereGeometry(0.11, h.SEG, h.SEG / 2), h.material(tinta));
        cuerpo.position.set(o.pie[0], 0.11, o.pie[2]);
        cuerpo.userData = { dice: `${o.id}: rumbo ${o.rumbo.texto}, a ${f(o.d)} m del pie; elevación de ${f(o.elev)}°.` };
        grupo.add(cuerpo); tocables.push(cuerpo);
        h.etiqueta(V(T, [o.pie[0] * 1.14, 0.05, o.pie[2] * 1.14]), o.id);
        h.etiqueta(V(T, [o.pie[0] * 0.42, 0.05, o.pie[2] * 0.42]), `${f(o.d)} m`, { color: 'c-i' });
        if (st.visuales !== false) {
          grupo.add(h.barra(V(T, o.ojo), V(T, e.punta), 0.022, col('d')));
          const arco = new T.BufferGeometry();
          arco.setAttribute('position', new T.Float32BufferAttribute(arcoElev(o, e.punta, 0.6).flat(), 3));
          grupo.add(new T.Line(arco, new T.LineBasicMaterial({ color: new T.Color(col('o')) })));
          if (o.ang) { const m = arcoElev(o, e.punta, 1.0)[10]; h.etiqueta(V(T, m), o.ang, { color: 'c-o', letra: true }); }
        }
      });
      // Lo que une a los dos primeros, en el piso: AB (c-f) y el ángulo en el pie (c-o).
      if (e.obs.length > 1) {
        const [a, b] = e.obs;
        if (d.par) {
          grupo.add(h.barra(V(T, [a.pie[0], 0.02, a.pie[2]]), V(T, [b.pie[0], 0.02, b.pie[2]]), 0.03, col('f')));
          h.etiqueta(V(T, medio(a.pie, b.pie)).add(new T.Vector3(0, 0.08, 0)), `${a.id}${b.id}`, { color: 'c-f', letra: true });
        }
        if (d.pie && e.par.angulo > 0.5) {
          const arco = new T.BufferGeometry();
          arco.setAttribute('position', new T.Float32BufferAttribute(arcoPie(a, b, 0.5).flat(), 3));
          grupo.add(new T.Line(arco, new T.LineBasicMaterial({ color: new T.Color(col('o')) })));
        }
      }
      return { tocables, aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

    // La pieza hermana «trig-mirada-3d» (Mesa 2.0): se registra aparte porque lleva la atmósfera de las mesas (SPEC_M.ambiente)
  // y la mesa del campo de triangulos-oblicuangulos no debe cambiar.
  const montarMirada = (el, op) => Kit.vivo3d.montar(el, SPEC_M, op);
  const mirada = { id: 'trig-mirada-3d', dibujar: dibujarMirada, alt: altMirada, montar: montarMirada, miradaEsc, girar };
  Kit.registrar(mirada);
  return { id: 'trig-campo-3d', dibujar, alt, montar, plano, girar, escena, mirada };
});
