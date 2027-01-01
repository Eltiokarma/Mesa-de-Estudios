/*
 * Cómo va cada compañero de un sitio a otro: camina, se acerca, rodea, sube flotando y vuelve (docs/personajes-3d.md, «Se mueven por el lugar»).
 * Solo cuentas: ni huesos, ni cámara, ni dibujo. Lo usan los mundos (herramientas/teoria-mundos/escenario.js) y sirve igual en el aula.
 *
 *   Paseo.paso(quien, u)               en u (0 a 1) del viaje: { s, sube, lado, hondo, rueda, pliega }. s es cuánto avanzó; lo demás se suma en largos de viaje
 *   Paseo.ruta(quien, A, B, u)         lo mismo en metros: { p: [x, y, z], rueda, pliega }, con A y B en metros, y arriba
 *   Paseo.dura(quien, largo)           segundos que se toma, con el largo contado en cuerpos suyos
 *   Paseo.junto({ x, y, r, al, an, a, … })   dónde ponerse al lado de una cosa sin taparla: { x, y, lado }
 *
 * Todos parten y llegan despacio, y nadie empieza a medio camino: en u = 0 está en A y en u = 1 en B, quieto.
 * Con movimiento reducido no hay viaje: quien llama pone u = 1.
 */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Paseo = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const { sin, cos, min, max, abs, hypot, PI } = Math, lim = (x, a, b) => max(a, min(b, x)), mez = (a, b, u) => a + (b - a) * u, suave = u => { u = lim(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); };
/** Cero al salir y al llegar, y sin tirón en ninguno de los dos. */
const medio = u => sin(PI * lim(u, 0, 1)) ** 2;
/** Brincos seguidos: n arcos que se tocan abajo. Se redondean para que no rebote como pelota. */
const brincos = (u, n) => { const x = sin(PI * n * u); return x * x / (.25 + .75 * abs(x)); };
/* ---------- La manera de cada uno ----------
   ritmo: cuánto se demora comparado con Tilo. El resto va en largos de viaje: `sube` sobre la recta, `lado` a través de ella (en la pantalla) y `hondo` hacia quien mira. `rueda` son radianes. */
const MANERA = {
  // El gato: se junta y da un solo arco limpio.
  tilo: { ritmo: 1, va: u => ({ s: suave(u), sube: .17 * medio(u), pliega: .5 * medio(u) }) },
  // La castora: derecho, en seco, y ya está trabajando cuando los demás recién llegan.
  bruna: { ritmo: .82, va: u => { const w = lim(u / .84, 0, 1); return { s: suave(w), sube: .035 * medio(w) }; } },
  // La tortuga: bajito y sin apuro, meciéndose como bote.
  luma: { ritmo: 1.5, va: u => ({ s: suave(u), sube: .05 * medio(u), lado: .03 * sin(4 * PI * u) * medio(u), rueda: .13 * sin(4 * PI * u) * medio(u) }) },
  // El cuervo: toma altura al comienzo y planea en una curva larga.
  nox: { ritmo: 1.15, va: u => ({ s: suave(u), sube: .2 * medio(u) * (1.5 - u), hondo: .16 * medio(u), rueda: -.16 * medio(u) }) },
  // La nutria: nada en el aire. Una ese, y el cuerpo gira con ella.
  neri: { ritmo: 1.1, va: u => ({ s: suave(u), sube: .09 * medio(u), lado: .085 * sin(3 * PI * u) * medio(u) ** .5 * sin(PI * u), hondo: .07 * medio(u), rueda: .34 * sin(3 * PI * u + .5) * medio(u) }) },
  // La coneja: dos brincos.
  mara: { ritmo: .88, va: u => { const w = suave(u); return { s: w, sube: .2 * brincos(w, 2) * min(1, 6 * medio(u)), pliega: brincos(w, 2) * min(1, 4 * medio(u)) }; } },
  // El zorro: tres piques, cada uno hacia otro lado.
  faro: { ritmo: .74, va: u => { const n = 3, w = lim(u, 0, 1) * n, i = min(n - 1, Math.floor(w)), e = (i + suave(w - i)) / n, s = mez(suave(u), e, .7); return { s, sube: .07 * brincos(s, 3) * min(1, 6 * medio(u)), lado: .13 * sin(3 * PI * s) * min(1, 5 * medio(u)), rueda: .16 * cos(3 * PI * s) * medio(u) }; } },
  // La lechuza: sube en silencio y baja como hoja.
  iris: { ritmo: 1.28, va: u => ({ s: suave(u), sube: .22 * medio(u) * (1.35 - .7 * u), lado: .035 * sin(5 * PI * u) * medio(u), rueda: .16 * sin(5 * PI * u) * medio(u) }) },
  // La rana: se encoge, un salto alto y se queda.
  kaira: { ritmo: .95, va: u => { const w = lim((u - .14) / .76, 0, 1); return { s: suave(w), sube: .34 * medio(w), pliega: min(1, 2.4 * medio(u)) * (1 - .65 * medio(w)) }; } },
  // La rana en el agua: recoge las piernas, patea y se desliza, tres veces. Un mundo de agua lo dice con `agua: 1`.
  'kaira:agua': { ritmo: 1.25, va: u => { const n = 3, w = lim(u, 0, 1) * n, i = min(n - 1, Math.floor(w)), z = w - i, e = (i + suave(z)) / n; return { s: mez(suave(u), e, .45), sube: .05 * medio(u), lado: .07 * sin(2 * PI * u) * medio(u), rueda: .2 * sin(2 * PI * u) * medio(u), pliega: .95 * medio(z / .62) * (z < .62 ? 1 : 0) * min(1, 5 * medio(u)) }; } },
};
const de = quien => MANERA[quien] || MANERA[String(quien).split(':')[0]] || MANERA.tilo, CERO = { s: 0, sube: 0, lado: 0, hondo: 0, rueda: 0, pliega: 0 };
const paso = (quien, u) => (u <= 0 ? Object.assign({}, CERO) : u >= 1 ? Object.assign({}, CERO, { s: 1 }) : Object.assign({}, CERO, de(quien).va(u)));
const dura = (quien, largo) => (.5 + .62 * Math.sqrt(max(0, largo))) * de(quien).ritmo;
/** En metros y con y hacia arriba. El adorno crece con el viaje, pero hasta 3 m: en un viaje largo no hace una montaña. */
function ruta(quien, A, B, u) {
  const q = paso(quien, u), d = [0, 1, 2].map(i => B[i] - A[i]), l = min(3, hypot(...d)), h = hypot(d[0], d[2]) || 1;
  // `lado` cruza el camino por el piso; `hondo` también, hacia un solo lado.
  const t = (q.lado + q.hondo) * l, p = [A[0] + d[0] * q.s + d[2] / h * t, A[1] + d[1] * q.s + q.sube * l, A[2] + d[2] * q.s - d[0] / h * t]; return { p, rueda: q.rueda, pliega: q.pliega };
}
/* ---------- Al lado de la cosa, sin taparla ----------
   En la pantalla, con el alto útil de −1 a 1 y el ancho de −a a a. (x, y): la cosa; r: cuánto ocupa, [medio ancho, medio alto]; al: qué parte del alto mide él; an: su medio ancho, en altos suyos.
   pecho: a qué altura de su cuerpo le queda la cosa; con más de 1 se para más abajo que ella.
   lado: 'D' o 'I' (si no se dice, donde haya más sitio), 'arriba' o 'abajo'. alto: cuánto sube sobre lo normal. techo y piso: hasta dónde llega. Devuelve dónde van sus pies. */
function junto({ x, y, r = [.16, .16], al = .5, an = .32, a = 1.6, lado, alto = 0, techo = .97, piso = -.97, aire = .05, pecho = .58 }) {
  const h = 2 * al, w = an * h, cabe = l => (l === 'D' ? a - .03 - (x + r[0] + aire + 2 * w) : x - r[0] - aire - 2 * w + a - .03);
  let l = lado || (cabe('D') >= cabe('I') ? 'D' : 'I'); if ((l === 'D' || l === 'I') && cabe(l) < -.35 * w) { const o = l === 'D' ? 'I' : 'D'; l = cabe(o) >= -.35 * w && !lado ? o : y - r[1] - aire - h >= piso - .12 ? 'abajo' : l; }
  // El pecho queda a la altura de la cosa: así la mano llega de costado y no tiene que pasar por delante de su cara.
  let X = l === 'D' ? x + r[0] + aire + w : l === 'I' ? x - r[0] - aire - w : x + (lado === 'I' ? -1 : 1) * r[0] * .6, Y = l === 'arriba' ? y + r[1] + aire : l === 'abajo' ? y - r[1] - aire - h : y - h * pecho; Y += alto;
  X = lim(X, -a + .03 + w, a - .03 - w); Y = lim(Y, piso, max(piso, techo - h)); return { x: X, y: Y, lado: l };
}
return { MANERA, paso, ruta, dura, junto, medio, suave };
});
