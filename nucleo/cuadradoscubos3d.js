/*
 * Escenas 3D de cuadrados y cubos perfectos (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa
 * «Cuatro construcciones con N piezas» (aritmetica.potenciacion-y-radicacion) en lo que dibuja la pieza «ari-cuadrados-cubos-3d»
 * y en lo que miden su lectura y sus retos. Sin DOM: en el navegador es window.CuadradosCubos3D.
 *
 *   escena({ caso, N, t }) → { caso, N, exp, k, potencia, r, siguiente, falta, datos }
 *     caso  'patio'   N losetas: el mayor patio k × k; las que sobran, en una pila junto a un poste que mide 2k + 1
 *           'gradas'  N bloques: cada marco en L (1, 3, 5, …) es un escalón; desde arriba se ve el cuadrado k × k
 *           'cajas'   N cajas: el mayor cubo k × k × k; las que sobran, pegadas a tres caras del cubo
 *           'capas'   N cubos de queso: el cubo k³ abierto en k capas de k × k; los que sobran, aparte
 *     t     de 0 a 1: las piezas llegan en orden (en 'capas', las capas se separan); en 1 la obra está terminada
 * Coordenadas: x a la derecha, y arriba, z hacia quien mira; una pieza mide 1 de lado.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.CuadradosCubos3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['patio', 'gradas', 'cajas', 'capas'];
  const EXP = { patio: 2, gradas: 2, cajas: 3, capas: 3 };
  const LOSETA = 0.25, ESCALON = 0.5, HUECO = 0.9;
  // Raíz entera por conteo (sin decimales): el mayor k con k^e ≤ N.
  function raiz(N, e) { let k = 0; while ((k + 1) ** e <= N) k++; return k; }
  const suave = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

  // Lugar final de cada pieza: { p: centro, tam, g: 0 (del cuadrado o cubo) | 1 (sobra), marco }.
  function lugares(caso, N) {
    const k = raiz(N, EXP[caso]), out = [], m = k / 2;
    const pon = (x, y, z, g, tam, marco) => out.push({ p: [x, y, z], g, tam: tam || [0.94, 0.94, 0.94], marco: marco || 0 });
    if (caso === 'patio') {
      for (let z = 0; z < k; z++) for (let x = 0; x < k; x++) pon(x + 0.5 - m, LOSETA / 2, z + 0.5 - m, 0, [0.94, LOSETA * 0.9, 0.94], (x + z) % 2);
      for (let i = 0; i < N - k * k; i++) pon(m + 2.1, (i + 0.5) * LOSETA, 0, 1, [0.94, LOSETA * 0.9, 0.94]);
    } else if (caso === 'gradas') {
      // Marco j: las casillas con mayor coordenada j. Son 2j + 1. El marco alto queda al fondo y a la izquierda.
      for (let i = 0; i < N; i++) {
        const j = raiz(i, 2), q = i - j * j, a = q <= j ? j : 2 * j - q, b = q <= j ? q : j, alto = (j + 1) * ESCALON;
        pon(m - a - 0.5, alto / 2, m - b - 0.5, j >= k ? 1 : 0, [0.96, alto, 0.96], j);
      }
    } else if (caso === 'cajas') {
      for (let y = 0; y < k; y++) for (let z = 0; z < k; z++) for (let x = 0; x < k; x++) pon(x + 0.5 - m, y + 0.5, z + 0.5 - m, 0);
      const cas = [];
      for (let y = 0; y <= k; y++) for (let z = 0; z <= k; z++) for (let x = 0; x <= k; x++) if (Math.max(x, y, z) === k) cas.push([x, y, z]);
      // Primero la cara derecha, después la de adelante y al final la de arriba (con sus aristas): nada queda en el aire.
      const cara = ([x, y, z]) => (y === k ? 2 : x === k ? 0 : 1);
      cas.sort((a, b) => cara(a) - cara(b) || a[1] - b[1] || a[2] - b[2] || a[0] - b[0]);
      for (const [x, y, z] of cas.slice(0, N - k ** 3)) pon(x + 0.5 - m, y + 0.5, z + 0.5 - m, 1);
    } else {
      for (let y = 0; y < k; y++) for (let z = 0; z < k; z++) for (let x = 0; x < k; x++) pon(x + 0.5 - m, y + 0.5, z + 0.5 - m, 0, null, y);
      for (let i = 0; i < N - k ** 3; i++) pon(m + 1.2 + (i % k), Math.floor(i / (k * k)) + 0.5, Math.floor((i % (k * k)) / k) + 0.5 - m, 1, null, Math.floor(i / (k * k)));
    }
    return out;
  }

  function escena(v) {
    const caso = CASOS.includes(v.caso) ? v.caso : 'patio', N = Math.max(1, Math.round(v.N || 1)), t = v.t === undefined ? 1 : Math.max(0, Math.min(1, v.t));
    const exp = EXP[caso], k = raiz(N, exp), potencia = k ** exp, r = N - potencia, siguiente = (k + 1) ** exp, falta = siguiente - N;
    const fin = lugares(caso, N), u = Math.min(1, t / 0.75);
    const piezas = fin.map((q, i) => {
      if (caso === 'capas') return Object.assign({}, q, { p: [q.p[0], q.p[1] + q.marco * HUECO * suave(u), q.p[2]], ver: true });
      // Llega desde arriba: cada pieza tarda lo mismo y la última termina en t = 0,75.
      const a = t >= 0.75 ? 1 : suave((u * (N + 6) - i) / 6);
      return Object.assign({}, q, { p: [q.p[0], q.p[1] + 1.6 * (1 - a), q.p[2]], ver: a > 0.001 });
    });
    // Tamaño de la obra (para el encuadre) y la guía de lo que falta: el borde del cuadrado o cubo siguiente.
    const m = k / 2, capas = Math.ceil(r / (k * k));
    const alto = caso === 'patio' ? (2 * k + 1) * LOSETA : caso === 'gradas' ? (k + (r ? 1 : 0)) * ESCALON : caso === 'cajas' ? k + 1 : Math.max(k, capas) + (Math.max(k, capas) - 1) * HUECO;
    const derecha = caso === 'patio' ? m + 2.7 : caso === 'capas' && r ? m + 0.7 + k : caso === 'cajas' ? m + 1 : m;
    const izquierda = caso === 'gradas' ? -m - 1 : -m;
    const guia = caso === 'patio' ? { de: [-m, 0, -m], a: [m + 1, 0, m + 1] } : caso === 'gradas' ? { de: [-m - 1, 0, -m - 1], a: [m, 0, m] }
      : caso === 'cajas' ? { de: [-m, 0, -m], a: [m + 1, k + 1, m + 1] } : null;
    const nombre = { patio: `Patio de ${k} × ${k} losetas`, gradas: `Gradas de ${k} marcos en L, un cuadrado de ${k} × ${k} visto desde arriba`,
      cajas: `Cubo de ${k} × ${k} × ${k} cajas`, capas: `Cubo de queso abierto en ${k} ${k === 1 ? 'capa' : 'capas'} de ${k} × ${k}` }[caso];
    return { caso, N, exp, k, potencia, r, siguiente, falta, datos: {
      escena: caso, caso, N, k, r, piezas, guia, alto, izquierda, derecha,
      poste: caso === 'patio' ? { en: [m + 2.9, 0, 0], marcas: 2 * k + 1, paso: LOSETA } : null,
      rotulos: [{ id: 'k', texto: `k = ${k}`, color: 'c-f', en: [0, caso === 'gradas' ? 0.3 : 0.15, m + (caso === 'cajas' ? 1.6 : 0.9)] }]
        .concat(r ? [{ id: 'r', texto: `r = ${r}`, color: 'c-h', en: caso === 'patio' ? [m + 2.1, r * LOSETA + 0.7, 0] : caso === 'gradas' ? [-m - 0.5, (k + 1) * ESCALON + 0.7, 0] : caso === 'cajas' ? [m + 0.5, Math.max(...fin.filter(q => q.g).map(q => q.p[1])) + 1.1, 0] : [m + 0.7 + k / 2, capas + (capas - 1) * HUECO + 0.7, 0] }] : []),
      alt: `${nombre}: ${N} = ${k}${exp === 2 ? '²' : '³'} + ${r}. ${r ? `${r === 1 ? 'Sobra' : 'Sobran'} ${r}` : 'No sobra ninguna pieza'} y ${falta === 1 ? 'falta' : 'faltan'} ${falta} para ${k + 1}${exp === 2 ? '²' : '³'}.`,
    } };
  }
  return { escena, raiz, lugares, CASOS, EXP, LOSETA, ESCALON, HUECO };
});
