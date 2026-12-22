/*
 * Motor de la mesa «Cuatro instalaciones por dentro» (Mesa 7, 22 dic 2026; quimica.recursos-naturales). Sin DOM.
 * Calcula qué se recoge en un plato de la torre según su temperatura, cuánto cobre queda en la espuma y en los relaves,
 * cuánto cobre se ha depositado y dónde está cada átomo en Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂; y ubica los objetos que se mueven.
 * Torre: el crudo entra caliente y sube como vapor; en cada plato se condensa y se recoge la fracción cuyo intervalo de
 * ebullición incluye la temperatura del plato (gasolina, queroseno, diésel). Los gases no se condensan en la torre:
 * salen por arriba. El residuo no llega a evaporarse: sale líquido por el fondo. Por eso «hierven» (la propiedad de la
 * idea 1) no es lo mismo que lo que pasa en el plato, que da enPlato(T).
 * Solo usa datos de la teoría de la unidad (intervalos de ebullición, m_metal = m_mena · w · r, Cu²⁺ + 2e⁻ → Cu).
 *   escena({ caso, T (°C), w (%), r (%), t (0 a 1) }) → { …números, datos (para la pieza quim-recursos-3d) }
 * Medidas de la figura en unidades propias: la altura de la torre va de 0 a 400 °C en escala pareja (así se ve el
 * traslape); los átomos y los espesores de las planchas van fuera de escala, y la consigna lo dice.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Recursos3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['torre', 'flotacion', 'refino', 'horno'];
  const MENA = 1000;                                   // kg de mena
  // Los mismos intervalos de la idea 1 (la prueba los compara con la unidad).
  const FRAC = [
    { n: 'gases', a: null, b: 30 }, { n: 'gasolina', a: 30, b: 200 }, { n: 'queroseno', a: 150, b: 275 },
    { n: 'diésel', a: 250, b: 350 }, { n: 'residuo', a: 350, b: null },
  ];
  const num = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',');
  const lim = x => Math.max(0, Math.min(1, x));
  const mez = (a, b, s) => a.map((x, i) => x + (b[i] - x) * s);
  const suave = s => { s = lim(s); return s * s * (3 - 2 * s); };
  const hierven = T => FRAC.filter(x => (x.a === null || T >= x.a) && (x.b === null || T <= x.b)).map(x => x.n);
  // Lo que pasa en un plato a T: se recogen las fracciones que se condensan ahí (las tres del medio); bajo 30 °C nada se
  // condensa y los gases salen por arriba; sobre 350 °C solo queda el residuo, que sale líquido por el fondo.
  const MEDIO = ['gasolina', 'queroseno', 'diésel'];
  const enPlato = T => ({ recogen: hierven(T).filter(n => MEDIO.includes(n)), arriba: T < 30, fondo: T > 350 });
  const yDe = T => 4.1 - 3.6 * T / 400;                // altura en la torre: arriba, frío; abajo, caliente
  // Hacia dónde sale cada fracción (grados; 0 es hacia el que mira): los cinco tanques quedan por delante y a los lados,
  // ninguno detrás de la torre ni de otro tanque en la vista inicial. La pieza quim-recursos-3d usa los mismos.
  const GRADOS = [35, 100, -80, 65, -35];
  const SALIDA = FRAC.map((x, i) => {                  // la salida, a la mitad del intervalo; su tanque, alrededor
    const T = ((x.a === null ? 0 : x.a) + (x.b === null ? 400 : x.b)) / 2, g = GRADOS[i] * Math.PI / 180, R = 1.9;
    return { n: x.n, T, y: yDe(T), dir: [Math.sin(g), Math.cos(g)], tanque: [R * Math.sin(g), 0, R * Math.cos(g)] };
  });
  // Metal de la mena y metal que se recupera, en kg.
  const cobre = (w, r) => { const roca = MENA * w / 100, sale = roca * r / 100; return { roca, sale, pierde: roca - sale }; };
  const lado = kg => 0.16 * Math.cbrt(kg);             // cubo de cobre: su volumen es proporcional a sus kilos

  function torre(v) {
    const pl = enPlato(v.T), h = pl.arriba ? ['gases'] : pl.fondo ? ['residuo'] : pl.recogen, bolas = [];
    const T = `${num(v.T, 0)} °C`;
    SALIDA.forEach((s, i) => { for (let k = 0; k < 2; k++) {
      const q = (v.t + i * 0.13 + k * 0.5) % 1, x0 = 0.22 * Math.cos(i * 2.4 + k), z0 = 0.22 * Math.sin(i * 2.4 + k);
      const sub = suave(q / 0.6), sal = suave((q - 0.6) / 0.4);
      bolas.push({ p: q < 0.6 ? [x0, 0.15 + (s.y - 0.15) * sub, z0] : mez([x0, s.y, z0], [s.dir[0] * 1.55, s.y, s.dir[1] * 1.55], sal), r: 0.085, mat: s.n });
    } });
    return { hierven: hierven(v.T), recogen: pl.recogen, arriba: pl.arriba, fondo: pl.fondo, datos: { bolas, cajas: [], plato: yDe(v.T), activos: h,
      rotulos: SALIDA.map(s => ({ en: [s.tanque[0], 0.95, s.tanque[2]], texto: s.n, fuerte: h.includes(s.n) })).concat({ en: [0.05, yDe(v.T) + 0.14, 0.78], texto: `${num(v.T, 0)} °C`, color: 'c-h' }),
      alt: `Torre de destilación abierta por delante, caliente abajo y fría arriba. ${pl.arriba ? `A ${T} nada se condensa: los gases salen por arriba`
        : pl.fondo ? `A ${T} el residuo sigue líquido y sale por el fondo` : `En el plato a ${T} ${h.length > 1 ? 'se recogen' : 'se recoge'}: ${h.join(' y ')}`}.` } };
  }
  function flotacion(v) {
    const c = cobre(v.w, v.r), suben = Math.round(v.r / 10), bolas = [];
    for (let i = 0; i < 10; i++) {                      // diez granos de mineral: suben tantos como dice r
      const g = i * 2.4, R = 0.3 + 0.06 * i, x = R * Math.cos(g), z = R * Math.sin(g), q = lim(v.t * 1.5 - i * 0.05);
      const flota = i < suben, y = flota ? 0.5 + 1.42 * suave(q) : 0.5 - 0.3 * suave(q);
      bolas.push({ p: [x, y, z], r: 0.075, mat: 'mineral', flota });
      bolas.push({ p: [x, y + 0.15, z], r: 0.11, mat: 'burbuja', oculta: !flota });
    }
    for (let i = 0; i < 10; i++) { const g = i * 2.4 + 1, R = 0.35 + 0.055 * i; bolas.push({ p: [R * Math.cos(g), 0.8 - 0.6 * suave(v.t * 1.5 - i * 0.04), R * Math.sin(g)], r: 0.095, mat: 'roca' }); }
    const s = lado(c.sale), p = lado(c.pierde);
    return Object.assign(c, { suben, datos: { bolas, cajas: [{ en: [2.15, 0.02 + s / 2, 0.3], tam: [s, s, s], mat: 'cobre' }, { en: [-2.05, 0.02 + p / 2, 0.3], tam: [p, p, p].map(x => Math.max(x, 1e-3)), mat: 'cobre' }],
      rotulos: [{ en: [2.15, s + 0.3, 0.3], texto: `espuma: ${num(c.sale)} kg`, color: 'c-d' }, { en: [-2.05, p + 0.3, 0.3], texto: `relaves: ${num(c.pierde)} kg` }, { en: [0, 2.6, 0], texto: `w = ${num(v.w)} %: ${num(c.roca)} kg de Cu`, color: 'c-o' }],
      alt: `Celda de flotación abierta por delante. De 1 000 kg de mena con ley ${num(v.w)} % (${num(c.roca)} kg de cobre), la espuma se lleva ${num(c.sale)} kg y en los relaves quedan ${num(c.pierde)} kg.` } });
  }
  const E0 = 0.42, EC = 0.05, KE = 0.36 / 30;             // espesores: ánodo y cátodo al empezar; por kilo depositado (hasta 30 kg: ley 3 %, r 100 %)
  const PARES = [-1.05, 0, 1.05];
  function refino(v) {
    const c = cobre(v.w, v.r), dep = c.sale * v.t, cajas = [], bolas = [];
    PARES.forEach((x, j) => {
      cajas.push({ en: [x - 0.25, 1, 0], tam: [E0 - KE * dep, 1.2, 1.3], mat: 'anodo' }, { en: [x + 0.25, 1, 0], tam: [EC + KE * dep, 1.2, 1.3], mat: 'cobre' });
      for (let i = 0; i < 4; i++) { const q = (v.t * 3 + i / 4 + j * 0.1) % 1; bolas.push({ p: [x - 0.1 + 0.3 * q, 0.6 + 0.26 * i, -0.45 + 0.3 * i], r: 0.045, mat: 'ion' }); }
    });
    return Object.assign(c, { dep, datos: { cajas, bolas,
      rotulos: [{ en: [-1.3, 1.95, 0.6], texto: 'ánodo (+)' }, { en: [1.3, 1.95, 0.6], texto: 'cátodo (−)' }, { en: [0, 0.1, 1.15], texto: `depositado: ${num(dep)} kg`, color: 'c-i' }],
      alt: `Celda de electrorrefinación con tres ánodos y tres cátodos alternados. Se han depositado ${num(dep)} de ${num(c.sale)} kg de cobre: el ánodo adelgaza y el cátodo engruesa.` } });
  }
  function horno(v) {
    // 2 Fe, 3 C y 6 O: ningún átomo aparece ni desaparece. Hasta t = 0,45 suben los 3 CO; de 0,45 a 0,6 cada CO toma
    // un O del óxido; después los 3 CO₂ salen por arriba y los 2 Fe bajan al crisol.
    const t = v.t, bolas = [], Y = 2.1, s1 = suave(t / 0.45), pasa = suave((t - 0.45) / 0.15), s2 = suave((t - 0.6) / 0.35);
    for (let i = 0; i < 2; i++) bolas.push({ e: 'Fe', p: mez([i ? 0.17 : -0.17, Y, 0.25], [i ? 0.25 : -0.25, 0.42, 0.25], s2), r: 0.15, mat: 'hierro' });
    for (let i = 0; i < 3; i++) {
      const g = (i * 120 + 90) * Math.PI / 180, x = 0.62 * Math.cos(g), z = 0.25 + 0.42 * Math.sin(g), y = 0.75 + (Y - 0.75) * s1 + 2.1 * s2, a = 1 - 0.35 * s2;
      bolas.push({ e: 'C', p: [x * a, y, z * a], r: 0.11, mat: 'carbono' }, { e: 'O', p: [x * a, y + 0.17, z * a], r: 0.1, mat: 'oxigeno' });
      bolas.push({ e: 'O', p: mez([0.3 * Math.cos(g), Y, 0.25 + 0.24 * Math.sin(g)], [x * a, y - 0.17, z * a], pasa), r: 0.1, mat: 'oxigeno' });
    }
    const etapa = t < 0.45 ? 'sube' : t < 0.6 ? 'reacciona' : 'separa';
    return { etapa, fe: t >= 0.95 ? 2 : 0, datos: { bolas, cajas: [],
      rotulos: [{ en: etapa === 'separa' ? [-1.1, 0.4, 1.5] : [-1.15, Y, 0.4], texto: etapa === 'separa' ? '2 Fe' : 'Fe₂O₃' }, { en: [1.25, bolas[2].p[1] + 0.1, 0.4], texto: etapa === 'separa' ? '3 CO₂' : '3 CO' }],
      alt: `Alto horno abierto por delante. ${etapa === 'sube' ? 'Suben tres CO hacia el óxido de hierro' : etapa === 'reacciona' ? 'Cada CO toma un oxígeno del Fe₂O₃' : 'Dos átomos de hierro bajan al crisol y tres CO₂ salen por arriba'}.` } };
  }
  const HACE = { torre, flotacion, refino, horno };
  const VISTA = { torre: [-14, 14, 7.6, 2.1], flotacion: [-22, 24, 7, 1.2], refino: [-32, 22, 6.6, 0.9], horno: [-14, 12, 7.2, 2.1] };
  function escena(val) {
    const v = Object.assign({ caso: 'torre', T: 200, w: 2, r: 90, t: 0 }, val), e = HACE[v.caso](v), [giro, inclinacion, distancia, cy] = VISTA[v.caso];
    Object.assign(e.datos, { escena: v.caso, caso: v.caso, vista: { giro, inclinacion }, distancia, centro: [0, cy, 0] });
    return Object.assign(e, { caso: v.caso });
  }
  return { CASOS, FRAC, GRADOS, SALIDA, PARES, escena, hierven, enPlato, cobre, yDe };
});
