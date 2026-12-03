/*
 * Generador «Longitud de la circunferencia y áreas circulares»: la práctica de las cinco ideas de
 * geometria.longitud-y-areas-circulares (contenido/teoria/geometria/longitud-y-areas-circulares.js). Formato
 * "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['geo-areas-circulares']) y en
 * Node (require). Propuesta: docs/etapa13/propuesta-geometria.md. Etapa 13: reemplaza al generador de la versión 0.1.0,
 * que no separaba los tipos por idea ni traía Datos, y escribía las respuestas con factor común.
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   pi                           borde (1): el borde desde el radio · avance (1): lo que avanza una rueda en n vueltas,
 *                                con π ≈ 3,14 · radioL (2): el radio desde el borde · contorno (3): un cuarto de círculo
 *   area-del-circulo             area (1): desde el radio · diam (1): desde el diámetro · veces (2): cuántas veces cubre
 *                                uno a otro · desdeL (2): el área desde el borde · mantel (3): el mantel que cuelga
 *   arco-y-sector                arco (1): el arco · sector (1): el sector · perim (2): el contorno del sector ·
 *                                angulo (2): el ángulo desde el arco · resto (3): lo que queda sin una tajada
 *   segmento-y-corona            corona (1): con sus radios · ancho (1): con su ancho · razon (2): radios en razón y
 *                                suma · seg90 (2): el segmento de 90° · tangente (3): la cuerda tangente
 *   trapecio-circular-y-lunulas  trapecio (1): el trapecio circular · cuadCirc (1): el cuadrado sin su círculo ·
 *                                esquina (2): el cuadrado sin un cuarto de círculo · hoja (2): la hoja · lunulas (3):
 *                                las lúnulas de un triángulo rectángulo
 * Todos se resuelven con el texto (sin figura). π: su valor real; la convención de examen (π ≈ 3,14) solo donde el
 * enunciado y los Datos lo dicen; un número pegado a π es exacto, y nunca «1π».
 *
 * Datos (contrato, punto 13): una línea por dato, las mismas de la teoría, nunca el paso hecho. Errores: GE1 y GE4
 * (documentados), GE19 (sin estudio) y GE-LAC1 a GE-LAC8 (hipótesis de la etapa 13) de
 * docs/investigacion/geometria-ideas-erroneas.md. Cada explicación empieza por lo que el alumno hizo bien o dice qué es
 * el valor que dio. Cuentas comprobadas aparte (casos.json, «verificacion») y en generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-areas-circulares';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const PI = Math.PI;
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const r2 = x => Math.round(x * 100) / 100;
  const exacto = x => Math.abs(r2(x) - x) < 1e-9;
  const casi = (a, b) => Math.abs(a - b) < 1e-9;
  // Un múltiplo de π, exacto: «π», «12π», «2,5π» (nunca «1π»).
  const kp = k => (casi(k, 1) ? 'π' : `${f(k)}π`);
  // q + kπ escrito como en la teoría: «64 − 16π», «8π − 16», «32 + 8π»; con su unidad.
  const qk = (q, k, u) => {
    let t;
    if (casi(q, 0)) t = kp(k);
    else if (casi(k, 0)) t = f(q);
    else if (k > 0 && q > 0) t = `${f(q)} + ${kp(k)}`;
    else if (k > 0) t = `${kp(k)} − ${f(-q)}`;
    else t = `${f(q)} − ${kp(-k)}`;
    return u ? `${t} ${u}` : t;
  };
  const RESPALDO = { GE1: 'documentado', GE4: 'documentado' };
  // Un error: su valor (el número) y su texto (como lo escribiría el alumno).
  // Un coeficiente que no es exacto con dos decimales no se escribe: ese error se descarta.
  const er = (id, q, k, u, explicacion) => ({ id, valor: q + k * PI, texto: exacto(q) && exacto(k) ? qk(q, k, u) : null, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: GE });
  const ern = (id, x, texto, explicacion) => ({ id, valor: x, texto, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: GE });

  const D = {
    L: 'Longitud de la circunferencia: L = π · d = 2π · r.',
    d: 'El diámetro es el doble del radio.',
    vuelta: 'Una rueda que no resbala avanza en cada vuelta lo que mide su borde.',
    p314: 'π ≈ 3,14',
    semi: 'Un semicírculo es la mitad de un círculo.',
    cm: '1 m = 100 cm',
    S: 'Área del círculo: S = π · r².',
    arco: 'Arco de θ grados: ℓ = θ ÷ 360 · 2π · r.',
    sec: 'Sector de θ grados: S = θ ÷ 360 · π · r².',
    per: 'El contorno de un sector es su arco más sus dos radios.',
    cor: 'Corona de radios R y r: S = π · (R² − r²).',
    seg: 'Segmento circular: es su sector menos el triángulo que forman los dos radios y la cuerda.',
    tri: 'Área de un triángulo: base por altura entre 2.',
    tan: 'El radio que va al punto de tangencia es perpendicular a la cuerda tangente y la parte en dos mitades.',
    pit: 'Pitágoras: en un triángulo rectángulo, la hipotenusa al cuadrado es la suma de los cuadrados de los catetos.',
    // Qué región se pide en las lúnulas (auditoría del 3 dic).
    lun: 'Las lúnulas son las partes de los semicírculos de los catetos que quedan fuera del semicírculo de la hipotenusa.',
    trap: 'Trapecio circular de ángulo θ: S = θ ÷ 360 · π · (R² − r²).',
    cua: 'Cuadrado de lado a: S = a².',
  };

  // ---------- Idea 1: el número π y la longitud de la circunferencia ----------
  function borde(rng) {
    const [cosa, u, a, b] = rng.elegir([['Un reloj de pared', 'cm', 10, 25], ['Una mesa redonda', 'cm', 40, 80], ['Una tapa de olla', 'cm', 8, 20], ['Una pista circular', 'm', 20, 60], ['Una plaza redonda', 'm', 15, 50]]), r = rng.entero(a, b);
    return { enunciado: [`${cosa} tiene ${r} ${u} de radio.`], pregunta: ['¿Cuánto mide su borde?'], datos: [D.L], q: 0, k: 2 * r, u,
      errores: [er('GE-LAC1', 0, r, u, `π · ${r} usa el radio como diámetro: el diámetro es ${2 * r} ${u}.`),
        er('GE-LAC1', 2 * r, 0, u, `${2 * r} ${u} es el diámetro. El borde es π veces el diámetro, algo más de 3 veces.`),
        er('GE4', 0, r * r, `${u}²`, `π · ${r}² es el área del círculo, una región. El borde es un largo.`),
        er('GE-LAC1', 0, 4 * r, u, `Con 2π · r basta: ${4 * r}π toma el diámetro como radio.`),
        er('GE-LAC1', r, 0, u, `${r} ${u} es el radio. El borde da algo más de 6 vueltas de radio: 2π · ${r}.`)],
      solucion: [[`L = 2π · ${r} = `, v('x', qk(0, 2 * r, u)), '.']], _datos: { tipo: 'borde', idea: 'pi', nivel: 1 } };
  }
  function avance(rng) {
    const d = rng.elegir([40, 50, 60, 70, 80]), n = 10 * rng.entero(2, 30), x = 3.14 * d * n / 100;
    return { enunciado: [`Una rueda de ${d} cm de diámetro da ${n} vueltas sin resbalar. Usa π ≈ 3,14.`], pregunta: ['¿Cuántos metros avanza?'], datos: [D.L, D.vuelta, D.p314, D.cm], valor: x, texto: `${f(x)} m`,
      errores: [ern('GE-LAC1', d * n / 100, `${f(d * n / 100)} m`, 'Contar vueltas está bien, pero en cada una la rueda avanza su borde, no su diámetro.'),
        ern('GE-LAC1', x / 2, `${f(x / 2)} m`, `Con el diámetro de ${d} cm el borde es π · ${d}; π · ${d / 2} es la mitad.`),
        ern('GE-LAC1', 2 * x, `${f(2 * x)} m`, `${d} cm ya es el diámetro: el borde es π · ${d}, no 2π · ${d}.`),
        ern('GE19', 3.14 * d * n, `${f(3.14 * d * n)} m`, `${f(3.14 * d * n)} son centímetros. Falta pasar a metros: 100 cm hacen 1 m.`)],
      solucion: [[`Una vuelta: 3,14 · ${d} = ${f(3.14 * d)} cm.`], [`${n} vueltas: ${f(3.14 * d * n)} cm = `, v('x', `${f(x)} m`), '.']], _datos: { tipo: 'avance', idea: 'pi', nivel: 1 } };
  }
  function radioL(rng) {
    const r = rng.entero(3, 60), u = rng.elegir(['cm', 'm']);
    return { enunciado: [`El borde de una pista circular mide ${kp(2 * r)} ${u}.`], pregunta: ['¿Cuánto mide su radio?'], datos: [D.L], valor: r, texto: `${f(r)} ${u}`,
      errores: [ern('GE-LAC1', 2 * r, `${f(2 * r)} ${u}`, `${2 * r} ${u} es el diámetro: el borde es π por el diámetro. El radio es su mitad.`),
        ern('GE-LAC1', 4 * r, `${f(4 * r)} ${u}`, `El borde es 2π · r: se divide entre 2π, no se multiplica por 2.`),
        er('GE-LAC1', 0, r, u, 'Se quitó el 2, pero quedó π: el borde se divide entre 2π.'),
        ern('GE-LAC1', r / 2, `${f(r / 2)} ${u}`, `Dividir entre 2π está bien, pero ${2 * r} ÷ 2 es ${r}, no ${f(r / 2)}.`)],
      solucion: [[`2π · r = ${kp(2 * r)}, así que r = ${2 * r} ÷ 2 = `, v('x', `${f(r)} ${u}`), '.']], _datos: { tipo: 'radioL', idea: 'pi', nivel: 2 } };
  }
  function contorno(rng) {
    const r = 2 * rng.entero(2, 30);
    return { enunciado: [`Un jardín tiene forma de cuarto de círculo de ${r} m de radio. Se le pone una cerca por todo su contorno: el borde curvo y los dos bordes rectos.`], pregunta: ['¿Cuánto mide la cerca?'], datos: [D.L], q: 2 * r, k: r / 2, u: 'm',
      errores: [er('GE-LAC4', 0, r / 2, 'm', 'Ese es el borde curvo solo. Faltan los dos bordes rectos, que son radios.'),
        er('GE-LAC4', r, r / 2, 'm', `El borde curvo está bien, pero los bordes rectos son dos radios: ${2 * r} m.`),
        er('GE-LAC1', 2 * r, r, 'm', `El borde curvo es la cuarta parte de 2π · ${r}, no la mitad.`),
        er('GE-LAC1', r, r, 'm', `${kp(r)} + ${r} es medio círculo con un radio. El jardín es un cuarto de círculo con dos radios.`),
        er('GE-LAC1', 2 * r, 2 * r, 'm', `2π · ${r} es la vuelta entera. El jardín tiene solo un cuarto de ella.`),
        er('GE-LAC4', 4 * r, r / 2, 'm', `El borde curvo está bien, pero cada borde recto es un radio de ${r} m, no un diámetro.`),
        er('GE19', 4 * r, r, 'm', `Con el diámetro como radio todo sale el doble: el radio es ${r} m.`)],
      solucion: [[`Borde curvo: 2π · ${r} ÷ 4 = ${kp(r / 2)}.`], ['Más dos radios: ', v('x', qk(2 * r, r / 2, 'm')), '.']], _datos: { tipo: 'contorno', idea: 'pi', nivel: 3 } };
  }

  // ---------- Idea 2: área del círculo ----------
  function area(rng) {
    const r = rng.entero(2, 30), u = rng.elegir(['cm', 'm', 'dm']);
    return { enunciado: [`Un círculo tiene ${r} ${u} de radio.`], pregunta: ['¿Cuánto mide su área?'], datos: [D.S], q: 0, k: r * r, u: `${u}²`,
      errores: [er('GE4', 0, 2 * r, `${u}²`, `π · ${r}² eleva el radio al cuadrado; 2π · ${r} es el borde, un largo.`),
        er('GE-LAC2', 0, 4 * r * r, `${u}²`, `El radio es ${r} ${u}: con el diámetro, ${2 * r} ${u}, sale cuatro veces más.`),
        er('GE-LAC1', r * r, 0, `${u}²`, `${r}² es el cuadrado del radio; falta multiplicar por π.`)],
      solucion: [[`S = π · ${r}² = `, v('x', qk(0, r * r, `${u}²`)), '.']], _datos: { tipo: 'area', idea: 'area-del-circulo', nivel: 1 } };
  }
  function diam(rng) {
    const d = 2 * rng.entero(2, 25), r = d / 2;
    return { enunciado: [`Un disco tiene ${d} cm de diámetro.`], pregunta: ['¿Cuánto mide su área?'], datos: [D.S, D.d], q: 0, k: r * r, u: 'cm²',
      errores: [er('GE-LAC2', 0, d * d, 'cm²', `El área lleva el radio al cuadrado: ${r}², no ${d}².`),
        er('GE4', 0, d, 'cm²', `π · ${d} es el borde del disco, un largo. El área es π por el radio al cuadrado.`),
        er('GE-LAC2', 0, d * d / 2, 'cm²', `Con el diámetro, el área es π · d² ÷ 4, no ÷ 2.`)],
      solucion: [[`El radio es ${d} ÷ 2 = ${r}.`], [`S = π · ${r}² = `, v('x', qk(0, r * r, 'cm²')), '.']], _datos: { tipo: 'diam', idea: 'area-del-circulo', nivel: 1 } };
  }
  function veces(rng) {
    const a = rng.entero(5, 20), k = rng.entero(2, 5), b = a * k;
    return { enunciado: [`Dos pizzas redondas del mismo grosor tienen ${a} cm y ${b} cm de diámetro.`], pregunta: ['¿Cuántas veces cubre la grande lo que cubre la chica?'], datos: [D.S], valor: k * k, texto: `${k * k} veces`,
      errores: [ern('GE1', k, `${k} veces`, `El diámetro crece ${k} veces, pero el área crece con el cuadrado: ${k}².`),
        ern('GE1', 2 * k, `${2 * k} veces`, `Duplicar la razón no basta: el área crece con el cuadrado, ${k} · ${k}.`),
        ern('GE1', k * k * k, `${k * k * k} veces`, `El área crece con el cuadrado, no con el cubo: ${k}³ sería un volumen.`)],
      solucion: [[`La grande tiene el diámetro ${b} ÷ ${a} = ${k} veces más.`], [`El área: ${k}² = `, v('x', `${k * k} veces`), '.']], _datos: { tipo: 'veces', idea: 'area-del-circulo', nivel: 2 } };
  }
  function desdeL(rng) {
    const r = rng.entero(2, 25);
    return { enunciado: [`El borde de un círculo mide ${kp(2 * r)} cm.`], pregunta: ['¿Cuánto mide su área?'], datos: [D.L, D.S], q: 0, k: r * r, u: 'cm²',
      errores: [er('GE-LAC2', 0, 4 * r * r, 'cm²', `${2 * r} es el diámetro: el radio es ${r}, y el área, π · ${r}².`),
        er('GE4', 0, 2 * r, 'cm²', 'El borde es un largo. El área sale del radio, que se saca del borde.'),
        er('GE-LAC2', 0, r, 'cm²', `El radio es ${r}, pero el área lo eleva al cuadrado: π · ${r}².`)],
      solucion: [[`2π · r = ${kp(2 * r)}, así que r = ${r}.`], [`S = π · ${r}² = `, v('x', qk(0, r * r, 'cm²')), '.']], _datos: { tipo: 'desdeL', idea: 'area-del-circulo', nivel: 2 } };
  }
  function mantel(rng) {
    const d = 10 * rng.entero(6, 14), c = 5 * rng.entero(2, 6), R = d / 2 + c;
    return { enunciado: [`Una mesa redonda tiene ${d} cm de diámetro, y su mantel redondo cuelga ${c} cm por todo el borde.`], pregunta: ['¿Cuánta tela tiene el mantel?'], datos: [D.S, D.d], q: 0, k: R * R, u: 'cm²',
      errores: [er('GE-LAC3', 0, (d / 2) ** 2, 'cm²', 'Esa es la tela que cubre la mesa. Falta la que cuelga alrededor.'),
        er('GE-LAC3', 0, (d / 2) ** 2 + c * c, 'cm²', `La parte que cuelga no es un círculo de ${c} cm: el mantel entero es un círculo de radio ${R}.`),
        er('GE-LAC3', 0, (d + c) ** 2 / 4, 'cm²', `El mantel cuelga ${c} cm por cada lado: el diámetro crece ${2 * c} cm.`),
        er('GE19', 0, (d + c) ** 2, 'cm²', `${d} cm es el diámetro de la mesa: el radio es ${d / 2}, y el del mantel, ${R}.`),
        er('GE-LAC3', 0, (d / 2 + 2 * c) ** 2, 'cm²', `El radio crece lo que cuelga, ${c} cm; el diámetro es el que crece ${2 * c}.`)],
      solucion: [[`Radio del mantel: ${d / 2} + ${c} = ${R}.`], [`S = π · ${R}² = `, v('x', qk(0, R * R, 'cm²')), '.']], _datos: { tipo: 'mantel', idea: 'area-del-circulo', nivel: 3 } };
  }

  // ---------- Idea 3: arco y sector ----------
  const ANG = [30, 36, 40, 45, 60, 72, 90, 120, 135, 144, 150];
  function arco(rng) {
    for (;;) {
      const th = rng.elegir(ANG), r = rng.entero(2, 24), k = th * r / 180;
      if (!Number.isInteger(2 * k)) continue;
      return { enunciado: [`En una circunferencia de ${r} cm de radio, un ángulo central de ${th}° abarca un arco.`], pregunta: ['¿Cuánto mide el arco?'], datos: [D.arco], q: 0, k, u: 'cm',
        errores: [er('GE19', 0, 2 * k, 'cm', `Tomar ${th} de 360 está bien, pero de 2π · ${r}: con el diámetro como radio sale el doble.`),
          er('GE19', 0, k / 2, 'cm', `Tomar ${th} de 360 está bien, pero de 2π · ${r}, no de π · ${r}.`),
          er('GE4', 0, th * r * r / 360, 'cm²', `Con π · ${r}² sale el sector, una región. El arco es un largo.`)],
        solucion: [[`ℓ = ${th} ÷ 360 · 2π · ${r} = `, v('x', qk(0, k, 'cm')), '.']], _datos: { tipo: 'arco', idea: 'arco-y-sector', nivel: 1 } };
    }
  }
  function sector(rng) {
    for (;;) {
      const th = rng.elegir(ANG), r = rng.entero(2, 20), k = th * r * r / 360;
      if (!Number.isInteger(2 * k) || !Number.isInteger(2 * th * r / 180)) continue;
      return { enunciado: [`Un sector circular tiene ${r} m de radio y un ángulo central de ${th}°.`], pregunta: ['¿Cuánto mide su área?'], datos: [D.sec], q: 0, k, u: 'm²',
        errores: [er('GE-LAC8', 0, r * r, 'm²', `π · ${r}² es el círculo entero; el sector toma ${th} de sus 360°.`),
          er('GE4', 0, th * r / 180, 'm', 'Con 2π · r sale el arco, un largo. El sector es la región.'),
          er('GE19', 0, 4 * k, 'm²', `Tomar ${th} de 360 está bien, pero el radio es ${r} m: con el diámetro sale cuatro veces más.`)],
        solucion: [[`S = ${th} ÷ 360 · π · ${r}² = `, v('x', qk(0, k, 'm²')), '.']], _datos: { tipo: 'sector', idea: 'arco-y-sector', nivel: 1 } };
    }
  }
  function perim(rng) {
    for (;;) {
      const th = rng.elegir(ANG), r = rng.entero(3, 24), k = th * r / 180;
      if (!Number.isInteger(2 * k)) continue;
      return { enunciado: [`Un abanico tiene varillas de ${r} cm y se abre ${th}°. Se le cose una cinta por todo su contorno.`], pregunta: ['¿Cuánto mide la cinta?'], datos: [D.arco, D.per], q: 2 * r, k, u: 'cm',
        errores: [er('GE-LAC4', 0, k, 'cm', 'Ese es solo el borde curvo. El contorno también lleva las dos varillas, que son radios.'),
          er('GE-LAC4', r, k, 'cm', `El arco está bien, pero las varillas de los costados son dos: ${2 * r} cm.`),
          er('GE-LAC4', 4 * r, k, 'cm', `El arco está bien, pero cada costado es una varilla de ${r} cm, no un diámetro.`),
          er('GE19', 4 * r, 2 * k, 'cm', `Con el diámetro como radio todo sale el doble: la varilla mide ${r} cm.`),
          er('GE19', 2 * r, 2 * k, 'cm', `Las dos varillas están bien, pero el arco sale de 2π · ${r}, no de 2π · ${2 * r}.`)],
        solucion: [[`Arco: ${th} ÷ 360 · 2π · ${r} = ${kp(k)}.`], ['Más dos radios: ', v('x', qk(2 * r, k, 'cm')), '.']], _datos: { tipo: 'perim', idea: 'arco-y-sector', nivel: 2 } };
    }
  }
  function angulo(rng) {
    for (;;) {
      const th = rng.elegir(ANG), r = rng.entero(2, 24), k = th * r / 180;
      if (!Number.isInteger(2 * k)) continue;
      return { enunciado: [`Un péndulo de ${r} dm oscila, y su punta recorre un arco de ${kp(k)} dm.`], pregunta: ['¿Cuánto mide el ángulo que barre?'], datos: [D.arco], valor: th, texto: `${th}°`,
        errores: [ern('GE19', th / 2, `${f(th / 2)}°`, `La circunferencia entera es 2π · ${r}, no 2π · ${2 * r}.`),
          ern('GE19', 2 * th, `${f(2 * th)}°`, `La vuelta entera mide 2π · ${r}; tomar π · ${r} como vuelta duplica el ángulo.`),
          ern('GE-LAC6', 360 - th, `${360 - th}°`, `${360 - th}° es el resto de la vuelta, el arco que no recorre.`)],
        solucion: [[`La vuelta mide 2π · ${r} = ${kp(2 * r)}.`], [`θ = ${f(k)} ÷ ${2 * r} · 360 = `, v('x', `${th}°`), '.']], _datos: { tipo: 'angulo', idea: 'arco-y-sector', nivel: 2 } };
    }
  }
  function resto(rng) {
    for (;;) {
      const th = rng.elegir([30, 40, 45, 60, 72, 90, 120]), r = rng.entero(3, 18), k = th * r * r / 360, km = r * r - k;
      if (!Number.isInteger(2 * k)) continue;
      return { enunciado: [`De una torta redonda de ${r} cm de radio se saca una tajada de ${th}°.`], pregunta: ['¿Cuánta torta queda, vista desde arriba?'], datos: [D.sec], q: 0, k: km, u: 'cm²',
        errores: [er('GE-LAC8', 0, k, 'cm²', 'Esa es la tajada que se sacó; queda el resto del círculo.'),
          er('GE-LAC8', 0, r * r, 'cm²', 'Esa es la torta entera. Falta restar la tajada.'),
          er('GE4', 0, (360 - th) * r / 180, 'cm', 'Con 2π · r sale el borde de lo que queda, un largo. Lo que queda es una región.')],
        solucion: [[`Queda un sector de 360 − ${th} = ${360 - th}°.`], [`${360 - th} ÷ 360 · π · ${r}² = `, v('x', qk(0, km, 'cm²')), '.']], _datos: { tipo: 'resto', idea: 'arco-y-sector', nivel: 3 } };
    }
  }

  // ---------- Idea 4: corona y segmento circular ----------
  function corona(rng) {
    const R = rng.entero(4, 25), r = rng.entero(2, R - 2), k = R * R - r * r;
    return { enunciado: [`Dos circunferencias con el mismo centro tienen ${R} cm y ${r} cm de radio.`], pregunta: ['¿Cuánto mide la corona entre ellas?'], datos: [D.cor], q: 0, k, u: 'cm²',
      errores: [er('GE-LAC3', 0, (R - r) ** 2, 'cm²', `Primero se eleva cada radio y después se resta: π · (${R}² − ${r}²).`),
        er('GE-LAC7', 0, R * R, 'cm²', `π · ${R}² es el círculo grande entero. Falta restarle el chico.`),
        er('GE-LAC3', 0, R * R + r * r, 'cm²', 'El círculo chico es el hueco: se resta, no se suma.')],
      solucion: [[`S = π · (${R}² − ${r}²) = π · (${R * R} − ${r * r}) = `, v('x', qk(0, k, 'cm²')), '.']], _datos: { tipo: 'corona', idea: 'segmento-y-corona', nivel: 1 } };
  }
  function ancho(rng) {
    const r = rng.entero(3, 20), a = rng.entero(1, 5), R = r + a, k = R * R - r * r;
    return { enunciado: [`Una pileta redonda de ${r} m de radio tiene alrededor una vereda de ${a} m de ancho.`], pregunta: ['¿Cuánto mide la vereda?'], datos: [D.cor], q: 0, k, u: 'm²',
      errores: [er('GE-LAC3', 0, a * a, 'm²', `π · ${a}² es un círculo de ${a} m de radio. La vereda da toda la vuelta: es la corona de ${R} m a ${r} m.`),
        er('GE-LAC7', 0, R * R, 'm²', `π · ${R}² es la pileta con su vereda. Falta restar la pileta.`),
        er('GE-LAC3', 0, R * R + r * r, 'm²', 'La pileta se resta, no se suma.')],
      solucion: [[`El radio de afuera es ${r} + ${a} = ${R}.`], [`S = π · (${R}² − ${r}²) = `, v('x', qk(0, k, 'm²')), '.']], _datos: { tipo: 'ancho', idea: 'segmento-y-corona', nivel: 1 } };
  }
  function razon(rng) {
    const [p, s] = rng.elegir([[3, 2], [4, 3], [5, 3], [5, 4], [2, 1], [3, 1], [5, 2]]), u = rng.entero(1, 6), R = p * u, r = s * u, k = R * R - r * r;
    return { enunciado: [`Los radios de dos circunferencias con el mismo centro están en la razón de ${p} a ${s} y suman ${R + r} m.`], pregunta: ['¿Cuánto mide la corona entre ellas?'], datos: [D.cor], q: 0, k, u: 'm²',
      errores: [er('GE-LAC3', 0, (R - r) ** 2, 'm²', 'Primero se eleva cada radio y después se resta.'),
        er('GE-LAC7', 0, R * R, 'm²', `π · ${R}² es el círculo grande. Falta restarle el chico.`),
        er('GE-LAC3', 0, R * R + r * r, 'm²', 'El círculo chico se resta, no se suma.')],
      solucion: [[`Cada parte mide ${R + r} ÷ ${p + s} = ${u}: los radios son ${R} y ${r}.`], [`S = π · (${R}² − ${r}²) = `, v('x', qk(0, k, 'm²')), '.']], _datos: { tipo: 'razon', idea: 'segmento-y-corona', nivel: 2 } };
  }
  function seg90(rng) {
    const r = 2 * rng.entero(2, 20), k = r * r / 4, t = r * r / 2;
    return { enunciado: [`En una circunferencia de ${r} cm de radio, una cuerda une los extremos de dos radios perpendiculares.`], pregunta: ['¿Cuánto mide el segmento circular más chico?'], datos: [D.sec, D.seg, D.tri], q: -t, k, u: 'cm²',
      errores: [er('GE-LAC8', 0, k, 'cm²', 'Ese es el sector entero. Falta restarle el triángulo de los dos radios.'),
        er('GE-LAC8', t, 0, 'cm²', 'Ese es el triángulo de los dos radios. El segmento es el sector sin él.'),
        er('GE-LAC8', -t, r * r, 'cm²', 'El triángulo se resta del sector de 90°, no del círculo entero.'),
        er('GE-LAC8', -t / 2, k / 2, 'cm²', 'Esa es la mitad del segmento. El sector es de 90°, π · r² ÷ 4, y se le quita el triángulo entero.')],
      solucion: [[`Sector: π · ${r}² ÷ 4 = ${kp(k)}. Triángulo: ${r} · ${r} ÷ 2 = ${f(t)}.`], ['Segmento: ', v('x', qk(-t, k, 'cm²')), '.']], _datos: { tipo: 'seg90', idea: 'segmento-y-corona', nivel: 2 } };
  }
  function tangente(rng) {
    const c = 2 * rng.entero(3, 25), h = c / 2;
    return { enunciado: [`En dos circunferencias con el mismo centro, una cuerda de la mayor mide ${c} m y toca a la menor en un solo punto.`], pregunta: ['¿Cuánto mide la corona?'], datos: [D.cor, D.tan, D.pit], q: 0, k: h * h, u: 'm²',
      errores: [er('GE-LAC3', 0, c * c, 'm²', `El radio menor parte la cuerda en dos mitades de ${h} m: se usa la mitad.`),
        er('GE-LAC2', 0, h, 'm²', `R² − r² es la mitad de la cuerda al cuadrado: ${h}², no ${h}.`),
        er('GE-LAC2', 0, c * c / 2, 'm²', `Se eleva la mitad de la cuerda, ${h}², no la cuerda entera dividida entre 2.`)],
      solucion: [[`El radio menor cae a escuadra en el medio de la cuerda: R² − r² = ${h}² = ${f(h * h)}.`], ['S = π · (R² − r²) = ', v('x', qk(0, h * h, 'm²')), '.']], _datos: { tipo: 'tangente', idea: 'segmento-y-corona', nivel: 3 } };
  }

  // ---------- Idea 5: regiones con varias piezas ----------
  const TRIOS = []; for (const th of [60, 90, 120, 135, 150]) for (let r = 2; r <= 12; r++) for (let R = r + 2; R <= 20; R++) if (exacto(th * (R * R - r * r) / 360) && exacto(th * R * R / 360)) TRIOS.push([th, r, R]);
  function trapecio(rng) {
    const [th, r, R] = rng.elegir(TRIOS), k = th * (R * R - r * r) / 360;
    return { enunciado: [`Un trapecio circular de ${th}° está entre dos arcos con el mismo centro, de ${R} cm y ${r} cm de radio.`], pregunta: ['¿Cuánto mide su área?'], datos: [D.trap], q: 0, k, u: 'cm²',
      errores: [er('GE-LAC3', 0, th * (R - r) ** 2 / 360, 'cm²', 'Primero se eleva cada radio y después se resta; no se eleva la diferencia.'),
        er('GE-LAC8', 0, th * R * R / 360, 'cm²', 'Ese es el sector grande entero. Falta quitarle el sector chico.'),
        er('GE-LAC8', 0, R * R - r * r, 'cm²', `Esa es la corona entera. El trapecio toma solo ${th} de 360.`)],
      solucion: [[`S = ${th} ÷ 360 · π · (${R}² − ${r}²) = `, v('x', qk(0, k, 'cm²')), '.']], _datos: { tipo: 'trapecio', idea: 'trapecio-circular-y-lunulas', nivel: 1 } };
  }
  function cuadCirc(rng) {
    const a = 2 * rng.entero(2, 20), h = a / 2, k = h * h;
    return { enunciado: [`Un círculo toca los cuatro lados de un cuadrado de ${a} cm de lado.`], pregunta: ['¿Cuánto mide la parte del cuadrado que queda fuera del círculo?'], datos: [D.cua, D.S], q: a * a, k: -k, u: 'cm²',
      errores: [er('GE-LAC8', 0, k, 'cm²', 'Ese es el círculo. Piden lo que queda del cuadrado sin él.'),
        er('GE-LAC2', a * a, -h, 'cm²', `El área del círculo lleva el radio al cuadrado: π · ${h}², no π · ${h}.`),
        er('GE-LAC8', a * a / 4, -k / 4, 'cm²', 'Esa es una sola de las cuatro esquinas. Lo que queda fuera del círculo son las cuatro.'),
        er('GE4', 4 * a, -2 * h, 'cm²', `${4 * a} − ${kp(2 * h)} resta dos bordes, el del cuadrado y el del círculo. Se restan las áreas.`)],
      solucion: [[`El radio es la mitad del lado: ${h}. Círculo: π · ${h}² = ${kp(k)}.`], [`${a}² − ${kp(k)} = `, v('x', qk(a * a, -k, 'cm²')), '.']], _datos: { tipo: 'cuadCirc', idea: 'trapecio-circular-y-lunulas', nivel: 1 } };
  }
  function esquina(rng) {
    const a = 2 * rng.entero(2, 15), k = a * a / 4;
    return { enunciado: [`En un cuadrado de ${a} cm de lado se traza un cuarto de círculo con centro en una esquina y radio igual al lado.`], pregunta: ['¿Cuánto mide la parte del cuadrado fuera del cuarto de círculo?'], datos: [D.cua, D.sec], q: a * a, k: -k, u: 'cm²',
      errores: [er('GE-LAC8', 0, k, 'cm²', 'Ese es el cuarto de círculo. Piden lo que queda del cuadrado sin él.'),
        er('GE-LAC2', a * a, -a * a / 16, 'cm²', 'El radio del cuarto de círculo es el lado entero, no su mitad.'),
        er('GE-LAC2', a * a, -a / 4, 'cm²', `El cuarto de círculo lleva el radio al cuadrado: π · ${a}² ÷ 4.`),
        er('GE-LAC8', a * a / 2, -k / 2, 'cm²', 'Esa es solo la mitad de la región, la de un lado de la diagonal.')],
      solucion: [[`Cuarto de círculo: π · ${a}² ÷ 4 = ${kp(k)}.`], [`${a}² − ${kp(k)} = `, v('x', qk(a * a, -k, 'cm²')), '.']], _datos: { tipo: 'esquina', idea: 'trapecio-circular-y-lunulas', nivel: 2 } };
  }
  function hoja(rng) {
    const a = 2 * rng.entero(1, 12), k = a * a / 2;
    return { enunciado: [`En un cuadrado de ${a} cm de lado se trazan dos cuartos de círculo de radio ${a} cm, con centro en dos esquinas opuestas.`], pregunta: ['¿Cuánto mide la hoja donde se cruzan?'], datos: [D.cua, D.sec], q: -a * a, k, u: 'cm²',
      errores: [er('GE-LAC8', 0, k, 'cm²', 'Esos son los dos cuartos juntos: cubren el cuadrado con la hoja dos veces. Falta restar el cuadrado.'),
        er('GE-LAC8', a * a, -k / 2, 'cm²', 'Esa es una de las dos esquinas fuera de la hoja.'),
        er('GE-LAC8', -a * a / 2, k / 2, 'cm²', 'Eso es media hoja, la parte de un lado de la diagonal.'),
        er('GE-LAC8', 0, k / 2, 'cm²', 'Ese es un cuarto de círculo. La hoja es la parte donde los dos cuartos se cruzan.'),
        er('GE-LAC8', -a * a / 2, k, 'cm²', 'Los dos cuartos cubren el cuadrado entero y la hoja dos veces: se resta el cuadrado entero, no la mitad.')],
      solucion: [[`Los dos cuartos: 2 · π · ${a}² ÷ 4 = ${kp(k)}.`], [`Menos el cuadrado: ${kp(k)} − ${f(a * a)} = `, v('x', qk(-a * a, k, 'cm²')), '.']], _datos: { tipo: 'hoja', idea: 'trapecio-circular-y-lunulas', nivel: 2 } };
  }
  function lunulas(rng) {
    const [a, b] = rng.elegir([[6, 8], [12, 16], [10, 24], [18, 24], [16, 30], [24, 32], [14, 48], [20, 48], [30, 40]]), c = Math.hypot(a, b), t = a * b / 2, g = c * c / 8;
    return { enunciado: [`Un triángulo rectángulo tiene catetos de ${a} cm y ${b} cm. Sobre cada cateto va una semicircunferencia hacia afuera, y sobre la hipotenusa, otra que pasa por el vértice recto.`], pregunta: ['¿Cuánto miden las dos lúnulas juntas?'], datos: [D.lun, D.pit, D.S, D.tri], q: t, k: 0, u: 'cm²',
      errores: [er('GE-LAC5', 0, g, 'cm²', 'Eso miden los dos semicírculos chicos. Las lúnulas son la parte de ellos fuera del grande.'),
        er('GE-LAC5', -t, g, 'cm²', 'Esa resta da los dos pedazos bajo el semicírculo grande, fuera del triángulo.'),
        // Una opción sin π además de la correcta (auditoría del 3 dic: la correcta era la única sin π).
        er('GE-LAC5', t / 2, 0, 'cm²', `${f(t / 2)} es la mitad del triángulo: piden las dos lúnulas juntas, que valen el triángulo entero.`)],
      solucion: [[`La hipotenusa mide ${f(c)}; los semicírculos chicos suman π · (${a}² + ${b}²) ÷ 8 = ${kp(g)}, igual que el grande.`], [`Lúnulas = triángulo = ${a} · ${b} ÷ 2 = `, v('x', qk(t, 0, 'cm²')), '.']], _datos: { tipo: 'lunulas', idea: 'trapecio-circular-y-lunulas', nivel: 3 } };
  }

  const TIPOS = { borde, avance, radioL, contorno, area, diam, veces, desdeL, mantel, arco, sector, perim, angulo, resto, corona, ancho, razon, seg90, tangente, trapecio, cuadCirc, esquina, hoja, lunulas };
  const IDEAS = {
    pi: ['borde', 'avance', 'radioL', 'contorno'],
    'area-del-circulo': ['area', 'diam', 'veces', 'desdeL', 'mantel'],
    'arco-y-sector': ['arco', 'sector', 'perim', 'angulo', 'resto'],
    'segmento-y-corona': ['corona', 'ancho', 'razon', 'seg90', 'tangente'],
    'trapecio-circular-y-lunulas': ['trapecio', 'cuadCirc', 'esquina', 'hoja', 'lunulas'],
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cinco ideas.
  const PAPEL = { 'papel-1': 'borde', 'papel-2': 'area', 'papel-3': 'sector', 'papel-4': 'ancho', 'papel-5': 'trapecio', 'papel-6': 'contorno', 'papel-7': 'tangente', 'papel-8': 'hoja' };

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng);
      const correcta = pr.valor !== undefined ? pr.valor : pr.q + pr.k * PI, textoC = pr.texto || qk(pr.q, pr.k, pr.u);
      // El texto de cada valor: el de la correcta y el que trae cada error (un número con π no se escribe desde el decimal).
      const textos = new Map([[correcta.toFixed(9), textoC]]);
      const errores = rng.barajar(pr.errores).filter(e => Number.isFinite(e.valor) && e.valor > 0 && Math.abs(e.valor - correcta) >= 0.02 * correcta && P.enEscala(e.valor, correcta, e.id) && e.texto && !/\d,\d{3,}/.test(e.texto));
      for (const e of errores) if (!textos.has(e.valor.toFixed(9))) textos.set(e.valor.toFixed(9), e.texto);
      const alternativas = P.armar({ correcta, errores, rng, texto: x => textos.get(x.toFixed(9)) });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: correcta, unidad: '' }, _datos: Object.assign({ valor: correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Longitud de la circunferencia y áreas circulares', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
