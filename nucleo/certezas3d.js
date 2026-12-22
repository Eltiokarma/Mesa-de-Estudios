/*
 * Escenas 3D de Certezas (Mesa 7, 22 dic 2026; docs/3d.md): cinco recipientes reales de los que se saca a ciegas. Calcula
 * el peor caso y la sacada con suerte recorriendo todas las cuentas posibles (regla 1) y ubica cada objeto mientras sale;
 * la pieza «rm-certeza-3d» solo dibuja. La figura, la lectura y los retos de la mesa usan estos mismos números. Sin DOM:
 * en el navegador es window.Certezas3D; en Node, require('./certezas3d.js').
 *
 *   escena({ caso, suerte: 'peor' | 'buena', n, t }) → { datos, sinCumplir, asegura, conSuerte, van, pasos, cumplida }
 *     caso  'urna'     n bolas de cada uno de 3 colores; meta: 3 del mismo color
 *           'medias'   n medias azules y n blancas; meta: 2 blancas
 *           'guantes'  n pares de guantes iguales; meta: uno izquierdo y uno derecho
 *           'llaves'   n llaves y n candados; meta: saber qué llave abre cada candado (cada paso es una prueba)
 *           'domino'   las fichas del 0 al n, paradas de espaldas; meta: una ficha doble
 *     t     avance de la sacada, de 0 a 100 (llega al final en 85 y descansa)
 *   sinCumplir: lo más que sale sin cumplir la meta · asegura: lo que hace falta para estar seguro · conSuerte: lo menos
 *   que puede bastar · van: lo que ya salió (o las pruebas ya hechas).
 *   En las llaves, asegura = sinCumplir: después de la última prueba que falla, lo demás se deduce sin probar.
 *
 * Coordenadas: x a la derecha, y hacia arriba (la mesa está en y = 0), z hacia el que mira.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Certezas3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['urna', 'medias', 'guantes', 'llaves', 'domino'];
  const T_FIN = 85;
  const suma = xs => xs.reduce((a, b) => a + b, 0);
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const suave = x => x * x * (3 - 2 * x);

  // Todas las cuentas posibles de lo que salió (cuántos de cada clase), sin pasar de lo que hay.
  function cuentas(topes) {
    return topes.reduce((xs, n) => xs.flatMap(v => Array.from({ length: n + 1 }, (_, i) => v.concat(i))), [[]]);
  }
  // Peor caso: la cuenta más grande que todavía no cumple. Con suerte: la más chica que ya cumple.
  function extremos(topes, cumple) {
    let peor = null, buena = null;
    for (const v of cuentas(topes)) {
      if (cumple(v)) { if (!buena || suma(v) < suma(buena)) buena = v; } else if (!peor || suma(v) > suma(peor)) peor = v;
    }
    return { peor, buena };
  }

  const RECETAS = {
    urna: { clases: n => [['celeste', n], ['negra', n], ['blanca', n]], cumple: v => Math.max(...v) >= 3, meta: '3 del mismo color', nombre: ['bola', 'bolas'], fem: true, hay: n => `${n} bolas de cada color` },
    medias: { clases: n => [['azul', n], ['blanca', n]], cumple: v => v[1] >= 2, meta: '2 medias blancas', nombre: ['media', 'medias'], fem: true, hay: n => `${n} azules y ${n} blancas` },
    guantes: { clases: n => [['izquierdo', n], ['derecho', n]], cumple: v => v[0] >= 1 && v[1] >= 1, meta: 'uno izquierdo y uno derecho', nombre: ['guante', 'guantes'], fem: false, hay: n => `${n} izquierdos y ${n} derechos` },
    domino: { clases: n => [['simple', n * (n + 1) / 2], ['doble', n + 1]], cumple: v => v[1] >= 1, meta: 'una ficha doble', nombre: ['ficha', 'fichas'], fem: true, hay: n => `Fichas del 0 al ${n}` },
    llaves: { meta: 'saber qué llave abre cada candado', nombre: ['prueba', 'pruebas'], fem: true, hay: n => `${n} llaves y ${n} candados` },
  };
  const ordinal = (k, fem) => (fem ? `la ${k}.ª` : `el ${k}.º`);

  // El orden en que salen: primero lo que no cumple, alternando clases; al final, la que cumple la meta.
  function secuencia(caso, n, suerte) {
    const R = RECETAS[caso], cl = R.clases(n), topes = cl.map(c => c[1]), ex = extremos(topes, R.cumple);
    const alternar = v => { const q = v.slice(), out = []; while (suma(q) > 0) q.forEach((x, i) => { if (x > 0) { out.push(i); q[i]--; } }); return out; };
    if (suerte === 'buena') return { ex, orden: alternar(ex.buena) };
    // Cualquiera de las que quedan obliga; se muestra la primera clase que todavía tiene.
    const obliga = topes.findIndex((x, i) => x > ex.peor[i]);
    return { ex, orden: alternar(ex.peor).concat(obliga) };
  }

  // Pruebas de las llaves: con la peor suerte cada llave falla en todos los candados que quedan menos uno, que se deduce;
  // con suerte, cada llave abre el primero que prueba. La última llave nunca se prueba.
  function pruebasLlaves(n, suerte) {
    const libres = Array.from({ length: n }, (_, i) => i), pruebas = [], casa = [], sabe = [], prob = [];
    for (let k = 0; k < n; k++) {
      if (suerte === 'buena') {
        const c = libres.shift(); casa.push(c); prob.push(k < n - 1);
        if (k < n - 1) pruebas.push({ llave: k, candado: c, abre: true });
      } else {
        const c = libres.pop(); casa.push(c); prob.push(false);
        for (const x of libres) pruebas.push({ llave: k, candado: x, abre: false });
      }
      sabe.push(pruebas.length);   // cuántas pruebas hacen falta para saber esta llave
    }
    return { pruebas, casa, sabe, porPrueba: prob };
  }

  // ---------- Dónde va cada cosa ----------
  const R_BOLA = 0.2;
  const dentroDe = {
    // Capas de 7 bolas: una al centro y seis alrededor.
    urna: i => { const c = Math.floor(i / 7), j = i % 7, a = (j * 60 + c * 30) * Math.PI / 180; return { en: [j ? 0.42 * Math.cos(a) : 0, 0.34 + c * 0.41, -0.95 + (j ? 0.42 * Math.sin(a) : 0)], giro: [0, 0, 0] }; },
    medias: i => ({ en: [-0.88 + (i % 5) * 0.44, 0.46, -0.72 - Math.floor(i / 5) * 0.36], giro: [0, 0, 0] }),
    guantes: i => ({ en: [-0.92 + (i % 5) * 0.46, 0.08, -0.75 - Math.floor(i / 5) * 0.42], giro: [0, i % 3 === 1 ? 180 : 0, 0] }),
    domino: i => ({ en: [-1.35 + (i % 7) * 0.45, 0, -0.75 - Math.floor(i / 7) * 0.5], giro: [0, 180, 0] }),
  };
  const MESA = {
    urna: { fila: 4, dx: 0.72, z0: 0.45, dz: 0.68, y: R_BOLA + 0.04, r: 0.27, giro: () => [0, 0, 0] },
    medias: { fila: 4, dx: 0.86, z0: 0.3, dz: 0.85, y: 0.1, r: 0.36, giro: () => [-62, 0, 0] },
    guantes: { fila: 3, dx: 1.05, z0: 0.3, dz: 0.95, y: 0.04, r: 0.33, giro: i => [0, i % 2 ? 180 : 0, 0] },
    domino: { fila: 6, dx: 0.54, z0: 0.2, dz: 0.62, y: 0.04, r: 0.23, giro: () => [-18, 0, 0] },
  };
  function puesto(caso, i, total) {
    const m = MESA[caso], filas = Math.ceil(total / m.fila), f = Math.floor(i / m.fila), en = f < filas - 1 ? m.fila : total - f * m.fila;
    return { en: [(i % m.fila - (en - 1) / 2) * m.dx, m.y, m.z0 + f * m.dz + (filas === 1 ? m.dz / 2 : 0)], giro: m.giro(i) };
  }
  const mezcla = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
  // Un viaje de a hasta b: sube, pasa y baja (arco).
  const viaje = (a, b, u, alto) => { const s = suave(u), p = mezcla(a, b, s); p[1] += alto * Math.sin(Math.PI * s); return p; };

  // Los rótulos van en el eje de giro, muy arriba y muy abajo: la base 3D los deja en el borde del cuadro, sin tapar las
  // marcas aunque se gire. Abajo hay uno solo a la vez: naranja mientras sale lo que no cumple y turquesa al final.
  const Z_EJE = 0.15, enEje = (cy, alto) => [0, cy + alto, Z_EJE];

  const VISTA = { urna: { giro: -14, inclinacion: 30 }, medias: { giro: -16, inclinacion: 36 }, guantes: { giro: -14, inclinacion: 26 }, llaves: { giro: -12, inclinacion: 30 }, domino: { giro: -14, inclinacion: 32 } };
  const fichas = n => { const s = [], d = []; for (let a = 0; a <= n; a++) for (let b = a; b <= n; b++) (a === b ? d : s).push([a, b]); return [s, d]; };

  function escenaSacar(caso, n, suerte, t) {
    const R = RECETAS[caso], cl = R.clases(n), { ex, orden } = secuencia(caso, n, suerte), N = orden.length;
    const p = lim(t / T_FIN, 0, 1) * N, sinCumplir = suma(ex.peor), asegura = sinCumplir + 1, conSuerte = suma(ex.buena);
    const van = Math.floor(p + 1e-9), cumplida = van >= N, total = suma(cl.map(c => c[1]));
    // Lo que se queda llena el fondo del recipiente; lo primero que sale estaba encima.
    const quedan = cl.map((c, i) => c[1] - orden.filter(x => x === i).length), fondo = [];
    while (suma(quedan) > 0) quedan.forEach((q, i) => { if (q > 0) { fondo.push(i); quedan[i]--; } });
    const nums = caso === 'domino' ? fichas(n) : null, usados = cl.map(() => 0);
    // Las fichas sin doble (6, 10 o 15) se reparten de 7 en 7, que no comparte divisores con ellas: salen mezcladas y ninguna se repite.
    // La primera doble que sale es la 3-3: la 0-0, en blanco, no se reconoce como doble.
    const ficha = c => nums[c][(c ? usados[c]++ + 3 : usados[c]++ * 7) % nums[c].length];
    const objetos = [], discos = [];
    orden.forEach((c, i) => {
      const a = dentroDe[caso](total - 1 - i), b = puesto(caso, i, N), u = lim((p - i) * 1.25, 0, 1);
      objetos.push({ id: `s${i}`, clase: cl[c][0], ficha: nums ? ficha(c) : undefined, en: viaje(a.en, b.en, u, 0.9), giro: mezcla(a.giro, b.giro, suave(u)) });
      const papel = suerte === 'buena' ? 'suerte' : i === N - 1 ? 'obliga' : 'peor';
      discos.push({ id: `d${i}`, en: [b.en[0], 0.015, b.en[2]], r: MESA[caso].r, papel, oculto: u < 0.95 });
    });
    fondo.forEach((c, i) => { const a = dentroDe[caso](i); objetos.push({ id: `f${i}`, clase: cl[c][0], ficha: nums ? ficha(c) : undefined, en: a.en, giro: a.giro }); });
    const cy = caso === 'domino' ? 0.12 : 0.35, nSin = Math.min(van, sinCumplir);
    const rotulos = [{ id: 'hay', en: enEje(cy, 6), texto: R.hay(n) }];
    if (suerte === 'peor') {
      rotulos.push({ id: 'peor', en: enEje(cy, -6), texto: `${nSin} sin cumplir`, color: 'c-o', oculto: nSin < 1 || cumplida },
        { id: 'obliga', en: enEje(cy, -6), texto: `${sinCumplir} sin cumplir; ${ordinal(asegura, R.fem)} obliga`, color: 'c-i', oculto: !cumplida });
    } else rotulos.push({ id: 'suerte', en: enEje(cy, -6), texto: `Con suerte ${N === 1 ? 'bastó' : 'bastaron'} ${N}`, oculto: !cumplida });
    const nom = k => `${k} ${k === 1 ? R.nombre[0] : R.nombre[1]}`;
    const alt = `${R.hay(n)}. Meta: ${R.meta}. ` + (suerte === 'peor'
      ? `En el peor caso salen ${nom(sinCumplir)} sin cumplir la meta; con ${asegura} es seguro. Ya salieron ${van}.`
      : `Con suerte ${N === 1 ? 'basta' : 'bastan'} ${nom(conSuerte)}, pero no es seguro. Ya salieron ${van}.`);
    return { caso, n, suerte, sinCumplir, asegura, conSuerte, van, pasos: N, cumplida, total, orden: orden.map(c => cl[c][0]), meta: R.meta, nombre: R.nombre,
      datos: { escena: `${caso}-${n}-${suerte}`, caso, n, vista: VISTA[caso], distancia: 7, centro: [0, cy, Z_EJE], objetos, discos, rotulos, abiertos: null, alt } };
  }

  // Casilleros con candado al fondo y, delante, un tablero: una columna por candado y una fila por llave.
  const DX_LL = 0.66;
  const colX = (n, c) => (c - (n - 1) / 2) * DX_LL + 0.25, filaZ = k => 0.15 + k * 0.36;
  function escenaLlaves(n, suerte, t) {
    const L = pruebasLlaves(n, suerte), peor = pruebasLlaves(n, 'peor').pruebas.length, N = L.pruebas.length, R = RECETAS.llaves;
    const p = lim(t / T_FIN, 0, 1) * (N + 1), van = Math.min(N, Math.floor(p + 1e-9)), cumplida = p >= N + 1 - 1e-9;
    const parada = k => ({ en: [colX(n, 0) - 0.72, 0.06, filaZ(k)], giro: [0, 0, 0] });
    const enCandado = c => ({ en: [colX(n, c), 0.74, -0.42], giro: [0, 90, 0] });
    const objetos = [], discos = [], abiertos = Array(n).fill(false);
    for (let k = 0; k < n; k++) {
      // Paradas de la llave k: su sitio, cada candado que prueba y, cuando ya se sabe, el suyo.
      const suyas = L.pruebas.map((x, i) => Object.assign({ i }, x)).filter(x => x.llave === k);
      const via = suyas.map(x => ({ desde: x.i, lugar: enCandado(x.candado) }));
      if (!L.porPrueba[k]) via.push({ desde: L.sabe[k], lugar: enCandado(L.casa[k]) });
      let lug = parada(k);
      let en = lug.en, giro = lug.giro;
      for (const v of via) {
        if (p <= v.desde) break;
        const u = lim((p - v.desde) / 0.5, 0, 1);
        en = viaje(lug.en, v.lugar.en, u, 0.25); giro = mezcla(lug.giro, v.lugar.giro, suave(u)); lug = v.lugar;
      }
      objetos.push({ id: `k${k}`, clase: 'llave', en, giro });
      for (const x of suyas) discos.push({ id: `p${x.i}`, en: [colX(n, x.candado), 0.035, filaZ(k)], r: 0.14, papel: x.abre ? 'suerte' : 'peor', oculto: p < x.i + 0.7 });
      const sabida = L.porPrueba[k] ? L.sabe[k] - 1 : L.sabe[k];
      if (!L.porPrueba[k]) discos.push({ id: `q${k}`, en: [colX(n, L.casa[k]), 0.035, filaZ(k)], r: 0.14, papel: 'obliga', oculto: p < sabida + 0.6 });
      if (p >= sabida + 0.6) abiertos[L.casa[k]] = true;
    }
    const rotulos = [{ id: 'hay', en: enEje(0.35, 6), texto: R.hay(n) }];
    if (suerte === 'peor') rotulos.push({ id: 'peor', en: enEje(0.35, -6), texto: `${van} ${van === 1 ? 'prueba falla' : 'pruebas fallan'}`, color: 'c-o', oculto: van < 1 || cumplida });
    else rotulos.push({ id: 'suerte', en: enEje(0.35, -6), texto: `Con suerte bastaron ${N}`, oculto: !cumplida });
    if (suerte === 'peor') rotulos.push({ id: 'obliga', en: enEje(0.35, -6), texto: `${peor} fallan; lo demás se deduce`, color: 'c-i', oculto: !cumplida });
    const alt = `${R.hay(n)}. Meta: ${R.meta}. ` + (suerte === 'peor' ? `En el peor caso fallan ${peor} pruebas y lo demás se deduce.` : `Con suerte ${n - 1 === 1 ? 'basta 1 prueba' : `bastan ${n - 1} pruebas`}, pero no es seguro.`) + ` Pruebas hechas: ${van}.`;
    return { caso: 'llaves', n, suerte, sinCumplir: peor, asegura: peor, conSuerte: n - 1, van, pasos: N, cumplida, total: n, casa: L.casa, pruebas: L.pruebas, meta: R.meta, nombre: R.nombre,
      datos: { escena: `llaves-${n}-${suerte}`, caso: 'llaves', n, vista: VISTA.llaves, distancia: 7, centro: [0, 0.35, Z_EJE], objetos, discos, rotulos, abiertos, alt } };
  }

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'urna', n = lim(Math.round(val.n || 3), 3, 5), suerte = val.suerte === 'buena' ? 'buena' : 'peor', t = val.t || 0;
    return caso === 'llaves' ? escenaLlaves(n, suerte, t) : escenaSacar(caso, n, suerte, t);
  }
  return { escena, extremos, pruebasLlaves, CASOS, RECETAS, T_FIN, R_BOLA, colX, filaZ, DX_LL };
});
