/*
 * Teoría de «Ruedas, poleas y engranajes» (razonamiento-matematico.ruedas-poleas-engranajes). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 20 del plan de calidad, última unidad de la rama «Figuras y espacio». Propuesta:
 * docs/etapa20/propuesta-rm-ruedas.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: antes de calcular se mira cada unión (pedido de Karma: la «visión»). Si dos ruedas se tocan o
 * van por faja o cadena, comparten el borde (los mismos dientes o el mismo largo); si van en un mismo eje, comparten las
 * vueltas. Y en cada unión se decide el sentido de giro.
 *   1. engranajes «Engranajes: pasan los mismos dientes» (la manivela) · 2. faja «La faja lleva el mismo borde» (el
 *   motor y su polea) · 3. mismo-eje «En un mismo eje, mismas vueltas» (la polea doble; Predice: la bicicleta) ·
 *   4. cadena «Seguir el giro unión por unión» (cuatro ruedas) · 5. cuerdas «La cuerda sigue al borde» (el
 *   torno de una obra) · 6. marcas «Marcas que vuelven a juntarse» (dos engranajes con una marca).
 * engranajes, faja y mismo-eje conservan su id con otra Predice; cadena, cuerdas y marcas son nuevas. Avance:
 * REHECHAS_E6 en nucleo/avance.js (prediccionRPE, estudiadaRPE) y JUEGOS_CAMBIADOS para los juegos de las tres ideas viejas.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la prueba de la unidad lo comprueba):
 *   o naranja ... la rueda A, la que se da (sus dientes, su radio y sus vueltas); el bloque X.
 *   i turquesa .. la rueda B (sus dientes, su radio y sus vueltas).
 *   f violeta ... lo pedido ya hallado. En las figuras, solo al resolver.
 *   tinta ....... las ruedas C, D…, el bloque Y, las fajas, las cuerdas y los datos de todos los días. Sin verde ni carmín.
 * Letras (letras): n, z, r, L, k.
 * Errores: RM5, RME26, RME27, RME28 y RME180 (de antes; RME180 «parcial», ficha BM12) y RMT-RUE-1 a RMT-RUE-9 (nuevos,
 * hipótesis). La investigación de ChatGPT (docs/investigacion/etapa22/…) da códigos con citas que no se pudieron cotejar.
 * Todo número lo calcula el motor de la unidad (resolver: vueltas y sentido de cada rueda por sus uniones; MCM para las
 * marcas): nada escrito a mano sin su «espera». Cuentas rehechas aparte: docs/etapa20/propuesta-rm-ruedas.md, §9.
 * Historia: el mecanismo de Anticitera (cotejada con arXiv:1211.5487 y arXiv:2504.00327). Compañero: Faro (zorro). Mesa 3D «El taller de ruedas» (Mesa 3.0): solo cambian los colores de C y D.
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: saber cuántas vueltas da un engranaje movido por otro, y hacia dónde gira.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: iguala dientes por vueltas en las dos ruedas y dice el sentido de cada una.
 *   Orden de atención: 1.º las marcas de las dos ruedas · 2.º la lectura · acción: girar A y cambiar los dientes de B.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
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
  const PZ = 'rm-ruedas';
  const num = x => { const r = Math.round(x * 100) / 100; return String(r).replace('-', '−').replace('.', ','); };
  const exacto = x => Number.isFinite(x) && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
  const entero = x => Math.abs(x - Math.round(x)) < 1e-9;
  const V = n => `${num(n)} ${Math.abs(n - 1) < 1e-9 ? 'vuelta' : 'vueltas'}`;
  const PI = k => (Math.abs(k) < 1e-9 ? '0 cm' : Math.abs(k - 1) < 1e-9 ? 'π cm' : `${num(k)}π cm`);   // nunca «0π» ni «1π»
  const F = t => ({ v: 'c-f', t: String(t) });
  const O = t => ({ v: 'c-o', t: String(t) });
  const Q = t => ({ v: 'c-i', t: String(t) });
  const Mayus = t => t[0].toUpperCase() + t.slice(1);
  const palabras = t => String(t).split(/\s+/).filter(Boolean).length;
  const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const mcm = (a, b) => a / mcd(a, b) * b;
  // Letras con su color: la rueda A en naranja, la B en turquesa, las demás en tinta.
  const COL = { A: 'c-o', B: 'c-i', X: 'c-o' };
  const L_ = (letra, id) => ({ sub: [COL[id] ? { v: COL[id], t: letra } : letra, id] });
  const nA = L_('n', 'A'), nB = L_('n', 'B'), zA = L_('z', 'A'), zB = L_('z', 'B'), rA = L_('r', 'A'), rB = L_('r', 'B');
  const SENT = { 1: 'horario', '-1': 'antihorario' };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }

  // ====================================================================================================================
  // ---------- Motor: vueltas y sentido de cada rueda ----------
  // m = { ruedas: [{ id, z } | { id, r }], uniones: [[de, a, tipo]] }, tipo: contacto | abierta | cruzada | cadena | eje.
  // La primera rueda da nA vueltas en el sentido sA (1 horario, −1 antihorario). Por contacto, faja o cadena se comparte
  // el borde (dientes o radio por vueltas); por eje, las vueltas. El contacto y la faja cruzada invierten el sentido.
  const INVIERTE = { contacto: true, cruzada: true, abierta: false, cadena: false, eje: false };
  function resolver(m, n0, s0 = 1) {
    const w = Object.fromEntries(m.ruedas.map(x => [x.id, x])), R = { [m.ruedas[0].id]: { n: n0, s: s0 } };
    for (const [de, a, tipo] of m.uniones) {
      const p = R[de];
      if (!p) throw new Error(`unión ${de}–${a} antes de ${de}`);
      if (tipo === 'eje') { R[a] = { n: p.n, s: p.s }; continue; }
      const sd = w[de].z || w[de].r, sa = w[a].z || w[a].r;
      if (!!w[de].z !== !!w[a].z) throw new Error(`unión ${de}–${a}: dientes con radio`);
      R[a] = { n: p.n * sd / sa, s: INVIERTE[tipo] ? -p.s : p.s };
    }
    return R;
  }

  // ---------- Figura de un mecanismo (pieza rm-ruedas) ----------
  // o: { t (vueltas que dio la primera rueda: gira las marcas), s0, giros: { id: '?' | 0 }, rot: { id: texto | null },
  //      col: { id: color }, alto, cy, escala, M (unidades por diente), Q (unidades por cm), gap, marcas, manivela,
  //      objeto, textos, pie, cuerdas, x0 }
  function mec(m, o = {}) {
    const M = o.M || 0.05, Qc = o.Q || 0.2, gap = o.gap === undefined ? 1.3 : o.gap;
    const R0 = w => (w.z ? w.z * M : w.r * Qc);
    const x = { [m.ruedas[0].id]: 0 };
    const w = Object.fromEntries(m.ruedas.map(q => [q.id, q]));
    // Por una faja se separa la polea entera de un eje (la grande de la pareja), para que la otra no se meta en ella; por
    // contacto, la rueda que se toca. Un juego que cambia un radio pide separarEje: false, para que nada salte de lugar
    // (sus medidas ya dejan aire).
    const Rg = id => o.separarEje === false ? R0(w[id]) : Math.max(R0(w[id]), ...m.uniones.filter(u => u[2] === 'eje' && (u[0] === id || u[1] === id)).map(u => R0(w[u[0] === id ? u[1] : u[0]])));
    for (const [de, a, tipo] of m.uniones) x[a] = tipo === 'eje' ? x[de] : x[de] + (tipo === 'contacto' ? R0(w[de]) + R0(w[a]) : Rg(de) + Rg(a) + gap);
    const izq = Math.min(...m.ruedas.map(q => x[q.id] - R0(q))), der = Math.max(...m.ruedas.map(q => x[q.id] + R0(q)));
    const maxR = Math.max(...m.ruedas.map(R0));
    const s = o.escala || Math.min(2, 8.6 / (der - izq), 2 / maxR);
    const cy = o.cy === undefined ? maxR * s + 1.05 : o.cy, x0 = o.x0 === undefined ? 5 - (izq + der) / 2 * s : o.x0;
    const nv = resolver(m, o.t || 0, o.s0 || 1), fase = {};
    // Fases de los dientes: en cada contacto, un diente de la rueda de la izquierda entra en un hueco de la de la derecha.
    for (const q of m.ruedas) if (q.z && fase[q.id] === undefined) fase[q.id] = 90;
    for (const [de, a, tipo] of m.uniones) if (tipo === 'contacto' && w[de].z) {
      const pd = 360 / w[de].z, pa = 360 / w[a].z, delta = (((fase[de] - 90) % pd) + pd) % pd;
      fase[a] = 270 + pa / 2 - delta * w[de].z / w[a].z;
    }
    const ruedas = m.ruedas.map(q => {
      const giro = o.giros && o.giros[q.id] !== undefined ? o.giros[q.id] : nv[q.id].s;
      const rot = o.rot && o.rot[q.id] !== undefined ? o.rot[q.id] : `${q.id}: ${q.z ? `${q.z} dientes` : `${num(q.r)} cm`}`;
      const d = { id: q.id, x: x0 + x[q.id] * s, y: cy, r: R0(q) * s, color: (o.col && o.col[q.id] !== undefined ? o.col[q.id] : { A: 'o', B: 'i' }[q.id]),
        ang: 360 * nv[q.id].n * nv[q.id].s, giro: giro || undefined };
      if (q.z) { d.dientes = q.z; d.fase = fase[q.id]; }
      if (o.marcas !== false) d.marca = o.marcaEn && o.marcaEn[q.id] !== undefined ? o.marcaEn[q.id] : 0;
      if (o.rayos && o.rayos.includes(q.id)) d.rayos = true;
      if (o.manivela === q.id) d.manivela = true;
      if (rot) d.rotulo = rot;
      if (o.en && o.en[q.id]) d.en = o.en[q.id];
      // Rótulo bajo su propia rueda, en la fila que se pide (0 o 1): cada uno queda debajo de la suya.
      // 'der': a la derecha de la rueda, a la altura de su centro.
      else if (o.filaRot && o.filaRot[q.id] === 'der') { d.en = [d.x + d.r + 0.25, cy]; d.ancla = 'start'; }
      else if (o.filaRot && o.filaRot[q.id] !== undefined) d.en = [d.x, cy + maxR * s + 0.55 + 0.62 * o.filaRot[q.id]];
      return d;
    });
    // Una rueda que toca a la chica de un mismo eje se mete en el dibujo de la grande: esa grande va detrás (en trazos).
    for (const [de, a, tipo] of m.uniones) if (tipo === 'eje') {
      const [chica, grande] = R0(w[de]) < R0(w[a]) ? [de, a] : [a, de];
      if (m.uniones.some(u => u[2] === 'contacto' && (u[0] === chica || u[1] === chica))) ruedas.find(q => q.id === grande).atras = true;
    }
    const fajas = m.uniones.filter(u => ['abierta', 'cruzada', 'cadena'].includes(u[2])).map(([de, a, tipo]) => ({ de, a, cruzada: tipo === 'cruzada', cadena: tipo === 'cadena' }));
    const alto = o.alto || cy + maxR * s + 1.25;
    const datos = { ancho: 10, alto, objeto: o.objeto || null, ruedas, fajas, textos: o.textos, pie: o.pie };
    if (o.cuerdas) datos.cuerdas = o.cuerdas;
    if (o.barras) datos.barras = o.barras;
    if (o.suelo !== undefined) datos.suelo = o.suelo;
    return { pieza: PZ, datos, estado: {} };
  }
  const g2 = (za, zb) => ({ ruedas: [{ id: 'A', z: za }, { id: 'B', z: zb }], uniones: [['A', 'B', 'contacto']] });
  const p2 = (ra, rb, tipo) => ({ ruedas: [{ id: 'A', r: ra }, { id: 'B', r: rb }], uniones: [['A', 'B', tipo]] });
  // Ventana fija de cada juego (px del marco de 320, la misma en todos sus estados): sin el aire vacío del marco, para que
  // en el celular, donde el alto del dibujo tiene tope, las ruedas salgan más grandes (auditoría del 23 dic). Cajas medidas
  // en el navegador y con las cajas de la prueba sobre toda la grilla de cada juego, con 6 px de aire; la prueba de la
  // pieza comprueba que todo cabe.
  const VENTANA = { engranajes: [38, 37, 277, 183], faja: [49, 37, 232, 156], 'mismo-eje': [30, 50, 267, 135],
    cadena: [26, 40, 274, 141], cuerdas: [64, 19, 192, 258], marcas: [38, 45, 228, 140] };
  const enVentana = (id, fig) => { fig.datos.recorte = VENTANA[id]; return fig; };

  // ---------- Armado de un ejemplo (molde de la etapa 18) ----------
  // c: el caso de un tipo (enun, datos, fig, resp, pasos, malas). Con letra: cinco alternativas, la correcta en esa letra y
  // las incorrectas con su motivo en el resuelto.
  const CUENTAS = [];
  function armar(nivel, titulo, c, letra) {
    const q = c.pasos.filter(p => p.tipo !== 'pide' && p.tipo !== 'sentido' && p.texto), fin = c.pasos.find(p => p.tipo === 'sentido');
    let sol;
    if (!letra) {
      sol = q.slice(0, 3).map(p => ({ texto: p.texto, ecuacion: p.ecuacion }));
      if (fin && sol.length < 4) sol.push({ texto: fin.texto });
    } else {
      // Nivel 3 (con letra): dos líneas de cuenta y dos de distractores (el validador pide 4 como máximo). La segunda
      // junta los pasos del medio con el que da la respuesta, y el sentido si la respuesta lo pide (auditoría del 23 dic:
      // se cortaban en el segundo paso y no se veía de dónde salía la respuesta).
      const ult = q[q.length - 1], medio = q.slice(1, -1).map(p => p.texto);
      const conSentido = fin && /sentido|sube|baja/.test(c.resp) ? [fin.texto] : [];
      // Si cabe (50 palabras por línea), lo del medio va con la primera; si no, con la última.
      const L1 = [q[0].texto].concat(medio).join(' ');
      sol = ult === q[0] ? [{ texto: q[0].texto, ecuacion: q[0].ecuacion }]
        : palabras(L1) <= 50 ? [{ texto: L1, ecuacion: medio.length ? (q.slice(1, -1).reverse().find(p => p.ecuacion) || {}).ecuacion : q[0].ecuacion }, { texto: [ult.texto].concat(conSentido).join(' '), ecuacion: ult.ecuacion }]
          : [{ texto: q[0].texto, ecuacion: q[0].ecuacion }, { texto: medio.concat([ult.texto], conSentido).join(' '), ecuacion: ult.ecuacion }];
    }
    const e = { nivel, titulo, enunciado: c.enun, datos: c.datos, figura: c.fig, solucion: sol, respuesta: [F(c.resp)] };
    if (!c.fig) delete e.figura;
    if (letra) {
      const malas = [];
      const vistos = new Set([c.resp]);
      for (const x of c.malas) if (!vistos.has(x.texto) && malas.length < 4) { vistos.add(x.texto); malas.push(x); }
      if (malas.length < 4) throw new Error(`ejemplo «${titulo}»: ${malas.length} distractores`);
      const q = 'ABCDE'.indexOf(letra), alts = malas.map(x => x.texto);
      alts.splice(q, 0, c.resp);
      e.alternativas = alts;
      // Cada opción incorrecta, con su letra y entre comillas (lector en frío, 23 dic: sin letra, la opción como sujeto
      // costaba leerla).
      const mot = malas.map(x => `la ${'ABCDE'[alts.indexOf(x.texto)]}, «${x.texto}», ${x.motivo}`);
      e.solucion = e.solucion.concat([`${Mayus(mot.slice(0, 2).join('; '))}.`, `${Mayus(mot.slice(2).join('; '))}.`].map(texto => ({ texto })));
      e.respuesta = [{ negrita: letra }, ', ', F(c.resp)];
    }
    if (e.solucion.length > 4) throw new Error(`ejemplo «${titulo}»: ${e.solucion.length} líneas`);
    CUENTAS.push({ titulo, tipo: c.tipo, p: c.p, respuesta: c.resp });
    return e;
  }
  // «Ahora tú»: la correcta y hasta tres incorrectas con su explicación.
  function opcionesDe(c) {
    const out = [{ id: 'c', texto: c.resp, correcta: true }], vistos = new Set([c.resp]);
    for (const x of c.malas) if (!vistos.has(x.texto) && out.length < 4) { vistos.add(x.texto); out.push({ id: x.id, texto: x.texto, error: x.error, siFuera: x.siFuera }); }
    return out;
  }
  // «Así se resuelve» y «Ahora tú» se reparten los casos por una huella: nunca traen el mismo. USADOS guarda los casos
  // del juego, la predicción y los ejemplos, que no se repiten.
  const huella = p => JSON.stringify(p);
  const toca = (k, quien) => { let h = 2166136261; for (const ch of String(k)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (((h >>> 13) & 1) === 1) === (quien === 'r'); };
  const USADOS = new Set();
  function casoAzar(T, tipo, s, quien) {
    const r = azar(quien === 'r' ? s + 900 : s);
    for (let i = 0; i < 500; i++) {
      const p = T[tipo].gen(r);
      if (!p || USADOS.has(tipo + huella(p)) || !toca(tipo + huella(p), quien)) continue;
      const c = T[tipo].caso(p);
      if (c && opcionesDe(c).length >= 3) return c;
    }
    throw new Error(`sin caso: ${tipo}`);
  }
  function resuelveDe(c) { return { enunciado: c.enun, datos: c.datos, dibujo: c.fig, pasos: c.pasos, respuesta: [F(c.resp)] }; }
  function ahoraDe(c) {
    const fin = c.pasos.filter(p => p.tipo === 'cuentas');
    const ult = fin[fin.length - 1] || {};
    return { pregunta: c.enun, datos: c.datos, dibujo: c.fig, opciones: opcionesDe(c), solucion: { texto: c.solTexto || ult.texto, ecuacion: ult.ecuacion } };
  }
  const usar = (tipo, p) => { USADOS.add(tipo + huella(p)); return p; };

  // Datos que se repiten (fórmulas y hechos; herramientas, no el paso hecho).
  const DZ = ['Engranajes que se tocan: ', zA, ' · ', nA, ' = ', zB, ' · ', nB];
  const DS1 = 'Dos engranajes que se tocan por fuera giran en sentidos contrarios.';
  const DR = ['Ruedas unidas por faja o que se tocan sin resbalar: ', rA, ' · ', nA, ' = ', rB, ' · ', nB];
  const DS2 = 'Faja abierta: mismo sentido. Faja cruzada o ruedas que se tocan: sentidos contrarios.';
  const DL = 'Largo que avanza el borde de una rueda: L = 2π · r · n.';
  const DEJE = 'Ruedas fijas en un mismo eje: dan las mismas vueltas y en el mismo sentido.';
  const DCAD = 'La cadena une dos ruedas dentadas: dientes por vueltas es igual en las dos.';
  const DRUEDA = 'Una rueda que rueda sin resbalar avanza en el suelo L = 2π · r · n.';
  const DMIN = 'Vueltas en varios minutos: vueltas por minuto · minutos.';

  // ====================================================================================================================
  // ---------- Idea 1: engranajes que se tocan ----------
  // Objeto de la primera pantalla: dos engranajes y la manivela de A. Cambia: los dientes de B y lo que gira A. · Permanece:
  // A con 24 dientes. · Progresa: las marcas giran y la lectura cuenta los dientes que pasaron. · Se reserva: A de 30
  // dientes con 2 vueltas (Predice). · Debe verse: las marcas dan vueltas distintas y las ruedas giran al revés.
  const ZJ = 24;
  const figJ1 = v => mec(g2(ZJ, v.zb), { t: v.t, alto: 7.4, cy: 3.5, escala: 1, manivela: 'A', objeto: 'manivela' });
  const vb1 = v => ZJ * v.t / v.zb;
  const T1 = {
    vueltas: {
      gen: r => { const za = r.elegir([12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 48, 60]), na = r.ent(2, 9), zb = r.elegir([8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45, 48, 50, 60, 72].filter(z => z !== za && (za * na) % z === 0)); return zb ? { za, na, zb } : null; },
      caso: p => {
        const D = p.za * p.na, n = D / p.zb, chico = p.zb < p.za;
        const malas = [
          { id: 'directa', valor: p.na * p.zb / p.za, error: 'RM5', motivo: 'toma la relación como directa: más dientes, más vueltas',
            siFuera: `Bien que comparas los dientes. Pero la relación es inversa: B, con ${chico ? 'menos' : 'más'} dientes que A, da ${chico ? 'más' : 'menos'} vueltas que A, y esta opción le da ${chico ? 'menos' : 'más'}.` },
          { id: 'igual', valor: p.na, error: 'RMT-RUE-1', motivo: 'copia las vueltas de A',
            siFuera: `Bien que partes de las ${p.na} vueltas de A. Pero A y B tienen distinto número de dientes: no pueden dar las mismas vueltas.` },
          { id: 'dientes', valor: D, error: 'RMT-RUE-4', motivo: 'se queda en los dientes que pasan, sin dividir',
            siFuera: `Bien la cuenta ${p.za} · ${p.na} = ${D}. Pero ${D} son los dientes que pasan, no las vueltas: falta ver cuántas veces caben los ${p.zb} dientes de B.` },
          { id: 'resta', valor: Math.abs(p.za - p.zb) * p.na / p.zb, error: 'RMT-RUE-6', motivo: 'reparte solo la diferencia de dientes',
            siFuera: `Bien que divides entre los dientes de B. Pero usaste la diferencia de dientes, ${Math.abs(p.za - p.zb)}, en vez de los ${p.za} de A que pasan en cada vuelta.` },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'vueltas', p, enun: `El engranaje A, de ${p.za} dientes, da ${V(p.na)} y mueve al engranaje B, de ${p.zb} dientes. ¿Cuántas vueltas da B?`,
          datos: [DZ], fig: mec(g2(p.za, p.zb), { giros: { B: 0 } }), resp: V(n), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántas vueltas da B mientras A da sus vueltas.' },
            { tipo: 'datos', texto: `En cada vuelta de A pasan sus ${p.za} dientes por el punto de contacto. En ${V(p.na)} pasan ${p.za} · ${p.na} = ${D} dientes.`, ecuacion: [zA, ' · ', nA, ` = ${p.za} · ${p.na} = ${D}`] },
            { tipo: 'regla', texto: 'Los dientes encajan uno a uno: por el contacto pasan tantos dientes de B como de A.', ecuacion: DZ.slice(1) },
            { tipo: 'cuentas', texto: `B recibe esos ${D} dientes y tiene ${p.zb}: cada ${p.zb} dientes es una vuelta suya.`, ecuacion: [nB, ` = ${D} / ${p.zb} = `, F(num(n))] },
            { tipo: 'sentido', texto: `B tiene ${chico ? 'menos' : 'más'} dientes que A, así que da ${chico ? 'más' : 'menos'} vueltas: ${num(n)} contra ${p.na}. Cuadra.` },
          ] };
      },
    },
    dientes: {
      gen: r => { const za = r.elegir([12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 54, 60]), na = r.ent(2, 8), nb = r.ent(2, 12); const zb = za * na / nb; return entero(zb) && zb >= 8 && zb <= 90 && nb !== na ? { za, na, nb } : null; },
      caso: p => {
        const D = p.za * p.na, z = D / p.nb;
        const malas = [
          { id: 'directa', valor: p.za * p.nb / p.na, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: `Bien que usas las vueltas de los dos. Pero B da ${p.nb > p.na ? 'más' : 'menos'} vueltas que A, así que tiene ${p.nb > p.na ? 'menos' : 'más'} dientes: la relación es inversa.` },
          { id: 'dientes', valor: D, error: 'RMT-RUE-4', motivo: 'da los dientes que pasan, no los de B',
            siFuera: `Bien la cuenta ${p.za} · ${p.na} = ${D}. Pero esos son los dientes que pasan en total; B los recibe en ${p.nb} vueltas.` },
          { id: 'igual', valor: p.za, error: 'RMT-RUE-1', motivo: 'copia los dientes de A',
            siFuera: `Bien que miras a A. Pero si B tuviera ${p.za} dientes, daría las mismas ${p.na} vueltas, y da ${p.nb}.` },
          { id: 'suma', valor: p.za + p.nb - p.na, error: 'RMT-RUE-6', motivo: 'suma la diferencia de vueltas a los dientes',
            siFuera: 'Bien que buscas los dientes de B. Pero dientes y vueltas no se suman: lo que se iguala es dientes por vueltas.' },
        ].filter(x => entero(x.valor) && x.valor > 0 && x.valor !== z).map(x => Object.assign(x, { texto: `${num(x.valor)} dientes` }));
        return { tipo: 'dientes', p, enun: `El engranaje A, de ${p.za} dientes, da ${V(p.na)}. Mientras tanto, el engranaje B, que está en contacto con A, da ${V(p.nb)}. ¿Cuántos dientes tiene B?`,
          datos: [DZ], fig: mec(g2(p.za, z), { giros: { B: 0 }, rot: { B: 'B: ? dientes' } }), resp: `${num(z)} dientes`, malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden los dientes de B.' },
            { tipo: 'datos', texto: `A da ${V(p.na)} de ${p.za} dientes: por el contacto pasan ${p.za} · ${p.na} = ${D} dientes.`, ecuacion: [zA, ' · ', nA, ` = ${D}`] },
            { tipo: 'regla', texto: `Por el contacto pasan los mismos dientes de B: ${D} en sus ${V(p.nb)}.`, ecuacion: [zB, ' · ', nB, ` = ${D}`] },
            { tipo: 'cuentas', texto: `Si en ${p.nb} vueltas pasan ${D} dientes de B, en una vuelta pasan ${D} / ${p.nb}.`, ecuacion: [zB, ` = ${D} / ${p.nb} = `, F(num(z))] },
            { tipo: 'sentido', texto: `B da ${p.nb > p.na ? 'más' : 'menos'} vueltas que A, así que tiene ${p.nb > p.na ? 'menos' : 'más'} dientes: ${num(z)} contra ${p.za}. Cuadra.` },
          ] };
      },
    },
    sentido: {
      gen: r => { const za = r.elegir([12, 16, 18, 20, 24, 30, 36, 40]), na = r.ent(1, 6), zb = r.elegir([8, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 60].filter(z => z !== za && (za * na) % z === 0)), sa = r.elegir([1, -1]); return zb ? { za, na, zb, sa } : null; },
      caso: p => {
        const n = p.za * p.na / p.zb, sb = SENT[-p.sa], sa = SENT[p.sa];
        const T = (x, s) => `${V(x)}, en sentido ${s}`;
        const malas = [
          { id: 'mismo', valor: n, s: sa, error: 'RMT-RUE-5', motivo: 'olvida que el contacto invierte el giro',
            siFuera: `Bien las ${V(n)}. Pero en el contacto los dos bordes van hacia el mismo lado, y por eso las ruedas giran en sentidos contrarios: B gira en sentido ${sb}.` },
          { id: 'directa', valor: p.na * p.zb / p.za, s: sb, error: 'RM5', motivo: 'acierta el sentido, pero toma la relación como directa',
            siFuera: `Bien el sentido ${sb}. Pero la relación de dientes y vueltas es inversa: B, con ${p.zb < p.za ? 'menos' : 'más'} dientes, da ${p.zb < p.za ? 'más' : 'menos'} vueltas que A.` },
          { id: 'igual', valor: p.na, s: sb, error: 'RMT-RUE-1', motivo: 'copia las vueltas de A',
            siFuera: `Bien el sentido ${sb}. Pero A y B tienen distinto número de dientes: no dan las mismas vueltas.` },
          { id: 'directa-mismo', valor: p.na * p.zb / p.za, s: sa, error: 'RM5', motivo: 'toma la relación como directa y olvida el cambio de sentido',
            siFuera: 'Ni las vueltas ni el sentido: la relación es inversa y el contacto invierte el giro.' },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: T(x.valor, x.s) }));
        return { tipo: 'sentido', p, enun: `El engranaje A, de ${p.za} dientes, da ${V(p.na)} en sentido ${sa}. Mueve al engranaje B, de ${p.zb} dientes. ¿Cuántas vueltas da B y en qué sentido?`,
          datos: [DZ, DS1], fig: mec(g2(p.za, p.zb), { s0: p.sa, giros: { B: '?' } }), resp: T(n, sb), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden dos cosas: las vueltas de B y hacia dónde gira.' },
            { tipo: 'datos', texto: `Por el contacto pasan ${p.za} · ${p.na} = ${p.za * p.na} dientes de A, y los mismos de B.`, ecuacion: [zA, ' · ', nA, ` = ${p.za * p.na}`] },
            { tipo: 'regla', texto: 'Dientes por vueltas es igual en los dos, y dos engranajes que se tocan por fuera giran en sentidos contrarios.' },
            { tipo: 'cuentas', texto: `B da ${p.za * p.na} / ${p.zb} vueltas, al revés que A.`, ecuacion: [nB, ` = ${p.za * p.na} / ${p.zb} = `, F(num(n))] },
            { tipo: 'sentido', texto: `A gira en sentido ${sa}; B, que la toca, en sentido ${sb}.` },
          ] };
      },
    },
    minuto: {
      gen: r => { const za = r.elegir([20, 24, 30, 36, 40, 48, 60]), v = r.elegir([10, 12, 15, 18, 20, 24, 30, 45, 60, 90]), zb = r.elegir([12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45, 48, 50, 60].filter(z => z !== za)), m = r.ent(2, 5); return (za * v) % zb === 0 ? { za, v, zb, m } : null; },
      caso: p => {
        const pm = p.za * p.v / p.zb, n = pm * p.m;
        const malas = [
          { id: 'uno', valor: pm, error: 'RMT-RUE-7', motivo: 'da solo las vueltas de un minuto',
            siFuera: `Bien que hallas las vueltas de B en un minuto, ${num(pm)}. Pero piden las de ${p.m} minutos.` },
          { id: 'directa', valor: p.v * p.zb / p.za * p.m, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: 'Bien que multiplicas por los minutos. Pero dientes y vueltas van al revés: el engranaje con menos dientes da más vueltas.' },
          { id: 'igual', valor: p.v * p.m, error: 'RMT-RUE-1', motivo: 'da las vueltas de A',
            siFuera: `Bien la cuenta ${p.v} · ${p.m} = ${p.v * p.m}. Pero esas son las vueltas de A; B tiene otro número de dientes.` },
          { id: 'dientes', valor: p.za * p.v * p.m, error: 'RMT-RUE-4', motivo: 'da los dientes que pasan',
            siFuera: 'Bien que cuentas todos los dientes que pasan. Pero falta dividir entre los dientes de B para tener sus vueltas.' },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'minuto', p, enun: `El engranaje A, de ${p.za} dientes, da ${p.v} vueltas por minuto y mueve al engranaje B, de ${p.zb} dientes. ¿Cuántas vueltas da B en ${p.m} minutos?`,
          datos: [DZ, DMIN], fig: mec(g2(p.za, p.zb), { giros: { B: 0 } }), resp: V(n), malas,
          pasos: [
            { tipo: 'pide', texto: `Piden las vueltas de B en ${p.m} minutos.` },
            { tipo: 'datos', texto: `En un minuto, A da ${p.v} vueltas: por el contacto pasan ${p.za} · ${p.v} = ${p.za * p.v} dientes.`, ecuacion: [zA, ' · ', nA, ` = ${p.za * p.v}`] },
            { tipo: 'regla', texto: `Pasan los mismos dientes de B: en un minuto, B da ${p.za * p.v} / ${p.zb} = ${num(pm)} vueltas.`, ecuacion: [nB, ` = ${p.za * p.v} / ${p.zb} = ${num(pm)}`] },
            { tipo: 'cuentas', texto: `En ${p.m} minutos, ${p.m} veces lo de un minuto.`, ecuacion: [`${num(pm)} · ${p.m} = `, F(num(n))] },
            { tipo: 'sentido', texto: `B es ${p.zb < p.za ? 'más chico y gira más rápido' : 'más grande y gira más lento'} que A. Cuadra.` },
          ] };
      },
    },
    diferencia: {
      gen: r => { const za = r.elegir([24, 30, 36, 40, 42, 45, 48, 54, 60]), zb = r.elegir([8, 10, 12, 14, 15, 16, 18, 20].filter(z => z < za)), na = r.ent(2, 9); return (za * na) % zb === 0 ? { za, zb, na } : null; },
      caso: p => {
        const n = p.za * p.na / p.zb, dif = n - p.na;
        const malas = [
          { id: 'sin-restar', valor: n, error: 'RMT-RUE-8', motivo: 'da las vueltas de B, sin restar las de A',
            siFuera: `Bien que B da ${V(n)}. Pero piden cuántas más que A: falta restar las ${p.na} de A.` },
          { id: 'directa', valor: Math.abs(p.na * p.zb / p.za - p.na), error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: 'Bien que restas. Pero B tiene menos dientes y da más vueltas que A: la relación es inversa.' },
          { id: 'dientes', valor: (p.za - p.zb) * p.na, error: 'RMT-RUE-6', motivo: 'multiplica la diferencia de dientes por las vueltas de A',
            siFuera: 'Bien que buscas una diferencia. Pero la diferencia de dientes no es la de vueltas: primero halla las vueltas de B.' },
          { id: 'cociente', valor: p.za / p.zb, error: 'RMT-RUE-7', motivo: 'da cuántas vueltas da B por cada vuelta de A',
            siFuera: `Bien que B da ${num(p.za / p.zb)} vueltas por cada vuelta de A. Pero piden la diferencia total en las ${p.na} vueltas.` },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'diferencia', p, enun: `El engranaje A, de ${p.za} dientes, mueve al engranaje B, de ${p.zb} dientes. Mientras A da ${V(p.na)}, ¿cuántas vueltas más que A da B?`,
          datos: [DZ], fig: mec(g2(p.za, p.zb), { giros: { B: 0 } }), resp: V(dif), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántas vueltas más que A da B: una resta de vueltas.' },
            { tipo: 'datos', texto: `Por el contacto pasan ${p.za} · ${p.na} = ${p.za * p.na} dientes.`, ecuacion: [zA, ' · ', nA, ` = ${p.za * p.na}`] },
            { tipo: 'regla', texto: `B los recibe con sus ${p.zb} dientes por vuelta: da ${p.za * p.na} / ${p.zb} = ${num(n)} vueltas.`, ecuacion: [nB, ` = ${num(n)}`] },
            { tipo: 'cuentas', texto: `Le resto las ${p.na} de A.`, ecuacion: [`${num(n)} − ${p.na} = `, F(num(dif))] },
            { tipo: 'sentido', texto: 'B es el más chico: tiene que dar más vueltas que A. Cuadra.' },
          ] };
      },
    },
    tiempo: {
      gen: r => { const za = r.elegir([24, 30, 36, 40, 48, 60]), v = r.elegir([5, 6, 8, 10, 12, 15, 20]), zb = r.elegir([12, 15, 16, 18, 20, 24, 30].filter(z => z < za)), m = r.ent(2, 6); const N = za * v * m / zb; return entero(N) ? { za, v, zb, N } : null; },
      caso: p => {
        const nA_ = p.N * p.zb / p.za, m = nA_ / p.v;
        const malas = [
          { id: 'vueltasA', valor: nA_, error: 'RMT-RUE-7', motivo: 'da las vueltas de A, no los minutos', u: 'min',
            siFuera: `Bien que A debe dar ${num(nA_)} vueltas. Pero piden minutos: A da ${p.v} vueltas en cada minuto.` },
          { id: 'directa', valor: p.N * p.za / p.zb / p.v, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: 'Bien que divides entre las vueltas por minuto. Pero A tiene más dientes que B: da menos vueltas que B, no más.' },
          { id: 'sin-dientes', valor: p.N / p.v, error: 'RMT-RUE-1', motivo: 'supone que A da las vueltas de B',
            siFuera: `Bien que divides entre ${p.v}. Pero A no da las ${p.N} vueltas de B: tiene otro número de dientes.` },
          { id: 'doble', valor: 2 * m, error: 'RMT-RUE-7', motivo: 'multiplica por 2 de más',
            siFuera: 'Bien el camino. Pero revisa la cuenta: el tiempo te salió el doble.' },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: `${num(x.valor)} min` }));
        return { tipo: 'tiempo', p, enun: `El engranaje A, de ${p.za} dientes, da ${p.v} vueltas por minuto y mueve al engranaje B, de ${p.zb} dientes. ¿En cuántos minutos da B ${p.N} vueltas?`,
          datos: [DZ, 'Minutos que tarda una rueda: sus vueltas entre las vueltas que da en un minuto.'], fig: mec(g2(p.za, p.zb), { giros: { B: 0 } }), resp: `${num(m)} min`, malas,
          pasos: [
            { tipo: 'pide', texto: `Piden el tiempo que tarda B en dar ${p.N} vueltas.` },
            { tipo: 'datos', texto: `Para ${p.N} vueltas de B pasan ${p.zb} · ${p.N} = ${p.zb * p.N} dientes por el contacto.`, ecuacion: [zB, ' · ', nB, ` = ${p.zb * p.N}`] },
            { tipo: 'regla', texto: `Pasan los mismos dientes de A: A da ${p.zb * p.N} / ${p.za} = ${num(nA_)} vueltas.`, ecuacion: [nA, ` = ${num(nA_)}`] },
            { tipo: 'cuentas', texto: `A da ${p.v} vueltas por minuto.`, ecuacion: [`${num(nA_)} / ${p.v} = `, F(`${num(m)} min`)] },
            { tipo: 'sentido', texto: `En ${num(m)} minutos A da ${num(nA_)} vueltas y B, más chico, ${p.N}. Cuadra.` },
          ] };
      },
    },
  };
  const TIPOS1 = ['vueltas', 'dientes', 'sentido', 'minuto', 'diferencia', 'tiempo'];
  usar('vueltas', { za: 30, na: 2, zb: 12 });

  const engranajes = {
    id: 'engranajes',
    titulo: 'Engranajes: pasan los mismos dientes',
    pregunta: '¿Cuántas vueltas da un engranaje que mueve otro engranaje?',
    temas: ['Engranajes en contacto', 'Número de vueltas'],
    pieza: PZ,
    aprendizaje: 'Por el contacto de dos engranajes pasan los mismos dientes: dientes por vueltas es igual en los dos, y giran en sentidos contrarios.',
    actividad: 'Girar la manivela del engranaje A y cambiar los dientes del engranaje B.',
    // Lee: la manivela, el diente, la vuelta con su marca y el sentido de giro. No dice cuántas vueltas da B (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La manivela', texto: 'Al girar la manivela, el engranaje A da vueltas. Sus dientes encajan entre los dientes del engranaje B y lo empujan: así el giro pasa de una rueda a la otra, sin que resbale.',
          pieza: PZ, dibujo: mec(g2(24, 16), { manivela: 'A', objeto: 'manivela', giros: { A: 0, B: 0 } }) },
        { titulo: 'Una vuelta', texto: 'Cada rueda tiene una marca, un punto pintado en su borde. Una rueda da una vuelta cuando su marca regresa a donde estaba. El punto de contacto es el lugar donde se tocan las dos ruedas.' },
        { titulo: 'Hacia dónde gira', texto: 'Una rueda gira en sentido horario si va como las agujas del reloj: por arriba, de izquierda a derecha. Si va al revés, gira en sentido antihorario. La flecha curva de cada rueda dice su sentido.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira A y cambia los dientes de B. Cuenta cuántas vueltas da cada marca, cuántos dientes pasan por el punto de contacto y hacia dónde gira cada rueda.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El engranaje A tiene 24 dientes y mueve al engranaje B. Gira A con su manivela y cambia los dientes de B.',
      mision: { texto: 'Haz que el engranaje B dé exactamente 4 vueltas.',
        logrado: v => Math.abs(vb1(v) - 4) < 1e-9,
        bien: ['Listo: B dio 4 vueltas mientras A daba 2. Mira cuántos dientes pasaron.'] },
      voz: 'Sigue las dos marcas y cuenta sus vueltas.',
      leyenda: [
        { s: O('A'), t: 'engranaje con manivela, de 24 dientes' },
        { s: Q('B'), t: 'engranaje movido; tú eliges sus dientes' },
        { s: '●', t: 'marca: un punto del borde para contar vueltas' },
        { s: '↻', t: 'flecha: hacia dónde gira la rueda' },
      ],
      controles: [
        { id: 'zb', etiqueta: 'Dientes de B', min: 8, max: 48, paso: 4, inicio: 16, decimales: 0, color: 'c-i' },
        { id: 't', etiqueta: 'Vueltas de A', min: 0, max: 2, paso: 0.25, inicio: 0, decimales: 2, color: 'c-o' },
      ],
      dibujo: v => enVentana('engranajes', figJ1(v)),
      lectura: v => [`Pasaron ${num(ZJ * v.t)} dientes; `, O(`A: ${V(v.t)}`), '; ', Q(`B: ${V(vb1(v))}`)],
      minimo: 4,
    },
    predice: {
      pregunta: 'Otros dos engranajes: A tiene 30 dientes y da 2 vueltas, y mueve a B, que tiene 12 dientes. ¿Cuántas vueltas da B?',
      datos: ['A: 30 dientes; da 2 vueltas.', 'B: 12 dientes.'],
      voz: 'Piensa en los dientes que pasan por el contacto.',
      opciones: [
        { id: 'menos', texto: '0,8 vueltas', error: 'RM5', siFuera: 'Bien que comparas los dientes. Pero B es más chico: para recibir los dientes que A le pasa, tiene que dar más vueltas que A, no menos.' },
        { id: 'igual', texto: '2 vueltas', error: 'RMT-RUE-1', siFuera: 'Bien que miras las vueltas de A. Pero B tiene menos dientes: cada vuelta suya pasa solo 12, así que da más vueltas que A.' },
        { id: 'c', texto: '5 vueltas', correcta: true },
        { id: 'dientes', texto: '60 vueltas', error: 'RMT-RUE-4', siFuera: 'Bien la cuenta 30 · 2 = 60. Pero 60 son los dientes que pasan, no las vueltas: falta ver cuántas veces caben los 12 dientes de B.' },
      ],
      dibujo: mec(g2(30, 12), { giros: { B: 0 } }),
      revelar: mec(g2(30, 12), { t: 2, pie: 'Por el contacto pasaron 60 dientes' }),
      coincide: 'Coincide: A pasa 30 · 2 = 60 dientes; B, con 12 por vuelta, da 60 / 12 = 5 vueltas.',
      noCoincide: 'Contemos los dientes que pasan por el contacto.',
    },
    mira: {
      haz: ['Pásalos de A a B', 'Cuenta las vueltas de B', 'Mira hacia dónde gira B'],
      pieza: PZ,
      datos: mec(g2(30, 12), { t: 2, textos: [{ x: 5, y: 0.45, t: '60 dientes pasan', desde: 2 }] }).datos,
      voz: 'Cuenta dientes, no ruedas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'z es el número de dientes de una rueda, y n, las vueltas que da. En una vuelta de A pasan sus 30 dientes por el punto de contacto; en 2 vueltas, el doble.', ecuacion: [zA, ' · ', nA, ' = 30 · 2 = 60'] },
        { estado: { corte: 2 }, texto: 'Los dientes encajan uno a uno: cada diente de A que pasa empuja a un diente de B. Por eso de B también pasan 60.', ecuacion: ['dientes de A = dientes de B'] },
        { estado: { corte: 2 }, texto: 'B tiene 12 dientes: cada 12 que pasan es una vuelta suya.', ecuacion: [nB, ' = 60 / 12 = 5'] },
        { estado: { corte: 2 }, texto: 'En el contacto, el borde de A y el de B se mueven hacia el mismo lado. Por eso las ruedas giran en sentidos contrarios: A en sentido horario y B en antihorario.' },
      ],
    },
    regla: {
      texto: 'Por el punto de contacto de dos engranajes pasan los mismos dientes de cada uno: dientes por vueltas da lo mismo en los dos. Por eso el engranaje con menos dientes da más vueltas; con la mitad de dientes, da el doble de vueltas. Es una relación inversa. Además, dos engranajes que se tocan por fuera giran en sentidos contrarios.',
      ecuacion: [{ llave: [zA, ' · ', nA], nota: 'dientes que pasan de A', color: 'c-o' }, ' = ', { llave: [zB, ' · ', nB], nota: 'los mismos de B', color: 'c-i' }],
      dibujo: mec(g2(30, 12), { t: 2 }),
      condicion: 'los dientes encajan sin saltar y los engranajes se tocan por fuera; si uno gira por dentro de otro más grande, que es un contacto interior, los dos giran en el mismo sentido.',
      voz: 'Menos dientes, más vueltas.',
    },
    resuelve: { pieza: PZ, generar(s) { return resuelveDe(casoAzar(T1, TIPOS1[s % 6], s, 'r')); } },
    // Ahora tú, por tipos (semilla % 6): vueltas · dientes · sentido · minuto · diferencia · tiempo.
    ahoraTu: { pieza: PZ, voz: 'Cuenta los dientes que pasan por el contacto.', generar(s) { return ahoraDe(casoAzar(T1, TIPOS1[s % 6], s, 'a')); } },
  };
  const ej = (T, tipo, p) => T[tipo].caso(usar(tipo, p));
  engranajes.ejemplos = [
    armar(1, 'Dos engranajes de juguete', ej(T1, 'vueltas', { za: 20, na: 3, zb: 10 })),
    armar(1, 'Una vuelta del grande', ej(T1, 'vueltas', { za: 36, na: 1, zb: 12 })),
    armar(1, 'El chico mueve al grande', ej(T1, 'vueltas', { za: 16, na: 6, zb: 48 })),
    armar(1, 'Hacia dónde gira', ej(T1, 'sentido', { za: 24, na: 1, zb: 8, sa: 1 })),
    armar(1, 'Cuatro vueltas de A', ej(T1, 'vueltas', { za: 30, na: 4, zb: 40 })),
    armar(2, 'Los dientes de B', ej(T1, 'dientes', { za: 40, na: 3, nb: 8 })),
    armar(2, 'B gira más rápido', ej(T1, 'dientes', { za: 45, na: 4, nb: 10 })),
    armar(2, 'Tres minutos', ej(T1, 'minuto', { za: 24, v: 15, zb: 40, m: 3 })),
    armar(2, 'Cuántas más', ej(T1, 'diferencia', { za: 36, zb: 12, na: 5 })),
    armar(2, 'Sentido antihorario', ej(T1, 'sentido', { za: 36, na: 2, zb: 24, sa: -1 })),
    armar(3, 'La máquina de dos minutos', ej(T1, 'minuto', { za: 48, v: 90, zb: 36, m: 2 }), 'B'),
    armar(3, 'Vueltas de ventaja', ej(T1, 'diferencia', { za: 42, zb: 14, na: 6 }), 'D'),
    armar(3, 'Cuánto tarda B', ej(T1, 'tiempo', { za: 48, v: 10, zb: 16, N: 60 }), 'A'),
    armar(3, 'Vueltas y sentido', ej(T1, 'sentido', { za: 24, na: 4, zb: 12, sa: 1 }), 'E'),
    armar(3, 'Un engranaje desconocido', ej(T1, 'dientes', { za: 54, na: 4, nb: 12 }), 'C'),
  ];
  // Con la solución plegada, los dientes de B se podían contar: en los tres que los preguntan, una carcasa la tapa (24 dic).
  for (const n of [6, 7, 15]) engranajes.ejemplos[n - 1].figura.datos.ruedas[1].tapa = true;


  // ====================================================================================================================
  // ---------- Idea 2: la faja ----------
  // Objeto: un motor con su polea A y una faja hasta la polea B. Cambia: el radio de B, el tipo de faja y lo que gira A.
  // · Permanece: A de 6 cm. · Progresa: las marcas y el largo de faja que pasó. · Se reserva: A de 10 cm con 3 vueltas y
  // faja cruzada (Predice). · Debe verse: la faja avanza lo mismo en las dos poleas; la cruzada invierte el giro.
  const RJ = 6;
  const figJ2 = v => mec(p2(RJ, v.rb, v.c), { t: v.t, escala: 1, Q: 0.17, gap: 0, x0: 2.3, cy: 3.0, alto: 6.6, objeto: 'motor', rayos: ['A'] });
  // En el juego A queda fija en x = 2,3 y B a 4,6 unidades de A: con gap 0, la distancia es la suma de radios; se corrige.
  function figJ2b(v) {
    const d = figJ2(v);
    d.datos.ruedas[1].x = 2.3 + 4.75;
    return d;
  }
  const vb2 = v => RJ * v.t / v.rb;
  const T2 = {
    vueltas: {
      gen: r => { const ra = r.ent(2, 15), na = r.ent(2, 9), rb = r.ent(2, 15); return rb !== ra && (ra * na) % rb === 0 ? { ra, na, rb } : null; },
      caso: p => {
        const n = p.ra * p.na / p.rb, chica = p.rb < p.ra;
        const malas = [
          { id: 'directa', valor: p.na * p.rb / p.ra, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: `Bien que comparas los radios. Pero la polea ${chica ? 'chica' : 'grande'} necesita ${chica ? 'más' : 'menos'} vueltas para llevar el mismo largo de faja: la relación es inversa.` },
          { id: 'igual', valor: p.na, error: 'RME28', motivo: 'iguala las vueltas en vez del largo de borde',
            siFuera: 'Bien que la faja une las dos poleas. Pero la faja iguala el largo que avanza el borde, no las vueltas: con radios distintos, las vueltas son distintas.' },
          { id: 'largo', valor: p.ra * p.na, error: 'RMT-RUE-4', motivo: 'se queda en radio por vueltas, sin dividir',
            siFuera: `Bien la cuenta ${p.ra} · ${p.na} = ${p.ra * p.na}. Pero falta dividir entre el radio de B para tener sus vueltas.` },
          { id: 'suma', valor: p.na + Math.abs(p.ra - p.rb), error: 'RMT-RUE-6', motivo: 'suma la diferencia de radios a las vueltas',
            siFuera: 'Bien que buscas cómo cambian las vueltas. Pero radios y vueltas no se suman: lo que se iguala es radio por vueltas.' },
        ].filter(x => exacto(x.valor) && x.valor > 0 && Math.abs(x.valor - n) > 1e-9).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'vueltas', p, enun: `Una faja abierta une la polea A, de ${p.ra} cm de radio, con la polea B, de ${p.rb} cm de radio. A da ${V(p.na)}. ¿Cuántas vueltas da B?`,
          datos: [DR], fig: mec(p2(p.ra, p.rb, 'abierta'), { giros: { B: 0 }, rayos: ['A'] }), resp: V(n), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de B.' },
            { tipo: 'datos', texto: `En cada vuelta, el borde de A avanza 2π · ${p.ra} cm; la faja se lleva ese largo.`, ecuacion: [rA, ' · ', nA, ` = ${p.ra} · ${p.na} = ${p.ra * p.na}`] },
            { tipo: 'regla', texto: 'La faja no resbala: el borde de B avanza lo mismo que el de A. Radio por vueltas es igual en las dos.', ecuacion: DR.slice(1) },
            { tipo: 'cuentas', texto: `Despejo las vueltas de B dividiendo entre su radio.`, ecuacion: [nB, ` = ${p.ra * p.na} / ${p.rb} = `, F(num(n))] },
            { tipo: 'sentido', texto: `B es ${chica ? 'más chica' : 'más grande'} que A: da ${chica ? 'más' : 'menos'} vueltas, ${num(n)} contra ${p.na}. Cuadra.` },
          ] };
      },
    },
    sentido: {
      gen: r => { const ra = r.ent(3, 15), na = r.ent(2, 9), rb = r.ent(2, 12), c = r.elegir(['abierta', 'cruzada']); return rb !== ra && (ra * na) % rb === 0 ? { ra, na, rb, c } : null; },
      caso: p => {
        const n = p.ra * p.na / p.rb, mismo = p.c === 'abierta';
        const T = (x, m) => `${V(x)}, ${m ? 'en el mismo sentido que A' : 'en sentido contrario a A'}`;
        const malas = [
          { id: 'sent', valor: n, m: !mismo, error: mismo ? 'RME180' : 'RME26', motivo: mismo ? 'cree que la faja abierta invierte el giro' : 'olvida que la faja cruzada invierte el giro',
            siFuera: mismo ? `Bien las ${V(n)}. Pero la faja abierta lleva hacia el mismo lado el borde de arriba de las dos poleas: giran en el mismo sentido.` : `Bien las ${V(n)}. Pero la faja cruzada pasa de arriba de una polea a abajo de la otra: giran en sentidos contrarios.` },
          { id: 'directa', valor: p.na * p.rb / p.ra, m: mismo, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: 'Bien el sentido. Pero la relación es inversa: la polea más chica da más vueltas.' },
          { id: 'igual', valor: p.na, m: mismo, error: 'RME28', motivo: 'iguala las vueltas en vez del largo de borde',
            siFuera: 'Bien el sentido. Pero la faja iguala el largo de borde, no las vueltas.' },
          { id: 'directa-sent', valor: p.na * p.rb / p.ra, m: !mismo, error: 'RM5', motivo: 'se equivoca en las vueltas y en el sentido',
            siFuera: 'Ni las vueltas ni el sentido: la relación es inversa, y el sentido lo decide el tipo de faja.' },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: T(x.valor, x.m) }));
        return { tipo: 'sentido', p, enun: `Una faja ${p.c} une la polea A, de ${p.ra} cm de radio, con la polea B, de ${p.rb} cm de radio. A da ${V(p.na)}. ¿Cuántas vueltas da B y en qué sentido?`,
          datos: [DR, DS2], fig: mec(p2(p.ra, p.rb, p.c), { giros: { B: '?' }, rayos: ['A'] }), resp: T(n, mismo), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de B y hacia dónde gira comparada con A.' },
            { tipo: 'datos', texto: `Radio por vueltas en A: ${p.ra} · ${p.na} = ${p.ra * p.na}. La faja es ${p.c}.`, ecuacion: [rA, ' · ', nA, ` = ${p.ra * p.na}`] },
            { tipo: 'regla', texto: `La faja iguala el largo de borde: radio por vueltas es igual en las dos. La faja ${p.c} ${mismo ? 'conserva' : 'invierte'} el sentido.` },
            { tipo: 'cuentas', texto: `Divido entre el radio de B.`, ecuacion: [nB, ` = ${p.ra * p.na} / ${p.rb} = `, F(num(n))] },
            { tipo: 'sentido', texto: mismo ? 'Con la faja abierta, el borde de arriba de las dos poleas va hacia el mismo lado: giran igual.' : 'Con la faja cruzada, la faja sale por arriba de A y llega por abajo a B: B gira al revés.' },
          ] };
      },
    },
    radio: {
      gen: r => { const ra = r.ent(3, 18), na = r.ent(2, 10), nb = r.ent(2, 15); const rb = ra * na / nb; return nb !== na && exacto(rb) && rb >= 1.5 && rb <= 24 && entero(rb * 2) ? { ra, na, nb } : null; },
      caso: p => {
        const rb = p.ra * p.na / p.nb;
        const malas = [
          { id: 'directa', valor: p.ra * p.nb / p.na, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: `Bien que usas las vueltas de las dos. Pero B da ${p.nb > p.na ? 'más' : 'menos'} vueltas, así que es ${p.nb > p.na ? 'más chica' : 'más grande'} que A: la relación es inversa.` },
          { id: 'producto', valor: p.ra * p.na, error: 'RMT-RUE-4', motivo: 'se queda en radio por vueltas',
            siFuera: `Bien la cuenta ${p.ra} · ${p.na} = ${p.ra * p.na}. Pero falta dividir entre las ${p.nb} vueltas de B.` },
          { id: 'igual', valor: p.ra, error: 'RME28', motivo: 'copia el radio de A',
            siFuera: 'Bien que miras a A. Pero con el mismo radio, B daría las mismas vueltas, y no las da.' },
          { id: 'diametro', valor: 2 * rb, error: 'RMT-RUE-3', motivo: 'da el diámetro en vez del radio',
            siFuera: 'Bien el camino. Pero esa medida es el diámetro: el radio es la mitad.' },
        ].filter(x => exacto(x.valor) && x.valor > 0 && Math.abs(x.valor - rb) > 1e-9).map(x => Object.assign(x, { texto: `${num(x.valor)} cm` }));
        return { tipo: 'radio', p, enun: `Una faja abierta une la polea A, de ${p.ra} cm de radio, con la polea B. Mientras A da ${V(p.na)}, B da ${V(p.nb)}. ¿Cuál es el radio de B?`,
          datos: [DR], fig: mec(p2(p.ra, rb, 'abierta'), { giros: { B: 0 }, rot: { B: 'B: ? cm' }, rayos: ['A'] }), resp: `${num(rb)} cm`, malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden el radio de B.' },
            { tipo: 'datos', texto: `Radio por vueltas en A: ${p.ra} · ${p.na} = ${p.ra * p.na}.`, ecuacion: [rA, ' · ', nA, ` = ${p.ra * p.na}`] },
            { tipo: 'regla', texto: `La faja iguala el largo de borde: en B también da ${p.ra * p.na}.`, ecuacion: [rB, ` · ${p.nb} = ${p.ra * p.na}`] },
            { tipo: 'cuentas', texto: `Divido entre las ${p.nb} vueltas de B.`, ecuacion: [rB, ` = ${p.ra * p.na} / ${p.nb} = `, F(`${num(rb)} cm`)] },
            { tipo: 'sentido', texto: `B da ${p.nb > p.na ? 'más' : 'menos'} vueltas que A: tiene que ser ${p.nb > p.na ? 'más chica' : 'más grande'}. Cuadra.` },
          ] };
      },
    },
    largo: {
      gen: r => ({ ra: r.ent(2, 15), na: r.ent(2, 10) }),
      caso: p => {
        const k = 2 * p.ra * p.na;
        const malas = [
          { id: 'sin2', valor: p.ra * p.na, error: 'RMT-RUE-3', motivo: 'usa πr en vez de 2πr por vuelta',
            siFuera: 'Bien que multiplicas por las vueltas. Pero una vuelta avanza 2π · r, el largo de toda la circunferencia, no π · r.' },
          { id: 'una', valor: 2 * p.ra, error: 'RMT-RUE-7', motivo: 'da el largo de una sola vuelta',
            siFuera: `Bien el largo de una vuelta, 2π · ${p.ra}. Pero A da ${p.na} vueltas.` },
          { id: 'area', valor: p.ra * p.ra * p.na, error: 'RMT-RUE-3', motivo: 'usa πr², el área, en vez del largo',
            siFuera: 'Bien que usas el radio. Pero π · r² es el área del círculo; el borde mide 2π · r.' },
          { id: 'doble', valor: 4 * p.ra * p.na, error: 'RMT-RUE-3', motivo: 'usa el doble del radio dos veces',
            siFuera: 'Bien la idea. Pero usaste el diámetro donde va el radio: 2π · r ya cuenta el doble.' },
        ].filter(x => x.valor !== k).map(x => Object.assign(x, { texto: PI(x.valor) }));
        return { tipo: 'largo', p, enun: `Una faja une la polea A, de ${p.ra} cm de radio, con otra polea. A da ${V(p.na)}. ¿Cuántos centímetros de faja pasan por A?`,
          datos: [DL], fig: mec(p2(p.ra, Math.max(2, Math.round(p.ra / 2)), 'abierta'), { giros: { B: 0 }, rot: { B: null }, rayos: ['A'] }), resp: PI(k), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden el largo de faja que pasa por A: lo que avanza su borde.' },
            { tipo: 'datos', texto: `Una vuelta de A avanza su borde una circunferencia entera: 2π · ${p.ra} = ${2 * p.ra}π cm.`, ecuacion: [`2π · ${p.ra} = ${2 * p.ra}π cm`] },
            { tipo: 'regla', texto: 'La faja avanza lo mismo que el borde que la arrastra: L = 2π · r · n.' },
            { tipo: 'cuentas', texto: `En ${V(p.na)}, ${p.na} veces eso.`, ecuacion: [`L = ${2 * p.ra}π · ${p.na} = `, F(PI(k))] },
            { tipo: 'sentido', texto: `Son unos ${num(Math.round(k * 3.14159 * 10) / 10)} cm: ${p.na} vueltas de una circunferencia de ${2 * p.ra} cm de diámetro.` },
          ] };
      },
    },
    lisas: {
      gen: r => { const ra = r.ent(3, 15), na = r.ent(2, 9), rb = r.ent(2, 15); return rb !== ra && (ra * na) % rb === 0 ? { ra, na, rb } : null; },
      caso: p => {
        const n = p.ra * p.na / p.rb, T = (x, m) => `${V(x)}, ${m ? 'en el mismo sentido que A' : 'en sentido contrario a A'}`;
        const malas = [
          { id: 'mismo', valor: n, m: true, error: 'RMT-RUE-5', motivo: 'olvida que el contacto invierte el giro',
            siFuera: `Bien las ${V(n)}. Pero dos ruedas que se tocan giran en sentidos contrarios, como dos engranajes.` },
          { id: 'directa', valor: p.na * p.rb / p.ra, m: false, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: 'Bien el sentido. Pero la rueda más chica da más vueltas: la relación es inversa.' },
          { id: 'igual', valor: p.na, m: false, error: 'RME28', motivo: 'iguala las vueltas',
            siFuera: 'Bien el sentido. Pero se iguala el largo de borde, no las vueltas.' },
          { id: 'directa-mismo', valor: p.na * p.rb / p.ra, m: true, error: 'RM5', motivo: 'se equivoca en las vueltas y en el sentido',
            siFuera: 'Ni las vueltas ni el sentido: la relación es inversa y el contacto invierte el giro.' },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: T(x.valor, x.m) }));
        return { tipo: 'lisas', p, enun: `Dos ruedas lisas se tocan y giran sin resbalar: A tiene ${p.ra} cm de radio y B, ${p.rb} cm. A da ${V(p.na)}. ¿Cuántas vueltas da B y en qué sentido?`,
          datos: [DR, DS2], fig: mec(p2(p.ra, p.rb, 'contacto'), { giros: { B: '?' }, rayos: ['A'] }), resp: T(n, false), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de B y su sentido.' },
            { tipo: 'datos', texto: `Radio por vueltas en A: ${p.ra} · ${p.na} = ${p.ra * p.na}.`, ecuacion: [rA, ' · ', nA, ` = ${p.ra * p.na}`] },
            { tipo: 'regla', texto: 'Sin resbalar, por el punto de contacto pasa el mismo largo de borde de las dos, como con una faja. Y al tocarse, giran al revés.' },
            { tipo: 'cuentas', texto: 'Divido entre el radio de B.', ecuacion: [nB, ` = ${p.ra * p.na} / ${p.rb} = `, F(num(n))] },
            { tipo: 'sentido', texto: 'En el contacto, los dos bordes van hacia el mismo lado: las ruedas giran en sentidos contrarios.' },
          ] };
      },
    },
    minuto: {
      gen: r => { const ra = r.elegir([10, 12, 15, 18, 20, 24, 25, 30]), v = r.elegir([12, 15, 20, 24, 30, 40, 60]), rb = r.elegir([4, 5, 6, 8, 10, 12, 15, 16, 20].filter(x => x !== ra)), m = r.ent(2, 5); return (ra * v) % rb === 0 ? { ra, v, rb, m } : null; },
      caso: p => {
        const pm = p.ra * p.v / p.rb, n = pm * p.m;
        const malas = [
          { id: 'uno', valor: pm, error: 'RMT-RUE-7', motivo: 'da solo las vueltas de un minuto',
            siFuera: `Bien las ${num(pm)} vueltas de B en un minuto. Pero piden las de ${p.m} minutos.` },
          { id: 'directa', valor: p.v * p.rb / p.ra * p.m, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: 'Bien que multiplicas por los minutos. Pero la polea más chica da más vueltas: la relación es inversa.' },
          { id: 'igual', valor: p.v * p.m, error: 'RME28', motivo: 'da las vueltas de A',
            siFuera: `Bien la cuenta ${p.v} · ${p.m} = ${p.v * p.m}. Pero esas son las vueltas de A; la faja iguala el borde, no las vueltas.` },
          { id: 'largo', valor: p.ra * p.v * p.m, error: 'RMT-RUE-4', motivo: 'no divide entre el radio de B',
            siFuera: 'Bien que multiplicas radio, vueltas y minutos. Pero falta dividir entre el radio de B.' },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'minuto', p, enun: `Un motor hace girar la polea A, de ${p.ra} cm de radio, a ${p.v} vueltas por minuto. Una faja la une con la polea B, de ${p.rb} cm de radio. ¿Cuántas vueltas da B en ${p.m} minutos?`,
          datos: [DR, DMIN], fig: mec(p2(p.ra, p.rb, 'abierta'), { giros: { B: 0 }, rayos: ['A'] }), resp: V(n), malas,
          pasos: [
            { tipo: 'pide', texto: `Piden las vueltas de B en ${p.m} minutos.` },
            { tipo: 'datos', texto: `En un minuto, radio por vueltas en A: ${p.ra} · ${p.v} = ${p.ra * p.v}.`, ecuacion: [rA, ' · ', nA, ` = ${p.ra * p.v}`] },
            { tipo: 'regla', texto: `La faja iguala el largo de borde: en un minuto B da ${p.ra * p.v} / ${p.rb} = ${num(pm)} vueltas.`, ecuacion: [nB, ` = ${num(pm)}`] },
            { tipo: 'cuentas', texto: `En ${p.m} minutos:`, ecuacion: [`${num(pm)} · ${p.m} = `, F(num(n))] },
            { tipo: 'sentido', texto: `B es ${p.rb < p.ra ? 'más chica: gira más rápido' : 'más grande: gira más lento'} que A. Cuadra.` },
          ] };
      },
    },
  };
  const TIPOS2 = ['vueltas', 'sentido', 'radio', 'largo', 'lisas', 'minuto'];
  usar('sentido', { ra: 10, na: 3, rb: 6, c: 'cruzada' });
  const faja = {
    id: 'faja',
    titulo: 'La faja lleva el mismo borde',
    pregunta: '¿Cuántas vueltas da una polea movida por una faja, y hacia dónde?',
    temas: ['Ruedas unidas por faja', 'Número de vueltas'],
    pieza: PZ,
    aprendizaje: 'La faja avanza lo mismo en las dos poleas: radio por vueltas es igual. La abierta conserva el sentido; la cruzada lo invierte.',
    actividad: 'Cambiar el radio de la polea B y la faja, y girar la polea A.',
    lee: {
      tarjetas: [
        { titulo: 'El motor y su faja', texto: 'Un motor hace girar la polea A. Una polea es una rueda con un canal en el borde. Por ese canal pasa una faja, una correa cerrada que abraza otra polea, B, y la hace girar sin resbalar.',
          pieza: PZ, dibujo: mec(p2(6, 3, 'abierta'), { objeto: 'motor', rayos: ['A'], giros: { A: 0, B: 0 } }) },
        { titulo: 'El borde avanza', texto: 'Cuando una polea da una vuelta, un punto de su borde recorre la circunferencia entera: 2π por el radio. Ese es el largo de borde de una vuelta. Una polea de 6 cm de radio avanza 12π cm por vuelta.' },
        { titulo: 'Abierta o cruzada', texto: 'La faja abierta rodea las dos poleas por fuera. La faja cruzada se cruza en forma de X entre las dos. Fíjate en cómo cambia el giro de B con cada una.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el radio de B, gira A y mira las dos marcas. Compara las vueltas de cada polea con el largo de faja que pasó.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El motor gira la polea A, de 6 cm de radio, y una faja la une con B. Cambia B y la faja; gira A.',
      mision: { texto: 'Logra que B dé 3 vueltas, girando al revés que A.',
        logrado: v => v.c === 'cruzada' && Math.abs(vb2(v) - 3) < 1e-9,
        bien: ['Listo: B dio 3 vueltas en sentido contrario. Mira cuánta faja pasó por cada polea.'] },
      voz: 'Mira el largo de faja que pasó.',
      leyenda: [
        { s: O('A'), t: 'polea del motor, de 6 cm de radio' },
        { s: Q('B'), t: 'polea movida por la faja' },
        { s: '●', t: 'marca: un punto del borde para contar vueltas' },
        { s: 'π', t: 'pi: unos 3,14' },
      ],
      controles: [
        { id: 'rb', etiqueta: 'Radio de B', min: 2, max: 12, paso: 1, inicio: 4, unidad: 'cm', decimales: 0, color: 'c-i' },
        { id: 'c', etiqueta: 'Faja', inicio: 'abierta', opciones: [{ valor: 'abierta', texto: 'Abierta' }, { valor: 'cruzada', texto: 'Cruzada' }] },
        { id: 't', etiqueta: 'Vueltas de A', min: 0, max: 2, paso: 0.25, inicio: 0, decimales: 2, color: 'c-o' },
      ],
      dibujo: v => enVentana('faja', figJ2b(v)),
      lectura: v => [`Pasaron ${PI(2 * RJ * v.t)} de faja; `, Q(`B: ${V(vb2(v))}`), v.t === 0 ? '' : v.c === 'cruzada' ? ', al revés' : ', igual que A'],
      minimo: 4,
    },
    predice: {
      pregunta: 'Otra máquina: la polea A, de 10 cm de radio, da 3 vueltas en sentido horario. Una faja cruzada la une con la polea B, de 6 cm de radio. ¿Qué hace B?',
      datos: ['A: 10 cm de radio; 3 vueltas en sentido horario.', 'B: 6 cm de radio.', 'La faja es cruzada.'],
      voz: 'Mira el largo de faja y cómo se cruza.',
      opciones: [
        { id: 'c', texto: '5 vueltas, en sentido antihorario', correcta: true },
        { id: 'mismo', texto: '5 vueltas, en sentido horario', error: 'RME26', siFuera: 'Bien las vueltas. Pero la faja cruzada pasa de arriba de A a abajo de B: B gira en sentido contrario a A.' },
        { id: 'directa', texto: '1,8 vueltas, en sentido antihorario', error: 'RM5', siFuera: 'Bien el sentido. Pero B es más chica: para llevar el mismo largo de faja tiene que dar más vueltas que A, no menos.' },
        { id: 'igual', texto: '3 vueltas, en sentido antihorario', error: 'RME28', siFuera: 'Bien el sentido. Pero la faja iguala el largo de borde, no las vueltas: con otro radio, B da otras vueltas.' },
      ],
      dibujo: mec(p2(10, 6, 'cruzada'), { giros: { B: '?' }, rayos: ['A'] }),
      revelar: mec(p2(10, 6, 'cruzada'), { t: 3, rayos: ['A'], pie: 'Pasaron 60π cm de faja' }),
      coincide: 'Coincide: la faja lleva 2π · 10 · 3 = 60π cm; B avanza 12π cm por vuelta: 5 vueltas, al revés.',
      noCoincide: 'Midamos el largo de faja que pasa por cada polea.',
    },
    mira: {
      haz: ['Lleva la faja al borde de B', 'Cuenta las vueltas de B', 'Sigue la faja cruzada'],
      pieza: PZ,
      datos: mec(p2(10, 6, 'cruzada'), { t: 3, rayos: ['A'], textos: [{ x: 5, y: 0.4, t: 'pasan 60π cm', desde: 1 }] }).datos,
      voz: 'Mide el borde, no las vueltas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En una vuelta, el borde de A avanza su circunferencia: 2π · 10 = 20π cm. En 3 vueltas, tres veces eso.', ecuacion: ['2π · 10 · 3 = 60π cm'] },
        { estado: { corte: 1 }, texto: 'La faja no resbala ni se estira: lleva esos 60π cm al borde de B.', ecuacion: [rA, ' · ', nA, ' = ', rB, ' · ', nB] },
        { estado: { corte: 1 }, texto: 'Cada vuelta de B avanza 2π · 6 = 12π cm. Para 60π cm necesita 5 vueltas.', ecuacion: [nB, ' = 10 · 3 / 6 = 5'] },
        { estado: { corte: 1 }, texto: 'La faja cruzada sale por arriba de A y entra por abajo a B: el borde de arriba de B va al revés. B gira en sentido antihorario.' },
      ],
    },
    regla: {
      texto: 'Con una faja que no resbala, las dos poleas avanzan el mismo largo de borde, 2π · r · n. El 2π está en los dos lados y se va: radio por vueltas es igual en las dos. La faja abierta conserva el sentido; la cruzada lo invierte. Dos ruedas lisas que se tocan cumplen lo mismo y giran al revés.',
      ecuacion: [{ llave: [rA, ' · ', nA], nota: 'borde que avanza A', color: 'c-o' }, ' = ', { llave: [rB, ' · ', nB], nota: 'el mismo en B', color: 'c-i' }],
      dibujo: mec(p2(10, 6, 'cruzada'), { t: 3, rayos: ['A'] }),
      condicion: 'la faja no resbala ni se estira; si patina, el borde de B avanza menos que el de A y da menos vueltas que las de la cuenta.',
      voz: 'Radio por vueltas, igual en las dos.',
    },
    resuelve: { pieza: PZ, generar(s) { return resuelveDe(casoAzar(T2, TIPOS2[s % 6], s, 'r')); } },
    // Ahora tú, por tipos (semilla % 6): vueltas · sentido · radio · largo · lisas · minuto.
    ahoraTu: { pieza: PZ, voz: 'Iguala radio por vueltas en las dos poleas.', generar(s) { return ahoraDe(casoAzar(T2, TIPOS2[s % 6], s, 'a')); } },
  };
  faja.ejemplos = [
    armar(1, 'La polea chica', ej(T2, 'vueltas', { ra: 8, na: 3, rb: 4 })),
    armar(1, 'La polea grande', ej(T2, 'vueltas', { ra: 5, na: 4, rb: 10 })),
    armar(1, 'El largo de la faja', ej(T2, 'largo', { ra: 5, na: 2 })),
    armar(1, 'Faja cruzada', ej(T2, 'sentido', { ra: 6, na: 2, rb: 3, c: 'cruzada' })),
    armar(1, 'Faja abierta', ej(T2, 'sentido', { ra: 9, na: 2, rb: 6, c: 'abierta' })),
    armar(2, 'El radio de B', ej(T2, 'radio', { ra: 12, na: 5, nb: 15 })),
    armar(2, 'B da más vueltas', ej(T2, 'radio', { ra: 15, na: 4, nb: 6 })),
    armar(2, 'Ruedas que se tocan', ej(T2, 'lisas', { ra: 9, na: 4, rb: 6 })),
    armar(2, 'Un motor por minuto', ej(T2, 'minuto', { ra: 20, v: 30, rb: 8, m: 2 })),
    armar(2, 'Diez vueltas de faja', ej(T2, 'largo', { ra: 3, na: 10 })),
    armar(3, 'El molino de tres minutos', ej(T2, 'minuto', { ra: 25, v: 24, rb: 15, m: 3 }), 'A'),
    armar(3, 'Cruzada y rápida', ej(T2, 'sentido', { ra: 10, na: 5, rb: 5, c: 'cruzada' }), 'B'),
    armar(3, 'Un radio con decimales', ej(T2, 'radio', { ra: 18, na: 10, nb: 24 }), 'C'),
    armar(3, 'Dos ruedas lisas que se tocan', ej(T2, 'lisas', { ra: 15, na: 8, rb: 12 }), 'D'),
    armar(3, 'Faja abierta y lenta', ej(T2, 'sentido', { ra: 4, na: 15, rb: 10, c: 'abierta' }), 'E'),
  ];

  // ====================================================================================================================
  // ---------- Idea 3: en un mismo eje ----------
  // Objeto: la polea A del motor, una faja y una polea doble (B y C pegadas en un eje). Cambia: el radio de C y lo que gira
  // A. · Permanece: A de 6 cm y B de 3 cm. · Progresa: las vueltas de B y de C y lo que avanza cada borde. · Se reserva:
  // la bicicleta (Predice). · Debe verse: B y C giran juntas; sus bordes avanzan distinto.
  const sistema3 = rc => ({ ruedas: [{ id: 'A', r: 6 }, { id: 'B', r: 3 }, { id: 'C', r: rc }], uniones: [['A', 'B', 'abierta'], ['B', 'C', 'eje']] });
  // Lee y Juega con el mismo dibujo y la misma C de partida (2 cm, por dentro de B): el lector en frío vio que C cambiaba
  // de tamaño y de lugar entre los dos momentos. La faja va por encima de las ruedas (pieza), así se ve que abraza a B.
  const OPC3 = { separarEje: false, escala: 1, Q: 0.28, gap: 1.6, x0: 2.2, cy: 3.1, alto: 6.9, rayos: ['A'], manivela: 'A', objeto: 'manivela', marcaEn: { C: 180 } };
  const figJ3 = v => mec(sistema3(v.rc), Object.assign({ t: v.t, rot: { C: `C: ${num(v.rc)} cm` } }, OPC3));
  const T3 = {
    eje: {
      // El dato es lo que avanzó el borde de B (lector en frío, 23 dic: con «B da n vueltas», la regla del eje en Datos
      // ya era la respuesta). Primero se sacan las vueltas de B; el eje se las pasa a C.
      gen: r => ({ rc: r.ent(2, 12), rb: r.ent(2, 12), n: r.ent(2, 12) }),
      caso: p => {
        if (p.rc === p.rb) return null;
        const L = 2 * p.rb * p.n;
        const malas = [
          { id: 'borde', valor: p.n * p.rb / p.rc, error: 'RME27', motivo: 'iguala el borde, como si hubiera una faja',
            siFuera: 'Bien que partes del borde de B. Pero no hay faja ni contacto: las dos ruedas están pegadas al mismo eje y comparten las vueltas, no el borde.' },
          { id: 'directa', valor: p.n * p.rc / p.rb, error: 'RM5', motivo: 'multiplica las vueltas de B por la razón de los radios',
            siFuera: `Bien las ${V(p.n)} de B. Pero en un mismo eje el tamaño no cambia las vueltas: giran juntas.` },
          { id: 'sin2', valor: 2 * p.n, error: 'RMT-RUE-3', motivo: 'divide entre πr en vez de 2πr',
            siFuera: 'Bien que divides el avance entre lo de una vuelta. Pero una vuelta avanza 2π · r, no π · r.' },
          { id: 'copia', valor: L, error: 'RMT-RUE-4', motivo: 'copia el número del avance',
            siFuera: 'Bien que partes del avance de B. Pero falta dividirlo entre lo que avanza una vuelta de B.' },
        ].filter(x => exacto(x.valor) && x.valor > 0 && x.valor !== p.n).map(x => Object.assign(x, { texto: V(x.valor) }));
        const m = { ruedas: [{ id: 'B', r: p.rb }, { id: 'C', r: p.rc }], uniones: [['B', 'C', 'eje']] };
        return { tipo: 'eje', p, enun: `Dos poleas están pegadas al mismo eje: B, de ${p.rb} cm de radio, y C, de ${p.rc} cm. El borde de B avanza ${PI(L)}. ¿Cuántas vueltas da C?`,
          datos: [DL, DEJE], fig: mec(m, { giros: { C: 0 }, col: { B: 'i', C: undefined }, en: { C: null } }), resp: V(p.n), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de C.' },
            { tipo: 'datos', texto: `Cada vuelta de B avanza 2π · ${p.rb} = ${2 * p.rb}π cm. En ${PI(L)}, B da ${L}π / ${2 * p.rb}π = ${p.n} vueltas.`, ecuacion: [nB, ` = ${L}π / ${2 * p.rb}π = ${p.n}`] },
            { tipo: 'regla', texto: 'Lo que está pegado a un mismo eje gira junto: cuando el eje da una vuelta, cada rueda pegada da una vuelta, sea grande o chica.' },
            { tipo: 'cuentas', texto: `C da las mismas ${V(p.n)} que B.`, ecuacion: [L_('n', 'C'), ' = ', nB, ' = ', F(num(p.n))] },
            { tipo: 'sentido', texto: `C es ${p.rc > p.rb ? 'más grande' : 'más chica'}, así que su borde avanza ${p.rc > p.rb ? 'más' : 'menos'} que el de B; pero las vueltas son las mismas.` },
          ] };
      },
    },
    borde: {
      gen: r => { const ra = r.ent(2, 12), k = r.ent(2, 4), rb = r.ent(2, 8), rc = r.ent(2, 12); const na = r.ent(1, 6) * k; return rc !== rb && (ra * na) % rb === 0 ? { ra, na, rb, rc } : null; },
      caso: p => {
        const n = p.ra * p.na / p.rb, k = 2 * p.rc * n;
        const malas = [
          { id: 'a', valor: 2 * p.ra * p.na, error: 'RME27', motivo: 'toma el borde de A, como si C fuera por la faja',
            siFuera: `Bien el largo de borde de A, ${PI(2 * p.ra * p.na)}. Pero C no va por la faja: comparte vueltas con B, no borde.` },
          { id: 'na', valor: 2 * p.rc * p.na, error: 'RMT-RUE-2', motivo: 'da a C las vueltas de A',
            siFuera: `Bien el largo de una vuelta de C, 2π · ${p.rc}. Pero C no da las vueltas de A, sino las de B: ${num(n)}.` },
          { id: 'sin2', valor: p.rc * n, error: 'RMT-RUE-3', motivo: 'usa πr por vuelta',
            siFuera: 'Bien las vueltas de C. Pero una vuelta avanza 2π · r, no π · r.' },
          { id: 'diam', valor: 4 * p.rc * n, error: 'RMT-RUE-3', motivo: 'usa el diámetro donde va el radio',
            siFuera: 'Bien las vueltas de C. Pero en 2π · r va el radio: con el diámetro, el largo sale el doble.' },
        ].filter(x => x.valor !== k && exacto(x.valor)).map(x => Object.assign(x, { texto: PI(x.valor) }));
        return { tipo: 'borde', p, enun: `Una faja une la polea A, de ${p.ra} cm de radio, con la polea B, de ${p.rb} cm. C, de ${p.rc} cm, va en el eje de B. A da ${V(p.na)}. ¿Cuánto avanza el borde de C?`,
          datos: [DR, DEJE, DL], fig: mec({ ruedas: [{ id: 'A', r: p.ra }, { id: 'B', r: p.rb }, { id: 'C', r: p.rc }], uniones: [['A', 'B', 'abierta'], ['B', 'C', 'eje']] }, { giros: { B: 0, C: 0 }, rayos: ['A'] }), resp: PI(k), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden el largo que avanza el borde de C.' },
            { tipo: 'datos', texto: `Por la faja, A y B comparten el borde: radio por vueltas da ${p.ra} · ${p.na} = ${p.ra * p.na} en las dos, así que B, de ${p.rb} cm, da ${p.ra * p.na} / ${p.rb} = ${num(n)} vueltas.`, ecuacion: [nB, ` = ${p.ra * p.na} / ${p.rb} = ${num(n)}`] },
            { tipo: 'regla', texto: 'C está en el mismo eje que B: da sus mismas vueltas. Su borde avanza 2π · r por cada una.' },
            { tipo: 'cuentas', texto: `C da ${V(n)} de 2π · ${p.rc} cm.`, ecuacion: [`L = 2π · ${p.rc} · ${num(n)} = `, F(PI(k))] },
            { tipo: 'sentido', texto: `Por la faja pasó el borde de A y de B; por el eje pasaron las vueltas, de B a C.` },
          ] };
      },
    },
    bici: {
      gen: r => { const zp = r.elegir([36, 38, 40, 42, 44, 46, 48, 52]), zq = r.elegir([11, 12, 13, 14, 16, 18, 19, 21, 22, 24, 26]), p = r.ent(1, 12); return (zp * p) % zq === 0 && zp !== zq ? { zp, zq, p } : null; },
      caso: p => {
        const n = p.zp * p.p / p.zq;
        const malas = [
          { id: 'plato', valor: p.p, error: 'RMT-RUE-2', motivo: 'da a la rueda las vueltas del plato',
            siFuera: 'Bien que partes de las pedaladas. Pero la rueda no está en el eje del plato: va en el eje del piñón.' },
          { id: 'directa', valor: p.p * p.zq / p.zp, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: 'Bien que usas los dientes. Pero el piñón tiene menos dientes que el plato: da más vueltas, no menos.' },
          { id: 'dientes', valor: p.zp * p.p, error: 'RMT-RUE-4', motivo: 'se queda en los dientes que pasan',
            siFuera: `Bien la cuenta ${p.zp} · ${p.p} = ${p.zp * p.p}: son los dientes que pasan por la cadena. Falta dividir entre los dientes del piñón.` },
          { id: 'por', valor: p.zp / p.zq, error: 'RMT-RUE-7', motivo: 'da las vueltas de una sola pedalada',
            siFuera: `Bien las vueltas por pedalada. Pero son ${p.p} pedaladas.` },
        ].filter(x => exacto(x.valor) && x.valor > 0 && Math.abs(x.valor - n) > 1e-9).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'bici', p, enun: `En una bicicleta, el plato tiene ${p.zp} dientes y el piñón, ${p.zq}. Una cadena los une. El piñón está en el eje de la rueda de atrás. Si el plato da ${V(p.p)}, ¿cuántas vueltas da la rueda de atrás?`,
          datos: [DCAD, DEJE], fig: bici(p.zp, p.zq), resp: V(n), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de la rueda de atrás.' },
            { tipo: 'datos', texto: `Por la cadena pasan ${p.zp} · ${p.p} = ${p.zp * p.p} dientes del plato, y los mismos del piñón.` },
            { tipo: 'regla', texto: 'Cadena: dientes por vueltas igual en plato y piñón. Eje: el piñón y la rueda dan las mismas vueltas.' },
            { tipo: 'cuentas', texto: `El piñón da ${p.zp * p.p} / ${p.zq} vueltas, y la rueda, las mismas.`, ecuacion: [`${p.zp * p.p} / ${p.zq} = `, F(num(n))] },
            { tipo: 'sentido', texto: `La rueda es mucho más grande que el piñón, pero da sus mismas ${num(n)} vueltas: van en un mismo eje.` },
          ] };
      },
    },
    avance: {
      gen: r => { const zp = r.elegir([36, 40, 42, 44, 48]), zq = r.elegir([12, 14, 16, 18, 22, 24]), p = r.ent(1, 10), R = r.elegir([25, 30, 33, 35]); return (zp * p) % zq === 0 ? { zp, zq, p, R } : null; },
      caso: p => {
        const n = p.zp * p.p / p.zq, k = 2 * p.R * n;
        const malas = [
          { id: 'plato', valor: 2 * p.R * p.p, error: 'RMT-RUE-2', motivo: 'da a la rueda las vueltas del plato',
            siFuera: 'Bien el largo de una vuelta de la rueda. Pero la rueda da las vueltas del piñón, no las del plato.' },
          { id: 'sin2', valor: p.R * n, error: 'RMT-RUE-3', motivo: 'usa πr por vuelta',
            siFuera: 'Bien las vueltas de la rueda. Pero cada vuelta avanza 2π · r, no π · r.' },
          { id: 'directa', valor: 2 * p.R * p.p * p.zq / p.zp, error: 'RM5', motivo: 'toma la relación de la cadena como directa',
            siFuera: 'Bien que la rueda gira con el piñón. Pero el piñón, con menos dientes, da más vueltas que el plato.' },
          { id: 'diam', valor: 4 * p.R * n, error: 'RMT-RUE-3', motivo: 'usa el diámetro donde va el radio',
            siFuera: 'Bien el camino. Pero usaste el diámetro en 2π · r: el radio ya es la mitad.' },
        ].filter(x => exacto(x.valor) && x.valor !== k).map(x => Object.assign(x, { texto: PI(x.valor) }));
        return { tipo: 'avance', p, enun: `Una bicicleta tiene un plato de ${p.zp} dientes, un piñón de ${p.zq} y ruedas de ${p.R} cm de radio. El piñón va en el eje de la rueda de atrás. ¿Cuánto avanza la bicicleta en ${p.p === 1 ? 'una pedalada' : `${p.p} pedaladas`}?`,
          datos: [DCAD, DEJE, DRUEDA, 'Una pedalada es una vuelta del plato.'], fig: bici(p.zp, p.zq, p.R), resp: PI(k), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden lo que avanza la bicicleta: lo que avanza la rueda de atrás en el suelo.' },
            { tipo: 'datos', texto: `Por la cadena: el piñón da ${p.zp} · ${p.p} / ${p.zq} = ${num(n)} vueltas.`, ecuacion: [`${p.zp * p.p} / ${p.zq} = ${num(n)}`] },
            { tipo: 'regla', texto: 'La rueda de atrás va en el eje del piñón: da sus mismas vueltas. Sin resbalar, avanza 2π · r por vuelta.' },
            { tipo: 'cuentas', texto: `${V(n)} de una rueda de ${p.R} cm de radio:`, ecuacion: [`L = 2π · ${p.R} · ${num(n)} = `, F(PI(k))] },
            { tipo: 'sentido', texto: `Son unos ${num(Math.round(k * Math.PI) / 100)} m: la cadena multiplica las vueltas y la rueda grande las convierte en avance.` },
          ] };
      },
    },
    rueda: {
      gen: r => ({ R: r.elegir([15, 20, 25, 30, 35, 40, 45, 50]), n: r.ent(2, 20) }),
      caso: p => {
        const k = 2 * p.R * p.n;
        const malas = [
          { id: 'inv', valor: p.n / p.R, error: 'RMT-RUE-9', motivo: 'divide en vez de multiplicar', u: 'v' },
          { id: 'sin2', valor: p.R * p.n, error: 'RMT-RUE-3', motivo: 'usa πr por vuelta' },
          { id: 'area', valor: p.R * p.R * p.n, error: 'RMT-RUE-3', motivo: 'usa πr², el área' },
          { id: 'una', valor: 2 * p.R, error: 'RMT-RUE-7', motivo: 'da el avance de una sola vuelta' },
        ].filter(x => !x.u && x.valor !== k).map(x => Object.assign(x, { texto: PI(x.valor), siFuera: { sin2: 'Bien que multiplicas por las vueltas. Pero cada vuelta avanza la circunferencia entera, 2π · r.', area: 'Bien que usas el radio. Pero π · r² es el área; en el suelo se apoya el borde, que mide 2π · r.', una: `Bien el avance de una vuelta. Pero la rueda da ${p.n}.` }[x.id] }));
        return { tipo: 'rueda', p, enun: `Una rueda de ${p.R} cm de radio rueda sin resbalar por el piso y da ${V(p.n)}. ¿Cuánto avanza?`,
          datos: [DRUEDA], fig: ruedaSuelo(p.R), resp: PI(k), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden lo que avanza la rueda por el piso.' },
            { tipo: 'datos', texto: `En una vuelta, todo el borde se apoya una vez en el piso: avanza 2π · ${p.R} = ${2 * p.R}π cm.` },
            { tipo: 'regla', texto: 'Sin resbalar, la rueda avanza en el piso lo mismo que su borde: L = 2π · r · n.' },
            { tipo: 'cuentas', texto: `${V(p.n)}:`, ecuacion: [`L = ${2 * p.R}π · ${p.n} = `, F(PI(k))] },
            { tipo: 'sentido', texto: `Son unos ${num(Math.round(k * Math.PI) / 100)} m. Cuadra con ${p.n} vueltas de una rueda de bicicleta.` },
          ] };
      },
    },
    cuantas: {
      gen: r => ({ R: r.elegir([15, 20, 25, 30, 35, 40]), n: r.ent(2, 30) }),
      caso: p => {
        const k = 2 * p.R * p.n;
        const malas = [
          { id: 'sin2', valor: k / p.R, error: 'RMT-RUE-3', motivo: 'divide entre πr en vez de 2πr',
            siFuera: 'Bien que divides el avance entre lo de una vuelta. Pero una vuelta avanza 2π · r, no π · r.' },
          { id: 'medio', valor: p.n / 2, error: 'RMT-RUE-3', motivo: 'usa el diámetro donde va el radio',
            siFuera: 'Bien el camino. Pero usaste el diámetro en 2π · r: así cada vuelta te sale el doble.' },
          { id: 'mult', valor: k * p.R, error: 'RMT-RUE-9', motivo: 'multiplica en vez de dividir',
            siFuera: 'Bien que usas el avance y el radio. Pero las vueltas salen de dividir el avance entre lo de una vuelta.' },
          { id: 'sinpi', valor: k, error: 'RMT-RUE-4', motivo: 'copia el número del avance',
            siFuera: 'Bien que partes del avance. Pero falta dividir entre lo que avanza una vuelta.' },
        ].filter(x => exacto(x.valor) && x.valor > 0 && x.valor !== p.n).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'cuantas', p, enun: `Una rueda de ${p.R} cm de radio avanzó ${PI(k)} rodando sin resbalar. ¿Cuántas vueltas dio?`,
          datos: [DRUEDA], fig: ruedaSuelo(p.R), resp: V(p.n), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de la rueda.' },
            { tipo: 'datos', texto: `Cada vuelta avanza 2π · ${p.R} = ${2 * p.R}π cm.` },
            { tipo: 'regla', texto: 'Avance = largo de una vuelta por vueltas. Para hallar las vueltas, se divide el avance entre lo de una vuelta.' },
            { tipo: 'cuentas', texto: 'Divido; π se va con π.', ecuacion: [`n = ${k}π / ${2 * p.R}π = `, F(num(p.n))] },
            { tipo: 'sentido', texto: `Comprobación: ${p.n} · ${2 * p.R}π = ${k}π cm. Cuadra.` },
          ] };
      },
    },
  };
  // La bicicleta: plato con pedal, cadena, piñón y rueda de atrás en un mismo eje, cuadro y rueda de adelante.
  function bici(zp, zq, R) {
    const M = 0.022, rp = zp * M, rq = zq * M, RR = 1.75, xr = 2.4, xp = 5.2, xf = 8.0, y = 3.1;
    const ruedas = [
      { id: 'R', x: xr, y, r: RR, rayos: true, rotulo: R ? `rueda: ${R} cm` : 'rueda', en: [xr, y + RR + 0.6] },
      { id: 'D', x: xf, y, r: RR, rayos: true },
      { id: 'P', x: xp, y, r: rp, dientes: zp, color: 'o', fase: 0, rotulo: `plato: ${zp} dientes`, en: [xf, y + RR + 0.6], manivela: true },
      { id: 'Q', x: xr, y, r: rq, dientes: zq, color: 'i', fase: 0, rotulo: `piñón: ${zq} dientes`, en: [0.2, 0.35], ancla: 'start' },
    ];
    const barras = [{ de: [xr, y], a: [xp, y] }, { de: [xp, y], a: [4.4, 0.95] }, { de: [xr, y], a: [4.4, 0.95] }, { de: [4.4, 0.95], a: [7.2, 0.95] }, { de: [xp, y], a: [7.2, 0.95] }, { de: [7.2, 0.95], a: [xf, y] }];
    return { pieza: PZ, estado: {}, datos: { ancho: 10, alto: 6.2, objeto: 'bici', ruedas, fajas: [{ de: 'P', a: 'Q', cadena: true }], barras, suelo: y + RR + 0.05 } };
  }
  function ruedaSuelo(R) {
    return { pieza: PZ, estado: {}, datos: { ancho: 10, alto: 4.6, objeto: 'rueda', suelo: 3.9, ruedas: [{ id: 'R', x: 3, y: 2.2, r: 1.65, rayos: true, marca: 180, giro: 1, rotulo: `radio: ${R} cm`, en: [6.9, 2.2] }] } };
  }
  const TIPOS3 = ['eje', 'borde', 'bici', 'avance', 'rueda', 'cuantas'];
  // La Predice: plato de 44 y piñón de 11 (segunda auditoría, 24 dic). Antes era 48 y 16, la bicicleta de la mesa 3D «El
  // taller de ruedas», cuya lectura dice «Plato: 1 v → Rueda: 3 v»: la respuesta estaba en el laboratorio.
  usar('bici', { zp: 44, zq: 11, p: 1 });
  const vb3 = v => 6 * v.t / 3;
  const mismoEje = {
    id: 'mismo-eje',
    titulo: 'En un mismo eje, mismas vueltas',
    pregunta: '¿Qué comparten dos ruedas pegadas al mismo eje?',
    temas: ['Ruedas en un mismo eje', 'Número de vueltas'],
    pieza: PZ,
    aprendizaje: 'Las ruedas pegadas a un mismo eje dan las mismas vueltas, sea cual sea su tamaño; su borde avanza 2π · r por vuelta.',
    actividad: 'Girar la manivela y cambiar el radio de la polea C, pegada a la polea B.',
    lee: {
      tarjetas: [
        { titulo: 'Una polea doble', texto: 'Una polea doble son dos poleas de distinto tamaño pegadas a la misma barra, su eje. Aquí la manivela gira la polea A, una faja mueve la polea B, y la polea C está pegada al eje de B.',
          pieza: PZ, dibujo: mec(sistema3(2), Object.assign({ giros: { A: 0, B: 0, C: 0 } }, OPC3)) },
        { titulo: 'Dos maneras de unir', texto: 'Hasta ahora, las ruedas se unían por el borde: por contacto o por una faja. Un eje las une de otra manera: por el centro.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira A y cambia el tamaño de C. Mira las marcas de B y de C, y compara cuánto avanza el borde de cada una.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La manivela gira A, de 6 cm. Una faja mueve B, de 3 cm. La polea C va pegada al eje de B.',
      mision: { texto: 'Haz que el borde de C avance exactamente 20π cm.',
        logrado: v => Math.abs(2 * v.rc * vb3(v) - 20) < 1e-9,
        bien: ['Listo: el borde de C avanzó 20π cm. Compara las vueltas de B y de C.'] },
      voz: 'Compara las marcas de B y de C.',
      leyenda: [
        { s: O('A'), t: 'polea con manivela, de 6 cm de radio' },
        { s: Q('B'), t: 'polea de 3 cm, movida por la faja' },
        { s: 'C', t: 'polea pegada al eje de B' },
        { s: '●', t: 'marca: un punto del borde para contar vueltas' },
      ],
      controles: [
        { id: 'rc', etiqueta: 'Radio de C', min: 2, max: 6, paso: 1, inicio: 2, unidad: 'cm', decimales: 0 },
        { id: 't', etiqueta: 'Vueltas de A', min: 0, max: 2, paso: 0.25, inicio: 0, decimales: 2, color: 'c-o' },
      ],
      dibujo: v => enVentana('mismo-eje', figJ3(v)),
      lectura: v => [Q(`B: ${V(vb3(v))}`), `; C: ${V(vb3(v))}; borde de C: ${PI(2 * v.rc * vb3(v))}`],
      minimo: 4,
    },
    predice: {
      pregunta: 'En una bicicleta, el plato de 44 dientes mueve con la cadena al piñón de 11 dientes, que va en el eje de la rueda de atrás. Con una pedalada, ¿cuántas vueltas da la rueda de atrás?',
      datos: ['Plato: 44 dientes; una pedalada es una vuelta del plato.', 'Piñón: 11 dientes.', 'Rueda de atrás: 33 cm de radio, en el eje del piñón.'],
      voz: 'Primero la cadena; después, el eje.',
      opciones: [
        { id: 'plato', texto: '1 vuelta', error: 'RMT-RUE-2', siFuera: 'Bien que miras la pedalada. Pero la rueda no está en el eje del plato: va en el eje del piñón, que gira más rápido.' },
        { id: 'c', texto: '4 vueltas', correcta: true },
        { id: 'directa', texto: 'Un cuarto de vuelta', error: 'RM5', siFuera: 'Bien que comparas dientes. Pero el piñón tiene menos dientes que el plato: da más vueltas, no menos.' },
        { id: 'dientes', texto: '44 vueltas', error: 'RMT-RUE-4', siFuera: 'Bien que cuentas los 44 dientes del plato que pasan por la cadena. Pero son dientes, no vueltas: cada 11 dientes que recibe, el piñón da una vuelta.' },
      ],
      dibujo: bici(44, 11),
      revelar: Object.assign(bici(44, 11), {}),
      coincide: 'Coincide: por la cadena pasan 44 dientes, así que el piñón da 44 / 11 = 4 vueltas; la rueda, en su eje, también da 4.',
      noCoincide: 'Sigamos el giro: primero por la cadena, después por el eje.',
    },
    mira: {
      haz: ['Lleva la cadena al piñón', 'Gira la rueda con su piñón', 'Mide lo que avanza la bici'],
      pieza: PZ,
      datos: bici(44, 11).datos,
      voz: 'Mira cada paso: cadena o eje.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Una pedalada es una vuelta del plato: pasan sus 44 dientes por la cadena.', ecuacion: ['44 · 1 = 44'] },
        { estado: { corte: 0 }, texto: 'La cadena lleva esos 44 dientes al piñón, que tiene 11: el piñón da 4 vueltas.', ecuacion: ['44 / 11 = 4'] },
        { estado: { corte: 0 }, texto: 'El piñón está pegado al eje de la rueda de atrás: giran juntos. La rueda da las mismas 4 vueltas, aunque sea mucho más grande.', ecuacion: ['vueltas del piñón = vueltas de la rueda = 4'] },
        { estado: { corte: 0 }, texto: 'Lo que cambia con el tamaño es el avance: cada vuelta de la rueda de 33 cm avanza 2π · 33 = 66π cm.', ecuacion: ['4 · 66π = 264π cm'] },
      ],
    },
    regla: {
      texto: 'Las ruedas pegadas a un mismo eje giran juntas: dan las mismas vueltas y en el mismo sentido, sea cual sea su tamaño. Lo que cambia con el tamaño es el avance del borde: una circunferencia por vuelta, más larga en la rueda grande. Una rueda que rueda sin resbalar avanza en el suelo lo mismo que su borde.',
      ecuacion: [{ llave: ['n igual'], nota: 'pegadas al mismo eje' }, '   ', { llave: ['L = 2π · r · n'], nota: 'avance del borde' }],
      dibujo: bici(44, 11),
      condicion: 'las ruedas están pegadas al eje y giran con él; si una gira suelta sobre su eje, como la rueda de adelante de la bicicleta, no comparte las vueltas.',
      voz: 'En el eje se comparten vueltas.',
    },
    resuelve: { pieza: PZ, generar(s) { return resuelveDe(casoAzar(T3, TIPOS3[s % 6], s, 'r')); } },
    // Ahora tú, por tipos (semilla % 6): eje · borde · bici · avance · rueda · cuantas.
    ahoraTu: { pieza: PZ, voz: 'Mira cómo se unen: borde o eje.', generar(s) { return ahoraDe(casoAzar(T3, TIPOS3[s % 6], s, 'a')); } },
  };
  mismoEje.ejemplos = [
    armar(1, 'Dos poleas pegadas', ej(T3, 'eje', { rb: 3, rc: 8, n: 5 })),
    armar(1, 'Una rueda que rueda', ej(T3, 'rueda', { R: 30, n: 4 })),
    armar(1, 'La polea chica en el eje', ej(T3, 'eje', { rb: 10, rc: 4, n: 7 })),
    armar(1, 'Una pedalada', ej(T3, 'bici', { zp: 42, zq: 14, p: 1 })),
    armar(1, 'Cuántas vueltas', ej(T3, 'cuantas', { R: 25, n: 3 })),
    armar(2, 'Cinco pedaladas', ej(T3, 'bici', { zp: 48, zq: 16, p: 5 })),
    armar(2, 'Faja y eje', ej(T3, 'borde', { ra: 6, na: 4, rb: 3, rc: 5 })),
    armar(2, 'Dos pedaladas de avance', ej(T3, 'avance', { zp: 44, zq: 22, p: 2, R: 30 })),
    armar(2, 'Un tramo largo', ej(T3, 'cuantas', { R: 35, n: 10 })),
    armar(2, 'La polea de la obra', ej(T3, 'borde', { ra: 9, na: 2, rb: 3, rc: 4 })),
    armar(3, 'Diez pedaladas', ej(T3, 'avance', { zp: 48, zq: 12, p: 10, R: 33 }), 'B'),
    armar(3, 'Tres poleas', ej(T3, 'borde', { ra: 10, na: 8, rb: 4, rc: 3 }), 'D'),
    armar(3, 'Nueve pedaladas', ej(T3, 'bici', { zp: 48, zq: 24, p: 9 }), 'A'),
    armar(3, 'La polea chica arrastra', ej(T3, 'borde', { ra: 9, na: 4, rb: 6, rc: 10 }), 'C'),
    armar(3, 'Plato grande, piñón chico', ej(T3, 'bici', { zp: 52, zq: 13, p: 7 }), 'E'),
  ];

  // ====================================================================================================================
  // ---------- Idea 4: seguir la cadena ----------
  // Objeto: cuatro poleas con manivela. Cambia: cómo se une A con B y cómo se une B con C. · Permanece: los radios 6, 2,
  // 5 y 3 cm y el contacto de C con D. · Progresa: las vueltas y el sentido de D. · Se reserva: tres engranajes en fila con
  // uno chico al medio (Predice). · Debe verse: cada unión se lee por separado; el eje multiplica, el contacto no.
  const RJ4 = { A: 6, B: 2, C: 5, D: 3 };
  const sistema4 = v => ({ ruedas: ['A', 'B', 'C', 'D'].map(id => ({ id, r: RJ4[id] })), uniones: [['A', 'B', v.u1], ['B', 'C', v.u2], ['C', 'D', 'contacto']] });
  // A va con B solo por faja (lector en frío, 23 dic): si A tocara a B y B fuera en el eje de C, A se metería dentro de C.
  // Rótulos en dos filas, cada uno bajo su rueda (con B en el eje de C, el de D va a su derecha): «D: 3 cm» quedaba bajo
  // C y B.
  const figJ4 = v => mec(sistema4(v), { separarEje: false, t: v.t, escala: 1, Q: 0.25, gap: 1.1, x0: 1.85, cy: 2.6, alto: 5.8, manivela: 'A', objeto: 'manivela',
    filaRot: v.u2 === 'eje' ? { A: 0, B: 1, C: 0, D: 'der' } : { A: 0, B: 1, C: 0, D: 1 } });
  const fin4 = v => resolver(sistema4(v), v.t).D;
  const UNION = { contacto: 'se tocan', abierta: 'faja abierta', cruzada: 'faja cruzada', eje: 'mismo eje', cadena: 'cadena' };
  const T4 = {
    fila: {
      gen: r => { const za = r.elegir([12, 16, 18, 20, 24, 30, 36, 40]), zb = r.elegir([8, 10, 12, 15, 20, 24, 40, 50, 60]), zc = r.elegir([8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 48]), na = r.ent(1, 8), sa = r.elegir([1, -1]);
        return zb !== za && zc !== za && zc !== zb && (za * na) % zc === 0 && (za * na) % zb === 0 ? { za, zb, zc, na, sa } : null; },
      caso: p => {
        const n = p.za * p.na / p.zc, nb = p.za * p.na / p.zb, T = (x, s) => `${V(x)}, en sentido ${SENT[s]}`;
        const malas = [
          { id: 'medio', valor: nb, s: -p.sa, error: 'RMT-RUE-2', motivo: 'da las vueltas y el sentido del engranaje del medio',
            siFuera: `Bien que sigues el giro. Pero ${V(nb)} es lo que da B; falta pasar de B a C por el segundo contacto.` },
          { id: 'sent', valor: n, s: -p.sa, error: 'RMT-RUE-5', motivo: 'invierte el sentido una sola vez',
            siFuera: `Bien las ${V(n)}. Pero hay dos contactos, y cada uno invierte el giro: C vuelve a girar como A.` },
          { id: 'directa', valor: p.na * p.zc / p.za, s: p.sa, error: 'RM5', motivo: 'toma la relación como directa',
            siFuera: 'Bien el sentido. Pero dientes y vueltas van al revés: el engranaje con más dientes da menos vueltas.' },
          { id: 'medio-cuenta', valor: p.na * p.zb / p.zc, s: p.sa, error: 'RMT-RUE-6', motivo: 'usa los dientes de B como si fueran los de A',
            siFuera: 'Bien el sentido. Pero los dientes que pasan son los de A por sus vueltas; los de B no se multiplican por las vueltas de A.' },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: T(x.valor, x.s) }));
        const m = { ruedas: [{ id: 'A', z: p.za }, { id: 'B', z: p.zb }, { id: 'C', z: p.zc }], uniones: [['A', 'B', 'contacto'], ['B', 'C', 'contacto']] };
        return { tipo: 'fila', p, enun: `Tres engranajes en fila: A, de ${p.za} dientes, toca a B, de ${p.zb}, y B toca a C, de ${p.zc}. A da ${V(p.na)} en sentido ${SENT[p.sa]}. ¿Cuántas vueltas da C y en qué sentido?`,
          datos: [DZ, DS1], fig: mec(m, { s0: p.sa, giros: { B: 0, C: '?' } }), resp: T(n, p.sa), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de C y su sentido.' },
            { tipo: 'datos', texto: `Por el primer contacto pasan ${p.za} · ${p.na} = ${p.za * p.na} dientes. B los pasa todos al segundo contacto.`, ecuacion: [zA, ' · ', nA, ` = ${p.za * p.na}`] },
            { tipo: 'regla', texto: 'En cada contacto pasan los mismos dientes, así que por los dos pasan los de A. Cada contacto invierte el sentido.' },
            { tipo: 'cuentas', texto: `C recibe ${p.za * p.na} dientes con ${p.zc} por vuelta; con dos contactos, gira como A.`, ecuacion: [L_('n', 'C'), ` = ${p.za * p.na} / ${p.zc} = `, F(num(n))] },
            { tipo: 'sentido', texto: `El engranaje del medio cambia sus propias vueltas, no las de C: C da ${num(n)} con cualquier B.` },
          ] };
      },
    },
    compuesto: {
      gen: r => { const za = r.elegir([20, 24, 30, 36, 40, 48]), zb = r.elegir([10, 12, 15, 16, 20]), zc = r.elegir([18, 20, 24, 30, 36, 40]), zd = r.elegir([9, 10, 12, 15, 20, 24, 30]), na = r.ent(1, 6);
        const nb = za * na / zb, nd = nb * zc / zd; return zb !== za && zd !== zc && entero(nb) && exacto(nd) ? { za, zb, zc, zd, na } : null; },
      caso: p => {
        const nb = p.za * p.na / p.zb, n = nb * p.zc / p.zd;
        const malas = [
          { id: 'sin-eje', valor: p.za * p.na / p.zd, error: 'RMT-RUE-6', motivo: 'tacha los engranajes del medio, como si todos se tocaran',
            siFuera: 'Bien que sigues los dientes. Pero B y C no se tocan: van en un mismo eje, y C pasa sus propios dientes, no los de A.' },
          { id: 'b', valor: nb, error: 'RMT-RUE-2', motivo: 'se queda en las vueltas de B y C',
            siFuera: `Bien: B y C dan ${V(nb)}. Pero falta el último contacto, de C a D.` },
          { id: 'ultimo', valor: nb * p.zd / p.zc, error: 'RM5', motivo: 'toma como directa la última relación',
            siFuera: `Bien las ${V(nb)} de C. Pero en el contacto C–D la relación es inversa: se pasan los dientes de C, ${p.zc} · ${num(nb)}, y se dividen entre los de D.` },
          { id: 'directa', valor: p.na * p.zb / p.za * p.zd / p.zc, error: 'RM5', motivo: 'toma cada relación como directa',
            siFuera: 'Bien que recorres las uniones. Pero en cada contacto la relación es inversa.' },
        ].filter(x => exacto(x.valor) && x.valor > 0 && Math.abs(x.valor - n) > 1e-9).map(x => Object.assign(x, { texto: V(x.valor) }));
        const m = { ruedas: [{ id: 'A', z: p.za }, { id: 'B', z: p.zb }, { id: 'C', z: p.zc }, { id: 'D', z: p.zd }], uniones: [['A', 'B', 'contacto'], ['B', 'C', 'eje'], ['C', 'D', 'contacto']] };
        return { tipo: 'compuesto', p, enun: `A, de ${p.za} dientes, toca a B, de ${p.zb}. C, de ${p.zc}, está pegado al eje de B y toca a D, de ${p.zd}. A da ${V(p.na)}. ¿Cuántas vueltas da D?`,
          datos: [DZ, DEJE], fig: mec(m, { giros: { B: 0, C: 0, D: 0 }, M: 0.04 }), resp: V(n), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de D. Hay tres uniones: contacto, eje y contacto.' },
            { tipo: 'datos', texto: `Contacto A–B: pasan ${p.za} · ${p.na} = ${p.za * p.na} dientes; B da ${p.za * p.na} / ${p.zb} = ${num(nb)} vueltas.`, ecuacion: [nB, ` = ${num(nb)}`] },
            { tipo: 'regla', texto: `Eje B–C: C da las mismas ${V(nb)}. Contacto C–D: pasan ${p.zc} · ${num(nb)} = ${num(p.zc * nb)} dientes.` },
            { tipo: 'cuentas', texto: `D recibe esos dientes con ${p.zd} por vuelta.`, ecuacion: [L_('n', 'D'), ` = ${num(p.zc * nb)} / ${p.zd} = `, F(num(n))] },
            { tipo: 'sentido', texto: 'En el eje se copian las vueltas; en cada contacto se reparten los dientes.' },
          ] };
      },
    },
    sentidos: {
      gen: r => { const k = r.ent(4, 6), us = []; for (let i = 0; i < k - 1; i++) us.push(r.elegir(['abierta', 'cruzada', 'contacto', 'eje'])); return us.includes('cruzada') || us.includes('contacto') ? { us, sa: r.elegir([1, -1]) } : null; },
      caso: p => {
        const ids = 'ABCDEFGH'.slice(0, p.us.length + 1).split('');
        const m = { ruedas: ids.map((id, i) => ({ id, r: [5, 3, 4, 2.5, 4.5, 3, 3.5, 4][i] })), uniones: p.us.map((u, i) => [ids[i], ids[i + 1], u]) };
        const R = resolver(m, 1, p.sa), cuantas = ids.filter(id => R[id].s === 1).length, ult = ids[ids.length - 1];
        const inv = p.us.filter(u => INVIERTE[u]).length, contactos = p.us.filter(u => u !== 'eje').length;
        // RME180: el mismo recorrido, pero la faja abierta también invierte (el eje sigue sin invertir).
        const abiertaInvierte = (() => { let s = p.sa, c = s === 1 ? 1 : 0; for (const u of p.us) { if (u !== 'eje') s = -s; if (s === 1) c++; } return c; })();
        const malas = [
          { id: 'todas', valor: ids.length, error: 'RME26', motivo: 'supone que todas giran como A',
            siFuera: 'Bien que cuentas todas las poleas. Pero la faja cruzada y el contacto invierten el giro: no todas giran igual.' },
          { id: 'alterna', valor: ids.filter((_, i) => (i % 2 === 0) === (p.sa === 1)).length, error: 'RMT-RUE-5', motivo: 'invierte el giro en cada unión, también en las que no lo invierten',
            siFuera: 'Bien que el giro cambia en algunas uniones. Pero la faja abierta y el eje no lo invierten.' },
          { id: 'otras', valor: ids.length - cuantas, error: 'RMT-RUE-5', motivo: 'cuenta las que giran en el otro sentido',
            siFuera: `Bien el recorrido. Pero esas son las que giran en sentido ${SENT[-1]}; piden las de sentido horario.` },
          { id: 'abiertas', valor: abiertaInvierte, error: 'RME180', motivo: 'cree que la faja abierta también invierte el giro',
            siFuera: 'Bien que la faja cruzada y el contacto invierten el giro. Pero la faja abierta no lo invierte: las dos poleas giran hacia el mismo lado.' },
        ].filter(x => x.valor !== cuantas && x.valor >= 0).map(x => Object.assign(x, { texto: String(x.valor) }));
        void contactos; void ult;
        const lista = p.us.map((u, i) => `${ids[i]}–${ids[i + 1]}: ${UNION[u]}`).join('; ');
        return { tipo: 'sentidos', p, enun: `Fila de ${ids.length} poleas; A gira en sentido ${SENT[p.sa]}. Uniones: ${lista}. ¿Cuántas giran en sentido horario, contando A?`,
          datos: [DS2, DEJE], fig: mec(m, { s0: p.sa, giros: Object.fromEntries(ids.slice(1).map(id => [id, 0])), rot: Object.fromEntries(ids.map(id => [id, id])), marcas: false, col: Object.fromEntries(ids.map(id => [id, id === 'A' ? 'o' : undefined])) }),
          resp: String(cuantas), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántas poleas giran en sentido horario.' },
            { tipo: 'datos', texto: `Sigo el giro unión por unión desde A, que gira en sentido ${SENT[p.sa]}.` },
            { tipo: 'regla', texto: 'La faja cruzada y el contacto invierten el giro; la faja abierta y el eje lo conservan.' },
            { tipo: 'cuentas', texto: `Sentidos: ${ids.map(id => `${id} ${R[id].s === 1 ? 'H' : 'AH'}`).join(', ')} (H horario, AH antihorario).`, ecuacion: ['en sentido horario: ', F(String(cuantas))] },
            { tipo: 'sentido', texto: `Hay ${inv} ${inv === 1 ? 'unión que invierte' : 'uniones que invierten'}: ${inv % 2 === 0 ? 'es un número par, así que la última gira como A' : 'es un número impar, así que la última gira al revés que A'}. Cuadra con la lista.` },
          ] };
      },
    },
    mixto: {
      gen: r => { const ra = r.ent(4, 12), rb = r.ent(2, 6), rc = r.ent(3, 10), rd = r.ent(2, 8), na = r.ent(1, 6), c = r.elegir(['abierta', 'cruzada']);
        const nb = ra * na / rb, nd = nb * rc / rd; return rb !== ra && rd !== rc && entero(nb) && exacto(nd) ? { ra, rb, rc, rd, na, c } : null; },
      caso: p => {
        const m = { ruedas: [{ id: 'A', r: p.ra }, { id: 'B', r: p.rb }, { id: 'C', r: p.rc }, { id: 'D', r: p.rd }], uniones: [['A', 'B', p.c], ['B', 'C', 'eje'], ['C', 'D', 'contacto']] };
        const R = resolver(m, p.na), n = R.D.n, s = R.D.s, nb = R.B.n, T = (x, ss) => `${V(x)}, ${ss === 1 ? 'en el mismo sentido que A' : 'en sentido contrario a A'}`;
        const malas = [
          { id: 'sent', valor: n, s: -s, error: p.c === 'cruzada' ? 'RME26' : 'RMT-RUE-5', motivo: 'se equivoca en el sentido',
            siFuera: `Bien las ${V(n)}. Pero sigue el giro: la faja ${p.c} ${p.c === 'cruzada' ? 'invierte' : 'conserva'}, el eje conserva y el contacto invierte.` },
          { id: 'sin-eje', valor: p.ra * p.na / p.rd, s, error: 'RMT-RUE-6', motivo: 'pasa a D el borde de A, saltándose el eje',
            siFuera: 'Bien el sentido. Pero B y C no comparten borde: van en un mismo eje, y C tiene su propio radio.' },
          { id: 'b', valor: nb, s, error: 'RMT-RUE-2', motivo: 'se queda en las vueltas de B y C',
            siFuera: `Bien: B y C dan ${V(nb)}. Pero falta el contacto de C con D.` },
          { id: 'ultimo', valor: nb * p.rd / p.rc, s, error: 'RM5', motivo: 'toma como directa la última relación',
            siFuera: `Bien el sentido y las ${V(nb)} de C. Pero en el contacto C–D se iguala radio por vueltas: ${p.rc} · ${num(nb)} entre ${p.rd}.` },
        ].filter(x => exacto(x.valor) && x.valor > 0 && !(Math.abs(x.valor - n) < 1e-9 && x.s === s)).map(x => Object.assign(x, { texto: T(x.valor, x.s) }));
        return { tipo: 'mixto', p, enun: `Una faja ${p.c} une A, de ${p.ra} cm de radio, con B, de ${p.rb} cm. C, de ${p.rc} cm, va en el eje de B y toca a D, de ${p.rd} cm. A da ${V(p.na)}. ¿Qué hace D?`,
          datos: [DR, DS2, DEJE], fig: mec(m, { giros: { B: 0, C: 0, D: '?' }, rayos: ['A'] }), resp: T(n, s), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de D y su sentido comparado con A.' },
            { tipo: 'datos', texto: `Faja A–B: radio por vueltas da ${p.ra} · ${p.na} = ${p.ra * p.na} en las dos, así que B, de ${p.rb} cm, da ${num(nb)} vueltas.`, ecuacion: [nB, ` = ${num(nb)}`] },
            { tipo: 'regla', texto: `Eje B–C: C da las mismas ${V(nb)}. Contacto C–D: radio por vueltas de C, ${p.rc} · ${num(nb)} = ${num(p.rc * nb)}, es el mismo en D.` },
            { tipo: 'cuentas', texto: 'Divido entre el radio de D.', ecuacion: [L_('n', 'D'), ` = ${num(p.rc * nb)} / ${p.rd} = `, F(num(n))] },
            { tipo: 'sentido', texto: `Sentido: la faja ${p.c} ${p.c === 'cruzada' ? 'invierte' : 'conserva'}, el eje conserva y el contacto invierte: D gira ${s === 1 ? 'como' : 'al revés que'} A.` },
          ] };
      },
    },
  };
  const TIPOS4 = ['fila', 'compuesto', 'sentidos', 'mixto'];
  usar('fila', { za: 24, zb: 8, zc: 12, na: 2, sa: 1 });
  const cadena = {
    id: 'cadena',
    titulo: 'Seguir el giro unión por unión',
    pregunta: '¿Cómo se sigue el giro por varias ruedas unidas de distintas maneras?',
    temas: ['Trenes de ruedas', 'Número de vueltas'],
    pieza: PZ,
    aprendizaje: 'El giro se sigue unión por unión: el borde comparte dientes o largo; el eje, las vueltas. El contacto y la faja cruzada lo invierten.',
    actividad: 'Cambiar cómo se unen las ruedas y seguir el giro hasta la última.',
    lee: {
      tarjetas: [
        { titulo: 'Un tren de ruedas', texto: 'Muchas máquinas pasan el giro por varias ruedas seguidas: un tren de ruedas. La manivela mueve la rueda A, y el giro llega hasta la rueda D pasando por B y C.',
          pieza: PZ, dibujo: figJ4({ u1: 'abierta', u2: 'contacto', t: 0 }) },
        { titulo: 'Leer cada unión', texto: 'Entre dos ruedas seguidas hay una unión: se tocan, van por una faja abierta o cruzada, o van en un mismo eje. Cada unión dice qué comparten las dos ruedas.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia las uniones y gira A. Mira cuántas vueltas da D y hacia dónde gira, y busca qué unión cambia las vueltas y cuál cambia el sentido.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'A mide 6 cm; B, 2; C, 5, y D, 3. Una faja une A con B, y C toca a D. Elige las uniones.',
      mision: { texto: 'Haz que D dé 10 vueltas, girando en el mismo sentido que A.',
        logrado: v => { const d = fin4(v); return d.s === 1 && Math.abs(d.n - 10) < 1e-9; },
        bien: ['Listo: D dio 10 vueltas, como A. Mira qué hizo el eje con las vueltas.'] },
      voz: 'Lee cada unión antes de contar.',
      leyenda: [
        { s: O('A'), t: 'rueda con manivela, de 6 cm de radio' },
        { s: Q('B'), t: 'rueda de 2 cm de radio' },
        { s: 'C, D', t: 'ruedas de 5 cm y de 3 cm' },
        { s: '↻', t: 'flecha: hacia dónde gira cada rueda' },
      ],
      controles: [
        { id: 'u1', etiqueta: 'A con B', inicio: 'abierta', opciones: [{ valor: 'abierta', texto: 'Faja abierta' }, { valor: 'cruzada', texto: 'Faja cruzada' }] },
        { id: 'u2', etiqueta: 'B con C', inicio: 'contacto', opciones: [{ valor: 'contacto', texto: 'Se tocan' }, { valor: 'eje', texto: 'Mismo eje' }] },
        { id: 't', etiqueta: 'Vueltas de A', min: 0, max: 2, paso: 0.25, inicio: 0, decimales: 2, color: 'c-o' },
      ],
      dibujo: v => enVentana('cadena', figJ4(v)),
      lectura: v => { const d = fin4(v); return [`D: ${V(d.n)}, `, d.n === 0 ? 'quieta' : d.s === 1 ? 'gira como A' : 'gira al revés que A']; },
      minimo: 4,
    },
    predice: {
      pregunta: 'Tres engranajes en fila: A, de 24 dientes, toca a B, de 8, y B toca a C, de 12. A da 2 vueltas en sentido horario. ¿Qué hace C?',
      datos: ['A: 24 dientes; 2 vueltas en sentido horario.', 'B: 8 dientes, en medio.', 'C: 12 dientes.'],
      voz: 'Sigue el giro por cada contacto.',
      opciones: [
        { id: 'medio', texto: '6 vueltas, en sentido antihorario', error: 'RMT-RUE-2', siFuera: 'Bien que sigues el giro. Pero eso es lo que hace B, el del medio; falta pasar de B a C por el segundo contacto.' },
        { id: 'c', texto: '4 vueltas, en sentido horario', correcta: true },
        { id: 'sent', texto: '4 vueltas, en sentido antihorario', error: 'RMT-RUE-5', siFuera: 'Bien las vueltas. Pero hay dos contactos, y cada uno invierte el giro: C vuelve a girar como A.' },
        { id: 'directa', texto: '1 vuelta, en sentido horario', error: 'RM5', siFuera: 'Bien el sentido. Pero C tiene menos dientes que A: da más vueltas, no menos.' },
      ],
      dibujo: mec({ ruedas: [{ id: 'A', z: 24 }, { id: 'B', z: 8 }, { id: 'C', z: 12 }], uniones: [['A', 'B', 'contacto'], ['B', 'C', 'contacto']] }, { giros: { B: 0, C: '?' } }),
      revelar: mec({ ruedas: [{ id: 'A', z: 24 }, { id: 'B', z: 8 }, { id: 'C', z: 12 }], uniones: [['A', 'B', 'contacto'], ['B', 'C', 'contacto']] }, { t: 2, pie: 'Por cada contacto pasaron 48 dientes' }),
      coincide: 'Coincide: por los dos contactos pasan 48 dientes; C, con 12, da 4 vueltas, y con dos contactos gira como A.',
      noCoincide: 'Sigamos los dientes por cada contacto.',
    },
    mira: {
      haz: ['Cuenta el segundo contacto', 'Compara los dos contactos', 'Sigue el sentido, uno por uno'],
      pieza: PZ,
      datos: mec({ ruedas: [{ id: 'A', z: 24 }, { id: 'B', z: 8 }, { id: 'C', z: 12 }], uniones: [['A', 'B', 'contacto'], ['B', 'C', 'contacto']] }, { t: 2 }).datos,
      voz: 'Una unión a la vez.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Primer contacto: A da 2 vueltas de 24 dientes, así que pasan 48. B, con 8, da 6 vueltas, al revés que A.', ecuacion: ['24 · 2 = 48 = 8 · 6'] },
        { estado: { corte: 0 }, texto: 'Segundo contacto: B da 6 vueltas de 8 dientes, así que pasan otra vez 48. C, con 12, da 4 vueltas.', ecuacion: ['8 · 6 = 48 = 12 · 4'] },
        { estado: { corte: 0 }, texto: 'Por los dos contactos pasaron los mismos 48 dientes: el del medio no cambia las vueltas de C. Con cualquier B, C da 4.' },
        { estado: { corte: 0 }, texto: 'El sentido se invierte en cada contacto: A en horario, B en antihorario y C otra vez en horario.' },
      ],
    },
    regla: {
      texto: 'Para seguir el giro se lee cada unión. Si dos ruedas se tocan o van por faja o cadena, comparten el borde: dientes por vueltas, o radio por vueltas, da lo mismo. Si van en un mismo eje, comparten las vueltas. Un engranaje intermedio no cambia la cuenta entre sus vecinos. Los contactos y las fajas cruzadas invierten el giro.',
      ecuacion: [{ llave: ['borde: z · n o r · n igual'], nota: 'se tocan, faja o cadena' }, '   ', { llave: ['eje: n igual'], nota: 'pegadas al eje' }],
      dibujo: figJ4({ u1: 'cruzada', u2: 'eje', t: 0.5 }),
      condicion: 'ninguna unión resbala y cada rueda pegada a un eje gira con él; si una rueda gira suelta en su eje, no le pasa las vueltas a la otra.',
      voz: 'Borde o eje: una unión a la vez.',
    },
    resuelve: { pieza: PZ, generar(s) { return resuelveDe(casoAzar(T4, TIPOS4[s % 4], s, 'r')); } },
    // Ahora tú, por tipos (semilla % 4): fila · compuesto · sentidos · mixto.
    ahoraTu: { pieza: PZ, voz: 'Lee cada unión y sigue el giro.', generar(s) { return ahoraDe(casoAzar(T4, TIPOS4[s % 4], s, 'a')); } },
  };
  cadena.ejemplos = [
    armar(1, 'Engranajes en fila', ej(T4, 'fila', { za: 30, zb: 15, zc: 10, na: 1, sa: 1 })),
    armar(1, 'Cuatro poleas', ej(T4, 'sentidos', { us: ['abierta', 'contacto', 'eje'], sa: 1 })),
    armar(1, 'Uno grande al medio', ej(T4, 'fila', { za: 18, zb: 36, zc: 9, na: 2, sa: -1 })),
    armar(1, 'Fajas y contacto', ej(T4, 'sentidos', { us: ['cruzada', 'abierta', 'contacto'], sa: 1 })),
    armar(1, 'Uno chico al medio', ej(T4, 'fila', { za: 40, zb: 10, zc: 20, na: 3, sa: 1 })),
    armar(2, 'Dos engranajes en un eje', ej(T4, 'compuesto', { za: 30, zb: 10, zc: 20, zd: 40, na: 2 })),
    armar(2, 'Un tren que acelera', ej(T4, 'compuesto', { za: 24, zb: 12, zc: 18, zd: 9, na: 1 })),
    armar(2, 'Faja, eje y contacto', ej(T4, 'mixto', { ra: 8, rb: 4, rc: 6, rd: 3, na: 2, c: 'abierta' })),
    armar(2, 'Cinco poleas', ej(T4, 'sentidos', { us: ['contacto', 'cruzada', 'eje', 'contacto'], sa: -1 })),
    armar(2, 'Faja cruzada al inicio', ej(T4, 'mixto', { ra: 9, rb: 3, rc: 4, rd: 6, na: 2, c: 'cruzada' })),
    armar(3, 'El multiplicador', ej(T4, 'compuesto', { za: 36, zb: 12, zc: 40, zd: 24, na: 5 }), 'C'),
    armar(3, 'Seis poleas', ej(T4, 'sentidos', { us: ['abierta', 'contacto', 'cruzada', 'abierta', 'eje'], sa: 1 }), 'A'),
    armar(3, 'La máquina de la panadería', ej(T4, 'mixto', { ra: 12, rb: 4, rc: 10, rd: 8, na: 6, c: 'cruzada' }), 'E'),
    armar(3, 'Un intermedio grande', ej(T4, 'fila', { za: 40, zb: 60, zc: 10, na: 6, sa: 1 }), 'B'),
    armar(3, 'Dos etapas', ej(T4, 'compuesto', { za: 48, zb: 12, zc: 30, zd: 9, na: 6 }), 'D'),
  ];

  // ====================================================================================================================
  // ---------- Idea 5: cuerdas y bloques ----------
  // Objeto: el torno de una obra: una polea doble en un soporte, con dos bloques colgados. Cambia: el radio de la garganta
  // grande (5 a 8 cm: así los bloques no quedan uno debajo del otro), el lado del que cuelga Y y lo que sube X. · Permanece: X en la garganta de 2 cm, del lado izquierdo. · Progresa:
  // cuánto se mueve Y. · Se reserva: los dos del mismo lado con 3 y 9 cm (Predice). · Debe verse: lo que se enrolla va
  // como el radio; el lado decide si sube o baja.
  const RX = 2;
  // Polea doble con dos bloques. lx, ly: lado de X y de Y; dx, dy: lo que sube cada bloque (negativo: baja), en cm.
  // Polea doble en un soporte, con dos bloques. lx, ly: lado de X y de Y; dx, dy: lo que sube cada bloque (negativo:
  // baja), en cm. Y cuelga más abajo que X, para que su cuerda pase al lado del bloque X cuando cuelgan del mismo lado;
  // entonces la nota del bloque de la garganta chica va hacia adentro, donde no pasa la otra cuerda. La de Y, más abajo,
  // va siempre hacia adentro: la cuerda de X termina más arriba, y así la nota no se sale del dibujo.
  // Lo que se mueve cada bloque no va a escala (e unidades por cm): lo dicen las flechas y sus notas.
  function torno(rx, ry, lx, ly, o = {}) {
    const k = o.k || 0.28, cx = 5, cy = o.cy || 1.9, e = o.e || 0.03, bx = cy + ry * k + 0.25;
    const ruedas = [{ id: 'Y', x: cx, y: cy, r: ry * k, ang: o.ang || 0, marca: 0, giro: o.giro === undefined ? 1 : o.giro },
      { id: 'X', x: cx, y: cy, r: rx * k, color: 'o', ang: o.ang || 0, marca: 0 }];
    const adentro = l => (l === 'izq' ? 'der' : 'izq');
    const piso = cy + Math.max(rx, ry) * k + 0.2;   // ningún bloque sube hasta tapar la polea
    // bajoX: lo que X empieza más abajo. El juego lo pide para que X tenga a dónde subir: sin eso se quedaba en el piso y
    // no se movía, mientras Y sí (segunda auditoría, 24 dic). Con él, los dos bloques se mueven a la misma escala e.
    const yX = Math.max(piso, bx + (o.bajoX || 0) - (o.dx || 0) * e), yY = Math.max(piso, bx + 1.5 - (o.dy || 0) * e);
    const cuerdas = [{ rueda: 'X', lado: lx, hasta: yX, bloque: 'X', color: 'o', flecha: o.fx, nota: o.nx, notaLado: lx === ly && rx < ry ? adentro(lx) : lx },
      { rueda: 'Y', lado: ly, hasta: yY, bloque: 'Y', flecha: o.fy, nota: o.ny, notaLado: adentro(ly), flechaDesde: o.fyDesde || 0 }];
    const barras = [{ de: [cx, cy], a: [cx - 1.1, 0.2] }, { de: [cx, cy], a: [cx + 1.1, 0.2] }];
    return { pieza: PZ, estado: {}, datos: { ancho: 10, alto: o.alto || bx + 1.5 + 0.9 + 0.75, objeto: 'torno', ruedas, cuerdas, barras, textos: o.textos, pie: o.pie } };
  }
  const T5 = {
    sube: {
      gen: r => ({ r: r.ent(2, 15), n: r.elegir([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6]) }),
      caso: p => {
        const k = 2 * p.r * p.n;
        const malas = [
          { id: 'sin2', valor: p.r * p.n, error: 'RMT-RUE-3', motivo: 'usa πr por vuelta', siFuera: 'Bien que multiplicas por las vueltas. Pero una vuelta enrolla la circunferencia entera: 2π · r.' },
          { id: 'una', valor: 2 * p.r, error: 'RMT-RUE-7', motivo: 'da lo de una vuelta', siFuera: `Bien lo de una vuelta, 2π · ${p.r}. Pero la polea da ${V(p.n)}.` },
          { id: 'area', valor: p.r * p.r * p.n, error: 'RMT-RUE-3', motivo: 'usa πr², el área', siFuera: 'Bien que usas el radio. Pero π · r² es un área; la cuerda se enrolla en el borde, que mide 2π · r.' },
          { id: 'diam', valor: 4 * p.r * p.n, error: 'RMT-RUE-3', motivo: 'usa el diámetro donde va el radio', siFuera: 'Bien el camino. Pero en 2π · r va el radio, no el diámetro.' },
        ].filter(x => x.valor !== k && exacto(x.valor)).map(x => Object.assign(x, { texto: PI(x.valor) }));
        return { tipo: 'sube', p, enun: `Un balde cuelga de una cuerda enrollada en una polea de ${p.r} cm de radio. La polea da ${V(p.n)} y enrolla la cuerda. ¿Cuánto sube el balde?`,
          datos: [DL, 'La cuerda no resbala: sube lo que se enrolla.'], fig: pozo(p.r), resp: PI(k), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden cuánto sube el balde.' },
            { tipo: 'datos', texto: `Una vuelta enrolla el borde entero: 2π · ${p.r} = ${2 * p.r}π cm de cuerda.` },
            { tipo: 'regla', texto: 'La cuerda sube lo que avanza el borde donde se enrolla: L = 2π · r · n.' },
            { tipo: 'cuentas', texto: `${V(p.n)}:`, ecuacion: [`L = ${2 * p.r}π · ${num(p.n)} = `, F(PI(k))] },
            { tipo: 'sentido', texto: `Son unos ${num(Math.round(k * 3.14 * 10) / 10)} cm, con π ≈ 3,14: lo que miden ${V(p.n)} del borde de la polea.` },
          ] };
      },
    },
    doble: {
      gen: r => { const rx = r.ent(2, 8), ry = r.ent(2, 15), d = r.ent(2, 15), lx = r.elegir(['izq', 'der']), ly = r.elegir(['izq', 'der']); return Math.min(rx, ry) / Math.max(rx, ry) <= 0.68 && exacto(d * ry / rx) ? { rx, ry, d, lx, ly } : null; },
      caso: p => {
        const m = p.d * p.ry / p.rx, mismo = p.lx === p.ly, T = (x, sube) => `Y ${sube ? 'sube' : 'baja'} ${num(x)} cm`;
        const malas = [
          { id: 'igual', valor: p.d, sube: mismo, error: 'RME27', motivo: 'toma el mismo desplazamiento en las dos gargantas',
            siFuera: `Bien el sentido. Pero en un mismo eje se comparten las vueltas, no el largo: la garganta de ${p.ry} cm enrolla ${p.ry} / ${p.rx} de lo que enrolla la de ${p.rx} cm.` },
          { id: 'sent', valor: m, sube: !mismo, error: 'RMT-RUE-5', motivo: 'se equivoca en el sentido: mira de qué lado cuelga cada cuerda',
            siFuera: `Bien los ${num(m)} cm. Pero ${mismo ? 'las dos cuerdas cuelgan del mismo lado: si una se enrolla, la otra también, y Y sube' : 'las cuerdas cuelgan de lados opuestos: si una se enrolla, la otra se suelta, y Y baja'}.` },
          { id: 'directa', valor: p.d * p.rx / p.ry, sube: mismo, error: 'RM5', motivo: 'divide al revés los radios',
            siFuera: `Bien el sentido. Pero la garganta ${p.ry > p.rx ? 'grande enrolla más' : 'chica enrolla menos'} en cada vuelta: Y se mueve ${p.ry > p.rx ? 'más' : 'menos'} que X.` },
          { id: 'igual-sent', valor: p.d, sube: !mismo, error: 'RME27', motivo: 'iguala los desplazamientos y se equivoca en el sentido',
            siFuera: 'Ni el largo ni el sentido: el largo va como el radio, y el sentido lo decide el lado de cada cuerda.' },
        ].filter(x => exacto(x.valor) && x.valor > 0).map(x => Object.assign(x, { texto: T(x.valor, x.sube) }));
        const lado = l => (l === 'izq' ? 'izquierdo' : 'derecho');
        return { tipo: 'doble', p, enun: `En una polea doble, el bloque X cuelga del lado ${lado(p.lx)} de la garganta de ${p.rx} cm de radio; Y, del lado ${lado(p.ly)} de la de ${p.ry} cm. Si X sube ${p.d} cm, ¿qué hace Y?`,
          datos: [DEJE, DL, DCUERDA], fig: torno(p.rx, p.ry, p.lx, p.ly, { giro: 0, fx: 'sube', nx: `${p.d} cm`, k: 1.9 / Math.max(p.rx, p.ry) }), resp: T(m, mismo), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden cuánto se mueve Y y si sube o baja.' },
            { tipo: 'datos', texto: `X sube ${p.d} cm: su garganta, de ${p.rx} cm, enrolló ${p.d} cm de cuerda.` },
            { tipo: 'regla', texto: 'Las dos gargantas giran juntas: dan las mismas vueltas. Lo enrollado va como el radio. Si las cuerdas cuelgan del mismo lado, las dos se enrollan; si no, una se suelta.' },
            { tipo: 'cuentas', texto: `La garganta de ${p.ry} cm mueve ${p.ry} / ${p.rx} de lo que mueve la de ${p.rx} cm.`, ecuacion: [`${p.d} · ${p.ry} / ${p.rx} = `, F(`${num(m)} cm`)] },
            { tipo: 'sentido', texto: mismo ? 'Las cuerdas cuelgan del mismo lado: Y sube, como X.' : 'Las cuerdas cuelgan de lados opuestos: mientras X sube, Y baja.' },
          ] };
      },
    },
    faja: {
      gen: r => { const pX = r.ent(2, 6), pF = r.ent(3, 10), qF = r.ent(2, 8), qY = r.ent(3, 10), d = r.ent(2, 12), c = r.elegir(['abierta', 'cruzada']);
        const m = d * pF / pX * qY / qF; return pX !== pF && qF !== qY && exacto(m) && m <= 60 ? { pX, pF, qF, qY, d, c } : null; },
      caso: p => {
        // X cuelga del lado izquierdo de P y sube: P gira en sentido horario. Y cuelga del lado derecho de Q: sube si Q
        // gira en sentido antihorario (faja cruzada) y baja si gira en sentido horario (faja abierta).
        const bP = p.d / p.pX * p.pF, m = bP / p.qF * p.qY, sQ = p.c === 'abierta' ? 1 : -1, sube = sQ === -1, T = (x, s) => `Y ${s ? 'sube' : 'baja'} ${num(x)} cm`;
        const malas = [
          { id: 'sent', valor: m, s: !sube, error: p.c === 'cruzada' ? 'RME26' : 'RME180', motivo: 'se equivoca en el sentido de Q',
            siFuera: `Bien los ${num(m)} cm. Pero la faja ${p.c} ${p.c === 'cruzada' ? 'invierte' : 'conserva'} el giro, y Y cuelga del otro lado que X: Y ${sube ? 'sube' : 'baja'}.` },
          { id: 'igual', valor: p.d, s: sube, error: 'RME27', motivo: 'toma el mismo desplazamiento en todas las gargantas',
            siFuera: 'Bien el sentido. Pero en un mismo eje se comparten vueltas, no largo; solo por la faja se comparte el largo.' },
          { id: 'medio', valor: bP, s: sube, error: 'RMT-RUE-2', motivo: 'se queda en el largo de faja',
            siFuera: `Bien: por la faja pasan ${num(bP)} cm. Pero Y cuelga de otra garganta de Q, de ${p.qY} cm.` },
          { id: 'sin-faja', valor: p.d * p.qY / p.pX, s: sube, error: 'RME27', motivo: 'salta la faja y usa solo las gargantas de X y de Y',
            siFuera: 'Bien el sentido. Pero el giro pasa por la faja, entre las gargantas de la faja.' },
        ].filter(x => exacto(x.valor) && x.valor > 0 && !(Math.abs(x.valor - m) < 1e-9 && x.s === sube)).map(x => Object.assign(x, { texto: T(x.valor, x.s) }));
        return { tipo: 'faja', p, enun: `Dos poleas dobles, P y Q, van unidas por una faja ${p.c}. X cuelga a la izquierda de P; Y, a la derecha de Q. Si X sube ${p.d} cm, ¿qué hace Y?`,
          datos: [`P: garganta de X, ${p.pX} cm; garganta de la faja, ${p.pF} cm.`, `Q: garganta de la faja, ${p.qF} cm; garganta de Y, ${p.qY} cm.`, 'La faja no resbala: avanza lo mismo en las dos gargantas que une.', DEJE, DCUERDA], fig: dosTornos(p), resp: T(m, sube), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden cuánto se mueve Y y hacia dónde.' },
            { tipo: 'datos', texto: `Eje de P: lo enrollado va como el radio. La garganta de la faja, de ${p.pF} cm, mueve ${p.pF} / ${p.pX} de lo que sube X: ${p.d} · ${p.pF} / ${p.pX} = ${num(bP)} cm de faja.` },
            { tipo: 'regla', texto: `Faja: la garganta de ${p.qF} cm de Q recibe ${num(bP)} cm. Eje de Q: la de Y, de ${p.qY} cm, mueve ${p.qY} / ${p.qF} de eso.` },
            { tipo: 'cuentas', texto: 'Lo que se mueve Y:', ecuacion: [`${num(bP)} · ${p.qY} / ${p.qF} = `, F(`${num(m)} cm`)] },
            { tipo: 'sentido', texto: `P gira en sentido horario; con faja ${p.c}, Q gira en sentido ${sube ? 'antihorario' : 'horario'}: la cuerda de Y ${sube ? 'se enrolla' : 'se suelta'}.` },
          ] };
      },
    },
    vueltas: {
      gen: r => ({ r: r.ent(2, 12), n: r.elegir([0.5, 1, 1.5, 2, 3, 4, 5, 6, 8]) }),
      caso: p => {
        const k = 2 * p.r * p.n;
        const malas = [
          { id: 'sin2', valor: p.n * 2, error: 'RMT-RUE-3', motivo: 'divide entre πr en vez de 2πr', siFuera: 'Bien que divides lo que subió entre lo de una vuelta. Pero una vuelta enrolla 2π · r, no π · r.' },
          { id: 'mult', valor: k * p.r, error: 'RMT-RUE-9', motivo: 'multiplica en vez de dividir', siFuera: 'Bien que usas lo que subió y el radio. Pero las vueltas salen de dividir entre lo que enrolla una vuelta.' },
          { id: 'copia', valor: k, error: 'RMT-RUE-4', motivo: 'copia el número de lo que subió', siFuera: 'Bien que partes de lo que subió. Pero falta dividir entre lo que enrolla una vuelta.' },
          { id: 'diam', valor: p.n / 2, error: 'RMT-RUE-3', motivo: 'usa el diámetro donde va el radio', siFuera: 'Bien el camino. Pero en 2π · r va el radio, no el diámetro.' },
        ].filter(x => exacto(x.valor) && x.valor > 0 && x.valor !== p.n).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'vueltas', p, enun: `Un balde sube ${PI(k)} colgado de una cuerda que se enrolla en una polea de ${p.r} cm de radio. ¿Cuántas vueltas dio la polea?`,
          datos: [DL, 'La cuerda no resbala: sube lo que se enrolla.'], fig: pozo(p.r), resp: V(p.n), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de la polea.' },
            { tipo: 'datos', texto: `Cada vuelta enrolla 2π · ${p.r} = ${2 * p.r}π cm.` },
            { tipo: 'regla', texto: 'Lo enrollado es lo de una vuelta por las vueltas; las vueltas salen de dividir.' },
            { tipo: 'cuentas', texto: 'Divido; π se va con π.', ecuacion: [`n = ${num(k)}π / ${2 * p.r}π = `, F(num(p.n))] },
            { tipo: 'sentido', texto: `Comprobación: ${num(p.n)} · ${2 * p.r}π = ${num(k)}π cm. Cuadra.` },
          ] };
      },
    },
  };
  const DCUERDA = 'Polea que gira en sentido horario: su cuerda del lado izquierdo se enrolla y la del derecho se suelta.';
  // Dos poleas dobles con faja (tipo «faja» de las cuerdas): X a la izquierda de P y Y a la derecha de Q.
  function dosTornos(p) {
    const k = 1.35 / Math.max(p.pX, p.pF, p.qF, p.qY), y = 1.9;
    const ruedas = [{ id: 'PF', x: 2.6, y, r: p.pF * k, marca: 0 }, { id: 'PX', x: 2.6, y, r: p.pX * k, color: 'o' },
      { id: 'QF', x: 7.4, y, r: p.qF * k, marca: 0 }, { id: 'QY', x: 7.4, y, r: p.qY * k }];
    const cuerdas = [{ rueda: 'PX', lado: 'izq', hasta: 4.7, bloque: 'X', color: 'o', flecha: 'sube', nota: `${p.d} cm`, notaLado: 'der' },
      { rueda: 'QY', lado: 'der', hasta: 4.7, bloque: 'Y' }];
    return { pieza: PZ, estado: {}, datos: { ancho: 10, alto: 5.9, objeto: 'torno', ruedas, cuerdas, fajas: [{ de: 'PF', a: 'QF', cruzada: p.c === 'cruzada' }],
      textos: [{ x: 0.45, y: 1.9, t: 'P' }, { x: 9.55, y: 1.9, t: 'Q' }] } };
  }
  function pozo(r) {
    return { pieza: PZ, estado: {}, datos: { ancho: 10, alto: 6.2, objeto: 'pozo', ruedas: [{ id: 'P', x: 5, y: 1.6, r: 0.95, rayos: true, giro: -1 }],
      // El balde va sin letra (B es la rueda B en toda la unidad) y con su nombre al lado.
      cuerdas: [{ rueda: 'P', lado: 'der', hasta: 4.4 }], barras: [{ de: [5, 1.6], a: [3.4, 5.6] }, { de: [3.4, 5.6], a: [2.4, 5.6] }],
      textos: [{ x: 2.2, y: 0.5, t: `radio: ${r} cm` }, { x: 6.7, y: 4.84, t: 'balde', ancla: 'start' }] } };
  }
  const TIPOS5 = ['sube', 'doble', 'faja', 'vueltas'];
  usar('doble', { rx: 3, ry: 9, d: 6, lx: 'izq', ly: 'izq' });
  const yJ5 = v => v.d * v.ry / RX;
  const cuerdas = {
    id: 'cuerdas',
    titulo: 'La cuerda sigue al borde',
    pregunta: '¿Cuánto sube un bloque colgado de una polea, y cuándo baja?',
    temas: ['Poleas y bloques', 'Ruedas en un mismo eje'],
    pieza: PZ,
    aprendizaje: 'La cuerda se mueve lo que avanza su borde; en una polea doble, lo enrollado va como el radio y el lado decide si sube.',
    actividad: 'Subir el bloque X y mirar qué hace el bloque Y en la otra garganta.',
    lee: {
      tarjetas: [
        { titulo: 'El torno de la obra', texto: 'En una obra, un torno sube y baja cargas con una polea doble: dos ruedas de distinto tamaño pegadas a un mismo eje. Cada rueda tiene una garganta, el canal donde se enrolla una cuerda. Aquí las cargas son los bloques X e Y.',
          pieza: PZ, dibujo: torno(2, 6, 'izq', 'der', { giro: 0 }) },
        { titulo: 'Enrollar o soltar', texto: 'Cuando la polea gira, la cuerda de un lado se enrolla y su bloque sube; la del otro lado se suelta y su bloque baja. Fíjate de qué lado cuelga cada cuerda.' },
        { titulo: 'Qué mirar al jugar', texto: 'Sube el bloque X, cambia el tamaño de la garganta de Y y el lado de su cuerda. Compara cuánto se mueve cada bloque.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'X cuelga del lado izquierdo de la garganta de 2 cm de radio. Y cuelga de la otra garganta. Sube X y mira a Y.',
      mision: { texto: 'Logra que el bloque Y baje exactamente 12 cm.',
        logrado: v => v.ly === 'der' && Math.abs(yJ5(v) - 12) < 1e-9,
        bien: ['Listo: Y bajó 12 cm. Compara cuánto subió X y el tamaño de cada garganta.'] },
      voz: 'Mira el lado de cada cuerda.',
      leyenda: [
        { s: O('X'), t: 'bloque en la garganta de radio 2 cm' },
        { s: 'Y', t: 'bloque en la otra garganta' },
        { s: '↑', t: 'flecha: el bloque sube' },
        { s: '↓', t: 'flecha: el bloque baja' },
      ],
      controles: [
        { id: 'ry', etiqueta: 'Radio de la garganta de Y', min: 5, max: 8, paso: 1, inicio: 5, unidad: 'cm', decimales: 0 },
        { id: 'ly', etiqueta: 'Y cuelga del lado', inicio: 'izq', opciones: [{ valor: 'izq', texto: 'Izquierdo' }, { valor: 'der', texto: 'Derecho' }] },
        // Hasta 5 cm: con 6 cm y la garganta de 6 cm, la lectura decía «X sube 6 cm; Y sube 18 cm», la respuesta de la Predice.
        { id: 'd', etiqueta: 'X sube', min: 0, max: 5, paso: 1, inicio: 0, unidad: 'cm', decimales: 0, color: 'c-o' },
      ],
      dibujo: v => enVentana('cuerdas', torno(RX, v.ry, 'izq', v.ly, { dx: v.d, dy: v.ly === 'izq' ? yJ5(v) : -yJ5(v), ang: 360 * v.d / (2 * Math.PI * RX),
        fx: v.d ? 'sube' : undefined, nx: v.d ? `${v.d} cm` : undefined, fy: v.d ? (v.ly === 'izq' ? 'sube' : 'baja') : undefined, ny: v.d ? `${num(yJ5(v))} cm` : undefined, giro: v.d ? 1 : 0, k: 0.34, cy: 3, alto: 9.3, bajoX: 0.2 })),
      lectura: v => [O(`X sube ${v.d} cm`), `; Y ${v.d === 0 ? 'quieto' : (v.ly === 'izq' ? 'sube ' : 'baja ') + num(yJ5(v)) + ' cm'}`],
      minimo: 4,
    },
    predice: {
      pregunta: 'Otro torno: X cuelga del lado izquierdo de la garganta de 3 cm, y Y, también del lado izquierdo, de la garganta de 9 cm. Si X sube 6 cm, ¿qué hace Y?',
      datos: ['Garganta de X: 3 cm de radio, lado izquierdo.', 'Garganta de Y: 9 cm de radio, lado izquierdo.', 'X sube 6 cm.'],
      voz: 'Las dos gargantas giran juntas.',
      opciones: [
        { id: 'igual', texto: 'Y sube 6 cm', error: 'RME27', siFuera: 'Bien que Y sube. Pero las gargantas comparten las vueltas, no el largo: la de 9 cm enrolla el triple que la de 3 cm.' },
        { id: 'c', texto: 'Y sube 18 cm', correcta: true },
        { id: 'baja', texto: 'Y baja 18 cm', error: 'RMT-RUE-5', siFuera: 'Bien los 18 cm. Pero las dos cuerdas cuelgan del mismo lado: si una se enrolla, la otra también, y Y sube.' },
        { id: 'directa', texto: 'Y sube 2 cm', error: 'RM5', siFuera: 'Bien que Y sube. Pero la garganta grande enrolla más en cada vuelta, no menos.' },
      ],
      dibujo: torno(3, 9, 'izq', 'izq', { giro: 0, fx: 'sube', nx: '6 cm', k: 0.2 }),
      revelar: torno(3, 9, 'izq', 'izq', { fx: 'sube', nx: '6 cm', fy: 'sube', ny: '18 cm', k: 0.2, dx: 6, dy: 18 }),
      coincide: 'Coincide: las gargantas dan las mismas vueltas; la de 9 cm enrolla el triple que la de 3 cm: 6 · 3 = 18 cm, y Y sube.',
      noCoincide: 'Comparemos lo que enrolla cada garganta en una misma vuelta.',
    },
    mira: {
      haz: ['Gira las dos ruedas juntas', 'Mide la soga de Y', 'Mira qué lado sube'],
      pieza: PZ,
      datos: torno(3, 9, 'izq', 'izq', { fx: 'sube', nx: '6 cm', fy: 'sube', ny: '18 cm', fyDesde: 2, k: 0.2, dx: 6, dy: 18 }).datos,
      voz: 'Mismas vueltas, distinto largo.',
      pasos: [
        { estado: { corte: 0 }, texto: 'X sube 6 cm: la garganta de 3 cm enrolló 6 cm de cuerda. Cada vuelta suya enrolla 2π · 3 = 6π cm.', ecuacion: ['2π · 3 = 6π cm por vuelta'] },
        { estado: { corte: 1 }, texto: 'La garganta de 9 cm está en el mismo eje: da esas mismas vueltas. Cada vuelta suya enrolla 2π · 9 = 18π cm, el triple.', ecuacion: ['18π / 6π = 3'] },
        { estado: { corte: 2 }, texto: 'Por eso enrolla el triple de cuerda: 6 · 3 = 18 cm.', ecuacion: ['6 · 9 / 3 = 18 cm'] },
        { estado: { corte: 2 }, texto: 'Las dos cuerdas cuelgan del lado izquierdo. Si la polea gira en sentido horario, ese lado sube y enrolla las dos cuerdas: Y sube.' },
      ],
    },
    regla: {
      texto: 'Una cuerda enrollada en una garganta se mueve lo que avanza su borde: una circunferencia por vuelta. En una polea doble, las dos gargantas dan las mismas vueltas: el triple de radio mueve el triple de cuerda. Si las cuerdas cuelgan del mismo lado, los bloques van hacia el mismo lado; si no, uno sube y el otro baja.',
      ecuacion: [{ llave: ['L / r'], nota: 'igual en las dos gargantas' }, '   ', 'L = 2π · r · n'],
      dibujo: torno(3, 9, 'izq', 'izq', { fx: 'sube', nx: '6 cm', fy: 'sube', ny: '18 cm', k: 0.2, dx: 6, dy: 18 }),
      condicion: 'las cuerdas no resbalan ni se estiran y las dos gargantas están pegadas al mismo eje; si cuelgan de lados opuestos, los bloques se mueven al revés.',
      voz: 'Radio mayor, más cuerda.',
    },
    resuelve: { pieza: PZ, generar(s) { return resuelveDe(casoAzar(T5, TIPOS5[s % 4], s, 'r')); } },
    // Ahora tú, por tipos (semilla % 4): sube · doble · faja · vueltas.
    ahoraTu: { pieza: PZ, voz: 'Lo que se enrolla sigue al borde de la garganta.', generar(s) { return ahoraDe(casoAzar(T5, TIPOS5[s % 4], s, 'a')); } },
  };
  cuerdas.ejemplos = [
    armar(1, 'El balde del pozo', ej(T5, 'sube', { r: 5, n: 2 })),
    armar(1, 'Media vuelta', ej(T5, 'sube', { r: 10, n: 0.5 })),
    armar(1, 'Mismo lado', ej(T5, 'doble', { rx: 2, ry: 4, d: 3, lx: 'izq', ly: 'izq' })),
    armar(1, 'Cuántas vueltas dio', ej(T5, 'vueltas', { r: 4, n: 3 })),
    armar(1, 'Lados opuestos', ej(T5, 'doble', { rx: 3, ry: 6, d: 4, lx: 'izq', ly: 'der' })),
    armar(2, 'La garganta chica', ej(T5, 'doble', { rx: 8, ry: 2, d: 12, lx: 'der', ly: 'der' })),
    armar(2, 'Un balde más alto', ej(T5, 'sube', { r: 12, n: 2.5 })),
    armar(2, 'Dos poleas y una faja', ej(T5, 'faja', { pX: 2, pF: 4, qF: 3, qY: 6, d: 3, c: 'abierta' })),
    armar(2, 'Vuelta y media', ej(T5, 'vueltas', { r: 6, n: 1.5 })),
    armar(2, 'Y del lado izquierdo', ej(T5, 'doble', { rx: 4, ry: 10, d: 6, lx: 'der', ly: 'izq' })),
    armar(3, 'Faja cruzada', ej(T5, 'faja', { pX: 5, pF: 4, qF: 2, qY: 9, d: 8, c: 'cruzada' }), 'B'),
    armar(3, 'Lados opuestos, grúa', ej(T5, 'doble', { rx: 5, ry: 14, d: 14, lx: 'izq', ly: 'der' }), 'E'),
    armar(3, 'Dos poleas dobles', ej(T5, 'faja', { pX: 4, pF: 10, qF: 5, qY: 6, d: 6, c: 'abierta' }), 'A'),
    armar(3, 'Y en la garganta chica', ej(T5, 'doble', { rx: 12, ry: 5, d: 18, lx: 'der', ly: 'der' }), 'D'),
    armar(3, 'De garganta chica a grande', ej(T5, 'faja', { pX: 2, pF: 6, qF: 4, qY: 10, d: 4, c: 'cruzada' }), 'C'),
  ];

  // ====================================================================================================================
  // ---------- Idea 6: marcas que vuelven a juntarse ----------
  // Objeto: dos engranajes con un diente marcado cada uno, juntos en el contacto. Cambia: los dientes de B y los dientes que
  // pasan. · Permanece: A de 12 dientes. · Progresa: las vueltas de cada uno. · Se reserva: A de 8 y B de 12 (Predice).
  // · Debe verse: las marcas solo se juntan cuando cada rueda completó vueltas enteras a la vez.
  // B no puede tener 8 dientes en el juego (segunda auditoría, 24 dic): con A de 12 era el par de la Predice con las letras
  // cambiadas, y la lectura mostraba «A: 2 vueltas; B: 3 vueltas», su respuesta.
  const ZA6 = 12;
  const figJ6 = v => mec(g2(ZA6, v.zb), { t: v.p / ZA6, escala: 1, M: 0.09, alto: 6.6, cy: 3.0, x0: 2.6, marcaEn: { A: 90, B: 270 } });
  const juntas = v => v.p > 0 && v.p % ZA6 === 0 && v.p % v.zb === 0;
  const T6 = {
    primera: {
      gen: r => { const za = r.elegir([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 30]), zb = r.elegir([8, 9, 10, 12, 15, 16, 18, 20, 21, 24, 25, 28, 30, 36, 40]); return za !== zb && mcm(za, zb) !== za * zb && mcm(za, zb) !== Math.max(za, zb) ? { za, zb } : null; },
      caso: p => {
        const M = mcm(p.za, p.zb), n = M / p.za;
        const malas = [
          { id: 'cruzadas', valor: p.zb, error: 'RME28', motivo: 'hace que A dé tantas vueltas como dientes tiene B',
            siFuera: `Bien que buscas un múltiplo común. Pero ${p.za} · ${p.zb} = ${p.za * p.zb} es un múltiplo, no el primero: el menor es ${M}.` },
          { id: 'b', valor: M / p.zb, error: 'RMT-RUE-2', motivo: 'da las vueltas de B, no las de A',
            siFuera: `Bien el MCM, ${M}. Pero ${num(M / p.zb)} son las vueltas de B; A tiene ${p.za} dientes.` },
          { id: 'razon', valor: p.zb / p.za, error: 'RMT-RUE-7', motivo: 'da cuántas vueltas da A por cada vuelta de B',
            siFuera: 'Bien que comparas los dientes. Pero la marca de A tiene que volver al contacto: A debe dar vueltas enteras.' },
          { id: 'dientes', valor: M, error: 'RMT-RUE-4', motivo: 'da los dientes que pasan, no las vueltas',
            siFuera: `Bien: pasan ${M} dientes. Pero piden vueltas de A: ${M} / ${p.za}.` },
        ].filter(x => exacto(x.valor) && x.valor > 0 && Math.abs(x.valor - n) > 1e-9).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'primera', p, enun: `Dos engranajes en contacto: A tiene ${p.za} dientes y B, ${p.zb}. Al empezar, un diente marcado de cada uno se toca. ¿Cuántas vueltas da A hasta que las marcas vuelven a tocarse por primera vez?`,
          datos: [DMARCA, DMCM], fig: mec(g2(p.za, p.zb), { marcaEn: { A: 90, B: 270 }, giros: { B: 0 } }), resp: V(n), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de A hasta el primer encuentro de las marcas.' },
            { tipo: 'datos', texto: `La marca de A vuelve al contacto cada ${p.za} dientes; la de B, cada ${p.zb}.` },
            { tipo: 'regla', texto: `Se tocan otra vez cuando los dientes que pasaron son múltiplo de ${p.za} y de ${p.zb} a la vez. La primera vez, el MCM.`, ecuacion: [`MCM(${p.za}; ${p.zb}) = ${M}`] },
            { tipo: 'cuentas', texto: `En ${M} dientes, A da ${M} / ${p.za} vueltas.`, ecuacion: [nA, ` = ${M} / ${p.za} = `, F(num(n))] },
            { tipo: 'sentido', texto: `Y B da ${M} / ${p.zb} = ${num(M / p.zb)}: las dos marcas regresan con vueltas enteras.` },
          ] };
      },
    },
    enesima: {
      gen: r => { const za = r.elegir([6, 8, 9, 10, 12, 15, 16, 18, 20]), zb = r.elegir([9, 10, 12, 14, 15, 16, 18, 20, 24, 25, 30]), k = r.ent(2, 6); return za !== zb && mcm(za, zb) !== za * zb && mcm(za, zb) !== Math.max(za, zb) ? { za, zb, k } : null; },
      caso: p => {
        const M = mcm(p.za, p.zb), n = p.k * M / p.za;
        const malas = [
          { id: 'primera', valor: M / p.za, error: 'RMT-RUE-7', motivo: 'da solo la primera vez',
            siFuera: `Bien la primera vez, ${num(M / p.za)} vueltas. Pero piden la vez número ${p.k}.` },
          { id: 'cruzadas', valor: p.k * p.zb, error: 'RME28', motivo: 'usa el producto en vez del MCM',
            siFuera: `Bien que multiplicas por ${p.k}. Pero el primer encuentro no es a las ${p.zb} vueltas: es el MCM, ${M} dientes.` },
          { id: 'menos', valor: (p.k - 1) * M / p.za, error: 'RMT-RUE-8', motivo: 'cuenta el inicio como un encuentro',
            siFuera: 'Bien el MCM. Pero el inicio no cuenta: el primer encuentro llega después de empezar.' },
          { id: 'b', valor: p.k * M / p.zb, error: 'RMT-RUE-2', motivo: 'da las vueltas de B',
            siFuera: 'Bien los dientes que pasan. Pero esas son las vueltas de B, no las de A.' },
        ].filter(x => exacto(x.valor) && x.valor > 0 && Math.abs(x.valor - n) > 1e-9).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'enesima', p, enun: `Dos engranajes en contacto: A tiene ${p.za} dientes y B, ${p.zb}. Al empezar, sus marcas se tocan. ¿Cuántas vueltas habrá dado A cuando las marcas se toquen por ${ORDINAL[p.k]} vez, sin contar el inicio?`,
          datos: [DMARCA, DMCM], fig: mec(g2(p.za, p.zb), { marcaEn: { A: 90, B: 270 }, giros: { B: 0 } }), resp: V(n), malas,
          pasos: [
            { tipo: 'pide', texto: `Piden las vueltas de A hasta el encuentro número ${p.k}.` },
            { tipo: 'datos', texto: `Las marcas se tocan cada vez que pasa un múltiplo común de ${p.za} y ${p.zb} dientes.` },
            { tipo: 'regla', texto: `El primer encuentro es a los ${M} dientes, el MCM; los siguientes, cada ${M}.`, ecuacion: [`MCM(${p.za}; ${p.zb}) = ${M}`] },
            { tipo: 'cuentas', texto: `Hasta el encuentro ${p.k} pasan ${p.k} · ${M} = ${p.k * M} dientes.`, ecuacion: [nA, ` = ${p.k * M} / ${p.za} = `, F(num(n))] },
            { tipo: 'sentido', texto: `Son ${p.k} veces las ${num(M / p.za)} vueltas del primer encuentro. Cuadra.` },
          ] };
      },
    },
    radios: {
      gen: r => { const ra = r.ent(2, 15), rb = r.ent(3, 20); return ra !== rb && mcm(ra, rb) !== ra * rb && mcm(ra, rb) !== Math.max(ra, rb) ? { ra, rb } : null; },
      caso: p => {
        const M = mcm(p.ra, p.rb), n = M / p.ra;
        const malas = [
          { id: 'cruzadas', valor: p.rb, error: 'RME28', motivo: 'iguala vueltas cruzadas: usa el producto, no el MCM',
            siFuera: 'Bien que buscas un largo común a los dos bordes. Pero el producto de los radios es un múltiplo, no el menor.' },
          { id: 'b', valor: M / p.rb, error: 'RMT-RUE-2', motivo: 'da las vueltas de B',
            siFuera: 'Bien el largo común. Pero esas son las vueltas de B.' },
          { id: 'razon', valor: p.rb / p.ra, error: 'RMT-RUE-7', motivo: 'da la razón de los radios',
            siFuera: 'Bien que comparas los radios. Pero la marca de A tiene que dar vueltas enteras para volver.' },
          { id: 'mcm', valor: M, error: 'RMT-RUE-4', motivo: 'da el MCM de los radios, no las vueltas',
            siFuera: `Bien el MCM, ${M}. Pero falta dividirlo entre el radio de A.` },
        ].filter(x => exacto(x.valor) && x.valor > 0 && Math.abs(x.valor - n) > 1e-9).map(x => Object.assign(x, { texto: V(x.valor) }));
        return { tipo: 'radios', p, enun: `Dos ruedas lisas se tocan y giran sin resbalar: A tiene ${p.ra} cm de radio y B, ${p.rb} cm. Al empezar, sus marcas se tocan. ¿Cuántas vueltas da A hasta que vuelven a tocarse?`,
          datos: ['Una vuelta avanza el borde 2π · r.', 'Las marcas se tocan otra vez cuando el borde avanzó un múltiplo del largo de una vuelta de cada rueda.', DMCM], fig: mec(p2(p.ra, p.rb, 'contacto'), { marcaEn: { A: 90, B: 270 }, giros: { B: 0 } }), resp: V(n), malas,
          pasos: [
            { tipo: 'pide', texto: 'Piden las vueltas de A hasta el primer encuentro.' },
            { tipo: 'datos', texto: `Una vuelta de A avanza ${2 * p.ra}π cm; una de B, ${2 * p.rb}π cm.` },
            { tipo: 'regla', texto: `Se tocan cuando el borde avanzó un múltiplo de los dos largos. El menor es 2π por el MCM de los radios: MCM(${p.ra}; ${p.rb}) = ${M}, así que ${2 * M}π cm.`, ecuacion: [`2π · ${M} = ${2 * M}π cm`] },
            { tipo: 'cuentas', texto: `En ${2 * M}π cm, A da ${2 * M}π / ${2 * p.ra}π vueltas; π se va con π.`, ecuacion: [nA, ` = ${2 * M}π / ${2 * p.ra}π = `, F(num(n))] },
            { tipo: 'sentido', texto: `B da ${2 * M}π / ${2 * p.rb}π = ${num(M / p.rb)} vueltas: las dos, enteras. Cuadra.` },
          ] };
      },
    },
  };
  const ORDINAL = { 2: 'segunda', 3: 'tercera', 4: 'cuarta', 5: 'quinta', 6: 'sexta' };
  const DMARCA = 'Las marcas vuelven a tocarse cuando los dientes que pasaron son múltiplo de los de A y de los de B.';
  const DMCM = 'MCM: el menor número, mayor que 0, que es múltiplo de los dos.';
  const TIPOS6 = ['primera', 'enesima', 'radios'];
  usar('primera', { za: 8, zb: 12 });
  const marcas = {
    id: 'marcas',
    titulo: 'Marcas que vuelven a juntarse',
    pregunta: '¿Cuándo vuelven a tocarse dos marcas de ruedas que giran juntas?',
    temas: ['Coincidencias de marcas', 'Número de vueltas'],
    pieza: PZ,
    aprendizaje: 'Dos marcas vuelven a tocarse cuando por el contacto pasó un múltiplo de los dientes de cada rueda; la primera vez, el MCM.',
    actividad: 'Hacer pasar dientes por el contacto hasta que las dos marcas vuelvan a tocarse.',
    lee: {
      tarjetas: [
        { titulo: 'Dos dientes marcados', texto: 'Un mecánico pinta un diente de cada engranaje justo donde se tocan. Al girar, cada marca se va y vuelve. Quiere saber cuándo vuelven a encontrarse en el contacto.',
          pieza: PZ, dibujo: mec(g2(12, 9), { marcaEn: { A: 90, B: 270 }, escala: 1, M: 0.09, alto: 6.6, cy: 3.0, x0: 2.6, giros: { A: 0, B: 0 } }) },
        { titulo: 'Coincidir', texto: 'Dos marcas coinciden cuando están las dos en el contacto a la vez. Cada marca vuelve al contacto cada vez que su rueda completa una vuelta.' },
        { titulo: 'Qué mirar al jugar', texto: 'Haz pasar dientes por el contacto, de tres en tres. Mira cuándo vuelve cada marca y cuándo vuelven las dos juntas.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El engranaje A tiene 12 dientes y el B, los que elijas. Sus marcas se tocan al empezar. Haz pasar dientes por el contacto.',
      mision: { texto: 'Haz que las dos marcas vuelvan a tocarse por primera vez.',
        logrado: v => juntas(v) && v.p === mcm(ZA6, v.zb),
        bien: ['Listo: las marcas se tocan otra vez. Cuenta las vueltas que dio cada engranaje.'] },
      voz: 'Cada marca vuelve con una vuelta entera.',
      leyenda: [
        { s: O('A'), t: 'engranaje de 12 dientes' },
        { s: Q('B'), t: 'engranaje que tú eliges' },
        { s: '●', t: 'marca pintada en un diente' },
      ],
      controles: [
        { id: 'zb', etiqueta: 'Dientes de B', inicio: 9, opciones: [9, 10, 15, 16, 18].map(z => ({ valor: z, texto: String(z) })) },
        { id: 'p', etiqueta: 'Dientes que pasaron', min: 0, max: 72, paso: 3, inicio: 0, decimales: 0 },
      ],
      dibujo: v => enVentana('marcas', figJ6(v)),
      lectura: v => [O(`A: ${V(v.p / ZA6)}`), '; ', Q(`B: ${V(v.p / v.zb)}`), juntas(v) ? '; las marcas se tocan' : ''],
      minimo: 4,
    },
    predice: {
      pregunta: 'Otros dos engranajes: A tiene 8 dientes y B, 12. Al empezar, sus marcas se tocan. ¿Cuántas vueltas da A hasta que las marcas vuelven a tocarse por primera vez?',
      datos: ['A: 8 dientes.', 'B: 12 dientes.', 'Las marcas se tocan al empezar.'],
      voz: 'Cada marca necesita vueltas enteras.',
      opciones: [
        { id: 'cruzadas', texto: '12 vueltas', error: 'RME28', siFuera: 'Bien que buscas un número de dientes que sirva a los dos. Pero 8 · 12 = 96 sirve, aunque no es el primero: antes, con 24 dientes, ya se tocan.' },
        { id: 'b', texto: '2 vueltas', error: 'RMT-RUE-2', siFuera: 'Bien que la marca de B vuelve después de 2 vueltas. Pero esas son las vueltas de B; A, con menos dientes, da más.' },
        { id: 'razon', texto: '1,5 vueltas', error: 'RMT-RUE-7', siFuera: 'Bien que A da 1,5 vueltas por cada vuelta de B. Pero con media vuelta la marca de A queda lejos del contacto.' },
        { id: 'c', texto: '3 vueltas', correcta: true },
      ],
      dibujo: mec(g2(8, 12), { marcaEn: { A: 90, B: 270 }, giros: { B: 0 } }),
      revelar: mec(g2(8, 12), { t: 3, marcaEn: { A: 90, B: 270 }, pie: 'Pasaron 24 dientes' }),
      coincide: 'Coincide: la marca de A vuelve cada 8 dientes y la de B cada 12; juntas, a los 24 dientes: 3 vueltas de A.',
      noCoincide: 'Contemos cada cuántos dientes vuelve cada marca.',
    },
    mira: {
      haz: ['Anota las vueltas de B', 'Busca el número que coincide', 'Cuenta las vueltas de cada una'],
      pieza: PZ,
      datos: mec(g2(8, 12), { t: 3, marcaEn: { A: 90, B: 270 } }).datos,
      voz: 'Busca el primer múltiplo común.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La marca de A vuelve al contacto cada vez que pasan 8 dientes:', ecuacion: ['8, 16, 24, 32…'] },
        { estado: { corte: 0 }, texto: 'La de B vuelve cada 12 dientes:', ecuacion: ['12, 24, 36…'] },
        { estado: { corte: 0 }, texto: 'Las dos están a la vez en el contacto a los 24 dientes, el primer número que está en las dos listas: el MCM.', ecuacion: ['MCM(8; 12) = 24'] },
        { estado: { corte: 0 }, texto: 'En 24 dientes, A da 24 / 8 = 3 vueltas y B da 24 / 12 = 2.', ecuacion: [nA, ' = 24 / 8 = 3'] },
      ],
    },
    regla: {
      texto: 'Dos marcas que se tocan al empezar vuelven a tocarse cuando los dientes que pasaron son múltiplo de los de A y de los de B. La primera vez pasan el MCM de los dos, y A da ese MCM entre sus dientes. Con ruedas lisas se usan los radios: el MCM de los radios entre el radio de A.',
      ecuacion: [nA, ' = ', { llave: ['MCM(', zA, '; ', zB, ')'], nota: 'primer encuentro' }, ' / ', zA],
      dibujo: mec(g2(8, 12), { t: 3, marcaEn: { A: 90, B: 270 } }),
      condicion: 'los dientes encajan sin saltar y el inicio no cuenta como encuentro; para el encuentro número k (el segundo, el tercero…) pasan k veces el MCM.',
      voz: 'El primer múltiplo común.',
    },
    resuelve: { pieza: PZ, generar(s) { return resuelveDe(casoAzar(T6, TIPOS6[s % 3], s, 'r')); } },
    // Ahora tú, por tipos (semilla % 3): primera · enesima · radios.
    ahoraTu: { pieza: PZ, voz: 'Busca el menor múltiplo común.', generar(s) { return ahoraDe(casoAzar(T6, TIPOS6[s % 3], s, 'a')); } },
  };
  marcas.ejemplos = [
    armar(1, 'Seis y nueve', ej(T6, 'primera', { za: 6, zb: 9 })),
    armar(1, 'Diez y quince', ej(T6, 'primera', { za: 10, zb: 15 })),
    armar(1, 'Ruedas de 4 y 6', ej(T6, 'radios', { ra: 4, rb: 6 })),
    armar(1, 'Doce y dieciocho', ej(T6, 'primera', { za: 12, zb: 18 })),
    armar(1, 'Ruedas de 6 y 9', ej(T6, 'radios', { ra: 6, rb: 9 })),
    armar(2, 'La segunda vez', ej(T6, 'enesima', { za: 8, zb: 12, k: 2 })),
    armar(2, 'Catorce y veintiuno', ej(T6, 'primera', { za: 14, zb: 21 })),
    armar(2, 'La tercera vez', ej(T6, 'enesima', { za: 10, zb: 25, k: 3 })),
    armar(2, 'Ruedas de 10 y 4', ej(T6, 'radios', { ra: 10, rb: 4 })),
    armar(2, 'Dieciséis y veinte', ej(T6, 'primera', { za: 16, zb: 20 })),
    armar(3, 'La quinta vez', ej(T6, 'enesima', { za: 12, zb: 18, k: 5 }), 'D'),
    armar(3, 'Veinticuatro y treinta', ej(T6, 'primera', { za: 24, zb: 30 }), 'B'),
    armar(3, 'Ruedas de 12 y 15', ej(T6, 'radios', { ra: 12, rb: 15 }), 'E'),
    armar(3, 'La sexta vez', ej(T6, 'enesima', { za: 16, zb: 24, k: 6 }), 'A'),
    armar(3, 'Doce y quince', ej(T6, 'primera', { za: 12, zb: 15 }), 'C'),
  ];

  const IDEAS = [engranajes, faja, mismoEje, cadena, cuerdas, marcas];
  // ====================================================================================================================
  // ---------- Laboratorio ----------
  // La mesa 3D de la Mesa 3.0 («El taller de ruedas», nucleo/engranajes3d.js) va primera, con sus ids, controles y retos de
  // antes; solo cambian los colores de C y D, que pasan a tinta como en la teoría (segunda auditoría, 24 dic). Las otras dos
  // mesas de antes siguen sobre rm-plano con sus ids; solo cambian sus colores (C en tinta: sin verde junto al naranja).
  const LAB = (function () {
  const f = (n, d = 2) => Kit.formatear(n, d);
  const v = x => `${f(x, 2)} ${Math.abs(x - 1) < 1e-9 ? 'vuelta' : 'vueltas'}`;
  const nB_ = { sub: [{ v: 'c-i', t: 'n' }, 'B'] }, nC_ = { sub: ['n', 'C'] };
  const PLANO = () => Kit.piezas['rm-plano'];
  const enPx = (datos, ux, uy) => { const g = PLANO().geometria(datos); return { x: g.X(ux), y: g.Y(uy) }; };
  const aU = (datos, pt) => { const g = PLANO().geometria(datos); return { x: (pt.x - g.X(0)) / g.k, y: (pt.y - g.Y(0)) / g.k }; };
  const manijaRueda = (id, etiqueta, color, hacer, i, ctl, aValor) => ({ id, etiqueta, color,
    donde: val => { const d = hacer(val), c = d.circulos[i]; return enPx(d, c.x, c.y - c.r); },
    mover: (pt, val) => { const d = hacer(val), c = d.circulos[i]; return { [ctl]: aValor(c.y - aU(d, pt).y, val) }; } });
  function engranajesPlano(lista, extra = {}) {
    const rs = lista.map(g => g.z / extra.K), gap = 0.22;
    const ancho = rs.reduce((m, r, i) => m + 2 * r + (i ? gap : 0), 0);
    let x = 5 - ancho / 2;
    const circulos = lista.map((g, i) => {
      const r = rs[i]; x += r;
      const c = { x, y: 2.6, r, dientes: g.z, color: g.color, giro: i % 2 ? -1 : 1, rotulo: g.nombre, en: [x, 2.6 + 0.15] };
      x += r + gap; return c;
    });
    return { ancho: 10, alto: 6.2, circulos,
      textos: lista.map((g, i) => ({ x: circulos[i].x, y: 4.75 + 0.65 * i, t: `${g.z} d · ${f(g.n, 2)} v`, color: g.color })), pie: extra.pie };
  }
  function fajaPlano(ra, rb, cruzada, extra = {}) {
    const k = extra.escala, xa = 2.6, xb = 7.4, y = 2.6, RA = ra * k, RB = rb * k;
    const lineas = cruzada
      ? [{ de: [xa, y - RA], a: [xb, y + RB], grosor: 'variable' }, { de: [xa, y + RA], a: [xb, y - RB], grosor: 'variable' }]
      : [{ de: [xa, y - RA], a: [xb, y - RB], grosor: 'variable' }, { de: [xa, y + RA], a: [xb, y + RB], grosor: 'variable' }];
    return { ancho: 10, alto: 6.2, k,
      circulos: [{ x: xa, y, r: RA, color: 'o', giro: 1, rotulo: 'A', en: [xa, y + 0.15] }, { x: xb, y, r: RB, color: 'i', giro: cruzada ? -1 : 1, rotulo: 'B', en: [xb, y + 0.15] }],
      lineas, textos: [{ x: xa, y: 5.25, t: `r = ${f(ra)} cm`, color: 'o' }, { x: xb, y: 5.25, t: `r = ${f(rb)} cm`, color: 'i' }] };
  }
  // Mesa 1: tren de tres engranajes con los tres tamaños libres: el del medio cambia sus vueltas, pero no las de C.
  const KL = 22;
  const pasan = val => val.za * 6, vueltasB = val => pasan(val) / val.zb, vueltasC = val => pasan(val) / val.zc;
  const tren = val => engranajesPlano([{ z: val.za, n: 6, color: 'o', nombre: 'A' }, { z: val.zb, n: vueltasB(val), color: 'i', nombre: 'B' }, { z: val.zc, n: vueltasC(val), nombre: 'C' }], { K: KL, pie: `Pasan ${pasan(val)} dientes por cada contacto` });
  const todos = ctr => ctr.reduce((casos, c) => casos.flatMap(x => (c.opciones ? c.opciones.map(o => o.valor)
    : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso)).map(y => Object.assign({}, x, { [c.id]: y }))), [{}]);
  const mesaTren = {
    id: 'tren-de-engranajes', titulo: 'Tren de tres engranajes', pieza: 'rm-plano',
    consigna: 'A da 6 vueltas. Agranda o achica cada engranaje desde arriba. Mira qué cambia en C cuando solo tocas B.',
    controles: [
      { id: 'za', etiqueta: 'Dientes de A', min: 10, max: 35, paso: 5, inicio: 20, decimales: 0, color: 'c-o' },
      { id: 'zb', etiqueta: 'Dientes de B', min: 10, max: 35, paso: 5, inicio: 10, decimales: 0, color: 'c-i' },
      { id: 'zc', etiqueta: 'Dientes de C', min: 10, max: 35, paso: 5, inicio: 30, decimales: 0 },
    ],
    dibujo: val => ({ datos: tren(val), estado: {} }),
    lectura: val => [nB_, ` = ${f(vueltasB(val), 2)}`, '   ·   ', nC_, ` = ${f(vueltasC(val), 2)}; C gira como A`],
    invitaciones: [
      { texto: 'Haz que C dé exactamente 9 vueltas.', logrado: val => Math.abs(vueltasC(val) - 9) < 1e-9,
        bien: 'Nueve vueltas: C tiene dos tercios de los dientes de A.' },
      { texto: 'Guarda dos casos que solo cambien B y compara las vueltas de C.',
        logrado: (val, guardados) => guardados.some((a, i) => guardados.some((b, j) => j > i && a.za === b.za && a.zc === b.zc
          && a.zb !== b.zb && Math.abs(vueltasC(a) - vueltasC(b)) < 1e-9)),
        bien: 'B cambió sus vueltas y C no: el engranaje del medio no decide.' },
      { texto: 'Busca el caso en que B dé más vueltas.', logrado: val => Math.abs(vueltasB(val) - MAX_B) < 1e-9,
        bien: 'A grande y B chico: cada vuelta de A le pasa muchos dientes.' },
      { texto: 'Haz que A y C den las mismas vueltas, con B de otro tamaño.', logrado: val => Math.abs(vueltasC(val) - 6) < 1e-9 && val.zb !== val.za,
        bien: 'Mismos dientes, mismas vueltas. Y C gira como A: hubo dos contactos.' },
    ],
    arrastres: [['a', 'za', 'c-o', 0], ['b', 'zb', 'c-i', 1], ['c', 'zc', undefined, 2]].map(([id, ctl, color, i]) =>
      manijaRueda('borde-' + id, `tamaño del engranaje ${id.toUpperCase()}`, color, tren, i, ctl, r => r * KL)),
  };
  // Mesa 2: faja libre: los dos radios, las vueltas de A y el tipo de faja.
  const EF = 0.3;
  const fajaLibre = val => fajaPlano(val.ra, val.rb, val.c === 'cruzada', { escala: EF });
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
      { texto: 'Haz que A y B den las mismas vueltas.', logrado: val => Math.abs(vueltasFaja(val) - val.na) < 1e-9,
        bien: 'Solo con radios iguales: la faja iguala el borde, no las vueltas.' },
      { texto: 'Consigue que B dé 21 vueltas.', logrado: val => Math.abs(vueltasFaja(val) - 21) < 1e-9,
        bien: 'Rueda chica, muchas vueltas: lleva el mismo borde con poco radio.' },
      { texto: 'Haz que B gire al revés que A y dé menos vueltas.', logrado: val => val.c === 'cruzada' && vueltasFaja(val) < val.na,
        bien: 'La faja cruzada invierte, y B más grande gira más lento.' },
      { texto: 'Busca el caso en que B dé menos vueltas.', logrado: val => Math.abs(vueltasFaja(val) - MIN_FAJA) < 1e-9,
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
      const letra = w => (w.color ? { v: w.color, t: w.nombre } : w.nombre), A = letra(a), Z = letra(z);   // C y D, en tinta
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
  const MAX_B = Math.max(...todos(mesaTren.controles).map(vueltasB));
  const MIN_FAJA = Math.min(...todos(mesaFaja.controles).map(vueltasFaja));
  return { mesaTaller, mesaTren, mesaFaja };
  })();

  // ====================================================================================================================
  // ---------- Glosario ----------
  // Las palabras que la unidad estrena en el curso. Cada idea estrena de 2 a 4 con «simple»; los ejemplos no traen la
  // respuesta de ninguna predicción. «vuelta», «eje» y «bloque» van con local: true (en el curso ya significan otra cosa: la vuelta
  // de un bucle, la línea de giro de un dado y el bloque de un ordenamiento).
  const GLOSARIO = [
    // Idea 1
    { termino: 'engranaje', formas: ['engranaje', 'engranajes'], simple: 'Una rueda con dientes que empuja a otra rueda con dientes.',
      def: 'Rueda con dientes que encajan en los de otra para pasarle el giro.', ver: ['diente', 'punto de contacto'],
      ejemplos: ['Una bicicleta tiene engranajes: el plato y el piñón.', 'Dos engranajes que se tocan giran en sentidos contrarios.', 'Un reloj de cuerda tiene engranajes chicos y grandes.'] },
    { termino: 'diente', simbolo: 'z', formas: ['diente', 'dientes'], simple: 'Cada punta del borde de un engranaje.',
      def: 'Cada saliente del borde de una rueda dentada; se cuentan para comparar giros.', ver: ['engranaje'],
      ejemplos: ['Un engranaje de 20 dientes tiene 20 puntas en su borde.', 'En una vuelta pasan todos los dientes por el contacto.', 'Los dientes de dos engranajes encajan uno a uno.'] },
    { termino: 'punto de contacto', formas: ['punto de contacto', 'contacto'], simple: 'El lugar donde se tocan dos ruedas.',
      def: 'Donde se tocan dos ruedas; por ahí pasa la misma cantidad de borde o de dientes de cada una.', ver: ['engranaje'],
      ejemplos: ['Por el punto de contacto pasan los dientes de las dos ruedas.', 'Una marca está en el contacto cuando toca a la otra rueda.', 'Dos ruedas con faja no tienen punto de contacto entre ellas.'] },
    { termino: 'sentido de giro', formas: ['sentido de giro', 'sentidos de giro', 'sentido'], simple: 'Hacia dónde gira una rueda: como el reloj o al revés.',
      def: 'Hacia dónde gira una rueda: horario, como las agujas del reloj, o antihorario.', ver: ['sentido horario', 'sentido antihorario'],
      ejemplos: ['La flecha curva de una rueda muestra su sentido de giro.', 'Un contacto entre dos engranajes invierte el sentido de giro.', 'Dos ruedas en un mismo eje tienen el mismo sentido de giro.'] },
    { termino: 'sentido horario', formas: ['sentido horario', 'horario'], def: 'Giro como el de las agujas del reloj: por arriba, de izquierda a derecha.', ver: ['sentido de giro'],
      ejemplos: ['Las agujas de un reloj giran en sentido horario.', 'Una tapa de frasco se cierra en sentido horario.', 'Si A gira en sentido horario, la rueda que la toca gira al revés.'] },
    { termino: 'vuelta', local: true, formas: ['vuelta', 'vueltas'], def: 'Giro completo de una rueda: su marca regresa al mismo lugar.', ver: ['marca'],
      ejemplos: ['En una vuelta, la marca de la rueda regresa arriba.', 'Media vuelta deja la marca al otro lado.', 'Una rueda de 20 dientes pasa sus 20 dientes en una vuelta.'] },
    { termino: 'marca', formas: ['marca', 'marcas'], def: 'Punto pintado en el borde de una rueda para contar sus vueltas.', ver: ['vuelta'],
      ejemplos: ['La marca de una rueda vuelve a su lugar en cada vuelta.', 'Dos marcas pueden tocarse en el punto de contacto.', 'Con la marca se cuentan las vueltas sin perderse.'] },
    { termino: 'manivela', formas: ['manivela', 'manivelas'], def: 'Brazo con mango que se gira con la mano para hacer girar una rueda.',
      ejemplos: ['Un molino de mano tiene una manivela.', 'La manivela gira con la rueda a la que está pegada.', 'Un sacapuntas de mesa se gira con una manivela.'] },
    { termino: 'inversamente proporcional', formas: ['inversamente proporcional', 'inversamente proporcionales', 'relación inversa'],
      def: 'Cuando una cantidad crece y la otra baja a la vez, de modo que su producto no cambia.', ver: ['diente'],
      ejemplos: ['Dientes y vueltas son inversamente proporcionales: 20 por 6 y 40 por 3 dan 120.', 'Con el doble de dientes, la mitad de vueltas.', 'Radio y vueltas con faja también: 4 por 9 y 6 por 6 dan 36.'] },
    { termino: 'contacto interior', def: 'Cuando una rueda dentada gira por dentro de otra más grande; ahí el giro no se invierte.', ver: ['sentido de giro'],
      ejemplos: ['En un contacto interior, las dos ruedas giran hacia el mismo lado.', 'Un engranaje con dientes por dentro permite un contacto interior.', 'Por fuera, en cambio, el giro se invierte.'] },
    // Idea 2
    { termino: 'faja', formas: ['faja', 'fajas'], simple: 'Una correa cerrada que une dos ruedas.',
      def: 'Correa cerrada que rodea dos ruedas y pasa el giro de una a otra sin resbalar.', ver: ['faja abierta', 'faja cruzada', 'polea'],
      ejemplos: ['El motor de un auto mueve otras piezas con una faja.', 'Una faja que patina pasa menos giro.', 'La faja avanza lo mismo en las dos poleas.'] },
    { termino: 'faja abierta', simple: 'Una faja que rodea las dos poleas por fuera.',
      def: 'Correa que rodea las dos ruedas por fuera, sin cruzarse: giran en el mismo sentido.', ver: ['faja cruzada'],
      ejemplos: ['Con faja abierta, las dos poleas giran hacia el mismo lado.', 'La cadena de una bicicleta va como una faja abierta.', 'Una faja abierta no forma una X.'] },
    { termino: 'faja cruzada', simple: 'Una faja que se cruza en forma de X entre las poleas.',
      def: 'Correa que se cruza en forma de X entre las dos ruedas: giran en sentidos opuestos.', ver: ['faja abierta'],
      ejemplos: ['Con faja cruzada, una polea gira al revés que la otra.', 'La faja cruzada sale por arriba de una polea y entra por abajo a la otra.', 'Dos fajas cruzadas seguidas devuelven el giro al sentido de la primera.'] },
    { termino: 'largo de borde', formas: ['largo de borde', 'largos de borde'], simple: 'Lo que recorre un punto del borde al girar la rueda.',
      def: 'Lo que avanza un punto del filo de una rueda: 2πr por cada vuelta.', ver: ['faja'],
      ejemplos: ['Una rueda de 5 cm de radio avanza 10π cm de borde por vuelta.', 'Dos vueltas avanzan el doble de largo de borde.', 'Con faja, el largo de borde es el mismo en las dos poleas.'] },
    { termino: 'polea', formas: ['polea', 'poleas'], def: 'Rueda con un canal en el borde por donde pasa una faja o una cuerda.', ver: ['faja'],
      ejemplos: ['La de un pozo sube el balde tirando de la cuerda.', 'Un motor tiene una polea en su eje.', 'Una polea grande avanza más borde por vuelta que una chica.'] },
    // Idea 3
    { termino: 'mismo eje', simple: 'Ruedas pegadas a una misma barra, que giran juntas.',
      def: 'Ruedas pegadas a la misma barra de giro: dan siempre las mismas vueltas.', ver: ['eje', 'polea doble'],
      ejemplos: ['El piñón y la rueda de atrás de una bicicleta van en un mismo eje.', 'Dos poleas en un mismo eje giran hacia el mismo lado.', 'En un mismo eje, la rueda grande avanza más borde que la chica.'] },
    { termino: 'eje', local: true, formas: ['eje', 'ejes'], def: 'Barra sobre la que gira una rueda; lo que está pegado a ella gira con ella.', ver: ['mismo eje'],
      ejemplos: ['La rueda de una carretilla gira en su eje.', 'Una polea doble tiene sus dos ruedas en un solo eje.', 'Si una rueda gira suelta en su eje, no gira con él.'] },
    { termino: 'cadena', formas: ['cadena', 'cadenas'], simple: 'Una correa de eslabones que une dos ruedas dentadas.',
      def: 'Correa de eslabones que une dos ruedas dentadas: pasan los mismos dientes por las dos.', ver: ['plato', 'piñón'],
      ejemplos: ['La cadena de una bicicleta une el plato con el piñón.', 'Con una cadena, las dos ruedas giran hacia el mismo lado.', 'Una cadena no resbala: los dientes la sujetan.'] },
    { termino: 'plato', formas: ['plato', 'platos'],
      def: 'En la bicicleta, la rueda dentada grande que mueven los pedales.', ver: ['piñón', 'cadena'],
      ejemplos: ['Una pedalada es una vuelta del plato.', 'Un plato de 44 dientes pasa 44 dientes por vuelta.', 'Las bicicletas de montaña tienen platos de varios tamaños.'] },
    { termino: 'piñón', formas: ['piñón', 'piñones'], simple: 'La rueda dentada chica, en el eje de la rueda de atrás.',
      def: 'Rueda dentada chica; en la bicicleta va en el eje de la rueda de atrás.', ver: ['plato', 'mismo eje'],
      ejemplos: ['Un piñón de 11 dientes gira más rápido que uno de 22.', 'El piñón y la rueda de atrás dan las mismas vueltas.', 'Al cambiar de piñón, cambia lo que avanza cada pedalada.'] },
    { termino: 'polea doble', formas: ['polea doble', 'poleas dobles'], def: 'Dos poleas de distinto tamaño pegadas a un mismo eje: giran juntas.', ver: ['mismo eje', 'garganta'],
      ejemplos: ['Una polea doble puede tener una rueda de 2 cm y otra de 6 cm.', 'Las dos ruedas de una polea doble dan las mismas vueltas.', 'Un torno de obra puede usar una polea doble.'] },
    // Idea 4
    { termino: 'tren de ruedas', formas: ['tren de ruedas', 'trenes de ruedas', 'tren de engranajes'], simple: 'Varias ruedas seguidas que se pasan el giro.',
      def: 'Ruedas unidas una tras otra, por contacto, faja o eje, que llevan el giro de la primera a la última.', ver: ['unión'],
      ejemplos: ['Un reloj de pared tiene un tren de engranajes.', 'En un tren de ruedas, el giro se sigue unión por unión.', 'Un tren de ruedas puede hacer girar la última más rápido o más lento.'] },
    { termino: 'unión', formas: ['unión', 'uniones'], simple: 'La manera en que se unen dos ruedas seguidas.',
      def: 'Cómo se unen dos ruedas seguidas: se tocan, van por faja o cadena, o van en un mismo eje.', ver: ['tren de ruedas'],
      ejemplos: ['Una faja cruzada es una unión que invierte el giro.', 'Un eje es una unión que copia las vueltas.', 'Entre cuatro ruedas en fila hay tres uniones.'] },
    { termino: 'engranaje intermedio', formas: ['engranaje intermedio', 'engranajes intermedios', 'engranaje del medio'], simple: 'Un engranaje que está entre otros dos y toca a ambos.', def: 'Engranaje entre otros dos, que toca a los dos: cambia el sentido, pero no la cuenta entre ellos.', ver: ['tren de ruedas'],
      ejemplos: ['Con un engranaje intermedio, la primera y la última giran igual.', 'Un engranaje intermedio grande o chico deja igual las vueltas de la última.', 'Dos engranajes intermedios seguidos invierten el giro dos veces.'] },
    // Idea 5
    { termino: 'garganta', formas: ['garganta', 'gargantas'], simple: 'El canal de una polea donde se enrolla la cuerda.',
      def: 'Canal del borde de una polea donde se enrolla una cuerda o se apoya una faja.', ver: ['polea doble'],
      ejemplos: ['Una garganta de 3 cm de radio enrolla 6π cm por vuelta.', 'En una polea doble hay dos gargantas.', 'La cuerda no se sale de la garganta.'] },
    { termino: 'bloque', local: true, formas: ['bloque', 'bloques'], simple: 'Un peso colgado de una cuerda.',
      def: 'Peso que cuelga de una cuerda; sube si la cuerda se enrolla y baja si se suelta.', ver: ['garganta'],
      ejemplos: ['Un balde con arena es un bloque que sube con la cuerda.', 'Si la cuerda se suelta 5 cm, el bloque baja 5 cm.', 'Dos bloques en una polea doble se mueven a la vez.'] },
    { termino: 'enrollar', formas: ['enrollar', 'enrolla', 'enrolló', 'enrollan', 'enrollada', 'enrollado'], def: 'Envolver una cuerda en la garganta de una polea al girarla.', ver: ['garganta'],
      ejemplos: ['Al enrollar la cuerda, el balde sube.', 'Una vuelta enrolla 2π por el radio de cuerda.', 'Al girar al revés, la cuerda se suelta en vez de enrollarse.'] },
    // Idea 6
    { termino: 'coincidir', formas: ['coincidir', 'coinciden', 'coincidencia'], simple: 'Estar en el mismo lugar a la vez.',
      def: 'Estar dos marcas a la vez en el mismo lugar, como el punto de contacto.', ver: ['múltiplo común'],
      ejemplos: ['Dos marcas coinciden cuando las dos están en el contacto.', 'Al empezar, las marcas pueden coincidir.', 'Dos ruedas iguales hacen coincidir sus marcas en cada vuelta.'] },
    { termino: 'múltiplo común', formas: ['múltiplo común', 'múltiplos comunes'], simple: 'Un número que está en la lista de múltiplos de los dos.',
      def: 'Número que es múltiplo de dos números a la vez.', ver: ['coincidir'],
      ejemplos: ['30 es múltiplo común de 5 y de 6.', 'Los múltiplos comunes de 4 y 6 son 12, 24, 36…', 'El producto de dos números siempre es un múltiplo común.'] },
  ];

  // Historia (regla 5; segunda auditoría, 24 dic): cada dato cotejado con dos textos abiertos y leídos en arxiv.org.
  //   Garrett (2012), arXiv:1211.5487: el naufragio junto a la isla de Anticitera, las piezas de bronce reconocidas en
  //     1902 como engranajes y «Recent X-ray tomography of the parts has revealed […] 30 bronze gears».
  //   Szigety y Arenas (2025), arXiv:2504.00327: «a mechanical astronomical instrument discovered in an ancient
  //     shipwreck in the early 20th century»; «twenty centuries underwater […] incomplete and fragmented»; indicadores
  //     movidos por engranajes que mostraban «the positions of the Moon and the Sun». Ese texto dice que no hay acuerdo
  //     sobre cuándo se construyó: por eso no va el siglo (antes decía «fines del siglo II a. C.», sin fuente abierta).
  // Salieron «En 2006, Freeth y su equipo…» y su enlace a Nature, que no se pudo abrir desde la sesión.
  const HISTORIA = {
    texto: 'El mecanismo de Anticitera es un instrumento astronómico antiguo, hallado a inicios del siglo XX en un barco hundido junto a la isla griega de Anticitera. Pasó unos veinte siglos bajo el mar. Las imágenes de rayos X de sus fragmentos mostraron unos 30 engranajes de bronce, que movían indicadores de la Luna y el Sol. Aquí simplificamos a ruedas ideales y preguntamos qué comparten dos ruedas unidas.',
    pregunta: '¿Qué comparten dos ruedas que se tocan?',
    fuente: { titulo: 'Garrett (2012), Hanny’s Voorwerp and the Antikythera Mechanism · arXiv:1211.5487; Szigety y Arenas (2025), arXiv:2504.00327', url: 'https://arxiv.org/abs/1211.5487' },
  };

  return {
    unidad: 'razonamiento-matematico.ruedas-poleas-engranajes',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-ruedas.js', '/nucleo/kit/piezas/rm-plano.js', '/nucleo/engranajes3d.js', '/nucleo/kit/piezas/rm-engranajes-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-recreo.js', '/contenido/escenas/razonamiento-matematico/ruedas-poleas-engranajes.js'],
    // Las letras de la unidad (docs/teoria.md §5): una magnitud por letra, siempre con el mismo color.
    letras: {
      n: 'las vueltas de una rueda',
      z: 'los dientes de un engranaje',
      r: 'el radio de una rueda, una polea o una garganta',
      L: 'el largo que avanza el borde, la faja o la cuerda',
      k: 'el número de la vez que se juntan las marcas',
    },
    glosario: GLOSARIO,
    glosarioSin: ['horario'],
    // Laboratorio: el taller de ruedas en 3D (Mesa 3.0, primera), el tren de tres engranajes y la faja libre.
    laboratorio: [LAB.mesaTaller, LAB.mesaTren, LAB.mesaFaja],
    historia: HISTORIA,
    laboratorioIdeas: {
      'taller-de-ruedas': ['engranajes', 'faja', 'mismo-eje', 'cadena'],
      'tren-de-engranajes': ['cadena'],
      'faja-libre': ['faja'],
    },
    ideas: IDEAS,
    // Para la prueba de la unidad: el motor y las cuentas de los ejemplos.
    _motor: { resolver, mcm, CUENTAS, casoAzar, T: { engranajes: T1, faja: T2, 'mismo-eje': T3, cadena: T4, cuerdas: T5, marcas: T6 },
      TIPOS: { engranajes: TIPOS1, faja: TIPOS2, 'mismo-eje': TIPOS3, cadena: TIPOS4, cuerdas: TIPOS5, marcas: TIPOS6 } },
  };
});
