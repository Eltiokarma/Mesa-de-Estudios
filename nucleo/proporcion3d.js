/*
 * Escenas 3D de Magnitudes proporcionales (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «Cuatro
 * parejas que cambian juntas» en lo que dibuja la pieza «ari-proporcion-3d» y en lo que miden su lectura y sus retos.
 * Sin DOM: en el navegador es window.Proporcion3D; en Node, require('./proporcion3d.js').
 *
 *   escena({ caso, n, h, t }) → { datos, x, y, k, avance, … }   con y = k ÷ x (en 'linterna', y = k ÷ x²)
 *     caso 'tanque'      n caños de 10 L/min llenan un tanque de 600 L; y = minutos. t = 1 son 60 minutos
 *          'engranajes'  una rueda de 24 dientes da 2 vueltas (pasan 48 dientes) y mueve otra de 8n dientes; y = sus vueltas
 *          'muro'        n obreros, h horas al día, una obra de 96 horas-obrero; y = días. t = 1 es la obra terminada
 *          'linterna'    36 rayos salen de una linterna a n metros de la pared y se abren sobre n × n cuadros; y = rayos por cuadro
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Proporcion3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['tanque', 'engranajes', 'muro', 'linterna'];
  const TANQUE = 600, CANO = 10, MOTRIZ = 24, VUELTAS = 2, OBRA = 96, RAYOS = 36, MOD = 0.022;
  const f = (v, d = 2) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
  const pl = (v, uno, varios) => `${f(v)} ${Math.abs(v - 1) < 1e-9 ? uno : varios}`;
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'tanque', n = val.n, h = val.h || 8, t = Math.max(0, Math.min(1, val.t || 0));
    const d = { escena: 'proporcion', caso, n, t }, r = { caso, n };
    if (caso === 'tanque') {
      r.x = n * CANO; r.k = TANQUE; r.y = TANQUE / r.x; r.minuto = Math.min(60 * t, r.y); r.litros = r.x * r.minuto; r.avance = r.litros / TANQUE;
      d.nivel = r.avance; d.abierto = r.avance < 1 - 1e-9;
      d.rotulos = [pl(n, 'caño', 'caños'), `minuto ${f(r.minuto, 0)}`, `${f(r.litros, 0)} L`];
      d.alt = `Un tanque de ${TANQUE} L con ${pl(n, 'caño abierto', 'caños abiertos')} de ${CANO} L/min: se llena en ${f(r.y)} minutos. Va por ${f(r.litros, 0)} L.`;
    } else if (caso === 'engranajes') {
      r.x = 8 * n; r.k = MOTRIZ * VUELTAS; r.y = r.k / r.x; r.avance = t;
      d.dientes = [MOTRIZ, r.x]; d.radios = [MOTRIZ * MOD, r.x * MOD]; d.angulos = [2 * Math.PI * VUELTAS * t, -2 * Math.PI * r.y * t];
      d.rotulos = [`${r.x} dientes`, `${f(r.y * t, 1)} vueltas`, `${MOTRIZ} dientes`];
      d.alt = `Una rueda de ${MOTRIZ} dientes da ${VUELTAS} vueltas y mueve otra de ${r.x} dientes, que da ${pl(r.y, 'vuelta', 'vueltas')}.`;
    } else if (caso === 'muro') {
      r.x = n; r.h = h; r.k = OBRA; r.y = OBRA / (n * h); r.avance = t; r.hechas = Math.floor(OBRA * t + 1e-9);
      d.h = h; d.hechas = r.hechas; d.dias = r.y;
      // Cada cubo es una hora-obrero: [día, hora, obrero]. El último día puede quedar a medias.
      d.cubos = Array.from({ length: OBRA }, (_, i) => [Math.floor(i / (n * h)), Math.floor((i % (n * h)) / n), i % n]);
      d.rotulos = [pl(n, 'obrero', 'obreros'), pl(r.y, 'día', 'días'), `${h} horas`];
      d.alt = `Un muro de ${OBRA} horas-obrero: ${pl(n, 'obrero', 'obreros')} con ${h} horas al día lo ${n === 1 ? 'termina' : 'terminan'} en ${pl(r.y, 'día', 'días')}. Van ${r.hechas} horas-obrero.`;
    } else {
      r.x = n; r.k = RAYOS; r.cuadros = n * n; r.y = RAYOS / r.cuadros; r.avance = t;
      d.cuadros = r.cuadros;
      // Los rayos, en fracción del ancho alumbrado (de −0,5 a 0,5): siempre los mismos 36, que se abren con la distancia.
      d.rayos = Array.from({ length: RAYOS }, (_, i) => [(i % 6 + 0.5) / 6 - 0.5, (Math.floor(i / 6) + 0.5) / 6 - 0.5]);
      d.rotulos = [`${n} m`, pl(r.y, 'rayo por cuadro', 'rayos por cuadro'), pl(r.cuadros, 'cuadro', 'cuadros')];
      d.alt = `Una linterna a ${n} m de la pared: sus ${RAYOS} rayos se abren sobre ${pl(r.cuadros, 'cuadro', 'cuadros')}, ${pl(r.y, 'rayo', 'rayos')} por cuadro.`;
    }
    r.datos = d;
    return r;
  }
  return { escena, CASOS, TANQUE, CANO, MOTRIZ, VUELTAS, OBRA, RAYOS, MOD, f, pl };
});
