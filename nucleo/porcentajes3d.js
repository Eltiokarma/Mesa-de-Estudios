/*
 * Escenas 3D de Porcentajes (Mesa 8, 22 dic 2026; docs/3d.md): calcula y ubica lo que dibuja la pieza «ari-porcentaje-3d» y
 * lo que miden la lectura y los retos de la mesa «Tres medidas que cambian» (aritmetica.porcentajes). Sin DOM.
 *
 *   escena({ caso, l, a, h, t }) → { datos, paso, listo, cuenta, medidas, volumen, inicial, porciento, … }
 *     caso  'cubitos'  un bloque de 10 × 10 × 10 cubitos: cada capa que entra o sale es el 10 % de una medida
 *           'piscina'  10 × 5 × 2 m (100 m³); el alto es la profundidad: desde arriba no se ve
 *           'empaque'  una caja de cereal de 20 × 6 × 30 cm junto a la de antes: de frente no se ve el ancho (el fondo)
 *           'camion'   una caja de carga de 5 × 2 × 2 m: de costado no se ve el ancho; por detrás no se ve el largo
 *           'casas'    dos maquetas de 5 × 5 × 4 cm (100 cm³) con los mismos cambios: A empieza por el largo; B, por el alto
 *     l, a, h  cambio de largo, ancho y alto, en % (−50 a 50); t de 0 a 1: los cambios ocurren uno después de otro.
 *   paso cuenta los cambios ya terminados (0 a 3) y enCurso dice cuál se está haciendo (−1 si ninguno): los números de la
 *   lectura y de los rótulos son siempre los de un cambio completo, no los de una figura a medio crecer.
 *   tDePaso(s): el control «Paso» de la mesa va de 0 a 3; en cada entero s hay s cambios terminados.
 * Si alguna medida termina en el 60 % o menos, las tres van en un solo rótulo delante (juntas): sueltas taparían el cuerpo.
 *
 * El cuerpo se arma con piezas que no se pisan y suman el volumen (piezasDe): lo que queda del inicial y, por cada medida que
 * creció, una losa que abarca lo que dejaron los cambios anteriores. El contorno (tipo 'marco') es el tamaño inicial.
 * Cada escena es una lista de cuerpos { id, tipo: 'caja' | 'cil' | 'esf' | 'disco' | 'cono' | 'marco', en, tam, rx, rz (radianes),
 * mat | color, opaco, rejilla, oculto } y una de rótulos { en, texto, color, oculto }. Todo a escala dentro de su caso.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Porcentajes3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['cubitos', 'piscina', 'empaque', 'camion', 'casas'];
  const BASE = { cubitos: [10, 10, 10], piscina: [10, 5, 2], empaque: [20, 6, 30], camion: [5, 2, 2], casas: [5, 5, 4] };
  const UNIDAD = { cubitos: ['', 'cubitos'], piscina: ['m', 'm³'], empaque: ['cm', 'cm³'], camion: ['m', 'm³'], casas: ['cm', 'cm³'] };
  const NOMBRE = ['Largo', 'Ancho', 'Alto'];
  const ORDEN = [0, 1, 2], REVES = [2, 1, 0];
  const TRAMOS = [[0.08, 0.26], [0.36, 0.54], [0.64, 0.82]];   // cuándo ocurre cada cambio
  const limpio = x => Math.round(x * 1e6) / 1e6;
  const f = (x, d = 2) => {
    const [e, dec] = String(Math.round(Math.abs(x) * 10 ** d) / 10 ** d).split('.');
    return `${x < 0 ? '−' : ''}${e.length > 4 ? e.replace(/\B(?=(\d{3})+$)/g, ' ') : e}${dec ? `,${dec}` : ''}`;
  };
  const cambioTxt = p => (p ? `${p > 0 ? '+' : '−'}${Math.abs(p)} %` : 'igual');
  const suave = s => { const x = Math.max(0, Math.min(1, s)); return x * x * (3 - 2 * x); };
  const tras = (base, p, i) => limpio(base[i] * (100 + p[i]) / 100);
  const volumen = m => limpio(m[0] * m[1] * m[2]);

  // Medidas con los n primeros cambios hechos, en ese orden.
  const conCambios = (base, p, orden, n) => base.map((b, i) => (orden.indexOf(i) < n ? tras(base, p, i) : b));
  // Medidas en el instante t (para el dibujo): el cambio en curso avanza de a poco.
  const enInstante = (base, p, orden, t) => base.map((b, i) => { const [x, y] = TRAMOS[orden.indexOf(i)]; return b + (tras(base, p, i) - b) * suave((t - x) / (y - x)); });
  // Cuántos cambios ya terminaron (0 a 3) y cuál está en curso (−1 si ninguno).
  const pasoDe = t => TRAMOS.filter(([, y]) => t >= y - 1e-9).length;
  const enCursoDe = t => TRAMOS.findIndex(([x, y]) => t > x + 1e-9 && t < y - 1e-9);
  // Del control «Paso» (0 a 3) al instante t: la primera mitad de cada paso espera y la segunda hace el cambio.
  const NODOS = [0, ...TRAMOS.flat()];   // t en s = 0; 0,5; 1; 1,5; 2; 2,5; 3
  const tDePaso = s => { const x = Math.max(0, Math.min(3, s)) * 2, k = Math.min(5, Math.floor(x)); return limpio(NODOS[k] + (NODOS[k + 1] - NODOS[k]) * (x - k)); };

  // Piezas que llenan el cuerpo sin pisarse. Cada una: { k: −1 (lo que queda del inicial) o la medida que creció, de, a }, en
  // unidades del caso, desde la esquina fija. Con «centrada» = i, la medida i crece por los dos lados y su losa va en dos partes.
  function piezasDe(base, act, orden, centrada = -1) {
    const tramo = (i, n) => (i === centrada ? [-n / 2, n / 2] : [0, n]), min = base.map((b, i) => Math.min(b, act[i]));
    const arma = (k, lado) => {
      const de = [], a = [];
      for (const i of ORDEN) {
        let r;
        if (i !== k) r = tramo(i, k >= 0 && orden.indexOf(i) < orden.indexOf(k) ? act[i] : min[i]);
        else if (i === centrada) r = lado ? [base[i] / 2, act[i] / 2] : [-act[i] / 2, -base[i] / 2];
        else r = [base[i], act[i]];
        de.push(r[0]); a.push(r[1]);
      }
      return { k, id: `${'lah'[k] || 'queda'}${lado || ''}`, de, a, vacia: k >= 0 && !(act[k] > base[k] + 1e-9) };
    };
    const s = [arma(-1, 0)];
    for (const k of orden) { s.push(arma(k, 0)); if (k === centrada) s.push(arma(k, 1)); }
    return s;
  }
  // De medidas (largo, ancho, alto) a la escena (x a la derecha, y arriba, z hacia el frente): el ancho va hacia el fondo.
  function caja(de, a, op = {}) {
    const o = op.o || [0, 0, 0], sy = op.baja ? -1 : 1;
    return { en: [o[0] + (de[0] + a[0]) / 2, o[1] + sy * (de[2] + a[2]) / 2, o[2] - (de[1] + a[1]) / 2], tam: [a[0] - de[0], a[2] - de[2], a[1] - de[1]].map(x => Math.max(0, x)) };
  }
  function cuerpo(base, act, orden, op) {
    const id = op.id || '';
    const c = piezasDe(base, act, orden, op.centrada).map(q => Object.assign({ id: id + q.id, tipo: 'caja', rejilla: op.rejilla, oculto: q.vacia, opaco: op.opaco },
      q.k < 0 ? { mat: op.mat } : { color: 'c-i' }, caja(q.de, q.a, op)));
    const m = i => (i === op.centrada ? [-base[i] / 2, base[i] / 2] : [0, base[i]]);
    c.push(Object.assign({ id: `${id}marco`, tipo: 'marco', color: 'c-o' }, caja(ORDEN.map(i => m(i)[0]), ORDEN.map(i => m(i)[1]), op)));
    return c;
  }
  const caj = (id, en, tam, mat, mas) => Object.assign({ id, tipo: 'caja', en, tam, mat }, mas);
  const cil = (id, en, tam, mat, mas) => Object.assign({ id, tipo: 'cil', en, tam, mat }, mas);

  const ARMA = {
    cubitos(base, act) {
      const e = act.map(x => Math.round(x));   // entran y salen capas enteras
      const c = cuerpo(base, e, ORDEN, { mat: 'cubo', rejilla: 1 });
      c.push(caj('charola', [7.5, -0.4, -7.5], [17, 0.6, 17], 'madera'), caj('bordeIzq', [-1.2, 0, -7.5], [0.6, 1.4, 17.6], 'maderaOsc'),
        caj('bordeDer', [16.2, 0, -7.5], [0.6, 1.4, 17.6], 'maderaOsc'), caj('bordeFon', [7.5, 0, -16.3], [18, 1.4, 0.6], 'maderaOsc'), caj('bordeFre', [7.5, 0, 1.3], [18, 1.4, 0.6], 'maderaOsc'));
      return { c, act: e, o: [0, 0, 0], sep: 1.6, centro: [7, 5, -7], escala: 0.215, vista: { giro: -34, inclinacion: 24 } };
    },
    piscina(base, act) {
      const [x, a, p] = act, X0 = -5, X1 = 16.2, Z1 = -9.5, F = 4, op = { baja: 1, mat: 'agua', opaco: 0.62 }, c = [];
      // El terreno va cortado por delante, como una maqueta: así se ve la profundidad.
      const bloque = (id, x0, x1, z0, z1, y1) => { c.push(caj(`tierra${id}`, [(x0 + x1) / 2, (y1 - 0.25 - F) / 2, (z0 + z1) / 2], [x1 - x0, F + y1 - 0.25, z0 - z1], 'tierra'));
        c.push(caj(`tapa${id}`, [(x0 + x1) / 2, y1 - 0.125, (z0 + z1) / 2], [x1 - x0, 0.25, z0 - z1], y1 < 0 ? 'loseta' : 'pasto')); };
      bloque('I', X0, 0, 0, Z1, 0); bloque('D', x, X1, 0, Z1, 0); bloque('F', 0, x, -a, Z1, 0); bloque('P', 0, x, 0, -a, -p);
      c.push(...cuerpo(base, act, ORDEN, op));
      c.push(cil('parante', [-2.6, 1.5, -5], [0.12, 3, 0.12], 'blanco'), { id: 'sombrilla', tipo: 'cono', en: [-2.6, 3.1, -5], tam: [3.6, 0.9, 3.6], mat: 'tela' },
        caj('tumbona', [-2.6, 0.35, -2.3], [2.4, 0.18, 0.9], 'blanco'), caj('respaldo', [-4, 0.7, -2.3], [0.9, 0.14, 0.9], 'blanco', { rz: -0.9 }),
        cil('escA', [0.45, 0.1, -0.9], [0.1, 1.5, 0.1], 'metal'), cil('escB', [0.45, 0.1, -1.7], [0.1, 1.5, 0.1], 'metal'), caj('peldano', [0.45, -0.3, -1.3], [0.1, 0.1, 0.8], 'metal'));
      return { c, act, o: [0, 0, 0], baja: 1, sep: 0.7, centro: [5.6, -0.9, -4.2], escala: 0.3, vista: { giro: -24, inclinacion: 30 } };
    },
    empaque(base, act) {
      const X = 32, c = [], frente = (id, x0, m, y) => c.push(
        caj(`${id}franja`, [x0 + m[0] / 2, m[2] * 0.79, 0.06], [m[0] * 0.98, m[2] * 0.2, 0.12], 'marca'),
        { id: `${id}tazon`, tipo: 'disco', en: [x0 + m[0] / 2, m[2] * 0.36, 0.08], tam: [m[0] * 0.62, m[2] * 0.4, 0.16], mat: 'blanco' },
        { id: `${id}hojuelas`, tipo: 'disco', en: [x0 + m[0] / 2, m[2] * 0.38, 0.14], tam: [m[0] * 0.46, m[2] * 0.28, 0.2], mat: 'hojuela' });
      c.push(caj('repisa', [23.5, -0.8, -4.5], [80, 1.6, 15], 'madera'), caj('canto', [23.5, -0.8, 3.3], [80, 2.2, 0.6], 'maderaOsc'),
        cil('lata', [-9.5, 6, -4.5], [9, 12, 9], 'cabina'), cil('lataBorde', [-9.5, 12.1, -4.5], [9.3, 0.7, 9.3], 'metal'), cil('lataFaja', [-9.5, 6, -4.5], [9.15, 5, 9.15], 'tela'));
      c.push(Object.assign(caj('antes', [], [], 'carton'), caja([0, 0, 0], base))); frente('a', 0, base);
      c.push(...cuerpo(base, act, ORDEN, { mat: 'carton', o: [X, 0, 0] })); frente('n', X, act);
      return { c, act, o: [X, 0, 0], sep: 4.4, centro: [25, 19, -4], escala: 0.082, vista: { giro: -32, inclinacion: 18 },
        r: [{ en: [10, base[2] + 3, -3], texto: 'Antes', color: 'c-o' }] };
    },
    camion(base, act) {
      const [x, a, h] = act, y0 = 1.05, c = cuerpo(base, act, ORDEN, { mat: 'lona', o: [0, y0, 0], centrada: 1 });
      c.forEach(q => { if (q.tipo === 'caja' && q.color) q.opaco = 0.5; });   // la losa del ancho tapa el costado entero: así se ve lo que hay detrás
      c.push(caj('pista', [2.4, -0.06, 0], [12.4, 0.12, 5.2], 'pista'), ...[0, 1, 2, 3].map(i => caj(`raya${i}`, [-2.4 + 3.2 * i, 0.01, 2.2], [1.5, 0.03, 0.14], 'blanco')),
        caj('chasis', [(x - 2) / 2, 0.9, 0], [x + 2, 0.24, 1.1], 'maderaOsc'), caj('cabina', [-1.1, 1.65, 0], [1.6, 1.6, 1.9], 'cabina'), caj('capo', [-2.15, 1.25, 0], [0.6, 0.8, 1.8], 'cabina'),
        caj('parabrisas', [-1.92, 2.05, 0], [0.06, 0.6, 1.6], 'vidrio'), ...[1, -1].map((s, i) => caj(`ventana${i}`, [-1.25, 2, s * 0.96], [0.8, 0.55, 0.04], 'vidrio')),
        ...[1, -1].flatMap((s, i) => [-1.5, x * 0.62, x * 0.62 + 0.92].map((w, j) => cil(`rueda${i}${j}`, [w, 0.42, s * 0.7], [0.84, 0.34, 0.84], 'llanta', { rx: Math.PI / 2 }))));
      return { c, act, o: [0, y0, 0], centrada: 1, sep: 0.5, centro: [2.3, 1.75, 0], escala: 0.56, vista: { giro: -36, inclinacion: 20 } };
    },
    casas(base, act, p, t) {
      const X = 10.4, act2 = enInstante(base, p, REVES, t), c = [caj('mesa', [9, -0.25, -3.6], [20.4, 0.5, 11], 'madera')];
      const casa = (id, x0, m, orden) => {
        c.push(caj(`${id}cartulina`, [x0 + 3.8, 0.02, -3.6], [9, 0.05, 9.4], 'pasto'), ...cuerpo(base, m, orden, { id, mat: 'muro', o: [x0, 0, 0] }));
        c.push(caj(`${id}puerta`, [x0 + m[0] * 0.3, m[2] * 0.24, 0.03], [m[0] * 0.2, m[2] * 0.48, 0.08], 'maderaOsc'), caj(`${id}ventana`, [x0 + m[0] * 0.68, m[2] * 0.5, 0.03], [m[0] * 0.3, m[2] * 0.26, 0.08], 'vidrio'),
          caj(`${id}techo`, [x0 + m[0] / 2, m[2] + 0.1, -m[1] / 2], [m[0] + 0.3, 0.2, m[1] + 0.3], 'teja'), cil(`${id}tanque`, [x0 + m[0] * 0.3, m[2] + 0.65, -m[1] * 0.6], [0.9, 0.9, 0.9], 'llanta'));
      };
      casa('A', 0, act, ORDEN); casa('B', X, act2, REVES);
      return { c, act, act2, o: [0, 0, 0], sep: 1.1, centro: [9, 2.2, -3], escala: 0.31, vista: { giro: -20, inclinacion: 26 }, X };
    },
  };

  function escena(v) {
    const caso = CASOS.includes(v.caso) ? v.caso : 'cubitos', base = BASE[caso], [u, u3] = UNIDAD[caso], t = v.t === undefined ? 1 : v.t;
    const p = [v.l || 0, v.a || 0, v.h || 0], paso = pasoDe(t), listo = paso === 3, enCurso = enCursoDe(t);
    const inicial = volumen(base), medidas = conCambios(base, p, ORDEN, paso), final = conCambios(base, p, ORDEN, 3);
    const vol = volumen(medidas), volFinal = volumen(final);
    const e = ARMA[caso](base, enInstante(base, p, ORDEN, t), p, t), act = e.act, o = e.o, sy = e.baja ? -1 : 1;
    const con = (n, i) => `${NOMBRE[i]}: ${f(n > i ? final[i] : base[i])}${u ? ` ${u}` : ''}`;
    // Cada rótulo va en su arista, fuera del cuerpo: el largo, delante; el ancho, a la derecha; el alto, a la izquierda.
    const z0 = o[2] + (e.centrada === 1 ? act[1] / 2 : 0), r = [
      { en: [o[0] + act[0] / 2, o[1] + (e.baja ? sy * act[2] : 0) - e.sep * (e.baja ? 0.4 : 0.2), z0 + e.sep], texto: con(paso, 0), color: 'c-i' },
      { en: [o[0] + act[0] + e.sep, o[1] + (e.baja ? 0.5 : 0), z0 - act[1] / 2 - e.sep * 0.5], texto: con(paso, 1), color: 'c-i' },
      { en: [o[0] - e.sep * 0.6, o[1] + sy * act[2] / 2, z0 + e.sep * 0.4], texto: con(paso, 2), color: 'c-i' }];
    // Cuerpo chico: los tres rótulos sueltos lo taparían. Van juntos en el del largo, delante; los otros dos se esconden.
    const juntas = final.some((x, i) => x <= base[i] * 0.6 + 1e-9);
    if (juntas && caso !== 'casas') { r[0].texto = `${medidas.map(q => f(q)).join(' × ')}${u ? ` ${u}` : ''}`; r[1].oculto = r[2].oculto = true; }
    let dos = null;
    if (caso === 'casas') {
      const mB = conCambios(base, p, REVES, paso), a = 100 * vol / inicial, b = 100 * volumen(mB) / inicial;
      dos = { a: limpio(a), b: limpio(b), medidasB: mB };
      // Dos casas: las tres medidas van juntas, delante de cada una, para no tapar las maquetas.
      const junta = (m, x) => ({ en: [x, -0.4, 2], texto: `${m.map(q => f(q)).join(' × ')} cm`, color: 'c-i' });
      r.splice(0, 3, junta(medidas, act[0] / 2), junta(mB, e.X + e.act2[0] / 2));
      r.push({ en: [act[0] / 2, act[2] + 2, -act[1] / 2], texto: `A: ${f(vol)} ${u3}`, color: 'c-f' }, { en: [e.X + e.act2[0] / 2, e.act2[2] + 2, -e.act2[1] / 2], texto: `B: ${f(volumen(mB))} ${u3}`, color: 'c-f' });
    } else {
      r.push({ en: [o[0] + act[0] / 2, o[1] + (e.baja ? 0 : act[2]) + e.sep * 1.1, z0 - act[1] / 2], texto: `${f(vol)} ${u3}`, color: 'c-f' });
    }
    if (e.r) r.push(...e.r);
    const producto = m => m.map(x => f(x)).join(' × ');
    const alt = `${{ cubitos: 'Un bloque de cubitos en una charola', piscina: 'Una piscina en un terreno cortado por delante', empaque: 'Dos cajas de cereal en una repisa, la de antes y la nueva', camion: 'Un camión con su caja de carga', casas: 'Dos maquetas de casa con los mismos cambios en distinto orden' }[caso]}. `
      + `Antes medía ${producto(base)}${u ? ` ${u}` : ''}; ${paso ? 'ahora mide' : 'todavía mide'} ${producto(medidas)}${u ? ` ${u}` : ''}: ${f(vol)} ${u3}. El contorno muestra el tamaño inicial.`;
    return { caso, p, paso, listo, enCurso, juntas, base, medidas, final, inicial, volumen: vol, volFinal, porciento: limpio(100 * vol / inicial), porcientoFinal: limpio(100 * volFinal / inicial), dos,
      unidad: u3, unidadMedida: u, producto: producto(medidas), productoInicial: producto(base),
      datos: { caso, vista: e.vista, distancia: 8.8, centro: e.centro, escala: e.escala, alt, cuerpos: e.c, rotulos: r } };
  }
  return { CASOS, BASE, NOMBRE, ORDEN, REVES, TRAMOS, escena, piezasDe, conCambios, enInstante, pasoDe, enCursoDe, tDePaso, volumen, f, cambioTxt };
});
