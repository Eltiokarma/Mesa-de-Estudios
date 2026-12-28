/*
 * Teoría de «Movimiento y comparación de figuras» (razonamiento-matematico.transformaciones-de-figuras). Molde:
 * docs/teoria.md y docs/molde-unidad.md. Etapa 20, parte 2 (cuenta A), con criterio delegado. Propuesta:
 * docs/etapa20/propuesta-razonamiento-matematico.transformaciones-de-figuras.md (Gerson revisa después).
 * Seis ideas, con un hilo: cada figura movida sale de las coordenadas de la original (se sigue un vértice, no el parecido).
 *   1. mover-sin-deformar «Trasladar sin girar» (la escuadra del taller) · 2. girar-alrededor «Girar alrededor de un
 *   punto» (la lámina con su chinche) · 3. reflejar-en-eje «Reflejar en un espejo» (el espejo de pie) · 4. semejanza
 *   «Ampliar: lados por k» (la foto y su ampliación) · 5. rodamiento «El camino del centro» (la moneda pegada a la caja)
 *   · 6. area-barrida «Lo que barre un giro» (la caja que se tumba).
 * mover-sin-deformar, semejanza, rodamiento y area-barrida conservan su id con otro juego y otra Predice; girar-alrededor y
 * reflejar-en-eje son nuevas. Avance: bloque TDF en REHECHAS_E6 y JUEGOS_CAMBIADOS (nucleo/avance.js).
 * El laboratorio (cuatro mesas) no se toca: sigue con sus ids, su orden y su código; solo cambia laboratorioIdeas.
 *
 * Colores (molde §5b, un color por papel; la prueba de la unidad lo comprueba):
 *   i turquesa .. la figura original y sus datos: sus coordenadas, S, P, r.
 *   o naranja ... la imagen y lo que deja el movimiento: A′, la copia, el camino del centro, el arco, la región barrida.
 *   h carmín .... el movimiento: el paso (u; v), θ, el espejo (x = c), k.
 *   f violeta ... lo pedido ya hallado. Nunca en una figura antes de responder.
 *   tinta ....... ejes, cuadrícula, nombres de puntos, a, b, n. Sin verde (va junto al naranja).
 * Letras (letras): x, y, u, v, O, θ, c, k, S, P, r, n, a, b. Coordenadas con punto y coma: (x; y).
 * Errores: M-TAM, M-DIR, M-MEZ, M-TRA, M-EJE, M-FIJO, M-ANG (documentados en la investigación), M-UNP, M-CEN (hipótesis
 * de la investigación); RME20, RME21 y RMT-TRF-1 a RMT-TRF-4 (de la versión de antes) y RMT-TRF-10 a RMT-TRF-16 (nuevos,
 * hipótesis). Todo número lo calcula el motor de la unidad (_motor): nada escrito a mano sin su «espera».
 * Historia: la disección de Dudeney (1905). Compañero: Faro (zorro).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: ubicar la imagen de una figura movida siguiendo las coordenadas de sus vértices.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: da la imagen de un vértice, el paso o el punto de partida de una traslación.
 *   Orden de atención: 1.º la escuadra y su silueta · 2.º la lectura · acción: elegir el paso.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «si una esquina avanza tanto, ¿cuánto avanza la otra?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'rm-movimientos';
  // Desde 10 000, los miles van separados con un espacio fino («240 000»), como en el resto de la app.
  const num = v => { const r = Math.round(v * 10000) / 10000; return String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace(/^(−?)(\d{5,})/, (_, sg, d) => sg + d.replace(/\B(?=(\d{3})+$)/g, '\u202f')).replace('.', ','); };
  // Un par no se parte en dos renglones: espacio sin corte después del punto y coma (lector en frío, 23 dic).
  const par = p => `(${num(p[0])}; ${num(p[1])})`;
  const F = t => ({ v: 'c-f', t: String(t) });   // lo pedido, ya hallado
  const Q = t => ({ v: 'c-i', t: String(t) });   // la original y sus datos
  const O = t => ({ v: 'c-o', t: String(t) });   // la imagen, lo que deja el movimiento
  const H = t => ({ v: 'c-h', t: String(t) });   // el movimiento
  const Mayus = t => t[0].toUpperCase() + t.slice(1);
  const palabras = t => String(t).split(/\s+/).filter(Boolean).length;
  const piTxt = (k, m, u) => { const kp = k ? `${k === 1 ? '' : num(k)}π` : ''; return `${m ? num(m) : ''}${m && k ? ' + ' : ''}${kp}${!m && !k ? '0' : ''}${u ? ' ' + u : ''}`; };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    r.signo = () => (r() < 0.5 ? -1 : 1);
    return r;
  }

  // ====================================================================================================================
  // ---------- Motor: cada imagen sale de las coordenadas de la original ----------
  const M = {
    trasladar: (pts, u, v) => pts.map(([x, y]) => [x + u, y + v]),
    // Giro de ang grados (positivo: antihorario) alrededor de C. Exacto en los múltiplos de 90°.
    girar: (pts, ang, C = [0, 0]) => pts.map(([x, y]) => {
      const dx = x - C[0], dy = y - C[1], a = ((ang % 360) + 360) % 360;
      let r;
      if (a === 0) r = [dx, dy]; else if (a === 90) r = [-dy, dx]; else if (a === 180) r = [-dx, -dy]; else if (a === 270) r = [dy, -dx];
      else { const t = a * Math.PI / 180; r = [dx * Math.cos(t) - dy * Math.sin(t), dx * Math.sin(t) + dy * Math.cos(t)]; }
      return [C[0] + r[0], C[1] + r[1]];
    }),
    reflejar: (pts, eje) => pts.map(([x, y]) => (eje.x !== undefined ? [2 * eje.x - x, y] : [x, 2 * eje.y - y])),
    central: (pts, C) => pts.map(([x, y]) => [2 * C[0] - x, 2 * C[1] - y]),
    ampliar: (pts, k, C = [0, 0]) => pts.map(([x, y]) => [C[0] + k * (x - C[0]), C[1] + k * (y - C[1])]),
    area: pts => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2,
    perimetro: pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0),
    // Camino del centro de una rueda de radio r que da la vuelta, por fuera, a un polígono convexo: lados + 2πr.
    caminoAlrededor: (lados, r) => ({ recto: lados.reduce((s, l) => s + l, 0), pi: 2 * r }),
    // Por encima de una caja de alto h y ancho w, desde el piso (L1) hasta el piso (L2): cuatro rincones y dos esquinas.
    caminoCaja: (L1, h, w, L2, r) => ({ recto: L1 + h + w + h + L2 - 4 * r, pi: r }),
    arco: (ang, r) => ang / 360 * 2 * r,          // en múltiplos de π
    sector: (ang, r) => ang / 360 * r * r,        // en múltiplos de π
  };
  const igual = (A, B) => A.length === B.length && A.every((p, i) => Math.abs(p[0] - B[i][0]) < 1e-9 && Math.abs(p[1] - B[i][1]) < 1e-9);
  const suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1]];

  // ---------- Ayudas comunes de los casos ----------
  const sg = v => (v < 0 ? `(${num(v)})` : num(v));                   // un sumando con su signo entre paréntesis
  const paso5 = (pide, datos, regla, cuentas, ecuacion, sentido) => ({ pide, datos, regla, cuentas, ecuacion, sentido });
  const mala = (id, t, error, motivo, siFuera) => ({ id, t: String(t), error, motivo, siFuera });
  const SENT = { 1: 'antihorario', '-1': 'horario' };
  const giroTxt = a => `${Math.abs(a)}° en sentido ${a > 0 ? 'antihorario' : 'horario'}`;

  // ---------- Figuras: la ventana se ajusta a lo que se dibuja ----------
  function ventana(pts, ejes, minW = 8, minH = 5) {
    const xs = pts.map(p => p[0]).concat(ejes ? [0] : []), ys = pts.map(p => p[1]).concat(ejes ? [0] : []);
    let x0 = Math.floor(Math.min(...xs)) - 1, x1 = Math.ceil(Math.max(...xs)) + 1, y0 = Math.floor(Math.min(...ys)) - 1, y1 = Math.ceil(Math.max(...ys)) + 1;
    while (x1 - x0 < minW) { x1++; if (x1 - x0 < minW) x0--; }
    while (y1 - y0 < minH) { y1++; if (y1 - y0 < minH) y0--; }
    return [x0, x1, y0, y1];
  }
  function fig(d, pts) {
    const todos = pts || [].concat(...(d.figuras || []).map(f => f.puntos), (d.puntos || []).map(p => [p.x, p.y]), ...(d.lineas || []).map(l => [l.de, l.a]));
    const datos = Object.assign({ cuadricula: 1, ventana: d.ventana || ventana(todos, d.ejes) }, d);
    return { pieza: PZ, estado: {}, datos };
  }
  // Ejemplos cuya respuesta caía justo donde terminan los números de los dos ejes: el borde del plano la señalaba con la
  // solución plegada (24 dic). Cada uno lleva una ventana más grande, por su número: { n: [x0, x1, y0, y1] }.
  const aire = (lista, ventanas, extra = {}) => { for (const n of Object.keys(ventanas)) Object.assign(lista[n - 1].figura.datos, { ventana: ventanas[n] }, extra[n]); };
  const tri = (pts, color, nombres, o = {}) => Object.assign({ puntos: pts, color, nombres }, o);

  // ---------- Armado de los ejemplos (molde de las etapas 17 y 18) ----------
  // o: { nivel, titulo, enun, datos, figura, sol: [{ texto, ecuacion }], resp, espera, alts: [[valor, motivo?]], letra }.
  function armar(o) {
    const resp = String(o.resp);
    if (o.espera !== undefined && String(o.espera) !== resp) throw new Error(`ejemplo «${o.titulo}»: la cuenta da ${resp}, no ${o.espera}`);
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enun, datos: o.datos, figura: o.figura, solucion: o.sol.slice(), respuesta: [F(resp)] };
    if (!o.figura) delete e.figura;
    if (o.alts) {
      const alts = o.alts.map(f => String(f[0]));
      if (new Set(alts).size !== alts.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      const ic = o.alts.findIndex(f => f.length === 1);
      if (alts[ic] !== resp) throw new Error(`ejemplo «${o.titulo}»: la correcta no es ${alts[ic]} sino ${resp}`);
      if ('ABCDE'[ic] !== o.letra) throw new Error(`ejemplo «${o.titulo}»: la correcta está en ${'ABCDE'[ic]}, no en ${o.letra}`);
      e.alternativas = alts;
      const motivos = o.alts.filter(f => f.length > 1).map(f => `${f[0]} ${f[1]}`);
      const una = `${Mayus(motivos.join('; '))}.`, mitad = Math.ceil(motivos.length / 2);
      const lineas = palabras(una) <= 30 ? [una] : [motivos.slice(0, mitad), motivos.slice(mitad)].map(l => `${Mayus(l.join('; '))}.`);
      e.solucion = e.solucion.concat(lineas.map(texto => ({ texto })));
      e.respuesta = [{ negrita: o.letra }, ', ', F(resp)];
    }
    if (e.solucion.length > 4) throw new Error(`ejemplo «${o.titulo}»: ${e.solucion.length} líneas de resuelto (el tope es 4)`);
    return e;
  }
  // Un caso con sus alternativas: la correcta y las malas (cada una con su valor, su error y su explicación).
  // Para un ejemplo de nivel 3 se toman cuatro malas y la correcta va en la letra pedida.
  // ids (opcional): qué incorrectas van, en ese orden; sirve para que la correcta no quede siempre en el mismo puesto de tamaño.
  function altsDe(c, letra, ids) {
    const malas = [], vistos = new Set([c.resp]);
    const lista = ids ? ids.map(id => c.malas.find(m => m.id === id)) : c.malas;
    if (lista.some(m => !m)) throw new Error(`«${c.enun}»: no existe la incorrecta pedida`);
    for (const m of lista) if (!vistos.has(m.t)) { vistos.add(m.t); malas.push([m.t, m.motivo]); }
    if (malas.length < 4) throw new Error(`«${c.enun}»: faltan distractores`);
    const fila = malas.slice(0, 4);
    fila.splice('ABCDE'.indexOf(letra), 0, [c.resp]);
    return fila;
  }
  // El valor de una opción con número («26 cm», «20 + 4π cm», «12,5π cm²»); un par (x; y) no tiene tamaño: null.
  function valorOpcion(t) {
    const x = String(t).replace(/\u202f/g, '').replace(/−/g, '-');
    if (x.startsWith('(')) return null;
    const m = /^(-?\d+(?:,\d+)?)?(?: \+ )?(?:(-?\d+(?:,\d+)?)?π)?/.exec(x), f = v => +String(v).replace(',', '.');
    if (!m || !m[0]) return null;
    const pi = x.includes('π'), k = pi ? (m[2] === undefined ? 1 : f(m[2])) : 0;
    return (m[1] !== undefined ? f(m[1]) : 0) + k * Math.PI;
  }
  // Las tres incorrectas de «Ahora tú». Con números, se eligen para que la correcta no sea casi siempre la del medio:
  // el azar elige, entre los puestos que se pueden armar (de la menor a la mayor), uno, y el trío que lo da (auditoría del 23 dic).
  function opcionesDe(c, r) {
    const ops = [{ id: 'c', texto: c.resp, correcta: true }], vistos = new Set([c.resp]);
    const malas = c.malas.slice();
    if (r) for (let i = malas.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [malas[i], malas[j]] = [malas[j], malas[i]]; }
    const unicas = malas.filter(m => !vistos.has(m.t) && vistos.add(m.t));
    let elegidas = unicas.slice(0, 3);
    const vc = valorOpcion(c.resp);
    if (r && vc !== null && unicas.length > 3 && unicas.every(m => valorOpcion(m.t) !== null)) {
      const porPuesto = {};
      for (let i = 0; i < unicas.length; i++) for (let j = i + 1; j < unicas.length; j++) for (let k = j + 1; k < unicas.length; k++) {
        const trio = [unicas[i], unicas[j], unicas[k]], puesto = trio.filter(m => valorOpcion(m.t) < vc).length;
        if (!porPuesto[puesto]) porPuesto[puesto] = trio;
      }
      const puestos = Object.keys(porPuesto);
      elegidas = porPuesto[puestos[Math.floor(r() * puestos.length)]];
    }
    for (const m of elegidas) ops.push({ id: m.id, texto: m.t, error: m.error, siFuera: m.siFuera });
    return ops;
  }
  const CUENTAS = [];
  // Un caso al azar sirve si deja al menos tres incorrectas distintas entre sí y de la correcta (cuatro opciones). Si un
  // punto cae en el origen, dos errores pueden dar lo mismo: entonces se sortea otro caso con el mismo azar.
  const distintas = c => new Set(c.malas.map(m => m.t).filter(t => t !== c.resp)).size;
  const conMalas = base => (r, tipo, quien) => {
    for (let k = 0; k < 40; k++) { const c = base(r, tipo, quien); if (distintas(c) >= 3) return c; }
    throw new Error(`sin caso con cuatro opciones: ${tipo}`);
  };
  // La solución de «Ahora tú»: las líneas del resuelto; si pasan de 40 palabras, sin la última (que repite el resultado).
  const solTxt = c => { let ls = c.sol.map(l => l.texto); while (ls.length > 1 && palabras(ls.join(' ')) > 40) ls = ls.slice(0, -1); return ls.join(' '); };
  function ejemplo(idea, c, o) {
    CUENTAS.push(Object.assign({ idea, titulo: o.titulo, respuesta: c.resp }, c.cuenta));
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: c.enun, datos: c.datos, figura: c.fig, resp: c.resp, espera: o.espera, letra: o.letra,
      alts: o.letra ? altsDe(c, o.letra, o.malas) : undefined, sol: c.sol.slice(0, o.letra ? 2 : 3) });
  }
  // Las cinco partes de «Así se resuelve» salen del mismo caso.
  const pasosDe = c => [
    { tipo: 'pide', texto: c.pasos.pide },
    { tipo: 'datos', texto: c.pasos.datos },
    { tipo: 'regla', texto: c.pasos.regla },
    { tipo: 'cuentas', texto: c.pasos.cuentas, ecuacion: c.pasos.ecuacion, dibujo: c.figSol },
    { tipo: 'sentido', texto: c.pasos.sentido },
  ];
  // Los casos que ya usan el juego, la predicción y los ejemplos: «Ahora tú» y «Así se resuelve» no los repiten.
  const USADOS = new Set();
  const marca = c => { USADOS.add(c.enun); return c; };
  function generarSin(gen, s, base) {
    for (let k = 0; k < 60; k++) { const c = gen(azar(base + 7919 * k)); if (!USADOS.has(c.enun)) return c; }
    throw new Error('sin caso nuevo');
  }

  // ====================================================================================================================
  // ---------- Idea 1: trasladar sin girar ----------
  // Objeto de la primera pantalla: la escuadra de cartón sobre la mesa cuadriculada del taller. Cambia: el paso (u; v).
  // Permanece: la escuadra y su silueta. Progresa: dónde queda la escuadra. Se reserva: la otra esquina de una escuadra
  // trasladada (Predice). Debe verse: la escuadra no gira ni cambia de tamaño.
  const ESC = [[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]].map(p => suma(p, [1, 1]));   // A = (1; 1), la punta B = (1; 4)
  const NOM_ESC = ['A', '', '', '', '', 'B'];
  const META1 = [6, 2];
  function dibujoJ1(v) {
    const img = M.trasladar(ESC, v.u, v.v), meta = M.trasladar(ESC, META1[0], META1[1]);
    return fig({ objeto: 'mesa', ventana: [0, 11, 0, 8], figuras: [
      tri(meta, null, null, { discontinua: true, relleno: 0 }),
      tri(ESC, 'i', ['A', '', '', '', '', ''], { discontinua: true, relleno: 0.06 }),
      tri(img, 'o', ['A′', '', '', '', '', ''], { marca: 0 }),
    ], lineas: v.u || v.v ? [{ de: ESC[0], a: img[0], color: 'h', flecha: true }] : [] });
  }
  // El paso de la Predice, (3; 4), queda fuera de lo que alcanza el juego (v llega a 3): antes era (3; 2) y el juego dibujaba
  // esa misma escuadra en ese mismo lugar, con la punta en la respuesta (segunda auditoría, 24 dic; regla 3).
  const P1 = { A: [1, 1], A2: [4, 5], B: [1, 4] };
  const B2 = suma(P1.B, resta(P1.A2, P1.A));
  const figP1 = revela => fig({ ejes: true, numeros: true, ventana: [-1, 8, -1, 9],
    figuras: [tri(ESC, 'i', NOM_ESC)].concat(revela ? [tri(M.trasladar(ESC, 3, 4), 'o', ['A′', '', '', '', '', 'B′'], { marca: 0 })] : []),
    puntos: revela ? [] : [{ x: P1.A2[0], y: P1.A2[1], t: 'A′', color: 'o', lado: [1, -0.5] }],
    lineas: [{ de: P1.A, a: P1.A2, color: 'h', flecha: true }].concat(revela ? [{ de: P1.B, a: B2, color: 'h', flecha: true }] : []) });
  const D_PASO = 'Paso (u; v): u a la derecha y v hacia arriba; si es negativo, al revés.';
  const D_TRAS = 'Trasladar: (x; y) pasa a (x + u; y + v), con el mismo paso para todo punto.';
  const D_SUMA = 'Abscisa: la x de un punto. Ordenada: su y.';
  function caso1(tipo, p) {
    const c = { tipo, cuenta: Object.assign({ tipo }, JSON.parse(JSON.stringify(p))) };
    const pz = p.paso, ux = pz ? `${num(pz[0])} y ${num(pz[1])}` : '';
    const triFig = A => [A, suma(A, [2, 0]), suma(A, [0, 2])];
    if (tipo === 'imagen') {
      const R = suma(p.A, pz);
      Object.assign(c, { enun: `Una ficha se traslada con el paso ${par(pz)}. Su vértice A está en ${par(p.A)}. ¿Dónde queda A′?`, datos: [D_PASO, D_TRAS], resp: par(R),
        fig: fig({ ejes: true, numeros: true, figuras: [tri(triFig(p.A), 'i', ['A', '', ''])] }),
        figSol: fig({ ejes: true, numeros: true, figuras: [tri(triFig(p.A), 'i', ['A', '', '']), tri(triFig(R), 'o', ['A′', '', ''])], lineas: [{ de: p.A, a: R, color: 'h', flecha: true }] }),
        sol: [{ texto: `Se suma el paso a cada coordenada.`, ecuacion: [`x: ${num(p.A[0])} + ${pz[0] < 0 ? `(${num(pz[0])})` : num(pz[0])} = ${num(R[0])}`, '   ·   ', `y: ${num(p.A[1])} + ${pz[1] < 0 ? `(${num(pz[1])})` : num(pz[1])} = ${num(R[1])}`] }, { texto: `A′ queda en ${par(R)}.` }],
        malas: [
          { id: 'resta', t: par(resta(p.A, pz)), error: 'M-TRA', motivo: 'resta el paso', siFuera: 'Bien que usas el paso en las dos coordenadas. Pero lo restaste: el paso se suma, y si es negativo, la suma lleva hacia la izquierda o hacia abajo.' },
          { id: 'cruza', t: par([p.A[0] + pz[1], p.A[1] + pz[0]]), error: 'M-TRA', motivo: 'cruza u y v', siFuera: 'Bien que sumas el paso. Pero cruzaste los números: u va con la x y v con la y.' },
          { id: 'solox', t: par([p.A[0] + pz[0], p.A[1]]), error: 'M-TRA', motivo: 'solo mueve a lo ancho', siFuera: 'Bien el avance horizontal. Pero la ficha también se mueve en vertical: la y cambia en v.' },
          { id: 'paso', t: par(pz), error: 'M-UNP', motivo: 'da el paso, no el punto', siFuera: 'Bien que el paso es la clave. Pero el paso dice cuánto se mueve A, no dónde queda: hay que sumarlo a la posición de A.' },
          { id: 'doble', t: par(suma(p.A, suma(pz, pz))), error: 'RMT-TRF-10', motivo: 'suma el paso dos veces', siFuera: 'Bien que sumas el paso. Pero lo sumaste dos veces: la ficha se traslada una sola vez.' },
        ],
        pasos: { pide: 'Piden dónde queda el vértice A después de la traslación.', datos: `Tengo A en ${par(p.A)} y el paso ${par(pz)}: ${pz[0] < 0 ? `${num(-pz[0])} a la izquierda` : `${num(pz[0])} a la derecha`} y ${pz[1] < 0 ? `${num(-pz[1])} hacia abajo` : `${num(pz[1])} hacia arriba`}.`,
          regla: 'Trasladar suma el paso: la x más u y la y más v.', cuentas: `Sumo coordenada por coordenada.`, ecuacion: [`x = ${num(p.A[0])} + ${pz[0] < 0 ? `(${num(pz[0])})` : num(pz[0])} = ${num(R[0])}`, '   ·   ', `y = ${num(p.A[1])} + ${pz[1] < 0 ? `(${num(pz[1])})` : num(pz[1])} = ${num(R[1])}`],
          sentido: `A′ ${par(R)} queda corrido lo que dice el paso, sin que la ficha gire.` } });
    } else if (tipo === 'otro') {
      const d = resta(p.A2, p.A), R = suma(p.B, d);
      Object.assign(c, { enun: `Una ficha se trasladó: su vértice A pasó de ${par(p.A)} a ${par(p.A2)}. Su vértice B estaba en ${par(p.B)}. ¿Dónde queda B′?`, datos: [D_PASO, D_TRAS], resp: par(R),
        fig: fig({ ejes: true, numeros: true, figuras: [tri([p.A, p.B, suma(p.A, [p.B[0] === p.A[0] ? 2 : 0, p.B[0] === p.A[0] ? 0 : 2])], 'i', ['A', 'B', ''])], puntos: [{ x: p.A2[0], y: p.A2[1], t: 'A′', color: 'o' }], lineas: [{ de: p.A, a: p.A2, color: 'h', flecha: true }] }),
        figSol: fig({ ejes: true, numeros: true, figuras: [tri([p.A, p.B, suma(p.A, [p.B[0] === p.A[0] ? 2 : 0, p.B[0] === p.A[0] ? 0 : 2])], 'i', ['A', 'B', '']), tri(M.trasladar([p.A, p.B, suma(p.A, [p.B[0] === p.A[0] ? 2 : 0, p.B[0] === p.A[0] ? 0 : 2])], d[0], d[1]), 'o', ['A′', 'B′', ''])], lineas: [{ de: p.A, a: p.A2, color: 'h', flecha: true }, { de: p.B, a: R, color: 'h', flecha: true }] }),
        sol: [{ texto: 'El paso es la imagen de A menos A.', ecuacion: [`u = ${num(p.A2[0])} − ${sg(p.A[0])} = ${num(d[0])}`, '   ·   ', `v = ${num(p.A2[1])} − ${sg(p.A[1])} = ${num(d[1])}`] }, { texto: `B avanza el mismo paso: B′ queda en ${par(R)}.` }, { texto: 'Toda la ficha se movió igual: por eso basta un vértice para saber el paso.' }],
        malas: [
          { id: 'copia', t: par(p.A2), error: 'M-UNP', motivo: 'pone B′ donde quedó A′', siFuera: 'Bien que B acompaña a A. Pero B no llega al mismo sitio que A: avanza lo mismo que A desde donde estaba.' },
          { id: 'final', t: par(suma(p.B, p.A2)), error: 'RMT-TRF-11', motivo: 'suma la posición final de A, no el paso', siFuera: 'Bien que sumas algo a B. Pero sumaste dónde quedó A; lo que se suma es el paso: imagen menos original.' },
          { id: 'resta', t: par(resta(p.B, d)), error: 'M-TRA', motivo: 'resta el paso', siFuera: 'Bien el paso. Pero lo restaste: B se mueve hacia el mismo lado que A.' },
          { id: 'solox', t: par([p.B[0] + d[0], p.B[1]]), error: 'M-TRA', motivo: 'solo mueve a lo ancho', siFuera: 'Bien el avance horizontal. Pero A también cambió de altura: B sube o baja lo mismo.' },
        ],
        pasos: { pide: 'Piden dónde queda B después de la misma traslación que llevó A a A′.', datos: `Tengo A en ${par(p.A)}, su imagen A′ en ${par(p.A2)} y B en ${par(p.B)}.`,
          regla: 'En una traslación todos los puntos avanzan el mismo paso; el paso es imagen menos original.', cuentas: `El paso es ${par(d)}; se lo sumo a B.`, ecuacion: [`B′ = (${num(p.B[0])} + ${d[0] < 0 ? `(${num(d[0])})` : num(d[0])}; ${num(p.B[1])} + ${d[1] < 0 ? `(${num(d[1])})` : num(d[1])})`],
          sentido: `De B a B′ se avanza lo mismo que de A a A′: las dos flechas son iguales.` } });
    } else if (tipo === 'original') {
      const R = resta(p.A2, pz);
      Object.assign(c, { enun: `Después de trasladarse con el paso ${par(pz)}, el vértice A de una ficha quedó en ${par(p.A2)}. ¿Dónde estaba A?`, datos: [D_PASO, D_TRAS], resp: par(R),
        fig: fig({ ejes: true, numeros: true, figuras: [tri(triFig(p.A2), 'o', ['A′', '', ''])] }),
        figSol: fig({ ejes: true, numeros: true, figuras: [tri(triFig(R), 'i', ['A', '', '']), tri(triFig(p.A2), 'o', ['A′', '', ''])], lineas: [{ de: R, a: p.A2, color: 'h', flecha: true }] }),
        sol: [{ texto: 'Se deshace el paso: se resta.', ecuacion: [`x = ${num(p.A2[0])} − ${pz[0] < 0 ? `(${num(pz[0])})` : num(pz[0])} = ${num(R[0])}`, '   ·   ', `y = ${num(p.A2[1])} − ${pz[1] < 0 ? `(${num(pz[1])})` : num(pz[1])} = ${num(R[1])}`] }, { texto: `A estaba en ${par(R)}.` }],
        malas: [
          { id: 'suma', t: par(suma(p.A2, pz)), error: 'M-TRA', motivo: 'suma el paso otra vez', siFuera: 'Bien que usas el paso. Pero A′ ya lo tiene sumado: para volver al original se resta.' },
          { id: 'cruza', t: par([p.A2[0] - pz[1], p.A2[1] - pz[0]]), error: 'M-TRA', motivo: 'cruza u y v', siFuera: 'Bien que restas el paso. Pero cruzaste los números: u va con la x y v con la y.' },
          { id: 'solox', t: par([p.A2[0] - pz[0], p.A2[1]]), error: 'M-TRA', motivo: 'solo deshace lo horizontal', siFuera: 'Bien lo horizontal. Pero la y también cambió con el paso: hay que deshacerla.' },
          { id: 'paso', t: par(pz), error: 'M-UNP', motivo: 'da el paso, no el punto', siFuera: 'Bien que el paso es la clave. Pero el paso dice cuánto se movió A, no dónde estaba.' },
        ],
        pasos: { pide: 'Piden dónde estaba A antes de la traslación.', datos: `Tengo A′ en ${par(p.A2)} y el paso ${par(pz)}.`, regla: 'Trasladar suma el paso; para volver, se resta.', cuentas: 'Resto el paso a cada coordenada de A′.', ecuacion: [`x = ${num(p.A2[0])} − ${pz[0] < 0 ? `(${num(pz[0])})` : num(pz[0])} = ${num(R[0])}`, '   ·   ', `y = ${num(p.A2[1])} − ${pz[1] < 0 ? `(${num(pz[1])})` : num(pz[1])} = ${num(R[1])}`],
          sentido: `Compruebo: ${par(R)} más el paso da ${par(p.A2)}.` } });
    } else if (tipo === 'paso') {
      const d = resta(p.A2, p.A);
      Object.assign(c, { enun: `Una ficha se trasladó y su vértice A pasó de ${par(p.A)} a ${par(p.A2)}. ¿Cuál fue el paso (u; v)?`, datos: [D_PASO, D_TRAS], resp: par(d),
        fig: fig({ ejes: true, numeros: true, figuras: [tri(triFig(p.A), 'i', ['A', '', ''])], puntos: [{ x: p.A2[0], y: p.A2[1], t: 'A′', color: 'o' }] }),
        figSol: fig({ ejes: true, numeros: true, figuras: [tri(triFig(p.A), 'i', ['A', '', '']), tri(triFig(p.A2), 'o', ['A′', '', ''])], lineas: [{ de: p.A, a: p.A2, color: 'h', flecha: true }] }),
        sol: [{ texto: 'El paso es la imagen menos el original.', ecuacion: [`u = ${num(p.A2[0])} − ${sg(p.A[0])} = ${num(d[0])}`, '   ·   ', `v = ${num(p.A2[1])} − ${sg(p.A[1])} = ${num(d[1])}`] }, { texto: `El paso es ${par(d)}.` }],
        malas: [
          { id: 'reves', t: par(resta(p.A, p.A2)), error: 'M-TRA', motivo: 'resta al revés', siFuera: 'Bien que restas las coordenadas. Pero al revés: el paso es imagen menos original, y así el signo dice hacia dónde fue.' },
          { id: 'final', t: par(p.A2), error: 'M-UNP', motivo: 'da la posición final', siFuera: 'Bien que miras dónde quedó A. Pero el paso no es la posición: es cuánto avanzó.' },
          { id: 'suma', t: par(suma(p.A, p.A2)), error: 'RMT-TRF-11', motivo: 'suma las posiciones', siFuera: 'Bien que juntas las dos posiciones. Pero el paso es la diferencia entre ellas, no la suma.' },
          { id: 'cruza', t: par([d[1], d[0]]), error: 'M-TRA', motivo: 'cruza u y v', siFuera: 'Bien las diferencias. Pero las cruzaste: u es lo que cambia la x, y v lo que cambia la y.' },
        ],
        pasos: { pide: 'Piden el paso de la traslación.', datos: `Tengo A en ${par(p.A)} y A′ en ${par(p.A2)}.`, regla: 'El paso es la imagen menos el original, coordenada por coordenada.', cuentas: 'Resto.', ecuacion: [`u = ${num(p.A2[0])} − ${sg(p.A[0])} = ${num(d[0])}`, '   ·   ', `v = ${num(p.A2[1])} − ${sg(p.A[1])} = ${num(d[1])}`],
          sentido: `Compruebo: ${par(p.A)} más ${par(d)} da ${par(p.A2)}.` } });
    } else if (tipo === 'dos') {
      const t = suma(p.paso, p.paso2), R = suma(p.A, t);
      Object.assign(c, { enun: `Una ficha se traslada primero con el paso ${par(p.paso)} y después con el paso ${par(p.paso2)}. Su vértice A estaba en ${par(p.A)}. ¿Dónde queda al final?`, datos: [D_PASO, D_TRAS], resp: par(R),
        fig: fig({ ejes: true, numeros: true, figuras: [tri(triFig(p.A), 'i', ['A', '', ''])] }, [p.A, suma(p.A, [2, 2]), R, suma(p.A, p.paso)]),
        figSol: fig({ ejes: true, numeros: true, figuras: [tri(triFig(p.A), 'i', ['A', '', '']), tri(triFig(R), 'o', ['A″', '', ''])], lineas: [{ de: p.A, a: suma(p.A, p.paso), color: 'h', flecha: true }, { de: suma(p.A, p.paso), a: R, color: 'h', flecha: true }] }, [p.A, suma(p.A, [2, 2]), R, suma(R, [2, 2]), suma(p.A, p.paso)]),
        sol: [{ texto: 'Los dos pasos se suman en un solo paso.', ecuacion: [`u = ${num(p.paso[0])} + ${p.paso2[0] < 0 ? `(${num(p.paso2[0])})` : num(p.paso2[0])} = ${num(t[0])}`, '   ·   ', `v = ${num(p.paso[1])} + ${p.paso2[1] < 0 ? `(${num(p.paso2[1])})` : num(p.paso2[1])} = ${num(t[1])}`] }, { texto: `Desde A ${par(p.A)}, la ficha queda en ${par(R)}.` }],
        malas: [
          { id: 'uno', t: par(suma(p.A, p.paso)), error: 'RMT-TRF-12', motivo: 'olvida el segundo paso', siFuera: 'Bien el primer paso. Pero falta el segundo: la ficha sigue desde ahí.' },
          { id: 'dos', t: par(suma(p.A, p.paso2)), error: 'RMT-TRF-12', motivo: 'solo usa el segundo paso', siFuera: 'Bien el segundo paso. Pero la ficha ya se había movido con el primero.' },
          { id: 'resta', t: par(resta(suma(p.A, p.paso), p.paso2)), error: 'M-TRA', motivo: 'resta el segundo paso', siFuera: 'Bien el primer paso. Pero el segundo también se suma: cada paso dice hacia dónde avanza.' },
          { id: 'total', t: par(t), error: 'M-UNP', motivo: 'da el paso total, no el punto', siFuera: 'Bien el paso total. Pero ese paso dice cuánto se movió A, no dónde quedó.' },
        ],
        pasos: { pide: 'Piden dónde queda A después de dos traslaciones seguidas.', datos: `Tengo A en ${par(p.A)} y los pasos ${par(p.paso)} y ${par(p.paso2)}.`, regla: 'Dos traslaciones seguidas son una sola, con la suma de los pasos.', cuentas: `El paso total es ${par(t)}; lo sumo a A.`, ecuacion: [`A″ = (${num(p.A[0])} + ${t[0] < 0 ? `(${num(t[0])})` : num(t[0])}; ${num(p.A[1])} + ${t[1] < 0 ? `(${num(t[1])})` : num(t[1])})`],
          sentido: `Paso a paso sale lo mismo: ${par(suma(p.A, p.paso))} y luego ${par(R)}.` } });
    } else if (tipo === 'suma') {
      const k = p.coord === 'x' ? 0 : 1, S0 = p.tri.reduce((s, q) => s + q[k], 0), R = S0 + 3 * pz[k], nom = p.coord === 'x' ? 'abscisas' : 'ordenadas';
      const img = M.trasladar(p.tri, pz[0], pz[1]);
      Object.assign(c, { enun: `El triángulo ABC, con A${par(p.tri[0])}, B${par(p.tri[1])} y C${par(p.tri[2])}, se traslada con el paso ${par(pz)}. ¿Cuánto suman las ${nom} de A′, B′ y C′?`, datos: [D_PASO, D_TRAS, D_SUMA], resp: num(R),
        fig: fig({ ejes: true, numeros: true, figuras: [tri(p.tri, 'i', ['A', 'B', 'C'])] }),
        figSol: fig({ ejes: true, numeros: true, figuras: [tri(p.tri, 'i', ['A', 'B', 'C']), tri(img, 'o', ['A′', 'B′', 'C′'])] }),
        sol: [{ texto: `Cada ${p.coord} aumenta en ${num(pz[k])}: las nuevas son ${img.map(q => num(q[k])).join(', ')}.` }, { texto: 'Su suma:', ecuacion: [img.map(q => (q[k] < 0 ? `(${num(q[k])})` : num(q[k]))).join(' + ') + ` = ${num(R)}`] }],
        malas: [
          { id: 'una', t: num(S0 + pz[k]), error: 'RMT-TRF-13', motivo: 'suma el paso una sola vez', siFuera: 'Bien que el paso cambia las coordenadas. Pero cambia las tres: hay que sumarlo a cada vértice.' },
          { id: 'sin', t: num(S0), error: 'M-UNP', motivo: 'suma las del original', siFuera: 'Bien la suma de las tres. Pero son las del original: falta el paso en cada una.' },
          { id: 'resta', t: num(S0 - 3 * pz[k]), error: 'M-TRA', motivo: 'resta el paso', siFuera: 'Bien que lo aplicas a los tres vértices. Pero lo restaste: el paso se suma.' },
          { id: 'otro', t: num(S0 + 3 * pz[1 - k]), error: 'M-TRA', motivo: 'usa el otro número del paso', siFuera: `Bien que lo sumas tres veces. Pero las ${nom} cambian con ${k ? 'v' : 'u'}, no con ${k ? 'u' : 'v'}.` },
          { id: 'ambos', t: num(S0 + 3 * (pz[0] + pz[1])), error: 'M-MEZ', motivo: 'suma los dos números del paso', siFuera: `Bien que sumas a cada vértice. Pero a las ${nom} solo les toca ${k ? 'v' : 'u'}; ${k ? 'u' : 'v'} mueve la otra coordenada.` },
          { id: 'doble', t: num(S0 + 6 * pz[k]), error: 'RMT-TRF-13', motivo: 'suma el paso dos veces a cada vértice', siFuera: 'Bien que el paso va en los tres vértices. Pero cada uno avanza el paso una sola vez.' },
        ],
        pasos: { pide: `Piden la suma de las ${nom} del triángulo trasladado.`, datos: `Tengo los tres vértices y el paso ${par(pz)}.`, regla: `Trasladar suma ${k ? 'v a cada ordenada' : 'u a cada abscisa'}.`, cuentas: `Sumo las ${nom} nuevas.`, ecuacion: [img.map(q => (q[k] < 0 ? `(${num(q[k])})` : num(q[k]))).join(' + ') + ` = ${num(R)}`],
          sentido: `Es la suma de antes, ${num(S0)}, más tres veces ${num(pz[k])}.` } });
    } else if (tipo === 'area') {
      const S = M.area(p.tri), img = M.trasladar(p.tri, pz[0], pz[1]);
      Object.assign(c, { enun: `En una cuadrícula de 1 cm, el triángulo ABC, con A${par(p.tri[0])}, B${par(p.tri[1])} y C${par(p.tri[2])}, se traslada con el paso ${par(pz)}. ¿Cuál es el área de A′B′C′?`, datos: [D_TRAS, 'Área de un triángulo: base · altura / 2.'], resp: `${num(S)} cm²`,
        fig: fig({ ejes: true, numeros: true, figuras: [tri(p.tri, 'i', ['A', 'B', 'C'])] }),
        figSol: fig({ ejes: true, numeros: true, figuras: [tri(p.tri, 'i', ['A', 'B', 'C']), tri(img, 'o', ['A′', 'B′', 'C′'])] }),
        sol: [{ texto: 'Trasladar no cambia el tamaño: A′B′C′ es congruente con ABC y tiene su misma área.' }, { texto: `Base ${num(p.base)} cm y altura ${num(p.alt)} cm:`, ecuacion: [`${num(p.base)} · ${num(p.alt)} / 2 = ${num(S)} cm²`] }],
        malas: [], pasos: {} });
    }
    return c;
  }

  const mover = {
    id: 'mover-sin-deformar',
    titulo: 'Trasladar sin girar',
    pregunta: '¿Qué le pasa a cada punto de una figura cuando se traslada?',
    temas: ['Congruencia de figuras', 'Rotación y traslación'],
    pieza: PZ,
    aprendizaje: 'Al trasladar, cada punto avanza el mismo paso (u; v): (x; y) pasa a (x + u; y + v); la imagen es congruente con la original.',
    actividad: 'Elegir el paso que lleva una escuadra hasta su silueta.',
    lee: {
      tarjetas: [
        { titulo: 'La escuadra del taller', texto: 'En el taller de arte, Rosa desliza una escuadra de cartón sobre una mesa cuadriculada. No la gira ni la levanta: solo la corre.',
          pieza: PZ, dibujo: fig({ objeto: 'mesa', ventana: [0, 11, 0, 8], figuras: [tri(ESC, 'i', ['A', '', '', '', '', ''], { marca: 0 })] }) },
        { titulo: 'Dos números por punto', texto: 'Cada punto se ubica con dos números, sus coordenadas, escritos (x; y): primero cuánto a la derecha del punto O y después cuánto hacia arriba. La esquina A está en (1; 1).',
          pieza: PZ, dibujo: fig({ ejes: true, numeros: true, ventana: [-1, 8, -1, 6], figuras: [tri(ESC, 'i', NOM_ESC)] }) },
        { titulo: 'El paso', texto: 'Un deslizamiento se describe con un paso (u; v): u cuadritos a la derecha y v hacia arriba. Un número negativo lleva hacia la izquierda o hacia abajo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige el paso y lleva la escuadra hasta su silueta punteada. Mira la flecha de la esquina A y lo que pasa con el resto de la escuadra.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Rosa debe guardar la escuadra en su silueta punteada, deslizándola sin girarla. Elige el paso.',
      mision: { texto: 'Lleva la escuadra hasta su silueta punteada.', logrado: v => v.u === META1[0] && v.v === META1[1], bien: 'Listo: la escuadra calza en su silueta.' },
      voz: 'Sigue la flecha de la esquina A.',
      leyenda: [
        { s: 'A', t: 'la esquina que se sigue' },
        { s: H('(u; v)'), t: 'el paso: derecha y arriba' },
        { s: O('A′'), t: 'dónde queda esa esquina' },
      ],
      controles: [
        { id: 'u', etiqueta: 'u: a la derecha', min: 0, max: 7, paso: 1, inicio: 0, decimales: 0, color: 'c-h' },
        { id: 'v', etiqueta: 'v: hacia arriba', min: 0, max: 3, paso: 1, inicio: 0, decimales: 0, color: 'c-h' },
      ],
      dibujo: v => dibujoJ1(v),
      lectura: v => ['Esquina ', O(`A′${par(suma([1, 1], [v.u, v.v]))}`), ' con el paso ', H(par([v.u, v.v]))],
      minimo: 3,
    },
    predice: {
      pregunta: 'Rosa trasladó otra vez la escuadra. Su esquina A pasó de (1; 1) a (4; 5). La punta B estaba en (1; 4). ¿Dónde queda ahora?',
      datos: ['Esquina A: de (1; 1) a (4; 5).', 'Punta B: en (1; 4) antes de moverla.'],
      voz: 'La escuadra no gira ni se estira.',
      opciones: [
        { id: 'copia', texto: '(4; 5)', error: 'M-UNP', siFuera: 'Bien que la punta acompaña a la esquina. Pero no llega al mismo sitio que A: avanza lo mismo que A desde donde estaba.' },
        { id: 'c', texto: '(4; 8)', correcta: true },
        { id: 'solox', texto: '(4; 4)', error: 'M-TRA', siFuera: 'Bien los 3 cuadritos a la derecha. Pero A también subió: la punta sube lo mismo que A.' },
        { id: 'final', texto: '(5; 9)', error: 'RMT-TRF-11', siFuera: 'Bien que sumas algo a la punta. Pero sumaste dónde quedó A; se suma lo que avanzó A, no su posición.' },
      ],
      dibujo: figP1(false),
      revelar: figP1(true),
      coincide: 'Coincide: la esquina avanzó 3 a la derecha y 4 hacia arriba, y la punta avanzó lo mismo.',
      noCoincide: 'Revisemos cuánto avanzó la esquina A y apliquémoslo a la punta.',
    },
    mira: {
      haz: ['Lleva la punta B', 'Compara las dos flechas', 'Mide la escuadra movida'],
      pieza: PZ,
      datos: Object.assign({}, figP1(true).datos, {
        figuras: [tri(ESC, 'i', NOM_ESC), tri(M.trasladar(ESC, 3, 4), 'o', ['A′', '', '', '', '', 'B′'], { marca: 0, desde: 2 })],
        lineas: [{ de: P1.A, a: P1.A2, color: 'h', flecha: true }, { de: P1.B, a: B2, color: 'h', flecha: true, desde: 1 }],
        puntos: [{ x: P1.A2[0], y: P1.A2[1], t: 'A′', color: 'o', lado: [1, -0.5], hasta: 1 }] }),
      voz: 'Todas las flechas son iguales.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La esquina A pasó de (1; 1) a (4; 5). Lo que avanzó es la imagen menos el original: el paso.', ecuacion: ['u = 4 − 1 = 3', '   ·   ', 'v = 5 − 1 = 4'] },
        { estado: { corte: 1 }, texto: 'La escuadra no gira ni se estira: la punta B avanza el mismo paso, 3 a la derecha y 4 hacia arriba.', ecuacion: ['x = 1 + 3 = 4', '   ·   ', 'y = 4 + 4 = 8'] },
        { estado: { corte: 2 }, texto: ['La punta queda en ', O('B′(4; 8)'), '. Las dos flechas son iguales: todos los puntos se trasladan igual.'] },
        { estado: { corte: 2 }, texto: 'Los lados y el área de la escuadra no cambiaron: la imagen es congruente con la original, calza justo sobre ella.' },
      ],
    },
    regla: {
      texto: 'Trasladar es deslizar una figura sin girarla: cada punto avanza el mismo paso, u a la derecha y v hacia arriba (con signo menos, al revés). El paso es la imagen menos el original. Dos traslaciones seguidas suman sus pasos. Los lados, los ángulos y el área no cambian: la imagen es congruente con la original.',
      ecuacion: [Q('(x; y)'), ' → ', O('(x + '), H('u'), O('; y + '), H('v'), O(')')],
      dibujo: figP1(true),
      condicion: 'u y v llevan su signo: hacia la izquierda o hacia abajo son negativos.',
      voz: 'Un paso para todos.',
    },
    mundo: {
      hecho: 'Los mosaicos que copió Escher',
      parrafos: [
        'En 1936, el artista holandés Maurits Cornelis Escher pasó varios días en la Alhambra de Granada copiando sus mosaicos. Desde entonces dibujó figuras que llenan un plano entero sin huecos.',
        'El truco es trasladar: una misma baldosa se copia una y otra vez con el mismo paso. Si se corre todo el dibujo ese paso, cada baldosa cae sobre otra igual.',
      ],
      pregunta: {
        texto: 'En un mosaico, cada baldosa se copia con el paso (5;\u00a00). La punta de una baldosa está en (2;\u00a01). ¿Dónde queda esa punta en la copia de al lado?',
        opciones: [
          { id: 'c', texto: '(7;\u00a01)', correcta: true },
          { id: 'paso', texto: '(5;\u00a00)', error: 'M-UNP', siFuera: 'Bien que la copia avanza el paso. Pero ese es el paso, no la punta: se suma a (2;\u00a01).' },
          { id: 'ambas', texto: '(7;\u00a06)', error: 'M-TRA', siFuera: 'Bien la x. Pero el paso no sube: la y sigue en 1.' },
        ],
        porque: 'Trasladar suma el paso a cada punto: (2 + 5;\u00a01 + 0) = (7;\u00a01). Todas las puntas del mosaico están a 5 de distancia, en fila.',
      },
      // Fuente leída (segunda auditoría, 24 dic): MacTutor, biografía de Escher: segunda visita a la Alhambra en 1936, «days
      // on end» copiando los mosaicos con su esposa, y después «obsessed with the concept of regular division of the plane».
      fuente: 'MacTutor (Universidad de St Andrews), biografía de Maurits Cornelius Escher.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = generarSin(r => casoAzar1(r, ['imagen', 'otro', 'dos', 'suma'][s % 4], 'r'), s, s + 900);
        return { enunciado: c.enun, datos: c.datos, dibujo: c.fig, pasos: pasosDe(c), respuesta: [F(c.resp)] };
      },
    },
    // Ahora tú, por tipos (semilla % 4): imagen · la otra esquina · el punto de partida · el paso; y cada 5, la suma.
    ahoraTu: {
      pieza: PZ,
      voz: 'Halla el paso y aplícalo a cada punto.',
      generar(s) {
        const tipo = s % 5 === 4 ? 'suma' : ['imagen', 'otro', 'original', 'paso'][s % 4];
        const c = generarSin(r => casoAzar1(r, tipo, 'a'), s, s);
        return { pregunta: c.enun, datos: c.datos, dibujo: c.fig, opciones: opcionesDe(c, azar(s + 31)), solucion: { texto: solTxt(c), dibujo: c.figSol } };
      },
    },
  };
  // Casos al azar. quien 'a' (Ahora tú) y 'r' (Así se resuelve) usan pasos de paridad distinta: nunca el mismo caso.
  const casoAzar1 = conMalas(casoAzarBase1);
  function casoAzarBase1(r, tipo, quien) {
    const imp = quien === 'a' ? 1 : 0;
    const paso = () => { let u; do u = r.ent(-4, 5); while (u === 0 || Math.abs(u % 2) !== imp); let v; do v = r.ent(-3, 4); while (v === 0); return [u, v]; };
    const A = [r.ent(-2, 3), r.ent(-2, 3)];
    if (tipo === 'imagen') return caso1('imagen', { A, paso: paso() });
    if (tipo === 'original') { const pz = paso(); return caso1('original', { A2: suma(A, pz), paso: pz }); }
    if (tipo === 'paso') { const pz = paso(); return caso1('paso', { A, A2: suma(A, pz) }); }
    if (tipo === 'otro') { const pz = paso(), B = suma(A, r.elegir([[0, 3], [3, 0], [2, 2], [0, 2], [-2, 2]])); return caso1('otro', { A, A2: suma(A, pz), B }); }
    if (tipo === 'dos') return caso1('dos', { A, paso: paso(), paso2: paso() });
    const t = [A, suma(A, [r.ent(2, 4), 0]), suma(A, [r.ent(0, 2), r.ent(2, 3)])];
    return caso1('suma', { tri: t, paso: paso(), coord: r.elegir(['x', 'y']) });
  }
  USADOS.add(caso1('otro', { A: P1.A, A2: P1.A2, B: P1.B }).enun);
  const EJEMPLOS_1 = [
    ejemplo(1, marca(caso1('imagen', { A: [2, 1], paso: [3, 2] })), { nivel: 1, titulo: 'Paso a la derecha y arriba', espera: '(5; 3)' }),
    ejemplo(1, marca(caso1('imagen', { A: [4, 3], paso: [-3, 1] })), { nivel: 1, titulo: 'Un paso hacia la izquierda', espera: '(1; 4)' }),
    ejemplo(1, marca(caso1('imagen', { A: [1, 4], paso: [2, -3] })), { nivel: 1, titulo: 'Bajar también es un paso', espera: '(3; 1)' }),
    ejemplo(1, marca(caso1('paso', { A: [1, 1], A2: [5, 3] })), { nivel: 1, titulo: '¿Cuánto avanzó?', espera: '(4; 2)' }),
    ejemplo(1, marca(caso1('original', { A2: [6, 4], paso: [4, 1] })), { nivel: 1, titulo: '¿Dónde estaba?', espera: '(2; 3)' }),
    ejemplo(1, marca(caso1('otro', { A: [0, 1], A2: [3, 2], B: [2, 1] })), { nivel: 2, titulo: 'La otra esquina', espera: '(5; 2)' }),
    ejemplo(1, marca(caso1('otro', { A: [4, 4], A2: [1, 2], B: [4, 1] })), { nivel: 2, titulo: 'Hacia atrás y abajo', espera: '(1; −1)' }),
    ejemplo(1, marca(caso1('dos', { A: [1, 2], paso: [3, 1], paso2: [2, -3] })), { nivel: 2, titulo: 'Dos pasos seguidos', espera: '(6; 0)' }),
    ejemplo(1, marca(caso1('paso', { A: [3, 2], A2: [-1, 4] })), { nivel: 2, titulo: 'Un paso con signo menos', espera: '(−4; 2)' }),
    ejemplo(1, marca(caso1('area', { tri: [[1, 1], [5, 1], [1, 4]], paso: [3, -2], base: 4, alt: 3 })), { nivel: 2, titulo: 'El área no se mueve', espera: '6 cm²' }),
    ejemplo(1, marca(caso1('suma', { tri: [[1, 1], [4, 1], [2, 3]], paso: [3, -2], coord: 'x' })), { nivel: 3, titulo: 'Suma de abscisas', espera: '16', letra: 'C' }),
    ejemplo(1, marca(caso1('suma', { tri: [[-1, 2], [3, 1], [1, 4]], paso: [2, -3], coord: 'y' })), { nivel: 3, titulo: 'Suma de ordenadas', espera: '−2', letra: 'A' }),
    ejemplo(1, marca(caso1('otro', { A: [-2, 1], A2: [1, -1], B: [0, 4] })), { nivel: 3, titulo: 'Del segundo cuadrante al cuarto', espera: '(3; 2)', letra: 'E' }),
    ejemplo(1, marca(caso1('dos', { A: [-1, 3], paso: [4, -2], paso2: [-1, -3] })), { nivel: 3, titulo: 'Ida y vuelta a medias', espera: '(2; −2)', letra: 'B' }),
    ejemplo(1, marca(caso1('otro', { A: [3, -1], A2: [-1, 2], B: [2, 3] })), { nivel: 3, titulo: 'Hacia la izquierda y arriba', espera: '(−2; 6)', letra: 'D' }),
  ];
  aire(EJEMPLOS_1, { 1: [-2, 8, -1, 6] });
  mover.ejemplos = EJEMPLOS_1;

  // ====================================================================================================================
  // ---------- Idea 2: girar alrededor de un punto ----------
  // Objeto: una lámina transparente sujeta a la mesa con un chinche (el centro de giro). Cambia: el giro (cuartos de
  // vuelta y sentido). Permanece: el chinche y la distancia de cada punto a él. Se reserva: las coordenadas de un punto
  // girado 90° alrededor del origen (Predice; el juego no tiene ejes ni coordenadas).
  const BAND = [[0.8, 0.4], [1.2, 3.2], [3.6, 2.6], [1.0, 1.8]];          // el banderín de la lámina; la estrella en el 3.er vértice
  const META2 = -90;
  // La lámina transparente (un cuadrado clavado con el chinche cerca de su esquina): gira con el banderín.
  const HOJA = [[-0.6, -0.6], [4.1, -0.6], [4.1, 3.9], [-0.6, 3.9]];
  const giroJ2 = v => (v.sentido === 'horario' ? -1 : 1) * 90 * v.cuartos;
  function dibujoJ2(v) {
    const g = giroJ2(v), img = M.girar(BAND, g), meta = M.girar(BAND, META2);
    return fig({ objeto: 'lamina', cuadricula: 0, ventana: [-5, 5, -4.4, 4.4], chinche: [0, 0], figuras: [
      tri(M.girar(HOJA, g), null, null, { tenue: true, relleno: 0.05 }),
      tri(meta, null, null, { discontinua: true, relleno: 0, estrella: 2 }),
      tri(BAND, 'i', null, { discontinua: true, relleno: 0.05 }),
      tri(img, 'o', null, { estrella: 2, relleno: 0.2 }),
    ], arcos: g ? [{ cx: 0, cy: 0, r: 1.1, a0: 30, a1: 30 + g, color: 'h', flecha: true }] : [] });
  }
  const P2 = { A: [4, 1], img: M.girar([[4, 1]], 90)[0] };
  const figP2 = revela => fig({ ejes: true, numeros: true, ventana: [-3, 6, -3, 6],
    puntos: [{ x: 4, y: 1, t: 'A(4; 1)', color: 'i', lado: [1, -1] }].concat(revela ? [{ x: P2.img[0], y: P2.img[1], t: 'A′', color: 'o', lado: [-1, 1] }] : []),
    lineas: [{ de: [0, 0], a: P2.A, color: 'i' }].concat(revela ? [{ de: [0, 0], a: P2.img, color: 'o' }] : []),
    arcos: [{ cx: 0, cy: 0, r: 1.2, a0: 14, a1: 104, color: 'h', flecha: true }] });
  const D_G90 = 'Giro de 90° antihorario alrededor de O: (x; y) pasa a (−y; x).';
  const D_GH = 'Giro de 90° horario alrededor de O: (x; y) pasa a (y; −x).';
  const D_G180 = 'Giro de 180° alrededor de O: (x; y) pasa a (−x; −y).';
  const D_VUELTA = 'Una vuelta entera mide 360° y deja todo como estaba.';
  const ruleG = a => (a === 90 ? D_G90 : a === -90 || a === 270 ? D_GH : D_G180);
  function malasGiro(A, a, C = [0, 0]) {
    const img = M.girar([A], a, C)[0], opu = M.girar([A], -a, C)[0], m180 = M.girar([A], 180, C)[0], m90 = M.girar([A], 90, C)[0];
    const out = [];
    if (Math.abs(a) === 90) out.push(mala('dir', par(opu), 'M-DIR', `gira en sentido ${a > 0 ? 'horario' : 'antihorario'}`, `Bien el cuarto de vuelta. Pero lo diste en sentido ${a > 0 ? 'horario' : 'antihorario'}: el antihorario va contra las agujas del reloj, de la derecha hacia arriba.`));
    if (Math.abs(a) === 90) out.push(mala('m180', par(m180), 'M-ANG', 'da media vuelta, no un cuarto', 'Bien que el punto da vuelta alrededor del centro. Pero diste media vuelta: un cuarto de vuelta deja el punto a 90° de donde estaba.'));
    else out.push(mala('m90', par(m90), 'M-ANG', 'da un cuarto de vuelta, no media', 'Bien que el punto gira alrededor del centro. Pero 180° es media vuelta: el punto queda al otro lado del centro.'));
    out.push(mala('espejo', par([2 * C[0] - A[0], A[1]]), 'M-MEZ', 'lo refleja en vez de girarlo', 'Bien que cambia de lado. Pero eso es un reflejo: solo cambió el signo de la x. Un giro cambia las dos coordenadas de lugar.'));
    out.push(mala('cruza', par([C[0] + A[1] - C[1], C[1] + A[0] - C[0]]), 'RMT-TRF-14', 'solo intercambia x e y', 'Bien que x e y cambian de lugar. Pero falta el signo: en el giro de 90° una de las dos cambia de signo.'));
    out.push(mala('espejoX', par([A[0], 2 * C[1] - A[1]]), 'M-MEZ', 'lo refleja en el eje horizontal', 'Bien que cambia de lado. Pero solo cambió el signo de la y: eso es un reflejo, no un giro.'));
    return out.filter(m => m.t !== par(img));
  }
  function caso2(tipo, p) {
    const c = { tipo, cuenta: Object.assign({ tipo }, JSON.parse(JSON.stringify(p))) };
    const C = p.C || [0, 0];
    if (tipo === 'imagen' || tipo === 'grande') {
      const a = p.giro, ar = tipo === 'grande' ? ((a % 360) + 360) % 360 : a, ae = ar === 270 ? -90 : ar;
      const R = M.girar([p.A], ae)[0];
      const enun = tipo === 'imagen' ? `El punto A${par(p.A)} gira ${giroTxt(a)} alrededor del origen O. ¿Dónde queda A′?`
        : `Una lámina gira ${giroTxt(a)} alrededor del chinche, puesto en el origen O. Su punto A estaba en ${par(p.A)}. ¿Dónde queda A′?`;
      const rem = Math.abs(a) % 360, sen = a > 0 ? 'antihorario' : 'horario';
      const sobra = tipo === 'grande' ? `${Math.abs(a)}° = ${Math.floor(Math.abs(a) / 360) * 360}° + ${rem}°; quedan ${rem}° en sentido ${sen}${rem === 270 ? `, que es igual a 90° en sentido ${a > 0 ? 'horario' : 'antihorario'}` : ''}` : '';
      const malas = malasGiro(p.A, ae);
      if (tipo === 'grande') malas.unshift(mala('sobra', par(M.girar([p.A], Math.sign(a) * (rem === 180 ? 90 : 360 - rem))[0]), 'RMT-TRF-15', 'reduce mal las vueltas', 'Bien que se quitan las vueltas enteras. Pero lo que sobra se gira en el mismo sentido: hay que restar 360° tantas veces como quepan.'));
      Object.assign(c, { enun, datos: tipo === 'grande' ? [ruleG(ae), D_VUELTA] : [ruleG(ae)], resp: par(R),
        fig: fig({ ejes: true, numeros: true, chinche: tipo === 'grande' ? [0, 0] : undefined, puntos: [{ x: p.A[0], y: p.A[1], t: 'A', color: 'i' }], lineas: [{ de: [0, 0], a: p.A, color: 'i' }] }, [p.A, R]),
        figSol: fig({ ejes: true, numeros: true, puntos: [{ x: p.A[0], y: p.A[1], t: 'A', color: 'i' }, { x: R[0], y: R[1], t: 'A′', color: 'o' }], lineas: [{ de: [0, 0], a: p.A, color: 'i' }, { de: [0, 0], a: R, color: 'o' }] }, [p.A, R]),
        sol: (tipo === 'grande' ? [{ texto: `Se quitan las vueltas enteras: ${sobra}.` }] : [])
          .concat([{ texto: ae === 90 ? 'En el giro de 90° antihorario, (x; y) pasa a (−y; x).' : ae === -90 ? 'En el giro de 90° horario, (x; y) pasa a (y; −x).' : 'En el giro de 180°, (x; y) pasa a (−x; −y).',
            ecuacion: [`${par(p.A)} → ${par(R)}`] }, { texto: `A′ queda en ${par(R)}, a la misma distancia de O que A.` }]),
        malas,
        pasos: paso5(`Piden dónde queda A después del giro.`, `Tengo A en ${par(p.A)} y un giro de ${giroTxt(a)} alrededor de O.`,
          tipo === 'grande' ? 'Las vueltas enteras no cambian nada: se quitan. Lo que sobra se gira con su regla.' : (ae === 90 ? 'Giro de 90° antihorario: (x; y) pasa a (−y; x).' : ae === -90 ? 'Giro de 90° horario: (x; y) pasa a (y; −x).' : 'Giro de 180°: (x; y) pasa a (−x; −y).'),
          tipo === 'grande' ? `${Mayus(sobra)}. Aplico su regla.` : 'Aplico la regla a las coordenadas de A.', [`${par(p.A)} → ${par(R)}`],
          `A y A′ están a la misma distancia de O, y el ángulo entre OA y OA′ es el del giro.`) });
    } else if (tipo === 'centro') {
      const a = p.giro, R = M.girar([p.A], a, C)[0], d = resta(p.A, C), dg = M.girar([d], a)[0];
      const malas = [mala('origen', par(M.girar([p.A], a)[0]), 'M-CEN', 'gira alrededor del origen', 'Bien la regla del giro. Pero el centro no es el origen: primero se mide A desde el centro, se gira eso y se vuelve a sumar el centro.'),
        mala('sinVolver', par(dg), 'RMT-TRF-16', 'no vuelve a sumar el centro', 'Bien que mides A desde el centro y lo giras. Pero falta volver: al resultado se le suma el centro.')].concat(malasGiro(p.A, a, C));
      Object.assign(c, { enun: `El punto A${par(p.A)} gira ${giroTxt(a)} alrededor del punto C${par(C)}. ¿Dónde queda A′?`, datos: [ruleG(a), 'Desde C: lo que hay que avanzar desde C para llegar a A.'], resp: par(R),
        fig: fig({ ejes: true, numeros: true, puntos: [{ x: p.A[0], y: p.A[1], t: 'A', color: 'i' }, { x: C[0], y: C[1], t: 'C', color: 'h' }], lineas: [{ de: C, a: p.A, color: 'i' }] }, [p.A, R, C]),
        figSol: fig({ ejes: true, numeros: true, puntos: [{ x: p.A[0], y: p.A[1], t: 'A', color: 'i' }, { x: C[0], y: C[1], t: 'C', color: 'h' }, { x: R[0], y: R[1], t: 'A′', color: 'o' }], lineas: [{ de: C, a: p.A, color: 'i' }, { de: C, a: R, color: 'o' }] }, [p.A, R, C]),
        sol: [{ texto: `Desde C, A está en ${par(d)}. Eso se gira:`, ecuacion: [`${par(d)} → ${par(dg)}`] }, { texto: `Se vuelve a sumar C: A′ queda en ${par(R)}.`, ecuacion: [`(${num(C[0])} + ${sg(dg[0])}; ${num(C[1])} + ${sg(dg[1])})`] }],
        malas,
        pasos: paso5('Piden dónde queda A al girar alrededor de C, no del origen.', `Tengo A en ${par(p.A)}, el centro C en ${par(C)} y un giro de ${giroTxt(a)}.`,
          'Se mide A desde el centro, se gira con la regla del origen y se vuelve a sumar el centro.', `Desde C, A está en ${par(d)}; girado queda ${par(dg)}. Le sumo C.`, [`A′ = (${num(C[0])} + ${sg(dg[0])}; ${num(C[1])} + ${sg(dg[1])}) = ${par(R)}`],
          `C no se movió y A′ está tan lejos de C como A.`) });
    } else if (tipo === 'suma') {
      const a = p.giro, img = M.girar(p.tri, a), k = p.coord === 'x' ? 0 : 1, nom = k ? 'ordenadas' : 'abscisas', R = img.reduce((s, q) => s + q[k], 0);
      const S0 = p.tri.reduce((s, q) => s + q[k], 0), So = p.tri.reduce((s, q) => s + q[1 - k], 0), opu = M.girar(p.tri, -a).reduce((s, q) => s + q[k], 0);
      Object.assign(c, { enun: `El triángulo ABC, con A${par(p.tri[0])}, B${par(p.tri[1])} y C${par(p.tri[2])}, gira ${giroTxt(a)} alrededor del origen. ¿Cuánto suman las ${nom} de A′, B′ y C′?`, datos: [ruleG(a), D_SUMA], resp: num(R),
        fig: fig({ ejes: true, numeros: true, figuras: [tri(p.tri, 'i', ['A', 'B', 'C'])] }, p.tri.concat(img)),
        figSol: fig({ ejes: true, numeros: true, figuras: [tri(p.tri, 'i', ['A', 'B', 'C']), tri(img, 'o', ['A′', 'B′', 'C′'])] }, p.tri.concat(img)),
        sol: [{ texto: `Con la regla del giro, las ${nom} nuevas son ${img.map(q => num(q[k])).join(', ')}.` }, { texto: 'Su suma:', ecuacion: [img.map(q => sg(q[k])).join(' + ') + ` = ${num(R)}`] }],
        malas: [mala('dir', num(opu), 'M-DIR', 'gira en el otro sentido', 'Bien la regla de un cuarto de vuelta. Pero la del otro sentido: revisa hacia dónde va el giro.'),
          mala('sin', num(S0), 'M-UNP', 'suma las del original', `Bien la suma de las tres. Pero son las ${nom} de antes del giro.`),
          mala('otra', num(So), 'RMT-TRF-14', 'cambia de coordenada sin el signo', 'Bien que x e y cambian de lugar. Pero falta el signo que pone el giro.'),
          mala('m180', num(-S0), 'M-ANG', 'da media vuelta', 'Bien el cambio de signo. Pero eso es media vuelta: en un cuarto de vuelta, x e y cambian de lugar.'),
          mala('uno', num(img[0][k] + p.tri[1][k] + p.tri[2][k]), 'RMT-TRF-13', 'gira solo el vértice A', 'Bien el giro de A. Pero giran los tres vértices: B y C también cambian.')].filter(m => m.t !== num(R)),
        pasos: paso5(`Piden la suma de las ${nom} del triángulo girado.`, `Tengo los tres vértices y un giro de ${giroTxt(a)} alrededor de O.`, a > 0 ? 'Giro de 90° antihorario: (x; y) pasa a (−y; x).' : 'Giro de 90° horario: (x; y) pasa a (y; −x).',
          `Giro cada vértice y sumo las ${nom}.`, [img.map(q => sg(q[k])).join(' + ') + ` = ${num(R)}`], `El triángulo girado sigue a la misma distancia de O y con los mismos lados.`) });
    }
    return c;
  }
  const girar = {
    id: 'girar-alrededor',
    titulo: 'Girar alrededor de un punto',
    pregunta: '¿Dónde queda un punto cuando la figura gira un cuarto de vuelta alrededor de otro?',
    temas: ['Rotación y traslación', 'Congruencia de figuras'],
    pieza: PZ,
    aprendizaje: 'Al girar 90° alrededor del origen, (x; y) pasa a (−y; x) en sentido antihorario y a (y; −x) en sentido horario.',
    actividad: 'Girar una lámina sujeta con un chinche hasta que la estrella caiga en su casillero.',
    lee: {
      tarjetas: [
        { titulo: 'La lámina y el chinche', texto: 'Una lámina transparente está sujeta a la mesa con un chinche. La lámina puede girar, pero el chinche no se mueve: es el centro de giro.',
          pieza: PZ, dibujo: fig({ objeto: 'lamina', cuadricula: 0, ventana: [-5, 5, -4.4, 4.4], chinche: [0, 0], figuras: [tri(HOJA, null, null, { tenue: true, relleno: 0.05 }), tri(BAND, 'i', null, { estrella: 2 })],
            textos: [{ x: -1.8, y: -1.4, t: 'chinche', color: 'h' }, { x: -2.8, y: 3.3, t: 'lámina', peso: 400 }], lineas: [{ de: [-2.2, 2.9], a: [-0.7, 2.5], flecha: true }] }) },
        { titulo: 'Dos sentidos', texto: 'El sentido horario es el de las agujas del reloj. El antihorario va al revés: de la derecha hacia arriba. Un cuarto de vuelta mide 90°.' },
        { titulo: 'Qué no cambia', texto: 'Al girar, cada punto da vueltas alrededor del chinche sin acercarse ni alejarse. La lámina no se estira: su figura sigue siendo congruente.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige cuántos cuartos de vuelta y en qué sentido. Mira dónde queda la estrella del banderín.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Gira la lámina alrededor del chinche hasta que la estrella del banderín caiga en el casillero punteado.',
      mision: { texto: 'Haz que la estrella caiga en el casillero punteado.', logrado: v => giroJ2(v) % 360 === META2 || giroJ2(v) === 270, bien: 'Listo: un cuarto de vuelta en sentido horario.' },
      voz: 'El chinche no se mueve.',
      leyenda: [
        { s: 'chinche', t: 'el centro: no se mueve' },
        { s: H('θ'), t: 'el giro y su sentido' },
        { s: O('lámina girada'), t: 'dónde queda el banderín' },
      ],
      controles: [
        { id: 'cuartos', etiqueta: 'Cuartos de vuelta', opciones: [1, 2, 3].map(k => ({ valor: k, texto: String(k) })), inicio: 1 },
        { id: 'sentido', etiqueta: 'Sentido', opciones: [{ valor: 'antihorario', texto: 'Antihorario' }, { valor: 'horario', texto: 'Horario' }], inicio: 'antihorario' },
      ],
      dibujo: v => dibujoJ2(v),
      lectura: v => (v.cuartos ? ['Giro: ', H(`θ = ${90 * v.cuartos}°`), ` en sentido ${v.sentido}`] : ['Sin girar: ', H('θ = 0°')]),
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora la lámina está sobre los ejes, con el chinche en el origen O. El punto A(4; 1) gira 90° en sentido antihorario. ¿Dónde queda A′?',
      datos: ['Punto A en (4; 1).', 'Centro de giro: O(0; 0).', 'Giro: 90° en sentido antihorario.'],
      voz: 'Antihorario: de la derecha hacia arriba.',
      opciones: [
        { id: 'dir', texto: '(1; −4)', error: 'M-DIR', siFuera: 'Bien el cuarto de vuelta. Pero lo diste en sentido horario: el antihorario lleva A, que está a la derecha, hacia arriba.' },
        { id: 'm180', texto: '(−4; −1)', error: 'M-ANG', siFuera: 'Bien que A da vuelta alrededor de O. Pero diste media vuelta: un cuarto de vuelta deja A arriba de O, no al otro lado.' },
        { id: 'espejo', texto: '(−4; 1)', error: 'M-MEZ', siFuera: 'Bien que A cambia de lado. Pero eso es un reflejo en el eje y: en un giro, x e y cambian de lugar.' },
        { id: 'c', texto: '(−1; 4)', correcta: true },
      ],
      dibujo: figP2(false),
      revelar: figP2(true),
      coincide: 'Coincide: lo que estaba 4 a la derecha queda 4 hacia arriba, y lo que estaba 1 arriba queda 1 a la izquierda.',
      noCoincide: 'Revisemos qué le pasa a cada coordenada en un cuarto de vuelta.',
    },
    mira: {
      haz: ['Gira la escuadrita', 'Lee dónde quedó', 'Compara OA con OA′'],
      pieza: PZ,
      datos: Object.assign({}, figP2(true).datos, {
        figuras: [tri([[0, 0], [4, 0], [4, 1]], 'i', null, { abierta: true, relleno: 0 }), tri([[0, 0], [0, 4], [-1, 4]], 'o', null, { abierta: true, relleno: 0, desde: 1 })],
        puntos: [{ x: 4, y: 1, t: 'A(4; 1)', color: 'i', lado: [1, -1] }, { x: -1, y: 4, t: 'A′(−1; 4)', color: 'o', lado: [-1, 1], desde: 2 }],
        lineas: [], textos: [{ x: 2, y: -0.7, t: '4', color: 'i' }, { x: 4.5, y: 0.5, t: '1', color: 'i' }, { x: 0.5, y: 2, t: '4', color: 'o', desde: 1 }, { x: -0.5, y: 4.6, t: '1', color: 'o', desde: 1 }] }),
      voz: 'La escuadrita gira entera.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Para llegar a A desde O se avanzan 4 a la derecha y 1 hacia arriba: una escuadrita de lados 4 y 1.' },
        { estado: { corte: 1 }, texto: 'La escuadrita gira entera un cuarto de vuelta antihorario: el tramo de 4 que iba a la derecha ahora sube, y el de 1 que subía ahora va a la izquierda.' },
        { estado: { corte: 2 }, texto: ['A′ queda 1 a la izquierda y 4 arriba: ', O('A′(−1; 4)'), '. La x nueva es la y de antes con signo cambiado; la y nueva es la x de antes.'], ecuacion: ['(4; 1) → (−1; 4)'] },
        { estado: { corte: 2 }, texto: 'OA y OA′ miden lo mismo y forman un ángulo recto: el punto giró sin acercarse ni alejarse de O.' },
      ],
    },
    regla: {
      texto: 'Al girar, cada punto da vueltas alrededor del centro sin acercarse ni alejarse. Alrededor del origen, 90° antihorario lleva (x; y) a (−y; x); 90° horario, a (y; −x); 180°, a (−x; −y). Las vueltas enteras de 360° no cambian nada. Con otro centro C, se mide desde C, se gira y se vuelve a sumar C.',
      ecuacion: [Q('(x; y)'), ' → ', O('(−y; x)'), '   ·   ', H('θ'), ' = 90° antihorario'],
      dibujo: figP2(true),
      condicion: 'Las reglas con coordenadas valen para giros alrededor del origen O(0; 0) y de múltiplos de 90°.',
      voz: 'Un cuarto de vuelta cambia x e y de lugar.',
    },
    mundo: {
      hecho: 'La rueda que gira sobre el Támesis',
      parrafos: [
        'El London Eye, la gran rueda de Londres, mide 135 m de alto y lleva 32 cabinas. Gira tan despacio que el paseo dura unos 30 minutos.',
        'La rueda gira alrededor de su eje, que nunca se mueve, y cada cabina da vueltas sin acercarse ni alejarse del eje: siempre está a la misma distancia de él.',
      ],
      pregunta: {
        texto: 'Si una vuelta entera dura 30 minutos, ¿cuántos grados gira una cabina en 10 minutos?',
        opciones: [
          { id: 'c', texto: '120°', correcta: true },
          { id: 'dividir', texto: '36°', error: 'M-ANG', siFuera: 'Bien que se reparte la vuelta de 360°. Pero no en 10 partes: 10 minutos son un tercio de los 30 que dura la vuelta.' },
          { id: 'por', texto: '300°', error: 'M-ANG', siFuera: 'Bien que usas los minutos. Pero 10 minutos es menos de una vuelta: un tercio de 360°.' },
        ],
        porque: '10 minutos son la tercera parte de los 30 que tarda una vuelta: 360° / 3 = 120°.',
      },
      // Fuente leída (segunda auditoría, 24 dic): transcripción de BBC News, «The Travel Show» (21 nov 2021), en archive.org:
      // «135 metres tall», «32 capsules», el paseo dura «30 minutes». El diámetro de 120 m no está ahí: se quitó, con los 60 m.
      fuente: 'BBC News, «The Travel Show» (21 nov 2021); transcripción en archive.org.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = generarSin(r => casoAzar2(r, ['imagen', 'grande', 'centro', 'suma'][s % 4], 'r'), s, s + 900);
        return { enunciado: c.enun, datos: c.datos, dibujo: c.fig, pasos: pasosDe(c), respuesta: [F(c.resp)] };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero el sentido; después, la regla.',
      generar(s) {
        const c = generarSin(r => casoAzar2(r, ['imagen', 'grande', 'centro', 'suma'][s % 4], 'a'), s, s);
        return { pregunta: c.enun, datos: c.datos, dibujo: c.fig, opciones: opcionesDe(c, azar(s + 31)), solucion: { texto: solTxt(c), dibujo: c.figSol } };
      },
    },
  };
  const casoAzar2 = conMalas(casoAzarBase2);
  function casoAzarBase2(r, tipo, quien) {
    const imp = quien === 'a' ? 1 : 0;
    // A con x ≠ ±y, las dos distintas de 0: así cada distractor da un punto distinto.
    let A; do A = [r.ent(-4, 5), r.ent(-4, 5)]; while (A[0] === 0 || A[1] === 0 || Math.abs(A[0]) === Math.abs(A[1]) || Math.abs(A[0] + A[1]) % 2 !== imp);
    if (tipo === 'imagen') return caso2('imagen', { A, giro: r.elegir([90, -90, 90, -90, 180]) });
    if (tipo === 'grande') return caso2('grande', { A, giro: r.signo() * r.elegir([450, 630, 810, 540]) });
    if (tipo === 'centro') { let C; do C = [r.ent(-2, 3), r.ent(-2, 3)]; while ((C[0] === 0 && C[1] === 0) || Math.abs(A[0] - C[0]) === Math.abs(A[1] - C[1]) || A[0] === C[0] || A[1] === C[1]); return caso2('centro', { A, C, giro: r.elegir([90, -90]) }); }
    const t = [A, suma(A, [r.ent(2, 3), 0]), suma(A, [r.ent(0, 1), r.ent(2, 3)])];
    return caso2('suma', { tri: t, giro: r.elegir([90, -90]), coord: r.elegir(['x', 'y']) });
  }
  USADOS.add(caso2('imagen', { A: [4, 1], giro: 90 }).enun);
  const EJEMPLOS_2 = [
    ejemplo(2, marca(caso2('imagen', { A: [3, 2], giro: 90 })), { nivel: 1, titulo: 'Un cuarto de vuelta antihorario', espera: '(−2; 3)' }),
    ejemplo(2, marca(caso2('imagen', { A: [2, 5], giro: -90 })), { nivel: 1, titulo: 'Un cuarto de vuelta horario', espera: '(5; −2)' }),
    ejemplo(2, marca(caso2('imagen', { A: [4, -1], giro: 180 })), { nivel: 1, titulo: 'Media vuelta', espera: '(−4; 1)' }),
    ejemplo(2, marca(caso2('imagen', { A: [-3, 1], giro: 90 })), { nivel: 1, titulo: 'Desde el segundo cuadrante', espera: '(−1; −3)' }),
    ejemplo(2, marca(caso2('imagen', { A: [-2, -5], giro: -90 })), { nivel: 1, titulo: 'Horario desde abajo', espera: '(−5; 2)' }),
    ejemplo(2, marca(caso2('grande', { A: [5, 2], giro: 450 })), { nivel: 2, titulo: 'Más de una vuelta', espera: '(−2; 5)' }),
    ejemplo(2, marca(caso2('grande', { A: [1, 3], giro: 540 })), { nivel: 2, titulo: 'Una vuelta y media', espera: '(−1; −3)' }),
    ejemplo(2, marca(caso2('centro', { A: [5, 2], C: [2, 1], giro: 90 })), { nivel: 2, titulo: 'El chinche fuera del origen', espera: '(1; 4)' }),
    ejemplo(2, marca(caso2('centro', { A: [1, 4], C: [-1, 1], giro: 180 })), { nivel: 2, titulo: 'Media vuelta alrededor de C', espera: '(−3; −2)' }),
    ejemplo(2, marca(caso2('suma', { tri: [[1, 1], [4, 1], [1, 3]], giro: 90, coord: 'x' })), { nivel: 2, titulo: 'Abscisas después del giro', espera: '−5' }),
    ejemplo(2, marca(caso2('grande', { A: [4, 3], giro: -630 })), { nivel: 3, titulo: 'Seiscientos treinta grados', espera: '(−3; 4)', letra: 'D' }),
    ejemplo(2, marca(caso2('centro', { A: [4, -1], C: [1, 2], giro: -90 })), { nivel: 3, titulo: 'Horario alrededor de C', espera: '(−2; −1)', letra: 'B' }),
    ejemplo(2, marca(caso2('centro', { A: [-1, 3], C: [1, -1], giro: 90 })), { nivel: 3, titulo: 'Antihorario alrededor de C', espera: '(−3; −3)', letra: 'E' }),
    ejemplo(2, marca(caso2('suma', { tri: [[2, -1], [5, 0], [3, 3]], giro: -90, coord: 'y' })), { nivel: 3, titulo: 'Ordenadas después del giro', espera: '−10', letra: 'A' }),
    ejemplo(2, marca(caso2('grande', { A: [-2, 5], giro: 810 })), { nivel: 3, titulo: 'Más de dos vueltas', espera: '(−5; −2)', letra: 'C' }),
  ];
  aire(EJEMPLOS_2, { 1: [-5, 5, -1, 6], 5: [-8, 2, -6, 5], 6: [-5, 6, -1, 8], 8: [-3, 7, -1, 7], 11: [-6, 5, -1, 7], 12: [-5, 5, -4, 3], 15: [-8, 2, -5, 6] });
  girar.ejemplos = EJEMPLOS_2;

  // ====================================================================================================================
  // ---------- Idea 3: reflejar en un espejo ----------
  // Objeto: un espejo de pie sobre la mesa cuadriculada y una tarjeta con forma de bandera. Cambia: dónde está el espejo
  // (la recta x = c). Permanece: la tarjeta. Se reserva: las coordenadas del reflejo de un punto en x = 3 (Predice; el
  // juego no tiene ejes numerados).
  const TARJ = [[1, 1], [2, 1], [2, 3], [3.5, 3.5], [2, 4], [1, 4]];      // la bandera: asta y banderín, sin simetría
  const META3 = 5;
  function dibujoJ3(v) {
    const img = M.reflejar(TARJ, { x: v.c }), meta = M.reflejar(TARJ, { x: META3 });
    return fig({ objeto: 'espejo', ventana: [0, 11, 0, 5.5], espejo: { x: v.c }, figuras: [
      tri(meta, null, null, { discontinua: true, relleno: 0 }),
      tri(TARJ, 'i', ['A', '', '', '', '', ''], { marca: 0 }),
      tri(img, 'o', ['A′', '', '', '', '', ''], { marca: 0, relleno: 0.2 }),
    ] });
  }
  const P3 = { A: [5, 2], c: 3, img: [1, 2] };
  const figP3 = revela => fig({ ejes: true, numeros: true, ventana: [-1, 8, -1, 4], espejo: { x: 3 },
    puntos: [{ x: 5, y: 2, t: 'A(5; 2)', color: 'i', lado: [1, 1] }].concat(revela ? [{ x: 1, y: 2, t: 'A′', color: 'o', lado: [-1, 1] }] : []),
    lineas: revela ? [{ de: [5, 2], a: [1, 2], color: 'o', discontinua: true }] : [],
    textos: [{ x: 3, y: 3.6, t: 'x = 3', color: 'h' }] });
  const D_REFX = ['Espejo en el eje x: (x; y) pasa a (x; −y).', 'Espejo en el eje y: (x; y) pasa a (−x; y).'];
  const D_REFC = ['Espejo en la recta x = c: (x; y) pasa a (2c − x; y).', 'Espejo en la recta y = c: (x; y) pasa a (x; 2c − y).'];
  const D_CEN = 'Simetría central respecto de C(a; b): (x; y) pasa a (2a − x; 2b − y).';
  function caso3(tipo, p) {
    const c = { tipo, cuenta: Object.assign({ tipo }, JSON.parse(JSON.stringify(p))) };
    const A = p.A;
    if (tipo === 'eje' || tipo === 'recta') {
      const vert = p.eje.x !== undefined, cc = vert ? p.eje.x : p.eje.y, R = M.reflejar([A], p.eje)[0];
      const nomE = tipo === 'eje' ? (vert ? 'el eje y' : 'el eje x') : `la recta ${vert ? 'x' : 'y'} = ${num(cc)}`;
      const otra = vert ? [A[0], 2 * cc - A[1]] : [2 * cc - A[0], A[1]];
      const malas = [
        mala('otra', par(otra), 'M-MEZ', 'cambia la coordenada equivocada', `Bien la cuenta del reflejo. Pero el espejo es ${vert ? 'vertical' : 'horizontal'}: cambia la ${vert ? 'x' : 'y'} y la ${vert ? 'y' : 'x'} queda igual.`),
        mala('signo', par(vert ? [-A[0], A[1]] : [A[0], -A[1]]), 'M-EJE', 'refleja en el eje, no en la recta', `Bien que cambia la ${vert ? 'x' : 'y'}. Pero solo con el signo se refleja en el eje; el espejo está en ${vert ? 'x' : 'y'} = ${num(cc)}.`),
        mala('sobre', par(vert ? [cc, A[1]] : [A[0], cc]), 'RMT-TRF-14', 'deja el punto sobre el espejo', 'Bien que va hacia el espejo. Pero el reflejo lo pasa: queda al otro lado, a la misma distancia.'),
        mala('ambas', par([-A[0], -A[1]]), 'M-MEZ', 'cambia las dos coordenadas', 'Bien que algo cambia de signo. Pero cambiar las dos es una media vuelta alrededor del origen, no un reflejo.'),
        mala('dist', par(vert ? [cc - A[0], A[1]] : [A[0], cc - A[1]]), 'RMT-TRF-13', 'resta en vez de duplicar la recta', `Bien que usas la recta. Pero la cuenta es 2c menos la coordenada: el punto queda tan lejos del espejo como estaba.`),
        mala('cruza', par([A[1], A[0]]), 'RMT-TRF-14', 'intercambia x e y', 'Bien que algo cambia. Pero intercambiar x e y es reflejar en la diagonal, no en este espejo.'),
      ].filter(m => m.t !== par(R));
      const ecu = vert ? `x = 2 · ${sg(cc)} − ${sg(A[0])} = ${num(R[0])}` : `y = 2 · ${sg(cc)} − ${sg(A[1])} = ${num(R[1])}`;
      Object.assign(c, { enun: `El punto A${par(A)} se refleja en ${nomE}. ¿Dónde queda A′?`, datos: tipo === 'eje' ? D_REFX : D_REFC, resp: par(R),
        fig: fig({ ejes: true, numeros: true, espejo: p.eje, puntos: [{ x: A[0], y: A[1], t: 'A', color: 'i' }] }, [A, R, vert ? [cc, 0] : [0, cc]]),
        figSol: fig({ ejes: true, numeros: true, espejo: p.eje, puntos: [{ x: A[0], y: A[1], t: 'A', color: 'i' }, { x: R[0], y: R[1], t: 'A′', color: 'o' }], lineas: [{ de: A, a: R, color: 'o', discontinua: true }] }, [A, R, vert ? [cc, 0] : [0, cc]]),
        sol: [{ texto: `El espejo es ${vert ? 'vertical' : 'horizontal'}: cambia la ${vert ? 'x' : 'y'} y la ${vert ? 'y' : 'x'} queda igual.`, ecuacion: [tipo === 'eje' ? `${par(A)} → ${par(R)}` : ecu] }, { texto: `A′ queda en ${par(R)}, tan lejos del espejo como A.` }],
        malas,
        pasos: paso5('Piden el reflejo de A.', `Tengo A en ${par(A)} y el espejo en ${nomE}.`, tipo === 'eje' ? 'En un eje, la coordenada que cruza el espejo cambia de signo y la otra queda igual.' : 'En la recta x = c, la x pasa a 2c − x; en y = c, la y pasa a 2c − y.',
          `El espejo es ${vert ? 'vertical' : 'horizontal'}: solo cambia la ${vert ? 'x' : 'y'}.`, [tipo === 'eje' ? `${par(A)} → ${par(R)}` : ecu], `A y A′ quedan a la misma distancia del espejo, uno a cada lado.`) });
    } else if (tipo === 'dos') {
      const R1 = M.reflejar([A], p.e1)[0], R = M.reflejar([R1], p.e2)[0];
      const nom = e => (e.x !== undefined ? (e.x === 0 ? 'el eje y' : `la recta x = ${num(e.x)}`) : (e.y === 0 ? 'el eje x' : `la recta y = ${num(e.y)}`));
      const malas = [
        mala('uno', par(R1), 'RMT-TRF-12', 'hace solo el primer reflejo', 'Bien el primer reflejo. Pero falta el segundo: se refleja la imagen otra vez.'),
        mala('dos', par(M.reflejar([A], p.e2)[0]), 'RMT-TRF-12', 'hace solo el segundo reflejo', 'Bien el segundo reflejo. Pero se aplica a la imagen del primero, no a A.'),
        mala('vuelve', par(A), 'RMT-TRF-15', 'cree que dos reflejos se anulan', 'Bien que dos reflejos en un mismo espejo se anulan. Pero aquí son dos espejos distintos.'),
        mala('cruza', par([A[1], A[0]]), 'RMT-TRF-14', 'intercambia x e y', 'Bien que algo cambia. Pero intercambiar x e y no es reflejar en estos espejos.'),
        mala('otroEje', par(M.reflejar([A], p.e1.x !== undefined ? { y: 0 } : { x: 0 })[0]), 'M-MEZ', 'usa el otro eje', 'Bien que un reflejo cambia una sola coordenada. Pero cambiaste la que no cruza el espejo.'),
        mala('signos', par([-R[0], -R[1]]), 'M-EJE', 'cambia los signos de más', 'Bien la idea de dos reflejos. Pero cada espejo cambia una sola coordenada: revisa cuál cambia en cada uno.'),
      ].filter(m => m.t !== par(R));
      Object.assign(c, { enun: `El punto A${par(A)} se refleja primero en ${nom(p.e1)} y su imagen, después, en ${nom(p.e2)}. ¿Dónde queda al final?`, datos: D_REFX.concat(p.e1.x || p.e1.y || p.e2.x || p.e2.y ? D_REFC : []), resp: par(R),
        fig: fig({ ejes: true, numeros: true, puntos: [{ x: A[0], y: A[1], t: 'A', color: 'i' }] }, [A, R, R1]),
        figSol: fig({ ejes: true, numeros: true, puntos: [{ x: A[0], y: A[1], t: 'A', color: 'i' }, { x: R1[0], y: R1[1], t: 'A′', color: 'o' }, { x: R[0], y: R[1], t: 'A″', color: 'o' }], lineas: [{ de: A, a: R1, color: 'o', discontinua: true }, { de: R1, a: R, color: 'o', discontinua: true }] }, [A, R, R1]),
        sol: [{ texto: `Primer reflejo, en ${nom(p.e1)}:`, ecuacion: [`${par(A)} → ${par(R1)}`] }, { texto: `Segundo reflejo, en ${nom(p.e2)}:`, ecuacion: [`${par(R1)} → ${par(R)}`] }],
        malas,
        pasos: paso5('Piden dónde queda A después de dos reflejos seguidos.', `Tengo A en ${par(A)}; el primer espejo es ${nom(p.e1)} y el segundo, ${nom(p.e2)}.`, 'Cada reflejo cambia solo la coordenada que cruza su espejo; el segundo se aplica a la imagen del primero.',
          `Primero ${par(A)} → ${par(R1)}; después reflejo esa imagen.`, [`${par(R1)} → ${par(R)}`], JSON.stringify(p.e1) === JSON.stringify(p.e2) ? 'Dos reflejos en el mismo espejo se anulan: el punto vuelve a su lugar.' : (p.e1.x !== undefined) !== (p.e2.x !== undefined) ? 'Un espejo vertical y uno horizontal juntos dan media vuelta: cambian las dos coordenadas.' : 'Dos espejos paralelos juntos trasladan el punto: la figura no queda volteada.') });
    } else if (tipo === 'central') {
      const C = p.C, R = M.central([A], C)[0];
      const malas = [
        mala('origen', par([-A[0], -A[1]]), 'M-CEN', 'usa el origen como centro', `Bien el cambio de las dos coordenadas. Pero el centro es C${par(C)}, no el origen: x pasa a 2a − x.`),
        mala('sobre', par(C), 'RMT-TRF-14', 'deja el punto en el centro', 'Bien que va hacia C. Pero lo pasa: queda al otro lado de C, a la misma distancia.'),
        mala('resta', par(resta(C, A)), 'RMT-TRF-13', 'resta en vez de duplicar el centro', 'Bien que usas C. Pero la cuenta es 2a − x y 2b − y: C queda justo en el medio de A y A′.'),
        mala('solox', par([2 * C[0] - A[0], A[1]]), 'M-MEZ', 'cambia solo la x', 'Bien la cuenta de la x. Pero en la simetría central también cambia la y.'),
        mala('suma', par(suma(A, C)), 'RMT-TRF-11', 'suma el centro', 'Bien que usas C. Pero sumarlo traslada el punto: en la simetría, C es el punto medio de A y A′.'),
      ].filter(m => m.t !== par(R));
      Object.assign(c, { enun: `Halla el simétrico del punto A${par(A)} respecto del punto C${par(C)}.`, datos: [D_CEN, 'C queda justo en el medio entre A y A′.'], resp: par(R),
        fig: fig({ ejes: true, numeros: true, puntos: [{ x: A[0], y: A[1], t: 'A', color: 'i' }, { x: C[0], y: C[1], t: 'C', color: 'h' }] }, [A, R, C]),
        figSol: fig({ ejes: true, numeros: true, puntos: [{ x: A[0], y: A[1], t: 'A', color: 'i' }, { x: C[0], y: C[1], t: 'C', color: 'h' }, { x: R[0], y: R[1], t: 'A′', color: 'o' }], lineas: [{ de: A, a: R, color: 'o', discontinua: true }] }, [A, R, C]),
        sol: [{ texto: 'C es el punto medio: se duplica C y se resta A.', ecuacion: [`x = 2 · ${sg(C[0])} − ${sg(A[0])} = ${num(R[0])}`, '   ·   ', `y = 2 · ${sg(C[1])} − ${sg(A[1])} = ${num(R[1])}`] }, { texto: `A′ queda en ${par(R)}.` }],
        malas,
        pasos: paso5('Piden el simétrico de A respecto de C.', `Tengo A en ${par(A)} y el centro C en ${par(C)}.`, 'En la simetría central, C es el punto medio de A y A′: (x; y) pasa a (2a − x; 2b − y). Es una media vuelta alrededor de C.',
          'Duplico C y le resto A.', [`x = 2 · ${sg(C[0])} − ${sg(A[0])} = ${num(R[0])}`, '   ·   ', `y = 2 · ${sg(C[1])} − ${sg(A[1])} = ${num(R[1])}`], `Compruebo: el punto medio de A y ${par(R)} es C.`) });
    }
    return c;
  }
  const reflejar = {
    id: 'reflejar-en-eje',
    titulo: 'Reflejar en un espejo',
    pregunta: '¿Qué coordenada cambia cuando un punto se refleja en un espejo?',
    temas: ['Congruencia de figuras', 'Rotación y traslación'],
    pieza: PZ,
    aprendizaje: 'Un espejo vertical en x = c cambia solo la x: (x; y) pasa a (2c − x; y), a la misma distancia del espejo.',
    actividad: 'Mover un espejo de pie hasta que el reflejo de la bandera caiga en su silueta.',
    lee: {
      tarjetas: [
        { titulo: 'El espejo de pie', texto: 'Sobre la mesa hay una tarjeta con forma de bandera y un espejo de pie. En el espejo se ve la bandera al otro lado, volteada.',
          pieza: PZ, dibujo: fig({ objeto: 'espejo', ventana: [0, 11, 0, 5.5], espejo: { x: 6 }, figuras: [tri(TARJ, 'i', ['A', '', '', '', '', ''], { marca: 0 })] }) },
        { titulo: 'Misma distancia', texto: 'Cada punto y su reflejo están a la misma distancia del espejo, uno a cada lado. La línea que los une cruza el espejo en ángulo recto.' },
        { titulo: 'Volteada', texto: 'El reflejo es congruente con la tarjeta, pero volteado: si el banderín apunta a la derecha, en el reflejo apunta a la izquierda.' },
        { titulo: 'Qué mirar al jugar', texto: 'Corre el espejo a la derecha o a la izquierda. Mira cuánto se mueve el reflejo cuando el espejo se corre un poco.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Corre el espejo de pie hasta que el reflejo de la bandera caiga justo en la silueta punteada.',
      mision: { texto: 'Haz que el reflejo caiga en la silueta punteada.', logrado: v => v.c === META3, bien: 'Listo: el espejo quedó justo en el medio.' },
      voz: 'Mira cuánto se corre el reflejo.',
      leyenda: [
        { s: H('espejo'), t: 'la recta x = c' },
        { s: 'A', t: 'la esquina que se sigue' },
        { s: O('A′'), t: 'su reflejo' },
      ],
      controles: [{ id: 'c', etiqueta: 'Espejo en x =', min: 3.5, max: 5.5, paso: 0.5, inicio: 4, decimales: 1, color: 'c-h' }],
      dibujo: v => dibujoJ3(v),
      lectura: v => ['Espejo en ', H(`x = ${num(v.c)}`), v.c === META3 ? ': el reflejo calza' : ''],
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora la mesa tiene ejes. El espejo está en la recta x = 3 y el punto A está en (5; 2). ¿Dónde queda su reflejo A′?',
      datos: ['Punto A en (5; 2).', 'Espejo: la recta vertical x = 3.'],
      voz: 'El espejo es vertical.',
      opciones: [
        { id: 'eje', texto: '(−5; 2)', error: 'M-EJE', siFuera: 'Bien que solo cambia la x. Pero así se refleja en el eje y; el espejo está en x = 3, a 2 de A.' },
        { id: 'otra', texto: '(5; −2)', error: 'M-MEZ', siFuera: 'Bien que algo cambia de signo. Pero el espejo es vertical: cambia la x, no la y.' },
        { id: 'c', texto: '(1; 2)', correcta: true },
        { id: 'sobre', texto: '(3; 2)', error: 'RMT-TRF-14', siFuera: 'Bien que A va hacia el espejo. Pero el reflejo lo pasa: queda al otro lado, a la misma distancia.' },
      ],
      dibujo: figP3(false),
      revelar: figP3(true),
      coincide: 'Coincide: A está 2 a la derecha del espejo, y su reflejo, 2 a la izquierda.',
      noCoincide: 'Revisemos a qué distancia del espejo está A.',
    },
    mira: {
      haz: ['Cruza el espejo', 'Lee la altura', 'Haz la cuenta de la x'],
      pieza: PZ,
      datos: Object.assign({}, figP3(true).datos, {
        puntos: [{ x: 5, y: 2, t: 'A(5; 2)', color: 'i', lado: [1, 1] }, { x: 1, y: 2, t: 'A′(1; 2)', color: 'o', lado: [-1, 1], desde: 2 }],
        lineas: [{ de: [5, 2], a: [3, 2], color: 'i' }, { de: [3, 2], a: [1, 2], color: 'o', desde: 1 }],
        cotas: [{ de: [3, 2], a: [5, 2], t: '2', color: 'i', lado: -1 }, { de: [1, 2], a: [3, 2], t: '2', color: 'o', lado: -1, desde: 1 }] }),
      voz: 'Lo mismo a cada lado.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El espejo es la recta vertical x = 3. A está 2 a su derecha: 5 − 3 = 2.', ecuacion: ['5 − 3 = 2'] },
        { estado: { corte: 1 }, texto: 'El reflejo queda a la misma distancia, 2, pero al otro lado: a la izquierda del espejo.', ecuacion: ['3 − 2 = 1'] },
        { estado: { corte: 2 }, texto: ['La altura no cambia, porque el espejo es vertical: ', O('A′(1; 2)'), '.'] },
        { estado: { corte: 2 }, texto: 'En una sola cuenta: la x pasa a 2 · 3 − 5 = 1. El espejo queda justo en el medio entre A y A′.', ecuacion: ['x = 2 · 3 − 5 = 1'] },
      ],
    },
    regla: {
      texto: 'Un punto y su reflejo quedan a la misma distancia del espejo. Un espejo vertical en x = c cambia solo la x, que pasa a 2c − x; uno horizontal en y = c cambia solo la y. La simetría central respecto de C cambia las dos: es una media vuelta alrededor de C. El reflejo es congruente, pero volteado.',
      ecuacion: [Q('(x; y)'), ' → ', O('(2'), H('c'), O(' − x; y)')],
      dibujo: figP3(true),
      condicion: 'La fórmula con x = c vale para un espejo vertical; con un espejo horizontal en y = c, la y pasa a 2c − y.',
      voz: 'El espejo queda en el medio.',
    },
    mundo: {
      hecho: 'La palabra al revés de las ambulancias',
      parrafos: [
        'En muchas ambulancias, la palabra AMBULANCE va pintada al revés en el frente, como se ve en un espejo.',
        'Así, el conductor de adelante la lee bien en su espejo retrovisor: el espejo voltea de izquierda a derecha y deja la palabra derecha otra vez.',
      ],
      pregunta: {
        texto: 'Una letra que se ve igual en un espejo vertical no cambia al pintarla al revés. ¿Cuál de estas letras de AMBULANCE es así?',
        opciones: [
          { id: 'c', texto: 'A', correcta: true },
          { id: 'b', texto: 'B', error: 'M-EJE', siFuera: 'Bien que la B tiene simetría. Pero la tiene con una recta horizontal: en un espejo vertical sus panzas miran al otro lado.' },
          { id: 'n', texto: 'N', error: 'M-MEZ', siFuera: 'Bien que la N se ve igual si se le da media vuelta. Pero eso es un giro, no un reflejo: en el espejo su diagonal se inclina al revés.' },
        ],
        porque: 'La A tiene un eje de simetría vertical: cada punto y su reflejo quedan a la misma distancia de ese eje. Por eso se ve igual en el espejo.',
      },
      // Fuente leída (23 dic): Wikipedia, «Mirror writing» (uso en ambulancias para leer en el retrovisor), cotejado con
      // explicaciones de física escolar (lateral inversion). No se cita año de origen: no hay fuente firme.
      fuente: 'Wikipedia, «Mirror writing», sección de usos modernos (consultada el 23 dic 2026).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = generarSin(r => casoAzar3(r, ['eje', 'recta', 'dos', 'central'][s % 4], 'r'), s, s + 900);
        return { enunciado: c.enun, datos: c.datos, dibujo: c.fig, pasos: pasosDe(c), respuesta: [F(c.resp)] };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Mira si el espejo es vertical u horizontal.',
      generar(s) {
        const c = generarSin(r => casoAzar3(r, ['eje', 'recta', 'dos', 'central'][s % 4], 'a'), s, s);
        return { pregunta: c.enun, datos: c.datos, dibujo: c.fig, opciones: opcionesDe(c, azar(s + 31)), solucion: { texto: solTxt(c), dibujo: c.figSol } };
      },
    },
  };
  const casoAzar3 = conMalas(casoAzarBase3);
  function casoAzarBase3(r, tipo, quien) {
    const imp = quien === 'a' ? 1 : 0;
    let A; do A = [r.ent(-4, 5), r.ent(-4, 5)]; while (A[0] === 0 || A[1] === 0 || Math.abs(A[0]) === Math.abs(A[1]) || Math.abs(A[0] + A[1]) % 2 !== imp);
    if (tipo === 'eje') return caso3('eje', { A, eje: r.elegir([{ x: 0 }, { y: 0 }]) });
    if (tipo === 'recta') { const v = r() < 0.5; let cc; do cc = r.ent(-2, 4); while (cc === 0 || cc === (v ? A[0] : A[1]) || 2 * cc === (v ? A[0] : A[1]) * 2); return caso3('recta', { A, eje: v ? { x: cc } : { y: cc } }); }
    if (tipo === 'dos') return caso3('dos', { A, e1: r.elegir([{ x: 0 }, { y: 0 }]), e2: r.elegir([{ x: 0 }, { y: 0 }, { x: 2 }, { y: -1 }]) });
    let C; do C = [r.ent(-2, 3), r.ent(-2, 3)]; while ((C[0] === 0 && C[1] === 0) || C[0] === A[0] || C[1] === A[1]);
    return caso3('central', { A, C });
  }
  USADOS.add(caso3('recta', { A: [5, 2], eje: { x: 3 } }).enun);
  const EJEMPLOS_3 = [
    ejemplo(3, marca(caso3('eje', { A: [3, 4], eje: { y: 0 } })), { nivel: 1, titulo: 'En el eje x', espera: '(3; −4)' }),
    ejemplo(3, marca(caso3('eje', { A: [2, -3], eje: { x: 0 } })), { nivel: 1, titulo: 'En el eje y', espera: '(−2; −3)' }),
    ejemplo(3, marca(caso3('recta', { A: [1, 3], eje: { x: 2 } })), { nivel: 1, titulo: 'Un espejo en x = 2', espera: '(3; 3)' }),
    ejemplo(3, marca(caso3('recta', { A: [4, 5], eje: { y: 3 } })), { nivel: 1, titulo: 'Un espejo horizontal', espera: '(4; 1)' }),
    ejemplo(3, marca(caso3('central', { A: [3, 1], C: [0, 0] })), { nivel: 1, titulo: 'Simétrico respecto del origen', espera: '(−3; −1)' }),
    ejemplo(3, marca(caso3('recta', { A: [-1, 2], eje: { x: 3 } })), { nivel: 2, titulo: 'Al otro lado del espejo', espera: '(7; 2)' }),
    ejemplo(3, marca(caso3('recta', { A: [2, -2], eje: { y: 1 } })), { nivel: 2, titulo: 'Desde abajo del espejo', espera: '(2; 4)' }),
    ejemplo(3, marca(caso3('dos', { A: [4, 1], e1: { y: 0 }, e2: { x: 0 } })), { nivel: 2, titulo: 'Dos espejos que se cruzan', espera: '(−4; −1)' }),
    ejemplo(3, marca(caso3('central', { A: [5, 4], C: [2, 3] })), { nivel: 2, titulo: 'Simétrico respecto de un punto', espera: '(−1; 2)' }),
    ejemplo(3, marca(caso3('dos', { A: [1, 3], e1: { x: 0 }, e2: { x: 2 } })), { nivel: 2, titulo: 'Dos espejos paralelos', espera: '(5; 3)' }),
    ejemplo(3, marca(caso3('dos', { A: [5, -1], e1: { x: -1 }, e2: { y: 2 } })), { nivel: 3, titulo: 'Un espejo vertical y uno horizontal', espera: '(−7; 5)', letra: 'A' }),
    ejemplo(3, marca(caso3('dos', { A: [-2, 1], e1: { y: 0 }, e2: { y: 2 } })), { nivel: 3, titulo: 'Dos espejos horizontales', espera: '(−2; 5)', letra: 'D' }),
    ejemplo(3, marca(caso3('dos', { A: [-3, 2], e1: { x: 0 }, e2: { y: -1 } })), { nivel: 3, titulo: 'Eje y y después y = −1', espera: '(3; −4)', letra: 'B' }),
    ejemplo(3, marca(caso3('dos', { A: [3, 6], e1: { y: 2 }, e2: { x: 1 } })), { nivel: 3, titulo: 'Primero horizontal, después vertical', espera: '(−1; −2)', letra: 'E' }),
    ejemplo(3, marca(caso3('dos', { A: [2, -5], e1: { y: 0 }, e2: { y: 0 } })), { nivel: 3, titulo: 'Dos veces el mismo espejo', espera: '(2; −5)', letra: 'C' }),
  ];
  aire(EJEMPLOS_3, { 5: [-6, 4, -4, 3], 8: [-7, 5, -4, 3], 10: [-2, 8, -1, 6], 11: [-8, 6, -4, 8], 13: [-4, 6, -7, 3] }, { 11: { arribaX: [5] } });
  reflejar.ejemplos = EJEMPLOS_3;

  // ====================================================================================================================
  // ---------- Idea 4: ampliar (semejanza) ----------
  // Objeto: una foto de 3 cm por 2 cm y su ampliación desde la esquina O. Cambia: k. Permanece: la forma (los ángulos y la
  // proporción). Se reserva: cuántas fotos como la original caben sobre una copia con k = 4 (Predice; el juego llega hasta
  // k = 3, muestra solo largos y no tiene cuadrícula).
  const FOTO = [[0, 0], [3, 0], [3, 2], [0, 2]];
  const META4 = 2.5;
  function dibujoJ4(v) {
    const img = M.ampliar(FOTO, v.k);
    return fig({ objeto: 'foto', cuadricula: 0, ventana: [-0.6, 9.6, -1.6, 6.6], figuras: [
      tri(img, 'o', null, { foto: true, relleno: 0.08 }),
      tri(FOTO, 'i', null, { foto: true, relleno: 0.12 }),
    ], puntos: [{ x: 0, y: 0, t: 'O', lado: [-1, -1] }],
    cotas: [{ de: [0, 0], a: [3 * v.k, 0], t: `${num(3 * v.k)} cm`, color: 'o', lado: 1 }] });
  }
  const mosaico = (k, color, desde) => { const out = []; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) out.push(tri(M.trasladar(FOTO, 3 * i, 2 * j), color, null, { relleno: 0.06, foto: true, desde })); return out; };
  // La Predice pide k = 4, fuera del juego (k llega hasta 3): con k = 3 el juego dibuja a escala la copia de 9 por 6
  // sobre la foto, y contar ahí 3 · 3 fotos es leer la figura, no predecir (auditoría del 23 dic).
  const KP4 = 4;
  const figP4 = revela => fig({ cuadricula: 0, ventana: [-3, 3 * KP4 + 0.4, -1.2, 2 * KP4 + 1.6],
    figuras: [tri(M.ampliar(FOTO, KP4), 'o', null, { relleno: 0.04, discontinua: !revela })].concat(revela ? mosaico(KP4, 'i') : [tri(FOTO, 'i', null, { foto: true })]),
    // Las medidas y el k van por fuera de la copia: adentro pisaban las montañas de las fotos (lector en frío, 23 dic).
    cotas: [{ de: [0, 0], a: [3, 0], t: '3 cm', color: 'i', lado: 1 }, { de: [0, 0], a: [0, 2], t: '2 cm', color: 'i', lado: -1 }],
    textos: [{ x: 1.5 * KP4, y: 2 * KP4 + 0.8, t: `k = ${KP4}`, color: 'h' }] });
  const D_SEM = 'Al ampliar o reducir con factor k, cada largo se multiplica por k.';
  const D_SEMS = 'Área de la copia = área original · k².';
  const D_ESC = 'Escala 1 : n: 1 cm de la maqueta es n cm de verdad.';
  function caso4(tipo, p) {
    const c = { tipo, cuenta: Object.assign({ tipo }, JSON.parse(JSON.stringify(p))) };
    if (tipo === 'area') {
      // La original y su copia, a una misma escala (la copia punteada, sin su área); los rótulos van por fuera de las
      // figuras. Solo una foto lleva la montaña (lector en frío, 23 dic: el «mapa» se veía como foto y sin copia).
      const R = p.S * p.k * p.k, e = Math.min(1, 8.2 / (3 * (1 + p.k)), 4.6 / (2 * p.k)), ori = M.ampliar(FOTO, e), x0 = 3 * e + 1.2;
      const cop = M.trasladar(M.ampliar(FOTO, e * p.k), x0, 0), alto = Math.max(2 * e, 2 * e * p.k);
      const fg = fig({ cuadricula: 0, ventana: [-0.6, 9.6, -1.4, Math.max(alto + 1.4, 4.6)], figuras: [tri(ori, 'i', null, { foto: p.que === 'Una foto' }), tri(cop, 'o', null, { discontinua: true, relleno: 0.04 })],
        textos: [{ x: 1.5 * e, y: -0.7, t: `${num(p.S)} cm²`, color: 'i' }, { x: x0 + 1.5 * e * p.k, y: 2 * e * p.k + 0.6, t: `k = ${num(p.k)}`, color: 'h' }] });
      const verbo = p.k < 1 ? 'Se reduce' : 'Se amplía';
      Object.assign(c, { enun: `${p.que} tiene ${num(p.S)} cm² de área. ${verbo} con factor k = ${num(p.k)}. ¿Cuál es el área de la copia?`, datos: [D_SEM, D_SEMS], resp: `${num(R)} cm²`, fig: fg, figSol: fg,
        sol: [{ texto: `El largo y el ancho se multiplican por ${num(p.k)}; el área, por ${num(p.k)} · ${num(p.k)} = ${num(p.k * p.k)}.` }, { texto: 'Área de la copia:', ecuacion: [`${num(p.S)} · ${num(p.k * p.k)} = ${num(R)} cm²`] }],
        malas: [mala('k', `${num(p.S * p.k)} cm²`, 'M-TAM', 'multiplica el área por k', `Bien que el área crece. Pero el largo y el ancho crecen ${num(p.k)} veces cada uno: el área crece ${num(p.k)} · ${num(p.k)} veces.`),
          mala('2k', `${num(p.S * 2 * p.k)} cm²`, 'RMT-TRF-17', 'multiplica el área por 2k', `Bien que hay dos lados que crecen. Pero no se suman: se multiplican, ${num(p.k)} · ${num(p.k)}.`),
          mala('k3', `${num(p.S * p.k ** 3)} cm²`, 'RMT-TRF-18', 'multiplica por k tres veces', 'Bien que el área crece más que los lados. Pero k³ es para volúmenes; una superficie tiene dos medidas: k².'),
          mala('suma', `${num(p.S + p.k)} cm²`, 'RMT-TRF-19', 'suma k al área', 'Bien que usas k. Pero ampliar multiplica, no suma.')],
        pasos: paso5(`Piden el área de la copia ${p.k < 1 ? 'reducida' : 'ampliada'}.`, `Tengo el área original, ${num(p.S)} cm², y el factor k = ${num(p.k)}.`, 'Al ampliar con factor k, los largos se multiplican por k y el área por k².',
          `k² = ${num(p.k * p.k)}; multiplico el área.`, [`${num(p.S)} · ${num(p.k * p.k)} = ${num(R)} cm²`], `La copia es ${num(p.k)} veces más larga y ${num(p.k)} veces más ancha: caben ${num(p.k * p.k)} originales.`) });
    } else if (tipo === 'perim') {
      const k2 = p.S2 / p.S1, k = Math.sqrt(k2), R = p.P1 * k;
      Object.assign(c, { enun: `Dos ${p.que} semejantes tienen áreas de ${num(p.S1)} cm² y ${num(p.S2)} cm². El perímetro de la figura menor es ${num(p.P1)} cm. ¿Cuál es el perímetro de la mayor?`, datos: [D_SEM, D_SEMS, 'Perímetro: el largo del borde.'], resp: `${num(R)} cm`,
        sol: [{ texto: 'Las áreas están en razón k², y k sale de la raíz.', ecuacion: [`k² = ${num(p.S2)} / ${num(p.S1)} = ${num(k2)}`, '   ·   ', `k = ${num(k)}`] }, { texto: 'El perímetro es un largo: se multiplica por k.', ecuacion: [`${num(p.P1)} · ${num(k)} = ${num(R)} cm`] }],
        malas: [mala('k2', `${num(p.P1 * k2)} cm`, 'M-TAM', 'usa la razón de las áreas', `Bien que el perímetro crece. Pero ${num(k2)} es lo que crece el área; un largo crece solo k = ${num(k)}.`),
          mala('igual', `${num(p.P1)} cm`, 'RMT-TRF-19', 'cree que el perímetro no cambia', 'Bien que la forma es la misma. Pero el tamaño cambió: el borde también crece.'),
          mala('suma', `${num(p.P1 + p.S2 - p.S1)} cm`, 'RMT-TRF-19', 'suma la diferencia de áreas', 'Bien que la mayor tiene más borde. Pero no se suman cm² con cm: el borde se multiplica por k.'),
          mala('mitad', `${num(p.P1 * k2 / 2)} cm`, 'RMT-TRF-17', 'divide la razón de áreas entre 2', 'Bien que buscas k a partir de las áreas. Pero k es la raíz de la razón, no su mitad.')],
        pasos: paso5('Piden el perímetro de la figura mayor.', `Tengo las dos áreas, ${num(p.S1)} y ${num(p.S2)} cm², y el perímetro menor, ${num(p.P1)} cm.`, 'Entre figuras semejantes, el área crece k² veces y los largos, k veces.',
          `La razón de áreas es ${num(k2)}; su raíz es k = ${num(k)}.`, [`P = ${num(p.P1)} · ${num(k)} = ${num(R)} cm`], `${num(k)} · ${num(k)} = ${num(k2)}: cuadra con las áreas.`) });
      // Las dos figuras a una misma escala: la mayor mide k veces la menor (con k grande se achican las dos).
      const e = Math.min(1, 2.8 / k), w = 2 * e, h = 1.4 * e, x0 = w + 1.2;
      c.fig = fig({ cuadricula: 0, ventana: [-0.6, 9.6, -0.6, 4.6], figuras: [tri([[0, 0], [w, 0], [w, h], [0, h]], 'i', null), tri([[x0, 0], [x0 + w * k, 0], [x0 + w * k, h * k], [x0, h * k]], 'o', null)],
        textos: [{ x: w / 2, y: h + 0.35, t: `${num(p.S1)} cm²`, color: 'i' }, { x: x0 + w * k / 2, y: h * k / 2 - 0.2, t: `${num(p.S2)} cm²`, color: 'o' }] });
      c.figSol = c.fig;
    } else if (tipo === 'fichas') {
      let k = 1; while (p.m * (k + 1) ** 2 <= p.N) k++;
      const R = p.m * k * k, kl = Math.floor(p.N / p.m), cua = Math.floor(Math.sqrt(p.N)) ** 2;
      const malas = [mala('cuadrado', cua, 'RMT-TRF-20', 'toma el mayor cuadrado perfecto', `Bien que la cantidad crece como un cuadrado. Pero cada figura ya usa ${p.m} fichas: hay que multiplicar ${p.m} por k².`),
        mala('lineal', p.m * kl, 'M-TAM', 'multiplica las fichas por k, no por k²', `Bien que la figura se agranda k veces. Pero las fichas crecen k² veces: con lados al doble, hacen falta 4 veces más.`),
        mala('todas', p.N, 'RMT-TRF-21', 'usa todas las fichas', 'Bien que se quiere la figura más grande. Pero no siempre se pueden usar todas: la cantidad debe ser la original por k².'),
        mala('pasa', p.m * (k + 1) ** 2, 'RMT-TRF-21', 'se pasa de las fichas que hay', `Bien la regla de k². Pero con k = ${k + 1} hacen falta más fichas de las que hay.`),
        mala('k', k, 'M-UNP', 'da el factor k, no las fichas', 'Bien el factor. Pero piden cuántas fichas se usan.')].filter(m => m.t !== String(R));
      Object.assign(c, { enun: `Una figura está armada con ${p.m} fichas cuadradas iguales. Con ${p.N} fichas como esas, se arma la mayor figura semejante posible. ¿Cuántas fichas usa?`, datos: ['Con factor k entero, cada ficha se vuelve un cuadrado de k por k fichas.', D_SEMS], resp: String(R),
        sol: [{ texto: `La copia con factor k usa ${p.m} · k² fichas. Se prueba el mayor k que no se pasa de ${p.N}:`, ecuacion: [`${p.m} · ${k}² = ${R}`, '   ·   ', `${p.m} · ${k + 1}² = ${p.m * (k + 1) ** 2}`] }, { texto: `La mayor usa ${R} fichas.` }],
        malas,
        pasos: paso5('Piden cuántas fichas usa la mayor figura semejante.', `La figura tiene ${p.m} fichas y hay ${p.N}.`, 'Con factor k, cada ficha se vuelve k · k fichas: la copia usa la cantidad original por k².',
          `Pruebo k = ${k} y k = ${k + 1}.`, [`${p.m} · ${k}² = ${R}`, '   ·   ', `${p.m} · ${k + 1}² = ${p.m * (k + 1) ** 2}`], `${R} no pasa de ${p.N} y el siguiente sí: es la mayor.`) });
      const F0 = p.forma.map(q => [q[0], q[1]]);
      c.fig = fig({ ventana: [-0.5, 8.5, -0.5, 4.5], figuras: F0.map(q => tri([[q[0], q[1]], [q[0] + 1, q[1]], [q[0] + 1, q[1] + 1], [q[0], q[1] + 1]], 'i', null)) });
      c.figSol = c.fig;
    } else if (tipo === 'maqueta') {
      const Ra = p.a * p.n / 100, Rb = p.b * p.n / 100, R = Ra * Rb;
      const fg = fig({ cuadricula: 0, ventana: [-0.6, 9.6, -0.6, 5.6], figuras: [tri([[1, 1], [1 + p.a / 2, 1], [1 + p.a / 2, 1 + p.b / 2], [1, 1 + p.b / 2]], 'i', null)], cotas: [{ de: [1, 1], a: [1 + p.a / 2, 1], t: `${num(p.a)} cm`, color: 'i', lado: 1 }, { de: [1 + p.a / 2, 1], a: [1 + p.a / 2, 1 + p.b / 2], t: `${num(p.b)} cm`, color: 'i', lado: 1 }] });
      Object.assign(c, { enun: `En la maqueta de un colegio, a escala 1 : ${p.n}, el patio es un rectángulo de ${num(p.a)} cm por ${num(p.b)} cm. ¿Cuál es el área real del patio?`, datos: [D_ESC, '1 m = 100 cm.'], resp: `${num(R)} m²`, fig: fg, figSol: fg,
        sol: [{ texto: `Cada largo se multiplica por ${p.n}: ${num(p.a)} cm son ${num(Ra)} m y ${num(p.b)} cm son ${num(Rb)} m.` }, { texto: 'Área real:', ecuacion: [`${num(Ra)} · ${num(Rb)} = ${num(R)} m²`] }],
        malas: [mala('k', `${num(p.a * p.b * p.n / 10000)} m²`, 'M-TAM', 'multiplica el área por n una sola vez', `Bien que el área crece. Pero el largo y el ancho crecen ${p.n} veces cada uno: el área crece ${p.n} · ${p.n} veces.`),
          mala('maq', `${num(p.a * p.b)} m²`, 'RMT-TRF-19', 'da el área de la maqueta', 'Bien el producto de los lados. Pero son los de la maqueta, en cm: falta pasar cada largo a su medida real.'),
          mala('cm', `${num(R * 100)} m²`, 'RMT-TRF-22', 'pasa mal de cm a m', 'Bien que multiplicas los dos largos reales. Pero 1 m son 100 cm: revisa el paso a metros.'),
          mala('per', `${num(2 * (Ra + Rb))} m²`, 'RMT-TRF-19', 'calcula el perímetro', 'Bien que pasas los largos a su medida real. Pero los sumaste: el área es largo por ancho.')],
        pasos: paso5('Piden el área real del patio.', `Tengo la escala 1 : ${p.n} y el patio de la maqueta, ${num(p.a)} cm por ${num(p.b)} cm.`, 'A escala 1 : n, cada largo real es n veces el de la maqueta; el área real es n² veces mayor.',
          `${num(p.a)} · ${p.n} = ${num(p.a * p.n)} cm = ${num(Ra)} m y ${num(p.b)} · ${p.n} = ${num(p.b * p.n)} cm = ${num(Rb)} m.`, [`${num(Ra)} · ${num(Rb)} = ${num(R)} m²`], `Un patio de ${num(Ra)} m por ${num(Rb)} m es razonable para un colegio.`) });
    } else if (tipo === 'homotecia') {
      const img = M.ampliar(p.tri, p.k), A = p.tri[0], R = img[0];
      const fg = fig({ ejes: true, numeros: true, figuras: [tri(p.tri, 'i', ['A', 'B', 'C'])] }, p.tri.concat(img));
      Object.assign(c, { enun: `El triángulo ABC, con A${par(A)}, B${par(p.tri[1])} y C${par(p.tri[2])}, se amplía desde el origen O con factor k = ${num(p.k)}. ¿Dónde queda A′?`, datos: ['Ampliar desde O con factor k: (x; y) pasa a (k · x; k · y).'], resp: par(R), fig: fg,
        figSol: fig({ ejes: true, numeros: true, figuras: [tri(p.tri, 'i', ['A', 'B', 'C']), tri(img, 'o', ['A′', 'B′', 'C′'])], lineas: [{ de: [0, 0], a: R, color: 'h', discontinua: true }] }, p.tri.concat(img)),
        sol: [{ texto: `Cada coordenada se multiplica por ${num(p.k)}.`, ecuacion: [`(${num(p.k)} · ${sg(A[0])}; ${num(p.k)} · ${sg(A[1])}) = ${par(R)}`] }, { texto: 'A′ queda en la misma recta que O y A, k veces más lejos.' }],
        malas: [mala('suma', par([A[0] + p.k, A[1] + p.k]), 'RMT-TRF-19', 'suma k', 'Bien que usas k. Pero ampliar multiplica cada coordenada, no le suma.'),
          mala('solox', par([p.k * A[0], A[1]]), 'M-TAM', 'amplía solo a lo ancho', 'Bien la x. Pero la copia es semejante: también se multiplica la y.'),
          mala('k2', par([p.k * p.k * A[0], p.k * p.k * A[1]]), 'M-TAM', 'multiplica por k²', 'Bien que multiplicas. Pero k² es para áreas: las coordenadas son largos y van por k.'),
          mala('B', par(img[1]), 'M-UNP', 'da la imagen de B', 'Bien la regla. Pero esa es la imagen de B: piden la de A.')],
        pasos: paso5('Piden la imagen de A al ampliar desde O.', `Tengo A en ${par(A)} y k = ${num(p.k)}.`, 'Ampliar desde el origen multiplica las dos coordenadas por k.', 'Multiplico.',
          [`(${num(p.k)} · ${sg(A[0])}; ${num(p.k)} · ${sg(A[1])}) = ${par(R)}`], `OA′ mide ${num(p.k)} veces OA: el triángulo creció sin cambiar de forma.`) });
    }
    return c;
  }
  const semejanza = {
    id: 'semejanza',
    titulo: 'Ampliar: lados por k',
    pregunta: 'Si los lados de una figura se multiplican por k, ¿por cuánto se multiplica su área?',
    temas: ['Semejanza de figuras', 'Aplicaciones de áreas'],
    pieza: PZ,
    aprendizaje: 'Al ampliar con factor k, la copia es semejante: cada largo se multiplica por k y el área por k².',
    actividad: 'Ampliar una foto desde su esquina hasta un ancho dado.',
    lee: {
      tarjetas: [
        { titulo: 'La foto y su copia', texto: 'Lucía tiene una foto de 3 cm de ancho y 2 cm de alto. En la imprenta la amplían desde una esquina, la O, sin deformarla.',
          pieza: PZ, dibujo: fig({ objeto: 'foto', cuadricula: 0, ventana: [-0.6, 9.6, -0.6, 6.6], figuras: [tri(FOTO, 'i', null, { foto: true })], puntos: [{ x: 0, y: 0, t: 'O', lado: [-1, -1] }], cotas: [{ de: [0, 0], a: [3, 0], t: '3 cm', color: 'i', lado: 1 }, { de: [3, 0], a: [3, 2], t: '2 cm', color: 'i', lado: 1 }] }) },
        { titulo: 'El factor k', texto: 'El factor de escala k dice por cuánto se multiplica cada largo. Con k = 2, la foto pasa a 6 cm por 4 cm. Con k menor que 1, la copia sale más chica.' },
        { titulo: 'Semejante', texto: 'La copia es semejante a la foto: tiene la misma forma y los mismos ángulos, aunque otro tamaño. Una foto estirada solo a lo ancho no es semejante.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia k y mira el ancho de la copia. Fíjate también en cuánto espacio cubre la copia comparada con la foto.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Lucía necesita una copia de 7,5 cm de ancho para un marco. Elige el factor k de la ampliación.',
      mision: { texto: 'Haz que el ancho de la copia mida 7,5 cm.', logrado: v => v.k === META4, bien: 'Listo: 3 cm por 2,5 dan 7,5 cm.' },
      voz: 'Mira el ancho de la copia.',
      leyenda: [
        { s: Q('foto'), t: 'la original: 3 cm por 2 cm' },
        { s: H('k'), t: 'el factor de escala' },
        { s: O('copia'), t: 'la ampliación' },
      ],
      controles: [{ id: 'k', etiqueta: 'Factor k', min: 0.5, max: 3, paso: 0.5, inicio: 1, decimales: 1, color: 'c-h' }],
      dibujo: v => dibujoJ4(v),
      lectura: v => ['Copia: ', O(`${num(3 * v.k)} cm`), ' por ', O(`${num(2 * v.k)} cm`), ' con ', H(`k = ${num(v.k)}`)],
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora Lucía pide una copia más grande, con k = 4. ¿Cuántas fotos como la original, sin cortar, caben justo sobre la copia?',
      datos: ['Foto: 3 cm por 2 cm.', 'Factor de escala: k = 4.'],
      voz: 'Piensa en el ancho y en el alto.',
      opciones: [
        { id: 'k', texto: '4 fotos', error: 'M-TAM', siFuera: 'Bien que caben 4 a lo ancho. Pero también caben 4 hacia arriba: son 4 filas de 4.' },
        { id: '2k', texto: '8 fotos', error: 'RMT-TRF-17', siFuera: 'Bien que cuentas a lo ancho y a lo alto. Pero no se suman: 4 filas de 4 se multiplican.' },
        { id: 'c', texto: '16 fotos', correcta: true },
        { id: 'k3', texto: '64 fotos', error: 'RMT-TRF-18', siFuera: 'Bien que crece más que el lado. Pero la foto es plana: solo tiene ancho y alto, 4 · 4.' },
      ],
      dibujo: figP4(false),
      revelar: figP4(true),
      coincide: 'Coincide: caben 4 fotos a lo ancho y 4 a lo alto, 4 · 4 = 16.',
      noCoincide: 'Revisemos cuántas fotos caben en cada dirección.',
    },
    mira: {
      haz: ['Estira los dos lados', 'Llena la copia con fotos', 'Compara las áreas'],
      pieza: PZ,
      datos: Object.assign({}, figP4(true).datos, { ventana: [-3, 15.4, -1.2, 9.8],
        // La foto de 3 × 2 se ve desde el primer paso; las otras quince llegan en el tercero.
        figuras: [tri(M.ampliar(FOTO, KP4), 'o', null, { relleno: 0.04 }), tri(FOTO, 'i', null, { foto: true, relleno: 0.12 })].concat(mosaico(KP4, 'i', 2).slice(1)),
        cotas: [{ de: [0, 8], a: [12, 8], t: '12 cm', color: 'o', lado: -1, desde: 1 }, { de: [12, 0], a: [12, 8], t: '8 cm', color: 'o', lado: 1, desde: 1 }] }),
      voz: 'Ancho por alto.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con k = 4, la copia es semejante a la foto: cada largo se multiplica por 4.' },
        { estado: { corte: 1 }, texto: 'El ancho pasa de 3 cm a 12 cm y el alto, de 2 cm a 8 cm.', ecuacion: ['3 · 4 = 12', '   ·   ', '2 · 4 = 8'] },
        { estado: { corte: 2 }, texto: 'A lo ancho caben 4 fotos y hacia arriba, 4 filas: 4 · 4 = 16 fotos.', ecuacion: ['4 · 4 = 16'] },
        { estado: { corte: 2 }, texto: ['El área pasa de 6 cm² a ', O('96 cm²'), ': 16 veces más, k · k. Los largos crecen k veces; el área, k² veces.'], ecuacion: ['6 · 16 = 96'] },
      ],
    },
    regla: {
      texto: 'Ampliar o reducir con factor k da una figura semejante: misma forma, mismos ángulos. Cada largo, también el perímetro, se multiplica por k; el área se multiplica por k², porque crecen el ancho y el alto. Si se conocen dos áreas, k es la raíz de su razón. Ampliar desde el origen lleva (x; y) a (k · x; k · y).',
      ecuacion: [O('S′'), ' = ', Q('S'), ' · ', H('k'), '²', '   ·   ', O('P′'), ' = ', Q('P'), ' · ', H('k')],
      dibujo: figP4(true),
      condicion: 'Vale para figuras semejantes: todos los largos multiplicados por el mismo k. Si solo se estira un lado, no.',
      voz: 'Largos por k, áreas por k².',
    },
    mundo: {
      hecho: 'Un gigante necesitaría otros huesos',
      parrafos: [
        'En 1638, Galileo Galilei explicó en su libro Dos nuevas ciencias por qué no hay gigantes con la misma forma que una persona. Si todo crece k veces, la sección de un hueso, que es un área, crece k² veces, pero el peso crece k³ veces.',
        'El hueso agrandado no aguanta: un gigante necesitaría huesos mucho más gruesos. Por eso los animales grandes, como el elefante, tienen huesos proporcionalmente más gruesos que los chicos.',
      ],
      pregunta: {
        texto: 'Una estatua se copia al doble de alto, con la misma forma. ¿Cuántas veces más pintura necesita su superficie?',
        opciones: [
          { id: 'c', texto: '4 veces', correcta: true },
          { id: 'dos', texto: '2 veces', error: 'M-TAM', siFuera: 'Bien que la superficie crece. Pero crece a lo ancho y a lo alto: 2 · 2.' },
          { id: 'ocho', texto: '8 veces', error: 'RMT-TRF-18', siFuera: 'Bien que crece más que el alto. Pero 2 · 2 · 2 es lo que crece el volumen; la pintura cubre la superficie.' },
        ],
        porque: 'La superficie es un área: con todos los largos al doble, crece 2 · 2 = 4 veces. El peso de la estatua, en cambio, crece 8 veces.',
      },
      // Fuente leída (23 dic): Scientific American (2026) y la entrada «Square–cube law», que citan la segunda jornada de
      // Dos nuevas ciencias (1638): la resistencia del hueso va con su sección (k²) y el peso con el volumen (k³).
      fuente: 'G. Galilei, Dos nuevas ciencias (Leiden, 1638), segunda jornada; traducción de Crew y De Salvio (1914), en archive.org.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = generarSin(r => casoAzar4(r, ['area', 'perim', 'fichas', 'homotecia'][s % 4], 'r'), s, s + 900);
        return { enunciado: c.enun, datos: c.datos, dibujo: c.fig, pasos: pasosDe(c), respuesta: [F(c.resp)] };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Largos por k; áreas por k².',
      generar(s) {
        const c = generarSin(r => casoAzar4(r, ['area', 'perim', 'fichas', 'maqueta', 'homotecia'][s % 5], 'a'), s, s);
        return { pregunta: c.enun, datos: c.datos, dibujo: c.fig, opciones: opcionesDe(c, azar(s + 31)), solucion: { texto: solTxt(c), dibujo: c.figSol } };
      },
    },
  };
  const FORMAS = { 3: [[0, 0], [1, 0], [0, 1]], 4: [[0, 0], [1, 0], [2, 0], [0, 1]], 5: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], 2: [[0, 0], [1, 0]] };
  const casoAzar4 = conMalas(casoAzarBase4);
  function casoAzarBase4(r, tipo, quien) {
    const QUE = ['Un mapa', 'Una foto', 'Un afiche', 'Un dibujo'];
    if (tipo === 'area') return caso4('area', { S: r.ent(2, 12), k: r.elegir(quien === 'a' ? [2, 3, 5] : [4, 1.5, 2.5]), que: r.elegir(QUE) });
    if (tipo === 'perim') { const k = r.elegir(quien === 'a' ? [2, 3] : [4, 1.5]), S1 = r.elegir([4, 6, 8, 10, 12]); return caso4('perim', { S1, S2: S1 * k * k, P1: r.ent(5, 14), que: r.elegir(['terrenos', 'láminas', 'mapas']) }); }
    if (tipo === 'fichas') { const m = r.elegir([2, 3, 4, 5]); let N; do N = r.ent(m * 4 + 1, m * 30); while (Math.floor(Math.sqrt(N)) ** 2 === m * Math.floor(Math.sqrt(N / m)) ** 2 || N % 2 !== (quien === 'a' ? 1 : 0)); return caso4('fichas', { m, N, forma: FORMAS[m] }); }
    if (tipo === 'maqueta') return caso4('maqueta', { a: r.elegir([4, 6, 8, 10]), b: r.elegir([3, 5, 7]), n: r.elegir([200, 500, 1000]) });
    let A; do A = [r.ent(-3, 3), r.ent(-3, 3)]; while (A[0] === 0 || A[1] === 0);
    return caso4('homotecia', { tri: [A, suma(A, [1, 0]), suma(A, [0, 1])], k: r.elegir(quien === 'a' ? [2, 3] : [1.5, 4]) });
  }
  USADOS.add(caso4('area', { S: 6, k: 3, que: 'Una foto' }).enun);
  const EJEMPLOS_4 = [
    ejemplo(4, marca(caso4('area', { S: 5, k: 2, que: 'Un dibujo' })), { nivel: 1, titulo: 'Lados al doble', espera: '20 cm²' }),
    ejemplo(4, marca(caso4('area', { S: 8, k: 3, que: 'Un afiche' })), { nivel: 1, titulo: 'Lados al triple', espera: '72 cm²' }),
    ejemplo(4, marca(caso4('area', { S: 36, k: 0.5, que: 'Un mapa' })), { nivel: 1, titulo: 'Una reducción', espera: '9 cm²' }),
    ejemplo(4, marca(caso4('homotecia', { tri: [[2, 1], [3, 1], [2, 2]], k: 3 })), { nivel: 1, titulo: 'Ampliar desde el origen', espera: '(6; 3)' }),
    ejemplo(4, marca(caso4('fichas', { m: 3, N: 13, forma: FORMAS[3] })), { nivel: 1, titulo: 'Con trece fichas', espera: '12' }),
    ejemplo(4, marca(caso4('perim', { S1: 9, S2: 36, P1: 12, que: 'terrenos' })), { nivel: 2, titulo: 'De las áreas al perímetro', espera: '24 cm' }),
    ejemplo(4, marca(caso4('maqueta', { a: 8, b: 5, n: 500 })), { nivel: 2, titulo: 'El patio de la maqueta', espera: '1000 m²' }),
    ejemplo(4, marca(caso4('fichas', { m: 4, N: 40, forma: FORMAS[4] })), { nivel: 2, titulo: 'Una L de cuatro fichas', espera: '36' }),
    ejemplo(4, marca(caso4('area', { S: 12, k: 1.5, que: 'Una foto' })), { nivel: 2, titulo: 'Factor de uno y medio', espera: '27 cm²' }),
    ejemplo(4, marca(caso4('homotecia', { tri: [[-2, 3], [-1, 3], [-2, 4]], k: 1.5 })), { nivel: 2, titulo: 'Un factor con decimales', espera: '(−3; 4,5)' }),
    ejemplo(4, marca(caso4('fichas', { m: 5, N: 50, forma: FORMAS[5] })), { nivel: 3, titulo: 'Una T de cinco fichas', espera: '45', letra: 'B' }),
    ejemplo(4, marca(caso4('perim', { S1: 8, S2: 72, P1: 14, que: 'láminas' })), { nivel: 3, titulo: 'Áreas de 8 y 72', espera: '42 cm', letra: 'E' }),
    ejemplo(4, marca(caso4('maqueta', { a: 6, b: 4, n: 1000 })), { nivel: 3, titulo: 'Escala de uno a mil', espera: '2400 m²', letra: 'A' }),
    ejemplo(4, marca(caso4('maqueta', { a: 3, b: 1, n: 200 })), { nivel: 3, titulo: 'Escala de uno a doscientos', espera: '12 m²', letra: 'C' }),
    ejemplo(4, marca(caso4('fichas', { m: 3, N: 30, forma: FORMAS[3] })), { nivel: 3, titulo: 'Treinta fichas para una L', espera: '27', letra: 'D' }),
  ];
  semejanza.ejemplos = EJEMPLOS_4;

  // ====================================================================================================================
  // ---------- Idea 5: el camino del centro (rodamiento) ----------
  // Objeto: una moneda que rueda sin resbalar pegada a una caja o al piso. Cambia: el camino (recto, alrededor de la caja,
  // sobre un escalón) y el radio. Permanece: la moneda pegada al borde. Se reserva: el largo del camino del centro
  // alrededor de un cuadrado (Predice; el juego solo compara «más», «igual» o «menos», sin números).
  // Camino del centro alrededor de un rectángulo [x0, x1] × [y0, y1], a distancia r: cuatro tramos y cuatro cuartos.
  function caminoRect(x0, y0, x1, y1, r, o = {}) {
    const L = (a, b) => Object.assign({ de: a, a: b, color: 'o', discontinua: true }, o);
    return { lineas: [L([x0, y0 - r], [x1, y0 - r]), L([x1 + r, y0], [x1 + r, y1]), L([x1, y1 + r], [x0, y1 + r]), L([x0 - r, y1], [x0 - r, y0])],
      arcos: [[x1, y0, -90, 0], [x1, y1, 0, 90], [x0, y1, 90, 180], [x0, y0, 180, 270]].map(([cx, cy, a0, a1]) => Object.assign({ cx, cy, r, a0, a1, color: 'o', discontinua: true }, o)) };
  }
  const CAMINOS = {
    recta: { pista: 8, centro: () => 8, nombre: 'Piso recto' },
    caja: { pista: 13, centro: r => 13 + 2 * Math.PI * r, nombre: 'Alrededor de la caja' },
    escalon: { pista: 10, centro: r => 10 - 2 * r + Math.PI * r / 2, nombre: 'Sobre un escalón' },
  };
  function dibujoJ5(v) {
    const r = v.r, d = { cuadricula: 0, ventana: [-1, 10.5, -1.6, 5.4], objeto: 'moneda' };
    if (v.camino === 'recta') Object.assign(d, { piso: 0, ruedas: [{ x: 1, y: r, r, color: 'i', marca: 90 }], lineas: [{ de: [1, r], a: [9, r], color: 'o', discontinua: true }] });
    if (v.camino === 'caja') { const cr = caminoRect(3, 1, 7, 3.5, r); Object.assign(d, { figuras: [tri([[3, 1], [7, 1], [7, 3.5], [3, 3.5]], null, null, { relleno: 0.1, grueso: true })], ruedas: [{ x: 5, y: 1 - r, r, color: 'i', marca: 90 }], lineas: cr.lineas, arcos: cr.arcos }); }
    if (v.camino === 'escalon') Object.assign(d, { piso: 0, figuras: [tri([[4, 0], [10.5, 0], [10.5, 2], [4, 2]], null, null, { relleno: 0.1, grueso: true })], ruedas: [{ x: 1, y: r, r, color: 'i', marca: 90 }],
      lineas: [{ de: [1, r], a: [4 - r, r], color: 'o', discontinua: true }, { de: [4 - r, r], a: [4 - r, 2], color: 'o', discontinua: true }, { de: [4, 2 + r], a: [9, 2 + r], color: 'o', discontinua: true }],
      arcos: [{ cx: 4, cy: 2, r, a0: 180, a1: 90, color: 'o', discontinua: true }] });
    return fig(d);
  }
  const compara = v => { const C = CAMINOS[v.camino], dif = C.centro(v.r) - C.pista; return Math.abs(dif) < 1e-9 ? 'lo mismo que' : dif > 0 ? 'más que' : 'menos que'; };
  const P5 = { L: 6, r: 1 };
  const figP5 = revela => { const cr = caminoRect(0, 0, 6, 6, 1); return fig(Object.assign({ cuadricula: 0, ventana: [-2.4, 8.4, -2.4, 7.4], objeto: 'moneda',
    figuras: [tri([[0, 0], [6, 0], [6, 6], [0, 6]], null, null, { relleno: 0.1, grueso: true })], ruedas: [{ x: 3, y: -1, r: 1, color: 'i', marca: 90 }],
    // La cota va por fuera en la Predice; con el camino del centro dibujado afuera, va por dentro para no pisarlo.
    cotas: [{ de: [0, 6], a: [6, 6], t: '6 cm', lado: revela ? 1 : -1 }] }, revela ? { lineas: cr.lineas.map(l => Object.assign(l, { discontinua: false })), arcos: cr.arcos.map(a => Object.assign(a, { discontinua: false, grueso: true })) } : {})); };
  const D_CAM = 'Alrededor de una figura sin rincones (sin esquinas hacia adentro), el centro recorre los lados más una circunferencia: P + 2πr.';
  const D_VUELTAS = 'Rodar sin resbalar: cada vuelta de la moneda, su centro avanza 2πr.';
  function caso5(tipo, p) {
    const c = { tipo, cuenta: Object.assign({ tipo }, JSON.parse(JSON.stringify(p))) };
    if (tipo === 'poligono') {
      const P = p.lados.reduce((s, l) => s + l, 0), n = p.lados.length, R = piTxt(2 * p.r, P, 'cm');
      const equi = n === 3 && p.lados.every(l => l === p.lados[0]);
      const nom = equi ? 'un triángulo equilátero' : n === 3 ? 'un triángulo' : p.lados[0] === p.lados[1] ? 'un cuadrado' : 'un rectángulo';
      const med = equi ? `de ${num(p.lados[0])} cm de lado` : n === 3 ? `de lados ${p.lados.slice(0, -1).map(num).join(' cm, ')} cm y ${num(p.lados[2])} cm` : p.lados[0] === p.lados[1] ? `de ${num(p.lados[0])} cm de lado` : `de ${num(p.lados[0])} cm por ${num(p.lados[1])} cm`;
      // A escala: el polígono y la moneda con el mismo factor s; la ventana deja lugar para la moneda abajo.
      const a = p.lados[0], b = n === 4 ? p.lados[1] : a * Math.sqrt(3) / 2, s = 8 / (Math.max(a, b) + 4 * p.r), rs = p.r * s;
      const poli = n === 4 ? [[0, 0], [a * s, 0], [a * s, b * s], [0, b * s]] : [[0, 0], [a * s, 0], [a * s / 2, b * s]];
      const fg = fig({ cuadricula: 0, objeto: 'moneda', ventana: [-Math.max(2 * rs + 0.6, 2.2), a * s + Math.max(2 * rs + 0.6, 2.2), -2 * rs - 0.6, b * s + 1.6], figuras: [tri(poli, null, null, { relleno: 0.1, grueso: true })],
        ruedas: [{ x: a * s / 2, y: -rs, r: rs, color: 'i', marca: 90 }], cotas: n === 4 ? [{ de: [0, b * s], a: [a * s, b * s], t: `${num(a)} cm`, lado: -1 }].concat(a !== b ? [{ de: [a * s, 0], a: [a * s, b * s], t: `${num(b)} cm`, lado: 1 }] : []) : [] });
      Object.assign(c, { enun: `Una moneda de ${num(p.r)} cm de radio rueda sin resbalar, por fuera y pegada al borde de ${nom} ${med}, hasta dar toda la vuelta. ¿Cuánto recorre su centro?`, datos: [D_CAM, 'Circunferencia de radio r: 2πr.'], resp: R, fig: fg, figSol: fg,
        sol: [{ texto: `En los lados, el centro avanza lo mismo que el borde: ${num(P)} cm.` }, { texto: `En las ${n} esquinas gira alrededor de la punta: juntas forman una circunferencia de radio ${num(p.r)}.`, ecuacion: [`${num(P)} + 2π · ${num(p.r)} = ${R}`] }],
        malas: [mala('pista', `${num(P)} cm`, 'M-CEN', 'toma el borde como camino del centro', 'Bien los lados. Pero en cada esquina el centro da un arco alrededor de la punta: falta sumarlos.'),
          mala('lados', `${num(P + 2 * n * p.r)} cm`, 'RMT-TRF-23', 'alarga cada lado en 2r', 'Bien que el centro va por fuera. Pero en los lados avanza lo mismo que el borde; lo de más está en los arcos de las esquinas.'),
          mala('vuelta', piTxt(2 * n * p.r, P, 'cm'), 'RMT-TRF-24', 'da una vuelta entera en cada esquina', `Bien que en las esquinas hay arcos. Pero cada uno es una parte de vuelta: los ${n} juntos forman una sola circunferencia.`),
          mala('media', piTxt(p.r, P, 'cm'), 'RMT-TRF-24', 'suma media circunferencia', 'Bien que en las esquinas hay arcos. Pero juntos dan la vuelta entera: 2πr, no πr.')],
        pasos: paso5('Piden el largo del camino del centro de la moneda.', `Tengo la moneda de radio ${num(p.r)} cm y ${nom} de perímetro ${num(P)} cm.`, 'Alrededor de una figura sin rincones, el centro recorre los lados más una circunferencia de radio r.',
          `Lados: ${num(P)} cm. Esquinas: 2π · ${num(p.r)}.`, [`${num(P)} + 2π · ${num(p.r)} = ${R}`], `Es más que el borde, ${num(P)} cm, porque el centro va por fuera.`) });
    } else if (tipo === 'vueltas') {
      const R = (p.R + p.r) / p.r, fg = fig({ cuadricula: 0, objeto: 'moneda', ventana: [-p.R - 2.5 * p.r, p.R + 2.5 * p.r, -p.R - 2.5 * p.r, p.R + 2.5 * p.r], ruedas: [{ x: 0, y: 0, r: p.R, color: null }, { x: 0, y: p.R + p.r, r: p.r, color: 'i', marca: 90 }] });
      Object.assign(c, { enun: `Una moneda de ${num(p.r)} cm de radio rueda sin resbalar alrededor de un disco fijo de ${num(p.R)} cm de radio, pegada a él, hasta volver al inicio. ¿Cuántas vueltas da la moneda?`, datos: [D_VUELTAS, 'El centro de la moneda recorre una circunferencia de radio R + r.'], resp: num(R), fig: fg, figSol: fg,
        sol: [{ texto: `El centro va a ${num(p.R)} + ${num(p.r)} = ${num(p.R + p.r)} cm del centro del disco: recorre 2π · ${num(p.R + p.r)}.` }, { texto: `Cada vuelta, el centro avanza 2π · ${num(p.r)}:`, ecuacion: [`2π · ${num(p.R + p.r)} / (2π · ${num(p.r)}) = ${num(R)}`] }],
        malas: [mala('borde', num(p.R / p.r), 'RMT-TRF-25', 'divide los bordes, sin el camino del centro', 'Bien que comparas los tamaños. Pero lo que cuenta las vueltas es el camino del centro, de radio R + r.'),
          mala('dos', num(p.R / p.r + 2), 'RMT-TRF-25', 'suma dos vueltas', 'Bien que hay una vuelta de más por dar la vuelta al disco. Pero es una sola.'),
          mala('doble', num(2 * p.R / p.r), 'RMT-TRF-25', 'usa el diámetro del disco', 'Bien que comparas radios. Pero el disco aporta su radio, no su diámetro.'),
          mala('menos', num(p.R / p.r - 1), 'RMT-TRF-25', 'resta una vuelta', 'Bien que hay una vuelta que viene de rodear el disco. Pero se suma, no se resta.')].filter(m => m.t !== num(R) && Number(m.t.replace(',', '.')) > 0),
        pasos: paso5('Piden cuántas vueltas da la moneda alrededor del disco.', `Tengo la moneda de radio ${num(p.r)} cm y el disco de radio ${num(p.R)} cm.`, 'Las vueltas son el camino del centro dividido entre lo que avanza en una vuelta, 2πr.',
          `El centro recorre 2π · ${num(p.R + p.r)}; cada vuelta avanza 2π · ${num(p.r)}.`, [`${num(p.R + p.r)} / ${num(p.r)} = ${num(R)}`], `Es una vuelta más que ${num(p.R)} / ${num(p.r)}: la de rodear el disco.`) });
    } else if (tipo === 'escalon') {
      const pista = p.L1 + p.h + p.L2, k = p.r / 2, m = pista - 2 * p.r, R = piTxt(k, m, 'cm');
      // A escala desde los datos: la moneda toca el piso en x = 0, el pie del escalón está en L1 y la meta, L2 más allá del borde.
      const e = 10 / (p.L1 + p.L2), X = p.L1 * e, H = p.h * e, rr = p.r * e;
      const fg = fig({ cuadricula: 0, objeto: 'moneda', piso: 0, ventana: [-rr - 0.4, 10.6, -1.4, Math.max(H + 2 * rr, H + 1.4, 4) + 0.6], figuras: [tri([[X, 0], [10.6, 0], [10.6, H], [X, H]], null, null, { relleno: 0.1, grueso: true })], ruedas: [{ x: 0, y: rr, r: rr, color: 'i', marca: 90 }],
        cotas: [{ de: [0, 0], a: [X, 0], t: `${num(p.L1)} cm`, lado: 1 }, { de: [X, 0], a: [X, H], t: `${num(p.h)} cm`, lado: -1 }, { de: [X, H], a: [10, H], t: `${num(p.L2)} cm`, lado: -1 }] });
      Object.assign(c, { enun: `Una moneda de ${num(p.r)} cm de radio toca el piso a ${num(p.L1)} cm del pie de un escalón de ${num(p.h)} cm. Rueda sin resbalar, lo sube y sigue arriba hasta tocarlo a ${num(p.L2)} cm del borde. ¿Cuánto recorre su centro?`, datos: [D_VUELTAS, 'En un rincón, la moneda toca dos paredes y su centro no lo alcanza; en una esquina, gira alrededor de la punta.'], resp: R, fig: fg, figSol: fg,
        sol: [{ texto: `En el rincón de abajo el centro se queda a ${num(p.r)} cm de cada pared: los tramos rectos miden ${num(p.L1)} − ${num(p.r)}, ${num(p.h)} − ${num(p.r)} y ${num(p.L2)}.` }, { texto: 'En la esquina de arriba da un cuarto de vuelta de radio r.', ecuacion: [`${num(m)} + 2π · ${num(p.r)} / 4 = ${R}`] }],
        malas: [mala('pista', `${num(pista)} cm`, 'M-CEN', 'toma el borde como camino del centro', 'Bien el largo del borde. Pero el centro no entra al rincón y da un arco en la esquina.'),
          mala('sinRincon', piTxt(k, pista, 'cm'), 'RMT-TRF-26', 'no descuenta el rincón', 'Bien el arco de la esquina. Pero en el rincón el centro se queda a r de cada pared: se pierden 2r.'),
          mala('vuelta', piTxt(2 * p.r, m, 'cm'), 'RMT-TRF-24', 'da una vuelta entera en la esquina', 'Bien que en la esquina hay un arco. Pero es un cuarto de vuelta.'),
          mala('sinArco', `${num(m)} cm`, 'RMT-TRF-26', 'olvida el arco de la esquina', 'Bien los tramos rectos. Pero en la esquina el centro gira alrededor de la punta: falta ese arco.')],
        pasos: paso5('Piden el largo del camino del centro al subir el escalón.', `Tengo r = ${num(p.r)} cm, ${num(p.L1)} cm hasta el pie del escalón, ${num(p.h)} cm de alto y ${num(p.L2)} cm arriba.`, 'En un rincón el centro se queda a r de cada pared; en una esquina da un arco de radio r.',
          `Rectos: ${num(p.L1 - p.r)} + ${num(p.h - p.r)} + ${num(p.L2)} = ${num(m)}. Arco: un cuarto de 2π · ${num(p.r)}.`, [`${num(m)} + 2π · ${num(p.r)} / 4 = ${R}`], `Sale un poco menos que el borde, ${num(pista)} cm: el rincón ahorra más de lo que suma el arco.`) });
    } else if (tipo === 'recta') {
      const R = piTxt(2 * p.r * p.n, 0, 'cm'), fg = fig({ cuadricula: 0, objeto: 'moneda', piso: 0, ventana: [-0.5, 10.5, -1.2, 3.2], ruedas: [{ x: 1.2, y: 1, r: 1, color: 'i', marca: 90 }], lineas: [{ de: [1.2, 1], a: [9, 1], color: 'i', flecha: true }] });
      Object.assign(c, { enun: `Una rueda de ${num(p.r)} cm de radio rueda sin resbalar por un piso recto y da ${p.n} vueltas. ¿Cuánto avanza su centro?`, datos: [D_VUELTAS], resp: R, fig: fg, figSol: fg,
        sol: [{ texto: `Cada vuelta, el centro avanza el borde de la rueda: 2π · ${num(p.r)}.` }, { texto: `En ${p.n} vueltas:`, ecuacion: [`${p.n} · 2π · ${num(p.r)} = ${R}`] }],
        malas: [mala('radio', piTxt(p.r * p.n, 0, 'cm'), 'RMT-TRF-27', 'usa πr por vuelta', 'Bien que cada vuelta avanza el borde. Pero el borde mide 2πr, no πr.'),
          mala('sinPi', `${num(2 * p.r * p.n)} cm`, 'RMT-TRF-27', 'olvida π', 'Bien el diámetro por las vueltas. Pero el borde de la rueda mide π veces su diámetro.'),
          mala('area', piTxt(p.r * p.r * p.n, 0, 'cm'), 'RMT-TRF-27', 'usa el área de la rueda', 'Bien que usas π. Pero πr² es un área; el centro avanza un largo, 2πr por vuelta.'),
          mala('doble', piTxt(4 * p.r * p.n, 0, 'cm'), 'RMT-TRF-27', 'cuenta el borde dos veces', 'Bien la idea de vueltas. Pero en cada vuelta el centro avanza el borde una sola vez.'),
          mala('radioSin', `${num(p.r * p.n)} cm`, 'RMT-TRF-27', 'multiplica el radio por las vueltas', 'Bien que usas el radio y las vueltas. Pero cada vuelta avanza el borde entero, 2πr.')].filter(m => m.t !== R),
        pasos: paso5('Piden cuánto avanza el centro de la rueda.', `Tengo r = ${num(p.r)} cm y ${p.n} vueltas.`, 'Rodar sin resbalar: cada vuelta, el centro avanza el borde, 2πr.', 'Multiplico las vueltas por el borde.', [`${p.n} · 2π · ${num(p.r)} = ${R}`], `Más o menos ${num(Math.round(2 * Math.PI * p.r * p.n * 10) / 10)} cm.`) });
    }
    return c;
  }
  const rodar = {
    id: 'rodamiento',
    titulo: 'El camino del centro',
    pregunta: '¿Cuánto recorre el centro de una moneda que rueda pegada al borde de una figura?',
    temas: ['Rodamiento y recorrido de un punto'],
    pieza: PZ,
    aprendizaje: 'Al rodar por fuera de una figura sin rincones, el centro recorre los lados más una circunferencia de radio r: P + 2πr.',
    actividad: 'Hacer rodar una moneda por tres caminos y comparar lo que recorre su centro.',
    lee: {
      tarjetas: [
        { titulo: 'La moneda pegada', texto: 'Una moneda rueda sin resbalar, siempre pegada al borde de una caja o del piso. Su centro dibuja un camino: la línea punteada.',
          pieza: PZ, dibujo: dibujoJ5({ camino: 'recta', r: 1 }) },
        { titulo: 'En lo recto', texto: 'Mientras el borde es recto, el centro va paralelo a él, a una distancia r: avanza lo mismo que la moneda sobre el borde.' },
        { titulo: 'En las puntas y los rincones', texto: 'En una esquina que sobresale, la moneda gira alrededor de la punta. En un rincón, toca dos paredes a la vez y su centro no llega al fondo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Prueba los tres caminos y los dos tamaños de moneda. Compara la línea punteada con el borde.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Prueba los caminos de la moneda. Busca uno en que su centro recorra menos que el borde que toca.',
      mision: { texto: 'Halla un camino donde el centro recorra menos que el borde.', logrado: v => compara(v) === 'menos que', bien: 'Listo: en el rincón del escalón, el centro corta camino.' },
      voz: 'Compara la línea punteada con el borde.',
      leyenda: [
        { s: Q('moneda'), t: 'la moneda de radio r' },
        { s: O('punteada'), t: 'el camino del centro' },
        { s: 'borde', t: 'lo que toca la moneda' },
      ],
      controles: [
        { id: 'camino', etiqueta: 'Camino', opciones: Object.keys(CAMINOS).map(k => ({ valor: k, texto: CAMINOS[k].nombre })), inicio: 'recta' },
        { id: 'r', etiqueta: 'Radio de la moneda', opciones: [{ valor: 0.5, texto: 'Chica' }, { valor: 1, texto: 'Grande' }], inicio: 0.5 },
      ],
      dibujo: v => dibujoJ5(v),
      lectura: v => ['El centro recorre ', O(compara(v)), ' el borde'],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una moneda de 1 cm de radio rueda sin resbalar por fuera de un cuadrado de 6 cm de lado, pegada a él, hasta dar toda la vuelta. ¿Cuánto recorre su centro?',
      datos: ['Moneda: radio 1 cm.', 'Cuadrado: 6 cm de lado.'],
      voz: 'Mira qué pasa en cada esquina.',
      opciones: [
        { id: 'pista', texto: '24 cm', error: 'M-CEN', siFuera: 'Bien los cuatro lados, 4 · 6. Pero en cada esquina el centro da un arco alrededor de la punta.' },
        { id: 'c', texto: '24 + 2π cm', correcta: true },
        { id: 'lados', texto: '32 cm', error: 'RMT-TRF-23', siFuera: 'Bien que el centro va por fuera. Pero en los lados avanza lo mismo que el borde; lo de más está en las esquinas, y es curvo.' },
        { id: 'vuelta', texto: '24 + 8π cm', error: 'RMT-TRF-24', siFuera: 'Bien que en las esquinas hay arcos. Pero cada uno es un cuarto de vuelta, no una vuelta entera.' },
      ],
      dibujo: figP5(false),
      revelar: figP5(true),
      coincide: 'Coincide: 24 cm de lados y cuatro cuartos de vuelta, que juntos forman una circunferencia de radio 1.',
      noCoincide: 'Revisemos qué hace el centro en los lados y qué hace en las esquinas.',
    },
    mira: {
      haz: ['Dobla en la esquina', 'Junta los cuatro cuartos', 'Suma todo el camino'],
      pieza: PZ,
      datos: (() => { const cr = caminoRect(0, 0, 6, 6, 1); return Object.assign({}, figP5(true).datos, { lineas: cr.lineas.map(l => Object.assign({}, l, { discontinua: false })), arcos: cr.arcos.map(a => Object.assign({}, a, { discontinua: false, grueso: true, desde: 1 })),
        ruedas: [{ x: 3, y: -1, r: 1, color: 'i', marca: 90 }, { x: 7, y: 0, r: 1, color: 'i', marca: 0, desde: 1 }] }); })(),
      voz: 'Cuatro cuartos hacen una vuelta.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En cada lado, el centro va paralelo al borde, a 1 cm: avanza 6 cm. Los cuatro lados suman 24 cm.', ecuacion: ['4 · 6 = 24'] },
        { estado: { corte: 1 }, texto: 'En cada esquina, la moneda gira alrededor de la punta y su centro dibuja un cuarto de vuelta de radio 1 cm.' },
        { estado: { corte: 1 }, texto: 'Los cuatro cuartos juntos forman una circunferencia entera de radio 1: 2π · 1 = 2π cm.', ecuacion: ['4 · 2π · 1 / 4 = 2π'] },
        { estado: { corte: 1 }, texto: ['El centro recorre ', O('24 + 2π cm'), ', unos 30,28 cm: más que el borde, porque va por fuera.'], ecuacion: ['24 + 2π ≈ 30,28'] },
      ],
    },
    regla: {
      texto: 'Una moneda de radio r que rueda pegada a un borde lleva su centro paralelo a lo recto, a distancia r. Alrededor de una figura sin rincones (esquinas hacia adentro), los arcos de las esquinas suman una circunferencia: el centro recorre P + 2πr. En un rincón, el camino se acorta. Las vueltas son el camino del centro entre 2πr.',
      ecuacion: [O('camino'), ' = ', Q('P'), ' + 2π', Q('r'), '   ·   ', 'n = ', O('camino'), ' / (2π', Q('r'), ')'],
      dibujo: figP5(true),
      condicion: 'P + 2πr vale para una figura sin rincones con la moneda por fuera; con rincones o por dentro, se mira tramo por tramo.',
      voz: 'Lados más una vuelta.',
    },
    mundo: {
      hecho: 'La pregunta que nadie podía acertar',
      parrafos: [
        'En 1982, el examen SAT de Estados Unidos preguntó cuántas vueltas da una moneda que rueda alrededor de otra más grande. La respuesta correcta no estaba entre las cinco alternativas que ofrecía el examen.',
        'Unos estudiantes se dieron cuenta del error y avisaron a quienes hacían el examen. La vuelta que nadie contó sale del camino del centro: rodea un círculo más grande que el borde que toca.',
      ],
      pregunta: {
        texto: 'Una moneda rueda alrededor de otra que tiene el doble de radio. ¿Cuántas vueltas da hasta volver al inicio?',
        opciones: [
          { id: 'c', texto: '3 vueltas', correcta: true },
          { id: 'dos', texto: '2 vueltas', error: 'RMT-TRF-25', siFuera: 'Bien que el borde grande es el doble del chico. Pero el centro recorre un círculo de radio R + r, que es el triple.' },
          { id: 'cuatro', texto: '4 vueltas', error: 'RMT-TRF-25', siFuera: 'Bien que hay una vuelta de más. Pero es una sola: 2 + 1.' },
        ],
        porque: 'El centro de la moneda chica recorre un círculo de radio R + r = 3r: mide 3 veces lo que avanza en cada vuelta.',
      },
      // Fuente leída (segunda auditoría, 24 dic): arXiv:2512.00123: «posed as a SAT question» en 1982, «no correct answer among
      // the five alternatives», y los estudiantes que avisaron. El mes, el radio triple, los tres estudiantes y los 300 000
      // exámenes no están ahí (Education Week no se pudo abrir desde esta sesión): se quitaron del texto.
      fuente: 'arXiv:2512.00123, «Roullete curves, coin paradox and Aristotle’s wheel paradox» (2025).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = generarSin(r => casoAzar5(r, ['poligono', 'vueltas', 'escalon', 'recta'][s % 4], 'r'), s, s + 900);
        return { enunciado: c.enun, datos: c.datos, dibujo: c.fig, pasos: pasosDe(c), respuesta: [F(c.resp)] };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Separa lo recto de las esquinas.',
      generar(s) {
        const c = generarSin(r => casoAzar5(r, ['poligono', 'vueltas', 'escalon', 'recta'][s % 4], 'a'), s, s);
        return { pregunta: c.enun, datos: c.datos, dibujo: c.fig, opciones: opcionesDe(c, azar(s + 31)), solucion: { texto: solTxt(c), dibujo: c.figSol } };
      },
    },
  };
  const casoAzar5 = conMalas(casoAzarBase5);
  function casoAzarBase5(r, tipo, quien) {
    const imp = quien === 'a' ? 1 : 2;
    if (tipo === 'poligono') { const f = r.elegir(['cuadrado', 'rectangulo', 'triangulo']), a = r.ent(3, 9), b = r.ent(2, 8); const lados = f === 'cuadrado' ? [a, a, a, a] : f === 'rectangulo' ? [a + 1, b, a + 1, b].map((x, i) => (i % 2 ? Math.min(x, a) : x)) : [a, a, a]; return caso5('poligono', { lados, r: imp === 1 ? r.elegir([1, 3]) : r.elegir([2, 0.5]) }); }
    if (tipo === 'vueltas') { const q = r.ent(2, 7); const rr = imp === 1 ? r.elegir([1, 3]) : r.elegir([2, 0.5]); return caso5('vueltas', { r: rr, R: rr * q }); }
    if (tipo === 'escalon') return caso5('escalon', { r: imp === 1 ? 1 : 2, L1: r.ent(6, 12), h: r.ent(4, 8), L2: r.ent(5, 12) });
    return caso5('recta', { r: imp === 1 ? r.elegir([1, 3, 5]) : r.elegir([2, 4]), n: r.ent(2, 9) });
  }
  USADOS.add(caso5('poligono', { lados: [6, 6, 6, 6], r: 1 }).enun);
  const EJEMPLOS_5 = [
    ejemplo(5, marca(caso5('recta', { r: 3, n: 2 })), { nivel: 1, titulo: 'Dos vueltas en lo recto', espera: '12π cm' }),
    ejemplo(5, marca(caso5('poligono', { lados: [5, 5, 5, 5], r: 2 })), { nivel: 1, titulo: 'Alrededor de un cuadrado', espera: '20 + 4π cm' }),
    ejemplo(5, marca(caso5('poligono', { lados: [8, 3, 8, 3], r: 1 })), { nivel: 1, titulo: 'Alrededor de un rectángulo', espera: '22 + 2π cm' }),
    ejemplo(5, marca(caso5('vueltas', { r: 1, R: 1 })), { nivel: 1, titulo: 'Alrededor de una moneda igual', espera: '2' }),
    ejemplo(5, marca(caso5('recta', { r: 5, n: 3 })), { nivel: 1, titulo: 'Tres vueltas de una rueda', espera: '30π cm' }),
    ejemplo(5, marca(caso5('poligono', { lados: [6, 6, 6], r: 1 })), { nivel: 2, titulo: 'Alrededor de un triángulo', espera: '18 + 2π cm' }),
    ejemplo(5, marca(caso5('vueltas', { r: 2, R: 8 })), { nivel: 2, titulo: 'Un disco cuatro veces mayor', espera: '5' }),
    ejemplo(5, marca(caso5('escalon', { r: 2, L1: 10, h: 6, L2: 8 })), { nivel: 2, titulo: 'Subir un escalón', espera: '20 + π cm' }),
    ejemplo(5, marca(caso5('poligono', { lados: [10, 4, 10, 4], r: 0.5 })), { nivel: 2, titulo: 'Una moneda chica', espera: '28 + π cm' }),
    ejemplo(5, marca(caso5('vueltas', { r: 0.5, R: 3 })), { nivel: 2, titulo: 'Un disco seis veces mayor', espera: '7' }),
    ejemplo(5, marca(caso5('escalon', { r: 1, L1: 7, h: 5, L2: 9 })), { nivel: 3, titulo: 'Escalón con moneda de 1 cm', espera: '19 + 0,5π cm', letra: 'C' }),
    ejemplo(5, marca(caso5('poligono', { lados: [7, 7, 7, 7], r: 3 })), { nivel: 3, titulo: 'Moneda grande, cuadrado chico', espera: '28 + 6π cm', letra: 'E' }),
    ejemplo(5, marca(caso5('vueltas', { r: 3, R: 15 })), { nivel: 3, titulo: 'Un disco de 15 cm', espera: '6', letra: 'A' }),
    ejemplo(5, marca(caso5('escalon', { r: 3, L1: 12, h: 8, L2: 9 })), { nivel: 3, titulo: 'Escalón con moneda de 3 cm', espera: '23 + 1,5π cm', letra: 'D' }),
    ejemplo(5, marca(caso5('poligono', { lados: [9, 9, 9], r: 2 })), { nivel: 3, titulo: 'Triángulo y moneda de 2 cm', espera: '27 + 4π cm', letra: 'B' }),
  ];
  rodar.ejemplos = EJEMPLOS_5;

  // ====================================================================================================================
  // ---------- Idea 6: lo que barre un giro ----------
  // Objeto: una caja parada en el piso que se tumba sobre su esquina O. Cambia: cuánto se tumbó (θ). Permanece: la
  // esquina O, que no se mueve. Se reserva: lo que recorre la esquina más lejana de una caja de 20 cm por 15 cm (Predice;
  // el juego no muestra medidas).
  const CAJA = [[0, 0], [2, 0], [2, 3.5], [0, 3.5]], OJ = [2, 0];
  function dibujoJ6(v) {
    const img = M.girar(CAJA, -v.t, OJ), a0 = Math.atan2(3.5, -2) * 180 / Math.PI, r = Math.hypot(2, 3.5);
    return fig({ objeto: 'caja', cuadricula: 0, piso: 0, ventana: [-1, 7, -0.8, 4.6], figuras: [
      tri(CAJA, 'i', null, { discontinua: true, relleno: 0.05 }),
      tri(img, 'o', null, { relleno: 0.2, marca: 3 }),
    ], arcos: v.t ? [{ cx: 2, cy: 0, r, a0, a1: a0 - v.t, color: 'o', discontinua: true }] : [], puntos: [{ x: 2, y: 0, t: 'O', lado: [0.3, -1] }] });
  }
  const B6 = [[0, 0], [15, 0], [15, 20], [0, 20]], O6 = [15, 0], A6 = Math.atan2(20, -15) * 180 / Math.PI;
  const figP6 = revela => fig({ cuadricula: 0, piso: 0, ventana: [-13, 40, -9, 31],
    figuras: [tri(B6, 'i', null, { relleno: 0.12, discontinua: revela, marca: 3 })].concat(revela ? [tri(M.girar(B6, -90, O6), 'o', null, { relleno: 0.15, marca: 3 })] : []),
    puntos: [{ x: 15, y: 0, t: 'O', lado: [0.3, -1] }],
    lineas: revela ? [{ de: O6, a: [0, 20], color: 'i', discontinua: true }] : [],
    arcos: revela ? [{ cx: 15, cy: 0, r: 25, a0: A6, a1: A6 - 90, color: 'o', grueso: true }] : [],
    cotas: [{ de: [0, 0], a: [0, 20], t: '20 cm', color: 'i', lado: -1 }, { de: [0, 0], a: [15, 0], t: '15 cm', color: 'i', lado: 1 }] });
  const D_ARCO = 'Arco: un punto a distancia r del centro que gira θ recorre θ/360 · 2πr.';
  const D_DIAG = 'Diagonal de un rectángulo de lados a y b: √(a² + b²).';
  const D_SECT = 'Sector de radio r y ángulo θ: su área es θ/360 · πr².';
  const TRIOS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20], [8, 15, 17], [15, 20, 25]];
  function caso6(tipo, p) {
    const c = { tipo, cuenta: Object.assign({ tipo }, JSON.parse(JSON.stringify(p))) };
    const cajaFig = (a, b, extra = {}) => { const s = 6 / Math.max(a, b); return fig(Object.assign({ cuadricula: 0, piso: 0, ventana: [-3.5, 2 * 6 + 1, -1.2, 7.6], figuras: [tri([[0, 0], [a * s, 0], [a * s, b * s], [0, b * s]], 'i', null, { relleno: 0.12, marca: 3 })], puntos: [{ x: a * s, y: 0, t: 'O', lado: [0.3, -1] }], cotas: [{ de: [0, 0], a: [0, b * s], t: `${num(b)} cm`, color: 'i', lado: -1 }, { de: [0, b * s], a: [a * s, b * s], t: `${num(a)} cm`, color: 'i', lado: -1 }] }, extra)); };
    if (tipo === 'arco') {
      const k = p.r * p.t / 180, R = piTxt(k, 0, 'cm');
      // El limpiaparabrisas: el brazo desde O, la plumilla de goma en su parte de afuera, el brazo al terminar (punteado),
      // el ángulo y el largo (lector en frío, 23 dic: era una raya sin largo que no se reconocía).
      const a0 = 15, a1 = 15 + Math.min(p.t, 180), u = t => [Math.cos(t * Math.PI / 180), Math.sin(t * Math.PI / 180)];
      const P6 = (t, d) => [6 * d * u(t)[0], 6 * d * u(t)[1]], med = (a0 + a1) / 2;
      const fg = fig({ cuadricula: 0, ventana: [-7, 7, -2.5, 7.5], puntos: [{ x: 0, y: 0, t: 'O', lado: [0, -1] }],
        lineas: [{ de: [0, 0], a: P6(a0, 1), color: 'i' }, { de: P6(a0, 0.45), a: P6(a0, 1), color: 'i', grueso: true }, { de: [0, 0], a: P6(a1, 1), discontinua: true }],
        arcos: [{ cx: 0, cy: 0, r: 1.3, a0, a1, color: 'h', flecha: true }],
        cotas: [{ de: [0, 0], a: P6(a0, 1), t: `${num(p.r)} cm`, color: 'i', lado: 1 }],
        textos: [{ x: 2.3 * u(med)[0], y: 2.3 * u(med)[1], t: `${p.t}°`, color: 'h' }] });
      Object.assign(c, { enun: `El brazo de un limpiaparabrisas mide ${num(p.r)} cm y gira ${p.t}° alrededor de su punto fijo O. ¿Cuánto recorre su punta?`, datos: [D_ARCO], resp: R, fig: fg, figSol: fg,
        sol: [{ texto: `La punta recorre un arco de radio ${num(p.r)} cm: ${p.t}/360 de la circunferencia.`, ecuacion: [`${p.t}/360 · 2π · ${num(p.r)} = ${R}`] }, { texto: `La punta recorre ${R}.` }],
        malas: [mala('vuelta', piTxt(2 * p.r, 0, 'cm'), 'RMT-TRF-28', 'da la circunferencia entera', `Bien la circunferencia de radio ${num(p.r)}. Pero la punta recorre solo ${p.t}/360 de ella.`),
          mala('area', piTxt(p.r * p.r * p.t / 360, 0, 'cm'), 'RMT-TRF-28', 'usa la fórmula del área del sector', 'Bien el ángulo. Pero πr² es para un área; la punta recorre un largo: 2πr.'),
          mala('mitad', piTxt(p.r * p.t / 360, 0, 'cm'), 'RMT-TRF-28', 'usa πr en vez de 2πr', 'Bien la fracción de vuelta. Pero la circunferencia mide 2πr, no πr.'),
          mala('doble', piTxt(p.r * p.t / 90, 0, 'cm'), 'RMT-TRF-28', 'usa el diámetro como radio', 'Bien la fracción de vuelta. Pero el radio es el brazo, no el doble.'),
          mala('sinPi', `${num(p.t / 360 * 2 * p.r)} cm`, 'RMT-TRF-28', 'olvida π', `Bien la fracción de vuelta y el 2r. Pero la circunferencia mide 2πr: falta π.`)].filter(m => m.t !== R),
        pasos: paso5('Piden el largo del arco que recorre la punta.', `Tengo el brazo, ${num(p.r)} cm, y el giro, ${p.t}°.`, 'Un punto a distancia r del centro que gira θ recorre θ/360 de la circunferencia 2πr.',
          `${p.t}/360 = ${num(p.t / 360)} de vuelta.`, [`${p.t}/360 · 2π · ${num(p.r)} = ${R}`], `Más o menos ${num(Math.round(Math.PI * k * 10) / 10)} cm.`) });
    } else if (tipo === 'esquina') {
      const [a, b, d] = p.t3, R = piTxt(d / 2, 0, 'cm');
      Object.assign(c, { enun: `Una caja de ${num(b)} cm de alto y ${num(a)} cm de ancho está parada en el piso. Se tumba hacia la derecha, girando 90° sobre su esquina O. ¿Cuánto recorre la esquina más lejana de O?`, datos: [D_ARCO, D_DIAG], resp: R, fig: cajaFig(a, b), figSol: cajaFig(a, b),
        sol: [{ texto: `La esquina más lejana está a la diagonal de O: √(${num(a)}² + ${num(b)}²) = ${num(d)} cm.` }, { texto: 'Gira un cuarto de vuelta con ese radio:', ecuacion: [`90/360 · 2π · ${num(d)} = ${R}`] }],
        malas: [mala('alto', piTxt(b / 2, 0, 'cm'), 'M-FIJO', 'usa el alto como radio', 'Bien el cuarto de vuelta. Pero el alto no es la distancia de esa esquina a O: es la diagonal.'),
          mala('ancho', piTxt(a / 2, 0, 'cm'), 'M-FIJO', 'usa el ancho como radio', 'Bien el cuarto de vuelta. Pero la esquina más lejana está a la diagonal de O, no al ancho.'),
          mala('media', piTxt(d, 0, 'cm'), 'RMT-TRF-28', 'da media vuelta', 'Bien el radio, la diagonal. Pero la caja se tumba 90°: un cuarto de vuelta.'),
          mala('vuelta', piTxt(2 * d, 0, 'cm'), 'RMT-TRF-28', 'da la vuelta entera', 'Bien el radio, la diagonal. Pero la esquina recorre solo un cuarto de la circunferencia.'),
          mala('suma', piTxt((a + b) / 2, 0, 'cm'), 'M-FIJO', 'usa alto más ancho como radio', `Bien el cuarto de vuelta. Pero la esquina no está a ${num(a)} + ${num(b)} de O: está a la diagonal, que es más corta.`)],
        pasos: paso5('Piden lo que recorre la esquina más lejana de O al tumbar la caja.', `Tengo la caja de ${num(b)} cm por ${num(a)} cm y el giro de 90° sobre O.`, 'Cada punto gira alrededor de O con radio igual a su distancia a O; recorre θ/360 · 2πr.',
          `El radio es la diagonal: √(${num(a * a)} + ${num(b * b)}) = ${num(d)}.`, [`90/360 · 2π · ${num(d)} = ${R}`], 'La esquina más lejana es la que más recorre: tiene el radio mayor.') });
    } else if (tipo === 'region') {
      const [a, b, d] = p.t3, R = piTxt(d * d / 4, a * b, 'cm²');
      const s = 6 / Math.max(a, b), ext = { ventana: [-3.5, 13, -1.2, 9.2], sectores: [{ cx: a * s, cy: 0, r: d * s, a0: Math.atan2(b, -a) * 180 / Math.PI - 90, a1: Math.atan2(b, -a) * 180 / Math.PI, color: 'o', relleno: 0.12 }] };
      Object.assign(c, { enun: `Un rectángulo de ${num(a)} cm por ${num(b)} cm gira 90° en sentido horario alrededor de su vértice O. ¿Cuál es el área de la región que barre?`, datos: [D_SECT, D_DIAG], resp: R, fig: cajaFig(a, b, { piso: undefined }), figSol: cajaFig(a, b, Object.assign({ piso: undefined }, ext)),
        sol: [{ texto: `La región es medio rectángulo al empezar, medio al terminar y un sector de radio la diagonal, ${num(d)} cm, y 90°.` }, { texto: 'Área:', ecuacion: [`${num(a)} · ${num(b)} + 90/360 · π · ${num(d)}² = ${R}`] }],
        malas: [mala('sector', piTxt(d * d / 4, 0, 'cm²'), 'RMT-TRF-29', 'cuenta solo el sector', 'Bien el sector de radio la diagonal. Pero también se barren las dos mitades del rectángulo, al empezar y al terminar.'),
          mala('lado', piTxt(Math.max(a, b) ** 2 / 4, a * b, 'cm²'), 'M-FIJO', 'usa el lado mayor como radio', 'Bien la forma de la región. Pero el punto más lejano de O es el vértice opuesto: el radio es la diagonal.'),
          mala('media', piTxt(d * d / 2, a * b, 'cm²'), 'RMT-TRF-28', 'usa media vuelta', 'Bien el rectángulo y la diagonal. Pero el giro es de 90°: un cuarto del círculo.'),
          mala('dos', piTxt(d * d / 4, 2 * a * b, 'cm²'), 'RMT-TRF-29', 'suma dos rectángulos enteros', 'Bien que hay rectángulo al empezar y al terminar. Pero de cada uno queda fuera del sector solo la mitad.'),
          mala('rect', `${num(a * b)} cm²`, 'RMT-TRF-29', 'olvida el sector', 'Bien las dos mitades del rectángulo. Pero entre ellas la diagonal barre un sector: falta su área.')],
        pasos: paso5('Piden el área barrida por el rectángulo al girar.', `Tengo el rectángulo de ${num(a)} cm por ${num(b)} cm, un giro de 90° y la diagonal de ${num(d)} cm.`, 'Al girar sobre un vértice, se barre un sector de radio la diagonal más medio rectángulo al inicio y medio al final.',
          `Sector: 90/360 · π · ${num(d * d)}. Mitades: ${num(a * b)}.`, [`${num(a * b)} + 90/360 · π · ${num(d)}² = ${R}`], 'La región es más grande que un cuarto de círculo: le sobran las dos mitades del rectángulo.') });
    } else if (tipo === 'volcar') {
      const [a, b, d] = p.t3, R = piTxt((a + b + d) / 2, 0, 'cm');
      Object.assign(c, { enun: `Una caja de ${num(b)} cm de alto y ${num(a)} cm de ancho vuelca 4 veces hacia la derecha por el piso, hasta que la esquina marcada vuelve a estar abajo y a la izquierda. ¿Cuánto recorre esa esquina?`, datos: [D_ARCO, D_DIAG], resp: R, fig: cajaFig(a, b, { ventana: [-3.5, 13, -1.2, 7.6], puntos: [], figuras: [tri([[0, 0], [a * 6 / Math.max(a, b), 0], [a * 6 / Math.max(a, b), b * 6 / Math.max(a, b)], [0, b * 6 / Math.max(a, b)]], 'i', null, { relleno: 0.12, marca: 0 })] }),
        sol: [{ texto: `En cada vuelco la esquina gira 90°. En uno es el punto de apoyo y no se mueve; en los otros tres gira con radios ${num(a)}, ${num(d)} y ${num(b)} cm.` }, { texto: 'Suma de los tres cuartos de vuelta:', ecuacion: [`2π · (${num(a)} + ${num(d)} + ${num(b)}) / 4 = ${R}`] }],
        malas: [mala('sinDiag', piTxt((a + b) / 2, 0, 'cm'), 'M-FIJO', 'olvida el vuelco de radio la diagonal', 'Bien los vuelcos de radio el ancho y el alto. Pero en uno la esquina está en la punta opuesta: su radio es la diagonal.'),
          mala('cuatro', piTxt((a + b + d + Math.max(a, b)) / 2, 0, 'cm'), 'RMT-TRF-30', 'mueve la esquina también cuando es el apoyo', 'Bien los tres arcos. Pero cuando la esquina es el apoyo, no se mueve.'),
          mala('media', piTxt(a + b + d, 0, 'cm'), 'RMT-TRF-28', 'usa media vuelta en cada vuelco', 'Bien los radios. Pero cada vuelco es de 90°: un cuarto de vuelta.'),
          mala('diag', piTxt(3 * d / 2, 0, 'cm'), 'M-FIJO', 'usa la diagonal en los tres', 'Bien los tres arcos. Pero solo uno tiene radio la diagonal; los otros, el ancho y el alto.'),
          mala('uno', piTxt(d / 2, 0, 'cm'), 'RMT-TRF-30', 'cuenta un solo vuelco', 'Bien el arco de radio la diagonal. Pero la caja vuelca 4 veces: faltan los arcos de los otros vuelcos.')],
        pasos: paso5('Piden lo que recorre la esquina marcada en cuatro vuelcos.', `Tengo la caja de ${num(b)} cm por ${num(a)} cm y su diagonal, ${num(d)} cm.`, 'En cada vuelco, cada punto gira 90° alrededor de la esquina de apoyo, con radio su distancia a ella.',
          `Tres cuartos de vuelta, con radios ${num(a)}, ${num(d)} y ${num(b)}.`, [`2π · (${num(a)} + ${num(d)} + ${num(b)}) / 4 = ${R}`], 'En un vuelco la esquina es el apoyo y no recorre nada.') });
      c.figSol = c.fig;
    }
    return c;
  }
  const barrida = {
    id: 'area-barrida',
    titulo: 'Lo que barre un giro',
    pregunta: '¿Cuánto recorre un punto de una figura que gira sobre un punto fijo?',
    temas: ['Área de la región generada', 'Rodamiento y recorrido de un punto'],
    pieza: PZ,
    aprendizaje: 'Al girar θ sobre un punto fijo, cada punto recorre un arco θ/360 · 2πr, con r su distancia al punto fijo.',
    actividad: 'Tumbar una caja sobre su esquina y seguir el camino de la esquina más lejana.',
    lee: {
      tarjetas: [
        { titulo: 'La caja que se tumba', texto: 'Una caja está parada en el piso. Al empujarla, se tumba girando sobre su esquina O, que no se mueve: es el punto fijo.',
          pieza: PZ, dibujo: dibujoJ6({ t: 0 }) },
        { titulo: 'Cada punto, su arco', texto: 'Al girar, cada punto de la caja dibuja un arco con centro en O. Su radio es la distancia del punto a O: cuanto más lejos, más largo el arco.' },
        { titulo: 'Arcos y sectores', texto: 'Un arco es un pedazo de circunferencia. Un sector es la tajada de círculo entre dos radios. Un giro de 90° es un cuarto de vuelta.' },
        { titulo: 'Qué mirar al jugar', texto: 'Tumba la caja de a poco. Mira el camino de la esquina marcada y de qué punto se mantiene siempre a la misma distancia.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Tumba la caja sobre su esquina O hasta que quede acostada en el piso. Sigue la esquina marcada.',
      mision: { texto: 'Tumba la caja hasta que quede acostada en el piso.', logrado: v => v.t === 90, bien: 'Listo: un cuarto de vuelta alrededor de O.' },
      voz: 'O no se mueve.',
      leyenda: [
        { s: 'O', t: 'el punto fijo' },
        { s: H('θ'), t: 'cuánto se tumbó' },
        { s: O('arco'), t: 'el camino de la esquina' },
      ],
      controles: [{ id: 't', etiqueta: 'Tumbar θ', min: 0, max: 90, paso: 15, inicio: 0, decimales: 0, unidad: '°', color: 'c-h' }],
      dibujo: v => dibujoJ6(v),
      lectura: v => (v.t === 0 ? ['Caja de pie: ', H('θ = 0°')] : ['Caja tumbada ', H(`θ = ${v.t}°`), v.t === 90 ? ': acostada' : '']),
      minimo: 3,
    },
    predice: {
      pregunta: 'Otra caja mide 20 cm de alto y 15 cm de ancho. Se tumba 90° sobre su esquina O. ¿Cuánto recorre la esquina de arriba a la izquierda, la más lejana de O?',
      datos: ['Caja: 20 cm de alto y 15 cm de ancho.', 'Giro: 90° sobre la esquina O.'],
      voz: '¿A qué distancia de O está esa esquina?',
      opciones: [
        { id: 'alto', texto: '10π cm', error: 'M-FIJO', siFuera: 'Bien el cuarto de vuelta. Pero la esquina no está a 20 cm de O: está en la punta opuesta, a la diagonal.' },
        { id: 'media', texto: '25π cm', error: 'RMT-TRF-28', siFuera: 'Bien el radio, la diagonal de 25 cm. Pero la caja gira 90°: un cuarto de vuelta, no media.' },
        { id: 'vuelta', texto: '50π cm', error: 'RMT-TRF-28', siFuera: 'Bien el radio, 25 cm. Pero esa es la circunferencia entera; la esquina recorre solo un cuarto.' },
        { id: 'c', texto: '12,5π cm', correcta: true },
      ],
      dibujo: figP6(false),
      revelar: figP6(true),
      coincide: 'Coincide: la esquina está a la diagonal de O, 25 cm, y recorre un cuarto de esa circunferencia.',
      noCoincide: 'Revisemos a qué distancia de O está la esquina y qué parte de la vuelta da.',
    },
    mira: {
      haz: ['Tumba la caja', 'Sigue la esquina', 'Mide el arco'],
      pieza: PZ,
      datos: Object.assign({}, figP6(true).datos, {
        figuras: [tri(B6, 'i', null, { relleno: 0.12, marca: 3 }), tri(M.girar(B6, -90, O6), 'o', null, { relleno: 0.15, marca: 3, desde: 1 })],
        lineas: [{ de: O6, a: [0, 20], color: 'i', discontinua: true }],
        arcos: [{ cx: 15, cy: 0, r: 25, a0: A6, a1: A6 - 90, color: 'o', grueso: true, desde: 2 }] }),
      voz: 'El radio es la diagonal.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La esquina de arriba a la izquierda está a la diagonal de O. Con lados 15 y 20:', ecuacion: ['√(15² + 20²) = √625 = 25'] },
        { estado: { corte: 1 }, texto: 'La caja se tumba 90° sobre O: es un cuarto de vuelta. La esquina queda arriba a la derecha.' },
        { estado: { corte: 2 }, texto: 'Mientras gira, la esquina se mantiene a 25 cm de O: dibuja un arco de radio 25, un cuarto de la circunferencia.', ecuacion: ['90/360 · 2π · 25 = 12,5π'] },
        { estado: { corte: 2 }, texto: ['La esquina recorre ', O('12,5π cm'), ', unos 39,27 cm.'], ecuacion: ['12,5π ≈ 39,27'] },
      ],
    },
    regla: {
      texto: 'Si una figura gira θ sobre un punto fijo O, cada punto dibuja un arco de radio igual a su distancia a O: mide θ/360 · 2πr. En un rectángulo, el punto más lejano es el vértice opuesto, a la diagonal. Al girar sobre un vértice, barre un sector de radio la diagonal más dos mitades del rectángulo.',
      ecuacion: [O('arco'), ' = ', H('θ'), '/360 · 2π', Q('r'), '   ·   ', O('región'), ' = ', 'a · b + ', H('θ'), '/360 · π', Q('d'), '²'],
      dibujo: figP6(true),
      condicion: 'La fórmula de la región vale para un rectángulo que gira hasta 270° sobre un vértice; θ en grados.',
      voz: 'Cada punto, su propio radio.',
    },
    mundo: {
      hecho: 'Lo que limpia un limpiaparabrisas',
      parrafos: [
        'El limpiaparabrisas de un auto es un brazo que gira sobre un punto fijo, de ida y vuelta. La goma que limpia va en la parte de afuera del brazo: no llega hasta el punto fijo.',
        'Por eso la goma no limpia una tajada entera de círculo, sino una franja curva: la tajada que barre la punta de la goma menos la que queda sin tocar junto al punto fijo.',
      ],
      pregunta: {
        texto: 'La goma de un limpiaparabrisas va desde 20 cm hasta 50 cm del punto fijo, y el brazo gira 90°. ¿Qué área del vidrio barre la goma?',
        opciones: [
          { id: 'c', texto: '525π cm²', correcta: true },
          { id: 'todo', texto: '625π cm²', error: 'RMT-TRF-29', siFuera: 'Bien el cuarto de círculo de radio 50. Pero la goma no llega al punto fijo: falta quitar el cuarto de radio 20.' },
          { id: 'resta', texto: '225π cm²', error: 'RMT-TRF-29', siFuera: 'Bien que se quita la parte de adentro. Pero se restan las áreas, no los radios: 50² − 20², no (50 − 20)².' },
        ],
        porque: 'La goma barre un cuarto de círculo de radio 50 menos uno de radio 20: 90/360 · π · (2500 − 400) = 525π cm².',
      },
      // Segunda auditoría (24 dic): la historia de Mary Anderson (patente de 1903, vencida en 1920) no se pudo cotejar con una
      // fuente abierta desde esta sesión y se quitó; queda el hecho que cualquiera ve en un auto, sin fechas ni cifras del mundo.
      fuente: 'Hecho que se observa en cualquier auto; las medidas de la pregunta son de ejemplo.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const c = generarSin(r => casoAzar6(r, ['arco', 'esquina', 'region', 'volcar'][s % 4], 'r'), s, s + 900);
        return { enunciado: c.enun, datos: c.datos, dibujo: c.fig, pasos: pasosDe(c), respuesta: [F(c.resp)] };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Busca la distancia de cada punto al punto fijo.',
      generar(s) {
        const c = generarSin(r => casoAzar6(r, ['arco', 'esquina', 'region', 'volcar'][s % 4], 'a'), s, s);
        return { pregunta: c.enun, datos: c.datos, dibujo: c.fig, opciones: opcionesDe(c, azar(s + 31)), solucion: { texto: solTxt(c), dibujo: c.figSol } };
      },
    },
  };
  const casoAzar6 = conMalas(casoAzarBase6);
  function casoAzarBase6(r, tipo, quien) {
    const ts = quien === 'a' ? TRIOS.filter((_, i) => i % 2 === 0) : TRIOS.filter((_, i) => i % 2 === 1);
    const t3 = r.elegir(ts), t = r() < 0.5 ? t3 : [t3[1], t3[0], t3[2]];
    if (tipo === 'arco') return caso6('arco', { r: r.elegir(quien === 'a' ? [30, 42, 54] : [36, 48, 60]), t: r.elegir([60, 90, 120, 150]) });
    return caso6(tipo, { t3: t });
  }
  USADOS.add(caso6('esquina', { t3: [15, 20, 25] }).enun);
  const EJEMPLOS_6 = [
    ejemplo(6, marca(caso6('arco', { r: 30, t: 90 })), { nivel: 1, titulo: 'Un cuarto de vuelta', espera: '15π cm' }),
    ejemplo(6, marca(caso6('arco', { r: 45, t: 120 })), { nivel: 1, titulo: 'Un tercio de vuelta', espera: '30π cm' }),
    ejemplo(6, marca(caso6('arco', { r: 40, t: 45 })), { nivel: 1, titulo: 'Un giro de 45°', espera: '10π cm' }),
    ejemplo(6, marca(caso6('esquina', { t3: [3, 4, 5] })), { nivel: 1, titulo: 'Una caja de 4 por 3', espera: '2,5π cm' }),
    ejemplo(6, marca(caso6('arco', { r: 24, t: 150 })), { nivel: 1, titulo: 'Un giro de 150°', espera: '20π cm' }),
    ejemplo(6, marca(caso6('esquina', { t3: [8, 6, 10] })), { nivel: 2, titulo: 'Una caja ancha', espera: '5π cm' }),
    ejemplo(6, marca(caso6('region', { t3: [3, 4, 5] })), { nivel: 2, titulo: 'La región de un rectángulo', espera: '12 + 6,25π cm²' }),
    ejemplo(6, marca(caso6('volcar', { t3: [3, 4, 5] })), { nivel: 2, titulo: 'Cuatro vuelcos', espera: '6π cm' }),
    ejemplo(6, marca(caso6('esquina', { t3: [12, 5, 13] })), { nivel: 2, titulo: 'Diagonal de 13 cm', espera: '6,5π cm' }),
    ejemplo(6, marca(caso6('region', { t3: [6, 8, 10] })), { nivel: 2, titulo: 'Un rectángulo de 6 por 8', espera: '48 + 25π cm²' }),
    ejemplo(6, marca(caso6('volcar', { t3: [12, 5, 13] })), { nivel: 3, titulo: 'Vuelcos de una caja larga', espera: '15π cm', letra: 'A' }),
    ejemplo(6, marca(caso6('region', { t3: [12, 16, 20] })), { nivel: 3, titulo: 'Región de 12 por 16', espera: '192 + 100π cm²', letra: 'D' }),
    ejemplo(6, marca(caso6('esquina', { t3: [9, 12, 15] })), { nivel: 3, titulo: 'Caja de 12 por 9', espera: '7,5π cm', letra: 'B' }),
    ejemplo(6, marca(caso6('region', { t3: [9, 12, 15] })), { nivel: 3, titulo: 'Región de 9 por 12', espera: '108 + 56,25π cm²', letra: 'E', malas: ['sector', 'lado', 'rect', 'media'] }),
    ejemplo(6, marca(caso6('volcar', { t3: [6, 8, 10] })), { nivel: 3, titulo: 'Vuelcos de 6 por 8', espera: '12π cm', letra: 'C' }),
  ];
  barrida.ejemplos = EJEMPLOS_6;

  // ====================================================================================================================
  // ---------- Laboratorio: las cuatro mesas de la versión 0.2.0, sin tocar (ids, orden y código) ----------
  // Van en un cierre propio con las ayudas que usan (copiadas tal cual de la versión de antes), para que sus nombres no
  // choquen con los de las ideas. Ninguna escribe la respuesta de una Predice: lo comprueba la prueba de la unidad.
  const LAB = (function () {
  const f = (n, d = 2) => Kit.formatear(n, d);
  // Colores de la teoría (regla 4; segunda auditoría, 24 dic): lo que resulta (la región barrida, el camino del centro) va en
  // naranja y la moneda, en verde azulado, como en las ideas 5 y 6. El área ya no se llama «A», que en la unidad es un punto.
  const Ar = { v: 'c-o', t: 'área' };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  // Gesto directo (docs/teoria.md §4b): las manijas usan la geometría de rm-plano (X, Y en unidades del problema).
  const PLANO = () => Kit.piezas['rm-plano'];
  const aFig = (datos, x, y) => { const g = PLANO().geometria(datos); return { x: g.X(x), y: g.Y(y) }; };
  const aUnid = (datos, pt) => { const g = PLANO().geometria(datos); return [(pt.x - g.X(0)) / g.k, (pt.y - g.Y(0)) / g.k]; };
  // Ángulo en grados, en sentido antihorario desde el eje x, del punto (x, y) visto desde O (y hacia abajo).
  const angulo = (O, x, y) => ((Math.atan2(-(y - O[1]), x - O[0]) * 180 / Math.PI) + 360) % 360;
  // Todos los casos de unos controles (para los retos que piden «el mayor» o «el menor» de la mesa).
  const pasosDe = c0 => (c0.opciones ? c0.opciones.map(o => o.valor) : Array.from({ length: Math.round((c0.max - c0.min) / c0.paso) + 1 }, (_, i) => +(c0.min + i * c0.paso).toFixed(6)));
  const casosDe = ctr => ctr.reduce((acc, c0) => acc.flatMap(v => pasosDe(c0).map(y => Object.assign({}, v, { [c0.id]: y }))), [{}]);
  const una = calc => { let m; return () => (m === undefined ? (m = calc()) : m); };
  const mismas = (a, b) => a.length === b.length && a.every((c0, i) => c0[0] === b[i][0] && c0[1] === b[i][1]);   // casilla por casilla, la roja primero
  function opcionesTexto(correcta, distractores) {
    const vistos = new Set([correcta]);
    const ops = [{ id: 'c', texto: correcta, correcta: true }];
    for (const d of distractores) { if (!d.texto || vistos.has(d.texto) || /NaN|Infinity/.test(d.texto) || ops.length >= 4) continue; vistos.add(d.texto); ops.push(d); }
    return ops;
  }

  // ---------- Idea 1: mover sin deformar (isometrías) ----------
  // Cambia: el movimiento aplicado · Permanece: la pieza P de 5 cuadritos y su esquina marcada · Progresa: la imagen ·
  // Se reserva: el reflejo, que no se logra girando · Debe verse: lados y área iguales; el reflejo invierte el orden.
  const PIEZA = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]];   // la «P»: no tiene simetrías
  const MOV = {
    traslada: ([x, y]) => [x, y],
    gira90: ([x, y]) => [-y, x],
    gira180: ([x, y]) => [-x, -y],
    refleja: ([x, y]) => [-x, y],
  };
  // Piezas de 5 cuadritos sin simetrías: cada movimiento da una imagen distinta. La primera casilla es la marcada.
  const PIEZAS = {
    P: PIEZA,
    F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
    L: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
    N: [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]],
    Y: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]],
  };
  const NOMBRE = { traslada: 'Traslación', gira90: 'Giro de 90°', gira180: 'Giro de 180°', refleja: 'Reflejo en un espejo' };
  const norm = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(([x, y]) => [x - mx, y - my]); };
  function celdas(cs, dx, dy, color, marca, extra = {}) {
    return cs.map(([x, y], i) => ({ puntos: [[dx + x, dy + y], [dx + x + 1, dy + y], [dx + x + 1, dy + y + 1], [dx + x, dy + y + 1]], color: i === 0 && marca ? 'h' : color, relleno: i === 0 && marca ? 0.55 : 0.25, desde: extra.desde || 0 }));
  }
  function mover(mov, extra = {}) {
    const img = norm(PIEZA.map(MOV[mov]));
    return { ancho: 10, alto: 5, cuadricula: 1, poligonos: celdas(PIEZA, 1, 1, 'i', true).concat(celdas(img, 6, 1, 'o', true, extra)), textos: [{ x: 2, y: 4.5, t: 'original', color: 'i' }, { x: 7.5, y: 4.5, t: extra.etiqueta || 'imagen', color: 'o' }], pie: extra.pie };
  }
  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 1: dos movimientos seguidos (la idea 1 deja uno). Casos raros: dos reflejos devuelven la orientación; un giro
  // y un reflejo dan otro reflejo.
  const CORTO = { traslada: 'Traslación', gira90: 'Giro 90°', gira180: 'Giro 180°', refleja: 'Reflejo' };
  const OPS_MOV = Object.keys(MOV).map(m => ({ valor: m, texto: CORTO[m] }));
  const POS = [0.3, 3.6, 6.9];
  const etapas = val => { const a = norm(PIEZA.map(MOV[val.m1])), b = norm(a.map(MOV[val.m2])); return [PIEZA, a, b]; };
  const datosDos = val => {
    const [p0, p1, p2] = etapas(val), inv = (val.m1 === 'refleja') !== (val.m2 === 'refleja');
    return { ancho: 10, alto: 5.2, cuadricula: 0,
      poligonos: celdas(p0, POS[0], 0.6, 'i', true).concat(celdas(p1, POS[1], 0.6, 'o', true), celdas(p2, POS[2], 0.6, 'd', true)),
      textos: [{ x: 1.3, y: 4.4, t: 'original', color: 'i' }, { x: 4.9, y: 4.4, t: CORTO[val.m1], color: 'o' }, { x: 8.2, y: 4.4, t: CORTO[val.m2], color: 'd' }],
      pie: inv ? 'Al final: orientación invertida' : 'Al final: misma orientación' };
  };
  const manijaMov = (id, k, ctl) => ({ id, etiqueta: `cuadrito rojo tras el ${k === 1 ? 'primer' : 'segundo'} movimiento`, color: 'c-h',
    donde: val => { const c = etapas(val)[k][0]; return aFig(datosDos(val), POS[k] + c[0] + 0.5, 0.6 + c[1] + 0.5); },
    mover: (pt, val) => {
      const [x, y] = aUnid(datosDos(val), pt);
      let mejor = val[ctl], dmin = Infinity;
      for (const m of Object.keys(MOV)) {
        const c = etapas(Object.assign({}, val, { [ctl]: m }))[k][0], d = Math.hypot(POS[k] + c[0] + 0.5 - x, 0.6 + c[1] + 0.5 - y) - (m === val[ctl] ? 1e-6 : 0);
        if (d < dmin) { dmin = d; mejor = m; }
      }
      return { [ctl]: mejor };
    } });
  const mesaDos = {
    id: 'dos-movimientos', titulo: 'Dos movimientos seguidos', pieza: 'rm-plano',
    consigna: 'Aplica un movimiento y después otro. Lleva cada cuadrito rojo a su sitio y mira cómo queda la orientación.',
    controles: [{ id: 'm1', etiqueta: 'Primero', opciones: OPS_MOV }, { id: 'm2', etiqueta: 'Después', opciones: OPS_MOV }],
    dibujo: val => ({ datos: datosDos(val), estado: {} }),
    lectura: val => [`${CORTO[val.m1]} y luego ${CORTO[val.m2].toLowerCase()}: `, (val.m1 === 'refleja') !== (val.m2 === 'refleja') ? 'invertida' : 'igual'],
    arrastres: [manijaMov('primero', 1, 'm1'), manijaMov('despues', 2, 'm2')],
    // Retos: la pieza final sale de etapas(), la misma que se dibuja; la orientación, de cuántos reflejos hubo.
    invitaciones: [
      { texto: 'Termina con la orientación invertida, sin empezar por un reflejo.',
        logrado: val => val.m1 !== 'refleja' && invertida(val),
        bien: 'Un reflejo en cualquier paso invierte la orientación; ningún giro la arregla.' },
      { texto: 'Aplica dos reflejos seguidos y mira la orientación final.',
        logrado: val => val.m1 === 'refleja' && val.m2 === 'refleja',
        bien: 'Dos reflejos se anulan: la orientación vuelve a ser la original.' },
      { texto: 'Logra con dos movimientos lo mismo que un giro de 180°, sin usarlo.',
        logrado: val => val.m1 !== 'gira180' && val.m2 !== 'gira180' && mismas(etapas(val)[2], norm(PIEZA.map(MOV.gira180))),
        bien: 'Dos giros de 90° suman 180°: los giros se acumulan.' },
      { texto: 'Deja la pieza final igual a la original, sin usar traslaciones.',
        logrado: val => val.m1 !== 'traslada' && val.m2 !== 'traslada' && mismas(etapas(val)[2], norm(PIEZA)),
        bien: 'El segundo deshace al primero. ¿Hay otra pareja que lo logre?' },
    ],
  };
  const invertida = val => (val.m1 === 'refleja') !== (val.m2 === 'refleja');
  // Mesa 2: la moneda que rueda alrededor de un disco más grande, con cuánto del recorrido se lleva a mano.
  // El radio de la moneda se ajusta para que el camino del centro, de radio (q + 1)·R, llene la figura.
  const RMq = q => 2.8 / (q + 1), OM = [5, 3.1];
  // Vueltas propias: el camino del centro, de radio (q + 1)·R, entre 2πR; con a grados del recorrido.
  const vueltasDe = val => val.a / 360 * (val.q + 1);
  const datosDisco = val => {
    const RM = RMq(val.q), rf = val.q * RM, D = rf + RM, a = val.a * Math.PI / 180, cx = OM[0] + D * Math.sin(a), cy = OM[1] - D * Math.cos(a);
    const vueltas = vueltasDe(val);
    return { ancho: 10, alto: 6.2,
      circulos: [{ x: OM[0], y: OM[1], r: rf, relleno: 0.1 }, { x: OM[0], y: OM[1], r: D, color: 'o', relleno: 0, discontinua: true, grosor: 'contorno' },
        { x: cx, y: cy, r: RM, color: 'i', relleno: 0.12, marca: (180 + val.a * (val.q + 1)) % 360 }],
      pie: `Vueltas propias: ${f(vueltas, 2)}` };
  };
  const mesaDisco = {
    id: 'moneda-y-disco', titulo: 'La moneda y el disco', pieza: 'rm-plano',
    consigna: 'Lleva la moneda alrededor del disco fijo y cambia el tamaño del disco. Sigue el radio marcado de la moneda.',
    controles: [
      { id: 'q', etiqueta: 'Disco (radios de moneda)', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0 },
      { id: 'a', etiqueta: 'Recorrido', min: 0, max: 360, paso: 30, inicio: 90, unidad: '°', decimales: 0, color: 'c-o' },
    ],
    dibujo: val => ({ datos: datosDisco(val), estado: {} }),
    lectura: val => { const v = vueltasDe(val); return [`Disco de radio ${val.q === 1 ? '' : val.q}R · ${val.a}°: `, `${f(v, 2)} ${v === 1 ? 'vuelta propia' : 'vueltas propias'}`]; },
    arrastres: [{ id: 'moneda', etiqueta: 'moneda que rueda', color: 'c-i',
      donde: val => { const D = 2.8, a = val.a * Math.PI / 180; return aFig(datosDisco(val), OM[0] + D * Math.sin(a), OM[1] - D * Math.cos(a)); },
      mover: (pt, val) => {
        const [x, y] = aUnid(datosDisco(val), pt);
        let a = ((Math.atan2(x - OM[0], -(y - OM[1])) * 180 / Math.PI) + 360) % 360;   // 0° arriba, sentido horario
        if (val.a > 270 && a < 15) a = 360;
        return { a };
      } }],
    invitaciones: [
      { texto: 'Haz que la moneda dé exactamente una vuelta propia.',
        logrado: val => Math.abs(vueltasDe(val) - 1) < 1e-9,
        bien: 'Una vuelta propia antes de rodear todo el disco: manda el camino del centro.' },
      { texto: 'Rodea por completo un disco igual a la moneda.',
        logrado: val => val.q === 1 && val.a === 360,
        bien: 'Dos vueltas, no una: el centro recorre un círculo de radio 2R.' },
      { texto: 'Busca el caso con más vueltas propias que permite la mesa.',
        logrado: val => Math.abs(vueltasDe(val) - masVueltas()) < 1e-9,
        bien: 'Disco de 4R y vuelta entera: el centro recorre 5 veces 2πR.' },
      { texto: 'Guarda dos casos con las mismas vueltas propias y distinto disco.',
        logrado: (val, guardados) => guardados.some(g => vueltasDe(g) > 0 && guardados.some(h => h.q !== g.q && Math.abs(vueltasDe(h) - vueltasDe(g)) < 1e-9)),
        bien: 'Disco más grande, menos recorrido para lo mismo. ¿Por qué?' },
    ],
  };
  const masVueltas = una(() => Math.max(...casosDe(mesaDisco.controles).map(vueltasDe)));
  // Mesa 3: el punto fijo se corre por el segmento (de un extremo al medio) y el giro llega hasta media vuelta.
  const LS = 4, OS = [5, 4.3];
  const datosBarre = val => {
    const a = val.t * Math.PI / 180, b = LS - val.p, n = 24;
    const arco = (r, a0) => [OS].concat(Array.from({ length: n + 1 }, (_, i) => { const u = a0 + a * i / n; return [OS[0] + r * Math.cos(u), OS[1] - r * Math.sin(u)]; }));
    const pol = [{ puntos: arco(b, 0), color: 'o', relleno: 0.3 }];
    if (val.p > 0) pol.push({ puntos: arco(val.p, Math.PI), color: 'o', relleno: 0.3 });
    return { ancho: 10, alto: 6.6, poligonos: pol,
      lineas: [{ de: [OS[0] - val.p, OS[1]], a: [OS[0] + b, OS[1]], color: 'i', grosor: 'variable', discontinua: true },
        { de: [OS[0] - val.p * Math.cos(a), OS[1] + val.p * Math.sin(a)], a: [OS[0] + b * Math.cos(a), OS[1] - b * Math.sin(a)], color: 'i', grosor: 'variable' }],
      nodos: [{ id: 'o', x: OS[0], y: OS[1], r: 5, relleno: 1, color: 'h' }],
      pie: `Radios ${f(val.p, 1)} y ${f(b, 1)} cm` };
  };
  const areaBarre = val => val.t / 360 * (val.p * val.p + (LS - val.p) ** 2);
  const mesaBarre = {
    id: 'punto-fijo-movil', titulo: 'El punto fijo se corre', pieza: 'rm-plano',
    consigna: 'Un segmento de 4 cm gira alrededor del punto rojo. Corre el punto fijo y gira el extremo: compara las áreas.',
    controles: [
      { id: 'p', etiqueta: 'Punto fijo, desde el extremo', min: 0, max: 2, paso: 0.5, inicio: 1, unidad: 'cm', decimales: 1, color: 'c-h' },
      { id: 't', etiqueta: 'Giro', min: 30, max: 180, paso: 15, inicio: 90, unidad: '°', decimales: 0, color: 'c-h' },
    ],
    dibujo: val => ({ datos: datosBarre(val), estado: {} }),
    lectura: val => [`Fijo a ${f(val.p, 1)} cm · ${val.t}°: `, Ar, ` = ${f(areaBarre(val), 2)}π cm²`],
    arrastres: [
      { id: 'extremo-izquierdo', etiqueta: 'dónde está el punto fijo', color: 'c-h',
        donde: val => aFig(datosBarre(val), OS[0] - val.p, OS[1]),
        mover: (pt, val) => ({ p: OS[0] - aUnid(datosBarre(val), pt)[0] }) },
      { id: 'extremo-que-gira', etiqueta: 'extremo que gira', color: 'c-h',
        donde: val => { const a = val.t * Math.PI / 180, b = LS - val.p; return aFig(datosBarre(val), OS[0] + b * Math.cos(a), OS[1] - b * Math.sin(a)); },
        mover: (pt, val) => { const [x, y] = aUnid(datosBarre(val), pt); let a = angulo(OS, x, y); if (a > 270) a = 0; return { t: a }; } },
    ],
    // Retos: el área sale de areaBarre (en π cm²), la misma de la lectura.
    invitaciones: [
      { texto: 'Con el giro que tienes, busca el punto fijo que barre la menor área.',
        logrado: val => Math.abs(areaBarre(val) - Math.min(...pasosDe(mesaBarre.controles[0]).map(p => areaBarre({ p, t: val.t })))) < 1e-9,
        bien: 'En el medio: dos radios de 2 cm barren menos que uno de 4.' },
      { texto: 'Haz que el área barrida sea justo 4π cm².',
        logrado: val => Math.abs(areaBarre(val) - 4) < 1e-9,
        bien: 'Hay dos maneras: desde el extremo con 90° o desde el medio con 180°.' },
      { texto: 'Barre la mayor área que permite esta mesa.',
        logrado: val => Math.abs(areaBarre(val) - mayorArea()) < 1e-9,
        bien: 'Desde el extremo y media vuelta: medio círculo de radio 4.' },
      { texto: 'Guarda dos casos con el mismo giro y distinto punto fijo.',
        logrado: (val, guardados) => guardados.some(g => guardados.some(h => h.t === g.t && h.p !== g.p)),
        bien: 'Mismo giro, distinta área: mandan las distancias de los extremos al punto fijo.' },
    ],
  };
  const mayorArea = una(() => Math.max(...casosDe(mesaBarre.controles).map(areaBarre)));

  // ---------- Mesa 5: «Fichas sobre la mesa» (17 dic 2026) ----------
  // Una mesa de trabajo en 3D (rm-fichas-3d) con cinco casos: una ficha que se gira hasta calzar en su meta, otra que solo
  // calza si se voltea (con un espejo de pie que muestra su reflejo), una que pide los dos movimientos, una copa de
  // fósforos que se da vuelta moviendo solo dos palitos y una hoja doblada dos veces que se corta y se abre sola. Todo lo
  // calcula nucleo/transformaciones3d.js (ficha, copa, huecos); la pieza dibuja lo que recibe.
  const TR = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/transformaciones3d.js') : self.Transformaciones);
  const FICHAS = () => Kit.piezas['rm-fichas-3d'];
  const valT = v => ({ g: v.g, v: v.v === 'volteada' ? 1 : 0, x: v.x, y: v.y });
  const esFicha = c => c === 'giro' || c === 'espejo' || c === 'dos';
  const copaDe = v => TR().copa(valT(v)), papelDe = v => TR().huecos(valT(v)), fichaDe = v => TR().ficha(v.caso, valT(v));
  const NOMBRE_CASO = { giro: 'Girar', espejo: 'Voltear', dos: 'Dos movimientos', fosforos: 'Fósforos', papel: 'Papel doblado' };
  function datosFichas(v) {
    const t = TR(), base = { caso: v.caso, tablero: t.TABLERO };
    if (esFicha(v.caso)) {
      const F = fichaDe(v);
      return Object.assign(base, { ficha: Object.assign({}, F, { pieza: t.PIEZAS[F.pieza] }), rotulos: { ficha: v.v === 'volteada' ? 'tu ficha (volteada)' : 'tu ficha', meta: 'meta' },
        alt: `Ficha de ${F.celdas.length} casillas girada ${v.g}° ${v.v === 'volteada' ? 'y volteada' : 'boca arriba'}, con la esquina roja en la columna ${F.marcada[0] + 1}, fila ${F.marcada[1] + 1}. `
          + (F.calza ? 'Calza en la meta.' : 'No calza en la meta.') + (F.espejo ? ` En el espejo, su reflejo ${F.reflejoEnMeta ? 'cae justo en la meta' : 'no cae en la meta'}.` : '') });
    }
    if (v.caso === 'fosforos') {
      const C = copaDe(v);
      return Object.assign(base, { copa: C, alt: `Copa de 4 fósforos con una aceituna dentro. La copa nueva está ${C.alReves ? 'al revés' : 'derecha o de lado'}: se quedan ${4 - C.mover} fósforos y se mueven ${C.mover}; la aceituna queda ${C.fuera ? 'fuera' : 'dentro'}.` });
    }
    const P = papelDe(v);
    return Object.assign(base, { papel: P, alt: `Hoja doblada dos veces con un corte de 3 casillas. Al abrirla hay ${P.casillas} casillas cortadas en ${P.piezas} ${P.piezas === 1 ? 'hueco' : 'huecos'}${P.calza ? ', igual que la meta' : ''}.` });
  }
  const copaResuelta = g => g.caso === 'fosforos' && (k => k.alReves && k.mover === 2 && k.fuera)(copaDe(g));
  const mesaFichas = {
    id: 'fichas-sobre-la-mesa', titulo: 'Fichas sobre la mesa', pieza: 'rm-fichas-3d',
    consigna: 'Elige un caso. Gira la mesa con el dedo, arrastra la ficha o la copa naranja, y usa los botones para girar, voltear y mover.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', inicio: 'giro', opciones: Object.keys(NOMBRE_CASO).map(k => ({ valor: k, texto: NOMBRE_CASO[k] })) },
      { id: 'g', etiqueta: 'Girar (horario)', min: 0, max: 270, paso: 90, inicio: 0, unidad: '°', decimales: 0, color: 'c-h' },
      { id: 'v', etiqueta: 'Cara', inicio: 'arriba', opciones: [{ valor: 'arriba', texto: 'Boca arriba' }, { valor: 'volteada', texto: 'Volteada' }] },
      { id: 'x', etiqueta: 'Mover a la derecha', min: 0, max: 6, paso: 1, inicio: 0, decimales: 0 },
      { id: 'y', etiqueta: 'Mover hacia abajo', min: 0, max: 3, paso: 1, inicio: 0, decimales: 0 },
    ],
    // El dedo sobre la ficha (o la copa nueva) la lleva por el tapete: el motor da su ancho y alto, y la esquina queda
    // donde el centro de la figura cae bajo el dedo.
    arrastres3d: [
      { id: 'ficha', etiqueta: 'la ficha', mover: (p, v) => {
        if (!esFicha(v.caso)) return {};
        const t = TR(), c = t.transformar(t.PIEZAS[t.CASOS[v.caso].pieza], v.g, valT(v).v), [cc, ff] = FICHAS().aCasilla({ caso: v.caso, tablero: t.TABLERO }, p);
        const w = Math.max(...c.map(q => q[0])) + 1, h = Math.max(...c.map(q => q[1])) + 1;
        return { x: Math.max(0, Math.min(6, Math.round(cc - w / 2))), y: Math.max(0, Math.min(3, Math.round(ff - h / 2))) };
      } },
      { id: 'copa', etiqueta: 'la copa nueva', mover: (p, v) => {
        if (v.caso !== 'fosforos') return {};
        const t = TR(), b = t.transformarPalitos(t.COPA.palitos, v.g, valT(v).v).flat(), [cc, ff] = FICHAS().aCasilla({ caso: 'fosforos' }, p);
        const w = Math.max(...b.map(q => q[0])), h = Math.max(...b.map(q => q[1]));
        return { x: Math.max(0, Math.min(6, Math.round(cc - w / 2))), y: Math.max(0, Math.min(3, Math.round(ff - h / 2))) };
      } },
    ],
    dibujo: v => ({ datos: datosFichas(v), estado: {} }),
    lectura: v => {
      if (esFicha(v.caso)) {
        const F = fichaDe(v), fin = F.calza ? { v: 'c-o', t: '¡calza!' } : F.reflejoEnMeta ? 'su reflejo calza' : 'no calza';
        return [{ v: 'c-h', t: `Giro ${v.g}°` }, v.v === 'volteada' ? ', volteada' : ', boca arriba', ' · orientación ', F.invertida ? 'invertida' : 'original', ' · ', fin];
      }
      if (v.caso === 'fosforos') {
        const C = copaDe(v);
        return [{ v: 'c-o', t: C.alReves ? 'Copa al revés' : 'Copa sin voltear' }, ' · se mueven ', { v: 'c-h', t: `${C.mover} fósforos` }, C.fuera ? ' · aceituna fuera' : ''];
      }
      const P = papelDe(v);
      return ['Un corte, ', { v: 'c-h', t: `${P.casillas} casillas` }, ` abiertas en ${P.piezas} ${P.piezas === 1 ? 'hueco' : 'huecos'}`, P.calza ? ' · ¡como la meta!' : ''];
    },
    // Retos: cada uno se comprueba con el motor que da lo que se dibuja (ficha, copa, huecos).
    invitaciones: [
      { texto: 'En «Girar», calza la ficha en la meta sin voltearla.',
        logrado: v => v.caso === 'giro' && fichaDe(v).calza,
        bien: 'Un cuarto de vuelta horario: la esquina roja pasó de la izquierda a la derecha.',
        pista: 'Sigue la esquina roja: ¿dónde está en la meta?' },
      { texto: 'En «Voltear», calza la ficha en la meta. ¿Basta con girarla?',
        logrado: v => v.caso === 'espejo' && fichaDe(v).calza,
        bien: 'Ningún giro alcanza: voltearla da su imagen en el espejo, con la orientación invertida.',
        pista: 'Mira su reflejo en el espejo y prueba «Volteada».' },
      { texto: 'En «Dos movimientos», calza la ficha en la meta.',
        logrado: v => v.caso === 'dos' && fichaDe(v).calza,
        bien: 'Volteada y girada 90°: ningún movimiento solo alcanzaba.',
        pista: 'Primero mira si la meta tiene la orientación de la ficha o la invertida.' },
      { texto: 'En «Fósforos», da vuelta la copa moviendo solo 2 fósforos y deja la aceituna fuera.',
        logrado: v => copaResuelta(v),
        bien: 'Dos palitos se quedan con otro papel: una pared se vuelve pie, y el pie, pared.',
        pista: 'Gira la copa naranja 180° y córrela hasta que su pie caiga sobre una pared turquesa.' },
      { texto: 'En «Fósforos», guarda dos copas al revés: una que mueva 2 fósforos y otra más.',
        logrado: (v, guardados) => guardados.some(copaResuelta) && guardados.some(g => g.caso === 'fosforos' && (k => k.alReves && k.mover > 2)(copaDe(g))),
        bien: 'La misma copa en otro lugar: dónde la pones decide cuántos fósforos mueves.',
        pista: 'Guarda la copa al revés en dos lugares distintos.',
        testigo: [{ caso: 'fosforos', g: 180, v: 'arriba', x: 2, y: 0 }, { caso: 'fosforos', g: 180, v: 'arriba', x: 6, y: 3 }] },
      { texto: 'En «Papel doblado», corta para que al abrir quede el hueco en cruz de la meta.',
        logrado: v => v.caso === 'papel' && papelDe(v).calza,
        bien: 'La muesca toca los dos dobleces: sus cuatro reflejos se juntan en una sola cruz.',
        pista: 'Lleva el corte a la esquina donde se cruzan los dos dobleces.' },
    ],
  };

  return { mesaFichas, mesaDos, mesaDisco, mesaBarre };
  })();
  // ====================================================================================================================
  // ---------- Glosario ----------
  // Las palabras que la unidad estrena en el curso, con «simple» y tres ejemplos que no traen la respuesta de ninguna
  // predicción. «Reflejo», «radio», «perímetro», «sentido horario» y «rincón» vienen de otras unidades del curso.
  const GLOSARIO = [
    // Idea 1
    { termino: 'traslación', def: 'Movimiento que desliza una figura sin girarla: todos sus puntos avanzan el mismo paso.',
      formas: ['traslación', 'traslaciones', 'trasladada', 'trasladado'], simple: 'Correr una figura sin girarla.', ver: ['imagen'],
      ejemplos: ['Un ascensor que sube hace una traslación.', 'Con el paso (2; 0), cada punto avanza 2 a la derecha.', 'Una ficha trasladada no cambia de tamaño.'] },
    { termino: 'imagen', def: 'La figura o el punto que resulta después de aplicar un movimiento a la original.',
      formas: ['imagen', 'imágenes'], simple: 'Lo que queda después de mover algo.', ver: ['transformación'],
      ejemplos: ['La imagen de A se escribe A′.', 'Si un punto no se mueve, su imagen es él mismo.', 'La imagen de un cuadrado trasladado es un cuadrado igual.'] },
    { termino: 'coordenadas', def: 'Los dos números (x; y) que ubican un punto: cuánto a la derecha del origen y cuánto hacia arriba.',
      formas: ['coordenadas', 'coordenada'], simple: 'Los dos números que dicen dónde está un punto.', ver: ['origen'],
      ejemplos: ['El punto (3; 5) está 3 a la derecha y 5 arriba.', 'Con x negativa, el punto está a la izquierda del eje y.', 'El origen tiene coordenadas (0; 0).'] },
    { termino: 'congruente', def: 'Se dice de figuras con los mismos lados, ángulos y área: una calza justo sobre la otra.',
      formas: ['congruente', 'congruentes'], simple: 'Igual en forma y tamaño.', ver: ['semejante'],
      ejemplos: ['Dos hojas A4 son congruentes.', 'Una figura girada es congruente con la original.', 'Una copia ampliada no es congruente.'] },
    { termino: 'transformación', def: 'Regla que mueve o cambia una figura para dar otra: trasladar, girar, reflejar o ampliar.',
      formas: ['transformación', 'transformaciones'], simple: 'Una regla para mover o cambiar una figura.', ver: ['imagen', 'congruente'],
      ejemplos: ['Girar una lámina es una transformación.', 'Ampliar una foto es una transformación que cambia el tamaño.', 'Reflejar en un espejo es otra.'] },
    // Idea 2
    { termino: 'centro de giro', def: 'Punto que no se mueve cuando una figura gira: los demás dan vueltas a su alrededor.',
      formas: ['centro de giro', 'centros de giro'], simple: 'El punto quieto de un giro.', ver: ['punto fijo'],
      ejemplos: ['El eje de un ventilador es su centro de giro.', 'Un chinche que sujeta una hoja es su centro de giro.', 'Cada punto queda a la misma distancia del centro de giro.'] },
    { termino: 'cuarto de vuelta', def: 'Giro de 90°: la cuarta parte de una vuelta entera de 360°.',
      formas: ['cuarto de vuelta', 'cuartos de vuelta'], simple: 'Un giro de 90°.',
      ejemplos: ['El minutero da un cuarto de vuelta en 15 minutos.', 'Dos cuartos de vuelta hacen media vuelta.', 'Cuatro cuartos de vuelta dejan todo como estaba.'] },
    { termino: 'origen', def: 'El punto O(0; 0), donde se cruzan el eje x y el eje y.',
      formas: ['origen'], simple: 'El punto (0; 0) del plano.', ver: ['coordenadas'],
      ejemplos: ['El origen está en el cruce de los ejes.', 'El punto (0; 3) está 3 arriba del origen.', 'Un giro alrededor del origen deja quieto al punto (0; 0).'] },
    // Idea 3
    { termino: 'simetría central', def: 'Movimiento que lleva cada punto al otro lado de un centro C, a la misma distancia de él.',
      formas: ['simetría central', 'simétrico respecto de', 'simétrico respecto del'], simple: 'Pasar un punto al otro lado de un centro.', ver: ['punto medio'],
      ejemplos: ['El simétrico de (2; 0) respecto del origen es (−2; 0).', 'Una simetría central es una media vuelta.', 'El centro queda justo en el medio del punto y su imagen.'] },
    { termino: 'orientación', def: 'Sentido en que se recorre el borde de una figura: horario o antihorario. Un espejo lo invierte.',
      formas: ['orientación'], simple: 'Hacia qué lado se recorre el borde.', ver: ['reflejo'],
      ejemplos: ['Un giro no cambia la orientación.', 'En un espejo, una mano derecha parece izquierda.', 'Una letra R reflejada tiene la orientación invertida.'] },
    { termino: 'voltear', def: 'Dar vuelta una figura como una carta: queda su imagen en un espejo, con la orientación invertida.',
      formas: ['voltear', 'volteada', 'volteado', 'voltearla', 'volteo'], simple: 'Dar vuelta una figura como una carta.', ver: ['orientación', 'reflejo'],
      ejemplos: ['Una carta volteada muestra su dorso.', 'Una ficha volteada es el reflejo de la original.', 'Ningún giro sobre la mesa voltea una ficha.'] },
    // Idea 4
    { termino: 'semejante', def: 'Se dice de una figura con la misma forma que otra y los mismos ángulos, aunque de distinto tamaño.',
      formas: ['semejante', 'semejantes'], simple: 'Con la misma forma, en otro tamaño.', ver: ['factor de escala', 'congruente'],
      ejemplos: ['Un mapa y su ampliación son semejantes.', 'Dos cuadrados cualesquiera son semejantes.', 'Un rectángulo estirado solo a lo ancho no es semejante al original.'] },
    { termino: 'factor de escala', simbolo: 'k', def: 'Número por el que se multiplican todos los largos al ampliar o reducir una figura.',
      formas: ['factor de escala', 'factor'], simple: 'Por cuánto se multiplica cada largo.', ver: ['semejante'],
      ejemplos: ['Con k = 2, un lado de 5 cm pasa a 10 cm.', 'Con k = 0,5, la copia sale a la mitad de largo.', 'Con k = 1, la copia es del mismo tamaño.'] },
    // Idea 5
    { termino: 'rodar sin resbalar', def: 'Rodar sin patinar: en cada vuelta, el centro avanza justo lo que mide el borde de la rueda.',
      formas: ['rodar sin resbalar', 'rueda sin resbalar', 'ruedan sin resbalar'], simple: 'Rodar sin patinar.', ver: ['perímetro'],
      ejemplos: ['Una rueda de bicicleta en el pavimento rueda sin resbalar.', 'Una rueda en el barro que gira en su sitio sí resbala.', 'Una rueda de 2 cm de radio avanza 4π cm por vuelta.'] },
    { termino: 'camino del centro', def: 'La línea que dibuja el centro de una moneda o rueda mientras rueda.',
      formas: ['camino del centro'], simple: 'Lo que dibuja el centro al rodar.', ver: ['rodar sin resbalar'],
      ejemplos: ['En un piso recto, el camino del centro es recto.', 'Alrededor de un disco, el camino del centro es una circunferencia.', 'El camino del centro va a distancia r del borde.'] },
    // Idea 6
    { termino: 'punto fijo', def: 'Punto que no se mueve durante un giro: todo lo demás gira a su alrededor.',
      formas: ['punto fijo', 'puntos fijos'], simple: 'El punto que se queda quieto.', ver: ['centro de giro'],
      ejemplos: ['La bisagra es el punto fijo de una puerta.', 'Un compás gira sobre su punto fijo.', 'Al tumbar una caja, su punto fijo es la esquina de apoyo.'] },
    { termino: 'arco', def: 'Pedazo de una circunferencia entre dos de sus puntos.',
      formas: ['arco', 'arcos'], simple: 'Un pedazo de circunferencia.', ver: ['sector'],
      ejemplos: ['La punta de un péndulo dibuja un arco.', 'Un arco de 180° es media circunferencia.', 'En 90°, un punto a 4 cm del centro recorre 2π cm.'] },
    { termino: 'barrer', def: 'Cubrir una región al moverse, como el limpiaparabrisas sobre el vidrio.',
      formas: ['barrer', 'barre', 'barren', 'barrida', 'barridas'], simple: 'Pasar por encima de una región al moverse.', ver: ['sector'],
      ejemplos: ['El limpiaparabrisas barre parte del vidrio.', 'Un segmento que gira barre un sector.', 'Lo que barre una figura incluye la figura al empezar y al terminar.'] },
    { termino: 'sector', def: 'Parte de un círculo limitada por dos radios y el arco entre ellos, como una tajada de torta.',
      formas: ['sector', 'sectores'], simple: 'Una tajada de círculo.', ver: ['radio'],
      ejemplos: ['Un cuarto de pizza es un sector de 90°.', 'Un sector de 180° es medio círculo.', 'Con radio 2 cm y 90°, el sector mide π cm².'] },
    { termino: 'diagonal', def: 'Segmento que une dos vértices opuestos de un rectángulo o de otro polígono.',
      formas: ['diagonal', 'diagonales'], simple: 'La línea de una esquina a la opuesta.',
      ejemplos: ['Un rectángulo de 6 cm por 8 cm tiene diagonal de 10 cm.', 'Las dos diagonales de un rectángulo miden lo mismo.', 'La diagonal es más larga que cualquier lado.'] },
    // Laboratorio e historia
    { termino: 'disección', def: 'Cortar una figura en piezas que se reacomodan para formar otra, con la misma área.',
      formas: ['disección'], simple: 'Cortar y reacomodar piezas.',
      ejemplos: ['Un tangram es una disección de un cuadrado.', 'Las piezas de una disección conservan su área.', 'Con una disección, un triángulo puede volverse un cuadrado.'] },
    { termino: 'doblez', def: 'Línea por donde se dobla un papel. Al abrirlo, lo cortado aparece reflejado a cada lado de esa línea.',
      formas: ['doblez', 'dobleces'], simple: 'La línea donde se dobla el papel.',
      ejemplos: ['Una hoja doblada por la mitad tiene un doblez.', 'Un corte junto al doblez sale doble al abrir.', 'Dos dobleces cruzados parten la hoja en cuatro.'] },
    { termino: 'equilátero', def: 'Triángulo que tiene sus tres lados iguales, y también sus tres ángulos.',
      formas: ['equilátero', 'equiláteros'], simple: 'Triángulo de lados iguales.',
      ejemplos: ['Un triángulo de lados 5, 5 y 5 cm es equilátero.', 'Cada ángulo de un equilátero mide 60°.', 'Un triángulo de lados 3, 4 y 5 no es equilátero.'] },
  ];

  // La lectura de la mesa del punto fijo escribía «1π» cuando el área es π (texto-crudo con calidad 2). La mesa no se
  // toca: se envuelve su lectura y solo se quita ese 1; ids, controles, dibujo, retos e invitaciones siguen iguales.
  const sinUnoPi = m => Object.assign({}, m, { lectura: v => m.lectura(v).map(x => (typeof x === 'string' ? x.replace(/(^|[^\d,])1π/g, '$1π') : x)) });

  return {
    unidad: 'razonamiento-matematico.transformaciones-de-figuras',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-movimientos.js', '/nucleo/kit/piezas/rm-plano.js', '/nucleo/transformaciones3d.js', '/nucleo/kit/piezas/rm-fichas-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-patio.js', '/contenido/escenas/razonamiento-matematico/transformaciones-de-figuras.js'],
    // Las letras de la unidad (docs/teoria.md §5): una magnitud por letra, siempre con el mismo color.
    letras: {
      x: 'la coordenada horizontal de un punto (su abscisa)',
      y: 'la coordenada vertical de un punto (su ordenada)',
      u: 'lo que avanza a la derecha una traslación',
      v: 'lo que avanza hacia arriba una traslación',
      O: 'el punto fijo: el origen, el chinche o la esquina de apoyo',
      C: 'el centro de un giro o de una simetría central',
      θ: 'el ángulo de giro, en grados',
      c: 'dónde está el espejo: la recta x = c o y = c',
      k: 'el factor de escala: por cuánto se multiplica cada largo',
      S: 'el área de una figura',
      P: 'el perímetro: el largo del borde',
      r: 'el radio de la moneda, o la distancia de un punto al punto fijo',
      R: 'el radio de un disco fijo',
      d: 'la diagonal de un rectángulo',
      n: 'la cantidad de vueltas',
      a: 'el ancho de un rectángulo',
      b: 'el alto de un rectángulo',
    },
    glosario: GLOSARIO,
    glosarioSin: ['eje', 'escala', 'horario', 'vuelta completa', 'vuelco', 'media vuelta', 'giro'],
    // Laboratorio: las fichas sobre la mesa (3D, cinco casos), dos movimientos seguidos, la moneda alrededor de discos de
    // varios tamaños y el segmento con el punto fijo que se corre. Sin cambios desde la versión 0.2.0.
    laboratorio: [LAB.mesaFichas, LAB.mesaDos, LAB.mesaDisco, sinUnoPi(LAB.mesaBarre)],
    historia: {
      texto: 'En 1905, Henry Dudeney mostró una disección articulada: cuatro piezas que forman un triángulo equilátero o un cuadrado. Cambiar la disposición conservaba el área. Eso no significa que todo movimiento conserve también el perímetro o la orientación: hay que mirar qué transformación se aplicó.',
      pregunta: '¿Qué se conserva cuando una figura se mueve?',
      fuente: { titulo: 'Henry Ernest Dudeney · MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Dudeney/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'fichas-sobre-la-mesa': ['mover-sin-deformar', 'girar-alrededor', 'reflejar-en-eje'],
      'dos-movimientos': ['girar-alrededor', 'reflejar-en-eje'],
      'moneda-y-disco': ['rodamiento'],
      'punto-fijo-movil': ['area-barrida'],
    },
    ideas: [mover, girar, reflejar, semejanza, rodar, barrida],
    // Para la prueba de la unidad: el motor y las cuentas de los ejemplos (no lo usa la app).
    _motor: { M, CUENTAS, azar, USADOS, caso1, caso2, caso3, caso4, caso5, caso6, casoAzar1, casoAzar2, casoAzar3, casoAzar4, casoAzar5, casoAzar6, ESC, BAND, TARJ, FOTO, CAJA, B6, META1, META2, META3, META4, giroJ2, compara, CAMINOS, piTxt },
  };
});
