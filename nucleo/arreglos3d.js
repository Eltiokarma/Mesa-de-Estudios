/*
 * Motor «arreglos3d» (Mesa 8, 22 dic 2026): arreglos numéricos sobre cuerpos con volumen, sin DOM (regla 1).
 * Cada figura lleva números fijos y tres huecos, A, B y C. Una «línea» es lo que se suma: una cara, un aro, un eje o los
 * tres melones que sostienen a otro. El motor suma cada línea, cuenta cuántas coinciden y ubica todo en el espacio.
 *   evaluar({ caso, A, B, C }) → { nums, sumas, metas, iguales, total, repetidos, listo, S }
 *   escena({ caso, A, B, C })  → datos para la pieza rm-arreglo-3d
 * Casos: cubo (1 a 8 en las esquinas), pelota (1 a 6 en los cruces de tres aros), yax (1 a 7: seis puntas y el centro),
 * melones (cada uno de arriba vale lo que suman los tres que lo sostienen) y farol (1 a 12 en las aristas).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Arreglos3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const suma = xs => xs.reduce((a, b) => a + b, 0);
  const EJES = [0, 1, 2], SIG = [-1, 1];
  const eje = (k, s) => EJES.map(i => (i === k ? s : 0));
  const caras = pos => EJES.flatMap(k => SIG.map(s => ({ ids: pos.map((p, i) => (p[k] * s > 0.5 ? i : -1)).filter(i => i >= 0), normal: eje(k, s) })));
  // Gira la terna de ejes hasta apoyarla en tres puntas: la diagonal (1, 1, 1) queda vertical.
  const r2 = Math.SQRT2, r3 = Math.sqrt(3), r6 = Math.sqrt(6);
  const inclina = p => [(p[0] - p[2]) / r2, (p[0] + p[1] + p[2]) / r3, (-p[0] + 2 * p[1] - p[2]) / r6];

  // ---------- Las cinco figuras: posición (con centro en el origen), números y líneas ----------
  const cuboPos = [0, 1, 2, 3, 4, 5, 6, 7].map(i => EJES.map(k => (i >> k & 1 ? 1 : -1)));
  const farolPos = EJES.flatMap(e => SIG.flatMap(s => SIG.map(t => { const p = [0, 0, 0]; p[(e + 1) % 3] = s; p[(e + 2) % 3] = t; return p; })));
  const seis = EJES.flatMap(k => [eje(k, 1), eje(k, -1)]);          // +x −x +y −y +z −z
  const D = 1.1, H = D * Math.sqrt(2 / 3), ap = D / r3;             // melones: diámetro, alto de cada piso y apotema
  const esq = [[-D, 0, D / r3], [0, 0, -2 * D / r3], [D, 0, D / r3]]; // izquierda adelante, atrás, derecha adelante
  const medio = (...ps) => EJES.map(k => suma(ps.map(p => p[k])) / ps.length);
  const mel = [...esq, medio(esq[0], esq[1]), medio(esq[1], esq[2]), medio(esq[2], esq[0])];
  const sobre = ids => { const m = medio(...ids.map(i => mel[i])); return [m[0], m[1] + H, m[2]]; };
  mel.push(sobre([0, 3, 5]), sobre([1, 3, 4]), sobre([2, 4, 5])); mel.push(sobre([6, 7, 8]));

  const FIG = {
    cubo: { nombre: 'Cubo', linea: 'cara', plural: 'caras', fem: true, hasta: 8, pos: cuboPos, r: 0.3,
      nums: [1, 4, 8, 5, 6, 'C', 'A', 'B'], lineas: caras(cuboPos).map(c => ({ ids: c.ids, normal: c.normal, en: [c.normal.map(x => x * 1.02)] })),
      vista: { giro: -28, inclinacion: 24 }, distancia: 6.5 },
    pelota: { nombre: 'Pelota', linea: 'aro', plural: 'aros', hasta: 6, pos: seis.map(p => p.map(x => x * 1.3)), r: 0.27,
      nums: [2, 'A', 1, 6, 'B', 'C'],
      lineas: EJES.map(k => { const [a, b] = EJES.filter(i => i !== k); return { ids: seis.map((p, i) => (p[k] ? -1 : i)).filter(i => i >= 0), eje: k,
        en: SIG.flatMap(s => SIG.map(t => EJES.map(i => (i === a ? s : i === b ? t : 0) * 1.36 / r2))) }; }),
      vista: { giro: -34, inclinacion: 24 }, distancia: 5.9 },
    yax: { nombre: 'Yax', linea: 'palo', plural: 'palos', hasta: 7, pos: [...seis.map(p => inclina(p).map(x => x * 1.55)), [0, 0, 0]], r: 0.29,
      nums: [6, 1, 'B', 2, 3, 'C', 'A'], lineas: EJES.map(k => ({ ids: [2 * k, 2 * k + 1, 6], eje: k, en: SIG.map(s => inclina(eje(k, s)).map(x => x * 0.92)) })),
      vista: { giro: 3, inclinacion: 9 }, distancia: 6.9 },
    melones: { nombre: 'Melones', linea: 'melón', plural: 'melones', meta: true, pos: mel, r: D / 2,
      nums: [3, 'A', 6, 1, 2, 'B', 9, 'C', 13, 29], lineas: [[0, 3, 5], [1, 3, 4], [2, 4, 5], [6, 7, 8]].map((ids, i) => ({ ids, meta: 6 + i })),
      vista: { giro: -14, inclinacion: 16 }, distancia: 6.7 },
    farol: { nombre: 'Farol', linea: 'cara', plural: 'caras', fem: true, hasta: 12, pos: farolPos.map(p => p.map(x => x * 1.1)), r: 0.24,
      nums: [1, 10, 6, 'A', 11, 8, 5, 'B', 3, 7, 12, 'C'], lineas: caras(farolPos).map(c => ({ ids: c.ids, normal: c.normal, en: [c.normal[1] > 0 ? [0.48, 1.12, 0.48] : c.normal.map(x => x * 1.12)] })),   // arriba: a un lado del asa, que cruza por x = −z
      vista: { giro: -36, inclinacion: 26 }, distancia: 6.9 },
  };
  const CASOS = Object.keys(FIG);
  const fig = c => FIG[c] || FIG.cubo;

  function evaluar(v) {
    const f = fig(v.caso), nums = f.nums.map(n => (typeof n === 'string' ? v[n] : n));
    const sumas = f.lineas.map(l => suma(l.ids.map(i => nums[i]))), total = sumas.length;
    const metas = f.meta ? f.lineas.map(l => nums[l.meta]) : null;
    // Con metas: cuántas se cumplen. Sin ellas: el grupo más grande de líneas que suman lo mismo.
    const iguales = metas ? sumas.filter((s, i) => s === metas[i]).length : Math.max(...sumas.map(s => sumas.filter(q => q === s).length));
    const repetidos = f.meta ? [] : [...new Set(nums.filter((n, i) => nums.indexOf(n) !== i))].sort((a, b) => a - b);
    const fuera = f.meta ? [] : nums.filter(n => n > f.hasta);
    const parejo = iguales === total;
    return { nums, sumas, metas, iguales, total, repetidos, fuera, parejo, listo: parejo && !repetidos.length && !fuera.length, S: parejo && !metas ? sumas[0] : null };
  }

  const lista = xs => xs.join(', ').replace(/, ([^,]*)$/, ' y $1');
  function altDe(f, r) {
    const cosas = f.nums.map((n, i) => (typeof n === 'string' ? `${n} = ${r.nums[i]}` : r.nums[i]));
    if (f.meta) return `Pila de diez melones en tres pisos. Abajo: ${lista(cosas.slice(0, 6))}. En el segundo piso: ${lista(cosas.slice(6, 9))}. Arriba: ${cosas[9]}. Los tres que sostienen a cada uno suman ${lista(r.sumas)}.`;
    return `${f.nombre} con los números ${lista(cosas)}. ${f.fem ? 'Las' : 'Los'} ${r.total} ${f.plural} suman ${lista(r.sumas)}.`;
  }
  function escena(v) {
    const caso = FIG[v.caso] ? v.caso : 'cubo', f = FIG[caso], r = evaluar(Object.assign({}, v, { caso }));
    // El visto bueno de una suma: en los melones, cada uno por su cuenta; en las demás figuras, solo con todo en regla
    // (sumas iguales, sin números repetidos ni fuera del rango): un 9 en el yax empata los palos, pero no vale.
    const bien = i => (r.metas ? r.sumas[i] === r.metas[i] : r.listo);
    return {
      caso, vista: f.vista, distancia: f.distancia, piso: { cubo: -1.3, pelota: -1.42, yax: -1.55 / r3 - 0.29, melones: -D / 2, farol: -1.34 }[caso],
      sube: caso === 'melones' ? -H * 0.9 : 0,
      bolas: f.pos.map((en, i) => ({ en, r: caso === 'yax' && i === 6 ? 0.4 : f.r, texto: typeof f.nums[i] === 'string' ? `${f.nums[i]} = ${r.nums[i]}` : String(r.nums[i]), hueco: typeof f.nums[i] === 'string' })),
      lineas: f.lineas.map((l, i) => ({ ids: l.ids, eje: l.eje, normal: l.normal, en: l.en || null, bola: l.meta, texto: `suma ${r.sumas[i]}${bien(i) ? ' ✓' : ''}` })),
      alt: altDe(f, r),
    };
  }
  return { FIG, CASOS, evaluar, escena };
});
