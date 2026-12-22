/*
 * Teoría de «Ruedas, poleas y engranajes» (razonamiento-matematico.ruedas-poleas-engranajes).
 * Fuente: docs/teoria/matriz/razonamiento-matematico.json (unidad 12); historia: mecanismo de Anticitera (Freeth y otros, 2006).
 * Precisión: en contacto o con faja coinciden las rapideces del borde; en un mismo eje coinciden las vueltas.
 * Colores (regla 4): rueda A naranja (c-o), rueda B turquesa (c-i), rueda C verde (c-d), la faja rojo (c-h).
 * Compañero: Faro (zorro). Códigos: RM5, RME26, RME27, RME28, RME180 (existentes); RMT-RUE-* nuevos (hipótesis);
 * RME180, faja abierta leída como invertida, sube a parcial el 1 dic 2026 (ficha BM12).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: saber qué comparten dos ruedas según cómo se unen: dientes que pasan, borde de la faja o el eje.
 *   Persona y condiciones: postulante de 3.º a 5.º, celular de gama baja, sin conexión.
 *   Resultado observable: calcula vueltas y sentidos en engranajes, fajas y ejes comunes, también en cadenas de ruedas.
 *   Orden de atención: 1.º las ruedas con su flecha de giro · 2.º la lectura de vueltas · acción principal fija.
 *   Estados: juego sin tocar · casos probados · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿la rueda grande da más vueltas o menos?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // nucleo/engranajes3d.js calcula los mecanismos de la mesa 3D «El taller de ruedas» (Mesa 3.0, 17 dic).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/engranajes3d.js'))
    : fabrica(root.Kit, root.Engranajes3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, G3) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const zA = { sub: [{ v: 'c-o', t: 'z' }, 'A'] }, zB = { sub: [{ v: 'c-i', t: 'z' }, 'B'] }, nA = { sub: [{ v: 'c-o', t: 'n' }, 'A'] }, nB = { sub: [{ v: 'c-i', t: 'n' }, 'B'] };
  const rA = { sub: [{ v: 'c-o', t: 'r' }, 'A'] }, rB = { sub: [{ v: 'c-i', t: 'r' }, 'B'] };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  function opcionesTexto(correcta, distractores) {
    const vistos = new Set([correcta]);
    const ops = [{ id: 'c', texto: correcta, correcta: true }];
    for (const x of distractores) { if (!x.texto || vistos.has(x.texto) || ops.length >= 4) continue; vistos.add(x.texto); ops.push(x); }
    return ops;
  }
  const nC = { sub: [{ v: 'c-d', t: 'n' }, 'C'] };
  // Gesto directo (docs/teoria.md §4b): las manijas van arriba de cada rueda (el centro no se mueve en vertical), en el
  // lienzo de rm-plano; el radio se lee como la distancia del dedo al eje de la rueda.
  const PLANO = () => Kit.piezas['rm-plano'];
  const enPx = (datos, ux, uy) => { const g = PLANO().geometria(datos); return { x: g.X(ux), y: g.Y(uy) }; };
  const aU = (datos, pt) => { const g = PLANO().geometria(datos); return { x: (pt.x - g.X(0)) / g.k, y: (pt.y - g.Y(0)) / g.k }; };
  const manijaRueda = (id, etiqueta, color, hacer, i, ctl, aValor) => ({ id, etiqueta, color,
    donde: val => { const d = hacer(val), c = d.circulos[i]; return enPx(d, c.x, c.y - c.r); },
    mover: (pt, val) => { const d = hacer(val), c = d.circulos[i]; return { [ctl]: aValor(c.y - aU(d, pt).y, val) }; } });
  const v = x => `${f(x, 2)} ${Math.abs(x - 1) < 1e-9 ? 'vuelta' : 'vueltas'}`;
  const sentido = s => (s > 0 ? 'horario' : 'antihorario');

  // ---------- Idea 1: engranajes en contacto ----------
  // Cambia: los dientes de B · Permanece: A con 20 dientes y 6 vueltas · Progresa: las vueltas de B · Se reserva: la
  // cadena de tres engranajes · Debe verse: pasan los mismos dientes por el punto de contacto; el sentido se invierte.
  const K = 20;   // dientes por unidad de radio
  function engranajes(lista, extra = {}) {
    // lista: [{ z, n, color, nombre }], en contacto de izquierda a derecha, centrados.
    const rs = lista.map(g => g.z / (extra.K || K)), gap = 0.22;
    const ancho = rs.reduce((m, r, i) => m + 2 * r + (i ? gap : 0), 0);
    let x = 5 - ancho / 2;
    const circulos = lista.map((g, i) => {
      const r = rs[i]; x += r;
      const c = { x, y: 2.6, r, dientes: g.z, color: g.color, giro: i % 2 ? -1 : 1, rotulo: g.nombre, en: [x, 2.6 + 0.15] };
      x += r + gap; return c;
    });
    return {
      ancho: 10, alto: 6.2, circulos,
      textos: lista.map((g, i) => ({ x: circulos[i].x, y: extra.escalonado ? 4.75 + 0.65 * i : i % 2 ? 6.05 : 5.3, t: `${g.z} d · ${g.n === null ? '?' : f(g.n, 2)} v`, color: g.color })),
      pie: extra.pie,
    };
  }
  // En el juego, escala más grande (13 dientes por unidad): B de 10 dientes se puede agarrar.
  const dosEngranajes = val => engranajes([{ z: 20, n: 6, color: 'o', nombre: 'A' }, { z: val.z, n: 120 / val.z, color: 'i', nombre: 'B' }], { K: 13 });
  const contacto = {
    id: 'engranajes',
    titulo: 'Engranajes: pasan los mismos dientes',
    temas: ['Engranajes en contacto', 'Número de vueltas'],
    pieza: 'rm-plano',
    juega: {
      consigna: 'El engranaje A tiene 20 dientes y da 6 vueltas. Cambia los dientes de B y mira cuántas vueltas da y hacia dónde.',
      voz: 'Por el punto de contacto pasan los mismos dientes de A que de B.',
      controles: [{ id: 'z', etiqueta: 'Dientes de B', min: 10, max: 40, paso: 10, inicio: 10, decimales: 0, color: 'c-i' }],
      dibujo: val => ({ datos: dosEngranajes(val), estado: {} }),
      lectura: val => [nB, ` = 20 · 6 / ${val.z} = ${f(120 / val.z, 2)} vueltas, al revés`],
      minimo: 3,
      // Agranda B desde su borde de arriba: más dientes, menos vueltas.
      arrastres: [manijaRueda('borde-b', 'tamaño del engranaje B', 'c-i', dosEngranajes, 1, 'z', r => r * 13)],
    },
    predice: {
      pregunta: 'Tres engranajes en fila: A (20 dientes) da 6 vueltas en sentido horario, B tiene 10 dientes y C tiene 40. ¿Cuántas vueltas da C y hacia dónde?',
      opciones: [
        { id: 'c', texto: '3 vueltas, en sentido horario', correcta: true },
        { id: 'contrario', texto: '3 vueltas, en sentido antihorario', error: 'RME26', siFuera: 'B invierte el giro y C lo vuelve a invertir: C gira como A.' },
        { id: 'b', texto: '12 vueltas, en sentido horario', error: 'RM5', siFuera: '12 son las vueltas de B. C tiene más dientes que A: da menos vueltas.' },
        { id: 'mas', texto: '24 vueltas, en sentido horario', error: 'RM5', siFuera: 'Más dientes no da más vueltas: los dientes y las vueltas se compensan.' },
      ],
      dibujo: { datos: engranajes([{ z: 20, n: 6, color: 'o', nombre: 'A' }, { z: 10, n: null, color: 'i', nombre: 'B' }, { z: 40, n: null, color: 'd', nombre: 'C' }]), estado: {} },
      revelar: { datos: engranajes([{ z: 20, n: 6, color: 'o', nombre: 'A' }, { z: 10, n: 12, color: 'i', nombre: 'B' }, { z: 40, n: 3, color: 'd', nombre: 'C' }], { pie: 'Pasan 120 dientes por cada contacto' }), estado: {} },
      coincide: 'Coincide: por cada contacto pasan 120 dientes; C, con 40, da 3 vueltas y gira como A.',
    },
    mira: {
      datos: engranajes([{ z: 20, n: 6, color: 'o', nombre: 'A' }, { z: 10, n: 12, color: 'i', nombre: 'B' }, { z: 40, n: 3, color: 'd', nombre: 'C' }]),
      pasos: [
        { estado: { corte: 0 }, texto: 'A da 6 vueltas de 20 dientes: por el punto de contacto pasan 120.', ecuacion: [zA, ' · ', nA, ' = 20 · 6 = 120'] },
        { estado: { corte: 0 }, texto: 'B recibe los mismos 120 dientes: 12 vueltas, al revés.', ecuacion: [nB, ' = 120 / 10 = 12'] },
        { estado: { corte: 0 }, texto: 'C recibe 120 dientes de B: 3 vueltas, otra vez al revés.', ecuacion: ['120 / 40 = 3'] },
      ],
    },
    regla: {
      texto: 'En dos engranajes en contacto pasan los mismos dientes: dientes por vueltas es igual en ambos. Son inversamente proporcionales. Cada contacto invierte el sentido de giro.',
      ecuacion: [{ llave: [zA, ' · ', nA], nota: 'dientes que pasan', color: 'c-o' }, ' = ', { llave: [zB, ' · ', nB], nota: 'los mismos', color: 'c-i' }],
      condicion: 'los dientes encajan sin resbalar y los engranajes se tocan por fuera; en contacto interior no se invierte el sentido.',
    },
    ahoraTu: {
      pieza: 'rm-plano',
      voz: 'Calcula los dientes que pasan por cada contacto.',
      generar(s) {
        const r = azar(s), za = r.elegir([12, 15, 20, 24, 30]), na = r.ent(2, 8), zb = r.elegir([10, 12, 15, 20, 30, 40]), zc = r.elegir([10, 15, 20, 24, 40, 60]);
        const tres = s % 2 === 1, D = za * na, nc = tres ? D / zc : D / zb, sig = tres ? 1 : -1;
        const nombre = tres ? 'C' : 'B';
        const bien = `${v(nc)}, ${sentido(sig)}`;
        return {
          pregunta: tres
            ? `Tres engranajes en fila: A (${za} dientes) da ${na} vueltas en sentido horario, B tiene ${zb} y C tiene ${zc} dientes. ¿Cuántas vueltas da C y hacia dónde?`
            : `Un engranaje A de ${za} dientes da ${na} vueltas en sentido horario y mueve a B, de ${zb} dientes. ¿Cuántas vueltas da B y hacia dónde?`,
          dibujo: { datos: engranajes(tres ? [{ z: za, n: na, color: 'o', nombre: 'A' }, { z: zb, n: null, color: 'i', nombre: 'B' }, { z: zc, n: null, color: 'd', nombre: 'C' }] : [{ z: za, n: na, color: 'o', nombre: 'A' }, { z: zb, n: null, color: 'i', nombre: 'B' }]), estado: {} },
          opciones: opcionesTexto(bien, [
            { id: 'sent', texto: `${v(nc)}, ${sentido(-sig)}`, error: 'RME26', siFuera: 'Cada contacto invierte el sentido; cuenta los contactos.' },
            { id: 'directa', texto: `${v(na * (tres ? zc : zb) / za)}, ${sentido(sig)}`, error: 'RM5', siFuera: 'Más dientes, menos vueltas: la relación es inversa.' },
            { id: 'igual', texto: `${v(na)}, ${sentido(sig)}`, error: 'RMT-RUE-1', siFuera: 'Dientes distintos no dan las mismas vueltas.' },
          ]),
          solucion: { texto: `Pasan ${za} · ${na} = ${D} dientes por cada contacto.`, ecuacion: [`${nombre}: ${D} / ${tres ? zc : zb} = ${f(nc, 2)} vueltas`] },
        };
      },
    },
  };

  // ---------- Idea 2: ruedas unidas por una faja ----------
  // Cambia: el radio de B y el tipo de faja · Permanece: A de radio 3 cm con 4 vueltas · Progresa: las vueltas de B ·
  // Se reserva: la faja cruzada, que invierte · Debe verse: la faja lleva el mismo largo de borde en las dos ruedas.
  function faja(ra, rb, cruzada, extra = {}) {
    const k = extra.escala || 2.1 / Math.max(ra, rb), xa = 2.6, xb = 7.4, y = 2.6, RA = ra * k, RB = rb * k;
    const lineas = cruzada
      ? [{ de: [xa, y - RA], a: [xb, y + RB], color: 'h', grosor: 'variable' }, { de: [xa, y + RA], a: [xb, y - RB], color: 'h', grosor: 'variable' }]
      : [{ de: [xa, y - RA], a: [xb, y - RB], color: 'h', grosor: 'variable' }, { de: [xa, y + RA], a: [xb, y + RB], color: 'h', grosor: 'variable' }];
    return {
      ancho: 10, alto: 6.2, k,
      circulos: [{ x: xa, y, r: RA, color: 'o', giro: 1, rotulo: 'A', en: [xa, y + 0.15] }, { x: xb, y, r: RB, color: 'i', giro: cruzada ? -1 : 1, rotulo: 'B', en: [xb, y + 0.15] }],
      lineas,
      textos: [{ x: xa, y: 5.25, t: `r = ${f(ra)} cm`, color: 'o' }, { x: xb, y: 5.25, t: `r = ${f(rb)} cm`, color: 'i' }],
      pie: extra.pie,
    };
  }
  const fajaJuego = val => faja(3, val.rb, val.c === 'cruzada', { escala: 0.35 });
  const fajas = {
    id: 'faja',
    titulo: 'La faja lleva el mismo borde',
    temas: ['Ruedas unidas por faja', 'Número de vueltas'],
    pieza: 'rm-plano',
    juega: {
      consigna: 'A, de 3 cm de radio, da 4 vueltas y mueve a B con una faja. Cambia el radio de B y la faja.',
      voz: 'Mira también hacia dónde gira B con la faja cruzada.',
      controles: [
        { id: 'rb', etiqueta: 'Radio de B', min: 2, max: 6, paso: 1, inicio: 6, unidad: 'cm', decimales: 0, color: 'c-i' },
        { id: 'c', etiqueta: 'Faja', opciones: [{ valor: 'abierta', texto: 'Abierta' }, { valor: 'cruzada', texto: 'Cruzada' }] },
      ],
      dibujo: val => ({ datos: fajaJuego(val), estado: {} }),
      lectura: val => [nB, ` = 3 · 4 / ${val.rb} = ${f(12 / val.rb, 2)} v, ${val.c === 'cruzada' ? 'al revés' : 'igual que A'}`],
      minimo: 3,
      // Agranda o achica B desde su borde de arriba (a escala fija, para que A no cambie de tamaño).
      arrastres: [manijaRueda('borde-b', 'radio de la rueda B', 'c-i', fajaJuego, 1, 'rb', r => r / 0.35)],
    },
    predice: {
      pregunta: 'Dos ruedas unidas por una faja abierta: A tiene 10 cm de radio y B, 4 cm. A da 2 vueltas. ¿Cuántas vueltas da B?',
      opciones: [
        { id: 'igual', texto: '2 vueltas', error: 'RME28', siFuera: 'Iguales serían con el mismo radio. La faja iguala el largo de borde, no las vueltas.' },
        { id: 'menos', texto: '0,8 vueltas', error: 'RM5', siFuera: 'La rueda chica tiene que girar más para enrollar el mismo largo.' },
        { id: 'c', texto: '5 vueltas', correcta: true },
      ],
      dibujo: { datos: faja(10, 4, false), estado: {} },
      revelar: { datos: faja(10, 4, false, { pie: 'La faja avanza 40π cm en cada rueda' }), estado: {} },
      coincide: 'Coincide: la faja avanza 40π cm; en B, con borde de 8π cm, eso son 5 vueltas.',
    },
    mira: {
      datos: faja(10, 4, false),
      pasos: [
        { estado: { corte: 0 }, texto: 'En 2 vueltas, el borde de A avanza 2 · 2π · 10 cm.', ecuacion: ['largo = 40π cm'] },
        { estado: { corte: 0 }, texto: 'La faja lleva ese mismo largo al borde de B.', ecuacion: [rA, ' · ', nA, ' = ', rB, ' · ', nB] },
        { estado: { corte: 0 }, texto: 'B, de 4 cm, necesita 5 vueltas.', ecuacion: [nB, ' = 10 · 2 / 4 = 5'] },
      ],
    },
    regla: {
      texto: 'Con una faja, los bordes de las dos ruedas avanzan el mismo largo: radio por vueltas es igual. La faja abierta conserva el sentido; la cruzada lo invierte.',
      ecuacion: [{ llave: [rA, ' · ', nA], nota: 'borde que avanza', color: 'c-o' }, ' = ', { llave: [rB, ' · ', nB], nota: 'el mismo', color: 'c-i' }],
      condicion: 'la faja no resbala ni se estira; con dientes, se usa el número de dientes en lugar del radio.',
    },
    ahoraTu: {
      pieza: 'rm-plano',
      voz: 'Iguala los largos de borde.',
      generar(s) {
        const r = azar(s), ra = r.ent(2, 9), rb = r.elegir([2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== ra)), na = r.ent(2, 9), cruz = s % 3 === 2;
        const nb = ra * na / rb, bien = `${v(nb)}, ${cruz ? 'en sentido contrario' : 'en el mismo sentido'}`;
        return {
          pregunta: `Dos ruedas unidas por una faja ${cruz ? 'cruzada' : 'abierta'}: A tiene ${ra} cm de radio y da ${na} vueltas; B tiene ${rb} cm. ¿Cuántas vueltas da B y hacia dónde?`,
          dibujo: { datos: faja(ra, rb, cruz), estado: {} },
          opciones: opcionesTexto(bien, [
            // Errores reales (1 dic, mesa er-rehacer): RME180 · BM12 (Hegarty y Sims, 1994), solo con la faja abierta; con la
            // cruzada sigue RME26 (hipótesis), porque la ficha no se extiende a fajas cruzadas.
            { id: 'sent', texto: `${v(nb)}, ${cruz ? 'en el mismo sentido' : 'en sentido contrario'}`, error: cruz ? 'RME26' : 'RME180',
              siFuera: cruz ? 'La faja cruzada invierte el giro.' : 'Las vueltas están bien, pero la faja abierta lleva hacia el mismo lado el borde de arriba de las dos ruedas: giran en el mismo sentido.' },
            { id: 'inv', texto: `${v(rb * na / ra)}, ${cruz ? 'en sentido contrario' : 'en el mismo sentido'}`, error: 'RM5', siFuera: 'La rueda chica gira más; la proporción es inversa.' },
            { id: 'igual', texto: `${v(na)}, ${cruz ? 'en sentido contrario' : 'en el mismo sentido'}`, error: 'RME28', siFuera: 'La faja iguala el largo de borde, no las vueltas.' },
          ]),
          solucion: { texto: 'El largo de borde es el mismo en las dos ruedas.', ecuacion: [nB, ` = ${ra} · ${na} / ${rb} = ${f(nb, 2)}`] },
        };
      },
    },
  };

  // ---------- Idea 3: ruedas en un mismo eje ----------
  // Cambia: el radio de la rueda pegada a B · Permanece: A, B y la faja · Progresa: el largo que avanza el borde de C ·
  // Se reserva: un sistema de tres ruedas · Debe verse: en el mismo eje se comparten vueltas, no largos de borde.
  function sistema(rc, extra = {}) {
    const d = faja(3, 6, false, { escala: 0.35 });
    d.circulos.push({ x: 7.4, y: 2.6, r: rc * d.k, color: 'd', relleno: 0.25, rotulo: 'C', en: [7.4 - rc * d.k - 0.3, 2.6 + 0.15] });
    d.circulos[1].rotulo = 'B'; d.circulos[1].en = [7.4 + 1.5, 2.6 - 1.5];
    d.textos.push({ x: 7.4, y: 5.95, t: `C: ${f(rc)} cm, eje de B`, color: 'd' });
    d.pie = extra.pie;
    return d;
  }
  const eje = {
    id: 'mismo-eje',
    titulo: 'En un mismo eje, mismas vueltas',
    temas: ['Ruedas en un mismo eje', 'Número de vueltas'],
    pieza: 'rm-plano',
    juega: {
      consigna: 'A (3 cm) da 4 vueltas y mueve con faja a B (6 cm). C gira pegada a B, en su eje. Cambia C.',
      voz: 'C y B giran juntas: compara sus vueltas y sus bordes.',
      controles: [{ id: 'rc', etiqueta: 'Radio de C', min: 1, max: 5, paso: 1, inicio: 1, unidad: 'cm', decimales: 0, color: 'c-d' }],
      dibujo: val => ({ datos: sistema(val.rc), estado: {} }),
      lectura: val => [`B y C: 2 vueltas`, '   ·   ', `borde de C: ${f(2 * 2 * val.rc)}π cm`],
      minimo: 3,
      // Agranda C desde su borde de arriba: B no cambia, las vueltas tampoco; solo el borde de C.
      arrastres: [manijaRueda('borde-c', 'radio de la rueda C', 'c-d', val => sistema(val.rc), 2, 'rc', r => r / 0.35)],
    },
    predice: {
      pregunta: 'En ese sistema, C tiene 5 cm de radio y una cuerda enrollada en su borde. ¿Cuántos centímetros de cuerda enrolla mientras A da 4 vueltas?',
      opciones: [
        { id: 'a', texto: '24π cm', error: 'RME27', siFuera: '24π es lo que avanza el borde de A y de B. C comparte vueltas con B, no borde.' },
        { id: 'c', texto: '20π cm', correcta: true },
        { id: 'cuatro', texto: '40π cm', error: 'RMT-RUE-2', siFuera: '40π usa las 4 vueltas de A; C da las mismas vueltas que B.' },
      ],
      dibujo: { datos: sistema(5), estado: {} },
      revelar: { datos: sistema(5, { pie: 'C: 2 vueltas · 2π · 5 = 20π cm' }), estado: {} },
      coincide: 'Coincide: B da 2 vueltas, C también, y su borde de 10π cm avanza dos veces.',
    },
    mira: {
      datos: sistema(5),
      pasos: [
        { estado: { corte: 0 }, texto: 'Faja: 3 · 4 = 6 · nB, así que B da 2 vueltas.', ecuacion: [nB, ' = 2'] },
        { estado: { corte: 0 }, texto: 'C está en el mismo eje: también da 2 vueltas.', ecuacion: [nC, ' = ', nB, ' = 2'] },
        { estado: { corte: 0 }, texto: 'Su borde avanza 2 vueltas de 2π · 5 cm.', ecuacion: ['2 · 2π · 5 = 20π cm'] },
      ],
    },
    regla: {
      texto: 'Las ruedas fijas en un mismo eje dan las mismas vueltas. El largo que avanza el borde de cada una depende de su radio.',
      ecuacion: ['mismo eje: ', nB, ' = ', nC, '   ·   ', 'largo = ', { llave: ['2π · r'], nota: 'una vuelta', color: 'c-d' }, ' · n'],
      condicion: 'las ruedas están pegadas al eje y giran juntas; si una gira suelta sobre el eje, no se aplica.',
    },
    ahoraTu: {
      voz: 'Separa lo que pasa por la faja de lo que pasa por el eje.',
      generar(s) {
        const r = azar(s), ra = r.ent(2, 5), kk = r.ent(2, 3), rb = ra * kk, nb = r.ent(1, 4), nA_ = nb * kk, rc = r.ent(1, 9);
        const largo = 2 * rc * nb;
        return {
          pregunta: `A (${ra} cm) da ${nA_} vueltas y mueve con faja a B (${rb} cm). C, de ${rc} cm, está en el mismo eje que B. ¿Cuánto avanza el borde de C?`,
          opciones: opcionesTexto(`${f(largo)}π cm`, [
            { id: 'a', texto: `${f(2 * ra * nA_)}π cm`, error: 'RME27', siFuera: 'Ese es el borde de A y de B; C comparte vueltas con B, no borde.' },
            { id: 'na', texto: `${f(2 * rc * nA_)}π cm`, error: 'RMT-RUE-2', siFuera: 'C no da las vueltas de A, sino las de B.' },
            { id: 'radio', texto: `${f(rc * nb)}π cm`, error: 'RMT-RUE-3', siFuera: 'Una vuelta avanza 2πr, no πr.' },
          ]),
          solucion: { texto: `B da ${ra} · ${nA_} / ${rb} = ${f(nb, 2)} vueltas, y C también.`, ecuacion: [`2π · ${rc} · ${f(nb, 2)} = ${f(largo)}π cm`] },
        };
      },
    },
  };
  
  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 1: tren de tres engranajes con los tres tamaños libres: el del medio cambia sus vueltas, pero no las de C.
  const KL = 22;
  // Dientes que pasan por cada contacto y vueltas de B y de C: los usan el dibujo, la lectura y los retos.
  const pasan = val => val.za * 6, vueltasB = val => pasan(val) / val.zb, vueltasC = val => pasan(val) / val.zc;
  const tren = val => {
    const D = pasan(val);
    return engranajes([{ z: val.za, n: 6, color: 'o', nombre: 'A' }, { z: val.zb, n: vueltasB(val), color: 'i', nombre: 'B' }, { z: val.zc, n: vueltasC(val), color: 'd', nombre: 'C' }], { K: KL, escalonado: true, pie: `Pasan ${D} dientes por cada contacto` });
  };
  // Todos los casos de una mesa (para buscar el extremo con el mismo motor, no con un número escrito a mano).
  const todos = ctr => ctr.reduce((casos, c) => casos.flatMap(x => (c.opciones ? c.opciones.map(o => o.valor)
    : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso)).map(y => Object.assign({}, x, { [c.id]: y }))), [{}]);
  const mesaTren = {
    id: 'tren-de-engranajes', titulo: 'Tren de tres engranajes', pieza: 'rm-plano',
    consigna: 'A da 6 vueltas. Agranda o achica cada engranaje desde arriba. Mira qué cambia en C cuando solo tocas B.',
    controles: [
      { id: 'za', etiqueta: 'Dientes de A', min: 10, max: 35, paso: 5, inicio: 20, decimales: 0, color: 'c-o' },
      { id: 'zb', etiqueta: 'Dientes de B', min: 10, max: 35, paso: 5, inicio: 10, decimales: 0, color: 'c-i' },
      { id: 'zc', etiqueta: 'Dientes de C', min: 10, max: 35, paso: 5, inicio: 30, decimales: 0, color: 'c-d' },
    ],
    dibujo: val => ({ datos: tren(val), estado: {} }),
    lectura: val => [nB, ` = ${f(vueltasB(val), 2)}`, '   ·   ', nC, ` = ${f(vueltasC(val), 2)}, igual que A`],
    invitaciones: [
      { texto: 'Haz que C dé exactamente 9 vueltas.',
        logrado: val => Math.abs(vueltasC(val) - 9) < 1e-9,
        bien: 'Nueve vueltas: C tiene dos tercios de los dientes de A.' },
      { texto: 'Guarda dos casos que solo cambien B y compara las vueltas de C.',
        logrado: (val, guardados) => guardados.some((a, i) => guardados.some((b, j) => j > i && a.za === b.za && a.zc === b.zc
          && a.zb !== b.zb && Math.abs(vueltasC(a) - vueltasC(b)) < 1e-9)),
        bien: 'B cambió sus vueltas y C no: el engranaje del medio no decide.' },
      { texto: 'Busca el caso en que B dé más vueltas.',
        logrado: val => Math.abs(vueltasB(val) - MAX_B) < 1e-9,
        bien: 'A grande y B chico: cada vuelta de A le pasa muchos dientes.' },
      { texto: 'Haz que A y C den las mismas vueltas, con B de otro tamaño.',
        logrado: val => Math.abs(vueltasC(val) - 6) < 1e-9 && val.zb !== val.za,
        bien: 'Mismos dientes, mismas vueltas. Y C gira como A: hubo dos contactos.' },
    ],
    arrastres: [['a', 'za', 'c-o', 0], ['b', 'zb', 'c-i', 1], ['c', 'zc', 'c-d', 2]].map(([id, ctl, color, i]) =>
      manijaRueda('borde-' + id, `tamaño del engranaje ${id.toUpperCase()}`, color, tren, i, ctl, r => r * KL)),
  };
  // Mesa 2: faja libre: los dos radios, las vueltas de A y el tipo de faja.
  const EF = 0.3;
  const fajaLibre = val => faja(val.ra, val.rb, val.c === 'cruzada', { escala: EF });
  // Vueltas de B con faja: el mismo largo de borde, radio por vueltas igual en las dos.
  const vueltasFaja = val => val.ra * val.na / val.rb;
  const mesaFaja = {
    id: 'faja-libre', titulo: 'Faja a tu gusto', pieza: 'rm-plano',
    consigna: 'Dos poleas con faja: cambia los radios desde arriba, las vueltas de A y la faja. Busca dos que den las mismas vueltas.',
    controles: [
      { id: 'ra', etiqueta: 'Radio de A', min: 1, max: 7, paso: 1, inicio: 6, unidad: 'cm', decimales: 0, color: 'c-o' },
      { id: 'rb', etiqueta: 'Radio de B', min: 1, max: 7, paso: 1, inicio: 2, unidad: 'cm', decimales: 0, color: 'c-i' },
      { id: 'na', etiqueta: 'Vueltas de A', min: 1, max: 6, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
      { id: 'c', etiqueta: 'Faja', opciones: [{ valor: 'abierta', texto: 'Abierta' }, { valor: 'cruzada', texto: 'Cruzada' }] },
    ],
    dibujo: val => ({ datos: fajaLibre(val), estado: {} }),
    lectura: val => [`A: ${v(val.na)}`, '   ·   ', `B: ${v(vueltasFaja(val))}, ${val.c === 'cruzada' ? 'al revés' : 'igual que A'}`],
    invitaciones: [
      { texto: 'Haz que A y B den las mismas vueltas.',
        logrado: val => Math.abs(vueltasFaja(val) - val.na) < 1e-9,
        bien: 'Solo con radios iguales: la faja iguala el borde, no las vueltas.' },
      { texto: 'Consigue que B dé 21 vueltas.',
        logrado: val => Math.abs(vueltasFaja(val) - 21) < 1e-9,
        bien: 'Rueda chica, muchas vueltas: lleva el mismo borde con poco radio.' },
      { texto: 'Haz que B gire al revés que A y dé menos vueltas.',
        logrado: val => val.c === 'cruzada' && vueltasFaja(val) < val.na,
        bien: 'La faja cruzada invierte, y B más grande gira más lento.' },
      { texto: 'Busca el caso en que B dé menos vueltas.',
        logrado: val => Math.abs(vueltasFaja(val) - MIN_FAJA) < 1e-9,
        bien: 'Un séptimo de vuelta: A chica y lenta, B lo más grande.' },
      { texto: 'Guarda dos casos con radios distintos en que B dé las mismas vueltas.',
        logrado: (val, guardados) => guardados.some((a, i) => guardados.some((b, j) => j > i && (a.ra !== b.ra || a.rb !== b.rb)
          && Math.abs(vueltasFaja(a) - vueltasFaja(b)) < 1e-9)),
        bien: 'Manda la razón entre los radios, no su tamaño.' },
    ],
    arrastres: [
      manijaRueda('borde-a', 'radio de la rueda A', 'c-o', fajaLibre, 0, 'ra', r => r / EF),
      manijaRueda('borde-b', 'radio de la rueda B', 'c-i', fajaLibre, 1, 'rb', r => r / EF),
    ],
  };

  // Mesa 3D (Mesa 3.0, 17 dic 2026): «El taller de ruedas». Exploración libre, sin predicciones. Seis mecanismos reales
  // (tren de engranajes, faja abierta, faja cruzada, engranajes en un eje, bicicleta y faja con engranajes) que giran
  // solos mientras A da sus vueltas (control t, con auto). Todo lo calcula nucleo/engranajes3d.js: vueltas, sentidos,
  // ángulos, la faja y lo que pasa por cada unión; los retos usan ese mismo motor.
  const CASOS3D = G3 ? G3.IDS : [];
  const taller = v => G3.estado({ caso: v.caso, n: v.n, t: v.t });
  const final3d = v => G3.resolver(v.caso, v.n);
  const salidaDe = v => { const R = final3d(v); return R.ruedas[R.salida]; };
  const conEje = id => G3.caso(id).uniones.some(u => u.tipo === 'eje');
  const mesaTaller = {
    id: 'taller-de-ruedas', titulo: 'El taller de ruedas', pieza: 'rm-engranajes-3d',
    consigna: 'Elige un mecanismo y mira cómo pasa el giro de rueda en rueda. Cuenta vueltas y sentidos; gira la escena para ver detrás.',
    controles: [
      { id: 'caso', etiqueta: 'Mecanismo', opciones: CASOS3D.map(id => ({ valor: id, texto: G3.caso(id).titulo })) },
      { id: 'n', etiqueta: 'Vueltas de A', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0, color: 'c-o' },
      { id: 't', etiqueta: 'Avance', min: 0, max: 100, paso: 5, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 12, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: taller(v), estado: {} }),
    // La lectura da el total (cuando A termina sus vueltas); los rótulos de la figura cuentan mientras giran.
    lectura: v => {
      const s = taller(v), a = s.ruedas.find(w => w.id === s.entrada), z = s.ruedas.find(w => w.id === s.salida);
      const A = { v: a.color, t: a.nombre }, Z = { v: z.color, t: z.nombre };
      if (s.caso === 'bici') return [A, `: ${f(a.vueltas, 2)} v → `, Z, `: ${f(z.vueltas, 2)} v, avanza ${f(s.avanza / 100, 1)} m`];
      return [A, `: ${f(a.vueltas, 2)} v → `, Z, `: ${f(z.vueltas, 2)} v, ${z.sentido > 0 ? 'gira como A' : 'gira al revés'}`];
    },
    invitaciones: [
      { texto: 'En el tren de tres engranajes, haz que C dé 4 vueltas.',
        logrado: v => v.caso === 'tren' && Math.abs(salidaDe(v).vueltas - 4) < 1e-9,
        bien: 'A pasa 24 · 6 = 144 dientes; C, con 36, da 4 vueltas.', pista: 'C tiene más dientes que A: necesita que A dé más vueltas.' },
      { texto: 'Elige un mecanismo en que la última rueda gire al revés que A.',
        logrado: v => salidaDe(v).sentido < 0,
        bien: 'Cada contacto y cada faja cruzada invierten el giro; la faja abierta y el eje, no.', pista: 'Mira las flechas: busca una faja cruzada o un número impar de contactos.' },
      { texto: 'Encuentra dos ruedas de distinto tamaño que den las mismas vueltas.',
        logrado: v => conEje(v.caso),
        bien: 'Están pegadas al mismo eje: giran juntas, aunque una sea más grande.', pista: 'Gira la escena y busca dos ruedas en una misma barra.' },
      { texto: 'Con la bicicleta, haz que la rueda avance más de 20 m.',
        logrado: v => v.caso === 'bici' && final3d(v).avanza > 2000,
        bien: 'Por vuelta del plato, la cadena pasa 48 dientes: piñón y rueda dan 3 vueltas.', pista: 'Elige la bicicleta y suma vueltas al plato.' },
      { texto: 'Guarda dos mecanismos distintos en que la última rueda dé 12 vueltas.',
        logrado: (v, g) => g.some(p => g.some(q => p.caso !== q.caso && Math.abs(salidaDe(p).vueltas - 12) < 1e-9 && Math.abs(salidaDe(q).vueltas - 12) < 1e-9)),
        bien: 'Caminos distintos, mismo resultado: cada unión multiplica o divide las vueltas.', pista: 'Prueba el mismo eje, la bicicleta y la faja cruzada.' },
      { texto: 'Pausa justo cuando A complete su primera vuelta y mira las demás.',
        logrado: v => Math.abs(v.n * v.t / 100 - 1) < 1e-9,
        bien: 'El punto crema de A volvió arriba: compara cuántas dio cada rueda.', pista: 'Con 2 vueltas de A, la primera termina a la mitad del avance.' },
    ],
  };

  // Extremos de las mesas, buscados con el mismo motor en todos sus casos.
  const MAX_B = Math.max(...todos(mesaTren.controles).map(vueltasB));
  const MIN_FAJA = Math.min(...todos(mesaFaja.controles).map(vueltasFaja));

  return {
    unidad: 'razonamiento-matematico.ruedas-poleas-engranajes',
    // Laboratorio: el taller de ruedas en 3D (Mesa 3.0, primera), el tren de tres engranajes con los tres tamaños libres y
    // la faja con los dos radios libres.
    laboratorio: [mesaTaller, mesaTren, mesaFaja],
    version: '0.2.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-plano.js', '/nucleo/engranajes3d.js', '/nucleo/kit/piezas/rm-engranajes-3d.js'],
    // Glosario: las palabras que este tema estrena en el curso (docs/teoria.md, 4d). «Radio» viene de razonamiento
    // deductivo; «eje» se deja sin definir aquí porque en tablas y gráficos es el eje de la gráfica.
    glosario: [
      { termino: 'engranaje', def: 'Rueda con dientes que encajan en los de otra para pasarle el giro.',
        ejemplo: 'Uno de 20 dientes que da 6 vueltas hace pasar 120 dientes.', ver: ['diente', 'punto de contacto'] },
      { termino: 'diente', simbolo: 'z', def: 'Cada saliente del borde de una rueda dentada; se cuentan para comparar giros.',
        ejemplo: 'A de 20 y B de 10: B da el doble de vueltas.', ver: ['engranaje'] },
      { termino: 'punto de contacto', def: 'Donde se tocan dos ruedas; por ahí pasa la misma cantidad de borde o de dientes de cada una.',
        ejemplo: 'A de 20 dientes da 6 vueltas: por ahí pasan 120.', ver: ['engranaje'] },
      { termino: 'contacto interior', def: 'Cuando una rueda dentada gira por dentro de otra más grande; ahí el giro no se invierte.',
        ver: ['sentido de giro'] },
      { termino: 'inversamente proporcional', formas: ['inversamente proporcional', 'inversamente proporcionales'],
        def: 'Cuando una cantidad crece y la otra baja a la vez, de modo que su producto no cambia.',
        ejemplo: '20 dientes y 6 vueltas, o 40 dientes y 3 vueltas: siempre 120.', ver: ['producto'] },
      { termino: 'sentido de giro', def: 'Hacia dónde gira una rueda: como las agujas del reloj o al revés.',
        ejemplo: 'Cada contacto entre dos engranajes lo invierte.', ver: ['sentido horario'] },
      { termino: 'sentido horario', def: 'Giro como el de las agujas del reloj: por arriba, de izquierda a derecha.',
        ver: ['sentido de giro'] },
      { termino: 'polea', def: 'Rueda con un canal en el borde por donde pasa una faja o una cuerda.',
        ejemplo: 'La de un pozo sube el balde tirando de la cuerda.', ver: ['faja'] },
      { termino: 'faja', def: 'Correa cerrada que rodea dos ruedas y pasa el giro de una a otra sin resbalar.',
        ejemplo: 'A de 10 cm da 2 vueltas: la correa avanza 40π cm.', ver: ['faja abierta', 'faja cruzada', 'polea'] },
      { termino: 'faja abierta', def: 'Correa que rodea las dos ruedas por fuera, sin cruzarse: giran en el mismo sentido.',
        ver: ['faja cruzada'] },
      { termino: 'faja cruzada', def: 'Correa que se cruza en forma de X entre las dos ruedas: giran en sentidos opuestos.',
        ver: ['faja abierta'] },
      // Palabras de la mesa 3D «El taller de ruedas» (Mesa 3.0).
      { termino: 'cadena', def: 'Correa de eslabones que une dos ruedas dentadas, como en la bicicleta: pasan los mismos dientes por las dos.',
        ejemplo: 'Plato de 48 y piñón de 16: una pedalada da 3 vueltas del piñón.', ver: ['plato', 'piñón', 'faja abierta'] },
      { termino: 'plato', def: 'En la bicicleta, la rueda dentada grande que mueven los pedales.',
        ejemplo: 'Un plato de 48 dientes da una vuelta por pedalada.', ver: ['piñón', 'cadena'] },
      { termino: 'piñón', def: 'Rueda dentada chica; en la bicicleta va en el eje de la rueda de atrás.',
        ejemplo: 'Un piñón de 16 dientes da 3 vueltas por cada vuelta de un plato de 48.', ver: ['plato', 'mismo eje'] },
      { termino: 'largo de borde', formas: ['largo de borde', 'largos de borde'],
        def: 'Lo que avanza un punto del filo de una rueda: 2πr por cada vuelta.',
        ejemplo: 'Radio 10 cm y 2 vueltas: 2 · 2π · 10 = 40π cm.', ver: ['faja'] },
      { termino: 'mismo eje', def: 'Ruedas pegadas a la misma barra de giro: dan siempre las mismas vueltas.',
        ejemplo: 'Si B da 2 vueltas, la rueda pegada a ella también da 2.', ver: ['largo de borde'] },
    ],
    historia: {
      texto: 'El mecanismo de Anticitera, de fines del siglo II a. C., usaba engranajes de bronce para representar ciclos del cielo. En 2006, Freeth y su equipo estudiaron sus fragmentos con tomografías para reconstruir qué hacía. Aquí simplificamos a ruedas ideales y preguntamos qué comparten dos ruedas unidas.',
      pregunta: '¿Qué comparten dos ruedas que se tocan?',
      fuente: { titulo: 'Freeth et al. (2006), Decoding the Antikythera Mechanism · Nature', url: 'https://www.nature.com/articles/nature05357' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'taller-de-ruedas': ['engranajes', 'faja', 'mismo-eje'],
      'tren-de-engranajes': ['engranajes'],
      'faja-libre': ['faja'],
    },
    ideas: [contacto, fajas, eje],
  };
});
