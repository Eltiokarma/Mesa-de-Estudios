/*
 * Escenas 3D de Análisis combinatorio (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «Contar sin
 * listar» (aritmetica.analisis-combinatorio) en lo que dibuja la pieza «ari-conteo-3d» y en lo que miden su lectura y sus
 * retos. Las cuentas y las listas salen del motor de plantillas/probabilidad-dados (regla 1); aquí solo se ubican los
 * objetos. Sin DOM: en el navegador es window.Conteo3D (con MotorDados ya cargado por `requiere`).
 *
 *   escena({ caso, n, r, t }) → { datos, total, filas, iguales, k, grupo, giro, ... }
 *     caso  'ropero'   n polos, r pantalones y 2 pares de zapatillas: cada atuendo, un lugar del ropero → n · r · 2
 *           'candado'  r anillos con n caras (de 1 a n puntos); una cara puede repetirse en otro anillo → nʳ
 *           'cola'     r puestos de una cola que ocupan r de n personas; el orden importa → V(n, r)
 *           'ronda'    n personas alrededor de una mesa; girar a todos no cambia la ronda → (n − 1)!  (r no se usa)
 *           'equipo'   r de n personas entran a la losa; el orden de llamada no importa → C(n, r)
 *     t     número del resultado que se muestra, desde 1. Entre dos enteros, la escena está pasando de uno a otro.
 *   total    resultados distintos;  filas  los que salen al listar con orden;  iguales = filas ÷ total
 *   k        lugar en la lista (desde 1; vuelve a empezar al pasar de `filas`)
 *   grupo    a qué resultado distinto pertenece k;  giro  cuántas veces se repitió ya ese mismo resultado (0, 1, …)
 *
 * Coordenadas en metros: x a la derecha, y hacia arriba, z hacia el que mira (las de three.js).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/probabilidad-dados/motor.js') : () => root.MotorDados;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Conteo3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['ropero', 'candado', 'cola', 'ronda', 'equipo'];
  const ZAPATILLAS = 2, LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];
  const serie = n => Array.from({ length: n }, (_, i) => i);
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const nombres = xs => { const l = xs.map(i => LETRAS[i]); return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`; };
  // Cuánto se avanzó del resultado base al siguiente: quieto en el primer y el último cuarto, suave en el medio.
  const paso = fr => { const x = Math.min(1, Math.max(0, (fr - 0.25) / 0.5)); return x * x * (3 - 2 * x); };
  const mezcla = (a, b, s) => a.map((x, i) => x + (b[i] - x) * s);

  // ---------- Las cuentas (todas del motor) ----------
  function cuentas(v) {
    const M = motor(), { caso, n, r } = v;
    if (caso === 'ropero') { const T = M.multiplicacion([n, r, ZAPATILLAS]); return { total: T, filas: T }; }
    if (caso === 'candado') { const T = M.variacionesConRepeticion(n, r); return { total: T, filas: T }; }
    if (caso === 'cola') { const T = M.variaciones(n, r); return { total: T, filas: T }; }
    if (caso === 'ronda') return { total: M.permutacionesCirculares(n), filas: M.permutaciones(n) };
    return { total: M.combinaciones(n, r), filas: M.variaciones(n, r) };
  }
  // La lista completa, en el orden en que la mesa la recorre: los que son «el mismo» van seguidos.
  let memo = { clave: '', lista: null };
  function lista(v) {
    const M = motor(), clave = `${v.caso}|${v.n}|${v.r}`;
    if (memo.clave === clave) return memo.lista;
    const xs = serie(v.n);
    let l;
    if (v.caso === 'ropero') l = serie(ZAPATILLAS).flatMap(z => serie(v.r).flatMap(q => xs.map(p => [p, q, z])));
    else if (v.caso === 'candado') l = M.enumerarVariaciones(xs, v.r, true);
    else if (v.caso === 'cola') l = M.enumerarVariaciones(xs, v.r, false);
    else if (v.caso === 'ronda') l = M.enumerarCirculares(xs).flatMap(o => xs.map(g => xs.map(a => o[(a - g + v.n) % v.n])));   // quién va en cada asiento
    else l = M.enumerarCombinaciones(xs, v.r).flatMap(c => M.enumerarPermutaciones(c));
    memo = { clave, lista: l };
    return l;
  }

  // ---------- Dónde va cada cosa ----------
  // Ropero: x el polo, z el pantalón (hacia adentro) e y el par de zapatillas (la repisa).
  const DX = 0.62, DY = 1.2, DZ = 0.72, BASE = 0.12;
  const lugarRopa = (v, [p, q, z]) => [(p - (v.n - 1) / 2) * DX, BASE + z * DY, -q * DZ];
  // Cola: el puesto 0 está pegado a la ventanilla, al fondo; la cola viene hacia el que mira. Los demás esperan a la izquierda.
  const puestoCola = j => [0.75, 0, -0.75 + j * 0.85];
  const esperaCola = i => [-1.75 + (i % 2) * 0.8, 0, -0.8 + Math.floor(i / 2) * 0.95];
  // Ronda: asientos en un círculo; el 0 queda al frente y se cuentan hacia la derecha.
  const R_RONDA = 1.3;
  const enRonda = (ang, radio) => [Math.sin(ang) * radio, 0, Math.cos(ang) * radio];
  // Equipo: r marcas en la losa y una fila de suplentes al fondo.
  const marcaEquipo = (r, j) => [(j - (r - 1) / 2) * 1.05, 0, 0.75 + (r === 3 && j === 1 ? 0.55 : 0)];
  const banca = (n, i) => [(i - (n - 1) / 2) * 0.72, 0, -0.95];

  function ubicar(v, fila) {      // posición de cada persona (y hacia dónde mira, en radianes) con ese resultado
    return serie(v.n).map(i => {
      const j = fila.indexOf(i);
      if (v.caso === 'cola') return j >= 0 ? { en: puestoCola(j), mira: Math.PI } : { en: esperaCola(i), mira: 0.5 };
      return j >= 0 ? { en: marcaEquipo(v.r, j), mira: 0 } : { en: banca(v.n, i), mira: 0 };
    });
  }
  function personasRonda(v, a, b, s) {
    const paso1 = 2 * Math.PI / v.n;
    return serie(v.n).map(i => {
      const p = a.indexOf(i); let d = b.indexOf(i) - p;
      d = ((d % v.n) + v.n) % v.n; if (d > v.n / 2) d -= v.n;
      const cambia = !a.every((x, k) => b[(k + 1) % v.n] === x);    // no es un giro parejo: alguien cambia de vecinos
      const ang = (p + d * s) * paso1, radio = R_RONDA + (cambia && d ? 0.55 * Math.sin(Math.PI * s) * (i % 2 ? 1 : 0.4) : 0);
      return { i, en: enRonda(ang, radio), mira: ang + Math.PI };
    });
  }

  const VISTA = { ropero: { giro: -34, inclinacion: 16 }, candado: { giro: -28, inclinacion: 14 }, cola: { giro: -38, inclinacion: 22 }, ronda: { giro: -20, inclinacion: 38 }, equipo: { giro: -24, inclinacion: 24 } };
  const DIST = { ropero: 8.4, candado: 7.4, cola: 8, ronda: 8, equipo: 8 };
  const CENTRO = { ropero: [0.45, 1.2, -0.3], candado: [0, 0.32, 0], cola: [0.05, 0.95, 0.05], ronda: [0, 0.65, 0], equipo: [0, 0.75, 0] };
  const ESCALA = { ropero: 0.95, candado: 1.08, cola: 0.98, ronda: 1.05, equipo: 1 };

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'ropero';
    const v = { caso, n: Math.min(6, Math.max(3, Math.round(val.n) || 5)), r: Math.min(3, Math.max(1, Math.round(val.r) || 3)) };
    const c = cuentas(v), l = lista(v), iguales = c.filas / c.total;
    const t = Math.max(1, Number(val.t) || 1) - 1, b = Math.floor(t + 1e-9), s = paso(t - b);
    const ka = b % c.filas, kb = (ka + 1) % c.filas, a = l[ka], z = l[kb];
    const k = s < 0.5 ? ka : kb, fila = l[k];
    const grupo = Math.floor(k / iguales), giro = k % iguales;
    const rotulos = [], d = { escena: caso, caso, n: v.n, r: v.r, vista: VISTA[caso], distancia: DIST[caso], centro: CENTRO[caso], escala: ESCALA[caso] };
    const rot = (id, en, texto, color) => rotulos.push({ id, en, texto, color });
    if (caso === 'ropero') {
      d.ropas = l.map(x => ({ p: x[0], q: x[1], z: x[2], en: lugarRopa(v, x) }));
      d.foco = mezcla(lugarRopa(v, a), lugarRopa(v, z), s);
      d.puesto = { p: fila[0], q: fila[1], z: fila[2] };
      const izq = -(v.n / 2) * DX - 0.15, der = -izq;
      d.mueble = { izq, der, fondo: -(v.r - 1) * DZ - 0.45, frente: 0.4, alto: BASE + 2 * DY, repisa: DY };
      d.maniqui = [der + 1, 0, 0.5];
      rot('n', [0, 0.08, 0.95], plural(v.n, 'polo', 'polos'), 'c-o');
      rot('r', [izq - 0.35, 2.75, d.mueble.fondo / 2], plural(v.r, 'pantalón', 'pantalones'), 'c-i');
      rot('z', [izq - 0.35, 1.2, 0.45], '2 pares', 'c-f');
    } else if (caso === 'candado') {
      // Vueltas acumuladas de cada anillo: el de la derecha avanza siempre; los otros, cuando el de su derecha da la vuelta.
      const vueltas = (kk, j) => Math.floor(kk / Math.pow(v.n, v.r - 1 - j));
      d.anillos = serie(v.r).map(j => { const x = vueltas(ka, j); return { x: (j - (v.r - 1) / 2) * 0.62, vuelta: x + (vueltas(ka + 1, j) - x) * s, cara: fila[j] + 1 }; });
      rot('clave', [0, -0.95, 0.5], fila.map(x => x + 1).join(' · '), null);
      rot('n', [v.r * 0.31 + 0.95, 0.55, 0], `${v.n} caras`, 'c-o');
      rot('r', [-v.r * 0.31 - 0.55, -0.75, 0.3], plural(v.r, 'anillo', 'anillos'), 'c-i');
    } else {
      const pa = caso === 'ronda' ? null : ubicar(v, a), pb = caso === 'ronda' ? null : ubicar(v, z);
      d.personas = caso === 'ronda' ? personasRonda(v, a, z, s) : serie(v.n).map(i => {
        const va = pa[i].en[0] !== pb[i].en[0] || pa[i].en[2] !== pb[i].en[2];
        const en = mezcla(pa[i].en, pb[i].en, s); if (va) {
          // Dos pasitos, y cada uno se abre a su derecha: dos que cambian de lugar no se atraviesan.
          const dx = pb[i].en[0] - pa[i].en[0], dz = pb[i].en[2] - pa[i].en[2], L = Math.hypot(dx, dz), w = 0.3 * Math.sin(Math.PI * s) / L;
          en[0] -= dz * w; en[1] = 0.12 * Math.abs(Math.sin(2 * Math.PI * s)); en[2] += dx * w;
        }
        return { i, en, mira: pa[i].mira + (pb[i].mira - pa[i].mira) * s };
      });
      d.sentados = caso === 'ronda';
      d.marcas = caso === 'cola' ? serie(v.r).map(puestoCola) : caso === 'equipo' ? serie(v.r).map(j => marcaEquipo(v.r, j)) : [];
      d.asientos = caso === 'ronda' ? serie(v.n).map(i => enRonda(i * 2 * Math.PI / v.n, R_RONDA)) : [];
      for (const p of d.personas) rot(`p${p.i}`, [p.en[0], p.en[1] + (d.sentados ? 1.62 : 1.78), p.en[2]], LETRAS[p.i], null);
      if (caso === 'cola') { rot('n', [-1.35, 0.1, 1.95], `${v.n} personas`, 'c-o'); rot('r', [1.3, 0.1, 1.75], plural(v.r, 'puesto', 'puestos'), 'c-i'); }
      if (caso === 'ronda') rot('n', [0.2, 0.1, 2.05], `${v.n} personas`, 'c-o');
      if (caso === 'equipo') { rot('n', [0, 2.15, -1.7], `${v.n} personas`, 'c-o'); rot('r', [0, 0.1, 2.05], plural(v.r, 'elegido', 'elegidos'), 'c-i'); }
    }
    const quien = caso === 'ropero' ? '' : caso === 'candado' ? fila.map(x => x + 1).join('-') : caso === 'equipo' ? nombres(fila.slice().sort((x, y) => x - y)) : fila.map(i => LETRAS[i]).join('-');
    d.rotulos = rotulos;
    d.alt = {
      ropero: `Un ropero con ${v.n} polos, ${plural(v.r, 'pantalón', 'pantalones')} y 2 pares de zapatillas: ${c.total} atuendos, uno por lugar. El maniquí lleva el atuendo ${k + 1}.`,
      candado: `Un candado de ${plural(v.r, 'anillo', 'anillos')} con ${v.n} caras cada uno: ${c.total} claves. Al frente se lee ${quien}.`,
      cola: `Una cola de ${plural(v.r, 'puesto', 'puestos')} frente a una ventanilla, con ${v.n} personas: ${c.total} colas distintas. La cola es ${quien}.`,
      ronda: `${v.n} personas en una mesa redonda: ${c.filas} maneras de ocupar los asientos, pero ${c.total} rondas, porque girar a todos no cambia la ronda. Ahora, la ronda ${grupo + 1}${giro ? `, girada ${plural(giro, 'asiento', 'asientos')}` : ''}.`,
      equipo: `Un equipo de ${v.r} entre ${v.n} personas: ${c.filas} órdenes de llamada, pero ${c.total} equipos. En la losa, ${quien}.`,
    }[caso];
    return { datos: Object.assign(d, { grupo, giro }), caso, n: v.n, r: v.r, total: c.total, filas: c.filas, iguales, k: k + 1, grupo: grupo + 1, giro, fila, quien };
  }
  return { escena, cuentas, lista, CASOS, ZAPATILLAS, LETRAS, R_RONDA, DX, DY, DZ, BASE };
});
