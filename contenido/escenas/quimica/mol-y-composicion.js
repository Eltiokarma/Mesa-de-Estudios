/*
 * Mol y composición en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Los números y los textos son de
 * contenido/teoria/quimica/mol-y-composicion.js; por ahora, la idea «Mol y masa molar».
 * Qué dice la profundidad: que la misma masa se ve y ocupa distinto según la sustancia. En los platillos va la sustancia como
 * se la conoce (un vaso de agua, un frasco de sal, tizas, una botella de alcohol, una bolsa de azúcar), en centímetros y con
 * su volumen verdadero, m/ρ. Encima, en violeta (n), bolitas: cada una vale lo mismo, 1/19 de mol, porque 342/18 = 19.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['quimica.mol-y-composicion'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (q.idea !== 'mol-masa-molar' || !['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l, num } = M, O = M.cosas, PI = Math.PI, D = q.datos || {}, v = q.valores || {}, mira = q.momento === 'mira', st = mira ? q.paso : 0, real = !!q.real, pred = q.momento === 'predice', ap = pred && !real && q.apuesta;
  const E = (cuerpos, caja, o) => Object.assign({ cuerpos, caja, ancho: caja[0], alto: caja[2], vuelca: 0.2, giro: 0, aire: 14, dura: mira || real ? 1700 : 600, libre: true }, o);
  const pie = (p, t, o) => l('pie', p, t, Object.assign({ tam: 18, dy: 26, fija: true }, o));
  // Densidades, en g/cm³, de las sustancias sin aire entre los granos (nucleo/mol3d.js y CRC Handbook).
  const RHO = { H2O: 1, NaCl: 2.16, CaCO3: 2.71, C2H6O: 0.789, C12H22O11: 1.59 };
  // Vidrio recto de radio r y alto h con V cm³ adentro; el nivel sale del volumen.
  const recto = (k, p, r, h, V, que, o = {}) => O.pon(k, p, [O.torno('l', 0, 0, 0, [[r * 0.95, 0.1], [r * 0.95, 0.1 + V / (PI * r * r)]], que, { vidrio: que === 'agua' ? 0.85 : undefined, sinFilo: que === 'agua' }), O.torno('v', 0, 0, 0, [[r, 0], [r, h]], 'vidrio', { vidrio: 0.3, abierto: true }), ...(o.tapa ? [O.torno('t', 0, 0, h, [[r * 1.06, 0], [r * 1.06, h * 0.1]], o.tapa)] : [])]);
  // La sustancia en el platillo. g: gramos; n: moles (para contar las tizas, cuatro por mol).
  const cosa = (k, p, s, g, n) => {
    const V = g / RHO[s];
    if (s === 'H2O') return recto(k, p, 2.4, Math.max(5, V / (PI * 5.76) + 1.6), V, 'agua');
    if (s === 'NaCl') return recto(k, p, 2.5, Math.max(4.6, V / (PI * 6.25) + 1), V, 'sal', { tapa: 'acero' });
    if (s === 'C2H6O') { const r = 2.7, z = V / (PI * r * r), h = Math.max(6, z + 1); return O.pon(k, p, [O.torno('l', 0, 0, 0, [[r * 0.95, 0.1], [r * 0.95, 0.1 + z]], 'agua', { vidrio: 0.7, sinFilo: true }), O.torno('v', 0, 0, 0, [[r, 0], [r, h], [r * 0.4, h + 1.6], [r * 0.4, h + 2.6]], 'vidrio', { vidrio: 0.32 }), O.torno('t', 0, 0, h + 2.5, [[r * 0.5, 0], [r * 0.5, 0.9]], 'plastico')]); }
    if (s === 'CaCO3') {
      // Cada tiza pesa 25 g: 9,2 cm³, de 1,2 cm de grueso y 8,2 cm de largo. Apiladas en filas de 6, 5, 4…
      const N = Math.round(4 * n), r = 0.6, L = V / N / (PI * r * r), fila = N > 12 ? 7 : N > 6 ? 5 : Math.min(3, N), t = []; let f = 0, c = fila, i = 0;
      while (t.length < N) { for (let j = 0; j < c && t.length < N; j++) t.push(O.palo(`t${i++}`, [(j - (c - 1) / 2) * 2 * r, -L / 2 + r, r + f * 1.74 * r], [(j - (c - 1) / 2) * 2 * r, L / 2 - r, r + f * 1.74 * r], r * 0.96, 'tiza')); f++; c = Math.max(1, c - 1); }
      return O.pon(k, p, t, 62);
    }
    const w = Math.cbrt(V * 1.25), h = V / (w * w * 0.8); return O.bolsa(k, p, w * 1.06, h * 1.06, 'azucar', w > 5 ? { rotulo: 'azúcar', tam: 12 } : {});
  };
  const pesa = (k, p, g) => O.pesa(k, p, Math.cbrt(g / 8.5 / 5.1) * 1.35, `${num(g)} g`, { tam: 12 });
  // Bolitas violetas sobre el platillo: en filas de cinco, hacia arriba.
  const cuenta = (k, [x, y, z], N) => Array.from({ length: N }, (_, i) => { const f = Math.floor(i / 5), c = Math.min(5, N - f * 5); return M.esfera(`${k}${i}`, [x + (i % 5 - (c - 1) / 2) * 1.35, y, z + f * 1.35], 0.56, 'f', { sinSombra: true }); });
  const mol = (t, o) => [Object.assign({ t, c: 'f' }, o)];
  // La balanza de la idea: brazo 6, platillo 4, colgado a buena altura para que quepa lo que se pesa.
  const bal = (g = 0) => O.balanza('ba', [0, 0, 0], 6, g, { h: 10.5, cuelga: 7.6, r: 4 });
  const caja = [10.4, 4, 12.5];

  // Seis moles de azúcar son dos kilos: si la bolsa o la botella crecen, se mira desde más lejos.
  const cabe = (s, g) => { const V = g / RHO[s], w = Math.cbrt(V * 1.25) * 0.53; return [Math.max(caja[0], s === 'C12H22O11' ? 6.4 + w : 0), 4, Math.max(caja[2], s === 'C12H22O11' ? 4 + 2.2 * w : s === 'C2H6O' ? 7 + V / 22.9 : 0)]; };

  if (q.momento === 'lee') {
    if (D.objeto !== 'balanza') return null;
    // La balanza de cocina de la lectura, con su pantalla, y encima el vaso con 18 mL.
    return E([O.caja('cu', -4.6, -4.2, 0, 4.6, 4.2, 1.7, 'plastico'), O.hueco('pa', -2, 2, 0.35, 1.4, -4.24, 'noche'), l('pt', [0, -4.3, 0.87], '18 g', { tam: 17, dy: 0, blanco: true }), O.torno('pl', 0, 0, 1.7, [[3.9, 0], [4.1, 0.35]], 'acero'), ...recto('va', [0, 0, 2.05], 2.4, 7, 18, 'agua'), pie([0, -4.2, 0], 'un vaso con 18 g de agua', { tam: 17, dy: 30 })], [6, 5, 9.5], { giro: 0.35, vuelca: 0.3 });
  }
  if (q.momento === 'juega') {
    const { izq, der } = D.balanzas[0], m = izq.saco, P = der.pesa, g = Math.max(-11, Math.min(11, (P - m) / P * 11)), b = bal(g);
    return E([...b.cuerpos, ...cosa(`s${v.k}`, b.izq, v.k, m, v.n), ...pesa('pe', b.der, P), l('n', [-6, -4, 0], mol(`${num(v.n)} mol`), { tam: 18, dy: 20 }), l('m', [-6, -4, 0], [{ t: `${num(m)} g`, c: 'o' }], { tam: 18, dy: 43 }), l('p', [6, -4, 0], g ? (g > 0 ? 'baja la pesa' : 'sube la pesa') : 'en equilibrio', { tam: 15, dy: 20 })], cabe(v.k, m));
  }
  const vasos = (b, o = {}) => [...recto('va', b.izq, 2.4, 6, 18, 'agua'), ...recto('vz', b.der, 2.4, 6, 18 / RHO.C12H22O11, 'azucar'), ...(o.sin ? [] : [l('ra', [-6, -4, 0], 'agua, 18 g', { tam: 16, dy: 20 }), l('rz', [6, -4, 0], 'azúcar, 18 g', { tam: 16, dy: 20 })])];
  const b0 = bal(0), alto = p => [p[0], p[1] - 0.5, 12.6], AG = 19;            // 342/18 = 19 bolitas de agua por cada una de azúcar
  if (pred) {
    const c = real ? [AG, 1] : { c: [AG, 1], igual: [10, 10], azucar: [1, AG] }[ap], cj = [10.4, 4, 17.6];
    return E([...b0.cuerpos, ...vasos(b0), ...(c ? [...cuenta('na', alto(b0.izq), c[0]), ...cuenta('nz', alto(b0.der), c[1])] : [l('qa', alto(b0.izq), mol('?'), { tam: 30 }), l('qz', alto(b0.der), mol('?'), { tam: 30 })]),
      ...(real ? [l('ta', [-6, -4, 0], mol('1 mol'), { tam: 18, dy: 42 }), l('tz', [6, -4, 0], mol('0,053 mol'), { tam: 18, dy: 42 }), ...(q.apuesta && q.apuesta !== 'c' ? [M.apuesta([0, -4, 0], { igual: 'igual en los dos', azucar: 'en el azúcar', nose: 'no se sabe' }[q.apuesta], { dy: 68 })] : [])] : ap === 'nose' ? [pie([0, -4, 0], 'habría que contarlas una por una', { tam: 15, dy: 44 })] : [])], cj);
  }
  if (st === 0) {
    // La docena: doce huevos en su cartón y doce naranjas en su cajón.
    const doce = (k, x, f) => Array.from({ length: 12 }, (_, i) => f(`${k}${i}`, [x + (i % 3 - 1) * 2.9, (Math.floor(i / 3) - 1.5) * 2.9])).flat();
    return E([O.caja('ch', -10.2, -6.1, 0, -1, 6.1, 0.8, 'papel'), ...doce('hu', -5.6, (k, [x, y]) => O.huevo(k, [x, y, 0.8], 1.15)), O.caja('cn', 1, -6.1, 0, 10.2, 6.1, 0.8, 'madera'), ...doce('na', 5.6, (k, [x, y]) => [M.esfera(k, [x, y, 2.1], 1.35, undefined, { m: 'naranja' })]), l('t1', [-5.6, -6.1, 0], '12 huevos', { tam: 17, dy: 22 }), l('t2', [5.6, -6.1, 0], '12 naranjas', { tam: 17, dy: 22 }), pie([0, -6.1, 0], [{ t: 'un mol: 6,02 × 10²³ de lo que sea', c: 'f' }], { tam: 17, dy: 48 })], [10.6, 7, 4], { vuelca: 0.5, giro: 0.2 });
  }
  if (st === 2) {
    // Lo que falta: la bolsa de un mol entero de azúcar junto a los 18 g del vaso.
    return E([...recto('vz', [-5, -1, 0], 2.4, 6, 18 / RHO.C12H22O11, 'azucar'), ...cosa('sx', [3.6, 0, 0], 'C12H22O11', 342, 1), l('t1', [-5, -4, 0], '18 g', { tam: 17, dy: 20 }), l('t1b', [-5, -4, 0], mol('0,053 mol'), { tam: 18, dy: 43 }), l('t2', [3.6, -4, 0], '342 g', { tam: 17, dy: 20 }), l('t2b', [3.6, -4, 0], mol('1 mol'), { tam: 18, dy: 43 })], [8, 4, 8.5], { giro: 0.3, vuelca: 0.3 });
  }
  if (st === 5) {
    // Una molécula de azúcar equilibra diecinueve de agua. Los átomos van con su letra, sin color; el tamaño no está a escala.
    const agua = Array.from({ length: AG }, (_, i) => { const f = [7, 12, 16, 19].findIndex(x => i < x), a = [0, 7, 12, 16][f], c = [7, 5, 4, 3][f], x = b0.izq[0] + (i - a - (c - 1) / 2) * 1.12, y = b0.izq[1] - 0.4 + (i % 2) * 0.8, z = b0.izq[2] + 0.55 + f * 1.05; return [M.esfera(`o${i}`, [x, y, z], 0.44, 't'), M.esfera(`h${i}`, [x - 0.36, y - 0.1, z - 0.32], 0.22, 't'), M.esfera(`j${i}`, [x + 0.36, y - 0.1, z - 0.32], 0.22, 't')]; }).flat();
    const az = Array.from({ length: 23 }, (_, i) => { const f = Math.floor(i / 6), g = (i % 6) * 60 + f * 28, r = f === 3 ? 0.9 : 1.75; return M.esfera(`z${i}`, [b0.der[0] + (i % 6 === 5 && f < 3 ? 0 : r * Math.cos(g * M.R)), b0.der[1] + (i % 6 === 5 && f < 3 ? 0 : r * Math.sin(g * M.R)), b0.der[2] + 0.85 + f * 1.15], 0.86, 't', { txt: i % 2 ? 'O' : 'C', tam: 11 }); });
    return E([...b0.cuerpos, ...agua, ...az, l('ra', [-6, -4, 0], '19 moléculas de agua', { tam: 15, dy: 20 }), l('rz', [6, -4, 0], '1 de azúcar', { tam: 15, dy: 20 }), pie([0, -4, 0], '342 / 18 = 19', { tam: 19, dy: 48 })], caja);
  }
  // Pasos 2, 4 y 5: la balanza con los dos vasos; las bolitas aparecen cuando se pasa de moles a moléculas.
  const ambos = st >= 4, con = st >= 3;
  return E([...b0.cuerpos, ...vasos(b0), l('ta', [-6, -4, 0], mol('1 mol'), { tam: 18, dy: 42 }), ...(con ? cuenta('na', alto(b0.izq), AG) : []), ...(ambos ? [l('tz', [6, -4, 0], mol('0,053 mol'), { tam: 18, dy: 42 }), ...cuenta('nz', alto(b0.der), 1)] : [])], con ? [10.4, 4, 17.6] : caja);
});
