/*
 * Pieza «fis-termo-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): un taller donde la misma energía entra en cinco
 * máquinas y dos columnas muestran cuánta entró y a dónde fue. Un cilindro sobre una hornilla con pesas, el mismo con el
 * pistón trabado, otro en una tina de agua, un inflador de pie y un motor entre un horno y una tina. No calcula física
 * (regla 1): presiones, volúmenes, alturas y energías los da nucleo/termo3d.js con plantillas/termodinamica/motor.js.
 *
 * datos = { escena, caso, E, flujo: { Q, W, Qf }, cil: { r, h, h0, pesas }, motor: { giro, sube, masa, biela, tambor }, T, P,
 *           particulas: [[x, y, z]…] (x y z en radios; y en fracción de la altura), rotulos, columnas: { entra, sale, tope }, alt }
 *
 * escenario(d) arma la lista de formas del cuadro ({ id, f, en, tam, rot, mat, op, col, dice }), las flechas y los rótulos; el
 * respaldo plano y el 3D dibujan esa misma lista. En un caso la lista tiene siempre las mismas formas, así `mover` solo cambia
 * posiciones y tamaños. Colores de la unidad: P naranja, V turquesa, T carmín, Q violeta; W y ΔU en tinta, sin color propio,
 * y separados por la forma (auditoría del laboratorio, 22 dic): W es un bloque macizo y ΔU, un bloque hueco con rayas, igual
 * que en las barras de la pieza 2D «fis-termo».
 * Los objetos son de prueba, armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-f': '#6b3dbd' };
  // Objetos del taller: maderas, aceros y vidrios apagados; ninguno se confunde con un color de variable (lo mira la prueba).
  const OBJ = {
    madera: '#cba67a', maderaOsc: '#5a4a3e', panel: '#efe9dc', acero: '#a3acb5', aceroOsc: '#454b53', plomo: '#80838b', vidrio: '#dcebf2',
    agua: '#7fb9e0', brasa: '#ff8f4f', ladrillo: '#c99a80', blanco: '#f7f4ee', jebe: '#33363b', gas: '#b9d3e2', tapa: '#e7c34a', cobre: '#d9a27c',
  };
  const VISTA = { libre: [-17, 14], trabado: [-17, 14], bano: [-17, 17], inflador: [-17, 12], motor: [-15, 15] };
  const DIST = { libre: 5.1, trabado: 5.0, bano: 5.9, inflador: 5.3, motor: 5.7 };
  const vistaDe = d => { const v = VISTA[d.caso] || VISTA.libre; return { giro: v[0], inclinacion: v[1] }; };
  const K = 3.3, CEN = [0, 0.25, 0];
  const aEsc = p => [(p[0] - CEN[0]) * K, (p[1] - CEN[1]) * K, (p[2] - CEN[2]) * K];
  function girar(p, giro, inc) {
    const a = (giro || 0) * PI / 180, b = (inc || 0) * PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un gas en un cilindro de taller, con la energía que entra y a dónde va.';
  const L_J = 0.003;                              // flechas: metros por joule, la misma escala en los cinco casos
  // Rayas del bloque de ΔU: una cada RAYA metros de alto, maciza en su mitad de abajo. Quedan fijas mientras el bloque crece.
  const RAYA = 0.02, RAYAS_MAX = 24;
  function rayas(alto) {
    const out = [];
    for (let i = 0; i < RAYAS_MAX && i * RAYA < alto - 1e-9; i++) out.push([i * RAYA, Math.min(alto, i * RAYA + RAYA / 2)]);
    return out;
  }

  function escenario(d) {
    const F = [], flechas = [], rot = [], R = d.rotulos || {};
    const pon = (id, f, en, tam, mat, o) => { F.push(Object.assign({ id, f, en, tam: tam.map(x => Math.max(1e-5, x)), rot: [0, 0, 0], mat }, o || {})); };
    const caja = (id, en, tam, mat, o) => pon(id, 'caja', en, tam, mat, o);
    const cil = (id, x, y0, z, r, h, mat, o) => pon(id, 'cil', [x, y0 + h / 2, z], [r, h, r], mat, o);     // parado desde y0
    const barra = (id, a, b, r, mat, o) => { const dx = b[0] - a[0], dy = b[1] - a[1]; pon(id, 'cil', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], [r, Math.hypot(dx, dy), r], mat, Object.assign({ rot: [0, 0, Math.atan2(-dx, dy)] }, o || {})); };
    const flecha = (id, de, dir, J, col) => flechas.push({ id, de, a: de.map((q, i) => q + dir[i] * J * L_J), col, oculta: !(J > 1e-9) });
    const rotulo = (id, en, texto, col) => rot.push({ id, en, texto, col });

    // ---- El taller: mesa de trabajo, tablero del fondo con herramientas y unas tuercas adelante ----
    const an = d.caso === 'motor' ? 1.0 : 0.94, cx = d.caso === 'motor' ? -0.03 : -0.01;
    caja('mesa', [cx, -0.02, 0], [an, 0.04, 0.46], 'madera'); caja('canto', [cx, -0.055, 0.2], [an - 0.04, 0.03, 0.03], 'maderaOsc');
    caja('fondo', [cx, 0.31, -0.225], [an, 0.62, 0.012], 'panel');
    if (d.caso === 'inflador') {
      // La rueda de la bicicleta, apoyada en el fondo.
      const c = [0.03, 0.21, -0.17];
      pon('llanta', 'toro', c, [0.19, 0.19, 0.19], 'jebe'); pon('aro', 'toro', c, [0.17, 0.17, 0.05], 'acero');
      for (let i = 0; i < 6; i++) pon(`rayo${i}`, 'cil', c, [0.0018, 0.34, 0.0018], 'acero', { rot: [0, 0, i * PI / 6] });
      pon('maza', 'cil', c, [0.018, 0.05, 0.018], 'aceroOsc', { rot: [PI / 2, 0, 0] });
    } else if (d.caso !== 'motor') {
      const z = -0.205;
      caja('mango', [0.02, 0.44, z], [0.018, 0.2, 0.018], 'maderaOsc'); caja('cabeza', [0.02, 0.55, z], [0.09, 0.034, 0.03], 'aceroOsc');
      caja('llave', [0.12, 0.45, z], [0.018, 0.17, 0.01], 'acero'); pon('boca', 'toro', [0.12, 0.555, z], [0.024, 0.024, 0.05], 'acero');
      cil('vastago', -0.07, 0.36, z, 0.005, 0.12, 'acero'); cil('puno', -0.07, 0.48, z, 0.014, 0.09, 'tapa');
      // Caja de herramientas sobre la mesa: se ve desde los cuatro lados.
      caja('cajaH', [0.02, 0.032, -0.15], [0.16, 0.064, 0.085], 'ladrillo'); caja('tapaH', [0.02, 0.07, -0.15], [0.166, 0.014, 0.09], 'aceroOsc'); caja('asaH', [0.02, 0.09, -0.15], [0.07, 0.01, 0.012], 'acero');
      for (const i of [-1, 1]) caja(`asaH${i}`, [0.02 + i * 0.032, 0.083, -0.15], [0.008, 0.016, 0.012], 'acero');
    }
    pon('tuerca1', 'toro', [-0.42, 0.006, 0.17], [0.012, 0.012, 0.05], 'aceroOsc', { rot: [PI / 2, 0, 0] });
    pon('tuerca2', 'toro', [-0.38, 0.006, 0.19], [0.012, 0.012, 0.05], 'acero', { rot: [PI / 2, 0, 0] });

    // ---- Las dos columnas de energía: la que entró y a dónde fue ----
    const c = d.columnas, xA = d.caso === 'motor' ? 0.17 : 0.15, xB = xA + 0.095, zc = 0.06, a = 0.06;
    caja('baseCol', [(xA + xB) / 2, 0.006, zc], [0.22, 0.012, 0.1], 'aceroOsc');
    for (const [n, x] of [['A', xA], ['B', xB]]) caja(`tubo${n}`, [x, 0.012 + c.tope / 2, zc], [a + 0.012, c.tope, a + 0.012], 'vidrio', { op: 0.22 });
    // ΔU es hueco y rayado: en el 3D, un bloque del color del papel con rayas macizas de tinta; en el respaldo plano, hueco.
    const TINTE = { Q: ['c-f', 1], Qf: ['c-f', 0.55], W: ['tinta', 1], dU: ['tinta', 0.12] };
    const DICE = { Q: 'El calor que entró.', Qf: 'El calor que el motor echó al agua.', W: 'La energía que pasó como trabajo.', dU: 'Lo que subió la energía interna del gas.' };
    const bloque = (s, x, y) => caja(`col-${s.id}`, [x, y + s.alto / 2, zc], [a, s.alto, a], null, { col: TINTE[s.id][0], op: TINTE[s.id][1], dice: DICE[s.id] });
    bloque(c.entra, xA, 0.012);
    rotulo(c.entra.id + '-entra', [xA - 0.02, 0.012 + c.tope + 0.035, zc], c.entra.rotulo, c.entra.id === 'Q' ? 'c-f' : null);
    let y = 0.012;
    // Los rótulos de lo que sale van a la derecha, siempre a la altura del bloque lleno y separados entre sí. En el motor van
    // más afuera: «Qfrío = 23,25 J» es más largo y tapaba su bloque.
    let yr = -1;
    c.sale.forEach((s, i) => { bloque(s, xB, y); yr = Math.max(0.04, yr + 0.085, y + s.alto / 2); rotulo(s.id, [xB + (d.caso === 'motor' ? 0.185 : 0.145), yr, zc], s.rotulo, s.id === 'Qf' ? 'c-f' : null); y += s.alto; });

    if (d.caso === 'motor') maquina(); else cilindro();

    function cilindro() {
      const g = d.cil, x = -0.2, r = g.r, h = g.h, caso = d.caso;
      const y0 = caso === 'bano' ? 0.03 : caso === 'inflador' ? 0.016 : 0.062, pared = { libre: 0.22, trabado: 0.22, bano: 0.3, inflador: 0.26 }[caso], ye = y0 + h;
      if (caso === 'libre' || caso === 'trabado') {
        caja('hornilla', [x, 0.025, 0], [0.24, 0.05, 0.22], 'aceroOsc'); cil('brasa', x, 0.05, 0, 0.075, 0.011, 'brasa', { luz: true, dice: 'La hornilla: le da calor al gas.' });
        pon('perilla', 'cil', [x + 0.07, 0.025, 0.115], [0.013, 0.016, 0.013], 'blanco', { rot: [PI / 2, 0, 0] });
      }
      if (caso === 'bano') { cil('pie', x, 0, 0, r + 0.02, 0.03, 'aceroOsc'); caja('agua', [x, 0.135, 0], [0.206, 0.27, 0.186], 'agua', { op: 0.3, orden: 4, dice: 'El agua a 300 K: le pasa calor al gas por todos lados.' }); caja('tina', [x, 0.15, 0], [0.216, 0.3, 0.196], 'vidrio', { op: 0.16, orden: 5 }); }
      if (caso === 'inflador') { caja('base', [x, 0.008, 0], [0.2, 0.016, 0.1], 'aceroOsc'); barra('manguera', [x + r, 0.03, 0.02], [x + 0.12, 0.06, 0.02], 0.007, 'jebe'); barra('tapon', [x + 0.115, 0.058, 0.02], [x + 0.145, 0.07, 0.02], 0.011, 'tapa', { dice: 'La salida está tapada: el gas no escapa.' }); }
      // Gas (se tiñe de carmín al calentarse), pistón, vidrio y vástago.
      cil('gas', x, y0, 0, r * 0.98, h, 'gas', { op: 0.42, calor: Math.max(0, Math.min(1, (d.T - 300) / 130)), orden: 1, dice: d.alt });
      cil('piston', x, ye, 0, r * 0.97, 0.014, 'acero', { dice: 'El pistón: el gas lo empuja desde abajo.' });
      cil('pared', x, y0, 0, r, pared, 'vidrio', { op: 0.2, orden: 3 });
      cil('fondoCil', x, y0 - 0.004, 0, r + 0.008, 0.008, 'acero'); pon('borde', 'toro', [x, y0 + pared, 0], [r, r, 0.03], 'acero', { rot: [PI / 2, 0, 0] });
      const vast = { libre: 0.06, trabado: 0.075, bano: 0.145, inflador: 0.27 }[caso], yv = ye + 0.014 + vast;
      cil('vara', x, ye + 0.014, 0, 0.006, vast, 'acero');
      let yW = yv;
      if (caso === 'libre' || caso === 'bano') {
        cil('plato', x, yv, 0, 0.076, 0.008, 'aceroOsc'); cil('plomo', x, yv + 0.008, 0, 0.07, g.pesas, 'plomo', { dice: caso === 'bano' ? 'Plomo: se saca de a pocos y el gas se expande.' : 'Las pesas: mantienen fija la presión.' });
        cil('balde', x, yv + 0.008, 0, 0.0745, 0.19, 'vidrio', { op: 0.25, orden: 6 });
      }
      if (caso === 'trabado') {
        caja('traba', [x, yv + 0.012, 0], [0.2, 0.024, 0.04], 'tapa', { dice: 'La traba: el pistón no se puede mover.' });
        for (const s of [-1, 1]) { caja(`poste${s}`, [x + s * 0.09, (0.05 + yv + 0.024) / 2, 0], [0.018, yv - 0.026, 0.024], 'aceroOsc'); cil(`perno${s}`, x + s * 0.09, yv + 0.024, 0, 0.013, 0.012, 'acero'); }
      }
      if (caso === 'inflador') { caja('mango', [x, yv + 0.011, 0], [0.2, 0.022, 0.026], 'maderaOsc', { dice: 'El mango: el brazo lo baja de golpe.' }); yW = yv; }
      // Manómetro: su tubo sale del fondo del cilindro; la aguja da 270° de 0 a 400 kPa.
      const xm = x - 0.155, ym = 0.24, zm = 0.03, ang = (135 - 270 * d.P / 400) * PI / 180;
      barra('tuboM1', [x - r, y0 + 0.008, 0], [xm, y0 + 0.008, 0], 0.005, 'cobre'); barra('tuboM2', [xm, y0 + 0.008, 0], [xm, ym, 0], 0.005, 'cobre');
      pon('cajaM', 'cil', [xm, ym, zm - 0.012], [0.044, 0.02, 0.044], 'aceroOsc', { rot: [PI / 2, 0, 0] }); pon('caraM', 'cil', [xm, ym, zm], [0.038, 0.006, 0.038], 'blanco', { rot: [PI / 2, 0, 0], dice: 'El manómetro: mide la presión del gas.' });
      const ax = -Math.sin(ang), ay = Math.cos(ang); barra('aguja', [xm - ax * 0.008, ym - ay * 0.008, zm + 0.006], [xm + ax * 0.031, ym + ay * 0.031, zm + 0.006], 0.0035, null, { col: 'c-o' });
      // El manómetro tiene otra cara atrás, con la aguja en espejo: así se lee igual al girar la mesa.
      pon('caraM2', 'cil', [xm, ym, zm - 0.024], [0.038, 0.006, 0.038], 'blanco', { rot: [PI / 2, 0, 0] }); barra('aguja2', [xm + ax * 0.008, ym - ay * 0.008, zm - 0.03], [xm - ax * 0.031, ym + ay * 0.031, zm - 0.03], 0.0035, null, { col: 'c-o' });
      rotulo('P', [xm, ym + 0.095, zm], R.P, 'c-o');
      // Termómetro (200 a 500 K) y la regla del volumen, de la base al pistón, con una marca donde empezó.
      const xt = x + 0.062, zt = 0.045;
      cil('termo', xt, y0, zt, 0.008, 0.17, 'vidrio', { op: 0.4, orden: 7 }); cil('mercurio', xt, y0 + 0.004, zt, 0.0055, Math.max(0.001, (d.T - 200) / 300 * 0.16), null, { col: 'c-h', dice: 'El termómetro: mide la temperatura del gas.' });
      rotulo('T', [xt + 0.1, y0 + (caso === 'bano' ? 0.185 : 0.15), zt], R.T, 'c-h');
      const xr = x - r - 0.012; caja('regla', [xr, y0 + h / 2, 0.03], [0.007, h, 0.007], null, { col: 'c-i' }); caja('marca', [xr, y0 + g.h0, 0.03], [0.03, 0.004, 0.01], null, { col: 'c-i' });
      rotulo('V', [xr - 0.13, y0 + (caso === 'bano' ? 0.09 : 0.055), 0.05], R.V, 'c-i');
      // Calor: cuatro flechas iguales, por abajo o por los cuatro lados; cada una lleva la cuarta parte.
      const q = d.flujo.Q / 4;
      if (caso === 'bano') { const l = q * L_J, d0 = r + 0.006 + l; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, k], n) => flecha(`Q${n}`, [x + i * d0, y0 + 0.045, k * d0], [-i, 0, -k], q, 'c-f')); }
      else if (caso !== 'inflador') [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([i, k], n) => flecha(`Q${n}`, [x + i * 0.018, y0 - 0.006, k * 0.018], [0, 1, 0], q, 'c-f'));
      // Trabajo: hacia arriba si el gas empuja; hacia abajo si el brazo empuja al gas.
      const w = d.flujo.W;
      if (caso === 'inflador') flecha('W', [x + 0.13, yW + 0.05, 0.02], [0, -1, 0], -w, 'tinta'); else flecha('W', [x + 0.105, yW, 0.03], [0, 1, 0], w, 'tinta');
      F.particulas = d.particulas.map(p => [x + p[0] * r, y0 + p[1] * h, p[2] * r]);
    }

    function maquina() {
      const m = d.motor, x = -0.19, z = -0.05, yE = 0.47, gi = m.giro;
      // Horno de ladrillo (foco caliente), tina de agua (foco frío) y las barras que llevan el calor.
      caja('horno', [-0.42, 0.1, z], [0.17, 0.2, 0.18], 'ladrillo', { dice: 'El horno a 600 K: el foco caliente.' }); caja('boca', [-0.42, 0.08, z + 0.09], [0.09, 0.08, 0.008], 'brasa', { luz: true });
      caja('chimenea', [-0.45, 0.28, z - 0.04], [0.05, 0.16, 0.05], 'aceroOsc');
      caja('agua', [0.03, 0.06, z], [0.146, 0.1, 0.156], 'agua', { op: 0.75, orden: 2, dice: 'La tina de agua a 300 K: el foco frío.' }); caja('tina', [0.03, 0.07, z], [0.156, 0.14, 0.166], 'vidrio', { op: 0.3, orden: 5 });
      barra('brazoC', [-0.335, 0.06, z], [x - 0.04, 0.06, z], 0.012, 'cobre'); barra('brazoF', [x + 0.04, 0.06, z], [-0.04, 0.06, z], 0.012, 'cobre');
      // Cilindro, pistón, biela y volante (una vuelta completa en t = 1).
      const bx = x + m.biela * Math.sin(gi), by = yE - m.biela * Math.cos(gi), L = 0.26, yp = by - Math.sqrt(L * L - (bx - x) ** 2);
      cil('gas', x, 0.02, z, 0.039, yp - 0.02, 'gas', { op: 0.45, calor: 0.3, orden: 1, dice: d.alt }); cil('piston', x, yp, z, 0.039, 0.016, 'acero'); cil('pared', x, 0.012, z, 0.041, 0.25, 'vidrio', { op: 0.25, orden: 3 });
      cil('fondoCil', x, 0, z, 0.055, 0.02, 'aceroOsc'); barra('biela', [x, yp + 0.01, z], [bx, by, z], 0.007, 'acero'); pon('muneca', 'cil', [bx, by, z], [0.01, 0.03, 0.01], 'aceroOsc', { rot: [PI / 2, 0, 0] });
      for (const s of [-1, 1]) caja(`poste${s}`, [x + s * 0.075, yE / 2, z - 0.045], [0.016, yE, 0.016], 'maderaOsc');
      caja('puente', [x, yE, z - 0.045], [0.166, 0.024, 0.016], 'maderaOsc'); pon('eje', 'cil', [x, yE, 0.01], [0.007, 0.15, 0.007], 'acero', { rot: [PI / 2, 0, 0] });
      pon('volante', 'toro', [x, yE, z + 0.03], [0.09, 0.09, 0.09], 'aceroOsc', { dice: 'El volante: da una vuelta por ciclo.' });
      for (let i = 0; i < 3; i++) pon(`radio${i}`, 'cil', [x, yE, z + 0.03], [0.004, 0.17, 0.004], 'acero', { rot: [0, 0, gi + i * PI / 3] });
      // El tambor enrolla la cuerda y sube la carga: 30 cm por vuelta.
      pon('tambor', 'cil', [x, yE, 0.06], [m.tambor, 0.04, m.tambor], 'madera', { rot: [PI / 2, 0, 0] });
      const s = Math.cbrt(m.masa / 11340), xc = x + m.tambor, yc = 0.004 + m.sube;
      caja('carga', [xc, yc + s / 2, 0.06], [s, s, s], 'plomo', { dice: 'La carga: el motor la sube 30 cm en cada vuelta.' }); barra('cuerda', [xc, yc + s, 0.06], [xc, yE, 0.06], 0.003, 'jebe');
      [[0.095, 0], [0.145, 0], [0.095, -0.08], [0.145, -0.08]].forEach(([y, zq], n) => { flecha(`Q${n}`, [-0.315, y, zq], [1, 0, 0], d.flujo.Q / 4, 'c-f'); flecha(`Qf${n}`, [-0.13, y, zq], [1, 0, 0], d.flujo.Qf / 4, 'c-f'); });
      flecha('W', [xc + s / 2 + 0.03, yc + 0.03, 0.06], [0, 1, 0], d.flujo.W, 'tinta');
      rotulo('Tcal', [-0.42, 0.235, z + 0.09], R.Tcal, 'c-h'); rotulo('Tfrio', [0.03, 0.175, z + 0.08], R.Tfrio, 'c-h');
      F.particulas = [];
    }
    return { formas: F, flechas, rotulos: rot, particulas: F.particulas };
  }

  // ---------- Respaldo plano: las mismas formas, proyectadas y pintadas de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const pinta = f => (f.col ? (VAR[f.col] ? `var(--${f.col}, ${VAR[f.col]})` : 'currentColor') : OBJ[f.mat]);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function gira3(p, [a, , c]) {                     // Euler XYZ con y = 0: primero z, después x
    const x = p[0] * Math.cos(c) - p[1] * Math.sin(c), y = p[0] * Math.sin(c) + p[1] * Math.cos(c);
    return [x, y * Math.cos(a) - p[2] * Math.sin(a), y * Math.sin(a) + p[2] * Math.cos(a)];
  }
  const ANILLO = Array.from({ length: 16 }, (_, i) => [Math.cos(i * PI / 8), Math.sin(i * PI / 8)]);
  function puntos(f) {
    const L = f.f === 'caja' ? [-0.5, 0.5].flatMap(x => [-0.5, 0.5].flatMap(y => [-0.5, 0.5].map(z => [x, y, z])))
      : f.f === 'cil' ? ANILLO.flatMap(([x, z]) => [[x, -0.5, z], [x, 0.5, z]]) : ANILLO.map(([x, y]) => [x, y, 0]);
    return L.map(p => gira3(p.map((q, i) => q * f.tam[i]), f.rot).map((q, i) => q + f.en[i]));
  }
  function casco(P) {
    P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const mitad = Q => { const h = []; for (const p of Q) { while (h.length >= 2 && cruz(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
    return mitad(P).concat(mitad(P.slice().reverse()));
  }
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 84, g = p => girar(aEsc(p), v.giro, v.inclinacion), p2 = p => { const q = g(p); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const s = escenario(d);
    return { W, H, p2, formas: s.formas.map(f => ({ f, z: f.id === 'fondo' ? -9 : f.id === 'mesa' ? -8 : g(f.en)[2], pts: f.f === 'toro' ? puntos(f).map(p2) : casco(puntos(f).map(p2)) })).sort((a, b) => a.z - b.z),
      flechas: s.flechas.filter(f => !f.oculta).map(f => Object.assign({}, f, { de: p2(f.de), a: p2(f.a) })), rotulos: s.rotulos.map(r => Object.assign({}, r, { en: p2(r.en) })), particulas: s.particulas.map(p2) };
  }
  function dibujar(d) {
    const pl = plano(d), out = [], lin = l => l.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ');
    for (const { f, pts } of pl.formas) {
      out.push(f.f === 'toro' ? `<polygon points="${lin(pts)}" fill="none" stroke="${pinta(f)}" stroke-width="${f.id === 'llanta' || f.id === 'volante' ? 5 : 2}"/>`
        : `<polygon data-prueba="1" points="${lin(pts)}" fill="${pinta(f)}" fill-opacity="${f.op || 1}" stroke="currentColor" stroke-opacity="${f.id === 'col-dU' ? 1 : 0.35}" stroke-width="${f.id === 'col-dU' ? 1.6 : 0.8}"/>`);
    }
    for (const p of pl.particulas) out.push(`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="1.2" fill="${OBJ.aceroOsc}"/>`);
    for (const f of pl.flechas) {
      const dx = f.a[0] - f.de[0], dy = f.a[1] - f.de[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = Math.min(7, L * 0.5), c = VAR[f.col] ? `var(--${f.col}, ${VAR[f.col]})` : 'currentColor';
      out.push(`<g class="kit-flecha"><line x1="${n1(f.de[0])}" y1="${n1(f.de[1])}" x2="${n1(f.a[0] - ux * s)}" y2="${n1(f.a[1] - uy * s)}" stroke="${c}" stroke-width="3"/><polygon points="${n1(f.a[0])},${n1(f.a[1])} ${n1(f.a[0] - ux * s - uy * s * 0.6)},${n1(f.a[1] - uy * s + ux * s * 0.6)} ${n1(f.a[0] - ux * s + uy * s * 0.6)},${n1(f.a[1] - uy * s - ux * s * 0.6)}" fill="${c}"/></g>`);
    }
    for (const r of pl.rotulos) out.push(`<text x="${n1(Math.max(32, Math.min(pl.W - 34, r.en[0])))}" y="${n1(r.en[1])}" text-anchor="middle" fill="${r.col ? `var(--${r.col}, ${VAR[r.col]})` : 'currentColor'}" stroke="var(--card, #fff)" stroke-width="3" paint-order="stroke" font-size="11" font-weight="700">${esc(r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // Qué arma la escena: el caso y las formas que tiene. Mientras no cambie, la animación solo mueve.
  const forma = d => { const s = escenario(d); return JSON.stringify([d.caso, s.formas.map(f => f.id), s.flechas.map(f => f.id), s.rotulos.map(r => r.id), s.particulas.length]); };

  // Separa los rótulos que se enciman: cajas { x, y, mw, mh } (centro y medio tamaño, en px). Empuja cada par por el eje donde
  // menos se pisan, por partes iguales, sin sacar ninguno del lienzo.
  function separar(cajas, W, H, aire = 3) {
    const c = cajas.map(b => Object.assign({}, b)), dentro = b => { b.x = Math.max(b.mw + 2, Math.min(W - b.mw - 2, b.x)); b.y = Math.max(b.mh + 2, Math.min(H - b.mh - 2, b.y)); };
    c.forEach(dentro);
    for (let k = 0; k < 80; k++) {
      let toca = false;
      for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
        const a = c[i], b = c[j], px = a.mw + b.mw + aire - Math.abs(a.x - b.x), py = a.mh + b.mh + aire - Math.abs(a.y - b.y);
        if (px <= 0.01 || py <= 0.01) continue;
        toca = true;
        if (px < py) { const s = (a.x <= b.x ? -1 : 1) * px / 2; a.x += s; b.x -= s; } else { const s = (a.y <= b.y ? -1 : 1) * py / 2; a.y += s; b.y -= s; }
        dentro(a); dentro(b);
      }
      if (!toca) break;
    }
    return c;
  }
  const DEL_FONDO = ['fondo', 'mango', 'cabeza', 'llave', 'boca', 'vastago', 'puno', 'llanta', 'aro', 'maza', 'rayo0', 'rayo1', 'rayo2', 'rayo3', 'rayo4', 'rayo5'];

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '']),
    distancia: d => DIST[d.caso] || 5.3,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta), s = escenario(d);
      const geo = {
        caja: () => new T.BoxGeometry(1, 1, 1), cil: f => new T.CylinderGeometry(1, 1, 1, Math.max(f.tam[0]) < 0.02 ? 10 : h.SEG, 1, f.id === 'pared' || f.id === 'balde'),
        toro: f => new T.TorusGeometry(1, f.id === 'llanta' || f.id === 'volante' ? 0.09 : f.tam[0] < 0.03 ? 0.4 : 0.05, 8, f.tam[0] < 0.03 ? 6 : 36),
      };
      const mallas = s.formas.map(f => {
        // El bloque de ΔU es del color del papel, opaco, y encima lleva sus rayas de tinta: rayado en claro y en oscuro.
        const rayado = f.id === 'col-dU';
        const o = !rayado && f.op && f.op < 1 ? { transparent: true, opacity: f.op, depthWrite: f.id.startsWith('col-') } : {};
        if (f.id === 'pared' || f.id === 'balde') o.side = T.DoubleSide;
        // En tema oscuro la tinta es clara: el tablero se oscurece para que W y ΔU resalten.
        const c = rayado ? h.varCss('--card', '#fffaf6') : f.col ? color(f.col) : f.mat === 'panel' && h.oscuro() ? '#5b5560' : OBJ[f.mat];
        const m = new T.Mesh(geo[f.f](f), f.luz ? new T.MeshBasicMaterial({ color: new T.Color(c) }) : h.material(c, o));
        if (f.orden) m.renderOrder = f.orden;
        // El tablero y lo que cuelga o se apoya en él no se dibujan cuando se mira desde atrás: taparían las máquinas.
        if (DEL_FONDO.includes(f.id) && !(d.caso === 'inflador' && f.id === 'mango')) {
          m.material.transparent = true; m.renderOrder = -1;
          m.onBeforeRender = () => { const ve = Math.cos(grupo.rotation.y) * Math.cos(grupo.rotation.x) > 0; m.material.opacity = ve ? 1 : 0; m.material.depthWrite = ve; };
        }
        if (f.dice) { m.userData.dice = true; m.userData.texto = f.dice; }
        if (rayado) {
          const r = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), h.material(color('tinta')), RAYAS_MAX);
          r.count = 0; r.frustumCulled = false; m.add(r); m.userData.rayas = r;
        }
        grupo.add(m); return m;
      });
      const sobre = m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; grupo.add(m); return m; };
      const flechas = s.flechas.map(f => ({ asta: sobre(new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 10), h.material(color(f.col)))), punta: sobre(new T.Mesh(new T.CylinderGeometry(0, 0.055, 1, 12), h.material(color(f.col)))) }));
      const V = p => new T.Vector3(...aEsc(p));
      const rotulos = s.rotulos.map(r => h.etiqueta(V(r.en), r.texto, r.col ? { color: r.col } : {}));
      let nube = null;
      if (s.particulas.length) { nube = new T.InstancedMesh(new T.SphereGeometry(0.012, 8, 6), h.material(OBJ.aceroOsc), s.particulas.length); nube.frustumCulled = false; nube.renderOrder = 2; grupo.add(nube); }
      // Al terminar cada cuadro (también al girar) se separan los rótulos que se pisan en la pantalla, antes de ubicarlos.
      const ultimo = mallas[0]; ultimo.frustumCulled = false;
      ultimo.onAfterRender = (renderer, esc3, camara) => {
        const q = grupo.userData.vivos, cv = renderer.domElement, W = cv.clientWidth, H = cv.clientHeight;
        if (!q || !q.base || !W || !H) return;
        const ndc = q.base.map(v => v.clone().applyMatrix4(grupo.matrixWorld).project(camara));
        const cajas = separar(ndc.map((v, i) => ({ x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, mw: q.rotulos[i].offsetWidth / 2, mh: q.rotulos[i].offsetHeight / 2 })), W, H);
        cajas.forEach((b, i) => h.moverEtiqueta(q.rotulos[i], grupo.worldToLocal(new T.Vector3(b.x / W * 2 - 1, 1 - b.y / H * 2, ndc[i].z).unproject(camara))));
      };
      grupo.userData.vivos = { mallas, flechas, rotulos, nube, frio: new T.Color(OBJ.gas), calor: new T.Color(color('c-h')) };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: mallas.filter(m => m.userData.dice), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const s = escenario(d), V = p => new T.Vector3(...aEsc(p)), arriba = new T.Vector3(0, 1, 0);
      s.formas.forEach((f, i) => {
        const m = q.mallas[i];
        m.position.copy(V(f.en)); m.rotation.set(...f.rot);
        if (f.f === 'toro') m.scale.setScalar(f.tam[0] * K); else m.scale.set(f.tam[0] * K, f.tam[1] * K, f.tam[2] * K);
        m.visible = f.tam[1] > 2e-5;
        if (f.calor !== undefined) m.material.color.copy(q.frio).lerp(q.calor, 0.75 * f.calor);
        if (f.id === 'gas') m.userData.texto = f.dice;
        if (m.userData.rayas) {
          // Las rayas viven dentro de la caja de ΔU (de −0,5 a 0,5 de su alto): cada una en su tramo, un poco más ancha.
          const r = m.userData.rayas, alto = f.tam[1], M = new T.Matrix4(), rs = alto > 2e-5 ? rayas(alto) : [];
          rs.forEach(([y0, y1], i) => { M.makeScale(1.03, (y1 - y0) / alto, 1.03).setPosition(0, (y0 + y1) / 2 / alto - 0.5, 0); r.setMatrixAt(i, M); });
          r.count = rs.length; r.instanceMatrix.needsUpdate = true;
        }
      });
      s.flechas.forEach((f, i) => {
        const w = q.flechas[i]; w.asta.visible = w.punta.visible = !f.oculta; if (f.oculta) return;
        const de = V(f.de), v = V(f.a).sub(de), L = v.length(), u = v.normalize(), pt = Math.min(0.12, L * 0.5);
        w.asta.position.copy(de).addScaledVector(u, (L - pt) / 2); w.asta.scale.set(1, L - pt, 1); w.asta.quaternion.setFromUnitVectors(arriba, u);
        w.punta.position.copy(de).addScaledVector(u, L - pt / 2); w.punta.scale.set(1, pt, 1); w.punta.quaternion.copy(w.asta.quaternion);
      });
      q.base = s.rotulos.map(r => V(r.en));
      s.rotulos.forEach((r, i) => h.moverEtiqueta(q.rotulos[i], q.base[i], r.texto));
      if (q.nube) { const M = new T.Matrix4(); s.particulas.forEach((p, i) => { const v = aEsc(p); M.makeTranslation(v[0], v[1], v[2]); q.nube.setMatrixAt(i, M); }); q.nube.instanceMatrix.needsUpdate = true; }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-termo-3d', dibujar, alt, montar, plano, girar, forma, escenario, separar, rayas, RAYA, OBJ, VAR, SPEC };
});
