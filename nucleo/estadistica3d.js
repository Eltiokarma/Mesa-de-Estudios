/*
 * Escenas 3D de Estadística (Mesa 7, 22 dic 2026; docs/3d.md): calcula y ubica lo que dibuja la pieza «arit-estadistica-3d»
 * y lo que miden la lectura y los retos de la mesa «Cinco datos, cinco lugares» (aritmetica.estadistica). Sin DOM.
 *
 *   escena({ caso, u, t }) → { datos, media, mediana, modas, sigma, … }
 *     caso  'agua'      cinco vasos iguales unidos por tubos: al abrir la llave, el nivel se empareja en la media
 *           'balancin'  cinco costales de igual peso en una tabla liviana, en la marca de su dato; el apoyo recorre la
 *                       tabla (apoyo = 10 t) y queda horizontal cuando está en la media
 *           'plantas'   cinco macetas que se ordenan por altura: la del centro da la mediana
 *           'zapatos'   cinco pares vendidos; los de igual talla (30 + dato) hacen fila hacia el fondo: la más larga, la moda
 *           'salones'   notas de dos salones con media 10: A = 9, 10, 10, 10, 11; B = 10 − u, 10, 10, 10, 10 + u
 *     u     el dato que elige el alumno (1 a 10); t de 0 a 1.
 *   Los otros datos son 4, 9, 2 y 4 en los cuatro primeros casos.
 * σ es la desviación estándar poblacional (divide entre N), como en la unidad.
 *
 * Cada escena es una lista de cuerpos { id, tipo: 'caja' | 'cil' | 'esf' | 'cuna' | 'aro', en, tam, ry, rz (radianes), mat |
 * color, opaco, oculto } y una de rótulos { en, texto, color, oculto }. Alturas y posiciones son proporcionales al dato
 * desde el cero: nada se recorta ni se exagera.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Estadistica3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['agua', 'balancin', 'plantas', 'zapatos', 'salones'];
  const SALON_A = [9, 10, 10, 10, 11], ALTO = 0.65, TALLA0 = 30;
  const datosDe = u => [4, 9, 2, u, 4];
  const suma = xs => xs.reduce((a, b) => a + b, 0);
  const media = xs => suma(xs) / xs.length;
  const mediana = xs => { const o = xs.slice().sort((a, b) => a - b), n = o.length; return n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2; };
  const cuenta = (xs, v) => xs.filter(x => x === v).length;
  const modas = xs => { const m = Math.max(...xs.map(v => cuenta(xs, v))); return m < 2 ? [] : [...new Set(xs)].filter(v => cuenta(xs, v) === m).sort((a, b) => a - b); };
  const sigma = xs => { const m = media(xs); return Math.sqrt(media(xs.map(x => (x - m) ** 2))); };
  const f = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('-', '−').replace('.', ',');
  const suave = s => { const x = Math.max(0, Math.min(1, s)); return x * x * (3 - 2 * x); };

  function agua(xs, t) {
    const c = [], r = [], m = media(xs), s = suave((t - 0.15) / 0.55), listo = s >= 1, niveles = xs.map(x => x + (m - x) * s);
    c.push({ id: 'mesada', tipo: 'cil', en: [0, -0.2, 0], tam: [10.4, 0.4, 10.4], mat: 'madera' },
      { id: 'centro', tipo: 'cil', en: [0, 0.4, 0], tam: [1.3, 0.8, 1.3], mat: 'metal' },
      { id: 'llave', tipo: 'caja', en: [0, 1, 0], tam: [1.7, 0.25, 0.4], ry: s > 0 ? Math.PI / 2 : 0, mat: 'llave' });
    niveles.forEach((n, i) => {
      const a = Math.PI / 2 + i * 2 * Math.PI / 5, x = 3.7 * Math.cos(a), z = 3.7 * Math.sin(a);
      c.push({ id: `tubo${i}`, tipo: 'caja', en: [x / 2, 0.3, z / 2], tam: [3.7, 0.3, 0.3], ry: -a, mat: 'metal' },
        { id: `agua${i}`, tipo: 'cil', en: [x, 0.3 + n * ALTO / 2, z], tam: [1.8, n * ALTO, 1.8], mat: 'agua' },
        { id: `vaso${i}`, tipo: 'cil', en: [x, 0.3 + 5 * ALTO, z], tam: [2, 10 * ALTO, 2], mat: 'vidrio', opaco: 0.22 },
        { id: `nivel${i}`, tipo: 'aro', en: [x, 0.3 + m * ALTO, z], tam: [2.1, 2.1, 2.1], color: 'c-d', oculto: !listo });
      r.push({ en: [x, 0.3 + 10 * ALTO + 0.6, z], texto: `${f(n, 1)} cm`, color: 'c-o' });
    });
    r.push({ en: [0, 2.2, 0], texto: `x̄ = ${f(m)} cm`, color: 'c-d', oculto: !listo });
    return { c, r, niveles, listo, vista: { giro: 20, inclinacion: 24 }, centro: [0, 3, 0], escala: 0.4,
      alt: `Cinco vasos iguales unidos por tubos, con ${xs.join(', ')} cm de agua. ${listo ? `El nivel quedó parejo en ${f(m)} cm, la media.` : 'El agua pasa de los más llenos a los más vacíos.'}` };
  }
  function balancin(xs, t) {
    const m = media(xs), p = Math.round(t * 50) / 5, dif = m - p, y0 = 2.2, brazo = dif > 0 ? 10 - p : p;
    const listo = Math.abs(dif) < 1e-9;
    // Baja el lado que pesa más; en la mesa el giro se detiene cuando ese extremo llega al pasto.
    const ang = listo ? 0 : -Math.sign(dif) * Math.min(0.12 + 0.12 * Math.abs(dif), Math.asin(Math.min(0.5, 2 / brazo)));
    const en = (s, h, z) => [p - 5 + (s - p) * Math.cos(ang) - h * Math.sin(ang), y0 + (s - p) * Math.sin(ang) + h * Math.cos(ang), z];
    const c = [{ id: 'pasto', tipo: 'caja', en: [0, -0.2, 0], tam: [12, 0.4, 7], mat: 'pasto' },
      { id: 'tronco', tipo: 'cil', en: [-4.6, 1.3, -2.7], tam: [0.5, 2.6, 0.5], mat: 'maderaOsc' }, { id: 'copa', tipo: 'esf', en: [-4.6, 3.7, -2.7], tam: [2.3, 2.6, 1.6], mat: 'hoja' },
      { id: 'apoyo', tipo: 'cuna', en: [p - 5, (y0 - 0.12) / 2, 0], tam: [1.7, y0 - 0.12, 2.6], color: 'c-d' },
      { id: 'tabla', tipo: 'caja', en: en(5, 0, 0), tam: [10.6, 0.22, 3.4], rz: ang, mat: 'madera' }];
    const r = [];
    for (let s = 0; s <= 10; s++) c.push({ id: `marca${s}`, tipo: 'caja', en: en(s, 0.12, 0), tam: [0.06, 0.03, 3.4], rz: ang, mat: 'maderaOsc' });
    const vistos = {};
    xs.forEach((x, i) => { const k = vistos[x] = (vistos[x] || 0) + 1, n = cuenta(xs, x); c.push({ id: `costal${i}`, tipo: 'esf', en: en(x, 0.6, (k - (n + 1) / 2) * 1.08), tam: [0.95, 1, 1.05], rz: ang, mat: 'costal' });
      if (k === 1) r.push({ en: en(x, 1.7, 0), texto: n > 1 ? `${x} (${n} costales)` : `${x}`, color: 'c-o' }); });
    r.push({ en: [p - 5, -0.3, 3.6], texto: `apoyo en ${f(p, 1)}`, color: 'c-d' });
    return { c, r, p, angulo: ang, listo, vista: { giro: -7, inclinacion: 13 }, centro: [0, 1.8, 0], escala: 0.4,
      alt: `Cinco costales iguales en las marcas ${xs.join(', ')} de una tabla. Con el apoyo en ${f(p, 1)}, ${listo ? 'queda horizontal: es la media' : `baja el lado ${dif > 0 ? 'derecho' : 'izquierdo'}`}.` };
  }
  function plantas(xs, t) {
    const s = suave((t - 0.15) / 0.5), listo = s >= 1, orden = xs.map((x, i) => i).sort((a, b) => xs[a] - xs[b] || a - b), c = [], r = [];
    c.push({ id: 'banca', tipo: 'caja', en: [0, -0.2, 0], tam: [5.2, 0.4, 11.4], mat: 'madera' },
      { id: 'lugar', tipo: 'caja', en: [0, 0.04, 0], tam: [2.3, 0.08, 2], color: 'c-h', oculto: !listo });
    xs.forEach((x, i) => {
      const de = 4.3 - 2.15 * i, a = 4.3 - 2.15 * orden.indexOf(i), z = de + (a - de) * s, px = Math.sign(a - de) * 1.5 * Math.sin(Math.PI * s), h = x * ALTO;
      c.push({ id: `maceta${i}`, tipo: 'cil', en: [px, 0.55, z], tam: [1.5, 1, 1.5], mat: 'maceta' }, { id: `tierra${i}`, tipo: 'cil', en: [px, 1.03, z], tam: [1.3, 0.06, 1.3], mat: 'tierra' },
        { id: `tallo${i}`, tipo: 'cil', en: [px, 1.06 + h / 2, z], tam: [0.16, h, 0.16], mat: 'hoja' });
      [0.4, 0.62, 0.84].forEach((q, k) => c.push({ id: `hoja${i}${k}`, tipo: 'esf', en: [px + (k % 2 ? 0.45 : -0.45), 1.06 + h * q, z], tam: [1, 0.1, 0.4], rz: k % 2 ? 0.35 : -0.35, mat: 'hoja' }));
      r.push({ en: [px, 1.06 + h + 0.5, z], texto: `${x} cm`, color: 'c-o' });
    });
    r.push({ en: [2.6, 0.3, 0], texto: `Me = ${mediana(xs)} cm`, color: 'c-h', oculto: !listo });
    return { c, r, orden, listo, vista: { giro: 58, inclinacion: 20 }, centro: [0, 3, 0], escala: 0.4,
      alt: `Cinco plantas de ${xs.join(', ')} cm. ${listo ? `En orden de altura, la del centro mide ${mediana(xs)} cm: es la mediana.` : 'Se ordenan de la más baja a la más alta.'}` };
  }
  function zapatos(xs, t) {
    const mo = modas(xs), listo = t >= 0.8, c = [{ id: 'mostrador', tipo: 'caja', en: [0, -0.4, -0.6], tam: [11.2, 0.8, 5.6], mat: 'madera' }, { id: 'pano', tipo: 'caja', en: [0, 0.02, -0.6], tam: [10.8, 0.05, 5.2], mat: 'pano' }], r = [], vistos = {};
    xs.forEach((x, i) => {
      const k = vistos[x] = (vistos[x] || 0) + 1, q = suave((t - i * 0.15) / 0.15), X = x - 5.5, z = 1.1 - (k - 1) * 1.6, y = 3 * (1 - q);
      const o = t < i * 0.15;
      c.push({ id: `caja${i}`, tipo: 'caja', en: [X, 0.35 + y, z], tam: [0.86, 0.6, 1.4], mat: 'carton', oculto: o }, { id: `tapa${i}`, tipo: 'caja', en: [X, 0.7 + y, z], tam: [0.92, 0.14, 1.46], mat: 'tapa', oculto: o },
        { id: `suela${i}`, tipo: 'caja', en: [X, 0.82 + y, z], tam: [0.42, 0.1, 1.15], mat: 'suela', oculto: o }, { id: `punta${i}`, tipo: 'esf', en: [X, 0.98 + y, z + 0.2], tam: [0.46, 0.42, 0.85], mat: 'zapato', oculto: o },
        { id: `talon${i}`, tipo: 'cil', en: [X, 1.12 + y, z - 0.3], tam: [0.42, 0.55, 0.48], mat: 'zapato', oculto: o });
      if (k === 1) r.push({ en: [X, -0.1, 2.5], texto: `${TALLA0 + x}`, color: 'c-o', oculto: o });
      if (k === cuenta(xs, x)) r.push({ en: [X, 2.1, z], texto: `f = ${k}`, color: 'c-i', oculto: !listo });
    });
    return { c, r, listo, vista: { giro: -26, inclinacion: 30 }, centro: [0, 0.5, -0.4], escala: 0.4,
      alt: `Cinco pares vendidos, de tallas ${xs.map(x => x + TALLA0).join(', ')}, en filas por talla. ${listo ? `Moda: ${mo.map(x => x + TALLA0).join(' y ')}.` : 'Se colocan uno por uno.'}` };
  }
  function salones(u, t) {
    const B = [10 - u, 10, 10, 10, 10 + u], s = suave((t - 0.1) / 0.5), listo = s >= 1, c = [{ id: 'patio', tipo: 'caja', en: [0, -0.15, 0], tam: [11.6, 0.3, 9.4], mat: 'patio' }], r = [];
    [['A', SALON_A, 2.4], ['B', B, -2.1]].forEach(([n, xs, z0]) => {
      c.push({ id: `franja${n}`, tipo: 'caja', en: [0, 0.02, z0], tam: [10.9, 0.04, 3], mat: n === 'A' ? 'franjaA' : 'franjaB' });
      const vistos = {};
      xs.forEach((x, i) => {
        const k = vistos[x] = (vistos[x] || 0) + 1, X = (x - 10) / 2, z = z0 + (k - (cuenta(xs, x) + 1) / 2) * 0.95;
        c.push({ id: `cuerpo${n}${i}`, tipo: 'cil', en: [X, 1.05, z], tam: [0.42, 0.8, 0.42], color: 'c-o' }, { id: `pierna${n}${i}`, tipo: 'cil', en: [X, 0.35, z], tam: [0.36, 0.65, 0.36], mat: 'pantalon' },
          { id: `cara${n}${i}`, tipo: 'esf', en: [X, 1.72, z], tam: [0.5, 0.56, 0.5], mat: 'piel' }, { id: `pelo${n}${i}`, tipo: 'esf', en: [X, 1.84, z - 0.05], tam: [0.53, 0.42, 0.52], mat: 'pelo' });
        if (x !== 10) { c.push({ id: `desvio${n}${i}`, tipo: 'caja', en: [X * s / 2, 0.08, z], tam: [Math.max(1e-3, Math.abs(X) * s), 0.08, 0.18], color: 'c-f', oculto: s <= 0 }); if (n === 'B' || i === 0 || i === 4) r.push({ en: [X, 2.5, z], texto: `${x}`, color: 'c-o' }); }
      });
      r.push({ en: [n === 'A' ? -3.8 : 3.8, 0.1, z0 + (n === 'A' ? 0.9 : 1)], texto: listo ? `${n}: σ = ${f(sigma(xs))}` : `Salón ${n}`, color: listo ? 'c-f' : null });
    });
    c.push({ id: 'media', tipo: 'caja', en: [0, 0.06, 0], tam: [0.14, 0.06, 9.2], color: 'c-d' });
    r.push({ en: [0, 0.1, 4.8], texto: 'x̄ = 10', color: 'c-d' });
    return { c, r, B, listo, vista: { giro: -34, inclinacion: 42 }, centro: [0, 0.5, 0], escala: 0.4,
      alt: `Dos salones con media 10. Notas del A: ${SALON_A.join(', ')}; del B: ${B.join(', ')}. ${listo ? `σ vale ${f(sigma(SALON_A))} en A y ${f(sigma(B))} en B.` : 'Se miden las distancias a la media.'}` };
  }
  function escena({ caso, u, t = 0 }) {
    const c0 = CASOS.includes(caso) ? caso : 'agua', xs = c0 === 'salones' ? [10 - u, 10, 10, 10, 10 + u] : datosDe(u);
    const e = { agua, balancin, plantas, zapatos }[c0], q = c0 === 'salones' ? salones(u, t) : e(xs, t);
    return Object.assign({ caso: c0, xs, media: media(xs), mediana: mediana(xs), modas: modas(xs), sigma: sigma(xs), sigmaA: sigma(SALON_A) }, q,
      { datos: { caso: c0, cuerpos: q.c, rotulos: q.r, vista: q.vista, centro: q.centro, escala: q.escala, distancia: { agua: 9.6, balancin: 8.8, plantas: 8.8, zapatos: 8, salones: 9.2 }[c0], alt: q.alt } });
  }
  return { escena, CASOS, SALON_A, TALLA0, f, media, mediana, modas, sigma };
});
