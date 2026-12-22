/*
 * El torno (Mesa 2.0, 17 dic 2026): una región plana pegada a un eje vertical gira y barre un sólido de revolución.
 * Las cuentas de la pieza geo-torno-3d y de la mesa «El torno» de geometria.solidos-de-revolucion. Sin DOM ni three.js,
 * para que todo tenga pruebas (regla 1): la pieza solo dibuja lo que este módulo calcula. En el navegador, self.Torno3D.
 *
 * Cada caso usa las mismas dos medidas del sólido que sale: r, el radio mayor (lo más lejos del eje), y h, la altura.
 *   rectangulo   rectángulo de r por h pegado al eje                  → cilindro          V = πr²h
 *   triangulo    triángulo rectángulo con un cateto h en el eje       → cono              V = πr²h / 3
 *   semielipse   media elipse de semiejes r y h/2 (semicírculo si h = 2r) → esfera o esferoide   V = 2πr²h / 3
 *   trapecio     trapecio rectángulo: abajo r, arriba r/2, alto h     → tronco de cono    V = 7πr²h / 12
 *   anillo       rectángulo de r/2 por h, apartado r/2 del eje       → tubo              V = 3πr²h / 4
 *
 *   region(caso, r, h) → { caso, region, solido, perfil: [[x, y]], area, rc, yc, Vpi, Api, cilindro, borde }
 *       perfil: el contorno de la región en el plano (x = distancia al eje, y = altura), cerrado y sin repetir el
 *       primer punto; area y rc (distancia del centroide al eje) son de la región. Vpi y Api son el volumen y el área
 *       total del sólido de la vuelta entera, en múltiplos de π (V = Vpi · π). cilindro = r²h: el volumen del cilindro
 *       que lo envuelve, también en múltiplos de π. borde: los tramos del contorno que no están sobre el eje.
 *   torno(caso, r, h, grados) → la región y además { grados, entero, Vg, Ag }: lo barrido al girar ese ángulo, en
 *       múltiplos de π. Vg = Vpi · grados / 360 (Pappus: el centroide recorre un arco proporcional al ángulo) y
 *       Ag = Api · grados / 360 (la superficie que barre el borde, sin las dos caras planas de la región).
 *   parte (en region) = Vpi / cilindro: qué parte del cilindro que lo envuelve ocupa el sólido (1, 1/3, 2/3, 7/12, 3/4);
 *       en torno, parteG = Vg / cilindro, lo que lleva barrido.
 *   fraccion(x) → «1/3», «7/12», «1», «0»; si no es una fracción de denominador 36 o menos, «≈ 0,29».
 *   enPi(k) → texto de k·π como en el examen: «12π», «16π/3», «π/2», «0»; si no es una fracción de denominador 12 o
 *       menos, el decimal aproximado («≈ 12,94π»). Lo usan la lectura de la mesa, el alt y los rótulos.
 *   anguloDe(x, z) → grados de 0 a 360 del punto (x, ·, z) alrededor del eje, con la convención de la pieza
 *       (el punto (r, y) de la región girado φ queda en (r cos φ, y, −r sin φ)).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Torno3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI;
  const CASOS = ['rectangulo', 'triangulo', 'semielipse', 'trapecio', 'anillo'];
  const N_ELIPSE = 32;   // tramos del arco de la media elipse en el perfil (solo para dibujar; las cuentas son exactas)

  // Área de un esferoide de semieje ecuatorial a y polar c (fórmulas cerradas), en múltiplos de π.
  function esferoidePi(a, c) {
    if (Math.abs(a - c) < 1e-12) return 4 * a * a;
    if (c < a) { const e = Math.sqrt(1 - (c * c) / (a * a)); return 2 * a * a + (c * c / e) * Math.log((1 + e) / (1 - e)); }
    const e = Math.sqrt(1 - (a * a) / (c * c));
    return 2 * a * a * (1 + (c / (a * e)) * Math.asin(e));
  }

  function region(caso, r, h) {
    const R = regionSola(caso, r, h);
    R.parte = R.Vpi / R.cilindro;
    return R;
  }
  function regionSola(caso, r, h) {
    if (!(r > 0) || !(h > 0)) throw new Error('r y h tienen que ser positivos');
    const r2h = r * r * h;
    switch (caso) {
      case 'rectangulo':
        return { caso, region: 'rectángulo', solido: 'cilindro', perfil: [[0, 0], [r, 0], [r, h], [0, h]],
          area: r * h, rc: r / 2, yc: h / 2, Vpi: r2h, Api: 2 * r * r + 2 * r * h, cilindro: r2h,
          borde: [[[0, 0], [r, 0]], [[r, 0], [r, h]], [[r, h], [0, h]]] };
      case 'triangulo': {
        const g = Math.hypot(r, h);
        return { caso, region: 'triángulo', solido: 'cono', perfil: [[0, 0], [r, 0], [0, h]], g,
          area: r * h / 2, rc: r / 3, yc: h / 3, Vpi: r2h / 3, Api: r * r + r * g, cilindro: r2h,
          borde: [[[0, 0], [r, 0]], [[r, 0], [0, h]]] };
      }
      case 'semielipse': {
        const c = h / 2, arco = Array.from({ length: N_ELIPSE + 1 }, (_, k) => { const t = -PI / 2 + PI * k / N_ELIPSE; return [r * Math.cos(t), c + c * Math.sin(t)]; });
        arco[0] = [0, 0]; arco[N_ELIPSE] = [0, h];
        const esfera = Math.abs(h - 2 * r) < 1e-9;
        return { caso, region: esfera ? 'semicírculo' : 'media elipse', solido: esfera ? 'esfera' : (h < 2 * r ? 'esferoide achatado' : 'esferoide alargado'),
          perfil: arco, area: PI * r * c / 2, rc: 4 * r / (3 * PI), yc: c, Vpi: 2 * r2h / 3, Api: esferoidePi(r, c), cilindro: r2h,
          borde: [arco] };
      }
      case 'trapecio': {
        const g = Math.hypot(r / 2, h);
        return { caso, region: 'trapecio', solido: 'tronco de cono', perfil: [[0, 0], [r, 0], [r / 2, h], [0, h]], g,
          area: 3 * r * h / 4, rc: 7 * r / 18, yc: 4 * h / 9, Vpi: 7 * r2h / 12, Api: r * r + r * r / 4 + (3 * r / 2) * g, cilindro: r2h,
          borde: [[[0, 0], [r, 0]], [[r, 0], [r / 2, h]], [[r / 2, h], [0, h]]] };
      }
      case 'anillo':
        return { caso, region: 'rectángulo apartado', solido: 'tubo', perfil: [[r / 2, 0], [r, 0], [r, h], [r / 2, h]],
          area: r * h / 2, rc: 3 * r / 4, yc: h / 2, Vpi: 3 * r2h / 4, Api: 2 * (r * r - r * r / 4) + 2 * r * h + r * h, cilindro: r2h,
          borde: [[[r / 2, 0], [r, 0]], [[r, 0], [r, h]], [[r, h], [r / 2, h]], [[r / 2, h], [r / 2, 0]]] };
      default: throw new Error(`caso desconocido: ${caso}`);
    }
  }

  function torno(caso, r, h, grados) {
    const g = Math.max(0, Math.min(360, grados)), R = region(caso, r, h);
    return Object.assign(R, { grados: g, entero: g >= 360, Vg: R.Vpi * g / 360, Ag: R.Api * g / 360, parteG: R.parte * g / 360 });
  }

  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  function fraccion(x) {
    if (Math.abs(x) < 1e-12) return '0';
    for (let den = 1; den <= 36; den++) {
      const num = Math.round(x * den);
      if (Math.abs(x * den - num) < 1e-9) { const m = mcd(Math.abs(num), den); return den / m === 1 ? String(num / m) : `${num / m}/${den / m}`; }
    }
    return `≈ ${(Math.round(x * 100) / 100).toFixed(2).replace('.', ',')}`;
  }

  function enPi(k) {
    if (Math.abs(k) < 1e-12) return '0';
    for (const den of [1, 2, 3, 4, 6, 12]) {
      const num = Math.round(k * den);
      if (Math.abs(k * den - num) < 1e-9) {
        const g = (a, b) => (b ? g(b, a % b) : a), m = g(Math.abs(num), den), a = num / m, b = den / m;
        return `${a === 1 ? '' : a === -1 ? '−' : String(a).replace('-', '−')}π${b === 1 ? '' : `/${b}`}`;
      }
    }
    return `≈ ${(Math.round(k * 100) / 100).toFixed(2).replace('.', ',').replace('-', '−')}π`;
  }

  function anguloDe(x, z) {
    const a = Math.atan2(-z, x) * 180 / PI;
    return a < 0 ? a + 360 : a;
  }

  return { CASOS, region, torno, anguloDe, enPi, fraccion, esferoidePi };
});
