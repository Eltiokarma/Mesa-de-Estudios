/*
 * Motor «unidades3d» (Mesa 8, 22 dic 2026): cuántos cubos de una unidad caben en un cuerpo con forma de caja, contados
 * en una dirección (fila), en dos (capa) o en tres (todo). Sin DOM. Lo usan la mesa «Contar con cubos» de
 * fisica.magnitudes-y-vectores y la pieza nucleo/kit/piezas/fis-unidades-3d.js.
 *
 * Cada caso tiene dos unidades vecinas, y la grande mide 10 de la chica: m y dm, dm y cm, cm y mm. Ningún caso va de m a
 * cm: eso lo pregunta la Predice de «Áreas y volúmenes» (regla 3).
 * val = { caso, a: largo en unidades grandes (1 a 4), u: 'grande' | 'chica', dir: 'fila' | 'capa' | 'todo' }
 * El cuerpo va de (0, y0, 0) a (a, y0 + c, b): x es el largo; z, el ancho (b), con el frente en z = b; y, el alto (c).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Unidades3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const FACTOR = 10;
  // b: ancho y c: alto, en la unidad grande. litro: cuántos litros tiene un cubo grande (1 dm³ = 1 L), donde se guarda agua.
  const DATOS = {
    cajon: { nombre: 'un cajón de madera', grande: 'm', chica: 'dm', b: 1, c: 1 },
    acuario: { nombre: 'un acuario', grande: 'dm', chica: 'cm', b: 2, c: 3, litro: 1 },
    zanja: { nombre: 'una zanja', grande: 'm', chica: 'dm', b: 1, c: 2, y0: -2 },
    adobe: { nombre: 'un adobe', grande: 'dm', chica: 'cm', b: 2, c: 1 },
    hielo: { nombre: 'un trozo de hielo', grande: 'cm', chica: 'mm', b: 2, c: 2 },
  };
  const CASOS = Object.keys(DATOS);
  const DIRS = ['fila', 'capa', 'todo'];
  const VISTA = { giro: -32, inclinacion: 26 };
  const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, n >= 10000 ? '\u00a0' : '');

  function escena(val) {
    const D = DATOS[val.caso], chica = val.u === 'chica', k = chica ? FACTOR : 1, u = chica ? D.chica : D.grande;
    const grandes = [val.a, D.b, D.c], lados = grandes.map(x => x * k);
    const cuantas = DIRS.indexOf(val.dir) + 1;                          // en cuántas direcciones se cuenta
    const cuenta = lados.slice(0, cuantas);                             // largo, ancho, alto
    const total = cuenta.reduce((p, x) => p * x, 1);
    const volumen = grandes[0] * grandes[1] * grandes[2];               // en la unidad grande al cubo
    const lado = 1 / k, y0 = D.y0 || 0;                                 // lado de un cubo, en la unidad grande
    const rotulo = i => (chica ? `${grandes[i]} ${D.grande} = ${lados[i]} ${D.chica}` : `${grandes[i]} ${D.grande}`);
    const cubos = `${miles(total)} ${total === 1 ? 'cubo' : 'cubos'}`;
    return {
      caso: val.caso, u, chica, grande: D.grande, dir: val.dir, grandes, lados, cuenta, total, volumen,
      litros: D.litro ? volumen * D.litro : null,
      datos: {
        caso: val.caso, vista: VISTA, chica, medidas: grandes, y0,
        // El bloque que se cuenta: la fila de adelante, la capa del fondo o todo el cuerpo.
        bloque: { de: [0, y0, cuantas > 1 ? 0 : D.b - lado], a: [val.a, y0 + (cuantas > 2 ? D.c : lado), D.b], lado, junta: chica ? 1 : 0 },
        cotas: cuenta.map((_, i) => ({ eje: 'xzy'[i], texto: rotulo(i) })),
        cubos,
        alt: `${D.nombre[0].toUpperCase()}${D.nombre.slice(1)} de ${grandes.map(x => `${x} ${D.grande}`).join(' × ')} con ${cubos} de 1 ${u} de lado: ${{ fila: 'una fila', capa: 'una capa', todo: 'el cuerpo entero' }[val.dir]}.`,
      },
    };
  }
  return { escena, miles, CASOS, DIRS, DATOS, FACTOR, VISTA };
});
