/*
 * Mapas y planos que se levantan (Mesa 7, 22 dic 2026; docs/3d.md): el motor de la mesa «Del mapa al terreno» de
 * razonamiento-verbal.textos-discontinuos. Calcula el terreno de cada lugar, sus curvas de nivel, dónde está quien camina,
 * qué se ve más alto desde un punto y si una frase la dice el mapa, choca con él o no está en él. Así la figura, la
 * lectura y los retos usan el mismo número (regla 1). Todos los lugares son inventados. Sin DOM: en el navegador es
 * window.Mapa3D y en Node, require('./mapa3d.js').
 *
 *   escena({ caso, frase, alza, p }) → { datos, veredicto, texto, porque, altura, entre, … }
 *     caso   'cerro' | 'quebrada' | 'cumbres' | 'casa' | 'corte'
 *     frase  'A' … 'D' (cada lugar trae las suyas)
 *     alza   0 (mapa acostado) a 100 (relieve con la misma escala en alto y en ancho: nada se exagera)
 *     p      0 a 100: por dónde va la persona; en el corte, por dónde pasa la línea A–B
 *   veredicto 'dice' (el mapa la sostiene) | 'choca' (el mapa la contradice) | 'nodice' (el mapa no trae ese dato).
 *   Los de tipo 'dice' y 'choca' salen de una cuenta sobre el terreno; 'nodice' es de lectura: el dato no está.
 *
 * Coordenadas en metros: x al este, z al sur (hacia quien mira), y la altitud. El norte va arriba, como en el mapa.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica();
  if (nodo) module.exports = api;
  else root.Mapa3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['cerro', 'quebrada', 'cumbres', 'casa', 'corte'];
  const EQ = 50;                                    // metros de altitud entre una curva y la siguiente
  const X = 600, Z = 400;                           // medio ancho y medio alto del mapa
  const NX = 60, NZ = 40;                           // cuadrícula del terreno (20 m por cuadro)
  const g = (u, s) => Math.exp(-(u * u) / (s * s));
  const f = (x, d = 0) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('.', ',').replace('-', '−');
  const limitar = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- Los terrenos ----------
  const CUMBRES = { oeste: { x: -170, z: 0 }, este: { x: 330, z: -170 } };
  const rio = x => 70 * Math.sin(x / 190);          // por dónde va el río (z según x)
  const LAGUNA = { x: 190, z: 90, nivel: 3860 };
  const TERRENO = {
    // Un cerro que baja suave al oeste y de golpe al este. Su cumbre pasa de la última curva: cuánto, no lo dice.
    cerro: { base: 3780, alto: (x, z) => 3800 + 375 * g(x - 160, x < 160 ? 430 : 190) * g(z, 270) },
    // Una quebrada: el fondo baja hacia el oeste y las dos laderas suben desde el río.
    quebrada: { base: 3560, alto: (x, z) => 3605 + 0.17 * (x + X) + 300 * (1 - g(z - rio(x), 210)) },
    // Dos cumbres con la misma cota; la del oeste está más cerca del pueblo.
    cumbres: { base: 3780, alto: (x, z) => 3800 + 320 * Math.max(pico(x, z, CUMBRES.oeste), pico(x, z, CUMBRES.este)) },
    // Una loma al oeste y una laguna al este, para cortarlas con la línea A–B.
    corte: { base: 3780, alto: (x, z) => Math.max(fondo(x, z), LAGUNA.nivel), agua: (x, z) => fondo(x, z) < LAGUNA.nivel },
  };
  function fondo(x, z) { return 3890 + 230 * g(x + 230, 220) * g(z + 60, 240) + 60 * g(x - 560, 170) - 90 * g(x - LAGUNA.x, 150) * g(z - LAGUNA.z, 130); }
  // Un pico: se empina cada vez más hacia la punta, así la cumbre se ve desde el pie.
  function pico(x, z, c) { return Math.exp(-(Math.hypot(x - c.x, z - c.z, 20) - 20) / 170); }
  const altura = (caso, x, z) => TERRENO[caso].alto(x, z);
  const pendiente = (caso, x, z) => { const e = 2, a = altura; return Math.hypot(a(caso, x + e, z) - a(caso, x - e, z), a(caso, x, z + e) - a(caso, x, z - e)) / (2 * e); };
  // Entre qué curvas queda un punto: lo único que el mapa afirma de su altitud. La de abajo cuenta como alcanzada.
  const entre = y => { const a = Math.floor(y / EQ + 1e-9) * EQ; return [a, a + EQ]; };

  // ---------- Curvas de nivel ----------
  // Tramos [[x, z], [x, z]] de cada curva, recorriendo la cuadrícula hasta z = zc (dos triángulos por cuadro, los mismos
  // con que la pieza arma el terreno: la curva cae justo sobre la superficie).
  const filas = zc => { const out = []; for (let j = 0; j <= NZ; j++) { const z = -Z + j * 2 * Z / NZ; if (z < zc - 1e-6) out.push(z); } out.push(zc); return out; };
  function curvas(caso, zc) {
    const zs = filas(zc === undefined ? Z : zc), xs = Array.from({ length: NX + 1 }, (_, i) => -X + i * 2 * X / NX);
    const H = zs.map(z => xs.map(x => altura(caso, x, z))), por = {};
    const agua = TERRENO[caso].agua;
    for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i < NX; i++) {
      const P = [[xs[i], zs[j], H[j][i]], [xs[i + 1], zs[j], H[j][i + 1]], [xs[i + 1], zs[j + 1], H[j + 1][i + 1]], [xs[i], zs[j + 1], H[j + 1][i]]];
      for (const T of [[P[0], P[3], P[2]], [P[0], P[2], P[1]]]) {
        const min = Math.min(T[0][2], T[1][2], T[2][2]), max = Math.max(T[0][2], T[1][2], T[2][2]);
        for (let c = Math.ceil(min / EQ) * EQ; c <= max; c += EQ) {
          const pts = [];
          for (const [a, b] of [[T[0], T[1]], [T[1], T[2]], [T[2], T[0]]]) if ((a[2] < c) !== (b[2] < c)) { const s = (c - a[2]) / (b[2] - a[2]); pts.push([a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])]); }
          if (pts.length === 2 && !(agua && agua(...pts[0]))) (por[c] = por[c] || []).push(pts);
        }
      }
    }
    return Object.keys(por).map(Number).sort((a, b) => a - b).map(c => ({ cota: c, tramos: por[c] }));
  }

  // ---------- Quien camina ----------
  const PUEBLO = { x: -480, z: 270 };
  const zCorte = p => -240 + 480 * p / 100;         // la línea A–B, del norte al sur
  function persona(caso, p) {
    const s = p / 100;
    if (caso === 'cerro') return { x: -520 + 1040 * s, z: 0 };             // de oeste a este, por la cumbre
    if (caso === 'quebrada') return { x: 0, z: 340 - 680 * s };            // de sur a norte, cruzando el río
    if (caso === 'cumbres') return { x: PUEBLO.x + 1000 * s, z: PUEBLO.z };  // del pueblo hacia el este, por el llano
    return null;
  }
  // Ángulo con que se ve una cumbre desde el suelo de un punto (grados sobre la horizontal).
  function angulo(de, cumbre) {
    const c = CUMBRES[cumbre], d = Math.hypot(c.x - de.x, c.z - de.z);
    return Math.atan2(altura('cumbres', c.x, c.z) - altura('cumbres', de.x, de.z), d) * 180 / Math.PI;
  }
  // ¿El terreno deja ver la cumbre desde ahí? (se recorre la línea de vista cada 10 m, hasta 25 m antes de la punta)
  function seVe(de, cumbre) {
    const c = CUMBRES[cumbre], y0 = altura('cumbres', de.x, de.z) + 1.6, y1 = altura('cumbres', c.x, c.z), L = Math.hypot(c.x - de.x, c.z - de.z);
    for (let s = 10 / L; s < 1 - 25 / L; s += 10 / L) if (altura('cumbres', de.x + s * (c.x - de.x), de.z + s * (c.z - de.z)) > y0 + s * (y1 - y0) + 1) return false;
    return true;
  }

  // ---------- La casa (plano en metros, 10 × 7; el centro del dibujo es el centro de la casa) ----------
  // La altura de las paredes la pone la maqueta: el plano no la dice.
  const CASA = {
    ancho: 10, fondo: 7, pared: 2.4, grosor: 0.16,
    cuartos: [
      { id: 'sala', nombre: 'Sala', x0: -5, x1: 0.5, z0: 0, z1: 3.5 }, { id: 'cocina', nombre: 'Cocina', x0: 0.5, x1: 5, z0: 0, z1: 3.5 },
      { id: 'dorm1', nombre: 'Dormitorio 1', x0: -5, x1: -1, z0: -3.5, z1: 0 }, { id: 'bano', nombre: 'Baño', x0: -1, x1: 1.2, z0: -3.5, z1: 0 },
      { id: 'dorm2', nombre: 'Dormitorio 2', x0: 1.2, x1: 5, z0: -3.5, z1: 0 },
    ],
    // Muros [x0, z0, x1, z1]; los huecos son las puertas. `ventana`: muro bajo.
    muros: [
      [-5, -3.5, -4, -3.5], [-4, -3.5, -2.6, -3.5, 'ventana'], [-2.6, -3.5, 2.4, -3.5], [2.4, -3.5, 3.8, -3.5, 'ventana'], [3.8, -3.5, 5, -3.5],
      [5, -3.5, 5, 3.5], [-5, -3.5, -5, 1], [-5, 1, -5, 2.5, 'ventana'], [-5, 2.5, -5, 3.5],
      [-5, 3.5, -2.9, 3.5], [-2, 3.5, 2, 3.5], [2, 3.5, 3.6, 3.5, 'ventana'], [3.6, 3.5, 5, 3.5],
      [-5, 0, -2.6, 0], [-1.7, 0, -1, 0], [-1, -3.5, -1, 0], [-1, 0, -0.4, 0], [0.4, 0, 1.6, 0], [2.5, 0, 5, 0], [1.2, -3.5, 1.2, 0],
      [0.5, 1.6, 0.5, 3.5],
    ],
    // El recorrido de quien entra: puerta, sala, puerta del baño.
    camino: [[-2.45, 4.3], [-2.45, 1.6], [0, 0.9], [0, -1.9]],
  };
  const cuartoDe = (x, z) => CASA.cuartos.find(c => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) || null;
  const area = id => { const c = CASA.cuartos.find(q => q.id === id); return (c.x1 - c.x0) * (c.z1 - c.z0); };
  function enCamino(s) {
    const c = CASA.camino, L = c.slice(1).map((q, i) => Math.hypot(q[0] - c[i][0], q[1] - c[i][1]));
    let r = s * L.reduce((a, b) => a + b, 0);
    for (let i = 0; i < L.length; i++) { if (r <= L[i] || i === L.length - 1) { const k = Math.min(1, r / L[i]); return { x: c[i][0] + k * (c[i + 1][0] - c[i][0]), z: c[i][1] + k * (c[i + 1][1] - c[i][1]) }; } r -= L[i]; }
    return { x: c[0][0], z: c[0][1] };
  }

  // ---------- Las frases ----------
  // texto: la frase que se compara con el mapa; cierto(p): la cuenta que la decide (sin ella, el dato no está en el mapa);
  // si, no: la pista del mapa que lo muestra, en pocas palabras.
  const max = (z0, xs) => Math.max(...xs.map(x => altura('corte', x, z0)));
  const XS = Array.from({ length: 121 }, (_, i) => -X + 10 * i);
  const FRASES = {
    cerro: {
      A: { texto: 'El oeste es más empinado', cierto: () => empinado('cerro', -1) > empinado('cerro', 1), no: 'ahí las curvas van separadas', prueba: 'oeste' },
      B: { texto: 'El este es más empinado', cierto: () => empinado('cerro', 1) > empinado('cerro', -1), si: 'ahí las curvas van juntas', prueba: 'este' },
      C: { texto: 'La cumbre mide 4170 m', nodice: 'solo dice que pasa de 4150 m', prueba: 'cima' },
      D: { texto: 'La cumbre pasa de 4200 m', cierto: () => altura('cerro', 160, 0) > 4200, no: 'falta la curva de 4200 m', prueba: 'cima' },
    },
    quebrada: {
      A: { texto: 'El río lleva agua todo el año', nodice: 'solo dice por dónde va', prueba: null },
      B: { texto: 'El río baja hacia el oeste', cierto: () => altura('quebrada', -X, rio(-X)) < altura('quebrada', X, rio(X)), si: 'cruza curvas cada vez más bajas', prueba: 'rio' },
      C: { texto: 'Al salir del río se baja', cierto: () => altura('quebrada', 0, 200) < altura('quebrada', 0, rio(0)), no: 'a los lados, las curvas suben', prueba: 'lados' },
      D: { texto: 'El río baja hacia el este', cierto: () => altura('quebrada', X, rio(X)) < altura('quebrada', -X, rio(-X)), no: 'al este, las curvas son más altas', prueba: 'rio' },
    },
    cumbres: {
      A: { texto: 'Las dos cumbres miden lo mismo', cierto: () => Math.abs(cota('oeste') - cota('este')) < 1, si: 'las dos cotas dicen 4120 m', prueba: 'cotas' },
      B: { texto: 'La cumbre este es más baja', cierto: () => cota('este') < cota('oeste') - 1, no: 'las dos cotas dicen 4120 m', prueba: 'cotas' },
      C: { texto: 'La oeste está más cerca del pueblo', cierto: () => lejos('oeste') < lejos('este'), si: 'se mide con la escala', prueba: 'lejos' },
      D: { texto: 'En el pueblo viven 300 personas', nodice: 'solo dice dónde está', prueba: null },
    },
    casa: {
      A: { texto: 'La cocina es más grande que la sala', cierto: () => area('cocina') > area('sala'), no: 'la sala ocupa más', prueba: 'salas' },
      B: { texto: 'El techo está a 2,4 m', nodice: 'esa altura la puso la maqueta', prueba: 'techo' },
      C: { texto: 'Al baño se entra por la sala', cierto: () => porLaSala(), si: 'la puerta da a la sala', prueba: 'bano' },
      D: { texto: 'Las paredes son de adobe', nodice: 'solo dice dónde están', prueba: null },
    },
    corte: {
      A: { texto: 'La línea A–B cruza la laguna', cierto: p => XS.some(x => TERRENO.corte.agua(x, zCorte(p))), si: 'pasa por encima del azul', no: 'el azul queda fuera de la línea', prueba: 'linea' },
      B: { texto: 'Debajo de la loma hay roca', nodice: 'solo dice la forma del suelo', prueba: null },
      C: { texto: 'Entre A y B se sube a más de 4050 m', cierto: p => max(zCorte(p), XS) > 4050, si: 'la línea cruza la curva de 4050 m', no: 'la línea no toca esa curva', prueba: 'linea' },
      D: { texto: 'De A a B el camino es plano', cierto: p => max(zCorte(p), XS) - Math.min(...XS.map(x => altura('corte', x, zCorte(p)))) < EQ, no: 'la línea cruza varias curvas', prueba: 'linea' },
    },
  };
  // Pendiente más fuerte de cada lado del cerro (lado −1: oeste; +1: este), por la línea de la cumbre.
  function empinado(caso, lado) { let m = 0; for (let d = 10; d <= 440; d += 10) m = Math.max(m, pendiente(caso, 160 + lado * d, 0)); return m; }
  const cota = c => altura('cumbres', CUMBRES[c].x, CUMBRES[c].z);
  const lejos = c => Math.hypot(CUMBRES[c].x - PUEBLO.x, CUMBRES[c].z - PUEBLO.z);
  // La puerta del baño está en su muro sur: lo que hay al otro lado es la sala.
  function porLaSala() { const c = cuartoDe(0, 0.1); return !!c && c.id === 'sala'; }

  // Lo que señala cada frase en el mapa: líneas sobre el terreno (de, a, en [x, z]) y su rótulo.
  function pruebas(caso, id, p) {
    const zc = zCorte(p);
    switch (id) {
      case 'oeste': return { lineas: [[[-400, 0], [60, 0]]], rotulo: 'separadas', en: [-170, 0] };
      case 'este': return { lineas: [[[210, 0], [430, 0]]], rotulo: 'juntas', en: [330, 0] };
      case 'cima': return { lineas: [], rotulo: 'más de 4150 m', en: [160, 0] };
      case 'rio': return { lineas: [], flujo: true, rotulo: 'baja', en: [-330, rio(-330)] };
      case 'lados': return { lineas: [[[0, 20], [0, 300]], [[0, -20], [0, -300]]], rotulo: 'sube', en: [0, -300] };
      case 'cotas': return { lineas: [], rotulo: null, en: null };
      case 'lejos': return { lineas: [[[PUEBLO.x, PUEBLO.z], [CUMBRES.oeste.x, CUMBRES.oeste.z]]], rotulo: 'más cerca', en: [-330, 140] };
      case 'linea': return { lineas: [[[-X, zc], [X, zc]]], rotulo: null, en: null };
      default: return { lineas: [], rotulo: null, en: null };
    }
  }

  // Dónde se escribe la cota de unas curvas: el punto de la curva más cercano al frente en la dirección dada.
  const COTAS = { cerro: [[3850, -1, 0.9], [4000, -1, 0.9], [4150, -1, 0.9]], quebrada: [[3700, 1, 0], [4000, 1, 1.2]], cumbres: [[3850, 0.2, 1]], corte: [[3950, -1, -0.6], [4050, -1, -0.6]] };
  function puntoCota(caso, cota, ux, uz, zc) {
    const c = curvas(caso, zc).find(q => q.cota === cota); if (!c) return null;
    let m = null, v = -Infinity;
    for (const [[x, z]] of c.tramos) { const s = x * ux + z * uz; if (s > v && Math.abs(x) < X - 60 && Math.abs(z) < Z - 30) { v = s; m = [x, z]; } }
    return m && { x: m[0], z: m[1], y: cota, rotulo: String(cota) };
  }
  const memoCotas = {};
  const cotasDe = (caso, zc) => (memoCotas[caso + zc] = memoCotas[caso + zc] || COTAS[caso].map(([c, ux, uz]) => puntoCota(caso, c, ux, uz, zc)).filter(Boolean));

  // ---------- La escena ----------
  const NOMBRE = { cerro: 'Cerro Huayrani', quebrada: 'Quebrada Yuraq', cumbres: 'Pueblo de Tincuy', casa: 'Casa de los Quispe', corte: 'Laguna Sumaq' };
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'cerro', letra = FRASES[caso][val.frase] ? val.frase : 'A';
    const p = limitar(val.p === undefined ? 0 : val.p, 0, 100), alza = limitar(val.alza === undefined ? 100 : val.alza, 0, 100) / 100;
    const fr = FRASES[caso][letra], ok = fr.cierto ? !!fr.cierto(p) : null;
    const veredicto = ok === null ? 'nodice' : ok ? 'dice' : 'choca';
    const porque = ok === null ? fr.nodice : ok ? fr.si : fr.no;
    const r = { caso, frase: letra, p, alza, texto: fr.texto, veredicto, porque, nombre: NOMBRE[caso] };
    const d = { caso, frase: letra, veredicto, alza, nombre: NOMBRE[caso] };
    if (caso === 'casa') {
      const q = enCamino(p / 100), c = cuartoDe(q.x, q.z);
      r.cuarto = c ? c.nombre : 'Entrada';
      d.persona = { x: q.x, z: q.z, rotulo: r.cuarto };
      d.prueba = fr.prueba;
    } else {
      d.base = TERRENO[caso].base;
      d.zc = caso === 'corte' ? zCorte(p) : Z;
      const q = persona(caso, p);
      if (q) {
        r.altura = altura(caso, q.x, q.z); r.entre = entre(r.altura);
        d.persona = { x: q.x, z: q.z, y: r.altura, rotulo: `entre ${r.entre[0]} y ${r.entre[1]} m` };
      }
      if (caso === 'cumbres') {
        r.angulos = { oeste: angulo(q, 'oeste'), este: angulo(q, 'este') };
        r.ven = { oeste: seVe(q, 'oeste'), este: seVe(q, 'este') };
        d.persona.rotulo = `oeste ${f(r.angulos.oeste)}° · este ${f(r.angulos.este)}°`;
        d.miradas = ['oeste', 'este'].map(c => ({ x: CUMBRES[c].x, z: CUMBRES[c].z, y: cota(c), ve: r.ven[c] }));
      }
      d.cotas = cotasDe(caso, d.zc);
      d.prueba = pruebas(caso, fr.prueba, p);
    }
    d.texto = fr.texto;
    d.alt = `${NOMBRE[caso]}, lugar inventado. ${ALT[caso]} ${d.persona ? `La persona: ${d.persona.rotulo}. ` : ''}Frase ${letra}: «${fr.texto}»; ${{ dice: 'el mapa la dice', choca: 'choca con el mapa', nodice: 'el mapa no lo dice' }[veredicto]}: ${porque}.`;
    r.datos = d;
    return r;
  }
  const ALT = {
    cerro: 'Mapa con curvas de nivel cada 50 m que se levanta: un cerro suave al oeste y empinado al este.',
    quebrada: 'Mapa con curvas de nivel cada 50 m que se levanta: un río entre dos laderas.',
    cumbres: 'Mapa con curvas de nivel cada 50 m que se levanta: dos cumbres de 4120 m y un pueblo.',
    casa: 'Plano de una casa de 10 por 7 metros que se vuelve maqueta: sala, cocina, dos dormitorios y baño.',
    corte: 'Mapa con curvas de nivel cada 50 m que se levanta y se corta por la línea A–B: una loma y una laguna.',
  };

  return { CASOS, EQ, X, Z, NX, NZ, TERRENO, CUMBRES, PUEBLO, LAGUNA, CASA, FRASES, NOMBRE, altura, pendiente, entre, filas, curvas, COTAS, persona, angulo, seVe, zCorte, rio, cuartoDe, area, enCamino, escena };
});
