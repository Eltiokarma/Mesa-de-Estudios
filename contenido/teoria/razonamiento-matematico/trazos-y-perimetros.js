/*
 * Teoría de «Trazos de figuras y perímetros» (razonamiento-matematico.trazos-y-perimetros). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 18 del plan de calidad, primera unidad de la rama «Figuras y espacio». Propuesta:
 * docs/etapa18/propuesta-razonamiento-matematico.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: antes de medir o de dibujar, se mira la figura (pedido de Karma: la «visión»).
 *   1. un-solo-trazo «Contar los vértices impares» (la reja de la ventana) · 2. recorrido-minimo «Repetir lo menos
 *   posible» (el dibujo de la ventana con su cruz) · 3. extremos-fijos «Inicio y final obligados» (la hormiga en el
 *   alambre) · 4. piezas-juntas «El lado común no es borde» (las tarjetas del mural) · 5. deslizar-lados «Deslizar lados
 *   hasta el borde» (la huerta escalonada) · 6. arcos-que-suman «Los arcos chicos suman igual» (el adorno de alambre).
 * un-solo-trazo, recorrido-minimo, deslizar-lados y arcos-que-suman conservan su id con otro objeto y otra Predice;
 * extremos-fijos y piezas-juntas son nuevas. Avance: REHECHAS_E6 en nucleo/avance.js (prediccionTP, estudiadaTP).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la prueba de la unidad lo comprueba):
 *   o naranja ... el vértice impar; a (lo horizontal) y D (el diámetro grande).
 *   i turquesa .. R (lo repetido, también el tramo dibujado dos veces); b (lo vertical) y d (un diámetro chico).
 *   f violeta ... lo pedido ya hallado (T, P). En las figuras, solo al resolver.
 *   h carmín .... lo que el borde pierde o gana adentro: c (el lado común) y h (el fondo de un entrante), con su letra.
 *   tinta ....... L, los vértices pares, los nombres de los puntos y los datos de todos los días. Sin verde.
 * Letras (letras): T, L, R, P, a, b, c, h, D, d, n.
 * Errores: TP-01 a TP-17 de la investigación (docs/investigacion/etapas-17-20/…; TP-01 y TP-02 documentados por
 * Machaba, 2016, los demás hipótesis) y TP-18 (nuevo, hipótesis): repetir todas las líneas, como si todo fuera doble.
 * Todo número lo calcula el motor de la unidad (grafo: grados, caminos más cortos y emparejamiento por fuerza bruta;
 * contorno: cuadritos; arcos en múltiplos de π): nada escrito a mano sin su «espera».
 * Historia: Euler y los puentes de Königsberg. Compañero: Faro (zorro). Mesa 3D «La hormiga en las aristas» (Mesa 8).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: decidir, antes de dibujar, si una figura sale de un trazo y desde dónde.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: cuenta los vértices impares (también los escondidos) y dice desde dónde se empieza.
 *   Orden de atención: 1.º el número de cada vértice · 2.º la lectura · acción: cambiar el diseño y el inicio.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿por qué desde esta esquina sale y desde aquella no?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/trazos3d.js') : root.Trazos3D));
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, trazos3d) {
  'use strict';
  const PZ = 'rm-trazos';
  const num = v => String(Math.round(v * 1000) / 1000).replace('-', '−').replace('.', ',');
  const F = t => ({ v: 'c-f', t: String(t) });   // lo pedido, ya hallado
  const O = t => ({ v: 'c-o', t: String(t) });   // vértice impar · a · D
  const Q = t => ({ v: 'c-i', t: String(t) });   // R · b · d
  const H = t => ({ v: 'c-h', t: String(t) });   // c · h
  const LT = { T: F('T'), L: 'L', R: Q('R'), P: F('P') };
  // Las fórmulas que van en «Datos» dicen qué es cada letra: el alumno las lee sin tener la regla al lado.
  const D_TLR = 'T = L + R: todas las líneas (L) más lo repetido (R).';
  const D_PC = 'P = suma de las piezas − 2 · c; c es lo que suman los lados comunes.';
  const D_PH = 'P = 2 · (a + b) + 2 · h; a y b: ancho y alto; h: suma de los fondos de los entrantes.';
  const D_PAB = 'P = 2 · (a + b); a y b: ancho y alto.';
  const Mayus = t => t[0].toUpperCase() + t.slice(1);
  const lista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const palabras = t => String(t).split(/\s+/).filter(Boolean).length;
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    r.barajar = xs => { const y = xs.slice(); for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; };
    return r;
  }

  // ====================================================================================================================
  // ---------- Motor de las redes: grados, unión, caminos más cortos, emparejamiento y recorridos ----------
  // Una red: { nodos: [{ id, x, y, lado? }], aristas: [[a, b, largo]] } en unidades del dibujo (ancho 10).
  // red('A:1,1 B:5,1:ad', 'AB=4 BC') arma una red: «id:x,y[:lado]» y «ab[=largo]» (sin largo, 1).
  function red(pts, lin) {
    const nodos = pts.trim().split(/\s+/).map(s => { const [id, xy, lado] = s.split(':'); const [x, y] = xy.split(',').map(Number); return { id, x, y, lado }; });
    const aristas = lin.trim().split(/\s+/).map(s => { const m = s.match(/^([A-Z])([A-Z])(?:=([\d.]+))?$/); if (!m) throw new Error(`arista «${s}»`); return [m[1], m[2], m[3] ? +m[3] : 1]; });
    const ids = new Set(nodos.map(n => n.id));
    for (const [a, b] of aristas) if (!ids.has(a) || !ids.has(b)) throw new Error(`arista ${a}${b} sin vértice`);
    return { nodos, aristas };
  }
  function analizar(R) {
    const g = {};
    for (const n of R.nodos) g[n.id] = 0;
    for (const [a, b] of R.aristas) { g[a]++; g[b]++; }
    const usados = R.nodos.filter(n => g[n.id] > 0).map(n => n.id);
    const ady = Object.fromEntries(usados.map(id => [id, []]));
    for (const [a, b] of R.aristas) { ady[a].push(b); ady[b].push(a); }
    const vistos = new Set(usados.slice(0, 1)), pila = usados.slice(0, 1);
    while (pila.length) for (const v of ady[pila.pop()]) if (!vistos.has(v)) { vistos.add(v); pila.push(v); }
    const conexo = vistos.size === usados.length;
    const impares = usados.filter(id => g[id] % 2);
    const veredicto = !conexo ? 'no' : impares.length === 0 ? 'cerrado' : impares.length === 2 ? 'abierto' : 'no';
    return { g, conexo, impares, veredicto, usados };
  }
  // Caminos más cortos entre todos los vértices (Floyd), con el camino para dibujar lo repetido.
  function distancias(R) {
    const ids = R.nodos.map(n => n.id), D = {}, sig = {};
    for (const a of ids) { D[a] = {}; sig[a] = {}; for (const b of ids) { D[a][b] = a === b ? 0 : Infinity; sig[a][b] = b; } }
    for (const [a, b, l] of R.aristas) if (l < D[a][b]) { D[a][b] = D[b][a] = l; }
    for (const k of ids) for (const i of ids) for (const j of ids) if (D[i][k] + D[k][j] < D[i][j] - 1e-12) { D[i][j] = D[i][k] + D[k][j]; sig[i][j] = sig[i][k]; }
    const camino = (a, b) => { const c = [a]; let x = a; while (x !== b) { x = sig[x][b]; c.push(x); } return c; };
    return { D, camino };
  }
  // El emparejamiento más barato de una lista de vértices (fuerza bruta: a lo más 8 vértices, 105 maneras).
  function emparejar(S, D) {
    if (!S.length) return { costo: 0, pares: [] };
    const [a, ...resto] = S;
    let mejor = null;
    for (let i = 0; i < resto.length; i++) {
      const b = resto[i], sub = emparejar(resto.filter((_, j) => j !== i), D), c = D[a][b] + sub.costo;
      if (!mejor || c < mejor.costo - 1e-9) mejor = { costo: c, pares: [[a, b]].concat(sub.pares) };
    }
    return mejor;
  }
  const xor = (A, B) => A.filter(x => !B.includes(x)).concat(B.filter(x => !A.includes(x)));
  // El recorrido más corto que pasa por todas las líneas. modo: { tipo: 'libre' } (empieza y termina donde convenga),
  // { tipo: 'cerrado' } (vuelve a su inicio) o { tipo: 'fijos', ini, fin }. Devuelve L (todas las líneas una vez), R (lo
  // repetido), T = L + R, los vértices que cambian de paridad (S), cómo se emparejan y los tramos que se repiten.
  function minimo(R, modo) {
    const A = analizar(R);
    if (!A.conexo) return null;
    const { D, camino } = distancias(R), L = R.aristas.reduce((s, e) => s + e[2], 0);
    let S, best;
    if (modo.tipo === 'cerrado') { S = A.impares; best = emparejar(S, D); }
    else if (modo.tipo === 'fijos') { S = modo.ini === modo.fin ? A.impares : xor(A.impares, [modo.ini, modo.fin]); best = emparejar(S, D); }
    else {
      S = A.impares;
      if (S.length <= 2) best = { costo: 0, pares: [], libres: S.slice() };
      else for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
        const e = emparejar(S.filter((_, k) => k !== i && k !== j), D);
        if (!best || e.costo < best.costo - 1e-9) best = Object.assign(e, { libres: [S[i], S[j]] });
      }
    }
    const caminos = best.pares.map(([a, b]) => camino(a, b));
    const rep = caminos.flatMap(c => c.slice(1).map((x, k) => [c[k], x]));
    return { L, R: best.costo, T: L + best.costo, S, pares: best.pares, caminos, rep, libres: best.libres || null, impares: A.impares, g: A.g };
  }
  // Un recorrido que usa cada línea (y cada repetición) una vez, desde ini (Hierholzer).
  function euler(R, rep, ini) {
    const ar = R.aristas.map(e => [e[0], e[1]]).concat(rep.map(e => [e[0], e[1]]));
    const usada = ar.map(() => false), ady = {};
    ar.forEach(([a, b], k) => { (ady[a] = ady[a] || []).push(k); (ady[b] = ady[b] || []).push(k); });
    const pila = [ini], out = [];
    while (pila.length) {
      const v = pila[pila.length - 1], k = (ady[v] || []).find(i => !usada[i]);
      if (k === undefined) out.push(pila.pop());
      else { usada[k] = true; pila.push(ar[k][0] === v ? ar[k][1] : ar[k][0]); }
    }
    return out.reverse();
  }
  // La brocha que no se levanta: el trazo más largo sin repetir que sale de ini (búsqueda completa; redes chicas).
  function trazoMax(R, ini) {
    const ar = R.aristas, usada = ar.map(() => false);
    let mejor = { usadas: 0, fin: ini, set: [] };
    const dfs = (v, cnt) => {
      if (cnt > mejor.usadas) mejor = { usadas: cnt, fin: v, set: usada.slice() };
      if (mejor.usadas === ar.length) return;
      ar.forEach(([a, b], k) => { if (!usada[k] && (a === v || b === v)) { usada[k] = true; dfs(a === v ? b : a, cnt + 1); usada[k] = false; } });
    };
    dfs(ini, 0);
    return Object.assign(mejor, { total: ar.length });
  }
  const VERED = { cerrado: 'Sí, y termina donde empezó', abierto: 'Sí, de un impar al otro', no: 'No sale sin repetir' };

  // ---------- Dibujo de una red con la pieza rm-trazos ----------
  // o: { objeto, nums: corte desde el que se ven los números (false: nunca), rep: tramos repetidos, repDesde, largos:
  // unidad de las medidas ('cm'), tenue: claves «ab» de tramos que se ven tenues, hormiga: id, pie, textos, ancho, alto }.
  const clave = (a, b) => [a, b].sort().join('');
  function figRed(R, o = {}) {
    const A = analizar(o.numsDe || R), cx = R.nodos.reduce((s, n) => s + n.x, 0) / R.nodos.length, cy = R.nodos.reduce((s, n) => s + n.y, 0) / R.nodos.length;
    const mapa = Object.fromEntries(R.nodos.map(n => [n.id, n]));
    const ladoDe = n => { if (n.lado) return n.lado; const dx = n.x - cx, dy = n.y - cy; if (Math.abs(dx) < 0.4) return dy < 0 ? 'arriba' : 'abajo'; if (Math.abs(dy) < 0.4) return dx < 0 ? 'izq' : 'der'; return (dy < 0 ? 'a' : 'b') + (dx < 0 ? 'i' : 'd'); };
    const usados = R.nodos.filter(n => A.g[n.id] > 0);
    const etq = o.etiquetas !== false;
    const nodos = [];
    for (const n of usados) {
      const base = { id: n.id, x: n.x, y: n.y, etq: etq ? n.id : undefined, lado: ladoDe(n) };
      if (o.nums === undefined || o.nums === false) nodos.push(base);
      else {
        if (o.nums > 0) nodos.push(Object.assign({}, base, { hasta: o.nums - 1 }));
        nodos.push(Object.assign({}, base, { num: String(A.g[n.id]), papel: A.g[n.id] % 2 ? 'impar' : 'par', desde: o.nums }));
      }
    }
    const aristas = R.aristas.map(([a, b, l]) => {
      const p = mapa[a], q = mapa[b], mx = (p.x + q.x) / 2 - cx, my = (p.y + q.y) / 2 - cy, nx = -(q.y - p.y), ny = q.x - p.x;
      const lado = nx * mx + ny * my >= 0 ? 1 : -1;
      const e = { de: a, a: b, lado: o.ladoDe && o.ladoDe[clave(a, b)] ? o.ladoDe[clave(a, b)] : lado };
      if (o.largos) e.largo = `${num(l)} ${o.largos}`;
      if (o.largos && R.sinRotulo && R.sinRotulo.includes(clave(a, b))) e.sinRotulo = true;
      if (o.largos && R.fLargo) { const f = typeof R.fLargo === 'number' ? R.fLargo : R.fLargo[clave(a, b)]; if (f) e.f = f; }
      if (o.tenue && o.tenue.has(clave(a, b))) e.papel = 'tenue';
      return e;
    });
    for (const [a, b] of o.rep || []) {
      const k = aristas.findIndex(e => clave(e.de, e.a) === clave(a, b) && !e.rep);
      const e = Object.assign({}, aristas[k], { rep: true, desde: o.repDesde || 0 });
      delete e.largo;
      if ((o.repDesde || 0) > 0) aristas.push(e); else aristas[k] = Object.assign(aristas[k], { rep: true });
    }
    const datos = { ancho: o.ancho || 10, alto: o.alto || 6.6, objeto: o.objeto, nodos, aristas, textos: o.textos, pie: o.pie };
    if (o.pared === false) datos.pared = false;
    if (o.hormiga) datos.hormiga = juntoA(R, mapa, o.hormiga, cx, cy);
    return { pieza: PZ, datos, estado: {} };
  }
  // La hormiga va pegada a su vértice, en el hueco más ancho entre las varillas que le llegan (a igualdad, hacia afuera
  // de la figura): nunca encima de una varilla, que la haría parecer a medio camino.
  function juntoA(R, mapa, id, cx, cy) {
    const h = mapa[id], dirs = R.aristas.filter(e => e[0] === id || e[1] === id).map(e => { const q = mapa[e[0] === id ? e[1] : e[0]]; return Math.atan2(q.y - h.y, q.x - h.x); });
    let mejor = null;
    for (let k = 0; k < 8; k++) {
      const t = k * Math.PI / 4, sep = Math.min(Math.PI, ...dirs.map(d => { const x = Math.abs(d - t) % (2 * Math.PI); return Math.min(x, 2 * Math.PI - x); }));
      const nota = sep + 0.01 * (Math.cos(t) * (h.x - cx) + Math.sin(t) * (h.y - cy));
      if (!mejor || nota > mejor.nota + 1e-9) mejor = { nota, t };
    }
    return [h.x + Math.cos(mejor.t) * 0.75, h.y + Math.sin(mejor.t) * 0.75];
  }
  const gradosTxt = (R, A) => R.nodos.filter(n => A.g[n.id] > 0).map(n => `${n.id} ${A.g[n.id]}`).join(', ');

  // ---------- Armado de los ejemplos (molde de la etapa 17) ----------
  // o: { nivel, titulo, enun, datos, figura, sol: [{ texto, ecuacion }], resp, espera, alts: [[valor, motivo?]], letra }.
  // Con alternativas: la correcta es la fila sin motivo; su letra se comprueba y los motivos de las demás van al resuelto.
  function armar(o) {
    const resp = String(o.resp), txt = v => String(v);
    if (o.espera !== undefined && String(o.espera) !== resp) throw new Error(`ejemplo «${o.titulo}»: la cuenta da ${resp}, no ${o.espera}`);
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enun, datos: o.datos, figura: o.figura, solucion: o.sol.slice(), respuesta: [F(resp)] };
    if (!o.figura) delete e.figura;
    if (o.alts) {
      const alts = o.alts.map(f => txt(f[0]));
      if (new Set(alts).size !== alts.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      const ic = o.alts.findIndex(f => f.length === 1);
      if (alts[ic] !== resp) throw new Error(`ejemplo «${o.titulo}»: la correcta no es ${alts[ic]} sino ${resp}`);
      if ('ABCDE'[ic] !== o.letra) throw new Error(`ejemplo «${o.titulo}»: la correcta está en ${'ABCDE'[ic]}, no en ${o.letra}`);
      e.alternativas = alts;
      const motivos = o.alts.filter(f => f.length > 1).map(f => `${/[a-záéíóúñ]/i.test(txt(f[0])) && !/^\d/.test(txt(f[0])) ? `«${txt(f[0])}»` : txt(f[0])} ${f[1]}`);
      const una = `${Mayus(motivos.join('; '))}.`, mitad = Math.ceil(motivos.length / 2);
      const lineas = palabras(una) <= 30 ? [una] : [motivos.slice(0, mitad), motivos.slice(mitad)].map(l => `${Mayus(l.join('; '))}.`);
      e.solucion = e.solucion.concat(lineas.map(texto => ({ texto })));
      e.respuesta = [{ negrita: o.letra }, ', ', F(resp)];
    }
    if (e.solucion.length > 4) throw new Error(`ejemplo «${o.titulo}»: ${e.solucion.length} líneas de resuelto (el tope es 4)`);
    return e;
  }
  // «Así se resuelve» y «Ahora tú» se reparten los casos al azar según una huella del caso: nunca traen el mismo.
  const toca = (k, quien) => { let h = 2166136261; for (const ch of String(k)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (((h >>> 13) & 1) === 1) === (quien === 'r'); };
  // Casos ya usados en el juego, la predicción y los ejemplos: «Ahora tú» y «Así se resuelve» no los repiten.
  const USADOS = new Set();
  // Los datos de cada ejemplo, para rehacer sus cuentas aparte (prueba de la unidad y script de la sesión).
  const CUENTAS = [];
  const firma = R => R.aristas.map(([a, b, l]) => `${clave(a, b)}${l}`).sort().join(' ');

  // ====================================================================================================================
  // ---------- Idea 1: contar los vértices impares ----------
  // Objeto de la primera pantalla: la reja de la ventana de don Lucho (rm-trazos, objeto «reja»). Cambia: el diseño y el
  // punto donde empieza la brocha. · Permanece: el marco con sus seis vértices. · Progresa: las varillas pintadas. · Se
  // reserva: la reja de la puerta del corral, con diagonales que se cruzan sin soldar (Predice). · Debe verse: el número
  // de varillas de cada vértice, en naranja si es impar.
  const MARCO = 'A:1.5,1:ai E:5,1:arriba B:8.5,1:ad C:8.5,5:bd F:5,5:abajo D:1.5,5:bi';
  const DISENOS = {
    marco: red(MARCO, 'AE EB BC CF FD DA'),
    diagonal: red(MARCO, 'AE EB BC CF FD DA AC'),
    barra: red(MARCO, 'AE EB BC CF FD DA EF'),
    cruz: red(MARCO, 'AE EB BC CF FD DA EF AC'),
  };
  const NOMBRE_DIS = { marco: 'el marco solo', diagonal: 'el marco con una diagonal', barra: 'el marco con una barra al medio', cruz: 'la barra y la diagonal, cruzadas sin soldar' };
  const brocha = v => trazoMax(DISENOS[v.dis], v.ini);
  function dibujoJ1(v) {
    const R = DISENOS[v.dis], t = brocha(v);
    const tenue = new Set(R.aristas.filter((e, k) => !t.set[k]).map(e => clave(e[0], e[1])));
    return figRed(R, { objeto: 'reja', nums: 0, tenue });
  }
  // Las soluciones de la misión: los diseños con dos impares, desde uno de ellos.
  const SOL_J1 = [];
  for (const dis of Object.keys(DISENOS)) for (const ini of 'AEBCFD') { const t = brocha({ dis, ini }); if (t.usadas === t.total && t.fin !== ini) SOL_J1.push(dis + ini); }
  if (SOL_J1.join() !== 'diagonalA,diagonalC,barraE,barraF') throw new Error(`juego de la idea 1: ${SOL_J1}`);
  // La predicción: la reja de la puerta del corral. Las diagonales se cruzan en el centro sin soldar.
  const CORRAL = red('E:5,0.5:arriba A:2.6,2.4:izq B:7.4,2.4:der C:7.4,5.6:bd D:2.6,5.6:bi', 'EA EB AB BC CD DA AC BD');
  { const A = analizar(CORRAL); if (A.impares.join() !== 'C,D' || A.g.E !== 2 || A.g.A !== 4) throw new Error('predicción de la idea 1'); }
  for (const R of Object.values(DISENOS).concat([CORRAL])) USADOS.add(firma(R));
  const D_VERT = 'Vértice: punto donde terminan o se juntan líneas. Un cruce sin soldar no es vértice.';
  const D_REGLA1 = 'Una figura unida sale de un trazo si tiene 0 o 2 vértices impares; con 2, va de uno al otro.';

  // Los casos de «Así se resuelve» y «Ahora tú»: una red al azar sobre seis puntos (con dos líneas que se pueden cruzar
  // sin vértice). Tipos: decide (¿sale?), desde (¿desde dónde?) y cuantos (¿cuántos impares?).
  const PUNTOS = 'A:1.2,1 B:5,0.6 C:8.8,1 D:8.8,5.2 E:5,5.6 F:1.2,5.2';
  const POSIBLES = ['AB', 'BC', 'CD', 'DE', 'EF', 'FA', 'BE', 'AE', 'BF', 'BD', 'CE', 'AD'];
  function casoRed(r, tipo, quien) {
    for (let i = 0; i < 400; i++) {
      const lin = r.barajar(POSIBLES).slice(0, r.ent(5, 9));
      const R = red(PUNTOS, lin.join(' ')), A = analizar(R);
      if (A.usados.length < 4 || USADOS.has(firma(R)) || (quien && !toca(firma(R) + tipo, quien))) continue;
      if (tipo === 'desde' && !(A.conexo && A.impares.length === 2)) continue;
      if (tipo === 'cuantos' && A.impares.length < 2) continue;
      if (tipo === 'decide' && i < 300 && r() < 0.5 && !(lin.includes('AE') && lin.includes('BF'))) continue;   // a veces, con cruce
      return { R, A, tipo, cruce: lin.includes('AE') && lin.includes('BF') || lin.includes('AD') && lin.includes('BE') || lin.includes('BD') && lin.includes('CE') };
    }
    throw new Error('casoRed');
  }
  const PREG1 = { decide: '¿Se puede dibujar de un solo trazo, sin repetir ninguna línea?', desde: '¿Desde qué vértice se debe empezar para dibujarla de un solo trazo?', cuantos: '¿Cuántos vértices impares tiene?' };
  const enun1 = c => `Esta figura tiene ${c.R.aristas.length} líneas${c.cruce ? '; donde dos líneas se cruzan sin punto no hay vértice' : ''}. ${PREG1[c.tipo]}`;
  const desdeTxt = A => { const [p, q] = A.impares.slice().sort(); return A.veredicto === 'no' ? 'No sale sin repetir' : A.impares.length === 0 ? 'Desde cualquier vértice' : `Desde ${p} o desde ${q}`; };
  function opciones1(c, r) {
    const { A, R } = c, ops = [];
    if (c.tipo === 'decide') {
      const unidos = A.conexo;
      ops.push({ id: 'cerrado', texto: VERED.cerrado, correcta: A.veredicto === 'cerrado', error: 'TP-13', siFuera: unidos ? `Bien que cuentas los vértices. Pero volver al inicio pide 0 impares, y aquí hay ${A.impares.length}.` : 'Bien que cada parte tiene sus vértices pares. Pero la figura viene en dos partes: para pasar de una a otra habría que levantar el lápiz.' });
      ops.push({ id: 'abierto', texto: VERED.abierto, correcta: A.veredicto === 'abierto', error: 'TP-12', siFuera: unidos ? `Bien que buscas los impares. Pero hay ${A.impares.length}, y de un impar al otro solo sale con exactamente 2.` : 'Bien que buscas los impares. Pero la figura viene en dos partes: no sale de un trazo.' });
      ops.push({ id: 'no', texto: VERED.no, correcta: A.veredicto === 'no', error: 'TP-12', siFuera: `Bien que revisas antes de dibujar. Pero la figura está unida y tiene ${A.impares.length} impares: sí sale.` });
      if (c.cruce) ops.push({ id: 'cruce', texto: 'No: dos líneas se cruzan', error: 'TP-11', siFuera: 'Bien que miras el cruce. Pero sin punto no es vértice: el trazo pasa de largo por ahí, como un puente.' });
    } else if (c.tipo === 'desde') {
      const pares = R.nodos.filter(n => A.g[n.id] > 0 && A.g[n.id] % 2 === 0).map(n => n.id);
      const masLineas = R.nodos.filter(n => A.g[n.id] >= 3).map(n => n.id).filter(id => !A.impares.includes(id));
      ops.push({ id: 'c', texto: desdeTxt(A), correcta: true });
      if (pares.length >= 2) ops.push({ id: 'pares', texto: `Desde ${pares[0]} o desde ${pares[1]}`, error: 'TP-13', siFuera: `Bien que eliges dos vértices. Pero a ${pares[0]} y a ${pares[1]} llega un número par de líneas: desde ahí la última línea queda sin recorrer.` });
      if (masLineas.length >= 2) ops.push({ id: 'muchas', texto: `Desde ${masLineas[0]} o desde ${masLineas[1]}`, error: 'TP-12', siFuera: `Bien que miras los vértices con muchas líneas. Pero ${masLineas[0]} y ${masLineas[1]} tienen ${A.g[masLineas[0]]} y ${A.g[masLineas[1]]}: son pares.` });
      ops.push({ id: 'cualquiera', texto: 'Desde cualquier vértice', error: 'TP-13', siFuera: `Bien que la figura sale de un trazo. Pero tiene 2 impares, ${A.impares[0]} y ${A.impares[1]}: solo desde uno de ellos se llega al final.` });
      ops.push({ id: 'no', texto: VERED.no, error: 'TP-12', siFuera: `Bien que revisas antes de dibujar. Pero la figura está unida y tiene 2 impares: sí sale.` });
    } else {
      const n = A.impares.length, todos = A.usados.length, tres = R.nodos.filter(x => A.g[x.id] >= 3).length;
      ops.push({ id: 'c', texto: String(n), correcta: true });
      ops.push({ id: 'todos', texto: String(todos), error: 'TP-12', siFuera: `Bien que recorres la figura. Pero ${todos} son todos sus vértices; impares son solo los que reciben 1, 3 o 5 líneas.` });
      ops.push({ id: 'tres', texto: String(tres), error: 'TP-12', siFuera: `Bien que buscas los vértices con más líneas. Pero ${tres} cuenta los de 3 o más, y uno con 4 es par.` });
      if (c.cruce) ops.push({ id: 'cruce', texto: String(n + 1), error: 'TP-11', siFuera: 'Bien los vértices. Pero sumaste el cruce, y sin punto no es vértice: no cuenta.' });
      ops.push({ id: 'menos', texto: String(Math.max(0, n - 2)), error: 'TP-12', siFuera: 'Bien los de 3 líneas. Pero también es impar un vértice de 1 línea, la punta de una línea suelta.' });
    }
    const vistos = new Set(), out = [];
    for (const o of ops) if (!vistos.has(o.texto) && out.length < 4) { vistos.add(o.texto); out.push(o.correcta ? { id: o.id, texto: o.texto, correcta: true } : o); }
    if (!out.some(o => o.correcta)) out[out.length - 1] = ops.find(o => o.correcta);
    return out;
  }
  const respuesta1 = c => (c.tipo === 'decide' ? VERED[c.A.veredicto] : c.tipo === 'desde' ? desdeTxt(c.A) : String(c.A.impares.length));

  const unTrazo = {
    id: 'un-solo-trazo',
    titulo: 'Contar los vértices impares',
    pregunta: '¿Cuándo se puede dibujar una figura de un solo trazo, sin repetir líneas?',
    temas: ['Figuras de un solo trazo'],
    pieza: PZ,
    aprendizaje: 'Una figura unida sale de un trazo con 0 o 2 vértices impares; con 2, se empieza en uno y se termina en el otro.',
    actividad: 'Elegir el diseño de una reja y el punto donde empieza la brocha.',
    // Lee: la reja, el vértice y su número de varillas, y el cruce sin soldar. No dice qué hacen los impares (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La reja de la ventana', texto: 'Don Lucho pinta la reja de su ventana con una brocha delgada. Quiere pasar por cada varilla una sola vez y sin levantar la brocha, para que la pintura no se corra.',
          pieza: PZ, dibujo: figRed(DISENOS.barra, { objeto: 'reja' }) },
        { titulo: 'Vértices y varillas', texto: 'Un vértice es un punto donde terminan o se juntan varillas: una esquina o una soldadura. A cada vértice se le cuenta cuántas varillas llegan. A una esquina del marco llegan 2. Ese número puede ser par o impar.',
          pieza: PZ, dibujo: figRed(DISENOS.marco, { objeto: 'reja', nums: 0 }) },
        { titulo: 'Cruzar no es tocar', texto: 'Si dos varillas se cruzan sin soldar, el cruce no es un vértice: la brocha pasa de largo por ahí, como un puente sobre otra calle. Solo cuentan los puntos donde las varillas se unen.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige un diseño y el vértice donde empieza la brocha. Mira cuántas varillas pinta sin levantarla, dónde termina y qué número tiene ese vértice.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Don Lucho pinta la reja sin levantar la brocha ni pasar dos veces por una varilla. Elige el diseño y dónde empieza.',
      mision: {
        texto: 'Logra que la brocha pinte todas las varillas y termine en otro vértice.',
        logrado: v => { const t = brocha(v); return t.usadas === t.total && t.fin !== v.ini; },
        bien: ['Listo: pinta todo y termina lejos del inicio. Mira el número del vértice donde empezó.'],
      },
      voz: 'Mira el número del vértice donde empieza.',
      leyenda: [
        { s: '2', t: 'varillas que llegan a ese vértice' },
        { s: O('●'), t: 'naranja: llega un número impar de varillas' },
        { s: 'A…F', t: 'nombres de los vértices' },
      ],
      controles: [
        { id: 'dis', etiqueta: 'Diseño', opciones: Object.keys(DISENOS).map(k => ({ valor: k, texto: Mayus(NOMBRE_DIS[k]) })) },
        { id: 'ini', etiqueta: 'Empieza en', opciones: 'AEBCFD'.split('').map(x => ({ valor: x, texto: x })) },
      ],
      dibujo: v => dibujoJ1(v),
      lectura: v => { const t = brocha(v); return [`Desde ${v.ini} pinta ${t.usadas} de ${t.total} varillas y termina en ${t.fin}`]; },
      minimo: 4,
    },
    predice: {
      pregunta: 'La reja de la puerta del corral tiene sus diagonales cruzadas sin soldar y un techo. ¿Desde dónde se debe empezar para pintarla toda sin levantar la brocha?',
      datos: ['El cruce del centro no está soldado.', 'Vértices: la punta del techo y las cuatro esquinas.'],
      voz: 'Cuenta las varillas de cada vértice.',
      opciones: [
        { id: 'techo', texto: 'Desde la punta del techo', error: 'TP-13', siFuera: 'Bien que buscas un vértice especial para empezar. Pero a la punta del techo llegan 2 varillas: es par, y desde ahí la última varilla queda sin pintar.' },
        { id: 'c', texto: 'Desde una esquina de abajo', correcta: true },
        { id: 'cualquiera', texto: 'Desde cualquier vértice', error: 'TP-13', siFuera: 'Bien que la reja se puede pintar entera. Pero no desde cualquier vértice: desde uno par, la brocha se queda sin salida antes de terminar.' },
        { id: 'cruce', texto: 'No se puede: las diagonales se cruzan', error: 'TP-11', siFuera: 'Bien que miras el cruce. Pero sin soldar no es vértice: la brocha pasa de largo por el centro, como por un puente.' },
      ],
      dibujo: figRed(CORRAL, { objeto: 'reja', pared: false, etiquetas: false }),
      revelar: figRed(CORRAL, { objeto: 'reja', pared: false, etiquetas: false, nums: 0 }),
      coincide: 'Coincide: las dos esquinas de abajo reciben 3 varillas; se empieza en una y se termina en la otra.',
      noCoincide: 'Revisemos cuántas varillas llegan a cada vértice.',
    },
    mira: {
      haz: ['Cuenta en cada soldadura', 'Sigue la brocha', 'Empieza en un impar'],
      pieza: PZ,
      datos: figRed(CORRAL, { objeto: 'reja', pared: false, nums: 1 }).datos,
      voz: 'Cada paso por un vértice gasta dos varillas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En cada vértice se cuentan las varillas que llegan. El cruce del centro no está soldado: ahí no hay vértice y no se cuenta.' },
        { estado: { corte: 1 }, texto: ['A la punta E llegan 2 varillas y a las esquinas de arriba, 4: son pares. A las esquinas de abajo, C y D, llegan 3: son ', O('impares'), '.'], ecuacion: [O('vértices impares'), ' = 2'] },
        { estado: { corte: 1 }, texto: 'Cada vez que la brocha pasa por un vértice usa dos varillas: una para llegar y otra para irse. En un vértice impar sobra una varilla sin pareja: ahí la brocha empieza o termina.', ecuacion: ['llega + se va = 2 varillas'] },
        { estado: { corte: 1 }, texto: `Por eso se empieza en C y se termina en D, o al revés. Un orden que sirve: ${euler(CORRAL, [], 'C').join(', ')}.` },
      ],
    },
    regla: {
      texto: 'Cuenta en cada vértice cuántas líneas llegan; un cruce sin punto no es vértice. Si la figura está en una sola pieza: con 0 vértices impares sale de un trazo y termina donde empezó; con 2, sale empezando en un impar y terminando en el otro; con 4 o más, no sale sin repetir líneas.',
      ecuacion: [{ llave: [O('vértices impares')], nota: 'en una figura unida', color: 'c-o' }, ' = 0 o 2'],
      dibujo: figRed(CORRAL, { objeto: 'reja', pared: false, nums: 0 }),
      condicion: 'la figura está en una sola pieza: dos partes separadas no salen de un trazo aunque todos sus vértices sean pares.',
      voz: 'Los impares dicen dónde empezar.',
    },
    // Sin «En el mundo»: los sona de los chokwe salieron el 23 dic; el libro citado no se pudo abrir para cotejarlo.
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = casoRed(r, ['decide', 'desde', 'cuantos'][s % 3], 'r'), { R, A } = c;
        const cierre = c.tipo === 'cuantos' ? `Los impares son ${lista(A.impares)}: son ${A.impares.length}.`
          : !A.conexo ? 'La figura viene en partes separadas: para pasar de una a otra habría que levantar el lápiz. No sale, cuente lo que cuente.'
            : A.impares.length === 0 ? 'Cero impares: en cada vértice, cada línea que llega tiene otra para irse. Se empieza en cualquiera y se vuelve a él.'
              : A.impares.length === 2 ? `Dos impares, ${A.impares[0]} y ${A.impares[1]}: se empieza en uno y se termina en el otro.`
                : `Con ${A.impares.length} impares sobran líneas sin pareja en más de dos vértices, y solo dos pueden ser inicio y final. No sale.`;
        return {
          enunciado: enun1(c), datos: [D_VERT, D_REGLA1], dibujo: figRed(R, {}),
          pasos: [
            { tipo: 'pide', texto: c.tipo === 'cuantos' ? 'Piden cuántos vértices reciben un número impar de líneas.' : c.tipo === 'desde' ? 'Piden en qué vértice empezar para dibujar todas las líneas sin repetir ni levantar el lápiz.' : 'Piden decidir si la figura sale de un trazo y, si sale, si vuelve a su inicio.' },
            { tipo: 'datos', texto: `Tengo ${R.aristas.length} líneas. Escribo en cada vértice cuántas le llegan${c.cruce ? '; el cruce sin punto no lleva número' : ''}.`, ecuacion: [gradosTxt(R, A)], dibujo: figRed(R, { nums: 0 }) },
            { tipo: 'regla', texto: 'Cada paso por un vértice gasta dos líneas, una para llegar y otra para irse. Un vértice impar solo puede ser donde empiezo o donde termino.' },
            { tipo: 'cuentas', texto: `Marco los impares${A.conexo ? ' y miro que la figura esté unida' : ' y reviso si la figura está unida'}.`, ecuacion: [O('vértices impares'), ` = ${A.impares.length}${A.conexo ? '' : ' (figura en dos partes)'}`] },
            { tipo: 'sentido', texto: cierre },
          ],
          respuesta: [F(respuesta1(c))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 decide si sale · 1 desde dónde · 2 cuántos impares.
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe en cada vértice cuántas líneas llegan.',
      generar(s) {
        const r = azar(s), c = casoRed(r, ['decide', 'desde', 'cuantos'][s % 3], 'a');
        return { pregunta: enun1(c), datos: [D_VERT, D_REGLA1], dibujo: figRed(c.R, {}), opciones: opciones1(c, r),
          solucion: { texto: `Vértices: ${gradosTxt(c.R, c.A)}. ${c.A.impares.length} impares${c.A.conexo ? '' : ' y figura en dos partes'}: ${respuesta1(c).toLowerCase()}.`, dibujo: figRed(c.R, { nums: 0 }) } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Contar los vértices impares» ----------
  // Cada respuesta la da analizar() sobre la red dibujada, y su «espera» la comprueba. Cuentas rehechas aparte (script de
  // la sesión en Python con los mismos dibujos): 15/15.
  const PIDE1 = { impares: '¿Cuántos vértices impares tiene?', sale: '¿Se puede dibujar de un solo trazo sin repetir líneas?', desde: '¿Desde qué vértice se debe empezar para dibujarla de un solo trazo?' };
  function ej1(o) {
    const A = analizar(o.red), resp = o.pide === 'impares' ? String(A.impares.length) : o.pide === 'sale' ? VERED[A.veredicto] : desdeTxt(A);
    const cierre = o.pide === 'impares' ? `Impares: ${lista(A.impares)}.` : !A.conexo ? 'La figura viene en dos partes: no sale de un trazo.'
      : A.impares.length === 0 ? 'Cero impares en una figura unida: sale y vuelve a su inicio; se puede empezar en cualquier vértice.'
        : A.impares.length === 2 ? `Dos impares en una figura unida, ${lista(A.impares.slice().sort())}: se empieza en uno y se termina en el otro.` : `${A.impares.length} impares: no sale sin repetir.`;
    USADOS.add(firma(o.red));
    CUENTAS.push({ idea: 1, titulo: o.titulo, pide: o.pide, aristas: o.red.aristas.map(e => [e[0], e[1]]), respuesta: resp });
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: `${o.enun} ${PIDE1[o.pide]}`, datos: o.datos || [D_VERT, D_REGLA1],
      figura: figRed(o.red, { objeto: o.objeto, pared: o.pared }), resp, espera: o.espera, alts: o.alts, letra: o.letra,
      sol: [{ texto: `Cuento las líneas de cada vértice${o.cruce ? '; el cruce sin punto no cuenta' : ''}.`, ecuacion: [gradosTxt(o.red, A)] }, { texto: cierre }].concat(o.mas || []) });
  }
  const EJEMPLOS_1 = [
    ej1({ nivel: 1, titulo: 'Un triángulo con cola', objeto: 'hoja', pide: 'impares', espera: '2',
      enun: 'Un triángulo dibujado en una hoja tiene una línea suelta que sale de A hasta D.',
      red: red('A:3,4.6:bi B:8,4.6:bd C:5.5,0.8:arriba D:0.8,2:ai', 'AB BC CA AD') }),
    ej1({ nivel: 1, titulo: 'Reja con una diagonal', objeto: 'reja', pide: 'sale', espera: VERED.abierto,
      enun: 'Una reja cuadrada tiene una diagonal soldada de A a C.',
      red: red('A:2.5,0.8 B:7.5,0.8 C:7.5,5.4 D:2.5,5.4', 'AB BC CD DA AC') }),
    ej1({ nivel: 1, titulo: 'La ventana de dos hojas', objeto: 'reja', pide: 'impares', espera: '2',
      enun: 'El marco de una ventana tiene una barra al medio, de E a F.',
      red: red('A:1.5,1 E:5,1:arriba B:8.5,1 C:8.5,5.2 F:5,5.2:abajo D:1.5,5.2', 'AE EB BC CF FD DA EF') }),
    ej1({ nivel: 1, titulo: 'Un marco con su cruz', objeto: 'reja', pide: 'sale', espera: VERED.no,
      enun: 'Una reja cuadrada tiene una cruz soldada en el centro O, que une los puntos medios de los lados.',
      red: red('A:2.5,0.6 E:5,0.6:arriba B:7.5,0.6 G:7.5,3:der C:7.5,5.4 F:5,5.4:abajo D:2.5,5.4 H:2.5,3:izq O:5,3:ad', 'AE EB BG GC CF FD DH HA EO OF HO OG') }),
    ej1({ nivel: 1, titulo: 'Dos triángulos sueltos', objeto: 'hoja', pide: 'sale', espera: VERED.no,
      enun: 'En una hoja hay dos triángulos que no se tocan.',
      red: red('A:0.8,5:bi B:4.2,5:bd C:2.5,1:arriba D:5.8,5:bi E:9.2,5:bd F:7.5,1:arriba', 'AB BC CA DE EF FD') }),
    ej1({ nivel: 2, titulo: 'La casita sin diagonales', objeto: 'hoja', pide: 'desde', espera: 'Desde A o desde B',
      enun: 'Una casita es un cuadrado con un techo encima: el techo va de A a E y de E a B.',
      red: red('E:5,0.5:arriba A:2.8,2.4:izq B:7.2,2.4:der C:7.2,5.6 D:2.8,5.6', 'AE EB AB BC CD DA') }),
    ej1({ nivel: 2, titulo: 'Diagonales que se cruzan', objeto: 'reja', pide: 'impares', espera: '4', cruce: true,
      enun: 'Una reja cuadrada tiene sus dos diagonales, que se cruzan en el centro sin soldar.',
      red: red('A:2.5,0.8 B:7.5,0.8 C:7.5,5.4 D:2.5,5.4', 'AB BC CD DA AC BD') }),
    ej1({ nivel: 2, titulo: 'La letra A de alambre', objeto: 'alambre', pide: 'sale', espera: VERED.no,
      enun: 'Una letra A de alambre: dos patas que se unen arriba en C y una barra soldada de P a Q.',
      red: red('C:5,0.6:arriba P:3.6,3.4:izq Q:6.4,3.4:der A:2.4,5.6:bi B:7.6,5.6:bd', 'CP PA CQ QB PQ') }),
    ej1({ nivel: 2, titulo: 'La reja de tres paños', objeto: 'reja', pide: 'impares', espera: '4',
      enun: 'Una reja rectangular tiene dos barras verticales, de B a F y de C a G, que la parten en tres paños.',
      red: red('A:1,1 B:3.67,1:arriba C:6.33,1:arriba D:9,1 H:9,5.2 G:6.33,5.2:abajo F:3.67,5.2:abajo E:1,5.2', 'AB BC CD DH HG GF FE EA BF CG') }),
    ej1({ nivel: 2, titulo: 'Dos cuadrados por una esquina', objeto: 'hoja', pide: 'desde', espera: 'Desde cualquier vértice',
      enun: 'Dos cuadrados dibujados en una hoja se tocan solo en la esquina E.',
      red: red('A:1,0.8 B:5,0.8:ad E:5,3.4:ad D:1,3.4 F:8.6,3.4 G:8.6,5.9 H:5,5.9:bi', 'AB BE ED DA EF FG GH HE') }),
    ej1({ nivel: 3, titulo: 'Una reja de cuatro paños', objeto: 'reja', pide: 'impares', espera: '4', letra: 'C',
      enun: 'Una reja cuadrada tiene una cruz soldada en O que la parte en cuatro paños iguales.',
      red: red('A:2.5,0.6 E:5,0.6:arriba B:7.5,0.6 G:7.5,3:der C:7.5,5.4 F:5,5.4:abajo D:2.5,5.4 H:2.5,3:izq O:5,3:ad', 'AE EB BG GC CF FD DH HA EO OF HO OG'.split(' ').concat([]).join(' ')),
      alts: [['9', 'cuenta todos los vértices'], ['5', 'cuenta los de 3 líneas o más, también O, que tiene 4'], ['4'], ['0', 'mira solo las esquinas'], ['2', 'cuenta solo las puntas de una barra']] }),
    ej1({ nivel: 3, titulo: 'El pentágono con su estrella', objeto: 'hoja', pide: 'sale', espera: VERED.cerrado, letra: 'A', cruce: true,
      enun: 'Un pentágono tiene dibujadas sus cinco diagonales; se cruzan entre ellas sin formar vértices.',
      red: red('A:5,0.4:arriba B:8.7,3.1:der C:7.3,5.8:bd D:2.7,5.8:bi E:1.3,3.1:izq', 'AB BC CD DE EA AC AD BD BE CE'),
      alts: [[VERED.cerrado], [VERED.abierto, 'pide 2 impares, y aquí no hay ninguno'], ['No: las diagonales se cruzan', 'toma los cruces como vértices'], ['No: tiene 10 líneas', 'decide por el número de líneas, no por los vértices'], ['Solo levantando el lápiz', 'olvida que la figura está unida y sin impares']] }),
    ej1({ nivel: 3, titulo: 'Un cuadrado con antena', objeto: 'alambre', pide: 'desde', espera: 'Desde D o desde G', letra: 'E',
      enun: 'Un cuadrado de alambre tiene la diagonal de B a D y una antena que sale de B hasta G.',
      red: red('A:2.2,1.6 B:6.4,1.6:arriba G:9.2,0.5:ad C:6.4,5.6 D:2.2,5.6', 'AB BC CD DA BD BG'),
      alts: [['Desde B', 'elige el vértice con más líneas, que tiene 4'], ['Desde A o desde C', 'elige esquinas con 2 líneas'], ['Desde B o desde D', 'olvida que la punta de la antena tiene 1 línea'], ['Desde cualquier vértice', 'pide 0 impares'], ['Desde D o desde G']] }),
    ej1({ nivel: 3, titulo: 'Dos marcos y una varilla', objeto: 'reja', pared: false, pide: 'impares', espera: '2', letra: 'D',
      enun: 'Dos marcos cuadrados están unidos por una varilla que va de la esquina B a la esquina E.',
      red: red('A:0.6,1.4 B:3.8,1.4:arriba C:3.8,4.6 D:0.6,4.6 E:6.2,1.4:arriba F:9.4,1.4 G:9.4,4.6 H:6.2,4.6', 'AB BC CD DA EF FG GH HE BE'),
      alts: [['8', 'cuenta todas las esquinas'], ['0', 'mira cada marco por separado, sin la varilla'], ['4', 'suma 2 por cada punta de la varilla'], ['2']] }),
    ej1({ nivel: 3, titulo: 'Tres paños con diagonal', objeto: 'reja', pide: 'desde', espera: 'Desde C o desde F', letra: 'B',
      enun: 'Una reja de tres paños tiene barras de B a F y de C a G, y una diagonal soldada de B a G.',
      red: red('A:1,1 B:3.67,1:arriba C:6.33,1:arriba D:9,1 H:9,5.2 G:6.33,5.2:abajo F:3.67,5.2:abajo E:1,5.2', 'AB BC CD DH HG GF FE EA BF CG BG'),
      alts: [['Desde B o desde G', 'elige los de 4 líneas, que son pares'], ['Desde C o desde F'], ['Desde A o desde H', 'elige dos esquinas opuestas'], ['Desde cualquier vértice', 'pide 0 impares'], [VERED.no, 'cuenta 4 impares, como sin la diagonal']] }),
  ];
  unTrazo.ejemplos = EJEMPLOS_1;

  // ====================================================================================================================
  // ---------- Armadores de redes con medidas (ideas 2 y 3) ----------
  // Cada armador devuelve una red con el largo de cada tramo y vértices dibujados a escala dentro de un ancho de 10.
  const LETRAS = 'ABCDEFGHJKLMNPQSUVWXYZ'.split('');
  function escalar(W, H, maxW = 7.6, maxH = 5.0) { const k = Math.min(maxW / W, maxH / H); return { k, x0: 5 - W * k / 2, y0: 0.8 + (maxH - H * k) / 2 }; }
  // Rectángulo a × b con n paños (barras verticales iguales). Arriba A, B, C…; abajo siguen las letras.
  function panos(n, a, b) {
    const E = escalar(a, b), w = a / n, top = LETRAS.slice(0, n + 1), bot = LETRAS.slice(n + 1, 2 * n + 2);
    const nodos = [], aristas = [];
    for (let i = 0; i <= n; i++) {
      nodos.push({ id: top[i], x: E.x0 + i * w * E.k, y: E.y0, lado: i === 0 ? 'ai' : i === n ? 'ad' : 'arriba' });
      nodos.push({ id: bot[i], x: E.x0 + i * w * E.k, y: E.y0 + b * E.k, lado: i === 0 ? 'bi' : i === n ? 'bd' : 'abajo' });
    }
    for (let i = 0; i < n; i++) aristas.push([top[i], top[i + 1], w], [bot[i], bot[i + 1], w]);
    for (let i = 0; i <= n; i++) aristas.push([top[i], bot[i], b]);
    // Rotulados: la fila de arriba y la primera barra; las demás son iguales a esas (el enunciado lo dice).
    const sinRotulo = [];
    for (let i = 0; i < n; i++) sinRotulo.push([bot[i], bot[i + 1]].sort().join(''));
    for (let i = 1; i <= n; i++) sinRotulo.push([top[i], bot[i]].sort().join(''));
    return { nodos, aristas, sinRotulo };
  }
  // Ventana a × b con su cruz soldada al centro O: A, E, B arriba; H, O, G al medio; D, F, C abajo.
  function cruz(a, b) {
    const E = escalar(a, b), X = u => E.x0 + u * E.k, Y = v => E.y0 + v * E.k;
    const p = { A: [0, 0, 'ai'], E: [a / 2, 0, 'arriba'], B: [a, 0, 'ad'], H: [0, b / 2, 'izq'], O: [a / 2, b / 2, 'ad'], G: [a, b / 2, 'der'], D: [0, b, 'bi'], F: [a / 2, b, 'abajo'], C: [a, b, 'bd'] };
    const nodos = Object.entries(p).map(([id, [x, y, lado]]) => ({ id, x: X(x), y: Y(y), lado }));
    const aristas = [['A', 'E', a / 2], ['E', 'B', a / 2], ['D', 'F', a / 2], ['F', 'C', a / 2], ['A', 'H', b / 2], ['H', 'D', b / 2], ['B', 'G', b / 2], ['G', 'C', b / 2], ['E', 'O', b / 2], ['O', 'F', b / 2], ['H', 'O', a / 2], ['O', 'G', a / 2]];
    // Rotulados: AE y EB arriba, AH y HD a la izquierda; la cruz une los puntos medios, así que los demás se deducen.
    return { nodos, aristas, sinRotulo: ['DF', 'CF', 'BG', 'CG', 'EO', 'FO', 'HO', 'GO'] };
  }
  // Rectángulo a × b con sus dos diagonales soldadas en O (cada mitad mide m).
  function diagonales(a, b, m) {
    const E = escalar(a, b), X = u => E.x0 + u * E.k, Y = v => E.y0 + v * E.k;
    const nodos = [{ id: 'A', x: X(0), y: Y(0), lado: 'ai' }, { id: 'B', x: X(a), y: Y(0), lado: 'ad' }, { id: 'C', x: X(a), y: Y(b), lado: 'bd' }, { id: 'D', x: X(0), y: Y(b), lado: 'bi' }, { id: 'O', x: X(a / 2), y: Y(b / 2), lado: 'arriba' }];
    // Las cuatro mitades miden lo mismo: el dibujo rotula dos opuestas (AO y CO) y el enunciado dice que son iguales.
    return { nodos, aristas: [['A', 'B', a], ['B', 'C', b], ['C', 'D', a], ['D', 'A', b], ['A', 'O', m], ['B', 'O', m], ['C', 'O', m], ['D', 'O', m]], sinRotulo: ['BO', 'DO'], fLargo: { AO: 0.35, CO: 0.35 } };
  }
  // Estrella: ramas que salen de O con los largos dados, a una sola escala (antes se alargaban las cortas y una rama de
  // 1 cm se veía más larga que una de 2 cm). Con 2 ramas forma una L; con 3, una T; con 4, una cruz; con 5, la cruz con dos ramas arriba; con más, un abanico.
  // Hasta 5 ramas, las más largas van a los lados, donde el dibujo tiene más sitio; la medida va escrita en cada rama.
  function estrella(largos) {
    const n = largos.length, sitios = n === 2 ? [Math.PI, -Math.PI / 2] : n === 3 ? [0, Math.PI, -Math.PI / 2] : n === 4 ? [0, Math.PI, Math.PI / 2, -Math.PI / 2] : n === 5 ? [0, Math.PI, Math.PI / 2, -3 * Math.PI / 4, -Math.PI / 4] : null;
    const orden = largos.map((l, i) => i).sort((p, q) => largos[q] - largos[p] || p - q);
    const ang = largos.map((l, i) => (sitios && n > 2 ? sitios[orden.indexOf(i)] : sitios ? sitios[i] : Math.PI + (Math.PI * 2 * i) / n));
    const px = largos.map((l, i) => l * Math.cos(ang[i])), py = largos.map((l, i) => l * Math.sin(ang[i]));
    const x0 = Math.min(0, ...px), x1 = Math.max(0, ...px), y0 = Math.min(0, ...py), y1 = Math.max(0, ...py);
    const k = Math.min(1.2, 7.4 / Math.max(1e-9, x1 - x0), 4.6 / Math.max(1e-9, y1 - y0)), ox = 5 - k * (x0 + x1) / 2, oy = 3.3 - k * (y0 + y1) / 2;
    const abajo = ang.some(t => Math.sin(t) > 0.5), nodos = [{ id: 'O', x: ox, y: oy, lado: abajo ? 'bd' : 'abajo' }], aristas = [];
    largos.forEach((l, i) => {
      const t = ang[i], id = LETRAS[i];
      nodos.push({ id, x: ox + k * px[i], y: oy + k * py[i], lado: Math.abs(Math.cos(t)) > 0.5 ? (Math.cos(t) < 0 ? 'izq' : 'der') : (Math.sin(t) < 0 ? 'arriba' : 'abajo') });
      aristas.push(['O', id, l]);
    });
    // La medida de cada rama va hacia su punta, lejos del centro donde se juntan todas.
    return { nodos, aristas, fLargo: 0.72 };
  }
  // Rectángulo a × b con un triángulo encima (techo de lados t): la casita. Techo en E.
  function casita(a, b, t) {
    const E = escalar(a, b + Math.sqrt(Math.max(0.01, t * t - a * a / 4))), X = u => E.x0 + u * E.k, alto = Math.sqrt(Math.max(0.01, t * t - a * a / 4)), Y = v => E.y0 + (v + alto) * E.k;
    const nodos = [{ id: 'E', x: X(a / 2), y: Y(-alto), lado: 'arriba' }, { id: 'A', x: X(0), y: Y(0), lado: 'izq' }, { id: 'B', x: X(a), y: Y(0), lado: 'der' }, { id: 'C', x: X(a), y: Y(b), lado: 'bd' }, { id: 'D', x: X(0), y: Y(b), lado: 'bi' }];
    return { nodos, aristas: [['A', 'E', t], ['E', 'B', t], ['A', 'B', a], ['B', 'C', b], ['C', 'D', a], ['D', 'A', b]] };
  }
  // Cuadrícula de f filas × c columnas de cuadros de lado l.
  function cuadricula(f, c, l) {
    const E = escalar(c * l, f * l), nodos = [], aristas = [], id = (i, j) => LETRAS[i * (c + 1) + j];
    for (let i = 0; i <= f; i++) for (let j = 0; j <= c; j++) nodos.push({ id: id(i, j), x: E.x0 + j * l * E.k, y: E.y0 + i * l * E.k, lado: i === 0 ? (j === 0 ? 'ai' : j === c ? 'ad' : 'arriba') : i === f ? (j === 0 ? 'bi' : j === c ? 'bd' : 'abajo') : j === 0 ? 'izq' : j === c ? 'der' : 'ad' });
    for (let i = 0; i <= f; i++) for (let j = 0; j < c; j++) aristas.push([id(i, j), id(i, j + 1), l]);
    for (let i = 0; i < f; i++) for (let j = 0; j <= c; j++) aristas.push([id(i, j), id(i + 1, j), l]);
    return { nodos, aristas };
  }
  const sumaL = R => R.aristas.reduce((s, e) => s + e[2], 0);
  const cm = v => `${num(v)} cm`;
  // Opciones numéricas: la correcta y los distractores con su error y su siFuera, sin repetir valores.
  function opsNum(correcta, ds, u = 'cm') {
    const t = v => `${num(v)} ${u}`, vistos = new Set([t(correcta)]), out = [{ id: 'c', texto: t(correcta), correcta: true }];
    for (const d of ds) { if (!Number.isFinite(d.valor) || d.valor <= 0 || vistos.has(t(d.valor)) || out.length >= 4) continue; vistos.add(t(d.valor)); out.push({ id: d.id, texto: t(d.valor), error: d.error, siFuera: d.siFuera }); }
    return out;
  }
  // Alternativas A a E de un ejemplo de nivel 3: la correcta en la letra pedida, las demás en orden creciente.
  function altsNum(correcta, ds, letra, u = 'cm') {
    const t = v => `${num(v)} ${u}`, vistos = new Set([t(correcta)]), malas = [];
    for (const d of ds) if (Number.isFinite(d[0]) && d[0] > 0 && !vistos.has(t(d[0]))) { vistos.add(t(d[0])); malas.push([t(d[0]), d[1]]); }
    malas.sort((x, y) => parseFloat(x[0].replace(',', '.')) - parseFloat(y[0].replace(',', '.')));
    const k = 'ABCDE'.indexOf(letra), fila = malas.slice(0, 4);
    if (fila.length < 4 || k < 0) throw new Error(`alternativas: faltan distractores para ${t(correcta)}`);
    fila.splice(k, 0, [t(correcta)]);
    return fila;
  }
  // Lo repetido, dicho en palabras: «E–O–F (4 cm)».
  const caminoTxt = (R, c) => { const l = c.slice(1).reduce((s, x, k) => s + R.aristas.find(e => clave(e[0], e[1]) === clave(c[k], x))[2], 0); return `${c.join('–')} (${cm(l)})`; };

  // ====================================================================================================================
  // ---------- Idea 2: repetir lo menos posible ----------
  // Objeto: el dibujo de una ventana de 6 × 4 cm con su cruz, en una hoja (rm-trazos, objeto «hoja»). Cambia: qué palo
  // se repite. · Permanece: las 12 líneas y sus medidas (L = 30 cm). · Progresa: los impares que quedan. · Se reserva:
  // volver al punto de partida (Predice: 40 cm). · Debe verse: el tramo repetido al lado del original, en turquesa.
  const VENT = cruz(6, 4);
  const REPS = { nada: [], medio: [['E', 'O']], vertical: [['E', 'O'], ['O', 'F']], horizontal: [['H', 'O'], ['O', 'G']] };
  const NOMBRE_REP = { nada: 'Nada', medio: 'Medio palo vertical', vertical: 'El palo vertical', horizontal: 'El palo horizontal' };
  const conRep = (R, rep) => ({ nodos: R.nodos, aristas: R.aristas.concat(rep.map(([a, b]) => [a, b, R.aristas.find(e => clave(e[0], e[1]) === clave(a, b))[2]])) });
  const largoRep = (R, rep) => rep.reduce((s, [a, b]) => s + R.aristas.find(e => clave(e[0], e[1]) === clave(a, b))[2], 0);
  const juego2 = v => { const R2 = conRep(VENT, REPS[v.rep]), A = analizar(R2); return { A, R: largoRep(VENT, REPS[v.rep]), sale: A.impares.length <= 2 }; };
  const M_ABIERTO = minimo(VENT, { tipo: 'libre' }), M_CERRADO = minimo(VENT, { tipo: 'cerrado' });
  if (sumaL(VENT) !== 30 || M_ABIERTO.T !== 34 || M_CERRADO.T !== 40) throw new Error('ventana de la idea 2');
  USADOS.add(firma(VENT));
  function dibujoJ2(v) {
    const j = juego2(v);
    return figRed(conRep(VENT, []), { objeto: 'hoja', nums: 0, largos: 'cm', rep: REPS[v.rep], numsDe: conRep(VENT, REPS[v.rep]), etiquetas: false });
  }
  const D_REGLA2 = 'Repetir un tramo suma una línea a cada una de sus dos puntas.';

  // Casos al azar de «Así se resuelve» y «Ahora tú»: abierto (ventana con cruz), cerrado (ventana con cruz) y paños.
  function caso2(r, tipo, quien) {
    for (let i = 0; i < 200; i++) {
      let R, modo;
      if (tipo === 'panos') { const n = r.ent(2, 4), w = r.ent(2, 4), b = r.ent(2, 5); if (w === b || n * w > 2.5 * b) continue; R = panos(n, n * w, b); modo = { tipo: r() < 0.5 ? 'libre' : 'cerrado' }; R.desc = `Un rectángulo de ${n * w} × ${b} cm tiene ${n - 1 === 1 ? 'una barra que lo parte' : `${n - 1} barras que lo parten`} en ${n} paños de ${w} cm de ancho.`; }
      else { const a = 2 * r.ent(2, 6), b = 2 * r.ent(1, 4); if (a <= b || a > 2 * b) continue; R = cruz(a, b); modo = { tipo: tipo === 'cerrado' ? 'cerrado' : 'libre' }; R.desc = `Una ventana de ${a} × ${b} cm tiene su cruz, que une los puntos medios de los lados.`; }
      if (USADOS.has(firma(R) + modo.tipo) || (quien && !toca(firma(R) + modo.tipo, quien))) continue;
      return { R, modo, M: minimo(R, modo), L: sumaL(R) };
    }
    throw new Error('caso2');
  }
  const enun2 = c => `${c.R.desc} Se dibuja sin levantar el lápiz ${c.modo.tipo === 'cerrado' ? 'y vuelve a su punto de partida' : 'con inicio y final libres'}. ¿Cuál es el menor recorrido del lápiz?`;
  // El peor emparejamiento útil (para el distractor de «repetir lo largo»): repite el camino más largo entre impares.
  function repLargo(c) {
    const { D } = distancias(c.R), S = c.M.impares;
    if (S.length < 2) return null;
    if (c.modo.tipo === 'libre') { let m = 0; for (const a of S) for (const b of S) if (a < b) m = Math.max(m, D[a][b]); return S.length === 2 ? null : c.L + m; }
    let peor = 0;
    const todos = (xs, acc) => { if (!xs.length) { peor = Math.max(peor, acc); return; } const [a, ...r] = xs; r.forEach((b, i) => todos(r.filter((_, j) => j !== i), acc + D[a][b])); };
    todos(S, 0);
    return c.L + peor;
  }
  function distractores2(c) {
    const ds = [
      { id: 'L', valor: c.L, error: 'TP-17', siFuera: `Bien la suma de todas las líneas, ${cm(c.L)}. Pero con ${c.M.impares.length} vértices impares no sale sin repetir: falta sumar lo repetido.` },
      { id: 'largo', valor: repLargo(c), error: 'TP-15', siFuera: 'Bien que repites tramos para unir los impares. Pero elegiste caminos largos: entre dos impares se repite el camino más corto.' },
    ];
    if (c.modo.tipo === 'cerrado') ds.push({ id: 'abierto', valor: minimo(c.R, { tipo: 'libre' }).T, error: 'TP-16', siFuera: 'Bien la cuenta del trazo que empieza y termina en impares. Pero aquí debe volver a su inicio: hay que emparejar todos los impares.' });
    else ds.push({ id: 'cerrado', valor: minimo(c.R, { tipo: 'cerrado' }).T, error: 'TP-16', siFuera: 'Bien que emparejas impares. Pero el lápiz no tiene que volver: dos impares pueden quedar como inicio y final.' });
    ds.push({ id: 'doble', valor: 2 * c.L, error: 'TP-18', siFuera: `Bien que algo se repite. Pero no todo: solo los tramos que unen vértices impares.` });
    return ds;
  }
  function pasos2(c) {
    const { R, M, L, modo } = c, pares = M.caminos.map(x => caminoTxt(R, x));
    return [
      { tipo: 'pide', texto: `Piden el recorrido más corto del lápiz, T, que pasa por todas las líneas${modo.tipo === 'cerrado' ? ' y vuelve a su punto de partida' : ''}.` },
      { tipo: 'datos', texto: `Sumo todas las líneas una vez y marco los vértices impares.`, ecuacion: ['L = ', cm(L), ' · ', O('impares'), `: ${lista(M.impares)}`], dibujo: figRed(R, { nums: 0, largos: 'cm' }) },
      { tipo: 'regla', texto: modo.tipo === 'cerrado' ? 'Para volver al inicio no puede quedar ningún impar: los uno de dos en dos, repitiendo el camino más corto entre ellos.' : 'Dos impares pueden quedar como inicio y final; los demás los uno de dos en dos por el camino más corto.' },
      { tipo: 'cuentas', texto: pares.length ? `Repito ${lista(pares)}.` : 'No hace falta repetir nada.', ecuacion: [LT.T, ' = L + ', LT.R, ` = ${num(L)} + ${num(M.R)} = `, F(cm(M.T))], dibujo: figRed(R, { nums: false, largos: 'cm', rep: M.rep }) },
      { tipo: 'sentido', texto: `Cualquier otro camino entre esos impares es más largo, y menos que ${cm(L)} no se puede: cada línea se dibuja al menos una vez.` },
    ];
  }

  const minimo2 = {
    id: 'recorrido-minimo',
    titulo: 'Repetir lo menos posible',
    pregunta: 'Si una figura no sale de un trazo, ¿cuánto es lo menos que se repite?',
    temas: ['Longitud mínima de un recorrido'],
    pieza: PZ,
    aprendizaje: 'El recorrido es todo lo dibujado más lo repetido; se repiten los caminos más cortos que emparejan vértices impares.',
    actividad: 'Elegir qué palo de la ventana se dibuja dos veces.',
    // Lee: el dibujo de la ventana, L y la idea de repetir. No dice qué pasa si debe volver al inicio (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Dibujar la ventana', texto: 'Rosa quiere dibujar una ventana de 6 × 4 cm con su cruz sin levantar el plumón. Tiene cuatro vértices impares, en los puntos medios de los lados: así no sale de un solo trazo.',
          pieza: PZ, dibujo: figRed(VENT, { objeto: 'hoja', largos: 'cm', nums: 0, etiquetas: false }) },
        { titulo: 'Repetir un tramo', texto: 'Si el plumón pasa dos veces por un tramo, ese tramo cuenta doble. A cada una de sus dos puntas le llega una línea más: las dos cambian de impar a par, o de par a impar.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige qué tramo se repite. Mira cuántos impares quedan y cuánto recorre el plumón en total: todas las líneas, que suman 30 cm, más lo repetido.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Elige qué tramo de la ventana dibuja Rosa dos veces. Busca que la ventana salga de un trazo con el menor recorrido.',
      mision: {
        texto: 'Logra que salga de un trazo repitiendo lo menos posible.',
        logrado: v => { const j = juego2(v); return j.sale && j.R === M_ABIERTO.R; },
        bien: ['Listo: con el palo más corto quedan 2 impares, el inicio y el final.'],
      },
      voz: 'Repetir cambia dos vértices a la vez.',
      leyenda: [
        { s: O('3'), t: 'vértice impar: llegan 3 líneas' },
        { s: Q('═'), t: 'tramo que se dibuja dos veces' },
        { s: LT.R, t: 'largo de lo repetido' },
      ],
      controles: [{ id: 'rep', etiqueta: 'Se repite', opciones: Object.keys(REPS).map(k => ({ valor: k, texto: NOMBRE_REP[k] })) }],
      dibujo: v => dibujoJ2(v),
      lectura: v => { const j = juego2(v); return [LT.R, ` = ${cm(j.R)}: quedan ${j.A.impares.length} impares`].concat(j.sale ? [' y ', LT.T, ` = ${cm(30 + j.R)}`] : []); },
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora Rosa debe terminar en el mismo punto donde empezó. ¿Cuál es el menor recorrido del plumón para dibujar la ventana con su cruz?',
      datos: ['Ventana de 6 cm de ancho y 4 cm de alto.', 'La cruz une los puntos medios de los lados.', 'Todas las líneas, una vez, suman L = 30 cm.'],
      voz: 'Para volver, ¿cuántos impares pueden quedar?',
      opciones: opsNum(40, [
        { id: 'abierto', valor: 34, error: 'TP-16', siFuera: 'Bien que repites el palo corto: así sale de un trazo. Pero quedan 2 impares y el trazo termina lejos del inicio; para volver no debe quedar ninguno.' },
        { id: 'L', valor: 30, error: 'TP-17', siFuera: 'Bien la suma de todas las líneas, 30 cm. Pero con 4 impares no sale sin repetir nada.' },
        { id: 'doble', valor: 60, error: 'TP-18', siFuera: 'Bien que hay que repetir. Pero no todo: solo los caminos que unen los impares de dos en dos.' },
      ]),
      dibujo: figRed(VENT, { objeto: 'hoja', largos: 'cm', etiquetas: false }),
      revelar: figRed(VENT, { objeto: 'hoja', largos: 'cm', nums: 0, etiquetas: false, rep: M_CERRADO.rep }),
      coincide: 'Coincide: para volver hay que emparejar los 4 impares, y lo más corto es repetir 10 cm.',
      noCoincide: 'Revisemos cuántos impares pueden quedar si el trazo vuelve a su inicio.',
    },
    mira: {
      haz: ['Marca los impares', 'Une los impares', 'Suma el recorrido'],
      pieza: PZ,
      datos: figRed(VENT, { objeto: 'hoja', largos: 'cm', nums: 1, rep: M_CERRADO.rep, repDesde: 3 }).datos,
      voz: 'Cada impar necesita pareja.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Todas las líneas una vez suman 30 cm: 20 del marco y 10 de la cruz.', ecuacion: ['L = 20 + 4 + 6 = 30 cm'] },
        { estado: { corte: 1 }, texto: ['Los puntos medios E, F, G y H reciben 3 líneas: son ', O('impares'), '. El centro O recibe 4.'], ecuacion: [O('impares'), ' = 4'] },
        { estado: { corte: 2 }, texto: 'Para volver no puede quedar ningún impar. Se unen de dos en dos por lo más corto: E con F por el palo vertical, 4 cm, y G con H por el horizontal, 6 cm.', ecuacion: [LT.R, ' = 4 + 6 = 10 cm'] },
        { estado: { corte: 3 }, texto: 'El plumón recorre todas las líneas y además lo repetido.', ecuacion: [LT.T, ' = L + ', LT.R, ' = 30 + 10 = ', F('40 cm')] },
      ],
    },
    regla: {
      texto: 'Si la figura no sale de un trazo, se repiten tramos: el recorrido T es todo lo dibujado, L, más lo repetido, R. Repetir un camino entre dos impares los vuelve pares. Para volver, se unen todos de dos en dos por lo más corto. Si el final es libre, dos se dejan: son el inicio y el final.',
      ecuacion: [LT.T, ' = L + ', LT.R],
      dibujo: figRed(VENT, { objeto: 'hoja', largos: 'cm', nums: 0, rep: M_ABIERTO.rep, etiquetas: false }),
      condicion: 'lo repetido son los caminos más cortos entre impares, y se cuenta su largo, no cuántos tramos son.',
      voz: 'Se repite lo más corto.',
    },
    // En el mundo (4k): el problema del cartero de Kwan Mei-Ko (1960).
    mundo: {
      hecho: 'Un cartero no quiere caminar de más',
      parrafos: [
        'En 1960, el matemático chino Kwan Mei-Ko se preguntó cómo un cartero recorre todas las calles de su zona y vuelve a la oficina caminando lo menos posible. Por eso se lo llama el problema del cartero chino.',
        'La respuesta es la de la ventana: se ubican las esquinas impares, donde llega un número impar de calles, y se repiten las cuadras más cortas que las unen de dos en dos. De ese problema salieron los de rutas de vehículos, como los de las entregas.',
      ],
      pregunta: {
        texto: 'Si una zona no tiene ninguna esquina impar, ¿cuántas cuadras repite el cartero?',
        opciones: [
          { id: 'c', texto: 'Ninguna', correcta: true },
          { id: 'una', texto: 'Una, la más corta', error: 'TP-15', siFuera: 'Bien que buscas la cuadra más corta. Pero sin esquinas impares no hay nada que emparejar: el recorrido sale y vuelve sin repetir.' },
          { id: 'todas', texto: 'Todas, porque debe volver', error: 'TP-18', siFuera: 'Bien que debe volver a la oficina. Pero con todas las esquinas pares, cada calle que entra a una esquina tiene otra para salir.' },
        ],
        porque: 'Sin esquinas impares, en cada esquina hay una calle para salir por cada calle que llega. El cartero recorre todo una sola vez y termina donde empezó.',
      },
      // Fuente leída (23 dic): arXiv:2311.17772, introducción: Kwan Mei-Ko estudió primero el problema, en 1960 (Acta
      // Mathematica Sinica 10, 263; en inglés, Chinese Mathematics 1, 273, 1962); de él salen las rutas de vehículos.
      fuente: 'A. Banerjee y otros, arXiv:2311.17772 (2023), que citan a Kwan Mei-Ko, Acta Mathematica Sinica 10 (1960).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso2(r, ['abierto', 'cerrado', 'panos'][s % 3], 'r');
        return { enunciado: enun2(c), datos: [D_REGLA2, D_TLR], dibujo: figRed(c.R, { largos: 'cm' }), pasos: pasos2(c), respuesta: [F(cm(c.M.T))] };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 ventana abierta · 1 ventana cerrada · 2 paños.
    ahoraTu: {
      pieza: PZ,
      voz: 'Marca los impares y únelos por lo más corto.',
      generar(s) {
        const r = azar(s), c = caso2(r, ['abierto', 'cerrado', 'panos'][s % 3], 'a');
        return { pregunta: enun2(c), datos: [D_REGLA2, D_TLR], dibujo: figRed(c.R, { largos: 'cm' }), opciones: opsNum(c.M.T, distractores2(c)),
          solucion: { texto: `L = ${cm(c.L)}; impares: ${lista(c.M.impares)}. Se repite ${c.M.R ? lista(c.M.caminos.map(x => caminoTxt(c.R, x))) : 'nada'}: T = ${num(c.L)} + ${num(c.M.R)} = ${cm(c.M.T)}.`, dibujo: figRed(c.R, { largos: 'cm', nums: 0, rep: c.M.rep }) } };
      },
    },
  };

  // ---------- Ejemplos de «Repetir lo menos posible» ----------
  // T lo da minimo() sobre la red dibujada; su «espera» lo comprueba. Cuentas rehechas aparte (script de la sesión): 15/15.
  const PIDE2 = { libre: 'con inicio y final libres', cerrado: 'y vuelve a su punto de partida' };
  function ej2(o) {
    const M = minimo(o.red, { tipo: o.modo }), L = sumaL(o.red), c = { R: o.red, M, L, modo: { tipo: o.modo } };
    USADOS.add(firma(o.red) + o.modo);
    CUENTAS.push({ idea: 2, titulo: o.titulo, modo: o.modo, aristas: o.red.aristas, respuesta: cm(M.T) });
    const rep = M.caminos.map(x => caminoTxt(o.red, x));
    let alts;
    if (o.letra) alts = altsNum(M.T, distractores2(c).map(d => [d.valor, { L: 'suma las líneas sin repetir nada', largo: 'repite caminos largos', abierto: 'deja dos impares sin unir, como si no volviera', cerrado: 'une todos los impares, como si volviera', doble: 'repite todas las líneas' }[d.id]]).concat(o.extra || []), o.letra);
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: `${o.enun} Se dibuja sin levantar el lápiz ${PIDE2[o.modo]}. ¿Cuál es el menor recorrido del lápiz?`,
      datos: [D_REGLA2, D_TLR], figura: figRed(o.red, { objeto: o.objeto || 'hoja', largos: 'cm', etiquetas: o.etiquetas }), resp: cm(M.T), espera: o.espera, alts, letra: o.letra,
      sol: [
        { texto: `Todas las líneas suman ${cm(L)}. Impares: ${M.impares.length ? lista(M.impares) : 'ninguno'}.` },
        { texto: !rep.length ? (M.impares.length ? `Con final libre, ${lista(M.impares)} quedan como inicio y final: no hace falta repetir nada.` : 'No hace falta repetir nada.')
          : o.modo === 'cerrado' ? `Para volver no puede quedar ningún impar: los uno de dos en dos por lo más corto y repito ${lista(rep)}.`
            : `Con final libre, ${lista(M.libres)} quedan como inicio y final; uno los demás por lo más corto y repito ${lista(rep)}.`, ecuacion: ['T = ', `${num(L)} + ${num(M.R)} = `, F(cm(M.T))] },
      ] });
  }
  const EJEMPLOS_2 = [
    ej2({ nivel: 1, titulo: 'Rectángulo con diagonal', modo: 'libre', espera: '19 cm', enun: 'Un rectángulo de 4 × 3 cm tiene dibujada una diagonal de 5 cm.',
      red: (() => { const R = panos(1, 4, 3); R.aristas.push(['A', 'D', 5]); return R; })() }),
    ej2({ nivel: 1, titulo: 'Dos paños que vuelven', modo: 'cerrado', espera: '28 cm', enun: 'Un rectángulo de 6 × 4 cm tiene una barra al medio que lo parte en dos paños.', red: panos(2, 6, 4) }),
    ej2({ nivel: 1, titulo: 'La ventana cuadrada', modo: 'libre', espera: '28 cm', enun: 'Una ventana cuadrada de 4 cm de lado tiene su cruz.', red: cruz(4, 4) }),
    ej2({ nivel: 1, titulo: 'La casita sin repetir', modo: 'libre', espera: '22 cm', enun: 'Una casita es un cuadrado de 4 cm con un techo de dos lados de 3 cm.', red: casita(4, 4, 3) }),
    ej2({ nivel: 1, titulo: 'La casita que vuelve', modo: 'cerrado', espera: '26 cm', enun: 'Una casita es un cuadrado de 4 cm con un techo de dos lados de 3 cm.', red: casita(4, 4, 3) }),
    ej2({ nivel: 2, titulo: 'Una ventana más grande', modo: 'libre', espera: '48 cm', enun: 'Una ventana de 8 × 6 cm tiene su cruz.', red: cruz(8, 6) }),
    ej2({ nivel: 2, titulo: 'Tres paños abiertos', modo: 'libre', espera: '26 cm', enun: 'Un rectángulo de 6 × 3 cm tiene dos barras que lo parten en tres paños de 2 cm de ancho.', red: panos(3, 6, 3) }),
    ej2({ nivel: 2, titulo: 'Tres paños cerrados', modo: 'cerrado', espera: '28 cm', enun: 'Un rectángulo de 6 × 3 cm tiene dos barras que lo parten en tres paños de 2 cm de ancho.', red: panos(3, 6, 3) }),
    ej2({ nivel: 2, titulo: 'Diagonales soldadas', modo: 'libre', espera: '54 cm', enun: 'Un rectángulo de 8 × 6 cm tiene sus dos diagonales soldadas en el centro; cada mitad mide 5 cm.', red: diagonales(8, 6, 5) }),
    ej2({ nivel: 2, titulo: 'La estrella de tres ramas', modo: 'libre', espera: '11 cm', enun: 'Tres varillas de 2, 3 y 4 cm salen del mismo punto O.', red: estrella([2, 3, 4]), objeto: 'alambre' }),
    ej2({ nivel: 3, titulo: 'Diagonales que vuelven', modo: 'cerrado', espera: '60 cm', letra: 'D', enun: 'Un rectángulo de 8 × 6 cm tiene sus dos diagonales soldadas en el centro; cada mitad mide 5 cm.', red: diagonales(8, 6, 5) }),
    ej2({ nivel: 3, titulo: 'Una cuadrícula de 2 × 3', modo: 'libre', espera: '19 cm', letra: 'A', enun: 'Una cuadrícula de 2 filas y 3 columnas tiene cuadros de 1 cm de lado.', red: cuadricula(2, 3, 1), extra: [[21, 'repite cuatro tramos en vez de dos'], [23, 'repite los tramos de un lado entero']] }),
    ej2({ nivel: 3, titulo: 'Cuatro paños que vuelven', modo: 'cerrado', espera: '44 cm', letra: 'E', enun: 'Un rectángulo de 8 × 4 cm tiene tres barras que lo parten en cuatro paños de 2 cm de ancho.', red: panos(4, 8, 4) }),
    ej2({ nivel: 3, titulo: 'La estrella de cuatro ramas', modo: 'cerrado', espera: '24 cm', letra: 'B', enun: 'Cuatro varillas de 1, 2, 4 y 5 cm salen del mismo punto O.', red: estrella([1, 2, 4, 5]), objeto: 'alambre', extra: [[21, 'repite solo las dos ramas más largas'], [13, 'repite solo la rama más corta']] }),
    ej2({ nivel: 3, titulo: 'Ventana alargada', modo: 'cerrado', espera: '56 cm', letra: 'C', enun: 'Una ventana de 10 × 4 cm tiene su cruz.', red: cruz(10, 4), extra: [[52, 'repite solo el palo horizontal']] }),
  ];
  minimo2.ejemplos = EJEMPLOS_2;

  // ====================================================================================================================
  // ---------- Idea 3: inicio y final obligados ----------
  // Objeto: una hormiga en una estructura de alambre de dos paños (rm-trazos, objeto «alambre»). Cambia: dónde empieza
  // y dónde termina. · Permanece: las líneas y sus medidas (L = 24 cm). · Progresa: lo que repite. · Se reserva: la T de
  // alambre de A a B (Predice: 16 cm). · Debe verse: qué vértices cambian de paridad al fijar el inicio y el final.
  const ALAMBRE = panos(2, 6, 4);
  const ALAMBRE_IDS = ALAMBRE.nodos.map(n => n.id).sort();
  const juego3 = v => minimo(ALAMBRE, { tipo: 'fijos', ini: v.ini, fin: v.fin });
  if (sumaL(ALAMBRE) !== 24 || juego3({ ini: 'B', fin: 'E' }).R !== 0 || juego3({ ini: 'A', fin: 'C' }).R !== 10) throw new Error('alambre de la idea 3');
  USADOS.add(firma(ALAMBRE));
  function dibujoJ3(v) {
    const m = juego3(v), R = ALAMBRE;
    const fig = figRed(R, { objeto: 'alambre', largos: 'cm', nums: 0, rep: m.rep, hormiga: v.ini });
    // El inicio y el final, escritos al pie del dibujo (la hormiga ya marca el inicio).
    fig.datos.pie = v.ini === v.fin ? `Empieza y termina en ${v.ini}` : `Empieza en ${v.ini} y termina en ${v.fin}`;
    return fig;
  }
  // La predicción: la T de alambre. OA = 4, OB = 6, OC = 3, de A a B.
  const TE = red('A:1.2,1.6:izq O:4.4,1.6:arriba B:9.2,1.6:der C:4.4,4:abajo', 'AO=4 OB=6 OC=3');
  { const m = minimo(TE, { tipo: 'fijos', ini: 'A', fin: 'B' }); if (m.T !== 16 || m.R !== 3) throw new Error('predicción de la idea 3'); }
  USADOS.add(firma(TE));
  // La figura de la regla: el alambre de dos paños de A a C. Trae los dos casos: extremos pares (A y C) e impares que no
  // son extremos (B y E). Los cuatro deben cambiar.
  const REGLA3 = (() => { const m = juego3({ ini: 'A', fin: 'C' }); if (m.S.slice().sort().join('') !== 'ABCE') throw new Error('regla de la idea 3'); const f = figRed(ALAMBRE, { objeto: 'alambre', largos: 'cm', nums: 0, rep: m.rep, hormiga: 'A' }); f.datos.pie = 'De A a C: cambian A, B, C y E'; return f; })();
  const D_REGLA3 = 'El inicio y el final, si son distintos, deben quedar impares; los demás vértices, pares.';

  // El primer caso es una estrella, la figura más parecida a la T de la predicción: la dificultad sube de a pocos.
  const TIPOS3 = ['estrella', 'panos', 'diagonales'];
  function caso3(r, tipo, quien) {
    for (let i = 0; i < 300; i++) {
      let R;
      if (tipo === 'panos') { const n = r.ent(2, 3), w = r.ent(2, 4), b = r.ent(2, 5); if (w === b || n * w > 2.5 * b) continue; R = panos(n, n * w, b); }
      else if (tipo === 'estrella') { const ls = r.barajar([2, 3, 4, 5, 6]).slice(0, r.ent(3, 4)).sort((x, y) => x - y); R = estrella(ls); }
      else { const [a, b, m] = r.elegir([[8, 6, 5], [4, 3, 2.5], [12, 9, 7.5], [16, 12, 10], [20, 15, 12.5]]); R = diagonales(a, b, m); }
      const ids = analizar(R).usados, ini = r.elegir(ids), fin = r.elegir(ids.filter(x => x !== ini));
      const M = minimo(R, { tipo: 'fijos', ini, fin });
      if (M.R === 0 || USADOS.has(firma(R) + ini + fin) || (quien && !toca(firma(R) + ini + fin, quien))) continue;
      return { R, ini, fin, M, L: sumaL(R), tipo };
    }
    throw new Error('caso3');
  }
  const enun3 = c => `Una hormiga debe recorrer todas las varillas de esta estructura de alambre${c.tipo === 'diagonales' ? ', donde las cuatro mitades de las diagonales miden lo mismo' : c.tipo === 'panos' ? ', un rectángulo partido en paños iguales' : ''}. Empieza en ${c.ini} y termina en ${c.fin}. ¿Cuál es la menor longitud que recorre?`;
  function distractores3(c) {
    const libre = minimo(c.R, { tipo: 'libre' }).T;
    return [
      { id: 'libre', valor: libre, error: 'TP-16', siFuera: `Bien el recorrido más corto si pudiera elegir dónde empezar. Pero debe empezar en ${c.ini} y terminar en ${c.fin}: eso cambia qué vértices quedan impares.` },
      { id: 'L', valor: c.L, error: 'TP-17', siFuera: `Bien la suma de las varillas, ${cm(c.L)}. Pero con ese inicio y ese final quedan vértices sin pareja: algo se repite.` },
      { id: 'cerrado', valor: minimo(c.R, { tipo: 'cerrado' }).T, error: 'TP-16', siFuera: `Bien que emparejas impares. Pero ${c.ini} y ${c.fin} pueden quedar impares: son el inicio y el final.` },
      { id: 'doble', valor: 2 * c.L, error: 'TP-18', siFuera: 'Bien que algo se repite. Pero no todo: solo los caminos que unen los vértices que quedan sin pareja.' },
    ];
  }
  function pasos3(c) {
    const { R, M, L, ini, fin } = c, rep = M.caminos.map(x => caminoTxt(R, x));
    return [
      { tipo: 'pide', texto: `Piden lo menos que recorre la hormiga para pasar por todas las varillas, de ${ini} a ${fin}.` },
      { tipo: 'datos', texto: 'Sumo las varillas y marco los vértices impares.', ecuacion: ['L = ', cm(L), ' · ', O('impares'), `: ${lista(M.impares) || 'ninguno'}`], dibujo: figRed(R, { objeto: 'alambre', nums: 0, largos: 'cm' }) },
      { tipo: 'regla', texto: `${ini} y ${fin} deben quedar impares y todos los demás pares. Cambian de paridad: ${lista(M.S)}. Los uno de dos en dos por el camino más corto.` },
      { tipo: 'cuentas', texto: `Repito ${lista(rep)}.`, ecuacion: [LT.T, ' = L + ', LT.R, ` = ${num(L)} + ${num(M.R)} = `, F(cm(M.T))], dibujo: figRed(R, { objeto: 'alambre', largos: 'cm', rep: M.rep, hormiga: ini }) },
      { tipo: 'sentido', texto: `Con el inicio libre bastaría ${cm(minimo(R, { tipo: 'libre' }).T)}: fijar el inicio y el final nunca acorta el recorrido.` },
    ];
  }

  const extremos = {
    id: 'extremos-fijos',
    titulo: 'Inicio y final obligados',
    pregunta: 'Si el inicio y el final ya están fijados, ¿qué tramos hay que repetir?',
    temas: ['Longitud mínima de un recorrido'],
    pieza: PZ,
    aprendizaje: 'Con inicio y final fijados, esos dos deben quedar impares y los demás pares; se repite lo más corto que lo logra.',
    actividad: 'Elegir dónde empieza y dónde termina la hormiga.',
    // Lee: la hormiga y lo que ya se sabe de repetir. No dice qué pasa en la T (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La hormiga en el alambre', texto: 'Una hormiga camina por todas las varillas de una estructura de alambre de 6 × 4 cm con una barra al medio. No vuela ni salta: para pasar a otra varilla, camina.',
          pieza: PZ, dibujo: figRed(ALAMBRE, { objeto: 'alambre', largos: 'cm', hormiga: 'A' }) },
        { titulo: 'Quién decide los extremos', texto: 'En la idea anterior el trazo empezaba donde convenía. Muchas veces el problema lo decide: la hormiga sale de un punto y debe llegar a otro. Los extremos del recorrido ya están dados, y eso cambia la paridad que debe tener cada vértice.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige dónde empieza y dónde termina. Mira qué vértices tienen el número de varillas en naranja y cuánto repite la hormiga.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Elige dónde empieza y dónde termina la hormiga. Las varillas en turquesa son las que debe repetir para recorrer todo.',
      mision: {
        texto: 'Logra un inicio y un final con los que la hormiga no repite nada.',
        logrado: v => v.ini !== v.fin && juego3(v).R === 0,
        bien: ['Listo: inicio y final en los dos impares, y no repite nada.'],
      },
      voz: 'Mira los números en naranja.',
      leyenda: [
        { s: O('3'), t: 'vértice impar' },
        { s: Q('═'), t: 'varilla que se repite' },
        { s: LT.R, t: 'largo de lo repetido' },
      ],
      controles: [
        { id: 'ini', etiqueta: 'Empieza en', opciones: ALAMBRE_IDS.map(x => ({ valor: x, texto: x })), inicio: 'A' },
        { id: 'fin', etiqueta: 'Termina en', opciones: ALAMBRE_IDS.map(x => ({ valor: x, texto: x })), inicio: 'C' },
      ],
      dibujo: v => dibujoJ3(v),
      lectura: v => { const m = juego3(v); return [`De ${v.ini} a ${v.fin}: `, LT.R, ` = ${cm(m.R)} y `, LT.T, ` = ${cm(m.T)}`]; },
      minimo: 4,
    },
    predice: {
      pregunta: 'Una estructura de alambre tiene forma de T: tres varillas que salen de O. La hormiga debe ir de A hasta B pasando por todas. ¿Cuál es lo menos que recorre?',
      datos: ['OA = 4 cm', 'OB = 6 cm', 'OC = 3 cm'],
      voz: 'Cuenta primero las varillas de cada vértice.',
      opciones: opsNum(16, [
        { id: 'L', valor: 13, error: 'TP-17', siFuera: 'Bien la suma de las varillas, 13 cm. Pero de A a B sin repetir no pasa por OC: al llegar a C, debe volver.' },
        { id: 'oa', valor: 17, error: 'TP-16', siFuera: 'Bien que algo se repite. Pero repetir OA no sirve: A y B ya son el inicio y el final. Lo que queda suelto es C.' },
        { id: 'doble', valor: 26, error: 'TP-18', siFuera: 'Bien que hay que volver por algo. Pero solo por la varilla que se sale del camino, no por todas.' },
      ]),
      dibujo: figRed(TE, { objeto: 'alambre', largos: 'cm', hormiga: 'A' }),
      revelar: figRed(TE, { objeto: 'alambre', largos: 'cm', nums: 0, rep: [['O', 'C']], hormiga: 'A' }),
      coincide: 'Coincide: la hormiga entra a OC y vuelve; repite 3 cm.',
      noCoincide: 'Revisemos qué vértices deben quedar impares.',
    },
    mira: {
      haz: ['Marca los impares', 'Repite el tramo a C', 'Recorre el alambre'],
      pieza: PZ,
      datos: Object.assign(figRed(TE, { objeto: 'alambre', largos: 'cm', nums: 1, rep: [['O', 'C']], repDesde: 3, hormiga: 'A' }).datos),
      voz: 'El inicio y el final deben quedar impares.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Las tres varillas suman 13 cm.', ecuacion: ['L = 4 + 6 + 3 = 13 cm'] },
        { estado: { corte: 1 }, texto: ['A, B y C reciben 1 varilla y O recibe 3: los cuatro son ', O('impares'), '.'] },
        { estado: { corte: 2 }, texto: 'A y B son el inicio y el final: pueden quedar impares. C y O no: deben volverse pares. Se unen por el camino más corto entre ellos, la varilla OC.', ecuacion: [LT.R, ' = OC = 3 cm'] },
        { estado: { corte: 3 }, texto: 'La hormiga va de A a O, entra hasta C, vuelve a O y sigue a B.', ecuacion: [LT.T, ' = 13 + 3 = ', F('16 cm')] },
      ],
    },
    regla: {
      texto: 'Si el problema fija el inicio y el final, y son distintos, esos dos vértices deben quedar impares y todos los demás, pares. El inicio o el final, si es par, debe cambiar. Cualquier otro vértice, si es impar, también. Los que deben cambiar se unen de dos en dos por el camino más corto: eso se repite.',
      ecuacion: [LT.T, ' = L + ', LT.R],
      dibujo: REGLA3,
      condicion: 'el inicio y el final son distintos; si son el mismo punto, todos los vértices deben quedar pares.',
      voz: 'Fija los extremos antes de repetir.',
    },
    // Sin «En el mundo»: el hecho de los puentes de Kaliningrado no tenía fuente que se pudiera leer y se quitó (23 dic).
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso3(r, TIPOS3[s % 3], 'r');
        return { enunciado: enun3(c), datos: [D_REGLA3, D_TLR], dibujo: figRed(c.R, { objeto: 'alambre', largos: 'cm', hormiga: c.ini }), pasos: pasos3(c), respuesta: [F(cm(c.M.T))] };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 estrella de ramas (la más parecida a la T de la predicción) · 1 paños · 2
    // rectángulo con diagonales soldadas.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero decide qué vértices deben cambiar.',
      generar(s) {
        const r = azar(s), c = caso3(r, TIPOS3[s % 3], 'a');
        return { pregunta: enun3(c), datos: [D_REGLA3, D_TLR], dibujo: figRed(c.R, { objeto: 'alambre', largos: 'cm', hormiga: c.ini }), opciones: opsNum(c.M.T, distractores3(c)),
          solucion: { texto: `L = ${cm(c.L)}. Deben cambiar ${lista(c.M.S)}: se repite ${lista(c.M.caminos.map(x => caminoTxt(c.R, x)))}. T = ${num(c.L)} + ${num(c.M.R)} = ${cm(c.M.T)}.`, dibujo: figRed(c.R, { objeto: 'alambre', largos: 'cm', nums: 0, rep: c.M.rep }) } };
      },
    },
  };

  // ---------- Ejemplos de «Inicio y final obligados» ----------
  // T lo da minimo() con los extremos dados; su «espera» lo comprueba. Cuentas rehechas aparte (script de la sesión): 15/15.
  function ej3(o) {
    const M = minimo(o.red, { tipo: 'fijos', ini: o.ini, fin: o.fin }), L = sumaL(o.red), c = { R: o.red, M, L, ini: o.ini, fin: o.fin };
    USADOS.add(firma(o.red) + o.ini + o.fin);
    CUENTAS.push({ idea: 3, titulo: o.titulo, ini: o.ini, fin: o.fin, aristas: o.red.aristas, respuesta: cm(M.T) });
    const rep = M.caminos.map(x => caminoTxt(o.red, x));
    const mot = { libre: 'elige el inicio y el final que más convienen', L: 'suma las varillas sin repetir nada', cerrado: 'une todos los impares, como si volviera al inicio', doble: 'repite todas las varillas' };
    const alts = o.letra ? altsNum(M.T, distractores3(c).map(d => [d.valor, mot[d.id]]).concat(o.extra || []), o.letra) : undefined;
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: `${o.enun} La hormiga empieza en ${o.ini} y termina en ${o.fin}. ¿Cuál es la menor longitud que recorre para pasar por todas las varillas?`,
      datos: [D_REGLA3, D_TLR], figura: figRed(o.red, { objeto: 'alambre', largos: 'cm', hormiga: o.ini }), resp: cm(M.T), espera: o.espera, alts, letra: o.letra,
      sol: [
        { texto: `Las varillas suman ${cm(L)}. Impares: ${lista(M.impares) || 'ninguno'}.` },
        { texto: M.S.length ? `Deben cambiar ${lista(M.S)}: ${M.S.length > 2 ? 'los uno de dos en dos por lo más corto y ' : ''}repito ${lista(rep)}.` : 'Nada debe cambiar: no repite.', ecuacion: ['T = ', `${num(L)} + ${num(M.R)} = `, F(cm(M.T))] },
      ] });
  }
  const EJEMPLOS_3 = [
    ej3({ nivel: 1, titulo: 'Dos paños, de esquina a esquina', ini: 'A', fin: 'C', espera: '34 cm', enun: 'Una estructura de 6 × 4 cm tiene una barra al medio.', red: panos(2, 6, 4) }),
    ej3({ nivel: 1, titulo: 'Un cuadrado de ida y vuelta', ini: 'A', fin: 'A', espera: '12 cm', enun: 'Un cuadrado de alambre tiene 3 cm de lado.', red: panos(1, 3, 3) }),
    ej3({ nivel: 1, titulo: 'Un cuadrado de A a B', ini: 'A', fin: 'B', espera: '15 cm', enun: 'Un cuadrado de alambre tiene 3 cm de lado.', red: panos(1, 3, 3) }),
    ej3({ nivel: 1, titulo: 'La L de alambre', ini: 'O', fin: 'A', espera: '9 cm', enun: 'Dos varillas de 3 cm salen de O formando una L.', red: estrella([3, 3]) }),
    ej3({ nivel: 1, titulo: 'Tres ramas desde la punta', ini: 'A', fin: 'C', espera: '13 cm', enun: 'Tres varillas de 2, 4 y 3 cm salen de O.', red: estrella([2, 4, 3]) }),
    ej3({ nivel: 2, titulo: 'Dos paños, desde la barra', ini: 'B', fin: 'A', espera: '31 cm', enun: 'Una estructura de 6 × 4 cm tiene una barra al medio.', red: panos(2, 6, 4) }),
    ej3({ nivel: 2, titulo: 'Diagonales, de esquina a esquina', ini: 'A', fin: 'C', espera: '58 cm', enun: 'Un rectángulo de 8 × 6 cm tiene sus diagonales soldadas en O; cada mitad mide 5 cm.', red: diagonales(8, 6, 5) }),
    ej3({ nivel: 2, titulo: 'Diagonales, desde el centro', ini: 'O', fin: 'B', espera: '59 cm', enun: 'Un rectángulo de 8 × 6 cm tiene sus diagonales soldadas en O; cada mitad mide 5 cm.', red: diagonales(8, 6, 5) }),
    ej3({ nivel: 2, titulo: 'Tres paños de punta a punta', ini: 'A', fin: 'D', espera: '30 cm', enun: 'Una estructura de 6 × 3 cm tiene dos barras que la parten en tres paños de 2 cm.', red: panos(3, 6, 3) }),
    ej3({ nivel: 2, titulo: 'Cuatro ramas', ini: 'A', fin: 'B', espera: '17 cm', enun: 'Cuatro varillas de 1, 2, 3 y 4 cm salen de O.', red: estrella([1, 2, 3, 4]) }),
    ej3({ nivel: 3, titulo: 'La ventana de la hormiga', ini: 'A', fin: 'C', espera: '38 cm', letra: 'B', enun: 'Una ventana de alambre de 6 × 4 cm tiene su cruz soldada en O.', red: cruz(6, 4), extra: [[36, 'repite un palo de la cruz y un lado corto']] }),
    ej3({ nivel: 3, titulo: 'Diagonales, de lado a lado', ini: 'A', fin: 'B', espera: '56 cm', letra: 'E', enun: 'Un rectángulo de 8 × 6 cm tiene sus diagonales soldadas en O; cada mitad mide 5 cm.', red: diagonales(8, 6, 5) }),
    ej3({ nivel: 3, titulo: 'Tres paños de esquina a esquina', ini: 'A', fin: 'H', espera: '33 cm', letra: 'A', enun: 'Una estructura de 6 × 3 cm tiene dos barras que la parten en tres paños de 2 cm.', red: panos(3, 6, 3), extra: [[34, 'repite las dos barras']] }),
    ej3({ nivel: 3, titulo: 'Desde el centro de la ventana', ini: 'O', fin: 'E', espera: '38 cm', letra: 'C', enun: 'Una ventana de alambre de 6 × 4 cm tiene su cruz soldada en O.', red: cruz(6, 4), extra: [[36, 'repite solo el palo horizontal']] }),
    ej3({ nivel: 3, titulo: 'Cinco ramas', ini: 'A', fin: 'E', espera: '32 cm', letra: 'D', enun: 'Cinco varillas de 2, 3, 4, 5 y 6 cm salen de O.', red: estrella([2, 3, 4, 5, 6]), extra: [[23, 'repite solo la rama de 3 cm']] }),
  ];
  extremos.ejemplos = EJEMPLOS_3;

  // ====================================================================================================================
  // ---------- Motor de los perímetros ----------
  // Piezas pegadas: rectángulos [x, y, a, b] con medidas enteras. contorno() parte la figura en cuadritos de 1 y cuenta
  // los bordes que tocan un solo cuadrito: ese es el borde de afuera (un lado común toca dos y no cuenta).
  function contorno(rects) {
    const c = new Set();
    for (const [x, y, a, b] of rects) for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) c.add(`${x + i},${y + j}`);
    const hay = (i, j) => c.has(`${i},${j}`), h = [], v = [];
    let P = 0;
    for (const k of c) {
      const [i, j] = k.split(',').map(Number);
      if (!hay(i, j - 1)) { P++; h.push([i, j]); }
      if (!hay(i, j + 1)) { P++; h.push([i, j + 1]); }
      if (!hay(i - 1, j)) { P++; v.push([i, j]); }
      if (!hay(i + 1, j)) { P++; v.push([i + 1, j]); }
    }
    // Bordes unidos en tramos largos, para dibujarlos.
    const unir = (xs, hor) => {
      const g = {};
      for (const [i, j] of xs) { const k = hor ? j : i; (g[k] = g[k] || []).push(hor ? i : j); }
      const out = [];
      for (const [k, l] of Object.entries(g)) {
        l.sort((p, q) => p - q);
        let ini = l[0], prev = l[0];
        for (const t of l.slice(1).concat([Infinity])) { if (t !== prev + 1) { out.push(hor ? [[ini, +k], [prev + 1, +k]] : [[+k, ini], [+k, prev + 1]]); ini = t; } prev = t; }
      }
      return out;
    };
    return { P, area: c.size, segs: unir(h, true).concat(unir(v, false)) };
  }
  // Polígono rectilíneo (huertas, muescas, letras): perímetro = suma de sus lados.
  const perimPol = pts => Math.round(1e6 * pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); }, 0)) / 1e6;
  const caja = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return { a: Math.max(...xs) - Math.min(...xs), b: Math.max(...ys) - Math.min(...ys) }; };
  // Figuras de piezas, escaladas al ancho de la pieza. o: { objeto, cotas: [[de, a, texto, color, lado]], borde: true
  // (el borde de afuera en violeta), comun: true (los lados comunes en carmín), pie }.
  function figPiezas(rects, o = {}) {
    const C = contorno(rects), W = Math.max(...rects.map(r => r[0] + r[2])), H = Math.max(...rects.map(r => r[1] + r[3]));
    // Sin alto pedido, una figura baja (una fila de listones) no deja blanco de sobra: el alto se ajusta a lo dibujado.
    const k0 = Math.min(6.8 / W, 4.4 / H), altoFig = o.alto || Math.max(1.4, Math.min(4.4, H * k0));
    const E = escalar(W, H, 6.8, altoFig), X = u => E.x0 + u * E.k, Y = v => E.y0 + v * E.k;
    const d = { ancho: 10, alto: altoFig + 1.9, objeto: o.objeto, regiones: rects.map(([x, y, a, b]) => ({ puntos: [[X(x), Y(y)], [X(x + a), Y(y)], [X(x + a), Y(y + b)], [X(x), Y(y + b)]], relleno: 0.08 })), tramos: [], cotas: [], pie: o.pie };
    if (o.borde) for (const [p, q] of C.segs) d.tramos.push({ de: [X(p[0]), Y(p[1])], a: [X(q[0]), Y(q[1])], color: 'f', grueso: true, desde: o.borde === true ? 0 : o.borde });
    if (o.comun) for (const s of comunes(rects)) d.tramos.push({ de: [X(s[0][0]), Y(s[0][1])], a: [X(s[1][0]), Y(s[1][1])], color: 'h', grueso: true, desde: o.comun === true ? 0 : o.comun });
    for (const [p, q, t, col, lado] of o.cotas || []) d.cotas.push({ de: [X(p[0]), Y(p[1])], a: [X(q[0]), Y(q[1])], t, color: col, lado: lado || 1 });
    return { pieza: PZ, datos: d, estado: {} };
  }
  // Los lados comunes: bordes de cuadrito que separan dos piezas distintas.
  function comunes(rects) {
    const de = {};
    rects.forEach(([x, y, a, b], k) => { for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) de[`${x + i},${y + j}`] = k; });
    const h = [], v = [];
    for (const [key, k] of Object.entries(de)) {
      const [i, j] = key.split(',').map(Number);
      if (de[`${i + 1},${j}`] !== undefined && de[`${i + 1},${j}`] !== k) v.push([i + 1, j]);
      if (de[`${i},${j + 1}`] !== undefined && de[`${i},${j + 1}`] !== k) h.push([i, j + 1]);
    }
    return h.map(([i, j]) => [[i, j], [i + 1, j]]).concat(v.map(([i, j]) => [[i, j], [i, j + 1]]));
  }
  const largoComun = rects => comunes(rects).length;
  // Medidas de una pieza sobre la figura: el ancho bajo la pieza de más abajo y el alto junto a la de más a la izquierda.
  const cotasPieza = rects => {
    const abajo = rects.slice().sort((p, q) => (q[1] + q[3]) - (p[1] + p[3]) || p[0] - q[0])[0], izq = rects.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1])[0];
    const out = [[[abajo[0], abajo[1] + abajo[3]], [abajo[0] + abajo[2], abajo[1] + abajo[3]], cm(abajo[2]), null, 1], [[izq[0], izq[1]], [izq[0], izq[1] + izq[3]], cm(izq[3]), null, 1]];
    // Si la segunda pieza va corrida a la derecha de la primera, lo corrido también se rotula (lo dice el enunciado).
    const [p, q] = rects;
    if (q && q[1] === p[1] + p[3] && q[0] > p[0] && q[0] < p[0] + p[2]) out.push([[p[0], q[1]], [q[0], q[1]], cm(q[0] - p[0]), null, 1]);
    return out;
  };
  // Los contactos entre piezas, cada uno con su largo: «2 tramos de 1 cm», «2 tramos de 6 cm y 2 de 4 cm».
  function contactos(rects) {
    const de = {}, par = {};
    rects.forEach(([x, y, a, b], k) => { for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) de[`${x + i},${y + j}`] = k; });
    for (const [key, k] of Object.entries(de)) {
      const [i, j] = key.split(',').map(Number);
      for (const v of [de[`${i + 1},${j}`], de[`${i},${j + 1}`]]) if (v !== undefined && v !== k) par[`${Math.min(k, v)}-${Math.max(k, v)}`] = (par[`${Math.min(k, v)}-${Math.max(k, v)}`] || 0) + 1;
    }
    const porLargo = {};
    for (const l of Object.values(par)) porLargo[l] = (porLargo[l] || 0) + 1;
    const grupos = Object.entries(porLargo).map(([l, n]) => [+l, n]).sort((x, y) => y[0] - x[0]);
    return { n: Object.keys(par).length, grupos, txt: lista(grupos.map(([l, n], k) => `${n} ${k ? '' : n === 1 ? 'tramo ' : 'tramos '}de ${cm(l)}`)) };
  }

  // ====================================================================================================================
  // ---------- Idea 4: el lado común no es borde ----------
  // Objeto: tarjetas de cartulina de 6 × 4 cm en el periódico mural, rodeadas con cinta (rm-trazos, objeto «mural»).
  // Cambia: cuántas tarjetas y por qué lado se pegan. · Permanece: cada tarjeta tiene 20 cm de borde. · Progresa: la
  // cinta que se ahorra. · Se reserva: el bloque de 2 × 2 (Predice: 40 cm). · Debe verse: el lado común en carmín.
  const TA = 6, TB = 4;
  const filaTarjetas = (n, lado) => Array.from({ length: n }, (_, k) => (lado === 'corto' ? [k * TA, 0, TA, TB] : [0, k * TB, TA, TB]));
  const juego4 = v => contorno(filaTarjetas(v.n, v.lado)).P;
  if (juego4({ n: 4, lado: 'largo' }) !== 44 || juego4({ n: 4, lado: 'corto' }) !== 56) throw new Error('tarjetas de la idea 4');
  const BLOQUE = [[0, 0, 6, 4], [6, 0, 6, 4], [0, 4, 6, 4], [6, 4, 6, 4]];
  if (contorno(BLOQUE).P !== 40) throw new Error('predicción de la idea 4');
  const cotasT = (rects, o = {}) => { const W = Math.max(...rects.map(r => r[0] + r[2])), H = Math.max(...rects.map(r => r[1] + r[3])); return [[[0, H], [rects[0][2], H], `${rects[0][2]} ${o.u || 'cm'}`, null, 1], [[0, 0], [0, rects[0][3]], `${rects[0][3]} ${o.u || 'cm'}`, null, 1]]; };
  function dibujoJ4(v) {
    const R = filaTarjetas(v.n, v.lado);
    return figPiezas(R, { objeto: 'mural', comun: true, borde: true, cotas: cotasT(R), alto: 4.6 });
  }
  const D_REGLA4 = 'Cada lado común deja de ser borde en las dos piezas que se tocan.';
  const D_PIEZA = (a, b) => `Cada pieza: ${a} × ${b} cm`;

  // Casos al azar: fila, bloque y escalera (piezas corridas que se tocan en parte de un lado).
  function caso4(r, tipo, quien) {
    for (let i = 0; i < 200; i++) {
      let R, desc;
      if (tipo === 'fila') { const n = r.ent(2, 6), a = r.ent(2, 7), b = r.ent(1, 5), lado = r() < 0.5 ? 'a' : 'b'; if (a === b) continue; R = Array.from({ length: n }, (_, k) => (lado === 'b' ? [k * a, 0, a, b] : [0, k * b, a, b])); desc = `${n} piezas rectangulares de ${a} × ${b} cm se pegan ${lado === 'b' ? 'en fila, una al lado de otra,' : 'en columna, una sobre otra,'} por sus lados de ${lado === 'a' ? a : b} cm.`; }
      else if (tipo === 'bloque') { const f = r.ent(2, 3), c = r.ent(2, 4), a = r.ent(2, 6), b = r.ent(1, 4); if (a === b) continue; R = []; for (let x = 0; x < c; x++) for (let y = 0; y < f; y++) R.push([x * a, y * b, a, b]); desc = `${f * c} piezas de ${a} × ${b} cm forman un bloque de ${f} filas y ${c} columnas.`; }
      else { const n = r.ent(3, 5), l = 2 * r.ent(1, 3), s = r.ent(1, l - 1); R = Array.from({ length: n }, (_, k) => [k * s, k * l, l, l]); desc = `${n} cuadrados de ${l} cm forman una escalera: cada uno está corrido ${s} cm a la derecha del de arriba.`; }
      const W = Math.max(...R.map(q => q[0] + q[2])), H = Math.max(...R.map(q => q[1] + q[3]));
      // Ni muy larga ni muy alta: el lado más corto de una pieza debe verse (0,55 unidades del dibujo, unos 15 px).
      if (W > 40 || H > 24 || Math.min(...R.map(q => Math.min(q[2], q[3]))) * Math.min(6.8 / W, 4.4 / H) < 0.55) continue;
      const k = JSON.stringify(R);
      if (USADOS.has(k) || (quien && !toca(k, quien))) continue;
      return { R, desc, tipo, C: contorno(R), suma: R.reduce((s, q) => s + 2 * (q[2] + q[3]), 0), c: largoComun(R) };
    }
    throw new Error('caso4');
  }
  const enun4 = c => `${c.desc} ¿Cuál es el perímetro de la figura que forman?`;
  function distractores4(c) {
    const W = Math.max(...c.R.map(q => q[0] + q[2])), H = Math.max(...c.R.map(q => q[1] + q[3]));
    return [
      { id: 'suma', valor: c.suma, error: 'TP-04', siFuera: `Bien el borde de cada pieza. Pero al pegarlas, cada lado común queda adentro: no es borde de la figura.` },
      { id: 'una', valor: c.suma - c.c, error: 'TP-04', siFuera: 'Bien que restas los lados comunes. Pero cada uno se resta dos veces: era borde de las dos piezas que se tocan.' },
      { id: 'caja', valor: 2 * (W + H), error: 'TP-06', siFuera: 'Bien el rectángulo que la encierra. Pero la figura tiene huecos y escalones: su borde no es el de ese rectángulo.' },
      { id: 'area', valor: c.C.area, error: 'TP-01', siFuera: 'Bien que cuentas cuadritos. Pero eso es lo que ocupa la figura, su área; el perímetro mide su borde.' },
    ].filter(d => d.valor !== c.C.P);
  }
  function pasos4(c) {
    const n = c.R.length;
    return [
      { tipo: 'pide', texto: 'Piden el perímetro P: el largo del borde de afuera de toda la figura.' },
      { tipo: 'datos', texto: `Sumo el borde de las ${n} piezas, cada una por separado.`, ecuacion: [`suma = ${num(c.suma)} cm`], dibujo: figPiezas(c.R, {}) },
      { tipo: 'regla', texto: 'Cada lado común estaba en el borde de las dos piezas que se tocan, y ahora queda adentro. Se resta dos veces.' },
      { tipo: 'cuentas', texto: `Los lados comunes suman ${num(c.c)} cm.`, ecuacion: [LT.P, ` = ${num(c.suma)} − 2 · `, H(num(c.c)), ' = ', F(cm(c.C.P))], dibujo: figPiezas(c.R, { comun: true, borde: true }) },
      { tipo: 'sentido', texto: `Pegar piezas siempre achica el borde: ${cm(c.C.P)} es menos que los ${cm(c.suma)} de las piezas sueltas.` },
    ];
  }

  const juntas = {
    id: 'piezas-juntas',
    titulo: 'El lado común no es borde',
    pregunta: 'Al pegar piezas por un lado, ¿cuánto mide el borde de la figura?',
    temas: ['Perímetros de figuras poligonales'],
    pieza: PZ,
    aprendizaje: 'El perímetro es solo el borde de afuera; cada lado común se resta dos veces de la suma de las piezas.',
    actividad: 'Pegar tarjetas en fila por su lado largo o por su lado corto.',
    // Lee: el borde de afuera, con la tarjeta sola. No dice cuánto mide el bloque (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Las tarjetas del mural', texto: 'Para el periódico mural, Pedro pega tarjetas de cartulina de 6 × 4 cm y rodea con cinta el borde de lo que arma. Una tarjeta sola necesita 6 + 4 + 6 + 4 = 20 cm de cinta.',
          pieza: PZ, dibujo: figPiezas([[0, 0, 6, 4]], { objeto: 'mural', cotas: cotasT([[0, 0, 6, 4]]), alto: 3.2 }) },
        { titulo: 'El borde de afuera', texto: 'El perímetro de una figura es el largo de su borde de afuera: lo que mide la cinta que la rodea justo. Lo que queda adentro de la figura no se rodea.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige cuántas tarjetas y por qué lado se pegan. Mira el lado donde se tocan dos tarjetas y cuánta cinta hace falta.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Pedro pega tarjetas de 6 × 4 cm en fila y las rodea con cinta. Elige cuántas y por qué lado se tocan.',
      mision: {
        texto: 'Logra rodear 4 tarjetas en fila con la menor cinta.',
        logrado: v => v.n === 4 && juego4(v) === 44,
        bien: ['Listo: pegadas por el lado largo, cada unión ahorra más cinta.'],
      },
      voz: 'Mira el lado donde se tocan.',
      leyenda: [
        { s: H('━'), t: 'lado común: queda adentro' },
        { s: F('━'), t: 'borde de afuera: lleva cinta' },
      ],
      controles: [
        { id: 'n', etiqueta: 'Tarjetas', opciones: [1, 2, 3, 4].map(k => ({ valor: k, texto: String(k) })), inicio: 2 },
        { id: 'lado', etiqueta: 'Se tocan por', opciones: [{ valor: 'corto', texto: 'El lado de 4 cm' }, { valor: 'largo', texto: 'El lado de 6 cm' }], inicio: 'corto' },
      ],
      dibujo: v => dibujoJ4(v),
      lectura: v => [`${v.n} ${v.n === 1 ? 'tarjeta' : 'tarjetas'}: `, LT.P, ` = ${v.n * 20} − 2 · `, H(String((v.n - 1) * (v.lado === 'corto' ? 4 : 6))), ` = ${juego4(v)} cm`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora Pedro arma un bloque de 2 × 2 con cuatro tarjetas de 6 × 4 cm. ¿Cuánta cinta necesita para rodear el borde del bloque?',
      datos: ['4 tarjetas de 6 × 4 cm', '2 filas y 2 columnas'],
      voz: '¿Cuántos lados comunes hay ahora?',
      opciones: opsNum(40, [
        { id: 'suma', valor: 80, error: 'TP-04', siFuera: 'Bien el borde de cada tarjeta, 20 cm. Pero en el bloque varios lados quedan adentro y no llevan cinta.' },
        { id: 'una', valor: 60, error: 'TP-04', siFuera: 'Bien que restas los lados de adentro, que suman 20 cm. Pero cada uno era borde de dos tarjetas: se resta dos veces.' },
        { id: 'fila', valor: 44, error: 'TP-04', siFuera: 'Bien la cuenta de 4 tarjetas en fila. Pero el bloque tiene cuatro lados comunes, no tres: dos de 6 cm y dos de 4 cm.' },
      ]),
      dibujo: figPiezas(BLOQUE, { objeto: 'mural', cotas: cotasT(BLOQUE) }),
      revelar: figPiezas(BLOQUE, { objeto: 'mural', cotas: cotasT(BLOQUE), comun: true, borde: true }),
      coincide: 'Coincide: el bloque es un rectángulo de 12 × 8 cm; su borde mide 40 cm.',
      noCoincide: 'Revisemos qué lados quedan adentro del bloque.',
    },
    mira: {
      haz: ['Marca los lados comunes', 'Réstalos dos veces', 'Recorre el borde de afuera'],
      pieza: PZ,
      datos: figPiezas(BLOQUE, { objeto: 'mural', cotas: cotasT(BLOQUE), comun: 1, borde: 3 }).datos,
      voz: 'Cada lado común se resta dos veces.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cuatro tarjetas sueltas tienen 4 · 20 = 80 cm de borde.', ecuacion: ['4 · 20 = 80 cm'] },
        { estado: { corte: 1 }, texto: ['En el bloque hay cuatro ', H('lados comunes'), ': dos de 6 cm y dos de 4 cm. Suman 20 cm.'], ecuacion: [H('c'), ' = 6 + 6 + 4 + 4 = 20 cm'] },
        { estado: { corte: 2 }, texto: 'Cada lado común era borde de dos tarjetas y ahora queda adentro: se resta dos veces.', ecuacion: ['2 · ', H('c'), ' = 40 cm'] },
        { estado: { corte: 3 }, texto: 'Queda el borde de afuera, un rectángulo de 12 × 8 cm.', ecuacion: [LT.P, ' = 80 − 40 = ', F('40 cm')] },
      ],
    },
    regla: {
      texto: 'El perímetro es el borde de afuera. Al pegar piezas, se suman sus perímetros y se resta dos veces c, lo que suman los lados comunes: cada uno era borde de las dos piezas que se tocan. Si piezas iguales se pegan en fila, conviene que se toquen por su lado más largo.',
      ecuacion: [LT.P, ' = suma de las piezas − 2 · ', H('c')],
      dibujo: figPiezas(BLOQUE, { objeto: 'mural', comun: true, borde: true }),
      condicion: 'las piezas se tocan por lados, no solo por una esquina; un punto de contacto no resta nada.',
      voz: 'Lo que queda adentro no es borde.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso4(r, ['fila', 'bloque', 'escalera'][s % 3], 'r');
        return { enunciado: enun4(c), datos: [D_REGLA4, D_PC], dibujo: figPiezas(c.R, { cotas: cotasPieza(c.R) }), pasos: pasos4(c), respuesta: [F(cm(c.C.P))] };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 fila · 1 bloque · 2 escalera con contacto parcial.
    ahoraTu: {
      pieza: PZ,
      voz: 'Busca los lados donde se tocan.',
      generar(s) {
        const r = azar(s), c = caso4(r, ['fila', 'bloque', 'escalera'][s % 3], 'a');
        return { pregunta: enun4(c), datos: [D_REGLA4, D_PC], dibujo: figPiezas(c.R, { cotas: cotasPieza(c.R) }), opciones: opsNum(c.C.P, distractores4(c)),
          solucion: { texto: `Las piezas suman ${cm(c.suma)} de borde y los lados comunes, ${cm(c.c)}: P = ${num(c.suma)} − 2 · ${num(c.c)} = ${cm(c.C.P)}.`, dibujo: figPiezas(c.R, { comun: true, borde: true }) } };
      },
    },
  };

  // ---------- Ejemplos de «El lado común no es borde» ----------
  // P lo da contorno() sobre las piezas dibujadas; su «espera» lo comprueba. Cuentas rehechas aparte (script): 15/15.
  const cuad = (cel, l) => cel.map(([i, j]) => [i * l, j * l, l, l]);
  function ej4(o) {
    const C = contorno(o.R), suma = o.R.reduce((s, q) => s + 2 * (q[2] + q[3]), 0), c = largoComun(o.R);
    USADOS.add(JSON.stringify(o.R));
    CUENTAS.push({ idea: 4, titulo: o.titulo, rects: o.R, respuesta: cm(C.P) });
    const cc = { R: o.R, C, suma, c };
    const mot = { suma: 'suma los bordes de las piezas sin restar nada', una: 'resta cada lado común una sola vez', caja: 'toma el rectángulo que encierra la figura', area: 'cuenta el área, no el borde' };
    const alts = o.letra ? altsNum(C.P, distractores4(cc).map(d => [d.valor, mot[d.id]]).concat(o.extra || []), o.letra) : undefined;
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: `${o.enun} ¿Cuál es el perímetro de la figura?`, datos: [D_REGLA4, D_PC], figura: figPiezas(o.R, { objeto: o.objeto, cotas: cotasPieza(o.R) }),
      resp: cm(C.P), espera: o.espera, alts, letra: o.letra,
      sol: [
        { texto: `Las ${o.R.length} piezas sueltas suman ${cm(suma)} de borde. Se tocan en ${contactos(o.R).txt}: los lados comunes suman ${cm(c)}.` },
        { texto: 'Cada lado común se resta dos veces.', ecuacion: ['P = ', `${num(suma)} − 2 · ${num(c)} = `, F(cm(C.P))] },
      ] });
  }
  const EJEMPLOS_4 = [
    ej4({ nivel: 1, titulo: 'Dos cuadrados pegados', espera: '18 cm', enun: 'Dos cuadrados de 3 cm de lado se pegan por un lado.', R: cuad([[0, 0], [1, 0]], 3) }),
    ej4({ nivel: 1, titulo: 'Tres tarjetas en fila', espera: '28 cm', enun: 'Tres tarjetas de 4 × 2 cm se pegan en fila por sus lados de 2 cm.', R: [[0, 0, 4, 2], [4, 0, 4, 2], [8, 0, 4, 2]] }),
    ej4({ nivel: 1, titulo: 'Dos rectángulos apilados', espera: '22 cm', enun: 'Dos rectángulos de 5 × 3 cm se pegan por sus lados de 5 cm.', R: [[0, 0, 5, 3], [0, 3, 5, 3]] }),
    ej4({ nivel: 1, titulo: 'Cuatro cuadrados en fila', espera: '20 cm', enun: 'Cuatro cuadrados de 2 cm de lado se pegan en fila.', R: cuad([[0, 0], [1, 0], [2, 0], [3, 0]], 2) }),
    ej4({ nivel: 1, titulo: 'Dos tarjetas por el lado corto', espera: '32 cm', enun: 'Dos tarjetas de 6 × 4 cm se pegan por sus lados de 4 cm.', R: [[0, 0, 6, 4], [6, 0, 6, 4]], objeto: 'mural' }),
    ej4({ nivel: 2, titulo: 'Un bloque de seis', espera: '20 cm', enun: 'Seis cuadrados de 2 cm forman un bloque de 2 filas y 3 columnas.', R: cuad([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], 2) }),
    ej4({ nivel: 2, titulo: 'La L de tres cuadrados', espera: '24 cm', enun: 'Tres cuadrados de 3 cm forman una L: dos en una columna y uno al lado del de abajo.', R: cuad([[0, 0], [0, 1], [1, 1]], 3) }),
    ej4({ nivel: 2, titulo: 'Una escalera corrida', espera: '20 cm', enun: 'Tres cuadrados de 2 cm forman una escalera: cada uno está corrido 1 cm a la derecha del de arriba.', R: [[0, 0, 2, 2], [1, 2, 2, 2], [2, 4, 2, 2]] }),
    ej4({ nivel: 2, titulo: 'La T de cuatro cuadrados', espera: '20 cm', enun: 'Cuatro cuadrados de 2 cm forman una T: tres en fila y uno debajo del del medio.', R: cuad([[0, 0], [1, 0], [2, 0], [1, 1]], 2) }),
    ej4({ nivel: 2, titulo: 'Cinco listones en fila', espera: '22 cm', enun: 'Cinco listones de 2 × 1 cm se pegan en fila por sus lados de 1 cm.', R: [0, 1, 2, 3, 4].map(k => [2 * k, 0, 2, 1]) }),
    ej4({ nivel: 3, titulo: 'La cruz de cinco', espera: '24 cm', letra: 'C', enun: 'Cinco cuadrados de 2 cm forman una cruz: uno al centro y uno pegado a cada lado.', R: cuad([[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], 2), extra: [[36, 'resta un solo lado común']] }),
    ej4({ nivel: 3, titulo: 'Bloque de cuatro tarjetas', espera: '32 cm', letra: 'A', enun: 'Cuatro tarjetas de 5 × 3 cm forman un bloque de 2 filas y 2 columnas.', R: [[0, 0, 5, 3], [5, 0, 5, 3], [0, 3, 5, 3], [5, 3, 5, 3]], objeto: 'mural', extra: [[38, 'resta tres lados comunes, como en una fila']] }),
    ej4({ nivel: 3, titulo: 'Bloque de ocho listones', espera: '20 cm', letra: 'E', enun: 'Ocho listones de 3 × 1 cm forman un bloque de 4 filas y 2 columnas.', R: [0, 1, 2, 3].flatMap(j => [[0, j, 3, 1], [3, j, 3, 1]]), extra: [[28, 'resta solo los lados comunes de 3 cm y olvida los de 1 cm']] }),
    ej4({ nivel: 3, titulo: 'Zigzag de cuatro', espera: '42 cm', letra: 'B', enun: 'Cuatro cuadrados de 3 cm se pegan uno sobre otro en zigzag: el segundo y el cuarto están corridos 2 cm a la derecha del primero y del tercero.', R: [[0, 0, 3, 3], [2, 3, 3, 3], [0, 6, 3, 3], [2, 9, 3, 3]], extra: [[46, 'resta un solo lado común'], [30, 'resta 3 cm por cada unión, como si se tocaran por todo el lado']] }),
    ej4({ nivel: 3, titulo: 'La U de cinco', espera: '36 cm', letra: 'D', enun: 'Cinco cuadrados de 3 cm forman una U: tres abajo en fila y uno encima de cada extremo.', R: cuad([[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], 3) }),
  ];
  juntas.ejemplos = EJEMPLOS_4;

  // ====================================================================================================================
  // ---------- Idea 5: deslizar lados hasta el borde ----------
  // Objeto: una huerta escalonada de 10 × 6 m con su cerco (rm-trazos, objeto «huerta»). Cambia: cuántas gradas y si se
  // ven los tramos corridos. · Permanece: el ancho y el alto. · Progresa: los tramos que llegan al borde. · Se reserva:
  // el entrante de 2 m (Predice: 36 m). · Debe verse: los tramos corridos, horizontales en naranja y verticales en
  // turquesa.
  function escalonada(a, b, n, x1 = 0.4 * a) {
    // El lado de arriba va de un tirón hasta el primer escalón: un punto en x1 quedaba alineado y se veía como un vértice de más.
    const pts = [[0, b], [0, 0]];
    for (let i = 0; i < n; i++) pts.push([x1 + ((a - x1) * (i + 1)) / n, (b * i) / n], [x1 + ((a - x1) * (i + 1)) / n, (b * (i + 1)) / n]);
    pts.pop();
    pts.push([a, b]);
    return pts;
  }
  // Muesca rectangular de ancho w y fondo h en el lado de arriba, a x del borde izquierdo.
  const conMuesca = (pts, x, w, h) => { const k = pts.findIndex((p, i) => i > 0 && pts[i - 1][1] === 0 && p[1] === 0 && pts[i - 1][0] <= x && p[0] >= x + w); return pts.slice(0, k).concat([[x, 0], [x, h], [x + w, h], [x + w, 0]], pts.slice(k)); };
  const HUERTA = escalonada(10, 6, 3);
  const HUERTA_E = conMuesca(escalonada(10, 6, 3), 1.5, 1.5, 2);
  if (perimPol(escalonada(10, 6, 5)) !== 32 || perimPol(HUERTA_E) !== 36) throw new Error('huerta de la idea 5');
  // Dibujo de un polígono rectilíneo a escala, con su cerco y, si se pide, los tramos corridos al borde.
  function figPol(pts, o = {}) {
    // Con letras en las cotas («b = 6 m»), la figura va algo más chica y corrida a la derecha: la medida del alto cabe a su izquierda.
    const { a, b } = caja(pts), E = escalar(a, b, o.letras ? 5.8 : 6.6, o.alto || 4.2), X = u => E.x0 + (o.letras ? 0.7 : 0) + u * E.k, Y = v => E.y0 + v * E.k, u = o.u || 'cm';
    const d = { ancho: 10, alto: (o.alto || 4.2) + 2, objeto: o.objeto, regiones: [{ puntos: pts.map(p => [X(p[0]), Y(p[1])]), relleno: 0.1, color: o.objeto === 'huerta' ? 'o' : undefined }], tramos: [], cotas: [], textos: [], pie: o.pie };
    if (o.corridos !== undefined) {
      // Los tramos de la escalera corridos al borde: horizontales arriba (naranja) y verticales a la derecha (turquesa).
      for (let i = 1; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1];
        if (p[1] > 0 && p[1] === q[1] && p[1] < b) d.tramos.push({ de: [X(p[0]), Y(0)], a: [X(q[0]), Y(0)], color: 'o', discontinua: true, desde: o.corridos });
        if (p[0] < a && p[0] === q[0] && p[0] > 0 && q[1] > p[1]) d.tramos.push({ de: [X(a), Y(p[1])], a: [X(a), Y(q[1])], color: 'i', discontinua: true, desde: o.corridos });
      }
    }
    const con = (l, t) => (o.letras ? `${l} = ${t}` : t);
    if (o.cotas !== false) d.cotas.push({ de: [X(0), Y(b)], a: [X(a), Y(b)], t: con('a', `${num(a)} ${u}`), color: 'o', lado: 1 }, { de: [X(0), Y(0)], a: [X(0), Y(b)], t: con('b', `${num(b)} ${u}`), color: 'i', lado: 1 });
    // La medida del fondo de un entrante va dentro del hueco, con su número pasando la punta: no cae sobre el terreno.
    for (const [p, q, t, col, lado] of o.extra || []) d.cotas.push({ de: [X(p[0]), Y(p[1])], a: [X(q[0]), Y(q[1])], t: col === 'h' ? con('h', t) : t, color: col, lado: lado || 1, sep: 8, txt: p[0] === q[0] ? 'punta' : undefined });
    if (o.borde !== undefined) pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; d.tramos.push({ de: [X(p[0]), Y(p[1])], a: [X(q[0]), Y(q[1])], color: 'f', grueso: true, desde: o.borde }); });
    return { pieza: PZ, datos: d, estado: {} };
  }
  const juego5 = v => perimPol(escalonada(10, 6, v.n));
  const D_REGLA5 = 'Un tramo trasladado conserva su largo.';

  // Casos al azar: escalera, muesca y letra (U o E).
  function caso5(r, tipo, quien) {
    for (let i = 0; i < 200; i++) {
      const a = r.ent(5, 14), b = r.ent(3, 9);
      if (a === b) continue;
      let pts, desc, h = 0;
      if (tipo === 'escalera') { const n = r.ent(3, 6); pts = escalonada(a, b, n, 0); desc = `Un terreno tiene forma de escalera de ${n} gradas: mide ${a} m de ancho abajo y ${b} m de alto.`; }
      else if (tipo === 'muesca') { h = r.ent(1, b - 1); const w = r.ent(1, Math.max(1, a - 3)), x = r.ent(1, Math.max(1, a - w - 1)); if (x + w >= a) continue; pts = conMuesca([[0, b], [0, 0], [a, 0], [a, b]], x, w, h); desc = `Un terreno rectangular de ${a} × ${b} m tiene una muesca rectangular de ${w} m de ancho y ${h} m de fondo en un lado largo.`; }
      else { h = r.ent(1, b - 1); const w = r.ent(1, a - 2), x = Math.floor((a - w) / 2); if (x < 1) continue; pts = conMuesca([[0, b], [0, 0], [a, 0], [a, b]], x, w, h); const h2 = r.ent(1, b - h); pts = pts.map(p => [p[0], p[1]]); desc = `Una letra U de ${a} m de ancho y ${b} m de alto tiene un hueco de ${w} m de ancho y ${h} m de fondo.`; }
      const k = JSON.stringify(pts);
      if (USADOS.has(k) || (quien && !toca(k, quien))) continue;
      return { pts, desc, a, b, h, P: perimPol(pts), tipo };
    }
    throw new Error('caso5');
  }
  const enun5 = c => `${c.desc} ¿Cuántos metros de cerco rodean el terreno?`;
  function distractores5(c) {
    const ds = [
      { id: 'caja', valor: 2 * (c.a + c.b), error: 'TP-06', siFuera: `Bien el rectángulo de ${c.a} × ${c.b} m. Pero el hueco tiene dos paredes de ${c.h} m que también llevan cerco.` },
      { id: 'una', valor: 2 * (c.a + c.b) + c.h, error: 'TP-06', siFuera: 'Bien que sumas el fondo del hueco. Pero el hueco tiene dos paredes, una de cada lado.' },
      { id: 'resta', valor: 2 * (c.a + c.b) - 2 * c.h, error: 'TP-05', siFuera: 'Bien que miras las paredes del hueco. Pero quitar tierra no acorta el cerco: las paredes se suman.' },
      { id: 'area', valor: c.a * c.b, error: 'TP-01', siFuera: 'Bien que usas el ancho y el alto. Pero multiplicarlos da el área; el cerco mide el borde.' },
    ];
    if (c.tipo === 'escalera') ds[0] = { id: 'diag', valor: c.a + c.b + Math.round(Math.hypot(c.a, c.b)), error: 'TP-10', siFuera: 'Bien el ancho y el alto. Pero el cerco va por los escalones, no en línea recta de una punta a la otra.' };
    if (c.tipo === 'escalera') { ds[1] = { id: 'mitad', valor: c.a + c.b, error: 'TP-17', siFuera: 'Bien el ancho de abajo y el alto. Pero falta el borde de los escalones, que suma otra vez lo mismo.' }; ds[2] = { id: 'resta', valor: 2 * (c.a + c.b) - 2, error: 'TP-06', siFuera: 'Bien que llevas los escalones al borde. Pero cada tramo trasladado conserva su largo: no se pierde nada.' }; }
    return ds.filter(d => d.valor !== c.P);
  }
  function pasos5(c) {
    const esc = c.tipo === 'escalera';
    return [
      { tipo: 'pide', texto: 'Piden el perímetro P del terreno: el largo de su cerco.' },
      { tipo: 'datos', texto: `El terreno mide ${c.a} m de ancho y ${c.b} m de alto${esc ? '' : `; el hueco tiene ${c.h} m de fondo`}.`, dibujo: figPol(c.pts, { objeto: 'huerta', u: 'm' }) },
      { tipo: 'regla', texto: esc ? 'Los tramos horizontales de los escalones se trasladan hacia arriba y los verticales hacia la derecha: completan el rectángulo.' : 'Los tramos que dan al borde completan el rectángulo; las dos paredes del hueco se suman aparte.' },
      { tipo: 'cuentas', texto: esc ? 'Queda el borde de un rectángulo.' : 'Sumo el rectángulo y las dos paredes.', ecuacion: [LT.P, ` = 2 · (${c.a} + ${c.b})${esc ? '' : ' + 2 · '}`].concat(esc ? [] : [H(String(c.h))]).concat([' = ', F(`${num(c.P)} m`)]), dibujo: figPol(c.pts, { objeto: 'huerta', u: 'm', corridos: esc ? 0 : undefined, borde: 0 }) },
      { tipo: 'sentido', texto: esc ? 'Con más o menos escalones el cerco mide lo mismo: solo importan el ancho y el alto.' : `Un hueco nunca acorta el cerco: le suma ${2 * c.h} m.` },
    ];
  }

  const deslizar = {
    id: 'deslizar-lados',
    titulo: 'Deslizar lados hasta el borde',
    pregunta: '¿Cómo se mide el borde de una figura escalonada sin sumar tramo por tramo?',
    temas: ['Perímetros de figuras poligonales'],
    pieza: PZ,
    aprendizaje: 'Los tramos de una escalera, trasladados al borde, completan el rectángulo; las paredes de un entrante se suman aparte.',
    actividad: 'Cambiar las gradas de una huerta y trasladar sus tramos al borde.',
    // Lee: la huerta y el traslado. No dice qué pasa con un entrante (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La huerta escalonada', texto: 'La huerta del colegio tiene forma de escalera: mide 10 m de ancho abajo y 6 m de alto. Hay que comprar cerco para todo su borde, y los escalones tienen muchos tramos cortos.',
          pieza: PZ, dibujo: figPol(HUERTA, { objeto: 'huerta', u: 'm' }) },
        { titulo: 'Trasladar un tramo', texto: 'Trasladar es mover un tramo sin girarlo ni estirarlo: sigue midiendo lo mismo. Un tramo horizontal se puede subir y uno vertical se puede correr a un lado.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número de gradas y traslada los tramos al borde. Mira qué figura completan y cuánto cerco hace falta.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Cambia cuántas gradas tiene la huerta y muestra los tramos trasladados al borde.',
      mision: {
        texto: 'Logra una huerta de 5 gradas con sus tramos trasladados al borde.',
        logrado: v => v.n === 5 && v.ver === 'si',
        bien: ['Listo: los tramos completan el rectángulo de 10 × 6 m.'],
      },
      voz: 'Mira dónde caen los tramos.',
      leyenda: [
        { s: O('┄'), t: 'tramo horizontal trasladado' },
        { s: Q('┆'), t: 'tramo vertical trasladado' },
        { s: LT.P, t: 'largo del cerco' },
      ],
      controles: [
        { id: 'n', etiqueta: 'Gradas', opciones: [1, 2, 3, 4, 5, 6].map(k => ({ valor: k, texto: String(k) })), inicio: 2 },
        { id: 'ver', etiqueta: 'Tramos al borde', opciones: [{ valor: 'no', texto: 'En su sitio' }, { valor: 'si', texto: 'Trasladados' }], inicio: 'no' },
      ],
      dibujo: v => figPol(escalonada(10, 6, v.n), { objeto: 'huerta', u: 'm', corridos: v.ver === 'si' ? 0 : 99 }),
      lectura: v => [`Con ${v.n} ${v.n === 1 ? 'grada' : 'gradas'}, el cerco mide `, LT.P, ` = ${juego5(v)} m`],
      minimo: 3,
    },
    predice: {
      pregunta: 'La huerta tiene ahora un entrante: un hueco rectangular de 2 m de fondo para el caño. ¿Cuántos metros de cerco necesita?',
      datos: ['Ancho: 10 m', 'Alto: 6 m', 'Fondo del entrante: 2 m'],
      voz: '¿Las paredes del hueco se pueden trasladar?',
      opciones: opsNum(36, [
        { id: 'caja', valor: 32, error: 'TP-06', siFuera: 'Bien los escalones trasladados al borde. Pero las dos paredes del entrante no llegan al borde: se suman aparte.' },
        { id: 'resta', valor: 28, error: 'TP-05', siFuera: 'Bien que miras el entrante. Pero quitar tierra no acorta el cerco: sus dos paredes se agregan.' },
        { id: 'una', valor: 34, error: 'TP-06', siFuera: 'Bien que sumas el fondo del entrante. Pero tiene dos paredes de 2 m, una de cada lado.' },
      ], 'm'),
      dibujo: figPol(HUERTA_E, { objeto: 'huerta', u: 'm', extra: [[[3, 0], [3, 2], '2 m', 'h', 1]] }),
      revelar: figPol(HUERTA_E, { objeto: 'huerta', u: 'm', corridos: 0, extra: [[[3, 0], [3, 2], '2 m', 'h', 1]] }),
      coincide: 'Coincide: los escalones completan 32 m y las dos paredes del entrante suman 4 m.',
      noCoincide: 'Revisemos qué tramos llegan al borde y cuáles no.',
    },
    mira: {
      haz: ['Corre los escalones', 'Suma las dos paredes', 'Rodea la huerta'],
      pieza: PZ,
      datos: figPol(HUERTA_E, { objeto: 'huerta', u: 'm', corridos: 1, borde: 3, extra: [[[3, 0], [3, 2], '2 m', 'h', 1]] }).datos,
      voz: 'Las paredes del entrante no llegan al borde.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La huerta mide 10 m de ancho y 6 m de alto, con escalones y un entrante de 2 m de fondo.' },
        { estado: { corte: 1 }, texto: ['Los tramos ', O('horizontales'), ' de los escalones suben al borde de arriba y los ', Q('verticales'), ' se corren a la derecha. Completan un rectángulo.'], ecuacion: ['2 · (10 + 6) = 32 m'] },
        { estado: { corte: 2 }, texto: ['Las dos paredes del entrante no se pueden trasladar al borde sin chocar: se suman aparte, ', H('h'), ' cada una.'], ecuacion: ['2 · ', H('h'), ' = 2 · 2 = 4 m'] },
        { estado: { corte: 3 }, texto: 'El cerco es el rectángulo más las dos paredes.', ecuacion: [LT.P, ' = 32 + 4 = ', F('36 m')] },
      ],
    },
    regla: {
      texto: 'En una figura de lados horizontales y verticales, los tramos que pueden trasladarse al borde completan el rectángulo que la encierra, de ancho a y alto b: suman 2 · (a + b). Cada entrante, un hueco que se mete desde el borde, agrega dos veces su fondo, h.',
      ecuacion: [LT.P, ' = 2 · (', O('a'), ' + ', Q('b'), ') + 2 · ', H('h')],
      dibujo: figPol(HUERTA_E, { objeto: 'huerta', u: 'm', corridos: 0, letras: true, extra: [[[3, 0], [3, 2], '2 m', 'h', 1]] }),
      condicion: 'todos los lados son horizontales o verticales; un lado inclinado no se traslada así.',
      voz: 'Primero traslada, después suma los entrantes.',
    },
    // En el mundo (4k): la ciudad en cuadrícula y la distancia del taxista.
    mundo: {
      hecho: 'En una ciudad en cuadrícula, todos los caminos miden igual',
      parrafos: [
        'Piensa en una ciudad de calles rectas que se cruzan en ángulo recto, como una cuadrícula. Para ir de una esquina a otra, un taxi solo avanza por cuadras horizontales y verticales.',
        'Si nunca retrocedes, todos esos caminos miden lo mismo: las cuadras horizontales suman el ancho y las verticales, el alto, como los escalones trasladados. Los matemáticos llaman a esa medida la distancia del taxista: lo que avanza a lo ancho más lo que avanza a lo alto.',
      ],
      pregunta: {
        texto: 'Para ir 3 cuadras al este y 4 al norte sin retroceder, ¿cuántas cuadras camina una persona?',
        opciones: [
          { id: 'c', texto: '7 cuadras, por cualquier camino', correcta: true },
          { id: 'cinco', texto: '5 cuadras, en línea recta', error: 'TP-10', siFuera: 'Bien la distancia en línea recta. Pero en una cuadrícula no se cruza por dentro de las manzanas: se camina por las calles.' },
          { id: 'depende', texto: 'Depende del camino', error: 'TP-06', siFuera: 'Bien que hay muchos caminos. Pero si nunca retrocedes, las cuadras al este siempre suman 3 y al norte, 4.' },
        ],
        porque: 'Las cuadras al este suman 3 y las cuadras al norte suman 4, en el orden que sea: 3 + 4 = 7 cuadras.',
      },
      // Fuente leída (23 dic): arXiv:1101.2920, p. 1: en la geometría del taxista uno se mueve por líneas horizontales y
      // verticales, como un taxi por una ciudad de trazo perfecto, y la distancia es |x2 − x1| + |y2 − y1|. Lima (1535) y
      // Menger (1952) salieron: no se pudieron cotejar.
      fuente: 'K. P. Thompson, «Arbitrary Sectioning of Angles in Taxicab Geometry», arXiv:1101.2920 (2011).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso5(r, ['escalera', 'muesca', 'letra'][s % 3], 'r');
        return { enunciado: enun5(c), datos: [D_REGLA5, c.h ? D_PH : D_PAB], dibujo: figPol(c.pts, { objeto: 'huerta', u: 'm' }), pasos: pasos5(c), respuesta: [F(`${num(c.P)} m`)] };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 escalera · 1 muesca en un lado · 2 letra U.
    ahoraTu: {
      pieza: PZ,
      voz: 'Traslada lo que llega al borde.',
      generar(s) {
        const r = azar(s), c = caso5(r, ['escalera', 'muesca', 'letra'][s % 3], 'a');
        return { pregunta: enun5(c), datos: [D_REGLA5, c.h ? D_PH : D_PAB], dibujo: figPol(c.pts, { objeto: 'huerta', u: 'm' }), opciones: opsNum(c.P, distractores5(c), 'm'),
          solucion: { texto: `Rectángulo: 2 · (${c.a} + ${c.b}) = ${2 * (c.a + c.b)} m${c.h ? `; paredes del hueco: 2 · ${c.h} = ${2 * c.h} m` : ''}. P = ${num(c.P)} m.`, dibujo: figPol(c.pts, { objeto: 'huerta', u: 'm', corridos: c.tipo === 'escalera' ? 0 : undefined, borde: 0 }) } };
      },
    },
  };

  // ---------- Ejemplos de «Deslizar lados hasta el borde» ----------
  // P lo da perimPol() sobre el polígono dibujado; su «espera» lo comprueba. Cuentas rehechas aparte (script): 15/15.
  const rect = (a, b) => [[0, b], [0, 0], [a, 0], [a, b]];
  function ej5(o) {
    const P = perimPol(o.pts), { a, b } = caja(o.pts), h = (P - 2 * (a + b)) / 2, fondos = o.fondos || (h ? [h] : []);
    if (fondos.reduce((x, y) => x + y, 0) !== h) throw new Error(`ejemplo «${o.titulo}»: los fondos no suman ${h}`);
    USADOS.add(JSON.stringify(o.pts));
    CUENTAS.push({ idea: 5, titulo: o.titulo, pts: o.pts, respuesta: `${num(P)} ${o.u || 'cm'}` });
    const c = { pts: o.pts, a, b, h, P, tipo: h ? 'muesca' : 'escalera' };
    const mot = { caja: 'toma solo el rectángulo que la encierra', una: 'suma una sola pared de cada entrante', resta: 'resta las paredes en vez de sumarlas', area: 'multiplica: eso es el área', diag: 'corta en línea recta por los escalones', mitad: 'suma el ancho y el alto una sola vez' };
    const alts = o.letra ? altsNum(P, distractores5(c).map(d => [d.valor, mot[d.id]]).concat(o.extra || []), o.letra, o.u || 'cm') : undefined;
    const u = o.u || 'cm';
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: `${o.enun} ¿Cuál es su perímetro?`, datos: [D_REGLA5, h ? D_PH : D_PAB], figura: figPol(o.pts, { objeto: o.objeto, u, extra: o.cotas }),
      resp: `${num(P)} ${u}`, espera: o.espera, alts, letra: o.letra,
      sol: [
        { texto: `Traslado al borde lo que llega: queda el rectángulo de ${num(a)} × ${num(b)} ${u}.`, ecuacion: [`2 · (${num(a)} + ${num(b)}) = ${num(2 * (a + b))} ${u}`] },
        { texto: !h ? 'No hay entrantes: no se suma nada más.'
          : fondos.length === 1 ? `El entrante tiene dos paredes de ${num(h)} ${u}: 2 · ${num(h)} = ${num(2 * h)} ${u} más.`
            : fondos.every(f => f === fondos[0]) ? `Hay ${fondos.length} entrantes de ${num(fondos[0])} ${u} de fondo, cada uno con dos paredes: ${fondos.length} · 2 · ${num(fondos[0])} = ${num(2 * h)} ${u} más.`
              : `Cada entrante agrega dos veces su fondo: 2 · (${fondos.map(num).join(' + ')}) = ${num(2 * h)} ${u} más.`, ecuacion: ['P = ', `${num(2 * (a + b))} + ${num(2 * h)} = `.repeat(h ? 1 : 0), F(`${num(P)} ${u}`)] },
      ] });
  }
  const EJEMPLOS_5 = [
    ej5({ nivel: 1, titulo: 'Escalera de cuatro gradas', espera: '26 cm', enun: 'Una figura en escalera de 4 gradas mide 8 cm de ancho abajo y 5 cm de alto.', pts: escalonada(8, 5, 4, 0) }),
    ej5({ nivel: 1, titulo: 'Rectángulo con muesca', espera: '24 cm', enun: 'Un rectángulo de 7 × 4 cm tiene una muesca de 2 cm de ancho y 1 cm de fondo en su lado de arriba.', pts: conMuesca(rect(7, 4), 3, 2, 1), cotas: [[[5, 0], [5, 1], '1 cm', 'h', 1]] }),
    ej5({ nivel: 1, titulo: 'La letra L', espera: '22 cm', enun: 'Una letra L mide 6 cm de ancho y 5 cm de alto; su trazo tiene 2 cm de grosor.', pts: [[0, 0], [2, 0], [2, 3], [6, 3], [6, 5], [0, 5]] }),
    ej5({ nivel: 1, titulo: 'La terraza de seis gradas', espera: '42 m', u: 'm', objeto: 'huerta', enun: 'Una terraza en escalera de 6 gradas mide 12 m de ancho abajo y 9 m de alto.', pts: escalonada(12, 9, 6, 0) }),
    ej5({ nivel: 1, titulo: 'Muesca en un listón', espera: '30 cm', enun: 'Una tabla de 10 × 3 cm tiene una muesca de 3 cm de ancho y 2 cm de fondo en su lado de arriba.', pts: conMuesca(rect(10, 3), 4, 3, 2), cotas: [[[7, 0], [7, 2], '2 cm', 'h', 1]] }),
    ej5({ nivel: 2, titulo: 'La letra U', espera: '36 cm', enun: 'Una letra U mide 8 cm de ancho y 6 cm de alto; su hueco mide 4 cm de ancho y 4 cm de fondo.', pts: conMuesca(rect(8, 6), 2, 4, 4), cotas: [[[6, 0], [6, 4], '4 cm', 'h', 1]] }),
    ej5({ nivel: 2, titulo: 'La letra T', espera: '32 cm', enun: 'Una letra T mide 9 cm de ancho y 7 cm de alto: la barra de arriba tiene 2 cm de alto y el palo, 3 cm de ancho.', pts: [[0, 0], [9, 0], [9, 2], [6, 2], [6, 7], [3, 7], [3, 2], [0, 2]] }),
    ej5({ nivel: 2, titulo: 'Pirámide escalonada', espera: '28 m', u: 'm', enun: 'Un muro con forma de pirámide escalonada mide 10 m de base y 4 m de alto; sus escalones suben por los dos lados.', pts: [[0, 4], [0, 3], [1, 3], [1, 2], [2, 2], [2, 1], [3, 1], [3, 0], [7, 0], [7, 1], [8, 1], [8, 2], [9, 2], [9, 3], [10, 3], [10, 4]] }),
    ej5({ nivel: 2, titulo: 'Esquina recortada', espera: '24 cm', enun: 'A un rectángulo de 7 × 5 cm se le recorta un cuadrado de 2 cm en una esquina.', pts: [[0, 0], [5, 0], [5, 2], [7, 2], [7, 5], [0, 5]] }),
    ej5({ nivel: 2, titulo: 'Escalera con muesca', espera: '28 m', u: 'm', objeto: 'huerta', enun: 'Un terreno en escalera de 3 gradas mide 8 m de ancho abajo y 4 m de alto; tiene un entrante de 1 m de ancho y 2 m de fondo arriba.', pts: conMuesca(escalonada(8, 4, 3, 3.2), 1, 1, 2), cotas: [[[2, 0], [2, 2], '2 m', 'h', 1]] }),
    ej5({ nivel: 3, titulo: 'La letra E', espera: '48 cm', letra: 'B', fondos: [4, 4], enun: 'Una letra E mide 6 cm de ancho y 10 cm de alto; tiene dos huecos de 4 cm de fondo.', pts: [[0, 0], [6, 0], [6, 2], [2, 2], [2, 4], [6, 4], [6, 6], [2, 6], [2, 8], [6, 8], [6, 10], [0, 10]], cotas: [[[2, 2], [6, 2], '4 cm', 'h', 1]] }),
    ej5({ nivel: 3, titulo: 'Muesca y esquina', espera: '40 cm', letra: 'D', enun: 'Un rectángulo de 12 × 5 cm tiene una muesca de 2 cm de ancho y 3 cm de fondo arriba y una esquina recortada de 2 × 2 cm abajo.', pts: [[0, 0], [5, 0], [5, 3], [7, 3], [7, 0], [12, 0], [12, 3], [10, 3], [10, 5], [0, 5]], cotas: [[[7, 0], [7, 3], '3 cm', 'h', 1]] }),
    ej5({ nivel: 3, titulo: 'La letra H', espera: '46 cm', letra: 'A', fondos: [3, 3], enun: 'Una letra H mide 8 cm de ancho y 9 cm de alto; tiene un hueco arriba y otro abajo, de 3 cm de fondo cada uno.', pts: [[0, 0], [3, 0], [3, 3], [5, 3], [5, 0], [8, 0], [8, 9], [5, 9], [5, 6], [3, 6], [3, 9], [0, 9]], cotas: [[[5, 0], [5, 3], '3 cm', 'h', 1]] }),
    ej5({ nivel: 3, titulo: 'Dos muescas', espera: '34 cm', letra: 'E', fondos: [2, 2], enun: 'Un rectángulo de 9 × 4 cm tiene dos muescas de 1 cm de ancho y 2 cm de fondo en su lado de arriba.', pts: conMuesca(conMuesca(rect(9, 4), 2, 1, 2), 6, 1, 2), cotas: [[[3, 0], [3, 2], '2 cm', 'h', 1]] }),
    ej5({ nivel: 3, titulo: 'Un marco con ranura', espera: '38 cm', letra: 'C', enun: 'Una pieza de 10 × 4 cm tiene una ranura de 1 cm de ancho y 5 cm de fondo que entra por su lado izquierdo.', pts: [[0, 0], [10, 0], [10, 4], [0, 4], [0, 2], [5, 2], [5, 1], [0, 1]], cotas: [[[0, 1], [5, 1], '5 cm', 'h', -1]] }),
  ];
  deslizar.ejemplos = EJEMPLOS_5;

  // ====================================================================================================================
  // ---------- Idea 6: los arcos chicos suman igual ----------
  // Objeto: un adorno de alambre con arcos sobre un listón de 12 cm (rm-trazos, objeto «adorno»). Cambia: cuántos arcos
  // iguales hay. · Permanece: el listón de 12 cm. · Progresa: el tamaño de cada arco. · Se reserva: el arco grande arriba
  // y cuatro chicos abajo sobre un listón de 16 cm, que el juego no arma ni escribe (Predice: 16π cm). · Debe verse: el diámetro de cada arco sobre el listón.
  const piTxt = (k, m = 0, u = 'cm') => `${k ? `${k === 1 ? '' : num(k)}π` : ''}${k && m ? ' + ' : ''}${m ? num(m) : ''} ${u}`;
  // Adorno: arcos sobre un segmento horizontal. arcos: [{ d (diámetro), arriba }] en orden; los de arriba y los de abajo
  // se reparten el segmento por separado.
  // Arcos sobre un segmento de D cm dibujado con 7 unidades de ancho: los de arriba y los de abajo, uno tras otro desde la
  // izquierda. El alto sale de los arcos más grandes (o de o.y0 y o.alto, para que el juego no cambie de alto).
  function figArcos(D, arriba, abajo, o = {}) {
    const k = 7 / D, x0 = 1.5, up = arriba.length ? Math.max(...arriba) * k / 2 : 0, down = abajo.length ? Math.max(...abajo) * k / 2 : 0;
    const y0 = o.y0 === undefined ? 0.5 + up : o.y0, cota = o.cota !== false;
    const d = { ancho: 10, alto: o.alto || y0 + down + (cota ? 1.1 : 0.4), objeto: o.objeto === undefined ? 'adorno' : o.objeto, arcos: [], tramos: [], cotas: [], textos: [] };
    let x = x0;
    for (const a of arriba) { d.arcos.push({ cx: x + a * k / 2, cy: y0, r: a * k / 2, arriba: true, color: o.colArriba === undefined ? 'o' : o.colArriba }); x += a * k; }
    x = x0;
    for (const a of abajo) { d.arcos.push({ cx: x + a * k / 2, cy: y0, r: a * k / 2, arriba: false, color: o.colAbajo === undefined ? 'i' : o.colAbajo }); x += a * k; }
    if (o.listón !== false) d.tramos.push({ de: [x0, y0], a: [x0 + D * k, y0], discontinua: !o.recto, grueso: !!o.recto });
    if (cota) d.cotas.push({ de: [x0, y0 + down + 0.1], a: [x0 + D * k, y0 + down + 0.1], t: `${o.letra ? 'D = ' : ''}${num(D)} cm`, lado: 1, sep: 6 });
    // El radio, de la mitad del lado recto a su punta (cuando el dato es el radio).
    if (o.radio) d.cotas.push({ de: [x0 + D * k / 2, y0 + down + 0.1], a: [x0 + D * k, y0 + down + 0.1], t: `${num(D / 2)} cm`, lado: 1, sep: 6 });
    return { pieza: PZ, datos: d, estado: {} };
  }
  // Región de medio círculo de diámetro D a la que se le quita, desde la punta izquierda, medio círculo de diámetro d.
  function mordida(D, dm) {
    const k = 7 / D, x0 = 1.5, y0 = 0.5 + 3.5;
    return { pieza: PZ, estado: {}, datos: { ancho: 10, alto: y0 + 1.1, objeto: null,
      arcos: [{ cx: x0 + 3.5, cy: y0, r: 3.5, arriba: true, color: 'o' }, { cx: x0 + dm * k / 2, cy: y0, r: dm * k / 2, arriba: true, color: 'i' }],
      tramos: [{ de: [x0, y0], a: [x0 + dm * k, y0], discontinua: true }, { de: [x0 + dm * k, y0], a: [x0 + 7, y0], grueso: true }],
      cotas: [{ de: [x0, y0 + 0.1], a: [x0 + dm * k, y0 + 0.1], t: `${num(dm)} cm`, color: 'i', lado: 1, sep: 6 }, { de: [x0 + dm * k, y0 + 0.1], a: [x0 + 7, y0 + 0.1], t: `${num(D - dm)} cm`, lado: 1, sep: 6 }] } };
  }
  // Flor: sobre cada lado de un cuadrado de l cm, una semicircunferencia hacia afuera. El cuadrado va punteado: no es borde.
  function flor(l) {
    const S = 2.2, R = S / 2, x0 = 5 - R, y0 = 0.5 + R, X1 = x0 + S, Y1 = y0 + S;
    return { pieza: PZ, estado: {}, datos: { ancho: 10, alto: Y1 + R + 0.5, objeto: null,
      tramos: [{ de: [x0, y0], a: [X1, y0], discontinua: true }, { de: [X1, y0], a: [X1, Y1], discontinua: true }, { de: [X1, Y1], a: [x0, Y1], discontinua: true }, { de: [x0, Y1], a: [x0, y0], discontinua: true }],
      arcos: [{ cx: 5, cy: y0, r: R, arriba: true, color: 'o' }, { cx: 5, cy: Y1, r: R, arriba: false, color: 'o' }, { cx: x0, cy: y0 + R, r: R, vertical: true, lado: -1, color: 'o' }, { cx: X1, cy: y0 + R, r: R, vertical: true, lado: 1, color: 'o' }],
      textos: [{ x: 5, y: y0 + R, t: `${num(l)} cm` }] } };
  }
  const juego6 = v => 12 / v.n;
  // El caso de la predicción no sale en «Así se resuelve» ni en «Ahora tú».
  USADOS.add('Sobre un segmento de 16 cm se dibuja una semicircunferencia grande arriba y 4 semicircunferencias iguales abajo.');
  const D_REGLA6 = 'Una semicircunferencia de diámetro d mide π · d / 2.';

  // Casos al azar: arcos sobre un segmento, región semicircular y pista (rectángulo con dos semicírculos).
  function caso6(r, tipo, quien) {
    for (let i = 0; i < 200; i++) {
      let fig, k, m, desc, dist;
      if (tipo === 'arcos') {
        const n = r.ent(2, 6), d = r.ent(1, 4), D = n * d, arriba = r() < 0.5;
        k = (D / 2) * (arriba ? 2 : 1); m = 0;
        desc = arriba ? `Sobre un segmento de ${D} cm se dibuja una semicircunferencia grande arriba y ${n} semicircunferencias iguales abajo.` : `Sobre un segmento de ${D} cm se dibujan ${n} semicircunferencias iguales, una tras otra.`;
        fig = figArcos(D, arriba ? [D] : [], Array(n).fill(d), {});
        dist = [{ id: 'circ', valor: [2 * k, 0], error: 'TP-08', siFuera: 'Bien que usas el diámetro de cada arco. Pero cada uno es media circunferencia: va dividido entre 2.' },
          { id: 'radio', valor: [k / 2, 0], error: 'TP-08', siFuera: 'Bien la cuenta con π. Pero usaste el radio donde iba el diámetro.' },
          { id: 'recto', valor: [k, D], error: 'TP-09', siFuera: 'Bien el largo de los arcos. Pero el segmento de abajo no es parte del alambre.' }];
        if (arriba) dist.push({ id: 'solo', valor: [k / 2, 0], error: 'TP-17', siFuera: 'Bien el largo de los arcos chicos. Pero falta el arco grande de arriba.' });
      } else if (tipo === 'region') {
        const D = 2 * r.ent(2, 9);
        k = D / 2; m = D; desc = `Una región tiene forma de medio círculo de ${D} cm de diámetro.`;
        fig = figArcos(D, [D], [], { recto: true, objeto: null });
        dist = [{ id: 'sin', valor: [k, 0], error: 'TP-09', siFuera: 'Bien el borde curvo. Pero la región también está limitada por su diámetro, el lado recto.' },
          { id: 'circ', valor: [2 * k, m], error: 'TP-08', siFuera: 'Bien que sumas el lado recto. Pero la parte curva es media circunferencia, no una entera.' },
          { id: 'radio', valor: [k, m / 2], error: 'TP-08', siFuera: 'Bien la parte curva. Pero el lado recto es el diámetro entero, no el radio.' }];
      } else {
        const a = r.ent(4, 12), b = 2 * r.ent(1, 4);
        if (a <= b) continue;
        k = b; m = 2 * a; desc = `Una pista tiene dos lados rectos de ${a} cm y, en cada punta, una semicircunferencia de ${b} cm de diámetro.`;
        const E = 7 / (a + b), x0 = 1.5, y0 = 1, R = b * E / 2;
        fig = { pieza: PZ, estado: {}, datos: { ancho: 10, alto: 4 + 0.2, objeto: null, tramos: [{ de: [x0 + R, y0], a: [x0 + R + a * E, y0], grueso: true }, { de: [x0 + R, y0 + 2 * R], a: [x0 + R + a * E, y0 + 2 * R], grueso: true }],
          arcos: [], cotas: [{ de: [x0 + R, y0 + 2 * R], a: [x0 + R + a * E, y0 + 2 * R], t: `${a} cm`, color: 'o', lado: 1 }], textos: [] } };
        // Las puntas: dos semicircunferencias verticales (cada una como dos cuartos dibujados con la pieza: arco girado).
        fig.datos.arcos = [{ cx: x0 + R, cy: y0 + R, r: R, vertical: true, lado: -1, color: 'i' }, { cx: x0 + R + a * E, cy: y0 + R, r: R, vertical: true, lado: 1, color: 'i' }];
        dist = [{ id: 'circ', valor: [2 * k, m], error: 'TP-08', siFuera: 'Bien los lados rectos. Pero las dos puntas juntas forman una sola circunferencia, no dos.' },
          { id: 'sin', valor: [k, 0], error: 'TP-17', siFuera: 'Bien las puntas curvas. Pero faltan los dos lados rectos de la pista.' },
          { id: 'diam', valor: [k, m + 2 * b], error: 'TP-03', siFuera: 'Bien la pista. Pero los diámetros de las puntas quedan adentro: no son borde.' }];
      }
      const key = desc;
      if (USADOS.has(key) || (quien && !toca(key, quien))) continue;
      return { fig, k, m, desc, dist, tipo };
    }
    throw new Error('caso6');
  }
  const enun6 = c => `${c.desc} ${c.tipo === 'arcos' ? '¿Cuánto mide el alambre de todos los arcos?' : '¿Cuál es su perímetro?'}`;
  function opsPi(c) {
    const t = ([k, m]) => piTxt(k, m), vistos = new Set([t([c.k, c.m])]), out = [{ id: 'c', texto: t([c.k, c.m]), correcta: true }];
    for (const d of c.dist) if (!vistos.has(t(d.valor)) && out.length < 4) { vistos.add(t(d.valor)); out.push({ id: d.id, texto: t(d.valor), error: d.error, siFuera: d.siFuera }); }
    return out;
  }

  const arcos = {
    id: 'arcos-que-suman',
    titulo: 'Los arcos chicos suman igual',
    pregunta: 'Si un segmento se reparte entre varios arcos, ¿cuánto suman los arcos?',
    temas: ['Perímetros de figuras circulares'],
    pieza: PZ,
    aprendizaje: 'Una semicircunferencia mide π · d / 2; arcos que se reparten un mismo segmento suman lo mismo que un arco sobre todo el segmento.',
    actividad: 'Repartir un listón de 12 cm entre arcos iguales de alambre.',
    // Lee: la semicircunferencia y su medida. No dice qué pasa con el arco grande y los chicos juntos (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El adorno de alambre', texto: 'Lucía dobla alambre para un adorno: hace arcos con forma de media circunferencia que se apoyan en un listón de madera de 12 cm.',
          pieza: PZ, dibujo: figArcos(12, [], [6, 6]) },
        { titulo: 'Medio contorno', texto: 'Una circunferencia mide π veces su diámetro, con π cerca de 3,14. Una semicircunferencia es la mitad: mide π por su diámetro, entre dos. Si el diámetro es 6 cm, mide 3π cm, unos 9,4 cm.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántos arcos iguales se reparten el listón. Mira el diámetro de cada arco y cuánto alambre usan entre todos.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Elige cuántos arcos iguales se reparten el listón de 12 cm. Mira cuánto mide cada uno y cuánto suman.',
      mision: {
        texto: 'Logra que cada arco mida exactamente π cm.',
        logrado: v => juego6(v) === 2,
        bien: ['Listo: cada arco tiene 2 cm de diámetro y mide π cm.'],
      },
      voz: 'Mira cuánto suman todos.',
      leyenda: [
        { s: Q('◡'), t: 'semicircunferencia de diámetro d' },
        { s: '┄', t: 'el listón de 12 cm' },
      ],
      controles: [{ id: 'n', etiqueta: 'Arcos', opciones: [1, 2, 3, 4, 6].map(k => ({ valor: k, texto: String(k) })), inicio: 2 }],
      dibujo: v => figArcos(12, [], Array(v.n).fill(12 / v.n), { y0: 0.6, alto: 0.6 + 3.5 + 1.1 }),
      lectura: v => [`${v.n} ${v.n === 1 ? 'arco' : 'arcos'} de `, Q(`d = ${num(juego6(v))}`), ` cm: suman ${num(v.n * juego6(v) / 2)}π cm`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Lucía hace otro adorno sobre un listón de 16 cm: una semicircunferencia grande arriba y cuatro semicircunferencias iguales abajo. ¿Cuánto alambre usa en todos los arcos?',
      datos: ['Listón: 16 cm', 'Arriba: un arco sobre todo el listón', 'Abajo: cuatro arcos iguales'],
      voz: 'Mira el diámetro de cada arco.',
      opciones: [
        { id: 'abajo', texto: '8π cm', error: 'TP-17', siFuera: 'Bien la cuenta de un lado: los cuatro de abajo suman 8π cm. Pero el arco de arriba también es alambre, y mide otros 8π cm.' },
        { id: 'c', texto: '16π cm', correcta: true },
        { id: 'recto', texto: '16π + 16 cm', error: 'TP-09', siFuera: 'Bien los arcos. Pero el listón es de madera: no es parte del alambre.' },
        { id: 'circ', texto: '32π cm', error: 'TP-08', siFuera: 'Bien que sumas arriba y abajo. Pero cada arco es media circunferencia: va dividido entre 2.' },
      ],
      dibujo: figArcos(16, [16], [4, 4, 4, 4], { colArriba: null, colAbajo: null }),
      revelar: figArcos(16, [16], [4, 4, 4, 4]),
      coincide: 'Coincide: arriba, 8π cm; abajo, cuatro arcos de 2π cm, otros 8π cm.',
      noCoincide: 'Revisemos cuánto mide cada arco de abajo.',
    },
    mira: {
      haz: ['Reparte los 16 cm', 'Suma los diámetros'],
      pieza: PZ,
      datos: figArcos(16, [16], [4, 4, 4, 4]).datos,
      voz: 'Los diámetros chicos suman el grande.',
      pasos: [
        { estado: { corte: 0 }, texto: ['El arco de ', O('arriba'), ' tiene 16 cm de diámetro.'], ecuacion: [O('π · 16 / 2'), ' = 8π cm'] },
        { estado: { corte: 0 }, texto: ['Los cuatro de ', Q('abajo'), ' se reparten los 16 cm: cada uno tiene 4 cm de diámetro.'], ecuacion: ['4 · ', Q('π · 4 / 2'), ' = 4 · 2π = 8π cm'] },
        { estado: { corte: 0 }, texto: 'Sus diámetros suman 16 cm, el mismo listón: por eso suman lo mismo que el arco grande.', ecuacion: ['8π + 8π = ', F('16π cm')] },
      ],
    },
    regla: {
      texto: 'Una semicircunferencia de diámetro d mide π · d / 2. Si varios arcos, de diámetros d₁, d₂…, se reparten un segmento de largo D, sus largos suman lo mismo que un solo arco sobre todo el segmento. Aparte: si piden el perímetro de una región de medio círculo, se suma también su lado recto, el diámetro.',
      ecuacion: [O('π · D / 2'), ' = ', Q('π · d₁ / 2'), ' + ', Q('π · d₂ / 2'), ' + …'],
      dibujo: figArcos(16, [16], [4, 4, 4, 4], { letra: true }),
      condicion: 'los arcos son semicircunferencias y sus diámetros quedan uno tras otro sobre el mismo segmento.',
      voz: 'Suma diámetros, después multiplica.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), c = caso6(r, ['arcos', 'region', 'pista'][s % 3], 'r');
        const regla = c.tipo === 'arcos' ? 'Los arcos de un mismo lado suman π por el segmento, entre dos.' : c.tipo === 'region' ? 'El borde es la parte curva y el diámetro.' : 'Las dos puntas forman una circunferencia entera; se suman los lados rectos.';
        return { enunciado: enun6(c), datos: [D_REGLA6], dibujo: c.fig,
          pasos: [
            { tipo: 'pide', texto: c.tipo === 'arcos' ? 'Piden el largo total de los arcos.' : 'Piden el perímetro P: todo el borde, curvo y recto.' },
            { tipo: 'datos', texto: c.desc },
            { tipo: 'regla', texto: regla },
            { tipo: 'cuentas', texto: 'Sumo lo curvo y lo recto.', ecuacion: ['P = ', F(piTxt(c.k, c.m))] },
            { tipo: 'sentido', texto: `Con π ≈ 3,14 da unos ${num(Math.round((c.k * Math.PI + c.m) * 10) / 10)} cm.` },
          ],
          respuesta: [F(piTxt(c.k, c.m))] };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 arcos sobre un segmento · 1 región semicircular · 2 pista.
    ahoraTu: {
      pieza: PZ,
      voz: 'Separa lo curvo de lo recto.',
      generar(s) {
        const r = azar(s), c = caso6(r, ['arcos', 'region', 'pista'][s % 3], 'a');
        return { pregunta: enun6(c), datos: [D_REGLA6], dibujo: c.fig, opciones: opsPi(c),
          solucion: { texto: `Lo curvo mide ${piTxt(c.k)}${c.m ? ` y lo recto, ${num(c.m)} cm` : ''}: P = ${piTxt(c.k, c.m)}.` } };
      },
    },
  };

  // ---------- Ejemplos de «Los arcos chicos suman igual» ----------
  // k (coeficiente de π) y m (lo recto) salen de los diámetros dados; su «espera» lo comprueba. Cuentas aparte: 15/15.
  function ej6(o) {
    const k = o.curvos.reduce((s, d) => s + d / 2, 0), m = o.rectos || 0, resp = piTxt(k, m);
    CUENTAS.push({ idea: 6, titulo: o.titulo, curvos: o.curvos, rectos: m, respuesta: resp });
    let alts;
    if (o.letra) {
      const ds = [[2 * k, m, 'toma cada semicircunferencia como una circunferencia entera'], [k / 2, m, 'usa el radio donde va el diámetro'], [k, m + (o.sobra || 0), o.sobra ? 'suma un segmento que no es borde' : null], [k, 0, m ? 'olvida los lados rectos' : null], [k, m + (m && o.curvos.length === 1 ? 1 : 2) * (o.curvos[0] || 0), m && o.curvos.length === 1 ? 'cuenta el diámetro dos veces' : 2 * o.curvos[0] === o.curvos.reduce((x, y) => x + y, 0) ? 'suma también los diámetros' : 'suma también dos de los diámetros']]
        .filter(d => d[2] && piTxt(d[0], d[1]) !== resp);
      const vistos = new Set([resp]), malas = [];
      for (const d of ds.concat(o.extra || [])) { const t = piTxt(d[0], d[1]); if (!vistos.has(t)) { vistos.add(t); malas.push([t, d[2]]); } }
      const fila = malas.slice(0, 4), q = 'ABCDE'.indexOf(o.letra);
      if (fila.length < 4) throw new Error(`ejemplo «${o.titulo}»: faltan distractores`);
      fila.splice(q, 0, [resp]);
      alts = fila;
    }
    return armar({ nivel: o.nivel, titulo: o.titulo, enun: `${o.enun} ${o.pide || '¿Cuál es su perímetro?'}`, datos: [D_REGLA6], figura: o.fig, resp, espera: o.espera, alts, letra: o.letra,
      sol: [{ texto: o.paso }, { texto: m ? `Lo curvo suma ${piTxt(k)} y lo recto, ${num(m)} cm.` : `Los arcos suman ${piTxt(k)}.`, ecuacion: ['P = ', F(resp)] }] });
  }
  // Pista: dos lados rectos de a y una semicircunferencia de diámetro b en cada punta, hacia afuera (o hacia adentro: el
  // rectángulo mordido). El diámetro de las puntas va rotulado afuera: a la izquierda de la pista, o en una cota a la
  // derecha del rectángulo mordido.
  const pista = (a, b, haciaAfuera = true) => {
    const E = Math.min(haciaAfuera ? 6.6 / (a + b) : 6.4 / a, 3.4 / b), R = b * E / 2, x0 = 5 - (a * E) / 2 - R, y0 = 0.6, xa = x0 + R, xb = x0 + R + a * E;
    const d = { ancho: 10, alto: y0 + 2 * R + 1.2, objeto: null, tramos: [{ de: [xa, y0], a: [xb, y0], grueso: true }, { de: [xa, y0 + 2 * R], a: [xb, y0 + 2 * R], grueso: true }],
      arcos: [{ cx: xa, cy: y0 + R, r: R, vertical: true, lado: haciaAfuera ? -1 : 1, color: 'i' }, { cx: xb, cy: y0 + R, r: R, vertical: true, lado: haciaAfuera ? 1 : -1, color: 'i' }],
      cotas: [{ de: [xa, y0 + 2 * R], a: [xb, y0 + 2 * R], t: `${a} cm`, color: 'o', lado: 1 }], textos: [] };
    if (haciaAfuera) d.textos.push({ x: xa - R - 0.4, y: y0 + R, t: `${b} cm`, color: 'i', ancla: 'end' });
    else d.cotas.push({ de: [xb, y0], a: [xb, y0 + 2 * R], t: `${b} cm`, color: 'i', lado: -1 });
    return { pieza: PZ, estado: {}, datos: d };
  };
  const EJEMPLOS_6 = [
    ej6({ nivel: 1, titulo: 'Media circunferencia', espera: '5π cm', enun: 'Un alambre tiene forma de semicircunferencia de 10 cm de diámetro.', pide: '¿Cuánto mide el alambre?', curvos: [10], fig: figArcos(10, [10], [], { listón: false }), paso: 'Una semicircunferencia de 10 cm de diámetro mide π · 10 / 2.' }),
    ej6({ nivel: 1, titulo: 'Tres arcos en fila', espera: '6π cm', enun: 'Sobre un segmento de 12 cm hay tres semicircunferencias iguales, una tras otra.', pide: '¿Cuánto suman los arcos?', curvos: [4, 4, 4], fig: figArcos(12, [], [4, 4, 4]), paso: 'Cada arco tiene 4 cm de diámetro y mide 2π cm.' }),
    ej6({ nivel: 1, titulo: 'Región de medio círculo', espera: '4π + 8 cm', enun: 'Una región tiene forma de medio círculo de 8 cm de diámetro.', curvos: [8], rectos: 8, fig: figArcos(8, [8], [], { recto: true, objeto: null }), paso: 'Su borde es la semicircunferencia, 4π cm, y el diámetro, 8 cm.' }),
    ej6({ nivel: 1, titulo: 'Un aro completo', espera: '6π cm', enun: 'Un aro de alambre tiene 6 cm de diámetro.', pide: '¿Cuánto alambre tiene?', curvos: [6, 6], fig: figArcos(6, [6], [6], { listón: false, colAbajo: 'o' }), paso: 'Un aro son dos semicircunferencias de 6 cm de diámetro: π · 6.' }),
    ej6({ nivel: 1, titulo: 'Dos arcos arriba', espera: '6π cm', enun: 'Sobre un listón de 12 cm hay dos semicircunferencias iguales arriba.', pide: '¿Cuánto suman los arcos?', curvos: [6, 6], fig: figArcos(12, [6, 6], []), paso: 'Cada arco tiene 6 cm de diámetro y mide 3π cm.' }),
    ej6({ nivel: 2, titulo: 'Un arco grande y cinco chicos', espera: '10π cm', enun: 'Sobre un listón de 10 cm hay una semicircunferencia grande arriba y cinco iguales abajo.', pide: '¿Cuánto alambre usan todos los arcos?', curvos: [10, 2, 2, 2, 2, 2], fig: figArcos(10, [10], [2, 2, 2, 2, 2]), paso: 'Arriba, 5π cm; abajo, cinco arcos de π cm.' }),
    ej6({ nivel: 2, titulo: 'La pista', espera: '4π + 16 cm', enun: 'Una pista tiene dos lados rectos de 8 cm y, en cada punta, una semicircunferencia de 4 cm de diámetro.', curvos: [4, 4], rectos: 16, fig: pista(8, 4), paso: 'Las dos puntas forman una circunferencia de 4 cm de diámetro: 4π cm.' }),
    ej6({ nivel: 2, titulo: 'Radio, no diámetro', espera: '5π + 10 cm', enun: 'Una región tiene forma de medio círculo de 5 cm de radio.', curvos: [10], rectos: 10, fig: figArcos(10, [10], [], { recto: true, objeto: null, cota: false, radio: true }), paso: 'El radio es 5 cm: el diámetro mide 10 cm. La curva mide 5π cm.' }),
    ej6({ nivel: 2, titulo: 'Región con mordida', espera: '7π + 6 cm', enun: 'Una región es medio círculo de 10 cm de diámetro al que se le quita, desde un extremo, medio círculo de 4 cm de diámetro.', curvos: [10, 4], rectos: 6, fig: mordida(10, 4), paso: 'Su borde: el arco grande, 5π cm; el chico, 2π cm; y lo que queda del diámetro, 10 − 4 = 6 cm.' }),
    ej6({ nivel: 2, titulo: 'Dos arriba y tres abajo', espera: '12π cm', enun: 'Sobre un listón de 12 cm hay dos semicircunferencias iguales arriba y tres iguales abajo.', pide: '¿Cuánto alambre usan los arcos?', curvos: [6, 6, 4, 4, 4], fig: figArcos(12, [6, 6], [4, 4, 4]), paso: 'Cada lado reparte los 12 cm: cada lado suma 6π cm.' }),
    ej6({ nivel: 3, titulo: 'Flor de cuatro pétalos', espera: '8π cm', letra: 'C', enun: 'Sobre cada lado de un cuadrado de 4 cm se dibuja una semicircunferencia hacia afuera.', pide: '¿Cuánto mide el borde de la flor?', curvos: [4, 4, 4, 4], fig: flor(4), paso: 'Son cuatro semicircunferencias de 4 cm de diámetro: 2π cm cada una.', sobra: 16 }),
    ej6({ nivel: 3, titulo: 'Rectángulo mordido', espera: '6π + 20 cm', letra: 'A', enun: 'A un rectángulo de 10 × 6 cm se le quita medio círculo hacia adentro en cada lado de 6 cm.', curvos: [6, 6], rectos: 20, fig: pista(10, 6, false), paso: 'Las dos mordidas juntas forman una circunferencia de 6 cm: 6π cm. Quedan los dos lados de 10 cm.' }),
    ej6({ nivel: 3, titulo: 'Seis arcos bajo uno grande', espera: '18π cm', letra: 'E', enun: 'Sobre un listón de 18 cm hay una semicircunferencia grande arriba y seis iguales abajo.', pide: '¿Cuánto alambre usan todos los arcos?', curvos: [18, 3, 3, 3, 3, 3, 3], fig: figArcos(18, [18], [3, 3, 3, 3, 3, 3]), paso: 'Arriba, 9π cm; abajo, seis arcos de 1,5π cm, otros 9π cm.', extra: [[18, 18, 'suma también el listón']] }),
    ej6({ nivel: 3, titulo: 'Grande y dos medianos', espera: '16π cm', letra: 'B', enun: 'Una figura de alambre tiene un arco de 16 cm de diámetro arriba y dos de 8 cm abajo, sobre el mismo segmento.', pide: '¿Cuánto alambre tiene?', curvos: [16, 8, 8], fig: figArcos(16, [16], [8, 8]), paso: 'Arriba, 8π cm; abajo, dos arcos de 4π cm, otros 8π cm.', sobra: 16 }),
    ej6({ nivel: 3, titulo: 'Tres arcos distintos', espera: '14π cm', letra: 'D', enun: 'Sobre un segmento de 14 cm hay una semicircunferencia grande arriba y abajo tres de 2, 4 y 8 cm de diámetro.', pide: '¿Cuánto alambre usan los arcos?', curvos: [14, 2, 4, 8], fig: figArcos(14, [14], [2, 4, 8]), paso: 'Abajo los diámetros suman 2 + 4 + 8 = 14 cm: lo mismo que arriba, 7π cm.', extra: [[14, 14, 'suma también el segmento']] }),
  ];
  arcos.ejemplos = EJEMPLOS_6;
  const HISTORIA = {
    texto: 'En 1736, Euler publicó la solución del problema de los puentes de Königsberg: mostró que no se podían cruzar los siete puentes en un solo paseo. En el título habla de una «geometría de la posición»: una geometría donde la distancia no importa, solo cómo se conectan las cosas. Su resultado es la regla de los vértices impares. Medir un borde es otra pregunta.',
    pregunta: '¿Qué importa más: el largo o las conexiones?',
    // Fuente leída (23 dic): MacTutor, «A history of Topology»: el artículo de 1736, su título y lo que demuestra.
    fuente: { titulo: 'MacTutor (Universidad de St Andrews), «A history of Topology»: Euler y los puentes de Königsberg, 1736', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Topology_in_mathematics/' },
  };
  const IDEAS = [unTrazo, minimo2, extremos, juntas, deslizar, arcos];
  // ====================================================================================================================
  // ---------- Laboratorio ----------
  // La mesa 3D de la Mesa 8 («La hormiga en las aristas», nucleo/trazos3d.js) va primera y sin cambios. Las otras tres
  // mesas de antes siguen sobre rm-plano con sus ids; solo cambian sus colores (impar en naranja, par en tinta, el
  // entrante en carmín: sin verde junto al rojo). Sus ayudas viven aquí, en su propio bloque.
  const LAB = (function () {
  const f = (n, d = 2) => Kit.formatear(n, d);
  const I = { v: 'c-o', t: 'impares' }, P = { v: 'c-f', t: 'P' };
  const PLANO = () => Kit.piezas['rm-plano'];
  const aFig = (datos, x, y) => { const g = PLANO().geometria(datos); return { x: g.X(x), y: g.Y(y) }; };
  const aUnid = (datos, pt) => { const g = PLANO().geometria(datos); return [(pt.x - g.X(0)) / g.k, (pt.y - g.Y(0)) / g.k]; };
  function analizar(nodos, aristas) {
    const g = Object.fromEntries(nodos.map(n => [n.id, 0]));
    for (const [a, b] of aristas) { g[a]++; g[b]++; }
    const usados = nodos.filter(n => g[n.id] > 0).map(n => n.id);
    const ady = Object.fromEntries(usados.map(id => [id, []]));
    for (const [a, b] of aristas) { ady[a].push(b); ady[b].push(a); }
    const vistos = new Set([usados[0]]), pila = [usados[0]];
    while (pila.length) for (const v of ady[pila.pop()]) if (!vistos.has(v)) { vistos.add(v); pila.push(v); }
    const conexo = vistos.size === usados.length;
    const impares = usados.filter(id => g[id] % 2).length;
    const veredicto = !conexo ? 'no' : impares === 0 ? 'cerrado' : impares === 2 ? 'abierto' : 'no';
    return { g, conexo, impares, veredicto };
  }
  function dibujoGrafo(nodos, aristas, conGrados, extra = {}) {
    const { g } = analizar(nodos, aristas);
    return {
      ancho: 10, alto: 6,
      nodos: nodos.filter(n => g[n.id] > 0).map(n => Object.assign({ id: n.id, x: n.x, y: n.y, r: 13 }, conGrados ? { t: String(g[n.id]), color: g[n.id] % 2 ? 'o' : undefined } : {})),
      aristas: aristas.map(([a, b]) => ({ de: a, a: b, grosor: 'variable' })),
      pie: extra.pie,
    };
  }
  const VERED = { cerrado: 'Sí, y vuelve al inicio', abierto: 'Sí, de un impar al otro', no: 'No sale de un trazo' };
  const LADOS = [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a']];
  const CASA = { n: [{ id: 'a', x: 3, y: 2.4 }, { id: 'b', x: 7, y: 2.4 }, { id: 'c', x: 7, y: 5.6 }, { id: 'd', x: 3, y: 5.6 }, { id: 'e', x: 5, y: 0.4 }], a: LADOS.concat([['b', 'd'], ['a', 'e'], ['e', 'b']]) };   // una sola diagonal: con las dos sería la reja del Predice de la idea 1
  const ESC = (W, H) => { const k = Math.min(7.4 / W, 4.8 / H), x0 = 5.6 - W * k / 2, y0 = 0.6; return { k, x0, y0, X: u => x0 + u * k, Y: v => y0 + v * k }; };
  const escalera = (W, H, n, entrante = 0, extra = {}) => {
    const { X, Y } = ESC(W, H);
    const pts = [[X(0), Y(H)], [X(0), Y(0)]];
    if (entrante) { const a = W * 0.2; pts.push([X(a), Y(0)], [X(a), Y(entrante)], [X(a + W * 0.15), Y(entrante)], [X(a + W * 0.15), Y(0)]); }
    // Escalones que bajan desde (W·0.4, 0) hasta (W, H).
    const x1 = W * 0.4;
    for (let i = 0; i < n; i++) { pts.push([X(x1 + (W - x1) * i / n), Y(H * i / n)], [X(x1 + (W - x1) * (i + 1) / n), Y(H * i / n)]); }
    pts.push([X(W), Y(H)]);
    return {
      ancho: 10, alto: 6.2,
      poligonos: [
        { puntos: [[X(0), Y(0)], [X(W), Y(0)], [X(W), Y(H)], [X(0), Y(H)]], discontinua: true, relleno: 0, grosor: 'cuadricula', desde: extra.marco || 0 },
        { puntos: pts, color: 'i', grosor: 'variable', relleno: 0.12 },
      ],
      textos: [{ x: 5, y: Y(H) + 0.45, t: `${f(W)} cm` }, { x: X(0) - 0.2, y: Y(H / 2), t: `${f(H)} cm`, ancla: 'end' }]
        .concat(entrante ? [{ x: X(W * 0.275), y: Y(entrante) + 0.85, t: `${f(entrante)} cm`, color: 'h' }] : []),
      pie: extra.pie,
    };
  };
  // El segmento de la mesa de arcos mide 10 cm, no los 12 del listón de la idea 6: con 12 cm, un arco arriba y tres
  // abajo, la mesa abría mostrando 12π, la respuesta de su Predice (regla 3).
  const D0 = 10;
  const arco = (cx, cy, rad, arriba, n = 24) => Array.from({ length: n + 1 }, (_, k) => {
    const t = Math.PI * k / n;
    return [cx - rad * Math.cos(t), cy + (arriba ? -1 : 1) * rad * Math.sin(t)];
  });
  const r3 = v => trazos3d().recorrido(v.caso, v.desde, v.modo);
  const completaSin = v => v.modo === 'sin' && r3(v).faltan === 0;
  const mesaHormiga = {
    id: 'hormiga-3d', titulo: 'La hormiga en las aristas', pieza: 'rm-trazo-3d',
    consigna: 'Cada vértice dice cuántas aristas le llegan. Elige dónde empieza la hormiga y gira la figura.',
    controles: [
      { id: 'caso', etiqueta: 'Figura', inicio: 'dado', opciones: [{ valor: 'dado', texto: 'Dado' }, { valor: 'carpa', texto: 'Carpa' }, { valor: 'piramide', texto: 'Pirámide' }, { valor: 'farol', texto: 'Farol' }, { valor: 'adorno', texto: 'Adorno' }] },
      { id: 'desde', etiqueta: 'Empieza en (termina en cualquiera)', inicio: 'A', opciones: ['A', 'B', 'C', 'D', 'E'].map(x => ({ valor: x, texto: x })) },
      { id: 'modo', etiqueta: 'Repite aristas', inicio: 'sin', opciones: [{ valor: 'sin', texto: 'No' }, { valor: 'con', texto: 'Sí' }] },
      { id: 't', etiqueta: 'Avance', min: 0, max: 100, paso: 0.5, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 5, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: trazos3d().escena({ caso: v.caso, desde: v.desde, modo: v.modo, avance: v.t / 100 }), estado: {} }),
    lectura: v => {
      const r = r3(v);
      if (completaSin(v)) return ['Sin repetir, recorre ', { v: 'c-i', t: `las ${r.total}` }, ' aristas'];
      return v.modo === 'sin' ? ['Sin repetir, recorre ', { v: 'c-i', t: String(r.usadas) }, ` de ${r.total} aristas como máximo`]
        : !r.repetidas ? [`Recorre las ${r.total} aristas sin repetir `, { v: 'c-o', t: 'ninguna' }]
        : [`Recorre las ${r.total} aristas y repite `, { v: 'c-o', t: String(r.repetidas) }, ' como mínimo'];
    },
    invitaciones: [
      { texto: 'En el farol, busca dónde empezar para recorrer las 9 aristas sin repetir.', logrado: v => v.caso === 'farol' && completaSin(v),
        bien: 'Solo se logra desde D o desde E. Compara sus números con los demás.',
        pista: 'Prueba también los vértices de arriba y de abajo.' },
      // Pide la comparación de verdad: el caso desde la punta queda guardado, y recién entonces vale el de la base. Así no
      // se cumple solo al venir del farol con D o E ya elegido.
      { texto: 'Guarda la pirámide desde la punta A, repitiendo aristas. Después logra que repita una sola.',
        logrado: (v, g) => v.caso === 'piramide' && v.modo === 'con' && r3(v).repetidas === 1 && g.some(x => x.caso === 'piramide' && x.modo === 'con' && x.desde === 'A'),
        bien: 'Desde la punta A repite dos; desde la base, una. La partida cambia el recorrido.',
        pista: 'Guarda el caso que empieza en A. Después empieza en un vértice de la base.' },
      { texto: 'Haz que la hormiga recorra entera una figura y repita dos aristas.', logrado: v => v.modo === 'con' && r3(v).repetidas === 2,
        bien: 'Gira la figura y busca en naranja las dos aristas repetidas.',
        pista: 'Deja que repita aristas y prueba la carpa.' },
      { texto: 'Guarda dos figuras de 12 aristas: solo una se recorre completa sin repetir.',
        logrado: (v, g) => g.some(x => x.modo === 'sin' && r3(x).total === 12 && r3(x).faltan === 0) && g.some(x => x.modo === 'sin' && r3(x).total === 12 && r3(x).faltan > 0),
        bien: 'Ambas tienen 12 aristas. Cambia cuántas llegan a cada vértice.',
        pista: 'Cuenta las aristas del dado y las del adorno.' },
      { texto: 'Guarda una misma figura con dos partidas y distinto número de aristas repetidas.',
        logrado: (v, g) => g.some(x => g.some(y => x.caso === y.caso && x.modo === 'con' && y.modo === 'con' && r3(x).repetidas !== r3(y).repetidas)),
        bien: 'En esas figuras, los vértices no tienen todos el mismo número.',
        pista: 'Busca una figura con vértices de números distintos.' },
    ],
  };

  // Mesa 1: la casa con dos líneas sueltas cuyas puntas se llevan a cualquier punto. Cada punta cambia la paridad de
  // dos puntos; casos raros: una línea repetida, o dos líneas que dejan 0 impares.
  const NOMBRES = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' };
  // Las puntas no llegan a C: así ninguna línea suelta puede ser la diagonal A–C, la única que le falta a la casa para
  // volverse la reja del Predice de la idea 1 (regla 3).
  const PUNTAS = CASA.n.filter(n => n.id !== 'c');
  const OPS_P = PUNTAS.map(n => ({ valor: n.id, texto: NOMBRES[n.id] }));
  const extras = val => [[val.a1, val.b1], [val.a2, val.b2]].filter(([a, b]) => a !== b);
  const datosSueltas = val => {
    const A = analizar(CASA.n, CASA.a.concat(extras(val))), base = dibujoGrafo(CASA.n, CASA.a, true);
    base.nodos = CASA.n.map(n => ({ id: n.id, x: n.x, y: n.y, r: 13, t: String(A.g[n.id]), color: A.g[n.id] % 2 ? 'o' : undefined, etiqueta: NOMBRES[n.id], lado: n.id === 'e' ? 'arriba' : n.x < 5 ? 'izq' : 'der' }));
    base.aristas = base.aristas.concat(extras(val).map(([a, b], k) => ({ de: a, a: b, color: 'i', grosor: 'variable', curva: 14 + 10 * k })));
    base.pie = `Impares: ${A.impares} · ${VERED[A.veredicto]}`;
    return base;
  };
  const posNodo = id => CASA.n.find(n => n.id === id);
  const analizarSueltas = val => analizar(CASA.n, CASA.a.concat(extras(val)));
  // El máximo de vértices impares que permiten las dos líneas sueltas, buscado entre todas las puntas posibles.
  const MAX_IMPARES = (() => { const ids = PUNTAS.map(n => n.id); let m = 0;
    for (const a1 of ids) for (const b1 of ids) for (const a2 of ids) for (const b2 of ids) m = Math.max(m, analizarSueltas({ a1, b1, a2, b2 }).impares);
    return m; })();
  // La manija va un poco hacia adentro del punto, en dirección a la otra punta, para no tapar el número.
  const manijaPunta = (k, ctl, otra) => ({ id: `punta-${ctl}`, etiqueta: `punta ${k} de la línea suelta`, color: 'c-o',
    donde: val => { const p = posNodo(val[ctl]), q = posNodo(val[otra]), dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, s = val[ctl] === val[otra] ? 0 : 0.75;
      return aFig(datosSueltas(val), p.x + dx / L * s + (s ? 0 : 0.6), p.y + dy / L * s); },
    mover: (pt, val) => {
      const [x, y] = aUnid(datosSueltas(val), pt);
      let mejor = val[ctl], dmin = Infinity;
      for (const n of PUNTAS) {
        const prueba = Object.assign({}, val, { [ctl]: n.id }), p = aUnid(datosSueltas(val), manijaPunta(k, ctl, otra).donde(prueba)), dd = Math.hypot(p[0] - x, p[1] - y) - (n.id === val[ctl] ? 1e-6 : 0);
        if (dd < dmin) { dmin = dd; mejor = n.id; }
      }
      return { [ctl]: mejor };
    } });
  const mesaSueltas = {
    id: 'lineas-sueltas', titulo: 'Dos líneas sueltas', pieza: 'rm-plano',
    consigna: 'A la casa se le agregan dos líneas turquesa. Lleva sus puntas a A, B, D o E y mira cómo cambian los impares.',
    controles: [
      { id: 'a1', etiqueta: 'Línea 1 desde', opciones: OPS_P, inicio: 'd' }, { id: 'b1', etiqueta: 'Línea 1 hasta', opciones: OPS_P, inicio: 'e' },
      { id: 'a2', etiqueta: 'Línea 2 desde', opciones: OPS_P, inicio: 'a' }, { id: 'b2', etiqueta: 'Línea 2 hasta', opciones: OPS_P, inicio: 'a' },
    ],
    dibujo: val => ({ datos: datosSueltas(val), estado: {} }),
    lectura: val => { const A = analizar(CASA.n, CASA.a.concat(extras(val))); return [I, ` = ${A.impares}`, '   ·   ', VERED[A.veredicto]]; },
    // Retos: todos usan analizar(), el mismo que escribe el número de cada vértice y el pie.
    invitaciones: [
      { texto: 'Mueve las puntas hasta que la casa salga de un trazo y vuelva al inicio.',
        logrado: val => analizarSueltas(val).veredicto === 'cerrado',
        bien: 'Cero vértices impares: cada vez que entras a un punto, puedes salir.' },
      { texto: 'Consigue la mayor cantidad posible de vértices impares.',
        logrado: val => analizarSueltas(val).impares === MAX_IMPARES,
        bien: 'Siempre salen en número par: cada línea suma 1 a dos vértices a la vez.' },
      { texto: 'Con una línea, repite un lado que ya existe y deja cero impares.',
        logrado: val => analizarSueltas(val).impares === 0 && extras(val).some(([a, b]) => CASA.a.some(([x, y]) => (x === a && y === b) || (x === b && y === a))),
        bien: 'Repetir un tramo cambia la paridad de sus dos extremos. Así se arma el recorrido mínimo.' },
      { texto: 'Guarda dos casos que cambien en una sola punta y tengan distinto veredicto.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => ['a1', 'b1', 'a2', 'b2'].filter(k => x[k] !== y[k]).length === 1
          && analizarSueltas(x).veredicto !== analizarSueltas(y).veredicto)),
        bien: 'Mover una punta cambia la paridad de dos vértices: el de antes y el nuevo.' },
    ],
    arrastres: [manijaPunta(1, 'a1', 'b1'), manijaPunta(2, 'b1', 'a1'), manijaPunta(3, 'a2', 'b2'), manijaPunta(4, 'b2', 'a2')],
  };
  // Mesa 2: la escalera con entrante; se mueven la punta del primer escalón y el fondo del entrante.
  // Mide 12 × 8 cm a propósito: la huerta de la idea 5 es de 10 × 6, y con esas medidas y un entrante de 2 la lectura de
  // la mesa daba 36, la respuesta de su Predice (regla 3).
  const WE = 12, HE = 8, X1E = WE * 0.4;
  // Largo de una poligonal cerrada del dibujo, pasado a centímetros con la escala de la figura de 10 × 6 cm.
  const largoCm = pts => pts.reduce((s, q, i) => { const w = pts[(i + 1) % pts.length]; return s + Math.hypot(w[0] - q[0], w[1] - q[1]); }, 0) / ESC(WE, HE).k;
  const perimEnt = val => largoCm(datosEnt(val).poligonos[1].puntos);
  const datosEnt = val => escalera(WE, HE, val.n, val.e, { pie: `${val.n} ${val.n === 1 ? 'escalón' : 'escalones'} · entrante de ${f(val.e)} cm` });
  const mesaEntrante = {
    id: 'escalera-con-entrante', titulo: 'Escalera con entrante', pieza: 'rm-plano',
    consigna: 'Una figura de 12 × 8 cm. Corre la punta del primer escalón y hunde el entrante. ¿Cuál de los dos cambia el perímetro?',
    controles: [
      { id: 'n', etiqueta: 'Escalones', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0, color: 'c-i' },
      { id: 'e', etiqueta: 'Entrante', min: 0, max: 4, paso: 1, inicio: 2, unidad: 'cm', decimales: 0, color: 'c-h' },
    ],
    dibujo: val => ({ datos: datosEnt(val), estado: {} }),
    lectura: val => [P, ` = ${2 * (WE + HE)} + 2 · ${f(val.e)} = ${f(2 * (WE + HE) + 2 * val.e)} cm`],
    // Retos: el perímetro se mide sobre el mismo contorno que se dibuja (largo de la poligonal, en cm).
    invitaciones: [
      { texto: 'Consigue el mayor perímetro posible.',
        logrado: val => Math.abs(perimEnt(val) - MAX_PERIM) < 1e-9,
        bien: 'Lo hizo el entrante, no los escalones. ¿Probaste con un solo escalón?' },
      { texto: 'Haz que el perímetro mida exactamente 42 cm.',
        logrado: val => Math.abs(perimEnt(val) - 42) < 1e-9,
        bien: 'Las dos paredes del entrante suman 2 cm: 1 cm de fondo cada una.' },
      { texto: 'Iguala el perímetro al del rectángulo punteado que encierra la figura.',
        logrado: val => Math.abs(perimEnt(val) - largoCm(datosEnt(val).poligonos[0].puntos)) < 1e-9,
        bien: 'Sin entrante, cada lado se desliza al borde: el contorno es el del rectángulo.' },
      { texto: 'Guarda dos casos con distinto número de escalones y el mismo perímetro.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => x.n !== y.n && Math.abs(perimEnt(x) - perimEnt(y)) < 1e-9)),
        bien: 'Los escalones no cambian el borde. Solo el entrante agrega.' },
    ],
    arrastres: [
      { id: 'primer-escalon', etiqueta: 'punta del primer escalón', color: 'c-i',
        donde: val => { const E = ESC(WE, HE); return aFig(datosEnt(val), E.X(X1E + (WE - X1E) / val.n), E.Y(0)); },
        mover: (pt, val) => { const E = ESC(WE, HE), u = (aUnid(datosEnt(val), pt)[0] - E.x0) / E.k; return { n: (WE - X1E) / Math.max(0.5, u - X1E) }; } },
      { id: 'fondo-entrante', etiqueta: 'fondo del entrante', color: 'c-h',
        donde: val => { const E = ESC(WE, HE); return aFig(datosEnt(val), E.X(WE * 0.275), E.Y(val.e)); },
        mover: (pt, val) => { const E = ESC(WE, HE); return { e: (aUnid(datosEnt(val), pt)[1] - E.y0) / E.k }; } },
    ],
  };
  const MAX_PERIM = Math.max(...[1, 2, 3, 4, 5, 6].flatMap(n => [0, 1, 2, 3, 4].map(e => perimEnt({ n, e }))));
  // Mesa 3: arcos arriba y abajo del mismo segmento, cada lado con su número de semicírculos. El borde no cambia.
  function arcos2(nA, nB) {
    const R = 4, x0 = 1, y0 = 3.2, pol = [];
    for (let i = 0; i < nA; i++) { const r0 = R / nA; pol.push({ puntos: arco(x0 + r0 * (2 * i + 1), y0, r0, true), abierto: true, color: 'o', grosor: 'variable' }); }
    for (let i = 0; i < nB; i++) { const r0 = R / nB; pol.push({ puntos: arco(x0 + r0 * (2 * i + 1), y0, r0, false), abierto: true, color: 'i', grosor: 'variable' }); }
    return { ancho: 10, alto: 6.4, poligonos: pol, lineas: [{ de: [x0, y0], a: [x0 + 2 * R, y0], grosor: 'cuadricula', discontinua: true }], pie: `Arriba ${nA}, abajo ${nB}: borde de ${f(D0)}π cm` };
  }
  const datosArcos = val => arcos2(val.na, val.nb);
  const MAX_ARCOS = 6;
  // Largo de todos los arcos dibujados (poligonales abiertas), en unidades del plano.
  const bordeArcos = val => datosArcos(val).poligonos.reduce((s, pg) => s + pg.puntos.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - pg.puntos[i][0], q[1] - pg.puntos[i][1]), 0), 0);
  const mesaArcos = {
    id: 'arcos-arriba-y-abajo', titulo: 'Arcos arriba y abajo', pieza: 'rm-plano',
    consigna: `Sobre un segmento de ${D0} cm hay arcos arriba y abajo. Cambia cuántos hay en cada lado y compara el borde.`,
    controles: [
      { id: 'na', etiqueta: 'Arriba', min: 1, max: MAX_ARCOS, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
      { id: 'nb', etiqueta: 'Abajo', min: 1, max: MAX_ARCOS, paso: 1, inicio: 3, decimales: 0, color: 'c-i' },
    ],
    dibujo: val => ({ datos: datosArcos(val), estado: {} }),
    lectura: val => [`Arriba ${val.na}, abajo ${val.nb}: `, P, ` = ${f(D0 / 2)}π + ${f(D0 / 2)}π = ${f(D0)}π cm`],
    // Retos: el borde se mide sumando el largo de los arcos dibujados (los mismos polígonos de la figura).
    invitaciones: [
      { texto: 'Pon el doble de arcos arriba que abajo.',
        logrado: val => val.na === 2 * val.nb,
        bien: 'Doble de arcos, de la mitad de tamaño: cada lado sigue sumando lo mismo.' },
      { texto: 'Llena el segmento con la mayor cantidad de arcos, arriba y abajo.',
        logrado: val => val.na === MAX_ARCOS && val.nb === MAX_ARCOS,
        bien: 'Arcos muy chicos, y el borde igual. ¿Y si fueran cien?' },
      { texto: 'Guarda dos casos con muy distinta cantidad de arcos y compara sus bordes.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => Math.abs((x.na + x.nb) - (y.na + y.nb)) >= 4
          && Math.abs(bordeArcos(x) - bordeArcos(y)) < 1e-6)),
        bien: 'Mismo borde con pocos o muchos arcos: el diámetro se reparte, la suma no cambia.' },
    ],
    arrastres: [
      { id: 'fin-arco-arriba', etiqueta: 'fin del primer arco de arriba', color: 'c-o',
        donde: val => aFig(datosArcos(val), 1 + 8 / val.na, 3.2 - 0.25),
        mover: (pt, val) => ({ na: 8 / Math.max(0.5, aUnid(datosArcos(val), pt)[0] - 1) }) },
      { id: 'fin-arco-abajo', etiqueta: 'fin del primer arco de abajo', color: 'c-i',
        donde: val => aFig(datosArcos(val), 1 + 8 / val.nb, 3.2 + 0.25),
        mover: (pt, val) => ({ nb: 8 / Math.max(0.5, aUnid(datosArcos(val), pt)[0] - 1) }) },
    ],
  };

  return { mesaHormiga, mesaSueltas, mesaEntrante, mesaArcos };
  })();

  // ====================================================================================================================
  // ---------- Glosario ----------
  // Las palabras que la unidad estrena en el curso, de 2 a 4 por idea, con «simple» y tres ejemplos que no traen la
  // respuesta de ninguna predicción.
  const GLOSARIO = [
    // Idea 1
    { termino: 'vértice', def: 'Punto de una figura donde terminan o se juntan sus líneas. Un cruce sin soldar o sin punto no cuenta.',
      formas: ['vértice', 'vértices'], simple: 'Un punto donde terminan o se juntan líneas.', ver: ['vértice impar'],
      ejemplos: ['Un cuadrado tiene 4 vértices, uno en cada esquina.', 'A la esquina de un marco llegan 2 líneas.', 'Dos diagonales que se cruzan sin punto no forman un vértice.'] },
    { termino: 'vértice impar', def: 'Punto al que llega un número impar de líneas: 1, 3, 5…',
      formas: ['vértices impares', 'vértice impar'], simple: 'Un vértice al que llegan 1, 3 o 5 líneas.', ver: ['vértice', 'paridad'],
      ejemplos: ['La punta de una línea suelta es un vértice impar: le llega 1 línea.', 'Si a un punto llegan 3 líneas, es un vértice impar.', 'A una esquina con 4 líneas no se le llama impar: es par.'] },
    { termino: 'un solo trazo', def: 'Dibujo hecho de corrido, sin levantar el lápiz y sin pasar dos veces por la misma línea.',
      formas: ['un solo trazo', 'un trazo'], simple: 'Dibujar todo sin levantar el lápiz ni repetir líneas.', ver: ['vértice impar'],
      ejemplos: ['Un triángulo sale de un solo trazo.', 'La letra L sale de un solo trazo, de una punta a la otra.', 'Un cuadrado sale de un trazo y termina donde empezó.'] },
    { termino: 'figura unida', def: 'Figura de una sola pieza: desde cualquier punto se llega a cualquier otro siguiendo sus líneas.',
      formas: ['figura unida', 'figuras unidas'], simple: 'Una figura de una sola pieza.',
      ejemplos: ['Dos triángulos que no se tocan no forman una figura unida.', 'Un cuadrado con su diagonal es una figura unida.', 'Una letra i, con su punto aparte, no es una figura unida.'] },
    // Idea 2
    { termino: 'recorrido', simbolo: 'T', medida: 'cm', def: 'Largo total que dibuja el lápiz, contando dos veces lo que pasa dos veces.',
      formas: ['recorrido', 'recorridos'], simple: 'Lo que avanza el lápiz en total.', ver: ['tramo repetido'],
      ejemplos: ['Si el lápiz dibuja un cuadrado de 3 cm de lado, su recorrido es 12 cm.', 'Repetir un tramo de 2 cm alarga el recorrido en 2 cm.', 'El recorrido nunca es menor que el largo de todas las líneas.'] },
    { termino: 'tramo repetido', simbolo: 'R', medida: 'cm', def: 'Línea por la que el lápiz pasa dos veces; suma una línea a cada uno de sus extremos.',
      formas: ['tramo repetido', 'tramos repetidos', 'repetido', 'repetidos'], simple: 'Una línea por la que se pasa dos veces.', ver: ['paridad'],
      ejemplos: ['Repetir un tramo vuelve par a dos vértices impares.', 'Un tramo repetido se dibuja al lado del original.', 'Con 0 vértices impares no hace falta ningún tramo repetido.'] },
    { termino: 'tramo', def: 'Parte de una línea entre dos vértices seguidos.',
      formas: ['tramo', 'tramos'], simple: 'Un pedazo de línea entre dos vértices.',
      ejemplos: ['La cruz de una ventana parte cada palo en dos tramos.', 'Un cuadrado tiene 4 tramos, uno por lado.', 'Un tramo de 3 cm va de un vértice al siguiente.'] },
    // Idea 3
    { termino: 'paridad', def: 'Si un número es par o impar.',
      simple: 'Si un número es par o impar.', ver: ['vértice impar', 'tramo repetido'],
      ejemplos: ['La paridad de 7 es impar.', 'Sumar 1 cambia la paridad de cualquier número.', 'Sumar 2 no cambia la paridad.'] },
    { termino: 'extremo', def: 'Cada una de las dos puntas de un tramo o de un recorrido: ahí empieza o ahí termina.',
      formas: ['extremo', 'extremos'], simple: 'La punta donde algo empieza o termina.',
      ejemplos: ['Un segmento tiene dos extremos.', 'Un tramo repetido suma una línea a cada uno de sus extremos.', 'Si el inicio y el final son el mismo punto, el recorrido es cerrado.'] },
    // Idea 4
    { termino: 'perímetro', simbolo: 'P', medida: 'cm', def: 'Largo del borde de afuera de una figura: lo que mide una cinta que la rodea justo.',
      formas: ['perímetro', 'perímetros'], simple: 'El largo del borde de afuera.', ver: ['lado común'],
      ejemplos: ['Un cuadrado de 5 cm de lado tiene 20 cm de perímetro.', 'Un rectángulo de 3 × 2 cm tiene 10 cm de perímetro.', 'El perímetro se mide en cm o en m, no en cm².'] },
    { termino: 'lado común', simbolo: 'c', medida: 'cm', def: 'Lado que comparten dos piezas pegadas. Queda adentro: no es borde de la figura.',
      formas: ['lado común', 'lados comunes'], simple: 'El lado donde se tocan dos piezas.', ver: ['perímetro'],
      ejemplos: ['Dos cuadrados pegados tienen un lado común.', 'Un lado común de 3 cm le quita 6 cm al borde: 3 de cada pieza.', 'Si las piezas se tocan solo en una esquina, no hay lado común.'] },
    // Idea 5
    { termino: 'entrante', simbolo: 'h', medida: 'cm', def: 'Hueco que se mete desde el borde de una figura. Sus dos paredes de adentro también son borde.',
      formas: ['entrante', 'entrantes'], simple: 'Un hueco que se mete desde el borde.', ver: ['trasladar'],
      ejemplos: ['La letra U tiene un entrante arriba.', 'Un entrante de 3 cm de fondo tiene dos paredes de 3 cm.', 'Un entrante no achica el perímetro.'] },
    { termino: 'trasladar', def: 'Mover un tramo sin girarlo ni estirarlo: conserva su largo.',
      formas: ['trasladar', 'trasladado', 'trasladados', 'trasladan', 'traslada'], simple: 'Mover sin girar ni estirar.',
      ejemplos: ['Al trasladar un tramo de 2 m, sigue midiendo 2 m.', 'Los peldaños de una escalera se trasladan hasta formar el piso.', 'Un tramo vertical trasladado sigue vertical.'] },
    // Idea 6
    { termino: 'semicircunferencia', def: 'Borde curvo de medio círculo: mide π por su diámetro, entre dos.',
      formas: ['semicircunferencia', 'semicircunferencias'], simple: 'El borde curvo de medio círculo.', ver: ['diámetro', 'número pi'],
      ejemplos: ['Con 10 cm de diámetro, la semicircunferencia mide 5π cm.', 'Dos semicircunferencias iguales forman una circunferencia.', 'Una semicircunferencia no incluye su diámetro.'] },
    { termino: 'diámetro', simbolo: 'D', medida: 'cm', def: 'Segmento que cruza un círculo de borde a borde pasando por el centro. Mide dos radios.',
      formas: ['diámetro', 'diámetros'], simple: 'La recta que cruza el círculo por el centro.', ver: ['radio'],
      ejemplos: ['Un aro de 3 cm de radio tiene 6 cm de diámetro.', 'El diámetro es la cuerda más larga de un círculo.', 'Una moneda de 2 cm de diámetro tiene 1 cm de radio.'] },
    { termino: 'radio', simbolo: 'r', medida: 'cm', def: 'Distancia del centro de un círculo a su borde. Es la mitad del diámetro.',
      formas: ['radio', 'radios'], simple: 'Del centro al borde del círculo.', ver: ['diámetro'],
      ejemplos: ['Con 8 cm de diámetro, el radio mide 4 cm.', 'Todos los radios de un círculo miden lo mismo.', 'Un compás abierto 5 cm dibuja un círculo de 5 cm de radio.'] },
    { termino: 'número pi', simbolo: 'π', def: 'Número fijo, cerca de 3,14: cuántas veces cabe el diámetro en el largo de la circunferencia.',
      formas: ['número pi', 'π'], simple: 'Un número fijo, cerca de 3,14.', ver: ['semicircunferencia'],
      ejemplos: ['Una circunferencia de 2 cm de diámetro mide 2π cm, unos 6,28 cm.', 'π no cambia con el tamaño del círculo.', '5π cm son unos 15,7 cm.'] },
  ];

  return {
    unidad: 'razonamiento-matematico.trazos-y-perimetros',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-trazos.js', '/nucleo/kit/piezas/rm-plano.js', '/nucleo/trazos3d.js', '/nucleo/kit/piezas/rm-trazo-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-patio.js', '/contenido/escenas/razonamiento-matematico/trazos-y-perimetros.js'],
    // Las letras de la unidad (docs/teoria.md §5): una magnitud por letra, siempre con el mismo color.
    letras: {
      T: 'el recorrido: lo que avanza el lápiz en total',
      L: 'el largo de todas las líneas, cada una una vez',
      R: 'lo que se repite: el largo de los tramos dibujados dos veces',
      P: 'el perímetro: el largo del borde de afuera',
      a: 'el ancho de una pieza o de una figura',
      b: 'el alto de una pieza o de una figura',
      c: 'el lado común: el largo donde se tocan dos piezas',
      h: 'el fondo de un entrante',
      D: 'el diámetro del arco grande',
      d: 'el diámetro de un arco chico',
      n: 'la cantidad de piezas, de arcos o de gradas',
    },
    glosario: GLOSARIO,
    // Laboratorio: la hormiga en las aristas (3D, Mesa 8), la casa con dos líneas sueltas, la escalera con entrante y los arcos arriba y abajo.
    laboratorio: [LAB.mesaHormiga, LAB.mesaSueltas, LAB.mesaEntrante, LAB.mesaArcos],
    historia: HISTORIA,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'hormiga-3d': ['un-solo-trazo', 'recorrido-minimo'],
      'lineas-sueltas': ['un-solo-trazo'],
      'escalera-con-entrante': ['deslizar-lados'],
      'arcos-arriba-y-abajo': ['arcos-que-suman'],
    },
    ideas: IDEAS,
    // Para la prueba de la unidad: el motor, comparado con el del generador y con las cuentas aparte.
    _motor: { red, analizar, minimo, euler, trazoMax, contorno, perimPol, piTxt, CUENTAS },
  };
});
