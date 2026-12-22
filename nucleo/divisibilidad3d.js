/*
 * Escenas 3D de Divisibilidad (Mesa 8, 22 dic 2026; docs/3d.md): por qué los criterios miran solo algunas cifras. Todo es
 * de cubitos: se parte en grupos de d lo que se puede y queda a la vista lo que sobra. Sin DOM: en el navegador es
 * window.Divisibilidad3D y en Node, require('./divisibilidad3d.js'). La dibuja la pieza «ari-divisibilidad-3d».
 *
 *   escena({ caso, a, b, c, d, s }) → { datos, caso, N, d, q, r, sueltos, … }
 *     a, b, c   cifras de 1 a 9 · d ∈ DIVISORES · s de 0 (todo junto) a 1 (separado), con un descanso en cada extremo
 *     'cubo'    N = 1000 + abc: un cubo de 1000, a placas de 100, b barras de 10 y c cubitos, cada pieza partida por separado
 *     'capas'   N = abc: a capas de 100 iguales (10 × 10) y encima los demás. Lo que sobra en cada capa forma una columna.
 *     'juana'   N = abc caramelos en paquetes de d, apilados por capas, y los que no completan un paquete
 *     'bloque'  N = a × b × c: un bloque con esos lados, cortado en d partes iguales si se puede
 *   sueltos = lo que deja cada parte antes de volver a juntarlo (negativo si le falta: 1000 = 11 × 91 − 1)
 *
 * Una unidad mide un cubito. x a la derecha, y hacia arriba, z hacia el que mira; el piso es y = 0.
 * Cada prisma: { en, tam (en cubitos enteros), tipo: 'grupo' | 'sobra' | 'falta', g: 0 | 1 (tono), ab: lo que se aparta }.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Divisibilidad3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['cubo', 'capas', 'juana', 'bloque'], DIVISORES = [2, 3, 4, 8, 9, 11];
  const suma = xs => xs.reduce((s, x) => s + x, 0);
  const mod = (x, k) => ((x % k) + k) % k;
  // Lo que deja una pieza de P cubitos: el resto, o −1 si solo le falta uno para completar otro grupo de 11.
  const deja = (P, d) => { const r = P % d; return d === 11 && r === 10 ? -1 : r; };
  // Un prisma por su esquina menor y sus lados.
  const caja = (x, y, z, w, h, f, tipo, g, ab) => ({ en: [x + w / 2, y + h / 2, z + f / 2], tam: [w, h, f], tipo, g: g || 0, ab: ab || [0, 0, 0] });
  const mueve = (ps, dx, dy, dz) => ps.map(p => ({ ...p, en: [p.en[0] + dx, p.en[1] + dy, p.en[2] + dz] }));

  // Una capa de 10 × 10 en grupos de d; lo que sobra queda en la esquina de adelante a la derecha.
  function capa(d) {
    const o = [], pon = (x, z, w, f, g, tipo) => o.push(caja(x, 0, z, w, 1, f, tipo || 'grupo', g % 2, tipo ? [1.6, 0, 1.6] : [0, 0, 0]));
    if (d === 2) for (let z = 0; z < 10; z++) for (let i = 0; i < 5; i++) pon(2 * i, z, 2, 1, i + z);
    if (d === 4) for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) pon(2 * i, 2 * j, 2, 2, i + j);
    if (d === 8) { for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) pon(4 * i, 2 * j, 4, 2, i + j); pon(8, 0, 2, 4, 0); pon(8, 4, 2, 4, 1); pon(8, 8, 2, 2, 0, 'sobra'); }
    if (d === 3) { for (let z = 0; z < 10; z++) for (let i = 0; i < 3; i++) pon(3 * i, z, 3, 1, i + z); for (let j = 0; j < 3; j++) pon(9, 3 * j, 1, 3, j); }
    if (d === 9) { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) pon(3 * i, 3 * j, 3, 3, i + j); pon(9, 0, 1, 9, 0); pon(0, 9, 9, 1, 1); }
    if (d === 11) for (let z = 0; z < 9; z++) { pon(0, z, 10, 1, z); pon(z, 9, 1, 1, z); }       // cada fila de 10 y un cubito de la última
    if (d === 3 || d === 9 || d === 11) pon(9, 9, 1, 1, 0, 'sobra');
    return o;
  }
  // n cubitos en filas de 10 (desde el fondo), en grupos de d seguidos; los últimos, sueltos.
  function filas(n, d) {
    const o = [], lleno = n - n % d;
    for (let i = 0; i < n;) {
      const g = Math.floor(i / d), fin = i >= lleno ? n : (g + 1) * d, w = Math.min(fin, (Math.floor(i / 10) + 1) * 10) - i;
      o.push(caja(i % 10, 0, Math.floor(i / 10), w, 1, 1, i >= lleno ? 'sobra' : 'grupo', g % 2, i >= lleno ? [0, 1.1, 0] : [0, 0, 0]));
      i += w;
    }
    return o;
  }
  const SEP = 0.8;
  // El cubo de 1000 en d partes iguales y lo que deja.
  function cubo(d) {
    const o = [];
    if (d === 2 || d === 4 || d === 8) {
      const ny = d === 8 ? 2 : 1, nz = d === 2 ? 1 : 2;
      for (let i = 0; i < 2; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) o.push(caja(5 * i, 10 / ny * j, 10 / nz * k, 5, 10 / ny, 10 / nz, 'grupo', (i + j + k) % 2, [(2 * i - 1) * SEP, 2 * j * SEP, nz > 1 ? (2 * k - 1) * SEP : 0]));
    } else if (d === 11) {
      // Nueve partes de 110 (en cada piso, 11): una pared de 100 y una columna de 10. Queda una columna de 10: le falta 1.
      for (let z = 0; z < 9; z++) { o.push(caja(0, 0, z, 10, 10, 1, 'grupo', z % 2, [0, 0, (z - 8) * 0.16])); o.push(caja(z, 0, 9, 1, 10, 1, 'grupo', z % 2, [0, 0, SEP])); }
      o.push(caja(9, 0, 9, 1, 10, 1, 'grupo', 1, [SEP, 0, SEP + 0.5]), caja(9, 10, 9, 1, 1, 1, 'falta', 0, [SEP, 0.1, SEP + 0.5]));
    } else {
      // 1000 = 900 + 90 + 9 + 1: d placas, d barras y d cubitos (de tres en tres si d = 3), y uno.
      const g = 9 / d;
      for (let i = 0; i < d; i++) {
        o.push(caja(0, g * i, 0, 10, g, 10, 'grupo', i % 2, [0, i * 0.2 / g * (g > 1 ? 1.6 : 1), 0]));
        o.push(caja(0, 9, g * i, 10, 1, g, 'grupo', (i + 1) % 2, [0, 2.8, (i - d) * 0.16]));
        o.push(caja(g * i, 9, 9, g, 1, 1, 'grupo', i % 2, [(i - d) * 0.16, 2.8, SEP]));
      }
      o.push(caja(9, 9, 9, 1, 1, 1, 'sobra', 0, [SEP, 2.8, SEP]));
    }
    return o;
  }
  function placa(d) {
    if (d === 2 || d === 4) { const o = [], nz = d / 2; for (let i = 0; i < 2; i++) for (let k = 0; k < nz; k++) o.push(caja(5 * i, 0, 10 / nz * k, 5, 1, 10 / nz, 'grupo', (i + k) % 2, [(2 * i - 1) * SEP, 0, nz > 1 ? (2 * k - 1) * SEP : 0])); return o; }
    if (d === 3 || d === 9) {
      const o = [], g = 9 / d;
      for (let i = 0; i < d; i++) { o.push(caja(0, 0, g * i, 10, 1, g, 'grupo', i % 2, [0, 0, (i - d) * 0.12])); o.push(caja(g * i, 0, 9, g, 1, 1, 'grupo', i % 2, [(i - d) * 0.12, 0, SEP])); }
      return o.concat(caja(9, 0, 9, 1, 1, 1, 'sobra', 0, [1.4, 0, 1.4]));
    }
    return capa(d);
  }
  function barra(d) {
    const o = [];
    if (d === 11) return [caja(0, 0, 0, 10, 1, 1, 'grupo', 0), caja(10, 0, 0, 1, 1, 1, 'falta', 0, [0.15, 0, 0])];
    const t = d === 2 ? 5 : d, n = Math.floor(10 / t), r = 10 - n * t;      // entre 2, dos mitades de 5
    for (let i = 0; i < n; i++) o.push(caja(t * i, 0, 0, t, 1, 1, 'grupo', i % 2, [(i - n) * 0.35, 0, 0]));
    if (r) o.push(caja(10 - r, 0, 0, r, 1, 1, 'sobra', 0, [0.6, 0, 0]));
    return o;
  }

  // Paquete de d caramelos (en cubitos) y cuántos entran en una capa de la pila: a lo ancho y al fondo.
  // Capas anchas, para que la pila no pase de 10 de alto ni tape a doña Juana: 999 entre 2 son 499 paquetes, 9 capas de 50 y 49.
  const PAQUETE = { 2: [2, 1, 1, 5, 10], 3: [3, 1, 1, 4, 10], 4: [2, 1, 2, 5, 5], 8: [4, 1, 2, 3, 5], 9: [3, 1, 3, 4, 3], 11: [11, 1, 1, 1, 10] };
  // En cuántas partes se corta cada lado para que salgan d iguales: un factor primo por vez, repartidos entre los lados.
  function cortes(lados, d) {
    const p = d % 2 === 0 ? 2 : d === 11 ? 11 : 3, n = [1, 1, 1]; let falta = d;
    while (falta > 1) {
      const i = [0, 1, 2].filter(k => lados[k] / n[k] % p === 0).sort((x, y) => n[x] - n[y] || lados[y] / n[y] - lados[x] / n[x])[0];
      if (i === undefined) return null;
      n[i] *= p; falta /= p;
    }
    return n;
  }
  function bloque(lados, d) {
    const [A, B, C] = lados, N = A * B * C, r = N % d, n = r ? null : cortes(lados, d), o = [];
    if (n) {
      const t = lados.map((x, i) => x / n[i]), hueco = 0.7;
      for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let k = 0; k < n[2]; k++) o.push(caja(t[0] * i, t[1] * j, t[2] * k, t[0], t[1], t[2], 'grupo', (i + j + k) % 2, [(i - (n[0] - 1) / 2) * hueco, j * hueco, (k - (n[2] - 1) / 2) * hueco]));
    } else {
      // Los sueltos son los últimos cubitos del piso de arriba; lo demás se ve como una sola masa de grupos llenos.
      const zona = (de, a, tipo) => {       // cubitos de..a−1 en orden: a lo ancho, después al frente, después arriba
        for (let i = de; i < a;) {
          const x = i % A, z = Math.floor(i / A) % C, y = Math.floor(i / (A * C)), pone = (w, h, f) => { o.push(caja(x, y, z, w, h, f, tipo, 0, tipo === 'sobra' && N >= d ? [0, 1.3, 0] : null)); i += w * h * f; };
          if (!x && !z && a - i >= A * C) pone(A, Math.floor((a - i) / (A * C)), C);
          else if (!x && a - i >= A) pone(A, 1, Math.min(C - z, Math.floor((a - i) / A)));
          else pone(Math.min(A - x, a - i), 1, 1);
        }
      };
      zona(0, N - r, 'grupo'); zona(N - r, N, 'sobra');
    }
    return { prismas: mueve(o, -A / 2, 0, -C / 2), cortes: n };
  }

  const suave = u => u * u * (3 - 2 * u);
  const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
  const VISTA = { cubo: { giro: -32, inclinacion: 36 }, capas: { giro: -34, inclinacion: 28 }, juana: { giro: -26, inclinacion: 20 }, bloque: { giro: -34, inclinacion: 26 } };
  const CENTRO = { cubo: [0, 3.8, 0.5], capas: [0, 4.4, 0], juana: [0, 5, 0] };
  const ESCALA = { cubo: 0.172, capas: 0.255, juana: 0.228 };
  const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const resto = w => (w < 0 ? `falta${w < -1 ? 'n' : ''} ${-w}` : w ? `sobra${w > 1 ? 'n' : ''} ${w}` : 'no sobra');
  const tinte = w => (w < 0 ? 'c-f' : w ? 'c-o' : 'c-i');

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'cubo', d = DIVISORES.includes(+val.d) ? +val.d : 9;
    const cifra = x => Math.max(1, Math.min(9, Math.round(+x) || 1)), a = cifra(val.a), b = cifra(val.b), c = cifra(val.c);
    const s = Math.max(0, Math.min(1, val.s === undefined ? 1 : +val.s || 0)), u = suave(Math.max(0, Math.min(1, (s - 0.2) / 0.4)));
    const abc = 100 * a + 10 * b + c, N = caso === 'cubo' ? 1000 + abc : caso === 'bloque' ? a * b * c : abc;
    const q = Math.floor(N / d), r = N % d;
    let prismas = [], rotulos = [], caramelos = 0, sueltos, alt, pila = null, partes = null, lado = 0;
    if (caso === 'cubo') {
      sueltos = [deja(1000, d), a * deja(100, d), b * deja(10, d), c];
      prismas = mueve(cubo(d), -12, 0, -11);
      for (let i = 0; i < a; i++) prismas.push(...mueve(placa(d), 2, i, -11).map(p => ({ ...p, ab: [p.ab[0], i * 0.25, p.ab[2]] })));
      for (let i = 0; i < b; i++) prismas.push(...mueve(barra(d), -12, 0, 2 + i).map(p => ({ ...p, ab: [p.ab[0], 0, i * 0.12] })));
      for (let i = 0; i < c; i++) prismas.push(caja(2 + i * 1.12, 0, 4, 1, 1, 1, 'sobra'));
      rotulos = [
        { en: [-7, 14.6, -6], texto: `1 cubo: ${resto(sueltos[0])}`, color: tinte(sueltos[0]) },
        { en: [7, a * 1.25 + 1.6, -6], texto: `a = ${cuantos(a, 'placa', 'placas')}: ${resto(sueltos[1])}`, color: tinte(sueltos[1]) },
        { en: [-9.5, 0, 6 + b * 1.12], texto: `b = ${cuantos(b, 'barra', 'barras')}: ${resto(sueltos[2])}`, color: tinte(sueltos[2]) },
        { en: [14.4, 0, 6], texto: 'c = ' + cuantos(c, 'suelto', 'sueltos'), color: 'c-o' }];
      alt = `${miles(N)} cubitos entre ${d}. Un cubo de 1 000: ${resto(sueltos[0])}. ${cuantos(a, 'placa', 'placas')} de 100: ${resto(sueltos[1])}. ${cuantos(b, 'barra', 'barras')} de 10: ${resto(sueltos[2])}. ${cuantos(c, 'cubito suelto', 'cubitos sueltos')}. Al juntarlo todo sobra${r === 1 ? '' : 'n'} ${r}.`;
    } else if (caso === 'capas') {
      const T = 10 * b + c, esq = 100 % d; sueltos = [a * esq, T % d];
      for (let i = 0; i < a; i++) prismas.push(...mueve(capa(d), -5, i, -5).map(p => ({ ...p, ab: [p.ab[0], i * 0.18, p.ab[2]] })));
      prismas.push(...mueve(filas(T, d), -5, a, -5).map(p => ({ ...p, ab: [p.ab[0], a * 0.18 + 0.5 + p.ab[1], 0] })));
      rotulos = [{ en: [-6.4, a * 0.6, 5.6], texto: 'a = ' + cuantos(a, 'capa de 100', 'capas de 100') },
        { en: [-2, a * 1.18 + 3.6, -5], texto: `arriba, ${T}: ${resto(sueltos[1])}`, color: tinte(sueltos[1]) }];
      if (esq) rotulos.push({ en: [7.6, -0.6, 7.8], texto: `columna: ${sueltos[0]}`, color: 'c-o' });
      alt = `${N} cubitos en grupos de ${d}: ${cuantos(a, 'capa', 'capas')} de 100 y ${T} encima. ${esq ? `Cada capa deja ${esq} en la misma esquina: una columna de ${sueltos[0]}.` : 'Las capas no dejan nada.'} Arriba ${resto(sueltos[1])}. En total sobra${r === 1 ? '' : 'n'} ${r}.`;
    } else if (caso === 'juana') {
      const [w, h, f, nx, nz] = PAQUETE[d], porCapa = nx * nz, X = nx * w / 2, Z = nz * f / 2; sueltos = [r]; caramelos = r;
      for (let i = 0; i < q; i++) { const k = i % porCapa, y = Math.floor(i / porCapa), x = k % nx, z = Math.floor(k / nx); prismas.push(caja(x * w - X, y * h, z * f - Z, w, h, f, 'grupo', (x + y + z) % 2, [(x - (nx - 1) / 2) * 0.16, y * 0.12, (z - (nz - 1) / 2) * 0.16])); }
      pila = { porCapa, capas: Math.floor(q / porCapa), encima: q % porCapa };
      const alto = pila.capas * h;
      if (pila.capas) rotulos.push({ en: [-X - 0.6, Math.max(1.2, alto * 0.5), Z + 0.6], texto: cuantos(pila.capas, 'capa', 'capas') + ` de ${porCapa}`, color: 'c-i' });
      if (pila.encima || !pila.capas) rotulos.push({ en: [0, (alto + h) * 1.13 + 1.3, 0], texto: pila.capas ? `${pila.encima} encima` : cuantos(q, 'paquete', 'paquetes'), color: 'c-i' });
      rotulos.push({ en: [12.4, 2.2, 8.4], texto: r ? resto(r) : 'no sobra', color: tinte(r) });      // al costado de los caramelos, sin taparlos
      alt = `El puesto de doña Juana: ${N} caramelos en paquetes de ${d}. Salen ${cuantos(q, 'paquete', 'paquetes')}: ${pila.capas ? `${cuantos(pila.capas, 'capa', 'capas')} de ${porCapa} y ${pila.encima} encima` : 'no llenan una capa'}. ${r ? `Sobra${r === 1 ? '' : 'n'} ${r}` : 'No sobra ninguno'}.`;
    } else {
      const B = bloque([a, b, c], d); prismas = B.prismas; partes = B.cortes; lado = Math.max(a, b, c); sueltos = [r];
      const m = partes || [1, 1, 1], x = a / 2 + (m[0] - 1) * 0.35, z = c / 2 + (m[2] - 1) * 0.35, y = b + (m[1] - 1) * 0.7;
      const chato = 3 * b <= lado;      // un bloque chato: los rótulos de medida se alejan para no tapar las piezas
      rotulos = [{ en: [0, (chato ? 0.08 : 0.13) * lado, z + 0.1 + lado * (chato ? 0.34 : 0.24)], texto: `ancho a = ${a}` }, { en: [-x - 0.3 - lado * (chato ? 0.42 : 0.2), y / 2, chato ? 0 : z], texto: `alto b = ${b}` }, { en: [x + 0.4 + lado * 0.24, 0, 0], texto: `fondo c = ${c}` },
        { en: [0, y + (r ? (N < d ? 1.1 : 3) : 1.1 + (lado - b) * 0.3), 0], texto: r ? resto(r) : `${d} partes de ${q}`, color: tinte(r) }];
      alt = `Un bloque de ${a} × ${b} × ${c} = ${N} cubitos. ` + (r ? `En grupos de ${d} se forman ${q} y sobra${r === 1 ? '' : 'n'} ${r}.` : `Se corta en ${d} partes iguales de ${q}: ${partes.map((k, i) => `${k} a lo ${['ancho', 'alto', 'fondo'][i]}`).join(', ')}.`);
    }
    // Lo que se dibuja ahora: cada prisma apartado según s, y su color, que aparece al separarse.
    prismas = prismas.map(p => ({ en: p.en.map((x, i) => x + p.ab[i] * u), tam: p.tam, tipo: p.tipo, g: p.g }));
    const datos = { escena: `${caso}|${a}|${b}|${c}|${d}`, caso, N, d, vista: VISTA[caso], distancia: 9, centro: CENTRO[caso] || [0, b * 0.45 + 0.3, 0.3], escala: ESCALA[caso] || 2.75 / (lado + 1.5), lado, junto: u, prismas, caramelos, rotulos, alt };
    return { datos, caso, a, b, c, d, N, q, r, sueltos, total: suma(sueltos), pila, partes };
  }

  return { escena, capa, filas, cubo, placa, barra, cortes, deja, mod, miles, CASOS, DIVISORES, PAQUETE };
});
