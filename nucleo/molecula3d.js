/*
 * Moléculas que se mueven en 3D (15 dic 2026, versión 1.0 de «Geometría molecular», docs/3d.md): el cálculo de las cuatro
 * escenas que se tocan en esa unidad. La pieza «quim-molecula-3d» solo dibuja lo que sale de aquí (regla 1). Sin DOM:
 * funciona en el navegador (window.Molecula3D, con el motor de plantillas/enlace ya cargado por `requiere`) y en Node.
 *
 *   relajar(n, t)            n regiones de electrones que empiezan como en el papel (en un plano) y se empujan hasta
 *                            alejarse lo más posible en el espacio: modelo de cargas iguales sobre una esfera, que se
 *                            repelen con 1/r (el de Thomson). t de 0 (el papel) a 1 (quietas). Las posiciones finales
 *                            son las de VSEPR: lineal, trigonal plana, tetraedro, bipirámide y octaedro.
 *   hibrido(regiones)        mezcla de un s con (regiones − 1) p: parte s = 1/regiones y el ángulo entre dos híbridos
 *                            sale de pedir que sean independientes (ortogonales): cos θ = −s / (1 − s).
 *   perfilLobulo(s, k)       contorno del orbital √s·s + √(1−s)·p (parte angular, armónicos reales normalizados),
 *                            listo para girarlo alrededor de su eje: [[radio, altura]], el más largo mide 1.
 *   orbitales(mol)           para cada carbono de una molécula 3D: sus híbridos (hacia sus enlaces), los p que se
 *                            mezclan (a 90° entre sí, antes de mezclar), los p que sobran, y los enlaces pi de la molécula
 *                            (dos p paralelos, uno de cada átomo).
 *   HIBRIDOS                 las cinco moléculas del juego de hibridación, en 3D (largos en unidades de enlace).
 *   cadena(clave, t)         las flechas de dipolo de cada enlace polar (motor de plantillas/enlace) que viajan de su
 *                            enlace a ponerse una tras otra, punta con cola: donde termina la última está la suma.
 *   SUSTANCIAS, fuerzas(k, T, t)  cinco moléculas vecinas de una sustancia con sus atracciones (punteadas). Bajo su
 *                            temperatura de ebullición (1 atm) siguen juntas y vibran más mientras más caliente; al
 *                            pasarla se separan enteras: ningún enlace de adentro cambia de largo.
 *
 * Coordenadas de la escena (y hacia arriba), en largos de enlace: las mismas de quim-molecula-3d.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/enlace/motor.js') : () => root.MotorEnlace;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Molecula3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const rad = g => g * Math.PI / 180, grados = r => r * 180 / Math.PI;
  const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const largo = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const l = largo(a); return l ? por(a, 1 / l) : [0, 0, 0]; };
  const mezcla = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
  const angulo = (a, b) => grados(Math.acos(Math.max(-1, Math.min(1, punto(unit(a), unit(b))))));
  const suave = s => { const x = Math.max(0, Math.min(1, s)); return x * x * (3 - 2 * x); };
  const limpio = v => v.map(c => (Math.abs(c) < 1e-12 ? 0 : c));

  // ---------- 1. Regiones que se empujan ----------
  // Cómo se dibujan en el papel (el plano de la pantalla, z = 0): 2 en línea, 3 en T, 4 en cruz, 5 y 6 repartidas en el
  // círculo. Es el dibujo de Lewis, con sus ángulos de papel (90°, 72°, 60°).
  function papel(n) {
    const dir = g => [Math.cos(rad(g)), Math.sin(rad(g)), 0];
    if (n === 2) return [dir(180), dir(0)];
    if (n === 3) return [dir(180), dir(0), dir(270)];
    if (n === 4) return [dir(180), dir(0), dir(90), dir(270)];
    if (n === 5 || n === 6) return Array.from({ length: n }, (_, i) => dir(180 - 360 * i / n));
    throw new Error('regiones: de 2 a 6');
  }
  // Un plano es un equilibrio inestable: un empujón mínimo, alterno, saca a las regiones del papel (como cualquier
  // temblor de una molécula real). Con 2 y 3 no hace falta: su forma final ya es plana.
  const EMPUJON = 0.04, PASO = 0.035, TOPE = 4000, CUADROS = 80;
  function fuerzasEn(p) {
    return p.map((a, i) => p.reduce((F, b, j) => {
      if (i === j) return F;
      const d = resta(a, b), r = largo(d);
      return suma(F, por(d, 1 / (r * r * r)));
    }, [0, 0, 0]));
  }
  const energia = p => { let e = 0; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) e += 1 / largo(resta(p[i], p[j])); return e; };
  const trayectorias = new Map();
  function trayectoria(n) {
    if (trayectorias.has(n)) return trayectorias.get(n);
    // El empujón de cada región sale de su ángulo en el papel (fijo, no al azar) y es igual en dos regiones opuestas:
    // si fuera contrario, las dos seguirían opuestas y todo quedaría en otro plano (la cruz no saldría del papel).
    let p = papel(n).map(v => (n >= 4 ? unit([v[0], v[1], EMPUJON * Math.sin(2 * Math.atan2(v[1], v[0]) + 0.9)]) : v.slice()));
    const pasos = [p.map(v => v.slice())];
    for (let k = 0; k < TOPE; k++) {
      const F = fuerzasEn(p);
      // Solo la parte tangente empuja (las regiones siguen a la misma distancia del átomo central).
      const q = p.map((v, i) => unit(suma(v, por(resta(F[i], por(v, punto(F[i], v))), PASO))));
      const mov = Math.max(...q.map((v, i) => largo(resta(v, p[i]))));
      p = q; pasos.push(p.map(v => v.slice()));
      if (mov < 1e-10) break;
    }
    // Cuadros parejos por lo recorrido (no por pasos): la animación avanza a ritmo constante y termina quieta.
    const acum = [0];
    for (let k = 1; k < pasos.length; k++) acum.push(acum[k - 1] + Math.max(...pasos[k].map((v, i) => largo(resta(v, pasos[k - 1][i])))));
    const total = acum[acum.length - 1] || 1, cuadros = [papel(n)];   // el primer cuadro, justo el del papel
    for (let c = 1; c <= CUADROS; c++) {
      const meta = total * c / CUADROS;
      let k = 0; while (k < acum.length - 1 && acum[k + 1] < meta) k++;
      const s = k < acum.length - 1 ? (meta - acum[k]) / ((acum[k + 1] - acum[k]) || 1) : 0;
      cuadros.push(pasos[k].map((v, i) => unit(mezcla(v, pasos[Math.min(k + 1, pasos.length - 1)][i], s))));
    }
    // El par de regiones vecinas en el papel que termina más cerca: su ángulo es el que se marca en la figura.
    const fin = cuadros[CUADROS], ini = cuadros[0];
    let marca = null;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a0 = angulo(ini[i], ini[j]), a1 = angulo(fin[i], fin[j]);
      if (!marca || a0 < marca.a0 - 1e-6 || (Math.abs(a0 - marca.a0) < 1e-6 && a1 < marca.a1 - 1e-6)) marca = { i, j, a0, a1 };
    }
    const r = { cuadros, marca: [marca.i, marca.j], energiaPapel: energia(ini), energiaFinal: energia(fin) };
    trayectorias.set(n, r);
    return r;
  }
  const angulosDe = p => { const vs = []; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) vs.push(angulo(p[i], p[j])); return vs; };
  function relajar(n, t) {
    const tr = trayectoria(n), x = Math.max(0, Math.min(1, Number(t) || 0)) * CUADROS, k = Math.min(CUADROS - 1, Math.floor(x)), s = x - k;
    const dirs = tr.cuadros[k].map((v, i) => limpio(unit(mezcla(v, tr.cuadros[k + 1][i], s))));
    const angs = angulosDe(dirs), [i, j] = tr.marca;
    return { dirs, marca: [i, j], anguloMarcado: angulo(dirs[i], dirs[j]), anguloMenor: Math.min(...angs), quieta: x >= CUADROS - 1e-9,
      fuera: Math.max(...dirs.map(v => Math.abs(v[2]))) };   // cuánto salen del papel (0: todas en el plano)
  }

  // ---------- 2. Híbridos ----------
  const NOMBRE_HIB = { 2: 'sp', 3: 'sp2', 4: 'sp3' };
  function hibrido(regiones) {
    if (![2, 3, 4].includes(regiones)) throw new Error('hibridación con s y p: de 2 a 4 regiones');
    const s = 1 / regiones, cos = -s / (1 - s);
    return { nombre: NOMBRE_HIB[regiones], regiones, s, p: 1 - s, pMezclados: regiones - 1, pSobrantes: 4 - regiones, angulo: grados(Math.acos(cos)) };
  }
  // r(θ) = |√s·Y00 + √(1−s)·Y10|², sin el 1/(4π) común; el lóbulo grande hacia θ = 0. Con s = 0, un p (dos lóbulos
  // iguales); con s = 1, una esfera.
  function perfilLobulo(s, k = 24) {
    const f = th => Math.sqrt(s) + Math.sqrt(3 * (1 - s)) * Math.cos(th);
    const max = Math.max(f(0) ** 2, f(Math.PI) ** 2);
    return Array.from({ length: k + 1 }, (_, i) => {
      const th = Math.PI * i / k, r = f(th) ** 2 / max;
      return [Math.abs(r * Math.sin(th)) < 1e-12 ? 0 : r * Math.sin(th), Math.abs(r * Math.cos(th)) < 1e-12 ? 0 : r * Math.cos(th)];
    });
  }
  // Dos direcciones perpendiculares a u (y entre sí), la primera lo más vertical posible: los p que sobran.
  function perpendiculares(u) {
    const ref = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
    const a = unit(resta(ref, por(u, punto(ref, u)))), b = unit(cruz(u, a));
    return [limpio(a), limpio(b)];
  }
  function orbitales(mol) {
    const pos = new Map(mol.atomos.map(a => [a.id, a.pos])), tipo = new Map(mol.atomos.map(a => [a.id, a.t]));
    const carbonos = [];
    for (const a of mol.atomos.filter(x => x.t === 'C')) {
      const vecinos = mol.enlaces.filter(e => e.a === a.id || e.b === a.id).map(e => (e.a === a.id ? e.b : e.a));
      const h = hibrido(vecinos.length + ((mol.pares || []).filter(p => p.en === a.id).length));
      const hibridos = vecinos.map(v => limpio(unit(resta(pos.get(v), a.pos))));
      // Los p que se mezclan, antes de mezclarse: a 90° entre sí, en el mismo espacio que ocupan los híbridos.
      let ejes, sobrantes;
      if (h.regiones === 4) { ejes = [1, 2, 3].map(k => limpio(unit(suma(hibridos[0], hibridos[k])))); sobrantes = []; }
      else if (h.regiones === 3) {
        const d0 = hibridos[0], d1 = unit(resta(hibridos[1], por(d0, punto(hibridos[1], d0))));
        ejes = [d0, limpio(d1)]; sobrantes = [limpio(unit(cruz(d0, hibridos[1])))];
      } else { ejes = [hibridos[0]]; sobrantes = perpendiculares(hibridos[0]); }
      carbonos.push({ en: a.id, nombre: h.nombre, regiones: h.regiones, s: h.s, angulo: h.angulo, hibridos, ejes, sobrantes, vecinos });
    }
    // Enlaces pi: uno por cada par más allá del primero. Cada uno usa un p sobrante del carbono, paralelo al del vecino.
    const usados = new Map(carbonos.map(c => [c.en, 0])), pi = [];
    for (const e of mol.enlaces) for (let k = 1; k < (e.orden || 1); k++) {
      const c = carbonos.find(x => x.en === e.a) || carbonos.find(x => x.en === e.b);
      if (!c) throw new Error('enlace múltiple sin carbono');
      const dir = c.sobrantes[usados.get(c.en)];
      if (!dir) throw new Error(`el carbono ${c.en} no tiene p libres para otro pi`);
      usados.set(c.en, usados.get(c.en) + 1);
      pi.push({ a: e.a, b: e.b, dir, ta: tipo.get(e.a), tb: tipo.get(e.b) });
    }
    // Los p sobrantes que no hacen pi con nadie (no pasa en estas moléculas, pero se marca).
    return { carbonos, pi, sigma: mol.enlaces.length };
  }
  // Las cinco moléculas del juego (sin el triple, que se pregunta en Predice). El plano de las planas es el horizontal
  // (xz): sus p sobrantes y sus pi quedan arriba y abajo del eje C–C, como dice la teoría.
  const T3 = Math.sqrt(8) / 3;
  const tetra = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map(unit);
  const en = (dir, L) => por(unit(dir), L);
  const plano = g => [Math.cos(rad(g)), 0, Math.sin(rad(g))];
  const HIBRIDOS = {
    CH4: { atomos: [{ id: 'c', t: 'C', pos: [0, 0, 0] }, ...tetra.map((d, i) => ({ id: `h${i + 1}`, t: 'H', pos: d }))],
      enlaces: [1, 2, 3, 4].map(i => ({ a: 'c', b: `h${i}`, orden: 1 })) },
    C2H6: { atomos: [{ id: 'c1', t: 'C', pos: [-0.7, 0, 0] }, { id: 'c2', t: 'C', pos: [0.7, 0, 0] },
      ...[90, 210, 330].map((g, i) => ({ id: `h${i + 1}`, t: 'H', pos: suma([-0.7, 0, 0], [-1 / 3, T3 * Math.cos(rad(g)), T3 * Math.sin(rad(g))]) })),
      ...[30, 150, 270].map((g, i) => ({ id: `h${i + 4}`, t: 'H', pos: suma([0.7, 0, 0], [1 / 3, T3 * Math.cos(rad(g)), T3 * Math.sin(rad(g))]) }))],
      enlaces: [{ a: 'c1', b: 'c2', orden: 1 }, ...[1, 2, 3].map(i => ({ a: 'c1', b: `h${i}`, orden: 1 })), ...[4, 5, 6].map(i => ({ a: 'c2', b: `h${i}`, orden: 1 }))] },
    C2H4: { atomos: [{ id: 'c1', t: 'C', pos: [-0.67, 0, 0] }, { id: 'c2', t: 'C', pos: [0.67, 0, 0] },
      { id: 'h1', t: 'H', pos: suma([-0.67, 0, 0], plano(120)) }, { id: 'h2', t: 'H', pos: suma([-0.67, 0, 0], plano(240)) },
      { id: 'h3', t: 'H', pos: suma([0.67, 0, 0], plano(60)) }, { id: 'h4', t: 'H', pos: suma([0.67, 0, 0], plano(300)) }],
      enlaces: [{ a: 'c1', b: 'c2', orden: 2 }, { a: 'c1', b: 'h1', orden: 1 }, { a: 'c1', b: 'h2', orden: 1 }, { a: 'c2', b: 'h3', orden: 1 }, { a: 'c2', b: 'h4', orden: 1 }] },
    CH2O: { atomos: [{ id: 'c', t: 'C', pos: [0, 0, 0] }, { id: 'o', t: 'O', pos: en(plano(0), 1.15) }, { id: 'h1', t: 'H', pos: plano(120) }, { id: 'h2', t: 'H', pos: plano(240) }],
      enlaces: [{ a: 'c', b: 'o', orden: 2 }, { a: 'c', b: 'h1', orden: 1 }, { a: 'c', b: 'h2', orden: 1 }] },
    CO2: { atomos: [{ id: 'o1', t: 'O', pos: [-1.15, 0, 0] }, { id: 'c', t: 'C', pos: [0, 0, 0] }, { id: 'o2', t: 'O', pos: [1.15, 0, 0] }],
      enlaces: [{ a: 'o1', b: 'c', orden: 2 }, { a: 'c', b: 'o2', orden: 2 }] },
  };

  // ---------- 3. Las flechas de dipolo, una tras otra ----------
  // Cada flecha (hacia el átomo que atrae más; largo proporcional a ΔEN, del motor de plantillas/enlace) parte de su
  // enlace y viaja hasta quedar punta con cola, empezando en el átomo central. Una tras otra, en orden.
  // Solo van los enlaces que la unidad llama polares (ΔEN ≥ 0,4): los C–H, casi apolares, no llevan flecha.
  const K_DIPOLO = 0.55;
  function cadena(clave, t) {
    const M = motor(), x = M.molecula(clave), pol = M.polaridad(clave), dirs = x.posiciones.ligandos;
    const vecs = [];
    x.ligandos.forEach((s, i) => { if (M.tipoEnlace(x.central, s).tipo !== 'covalente apolar') vecs.push({ i, v: por(pol.enlaces[i].vector, K_DIPOLO), dir: dirs[i] }); });
    const n = vecs.length, tt = Math.max(0, Math.min(1, Number(t) || 0));
    // Tramos: cada flecha viaja en su turno; la suma aparece al final (los últimos 15 %).
    const VIAJE = 0.85, turno = n ? VIAJE / n : VIAJE;
    let cola = [0, 0, 0];
    const flechas = vecs.map((f, k) => {
      // Al empezar, cada flecha va al costado de su enlace (como en el dibujo de dipolos), no encima de la barra.
      const ref = Math.abs(f.dir[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1], lado = unit(resta(ref, por(f.dir, punto(ref, f.dir))));
      const mitad = suma(por(f.dir, 0.55), por(lado, 0.25)), de0 = resta(mitad, por(f.v, 0.5)), a0 = suma(mitad, por(f.v, 0.5));
      const de1 = cola, a1 = suma(cola, f.v); cola = a1;
      const s = suave((tt - k * turno) / turno);
      return { de: limpio(mezcla(de0, de1, s)), a: limpio(mezcla(a0, a1, s)), enlace: f.i, puesta: s };
    });
    const total = limpio(cola), aparece = suave((tt - VIAJE) / (1 - VIAJE));
    return { flechas, suma: total, modulo: largo(total), polar: largo(total) > 1e-6, escala: K_DIPOLO, aparece, n };
  }

  // ---------- 4. Moléculas vecinas: juntas o separadas ----------
  // Temperaturas de ebullición a 1 atm (°C; CRC Handbook / NIST WebBook) y la atracción más fuerte entre sus moléculas.
  const SUSTANCIAS = {
    metano: { t: 'CH₄', eb: -162, fuerza: 'london', atomos: 'CH4' },
    hcl: { t: 'HCl', eb: -85, fuerza: 'dipolo', atomos: 'HCl' },
    metanol: { t: 'CH₃OH', eb: 65, fuerza: 'puente', atomos: 'CH3OH' },
    agua: { t: 'H₂O', eb: 100, fuerza: 'puente', atomos: 'H2O' },
  };
  // Cada molécula en su marco: el átomo que atrae (X) en el origen, el H que apunta a la vecina sobre +x, y lo demás
  // hacia afuera (+y del marco). Largos en enlaces.
  const COS_T = -1 / 3, SEN_T = Math.sqrt(8 / 9);    // ángulo tetraédrico, 109,5°
  function plantilla(nombre) {
    if (nombre === 'HCl') return [{ id: 'x', t: 'Cl', pos: [0, 0, 0] }, { id: 'h', t: 'H', pos: [1.2, 0, 0] }];
    if (nombre === 'H2O') return [{ id: 'x', t: 'O', pos: [0, 0, 0] }, { id: 'h', t: 'H', pos: [0.95, 0, 0] }, { id: 'h2', t: 'H', pos: [0.95 * COS_T, 0.95 * SEN_T, 0] }];
    if (nombre === 'CH3OH') {
      const c = [1.35 * COS_T, 1.35 * SEN_T, 0], eje = unit(c);
      const [p, q] = perpendiculares(eje);
      return [{ id: 'x', t: 'O', pos: [0, 0, 0] }, { id: 'h', t: 'H', pos: [0.95, 0, 0] }, { id: 'c', t: 'C', pos: c },
        ...[0, 120, 240].map((g, i) => ({ id: `hc${i}`, t: 'H', pos: suma(c, por(suma(por(eje, -COS_T), por(suma(por(p, Math.cos(rad(g))), por(q, Math.sin(rad(g)))), SEN_T)), 1)) }))];
    }
    // CH₄: un H hacia la vecina; los otros tres, de tetraedro alrededor de ese eje.
    const [p, q] = perpendiculares([1, 0, 0]);
    return [{ id: 'x', t: 'C', pos: [0, 0, 0] }, { id: 'h', t: 'H', pos: [1, 0, 0] },
      ...[0, 120, 240].map((g, i) => ({ id: `hc${i}`, t: 'H', pos: suma(por([1, 0, 0], COS_T), por(suma(por(p, Math.cos(rad(g))), por(q, Math.sin(rad(g)))), SEN_T)) }))];
  }
  const enlacesDe = nombre => (nombre === 'HCl' ? [['x', 'h']] : nombre === 'H2O' ? [['x', 'h'], ['x', 'h2']]
    : nombre === 'CH3OH' ? [['x', 'h'], ['x', 'c'], ['c', 'hc0'], ['c', 'hc1'], ['c', 'hc2']] : [['x', 'h'], ['x', 'hc0'], ['x', 'hc1'], ['x', 'hc2']]);
  const N_MOL = 5, R_ANILLO = 2.6, ALTO = 0.35, PERIODO = 6;
  const KELVIN = c => c + 273.15;
  // Gira el vector v alrededor del eje unitario u, un ángulo a (Rodrigues).
  const rodar = (v, u, a) => suma(suma(por(v, Math.cos(a)), por(cruz(u, v), Math.sin(a))), por(u, punto(u, v) * (1 - Math.cos(a))));
  function fuerzas(clave, T, t) {
    const S = SUSTANCIAS[clave];
    if (!S) throw new Error(`sustancia desconocida: ${clave}`);
    const unidas = T < S.eb, w = 2 * Math.PI / PERIODO, tt = Number(t) || 0;
    // Agitación: crece con la temperatura absoluta, comparada con la de ebullición.
    const agita = Math.min(1.6, KELVIN(T) / KELVIN(S.eb));
    // Separadas: se alejan más mientras más pasa la temperatura de ebullición (hasta 60 °C más).
    const lejos = unidas ? 0 : 0.5 + 0.5 * Math.min(1, (T - S.eb) / 60);
    const centros = Array.from({ length: N_MOL }, (_, i) => { const g = 360 * i / N_MOL; return [R_ANILLO * Math.cos(rad(g)), ALTO * Math.sin(2 * rad(g)), R_ANILLO * Math.sin(rad(g))]; });
    const base = plantilla(S.atomos), atomos = [], enlaces = [];
    const moleculas = centros.map((c, i) => {
      const sig = centros[(i + 1) % N_MOL], ex = unit(resta(sig, c));
      const fuera = unit(resta([c[0], 0, c[2]], por(ex, punto([c[0], 0, c[2]], ex)))), ez = unit(cruz(ex, fuera));
      // Vibra (unidas) o vaga y da vueltas (separadas): movimientos periódicos, con fases propias de cada molécula.
      const fase = 1.7 * i;
      const temblor = por([Math.sin(w * tt + fase), Math.sin(2 * w * tt + 2 * fase), Math.cos(w * tt + 3 * fase)], 0.09 * agita);
      const deriva = unidas ? [0, 0, 0] : por([Math.sin(w * tt + fase), 0.6 * Math.sin(w * tt + 2 * fase), Math.cos(w * tt + fase)], 0.35);
      const centro = suma(suma(por(c, 1 + lejos), temblor), deriva);
      const giroEje = unit([Math.cos(fase), 0.8, Math.sin(fase)]), giroAng = unidas ? 0.12 * agita * Math.sin(w * tt + fase) : w * tt + fase;
      const lugar = p => suma(centro, rodar(suma(suma(por(ex, p[0]), por(fuera, p[1])), por(ez, p[2])), giroEje, giroAng));
      base.forEach(a => atomos.push({ id: `m${i}${a.id}`, t: a.t, pos: limpio(lugar(a.pos)) }));
      enlacesDe(S.atomos).forEach(([a, b]) => enlaces.push({ a: `m${i}${a}`, b: `m${i}${b}`, orden: 1 }));
      return { centro };
    });
    const atracciones = unidas ? centros.map((_, i) => ({ a: `m${i}h`, b: `m${(i + 1) % N_MOL}x`, discontinuo: true, fuerza: S.fuerza })) : [];
    return { atomos, enlaces: enlaces.concat(atracciones), unidas, atracciones: atracciones.length, agita, lejos, eb: S.eb, fuerza: S.fuerza, moleculas: moleculas.length,
      radio: R_ANILLO * (1 + lejos) + 1.6 };
  }

  return { papel, relajar, trayectoria, angulosDe, hibrido, perfilLobulo, orbitales, HIBRIDOS, cadena, K_DIPOLO, SUSTANCIAS, fuerzas, plantilla, enlacesDe, angulo, N_MOL };
});
