/*
 * Generador: diagramas de flujo y operadores, una práctica por idea (unidad razonamiento-matematico.diagramas-de-flujo,
 * etapa 17; propuesta: docs/etapa17/propuesta-razonamiento-matematico.md). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['rm-flujo-ideas']) y en Node. Los tipos de examen (impresos, potencias,
 * dos contadores, descuentos) siguen en plantillas/rm-diagramas-flujo («Más mesas del tema»).
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   paso-a-paso            final { x0, ops } · mostrado { x0, ops, k (la caja «mostrar x» va después de k cajas) } ·
 *                          inicio { ops, R } (se pide el valor de inicio)
 *   condicion              rama { x0, c, A, B } · frontera { x0, c, A, B } (x0 es el número del rombo) ·
 *                          antes { x0, pre, c, A, B } (una caja antes del rombo cambia la rama)
 *   seguir-un-bucle        vueltas { x0, c, cuerpo } · final { x0, c, cuerpo } · cero { x0, c, cuerpo, post }
 *   contador-y-acumulador  contar { x0, c, cuerpo } · sumar { x0, c, cuerpo } · registros { x0, c, p, pide: 'S'|'C' }
 *   operadores             directo { r, m, n } · anidado { r, p, q, s, izq } · incognita { r, k, R }
 *   tabla-de-operacion     casilla { n, ka, s, a, b, c } · neutro { n, e } · inverso { n, e, a }
 * Una operación de caja es [tipo, k, c]: ['mas', k] x ← x + k (k < 0 resta) · ['por', k] x ← kx · ['entre', k] x ← x ÷ k ·
 * ['lin', k, c] x ← kx + c. Una condición es [signo, número] o ['par'].
 * Sin idea, el tipo sale de todos, por turno si la semilla termina en número (casos.json fija el tipo con opciones.tipo).
 *
 * Figura: el diagrama o la tabla, con su descripción completa en palabras (alt), que la prueba lee para recalcular.
 * Las semillas «papel-…» (herramientas/papel-generador.js) dan los diagramas escritos en pasos dentro del enunciado y sin
 * figura; las tablas se quedan con su figura y no van al papel.
 *
 * calc: resolver(_datos), la respuesta desde los datos (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/etapas-17-20/razonamiento-matematico.diagramas-de-flujo.md; DF-01 y DF-02 de segunda mano,
 * los demás hipótesis): DF-01 la asignación como igualdad fija (usar el valor del inicio) · DF-02 saltarse o reordenar
 * cajas · DF-05 recorrer las dos ramas o la otra · DF-06 la frontera, o preguntar con el valor de antes · DF-07 una
 * vuelta de más o de menos, o mostrar otro valor · DF-08 leer ∗ como suma o producto · DF-10 cambiar el orden de los
 * datos o fila por columna · DF-11 el 1 como neutro universal · DF-12 agrupar de otra manera · DF-13 resolver hacia
 * atrás sin deshacer bien · DF-14 (nuevo, hipótesis) responder el contador por el acumulador o al revés.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-flujo-ideas';
  const UNIDAD = 'razonamiento-matematico.diagramas-de-flujo';
  const FUENTE = 'docs/investigacion/etapas-17-20/razonamiento-matematico.diagramas-de-flujo.md';
  const SEGUNDA = new Set(['DF-01', 'DF-02']);
  const h = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: SEGUNDA.has(id) ? 'parcial' : 'hipotesis', fuente: FUENTE });
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const v = P.v, xml = P.xml;
  const num = x => P.formatear(x, entero(x) ? 0 : 2).replace('-', '−');
  const vueltasTxt = n => (n === 0 ? 'Ninguna vuelta' : n === 1 ? '1 vuelta' : `${n} vueltas`);
  const valoresTxt = n => (n === 1 ? '1 valor' : `${n} valores`);

  // ---------- Cajas y condiciones ----------
  const sg = k => (k < 0 ? '−' : '+');
  const OP = {
    mas: (k, _, w = 'x') => ({ t: `${w} ← ${w} ${sg(k)} ${Math.abs(k)}`, f: x => x + k, cu: x => `${num(x)} ${sg(k)} ${Math.abs(k)}` }),
    por: (k, _, w = 'x') => ({ t: `${w} ← ${k}${w}`, f: x => k * x, cu: x => `${k} × ${num(x)}` }),
    entre: (k, _, w = 'x') => ({ t: `${w} ← ${w} ÷ ${k}`, f: x => x / k, cu: x => `${num(x)} ÷ ${k}` }),
    lin: (k, c, w = 'x') => ({ t: `${w} ← ${k}${w} ${sg(c)} ${Math.abs(c)}`, f: x => k * x + c, cu: x => `${k} × ${num(x)} ${sg(c)} ${Math.abs(c)}` }),
  };
  const op = o => OP[o[0]](o[1], o[2]);
  // La operación que deshace a otra (para el tipo «inicio»).
  const INV = { mas: o => ['mas', -o[1]], por: o => ['entre', o[1]], entre: o => ['por', o[1]] };
  const CMP = { '<': (p, q) => p < q, '>': (p, q) => p > q, '≤': (p, q) => p <= q, '≥': (p, q) => p >= q };
  const PAL = { '<': 'menor que', '>': 'mayor que', '≤': 'menor o igual que', '≥': 'mayor o igual que' };
  const cumple = (c, x) => (c[0] === 'par' ? x % 2 === 0 : CMP[c[0]](x, c[1]));
  const condT = c => (c[0] === 'par' ? '¿x es par?' : `¿x ${c[0]} ${c[1]}?`);
  const frase = (c, x) => (c[0] === 'par' ? `${num(x)} ${x % 2 === 0 ? 'es par' : 'no es par'}` : `${num(x)} ${cumple(c, x) ? 'es' : 'no es'} ${PAL[c[0]]} ${c[1]}`);
  const aplicar = (ops, x) => ops.reduce((y, o) => op(o).f(y), x);

  // ---------- Diagramas: bloques, dibujo y descripción ----------
  // Bloque: { k: 'ini'|'pro'|'sal'|'dec'|'fin', t, sig (si no es el de abajo), si, no, lado ('izq' para un salto a la izquierda) }.
  const ini = t => ({ k: 'ini', t });
  const pro = t => ({ k: 'pro', t });
  const fin = () => ({ k: 'fin', t: 'Fin' });
  function secuencia(cab, ops, mostrarTras) {
    const b = [ini(cab)];
    ops.forEach((o, i) => { b.push(pro(op(o).t)); if (mostrarTras === i + 1) b.push({ k: 'sal', t: 'mostrar x' }); });
    if (mostrarTras === 0) b.splice(1, 0, { k: 'sal', t: 'mostrar x' });
    b.push(fin()); return b;
  }
  // Inicio, cajas previas, rombo (sí → A, no → B) y Fin.
  function siNo(x0, pre, c, A, B) {
    const b = [ini(`Inicio: x = ${x0}`)]; pre.forEach(o => b.push(pro(op(o).t)));
    const d = b.length; b.push({ k: 'dec', t: condT(c), si: d + 1, no: d + 1 + A.length });
    A.forEach(o => b.push(pro(op(o).t))); b[b.length - 1].sig = d + 1 + A.length + B.length; b[b.length - 1].lado = 'izq';
    B.forEach(o => b.push(pro(op(o).t))); b.push(fin()); return b;
  }
  // Cajas de inicio, un bucle «mientras» (sí → cuerpo, que vuelve al rombo; no → después) y Fin.
  function bucle(cabeza, c, cuerpo, despues = []) {
    const b = cabeza.slice(), d = b.length;
    b.push({ k: 'dec', t: condT(c), si: d + 1, no: d + 1 + cuerpo.length });
    cuerpo.forEach(t => b.push(t.k ? t : pro(t))); b[b.length - 1].sig = d;
    despues.forEach(t => b.push(t.k ? t : pro(t))); b.push(fin()); return b;
  }
  const sigDe = (b, i) => (b[i].sig !== undefined ? b[i].sig : i + 1);
  // La descripción en pasos (alt de la figura y enunciado del papel). La prueba la lee para recalcular.
  function describir(b) {
    return b.map((x, i) => {
      const n = `Paso ${i + 1}: `;
      if (x.k === 'dec') return `${n}${x.t} Si sí, va al paso ${x.si + 1}; si no, al paso ${x.no + 1}.`;
      if (x.k === 'fin') return `${n}Fin.`;
      const s = sigDe(b, i);
      return `${n}${x.t}${s !== i + 1 ? `; después va al paso ${s + 1}` : ''}.`;
    }).join(' ');
  }
  const CX = 160, GAP = 22, AN = 320;
  const flecha = (x, y, dir) => {
    const d = { abajo: [[-5, -8], [5, -8]], arriba: [[-5, 8], [5, 8]], der: [[-8, -5], [-8, 5]], izq: [[8, -5], [8, 5]] }[dir];
    return `<polygon points="${x},${y} ${x + d[0][0]},${y + d[0][1]} ${x + d[1][0]},${y + d[1][1]}" style="fill:currentColor"/>`;
  };
  function dibujar(b) {
    const geo = []; let y = 6;
    for (const x of b) {
      const alto = x.k === 'dec' ? 50 : 30, ancho = x.k === 'dec' ? 190 : x.k === 'ini' || x.k === 'fin' ? 150 : 170;
      geo.push({ top: y, bot: y + alto, cy: y + alto / 2, ancho }); y += alto + GAP;
    }
    const H = y - GAP + 6, out = [], est = 'style="fill:var(--card);stroke:currentColor;stroke-width:1.5"', linea = 'style="fill:none;stroke:currentColor;stroke-width:1.5"';
    b.forEach((x, i) => {
      const g = geo[i], x0 = CX - g.ancho / 2, x1 = CX + g.ancho / 2;
      if (x.k === 'ini' || x.k === 'fin') out.push(`<rect x="${x0}" y="${g.top}" width="${g.ancho}" height="30" rx="15" ${est}/>`);
      else if (x.k === 'pro') out.push(`<rect x="${x0}" y="${g.top}" width="${g.ancho}" height="30" ${est}/>`);
      else if (x.k === 'sal') out.push(`<polygon points="${x0 + 10},${g.top} ${x1},${g.top} ${x1 - 10},${g.bot} ${x0},${g.bot}" ${est}/>`);
      else out.push(`<polygon points="${CX},${g.top} ${x1},${g.cy} ${CX},${g.bot} ${x0},${g.cy}" ${est}/>`);
      out.push(`<text x="${CX}" y="${g.cy + 5}" text-anchor="middle" font-size="14" style="fill:currentColor">${xml(x.t)}</text>`);
    });
    // Flechas: hacia el bloque de abajo, por el centro; las demás, por un riel (izquierda: las que suben y los saltos
    // marcados; derecha: «no» y los saltos hacia abajo). Cada riel se une a la línea del centro un poco arriba del bloque
    // de destino, y la punta de flecha va solo en la entrada del bloque.
    const entra = new Set();
    b.forEach((x, i) => {
      const salidas = x.k === 'dec' ? [['sí', x.si], ['no', x.no]] : x.k === 'fin' ? [] : [[null, sigDe(b, i)]];
      for (const [et, j] of salidas) {
        const g = geo[i], t = geo[j];
        if (j === i + 1) {
          out.push(`<line x1="${CX}" y1="${g.bot}" x2="${CX}" y2="${t.top - 1}" ${linea}/>`, flecha(CX, t.top, 'abajo'));
          if (et) out.push(`<text x="${CX + 7}" y="${g.bot + 14}" font-size="12" font-weight="bold" style="fill:currentColor">${et}</text>`);
          continue;
        }
        const izq = j < i || x.lado === 'izq', lx = izq ? 16 : AN - 16, sx = izq ? CX - g.ancho / 2 : CX + g.ancho / 2, ye = t.top - 10;
        out.push(`<polyline points="${sx},${g.cy} ${lx},${g.cy} ${lx},${ye} ${CX},${ye}" ${linea}/>`);
        if (j < i) out.push(flecha(lx, (g.cy + ye) / 2 - 4, 'arriba'));
        if (et) out.push(`<text x="${sx + 4}" y="${g.cy - 6}" font-size="12" font-weight="bold" style="fill:currentColor">${et}</text>`);
        entra.add(j);
      }
    });
    for (const j of entra) if (j > 0 && !(b[j - 1].k !== 'fin' && sigDe(b, j - 1) === j && b[j - 1].k !== 'dec') && !(b[j - 1].k === 'dec' && (b[j - 1].si === j || b[j - 1].no === j))) {
      const t = geo[j]; out.push(`<line x1="${CX}" y1="${t.top - 10}" x2="${CX}" y2="${t.top - 8}" ${linea}/>`, flecha(CX, t.top, 'abajo'));
    }
    return { svg: `<svg viewBox="0 0 ${AN} ${H}" width="${AN}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">${out.join('')}</svg>`, alt: `Diagrama de flujo. ${describir(b)}` };
  }

  // ---------- Tablas de operación ----------
  function dibujarTabla(n, celda, sim = '∗') {
    const L = 34, W = (n + 1) * L + 2, out = [], est = 'stroke:currentColor;stroke-width:1.2';
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const x = 1 + j * L, y = 1 + i * L, cab = i === 0 || j === 0;
      out.push(`<rect x="${x}" y="${y}" width="${L}" height="${L}" style="fill:${cab ? 'var(--c-papel, var(--card))' : 'var(--card)'};${est}"/>`);
      const t = i === 0 && j === 0 ? sim : i === 0 ? j : j === 0 ? i : celda(i, j);
      const color = i === 0 && j > 0 ? 'var(--c-i)' : j === 0 && i > 0 ? 'var(--c-o)' : 'currentColor';
      out.push(`<text x="${x + L / 2}" y="${y + L / 2 + 5}" text-anchor="middle" font-size="15"${cab ? ' font-weight="bold"' : ''} style="fill:${color}">${t}</text>`);
    }
    const filas = Array.from({ length: n }, (_, i) => `Fila ${i + 1}: ${Array.from({ length: n }, (_, j) => celda(i + 1, j + 1)).join(', ')}.`).join(' ');
    return { svg: `<svg viewBox="0 0 ${W} ${W}" width="${W}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">${out.join('')}</svg>`,
      alt: `Tabla de la operación ${sim} con los elementos ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}: el primer dato elige la fila y el segundo, la columna. ${filas}` };
  }
  // Tabla que no conmuta: a ∗ b = ((ka·(a − 1) + (b − 1) + s) mod n) + 1. Tabla con neutro e: a ∗ b = ((a + b − 2e) mod n) + 1... con e.
  const celdaNC = (n, ka, s) => (a, b) => ((ka * (a - 1) + (b - 1) + s) % n) + 1;
  const celdaG = (n, e) => (a, b) => ((((a - 1) + (b - 1) - (e - 1)) % n) + n) % n + 1;

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    flecha: '«←» se lee «recibe»: x ← 2x cambia el valor de x por su doble.',
    mostrar: '«mostrar x» escribe el valor de x en ese momento y no lo cambia.',
    rombo: 'Del rombo salen dos flechas, «sí» y «no»; se sigue una sola.',
    vuelta: 'Una vuelta: pasar una vez por las cajas que el rombo repite.',
    regs: 'C ← C + 1 suma 1 a C; S ← S + x suma a S el valor de x.',
    op: 'En a ∗ b, a es el primer dato y b, el segundo.',
    tabla: 'En a ∗ b, el primer dato elige la fila y el segundo, la columna.',
    neutro: 'Neutro e: e ∗ a = a y a ∗ e = a, para todo a.',
    inverso: 'Inverso de a: el elemento que, operado con a por cualquier lado, da el neutro.',
  };
  const DATOS = {
    final: [D.flecha], mostrado: [D.flecha, D.mostrar], inicio: [D.flecha],
    rama: [D.flecha, D.rombo], frontera: [D.flecha, D.rombo], antes: [D.flecha, D.rombo],
    vueltas: [D.flecha, D.vuelta], 'final-bucle': [D.flecha, D.vuelta], cero: [D.flecha, D.vuelta],
    contar: [D.mostrar, D.vuelta], sumar: [D.mostrar, D.vuelta], registros: [D.regs, D.vuelta],
    directo: [D.op], anidado: [D.op], incognita: [D.op],
    casilla: [D.tabla], neutro: [D.tabla, D.neutro], inverso: [D.tabla, D.neutro, D.inverso],
  };
  const COLOR = { r: { nombre: 'lo que se busca', color: 'f' } };
  let PAPEL = false;   // semilla «papel-…»: el diagrama va escrito en el enunciado
  // Fuga de forma (auditoría, 10 dic): los errores de un tipo suelen caer casi todos a un lado de la correcta, y la
  // correcta quedaba casi siempre en el mismo puesto al ordenar las alternativas («la segunda mayor», «la menor»). Aquí se
  // elige cuántos distractores van por debajo de la correcta, al azar entre lo posible, y se arman 3 o 4. Usa su propio
  // azar, sembrado con los datos del problema, para no mover los problemas que ya salían (casos.json).
  function equilibrar(datos, correcta, errores, texto) {
    const rng = Azar.crear(ID + '|equilibrar|' + JSON.stringify(datos));
    const vistos = new Set([texto(correcta)]), abajo = [], arriba = [];
    for (const e of errores) {
      if (!e || !Number.isFinite(e.valor) || e.valor <= 0 || !entero(e.valor)) continue;
      const t = texto(e.valor);
      if (vistos.has(t)) continue;
      vistos.add(t); (e.valor < correcta ? abajo : arriba).push(e);
    }
    const hay = abajo.length + arriba.length, m = hay > 3 ? rng.entero(3, 4) : hay;
    const k = rng.entero(Math.max(0, m - arriba.length), Math.min(abajo.length, m));
    return rng.barajar(abajo).slice(0, k).concat(rng.barajar(arriba).slice(0, m - k));
  }
  function cerrar(rng, o) {
    const texto = o.texto || num;
    const alternativas = P.armar({ correcta: o.correcta, errores: equilibrar(o.datos, o.correcta, o.errores, texto), rng, texto, total: 5 });
    const p = {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: DATOS[o.datos.tipo].slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('r', texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: '' }, _datos: o.datos,
    };
    if (o.bloques) {
      const f = dibujar(o.bloques);
      if (PAPEL) p.enunciado = [`Un diagrama de flujo tiene estos pasos. ${describir(o.bloques)}`].concat(o.enunciado.slice(1));
      else p.figura = f;
    } else if (o.figura) p.figura = o.figura;
    return p;
  }
  const SIGUE = 'Sigue el diagrama desde Inicio.';
  // A veces se deja fuera un distractor que siempre cae a un lado de la correcta: así la correcta no queda siempre en el
  // medio de las alternativas (una fuga de forma).
  const aVeces = (rng, e) => (rng.entero(0, 1) ? e : null);

  // ---------- Idea 1: paso a paso ----------
  const OPS1 = rng => {
    const t = rng.elegir(['mas', 'mas', 'por', 'entre', 'lin']);
    if (t === 'mas') return ['mas', rng.elegir([-7, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 9])];
    if (t === 'por') return ['por', rng.elegir([2, 3, 4, 5])];
    if (t === 'entre') return ['entre', rng.elegir([2, 3, 4])];
    return ['lin', rng.elegir([2, 3]), rng.elegir([-3, -1, 1, 2, 5])];
  };
  const pegadas = ops => ops.some((o, i) => i && o[0] === 'mas' && ops[i - 1][0] === 'mas');
  const limpio = (ops, x0) => { let x = x0; for (const o of ops) { x = op(o).f(x); if (!entero(x) || x <= 0 || x > 400) return false; } return true; };
  const traza = (ops, x0) => { const r = []; let x = x0; for (const o of ops) { const y = op(o).f(x); r.push([`${op(o).t}: `, `${op(o).cu(x)} = ${num(y)}.`]); x = y; } return r.map(([a, b]) => [a + b]); };
  function tFinal(rng) {
    const n = rng.elegir([2, 3, 3]), ops = Array.from({ length: n }, () => OPS1(rng)), x0 = rng.entero(2, 15);
    if (!limpio(ops, x0) || new Set(ops.map(o => o[0])).size < 2 || pegadas(ops)) return null;
    const R = aplicar(ops, x0), u = ops.length - 1;
    const alReves = ops.slice(0, u - 1).concat([ops[u], ops[u - 1]]);
    const viejo = op(ops[u]).f(x0);
    return cerrar(rng, { datos: { tipo: 'final', x0, ops }, correcta: R,
      errores: [h('DF-02', limpio(alReves, x0) ? aplicar(alReves, x0) : NaN, 'Hiciste las dos últimas cajas en el orden contrario; el diagrama se sigue de arriba abajo.'),
        h('DF-02', aplicar(ops.slice(0, u), x0), 'Te detuviste antes de la última caja: ese es el valor que entra a ella, no el que sale.'),
        h('DF-01', viejo, `La última caja la hiciste con el valor del inicio, ${x0}; cada caja usa el valor que dejó la anterior.`),
        h('DF-02', aplicar(ops.slice(1), x0), 'Te saltaste la primera caja.')],
      bloques: secuencia(`Inicio: x = ${x0}`, ops),
      enunciado: [SIGUE], pregunta: ['¿Qué valor tiene x al final?'],
      solucion: [[`Se empieza con x = ${x0}.`]].concat(traza(ops, x0)) });
  }
  function tMostrado(rng) {
    const n = rng.elegir([2, 3]), ops = Array.from({ length: n }, () => OPS1(rng)), x0 = rng.entero(2, 15), k = rng.entero(1, n - 1);
    if (!limpio(ops, x0) || pegadas(ops)) return null;
    const M = aplicar(ops.slice(0, k), x0), R = aplicar(ops, x0);
    return cerrar(rng, { datos: { tipo: 'mostrado', x0, ops, k }, correcta: M,
      errores: [h('DF-07', R, 'Ese es el valor de x al final; la caja «mostrar x» escribe el valor que x tiene cuando se llega a ella.'),
        h('DF-07', k > 1 ? aplicar(ops.slice(0, k - 1), x0) : x0, 'Mostraste el valor de antes de la caja que está justo encima de «mostrar x».'),
        h('DF-07', aplicar(ops.slice(0, k + 1), x0), 'Mostraste el valor después de la caja que está debajo de «mostrar x».'),
        h('DF-02', x0, 'Ese es el valor del inicio: las cajas de arriba ya lo cambiaron.')],
      bloques: secuencia(`Inicio: x = ${x0}`, ops, k),
      enunciado: [SIGUE], pregunta: ['¿Qué valor se muestra?'],
      solucion: [[`Se empieza con x = ${x0}.`]].concat(traza(ops.slice(0, k), x0), [[`La caja «mostrar x» escribe ${num(M)}.`]]) });
  }
  function tInicio(rng) {
    const ops = Array.from({ length: 3 }, () => OPS1(rng).slice()).map(o => (o[0] === 'lin' ? ['por', o[1]] : o)), x0 = rng.entero(2, 15);
    if (!limpio(ops, x0) || new Set(ops.map(o => o[0])).size < 2 || pegadas(ops)) return null;
    const R = aplicar(ops, x0), inv = ops.slice().reverse().map(o => INV[o[0]](o));
    const directo = aplicar(ops, R), sinOrden = ops.map(o => INV[o[0]](o));
    return cerrar(rng, { datos: { tipo: 'inicio', ops, R }, correcta: x0,
      errores: [h('DF-13', limpio(ops, R) ? directo : NaN, `Hiciste las cajas con ${num(R)}; ese número es el final, así que hay que deshacer las cajas desde abajo.`),
        h('DF-13', limpio(sinOrden, R) ? aplicar(sinOrden, R) : NaN, 'Deshiciste las cajas de arriba abajo; se deshacen desde la última.'),
        h('DF-13', limpio(ops.slice().reverse(), R) ? aplicar(ops.slice().reverse(), R) : NaN, 'Fuiste desde abajo, pero repetiste cada operación en vez de deshacerla.'),
        h('DF-02', limpio(inv.slice(0, 2), R) ? aplicar(inv.slice(0, 2), R) : NaN, 'Deshiciste solo dos de las tres cajas.')],
      bloques: secuencia('Inicio: x = ?', ops),
      enunciado: [SIGUE], pregunta: [`Al final, x vale ${num(R)}. ¿Con qué valor empezó x?`],
      solucion: [[`Se deshace desde la última caja, con la operación contraria, empezando en ${num(R)}.`]].concat(traza(inv, R), [[`Comprobación: con x = ${x0}, las cajas dan ${num(R)}.`]]) });
  }

  // ---------- Idea 2: la condición ----------
  const OPS2 = rng => rng.elegir([['mas', rng.elegir([-9, -6, -5, -4, -3, 2, 3, 4, 5, 6, 8, 10])], ['por', rng.elegir([2, 3])], ['entre', 2], ['lin', 3, 1]]);
  function ramaComun(rng, tipo) {
    const signo = rng.elegir(['<', '>', '≤', '≥']), L = rng.entero(5, 14);
    let x0;
    if (tipo === 'frontera') x0 = L;
    else { x0 = rng.entero(2, 20); if (Math.abs(x0 - L) < 2) return null; }
    const c = [signo, L], A = [OPS2(rng)], B = [OPS2(rng)];
    if (A[0][0] === B[0][0] && A[0][1] === B[0][1]) return null;
    const va = cumple(c, x0), R = aplicar(va ? A : B, x0), otra = aplicar(va ? B : A, x0);
    if (![R, otra].every(entero) || R <= 0) return null;
    const ambas = aplicar(A.concat(B), x0);
    return cerrar(rng, { datos: { tipo, x0, c, A, B }, correcta: R,
      errores: [h(tipo === 'frontera' ? 'DF-06' : 'DF-05', otra, tipo === 'frontera' ? `Con x = ${x0}, «${condT(c).slice(1, -1)}» ${va ? 'sí se cumple' : 'no se cumple'}: ${signo === '<' || signo === '>' ? 'el signo no incluye la igualdad' : 'el signo incluye la igualdad'}.` : `Seguiste la otra flecha: ${frase(c, x0)}.`),
        h('DF-05', entero(ambas) ? ambas : NaN, 'Hiciste las cajas de las dos ramas; de un rombo se sigue una sola flecha.'),
        h('DF-02', x0, 'Ese es el valor del inicio: la rama elegida lo cambia.'),
      ],
      bloques: siNo(x0, [], c, A, B),
      enunciado: [SIGUE], pregunta: ['¿Qué valor tiene x al final?'],
      solucion: [[`Con x = ${x0}, el rombo pregunta ${condT(c)}: ${frase(c, x0)}, así que sale por «${va ? 'sí' : 'no'}».`], [`${op((va ? A : B)[0]).t}: ${op((va ? A : B)[0]).cu(x0)} = ${num(R)}.`]] });
  }
  function tAntes(rng) {
    const L = rng.entero(6, 16), signo = rng.elegir(['<', '>', '≥', '≤']), pre = [rng.elegir([['mas', rng.elegir([3, 4, 5, 6, 7])], ['por', 2], ['mas', -rng.elegir([3, 4, 5])]])];
    const x0 = rng.entero(2, 18), x1 = aplicar(pre, x0), c = [signo, L];
    if (cumple(c, x0) === cumple(c, x1) || x1 === L || x0 === L || x1 <= 0) return null;
    const A = [OPS2(rng)], B = [OPS2(rng)];
    const va = cumple(c, x1), R = aplicar(va ? A : B, x1), conViejo = aplicar(va ? B : A, x1), sinPre = aplicar(cumple(c, x0) ? A : B, x0);
    if (![R, conViejo, sinPre].every(entero) || R <= 0 || A[0][0] === B[0][0]) return null;
    return cerrar(rng, { datos: { tipo: 'antes', x0, pre, c, A, B }, correcta: R,
      errores: [h('DF-06', conViejo, `Preguntaste con el valor del inicio, ${x0}; cuando se llega al rombo, x ya vale ${num(x1)}.`),
        h('DF-02', sinPre, 'Te saltaste la primera caja: la rama y la cuenta usan el valor que ella deja.'),
        h('DF-02', x1, 'Te detuviste en el rombo: falta la caja de la rama.'),
        h('DF-05', entero(aplicar(A.concat(B), x1)) ? aplicar(A.concat(B), x1) : NaN, 'Hiciste las cajas de las dos ramas; se sigue una sola flecha.')],
      bloques: siNo(x0, pre, c, A, B),
      enunciado: [SIGUE], pregunta: ['¿Qué valor tiene x al final?'],
      solucion: [[`${op(pre[0]).t}: ${op(pre[0]).cu(x0)} = ${num(x1)}.`], [`El rombo pregunta con ${num(x1)}: ${frase(c, x1)}, así que sale por «${va ? 'sí' : 'no'}».`], [`${op((va ? A : B)[0]).t}: ${op((va ? A : B)[0]).cu(x1)} = ${num(R)}.`]] });
  }

  // ---------- Idea 3: el bucle ----------
  // Corre «mientras c: cuerpo» desde x0; da los valores de x al empezar cada vuelta, el final y las vueltas.
  function mientras(x0, c, cuerpo, tope = 60) {
    let x = x0, n = 0; const antes = [];
    while (cumple(c, x)) { antes.push(x); x = aplicar(cuerpo, x); n++; if (n > tope || !entero(x)) return null; }
    return { x, n, antes };
  }
  function cuerpoBucle(rng, sube) {
    return sube ? rng.elegir([['mas', rng.entero(2, 9)], ['por', 2], ['por', 3], ['lin', 2, 1]]) : rng.elegir([['mas', -rng.entero(2, 9)], ['entre', 2]]);
  }
  function tVueltas(rng, final) {
    const sube = rng.entero(0, 3) > 0, cu = [cuerpoBucle(rng, sube)];
    const x0 = sube ? rng.entero(1, 12) : rng.entero(30, 90), L = sube ? rng.entero(20, 80) : rng.entero(3, 20);
    const c = [sube ? rng.elegir(['<', '≤']) : rng.elegir(['>', '≥']), L], r = mientras(x0, c, cu);
    if (!r || r.n < 3 || r.n > 9) return null;
    const ini = [ini0(x0)];
    const pasos = [[`Vuelta por vuelta, x vale ${r.antes.map(num).join(', ')} al llegar al rombo, y el rombo dice sí.`], [`Con x = ${num(r.x)}: ${frase(c, r.x)}; se sale por «no».`]];
    if (!final) return cerrar(rng, { datos: { tipo: 'vueltas', x0, c, cuerpo: cu }, correcta: r.n, texto: vueltasTxt,
      errores: [h('DF-07', r.n + 1, `Contaste también la pregunta en la que el rombo dice no (con ${num(r.x)}): ahí ya no se da vuelta.`),
        aVeces(rng, h('DF-07', r.n - 1, `Dejaste de contar la última vuelta, la que empieza con x = ${num(r.antes[r.n - 1])}.`)),
        h('DF-06', mientras(x0, [{ '<': '≤', '≤': '<', '>': '≥', '≥': '>' }[c[0]], L], cu) ? mientras(x0, [{ '<': '≤', '≤': '<', '>': '≥', '≥': '>' }[c[0]], L], cu).n : NaN, `Leíste «${c[0]}» como «${{ '<': '≤', '≤': '<', '>': '≥', '≥': '>' }[c[0]]}»: la igualdad cambia la última pregunta.`),
        aVeces(rng, h('DF-07', r.n + 2, 'Contaste dos vueltas de más.')),
        h('DF-14', r.x, `${num(r.x)} es el valor de x al salir, no la cantidad de vueltas.`)],
      bloques: bucle(ini, c, [op(cu[0]).t]),
      enunciado: [SIGUE], pregunta: ['¿Cuántas vueltas da el bucle?'], solucion: pasos.concat([[`Se contaron ${r.n} vueltas.`]]) });
    const unaMenos = r.antes[r.n - 1];
    return cerrar(rng, { datos: { tipo: 'final-bucle', x0, c, cuerpo: cu }, correcta: r.x,
      errores: [h('DF-07', unaMenos, `${num(unaMenos)} es el valor al empezar la última vuelta; el cuerpo todavía lo cambia.`),
        aVeces(rng, h('DF-07', aplicar(cu, r.x), 'Diste una vuelta de más: con ese valor el rombo ya dice no.')),
        h('DF-06', L, `${L} es el número del rombo, no el valor de x.`),
        h('DF-02', x0, 'Ese es el valor del inicio: el bucle lo cambia.')],
      bloques: bucle(ini, c, [op(cu[0]).t]),
      enunciado: [SIGUE], pregunta: ['¿Qué valor tiene x al final?'], solucion: pasos });
  }
  const ini0 = x0 => ini(`Inicio: x = ${x0}`);
  function tCero(rng) {
    const sube = rng.entero(0, 1) === 1, cu = [cuerpoBucle(rng, sube)], L = rng.entero(10, 40);
    const c = [sube ? rng.elegir(['<', '≤']) : rng.elegir(['>', '≥']), L];
    const x0 = sube ? L + rng.entero(1, 12) : L - rng.entero(1, 8), post = [rng.elegir([['mas', rng.entero(2, 9)], ['mas', -rng.entero(2, 6)], ['por', 2]])];
    if (cumple(c, x0) || x0 <= 0) return null;
    const R = aplicar(post, x0), una = aplicar(post, aplicar(cu, x0));
    return cerrar(rng, { datos: { tipo: 'cero', x0, c, cuerpo: cu, post }, correcta: R,
      errores: [aVeces(rng, h('DF-07', una, 'Diste una vuelta antes de preguntar; el rombo va primero y aquí dice no desde el inicio.')),
        h('DF-02', x0, 'Te faltó la caja que está después del bucle.'),
        aVeces(rng, h('DF-07', aplicar(cu, x0), 'Diste una vuelta y te saltaste la caja de después del bucle.')),
        h('DF-06', aplicar(post, L), `Usaste ${L}, el número del rombo, en vez del valor de x.`),
        h('DF-06', L, `${L} es el número del rombo, no el valor de x.`),
        h('DF-02', aplicar(cu, aplicar(post, x0)), 'Hiciste primero la caja de después del bucle y luego una vuelta; el rombo va primero y aquí dice no.')],
      bloques: bucle([ini0(x0)], c, [op(cu[0]).t], [op(post[0]).t]),
      enunciado: [SIGUE], pregunta: ['¿Qué valor tiene x al final?'],
      solucion: [[`En la primera pregunta, ${frase(c, x0)}: se sale por «no» y el bucle no da ninguna vuelta.`], [`${op(post[0]).t}: ${op(post[0]).cu(x0)} = ${num(R)}.`]] });
  }

  // ---------- Idea 4: contador y acumulador ----------
  function tMostrar(rng, pide) {
    const cu = [rng.elegir([['mas', rng.entero(2, 9)], ['por', 2], ['por', 3]])], x0 = rng.entero(1, 10), L = rng.entero(20, 70);
    const c = [rng.elegir(['<', '≤']), L], r = mientras(x0, c, cu);
    if (!r || r.n < 3 || r.n > 7) return null;
    const S = r.antes.reduce((s, x) => s + x, 0), b = bucle([ini0(x0)], c, [{ k: 'sal', t: 'mostrar x' }, op(cu[0]).t]);
    const pasos = [[`Se muestran ${r.antes.map(num).join(', ')}; con x = ${num(r.x)}, ${frase(c, r.x)} y se sale.`]];
    if (pide === 'contar') return cerrar(rng, { datos: { tipo: 'contar', x0, c, cuerpo: cu }, correcta: r.n, texto: valoresTxt,
      errores: [h('DF-14', S, `${num(S)} es la suma de los valores mostrados; se pide cuántos son.`),
        h('DF-07', r.n + 1, `Contaste también ${num(r.x)}, que no se muestra: el rombo dice no antes.`),
        aVeces(rng, h('DF-07', r.n - 1, `No contaste el primer valor, ${x0}: se muestra antes del primer cambio.`)),
        h('DF-07', r.x, `${num(r.x)} es el valor de x al salir, no la cantidad de valores mostrados.`)],
      bloques: b, enunciado: [SIGUE], pregunta: ['¿Cuántos valores se muestran?'], solucion: pasos.concat([[`Son ${r.n} valores.`]]) });
    return cerrar(rng, { datos: { tipo: 'sumar', x0, c, cuerpo: cu }, correcta: S,
      errores: [h('DF-14', r.n, `${r.n} es la cantidad de valores mostrados; se pide su suma.`),
        aVeces(rng, h('DF-07', S + r.x, `Sumaste también ${num(r.x)}, que no se muestra.`)),
        h('DF-07', S - x0, `Dejaste fuera el primer valor, ${x0}.`),
        h('DF-07', r.antes[r.n - 1], 'Ese es solo el último valor mostrado.'),
        h('DF-02', S - x0 + r.x, `Sumaste los valores después de la caja que cambia x; «mostrar x» va antes y escribe ${x0} en la primera vuelta.`)],
      bloques: b, enunciado: [SIGUE], pregunta: ['¿Cuánto suman los valores que se muestran?'], solucion: pasos.concat([[`${r.antes.map(num).join(' + ')} = ${num(S)}.`]]) });
  }
  function tRegistros(rng) {
    const pide = rng.elegir(['S', 'C']), x0 = rng.entero(1, 6), p = rng.entero(2, 5), L = rng.entero(12, 30), c = [rng.elegir(['<', '≤']), L];
    const r = mientras(x0, c, [['mas', p]]);
    if (!r || r.n < 3 || r.n > 7) return null;
    const S = r.antes.reduce((s, x) => s + x, 0), C = r.n, R = pide === 'S' ? S : C;
    const b = bucle([ini('Inicio'), pro(`x ← ${x0}, C ← 0, S ← 0`)], c, [pro('S ← S + x, C ← C + 1'), pro(`x ← x + ${p}`)]);
    const err = pide === 'S'
      ? [h('DF-14', C, `${C} es lo que vale C, el contador; se pide S.`), aVeces(rng, h('DF-07', S + r.x, `Sumaste también ${num(r.x)}: con ese valor el rombo dice no.`)), h('DF-07', S - r.antes[r.n - 1], 'Te faltó la última vuelta.'), h('DF-07', S - x0, `Te faltó el primer valor, ${x0}.`)]
      : [h('DF-14', S, `${num(S)} es lo que vale S, el acumulador; se pide C.`), h('DF-07', C + 1, 'Contaste una vuelta de más.'), h('DF-07', C - 1, 'Te faltó contar una vuelta.'), h('DF-07', r.x, `${num(r.x)} es el valor de x al salir.`)];
    return cerrar(rng, { datos: { tipo: 'registros', x0, c, p, pide }, correcta: R, errores: err, bloques: b,
      enunciado: [SIGUE], pregunta: [`¿Cuánto vale ${pide} al final?`],
      solucion: [[`En las vueltas, x vale ${r.antes.map(num).join(', ')}; con ${num(r.x)}, ${frase(c, r.x)} y se sale.`], pide === 'S' ? [`S = ${r.antes.map(num).join(' + ')} = ${num(S)}.`] : [`C suma 1 en cada vuelta: ${C} vueltas.`]] });
  }

  // ---------- Idea 5: operadores ----------
  const REGLAS = {
    '2a+b': { t: 'a ∗ b = 2a + b', f: (a, b) => 2 * a + b, cu: (a, b) => `2 × ${a} + ${b}`, a: (k, R) => (R - k) / 2 },
    '3a-b': { t: 'a ∗ b = 3a − b', f: (a, b) => 3 * a - b, cu: (a, b) => `3 × ${a} − ${b}`, a: (k, R) => (R + k) / 3 },
    'a+2b': { t: 'a ∗ b = a + 2b', f: (a, b) => a + 2 * b, cu: (a, b) => `${a} + 2 × ${b}`, a: (k, R) => R - 2 * k },
    'ab+a': { t: 'a ∗ b = ab + a', f: (a, b) => a * b + a, cu: (a, b) => `${a} × ${b} + ${a}`, a: (k, R) => R / (k + 1) },
    'a2-b': { t: 'a ∗ b = a² − b', f: (a, b) => a * a - b, cu: (a, b) => `${a}² − ${b}`, a: null },
    'ab-b': { t: 'a ∗ b = ab − b', f: (a, b) => a * b - b, cu: (a, b) => `${a} × ${b} − ${b}`, a: (k, R) => R / k + 1 },
    'a+b+ab': { t: 'a ∗ b = a + b + ab', f: (a, b) => a + b + a * b, cu: (a, b) => `${a} + ${b} + ${a} × ${b}`, a: (k, R) => (R - k) / (k + 1) },
  };
  const NOCONM = ['2a+b', '3a-b', 'a+2b', 'ab+a', 'a2-b', 'ab-b'];
  function tDirecto(rng) {
    const r = rng.elegir(NOCONM), R = REGLAS[r], m = rng.entero(2, 9), n = rng.entero(1, 9);
    if (m === n || R.f(m, n) <= 0) return null;
    return cerrar(rng, { datos: { tipo: 'directo', r, m, n }, correcta: R.f(m, n),
      errores: [h('DF-10', R.f(n, m), `Pusiste ${n} en el lugar de a y ${m} en el de b; en ${m} ∗ ${n}, a = ${m}.`),
        h('DF-08', m + n, 'Leíste ∗ como una suma; ∗ hace lo que dice su definición.'),
        h('DF-08', m * n, 'Leíste ∗ como una multiplicación; ∗ hace lo que dice su definición.'),
        h('DF-08', /-b$/.test(r) ? R.f(m, n) + 2 * n : NaN, 'Sumaste b en vez de restarlo.')],
      enunciado: [`Se define la operación ${R.t}.`], pregunta: [`¿Cuánto vale ${m} ∗ ${n}?`],
      solucion: [[`En ${m} ∗ ${n}, a = ${m} y b = ${n}.`], [`${R.cu(m, n)} = ${num(R.f(m, n))}.`]] });
  }
  function tAnidado(rng) {
    const r = rng.elegir(NOCONM), R = REGLAS[r], p = rng.entero(1, 5), q = rng.entero(1, 5), s = rng.entero(1, 5), izq = rng.entero(0, 1) === 1;
    const dentro = izq ? R.f(p, q) : R.f(q, s), res = izq ? R.f(dentro, s) : R.f(p, dentro);
    const otra = izq ? R.f(p, R.f(q, s)) : R.f(R.f(p, q), s);
    if (dentro <= 0 || res <= 0 || res > 200 || otra === res) return null;
    const exp = izq ? `(${p} ∗ ${q}) ∗ ${s}` : `${p} ∗ (${q} ∗ ${s})`;
    const swap = izq ? R.f(s, dentro) : R.f(dentro, p);
    return cerrar(rng, { datos: { tipo: 'anidado', r, p, q, s, izq }, correcta: res,
      errores: [h('DF-12', otra, 'Agrupaste de la otra manera: primero va lo que está entre paréntesis.'),
        h('DF-10', swap, `Pusiste el resultado del paréntesis, ${num(dentro)}, en el otro lugar de la operación.`),
        h('DF-02', dentro, `${num(dentro)} es solo el paréntesis; falta la segunda operación.`),
        h('DF-08', p + q + s, 'Leíste ∗ como una suma.')],
      enunciado: [`Se define la operación ${R.t}.`], pregunta: [`¿Cuánto vale ${exp}?`],
      solucion: izq ? [[`Paréntesis: ${p} ∗ ${q} = ${R.cu(p, q)} = ${num(dentro)}.`], [`Después, ${num(dentro)} ∗ ${s} = ${R.cu(dentro, s)} = ${num(res)}.`]]
        : [[`Paréntesis: ${q} ∗ ${s} = ${R.cu(q, s)} = ${num(dentro)}.`], [`Después, ${p} ∗ ${num(dentro)} = ${R.cu(p, dentro)} = ${num(res)}.`]] });
  }
  function tIncognita(rng) {
    const r = rng.elegir(['2a+b', '3a-b', 'a+2b', 'ab+a', 'ab-b', 'a+b+ab']), R = REGLAS[r], n = rng.entero(2, 9), k = rng.entero(1, 7);
    if (n === k) return null;
    const Rv = R.f(n, k);
    if (Rv <= 0) return null;
    const otroLado = (() => { for (let x = 1; x <= 300; x++) if (R.f(k, x) === Rv) return x; return NaN; })();
    return cerrar(rng, { datos: { tipo: 'incognita', r, k, R: Rv }, correcta: n,
      errores: [h('DF-10', otroLado, `Pusiste n en el lugar de b; en n ∗ ${k}, n es el primer dato.`),
        h('DF-08', Rv - k, `Leíste ∗ como una suma: n + ${k} = ${Rv}.`),
        h('DF-08', entero(Rv / k) ? Rv / k : NaN, `Leíste ∗ como una multiplicación: n × ${k} = ${Rv}.`),
        h('DF-13', R.f(Rv, k), `Hiciste ${Rv} ∗ ${k}; ${Rv} es el resultado, no el primer dato.`)],
      enunciado: [`Se define la operación ${R.t}. Además, n ∗ ${k} = ${Rv}.`], pregunta: ['¿Cuánto vale n?'],
      solucion: [[`Con a = n y b = ${k}, la definición da ${R.cu('n', k)} = ${Rv}.`], [`Despejando, n = ${num(n)}. Comprobación: ${R.cu(n, k)} = ${Rv}.`]] });
  }

  // ---------- Idea 6: tablas ----------
  function tCasilla(rng) {
    const n = rng.elegir([4, 5]), ka = n === 4 ? 3 : rng.elegir([2, 3]), s = rng.entero(0, n - 1), f = celdaNC(n, ka, s);
    const a = rng.entero(1, n), b = rng.entero(1, n), c = rng.entero(1, n);
    if (a === b) return null;
    const ab = f(a, b), R = f(ab, c), otra = f(a, f(b, c)), swap = f(f(b, a), c);
    if (R === otra || R === swap) return null;
    return cerrar(rng, { datos: { tipo: 'casilla', n, ka, s, a, b, c }, correcta: R,
      errores: [h('DF-12', otra, 'Agrupaste de la otra manera: primero va el paréntesis.'),
        h('DF-10', swap, `Leíste ${b} ∗ ${a} en vez de ${a} ∗ ${b}: el primer dato elige la fila.`),
        h('DF-02', ab, `${ab} es solo el paréntesis; falta operar con ${c}.`),
        h('DF-10', f(c, ab), `Leíste ${c} ∗ ${ab}: el resultado del paréntesis va primero.`)],
      figura: dibujarTabla(n, f), enunciado: ['La tabla define la operación ∗.'], pregunta: [`¿Cuánto vale (${a} ∗ ${b}) ∗ ${c}?`],
      solucion: [[`Fila ${a}, columna ${b}: ${a} ∗ ${b} = ${ab}.`], [`Fila ${ab}, columna ${c}: ${ab} ∗ ${c} = ${R}.`]] });
  }
  function tNeutro(rng, inverso) {
    const n = rng.elegir([4, 5]), e = rng.entero(1, n), f = celdaG(n, e);
    if (!inverso) return cerrar(rng, { datos: { tipo: 'neutro', n, e }, correcta: e,
      errores: [h('DF-11', 1, 'El 1 es neutro en la multiplicación, no en esta tabla: su fila no repite los encabezados.'),
        h('DF-11', f(1, 1), `${f(1, 1)} es lo que da 1 ∗ 1; el neutro es el que deja igual a todos.`),
        aVeces(rng, h('DF-11', n, `${n} es el último elemento; hay que buscar la fila que repite los encabezados.`)),
        h('DF-10', f(e, e) !== e ? f(e, e) : NaN, 'Ese es el resultado de operar el neutro consigo mismo.'),
        h('DF-11', f(n, n), `${f(n, n)} es lo que da ${n} ∗ ${n}.`),
        h('DF-11', f(2, 2), `${f(2, 2)} es lo que da 2 ∗ 2.`)],
      figura: dibujarTabla(n, f), enunciado: ['La tabla define la operación ∗.'], pregunta: ['¿Cuál es el elemento neutro de ∗?'],
      solucion: [[`La fila de ${e} repite los encabezados: ${e} ∗ a = a.`], [`La columna de ${e} también: a ∗ ${e} = a.`]] });
    const a = rng.entero(1, n);
    if (a === e) return null;
    let x = 1; while (f(a, x) !== e) x++;
    return cerrar(rng, { datos: { tipo: 'inverso', n, e, a }, correcta: x,
      errores: [h('DF-11', e, `${e} es el neutro; el inverso de ${a} es el que, operado con ${a}, da el neutro.`),
        h('DF-11', 1, 'Tomaste el 1 como inverso de todos.'),
        h('DF-11', f(a, a), `${f(a, a)} es lo que da ${a} ∗ ${a}.`),
        h('DF-11', a, `${a} ∗ ${e} = ${a}: eso deja igual a ${a}, no da el neutro.`)],
      figura: dibujarTabla(n, f), enunciado: ['La tabla define la operación ∗.'], pregunta: [`¿Cuál es el inverso de ${a}?`],
      solucion: [[`Neutro: la fila de ${e} repite los encabezados, así que e = ${e}.`], [`En la fila de ${a}, el ${e} está en la columna ${x}: ${a} ∗ ${x} = ${e}, y también ${x} ∗ ${a} = ${e}.`]] });
  }

  const CONSTR = {
    final: tFinal, mostrado: tMostrado, inicio: tInicio,
    rama: r => ramaComun(r, 'rama'), frontera: r => ramaComun(r, 'frontera'), antes: tAntes,
    vueltas: r => tVueltas(r, false), 'final-bucle': r => tVueltas(r, true), cero: tCero,
    contar: r => tMostrar(r, 'contar'), sumar: r => tMostrar(r, 'sumar'), registros: tRegistros,
    directo: tDirecto, anidado: tAnidado, incognita: tIncognita,
    casilla: tCasilla, neutro: r => tNeutro(r, false), inverso: r => tNeutro(r, true),
  };
  const TIPOS_POR_IDEA = {
    'paso-a-paso': ['final', 'mostrado', 'inicio'],
    condicion: ['rama', 'frontera', 'antes'],
    'seguir-un-bucle': ['vueltas', 'final-bucle', 'cero'],
    'contador-y-acumulador': ['contar', 'sumar', 'registros'],
    operadores: ['directo', 'anidado', 'incognita'],
    'tabla-de-operacion': ['casilla', 'neutro', 'inverso'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();
  const ORDEN = [0, 1, 2].flatMap(j => Object.values(TIPOS_POR_IDEA).map(l => l[j]));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const n = /(\d+)$/.exec(String(semilla));
    const tipo = o.tipo && CONSTR[o.tipo] ? o.tipo : idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : n ? ORDEN[+n[1] % ORDEN.length] : rng.elegir(TIPOS);
    PAPEL = /^papel-/.test(String(semilla));
    try {
      for (let intento = 0; intento < 3000; intento++) {
        const p = CONSTR[tipo](rng);
        if (p && p.alternativas.length >= 4) {
          p.id = `${ID}#${semilla}`;
          p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
          return p;
        }
      }
    } finally { PAPEL = false; }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    switch (d.tipo) {
      case 'final': return aplicar(d.ops, d.x0);
      case 'mostrado': return aplicar(d.ops.slice(0, d.k), d.x0);
      case 'inicio': return aplicar(d.ops.slice().reverse().map(o => INV[o[0]](o)), d.R);
      case 'rama': case 'frontera': return aplicar(cumple(d.c, d.x0) ? d.A : d.B, d.x0);
      case 'antes': { const x = aplicar(d.pre, d.x0); return aplicar(cumple(d.c, x) ? d.A : d.B, x); }
      case 'vueltas': return mientras(d.x0, d.c, d.cuerpo).n;
      case 'final-bucle': return mientras(d.x0, d.c, d.cuerpo).x;
      case 'cero': return aplicar(d.post, mientras(d.x0, d.c, d.cuerpo).x);
      case 'contar': return mientras(d.x0, d.c, d.cuerpo).n;
      case 'sumar': return mientras(d.x0, d.c, d.cuerpo).antes.reduce((s, x) => s + x, 0);
      case 'registros': { const r = mientras(d.x0, d.c, [['mas', d.p]]); return d.pide === 'S' ? r.antes.reduce((s, x) => s + x, 0) : r.n; }
      case 'directo': return REGLAS[d.r].f(d.m, d.n);
      case 'anidado': { const R = REGLAS[d.r].f; return d.izq ? R(R(d.p, d.q), d.s) : R(d.p, R(d.q, d.s)); }
      case 'incognita': return REGLAS[d.r].a(d.k, d.R);
      case 'casilla': { const f = celdaNC(d.n, d.ka, d.s); return f(f(d.a, d.b), d.c); }
      case 'neutro': return d.e;
      case 'inverso': { const f = celdaG(d.n, d.e); for (let x = 1; x <= d.n; x++) if (f(d.a, x) === d.e) return x; return null; }
    }
    return null;
  }

  const calc = { resolver, describir };
  return { id: ID, titulo: 'Diagramas de flujo y operadores: pasos, rombos, bucles, registros, operadores y tablas', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
