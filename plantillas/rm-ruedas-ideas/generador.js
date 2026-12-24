/*
 * Generador: ruedas, poleas y engranajes, una práctica por idea (unidad razonamiento-matematico.ruedas-poleas-engranajes,
 * etapa 20; propuesta: docs/etapa20/propuesta-rm-ruedas.md). Formato "predicciones" (docs/arquitectura.md). Funciona en
 * el navegador (window.Generadores['rm-ruedas-ideas']) y en Node. La escena de antes (poleas-giros) y regla-de-tres
 * siguen en «Más mesas del tema».
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   engranajes  vueltas { za, na, zb } · dientes { za, na, nb }
 *   faja        faja { ra, na, rb, c } · radio { ra, na, nb }
 *   mismo-eje   bici { zp, zq, p } · avance { zp, zq, p, R }
 *   cadena      fila { za, zb, zc, na, sa } · compuesto { za, zb, zc, zd, na }
 *   cuerdas     doble { rx, ry, d, lx, ly } · pozo { r, n }
 *   marcas      primera { za, zb } · enesima { za, zb, k }
 * Sin idea, el tipo sale de todos, por turno si la semilla termina en número (casos.json fija el tipo con opciones.tipo).
 * Todo va escrito en el enunciado (sin figura): también sirve tal cual para lápiz y papel.
 *
 * calc: resolver(_datos), la respuesta (su clave) desde los datos, para casos.json y las pruebas.
 *
 * Errores: RM5 (relación directa en vez de inversa), de docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md;
 * RME26 (la faja cruzada no invierte), RME27 (en un mismo eje se iguala el borde), RME28 (se igualan vueltas en vez de
 * largos de borde) y RME180 (parcial: la faja abierta invierte), de docs/investigacion/razonamiento-espacial-ideas-erroneas.md;
 * RMT-RUE-1 a RMT-RUE-9, hipótesis de la etapa 20 (lista en la propuesta).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-ruedas-ideas';
  const UNIDAD = 'razonamiento-matematico.ruedas-poleas-engranajes';
  const FUENTE = { RM5: 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md', RME: 'docs/investigacion/razonamiento-espacial-ideas-erroneas.md' };
  const PROPIA = 'docs/etapa20/propuesta-rm-ruedas.md';
  const ht = (id, clave, texto, explicacion) => ({ id, clave: String(clave), texto, explicacion,
    respaldo: id === 'RME180' ? 'parcial' : 'hipotesis', fuente: /^RMT/.test(id) ? PROPIA : /^RME/.test(id) ? FUENTE.RME : FUENTE.RM5 });
  const exacto = x => Number.isFinite(x) && x > 0 && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
  const v = P.v;
  const num = x => P.formatear(x, 2).replace('-', '−');
  const V = n => `${num(n)} ${Math.abs(n - 1) < 1e-9 ? 'vuelta' : 'vueltas'}`;
  const PI = k => `${num(k)}π cm`;
  const SENT = { 1: 'horario', '-1': 'antihorario' };
  const COLOR = { r: { nombre: 'lo que se busca', color: 'f' } };
  const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const mcm = (a, b) => a / mcd(a, b) * b;
  const DATOS = {
    z: ['Engranajes que se tocan: dientes por vueltas es igual en los dos.', 'Al tocarse por fuera, giran en sentidos contrarios.'],
    r: ['Con faja: radio por vueltas es igual en las dos poleas.', 'Faja abierta: mismo sentido. Faja cruzada: sentidos contrarios.'],
    eje: ['Cadena: dientes por vueltas es igual en plato y piñón.', 'Ruedas en un mismo eje: dan las mismas vueltas.'],
    av: ['Cadena: dientes por vueltas es igual en plato y piñón.', 'Ruedas en un mismo eje: dan las mismas vueltas.', 'Una rueda que rueda avanza 2π · r por vuelta.'],
    tren: ['En cada contacto, dientes por vueltas es igual en las dos ruedas.', 'Cada contacto invierte el sentido; el eje lo conserva.'],
    cuerda: ['En un mismo eje, lo enrollado va como el radio.', 'Polea en sentido horario: la cuerda izquierda se enrolla y la derecha se suelta.'],
    pozo: ['Una vuelta enrolla 2π · r de cuerda.'],
    mcm: ['Las marcas vuelven a tocarse cuando pasó un múltiplo de los dientes de cada uno.', 'MCM: el menor múltiplo común, mayor que 0.'],
  };

  function cerrar(rng, o) {
    const alternativas = P.armarTexto({ correcta: o.correcta, errores: Azar.crear(ID + '|mezcla|' + JSON.stringify(o.datos)).barajar(o.errores.filter(Boolean)), rng, total: 5 });
    return { id: ID, unidadCatalogo: UNIDAD, variables: COLOR, enunciado: [o.enunciado], pregunta: [o.pregunta], datos: DATOS[o.dat].slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('r', o.correcta.texto), '.']]),
      respuesta: { valor: o.correcta.clave, unidad: '' }, _datos: o.datos };
  }
  // Errores numéricos en vueltas (o en otra unidad con su texto): los que no dan un número limpio no entran.
  const errN = (lista, correcta, texto) => lista.filter(([, x]) => exacto(x) && Math.abs(x - correcta) > 1e-9).map(([id, x, ex]) => ht(id, clave(x), texto(x), ex));
  const clave = x => String(Math.round(x * 100) / 100);
  const k = x => ({ clave: clave(x) });

  const CONSTR = {
    vueltas(r) {
      const za = r.elegir([12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 48, 60]), na = r.entero(2, 9), zb = r.elegir([8, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 48, 60]);
      if (za === zb || (za * na) % zb) return null;
      const n = za * na / zb, D = za * na, datos = { tipo: 'vueltas', za, na, zb };
      return cerrar(rng0(r), { datos, dat: 'z', enunciado: `El engranaje A, de ${za} dientes, da ${V(na)} y mueve al engranaje B, de ${zb} dientes, que lo toca.`,
        pregunta: '¿Cuántas vueltas da B?', correcta: Object.assign(k(n), { texto: V(n) }),
        errores: errN([['RM5', na * zb / za, 'Tomaste la relación como directa: el de menos dientes da más vueltas.'], ['RMT-RUE-1', na, 'Copiaste las vueltas de A; con otros dientes, son otras vueltas.'],
          ['RMT-RUE-4', D, 'Esos son los dientes que pasan; falta dividir entre los dientes de B.'], ['RMT-RUE-6', Math.abs(za - zb) * na / zb, 'Usaste la diferencia de dientes en vez de los dientes de A.'], ['RM5', zb / za, 'Dividiste al revés y sin las vueltas de A.']], n, V),
        solucion: [[`Pasan ${za} · ${na} = ${D} dientes por el contacto.`], [`B da ${D} / ${zb} = ${V(n)}.`]] });
    },
    dientes(r) {
      const za = r.elegir([12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 60]), na = r.entero(2, 8), nb = r.entero(2, 12), z = za * na / nb;
      if (nb === na || !Number.isInteger(z) || z < 8 || z > 90) return null;
      const D = za * na, datos = { tipo: 'dientes', za, na, nb }, T = x => `${num(x)} dientes`;
      return cerrar(rng0(r), { datos, dat: 'z', enunciado: `El engranaje A, de ${za} dientes, da ${V(na)}. Mientras tanto, el engranaje B, que toca a A, da ${V(nb)}.`,
        pregunta: '¿Cuántos dientes tiene B?', correcta: Object.assign(k(z), { texto: T(z) }),
        errores: errN([['RM5', za * nb / na, 'Tomaste la relación como directa: el que da más vueltas tiene menos dientes.'], ['RMT-RUE-4', D, 'Esos son los dientes que pasan en total; B los recibe en varias vueltas.'],
          ['RMT-RUE-1', za, 'Con los mismos dientes, B daría las mismas vueltas que A.'], ['RMT-RUE-6', za + nb - na, 'Dientes y vueltas no se suman: se iguala dientes por vueltas.']].filter(([, x]) => Number.isInteger(x)), z, T),
        solucion: [[`Pasan ${za} · ${na} = ${D} dientes.`], [`B los recibe en ${nb} vueltas: ${D} / ${nb} = ${num(z)} dientes.`]] });
    },
    faja(r) {
      const ra = r.entero(3, 15), na = r.entero(2, 9), rb = r.entero(2, 12), c = r.elegir(['abierta', 'cruzada']);
      if (ra === rb || (ra * na) % rb) return null;
      const n = ra * na / rb, mismo = c === 'abierta', datos = { tipo: 'faja', ra, na, rb, c };
      const T = (x, m) => `${V(x)}, ${m ? 'en el mismo sentido que A' : 'en sentido contrario a A'}`, K = (x, m) => `${clave(x)}|${m ? 'mismo' : 'contrario'}`;
      const e = (id, x, m, ex) => (exacto(x) ? ht(id, K(x, m), T(x, m), ex) : null);
      return cerrar(rng0(r), { datos, dat: 'r', enunciado: `Una faja ${c} une la polea A, de ${ra} cm de radio, con la polea B, de ${rb} cm. A da ${V(na)}.`,
        pregunta: '¿Cuántas vueltas da B y en qué sentido?', correcta: { clave: K(n, mismo), texto: T(n, mismo) },
        errores: [e(mismo ? 'RME180' : 'RME26', n, !mismo, mismo ? 'La faja abierta no invierte el giro.' : 'La faja cruzada sí invierte el giro.'),
          e('RM5', na * rb / ra, mismo, 'La polea más chica da más vueltas: la relación es inversa.'), e('RME28', na, mismo, 'La faja iguala el largo del borde, no las vueltas.'),
          e('RM5', na * rb / ra, !mismo, 'Ni las vueltas ni el sentido: relación inversa, y el sentido lo da el tipo de faja.'), e('RMT-RUE-4', ra * na, mismo, 'Falta dividir entre el radio de B.'),
          e('RME28', na, !mismo, 'La faja iguala el borde, no las vueltas; y el sentido lo da el tipo de faja.'), e('RMT-RUE-4', ra * na, !mismo, 'Falta dividir entre el radio de B, y el sentido lo da el tipo de faja.')],
        solucion: [[`Radio por vueltas: ${ra} · ${na} = ${ra * na}; B da ${ra * na} / ${rb} = ${V(n)}.`], [`La faja ${c} ${mismo ? 'conserva' : 'invierte'} el sentido.`]] });
    },
    radio(r) {
      const ra = r.entero(3, 18), na = r.entero(2, 10), nb = r.entero(2, 15), rb = ra * na / nb;
      if (nb === na || !exacto(rb) || rb < 1.5 || rb > 24 || !Number.isInteger(2 * rb)) return null;
      const datos = { tipo: 'radio', ra, na, nb }, T = x => `${num(x)} cm`;
      return cerrar(rng0(r), { datos, dat: 'r', enunciado: `Una faja abierta une la polea A, de ${ra} cm de radio, con la polea B. Mientras A da ${V(na)}, B da ${V(nb)}.`,
        pregunta: '¿Cuál es el radio de B?', correcta: Object.assign(k(rb), { texto: T(rb) }),
        errores: errN([['RM5', ra * nb / na, 'Tomaste la relación como directa: la que da más vueltas es más chica.'], ['RMT-RUE-4', ra * na, 'Falta dividir entre las vueltas de B.'],
          ['RME28', ra, 'Con el mismo radio, B daría las mismas vueltas que A.'], ['RMT-RUE-3', 2 * rb, 'Esa medida es el diámetro: el radio es la mitad.']], rb, T),
        solucion: [[`Radio por vueltas en A: ${ra} · ${na} = ${ra * na}.`], [`En B también: ${ra * na} / ${nb} = ${num(rb)} cm.`]] });
    },
    bici(r) {
      const zp = r.elegir([36, 38, 40, 42, 44, 46, 48, 52]), zq = r.elegir([11, 12, 13, 14, 16, 18, 19, 21, 22, 24, 26]), p = r.entero(1, 12);
      if ((zp * p) % zq) return null;
      const n = zp * p / zq, datos = { tipo: 'bici', zp, zq, p };
      return cerrar(rng0(r), { datos, dat: 'eje', enunciado: `En una bicicleta, la cadena une el plato, de ${zp} dientes, con el piñón, de ${zq}. El piñón va en el eje de la rueda de atrás. El plato da ${V(p)}.`,
        pregunta: '¿Cuántas vueltas da la rueda de atrás?', correcta: Object.assign(k(n), { texto: V(n) }),
        errores: errN([['RMT-RUE-2', p, 'La rueda va en el eje del piñón, no en el del plato.'], ['RM5', p * zq / zp, 'El piñón tiene menos dientes: da más vueltas que el plato.'],
          ['RMT-RUE-4', zp * p, 'Esos son los dientes que pasan por la cadena; falta dividir.'], ['RMT-RUE-7', zp / zq, 'Esas son las vueltas de una sola vuelta del plato.']], n, V),
        solucion: [[`Por la cadena pasan ${zp} · ${p} = ${zp * p} dientes; el piñón da ${zp * p} / ${zq} = ${V(n)}.`], ['La rueda, en el mismo eje, da las mismas vueltas.']] });
    },
    avance(r) {
      const zp = r.elegir([36, 40, 42, 44, 48]), zq = r.elegir([12, 14, 16, 18, 22, 24]), p = r.entero(1, 10), R = r.elegir([25, 30, 33, 35]);
      if ((zp * p) % zq) return null;
      const n = zp * p / zq, kk = 2 * R * n, datos = { tipo: 'avance', zp, zq, p, R };
      return cerrar(rng0(r), { datos, dat: 'av', enunciado: `Una bicicleta tiene plato de ${zp} dientes, piñón de ${zq} y ruedas de ${R} cm de radio. El piñón va en el eje de la rueda de atrás. El plato da ${V(p)}.`,
        pregunta: '¿Cuánto avanza la bicicleta?', correcta: Object.assign(k(kk), { texto: PI(kk) }),
        errores: errN([['RMT-RUE-2', 2 * R * p, 'La rueda da las vueltas del piñón, no las del plato.'], ['RMT-RUE-3', R * n, 'Cada vuelta avanza 2π · r, no π · r.'],
          ['RM5', 2 * R * p * zq / zp, 'El piñón, con menos dientes, da más vueltas que el plato.'], ['RMT-RUE-3', 4 * R * n, 'En 2π · r va el radio, no el diámetro.']], kk, PI),
        solucion: [[`El piñón da ${zp} · ${p} / ${zq} = ${V(n)}, y la rueda, las mismas.`], [`Avanza 2π · ${R} · ${num(n)} = ${num(kk)}π cm.`]] });
    },
    fila(r) {
      const za = r.elegir([12, 16, 18, 20, 24, 30, 36, 40]), zb = r.elegir([8, 10, 12, 15, 20, 24, 40, 50, 60]), zc = r.elegir([8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 48]), na = r.entero(1, 8), sa = r.elegir([1, -1]);
      if (zb === za || zc === za || zc === zb || (za * na) % zc || (za * na) % zb) return null;
      const n = za * na / zc, nb = za * na / zb, datos = { tipo: 'fila', za, zb, zc, na, sa };
      const T = (x, s) => `${V(x)}, en sentido ${SENT[s]}`, K = (x, s) => `${clave(x)}|${s}`, e = (id, x, s, ex) => (exacto(x) ? ht(id, K(x, s), T(x, s), ex) : null);
      return cerrar(rng0(r), { datos, dat: 'tren', enunciado: `Tres engranajes en fila: A, de ${za} dientes, toca a B, de ${zb}, y B toca a C, de ${zc}. A da ${V(na)} en sentido ${SENT[sa]}.`,
        pregunta: '¿Cuántas vueltas da C y en qué sentido?', correcta: { clave: K(n, sa), texto: T(n, sa) },
        errores: [e('RMT-RUE-2', nb, -sa, 'Eso es lo que hace B; falta pasar al segundo contacto.'), e('RMT-RUE-5', n, -sa, 'Hay dos contactos: el giro se invierte dos veces.'),
          e('RM5', na * zc / za, sa, 'Dientes y vueltas van al revés: el de más dientes da menos vueltas.'), e('RMT-RUE-6', na * zb / zc, sa, 'Los dientes que pasan son los de A por sus vueltas.')],
        solucion: [[`Por los dos contactos pasan ${za} · ${na} = ${za * na} dientes; C da ${za * na} / ${zc} = ${V(n)}.`], ['Con dos contactos, C gira como A.']] });
    },
    compuesto(r) {
      const za = r.elegir([20, 24, 30, 36, 40, 48]), zb = r.elegir([10, 12, 15, 16, 20]), zc = r.elegir([18, 20, 24, 30, 36, 40]), zd = r.elegir([9, 10, 12, 15, 20, 24, 30]), na = r.entero(1, 6);
      const nb = za * na / zb, n = nb * zc / zd;
      if (zb === za || zd === zc || !Number.isInteger(nb) || !exacto(n)) return null;
      const datos = { tipo: 'compuesto', za, zb, zc, zd, na };
      return cerrar(rng0(r), { datos, dat: 'tren', enunciado: `A, de ${za} dientes, toca a B, de ${zb}. C, de ${zc}, va pegado al eje de B y toca a D, de ${zd}. A da ${V(na)}.`,
        pregunta: '¿Cuántas vueltas da D?', correcta: Object.assign(k(n), { texto: V(n) }),
        errores: errN([['RMT-RUE-6', za * na / zd, 'B y C no se tocan: van en un eje, y C pasa sus propios dientes.'], ['RMT-RUE-2', nb, 'Esas son las vueltas de B y C; falta el contacto con D.'],
          ['RM5', nb * zd / zc, 'En el contacto C–D la relación es inversa.'], ['RM5', na * zb / za * zd / zc, 'En cada contacto la relación es inversa, no directa.']], n, V),
        solucion: [[`B da ${za} · ${na} / ${zb} = ${V(nb)}, y C, en su eje, también.`], [`D da ${zc} · ${num(nb)} / ${zd} = ${V(n)}.`]] });
    },
    doble(r) {
      const rx = r.entero(2, 8), ry = r.entero(2, 15), d = r.entero(2, 15), lx = r.elegir(['izquierdo', 'derecho']), ly = r.elegir(['izquierdo', 'derecho']), m = d * ry / rx;
      if (rx === ry || !exacto(m)) return null;
      const mismo = lx === ly, datos = { tipo: 'doble', rx, ry, d, lx, ly };
      const T = (x, s) => `Y ${s ? 'sube' : 'baja'} ${num(x)} cm`, K = (x, s) => `${clave(x)}|${s ? 'sube' : 'baja'}`, e = (id, x, s, ex) => (exacto(x) ? ht(id, K(x, s), T(x, s), ex) : null);
      return cerrar(rng0(r), { datos, dat: 'cuerda', enunciado: `En una polea doble, el bloque X cuelga del lado ${lx} de la garganta de ${rx} cm de radio; Y, del lado ${ly} de la de ${ry} cm. X sube ${d} cm.`,
        pregunta: '¿Qué hace Y?', correcta: { clave: K(m, mismo), texto: T(m, mismo) },
        errores: [e('RME27', d, mismo, 'En un mismo eje se comparten las vueltas, no el largo.'), e('RMT-RUE-5', m, !mismo, mismo ? 'Las cuerdas cuelgan del mismo lado: se mueven hacia el mismo lado.' : 'Las cuerdas cuelgan de lados opuestos: una sube y la otra baja.'),
          e('RM5', d * rx / ry, mismo, 'Dividiste al revés: la garganta grande enrolla más.'), e('RME27', d, !mismo, 'Ni el largo ni el sentido.')],
        solucion: [[`Las gargantas dan las mismas vueltas: Y se mueve ${d} · ${ry} / ${rx} = ${num(m)} cm.`], [mismo ? 'Del mismo lado: Y sube, como X.' : 'De lados opuestos: Y baja.']] });
    },
    pozo(r) {
      const R = r.entero(2, 15), n = r.elegir([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6]), kk = 2 * R * n, datos = { tipo: 'pozo', r: R, n };
      return cerrar(rng0(r), { datos, dat: 'pozo', enunciado: `Un balde cuelga de una cuerda que se enrolla en una polea de ${R} cm de radio. La polea da ${V(n)}.`,
        pregunta: '¿Cuánto sube el balde?', correcta: Object.assign(k(kk), { texto: PI(kk) }),
        errores: errN([['RMT-RUE-3', R * n, 'Una vuelta enrolla 2π · r, no π · r.'], ['RMT-RUE-7', 2 * R, 'Eso es lo de una sola vuelta.'], ['RMT-RUE-3', R * R * n, 'π · r² es un área; la cuerda se enrolla en el borde.'],
          ['RMT-RUE-3', 4 * R * n, 'En 2π · r va el radio, no el diámetro.']], kk, PI),
        solucion: [[`Una vuelta enrolla 2π · ${R} = ${2 * R}π cm.`], [`En ${V(n)}: ${num(kk)}π cm.`]] });
    },
    primera(r) {
      const za = r.elegir([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 30]), zb = r.elegir([8, 9, 10, 12, 15, 16, 18, 20, 21, 24, 25, 28, 30, 36, 40]), M = mcm(za, zb);
      if (za === zb || M === za * zb || M === Math.max(za, zb)) return null;
      const n = M / za, datos = { tipo: 'primera', za, zb };
      return cerrar(rng0(r), { datos, dat: 'mcm', enunciado: `Dos engranajes se tocan: A tiene ${za} dientes y B, ${zb}. Al empezar, un diente marcado de cada uno está en el contacto.`,
        pregunta: '¿Cuántas vueltas da A hasta que las marcas vuelven a tocarse por primera vez?', correcta: Object.assign(k(n), { texto: V(n) }),
        errores: errN([['RME28', zb, 'El producto de los dientes es un múltiplo común, pero no el menor.'], ['RMT-RUE-2', M / zb, 'Esas son las vueltas de B.'],
          ['RMT-RUE-7', zb / za, 'Con vueltas no enteras, la marca de A no está en el contacto.'], ['RMT-RUE-4', M, 'Esos son los dientes que pasan; falta dividir entre los de A.']], n, V),
        solucion: [[`Primer múltiplo común: MCM(${za}; ${zb}) = ${M} dientes.`], [`A da ${M} / ${za} = ${V(n)}.`]] });
    },
    enesima(r) {
      const za = r.elegir([6, 8, 9, 10, 12, 15, 16, 18, 20]), zb = r.elegir([9, 10, 12, 14, 15, 16, 18, 20, 24, 25, 30]), kk = r.entero(2, 6), M = mcm(za, zb);
      if (za === zb || M === za * zb || M === Math.max(za, zb)) return null;
      const n = kk * M / za, datos = { tipo: 'enesima', za, zb, k: kk };
      const ORD = { 2: 'segunda', 3: 'tercera', 4: 'cuarta', 5: 'quinta', 6: 'sexta' };
      return cerrar(rng0(r), { datos, dat: 'mcm', enunciado: `Dos engranajes se tocan: A tiene ${za} dientes y B, ${zb}. Al empezar, sus marcas se tocan.`,
        pregunta: `¿Cuántas vueltas da A hasta que las marcas se tocan por ${ORD[kk]} vez, sin contar el inicio?`, correcta: Object.assign(k(n), { texto: V(n) }),
        errores: errN([['RMT-RUE-7', M / za, 'Esa es la primera vez.'], ['RME28', kk * zb, 'El primer encuentro es con el MCM, no con el producto.'],
          ['RMT-RUE-8', (kk - 1) * M / za, 'El inicio no cuenta como encuentro.'], ['RMT-RUE-2', kk * M / zb, 'Esas son las vueltas de B.']], n, V),
        solucion: [[`MCM(${za}; ${zb}) = ${M}; hasta la vez ${kk} pasan ${kk * M} dientes.`], [`A da ${kk * M} / ${za} = ${V(n)}.`]] });
    },
  };
  // El mismo azar sirve para elegir los datos y para barajar las alternativas.
  const rng0 = r => r.rng;

  const TIPOS_POR_IDEA = {
    engranajes: ['vueltas', 'dientes'], faja: ['faja', 'radio'], 'mismo-eje': ['bici', 'avance'],
    cadena: ['fila', 'compuesto'], cuerdas: ['doble', 'pozo'], marcas: ['primera', 'enesima'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();
  const ORDEN = [0, 1].flatMap(j => Object.values(TIPOS_POR_IDEA).map(l => l[j]));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const n = /(\d+)$/.exec(String(semilla));
    const tipo = o.tipo && CONSTR[o.tipo] ? o.tipo : idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : n ? ORDEN[+n[1] % ORDEN.length] : rng.elegir(TIPOS);
    // r: el azar con la forma que usan los constructores (entero, elegir) y su generador para barajar.
    const r = { entero: (a, b) => rng.entero(a, b), elegir: xs => rng.elegir(xs), rng };
    for (let intento = 0; intento < 3000; intento++) {
      const p = CONSTR[tipo](r);
      if (p && p.alternativas.length >= 4) {
        p.id = `${ID}#${semilla}`;
        p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(kk => TIPOS_POR_IDEA[kk].includes(tipo)) }, p._datos);
        return p;
      }
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la clave de la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    switch (d.tipo) {
      case 'vueltas': return clave(d.za * d.na / d.zb);
      case 'dientes': return clave(d.za * d.na / d.nb);
      case 'faja': return `${clave(d.ra * d.na / d.rb)}|${d.c === 'abierta' ? 'mismo' : 'contrario'}`;
      case 'radio': return clave(d.ra * d.na / d.nb);
      case 'bici': return clave(d.zp * d.p / d.zq);
      case 'avance': return clave(2 * d.R * d.zp * d.p / d.zq);
      case 'fila': return `${clave(d.za * d.na / d.zc)}|${d.sa}`;
      case 'compuesto': return clave(d.za * d.na / d.zb * d.zc / d.zd);
      case 'doble': return `${clave(d.d * d.ry / d.rx)}|${d.lx === d.ly ? 'sube' : 'baja'}`;
      case 'pozo': return clave(2 * d.r * d.n);
      case 'primera': return clave(mcm(d.za, d.zb) / d.za);
      case 'enesima': return clave(d.k * mcm(d.za, d.zb) / d.za);
    }
    return null;
  }

  const calc = { resolver, mcm };
  return { id: ID, titulo: 'Ruedas, poleas y engranajes: dientes, fajas, ejes, trenes, cuerdas y marcas', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
