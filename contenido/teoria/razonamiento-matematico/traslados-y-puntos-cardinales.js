/*
 * Teoría de «Traslados y puntos cardinales» (razonamiento-matematico.traslados-y-puntos-cardinales), v0.3.0.
 * Rehecha contra docs/plan-calidad.md (tanda B3, 23 dic 2026; propuesta en docs/tanda-b3/). Tres ideas, con los mismos
 * ids de antes: lo caminado y la línea recta, la torre de Hanói y pasar un número de un grupo a otro.
 * Compañero: Faro (zorro). Dibujos: pieza rm-traslados (calles, torre y cartas; dibujos de prueba de la sesión).
 *
 * Letras y colores (regla 4): L (lo recorrido) y la palabra «diferencia», naranja (c-o); d (la línea recta), p (el número que pasa) y
 * los discos de encima, turquesa (c-i); el disco grande, carmín (c-h); T(n) (los movimientos), violeta (c-f); x, y y n, en
 * tinta. Sin verde (iría junto al naranja). Los palos son A, B y C, y por eso las personas son Ana y Beto, no «A» y «B».
 *
 * Errores: RMT-TRS-1 a 9 (hipótesis; vienen de la v0.1), RMT-TRS-10 (regresa por donde vino: no invierte los rumbos),
 * RMT-TRS-11 (confunde los movimientos hechos con los que faltan o con los de otra torre), RMT-TRS-12 (deja las sumas iguales cuando
 * piden otra diferencia, u olvida lo que vuelve), RM2 (proporción donde no la hay) y RMP197 (el norte tomado por la parte de arriba
 * de la hoja; BM05, Schoon 1989, parcial).
 *
 * Todo número lo calcula el motor de la unidad (trayecto, minMov y diferencia). Las cuentas de los 45 ejemplos se rehacen aparte en
 * la prueba: los mínimos de la torre, con una búsqueda exhaustiva de todas las posiciones.
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: separar lo que se camina de dónde se termina, y contar movimientos o puntos con una regla.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión.
 *   Resultado observable: calcula la línea recta hasta la salida, el mínimo de una torre y el número que hay que pasar.
 *   Orden de atención: 1.º el camino en el plano · 2.º la lectura · acción: alargar un tramo.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «caminé 10 cuadras, ¿por qué estoy a 4?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'rm-traslados';
  const num = v => { const t = String(Math.round(Math.abs(v) * 100) / 100), [e, dec] = t.split('.'), m = e.length > 4 ? e.replace(/\B(?=(\d{3})+$)/g, ' ') : e; return `${v < 0 ? '−' : ''}${m}${dec ? `,${dec}` : ''}`; };
  const F = t => ({ v: 'c-f', t: String(t) });   // T(n), los movimientos
  const O = t => ({ v: 'c-o', t: String(t) });   // L, lo recorrido · la diferencia
  const Q = t => ({ v: 'c-i', t: String(t) });   // d, la línea recta · p, lo que pasa · los discos de encima
  const H = t => ({ v: 'c-h', t: String(t) });   // el disco grande
  const palabras = t => String(t).split(/\s+/).filter(Boolean).length;
  const Mayus = t => t[0].toUpperCase() + t.slice(1);
  const lista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const plural = (n, uno, varios) => `${num(n)} ${n === 1 ? uno : varios}`;
  const cuadras = n => plural(n, 'cuadra', 'cuadras');
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    r.barajar = xs => { const y = xs.slice(); for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; };
    return r;
  }
  // La correcta y hasta tres incorrectas, sin textos repetidos.
  function ops(correcta, ds) {
    const vistos = new Set([correcta]), out = [{ id: 'c', texto: correcta, correcta: true }];
    for (const x of ds) { if (!x || vistos.has(x.texto) || out.length >= 4) continue; vistos.add(x.texto); out.push(x); }
    return out;
  }

  // ====================================================================================================================
  // ---------- Motor: el camino, la torre y las sumas ----------
  const DIR = { E: [1, 0], O: [-1, 0], N: [0, 1], S: [0, -1] };
  const NOMBRE = { E: 'este', O: 'oeste', N: 'norte', S: 'sur' }, CONTRA = { E: 'O', O: 'E', N: 'S', S: 'N' };
  // trayecto(tramos) → x (este +, oeste −), y (norte +, sur −), L (lo recorrido) y d2 (la línea recta al cuadrado).
  function trayecto(tramos) {
    let x = 0, y = 0, L = 0;
    for (const [dir, k] of tramos) { x += DIR[dir][0] * k; y += DIR[dir][1] * k; L += k; }
    return { x, y, L, d2: x * x + y * y };
  }
  // Una raíz: entera si el cuadrado es perfecto; si no, como √.
  const raiz = k => { const q = Math.round(Math.sqrt(k)); return q * q === k ? num(q) : `√${k}`; };
  const esEntera = k => { const q = Math.round(Math.sqrt(k)); return q * q === k; };
  // Lo mismo, con su valor aproximado cuando no es entera (la lectura del juego y el «sentido» de un ejercicio).
  const raizCerca = k => (esEntera(k) ? raiz(k) : `√${k} ≈ ${num(Math.round(Math.sqrt(k) * 10) / 10)}`);
  // Un lugar respecto de la salida, en palabras: primero norte o sur, después este u oeste.
  function lugar(x, y) {
    const v = y ? `al ${y > 0 ? 'norte' : 'sur'}` : '', h = x ? `al ${x > 0 ? 'este' : 'oeste'}` : '';
    if (!v && !h) return 'en la salida';
    return v && h ? `${cuadras(Math.abs(y))} ${v} y ${num(Math.abs(x))} ${h}` : `${cuadras(Math.abs(x || y))} ${v || h}`;
  }
  const minMov = n => 2 ** n - 1;
  const suma = xs => xs.reduce((m, x) => m + x, 0);

  // ---------- Armado de los ejemplos (molde de la etapa 17) ----------
  // o: { nivel, titulo, enun, datos, figura, sol: [{ texto, ecuacion }], resp, espera, color, alts: [[valor, motivo?]], letra }.
  // Con alternativas: la correcta es la fila sin motivo; su letra se comprueba y los motivos de las demás van al resuelto.
  function armar(o) {
    const resp = String(o.resp), pinta = o.color || (t => t);
    if (o.espera !== undefined && String(o.espera) !== resp) throw new Error(`ejemplo «${o.titulo}»: la cuenta da ${resp}, no ${o.espera}`);
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enun, datos: o.datos, solucion: o.sol.slice(), respuesta: [pinta(resp)] };
    if (o.figura) e.figura = Object.assign({ pieza: PZ, estado: {} }, o.figura);
    if (o.alts) {
      const alts = o.alts.map(f => String(f[0])), ic = o.alts.findIndex(f => f.length === 1);
      if (new Set(alts).size !== alts.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      if (alts[ic] !== resp) throw new Error(`ejemplo «${o.titulo}»: la correcta no es ${alts[ic]} sino ${resp}`);
      if ('ABCDE'[ic] !== o.letra) throw new Error(`ejemplo «${o.titulo}»: la correcta está en ${'ABCDE'[ic]}, no en ${o.letra}`);
      e.alternativas = alts;
      const motivos = o.alts.filter(f => f.length > 1).map(f => `«${f[0]}» ${f[1]}`);
      const una = `${motivos.join('; ')}.`, mitad = Math.ceil(motivos.length / 2);
      const lineas = palabras(una) <= 30 ? [una] : [motivos.slice(0, mitad), motivos.slice(mitad)].map(l => `${l.join('; ')}.`);
      e.solucion = e.solucion.concat(lineas.map(texto => ({ texto })));
      e.respuesta = [{ negrita: o.letra }, ', ', pinta(resp)];
    }
    if (e.solucion.length > 4) throw new Error(`ejemplo «${o.titulo}»: ${e.solucion.length} líneas de resuelto (el tope es 4)`);
    return e;
  }
  // «Así se resuelve» y «Ahora tú» se reparten los casos al azar según una huella del caso: nunca traen el mismo.
  const toca = (k, quien) => { let h = 2166136261; for (const ch of String(k)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (((h >>> 13) & 1) === 1) === (quien === 'r'); };
  // Casos ya usados en el juego, la predicción y los ejemplos: «Ahora tú» y «Así se resuelve» no los repiten.
  const USADOS = new Set();
  // Los datos de cada ejemplo, para rehacer sus cuentas aparte (prueba de la unidad).
  const CUENTAS = [];
  const nuevo = (key, quien) => !USADOS.has(key) && toca(key, quien);

  // ====================================================================================================================
  // ---------- Idea 1: lo caminado y dónde terminas ----------
  // Objeto de la primera pantalla: el plano del barrio donde Rosa reparte menús en bicicleta (rm-traslados, «calles»).
  // Cambia: cuántas cuadras van al este y al norte. · Permanece: las calles y la salida. · Progresa: lo recorrido, que crece
  // de a uno mientras la flecha recta crece menos. · Se reserva: el tramo que vuelve (Predice). · Debe verse: la flecha une
  // la salida con el final.
  const firma1 = tr => tr.map(t => t.join('')).join(' ');
  const calles = (tramos, extra = {}) => ({ pieza: PZ, estado: {}, datos: Object.assign({ escena: 'calles', tramos: tramos.map(([dir, n]) => ({ dir, n })) }, extra) });
  const leer = tramos => lista(tramos.map(([dir, n], i) => (i ? `${num(n)} al ${NOMBRE[dir]}` : `${cuadras(n)} al ${NOMBRE[dir]}`)));
  const HACIA = { arriba: 'hacia arriba', der: 'a la derecha', abajo: 'hacia abajo', izq: 'a la izquierda' };
  const D_NETOS = 'x: lo que sobra al restar este y oeste. y: lo que sobra al restar norte y sur.';
  const D_RECTA = 'd = √(x² + y²): la línea recta de la salida al final.';
  const D_GIRO = 'La flecha N marca el norte. De cara al norte, el este queda a la derecha.';
  const pit = (x, y) => [Q('d'), ' = ', { raiz: [{ sup: [num(Math.abs(x)), '2'] }, ' + ', { sup: [num(Math.abs(y)), '2'] }] }];
  const JUEGO1 = v => calles([['E', v.e], ['N', v.n]], { ancho: 9, alto: 7, sal: [1, 6], medio: true });
  const PRED1 = [['E', 3], ['N', 4], ['O', 3]], MIRA1 = [['E', 6], ['N', 4], ['O', 3]];
  for (const tr of [PRED1, MIRA1]) USADOS.add(firma1(tr));

  // Lo que se resta en cada eje, dicho con sus números: «6 − 3 = 3 al este».
  function neto(tramos, a, b) {
    const s = d => suma(tramos.filter(t => t[0] === d).map(t => t[1])), va = s(a), vb = s(b);
    if (!va && !vb) return '';
    if (!va || !vb) return `${num(va || vb)} al ${NOMBRE[va ? a : b]}`;
    if (va === vb) return `${num(va)} − ${num(vb)} = 0: ${NOMBRE[a]} y ${NOMBRE[b]} se anulan`;
    const [m, k, d] = va > vb ? [va, vb, a] : [vb, va, b];
    return `${num(m)} − ${num(k)} = ${num(m - k)} al ${NOMBRE[d]}`;
  }
  // Un caso de tres tramos: el tercero deshace parte del primero.
  function tramos3(r) {
    const a = r.ent(2, 6), b = r.ent(2, 5), h = r.elegir(['E', 'O']), v = r.elegir(['N', 'S']);
    return r.ent(0, 1) ? [[h, a], [v, b], [CONTRA[h], r.ent(1, a - 1)]] : [[v, a > 5 ? 5 : a], [h, b], [CONTRA[v], r.ent(1, (a > 5 ? 5 : a) - 1)]];
  }
  function caso1(r, tipo, quien) {
    for (let i = 0; i < 4000; i++) {
      const tr = tramos3(r), t = trayecto(tr), t2 = trayecto(tr.slice(0, 2)), norte = tipo === 'girado' ? r.elegir(['der', 'abajo', 'izq']) : 'arriba';
      if (!nuevo(firma1(tr), quien)) continue;
      const X = Math.abs(t.x), Y = Math.abs(t.y);
      if (tipo === 'recta') {
        // Los cuatro distractores salen con valores distintos y a más de 0,3 cuadras de la correcta.
        const vals = [t.L, X + Y, Math.sqrt(t2.d2), Math.abs(X - Y)], d = Math.sqrt(t.d2);
        if (vals.some(v => v < 1 || Math.abs(v - d) < 0.3) || new Set(vals.map(v => v.toFixed(3))).size < 4) continue;
      }
      const c = { tipo, tr, t, t2, X, Y, norte };
      if (ops1(c).length < 4) continue;
      return c;
    }
    throw new Error('idea 1: no salió un caso');
  }
  const enun1 = c => (c.tipo === 'recta' ? `Rosa sale del restaurante y avanza ${leer(c.tr)}. ¿A cuántas cuadras de la salida termina, en línea recta?`
    : c.tipo === 'regreso' ? `Rosa sale del restaurante y avanza ${leer(c.tr)}. ¿Qué tramos la regresan a la salida con el menor recorrido?`
      : `Rosa sigue el camino naranja desde la salida. En este plano, la flecha N apunta ${HACIA[c.norte]}. ¿Dónde termina, respecto de la salida?`);
  const datos1 = c => (c.tipo === 'recta' ? [D_NETOS, D_RECTA] : c.tipo === 'regreso' ? ['Las calles van de norte a sur y de este a oeste.'] : [D_GIRO, 'Los números son cuadras.']);
  const fig1 = (c, extra = {}) => calles(c.tr, Object.assign({ recta: false, norte: c.norte, sinRumbo: c.tipo === 'girado' }, extra));
  const enHoja = (c, [dir]) => { const h = { arriba: 'NESO', der: 'ESON', abajo: 'SONE', izq: 'ONES' }[c.norte]; return h['NESO'.indexOf(dir)]; };
  function ops1(c) {
    const { t, t2, tr, X, Y } = c, [a, b, k] = tr;
    if (c.tipo === 'recta') return ops(`${raiz(t.d2)} cuadras`, [
      { id: 'camino', texto: `${t.L} cuadras`, error: 'RMT-TRS-1', siFuera: `${t.L} cuadras es todo lo que pedaleó. El tramo al ${NOMBRE[k[0]]} deshace parte del que fue al ${NOMBRE[a[0]]}, y la línea recta corta camino.` },
      { id: 'dos', texto: `${raiz(t2.d2)} cuadras`, error: 'RMT-TRS-2', siFuera: `Bien la raíz, pero con los dos primeros tramos. Falta el tercero: las ${num(a[1])} al ${NOMBRE[a[0]]} quedan en ${num(a[1] - k[1])}.` },
      { id: 'suma', texto: `${cuadras(X + Y)}`, error: 'RMT-TRS-4', siFuera: `Bien lo que queda: ${num(X)} y ${num(Y)}. Pero sumarlos es ir por las calles; la línea recta es la hipotenusa.` },
      { id: 'resta', texto: `${cuadras(Math.abs(X - Y))}`, error: 'RMT-TRS-3', siFuera: 'Solo se restan rumbos contrarios, como este y oeste. Lo que queda en los dos ejes se junta con la hipotenusa.' },
    ]);
    if (c.tipo === 'regreso') return ops(Mayus(lugar(-t.x, -t.y)), [
      { id: 'ida', texto: Mayus(lugar(t.x, t.y)), error: 'RMT-TRS-10', siFuera: 'Ahí está Rosa vista desde la salida. Para regresar, los dos rumbos van al revés.' },
      { id: 'dos', texto: Mayus(lugar(-t2.x, -t2.y)), error: 'RMT-TRS-2', siFuera: `Bien los rumbos contrarios. Pero el tercer tramo ya la acercó: de ${num(a[1])} quedan ${num(a[1] - k[1])}.` },
      { id: 'media', texto: Mayus(lugar(-t.x, t.y)), error: 'RMT-TRS-10', siFuera: 'Bien el rumbo de este a oeste. Pero también se invierte el de norte a sur.' },
    ]);
    const hoja = trayecto(tr.map(q => [enHoja(c, q), q[1]]));
    return ops(Mayus(lugar(t.x, t.y)), [
      { id: 'arriba', texto: Mayus(lugar(hoja.x, hoja.y)), error: 'RMP197', siFuera: `Separaste bien los tramos, pero el norte no es la parte de arriba de la hoja: es hacia donde apunta la flecha N, ${HACIA[c.norte]}.` },
      { id: 'dos', texto: Mayus(lugar(t2.x, t2.y)), error: 'RMT-TRS-2', siFuera: `Bien los rumbos de los dos primeros tramos. Falta el tercero, que va al ${NOMBRE[k[0]]} y deshace ${num(k[1])}.` },
      { id: 'contra', texto: Mayus(lugar(-t.x, -t.y)), error: 'RMT-TRS-10', siFuera: `Bien los números. Pero los rumbos salieron al revés: mira otra vez hacia dónde apunta la flecha N, ${HACIA[c.norte]}.` },
    ]);
  }
  const ejes = tr => [neto(tr, 'E', 'O'), neto(tr, 'N', 'S')].filter(Boolean);
  function pasos1(c) {
    const { tr, t } = c;
    if (c.tipo === 'recta') return [
      { tipo: 'pide', texto: ['Piden ', Q('d'), ', la línea recta de la salida al final. No piden lo que Rosa pedaleó.'] },
      { tipo: 'datos', texto: `El primer tramo va al ${NOMBRE[tr[0][0]]} y el tercero al ${NOMBRE[tr[2][0]]}: son rumbos contrarios.` },
      { tipo: 'regla', texto: 'Resto los rumbos contrarios. Lo que queda en cada eje es un lado de un triángulo rectángulo, y la línea recta es su hipotenusa.' },
      { tipo: 'cuentas', texto: `De este a oeste: ${neto(tr, 'E', 'O')}. De norte a sur: ${neto(tr, 'N', 'S')}.`, ecuacion: pit(t.x, t.y).concat([' = ', Q(raiz(t.d2))]), dibujo: fig1(c, { recta: true, netos: true, rotNetos: [`x = ${c.X}`, `y = ${c.Y}`] }) },
      { tipo: 'sentido', texto: `${esEntera(t.d2) ? `Son ${raiz(t.d2)}` : `Son cerca de ${num(Math.round(Math.sqrt(t.d2) * 10) / 10)}`} cuadras: menos que las ${t.L} que pedaleó, porque un tramo deshizo parte de otro.` },
    ];
    if (c.tipo === 'regreso') return [
      { tipo: 'pide', texto: 'Piden los tramos más cortos para volver del final a la salida.' },
      { tipo: 'datos', texto: `Hay dos rumbos contrarios: ${NOMBRE[tr[0][0]]} y ${NOMBRE[tr[2][0]]}. Se restan.` },
      { tipo: 'regla', texto: 'Primero hallo dónde terminó Rosa, visto desde la salida. Para regresar, se anda lo mismo, con los rumbos contrarios.' },
      { tipo: 'cuentas', texto: `Quedan ${ejes(tr).join(' y ')}. Invierto los dos rumbos.`, dibujo: fig1(c, { netos: true, rotNetos: [cuadrasEje(t.x, 'E', 'O'), cuadrasEje(t.y, 'N', 'S')] }) },
      { tipo: 'sentido', texto: `El regreso mide ${c.X + c.Y} cuadras, menos que las ${t.L} de la ida: ya no repite el tramo que se deshizo.` },
    ];
    return [
      { tipo: 'pide', texto: 'Piden dónde termina Rosa respecto de la salida, con rumbos.' },
      { tipo: 'datos', texto: `La flecha N apunta ${HACIA[c.norte]}: hacia allá es el norte, y no hacia arriba de la hoja.` },
      { tipo: 'regla', texto: 'Leo el rumbo de cada tramo con la flecha N. Después resto los rumbos contrarios.' },
      { tipo: 'cuentas', texto: `Los tramos son ${leer(tr)}. Quedan ${ejes(tr).join(' y ')}.`, dibujo: calles(tr, { recta: false, norte: c.norte }) },
      { tipo: 'sentido', texto: 'Giro la hoja hasta que la flecha N quede hacia arriba y miro el final: los dos rumbos coinciden.' },
    ];
  }
  const cuadrasEje = (v, a, b) => `${num(Math.abs(v))} ${v >= 0 ? a : b}`;
  const resp1 = c => (c.tipo === 'recta' ? [Q(`${raiz(c.t.d2)} cuadras`)] : [Mayus(c.tipo === 'regreso' ? lugar(-c.t.x, -c.t.y) : lugar(c.t.x, c.t.y))]);

  // En el mundo: la hormiga sale por el camino torcido y vuelve por la línea recta. Dibujo de prueba (rm-traslados).
  const HORMIGA = { pieza: PZ, estado: {}, datos: { escena: 'hormiga' } };

  const desplaza = {
    id: 'camino-y-flecha',
    titulo: 'Lo caminado y dónde terminas',
    pregunta: 'Si caminas varios tramos, ¿a qué distancia quedas de donde saliste?',
    temas: ['Puntos cardinales y orientación'],
    pieza: PZ,
    aprendizaje: 'Los rumbos contrarios se restan; con lo que queda en cada eje se halla la línea recta hasta la salida.',
    actividad: 'Alargar dos tramos y comparar lo recorrido con la línea recta.',
    // Lee: el plano, los rumbos y las dos medidas. No dice qué pasa cuando un tramo vuelve (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El reparto de Rosa', texto: 'Rosa reparte menús en bicicleta por un barrio de manzanas iguales. Como las calles se cruzan en ángulo recto, cada viaje se cuenta en cuadras.',
          pieza: PZ, dibujo: calles([['E', 2], ['N', 2]], { ancho: 9, alto: 4, sal: [2, 3], recta: false }) },
        { titulo: 'Los cuatro rumbos', texto: 'Norte, sur, este y oeste son los puntos cardinales. En el plano se escriben N, S, E y O, y la flecha N dice hacia dónde queda el norte. Si el norte va hacia arriba, el este queda a la derecha.' },
        { titulo: 'Dos medidas', texto: ['Lo recorrido, ', O('L'), ', suma todas las cuadras del viaje. La línea recta, ', Q('d'), ', va directo de la salida al final, aunque cruce las manzanas.'],
          pieza: PZ, dibujo: calles([['E', 2], ['N', 2]], { ancho: 9, alto: 4, sal: [2, 3], rotRecta: 'd' }) },
        { titulo: 'Qué mirar al jugar', texto: 'Alarga primero un tramo y después el otro. Mira cuánto crece lo recorrido y cuánto crece la línea recta cada vez.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Alarga los tramos. Compara lo recorrido con la línea recta.',
      mision: {
        texto: 'Pedalea 7 cuadras y termina a 5 en línea recta.',
        logrado: v => { const t = trayecto([['E', v.e], ['N', v.n]]); return t.L === 7 && t.d2 === 25; },
        bien: ['Listo: pedaleó 7 cuadras, pero quedó a 5 de la salida.'],
        pista: 'Los dos tramos suman 7. Prueba las parejas y mira la línea recta.',
      },
      voz: 'La flecha turquesa une la salida con el final.',
      leyenda: [
        { s: O('L'), t: 'lo recorrido, en cuadras' },
        { s: Q('d'), t: 'la línea recta, en cuadras' },
      ],
      controles: [
        { id: 'e', etiqueta: 'Este', min: 1, max: 7, paso: 1, inicio: 5, unidad: 'cuadras', decimales: 0, color: 'c-o' },
        { id: 'n', etiqueta: 'Norte', min: 1, max: 5, paso: 1, inicio: 2, unidad: 'cuadras', decimales: 0, color: 'c-o' },
      ],
      dibujo: JUEGO1,
      lectura: v => { const t = trayecto([['E', v.e], ['N', v.n]]); return [O('L'), ` = ${t.L}`, '   ·   ', Q('d'), ` = ${raizCerca(t.d2)}`]; },
      minimo: 3,
      // Se lleva el final del camino: lo horizontal da las cuadras al este; lo vertical, al norte.
      arrastres: [{ id: 'final', etiqueta: 'final del camino', color: 'c-o',
        donde: v => { const g = Kit.piezas[PZ].geometria(JUEGO1(v).datos); return { x: g.X(1 + v.e), y: g.Y(6 - v.n) }; },
        mover: (pt, v) => { const g = Kit.piezas[PZ].geometria(JUEGO1(v).datos); return { e: (pt.x - g.X(0)) / g.k - 1, n: 6 - (pt.y - g.Y(0)) / g.k }; } }],
    },
    predice: {
      pregunta: 'Ahora Rosa avanza 3 cuadras al este, 4 al norte y 3 al oeste. ¿A cuántas cuadras de la salida termina, en línea recta?',
      datos: ['Tramos: 3 al este, 4 al norte, 3 al oeste.', 'Todas las cuadras miden lo mismo.'],
      voz: 'El dibujo trae dos tramos. Imagina el tercero.',
      opciones: [
        { id: 'camino', texto: '10 cuadras', error: 'RMT-TRS-1', siFuera: '10 cuadras es lo que pedaleó en total. Pero el tramo al oeste la devuelve hacia la calle de donde salió.' },
        { id: 'cinco', texto: '5 cuadras', error: 'RMT-TRS-2', siFuera: '5 cuadras es la línea recta después de los dos primeros tramos. Falta el tercero, que la mueve al oeste.' },
        { id: 'c', texto: '4 cuadras', correcta: true },
        { id: 'resta', texto: '2 cuadras', error: 'RMT-TRS-3', siFuera: 'Le quitaste las 3 del oeste a las 5 de la línea recta: 5 − 3 = 2. Pero ese tramo no va sobre la línea recta: deshace las 3 al este.' },
      ],
      // El dibujo trae los dos primeros tramos: con el tercero ya se vería dónde termina.
      dibujo: calles(PRED1.slice(0, 2), { recta: false, final: false, ancho: 9, alto: 6, sal: [3, 5], reservaPie: true }),
      revelar: calles(PRED1, { ancho: 9, alto: 6, sal: [3, 5], pie: 'Pedaleó 10 cuadras y está a 4.' }),
      coincide: 'Coincide: las 3 al este y las 3 al oeste se anulan. Quedan 4 al norte.',
      noCoincide: 'Mira el dibujo: el final quedó en la misma calle de la salida.',
    },
    mira: {
      haz: ['Vuelve 3 al oeste', 'Resta los rumbos contrarios', 'Traza la línea recta'],
      busca: { 2: { pregunta: 'De las 6 cuadras al este, ¿cuántas quedan?', opciones: [{ id: 'nueve', texto: '9', no: 'Al oeste no avanza más al este: desanda lo que ya había avanzado.' }, { id: 'seis', texto: '6', no: 'Eso avanzó al inicio. El tramo al oeste deshace una parte.' }, { id: 'tres', texto: '3', si: true }] } },
      pieza: PZ,
      datos: calles(MIRA1, { ancho: 9, alto: 6, porPasos: true, netos: true, rotNetos: ['x = 3', 'y = 4'], desdeNetos: 4, desdeRecta: 5, rotRecta: 'd' }).datos,
      voz: 'Mira qué tramo deshace a otro.',
      pasos: [
        { estado: { corte: 2 }, texto: 'Rosa avanza 6 cuadras al este y 4 al norte.', ecuacion: [O('L'), ' = 6 + 4 = 10'] },
        { estado: { corte: 3 }, texto: 'Después vuelve 3 al oeste. Lo recorrido crece, pero ella se acerca a la salida.', ecuacion: [O('L'), ' = 10 + 3 = 13'] },
        { estado: { corte: 4 }, texto: 'De las 6 al este quedan 3. Al norte quedan las 4: nadie las deshizo.', ecuacion: ['x = 6 − 3 = 3'] },
        { estado: { corte: 5 }, texto: 'La línea recta es la hipotenusa del triángulo de lados 3 y 4.', ecuacion: pit(3, 4).concat([' = ', Q('5')]) },
      ],
    },
    regla: {
      texto: 'Resta los rumbos contrarios: este con oeste, y norte con sur. Lo que sobra entre este y oeste es x; lo que sobra entre norte y sur es y. La línea recta, d, es la hipotenusa del triángulo de lados x e y. Para regresar a la salida, se anda x e y con los rumbos contrarios.',
      ecuacion: [Q('d'), ' = ', { raiz: [{ sup: ['x', '2'] }, ' + ', { sup: ['y', '2'] }] }],
      dibujo: calles(MIRA1, { ancho: 9, alto: 6, netos: true, rotNetos: ['x', 'y'], rotRecta: 'd' }),
      condicion: 'los tramos van solo por los cuatro rumbos y se miden en la misma unidad.',
      voz: 'Primero resta, después usa la hipotenusa.',
    },
    mundo: {
      hecho: 'Una hormiga que vuelve a casa en línea recta',
      parrafos: [
        'La hormiga del desierto Cataglyphis fortis busca comida dando muchas vueltas lejos de su nido. Cuando la encuentra, no regresa por el mismo camino torcido: vuelve por una ruta recta.',
        'Dos investigadores mostraron en 1988 que, mientras camina, la hormiga va llevando la cuenta de dónde está respecto del nido. Junta los tramos de la ida de un modo aproximado, parecido a como tú juntas los rumbos de Rosa, y con eso sabe hacia dónde volver.',
      ],
      figura: HORMIGA,
      pregunta: {
        texto: 'Una hormiga termina 6 m al norte y 8 m al este de su nido. ¿Cuánto mide su regreso en línea recta?',
        opciones: [
          { id: 'c', texto: '10 m', correcta: true },
          { id: 'suma', texto: '14 m', error: 'RMT-TRS-4', siFuera: '14 m es andar primero un rumbo y después el otro. La línea recta corta por la hipotenusa.' },
          { id: 'resta', texto: '2 m', error: 'RMT-TRS-3', siFuera: 'Norte y este no son rumbos contrarios: no se restan. Son los dos lados de un triángulo rectángulo.' },
        ],
        porque: 'Los lados del triángulo miden 6 m y 8 m. Su hipotenusa es √(36 + 64) = 10 m.',
      },
      // Fuente abierta el 23 dic 2026: el resumen dice que «integrate their tortuous outbound routes and return home along
      // straight (inbound) routes», y que la hormiga no hace la suma exacta sino una aproximación. El artículo no da metros en el resumen: los 6 m y 8 m de la pregunta son inventados y propios.
      fuente: 'M. Müller y R. Wehner, «Path integration in desert ants», PNAS, 1988 (en PubMed Central).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = caso1(azar(s + 900), ['recta', 'regreso', 'girado'][s % 3], 'r');
        return { enunciado: enun1(c), datos: datos1(c), dibujo: fig1(c), pasos: pasos1(c), respuesta: resp1(c) };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 línea recta · 1 regreso · 2 plano girado (RMP197 · BM05; mesa er-nuevas, 1 dic).
    ahoraTu: {
      pieza: PZ,
      voz: 'Resta primero los rumbos contrarios.',
      generar(s) {
        const c = caso1(azar(s), ['recta', 'regreso', 'girado'][s % 3], 'a'), { t } = c;
        const quedan = ejes(c.tr).join(' y ');
        return { pregunta: enun1(c), datos: datos1(c), dibujo: fig1(c), opciones: ops1(c),
          solucion: c.tipo === 'recta' ? { texto: `Quedan ${quedan}. La línea recta es la hipotenusa.`, ecuacion: pit(t.x, t.y).concat([' = ', Q(raiz(t.d2))]), dibujo: fig1(c, { recta: true }) }
            : c.tipo === 'regreso' ? { texto: `Quedan ${quedan}. Para regresar, los dos rumbos se invierten.`, dibujo: fig1(c, { recta: true }) }
              : { texto: `Con la flecha N, los tramos son ${leer(c.tr)}. Quedan ${quedan}.`, dibujo: calles(c.tr, { recta: false, norte: c.norte }) } };
      },
    },
  };

  // ---------- Ejemplos de «Lo caminado y dónde terminas» ----------
  // que: 'd' (línea recta), 'L' (recorrido), 'final', 'regreso', 'demas' (L − d). Lo calcula trayecto(); «espera» lo comprueba.
  function ej1(o) {
    const t = trayecto(o.tr), u = o.u || 'cuadras', un = k => (u === 'cuadras' ? (k === '1' ? '1 cuadra' : `${k} cuadras`) : `${k} ${u}`);
    const resp = o.que === 'd' ? un(raiz(t.d2)) : o.que === 'L' ? un(num(t.L)) : o.que === 'demas' ? un(num(t.L - Math.sqrt(t.d2))) : Mayus(o.que === 'regreso' ? lugar(-t.x, -t.y) : lugar(t.x, t.y));
    USADOS.add(firma1(o.tr));
    CUENTAS.push({ idea: 1, titulo: o.titulo, tr: o.tr, que: o.que, respuesta: resp });
    return armar(Object.assign({ resp, color: o.que === 'd' ? Q : o.que === 'L' ? O : null, datos: o.que === 'd' && t.x && t.y ? [D_NETOS, D_RECTA] : ['Todas las cuadras miden lo mismo.'] }, o, { figura: o.sinFig ? undefined : calles(o.dib || o.tr, Object.assign({ recta: false, final: !o.dib }, o.fig || {})) }));
  }
  desplaza.ejemplos = [
    ej1({ nivel: 1, titulo: 'La combi que retrocede', que: 'd', espera: '5 cuadras', tr: [['N', 9], ['S', 4]], enun: 'Una combi sale del paradero, avanza 9 cuadras al norte y vuelve 4 al sur por la misma avenida. ¿A cuántas cuadras del paradero queda?',
      sol: [{ texto: 'Norte y sur son rumbos contrarios: se restan.', ecuacion: [Q('d'), ' = 9 − 4 = ', Q('5 cuadras')] }] }),
    ej1({ nivel: 1, titulo: 'Dos rumbos que se cruzan', que: 'd', espera: '10 cuadras', tr: [['E', 8], ['N', 6]], enun: 'Rosa avanza 8 cuadras al este y 6 al norte. ¿A cuántas cuadras de la salida termina, en línea recta?',
      sol: [{ texto: 'Ningún tramo deshace a otro: x = 8 e y = 6.', ecuacion: pit(8, 6).concat([' = ', Q('10 cuadras')]) }] }),
    ej1({ nivel: 1, titulo: 'Todo lo que pedaleó', que: 'L', espera: '9 cuadras', tr: [['E', 4], ['S', 2], ['O', 3]], enun: 'Rosa avanza 4 cuadras al este, 2 al sur y 3 al oeste. ¿Cuántas cuadras pedaleó?',
      sol: [{ texto: 'Lo recorrido suma todos los tramos, sin mirar su rumbo.', ecuacion: [O('L'), ' = 4 + 2 + 3 = ', O('9 cuadras')] }] }),
    ej1({ nivel: 1, titulo: 'Dónde quedó el perro', que: 'final', espera: '3 cuadras al norte y 3 al oeste', tr: [['O', 5], ['N', 3], ['E', 2]], enun: 'Un perro sale de su casa y anda 5 cuadras al oeste, 3 al norte y 2 al este. ¿Dónde queda, visto desde su casa?',
      sol: [{ texto: 'Oeste y este se restan: 5 − 2 = 3 al oeste. Al norte quedan las 3.' }] }),
    ej1({ nivel: 1, titulo: 'Alrededor del parque', que: 'd', espera: '0 cuadras', tr: [['N', 3], ['E', 4], ['S', 3], ['O', 4]], enun: 'Rosa rodea un parque: 3 cuadras al norte, 4 al este, 3 al sur y 4 al oeste. ¿A cuántas cuadras de la salida termina?',
      sol: [{ texto: 'Este y oeste se anulan.', ecuacion: ['x = 4 − 4 = 0'] }, { texto: 'Norte y sur también: pedaleó 14 cuadras y volvió a la salida.', ecuacion: ['y = 3 − 3 = 0'] }] }),
    ej1({ nivel: 2, titulo: 'Sur, este y norte', que: 'd', espera: '10 cuadras', tr: [['S', 2], ['E', 6], ['N', 10]], enun: 'Rosa avanza 2 cuadras al sur, 6 al este y 10 al norte. ¿A cuántas cuadras de la salida termina, en línea recta?',
      sol: [{ texto: 'De norte a sur quedan 10 − 2 = 8 cuadras. Al este quedan 6.' }, { texto: 'La línea recta es la hipotenusa.', ecuacion: pit(6, 8).concat([' = ', Q('10 cuadras')]) }] }),
    ej1({ nivel: 2, titulo: 'Norte, este y sur', que: 'd', espera: '√20 cuadras', tr: [['N', 5], ['E', 2], ['S', 1]], enun: 'Rosa avanza 5 cuadras al norte, 2 al este y 1 al sur. ¿A cuántas cuadras de la salida termina, en línea recta?',
      sol: [{ texto: 'Al norte quedan 5 − 1 = 4 cuadras; al este, 2.' }, { texto: 'La raíz no es entera: son cerca de 4,5 cuadras.', ecuacion: pit(2, 4).concat([' = ', Q('√20 cuadras')]) }] }),
    ej1({ nivel: 2, titulo: 'El camino de regreso', que: 'regreso', espera: '4 cuadras al norte y 5 al oeste', tr: [['E', 7], ['S', 4], ['O', 2]], enun: 'Rosa avanza 7 cuadras al este, 4 al sur y 2 al oeste. ¿Qué tramos la regresan a la salida con el menor recorrido?', datos: ['Las calles van de norte a sur y de este a oeste.'],
      sol: [{ texto: 'Quedó 4 cuadras al sur y 7 − 2 = 5 al este de la salida.' }, { texto: 'Para regresar, los dos rumbos se invierten: al norte y al oeste.' }] }),
    ej1({ nivel: 2, titulo: 'Cuadras de más', que: 'demas', espera: '2 cuadras', tr: [['O', 4], ['S', 3]], enun: 'Rosa avanza 4 cuadras al oeste y 3 al sur. ¿Cuántas cuadras más pedaleó que las que mide la línea recta?', datos: [D_NETOS, D_RECTA],
      sol: [{ texto: 'La línea recta es la hipotenusa.', ecuacion: pit(4, 3).concat([' = ', Q('5')]) }, { texto: 'Lo recorrido suma los tramos: 4 + 3 = 7. Son 7 − 5 = 2 cuadras más.' }] }),
    ej1({ nivel: 2, titulo: 'El plano está girado', que: 'final', espera: '1 cuadra al norte y 5 al este', tr: [['N', 3], ['E', 5], ['S', 2]], enun: 'Rosa sigue el camino naranja desde la salida. La flecha N apunta a la derecha de la hoja. ¿Dónde termina, vista desde la salida?', datos: [D_GIRO, 'Los números son cuadras.'], fig: { norte: 'der', sinRumbo: true },
      sol: [{ texto: 'Con el norte a la derecha, el este queda hacia abajo.' }, { texto: 'Los tramos son 3 al norte, 5 al este y 2 al sur. Al norte queda 3 − 2 = 1.' }] }),
    ej1({ nivel: 3, titulo: 'La lancha y el faro', que: 'd', espera: '13 km', letra: 'B', u: 'km', tr: [['N', 14], ['E', 5], ['S', 2]], enun: 'Una lancha sale de un faro y navega 14 km al norte, 5 km al este y 2 km al sur. ¿A cuántos kilómetros del faro termina, en línea recta?', fig: { agua: true, ancho: 18, alto: 16 },
      alts: [['7 km', 'resta 12 y 5, que no son rumbos contrarios'], ['13 km'], ['√221 km', 'olvida el tramo al sur'], ['17 km', 'suma 12 y 5'], ['21 km', 'es todo lo navegado']],
      sol: [{ texto: 'Al norte quedan 14 − 2 = 12 km; al este, 5 km.', ecuacion: pit(5, 12).concat([' = ', Q('13 km')]) }] }),
    // El tercer tramo es lo que se pide: el dibujo trae solo los dos primeros. Con y = 6 − s, 8² + y² = 100 da y = ±6: s = 0 (no hay tramo) o s = 12.
    (() => {
      const e = ej1({ nivel: 3, titulo: 'El tramo que falta', que: 'd', espera: '10 cuadras', tr: [['N', 6], ['E', 8], ['S', 12]], enun: 'x', sinFig: true, sol: [{ texto: 'x' }] });
      const c = CUENTAS[CUENTAS.length - 1]; c.que = 'falta'; c.respuesta = '12 cuadras';
      return Object.assign(e, armar({ nivel: 3, titulo: 'El tramo que falta', enun: 'Rosa avanza 6 cuadras al norte, 8 al este y otras más al sur. Termina a 10 cuadras de la salida, en línea recta. ¿Cuántas cuadras avanzó al sur?', datos: [D_NETOS, D_RECTA], resp: '12 cuadras', letra: 'E',
        figura: calles([['N', 6], ['E', 8]], { recta: false, final: false }),
        alts: [['2 cuadras', 'resta 10 − 8'], ['4 cuadras', 'resta 10 − 6'], ['6 cuadras', 'la deja a la altura de la salida, a 8'], ['8 cuadras', 'repite el tramo al este'], ['12 cuadras']],
        sol: [{ texto: 'Con x = 8, la línea recta de 10 pide y = 6, porque 64 + 36 = 100.' }, { texto: 'Ya estaba 6 al norte: baja 6 hasta la salida y otras 6 al sur, 12 en total.' }] }));
    })(),
    ej1({ nivel: 3, titulo: 'Cinco tramos seguidos', que: 'd', espera: '5 cuadras', letra: 'A', tr: [['E', 6], ['N', 2], ['E', 2], ['S', 5], ['O', 4]], enun: 'Rosa avanza 6 cuadras al este, 2 al norte, 2 al este, 5 al sur y 4 al oeste. ¿A cuántas cuadras de la salida termina, en línea recta?',
      alts: [['5 cuadras'], ['7 cuadras', 'suma 4 y 3'], ['√65 cuadras', 'suma las 5 y 2 de norte y sur'], ['√73 cuadras', 'olvida el tramo al oeste'], ['19 cuadras', 'es lo recorrido']],
      sol: [{ texto: 'Al este quedan 6 + 2 − 4 = 4 cuadras. Al sur quedan 5 − 2 = 3.', ecuacion: pit(4, 3).concat([' = ', Q('5 cuadras')]) }] }),
    ej1({ nivel: 3, titulo: 'De vuelta a la salida', que: 'regreso', espera: '5 cuadras al sur y 3 al este', letra: 'D', tr: [['O', 7], ['N', 7], ['E', 4], ['S', 2]], enun: 'Rosa avanza 7 cuadras al oeste, 7 al norte, 4 al este y 2 al sur. ¿Qué tramos la regresan a la salida con el menor recorrido?', datos: ['Las calles van de norte a sur y de este a oeste.'],
      alts: [['5 cuadras al norte y 3 al oeste', 'es dónde está, no cómo vuelve'], ['7 cuadras al sur y 7 al este', 'olvida los dos últimos tramos'], ['5 cuadras al sur y 3 al oeste', 'invierte solo un rumbo'], ['5 cuadras al sur y 3 al este'], ['9 cuadras al sur y 11 al este', 'suma los rumbos contrarios']],
      sol: [{ texto: 'Quedó 7 − 2 = 5 cuadras al norte y 7 − 4 = 3 al oeste. Para volver, se invierten los dos rumbos.' }] }),
    ej1({ nivel: 3, titulo: 'Con el norte hacia abajo', que: 'final', espera: '4 cuadras al sur y 2 al este', letra: 'C', tr: [['S', 6], ['E', 2], ['N', 2]], enun: 'Rosa sigue el camino naranja desde la salida. La flecha N apunta hacia abajo de la hoja. ¿Dónde termina, vista desde la salida?', datos: [D_GIRO, 'Los números son cuadras.'], fig: { norte: 'abajo', sinRumbo: true },
      alts: [['4 cuadras al norte y 2 al oeste', 'toma como norte la parte de arriba'], ['6 cuadras al sur y 2 al este', 'olvida el último tramo'], ['4 cuadras al sur y 2 al este'], ['4 cuadras al norte y 2 al este', 'invierte solo norte y sur'], ['8 cuadras al sur y 2 al este', 'suma los rumbos contrarios']],
      sol: [{ texto: 'Los tramos son 6 al sur, 2 al este y 2 al norte. Al sur quedan 6 − 2 = 4.' }] }),
  ];

  // ====================================================================================================================
  // ---------- Idea 2: la torre que se muda ----------
  // Objeto de la primera pantalla: la torre de Hanói de madera (rm-traslados, «torre»). Cambia: cuántos discos y en qué momento
  // de la mudanza. · Permanece: los tres palos y la regla. · Progresa: los movimientos hechos. · Se reserva: la torre de 6
  // discos (Predice). · Debe verse: los de encima esperan en B cuando pasa el grande.
  const TN = n => F(`T(${n})`);
  const enTorre = n => Array.from({ length: Math.max(0, n) }, (_, k) => n - k);
  const torre = (palos, grande, extra = {}) => ({ pieza: PZ, estado: {}, datos: Object.assign({ escena: 'torre', palos, grande, leyenda: true }, extra) });
  const D_TORRE = 'Se mueve un disco por vez, y nunca va uno grande sobre uno chico.';
  const D_TN = 'T(n) = 2 · T(n − 1) + 1: movimientos mínimos con n discos.';
  const D_POT = 'T(n) = 2ⁿ − 1: movimientos mínimos con n discos.';
  const FASES = { inicio: 'Inicio', grande: 'Pasa el grande', fin: 'Final' };
  const hechos2 = v => (v.fase === 'fin' ? minMov(v.n) : v.fase === 'grande' ? minMov(v.n - 1) : 0);
  const JUEGO2 = v => torre(v.fase === 'inicio' ? [enTorre(v.n), [], []] : v.fase === 'grande' ? [[v.n], enTorre(v.n - 1), []] : [[], [], enTorre(v.n)], v.n, { tope: 5, mueve: v.fase === 'grande' ? [0, 2] : undefined });
  const SOBRE = 12, sobre = q => ({ x: q.x, y: q.y - SOBRE });   // la manija de la cima, encima del disco
  const segundos = s => plural(s, 'segundo', 'segundos');
  // Incorrectas con número: positivas, distintas y a más de 2,5 % de la correcta.
  function opsNum(v, ds, u) {
    return ops(u(v), ds.filter(x => x && Number.isInteger(x.v) && x.v > 0 && Math.abs(x.v - v) / v > 0.025).map(x => ({ id: x.id, texto: u(x.v), error: x.error, siFuera: x.siFuera })));
  }
  function caso2(r, tipo, quien) {
    for (let i = 0; i < 4000; i++) {
      const n = tipo === 'faltan' ? r.ent(3, 7) : r.ent(3, 8), s = r.ent(2, 9), M = minMov(n), k = r.ent(2, Math.min(M - 3, 40));
      const key = `${tipo} ${n} ${tipo === 'faltan' ? k : s}`;
      if (!nuevo(key, quien)) continue;
      const c = { tipo, n, s, k, M, antes: minMov(n - 1) };
      if (tipo === 'faltan' && (M - k < 3 || k === c.antes)) continue;
      if (ops2(c).length < 4) continue;
      return c;
    }
    throw new Error('idea 2: no salió un caso');
  }
  const enun2 = c => (c.tipo === 'tiempo' ? `Beto muda una torre de ${c.n} discos de A a C y tarda ${c.s} segundos en cada movimiento. ¿Cuántos segundos necesita, como mínimo?`
    : c.tipo === 'faltan' ? `Beto muda una torre de ${c.n} discos con el mínimo de movimientos. Ya hizo ${c.k}. ¿Cuántos le faltan?`
      : `Beto mudó una torre con el mínimo de movimientos. Tardó ${c.s} segundos en cada uno y ${num(c.s * c.M)} segundos en total. ¿Cuántos discos tenía la torre?`);
  const datos2 = c => (c.tipo === 'tiempo' ? [D_TORRE, D_TN, `T(${c.n - 1}) = ${c.antes}`] : [D_TORRE, D_POT]);
  function ops2(c) {
    const { n, s, k, M, antes } = c;
    if (c.tipo === 'tiempo') return opsNum(s * M, [
      { id: 'uno', v: s * (antes + 1), error: 'RMT-TRS-6', siFuera: `Sumaste solo el movimiento del disco grande a los ${antes}. Pero los de encima se mudan dos veces: antes y después.` },
      { id: 'mov', v: M, error: 'RMT-TRS-11', siFuera: `${M} son los movimientos. Cada uno toma ${s} segundos: falta multiplicar.` },
      { id: 'doble', v: s * 2 * antes, error: 'RMT-TRS-6', siFuera: 'Contaste las dos mudanzas de los de encima, pero falta el movimiento del disco grande.' },
      { id: 'cuad', v: s * n * n, error: 'RMT-TRS-5', siFuera: `Usaste ${n} · ${n} movimientos. Los movimientos no crecen como un cuadrado: con un disco más se duplican y se suma 1.` },
    ], segundos);
    const mv = v => plural(v, 'movimiento', 'movimientos');
    if (c.tipo === 'faltan') return opsNum(M - k, [
      { id: 'todos', v: M, error: 'RMT-TRS-11', siFuera: `${M} son todos los movimientos de la mudanza. Faltan los que quedan después de los ${k} ya hechos.` },
      { id: 'pot', v: 2 ** n - k, error: 'RMT-TRS-7', siFuera: `Partiste de ${2 ** n}. El mínimo es uno menos: ${2 ** n} − 1 = ${M}.` },
      { id: 'otra', v: antes - k, error: 'RMT-TRS-11', siFuera: `Partiste de ${antes}, que es el mínimo con ${n - 1} discos. La torre tiene ${n}.` },
      { id: 'cuad', v: n * n - k, error: 'RMT-TRS-5', siFuera: `Partiste de ${n} · ${n} movimientos. No crecen como un cuadrado: con ${n} discos son ${M}.` },
      { id: 'mas', v: minMov(n + 1) - k, error: 'RMT-TRS-11', siFuera: `Partiste de ${minMov(n + 1)}, que es el mínimo con ${n + 1} discos. La torre tiene ${n}.` },
      { id: 'hechos', v: k, error: 'RMT-TRS-11', siFuera: `${k} son los movimientos que ya hizo, no los que le faltan.` },
    ], mv);
    const di = v => plural(v, 'disco', 'discos'), de = m => `Con ${m} discos bastan ${minMov(m)} movimientos, y Beto hizo ${M}.`;
    return ops(di(n), [n - 1, n + 1, n - 2, n + 2].filter(m => m > 1).map(m => ({ id: `n${m - n}`, texto: di(m), error: m === n + 1 ? 'RMT-TRS-7' : 'RMT-TRS-11', siFuera: de(m) })));
  }
  function pasos2(c) {
    const { n, s, k, M, antes } = c, fig = torre([[], [], enTorre(n)], n, { tope: n });
    if (c.tipo === 'tiempo') return [
      { tipo: 'pide', texto: `Piden el tiempo mínimo. Primero hace falta el mínimo de movimientos con ${n} discos.` },
      { tipo: 'datos', texto: `Con ${n - 1} discos bastan ${antes} movimientos. Cada movimiento toma ${s} segundos.` },
      { tipo: 'regla', texto: `Los ${n - 1} de encima se mudan a B, pasa el grande y los ${n - 1} vuelven encima: dos mudanzas y un movimiento.`, dibujo: torre([[n], enTorre(n - 1), []], n, { tope: n, mueve: [0, 2] }) },
      { tipo: 'cuentas', texto: `Después multiplico por los ${s} segundos de cada movimiento.`, ecuacion: [TN(n), ` = 2 · ${antes} + 1 = `, F(M)] },
      { tipo: 'sentido', texto: `Son ${M} · ${s} = ${num(M * s)} segundos. Con un disco menos serían ${num(antes * s)}: algo menos de la mitad.`, dibujo: fig },
    ];
    if (c.tipo === 'faltan') return [
      { tipo: 'pide', texto: 'Piden los movimientos que quedan, no los de toda la mudanza.' },
      { tipo: 'datos', texto: `La torre tiene ${n} discos y ya van ${k} movimientos.` },
      { tipo: 'regla', texto: 'Hallo el mínimo de toda la mudanza y le quito lo ya hecho.' },
      { tipo: 'cuentas', texto: `Al total le resto los ${k} hechos: ${M} − ${k} = ${M - k}.`, ecuacion: [TN(n), ' = ', { sup: ['2', String(n)] }, ` − 1 = ${2 ** n} − 1 = `, F(M)] },
      { tipo: 'sentido', texto: k < antes ? `El disco grande pasa en el movimiento ${antes + 1}. Todavía no pasó: falta más de la mitad.` : k > antes ? `El disco grande pasa en el movimiento ${antes + 1}. Ya pasó: falta menos de la mitad.` : 'Va justo a la mitad.' },
    ];
    return [
      { tipo: 'pide', texto: 'Piden cuántos discos tenía la torre. Es la cuenta al revés: del tiempo a los discos.' },
      { tipo: 'datos', texto: `Tardó ${num(s * M)} segundos, a ${s} segundos por movimiento.`, ecuacion: [`${num(s * M)} ÷ ${s} = `, F(M)] },
      { tipo: 'regla', texto: 'El mínimo es una potencia de 2 menos 1. Entonces le sumo 1 y busco la potencia.' },
      { tipo: 'cuentas', texto: `Son ${n} factores de 2: la torre tenía ${n} discos.`, ecuacion: [`${M} + 1 = ${M + 1} = `, { sup: ['2', String(n)] }] },
      { tipo: 'sentido', texto: `Compruebo con el disco grande: dos mudanzas de ${n - 1} discos y uno más.`, ecuacion: [`2 · ${antes} + 1 = `, F(M)], dibujo: fig },
    ];
  }
  const resp2 = c => (c.tipo === 'tiempo' ? [segundos(c.s * c.M)] : c.tipo === 'faltan' ? [F(plural(c.M - c.k, 'movimiento', 'movimientos'))] : [plural(c.n, 'disco', 'discos')]);
  const fig2 = c => (c.tipo === 'discos' ? undefined : c.tipo === 'faltan' ? torre([enTorre(c.n), [], []], c.n, { tope: c.n, pie: 'La torre antes de empezar' }) : torre([enTorre(c.n), [], []], c.n, { tope: c.n }));
  const sinVacio = o => { for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k]; return o; };

  const hanoi = {
    id: 'torre-que-se-muda',
    titulo: 'La torre que se muda',
    pregunta: '¿Cuántos movimientos cuesta cada disco más?',
    temas: ['Traslado de fichas y figuras'],
    pieza: PZ,
    aprendizaje: 'El mínimo de una torre sale del mínimo de la torre con un disco menos, porque los de encima se mudan dos veces.',
    actividad: 'Mudar torres de 1 a 5 discos y contar los movimientos.',
    // Lee: el juego y sus reglas. No dice cómo crece el mínimo (eso se predice).
    lee: {
      tarjetas: [
        { titulo: 'La torre de Hanói', texto: 'Este juego de madera tiene tres palos, A, B y C, y una torre de discos de distinto tamaño. Lo inventó el matemático francés Édouard Lucas y se vendió en París desde 1883.',
          pieza: PZ, dibujo: torre([enTorre(4), [], []], 4, { tope: 4 }) },
        { titulo: 'Las reglas', texto: ['Se mueve un disco por vez, siempre el de arriba. Un disco grande nunca va sobre uno más chico. La meta es pasar toda la torre del palo A al palo C. En el dibujo, el ', H('disco grande'), ' es el de más abajo.'] },
        { titulo: 'Qué es un movimiento', texto: 'Cada vez que sacas un disco de un palo y lo dejas en otro, haces un movimiento. El mínimo es la menor cantidad de movimientos que logra la mudanza.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mira la torre al inicio, cuando va a pasar el disco grande y al final. Fíjate dónde esperan los de encima y cuántos movimientos van en cada momento.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Cambia los discos y el momento. Cuenta los movimientos.',
      mision: {
        texto: 'Muestra 4 discos justo cuando va a pasar el grande.',
        logrado: v => v.n === 4 && v.fase === 'grande',
        bien: ['Listo: los 3 de encima esperan en B, y el palo C está libre.'],
      },
      voz: 'Mira dónde esperan los de encima.',
      leyenda: [
        { s: H('■'), t: 'el disco grande, el de abajo' },
        { s: Q('■'), t: 'los discos de encima' },
      ],
      controles: [
        { id: 'n', etiqueta: 'Discos', min: 1, max: 5, paso: 1, inicio: 2, decimales: 0, color: 'c-h' },
        { id: 'fase', etiqueta: 'Momento', opciones: Object.keys(FASES).map(k => ({ valor: k, texto: FASES[k] })), inicio: 'inicio' },
      ],
      dibujo: JUEGO2,
      lectura: v => ['Movimientos hechos: ', F(hechos2(v)), ` de ${minMov(v.n)}`],
      minimo: 4,
      // La cima de la torre se sube o se baja donde está la torre entera (o, a la mitad, en los de encima, que son n − 1): cada
      // piso es un disco. La manija va en el palo, justo encima del último disco, para no tapar su número (lector en frío, 23 dic).
      arrastres: [{ id: 'cima', etiqueta: 'cima de la torre', color: 'c-h',
        donde: v => { const g = Kit.piezas[PZ].geometria(JUEGO2(v).datos); return sobre(v.fase === 'grande' ? g.cima(1, v.n - 1) : g.cima(v.fase === 'fin' ? 2 : 0, v.n)); },
        mover: (pt, v) => { const g = Kit.piezas[PZ].geometria(JUEGO2(v).datos); return { n: (g.piso - pt.y - SOBRE) / g.dh + (v.fase === 'grande' ? 1 : 0) }; } }],
    },
    predice: {
      pregunta: 'Con 5 discos el mínimo es 31 movimientos. Pones un disco más grande debajo de todos. ¿Cuál es el mínimo con 6 discos?',
      datos: ['Mínimo con 5 discos: 31 movimientos.', D_TORRE],
      voz: 'Piensa qué hace falta para mover el de abajo.',
      opciones: [
        { id: 'suma', texto: '32 movimientos', error: 'RMT-TRS-6', siFuera: 'Sumaste solo el movimiento del disco nuevo. Pero para sacarlo hay que mudar antes los 5 de encima, y después volver a ponerlos.' },
        { id: 'cuad', texto: '36 movimientos', error: 'RMT-TRS-5', siFuera: '36 es 6 · 6. Con 5 discos esa cuenta daría 25, y el mínimo es 31.' },
        { id: 'doble', texto: '62 movimientos', error: 'RMT-TRS-6', siFuera: 'Bien que los 5 de encima se mudan dos veces. Falta contar el movimiento del disco nuevo.' },
        { id: 'c', texto: '63 movimientos', correcta: true },
      ],
      dibujo: torre([enTorre(6), [], []], 6, { tope: 6, reservaPie: true }),
      revelar: torre([[], [], enTorre(6)], 6, { tope: 6, pie: '31 + 1 + 31 = 63' }),
      coincide: 'Coincide: 31 para sacar los de encima, 1 para el grande y 31 para volver a ponerlos.',
      noCoincide: 'Cuenta por partes: antes del grande, el grande y después del grande.',
    },
    mira: {
      haz: ['Muda los 5 de encima', 'Pasa el disco grande', 'Vuelve a mudar los 5'],
      busca: { 3: { pregunta: 'Falta pasar los 5 de B a C. ¿Cuántos movimientos más?', opciones: [{ id: 'uno', texto: '1', no: 'Se mueve un disco por vez, y son 5 discos.' }, { id: 'cinco', texto: '5', no: 'Con uno por disco quedarían los grandes sobre los chicos, y eso no vale.' }, { id: 'todos', texto: '31', si: true }] } },
      pieza: PZ,
      datos: torre([], 6, { tope: 6, palos: undefined, versiones: [
        { palos: [enTorre(6), [], []] }, { palos: [[6], enTorre(5), []] }, { palos: [[], enTorre(5), [6]], mueve: [0, 2] }, { palos: [[], [], enTorre(6)] }] }).datos,
      voz: 'Los de encima viajan dos veces.',
      pasos: [
        { estado: { corte: 0 }, texto: ['El ', H('disco grande'), ' no se puede mover: tiene 5 encima.'] },
        { estado: { corte: 1 }, texto: [Q('Los 5 de encima'), ' se mudan a B. Es la mudanza de 5 discos, con otro palo de llegada.'], ecuacion: [TN(5), ' = 31'] },
        { estado: { corte: 2 }, texto: 'Ahora C está libre y el grande pasa con un solo movimiento.', ecuacion: ['31 + ', H('1'), ' = 32'] },
        { estado: { corte: 3 }, texto: 'Los 5 vuelven a ponerse encima del grande: otros 31.', ecuacion: [TN(6), ' = 32 + 31 = ', F('63')] },
      ],
    },
    regla: {
      texto: 'Con n discos, los n − 1 de encima se mudan dos veces y el grande, una. Por eso el mínimo, T(n), es el doble del anterior más 1. Desde un solo disco, eso da 1, 3, 7, 15…: siempre una potencia de 2 menos 1, T(n) = 2ⁿ − 1.',
      ecuacion: [TN('n'), ' = 2 · ', Q('T(n − 1)'), ' + ', H('1')],
      dibujo: torre([[4], enTorre(3), []], 4, { tope: 4, mueve: [0, 2] }),
      condicion: 'hay solo tres palos, se mueve un disco por vez y nunca va uno grande sobre uno chico.',
      voz: 'El doble del anterior, más uno.',
    },
    mundo: {
      hecho: 'La hoja de 1883 que ofrecía un millón de francos',
      parrafos: [
        'La torre de Hanói se vendía en París en 1883 con ocho discos de madera y una hoja de instrucciones. La hoja dice que, a un movimiento por segundo, mudar esos ocho discos toma más de cuatro minutos.',
        'En broma, la misma hoja ofrecía un millón de francos a quien mudara a mano una torre de 64 discos. Nadie podía cobrarlo, porque harían falta 18 446 744 073 709 551 615 movimientos. Según la hoja, eso toma más de cinco mil millones de siglos.',
      ],
      figura: torre([enTorre(8), [], []], 8, { tope: 8, pie: 'La torre de 1883: ocho discos' }),
      pregunta: {
        texto: 'Con ocho discos bastan 255 movimientos. ¿Cuántos hacen falta con nueve?',
        opciones: [
          { id: 'c', texto: '511', correcta: true },
          { id: 'suma', texto: '256', error: 'RMT-TRS-6', siFuera: 'Sumaste solo el movimiento del disco nuevo. Los ocho de encima tienen que mudarse antes y volver después.' },
          { id: 'doble', texto: '510', error: 'RMT-TRS-6', siFuera: 'Bien que los ocho de encima se mudan dos veces. Falta el movimiento del disco nuevo.' },
        ],
        porque: 'Los ocho de encima se mudan dos veces y el nuevo, una: 2 · 255 + 1 = 511.',
      },
      // Fuente abierta el 23 dic 2026 (traducción de la hoja original, páginas 1 y 2): «At one move per second it requires more
      // than four minutes to move a tower of eight disks»; «18 446 744 073 709 551 615 which would require more than five billion
      // centuries» (billion inglés: mil millones). Cuenta aparte: 2⁶⁴ − 1 segundos son unos 5,8 mil millones de siglos.
      fuente: 'Hoja de instrucciones de La Tour d’Hanoï (1883), en la versión en inglés que publica P. Stockmeyer, College of William & Mary.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = caso2(azar(s + 900), ['tiempo', 'faltan', 'discos'][s % 3], 'r');
        return sinVacio({ enunciado: enun2(c), datos: datos2(c), dibujo: fig2(c), pasos: pasos2(c), respuesta: resp2(c) });
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 tiempo mínimo · 1 cuántos faltan · 2 cuántos discos tenía.
    ahoraTu: {
      pieza: PZ,
      voz: 'Usa la torre con un disco menos.',
      generar(s) {
        const c = caso2(azar(s), ['tiempo', 'faltan', 'discos'][s % 3], 'a'), { n, M, antes, k } = c;
        return sinVacio({ pregunta: enun2(c), datos: datos2(c), dibujo: fig2(c), opciones: ops2(c),
          solucion: c.tipo === 'tiempo' ? { texto: `Con ${n} discos son ${M} movimientos, a ${c.s} segundos cada uno.`, ecuacion: [TN(n), ` = 2 · ${antes} + 1 = `, F(M)], dibujo: torre([[n], enTorre(n - 1), []], n, { tope: n, mueve: [0, 2] }) }
            : c.tipo === 'faltan' ? { texto: `De los ${M} movimientos ya hizo ${k}: faltan ${M - k}.`, ecuacion: [TN(n), ' = ', { sup: ['2', String(n)] }, ' − 1 = ', F(M)] }
              : { texto: `Hizo ${num(c.s * M)} ÷ ${c.s} = ${M} movimientos. Más 1 son ${M + 1}, que es 2 multiplicado ${n} veces.`, dibujo: torre([enTorre(n), [], []], n, { tope: n }) } });
      },
    },
  };

  // ---------- Ejemplos de «La torre que se muda» ----------
  // cta: lo que se cuenta, para rehacerlo aparte con la búsqueda exhaustiva: { tipo, n, … }. El valor sale de minMov().
  const VAL2 = {
    min: c => minMov(c.n), grandeVeces: () => 1, discos: c => c.n, turno: c => minMov(c.n - 1) + 1, faltan: c => minMov(c.n) - c.k,
    tiempo: c => c.s * minMov(c.n), max: c => { let n = 1; while (minMov(n + 1) <= c.tope) n++; return n; }, mas: c => minMov(c.n) - minMov(c.n - 1), dos: c => minMov(c.n) + minMov(c.m),
  };
  function ej2(o) {
    const v = VAL2[o.cta.tipo](o.cta), resp = o.u(v);
    CUENTAS.push(Object.assign({ idea: 2, titulo: o.titulo, respuesta: resp }, o.cta));
    if (o.cta.tipo === 'faltan') USADOS.add(`faltan ${o.cta.n} ${o.cta.k}`);
    if (o.cta.tipo === 'tiempo' || o.cta.tipo === 'discos') USADOS.add(`${o.cta.tipo} ${o.cta.n} ${o.cta.s}`);
    return armar(Object.assign({ resp, color: ['movimientos', 'movimiento'].includes(resp.split(' ')[1]) ? F : null, datos: [D_TORRE, D_TN], figura: o.sinFig ? undefined : torre([enTorre(o.cta.n), [], []], o.cta.n, Object.assign({ tope: o.cta.n }, o.cta.tipo === 'faltan' ? { pie: 'La torre antes de empezar' } : {})) }, o));
  }
  const mv = v => plural(v, 'movimiento', 'movimientos'), di = v => plural(v, 'disco', 'discos');
  hanoi.ejemplos = [
    ej2({ nivel: 1, titulo: 'La torre de dos discos', espera: '3 movimientos', u: mv, cta: { tipo: 'min', n: 2 }, enun: '¿Cuál es el mínimo de movimientos para mudar una torre de 2 discos de A a C?', datos: [D_TORRE],
      sol: [{ texto: 'El chico pasa a B, el grande pasa a C y el chico vuelve encima: 1 + 1 + 1 = 3.' }] }),
    ej2({ nivel: 1, titulo: 'De dos a tres discos', espera: '7 movimientos', u: mv, cta: { tipo: 'min', n: 3 }, enun: 'Mudar 2 discos cuesta 3 movimientos como mínimo. ¿Cuánto cuesta mudar 3 discos?',
      sol: [{ texto: 'Los 2 de encima se mudan dos veces y el grande, una.', ecuacion: [TN(3), ' = 2 · 3 + 1 = ', F('7')] }] }),
    ej2({ nivel: 1, titulo: 'El turno del disco grande', espera: '1 vez', u: v => (v === 1 ? '1 vez' : `${v} veces`), cta: { tipo: 'grandeVeces', n: 4 }, enun: 'En la mudanza mínima de una torre de 4 discos, ¿cuántas veces se mueve el disco grande?', datos: [D_TORRE],
      sol: [{ texto: 'Pasa de A a C cuando los otros 3 esperan en B. Ahí ya quedó en su sitio, debajo de todos, y no se mueve más.' }] }),
    ej2({ nivel: 1, titulo: 'Con la potencia de 2', espera: '127 movimientos', u: mv, cta: { tipo: 'min', n: 7 }, enun: '¿Cuál es el mínimo de movimientos para mudar una torre de 7 discos?', datos: [D_TORRE, D_POT],
      sol: [{ texto: 'La potencia de 2 lleva como exponente la cantidad de discos.', ecuacion: [TN(7), ' = ', { sup: ['2', '7'] }, ' − 1 = 128 − 1 = ', F('127')] }] }),
    ej2({ nivel: 1, titulo: 'Un disco menos', espera: '255 movimientos', u: mv, cta: { tipo: 'min', n: 8 }, enun: 'Mudar una torre de 9 discos pide 511 movimientos como mínimo. ¿Cuántos pide una de 8?',
      sol: [{ texto: 'Del 511 se quita el movimiento del grande, y queda dos veces la torre de 8.', ecuacion: ['(511 − 1) ÷ 2 = ', F('255')] }] }),
    ej2({ nivel: 2, titulo: 'De los movimientos a los discos', espera: '6 discos', u: di, sinFig: true, cta: { tipo: 'discos', n: 6, s: 1 }, enun: 'Ana mudó una torre con 63 movimientos, el mínimo posible. ¿Cuántos discos tenía la torre?', datos: [D_TORRE, D_POT],
      sol: [{ texto: 'Al mínimo le falta 1 para ser una potencia de 2.', ecuacion: ['63 + 1 = 64 = ', { sup: ['2', '6'] }] }, { texto: 'El exponente es la cantidad de discos.' }] }),
    ej2({ nivel: 2, titulo: 'Cuándo pasa el grande', espera: 'En el movimiento 16', u: v => `En el movimiento ${v}`, cta: { tipo: 'turno', n: 5 }, enun: 'En la mudanza mínima de una torre de 5 discos, ¿en qué movimiento pasa el disco grande?', datos: [D_TORRE, 'Con 4 discos, el mínimo es 15 movimientos.'],
      sol: [{ texto: 'Antes hay que mudar los 4 de encima a B: son 15 movimientos.' }, { texto: 'El grande pasa en el siguiente: 15 + 1 = 16.' }] }),
    ej2({ nivel: 2, titulo: 'Lo que falta por mover', espera: '11 movimientos', u: mv, cta: { tipo: 'faltan', n: 5, k: 20 }, enun: 'Beto muda una torre de 5 discos con el mínimo de movimientos. Ya hizo 20. ¿Cuántos le faltan?', datos: [D_TORRE, D_POT],
      sol: [{ texto: 'Primero, el total de la mudanza.', ecuacion: [TN(5), ' = 32 − 1 = ', F('31')] }, { texto: 'Le quito los ya hechos: 31 − 20 = 11.' }] }),
    ej2({ nivel: 2, titulo: 'La torre y el reloj', espera: '126 segundos', u: segundos, cta: { tipo: 'tiempo', n: 6, s: 2 }, enun: 'Ana tarda 2 segundos en cada movimiento. ¿Cuántos segundos necesita, como mínimo, para mudar 6 discos?', datos: [D_TORRE, D_POT],
      sol: [{ texto: 'Con 6 discos, el mínimo es una potencia de 2 menos 1.', ecuacion: [TN(6), ' = 64 − 1 = ', F('63')] }, { texto: 'A 2 segundos cada uno: 63 · 2 = 126 segundos.' }] }),
    ej2({ nivel: 2, titulo: 'Lo que cuesta un disco más', espera: '32 movimientos', u: mv, cta: { tipo: 'mas', n: 6 }, enun: '¿Cuántos movimientos más pide una torre de 6 discos que una de 5?', datos: [D_TORRE, 'T(n) = 2ⁿ − 1: movimientos mínimos con n discos.'],
      sol: [{ texto: 'Resto los dos mínimos.', ecuacion: [TN(6), ' − ', TN(5), ' = 63 − 31 = ', F('32')] }, { texto: 'Es el movimiento del grande y otra mudanza de 5: 1 + 31.' }] }),
    ej2({ nivel: 3, titulo: 'De nueve a diez discos', espera: '1023 movimientos', letra: 'D', u: mv, sinFig: true, cta: { tipo: 'min', n: 10 }, enun: 'Mudar 9 discos pide 511 movimientos como mínimo. ¿Cuántos pide mudar 10 discos?',
      alts: [['100 movimientos', 'multiplica 10 · 10'], ['512 movimientos', 'suma solo el disco nuevo'], ['568 movimientos', 'reparte 511 entre 9 discos y suma una parte'], ['1023 movimientos'], ['1533 movimientos', 'muda los de encima tres veces']],
      sol: [{ texto: 'Los 9 de encima se mudan dos veces y el grande, una.', ecuacion: [TN(10), ' = 2 · 511 + 1 = ', F('1023')] }] }),
    ej2({ nivel: 3, titulo: 'Hasta dónde alcanza', espera: '6 discos', letra: 'B', u: di, sinFig: true, cta: { tipo: 'max', n: 6, tope: 100 }, enun: 'Beto tiene permitidos 100 movimientos. ¿Cuál es la torre más alta que puede mudar?', datos: [D_TORRE, D_POT],
      alts: [['5 discos', 'pide 31, pero todavía sobran para una más alta'], ['6 discos'], ['7 discos', 'pide 127 movimientos, más de 100'], ['10 discos', 'sale de 10 · 10 = 100'], ['50 discos', 'reparte dos movimientos por disco']],
      sol: [{ texto: 'Con 6 discos bastan 64 − 1 = 63 movimientos: alcanza.' }] }),
    ej2({ nivel: 3, titulo: 'El turno del disco ocho', espera: 'En el movimiento 128', letra: 'C', u: v => `En el movimiento ${v}`, cta: { tipo: 'turno', n: 8 }, enun: 'En la mudanza mínima de una torre de 8 discos, ¿en qué movimiento pasa el disco grande?', datos: [D_TORRE, D_POT],
      alts: [['En el movimiento 8', 'cuenta los discos'], ['En el movimiento 64', 'usa la torre de 6 encima, y son 7'], ['En el movimiento 128'], ['En el movimiento 248', 'resta 7 al total'], ['En el movimiento 255', 'es el último']],
      sol: [{ texto: 'Los 7 de encima se mudan antes: son 128 − 1 = 127 movimientos. El grande va en el siguiente.' }] }),
    ej2({ nivel: 3, titulo: 'Dos juegos a la vez', espera: '46 movimientos', letra: 'A', u: mv, sinFig: true, cta: { tipo: 'dos', n: 4, m: 5 }, enun: 'Ana muda una torre de 4 discos y Beto, en otro juego, una de 5. ¿Cuántos movimientos hacen entre los dos, como mínimo?', datos: [D_TORRE, D_POT],
      alts: [['46 movimientos'], ['48 movimientos', 'suma 16 + 32 y olvida restar 1 en cada torre'], ['41 movimientos', 'suma 4 · 4 + 5 · 5'], ['62 movimientos', 'toma dos torres de 5'], ['511 movimientos', 'junta los 9 discos en una torre']],
      sol: [{ texto: 'Son dos mudanzas separadas: cada una con su mínimo.', ecuacion: [TN(4), ' + ', TN(5), ' = 15 + 31 = ', F('46')] }] }),
    ej2({ nivel: 3, titulo: 'Cien movimientos después', espera: '27 movimientos', letra: 'E', u: mv, cta: { tipo: 'faltan', n: 7, k: 100 }, enun: 'Beto muda una torre de 7 discos con el mínimo de movimientos. Ya hizo 100. ¿Cuántos le faltan?', datos: [D_TORRE, D_POT],
      alts: [['100 movimientos', 'son los ya hechos'], ['127 movimientos', 'es toda la mudanza'], ['155 movimientos', 'usa la torre de 8'], ['28 movimientos', 'olvida restar 1 a la potencia'], ['27 movimientos']],
      sol: [{ texto: 'El total es 128 − 1 = 127 movimientos. Faltan 127 − 100 = 27.' }] }),
  ];

  // ====================================================================================================================
  // ---------- Idea 3: pasar un número de un grupo a otro ----------
  // Objeto de la primera pantalla: las cartas con puntos de Ana y Beto (rm-traslados, «cartas»). Cambia: qué carta pasa. ·
  // Permanece: las demás cartas y el total de puntos. · Progresa: la diferencia de las sumas. · Se reserva: la carta que
  // iguala (Predice, con otras cartas). · Debe verse: lo que sale de una suma entra en la otra.
  const ANA = [9, 7, 6, 5, 3], BETO = [8, 4, 6];               // el juego y la mesa: 30 y 18
  const ANA_P = [8, 4, 2, 9, 3], BETO_P = [7, 6, 5];           // Predice y «Mira»: 26 y 18
  const cartas = (ana, beto, extra = {}) => ({ pieza: PZ, estado: {}, datos: Object.assign({ escena: 'cartas', ana, beto, tope: suma(ana) + 6 }, extra) });
  const barras = (sa, sb, extra = {}) => ({ pieza: PZ, estado: {}, datos: Object.assign({ escena: 'cartas', sumas: [sa, sb], tope: Math.max(sa, sb), verDif: false }, extra) });
  const D_PASA = 'Si Ana pasa p, la diferencia de las sumas cambia en 2 · p.';
  const puntos = v => plural(v, 'punto', 'puntos');
  const JUEGO3 = v => cartas(ANA, BETO, { pasa: [v.p] });
  const quien = (sa, sb) => (sa === sb ? 'están iguales' : `${sa > sb ? 'Ana' : 'Beto'} tiene ${num(Math.abs(sa - sb))} más`);
  const clave3 = (a, b) => `${a.slice().sort((x, y) => x - y)}|${b.slice().sort((x, y) => x - y)}`;
  USADOS.add(clave3(ANA, BETO)); USADOS.add(clave3(ANA_P, BETO_P));
  // Manija de la carta que pasó a Beto: sobre la fila de Ana elige la carta más cercana (de las que se pueden pasar).
  function manijaPasa(datosDe, ctl, valores, posEnBeto, id = 'ficha-que-pasa', A = ANA) {
    return { id, etiqueta: 'carta que pasa de Ana a Beto', color: 'c-i',
      donde: v => { const q = Kit.piezas[PZ].geometria(datosDe(v)).filas[1][posEnBeto(v)]; return { x: 2 * q.cx - q.x, y: q.y }; },   // esquina de arriba a la derecha: no tapa el número
      mover: (pt, v) => {
        const g = Kit.piezas[PZ].geometria(datosDe(v)), yA = g.filas[0][0].cy, yB = g.filas[1][0].cy;
        if (pt.y > (yA + yB) / 2) return { [ctl]: v[ctl] };
        let mejor = v[ctl], dmin = Infinity;
        A.forEach((x, k) => { if (!valores.includes(x)) return; const dd = Math.abs(g.filas[0][k].cx - pt.x); if (dd < dmin) { dmin = dd; mejor = x; } });
        return { [ctl]: mejor };
      } };
  }
  function caso3(r, tipo, q) {
    for (let i = 0; i < 9000; i++) {
      let c;
      if (tipo === 'igualar') {
        const A = r.barajar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, r.ent(4, 5)), B = r.barajar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, r.ent(3, 4));
        const sa = suma(A), sb = suma(B), D = sa - sb, p = D / 2;
        if (D <= 0 || D % 2 || !A.includes(p) || B.includes(p) || !nuevo(clave3(A, B), q)) continue;
        c = { tipo, A, B, sa, sb, D, p };
      } else if (tipo === 'meta') {
        const p = r.ent(4, 20), m = 2 * r.ent(1, 6), D = 2 * p - m, sb = r.ent(10, 40), sa = sb + D;
        if (D < 4 || D === m || p >= sa || !nuevo(`meta ${sa} ${sb} ${m}`, q)) continue;
        c = { tipo, sa, sb, D, m, p };
      } else {
        const b = r.ent(2, 9), k = r.ent(3, 12), D = 2 * k, p = k + b, sb = r.ent(b + 6, 40), sa = sb + D;
        if (k === b || p >= sa || !nuevo(`cambio ${sa} ${sb} ${b}`, q)) continue;
        c = { tipo, sa, sb, D, b, k, p };
      }
      if (ops3(c).length < 4) continue;
      return c;
    }
    throw new Error('idea 3: no salió un caso');
  }
  const enun3 = c => (c.tipo === 'igualar' ? `Ana tiene las cartas ${lista(c.A)}. Beto tiene las cartas ${lista(c.B)}. ¿Qué carta pasa Ana a Beto para que las dos sumas queden iguales?`
    : c.tipo === 'meta' ? `Ana tiene ${c.sa} puntos y Beto, ${c.sb}. ¿Cuántos puntos pasa Ana a Beto para que Beto quede con ${c.m} más que ella?`
      : `Ana tiene ${c.sa} puntos y Beto, ${c.sb}. Beto le da a Ana una carta de ${c.b} puntos. ¿De cuántos puntos es la carta que Ana le da a Beto, si quedan iguales?`);
  const datos3 = c => (c.tipo === 'igualar' ? [`Ana suma ${c.sa} puntos y Beto suma ${c.sb}.`, D_PASA] : c.tipo === 'meta' ? [D_PASA] : ['p: lo que Ana da menos lo que recibe.', 'La diferencia de las sumas cambia en 2 · p.']);
  function ops3(c) {
    const { D, p, m, b, k } = c;
    if (c.tipo === 'igualar') return ops(num(p), [
      { id: 'dif', texto: num(D), error: 'RMT-TRS-8', siFuera: `${D} es toda la diferencia. Si Ana pasa ${D}, pierde ${D} y Beto gana ${D}: la diferencia cambia en ${2 * D} y se da vuelta.` },
    ].concat(c.A.filter(v => v !== p).sort((x, y) => Math.abs(x - p) - Math.abs(y - p)).map((v, i) => ({ id: `a${i}`, texto: num(v), error: 'RMT-TRS-9', siFuera: `La carta ${v} cambia la diferencia en ${2 * v}, y hace falta que cambie en ${D}.` }))));
    if (c.tipo === 'meta') return opsNum(p, [
      { id: 'igual', v: D / 2, error: 'RMT-TRS-12', siFuera: `Con ${num(D / 2)} las sumas quedan iguales. Falta que Beto quede ${m} por encima.` },
      { id: 'todo', v: D + m, error: 'RMT-TRS-8', siFuera: `Bien lo que debe cambiar la diferencia: ${D} + ${m} = ${D + m}. Pero cada punto que pasa la cambia en 2: se divide entre 2.` },
      { id: 'dif', v: D, error: 'RMT-TRS-8', siFuera: `Si Ana pasa ${D}, Beto queda con ${D} más que ella, no con ${m}.` },
      { id: 'mas', v: D / 2 + m, error: 'RMT-TRS-12', siFuera: `Igualaste con ${num(D / 2)} y después pasaste ${m} más. Pero esos ${m} abren una diferencia de ${2 * m}.` },
    ], puntos);
    return opsNum(p, [
      { id: 'sin', v: k, error: 'RMT-TRS-12', siFuera: `${k} iguala las sumas si Beto no da nada. Pero Ana recibe ${b}: tiene que dar también esos ${b}.` },
      { id: 'dif', v: D + b, error: 'RMT-TRS-8', siFuera: `Bien que cuentas los ${b} que recibe. Pero de la diferencia, ${D}, solo pasa la mitad.` },
      { id: 'menos', v: Math.abs(k - b), error: 'RMT-TRS-12', siFuera: `Restaste ${b} en vez de sumarlos. Lo que Ana recibe la aleja de Beto: tiene que dar más, no menos.` },
      { id: 'todo', v: D, error: 'RMT-TRS-8', siFuera: `${D} es la diferencia del inicio. Falta dividirla entre 2 y sumar los ${b} que Ana recibe.` },
    ], puntos);
  }
  const fig3 = (c, extra) => (c.tipo === 'igualar' ? cartas(c.A, c.B, Object.assign({ verDif: false }, extra)) : barras(c.sa, c.sb, extra));
  function fin3(c) {
    if (c.tipo === 'igualar') return cartas(c.A, c.B, { pasa: [c.p] });
    const n = c.tipo === 'meta' ? c.p : c.k;
    return barras(c.sa - n, c.sb + n, { tope: c.sa, verDif: true });
  }
  function pasos3(c) {
    const { sa, sb, D, p, m, b, k } = c, dif = { tipo: 'datos', texto: 'Resto las dos sumas del inicio.', ecuacion: [O('diferencia'), ` = ${sa} − ${sb} = `, O(D)] };
    if (c.tipo === 'igualar') return [
      { tipo: 'pide', texto: 'Piden la carta que deja las dos sumas iguales, es decir, con diferencia 0.' },
      dif,
      { tipo: 'regla', texto: ['La carta que pasa, ', Q('p'), ', sale de la suma de Ana y entra en la de Beto. La diferencia baja dos veces ese número.'] },
      { tipo: 'cuentas', texto: 'Toda la diferencia tiene que desaparecer: pasa la mitad.', ecuacion: ['2 · ', Q('p'), ` = ${D}   →   `, Q('p'), ` = ${D} ÷ 2 = `, Q(p)] },
      { tipo: 'sentido', texto: `Ana queda en ${sa} − ${p} = ${sa - p}, y Beto, en ${sb} + ${p} = ${sb + p}. Son iguales.`, dibujo: fin3(c) },
    ];
    if (c.tipo === 'meta') return [
      { tipo: 'pide', texto: `Piden cuánto pasa Ana para que Beto termine con ${m} puntos más que ella.` },
      dif,
      { tipo: 'regla', texto: `La diferencia baja de ${D} a 0 y después se abre ${m} hacia el otro lado. En total cambia ${D} + ${m} = ${D + m}.` },
      { tipo: 'cuentas', texto: 'Cada punto que pasa cambia la diferencia en 2.', ecuacion: ['2 · ', Q('p'), ` = ${D + m}   →   `, Q('p'), ' = ', Q(p)] },
      { tipo: 'sentido', texto: `Ana queda en ${sa} − ${p} = ${sa - p}, y Beto, en ${sb} + ${p} = ${sb + p}. Beto tiene ${m} más.`, dibujo: fin3(c) },
    ];
    return [
      { tipo: 'pide', texto: 'Piden los puntos de la carta que Ana da. También recibe una.' },
      dif,
      { tipo: 'regla', texto: ['Cuenta lo que Ana da menos lo que recibe: eso es ', Q('p'), '. Para igualar, tiene que ser la mitad de la diferencia.'] },
      { tipo: 'cuentas', texto: `Ana tiene que dar ${k} puntos más de los que recibe: ${k} + ${b} = ${p}.`, ecuacion: [Q('p'), ` = ${D} ÷ 2 = `, Q(k)] },
      { tipo: 'sentido', texto: `Ana queda en ${sa} − ${p} + ${b} = ${sa - p + b}, y Beto, en ${sb} − ${b} + ${p} = ${sb - b + p}. Son iguales.`, dibujo: fin3(c) },
    ];
  }
  const resp3 = c => [Q(c.tipo === 'igualar' ? num(c.p) : puntos(c.p))];

  const numeros = {
    id: 'pasar-un-numero',
    titulo: 'Un número cambia de grupo',
    pregunta: 'Si un número pasa de un grupo a otro, ¿cuánto cambia la diferencia de las sumas?',
    temas: ['Traslado de números'],
    pieza: PZ,
    aprendizaje: 'El número que pasa se resta en una suma y se suma en la otra: cuenta dos veces en la diferencia.',
    actividad: 'Pasar cartas de Ana a Beto y mirar sus sumas.',
    // Lee: las sumas y la diferencia. No dice cuánto cambia la diferencia ni qué carta iguala (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Las cartas de Ana y Beto', texto: 'Ana y Beto juegan con cartas que tienen puntos. La suma de las cartas de cada uno es su puntaje.',
          pieza: PZ, dibujo: cartas([10, 5, 2], [6, 4, 1], { barras: false }) },
        { titulo: 'La diferencia', texto: ['Para compararlos se restan las dos sumas. Esa ', O('diferencia'), ' dice cuántos puntos más tiene el que va ganando. Si es 0, están iguales.'],
          pieza: PZ, dibujo: barras(17, 11, { verDif: true, tope: 20 }) },
        { titulo: 'Qué mirar al jugar', texto: 'Ana le pasa una carta a Beto. El total de puntos de los dos no cambia, porque nadie saca ni agrega cartas. Mira qué le pasa a cada suma y qué le pasa a la diferencia.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Antes, Ana tenía 30 puntos y Beto, 18. Elige qué carta pasa.',
      mision: {
        texto: 'Deja a Beto con 6 más que Ana.',
        logrado: v => suma(BETO) + v.p - (suma(ANA) - v.p) === 6,
        bien: ['Listo: Ana quedó con 21 y Beto con 27.'],
      },
      voz: 'Mira las dos barras a la vez.',
      leyenda: [
        { s: Q('■'), t: 'la carta que pasa a Beto' },
        { s: O('┅'), t: 'la diferencia de las sumas' },
      ],
      controles: [{ id: 'p', etiqueta: 'Carta que pasa', opciones: [3, 5, 7, 9].map(v => ({ valor: v, texto: String(v) })), inicio: 3 }],
      dibujo: JUEGO3,
      lectura: v => { const a = suma(ANA) - v.p, b = suma(BETO) + v.p; return [`Ana ${a} · Beto ${b}: ${quien(a, b)}`]; },
      minimo: 3,
      arrastres: [manijaPasa(v => JUEGO3(v).datos, 'p', [3, 5, 7, 9], () => BETO.length)],
    },
    predice: {
      pregunta: 'Reparten otra vez: Ana suma 26 puntos y Beto, 18. ¿Qué carta tiene que pasar Ana para que las dos sumas queden iguales?',
      datos: ['Cartas de Ana: 8, 4, 2, 9 y 3.', 'Cartas de Beto: 7, 6 y 5.'],
      voz: 'Piensa qué le pasa a cada suma.',
      opciones: [
        { id: 'dif', texto: 'La 8', error: 'RMT-TRS-8', siFuera: 'Con la 8, Ana baja a 18, pero Beto sube a 26: ahora Beto tiene 8 más.' },
        { id: 'c', texto: 'La 4', correcta: true },
        { id: 'tres', texto: 'La 3', error: 'RMT-TRS-9', siFuera: 'Con la 3, Ana queda con 23 y Beto con 21: todavía hay 2 de diferencia.' },
        { id: 'mayor', texto: 'La 9', error: 'RMT-TRS-9', siFuera: 'Con la 9, Ana queda con 17 y Beto con 27: Beto pasa a tener 10 más.' },
      ],
      dibujo: cartas(ANA_P, BETO_P, { verDif: false }),
      revelar: cartas(ANA_P, BETO_P, { pasa: [4] }),
      coincide: 'Coincide: Ana baja 4 y Beto sube 4. Los dos quedan con 22.',
      noCoincide: 'Mira las dos sumas a la vez: una baja y la otra sube.',
    },
    mira: {
      haz: ['Prueba con la carta 2', 'Busca la carta que iguala'],
      busca: { 1: { pregunta: 'Si Ana pasa la 2, ¿cuánto baja la diferencia?', opciones: [{ id: 'dos', texto: '2', no: 'Ana baja 2. Pero Beto también cambia: sube 2.' }, { id: 'cuatro', texto: '4', si: true }] } },
      pieza: PZ,
      datos: cartas(ANA_P, BETO_P, { versiones: [{}, { pasa: [2] }, { pasa: [4] }] }).datos,
      voz: 'Una suma baja y la otra sube.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Al inicio, Ana tiene 8 puntos más.', ecuacion: [O('diferencia'), ' = 26 − 18 = ', O('8')] },
        { estado: { corte: 1 }, texto: ['Prueba con la 2: Ana baja 2 y Beto sube 2. La diferencia no bajó 2: bajó 4.'], ecuacion: ['24 − 20 = ', O('4')] },
        { estado: { corte: 2 }, texto: 'Para que baje 8, tiene que pasar la mitad: la carta 4.', ecuacion: [Q('p'), ' = ', O('8'), ' ÷ 2 = ', Q('4')] },
      ],
    },
    regla: {
      texto: 'Cuando pasa un número p, una suma baja p y la otra sube p: la diferencia cambia en 2 · p. Para igualar, pasa la mitad de la diferencia. Si piden otra diferencia, halla primero cuánto tiene que cambiar y pasa la mitad de ese cambio.',
      ecuacion: [O('cambio'), ' = 2 · ', Q('p')],
      dibujo: cartas([8, 5, 4], [6, 1], { pasa: [5], barras: true }),
      condicion: 'todo lo que sale de un grupo entra en el otro. Con números enteros, el cambio tiene que ser par.',
      voz: 'La mitad de lo que debe cambiar.',
    },
    mundo: {
      hecho: 'En la tabla mundial del rugby, los puntos se pasan',
      parrafos: [
        'La tabla mundial de selecciones de rugby funciona con un intercambio de puntos. Después de cada partido, un equipo le quita puntos al otro según el resultado. Lo que gana un lado es exactamente lo que pierde el otro.',
        'Por eso un partido mueve la tabla el doble de lo que parece. Si dos equipos empiezan con 80 puntos y uno le quita 1 al otro, quedan con 81 y 79.',
      ],
      figura: barras(81, 79, { nombres: ['Equipo 1', 'Equipo 2'], verDif: true, tope: 90 }),
      pregunta: {
        texto: 'Un equipo tiene 3 puntos menos que su rival y le gana. ¿Cuántos puntos tiene que quitarle para alcanzarlo?',
        opciones: [
          { id: 'c', texto: '1,5 puntos', correcta: true },
          { id: 'tres', texto: '3 puntos', error: 'RMT-TRS-8', siFuera: 'Con 3 puntos, uno sube 3 y el otro baja 3: el que iba atrás termina 3 puntos adelante.' },
          { id: 'seis', texto: '6 puntos', error: 'RMT-TRS-8', siFuera: 'Multiplicaste por 2. La diferencia cambia el doble de lo que pasa, así que se divide entre 2.' },
        ],
        porque: 'Uno sube 1,5 y el otro baja 1,5. La diferencia de 3 puntos desaparece.',
      },
      // Fuente abierta el 23 dic 2026: «sides take points off each other based on the match result. Whatever one side gains, the
      // other loses.» Los 80, 81 y 79 puntos son un caso inventado para la cuenta.
      fuente: 'World Rugby, «Rankings Explanation» (world.rugby, 2014).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = caso3(azar(s + 900), ['igualar', 'meta', 'cambio'][s % 3], 'r');
        return { enunciado: enun3(c), datos: datos3(c), dibujo: fig3(c), pasos: pasos3(c), respuesta: resp3(c) };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 qué carta iguala · 1 que Beto quede con más · 2 las dos personas dan una carta.
    ahoraTu: {
      pieza: PZ,
      voz: 'Halla primero la diferencia.',
      generar(s) {
        const c = caso3(azar(s), ['igualar', 'meta', 'cambio'][s % 3], 'a'), { D, p, m, b, k } = c;
        return { pregunta: enun3(c), datos: datos3(c), dibujo: fig3(c), opciones: ops3(c),
          solucion: c.tipo === 'igualar' ? { texto: `La diferencia es ${c.sa} − ${c.sb} = ${D}. Pasa la mitad.`, ecuacion: [Q('p'), ` = ${D} ÷ 2 = `, Q(p)], dibujo: fin3(c) }
            : c.tipo === 'meta' ? { texto: `La diferencia tiene que cambiar ${D} + ${m} = ${D + m}. Pasa la mitad.`, ecuacion: [Q('p'), ` = ${D + m} ÷ 2 = `, Q(p)], dibujo: fin3(c) }
              : { texto: `Para igualar, Ana da ${k} puntos más de los que recibe: ${k} + ${b} = ${p}.`, ecuacion: [Q('p'), ` = ${D} ÷ 2 = `, Q(k)], dibujo: fin3(c) } };
      },
    },
  };

  // ---------- Ejemplos de «Un número cambia de grupo» ----------
  // cta: { sa, sb, pide, … } para rehacer la cuenta aparte pasando de uno en uno hasta que se cumpla lo pedido.
  function ej3(o) {
    const c = o.cta, D = c.sa - c.sb;
    const v = { igualar: () => D / 2, queda: () => Math.abs(D - 2 * c.p), quedaDos: () => Math.abs(D - 2 * (c.p - c.q)), habia: () => 2 * c.p, meta: () => (D + c.m) / 2, sigue: () => (D - c.m) / 2, inicioAna: () => c.fin + c.p, cambio: () => D / 2 + c.b, dos: () => D / 4, cuatro: () => D / 8, puede: () => (D % 2 ? 'No, la diferencia es impar' : 'Sí') }[c.pide]();
    const resp = o.u ? o.u(v) : num(v);
    if (o.a) USADOS.add(clave3(o.a, o.b));
    if (c.pide === 'meta') USADOS.add(`meta ${c.sa} ${c.sb} ${c.m}`);
    if (c.pide === 'cambio') USADOS.add(`cambio ${c.sa} ${c.sb} ${c.b}`);
    CUENTAS.push(Object.assign({ idea: 3, titulo: o.titulo, respuesta: resp }, c, o.a ? { a: o.a, b2: o.b } : {}));
    if (o.a && (suma(o.a) !== c.sa || suma(o.b) !== c.sb)) throw new Error(`ejemplo «${o.titulo}»: las cartas no suman ${c.sa} y ${c.sb}`);
    return armar(Object.assign({ resp, color: ['igualar', 'meta', 'sigue', 'cambio', 'dos', 'cuatro'].includes(c.pide) ? Q : ['queda', 'quedaDos', 'habia'].includes(c.pide) ? O : null, datos: [D_PASA], figura: o.sinFig ? undefined : o.a ? cartas(o.a, o.b, conSumas(o) ? { verDif: false } : { verSumas: false, barras: false }) : barras(c.sa, c.sb) }, o));
  }
  const D_SUMAS = (a, b) => `Ana suma ${a} puntos y Beto suma ${b}.`;
  // Si los Datos no dan las sumas, la figura tampoco las escribe ni las dibuja en barras: sumarlas es parte del ejercicio.
  const conSumas = o => (o.datos || []).some(d => /suma \d/.test(d));
  numeros.ejemplos = [
    ej3({ nivel: 1, titulo: 'La carta que iguala', espera: '5', cta: { pide: 'igualar', sa: 21, sb: 11 }, a: [10, 5, 6], b: [7, 4], enun: 'Ana tiene las cartas 10, 5 y 6. Beto tiene 7 y 4. ¿Qué carta pasa Ana a Beto para que las dos sumas queden iguales?', datos: [D_SUMAS(21, 11), D_PASA],
      sol: [{ texto: 'La diferencia es 21 − 11 = 10. Pasa la mitad.', ecuacion: [Q('p'), ' = 10 ÷ 2 = ', Q('5')] }] }),
    ej3({ nivel: 1, titulo: 'Después de pasar tres', espera: '2 puntos', u: puntos, cta: { pide: 'queda', sa: 20, sb: 12, p: 3 }, enun: 'Ana tiene 20 puntos y Beto, 12. Ana le pasa una carta de 3 puntos. ¿Cuál es ahora la diferencia?',
      sol: [{ texto: 'Ana queda con 20 − 3 = 17 y Beto con 12 + 3 = 15.', ecuacion: [O('diferencia'), ' = 17 − 15 = ', O('2')] }] }),
    ej3({ nivel: 1, titulo: 'Solo con las sumas', espera: '7 puntos', u: puntos, cta: { pide: 'igualar', sa: 34, sb: 20 }, enun: 'Ana tiene 34 puntos y Beto, 20. ¿Cuántos puntos pasa Ana a Beto para que queden iguales?',
      sol: [{ texto: 'La diferencia es 34 − 20 = 14. Pasa la mitad.', ecuacion: [Q('p'), ' = 14 ÷ 2 = ', Q('7')] }] }),
    ej3({ nivel: 1, titulo: 'La diferencia que había', espera: '8 puntos', u: puntos, sinFig: true, cta: { pide: 'habia', sa: 8, sb: 0, p: 4 }, enun: 'Ana le pasa a Beto una carta de 4 puntos y los dos quedan iguales. ¿Cuántos puntos más que Beto tenía Ana?',
      sol: [{ texto: 'La diferencia bajó dos veces 4 hasta llegar a 0.', ecuacion: [O('diferencia'), ' = 2 · 4 = ', O('8')] }] }),
    ej3({ nivel: 1, titulo: '¿Alguna carta las iguala?', espera: 'No, la diferencia es impar', u: v => v, cta: { pide: 'puede', sa: 15, sb: 8 }, a: [9, 4, 2], b: [5, 3], enun: 'Ana tiene las cartas 9, 4 y 2. Beto tiene 5 y 3. ¿Puede Ana pasar una carta para que las dos sumas queden iguales?', datos: [D_SUMAS(15, 8), D_PASA],
      sol: [{ texto: 'La diferencia es 15 − 8 = 7. Tendría que pasar 7 ÷ 2 = 3,5, y ninguna carta vale eso.' }] }),
    ej3({ nivel: 2, titulo: 'Seis cartas y cuatro', espera: '7', cta: { pide: 'igualar', sa: 36, sb: 22 }, a: [12, 7, 1, 4, 10, 2], b: [9, 8, 3, 2], enun: 'Ana tiene las cartas 12, 7, 1, 4, 10 y 2. Beto tiene 9, 8, 3 y 2. ¿Qué carta pasa Ana para que las dos sumas queden iguales?', datos: [D_PASA],
      sol: [{ texto: 'Ana suma 36 y Beto, 22. La diferencia es 14.' }, { texto: 'Pasa la mitad, y esa carta sí está entre las de Ana.', ecuacion: [Q('p'), ' = 14 ÷ 2 = ', Q('7')] }] }),
    ej3({ nivel: 2, titulo: 'Que Beto quede arriba', espera: '8 puntos', u: puntos, cta: { pide: 'meta', sa: 27, sb: 15, m: 4 }, enun: 'Ana tiene 27 puntos y Beto, 15. ¿Cuántos puntos pasa Ana para que Beto quede con 4 más que ella?',
      sol: [{ texto: 'La diferencia es 12. Tiene que bajar a 0 y abrirse 4 al otro lado: cambia 12 + 4 = 16.' }, { texto: 'Pasa la mitad de ese cambio.', ecuacion: [Q('p'), ' = 16 ÷ 2 = ', Q('8')] }] }),
    ej3({ nivel: 2, titulo: 'Que Ana siga arriba', espera: '6 puntos', u: puntos, cta: { pide: 'sigue', sa: 31, sb: 15, m: 4 }, enun: 'Ana tiene 31 puntos y Beto, 15. ¿Cuántos puntos pasa Ana para que ella quede con solo 4 más que Beto?',
      sol: [{ texto: 'La diferencia es 16 y debe quedar en 4: cambia 16 − 4 = 12.' }, { texto: 'Pasa la mitad de ese cambio.', ecuacion: [Q('p'), ' = 12 ÷ 2 = ', Q('6')] }] }),
    ej3({ nivel: 2, titulo: 'Lo que Ana tenía', espera: '34 puntos', u: puntos, sinFig: true, cta: { pide: 'inicioAna', sa: 34, sb: 16, p: 9, fin: 25 }, enun: 'Ana le pasa 9 puntos a Beto y los dos quedan con 25. ¿Cuántos puntos tenía Ana al inicio?',
      sol: [{ texto: 'Ana terminó con 25 después de dar 9: tenía 25 + 9 = 34.' }, { texto: 'Beto tenía 25 − 9 = 16. La diferencia era 34 − 16 = 18, dos veces 9.' }] }),
    ej3({ nivel: 2, titulo: 'Dos cartas iguales', espera: '6 puntos', u: puntos, cta: { pide: 'dos', sa: 40, sb: 16 }, enun: 'Ana tiene 40 puntos y Beto, 16. Ana le pasa dos cartas del mismo valor y quedan iguales. ¿Cuántos puntos vale cada carta?',
      sol: [{ texto: 'La diferencia es 24. Entre las dos cartas pasan 24 ÷ 2 = 12 puntos.' }, { texto: 'Son dos cartas iguales: 12 ÷ 2 = 6 puntos cada una.' }] }),
    ej3({ nivel: 3, titulo: 'Las dos personas dan', espera: '11 puntos', letra: 'E', u: puntos, cta: { pide: 'cambio', sa: 38, sb: 22, b: 3 }, enun: 'Ana tiene 38 puntos y Beto, 22. Beto le da a Ana una carta de 3 puntos. ¿Cuántos puntos tiene la carta que Ana le da, si quedan iguales?', datos: ['p: lo que Ana da menos lo que recibe.', 'La diferencia de las sumas cambia en 2 · p.'],
      alts: [['5 puntos', 'resta 8 − 3'], ['8 puntos', 'olvida los 3 que Ana recibe'], ['16 puntos', 'es toda la diferencia'], ['19 puntos', 'suma 16 + 3'], ['11 puntos']],
      sol: [{ texto: 'La diferencia es 16: Ana debe dar 8 más de lo que recibe, 8 + 3 = 11.' }] }),
    ej3({ nivel: 3, titulo: 'Cinco cartas por lado', espera: '9', letra: 'C', cta: { pide: 'igualar', sa: 45, sb: 27 }, a: [13, 9, 3, 18, 2], b: [11, 6, 4, 5, 1], enun: 'Ana tiene las cartas 13, 9, 3, 18 y 2. Beto tiene 11, 6, 4, 5 y 1. ¿Qué carta pasa Ana para que las dos sumas queden iguales?', datos: [D_PASA],
      alts: [['2', 'baja la diferencia solo en 4'], ['3', 'la baja solo en 6'], ['9'], ['13', 'la cambia en 26, demasiado'], ['18', 'es toda la diferencia']],
      sol: [{ texto: 'Ana suma 45 y Beto, 27. La diferencia es 18.', ecuacion: [Q('p'), ' = 18 ÷ 2 = ', Q('9')] }] }),
    ej3({ nivel: 3, titulo: 'Soles entre hermanas', espera: 'S/ 15', letra: 'A', u: v => `S/ ${v}`, cta: { pide: 'meta', sa: 52, sb: 32, m: 10 }, enun: 'Ana tiene S/ 52 y su hermana Eva, S/ 32. ¿Cuánto le da Ana a Eva para que Eva quede con S/ 10 más que ella?', datos: ['Si Ana da p soles, la diferencia cambia en 2 · p.'], sinFig: true,
      alts: [['S/ 15'], ['S/ 5', 'resta 20 − 10 antes de dividir'], ['S/ 10', 'solo las iguala'], ['S/ 20', 'es toda la diferencia'], ['S/ 30', 'olvida dividir entre 2']],
      sol: [{ texto: 'La diferencia es S/ 20 y cambia 20 + 10 = 30.', ecuacion: [Q('p'), ' = 30 ÷ 2 = ', Q('15')] }] }),
    ej3({ nivel: 3, titulo: 'Doce de ida, cinco de vuelta', espera: '4 puntos', letra: 'D', u: puntos, cta: { pide: 'quedaDos', sa: 29, sb: 19, p: 12, q: 5 }, enun: 'Ana tiene 29 puntos y Beto, 19. Ana le pasa 12 puntos y después Beto le devuelve 5. ¿Cuál es ahora la diferencia entre los dos?',
      alts: [['3 puntos', 'resta 10 − 7: cuenta una sola vez lo que pasó'], ['10 puntos', 'es la diferencia del inicio'], ['14 puntos', 'olvida los 5 que vuelven'], ['4 puntos'], ['24 puntos', 'suma 10 + 14 en vez de restar']],
      sol: [{ texto: 'Ana queda con 29 − 12 + 5 = 22 y Beto con 19 + 12 − 5 = 26.', ecuacion: [O('diferencia'), ' = 26 − 22 = ', O('4')] }] }),
    ej3({ nivel: 3, titulo: 'Cuatro cartas iguales', espera: '4 puntos', letra: 'B', u: puntos, cta: { pide: 'cuatro', sa: 47, sb: 15 }, enun: 'Ana tiene 47 puntos y Beto, 15. Ana le pasa cuatro cartas del mismo valor y quedan iguales. ¿Cuántos puntos vale cada carta?',
      alts: [['2 puntos', 'reparte entre 8 lo que ya era la mitad'], ['4 puntos'], ['8 puntos', 'reparte toda la diferencia entre 4'], ['16 puntos', 'es lo que pasan las cuatro juntas'], ['32 puntos', 'es toda la diferencia']],
      sol: [{ texto: 'La diferencia es 32: pasan 16 puntos en total. Son cuatro cartas: 16 ÷ 4 = 4.' }] }),
  ];

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 3D «La ruta en la maqueta» (Mesa 7, 22 dic 2026; docs/3d.md): mototaxi, lancha, dron y sombra de un poste. La
  // ruta, el Sol, la lectura y los retos salen de nucleo/rutas3d.js (pieza rm-rutas-3d). Ningún control llega a 4 cuadras
  // al norte: la mesa no arma el paseo del Predice de la idea 1.
  const rutas3d = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/rutas3d.js') : self.Rutas3D);
  const r3 = val => rutas3d().escena(val);
  const mismaRuta = (a, b) => a.caso === b.caso && a.e === b.e && a.n === b.n && a.k === b.k;
  const mesaRutas3d = {
    id: 'ruta-en-la-maqueta', titulo: 'La ruta en la maqueta', pieza: 'rm-rutas-3d',
    consigna: 'Elige un viaje y cambia sus tramos. Compara la maqueta con el mapa y gírala. En «Sombra» solo avanza el día.',
    controles: [
      { id: 'caso', etiqueta: 'Viaje', opciones: [{ valor: 'ciudad', texto: 'Mototaxi' }, { valor: 'barco', texto: 'Lancha' }, { valor: 'dron', texto: 'Dron' }, { valor: 'sombra', texto: 'Sombra' }], inicio: 'ciudad' },
      { id: 'vista', etiqueta: 'Vista', opciones: [{ valor: 'maqueta', texto: 'Maqueta' }, { valor: 'mapa', texto: 'Mapa' }, { valor: 'viaje', texto: 'Del que viaja' }], inicio: 'maqueta' },
      { id: 'e', etiqueta: '1.º tramo: este', min: 1, max: 4, paso: 1, inicio: 4, decimales: 0, color: 'c-o' },
      { id: 'n', etiqueta: '2.º tramo: norte (lancha: sur)', min: 0, max: 3, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
      { id: 'k', etiqueta: '3.º tramo: oeste (dron: arriba)', min: 0, max: 3, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
      { id: 't', etiqueta: 'Avance', min: 0, max: 1, paso: 0.01, inicio: 0, decimales: 2, auto: { velocidad: 0.12, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: r3(val).datos, estado: {} }),
    lectura: val => {
      const r = r3(val);
      if (r.caso === 'sombra') { const min = Math.round(r.hora * 60); return [`${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')} · sombra de ${num(Math.round(r.sombra.largo * 10) / 10)} m hacia el ${r.sombra.hacia}`]; }
      return [O('L'), ` = ${r.camino}`, '   ·   ', Q('d'), ` = ${raiz(r.d2)} ${r.caso === 'barco' ? 'km' : r.d2 === 1 ? 'cuadra' : 'cuadras'}`];
    },
    invitaciones: [
      { texto: 'Haz que el mototaxi termine justo al norte de la salida.',
        logrado: val => { const r = r3(val); return r.caso === 'ciudad' && r.neto[0] === 0 && r.neto[1] > 0; },
        bien: 'Lo andado al este y al oeste se anuló: solo queda lo andado al norte.',
        pista: 'Lo que avanza al este tiene que deshacerse al oeste.' },
      { texto: 'Lleva la lancha a 5 km exactos del faro, en línea recta.',
        logrado: val => { const r = r3(val); return r.caso === 'barco' && r.d2 === 25; },
        bien: 'Quedan 4 al este y 3 al sur: la flecha es la hipotenusa, 5.',
        pista: 'Busca dos lados que formen un triángulo con hipotenusa 5.' },
      { texto: 'Deja el dron, ya en el aire, a 3 cuadras exactas de la salida.',
        logrado: val => { const r = r3(val); return r.caso === 'dron' && r.neto[2] > 0 && r.d2 === 9; },
        bien: 'Quedan 2, 2 y 1: 2² + 2² + 1² = 9. Desde arriba, el mapa esconde la altura.',
        pista: 'Los cuadrados de lo que queda en cada dirección tienen que sumar 9.' },
      { texto: 'Detén el día cuando la sombra apunte justo al sur.',
        logrado: val => { const r = r3(val); return r.caso === 'sombra' && r.sombra.hacia === 'sur'; },
        bien: 'Es mediodía de marzo en el sur del Perú: la sombra apunta al sur.',
        pista: 'Pausa cuando la sombra esté más corta.' },
      { texto: 'Guarda dos viajes del mototaxi con el mismo final y distinto camino.',
        logrado: (val, gs) => gs.some((a, i) => gs.some((b, j) => j > i && a.caso === 'ciudad' && b.caso === 'ciudad' && !mismaRuta(a, b) && r3(a).camino !== r3(b).camino && r3(a).neto.join() === r3(b).neto.join())),
        bien: 'El final solo depende de lo que queda en cada eje, no de cuánto se anduvo.',
        pista: 'Guarda uno; luego suma 1 al este y 1 al oeste, y guarda el otro.' },
    ],
  };
  // Mesa 1: paseo de cuatro tramos (este, norte, oeste, sur) que se estiran desde sus puntas. El caso raro: un camino
  // largo que vuelve justo a la salida.
  // Plano de 9 × 7 cuadras. La punta de cada tramo va a la mitad: la manija tapa el extremo.
  const S4 = [4, 4];
  const tramos4 = val => [['E', val.e], ['N', val.n], ['O', val.o], ['S', val.s]];
  const datosPaseo = val => calles(tramos4(val), { ancho: 9, alto: 7, sal: S4, medio: true }).datos;
  const puntas = val => {
    const p1 = [S4[0] + val.e, S4[1]], p2 = [p1[0], p1[1] - val.n], p3 = [p2[0] - val.o, p2[1]], p4 = [p3[0], p3[1] + val.s];
    return [p1, p2, p3, p4];
  };
  const finalPaseo = val => { const p = puntas(val)[3]; return [p[0] - S4[0], S4[1] - p[1]]; };   // netos este y norte
  const dist2Paseo = val => { const [x, y] = finalPaseo(val); return x * x + y * y; };
  const caminoPaseo = val => val.e + val.n + val.o + val.s;
  const mismoFinal = (a, b) => { const p = finalPaseo(a), q = finalPaseo(b); return p[0] === q[0] && p[1] === q[1]; };
  // El camino más largo de la mesa que acaba a 1 cuadra: se busca en todos los casos de los controles (e, o de 0 a 4; n, s de 0 a 3).
  const MAYOR_A_UNA = (() => {
    let m = 0;
    for (let e = 0; e <= 4; e++) for (let o = 0; o <= 4; o++) for (let n = 0; n <= 3; n++) for (let s = 0; s <= 3; s++) {
      const v = { e, n, o, s }; if (dist2Paseo(v) === 1) m = Math.max(m, caminoPaseo(v));
    }
    return m;
  })();
  const manijaTramo = (k, ctl, eje, signo, nombre) => ({ id: `tramo-${ctl}`, etiqueta: `fin del tramo al ${nombre}`, color: 'c-o',
    donde: val => { const q = puntas(val)[k], g = Kit.piezas[PZ].geometria(datosPaseo(val)); return { x: g.X(q[0]), y: g.Y(q[1]) }; },
    mover: (pt, val) => {
      const g = Kit.piezas[PZ].geometria(datosPaseo(val)), u = [(pt.x - g.X(0)) / g.k, (pt.y - g.Y(0)) / g.k], prev = k ? puntas(val)[k - 1] : S4;
      return { [ctl]: signo * (u[eje] - prev[eje]) };
    } });
  const mesaPaseo = {
    id: 'paseo-de-cuatro-tramos', titulo: 'Paseo de cuatro tramos', pieza: PZ,
    consigna: 'Camina hacia los cuatro puntos cardinales: este, norte, oeste y sur. Estira cada tramo desde su punta y busca volver a la salida.',
    controles: [
      { id: 'e', etiqueta: 'Este', min: 0, max: 4, paso: 1, inicio: 3, unidad: 'cuadras', decimales: 0, color: 'c-o' },
      { id: 'n', etiqueta: 'Norte', min: 0, max: 3, paso: 1, inicio: 2, unidad: 'cuadras', decimales: 0, color: 'c-o' },
      { id: 'o', etiqueta: 'Oeste', min: 0, max: 4, paso: 1, inicio: 1, unidad: 'cuadras', decimales: 0, color: 'c-o' },
      { id: 's', etiqueta: 'Sur', min: 0, max: 3, paso: 1, inicio: 0, unidad: 'cuadras', decimales: 0, color: 'c-o' },
    ],
    dibujo: val => ({ datos: datosPaseo(val), estado: {} }),
    lectura: val => {
      const c = val.e + val.n + val.o + val.s, k = (val.e - val.o) ** 2 + (val.n - val.s) ** 2;
      return [O('L'), ` = ${c}`, '   ·   ', Q('d'), ` = ${raizCerca(k)} ${k === 1 ? 'cuadra' : 'cuadras'}`];
    },
    arrastres: [manijaTramo(0, 'e', 0, 1, 'este'), manijaTramo(1, 'n', 1, -1, 'norte'), manijaTramo(2, 'o', 0, -1, 'oeste'), manijaTramo(3, 's', 1, 1, 'sur')],
    // Retos: el final sale de las mismas puntas que dibujan los tramos (puntas), no de una cuenta aparte.
    invitaciones: [
      { texto: 'Vuelve justo a la salida caminando 8 cuadras o más.',
        logrado: val => dist2Paseo(val) === 0 && caminoPaseo(val) >= 8,
        bien: 'Mucho camino, flecha cero: este y oeste se anularon, y norte y sur también.' },
      { texto: 'Termina a 5 cuadras exactas de la salida, en línea recta.',
        logrado: val => dist2Paseo(val) === 25,
        bien: 'Quedan 4 y 3: la flecha es la hipotenusa, 5. ¿Hay otro camino?' },
      { texto: 'Busca el camino más largo que termine a solo 1 cuadra de la salida.',
        logrado: val => dist2Paseo(val) === 1 && caminoPaseo(val) === MAYOR_A_UNA,
        bien: `${MAYOR_A_UNA} cuadras caminadas para quedar a 1. Lo caminado no dice dónde terminas.` },
      { texto: 'Guarda dos caminos de distinto largo que terminen en el mismo punto.',
        logrado: (val, guardados) => guardados.some((a, i) => guardados.some((b, j) => j > i && mismoFinal(a, b) && caminoPaseo(a) !== caminoPaseo(b))),
        bien: 'Mismo final, distinto largo: el final solo depende de lo que queda en cada eje.' },
    ],
  };
  // Mesa 2: la mudanza paso a paso. Se elige la torre (arrastrando su cima) y el paso de la solución mínima: se ve
  // que el disco grande se mueve una sola vez, justo a la mitad.
  function movidas(n, de = 0, a = 2, por = 1, acc = []) {
    if (n === 0) return acc;
    movidas(n - 1, de, por, a, acc); acc.push([n, de, a]); movidas(n - 1, por, a, de, acc);
    return acc;
  }
  const estadoTorre = (n, k) => {
    const palos = [Array.from({ length: n }, (_, i) => n - i), [], []], ms = movidas(n);
    for (const [, de, a] of ms.slice(0, Math.min(k, ms.length))) palos[a].push(palos[de].pop());
    return palos;
  };
  const torreEnC = val => estadoTorre(val.n, Math.min(val.k, minMov(val.n)))[2].length === val.n;
  const datosMudanza = val => {
    const k = Math.min(val.k, minMov(val.n)), ms = movidas(val.n), ult = k ? ms[k - 1] : null;
    return torre(estadoTorre(val.n, k), val.n, { tope: 5, pie: ult ? `Movimiento ${k}: disco ${ult[0]} de ${'ABC'[ult[1]]} a ${'ABC'[ult[2]]}` : 'Torre en A, sin mover' }).datos;
  };
  const mesaMudanza = {
    id: 'mudanza-paso-a-paso', titulo: 'La mudanza paso a paso', pieza: PZ,
    consigna: 'Elige cuántos discos tiene la torre y avanza movimiento a movimiento. Mira en cuál pasa el disco grande.',
    controles: [
      { id: 'n', etiqueta: 'Discos', min: 1, max: 5, paso: 1, inicio: 3, decimales: 0, color: 'c-h' },
      { id: 'k', etiqueta: 'Movimiento', min: 0, max: 31, paso: 1, inicio: 0, decimales: 0, color: 'c-f' },
    ],
    dibujo: val => ({ datos: datosMudanza(val), estado: {} }),
    lectura: val => ['Movimiento ', F(Math.min(val.k, minMov(val.n))), ` de ${minMov(val.n)}`, '   ·   ', H('el grande'), ` pasa en el ${minMov(val.n - 1) + 1}`],
    // La cima de la torre se arrastra solo antes de empezar (movimiento 0); después, la torre está repartida.
    arrastres: [{ id: 'cima', etiqueta: 'cima de la torre', color: 'c-h',
      donde: val => sobre(Kit.piezas[PZ].geometria(datosMudanza(val)).cima(0, estadoTorre(val.n, Math.min(val.k, minMov(val.n)))[0].length)),
      mover: (pt, val) => { if (val.k > 0) return {}; const g = Kit.piezas[PZ].geometria(datosMudanza(val)); return { n: (g.piso - pt.y - SOBRE) / g.dh }; } }],
    // Retos: el estado de los palos sale de la misma solución mínima que dibuja la mesa (movidas, estadoTorre).
    invitaciones: [
      { texto: 'Detente justo en el movimiento en que pasa el disco grande.',
        logrado: val => { const k = Math.min(val.k, minMov(val.n)); return val.n >= 2 && k > 0 && movidas(val.n)[k - 1][0] === val.n; },
        bien: 'Pasa justo a la mitad: antes, los de encima tuvieron que irse a B.' },
      { texto: 'Muda una torre de 4 discos o más hasta dejarla entera en C.',
        logrado: val => val.n >= 4 && torreEnC(val),
        bien: 'Toda la torre quedó en C sin romper las reglas.' },
      { texto: 'Guarda dos torres terminadas en C, una con un disco más que la otra.',
        logrado: (val, guardados) => guardados.some(a => torreEnC(a) && guardados.some(b => torreEnC(b) && b.n === a.n + 1)),
        bien: 'Con un disco más, los de encima se mudan otra vez completos: dos viajes.' },
    ],
  };
  // Mesa 3: pasar una o dos cartas de Ana a Beto (la idea pasa una). La diferencia cambia en el doble de lo que suman.
  const pasanDos = val => [val.p1].concat(val.p2 && val.p2 !== val.p1 ? [val.p2] : []);
  const sumasDos = val => { const pasan = pasanDos(val); return [suma(ANA.filter(v => !pasan.includes(v))), suma(BETO.concat(pasan))]; };
  const difDos = val => { const [sa, sb] = sumasDos(val); return sa - sb; };
  // La diferencia más baja que se logra en la mesa (B lo más arriba posible), buscada en todos sus casos.
  const MENOR_DIF = Math.min(...ANA.flatMap(p1 => [0].concat(ANA).map(p2 => difDos({ p1, p2 }))));
  const datosDos = val => {
    return cartas(ANA, BETO, { pasa: pasanDos(val) }).datos;
  };
  const mesaDos = {
    id: 'pasar-dos-numeros', titulo: 'Pasar dos números', pieza: PZ,
    consigna: 'Ana empieza con 30 puntos y Beto con 18. Pasa una o dos cartas y mira quién queda arriba.',
    controles: [
      { id: 'p1', etiqueta: 'Primera carta', opciones: ANA.map(v => ({ valor: v, texto: String(v) })) },
      { id: 'p2', etiqueta: 'Segunda carta', opciones: [{ valor: 0, texto: 'Ninguna' }].concat(ANA.map(v => ({ valor: v, texto: String(v) }))) },
    ],
    dibujo: val => ({ datos: datosDos(val), estado: {} }),
    lectura: val => { const [a, b] = sumasDos(val); return [Q(lista(pasanDos(val).map(String))), ` → Ana ${a} · Beto ${b}: ${quien(a, b)}`]; },
    arrastres: [
      manijaPasa(datosDos, 'p1', ANA, () => BETO.length, 'primero'),
    ],
    // Retos: las sumas salen de las mismas fichas que dibuja la mesa (pasanDos, sumasDos).
    invitaciones: [
      { texto: 'Haz que las dos sumas queden iguales.',
        logrado: val => difDos(val) === 0,
        bien: 'Solo la carta 6 iguala: Ana baja a 24 y Beto sube a 24.' },
      { texto: 'Haz que Beto quede justo 4 puntos por encima de Ana.',
        logrado: val => difDos(val) === -4,
        bien: 'Pasaron 8 puntos: Ana quedó en 22 y Beto en 26.' },
      { texto: 'Deja a Beto lo más arriba de Ana que se pueda.',
        logrado: val => difDos(val) === MENOR_DIF,
        bien: 'Pasaron las dos cartas más grandes: 16 puntos salieron de Ana y entraron en Beto.' },
      { texto: 'Guarda dos casos con cartas distintas y la misma diferencia.',
        logrado: (val, guardados) => guardados.some((a, i) => guardados.some((b, j) => j > i && difDos(a) === difDos(b) && suma(pasanDos(a)) === suma(pasanDos(b)) && pasanDos(a).slice().sort().join() !== pasanDos(b).slice().sort().join())),
        bien: 'Lo que decide es cuántos puntos pasan en total, no qué cartas.' },
    ],
  };

  // ---------- Glosario ----------
  const GLOSARIO = [
    // Idea 1
    { termino: 'punto cardinal', formas: ['puntos cardinales', 'punto cardinal'], def: 'Cada una de las cuatro direcciones fijas: norte, sur, este y oeste. Sirven para orientarse en un mapa.',
      simple: 'Norte, sur, este u oeste.', ver: ['rumbo'],
      ejemplos: ['El sol sale por el lado del este.', 'En muchos mapas, el norte va hacia arriba.', 'El sur es el contrario del norte.'] },
    { termino: 'rumbo', formas: ['rumbo', 'rumbos'], def: 'Dirección hacia la que se avanza, dicha con los puntos cardinales: «al norte», «al oeste».',
      simple: 'Hacia dónde se avanza.', ver: ['punto cardinal'],
      ejemplos: ['Una combi que va al norte tiene rumbo norte.', 'Este y oeste son rumbos contrarios.', 'Norte y este no son contrarios: se cruzan.'] },
    { termino: 'línea recta', formas: ['línea recta', 'en línea recta'], simbolo: 'd', def: 'Lo que separa la salida del final medido directo, sin seguir las calles.',
      simple: 'Lo que hay de un punto al otro, sin dar vueltas.', ver: ['hipotenusa'],
      ejemplos: ['Con 6 cuadras al este y 8 al norte, mide 10 cuadras.', 'Al volver a la salida, vale 0.', 'Nunca es mayor que lo recorrido.'] },
    { termino: 'hipotenusa', def: 'El lado más largo de un triángulo con un ángulo de 90°: el opuesto a ese ángulo.',
      simple: 'El lado frente al ángulo de 90°.', ver: ['línea recta'],
      ejemplos: ['Con lados de 6 y 8, mide √(36 + 64) = 10.', 'Con lados de 5 y 12, mide 13.', 'Una escalera apoyada en la pared hace de hipotenusa.'] },
    // Idea 2
    { termino: 'torre de Hanói', formas: ['torre de Hanói'], def: 'Juego de discos y tres palos: se muda la torre disco por disco, sin poner uno grande sobre uno chico.',
      simple: 'Un juego de tres palos y discos de distinto tamaño.', ver: ['mínimo'],
      ejemplos: ['La que se vendía en 1883 traía ocho discos.', 'Con un solo disco se resuelve en un movimiento.', 'También se arma con monedas de distinto tamaño.'] },
    { termino: 'mínimo', formas: ['mínimo', 'como mínimo'], simbolo: 'T(n)', def: 'La menor cantidad que logra la meta sin romper las reglas: con uno menos, ya no alcanza.',
      simple: 'Lo menos con lo que se puede.', ver: ['torre de Hanói'],
      ejemplos: ['Con 2 discos, son 3 movimientos.', 'Con 3 discos, son 7 movimientos.', 'Con 2 movimientos no se mudan 2 discos.'] },
    { termino: 'potencia de 2', formas: ['potencia de 2', 'potencias de 2'], def: 'Número que sale de multiplicar 2 por sí mismo varias veces: 2, 4, 8, 16…',
      simple: 'Lo que sale de duplicar una y otra vez desde 2.', ver: ['mínimo'],
      ejemplos: ['8 = 2 · 2 · 2, tres factores.', '16 = 2 · 2 · 2 · 2, cuatro factores.', 'El 12 no lo es: 12 = 2 · 2 · 3.'] },
    // Idea 3
    { termino: 'puntaje', def: 'La suma de los puntos de todas las cartas de una persona.',
      simple: 'Los puntos de todas tus cartas juntas.', ver: ['diferencia'],
      ejemplos: ['Con las cartas 5 y 2, es 7.', 'Sin cartas, es 0.', 'No depende del orden de las cartas.'] },
    { termino: 'diferencia', def: 'Resultado de restar el menor del mayor: dice cuánto le sobra a uno respecto del otro.',
      simple: 'Lo que uno tiene de más.', ver: ['puntaje'],
      ejemplos: ['Entre 17 y 11 hay 6.', 'Entre dos números iguales es 0.', 'Entre 9 y 20 es 11.'] },
    // Historia y mesa 3D
    { termino: 'navegación por estima', formas: ['por estima'], def: 'Hallar la posición de un barco con su rumbo, su rapidez y el tiempo, sin ver la costa.',
      simple: 'Calcular dónde está un barco con lo que ya avanzó.', ver: ['rumbo'],
      ejemplos: ['Dos horas al norte a 10 km por hora: 20 km al norte.', 'Una corriente fuerte obliga a corregir la cuenta.', 'Se usaba antes de los satélites.'] },
    { termino: 'maqueta', def: 'Modelo pequeño y con volumen de un lugar real. A diferencia del mapa, también muestra las alturas.',
      simple: 'Un lugar real en pequeño y con volumen.', ver: ['punto cardinal'],
      ejemplos: ['La de un barrio muestra casas y calles.', 'La de un cerro muestra su altura.', 'Un plano no lo es: no tiene volumen.'] },
  ];

  return {
    unidad: 'razonamiento-matematico.traslados-y-puntos-cardinales',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-traslados.js', '/nucleo/rutas3d.js', '/nucleo/kit/piezas/rm-rutas-3d.js', '/contenido/cuentos/razonamiento-matematico/traslados-y-puntos-cardinales.guion.js', '/contenido/cuentos/razonamiento-matematico/traslados-y-puntos-cardinales.js', '/contenido/escenas/razonamiento-matematico/traslados-y-puntos-cardinales.js'],
    // Las letras de la unidad (docs/teoria.md §5): una magnitud por letra, siempre con el mismo color.
    letras: {
      L: 'lo recorrido: la suma de todos los tramos',
      d: 'la línea recta de la salida al final',
      x: 'lo que sobra al restar este y oeste',
      y: 'lo que sobra al restar norte y sur',
      N: 'el norte', S: 'el sur', E: 'el este', O: 'el oeste',
      n: 'la cantidad de discos de la torre',
      T: 'T(n): los movimientos mínimos de una torre de n discos',
      A: 'el palo donde empieza la torre', B: 'el palo del medio', C: 'el palo adonde llega la torre',
      p: 'el número que pasa de un grupo al otro',
    },
    glosario: GLOSARIO,
    // Laboratorio: la ruta en la maqueta (3D), el paseo de cuatro tramos que puede volver a la salida, la mudanza paso a paso y pasar dos números.
    laboratorio: [mesaRutas3d, mesaPaseo, mesaMudanza, mesaDos],
    historia: {
      texto: 'Los navegantes calculaban su posición «por estima»: anotaban el rumbo con la brújula y la rapidez con un instrumento llamado corredera, y corregían por las corrientes. Con eso sabían dónde estaban sin ver la costa. Sumar cuadras en un plano es una versión sencilla del mismo problema: un recorrido largo puede terminar cerca de la salida.',
      pregunta: '¿Por qué un viaje largo puede acabar cerca de casa?',
      fuente: { titulo: 'Navigational Arts · Whipple Museum, Cambridge', url: 'https://www.whipplemuseum.cam.ac.uk/explore-whipple-collections/astronomy-and-empire/navigational-arts' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'ruta-en-la-maqueta': ['camino-y-flecha'],
      'paseo-de-cuatro-tramos': ['camino-y-flecha'],
      'mudanza-paso-a-paso': ['torre-que-se-muda'],
      'pasar-dos-numeros': ['pasar-un-numero'],
    },
    ideas: [desplaza, hanoi, numeros],
    // Para la prueba de la unidad: el motor, comparado con el del generador y con las cuentas aparte.
    _motor: { trayecto, lugar, raiz, minMov, CUENTAS },
  };
});
