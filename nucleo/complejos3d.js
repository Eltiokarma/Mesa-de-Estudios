/*
 * Escenas 3D de Números complejos (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «El plano complejo
 * se vuelve lugar» (algebra.numeros-complejos) en lo que dibuja la pieza «alg-complejos-3d» y en lo que miden su lectura
 * y sus retos. Las cuentas exactas (multiplicar, sumar, conjugar, módulo) salen de plantillas/numeros-complejos/motor.js.
 *
 *   escena({ caso, a, b, t }) → { datos, z, res, modulo, … }   z = a + bi (enteros, b ≥ 1); t de 0 a 8
 *     'escalera'   caracol: cada piso multiplica por i (90°); t es el piso. Plano complejo acostado, Re a la derecha, Im al fondo
 *     'lago'       un cerro con la cima en z y su reflejo en z̄. Plano complejo parado: el agua es el eje real
 *     'patio'      caminata z y después w = 2 − 2i; el mástil del final mide |z + w|
 *     'puente'     p(x) = (x − a)² + b²: el cable cuelga sobre los x reales y el arco, en x = a + si, toca el piso en a ± bi;
 *                  la cuenta va escrita sobre el cable (out.altura), porque la unidad no enseña ecuaciones cuadráticas
 * Coordenadas: x a la derecha, y arriba, z hacia el que mira. En el puente la altura va a un tercio (ALTO).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/numeros-complejos/motor.js') : () => root.MotorComplejos);
  if (nodo) module.exports = api;
  else root.Complejos3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['escalera', 'lago', 'patio', 'puente'];
  const W = { re: 2, im: -2 }, PISO = 0.75, ALTO = 1 / 3, T_MAX = 8;
  const num = s => (s.num && s.num.re !== undefined ? { re: s.num.re, im: s.num.im } : { re: s.re, im: s.im });
  const op = (n, o) => { const q = num(motor()[n](o)); return { re: q.re + 0, im: q.im + 0 }; };
  const men = n => (n < 0 ? '−' : '') + String(Math.round(Math.abs(n) * 100) / 100).replace('.', ',');
  function texto(z) {
    const re = Math.round(z.re * 100) / 100, im = Math.round(z.im * 100) / 100, c = Math.abs(im) === 1 ? '' : men(Math.abs(im));
    if (!im) return men(re);
    if (!re) return `${im < 0 ? '−' : ''}${c}i`;
    return `${men(re)} ${im < 0 ? '−' : '+'} ${c}i`;
  }
  const modulo = z => Math.hypot(z.re, z.im);
  // El módulo como se lee: exacto si es entero; si no, la raíz y su valor redondeado (√2 ≈ 1,41).
  function moduloTexto(z) { const n = z.re * z.re + z.im * z.im, r = Math.sqrt(n); return Number.isInteger(r) ? men(r) : `√${n} ≈ ${men(r)}`; }
  // La altura del puente, (x − a)² + b², con los números de z = a + bi: «(x − 1)² + 4», «(x + 3)² + 9», «x² + 9».
  const altura = z => `${z.re ? `(x ${z.re < 0 ? '+' : '−'} ${Math.abs(z.re)})²` : 'x²'} + ${z.im * z.im}`;
  // z multiplicado n veces por i, con el motor de la plantilla.
  function girado(z, n) { let q = z; for (let k = 0; k < n; k++) q = op('multiplicar', { z: q, w: { re: 0, im: 1 } }); return q; }
  // Punto del plano complejo acostado, a la altura h.
  const pl = (z, h) => [z.re, h || 0, -z.im];
  const persona = (p, movil) => [
    { tipo: 'cono', en: [p[0], p[1] + 0.4, p[2]], tam: [0.5, 0.8, 0.5], mat: 'ropa', movil },
    { tipo: 'esfera', en: [p[0], p[1] + 0.92, p[2]], tam: [0.4, 0.4, 0.4], mat: 'piel', movil }];
  const arbol = (x, z, s) => [
    { tipo: 'cilindro', en: [x, 0.25 * s, z], tam: [0.16 * s, 0.5 * s, 0.16 * s], mat: 'tronco' },
    { tipo: 'cono', en: [x, 1.1 * s, z], tam: [0.95 * s, 1.4 * s, 0.95 * s], mat: 'hoja' }];
  const ejes = (n, h) => [{ pts: [[-n, h, 0], [n, h, 0]], mat: 'eje', r: 0.025 }, { pts: [[0, h, n], [0, h, -n]], mat: 'eje', r: 0.025 }];

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'escalera', z = { re: val.a, im: val.b }, t = Math.max(0, Math.min(T_MAX, val.t || 0));
    const m = modulo(z), objetos = [], curvas = [], flechas = [], rotulos = [], out = { caso, z, t, modulo: m };
    let vista, distancia, centro, escala, alt;
    if (caso === 'escalera') {
      const n = Math.floor(t + 1e-9), ang = Math.atan2(z.im, z.re), g = ang + t * Math.PI / 2, h = t * PISO;
      const exacto = Math.abs(t - Math.round(t)) < 1e-9;
      const q = { re: m * Math.cos(g), im: m * Math.sin(g) };
      out.pisos = n; out.res = girado(z, n); out.exacto = exacto; out.punta = q;
      objetos.push({ tipo: 'cilindro', en: [0, -0.08, 0], tam: [10, 0.14, 10], mat: 'losa' });
      objetos.push({ tipo: 'cilindro', en: [0, 4 * PISO + 0.35, 0], tam: [0.26, 8 * PISO + 0.9, 0.26], mat: 'acero' });
      for (let k = 0; k < 32; k++) {
        const c = ang + (k + 0.5) * Math.PI / 8;
        objetos.push({ tipo: 'caja', en: [m / 2 * Math.cos(c), (k + 0.5) / 4 * PISO - 0.09, -m / 2 * Math.sin(c)], tam: [m, 0.1, Math.min(1.5, m * 0.38)], rot: [0, c, 0], mat: k % 4 === 0 ? 'peldanoPiso' : 'peldano' });
      }
      curvas.push(...ejes(4.7, 0.02));
      for (const p of persona(pl(q, h), true)) objetos.push(p);
      flechas.push({ id: 'z', de: pl({ re: 0, im: 0 }, 0.06), a: pl(z, 0.06), color: 'c-o', rotulo: `z = ${texto(z)}` });
      flechas.push({ id: 'g', de: [0, h + 0.05, 0], a: pl(q, h + 0.05), color: 'c-f', rotulo: exacto ? `piso ${n}: ${texto(out.res)}` : `piso ${n}`, oculta: t < 0.02 });
      rotulos.push({ en: [5, 0.1, 0], texto: 'Re' }, { en: [0, 0.1, -5], texto: 'Im' });
      // Con |z| grande los peldaños se alargan: la escena se achica para que el caracol entero quepa en el cuadro.
      vista = { giro: -24, inclinacion: 30 }; distancia = 9.4; centro = [0, 2.5, 0]; escala = 0.52 * Math.min(1, 3 / m);
      alt = `Una escalera de caracol: z = ${texto(z)} gira 90° en cada piso. En el piso ${n} apunta a ${texto(out.res)}.`;
    } else if (caso === 'lago') {
      const c = op('conjugado', { z }), s = t / T_MAX, y = z.im * (1 - 2 * s);
      out.res = c;
      objetos.push({ tipo: 'caja', en: [0, 0, 0.9], tam: [9.4, 0.03, 5.2], mat: 'agua', op: 0.5 });
      objetos.push({ tipo: 'caja', en: [0, -0.06, -2.6], tam: [9.4, 0.3, 1.8], mat: 'pasto' });
      const r = 1.15 + z.im * 0.35;
      for (const [sg, o] of [[1, 1], [-1, 0.45]]) {
        const rot = sg < 0 ? [Math.PI, 0, 0] : [0, 0, 0];
        objetos.push({ tipo: 'cono', en: [z.re, sg * z.im / 2, 0], tam: [2 * r, z.im, 2 * r], rot, mat: 'cerro', op: o });
        objetos.push({ tipo: 'cono', en: [z.re, sg * z.im * 0.855, 0], tam: [2 * r * 0.3, z.im * 0.3, 2 * r * 0.3], rot, mat: 'nieve', op: sg < 0 ? 0.6 : 1 });
      }
      const lado = z.re > 0 ? -1 : 1;
      objetos.push(...arbol(lado * 3.6, -2.4, 1), ...arbol(lado * 2.5, -2.7, 1.2), ...arbol(-lado * 4.1, -2.5, 0.9));
      objetos.push({ tipo: 'caja', en: [lado * 2.6, 0.14, 2], tam: [1.1, 0.22, 0.45], mat: 'tronco' }, { tipo: 'cono', en: [lado * 2.6, 0.8, 2], tam: [0.7, 1.1, 0.08], mat: 'nieve' });
      objetos.push({ tipo: 'esfera', en: [z.re, y, 0], tam: [0.24, 0.24, 0.24], color: 'c-f', movil: true, sobre: true });
      curvas.push({ pts: [[z.re, z.im, 0], [z.re, -z.im, 0]], mat: 'eje', r: 0.02, sobre: true }, { pts: [[-4.7, 0.03, 0], [4.7, 0.03, 0]], mat: 'eje', r: 0.025 }, { pts: [[0, -3.4, 0], [0, 3.4, 0]], mat: 'eje', r: 0.025 });
      flechas.push({ id: 'z', de: [0, 0, 0], a: [z.re, z.im, 0], color: 'c-o', rotulo: `z = ${texto(z)}` });
      flechas.push({ id: 'c', de: [0, 0, 0], a: [z.re, c.im, 0], color: 'c-f', rotulo: `z̄ = ${texto(c)}` });
      rotulos.push({ en: [4.6, 0.1, 0], texto: 'Re' }, { en: [0, 3.6, 0], texto: 'Im' });
      vista = { giro: -22, inclinacion: 12 }; distancia = 9.2; centro = [0, 0, 0]; escala = 0.52;
      alt = `Un cerro con la cima en z = ${texto(z)} y su reflejo en el lago, con la cima en ${texto(c)}.`;
    } else if (caso === 'patio') {
      const s = op('sumar', { z, w: W }), ms = modulo(s), k1 = Math.min(1, t / 3), k2 = Math.max(0, Math.min(1, (t - 3) / 3)), k3 = Math.max(0, Math.min(1, (t - 6) / 1));
      const p = { re: z.re * k1 + W.re * k2, im: z.im * k1 + W.im * k2 };
      out.res = s; out.moduloRes = ms; out.moduloTexto = moduloTexto(s); out.camina = p;
      objetos.push({ tipo: 'caja', en: [0, -0.08, 0], tam: [11, 0.14, 8], mat: 'losa' });
      for (let x = -5; x <= 5; x++) if (x) curvas.push({ pts: [[x, 0, -4], [x, 0, 4]], mat: 'junta', r: 0.012 });
      for (let y = -3; y <= 3; y++) if (y) curvas.push({ pts: [[-5.5, 0, y], [5.5, 0, y]], mat: 'junta', r: 0.012 });
      curvas.push({ pts: [[-5.4, 0.01, 0], [5.4, 0.01, 0]], mat: 'eje', r: 0.025 }, { pts: [[0, 0.01, 4], [0, 0.01, -4]], mat: 'eje', r: 0.025 });
      objetos.push({ tipo: 'cilindro', en: [0, 0.12, 0], tam: [0.8, 0.24, 0.8], mat: 'acero' }, { tipo: 'cilindro', en: [0, 0.25, 0], tam: [0.62, 0.02, 0.62], mat: 'agua' });
      objetos.push(...arbol(-4.7, -3.3, 1), ...arbol(4.7, -3.3, 1.1), ...arbol(-4.7, 3.3, 0.8));
      if (ms > 0) objetos.push({ tipo: 'cilindro', en: [s.re, ms / 2, -s.im], tam: [0.1, ms, 0.1], color: 'c-f' }, { tipo: 'caja', en: [s.re + 0.4, ms - 0.22, -s.im], tam: [0.75, 0.42, 0.05], color: 'c-f' });
      objetos.push(...persona(pl(p, 0), true));
      flechas.push({ id: 'z', de: [0, 0.08, 0], a: pl({ re: z.re * k1, im: z.im * k1 }, 0.08), color: 'c-o', rotulo: `z = ${texto(z)}`, oculta: k1 < 0.05 });
      flechas.push({ id: 'w', de: pl(z, 0.08), a: pl(p, 0.08), color: 'c-i', rotulo: `w = ${texto(W)}`, oculta: k2 < 0.05 });
      flechas.push({ id: 's', de: [0, 0.12, 0], a: pl({ re: s.re * k3, im: s.im * k3 }, 0.12), color: 'c-f', rotulo: `z + w = ${texto(s)}`, oculta: k3 < 0.05 || ms === 0 });
      rotulos.push({ en: [5.5, 0.1, 0], texto: 'Re' }, { en: [0, 0.1, -4.2], texto: 'Im' });
      vista = { giro: -14, inclinacion: 50 }; distancia = 9.2; centro = [0, 0.6, 0]; escala = 0.45;
      alt = `Una caminata en un patio: el tramo z = ${texto(z)} y el tramo w = ${texto(W)} terminan en ${texto(s)}, a ${moduloTexto(s)} del origen. El mástil mide lo mismo.`;
    } else {
      const L = z.im + 0.5, s = -L + 2 * L * t / T_MAX, q = { re: z.re, im: s };
      const c = op('conjugado', { z }), alto = im => (z.im * z.im - im * im) * ALTO;
      out.res = c; out.s = s; out.p = z.im * z.im - s * s; out.altura = altura(z);
      objetos.push({ tipo: 'caja', en: [0, -0.02, 0], tam: [11.4, 0.04, 8], mat: 'agua', op: 0.55 });
      const xm = 2.5, yT = (xm * xm + z.im * z.im) * ALTO, cable = [], arco = [];
      for (const sg of [-1, 1]) objetos.push({ tipo: 'caja', en: [z.re + sg * xm, yT / 2, 0], tam: [0.18, yT + 0.2, 0.36], mat: 'torre' });
      for (let k = 0; k <= 24; k++) { const x = -xm + 2 * xm * k / 24; cable.push([z.re + x, (x * x + z.im * z.im) * ALTO, 0]); const y = -L + 2 * L * k / 24; arco.push([z.re, alto(y), -y]); }
      curvas.push({ pts: cable, mat: 'acero', r: 0.06 }, { pts: arco, mat: 'arco', r: 0.17 }, ...[[[-4.9, 0.02, 0], [4.9, 0.02, 0]], [[0, 0.02, 3.9], [0, 0.02, -3.9]]].map(pts => ({ pts, mat: 'eje', r: 0.025 })));
      objetos.push({ tipo: 'esfera', en: [q.re, alto(s), -s], tam: [0.34, 0.34, 0.34], color: 'c-h', movil: true });
      objetos.push({ tipo: 'esfera', en: pl(z, 0), tam: [0.36, 0.36, 0.36], color: 'c-o', sobre: true }, { tipo: 'esfera', en: pl(c, 0), tam: [0.36, 0.36, 0.36], color: 'c-f', sobre: true });
      rotulos.push({ en: pl(z, 0.42), texto: texto(z), color: 'c-o' }, { en: pl(c, 0.42), texto: texto(c), color: 'c-f' }, { en: [5, 0.1, 0], texto: 'Re' }, { en: [0, 0.1, -4.1], texto: 'Im' });
      rotulos.push({ en: [z.re, yT + 0.5, 0], texto: `altura = ${out.altura}` });
      vista = { giro: -32, inclinacion: 46 }; distancia = 9.4; centro = [0, 0.8, 0]; escala = 0.45;
      alt = `Un puente: el cable dibuja la altura ${out.altura} sobre los x reales y no baja al agua; el arco perpendicular la toca en ${texto(z)} y en ${texto(c)}, donde esa cuenta da 0.`;
    }
    out.datos = { escena: caso, caso, forma: `${caso}|${val.a}|${val.b}`, vista, distancia, centro, escala, objetos, curvas, flechas, rotulos, alt };
    return out;
  }
  return { escena, texto, girado, modulo, moduloTexto, altura, CASOS, W, PISO, ALTO, T_MAX };
});
