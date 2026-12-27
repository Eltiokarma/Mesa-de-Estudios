/*
 * Escenas 3D de Mol y composición (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «El mostrador de
 * los moles» (quimica.mol-y-composicion) en lo que dibuja la pieza «quim-mol-3d» y en lo que miden su lectura y sus retos.
 * Masa molar, moles, litros del gas y porcentajes salen del motor de la plantilla (plantillas/mol-composicion/motor.js);
 * aquí se agregan las densidades y se ubican los objetos (regla 1). Sin DOM: window.Mol3D en el navegador, require en Node.
 *
 *   escena({ caso, sus, n, m, t }) → { datos, caso, sus, items, item, gas, elementos }
 *     caso  'mostrador'  n moles de cada sustancia, cada una en su balanza
 *           'masas'      m gramos de cada sustancia, menos el azúcar: cambian los moles. El azúcar no entra porque agua y
 *                        azúcar con la misma masa es lo que pregunta la Predice de la idea 2 (regla 3, 22 dic 2026); con
 *                        sus = azúcar no hay muestra elegida (item es null)
 *           'gas'        n moles de O₂ a condiciones normales junto a n moles de la sustancia elegida
 *           'lupa'       una sola entidad de cada sustancia en el espacio que le toca, unos 84 millones de veces más grande
 *           'elementos'  la sustancia elegida, por elemento: átomos de una fórmula y porcentaje en masa
 *     sus   'H2O' | 'NaCl' | 'Fe' | 'C12H22O11' | 'Cu';  n en mol;  m en gramos;  t en segundos (moléculas del gas, 0 a 8)
 *
 * Escala: en 'mostrador', 'masas' y 'gas' 1 unidad = 1 cm, para todos los objetos. Cada muestra es un objeto de la vida real
 * (27 dic 2026, pedido de Karma: antes eran cinco cubos pintados) y guarda el volumen verdadero de la sustancia, m/ρ; la
 * medida que crece con los moles es una sola, y `marcas` dice a qué altura se completa cada mol:
 *     agua    vaso de vidrio: crece el nivel del agua          sal     salero: crece el nivel de la sal
 *     azúcar  bolsa de papel llena: crece su alto              cobre   rollo de alambre de 3 mm: crecen las vueltas
 *     hierro  pernos de 12 mm: cada perno entero es 1 mol (56 g) y el último, más chico, es lo que falta
 * En 'lupa' cada cubo mide M/(ρ·Nₐ), y se amplía ∛Nₐ veces: su lado es el del cubo que ocuparía 1 mol, porque los dos
 * guardan la misma proporción. Densidades de las sustancias compactas (sin aire entre los granos), a 20 °C o 25 °C, del
 * CRC Handbook: agua 1,00; NaCl 2,16; Fe 7,87; sacarosa 1,59; Cu 8,96 g/cm³.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/mol-composicion/motor.js') : () => root.MotorMol);
  if (nodo) module.exports = api;
  else root.Mol3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['mostrador', 'masas', 'gas', 'lupa', 'elementos'];
  // Lugar en el mostrador (x, z en cm): las dos más grandes atrás y las tres pequeñas adelante.
  const SUST = {
    H2O: { nombre: 'agua', bonita: 'H₂O', rho: 1.00, en: [-8.4, 3.2] },
    NaCl: { nombre: 'sal', bonita: 'NaCl', rho: 2.16, en: [-4.4, -4.4] },
    Fe: { nombre: 'hierro', bonita: 'Fe', rho: 7.87, en: [0, 3.2] },
    C12H22O11: { nombre: 'azúcar', bonita: 'C₁₂H₂₂O₁₁', rho: 1.59, en: [4.4, -4.4] },
    Cu: { nombre: 'cobre', bonita: 'Cu', rho: 8.96, en: [8.4, 3.2] },
  };
  const CLAVES = Object.keys(SUST);
  const EN_MASAS = CLAVES.filter(k => k !== 'C12H22O11');   // las de «Igual masa»: todas menos el azúcar (ver el encabezado)
  const T_GAS = 8, POR_MOL = 24, BALON = 11;      // periodo del recorrido (s), moléculas dibujadas por mol, radio de una pelota de fútbol (cm)
  const f = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('-', '−').replace('.', ',');
  // Volumen legible: «18 mL», «7,1 mL», «22,4 L».
  const vol = mL => (mL >= 1000 ? `${f(mL / 1000, 1)} L` : mL >= 10 ? `${f(mL, 0)} mL` : `${f(mL, 1)} mL`);
  const M = sus => motor().masaMolar(sus).valor;
  const ladoMol = sus => Math.cbrt(M(sus) / SUST[sus].rho);   // cm: arista del cubo que ocupa 1 mol

  // Medidas de los objetos, en cm. Interiores: r es el radio de adentro del vidrio.
  const VASO = { r: 2.2, alto: 9 }, SALERO = { r: 1.9, alto: 5.2, tapa: 1.7 }, PERNO = { caras: 1.9, cabeza: 0.75, r: 0.6 }, ALAMBRE = { hilo: 0.15, r: 1.75 };
  const AREA_HEX = Math.sqrt(3) / 2 * PERNO.caras ** 2;             // cabeza hexagonal: distancia entre caras²·√3/2
  function objeto(sus, n) {
    const v1 = M(sus) / SUST[sus].rho, V = n * v1, enteros = Math.floor(n + 1e-9), marcas = paso => Array.from({ length: enteros }, (_, i) => (i + 1) * paso);
    if (sus === 'H2O') { const a = Math.PI * VASO.r ** 2; return { tipo: 'vaso', r: VASO.r, alto: VASO.alto, nivel: V / a, marcas: marcas(v1 / a), lado: 2 * VASO.r + 0.3 }; }
    if (sus === 'NaCl') { const a = Math.PI * SALERO.r ** 2; return { tipo: 'salero', r: SALERO.r, alto: SALERO.alto + SALERO.tapa, tapa: SALERO.tapa, nivel: V / a, marcas: marcas(v1 / a), lado: 2 * SALERO.r + 0.3 }; }
    if (sus === 'C12H22O11') { const w = ladoMol(sus); return { tipo: 'bolsa', ancho: w, nivel: V / (w * w), alto: V / (w * w) + 0.9, marcas: marcas(w), lado: w + 0.1 }; }
    if (sus === 'Cu') {
      const { hilo, r } = ALAMBRE, vuelta = Math.PI * hilo ** 2 * 2 * Math.PI * r, vueltas = V / vuelta;
      return { tipo: 'rollo', hilo, r, vueltas, alto: (vueltas + 1) * 2 * hilo, marcas: marcas(v1 / vuelta * 2 * hilo).map(y => y + hilo), lado: 2 * (r + hilo) };
    }
    // Un perno de 1 mol: la cabeza y el vástago suman v1. El último se achica parejo hasta el volumen que falta.
    const largo = (v1 - AREA_HEX * PERNO.cabeza) / (Math.PI * PERNO.r ** 2), k = Array(enteros).fill(1), resto = n - enteros; if (resto > 1e-6) k.push(Math.cbrt(resto));
    return { tipo: 'pernos', caras: PERNO.caras, cabeza: PERNO.cabeza, r: PERNO.r, largo, pernos: k.map((e, i) => ({ escala: e, x: (i - (k.length - 1) / 2) * 2.4 })), alto: PERNO.cabeza + largo, marcas: marcas(0).map(() => PERNO.cabeza + largo * 0.5), lado: 2.4 * k.length };
  }
  function muestra(sus, n) {
    const masa = n * M(sus), o = objeto(sus, n);
    return { sus, nombre: SUST[sus].nombre, bonita: SUST[sus].bonita, n, masa, volumen: masa / SUST[sus].rho, objeto: o, lado: o.lado, alto: o.alto, en: SUST[sus].en };
  }
  // Moléculas del gas: rebotan entre las paredes en línea recta; en T_GAS vuelven a donde partieron (el recorrido se
  // repite sin saltos). Es un dibujo del movimiento desordenado, en cámara lenta y sin choques entre ellas.
  function rebote(p0, vueltas, t, L) {
    let u = (p0 + vueltas * t / T_GAS) % 1; if (u < 0) u += 1;
    return (u < 0.5 ? 2 * u : 2 - 2 * u) * L;
  }
  const az = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  function gas(n, t) {
    const lado = Math.cbrt(motor().VM * 1000), alto = n * lado, r = 0.9, cuantas = Math.round(POR_MOL * n), moleculas = [];
    for (let i = 0; i < cuantas; i++) {
      const v = k => (1 + Math.floor(az(i, k) * 2)) * (az(i, k + 9) < 0.5 ? -1 : 1), hueco = lado - 4 * r;
      moleculas.push({
        en: [rebote(az(i, 1), v(4), t, hueco) - hueco / 2, 2 * r + rebote(az(i, 2), v(5), t, alto - 4 * r), rebote(az(i, 3), v(6), t, hueco) - hueco / 2],
        giro: 2 * Math.PI * (az(i, 7) + v(8) * t / T_GAS), inclina: Math.PI * az(i, 8),
      });
    }
    return { n, masa: n * M('O2'), litros: n * motor().VM, lado, alto, r, moleculas };
  }
  // Átomos de una entidad, en unidades del lado de su cubo (−0,5 a 0,5). H₂O: el ángulo real (104,5°) y sus dos enlaces; NaCl: un
  // par de iones; metales: un átomo; azúcar: sus 45 átomos apretados, C al centro (no es la forma real de la molécula).
  function entidad(sus) {
    if (sus === 'H2O') {
      const a = 104.5 / 2 * Math.PI / 180, d = 0.31;
      return [{ el: 'O', en: [0, 0.08, 0], r: 0.23 }, ...[-1, 1].map(s => ({ el: 'H', en: [s * d * Math.sin(a), 0.08 - d * Math.cos(a), 0], r: 0.14 }))];
    }
    if (sus === 'NaCl') return [{ el: 'Na', en: [-0.27, 0, 0], r: 0.16 }, { el: 'Cl', en: [0.17, 0, 0], r: 0.28 }];
    if (sus === 'Fe' || sus === 'Cu') return [{ el: sus, en: [0, 0, 0], r: 0.46 }];
    const at = motor().atomos(sus), sitios = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) sitios.push([(i - 1.5) * 0.22, (j - 1.5) * 0.22, (k - 1.5) * 0.22]);
    const d2 = p => Math.hypot(p[0], p[1] * 1.02, p[2] * 1.04);
    sitios.sort((p, q) => d2(p) - d2(q));
    const orden = [].concat(Array(at.C).fill('C'), Array(at.O).fill('O'), Array(at.H).fill('H'));
    return orden.map((el, i) => ({ el, en: sitios[i], r: el === 'H' ? 0.075 : 0.115 }));
  }
  function elementos(sus) {
    const at = motor().atomos(sus), total = Object.values(at).reduce((a, b) => a + b, 0), masa = M(sus);
    return Object.keys(at).map(el => ({ el, atomos: at[el], pctAtomos: 100 * at[el] / total, pct: 100 * at[el] * motor().MASAS[el] / masa }));
  }

  const VISTA = { mostrador: { giro: -18, inclinacion: 24 }, masas: { giro: -18, inclinacion: 24 }, gas: { giro: -28, inclinacion: 14 }, lupa: { giro: -18, inclinacion: 24 }, elementos: { giro: -20, inclinacion: 24 } };
  // Centímetros → escena, y el punto que queda al centro del cuadro.
  const ESCALA = { mostrador: 0.2, masas: 0.2, gas: 0.062, lupa: 0.2, elementos: 0.19 };
  const CENTRO = { mostrador: [0, 3.6, 0], masas: [0, 3.6, 0], gas: [6, 22, 0], lupa: [0, 3.6, 0], elementos: [0, 4.6, 0] };

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'mostrador', sus = SUST[val.sus] ? val.sus : 'H2O';
    const n = Number(val.n) || 1, m = Number(val.m) || 100, t = Math.max(0, Number(val.t) || 0);
    let items = [], g = null, els = null, alt;
    if (caso === 'mostrador') items = CLAVES.map(k => muestra(k, n));
    if (caso === 'masas') items = EN_MASAS.map(k => muestra(k, motor().moles(k, { gramos: m }).n));
    if (caso === 'gas') { items = [muestra(sus, n)]; g = gas(n, t); }
    if (caso === 'lupa') items = CLAVES.map(k => Object.assign(muestra(k, 1), { atomos: entidad(k), lado: ladoMol(k), alto: ladoMol(k) }));
    // Por elemento: a la izquierda, 1 mol de la sustancia tal como se ve; a su lado, una bandeja y un tubo por elemento.
    if (caso === 'elementos') { els = elementos(sus); const x = j => (j - els.length / 2) * 7; els.forEach((e, j) => { e.x = x(j + 1); }); items = [Object.assign(muestra(sus, 1), { en: [x(0), 0], rotulo: `${SUST[sus].nombre} ${SUST[sus].bonita}` })]; }
    // En la lupa las partículas tiemblan en su sitio (el calor nunca las deja quietas); se repite cada T_GAS sin saltos.
    if (caso === 'lupa') items.forEach((i, q) => { const w = 2 * Math.PI * t / T_GAS; i.tiembla = [Math.sin(w * (5 + q % 2)), Math.sin(w * (6 + q % 3) + 1), Math.sin(w * 7 + q)].map(x => 0.03 * x * i.lado); });
    items.forEach(i => { i.elegida = i.sus === sus; });
    const item = items.find(i => i.elegida) || (caso === 'masas' ? null : muestra(sus, n));
    const lista = fn => items.map(fn).join('; ');
    if (caso === 'mostrador') { items.forEach(i => { i.rotulo = `${i.nombre} ${f(i.masa, 1)} g`; }); alt = `${f(n)} mol de cada sustancia en su balanza (agua en un vaso, sal en un salero, pernos de hierro, una bolsa de azúcar y un rollo de alambre de cobre): ${lista(i => `${i.nombre}, ${f(i.masa, 1)} g y ${vol(i.volumen)}`)}.`; }
    if (caso === 'masas') { items.forEach(i => { i.rotulo = `${i.nombre} ${f(i.n)} mol`; }); alt = `${f(m)} g de cada sustancia: ${lista(i => `${i.nombre}, ${f(i.n)} mol`)}.`; }
    if (caso === 'gas') { item.rotulo = `${item.nombre} ${vol(item.volumen)}`; alt = `${f(n)} mol de oxígeno, un gas a 0 °C y 1 atm, ${n === 1 ? 'llena' : 'llenan'} una caja de ${f(g.litros, 1)} L; al lado, ${f(n)} mol de ${item.nombre} ${n === 1 ? 'ocupa' : 'ocupan'} ${vol(item.volumen)}. Una pelota de fútbol da la escala.`; }
    if (caso === 'lupa') { items.forEach(i => { i.rotulo = `${i.nombre} ${i.bonita}`; }); alt = `Una sola partícula de cada sustancia dentro del espacio que le toca, muy ampliada: ${lista(i => `${i.nombre}, ${i.atomos.length} ${i.atomos.length === 1 ? 'átomo' : i.sus === 'NaCl' ? 'iones' : 'átomos'}`)}.`; }
    if (caso === 'elementos') alt = `${SUST[sus].nombre}, ${SUST[sus].bonita}, por elemento: ${els.map(e => `${e.el}, ${e.atomos} ${e.atomos === 1 ? 'átomo' : 'átomos'} y ${f(e.pct, 1)} % de la masa`).join('; ')}.`;
    // Encuadre: la caja de 2 mol de gas y los tres elementos del azúcar se salían del cuadro; se aleja y se sube la mira.
    let escala = ESCALA[caso], centro = CENTRO[caso];
    if (caso === 'gas' && g.alto > 45) { escala = ESCALA.gas * 45 / g.alto; centro = [6, g.alto / 2, 0]; }
    if (caso === 'elementos' && els.length > 2) escala = 0.155;
    const datos = { escena: caso, caso, sus, vista: VISTA[caso], escala, centro, distancia: caso === 'gas' ? 7.8 : 7.3, items, gas: g, balon: caso === 'gas' ? BALON : null, elementos: els, bonita: SUST[sus].bonita, alt };
    return { datos, caso, sus, items, item, gas: g, elementos: els, m, n };
  }
  return { escena, muestra, objeto, gas, entidad, elementos, ladoMol, CASOS, SUST, CLAVES, EN_MASAS, T_GAS, POR_MOL, BALON, f, vol };
});
