/*
 * Teoría de «Líquidos, sólidos y cambios de estado» (quimica.liquidos-y-solidos). Molde: docs/teoria.md y
 * docs/molde-unidad.md; unidad modelo: contenido/teoria/quimica/gases.js. Compañera: Bruna (castora).
 *
 * Etapa 12 del plan de calidad (3 dic 2026), con criterio delegado (docs/metodo/unidad/etapa-delegada.md y
 * lecciones-e10-e11.md). Propuesta: docs/etapa12/propuesta-quimica.md. Quinta unidad de la rama «Cálculos químicos».
 * Seis ideas, una por tema del catálogo, en este orden y con estos id: 1 «Sólido, líquido y gas» (`orden-y-libertad`,
 * otra Predice), 2 «Sólidos cristalinos y amorfos» (`cristales`, nueva), 3 «Tensión superficial y viscosidad»
 * (`capilaridad`, otra Predice), 4 «Hervir es igualar la presión» (`presion-vapor`, otra Predice), 5 «El mapa de las
 * fases» (`diagrama-fases`, otra Predice) y 6 «Aire húmedo y gas sobre agua» (`gas-humedo`, la misma pregunta y los
 * mismos ids de opción, con otros números).
 *
 * Regla 1: las presiones de vapor, las temperaturas de ebullición, las fases y las celdas salen del motor de la escena
 * (plantillas/liquidos-y-solidos/motor.js: presionVapor, ebullicion, presionCurva, temperaturaCurva, fase, celda) o de
 * cuentas de este archivo; «Ahora tú» sale del motor de la práctica (plantillas/liquidos-practica/motor.js, construir),
 * el mismo que usa su generador. Cuentas rehechas aparte (scratchpad e12/quimica/verif/).
 *
 * Tabla de letras (propuesta §7, también en `letras`): P presión (mmHg o atm), con P_vapor, P_externa, P_sat, P_total y
 * P_seco; T temperatura en °C (en Estado gaseoso T es la absoluta; aquí no se usa ninguna ley de los gases y los
 * diagramas se leen en °C, como en los libros), T_eb temperatura de ebullición; HR humedad relativa; h y r, la subida y
 * el radio del tubo; n y V solo en un ejemplo de la idea 6.
 * Mapa de colores (propuesta §8, un color fijo por magnitud): P naranja (c-o), T carmín (c-h), átomos que le tocan a la
 * celda turquesa (c-i, el color de la pieza quim-red-3d); n violeta (c-f), solo en un ejemplo de la idea 6. HR, h, r, V,
 * m y M en tinta. Las partículas van con la paleta de elementos (nucleo/elementos.js), nunca junto a un color de variable.
 * Objetos de la primera pantalla (quim-liquidos, de prueba): la olla y el hielo (1), el salero y el vaso roto (2), los
 * tubitos en el vaso (3), el frasco cerrado (4), el extintor (5) y la ropa tendida (6).
 * Errores: GQ16, GQ17, GQ18 y GQ19 (gases-soluciones-ideas-erroneas.md), BQ01 (encargo-3/B-errores-quimica.md); los QM-
 * son hipótesis.
 * Seguridad: nada invita a calentar un recipiente cerrado; la olla a presión y el autoclave se describen.
 * Fuentes (no van al alumno): OpenStax, Chemistry 2e, §10.2 a §10.6; NIST WebBook (CO₂ y agua); CRC Handbook (presión de
 * vapor, tensión superficial, viscosidad); atmósfera estándar OACI para las ciudades: Lima 760 mmHg, Arequipa 0,75 atm
 * (570 mmHg), Cusco 0,66 atm (502), Juliaca 0,62 atm (471), La Rinconada 0,53 atm (403).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // nucleo/cristal3d.js calcula los cristales de la mesa 3D «Cristales de verdad» (Mesa 4, 17 dic); nucleo/elementos.js
  // da el color de cada elemento.
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/liquidos-y-solidos/motor.js'),
    require('../../../plantillas/liquidos-practica/motor.js'), require('../../../nucleo/cristal3d.js'), require('../../../nucleo/elementos.js'))
    : fabrica(root.Kit, root.MotorLiquidos, root.MotorLiquidosPractica, root.Cristal3D, root.Elementos);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, ML, MP, X, EL) {
  'use strict';
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  const idx = (s, n) => ((s % n) + n) % n;
  const SEP = '   ·   ';
  const letra = L => ({ negrita: [L] });
  const f = (x, d = 2) => Kit.formatear(x, d);
  const leido = t => Number(String(t).replace(/\s/g, '').replace('−', '-').replace(',', '.'));
  const ig = (exacto, d = 2) => (Math.abs(exacto - leido(f(exacto, d))) < 1e-9 ? ' = ' : ' ≈ ');
  const menos = x => String(x).replace('-', '−');

  // ---------- Colores (un color fijo por magnitud en la unidad) ----------
  const Pp = t => ({ v: 'c-o', t: String(t), m: 'presión' }), Tt = t => ({ v: 'c-h', t: String(t), m: 'temperatura' });
  const Aa = t => ({ v: 'c-i', t: String(t), m: 'átomos de la celda' }), Nn = t => ({ v: 'c-f', t: String(t), m: 'moles' });
  const P_ = Pp('P'), T_ = Tt('T');
  const sb = (x, s) => ({ sub: [x, s] });
  const PV = sb(P_, 'vapor'), PEXT = sb(P_, 'externa'), PSAT = sb(P_, 'sat'), PTOT = sb(P_, 'total'), PSECO = sb(P_, 'seco'), TEB = sb(T_, 'eb');
  const mmHg = (x, d = 1) => Pp(`${f(x, d)} mmHg`), atm = (x, d = 2) => Pp(`${f(x, d)} atm`), gC = (x, d = 0) => Tt(`${menos(f(x, d))} °C`);
  const conColor = c => t => ({ v: c, t, m: { 'c-o': 'presión', 'c-h': 'temperatura', 'c-i': 'átomos de la celda', 'c-f': 'moles' }[c] });

  // ---------- Motor (regla 1) ----------
  const pv = t => ML.presionVapor('agua', t).mmHg;                 // mmHg
  const pv1 = t => Math.round(pv(t) * 10) / 10;                    // como se lee, a 0,1 mmHg
  const ebu = p => ML.ebullicion('agua', p).T;                     // °C, con p en mmHg
  const pvE = t => ML.presionVapor('etanol', t).mmHg, ebuE = p => ML.ebullicion('etanol', p).T;
  const CIUDAD = { lima: ['Lima', 760], juliaca: ['Juliaca', 0.62 * 760] };

  // ---------- Las alternativas de un ejemplo de nivel 3 (como en gases.js) ----------
  const LETRAS = ['A', 'B', 'C', 'D', 'E'];
  function alternativas(bien, malas, L, fmt, col) {
    const k = LETRAS.indexOf(L), lista = malas.slice(0, 4).map(x => ({ t: typeof x.v === 'string' ? x.v : fmt(x.v), por: x.por }));
    lista.splice(k, 0, { t: typeof bien === 'string' ? bien : fmt(bien), bien: true });
    const vistos = new Set(lista.map(x => x.t));
    if (vistos.size !== lista.length) throw new Error(`alternativas repetidas: ${lista.map(x => x.t).join(' | ')}`);
    const malasI = lista.map((x, i) => i).filter(i => !lista[i].bien), expl = [];
    malasI.forEach((i, j) => { expl.push(j === 0 ? 'La ' : j === malasI.length - 1 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${lista[i].por}`); });
    expl.push('.');
    const t = lista[k].t;
    return { alternativas: lista.map(x => x.t), explica: { texto: expl }, respuesta: [letra(L), ', ', col ? col(t) : t] };
  }

  // ---------- «Ahora tú» desde el generador de la práctica ----------
  // El generador escribe { v: 'o', t } y «P_seco»; aquí pasan a { v: 'c-o' } y a subíndices de verdad (ningún «_» crudo).
  const COLOR_G = { o: Pp, h: Tt, i: Aa };
  const subs = s => {
    const out = [], re = /\b([PT])_([a-záéíóú]+)/g;
    let i = 0, m;
    while ((m = re.exec(s))) { if (m.index > i) out.push(s.slice(i, m.index)); out.push(sb(m[1] === 'P' ? P_ : T_, m[2])); i = re.lastIndex; }
    if (i < s.length) out.push(s.slice(i));
    return out;
  };
  const conv = linea => [].concat(...linea.map(x => (typeof x === 'string' ? subs(x) : x && x.v ? [COLOR_G[x.v] ? COLOR_G[x.v](x.t) : x.t] : [x])));
  const planoG = linea => linea.map(x => (typeof x === 'string' ? x : x.t)).join('');
  function desdeGenerador(tipos, s) {
    const tipo = tipos[idx(s, tipos.length)], o = MP.construir(tipo, MP.crear(`liquidos-teoria|${tipo}|${s}`));
    const ultima = o.solucion[o.solucion.length - 1], antes = o.solucion.slice(0, -1);
    return {
      pregunta: [...conv(o.enunciado), ' ', ...conv(o.pregunta)],
      datos: o.datos.map(l => conv([l])),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
      solucion: antes.length ? { texto: antes.map(planoG).join(' '), ecuacion: conv(ultima) } : { texto: 'Se reemplazan los datos en la fórmula.', ecuacion: conv(ultima) },
    };
  }

  // ---------- Figuras ----------
  // Partículas con la paleta de elementos (nunca colores de variable).
  const AT = { O: { el: 'O', estilo: 'lleno', r: 5.5 }, H: { el: 'H', estilo: 'hueco', r: 3.8 }, N: { el: 'N', estilo: 'punto', r: 5 },
    Na: { el: 'Na', estilo: 'lleno', r: 6 }, Cl: { el: 'Cl', estilo: 'hueco', r: 7 }, Si: { el: 'Si', estilo: 'lleno', r: 6.5 } };
  const ESP = { H2O: [['O', 0, -1], ['H', -6, 4], ['H', 6, 4]], N2: [['N', -5, 0], ['N', 5, 0]], O2: [['O', -5, 0], ['O', 5, 0]],
    Na: [['Na', 0, 0]], Cl: [['Cl', 0, 0]], Si: [['Si', 0, 0]], Ox: [['O', 0, 0]] };
  // Reparto parejo por toda la región de la caja (como en gases.js: amontonadas dibujarían «juntas abajo», GQ2).
  function repartir(cajas, extra) {
    const n = cajas.length, gap = extra.flechas ? 30 : 12, alto = extra.alto || 140, ancho = (320 - 16 - gap * (n - 1)) / n;
    return cajas.map(c => {
      if ((c.particulas || []).some(p => Number.isFinite(p.x))) return c;
      const sueltas = [], grupos = (c.particulas || []).map(g => Array.from({ length: Math.max(0, Math.round(g.n === undefined ? 1 : g.n)) }, () => g));
      for (let i = 0; grupos.some(g => g.length); i++) for (const g of grupos) if (g.length) sueltas.push(g.shift());
      const k = sueltas.length;
      if (!k) return Object.assign({}, c, { particulas: [] });
      const nivel = c.forma === 'cilindro' || c.forma === 'vaso' ? Math.max(0.05, Math.min(1, c.nivel === undefined ? 0.8 : c.nivel)) : 1;
      const w = ancho - 12, h = Math.max(8, (alto - 8) * nivel - 8), filas = Math.max(k >= 4 && h > 60 ? 2 : 1, Math.ceil(k / Math.max(1, Math.floor(w / 24))), Math.min(k, Math.round(Math.sqrt(k * h / w))));
      const out = [];
      let q = 0;
      for (let j = 0; j < filas; j++) {
        const cuantas = Math.floor(k / filas) + (j < k % filas ? 1 : 0);
        for (let i = 0; i < cuantas; i++, q++) {
          const g = sueltas[q], corr = filas > 1 ? (j % 2 ? 0.12 : -0.12) / cuantas : 0;
          out.push(Object.assign({}, g, { n: 1, x: (i + 0.5) / cuantas + corr, y: (j + 0.5) / filas }));
        }
      }
      return Object.assign({}, c, { particulas: out });
    });
  }
  const lupa = (cajas, extra = {}) => ({ pieza: 'quim-particulas', datos: Object.assign({ atomos: AT, especies: ESP, alto: 140, separacion: 26 }, extra, { cajas: repartir(cajas, extra) }), estado: {} });
  const OBJ = (objeto, nombre, extra = {}) => ({ pieza: 'quim-liquidos', datos: Object.assign({ vista: 'objeto', objeto, nombre }, extra), estado: {} });
  const LQ = (datos, estado = {}) => ({ pieza: 'quim-liquidos', datos, estado });
  const EJES = () => Kit.piezas.ejes;
  const inversa = (escala, a, b) => px => a + (px - escala(a)) * (b - a) / (escala(b) - escala(a));

  // =====================================================================================================================
  // ---------- Idea 1: sólido, líquido y gas (otra Predice: las jeringas) ----------
  // Objeto: la olla que hierve y el plato con hielo (quim-liquidos). Juego: el agua a 1 atm en la lupa, en cámara lenta;
  // la temperatura decide el estado. Cambia: la temperatura · Permanece: las 12 moléculas, del mismo tamaño · Debe verse:
  // juntas y fijas, juntas que se deslizan, separadas y libres. Se reserva: apretar (la Predice) y los nombres de los
  // cambios (Mira). Errores: GQ16 y BQ02 (se agrandan o se achican), GQ17 (gas sin espacio), BQ01 (el cambio como reacción).
  // Partículas que se mueven solas (docs/3d.md §6), determinísticas: cada cuadro es función de t (como la versión 0.1).
  const CICLO = 8, W2 = 2 * Math.PI / CICLO;
  const h01 = (a, b) => { let x = (Math.imul(a + 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x7F4A7C15, 0xC2B2AE35)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2C1B3C6D); x ^= x >>> 12; return (x >>> 0) / 4294967296; };
  const tri = u => { const w = ((u % 2) + 2) % 2; return w > 1 ? 2 - w : w; };
  const acota = (u, a = 0.07, b = 0.93) => Math.max(a, Math.min(b, u));
  function mover(caja, t) {
    const lista = [];
    for (const g of caja.particulas || []) { const n = Math.round(g.n === undefined ? 1 : g.n); for (let j = 0; j < n; j++) lista.push(g); }
    const libres = lista.filter(g => !(Number.isFinite(g.x) && Number.isFinite(g.y)));
    const cols = Math.max(1, Math.round(Math.sqrt(libres.length * 2))), filas = Math.max(1, Math.ceil(libres.length / cols));
    const gas = caja.forma !== 'vaso';
    let libre = 0;
    const particulas = lista.map((g, i) => {
      const r = j => h01(i * 7 + j, 3);
      if (Number.isFinite(g.x) && Number.isFinite(g.y)) {
        return Object.assign({}, g, { n: 1, x: acota(g.x + 0.012 * Math.sin(W2 * (6 + Math.floor(r(1) * 3)) * t + 6.3 * r(2))), y: acota(g.y + 0.014 * Math.sin(W2 * (6 + Math.floor(r(3) * 3)) * t + 6.3 * r(4))) });
      }
      const c = libre++, bx = 0.12 + 0.76 * (cols === 1 ? 0.5 : (c % cols) / (cols - 1)), by = 0.18 + 0.64 * (filas === 1 ? 0.5 : Math.floor(c / cols) / (filas - 1));
      if (gas) {
        const vx = (2 + Math.floor(r(1) * 3)) * (r(2) < 0.5 ? -1 : 1) * 2 / CICLO, vy = (1 + Math.floor(r(3) * 3)) * (r(4) < 0.5 ? -1 : 1) * 2 / CICLO;
        return Object.assign({}, g, { n: 1, x: 0.07 + 0.86 * tri(bx + vx * t), y: 0.08 + 0.84 * tri(by + vy * t) });
      }
      return Object.assign({}, g, { n: 1, x: acota(bx + 0.05 * Math.sin(W2 * (1 + Math.floor(r(1) * 2)) * t + 6.3 * r(2))), y: acota(by + 0.04 * Math.sin(W2 * (1 + Math.floor(r(4) * 2)) * t + 6.3 * r(5))) });
    });
    return Object.assign({}, caja, { particulas });
  }
  // Las 12 moléculas del hielo, en filas que se repiten (abajo, como un cubo apoyado en el fondo de la caja).
  const HIELO = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) HIELO.push({ e: 'H2O', n: 1, x: 0.3 + 0.13 * i, y: 0.5 + 0.17 * j });
  const estadoDe = c => (c < 0 ? 'solido' : c < 100 ? 'liquido' : 'gas');
  const CAJA1 = {
    solido: { titulo: 'Hielo', forma: 'caja', particulas: HIELO },
    liquido: { titulo: 'Agua líquida', forma: 'vaso', nivel: 0.62, particulas: [{ e: 'H2O', n: 12 }] },
    gas: { titulo: 'Vapor de agua', forma: 'caja', particulas: [{ e: 'H2O', n: 12 }] },
  };
  const LEE1 = { solido: 'bajo 0 °C: sólido, moléculas fijas que vibran', liquido: 'entre 0 y 100 °C: líquido, juntas que se deslizan', gas: 'sobre 100 °C: gas, separadas y libres' };
  const vaso1 = (c, t) => ({ pieza: 'quim-particulas', estado: {},
    datos: { atomos: AT, especies: ESP, alto: 150, separacion: 24, cajas: [mover(CAJA1[estadoDe(c)], t)],
      alt: `Lupa (un modelo): las 12 moléculas de agua a ${menos(f(c, 0))} °C y 1 atm; ${LEE1[estadoDe(c)]}.` } });
  // Las dos jeringas de la Predice: 20 mL de aire (pocas partículas, lejos) y 20 mL de agua (muchas, juntas).
  const AIRE = (k, extra = {}) => [Object.assign({ e: 'N2', n: k - 1 }, extra), Object.assign({ e: 'O2', n: 1 }, extra)];
  const jeringas = (ver, extra = {}) => lupa([
    { titulo: 'Aire', forma: 'cilindro', nivel: ver ? 0.4 : 0.9, particulas: AIRE(5, extra.desde ? { desde: extra.desde } : {}), rotulo: ver ? 'se aprieta' : '20 mL', cuenta: [{ e: 'N2', texto: 'N₂' }, { e: 'O2', texto: 'O₂' }] },
    { titulo: 'Agua', forma: 'cilindro', nivel: ver ? 0.87 : 0.9, particulas: [Object.assign({ e: 'H2O', n: 16 }, extra.desde ? { desde: extra.desde + 1 } : {})], rotulo: ver ? 'casi igual' : '20 mL', cuenta: [{ e: 'H2O', texto: 'H₂O' }] },
  ], { alt: ver ? 'Lupa (un modelo): al empujar con la misma fuerza, el aire queda en menos de la mitad de su volumen; el agua casi no cambia.'
    : 'Lupa (un modelo): dos jeringas tapadas de 20 mL, una con aire y otra con agua, antes de empujar.' });

  // Ejemplos de la idea 1. Revisados aparte (verif/ejemplos.py): la razón de volúmenes del vapor se rehace.
  // Letras correctas de nivel 3: C, A, E, B, D.
  const D1N = 'Fusión: sólido a líquido; vaporización: líquido a gas; sublimación: sólido a gas';
  const D1I = 'Solidificación, condensación y sublimación inversa: los mismos cambios al revés';
  const D1E = ['Sólido: forma y volumen propios. Líquido: volumen propio, forma del recipiente', 'Gas: llena todo el recipiente y se deja apretar'];
  const EJEMPLOS_EE = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'El raspado al sol', enunciado: 'El hielo de un raspado se derrite al sol de la tarde. ¿Qué cambio de estado es?', datos: [D1N, D1I],
      solucion: [{ texto: 'El hielo pasa de sólido a líquido: es una fusión. Gana calor del sol y del aire.' }], respuesta: ['Fusión'] });
    E.push({ nivel: 1, titulo: 'Gotas en la pared', enunciado: 'El vapor que sale de una tetera forma gotas en la pared fría de la cocina. ¿Qué cambio de estado es?', datos: [D1N, D1I],
      solucion: [{ texto: 'El agua pasa de gas a líquido al tocar la pared fría: es lo contrario de la vaporización, una condensación.' }], respuesta: ['Condensación'] });
    E.push({ nivel: 1, titulo: 'El aceite en el plato', enunciado: 'Pasas 200 mL de aceite de una botella a un plato hondo. ¿Qué cambia y qué se conserva?', datos: D1E,
      solucion: [{ texto: 'El aceite es líquido: sus partículas siguen juntas, así que ocupa lo mismo; como se deslizan, toma la forma del plato.' }], respuesta: ['Cambia la forma; se conservan los 200 mL'] });
    E.push({ nivel: 1, titulo: 'Un aroma en el cuarto', enunciado: 'Se abre un frasco de perfume en una esquina de un cuarto cerrado y al rato se siente en todo el cuarto. ¿En qué estado está el perfume que llega a tu nariz?', datos: D1E,
      solucion: [{ texto: 'Llena todo el cuarto, de esquina a esquina: es lo que hace un gas. Sus partículas están separadas y se mueven libres.' }], respuesta: ['Gas'] });
    E.push({ nivel: 1, titulo: 'El queso en la caja', enunciado: 'Un trozo de queso pasa de un plato a una caja grande. ¿Cambia su forma o su volumen?', datos: D1E,
      solucion: [{ texto: 'El queso es sólido: sus partículas están juntas y fijas, así que conserva su forma y su volumen en cualquier recipiente.' }], respuesta: ['Ninguno de los dos'] });
    E.push({ nivel: 2, titulo: 'Ida y vuelta', enunciado: 'El agua de una cubeta se congela en el congelador y, al sacarla, el hielo se derrite. Nombra los dos cambios y di cuál pierde calor.', datos: [D1N, D1I],
      solucion: [{ texto: 'De líquido a sólido es una solidificación, y ahí el agua pierde calor en el congelador.' }, { texto: 'De sólido a líquido es una fusión, y ahí el hielo gana calor del aire.' }],
      respuesta: ['Solidificación, que pierde calor, y fusión'] });
    E.push({ nivel: 2, titulo: 'El émbolo que baja', enunciado: 'El émbolo de una jeringa tapada con aire baja de 60 mL a 30 mL, sin cambiar la temperatura. ¿Qué pasó con las partículas de aire?', datos: [D1E[1], 'La jeringa está tapada: no entra ni sale aire'],
      solucion: [{ texto: 'No sale aire, así que son las mismas partículas. Tampoco se achican: lo que baja es el espacio vacío entre ellas.' }, { texto: 'Ahora ocupan la mitad del volumen: quedan más cerca unas de otras.' }],
      respuesta: ['Las mismas partículas, del mismo tamaño, más cerca'] });
    E.push({ nivel: 2, titulo: 'La escarcha del parabrisas', enunciado: 'De madrugada, en una helada, el vapor del aire forma escarcha sobre el parabrisas, sin mojarlo antes. ¿Qué cambio de estado es, y el agua gana o pierde calor?', datos: [D1N, D1I],
      solucion: [{ texto: 'El agua pasa de gas a sólido sin ser líquida antes: es lo contrario de la sublimación, la sublimación inversa.' }, { texto: 'Para quedar fija como sólido, el vapor pierde calor contra el vidrio helado.' }],
      respuesta: ['Sublimación inversa; pierde calor'] });
    E.push({ nivel: 2, titulo: 'El ambientador del baño', enunciado: 'Un ambientador sólido en barra, colgado en el baño, se achica con las semanas sin derretirse ni mojar nada. ¿Qué cambio de estado es?', datos: [D1N, D1I],
      solucion: [{ texto: 'No deja líquido: pasa de sólido a gas sin fundirse. Eso es una sublimación; su vapor es el olor que llena el baño.' }], respuesta: ['Sublimación'] });
    {
      const vl = 1.04, vg = 1670, x = vg / vl;
      E.push({ nivel: 2, titulo: 'Cuánto crece el vapor', enunciado: 'A 100 °C y 1 atm, 1 g de agua líquida ocupa unos 1,04 mL, y 1 g de vapor, unos 1670 mL. ¿Cuántas veces más espacio ocupa el vapor, y por qué?', datos: ['Las moléculas son las mismas en los dos estados'],
        solucion: [{ texto: 'Se divide el volumen del vapor entre el del líquido.', ecuacion: [{ frac: ['1670', '1,04'] }, ` ≈ ${f(Math.round(x / 10) * 10, 0)} veces`] },
          { texto: 'Es la misma agua y las mismas moléculas: en el vapor quedan muy separadas, con mucho espacio vacío entre ellas.' }],
        respuesta: [`Unas ${f(Math.round(x / 10) * 10, 0)} veces: las moléculas quedan separadas`] });
    }
    {
      const ops = ['VVF', 'FVF', 'FVV', 'VFF', 'FFF'];
      E.push({ nivel: 3, titulo: 'Verdadero o falso', enunciado: 'I. En un líquido, las partículas tienen un lugar fijo. II. Un gas toma la forma y el volumen de su recipiente. III. Al fundirse el hielo, sus moléculas se agrandan. ¿Cuál es la secuencia correcta?', datos: D1E, alternativas: ops,
        solucion: [{ texto: 'I es falsa: en un líquido las partículas se deslizan. II es verdadera: un gas llena todo. III es falsa: las moléculas no cambian de tamaño, solo cuán juntas están.' },
          { texto: ['La ', letra('A'), ' cree que el líquido tiene lugares fijos; la ', letra('C'), ' acepta que las moléculas crecen; la ', letra('D'), ' niega que el gas llene todo, y la ', letra('E'), ' marca falsa también la II.'] }],
        respuesta: [letra('B'), ', FVF'] });
    }
    {
      const ops = ['Gotitas de agua líquida', 'Vapor de agua, que es un gas', 'Humo del fuego de la cocina', 'Aire caliente que sube', 'Hidrógeno y oxígeno sueltos'];
      E.push({ nivel: 3, titulo: 'La nube sobre la olla', enunciado: 'Sobre una olla que hierve se ve una nube blanca, un poco arriba de la boca; justo encima del agua no se ve nada. ¿Qué es la nube blanca?', datos: [D1N, D1I, 'El vapor de agua es un gas transparente'], alternativas: ops,
        solucion: [{ texto: 'Justo encima del agua hay vapor, que no se ve. Un poco más arriba, el aire frío lo enfría: se condensa en gotitas de agua líquida, que sí se ven blancas.' },
          { texto: ['La ', letra('B'), ' llama vapor a lo que se ve, pero el vapor es transparente; la ', letra('C'), ' y la ', letra('D'), ' cambian de sustancia, y la ', letra('E'), ' cree que el agua se rompe en sus átomos.'] }],
        respuesta: [letra('A'), ', gotitas de agua líquida'] });
    }
    {
      const ops = ['Fusión y condensación', 'Sublimación y sublimación inversa', 'Vaporización y condensación', 'Sublimación y solidificación', 'Una reacción del yodo con el aire'];
      const orden = [2, 0, 3, 4, 1];
      E.push({ nivel: 3, titulo: 'Los cristales de yodo', enunciado: 'En la campana del laboratorio, unos cristales de yodo en una placa abierta sueltan un vapor violeta, sin derretirse, y ese vapor forma cristales nuevos sobre una placa fría de arriba. ¿Qué cambios ocurren?', datos: [D1N, D1I], alternativas: orden.map(i => ops[i]),
        solucion: [{ texto: 'De sólido a gas, sin pasar por líquido: sublimación. Del vapor a cristales, otra vez sin líquido: sublimación inversa.' },
          { texto: ['La ', letra('A'), ' y la ', letra('B'), ' ponen un líquido que no aparece; la ', letra('C'), ' llama solidificación a lo que sale del vapor, y la ', letra('D'), ' cree que se forma otra sustancia.'] }],
        respuesta: [letra('E'), ', sublimación y sublimación inversa'] });
    }
    {
      const ops = ['Las moléculas del vapor son más grandes', 'Las mismas moléculas, del mismo tamaño', 'En el vapor quedan menos moléculas', 'Las moléculas se parten en H y O', 'En el hielo las moléculas son más chicas'];
      const orden = [0, 1, 2, 3, 4];
      E.push({ nivel: 3, titulo: 'Del hielo al vapor', enunciado: 'Un trozo de hielo de 18 g se deja en un plato: se derrite y, en la tarde, toda esa agua se evapora al aire. ¿Qué es cierto de sus moléculas, ya en el aire?', datos: ['En un cambio de estado no se forma ninguna sustancia nueva', ...D1E], alternativas: orden.map(i => ops[i]),
        solucion: [{ texto: 'No hay reacción: son las mismas moléculas de H₂O, ahora repartidas en el aire. En un cambio de estado no cambian de tamaño: cambia la distancia entre ellas.' },
          { texto: ['La ', letra('A'), ' y la ', letra('E'), ' cambian el tamaño de las moléculas; la ', letra('C'), ' pierde moléculas que solo pasaron al aire, y la ', letra('D'), ' confunde un cambio de estado con una reacción.'] }],
        respuesta: [letra('B'), ', las mismas moléculas, del mismo tamaño'] });
    }
    {
      const ops = ['Solo la del aire', 'Las tres, porque la fuerza es la misma', 'La del aceite y la del aire', 'Ninguna: las partículas ya se tocan', 'Solo la de cera, que es la más blanda'];
      const orden = [1, 2, 3, 0, 4];
      E.push({ nivel: 3, titulo: 'Tres jeringas tapadas', enunciado: 'Tres jeringas tapadas tienen 30 mL cada una: una de aire, otra de aceite y otra con un cilindro de cera que la llena. Se empuja cada émbolo con fuerza. ¿Cuál cambia mucho su volumen?', datos: D1E, alternativas: orden.map(i => ops[i]),
        solucion: [{ texto: 'Solo el gas tiene espacio vacío entre sus partículas. El aceite, líquido, y la cera, sólida, tienen sus partículas juntas: casi no se dejan apretar.' },
          { texto: ['La ', letra('A'), ' cree que todo se aprieta igual; la ', letra('B'), ' trata al líquido como gas; la ', letra('C'), ' olvida el espacio vacío del gas, y la ', letra('E'), ' confunde blando con compresible.'] }],
        respuesta: [letra('D'), ', solo la del aire'] });
    }
    return E;
  })();

  const estados = {
    id: 'orden-y-libertad',
    titulo: 'Sólido, líquido y gas',
    pregunta: '¿Qué cambia en las partículas de un sólido, un líquido y un gas?',
    temas: ['Propiedades de los estados de agregación'],
    pieza: 'quim-particulas',
    aprendizaje: 'Las partículas son las mismas en los tres estados; cambia cuán juntas y libres están, y eso decide forma, volumen y si se comprime.',
    actividad: 'Cambiar la temperatura del agua y mirar cómo se acomodan sus moléculas.',
    lee: {
      tarjetas: [
        { titulo: 'Agua en tres estados', texto: 'En una cocina puedes ver la misma agua en tres estados: los cubos de hielo del plato, el agua de la olla y el vapor que sale cuando hierve. Es la misma sustancia, H₂O, y sin embargo se porta muy distinto.',
          pieza: 'quim-liquidos', dibujo: OBJ('olla', 'Hielo, agua y vapor en la cocina') },
        { titulo: 'Moléculas que se atraen', texto: 'Las moléculas de agua se atraen entre ellas, como viste en Geometría molecular. Esa atracción las junta; su movimiento, que crece con la temperatura, las separa. Según cuál gane, quedan fijas, se deslizan o vuelan libres.' },
        { titulo: 'Qué mirar', texto: 'En el juego, la lupa muestra las moléculas del agua en cámara lenta, a la presión del aire de Lima. Cambia la temperatura y fíjate si tienen un lugar fijo, si se deslizan y cuánto espacio ocupan.' },
      ],
    },
    ejemplos: EJEMPLOS_EE,
    juega: {
      consigna: 'Un vaso de agua a 1 atm, visto con una lupa que muestra sus moléculas en cámara lenta. Cambia la temperatura y mira cómo cambian.',
      mision: { texto: 'Lleva el agua al estado en que sus moléculas quedan juntas pero se deslizan.', logrado: v => estadoDe(v.c) === 'liquido',
        bien: 'Listo: agua líquida. Sus moléculas siguen juntas, pero ya no tienen un lugar fijo.' },
      voz: 'Mira si cada molécula tiene su lugar o se escapa.',
      leyenda: [{ s: T_, t: 'temperatura del agua, en °C' }, { s: 'bolita llena con dos huecas', t: 'una molécula de agua, H₂O' }, { s: 'Cámara lenta', t: 'el reloj de la lupa, en segundos' }],
      controles: [{ id: 'c', etiqueta: 'T', color: 'c-h', min: -25, max: 125, paso: 10, inicio: -15, unidad: '°C', decimales: 0 },
        { id: 's', etiqueta: 'Cámara lenta', min: 0, max: CICLO, paso: 0.1, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1 } }],
      dibujo: v => vaso1(v.c, v.s),
      lectura: v => [T_, ` = ${menos(f(v.c, 0))} °C, ${LEE1[estadoDe(v.c)]}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Dos jeringas iguales, con la punta tapada: una tiene 20 mL de aire y la otra, 20 mL de agua. Empujas los dos émbolos con la misma fuerza. ¿Qué pasa?',
      datos: ['Las dos jeringas empiezan con 20 mL, a la misma temperatura'],
      voz: 'Piensa en el espacio que hay entre las partículas.',
      opciones: [
        { id: 'c', texto: 'El aire se aprieta mucho; el agua, casi nada', correcta: true },
        { id: 'igual', texto: 'Los dos bajan lo mismo, porque tienen el mismo volumen', error: 'QM-COMPRIME-IGUAL', siFuera: 'Es cierto que empiezan con el mismo volumen. Pero lo que se aprieta es el espacio vacío entre las partículas, y en el agua casi no hay.' },
        { id: 'ninguno', texto: 'Ninguno se aprieta: sus partículas ya se tocan', error: 'GQ17', siFuera: 'Bien que en el agua las partículas están juntas. Pero en el aire están muy separadas, con mucho espacio vacío: el aire sí se aprieta.' },
        { id: 'achica', texto: 'Los dos se aprietan porque sus partículas se achican', error: 'GQ16', siFuera: 'Bien que algo cambia en el aire. Pero las partículas no se achican: se acercan. En el agua ya están juntas y casi no pueden acercarse más.' },
      ],
      dibujo: jeringas(false),
      revelar: jeringas(true),
      coincide: 'Coincide: el aire tiene espacio vacío entre sus partículas; el agua, casi nada.',
      noCoincide: 'El aire se aprieta mucho porque sus partículas están lejos unas de otras; en el agua ya están juntas.',
    },
    mira: {
      haz: ['Mira el agua líquida', 'Mira el hielo', 'Cambia de estado', 'Compara las moléculas'],
      datos: lupa([
        { titulo: 'Aire', forma: 'cilindro', nivel: 0.45, particulas: AIRE(5), cuenta: [{ e: 'N2', texto: 'N₂' }, { e: 'O2', texto: 'O₂' }] },
        { titulo: 'Agua', forma: 'vaso', nivel: 0.62, particulas: [{ e: 'H2O', n: 12 }], cuenta: [{ e: 'H2O', texto: 'H₂O' }] },
        { titulo: 'Hielo', forma: 'caja', particulas: HIELO.slice(0, 6).map((p, i) => Object.assign({}, p, { x: 0.3 + 0.4 * (i % 2), y: 0.25 + 0.25 * Math.floor(i / 2) })) },
      ], { separacion: 22, alt: 'Lupa (un modelo): el aire apretado, con sus partículas todavía separadas; el agua líquida, con sus moléculas juntas, y el hielo, con sus moléculas fijas en filas.' }).datos,
      voz: 'Miremos cuánto espacio vacío tiene cada estado.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el aire, las partículas están muy separadas: entre ellas hay mucho espacio vacío. Por eso el émbolo las acerca sin mucho esfuerzo y el aire se aprieta.' },
        { estado: { corte: 2 }, texto: 'En el agua líquida, las moléculas ya están juntas: casi no queda espacio para acercarlas más, y casi no se aprieta. Pero se deslizan, y por eso toma la forma del recipiente.' },
        { estado: { corte: 3 }, texto: 'En el hielo también están juntas, pero fijas en su lugar: solo vibran. Por eso tiene forma propia.' },
        { estado: { corte: 3 }, texto: 'Al ganar calor, el sólido se funde (fusión), el líquido se vaporiza (vaporización) y algunos sólidos pasan directo a gas (sublimación). Al perderlo pasa lo contrario: solidificación, condensación y sublimación inversa.' },
        { estado: { corte: 3 }, texto: 'En todos estos cambios las moléculas son las mismas y del mismo tamaño: el agua sigue siendo H₂O. Solo cambia cuán juntas y libres están.' },
      ],
    },
    regla: {
      texto: 'En un sólido las partículas están juntas y fijas: forma y volumen propios. En un líquido están juntas pero se deslizan: volumen propio, la forma del recipiente, y casi no se aprieta. En un gas están separadas y libres: llena el recipiente y se aprieta. Un cambio de estado no cambia las moléculas.',
      ecuacion: ['sólido → líquido → gas'],
      condicion: 'la sustancia no reacciona: en cada cambio de estado sus moléculas siguen siendo las mismas, del mismo tamaño.',
      voz: 'Juntas o separadas, fijas o libres: eso decide todo.',
      dibujo: LQ({ vista: 'ciclo', alt: 'Los tres estados en fila, sólido, líquido y gas. Arriba, los cambios que ganan calor: fusión, vaporización y, en un arco, sublimación. Abajo, los que lo pierden: solidificación, condensación y sublimación inversa.' }),
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k): el GLP del balón va líquido. La razón de volúmenes la hace el código
  // con valores de libro: propano líquido unos 0,5 g/mL; como gas a 20 °C y 1 atm, PM/RT = 44/(0,082 · 293) g/L.
  const GLP = { liq: 500, gas: 44 / (0.082 * 293) };
  GLP.veces = Math.round(GLP.liq / GLP.gas / 10) * 10;
  estados.mundo = {
    hecho: 'El gas de la cocina viaja líquido en el balón',
    parrafos: [
      'En el Perú, el gas de la cocina es GLP, gas licuado de petróleo: sobre todo propano y butano. Dentro del balón no va como gas, sino líquido, apretado a varias veces la presión del aire. Al abrir la llave, sale como gas hacia la hornilla.',
      `Como líquido, sus moléculas están juntas; como gas, muy separadas. El propano líquido tiene unos 0,5 gramos por mililitro, y como gas, a 20 °C y 1 atm, menos de 2 gramos por litro. Por eso cada litro de líquido da unos ${f(GLP.veces, 0)} litros de gas.`,
    ],
    pregunta: {
      texto: `¿Por qué el propano líquido ocupa unas ${f(GLP.veces, 0)} veces menos que el mismo propano como gas?`,
      opciones: [
        { id: 'c', texto: 'En el líquido sus moléculas están juntas; en el gas, separadas', correcta: true },
        { id: 'chicas', texto: 'En el líquido, cada molécula es más pequeña', error: 'GQ16', siFuera: 'Bien que piensas en las moléculas. Pero su tamaño no cambia con el estado: cambia el espacio vacío que hay entre ellas.' },
        { id: 'otra', texto: 'Al apretarlo, el propano se vuelve otra sustancia más compacta', error: 'BQ01', siFuera: 'Es cierto que cambia mucho. Pero sigue siendo propano: al abrir la llave sale el mismo gas que arde. Solo cambió de estado.' },
      ],
      porque: 'Pasar de gas a líquido es un cambio de estado: las mismas moléculas, del mismo tamaño, quedan juntas en vez de separadas, y el espacio vacío desaparece.',
    },
    fuente: 'OLADE y Osinergmin: el GLP se guarda líquido a presión en el balón; densidades del propano de libro.',
  };

  // Así se resuelve y Ahora tú de la idea 1: «Así se resuelve» nombra cambios de una lista propia (que no está en el banco
  // de «Ahora tú» del generador ni en los ejemplos); «Ahora tú» sale del generador (nombre-cambio, estado-particulas,
  // dos-cambios).
  const NOM1 = { fusion: ['fusión', 'sólido', 'líquido', 'gana'], solidificacion: ['solidificación', 'líquido', 'sólido', 'pierde'], vaporizacion: ['vaporización', 'líquido', 'gas', 'gana'],
    condensacion: ['condensación', 'gas', 'líquido', 'pierde'], sublimacion: ['sublimación', 'sólido', 'gas', 'gana'], inversa: ['sublimación inversa', 'gas', 'sólido', 'pierde'] };
  const RES1 = [
    ['La ropa tendida en una noche de helada amanece dura de hielo, y en la tarde está seca sin que ese hielo llegue a derretirse.', 'sublimacion'],
    ['Al amanecer aparecen gotas de rocío en las hojas, que se formaron del vapor del aire.', 'condensacion'],
    ['El estaño de una soldadura se derrite al tocarlo con el cautín.', 'fusion'],
    ['El esmalte de uñas destapado se espesa porque su líquido se va al aire.', 'vaporizacion'],
    ['En una cámara de frío, el vapor del aire forma cristales de hielo en el techo sin gotear antes.', 'inversa'],
  ];
  estados.resuelve = {
    generar(s) {
      const [sit, k] = RES1[idx(s, RES1.length)], [nom, de, a, calor] = NOM1[k];
      return { enunciado: `${sit} ¿Qué cambio de estado es?`, datos: [D1N, D1I],
        pasos: [
          { tipo: 'pide', texto: 'Se pide el nombre de un cambio de estado.' },
          { tipo: 'datos', texto: `Antes, la sustancia está ${de === 'gas' ? 'como gas' : `en estado ${de}`}; después, ${a === 'gas' ? 'como gas' : `en estado ${a}`}.` },
          { tipo: 'regla', texto: 'Un cambio de estado se nombra por el estado de partida y el de llegada; las moléculas no cambian.', ecuacion: [`de ${de} a ${a}: ${nom}`] },
          { tipo: 'aplica', texto: `Pasa de ${de} a ${a}, sin otro estado en medio: es una ${nom}.` },
          { tipo: 'sentido', texto: `En este cambio la sustancia ${calor} calor: ${calor === 'gana' ? 'sus partículas se separan o se sueltan' : 'sus partículas se juntan o quedan fijas'}.` },
        ],
        respuesta: [nom[0].toUpperCase() + nom.slice(1)] };
    },
  };
  estados.ahoraTu = {
    voz: 'Primero el estado de partida; después, el de llegada.',
    generar: s => desdeGenerador(['nombre-cambio', 'estado-particulas', 'dos-cambios'], s),
  };

  // =====================================================================================================================
  // ---------- Idea 2 (nueva): sólidos cristalinos y amorfos ----------
  // Objeto: el salero y el vaso roto (quim-liquidos). Juego: la celda 3D que gira sola (quim-red-3d, como la mesa del
  // laboratorio), con tres redes; la lectura cuenta los átomos que le tocan. Cambia: la red · Permanece: el cubo de la
  // celda · Debe verse: qué parte de cada esfera queda dentro. Se reserva: el vidrio (la Predice). Errores: QM-VIDRIO-LIQUIDO
  // (el vidrio como líquido lento), GQ16 (partículas más chicas), QM-CELDA-ENTEROS (contar enteros los compartidos).
  const RED_TXT = { cs: 'Cúbica simple', bcc: 'Centrada en el cuerpo', fcc: 'Centrada en las caras' };
  const FRAC = { 'vértice': '1/8', arista: '1/4', cara: '1/2', centro: '1' };
  function cuentaCelda(k) {
    const c = ML.celda(k), por = {};
    for (const s of c.sitios) por[s.tipo] = (por[s.tipo] || 0) + 1;
    const partes = ['vértice', 'arista', 'cara', 'centro'].filter(t => por[t]).map(t => (t === 'centro' ? `${por[t]}` : `${por[t]} · ${FRAC[t]}`));
    return { c, texto: partes.join(' + '), n: c.atomosPorCelda };
  }
  const atomosTxt = n => `${f(n, 0)} ${n === 1 ? 'átomo' : 'átomos'}`;
  const celda3d = (k, giro = 0) => { const c = ML.celda(k); return { pieza: 'quim-red-3d', datos: { modo: 'celda', sitios: c.sitios, radio: 0.14, nombre: c.nombre, giro,
    alt: `Celda ${c.nombre}, con esferas chicas para ver adentro: de cada esfera cuenta solo el trozo que queda dentro del cubo.` }, estado: {} }; };
  // La sal (Na⁺ y Cl⁻ alternados, en filas que se repiten) y el vidrio (Si y O fijos, sin orden: posiciones con un hash fijo).
  const SAL = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) SAL.push({ e: (i + j) % 2 ? 'Cl' : 'Na', n: 1, x: 0.14 + 0.24 * i, y: 0.14 + 0.24 * j });
  const VIDRIO = SAL.map((p, q) => ({ e: q % 3 ? 'Ox' : 'Si', n: 1, x: Math.min(0.88, Math.max(0.12, p.x + 0.09 * (h01(q, 11) - 0.5))), y: Math.min(0.88, Math.max(0.12, p.y + 0.09 * (h01(q, 17) - 0.5))) }));
  const salVidrio = (ver, extra = {}) => lupa([
    { titulo: 'Sal', forma: 'caja', particulas: SAL.map(p => Object.assign({}, p, extra.desdeSal ? { desde: extra.desdeSal } : {})), rotulo: ver ? 'orden que se repite' : 'caras planas', cuenta: [{ e: 'Na', texto: 'Na⁺' }, { e: 'Cl', texto: 'Cl⁻' }] },
    { titulo: 'Vidrio', forma: 'caja', particulas: ver ? VIDRIO.map(p => Object.assign({}, p, extra.desdeVidrio ? { desde: extra.desdeVidrio } : {})) : [], rotulo: ver ? 'fijas, sin orden' : '?', cuenta: ver ? [{ e: 'Si', texto: 'Si' }, { e: 'Ox', texto: 'O' }] : [] },
  ], { alt: ver ? 'Lupa (un modelo): en la sal, los iones de sodio y de cloro se alternan en filas que se repiten; en el vidrio, los átomos de silicio y oxígeno están fijos pero sin orden.'
    : 'Lupa (un modelo): la sal, con sus iones en filas que se repiten; la caja del vidrio, con un «?».' });

  // Ejemplos de la idea 2. Revisados aparte (verif/ejemplos.py): cada cuenta de celda con fracciones exactas.
  // Letras correctas de nivel 3: D, C, A, E, B.
  const D2C = 'A la celda le toca lo que queda dentro: esquina 1/8, arista 1/4, cara 1/2, centro 1';
  const D2S = ['Cristalino: partículas en un orden que se repite; funde a una temperatura fija', 'Amorfo: partículas fijas sin un orden que se repita; se ablanda poco a poco'];
  const D2F = 'La fórmula da la razón entre los átomos de cada clase, en enteros pequeños';
  const EJEMPLOS_CR = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'La celda más simple', enunciado: 'Una celda cúbica simple tiene un átomo en cada una de sus 8 esquinas, y nada más. ¿Cuántos átomos le tocan?', datos: [D2C],
      figura: celda3d('cs'), solucion: [{ texto: 'Cada esquina la comparten 8 celdas: a esta le toca un octavo de cada átomo.', ecuacion: ['8 · 1/8 = ', Aa('1 átomo')] }], respuesta: [Aa('1 átomo')] });
    E.push({ nivel: 1, titulo: 'Un átomo en una arista', enunciado: 'Un átomo está justo en el centro de una arista de una celda cúbica. ¿Qué parte de ese átomo le toca a la celda?', datos: [D2C, 'En cada arista se tocan 4 celdas'],
      solucion: [{ texto: 'Ese átomo queda repartido entre las 4 celdas que comparten la arista: a cada una le toca un cuarto.' }], respuesta: [Aa('1/4 de átomo')] });
    E.push({ nivel: 1, titulo: 'Una botella de plástico', enunciado: 'El plástico de una botella se ablanda poco a poco al acercarlo a una plancha, sin una temperatura de fusión fija. ¿Es un sólido cristalino o amorfo?', datos: D2S,
      solucion: [{ texto: 'Ablandarse de a pocos, sin temperatura fija, es lo que hace un sólido sin orden: sus uniones no son todas iguales.' }], respuesta: ['Amorfo'] });
    E.push({ nivel: 1, titulo: 'El cobre del cable', enunciado: 'El cobre de un cable funde justo a 1085 °C, ni antes ni después. ¿Es un sólido cristalino o amorfo?', datos: D2S,
      solucion: [{ texto: 'Fundir a una temperatura fija indica que todas sus uniones son iguales: sus átomos forman un orden que se repite.' }], respuesta: ['Cristalino'] });
    E.push({ nivel: 1, titulo: 'Un átomo en una cara', enunciado: 'Un átomo está en el centro de una cara de una celda cúbica. ¿Entre cuántas celdas se reparte y qué parte le toca a cada una?', datos: [D2C],
      solucion: [{ texto: 'Una cara la comparten 2 celdas, una a cada lado: a cada una le toca la mitad.' }], respuesta: ['Entre 2: ', Aa('1/2'), ' a cada una'] });
    E.push({ nivel: 2, titulo: 'Esquinas y caras de los lados', enunciado: 'Una celda cúbica tiene un átomo en cada esquina y uno en el centro de cada una de sus 4 caras de los lados (no en la de arriba ni en la de abajo). ¿Cuántos átomos le tocan?', datos: [D2C],
      solucion: [{ texto: 'Ocho esquinas a un octavo y cuatro caras a una mitad.', ecuacion: ['8 · 1/8 + 4 · 1/2 = 1 + 2 = ', Aa('3 átomos')] }], respuesta: [Aa('3 átomos')] });
    E.push({ nivel: 2, titulo: 'El cloruro de cesio', enunciado: 'En la celda del cloruro de cesio, los iones Cl⁻ están en las 8 esquinas y un ion Cs⁺ en el centro. ¿Cuántos de cada uno le tocan, y qué fórmula sale?', datos: [D2C, D2F],
      solucion: [{ texto: 'Las esquinas dan un cloruro; el centro, un cesio entero.', ecuacion: ['Cl⁻: 8 · 1/8 = ', Aa('1'), SEP, 'Cs⁺: ', Aa('1')] }, { texto: 'Uno de cada uno: la fórmula es CsCl.' }], respuesta: [Aa('1'), ' y ', Aa('1'), ': CsCl'] });
    E.push({ nivel: 2, titulo: 'La celda de la sal', enunciado: 'En la celda de la sal, los Cl⁻ están en las esquinas y en el centro de las caras, y los Na⁺, en el centro de las 12 aristas y en el centro. ¿Cuántos de cada uno le tocan?', datos: [D2C],
      solucion: [{ texto: 'Se cuenta cada ion por separado.', ecuacion: ['Cl⁻: 8 · 1/8 + 6 · 1/2 = ', Aa('4')] }, { texto: 'Y el sodio, con las aristas y el centro.', ecuacion: ['Na⁺: 12 · 1/4 + 1 = ', Aa('4')] },
        { texto: 'Cuatro y cuatro: uno a uno, como dice NaCl.' }], respuesta: [Aa('4'), ' Cl⁻ y ', Aa('4'), ' Na⁺'] });
    E.push({ nivel: 2, titulo: 'Tres clases de átomos', enunciado: 'En una celda de perovskita, el calcio está en las 8 esquinas, el oxígeno en el centro de las 6 caras y el titanio en el centro. ¿Qué fórmula tiene?', datos: [D2C, D2F],
      solucion: [{ texto: 'Calcio: 8 · 1/8 = 1. Oxígeno: 6 · 1/2 = 3. Titanio: 1.', ecuacion: ['Ca : Ti : O = ', Aa('1'), ' : ', Aa('1'), ' : ', Aa('3')] }], respuesta: ['CaTiO₃'] });
    E.push({ nivel: 2, titulo: 'Cuál es cristalino', enunciado: 'Dos muestras blancas se calientan despacio: la primera se ablanda entre 60 °C y 75 °C; la segunda funde justo a 80 °C. ¿Cuál es cristalina y por qué?', datos: D2S,
      solucion: [{ texto: 'Fundir a una temperatura fija es propio de un orden que se repite: todas las uniones se rompen a la vez. Ablandarse en un rango es de un sólido amorfo.' }], respuesta: ['La segunda, que funde a 80 °C justos'] });
    {
      const ops = ['Zn₂S₇', 'ZnS₂', 'Zn₄S₃', 'ZnS', 'Zn₄S₇'];
      E.push({ nivel: 3, titulo: 'La blenda de zinc', enunciado: 'En la celda de la blenda, los S²⁻ están en las 8 esquinas y en el centro de las 6 caras, y hay 4 iones Zn²⁺ enteros dentro de la celda. ¿Cuál es su fórmula?', datos: [D2C, D2F], alternativas: ops,
        solucion: [{ texto: 'Azufre: 8 · 1/8 + 6 · 1/2 = 4. Zinc: 4 enteros. Cuatro y cuatro: uno a uno.' },
          { texto: ['La ', letra('A'), ' cuenta enteros los 14 sitios de azufre; la ', letra('B'), ' reparte los zinc de adentro, que son enteros; la ', letra('C'), ' olvida las esquinas, y la ', letra('E'), ' cuenta enteros los azufres de las caras.'] }],
        respuesta: [letra('D'), ', ZnS'] });
    }
    {
      const ops = ['VVV', 'FVV', 'VFV', 'VFF', 'FFV'];
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: 'I. El vidrio común es un sólido amorfo. II. La sal es amorfa porque está hecha de iones. III. Un sólido cristalino funde a una temperatura fija. ¿Cuál es la secuencia correcta?', datos: D2S, alternativas: ops,
        solucion: [{ texto: 'I es verdadera: el vidrio no tiene orden. II es falsa: la sal es un cristal, y ser de iones no la vuelve amorfa. III es verdadera.' },
          { texto: ['La ', letra('A'), ' acepta que la sal es amorfa; la ', letra('B'), ' niega que el vidrio sea amorfo; la ', letra('D'), ' niega la fusión fija, y la ', letra('E'), ' falla en las dos primeras.'] }],
        respuesta: [letra('C'), ', VFV'] });
    }
    {
      const ops = ['CaF₂', 'CaF', 'Ca₂F', 'Ca₇F₄', 'CaF₄'];
      E.push({ nivel: 3, titulo: 'La fluorita', enunciado: 'En la celda de la fluorita, los Ca²⁺ están en las 8 esquinas y en el centro de las 6 caras, y hay 8 iones F⁻ enteros dentro. ¿Cuál es su fórmula?', datos: [D2C, D2F], alternativas: ops,
        solucion: [{ texto: 'Calcio: 8 · 1/8 + 6 · 1/2 = 4. Flúor: 8 enteros. Cuatro a ocho es uno a dos.' },
          { texto: ['La ', letra('B'), ' iguala las dos clases; la ', letra('C'), ' pone la razón al revés; la ', letra('D'), ' cuenta los 14 sitios de calcio enteros, y la ', letra('E'), ' toma 2 calcios en vez de 4.'] }],
        respuesta: [letra('A'), ', CaF₂'] });
    }
    {
      const bien = 1 + 3 + 3 + 1;
      const al = alternativas(atomosTxt(bien), [{ v: atomosTxt(27), por: 'cuenta los 27 sitios como átomos enteros' }, { v: atomosTxt(5), por: 'olvida los átomos de las aristas' }, { v: atomosTxt(7), por: 'no suma el átomo del centro' }, { v: atomosTxt(4), por: 'cuenta solo las esquinas y las caras, como en la centrada en las caras' }], 'E', x => x, conColor('c-i'));
      E.push({ nivel: 3, titulo: 'Una celda muy llena', enunciado: 'Una celda cúbica tiene un átomo en cada esquina, en el centro de cada una de sus 12 aristas, en el centro de cada una de sus 6 caras y uno en el centro. ¿Cuántos átomos le tocan?', datos: [D2C], alternativas: al.alternativas,
        solucion: [{ texto: 'Las 8 esquinas a un octavo dan 1; las 12 aristas a un cuarto, 3; las 6 caras a una mitad, 3, y el centro, 1.', ecuacion: ['1 + 3 + 3 + 1 = ', Aa(atomosTxt(bien))] }, al.explica], respuesta: al.respuesta });
    }
    {
      const ops = ['En su fórmula', 'En el orden de sus partículas', 'En el tamaño de sus átomos', 'En que el vidrio es un líquido', 'En la clase de átomos que tienen'];
      E.push({ nivel: 3, titulo: 'Cuarzo y vidrio de sílice', enunciado: 'El cuarzo y el vidrio de sílice tienen la misma fórmula, SiO₂. El cuarzo forma prismas de caras planas; el vidrio se rompe en curvas. ¿En qué se diferencian?', datos: D2S, alternativas: ops,
        solucion: [{ texto: 'Tienen los mismos átomos, en la misma proporción y del mismo tamaño. El cuarzo los repite en un orden; el vidrio los deja fijos sin orden.' },
          { texto: ['La ', letra('A'), ' y la ', letra('E'), ' olvidan que los dos son SiO₂; la ', letra('C'), ' cambia el tamaño de los átomos, y la ', letra('D'), ' confunde un sólido sin orden con un líquido.'] }],
        respuesta: [letra('B'), ', en el orden de sus partículas'] });
    }
    return E;
  })();

  const cristales = {
    id: 'cristales',
    titulo: 'Sólidos cristalinos y amorfos',
    pregunta: '¿En qué se diferencia por dentro un cristal de un vidrio?',
    temas: ['Sólidos cristalinos y amorfos'],
    pieza: 'quim-red-3d',
    aprendizaje: 'Un cristal repite una celda en orden; un sólido amorfo no tiene orden. A la celda le toca lo que queda dentro de cada átomo.',
    actividad: 'Girar la celda de un cristal y contar qué parte de cada átomo le toca.',
    lee: {
      tarjetas: [
        { titulo: 'La sal y el vidrio', texto: 'Mira un grano de sal con una lupa: es un cubito de caras planas y esquinas rectas. Un vaso roto, en cambio, deja bordes curvos. Los dos son sólidos, pero por dentro no se acomodan igual.',
          pieza: 'quim-liquidos', dibujo: OBJ('salero', 'Granos de sal y un vaso roto') },
        { titulo: 'Una caja que se repite', texto: 'En un cristal, las partículas siguen un orden que se repite en las tres direcciones, como los ladrillos de un muro. La caja más pequeña de ese orden es la celda unitaria; repetida una y otra vez, arma todo el cristal.' },
        { titulo: 'Átomos compartidos', texto: 'Las celdas se tocan unas con otras. Un átomo en una esquina queda repartido entre las 8 celdas que se juntan ahí, y uno en el centro de una cara, entre 2. A cada celda le toca solo la parte que queda dentro.' },
        { titulo: 'Qué mirar', texto: 'En el juego, la celda gira sola. Cambia de red y cuenta qué parte de cada esfera queda dentro del cubo.' },
      ],
    },
    ejemplos: EJEMPLOS_CR,
    juega: {
      consigna: 'Una celda de un cristal metálico, con esferas chicas para ver adentro, gira sola. Cambia la red y lee cuántos átomos le tocan.',
      mision: { texto: 'Elige la red a la que le tocan 2 átomos por celda.', logrado: v => ML.celda(v.red).atomosPorCelda === 2,
        bien: 'Listo: centrada en el cuerpo. Ocho octavos de las esquinas, más el átomo entero del centro.' },
      voz: 'Cuenta solo el trozo de esfera que queda dentro.',
      leyenda: [{ s: Aa('1/8, 1/2, 1'), t: 'la parte de cada esfera que cuenta' }, { s: 'esferas tenues', t: 'lo que queda fuera de la celda' }],
      controles: [{ id: 'red', etiqueta: 'Red', opciones: ML.REDES_ORDEN.map(k => ({ valor: k, texto: RED_TXT[k] })) },
        { id: 'giro', etiqueta: 'Giro', min: 0, max: 360, paso: 30, inicio: 0, unidad: '°', decimales: 0, auto: { velocidad: 30 } }],
      dibujo: v => celda3d(v.red, v.giro || 0),
      lectura: v => { const q = cuentaCelda(v.red); return [`${q.texto} = `, Aa(atomosTxt(q.n)), ' por celda']; },
      minimo: 3,
    },
    predice: {
      pregunta: 'La sal y el vidrio son sólidos, pero el vidrio, al romperse, no deja caras planas ni esquinas rectas como un grano de sal. Visto con la lupa, ¿por qué?',
      datos: ['La sal y el vidrio son sólidos a la temperatura de una casa'],
      voz: 'Piensa en el orden de las partículas, no en lo duro.',
      opciones: [
        { id: 'c', texto: 'Sus partículas están fijas, pero sin un orden que se repita', correcta: true },
        { id: 'liquido', texto: 'Es un líquido que fluye muy, muy lento', error: 'QM-VIDRIO-LIQUIDO', siFuera: 'Bien que el vidrio tiene algo distinto. Pero no fluye: sus partículas no cambian de lugar. Es un sólido, solo que sin orden.' },
        { id: 'libres', texto: 'Sus partículas se mueven libres, como en un gas', error: 'QM-ESTADO', siFuera: 'Es cierto que sus partículas vibran. Pero no están libres: el vidrio tiene forma propia, como todo sólido.' },
        { id: 'chicas', texto: 'Sus partículas son más pequeñas que las de la sal', error: 'GQ16', siFuera: 'Bien que piensas en las partículas. Pero las caras planas no dependen del tamaño: dependen de si se acomodan en un orden que se repite.' },
      ],
      dibujo: salVidrio(false),
      revelar: salVidrio(true),
      coincide: 'Coincide: el vidrio tiene sus partículas fijas, pero sin un orden que se repita.',
      noCoincide: 'El vidrio es un sólido: sus partículas están fijas, pero sin un orden que se repita.',
    },
    mira: {
      haz: ['Mira el vidrio', 'Calienta los dos', 'Cuenta los átomos de una celda'],
      pieza: 'quim-particulas',
      datos: salVidrio(true).datos,
      voz: 'Comparemos el orden de los dos sólidos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En la sal, los iones de sodio y de cloro se alternan en un orden que se repite. Por eso un grano se rompe en caras planas y esquinas rectas.' },
        { estado: { corte: 2 }, texto: 'En el vidrio, las partículas también están fijas, pero sin un orden que se repita: se rompe en curvas. Es un sólido amorfo, no un líquido lento.' },
        { estado: { corte: 2 }, texto: 'Al calentarlo, un cristal funde de golpe a una temperatura fija, porque todas sus uniones son iguales. Uno amorfo se ablanda de a pocos: sus uniones no son todas iguales.' },
        { estado: { corte: 2 }, texto: 'Para contar los átomos de una celda, cada uno vale la parte que queda dentro: esquina 1/8, arista 1/4, cara 1/2 y centro 1.', ecuacion: ['centrada en las caras: 8 · 1/8 + 6 · 1/2 = ', Aa('4 átomos')] },
      ],
    },
    regla: {
      texto: 'Un sólido cristalino repite un orden: una celda unitaria, repetida como ladrillos, arma todo el cristal, y funde a una temperatura fija. Uno amorfo, como el vidrio, tiene sus partículas fijas pero sin orden, y se ablanda de a pocos. A una celda le toca la parte de cada átomo que queda dentro de ella.',
      ecuacion: [Aa('átomos'), ' = ', { frac: ['esquinas', '8'] }, ' + ', { frac: ['aristas', '4'] }, ' + ', { frac: ['caras', '2'] }, ' + centro'],
      condicion: 'el cristal está hecho de celdas iguales que se tocan por sus caras: cada esquina la comparten 8 celdas, cada arista 4 y cada cara 2.',
      voz: 'Cuenta solo lo que queda dentro de la caja.',
      dibujo: celda3d('fcc', 30),
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 2: el chocolate templado (Wille y Lutton, 1966: seis formas de la manteca de cacao; la V funde
  // cerca de 34 °C; las I a IV, entre 17 y 28 °C). Pregunta con otros números que la Predice y los ejemplos.
  cristales.mundo = {
    hecho: 'El chocolate bien templado se quiebra con un chasquido',
    parrafos: [
      'La manteca de cacao puede cristalizar de seis maneras distintas, cada una con su propio orden y su propia temperatura de fusión. Los chocolateros la templan: la funden, la enfrían y la calientan apenas, para que cristalice en la forma llamada V.',
      'Esa forma funde cerca de 34 °C: aguanta firme en la mano un momento y se derrite en la boca, más caliente. El chocolate bien templado brilla y se quiebra con un chasquido; uno mal templado queda opaco, blando y con manchas blancas.',
    ],
    pregunta: {
      texto: 'Un chocolate mal templado tiene su manteca en formas que funden entre 17 °C y 28 °C. ¿Qué le pasa en una mano a unos 32 °C?',
      opciones: [
        { id: 'c', texto: 'Se ablanda y mancha, porque sus cristales funden antes', correcta: true },
        { id: 'igual', texto: 'Aguanta como el templado: es la misma manteca', error: 'QM-FUSION-SOLO-SUSTANCIA', siFuera: 'Es cierto que la sustancia es la misma. Pero la temperatura de fusión depende de cómo se ordenan sus cristales, y estos funden por debajo de 32 °C.' },
        { id: 'nunca', texto: 'No se derrite: un cristal no funde con el calor de una mano', error: 'QM-CRISTAL-NO-FUNDE', siFuera: 'Bien que un cristal tiene su temperatura fija de fusión. Pero si esa temperatura es menor que la de la mano, funde.' },
      ],
      porque: 'Cada forma cristalina funde a su propia temperatura fija. Las del chocolate mal templado funden por debajo de 28 °C, así que con 32 °C se derriten; la forma V aguantaría hasta cerca de 34 °C.',
    },
    fuente: 'Wille y Lutton (1966), J. Am. Oil Chem. Soc. 43: seis formas cristalinas de la manteca de cacao.',
  };

  // Así se resuelve: celdas de una lista propia (no están en el banco del generador ni en los ejemplos).
  const RES2 = [
    { txt: 'un átomo en cada esquina, en el centro de cada cara y 4 átomos enteros dentro', ec: '8 · 1/8 + 6 · 1/2 + 4', n: 8, nombre: 'la del diamante' },
    { txt: 'un átomo en cada esquina y 2 átomos enteros dentro', ec: '8 · 1/8 + 2', n: 3, nombre: 'una celda con dos átomos dentro' },
    { txt: 'un átomo en el centro de cada una de sus 12 aristas y uno en el centro, sin nada en las esquinas', ec: '12 · 1/4 + 1', n: 4, nombre: 'una celda sin esquinas' },
    { txt: 'un átomo en el centro de cada una de sus 6 caras, sin nada en las esquinas', ec: '6 · 1/2', n: 3, nombre: 'una celda de caras' },
  ];
  cristales.resuelve = {
    generar(s) {
      const c = RES2[idx(s, RES2.length)];
      return { enunciado: `Una celda cúbica tiene ${c.txt}. ¿Cuántos átomos le tocan?`, datos: [D2C],
        pasos: [
          { tipo: 'pide', texto: 'Se pide cuántos átomos le tocan a una sola celda, contando solo lo que queda dentro.' },
          { tipo: 'datos', texto: `La celda es ${c.nombre}: ${c.txt}.` },
          { tipo: 'regla', texto: 'Cada átomo vale la parte que queda dentro de la celda.', ecuacion: [Aa('átomos'), ' = ', { frac: ['esquinas', '8'] }, ' + ', { frac: ['aristas', '4'] }, ' + ', { frac: ['caras', '2'] }, ' + centro'] },
          { tipo: 'cuentas', texto: 'Se suma cada grupo de sitios.', ecuacion: [`${c.ec} = `, Aa(atomosTxt(c.n))] },
          { tipo: 'sentido', texto: 'Sale menos que el número de sitios dibujados, como debe ser: los átomos compartidos no le pertenecen enteros a esta celda.' },
        ],
        respuesta: [Aa(atomosTxt(c.n))] };
    },
  };
  cristales.ahoraTu = {
    voz: 'Fíjate qué te piden: el orden de las partículas o la parte de cada átomo que le toca a la celda.',
    generar: s => desdeGenerador(['tipo-solido', 'atomos-celda', 'celda-mixta'], s),
  };

  // =====================================================================================================================
  // ---------- Idea 3: tensión superficial y viscosidad (otra Predice: el mercurio en el tubo) ----------
  // Objeto: los tubitos en el vaso (quim-liquidos). Juego: dos tubos de vidrio en agua, uno de 1 mm de radio fijo y otro
  // que cambia; la subida va a escala. Cambia: el radio · Permanece: el agua, a 20 °C · Debe verse: que h · r no cambia.
  // Se reserva: un líquido que no moja el vidrio (la Predice). Errores: QM-CAPILAR-* (hipótesis).
  // Ley de Jurin con ángulo de contacto ≈ 0 (valores de libro, no van al alumno): agua γ = 0,0728 N/m, ρ = 998 kg/m³;
  // h · r = 2γ/(ρg) ≈ 14,87 mm². Mercurio en vidrio (γ = 0,485 N/m, ángulo de 140°, ρ = 13 534 kg/m³) en 0,5 mm: baja unos
  // 11 mm; ese número no se escribe (solo «baja»).
  const KAG = 2 * 0.0728 / (998 * 9.81) * 1e6;                       // h · r del agua, en mm²
  const subida = r => KAG / r;
  const tuboAgua = (r, extra = {}) => Object.assign({ liquido: 'agua', r, h: subida(r), rotulo: `${f(subida(r), 1)} mm` }, extra);
  const capJuego = r => LQ({ vista: 'capilar', paneles: [tuboAgua(1), tuboAgua(r)],
    alt: `Dos tubos de vidrio en agua: en el de 1 mm de radio el agua sube ${f(subida(1), 1)} mm; en el de ${f(r, 2)} mm sube ${f(subida(r), 1)} mm.` });
  const capPredice = ver => LQ({ vista: 'capilar', paneles: [tuboAgua(0.5), { liquido: 'mercurio', r: 0.5, h: -11, rotulo: ver ? 'baja' : '?', oculto: !ver }],
    alt: ver ? `Dos tubos de 0,5 mm de radio: en agua, el agua sube ${f(subida(0.5), 1)} mm; en mercurio, el mercurio baja bajo el nivel de afuera.`
      : `Dos tubos de 0,5 mm de radio: en agua, el agua sube ${f(subida(0.5), 1)} mm; el tubo en mercurio tiene un «?».` });

  // Ejemplos de la idea 3. Revisados aparte (verif/ejemplos.py): cada subida con h · r constante.
  // Letras correctas de nivel 3: C, E, A, D, B.
  const D3H = 'Para un mismo líquido y un mismo vidrio, la subida por el radio no cambia: h · r es constante';
  const D3L = 'h: lo que sube el líquido; r: el radio del tubo';
  const D3F = 'Más atracción entre moléculas: más tensión superficial y más viscosidad';
  const mmT = x => `${f(x, 1)} mm`;
  const EJEMPLOS_CA = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'El tubo a la mitad', enunciado: 'El agua sube 25 mm en un tubo de vidrio de 0,6 mm de radio. ¿Cuánto sube en un tubo de 0,3 mm?', datos: [D3H, D3L],
      figura: LQ({ vista: 'capilar', paneles: [{ liquido: 'agua', r: 0.6, h: 25, rotulo: '25 mm' }, { liquido: 'agua', r: 0.3, h: 50, rotulo: '?', oculto: true }] }),
      solucion: [{ texto: 'Con la mitad del radio, h · r se mantiene si la subida se duplica.', ecuacion: ['h = 25 · 0,6 / 0,3 = 50 mm'] }], respuesta: ['50 mm'] });
    E.push({ nivel: 1, titulo: 'Quién moja el vidrio', enunciado: 'Una gota de agua se extiende sobre un vidrio limpio; una de mercurio queda como una bolita. ¿Cuál moja el vidrio?', datos: ['Un líquido moja una pared si se atrae a ella más que a sí mismo'],
      solucion: [{ texto: 'El agua se extiende: se atrae al vidrio. El mercurio se encoge en bolita: se atrae más a sí mismo.' }], respuesta: ['El agua'] });
    E.push({ nivel: 1, titulo: 'Miel o agua', enunciado: 'Se vuelca una cucharada de miel y otra de agua a la vez. ¿Cuál tiene más viscosidad?', datos: ['Viscosidad: cuánto le cuesta a un líquido fluir'],
      solucion: [{ texto: 'La miel cae despacio, como un hilo grueso: le cuesta más fluir, así que tiene más viscosidad.' }], respuesta: ['La miel'] });
    E.push({ nivel: 1, titulo: 'El clip que flota', enunciado: 'Un clip de acero, puesto con cuidado, flota sobre el agua de un vaso, aunque el acero es mucho más denso que el agua. ¿Qué lo sostiene?', datos: ['La superficie de un líquido se porta como una piel tensa'],
      solucion: [{ texto: 'No flota como un bote: lo sostiene la superficie del agua, tensa como una piel. Es la tensión superficial.' }], respuesta: ['La tensión superficial del agua'] });
    E.push({ nivel: 1, titulo: 'Aceite en la sartén', enunciado: 'El aceite de cocina corre más rápido en la sartén caliente que en la botella fría. Al calentarlo, ¿su viscosidad sube o baja?', datos: ['Viscosidad: cuánto le cuesta a un líquido fluir'],
      solucion: [{ texto: 'Si corre más rápido, le cuesta menos fluir: su viscosidad baja al calentarlo.' }], respuesta: ['Baja'] });
    E.push({ nivel: 2, titulo: 'Un tubo tres veces más fino', enunciado: 'El agua sube 16 mm en un tubo de 0,9 mm de radio. ¿Cuánto sube en uno de 0,3 mm?', datos: [D3H, D3L],
      solucion: [{ texto: 'Primero el producto h · r de este líquido; después se divide entre el radio nuevo.', ecuacion: ['h · r = 16 · 0,9 = 14,4 mm²'] }, { ecuacion: ['h = 14,4 / 0,3 = 48 mm'], texto: 'Con un tercio del radio, sube el triple.' }], respuesta: ['48 mm'] });
    E.push({ nivel: 2, titulo: 'Qué radio hace falta', enunciado: 'El agua sube 40 mm en un tubo de 0,4 mm de radio. ¿Qué radio debe tener otro tubo para que el agua suba solo 10 mm?', datos: [D3H, D3L],
      solucion: [{ texto: 'h · r no cambia: 40 · 0,4 = 16 mm².', ecuacion: ['r = 16 / 10 = 1,6 mm'] }, { texto: 'Para subir la cuarta parte, el tubo tiene que ser 4 veces más ancho.' }], respuesta: ['1,6 mm'] });
    E.push({ nivel: 2, titulo: 'Agua o acetona', enunciado: 'A 20 °C, ¿cuál tiene mayor tensión superficial: el agua o la acetona?', datos: ['Agua: puentes de hidrógeno entre sus moléculas', 'Acetona: polar, sin H unido a O; dipolo-dipolo', D3F],
      solucion: [{ texto: 'Los puentes de hidrógeno del agua la hacen atraerse más que la acetona. Más atracción, más tensión superficial.' }], respuesta: ['El agua'] });
    E.push({ nivel: 2, titulo: 'Moléculas largas', enunciado: 'El pentano tiene moléculas cortas, de 5 carbonos; el aceite de cocina, moléculas largas, de más de 50 carbonos. Los dos son apolares. ¿Cuál es más viscoso?', datos: ['Las moléculas largas se enredan unas con otras y se atraen más por London', D3F],
      solucion: [{ texto: 'Las moléculas largas del aceite se enredan y se atraen más: le cuesta más fluir.' }], respuesta: ['El aceite'] });
    E.push({ nivel: 2, titulo: 'Con detergente', enunciado: 'El agua sube 30 mm en un tubo delgado. Se le echa detergente, que baja su tensión superficial. En el mismo tubo, ¿sube más o menos que antes?', datos: ['La subida en un tubo delgado crece con la tensión superficial del líquido'],
      solucion: [{ texto: 'La pared jala la columna a través de la superficie del líquido. Con menos tensión superficial, ese jalón es menor y el agua sube menos.' }], respuesta: ['Menos que 30 mm'] });
    {
      const ops = ['VVV', 'FFV', 'VFV', 'VVF', 'FFF'];
      E.push({ nivel: 3, titulo: 'Tres afirmaciones', enunciado: 'I. La tensión superficial del agua baja al calentarla. II. El mercurio sube por un tubo de vidrio delgado. III. La glicerina es más viscosa que el agua. ¿Cuál es la secuencia correcta?', datos: [D3F, 'Al calentar un líquido, su tensión superficial y su viscosidad bajan'], alternativas: ops,
        solucion: [{ texto: 'I es verdadera. II es falsa: el mercurio no moja el vidrio y baja. III es verdadera: la glicerina cae como jarabe.' },
          { texto: ['La ', letra('A'), ' y la ', letra('D'), ' creen que el mercurio sube; la ', letra('B'), ' niega que el calor baje la tensión, y la ', letra('E'), ' niega las tres.'] }],
        respuesta: [letra('C'), ', VFV'] });
    }
    {
      const bien = 30 * 0.5 / 1.5;
      const al = alternativas(mmT(bien), [{ v: mmT(30 * 1.5 / 0.5), por: 'multiplica por la razón de radios al revés' }, { v: mmT(30), por: 'cree que la subida no depende del tubo' }, { v: mmT(30 * (0.5 / 1.5) ** 2), por: 'usa el cuadrado de la razón de radios' }, { v: mmT(15), por: 'divide entre 2 en vez de entre 3' }], 'E', x => x);
      E.push({ nivel: 3, titulo: 'Del tubo fino al grueso', enunciado: 'El agua sube 30 mm en un tubo de 0,5 mm de radio. ¿Cuánto sube en un tubo de 1,5 mm?', datos: [D3H, D3L], alternativas: al.alternativas,
        solucion: [{ texto: 'h · r = 30 · 0,5 = 15 mm², que no cambia.', ecuacion: ['h = 15 / 1,5 = 10 mm'] }, al.explica], respuesta: al.respuesta });
    }
    {
      const ops = ['Glicerina', 'Etanol', 'Hexano', 'Los tres igual', 'El de mayor masa molar'];
      E.push({ nivel: 3, titulo: 'El más viscoso', enunciado: 'A 20 °C se comparan glicerina, etanol y hexano. ¿Cuál es el más viscoso?', datos: ['Glicerina: tres grupos O–H por molécula', 'Etanol: un grupo O–H por molécula', 'Hexano, C₆H₁₄: apolar, solo fuerzas de London', D3F], alternativas: ops,
        solucion: [{ texto: 'Con tres grupos O–H, la glicerina forma muchos más puentes de hidrógeno que el etanol, y el hexano no forma ninguno: la glicerina es la que más se atrae.' },
          { texto: ['La ', letra('B'), ' cuenta un solo puente por molécula; la ', letra('C'), ' elige el que menos se atrae; la ', letra('D'), ' olvida que sus fuerzas son distintas, y la ', letra('E'), ' busca por la masa y no por la atracción.'] }],
        respuesta: [letra('A'), ', glicerina'] });
    }
    {
      const ops = ['El de poros gruesos', 'Los dos igual', 'Ninguno: el papel no es un tubo', 'El de poros finos', 'El que esté más seco'];
      E.push({ nivel: 3, titulo: 'Dos papeles toalla', enunciado: 'Dos tiras de papel toalla tocan el agua de un plato: una tiene poros finos y la otra, poros gruesos. Los poros funcionan como tubos delgados. ¿En cuál sube más alto el agua?', datos: [D3H, D3L], alternativas: ops,
        solucion: [{ texto: 'Cada poro es un tubo delgado que el agua moja: cuanto más angosto, más sube, porque h · r no cambia.' },
          { texto: ['La ', letra('A'), ' cree que más ancho jala más; la ', letra('B'), ' olvida el radio; la ', letra('C'), ' no ve los poros como tubos, y la ', letra('E'), ' cambia el radio por la humedad.'] }],
        respuesta: [letra('D'), ', el de poros finos'] });
    }
    {
      const ops = ['El que sube más tiene el triple de radio', 'El que sube más tiene un tercio del radio', 'Los dos tienen el mismo radio', 'El que sube más tiene un noveno del radio', 'No se puede saber sin el líquido'];
      E.push({ nivel: 3, titulo: 'Tres veces más alto', enunciado: 'En dos tubos de vidrio con la misma agua, en uno el agua sube 3 veces más que en el otro. ¿Qué relación hay entre sus radios?', datos: [D3H, D3L], alternativas: ops,
        solucion: [{ texto: 'h · r es el mismo en los dos: si h es 3 veces mayor, r tiene que ser 3 veces menor.' },
          { texto: ['La ', letra('A'), ' pone la relación al revés; la ', letra('C'), ' olvida el radio; la ', letra('D'), ' usa el cuadrado, y la ', letra('E'), ' no ve que el líquido es el mismo en los dos tubos.'] }],
        respuesta: [letra('B'), ', un tercio del radio'] });
    }
    return E;
  })();

  const capilar = {
    id: 'capilaridad',
    titulo: 'Tensión superficial y viscosidad',
    pregunta: '¿Por qué el agua sube sola por un tubo delgado y la miel fluye lento?',
    temas: ['Tensión superficial, viscosidad y capilaridad'],
    pieza: 'quim-liquidos',
    aprendizaje: 'Más atracción entre moléculas, más tensión superficial y viscosidad; al calentar bajan. Un líquido que moja sube más en un tubo más angosto.',
    actividad: 'Cambiar el grosor de un tubo de vidrio y medir cuánto sube el agua.',
    lee: {
      tarjetas: [
        { titulo: 'Agua que sube sola', texto: 'Mete en un vaso de agua tres tubitos de vidrio delgados: el agua sube sola por dentro, sin que nadie la empuje, y más en el más delgado. El mismo jalón entre moléculas hace que un clip pueda flotar en el agua.',
          dibujo: OBJ('tubos', 'Tres tubitos de vidrio en un vaso de agua') },
        { titulo: 'La piel del agua', texto: 'Una molécula del medio del líquido es jalada por sus vecinas hacia todos lados. Una de la superficie solo tiene vecinas abajo y a los lados: queda jalada hacia adentro. Por eso la superficie se porta como una piel tensa.',
          dibujo: OBJ('piel', 'Jalones en el medio y en la superficie') },
        { titulo: 'Cuánto cuesta fluir', texto: 'La miel y la glicerina fluyen lento; el agua, rápido. Cuanto más se atraen sus moléculas, o si son largas y se enredan, más le cuesta a un líquido fluir.',
          dibujo: OBJ('miel', 'Miel y agua que caen de una cuchara') },
        { titulo: 'Qué mirar', texto: 'En el juego, los dos tubos están en agua, que moja el vidrio. Cambia el grosor del tubo de la derecha y compara cuánto sube con el de la izquierda.' },
      ],
    },
    ejemplos: EJEMPLOS_CA,
    juega: {
      consigna: 'Dos tubos de vidrio en un vaso de agua: el de la izquierda tiene 1 mm de radio; el de la derecha lo eliges tú.',
      mision: { texto: 'Consigue que el agua suba el doble que en el tubo de 1 mm.', logrado: v => Math.abs(v.r - 0.5) < 1e-9,
        bien: 'Listo: con la mitad del radio, el agua sube el doble.' },
      voz: 'Prueba tubos cada vez más angostos.',
      leyenda: [{ s: 'h', t: 'lo que sube el agua, en mm' }, { s: 'r', t: 'el radio del tubo, en mm' }, { s: 'línea punteada', t: 'el nivel del agua afuera' }],
      controles: [{ id: 'r', etiqueta: 'r', min: 0.25, max: 2, paso: 0.25, inicio: 2, unidad: 'mm', decimales: 2 }],
      dibujo: v => capJuego(v.r),
      lectura: v => [v.r === 1 ? `r = 1 mm: h = ${f(subida(1), 1)} mm, la de referencia` : `r = ${f(v.r, 2)} mm: h = ${f(subida(v.r), 1)} mm, ${f(1 / v.r, 2)} veces la de 1 mm`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En un tubo de vidrio de 0,5 mm de radio, el agua sube unos 30 mm. El tubo se mete en mercurio, cuyos átomos se atraen entre sí mucho más que al vidrio. ¿Qué hace el mercurio en el tubo?',
      datos: ['El mercurio es unas 13,6 veces más denso que el agua'],
      voz: 'Piensa en a quién se atrae más el mercurio.',
      opciones: [
        { id: 'c', texto: 'Baja: queda por debajo del nivel de afuera', correcta: true },
        { id: 'menos', texto: 'Sube, pero menos que el agua, porque pesa más', error: 'QM-CAPILAR-PESO', siFuera: 'Bien que el mercurio no se porta como el agua. Pero no sube nada: el agua sube porque se atrae al vidrio, y el mercurio se atrae más a sí mismo.' },
        { id: 'igual', texto: 'Sube lo mismo que el agua: el tubo es el mismo', error: 'QM-CAPILAR-IGUAL', siFuera: 'Es cierto que el tubo es el mismo. Pero la subida depende de cómo se atrae el líquido al vidrio, y el mercurio casi no se atrae a él.' },
        { id: 'nada', texto: 'Se queda justo al nivel de afuera', error: 'QM-CAPILAR-NADA', siFuera: 'Bien que no sube. Pero tampoco se queda quieto: jalado hacia sí mismo, se hunde un poco dentro del tubo.' },
      ],
      dibujo: capPredice(false),
      revelar: capPredice(true),
      coincide: 'Coincide: el mercurio no moja el vidrio, y en el tubo baja.',
      noCoincide: 'El mercurio se atrae a sí mismo más que al vidrio: no lo moja, y en el tubo baja.',
    },
    mira: {
      haz: ['Mete los tubos en agua', 'Prueba con mercurio', 'Compara agua y miel'],
      datos: { vista: 'capilar', paneles: [tuboAgua(1, { desde: 1 }), tuboAgua(0.5, { desde: 2 }), { liquido: 'mercurio', r: 0.5, h: -11, rotulo: 'baja', desde: 3 }],
        alt: `Tres tubos: agua en uno de 1 mm, que sube ${f(subida(1), 1)} mm; agua en uno de 0,5 mm, que sube ${f(subida(0.5), 1)} mm, y mercurio en uno de 0,5 mm, que baja.` },
      voz: 'Separemos lo que jala del líquido de lo que lo frena.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Las moléculas de la superficie solo son jaladas hacia adentro y hacia los lados: la superficie queda tensa como una piel. Esa es la tensión superficial, y crece con la atracción entre moléculas.' },
        { estado: { corte: 2 }, texto: 'El agua se atrae al vidrio y lo moja: sube por la pared. En un tubo más delgado hay más pared por cada gota, y sube más: la subida por el radio no cambia.', ecuacion: ['h · r: 29,7 · 0,5 ≈ 14,9 · 1'] },
        { estado: { corte: 3 }, texto: 'El mercurio se atrae a sí mismo mucho más que al vidrio: no lo moja, se encoge, y dentro del tubo baja.' },
        { estado: { corte: 3 }, texto: 'La viscosidad también crece con la atracción entre moléculas, y con moléculas largas que se enredan. Al calentar un líquido, su tensión superficial y su viscosidad bajan.' },
      ],
    },
    regla: {
      texto: 'La tensión superficial y la viscosidad crecen con la atracción entre las moléculas, y bajan al calentar el líquido. Un líquido que moja el vidrio sube por un tubo delgado, más cuanto más angosto: con la mitad del radio, el doble de subida. Uno que no lo moja, como el mercurio, baja.',
      ecuacion: ['h · r = constante'],
      condicion: 'el tubo es delgado y de vidrio limpio, y el líquido y su temperatura no cambian; la viscosidad decide cuánto tarda en subir, no hasta dónde.',
      voz: 'Más angosto, más sube; y si no moja, baja.',
      dibujo: LQ({ vista: 'capilar', paneles: [tuboAgua(1), tuboAgua(0.5)], alt: `Dos tubos en agua: en el de 1 mm de radio sube ${f(subida(1), 1)} mm y en el de 0,5 mm, ${f(subida(0.5), 1)} mm.` }),
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 3: la W del aceite de motor (SAE J300: los grados W se clasifican por su viscosidad en frío;
  // menor número antes de la W, más frío aguanta fluyendo). Pregunta con la regla: la viscosidad sube al enfriar.
  capilar.mundo = {
    hecho: 'El aceite de motor lleva una W de invierno',
    parrafos: [
      'En un aceite de motor marcado 20W-50, la W viene de winter, invierno en inglés. La norma SAE J300 prueba que ese aceite todavía fluya bien en frío; cuanto menor es el número antes de la W, más frío aguanta sin ponerse espeso.',
      'Al encender el motor en una mañana de helada, el aceite tiene que llegar rápido a todas las piezas. En frío, sus moléculas largas se mueven más lento y se sueltan menos unas de otras: el aceite fluye peor.',
    ],
    pregunta: {
      texto: '¿Por qué un aceite que fluye bien a 20 °C puede no servir para encender el motor en una helada a −15 °C?',
      opciones: [
        { id: 'c', texto: 'En frío su viscosidad sube mucho y tarda en llegar', correcta: true },
        { id: 'ralo', texto: 'En frío se vuelve más ralo y se escapa', error: 'QM-T-VISCOSIDAD-INVERSA', siFuera: 'Bien que la temperatura cambia cómo fluye. Pero al revés: en frío las moléculas se sueltan menos y el aceite se pone espeso, no ralo.' },
        { id: 'nada', texto: 'La temperatura no cambia cuánto cuesta fluir', error: 'QM-T-NADA', siFuera: 'Es cierto que sigue siendo el mismo aceite. Pero su viscosidad depende de la temperatura: sube mucho con el frío.' },
      ],
      porque: 'Al enfriarse, las moléculas del aceite se mueven más lento y su atracción pesa más: la viscosidad sube, y el aceite espeso tarda en llegar a las piezas.',
    },
    fuente: 'SAE J300, clasificación de viscosidad de aceites de motor: los grados W se miden en frío.',
  };

  // Así se resuelve: radios que no están en el banco del generador (0,25; 0,5; 0,75; 1; 1,5 y 2 mm) ni en los ejemplos.
  const RES3 = [[12, 0.8, 0.3], [15, 0.4, 1.2], [9, 0.6, 0.2], [20, 0.3, 0.8]];
  capilar.resuelve = {
    generar(s) {
      const [h1, r1, r2] = RES3[idx(s, RES3.length)], k = h1 * r1, h2 = k / r2;
      return { enunciado: `Un líquido sube ${f(h1, 0)} mm en un tubo de vidrio de ${f(r1, 1)} mm de radio. ¿Cuánto sube en un tubo de ${f(r2, 1)} mm?`, datos: [D3H, D3L],
        pasos: [
          { tipo: 'pide', texto: 'Se pide la subida del mismo líquido en otro tubo.' },
          { tipo: 'datos', texto: `Sube ${f(h1, 0)} mm con ${f(r1, 1)} mm de radio; el tubo nuevo tiene ${f(r2, 1)} mm.` },
          { tipo: 'regla', texto: 'Para el mismo líquido y el mismo vidrio, h · r no cambia.', ecuacion: ['h · r = constante'] },
          { tipo: 'cuentas', texto: 'Primero el producto; después se divide entre el radio nuevo.', ecuacion: [`h · r = ${f(h1, 0)} · ${f(r1, 1)} = ${f(k, 1)} mm²`, SEP, `h = ${f(k, 1)} / ${f(r2, 1)}${ig(h2, 1)}${f(h2, 1)} mm`] },
          { tipo: 'sentido', texto: r2 < r1 ? 'El tubo nuevo es más angosto, y el líquido sube más: tiene sentido.' : 'El tubo nuevo es más ancho, y el líquido sube menos: tiene sentido.' },
        ],
        respuesta: [`${f(h2, 1)} mm`] };
    },
  };
  capilar.ahoraTu = {
    voz: 'Fíjate qué compara la pregunta: el tubo, el líquido o su superficie.',
    generar: s => desdeGenerador(['subida-radio', 'comparar-liquidos', 'menisco'], s),
  };

  // =====================================================================================================================
  // ---------- Idea 4: hervir es igualar la presión (otra Predice: dos frascos, GQ18) ----------
  // Objeto: el frasco cerrado (quim-liquidos). Juego: la curva de presión de vapor del agua (motor) y la línea de la
  // presión de afuera, en mmHg. Cambia: la presión de afuera · Permanece: el agua y su curva · Debe verse: el corte entre
  // la curva y la línea. Se reserva: el tamaño del frasco (la Predice). Errores: GQ18 (la presión de vapor depende del
  // frasco), GQ19 (siempre 100 °C), QM-VAPOR-SOLO-HERVIR, QM-PV-VOLATIL-INVERSA.
  const curvaPv = Array.from({ length: 25 }, (_, i) => { const t = 5 * i; return [t, pv(t)]; });
  const ejesPv = extra => Object.assign({
    x: { min: 0, max: 110, paso: 20, nombre: 'T', unidad: '°C', decimales: 0, color: 'h' },
    y: { min: 0, max: 800, paso: 200, nombre: 'P', unidad: 'mmHg', decimales: 0, color: 'o' },
    curvas: [{ puntos: curvaPv.filter(([t]) => t <= 105), color: 'o' }],
    alt: 'Presión de vapor del agua contra la temperatura: sube cada vez más rápido.',
  }, extra);
  const linea = (p, extra = {}) => Object.assign({ puntos: [[0, p], [110, p]], color: 'o', discontinua: true }, extra);
  const dibPv = p => ({ datos: ejesPv({ curvas: [{ puntos: curvaPv.filter(([t]) => t <= 105), color: 'o' }, linea(p, { puntos: [[0, p], [110, p]] })], puntos: [{ x: ebu(p), y: p, color: 'h', rotulo: `${f(ebu(p), 0)} °C`, guias: true }],
    alt: `Presión de vapor del agua contra la temperatura; con ${f(p, 0)} mmHg afuera, la curva llega a esa presión a ${f(ebu(p), 1)} °C.` }), estado: {} });
  const PV25 = pv1(25);
  const frascos = ver => LQ({ vista: 'frascos', frascos: [{ V: '1 L', alto: 0.55, vapor: ver ? 4 : null, rotulo: ver ? `${f(PV25, 1)} mmHg` : '?' }, { V: '2 L', alto: 1, vapor: ver ? 8 : null, rotulo: ver ? `${f(PV25, 1)} mmHg` : '?' }],
    alt: ver ? `Dos frascos cerrados a 25 °C, de 1 L y de 2 L, con agua en el fondo: el grande tiene el doble de moléculas de vapor en el doble de espacio, y los dos marcan ${f(PV25, 1)} mmHg.`
      : 'Dos frascos cerrados a 25 °C, de 1 L y de 2 L, con un poco de agua en el fondo; la presión del vapor de cada uno tiene un «?».' });

  // Ejemplos de la idea 4. Revisados aparte (verif/ejemplos.py): presiones de vapor y ebulliciones con Antoine propio.
  // Letras correctas de nivel 3: A, D, B, E, C.
  const D4H = 'Un líquido hierve cuando su presión de vapor iguala la presión de afuera';
  const D4A = '1 atm = 760 mmHg';
  const fila = ts => `Presión de vapor del agua (mmHg): ${ts.map(t => `${t}\u00a0°C, ${f(Math.round(pv(t)), 0)}`).join('; ')}`;
  const EJEMPLOS_PV = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'A 80 °C en Lima', enunciado: 'En Lima, con 760 mmHg afuera, un poco de agua está a 80 °C. ¿Hierve?', datos: [D4H, `Presión de vapor del agua a 80 °C: unos ${f(Math.round(pv(80)), 0)} mmHg`],
      solucion: [{ texto: `Su presión de vapor, unos ${f(Math.round(pv(80)), 0)} mmHg, todavía no llega a los 760 mmHg de afuera: las burbujas de vapor se aplastarían.` }], respuesta: ['No: le falta presión de vapor'] });
    E.push({ nivel: 1, titulo: 'Cuál se evapora más', enunciado: `A 20 °C, la presión de vapor de la acetona es unos ${f(Math.round(ML.presionVapor('acetona', 20).mmHg), 0)} mmHg y la del agua, unos 17,5 mmHg. ¿Cuál es más volátil?`, datos: ['Volátil: que pasa a vapor con facilidad'],
      solucion: [{ texto: 'A la misma temperatura, la acetona tiene mucha más presión de vapor: más de sus moléculas escapan al aire.' }], respuesta: ['La acetona'] });
    {
      const p = 0.53 * 760;
      E.push({ nivel: 1, titulo: 'En La Rinconada', enunciado: `En La Rinconada, a unos 5100 m, la presión de afuera es de unos ${f(p, 0)} mmHg. ¿A qué temperatura hierve el agua?`, datos: [D4H, fila([82, 83, 84])],
        solucion: [{ texto: `Se busca en la tabla dónde la presión de vapor llega a ${f(p, 0)} mmHg: a 83 °C.` }], respuesta: [gC(83), ', más o menos'] });
    }
    E.push({ nivel: 1, titulo: 'Ropa que se seca', enunciado: 'La ropa colgada a 15 °C se seca en una tarde, aunque el agua no hierve. ¿Pasa agua al aire sin hervir?', datos: ['Presión de vapor del agua a 15 °C: unos 12,7 mmHg'],
      solucion: [{ texto: 'Sí: a cualquier temperatura algunas moléculas de la superficie escapan como vapor. Hervir es otra cosa: es formar burbujas de vapor dentro del líquido.' }], respuesta: ['Sí: se evapora sin hervir'] });
    E.push({ nivel: 1, titulo: 'De 20 °C a 30 °C', enunciado: 'Un frasco cerrado con agua y su vapor, sin aire, pasa de 20 °C a 30 °C a la sombra de una tarde caliente, y sigue quedando agua líquida. ¿Qué le pasa a la presión del vapor?', datos: [`Presión de vapor del agua (mmHg): 20 °C, ${f(pv1(20), 1)}; 25 °C, ${f(pv1(25), 1)}; 30 °C, ${f(pv1(30), 1)}`],
      solucion: [{ texto: `Con más temperatura escapan más moléculas: la presión de vapor sube de ${f(pv1(20), 1)} mmHg a ${f(pv1(30), 1)} mmHg.` }], respuesta: ['Sube, de ', mmHg(pv1(20)), ' a ', mmHg(pv1(30))] });
    {
      const P = 1.5 * 760, t = ebu(P);
      E.push({ nivel: 2, titulo: 'La olla a presión', enunciado: 'Una olla a presión deja el agua bajo una presión absoluta de 1,5 atm. ¿A qué temperatura hierve, más o menos?', datos: [D4H, D4A, fila([110, 111, 112, 113])],
        solucion: [{ texto: 'Primero se pasa la presión a mmHg.', ecuacion: ['1,5 · 760 = ', mmHg(P, 0)] }, { texto: `En la tabla, la presión de vapor llega a ${f(P, 0)} mmHg entre 111 °C y 112 °C.` }], respuesta: [gC(Math.round(t)), ', más o menos'] });
    }
    {
      const P = 0.66 * 760, t = ebu(P);
      E.push({ nivel: 2, titulo: 'Hervir en Cusco', enunciado: 'En Cusco, la presión de afuera es de unos 0,66 atm. ¿A qué temperatura hierve el agua?', datos: [D4H, D4A, fila([88, 89, 90])],
        solucion: [{ texto: 'Se pasa la presión a mmHg.', ecuacion: ['0,66 · 760 ≈ ', mmHg(P, 0)] }, { texto: `La presión de vapor llega a ${f(P, 0)} mmHg cerca de 89 °C.` }], respuesta: [gC(Math.round(t)), ', más o menos'] });
    }
    E.push({ nivel: 2, titulo: 'Etanol y agua', enunciado: 'A 1 atm, el etanol hierve a 78 °C y el agua, a 100 °C. A 50 °C, ¿cuál tiene más presión de vapor, y por qué?', datos: [D4H, 'El etanol tiene un grupo O–H; el agua, dos H unidos a O'],
      solucion: [{ texto: 'El etanol llega a 760 mmHg antes, a 78 °C: su presión de vapor sube más rápido y, a la misma temperatura, es mayor. Sus moléculas se atraen menos que las del agua.' }], respuesta: ['El etanol: es más volátil'] });
    E.push({ nivel: 2, titulo: 'Más agua en el frasco', enunciado: `Un frasco cerrado sin aire, a 25 °C, tiene un poco de agua y su vapor a ${f(PV25, 1)} mmHg. Se agrega el doble de agua, a la misma temperatura. Al final, ¿qué presión tiene el vapor?`, datos: [`Presión de vapor del agua a 25 °C: ${f(PV25, 1)} mmHg`],
      solucion: [{ texto: 'La presión de vapor depende solo de la temperatura: más agua líquida no la cambia, porque escapan y vuelven tantas moléculas como antes por cada pedazo de superficie.' }], respuesta: [mmHg(PV25)] });
    {
      const a = ebu(570), b = ebu(0.62 * 760);
      E.push({ nivel: 2, titulo: 'Arequipa y Juliaca', enunciado: 'En Arequipa la presión de afuera es de unos 570 mmHg; en Juliaca, de unos 471 mmHg. ¿Dónde hierve el agua más frío y por cuánto, más o menos?', datos: [D4H, fila([87, 88, 92, 93])],
        solucion: [{ texto: 'En Arequipa la curva llega a 570 mmHg cerca de 92 °C; en Juliaca, a 471 mmHg cerca de 87 °C.' }, { texto: 'Menos presión afuera, menos temperatura para hervir: en Juliaca, unos 5 °C menos.' }], respuesta: ['En Juliaca, unos ', gC(Math.round(a - b)), ' menos'] });
    }
    {
      const ops = ['El éter es más volátil y hierve más bajo', 'El agua es más volátil y hierve más bajo', 'El éter es más volátil y hierve más alto', 'Los dos hierven a 100 °C a 1 atm', 'El agua se evapora más rápido'];
      E.push({ nivel: 3, titulo: 'Éter y agua', enunciado: 'A 20 °C, el éter etílico tiene una presión de vapor de unos 440 mmHg y el agua, de unos 17,5 mmHg. ¿Qué afirmación es correcta?', datos: [D4H, 'Volátil: que pasa a vapor con facilidad'], alternativas: ops,
        solucion: [{ texto: 'El éter tiene mucha más presión de vapor: es más volátil y llega antes a los 760 mmHg de afuera, así que hierve más bajo.' },
          { texto: ['La ', letra('B'), ' y la ', letra('E'), ' invierten quién se evapora más; la ', letra('C'), ' cree que el más volátil hierve más alto, y la ', letra('D'), ' olvida que cada líquido tiene su propia curva.'] }],
        respuesta: [letra('A'), ', el éter es más volátil y hierve más bajo'] });
    }
    {
      const P = 1.8 * 760, t = ebu(P);
      const al = alternativas(`${f(Math.round(t), 0)} °C`, [{ v: '100 °C', por: 'cree que el agua hierve siempre a 100 °C' }, { v: '180 °C', por: 'multiplica 100 °C por 1,8, como si fueran proporcionales' }, { v: `${f(Math.round(200 - t), 0)} °C`, por: 'invierte el sentido: más presión, hierve más frío' }, { v: `${f(Math.round(ebu(2.8 * 760)), 0)} °C`, por: 'suma 1 atm de afuera, como si la presión fuera la del manómetro' }], 'D', x => x, conColor('c-h'));
      E.push({ nivel: 3, titulo: 'Una olla más apretada', enunciado: 'Una olla a presión mantiene sobre el agua una presión absoluta de 1,8 atm. ¿A qué temperatura hierve, más o menos?', datos: [D4H, D4A, fila([112, 116, 117, 118])], alternativas: al.alternativas,
        solucion: [{ texto: 'Se pasa a mmHg y se busca en la tabla.', ecuacion: ['1,8 · 760 = ', mmHg(P, 0)] }, { texto: `La presión de vapor llega a ${f(P, 0)} mmHg entre 117 °C y 118 °C.` }, al.explica], respuesta: al.respuesta });
    }
    {
      const p = pv1(30);
      const al = alternativas(mmHg(p), [{ v: mmHg(p / 2), por: 'reparte el vapor en el doble de espacio, como un gas solo' }, { v: mmHg(2 * p), por: 'cree que más volumen da más presión' }, { v: mmHg(760, 0), por: 'pone la presión del aire de afuera' }, { v: '0 mmHg', por: 'cree que sin hervir no hay vapor' }], 'B', x => x);
      E.push({ nivel: 3, titulo: 'El émbolo que sube', enunciado: `Un cilindro con émbolo tiene agua y su vapor, sin aire, a 30 °C. Se sube el émbolo hasta duplicar el espacio del vapor, y todavía queda agua líquida. ¿Qué presión tiene el vapor al final?`, datos: [`Presión de vapor del agua a 30 °C: ${f(p, 1)} mmHg`], alternativas: al.alternativas,
        solucion: [{ texto: 'Al subir el émbolo, se evapora más agua hasta que vuelven a escapar y a volver tantas moléculas como antes. Mientras quede líquido, la presión es la de vapor a 30 °C.' }, al.explica], respuesta: al.respuesta });
    }
    {
      const P = 0.42 * 760, t = ebu(P);
      const al = alternativas(`${f(Math.round(t), 0)} °C`, [{ v: '100 °C', por: 'olvida que en la altura hay menos presión afuera' }, { v: '42 °C', por: 'hace 0,42 · 100, como si fueran proporcionales' }, { v: `${f(Math.round(200 - t), 0)} °C`, por: 'invierte el sentido: con menos presión, hierve más caliente' }, { v: `${f(Math.round(ebu(0.58 * 760)), 0)} °C`, por: 'usa lo que falta para 1 atm, 0,58 atm' }], 'E', x => x, conColor('c-h'));
      E.push({ nivel: 3, titulo: 'En la cumbre del Huascarán', enunciado: 'En la cumbre del Huascarán, a 6768 m, la presión del aire es de unos 0,42 atm. ¿A qué temperatura hierve el agua, más o menos?', datos: [D4H, D4A, fila([76, 77, 78])], alternativas: al.alternativas,
        solucion: [{ texto: 'Se pasa a mmHg.', ecuacion: ['0,42 · 760 ≈ ', mmHg(P, 0)] }, { texto: `En la tabla, la presión de vapor llega a ${f(P, 0)} mmHg cerca de ${f(Math.round(t), 0)} °C.` }, al.explica], respuesta: al.respuesta });
    }
    {
      const te = ebuE(0.62 * 760);
      const ops = ['El agua, porque hierve antes en todas partes', 'Los dos a la vez, a la misma temperatura', 'El etanol, a menos temperatura que el agua', 'Ninguno: en Juliaca no se puede hervir', 'El agua, a 100 °C'];
      E.push({ nivel: 3, titulo: 'Dos líquidos en Juliaca', enunciado: 'En Juliaca, con unos 471 mmHg afuera, se calientan agua y etanol en dos ollas abiertas. ¿Cuál hierve primero al subir la temperatura?', datos: [D4H, 'A la misma temperatura, el etanol tiene más presión de vapor que el agua'], alternativas: ops,
        solucion: [{ texto: `El etanol, más volátil, llega antes a los 471 mmHg de afuera: hierve cerca de ${f(Math.round(te), 0)} °C, antes que el agua, que hierve cerca de 87 °C.` },
          { texto: ['La ', letra('A'), ' invierte quién es más volátil; la ', letra('B'), ' olvida que cada líquido tiene su curva; la ', letra('D'), ' cree que la altura impide hervir, y la ', letra('E'), ' usa la presión del nivel del mar.'] }],
        respuesta: [letra('C'), ', el etanol'] });
    }
    return E;
  })();

  const vapor = {
    id: 'presion-vapor',
    titulo: 'Hervir es igualar la presión',
    pregunta: '¿Por qué en Juliaca el agua hierve antes de llegar a 100 °C?',
    temas: ['Presión de vapor y punto de ebullición'],
    pieza: 'ejes',
    aprendizaje: 'La presión de vapor depende solo de la temperatura; un líquido hierve cuando iguala la de afuera. Más volátil, más presión de vapor.',
    actividad: 'Subir y bajar la presión de afuera y ver a qué temperatura hierve el agua.',
    lee: {
      tarjetas: [
        { titulo: 'Un frasco cerrado', texto: 'Deja un poco de agua en un frasco cerrado, sin aire: algunas moléculas de la superficie escapan y forman vapor arriba, aunque el agua esté fría. Otras vuelven al líquido. Al rato, salen tantas como vuelven.',
          pieza: 'quim-liquidos', dibujo: OBJ('frasco', 'Agua y su vapor en un frasco cerrado') },
        { titulo: 'La presión del vapor', texto: 'Ese vapor empuja las paredes del frasco, como cualquier gas. Cuando ya salen tantas moléculas como vuelven, su presión deja de subir: esa es la presión de vapor del líquido.' },
        { titulo: 'Hervir', texto: 'Al hervir se forman burbujas de vapor dentro del líquido. Para que una burbuja no se aplaste, el vapor de adentro tiene que empujar tanto como la presión que soporta la superficie del agua.' },
        { titulo: 'Qué mirar', texto: 'La curva del juego es la presión de vapor del agua a cada temperatura. Mueve la línea de la presión de afuera y mira dónde la corta la curva.' },
      ],
    },
    ejemplos: EJEMPLOS_PV,
    juega: {
      consigna: 'La curva es la presión de vapor del agua; la línea punteada, la presión de afuera. Cámbiala, como si subieras a la sierra.',
      mision: { texto: 'Busca la presión de afuera con la que el agua hierve a 90 °C.', logrado: v => Math.round(ebu(v.p)) === 90,
        bien: 'Listo: con unos 525 mmHg afuera, como a 3000 m de altura, hierve a 90 °C.' },
      voz: 'Mira dónde la curva alcanza la línea.',
      leyenda: [{ s: P_, t: 'presión, en mmHg' }, { s: T_, t: 'temperatura, en °C' }, { s: 'línea punteada', t: 'la presión de afuera' }, { s: 'curva', t: 'presión de vapor del agua' }],
      controles: [{ id: 'p', etiqueta: 'P externa', color: 'c-o', min: 200, max: 760, paso: 10, inicio: 760, unidad: 'mmHg', decimales: 0 }],
      dibujo: v => dibPv(v.p),
      lectura: v => ['Con ', Pp(`${f(v.p, 0)} mmHg`), ' afuera, hierve a ', Tt(`${f(ebu(v.p), 1)} °C`)],
      minimo: 3,
      arrastres: [{ id: 'presion', etiqueta: 'línea de la presión de afuera', color: 'c-o',
        donde: v => { const g = EJES().geometria(dibPv(v.p).datos); return { x: g.X(ebu(v.p)), y: g.Y(v.p) }; },
        mover: (pt, v) => ({ p: Math.max(200, Math.min(760, Math.round(inversa(EJES().geometria(dibPv(v.p).datos).Y, 0, 800)(pt.y) / 10) * 10)) }) }],
    },
    predice: {
      pregunta: 'Dos frascos cerrados y sin aire, uno de 1 L y otro de 2 L, tienen un poco de agua en el fondo, a 25 °C. Cuando ya no cambia nada, ¿cómo es la presión del vapor en cada uno?',
      datos: ['Los dos están a 25 °C, y en los dos queda agua líquida al final'],
      voz: 'Piensa en cuántas moléculas escapan y cuántas vuelven.',
      opciones: [
        { id: 'c', texto: 'La misma en los dos', correcta: true },
        { id: 'grande', texto: 'Mayor en el de 2 L: tiene más espacio para el vapor', error: 'GQ18', siFuera: 'Es cierto que en el grande se evapora más agua. Pero ese vapor también tiene el doble de espacio: queda igual de junto, y empuja igual.' },
        { id: 'chico', texto: 'Mayor en el de 1 L: el vapor queda más apretado', error: 'GQ18', siFuera: 'Bien que piensas en cuán junto queda el vapor. Pero si estuviera más apretado, volverían más moléculas al líquido hasta igualarse: queda igual que en el grande.' },
        { id: 'cero', texto: 'Cero en los dos: a 25 °C el agua no hierve', error: 'QM-VAPOR-SOLO-HERVIR', siFuera: 'Es cierto que no hierve. Pero el agua se evapora a cualquier temperatura: en el frasco siempre hay algo de vapor.' },
      ],
      dibujo: frascos(false),
      revelar: frascos(true),
      coincide: 'Coincide: la presión de vapor depende de la temperatura, no del tamaño del frasco.',
      noCoincide: 'En los dos frascos el vapor llega a la misma presión: depende de la temperatura, no del tamaño.',
    },
    mira: {
      haz: ['Caliéntalo', 'Pon la olla en Lima', 'Pon la olla en Juliaca', 'Prueba con alcohol'],
      datos: ejesPv({
        y: { min: 0, max: 800, paso: 200, nombre: 'P', unidad: 'mmHg', decimales: 0, color: 'o' },
        curvas: [{ puntos: curvaPv.filter(([t]) => t <= 100), color: 'o', desde: 1 }, linea(760, { desde: 3 }), linea(0.62 * 760, { desde: 4 }),
          { puntos: Array.from({ length: 17 }, (_, i) => [5 * i, pvE(5 * i)]), color: 'o', discontinua: true, rotulo: 'etanol', en: [56, 470], desde: 5 }],
        puntos: [{ x: 25, y: PV25, color: 'h', rotulo: `25 °C: ${f(PV25, 1)} mmHg`, desde: 1 }, { x: 100, y: 760, color: 'h', rotulo: '100 °C', guias: true, desde: 3 }, { x: ebu(0.62 * 760), y: 0.62 * 760, color: 'h', rotulo: `${f(ebu(0.62 * 760), 0)} °C`, guias: true, desde: 4 }],
        alt: `Presión de vapor del agua de 0 a 100 °C: ${f(PV25, 1)} mmHg a 25 °C, 760 mmHg a 100 °C y unos 471 mmHg a ${f(ebu(0.62 * 760), 0)} °C; la del etanol, punteada, va siempre más arriba.`,
      }),
      voz: 'Miremos el vapor antes de que hierva.',
      pasos: [
        { estado: { corte: 1 }, texto: 'En el frasco grande se evapora más agua, pero su vapor queda igual de junto: la presión llega al mismo valor. A 25 °C, haya mucho o poco líquido, es la misma.', ecuacion: [PV, `(25 °C) ≈ ${f(PV25, 1)} mmHg`] },
        { estado: { corte: 2 }, texto: 'Con más temperatura escapan más moléculas, y la presión de vapor sube cada vez más rápido.' },
        { estado: { corte: 3 }, texto: 'En Lima, con 760 mmHg afuera, el agua hierve a 100 °C: ahí su presión de vapor llega a 760 mmHg y las burbujas ya no se aplastan.', ecuacion: [PV, ' = ', PEXT, ' = 760 mmHg'] },
        { estado: { corte: 4 }, texto: `En Juliaca, con unos 471 mmHg afuera, la curva llega antes: el agua hierve a unos ${f(ebu(0.62 * 760), 0)} °C.` },
        { estado: { corte: 5 }, texto: 'Las moléculas del etanol se atraen menos que las del agua: a la misma temperatura tiene más presión de vapor. Es más volátil, y hierve más bajo, a 78 °C en Lima.' },
      ],
    },
    regla: {
      texto: 'La presión de vapor de un líquido depende solo de su temperatura y crece con ella; no depende del tamaño del recipiente ni de cuánto líquido queda. El líquido hierve cuando su presión de vapor iguala la presión de afuera: con menos presión afuera, hierve más frío. Un líquido más volátil tiene más presión de vapor y hierve más bajo.',
      ecuacion: [{ llave: [PV, '(', TEB, ')'], nota: 'del líquido', color: 'c-o' }, ' = ', { llave: [PEXT], nota: 'de afuera', color: 'c-o' }],
      condicion: 'el líquido es puro y queda líquido en el recipiente; la presión de afuera es toda la que soporta su superficie (la absoluta, no la que marca un manómetro).',
      voz: 'Antes de hervir ya hay vapor; hervir es alcanzar la presión de afuera.',
      dibujo: { pieza: 'ejes', datos: ejesPv({ y: { min: 0, max: 800, paso: 200, nombre: 'P', unidad: 'mmHg', decimales: 0, color: 'o' }, curvas: [{ puntos: curvaPv.filter(([t]) => t <= 100), color: 'o' }, linea(0.62 * 760)],
        puntos: [{ x: ebu(0.62 * 760), y: 0.62 * 760, color: 'h', rotulo: `${f(ebu(0.62 * 760), 0)} °C`, guias: true }],
        alt: `En Juliaca, con unos 471 mmHg afuera, la curva de presión de vapor del agua llega a esa presión a unos ${f(ebu(0.62 * 760), 0)} °C.` }), estado: {} },
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 4: el autoclave esteriliza con vapor a 121 °C (CDC 2008). La presión que hace falta la da el
  // motor: la presión de vapor del agua a 121 °C, unos 1532 mmHg, unas 2 atm absolutas.
  const AUTO = { t: 121, p: pv(121) };
  vapor.mundo = {
    hecho: 'Los hospitales esterilizan con vapor a 121 °C',
    parrafos: [
      'Para matar todos los microbios de los instrumentos de cirugía, los hospitales usan el autoclave: una olla de acero bien cerrada donde el vapor de agua llega a 121 °C. El agua hirviendo de una olla abierta no alcanza para eso.',
      `En el autoclave, el vapor queda encerrado y la presión sobre el agua sube hasta unos ${f(AUTO.p, 0)} mmHg, unas ${f(AUTO.p / 760, 0)} atm. Solo con esa presión afuera el agua hierve recién a 121 °C, y su vapor alcanza esa temperatura.`,
    ],
    pregunta: {
      texto: '¿Qué hace el autoclave para que el agua y su vapor lleguen a 121 °C?',
      opciones: [
        { id: 'c', texto: 'Encierra el vapor y sube la presión sobre el agua', correcta: true },
        { id: 'fuego', texto: 'Le pone un fuego más fuerte', error: 'GQ19', siFuera: 'Es cierto que necesita calor. Pero en una olla abierta, más fuego solo hace hervir más rápido: el agua no pasa de su temperatura de ebullición.' },
        { id: 'vacio', texto: 'Le saca el aire para que hierva antes', error: 'QM-EBULLICION-INVERSA', siFuera: 'Bien que la presión importa. Pero al revés: con menos presión, el agua hierve más frío, no más caliente.' },
      ],
      porque: 'El agua no pasa de la temperatura a la que su presión de vapor iguala la de afuera. Para llegar a 121 °C, la presión sobre ella tiene que subir hasta la de vapor a 121 °C.',
    },
    fuente: 'CDC, Guideline for Disinfection and Sterilization in Healthcare Facilities (2008): vapor a 121 °C.',
  };

  // Así se resuelve: ciudades con una tabla de grado en grado (el banco de «Ahora tú» usa una tabla de 10 en 10 °C).
  const RES4 = [['Arequipa', 0.75], ['Huancayo', 0.67], ['Cajamarca', 0.71], ['Puno', 0.62]];
  vapor.resuelve = {
    generar(s) {
      const [ciu, a] = RES4[idx(s, RES4.length)], P = a * 760, t = ebu(P), t0 = Math.floor(t);
      return { enunciado: `En ${ciu}, la presión de afuera es de unos ${f(a, 2)} atm. ¿A qué temperatura hierve el agua, más o menos?`, datos: [D4H, D4A, fila([t0 - 1, t0, t0 + 1, t0 + 2])],
        pasos: [
          { tipo: 'pide', texto: 'Se pide la temperatura de ebullición del agua en esa ciudad.' },
          { tipo: 'datos', texto: `Afuera hay unos ${f(a, 2)} atm, y la tabla da la presión de vapor del agua de grado en grado.` },
          { tipo: 'regla', texto: 'El agua hierve cuando su presión de vapor iguala la de afuera.', ecuacion: [PV, '(', TEB, ') = ', PEXT] },
          { tipo: 'cuentas', texto: 'La presión de afuera, en mmHg; después se busca en la tabla.', ecuacion: [`${f(a, 2)} · 760 ≈ `, mmHg(P, 0), SEP, TEB, ` ≈ ${f(Math.round(t), 0)} °C`] },
          { tipo: 'sentido', texto: 'Sale menos de 100 °C, como debe ser: en la altura hay menos presión afuera.' },
        ],
        respuesta: ['Unos ', gC(Math.round(t))] };
    },
  };
  vapor.ahoraTu = {
    voz: 'Busca dónde la presión de vapor alcanza la de afuera.',
    generar: s => desdeGenerador(['ebullicion-tabla', 'frascos', 'volatil'], s),
  };

  // =====================================================================================================================
  // ---------- Idea 5: el mapa de las fases (otra Predice: el hielo que se aprieta) ----------
  // Objeto: el extintor de CO₂ (quim-liquidos). Juego: el diagrama de fases del CO₂ con las curvas del motor; el punto
  // se mueve con T y P. Cambia: T y P · Permanece: las curvas del CO₂ · Debe verse: en qué región cae el punto. Se reserva:
  // el agua y su curva de fusión inclinada (la Predice). Errores: QM-PRESION-SOLIDIFICA, QM-FASE-SOLO-T, QM-SIEMPRE-LIQUIDO.
  const CO2 = ML.FASES.co2;
  const faseCO2 = (t, p) => ML.fase('co2', p, t);
  const CURVAS_CO2 = [
    { puntos: Array.from({ length: 15 }, (_, i) => { const t = -100 + i * (CO2.triple.T + 100) / 14; return [t, ML.presionCurva('co2', 'sublimacion', t)]; }), color: 'tinta' },
    { puntos: Array.from({ length: 6 }, (_, i) => { const p = CO2.triple.P + i * (90 - CO2.triple.P) / 5; return [ML.temperaturaCurva('co2', 'fusion', p), p]; }), color: 'tinta' },
    { puntos: Array.from({ length: 16 }, (_, i) => { const t = CO2.triple.T + i * (CO2.critico.T - CO2.triple.T) / 15; return [t, ML.presionCurva('co2', 'vaporizacion', t)]; }), color: 'tinta' },
  ];
  // Los nombres de las regiones (3 dic, lector en frío: solo se leía el del punto). Una «curva» de un punto, sin trazo,
  // que lleva el rótulo: el plano de ejes no tiene textos sueltos.
  const REGIONES_CO2 = [['sólido', -85, 45], ['líquido', -10, 72], ['gas', 15, 12]].map(([r, t, p]) => ({ puntos: [[t, p]], color: 'tinta', rotulo: r, en: [t, p] }));
  const ejesCO2 = extra => Object.assign({
    x: { min: -100, max: 40, paso: 20, nombre: 'T', unidad: '°C', decimales: 0, color: 'h' },
    y: { min: 0, max: 90, paso: 15, nombre: 'P', unidad: 'atm', decimales: 0, color: 'o', borde: true },
    curvas: CURVAS_CO2.concat(REGIONES_CO2),
    alt: 'Diagrama de fases del CO₂: sólido a la izquierda, líquido arriba al centro y gas abajo. Punto triple a −56,6 °C y 5,1 atm; punto crítico a 31 °C y 72,8 atm.',
  }, extra);
  const dibCO2 = v => ({ datos: ejesCO2({ puntos: [{ x: v.t, y: v.p, color: 'o', rotulo: faseCO2(v.t, v.p) }],
    alt: `Diagrama de fases del CO₂ con un punto a ${menos(f(v.t, 0))} °C y ${f(v.p, 0)} atm, en la región del ${faseCO2(v.t, v.p)}.` }), estado: {} });
  // Esquema del agua (quim-liquidos, vista mapa): sus coordenadas son las de la pieza (no a escala). La recta de 1 atm va a
  // w = 0,45; cruza la fusión en u = 0,3 − 0,06 · 0,2/0,75 y la vaporización donde 0,25 + 0,59 · ((u − 0,3)/0,54)^1,6 = 0,45.
  const W1 = 0.45, U0 = 0.3 - 0.06 * (W1 - 0.25) / 0.75, U100 = 0.3 + 0.54 * Math.pow((W1 - 0.25) / 0.59, 1 / 1.6);
  const HIELO_U = 0.272;
  const mapaPredice = ver => LQ(Object.assign({ vista: 'mapa', sustancia: 'agua', regiones: ver, sinFusion: !ver,
    puntos: [{ u: HIELO_U, w: W1, rotulo: '−2 °C' }].concat(ver ? [{ u: HIELO_U, w: 0.92, rotulo: 'se funde' }] : []), flecha: { de: [HIELO_U, W1 + 0.05], a: [HIELO_U, 0.87] },
    alt: ver ? 'Esquema del diagrama de fases del agua: la curva entre el hielo y el agua líquida se inclina hacia la izquierda; el hielo a −2 °C, apretado hacia arriba, cruza esa curva y queda en la región del líquido.'
      : 'Esquema del diagrama de fases del agua sin la curva entre hielo y líquido: un punto de hielo a −2 °C con una flecha hacia arriba, de más presión.' }));
  const mapaAgua = (extra = {}) => LQ(Object.assign({ vista: 'mapa', sustancia: 'agua', triple: 0, critico: 0, recta: { w: W1 }, marcasT: [['0 °C', U0], ['100 °C', U100]], marcasP: [['1 atm', W1]],
    alt: 'Esquema del diagrama de fases del agua, no a escala: la recta de 1 atm cruza la fusión a 0 °C y la ebullición a 100 °C; el punto triple y el punto crítico, marcados.' }, extra));

  // Ejemplos de la idea 5. Revisados aparte (verif/ejemplos.py): fases con el motor del CO₂ y del agua.
  // Letras correctas de nivel 3: D, A, C, E, B.
  const D5R = 'Cada región del diagrama es un estado; en una curva conviven dos';
  const D5T = 'Punto triple del CO₂: −56,6 °C y 5,1 atm; punto crítico: 31 °C y 72,8 atm';
  const D5A = 'Punto triple del agua: 0,01 °C y 0,006 atm; punto crítico: 374 °C y 218 atm';
  const EJEMPLOS_DF = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'Cobre a 1500 °C', enunciado: 'A 1 atm, el cobre funde a 1085 °C y hierve a 2562 °C. ¿En qué estado está a 1500 °C y 1 atm?', datos: ['A presión fija: bajo la fusión, sólido; entre la fusión y la ebullición, líquido; sobre la ebullición, gas'],
      solucion: [{ texto: '1500 °C está entre la fusión y la ebullición del cobre: sobre la recta de 1 atm cae en la región del líquido.' }], respuesta: ['Líquido'] });
    E.push({ nivel: 1, titulo: 'Sobre una curva', enunciado: 'Un punto del diagrama de fases cae justo sobre la curva que separa el líquido del gas. ¿Qué estados hay ahí?', datos: [D5R],
      solucion: [{ texto: 'Las curvas son las fronteras: sobre la que separa líquido y gas, los dos conviven a la vez, como el agua que hierve.' }], respuesta: ['Líquido y gas, a la vez'] });
    E.push({ nivel: 1, titulo: 'El punto triple del CO₂', enunciado: 'A −56,6 °C y 5,1 atm está el punto triple del CO₂. ¿Qué estados del CO₂ conviven ahí?', datos: [D5R, 'Punto triple: donde se juntan las tres curvas'],
      solucion: [{ texto: 'En el punto triple se juntan las tres fronteras: conviven el sólido, el líquido y el gas.' }], respuesta: ['Los tres: sólido, líquido y gas'] });
    E.push({ nivel: 1, titulo: 'El hielo seco no moja', enunciado: 'A 1 atm, ¿el hielo seco, que es CO₂ sólido, se funde?', datos: [D5T],
      solucion: [{ texto: 'A 1 atm el CO₂ está por debajo de su punto triple, 5,1 atm: ahí no existe el líquido. El sólido pasa directo a gas, a −78,5 °C.' }], respuesta: ['No: sublima, sin dejar líquido'] });
    E.push({ nivel: 1, titulo: 'Más allá del punto crítico', enunciado: 'Se tiene CO₂ a 40 °C y 80 atm. ¿Qué es?', datos: [D5T],
      solucion: [{ texto: 'Pasa a la vez los 31 °C y los 72,8 atm del punto crítico: ahí el líquido y el gas ya no se distinguen.' }], respuesta: ['Un fluido supercrítico: ni líquido ni gas'] });
    E.push({ nivel: 2, titulo: 'El agua a 1 atm', enunciado: 'Un hielo a −10 °C se calienta a 1 atm hasta 120 °C. ¿Qué cambios de estado ocurren y a qué temperaturas?', datos: [D5R, 'A 1 atm el agua funde a 0 °C y hierve a 100 °C'],
      figura: mapaAgua({ triple: 9, critico: 9, puntos: [{ u: 0.2, w: W1, rotulo: '−10 °C' }] }),
      solucion: [{ texto: 'La recta de 1 atm va de izquierda a derecha y cruza dos curvas.' }, { texto: 'A 0 °C cruza la fusión: el hielo se funde. A 100 °C cruza la vaporización: el agua hierve.' }], respuesta: ['Fusión a 0 °C y vaporización a 100 °C'] });
    {
      const s = ML.calentarAPresion('agua', 0.004, -20, 20).cambios[0];
      E.push({ nivel: 2, titulo: 'Bajo el punto triple del agua', enunciado: 'Un hielo a 0,004 atm se calienta de −20 °C a 20 °C. ¿Qué cambio de estado ocurre?', datos: [D5R, D5A],
        solucion: [{ texto: '0,004 atm está por debajo de la presión del punto triple, 0,006 atm: a esa presión no hay agua líquida.' }, { texto: `El hielo pasa directo a vapor, cerca de ${menos(f(Math.round(s.T), 0))} °C.` }], respuesta: ['Sublimación'] });
    }
    {
      const c = ML.calentarAPresion('co2', 25, -100, 0).cambios;
      E.push({ nivel: 2, titulo: 'CO₂ a 25 atm', enunciado: 'Se calienta CO₂ sólido de −100 °C a 0 °C a 25 atm, fijos. ¿Qué cambios ocurren?', datos: [D5R, `A 25 atm, el CO₂ funde a ${menos(f(c[0].T, 1))} °C y hierve a ${menos(f(c[1].T, 1))} °C`],
        solucion: [{ texto: '25 atm está sobre el punto triple: hay líquido. La recta cruza primero la fusión y después la vaporización, las dos antes de 0 °C.' }], respuesta: ['Fusión y después vaporización'] });
    }
    E.push({ nivel: 2, titulo: 'Bajar la presión', enunciado: 'Agua líquida a 50 °C y 1 atm se pone en una cámara donde la presión baja hasta 0,05 atm, sin cambiar la temperatura. ¿Qué le pasa?', datos: [D5R, `Presión de vapor del agua a 50 °C: unos ${f(Math.round(pv(50)), 0)} mmHg, unos ${f(pv(50) / 760, 2)} atm`],
      solucion: [{ texto: 'Bajar la presión a temperatura fija es bajar en vertical por el mapa.' }, { texto: `A 50 °C, el agua hierve cuando la presión de afuera baja de unos ${f(pv(50) / 760, 2)} atm: con 0,05 atm cruza la curva y pasa a vapor.` }], respuesta: ['Hierve y pasa a vapor'] });
    E.push({ nivel: 2, titulo: 'Agua supercrítica', enunciado: 'En una central eléctrica, el agua trabaja a 400 °C y 250 atm. ¿En qué estado está?', datos: [D5A],
      solucion: [{ texto: 'Pasa a la vez los 374 °C y los 218 atm del punto crítico del agua: es un fluido supercrítico.' }], respuesta: ['Fluido supercrítico'] });
    {
      const ops = ['VVV', 'FVF', 'FFV', 'VVF', 'VFF'];
      E.push({ nivel: 3, titulo: 'Tres afirmaciones del agua', enunciado: 'I. El hielo puede fundirse sin calentarlo, solo apretándolo. II. En el punto triple del agua conviven hielo, agua y vapor. III. A 0,5 atm el agua hierve a más de 100 °C. ¿Cuál es la secuencia correcta?', datos: [D5A, 'A 1 atm el agua funde a 0 °C y hierve a 100 °C'], alternativas: ops,
        solucion: [{ texto: 'I es verdadera: la curva de fusión del agua se inclina a la izquierda. II es verdadera. III es falsa: con menos presión afuera, el agua hierve más frío.' },
          { texto: ['La ', letra('A'), ' acepta la III; la ', letra('B'), ' niega que el hielo se funda al apretarlo; la ', letra('C'), ' falla en las tres, y la ', letra('E'), ' niega el punto triple.'] }],
        respuesta: [letra('D'), ', VVF'] });
    }
    {
      const ops = ['Bajo 0 °C y por debajo de 0,006 atm', 'Sobre 0 °C y a 1 atm', 'Bajo 0 °C y a 1 atm', 'Sobre 100 °C y a 2 atm', 'A cualquier presión, si hace frío'];
      E.push({ nivel: 3, titulo: 'Secar una vacuna congelada', enunciado: 'Para secar una vacuna congelada sin que su hielo se derrita, el hielo tiene que pasar directo a vapor. ¿En qué condiciones?', datos: [D5A, D5R], alternativas: ops,
        solucion: [{ texto: 'Sin pasar por líquido es sublimar, y eso solo ocurre bajo la presión del punto triple: menos de 0,006 atm, con el hielo todavía bajo 0 °C.' },
          { texto: ['La ', letra('B'), ' derrite el hielo; la ', letra('C'), ' deja el hielo sólido, sin secarse; la ', letra('D'), ' cocina la vacuna, y la ', letra('E'), ' olvida que hace falta poca presión.'] }],
        respuesta: [letra('A'), ', bajo 0 °C y por debajo de 0,006 atm'] });
    }
    {
      const s = ML.calentarAPresion('co2', 5, -80, 0).cambios[0];
      const ops = ['Se funde y después hierve', 'Solo se funde', 'Sublima, sin pasar por líquido', 'Nada: sigue sólido', 'Hierve sin fundirse'];
      E.push({ nivel: 3, titulo: 'CO₂ a 5 atm', enunciado: 'Se calienta CO₂ sólido de −80 °C a 0 °C a 5 atm, fijos. ¿Qué le pasa?', datos: [D5T, D5R], alternativas: ops,
        solucion: [{ texto: `5 atm está justo por debajo del punto triple, 5,1 atm: ahí no hay líquido. El sólido pasa directo a gas, cerca de ${menos(f(Math.round(s.T), 0))} °C.` },
          { texto: ['La ', letra('A'), ' y la ', letra('B'), ' suponen que hay líquido, como sobre el punto triple; la ', letra('D'), ' olvida que la recta cruza una curva, y la ', letra('E'), ' llama hervir a pasar de sólido a gas.'] }],
        respuesta: [letra('C'), ', sublima'] });
    }
    {
      const c = ML.calentarAPresion('co2', 70, -60, 40).cambios;
      const ops = ['Solo sublimación', 'Solo fusión', 'Fusión, y después se vuelve supercrítico', 'Ningún cambio', 'Fusión y después vaporización'];
      E.push({ nivel: 3, titulo: 'CO₂ a 70 atm', enunciado: 'Se calienta CO₂ sólido de −60 °C a 40 °C a 70 atm, fijos. ¿Qué cambios ocurren?', datos: [D5T, `A 70 atm, el CO₂ funde a ${menos(f(c[0].T, 1))} °C y hierve a ${f(c[1].T, 1)} °C`], alternativas: ops,
        solucion: [{ texto: '70 atm está entre el punto triple y el punto crítico, 72,8 atm: hay líquido, y la recta cruza la fusión y después la vaporización.' },
          { texto: ['La ', letra('A'), ' trata 70 atm como si estuviera bajo el punto triple; la ', letra('B'), ' no llega hasta 40 °C; la ', letra('C'), ' olvida que 70 atm no pasa el punto crítico, y la ', letra('D'), ' no ve las curvas.'] }],
        respuesta: [letra('E'), ', fusión y después vaporización'] });
    }
    {
      const ops = ['Porque el hielo es más denso que el agua líquida', 'Porque el hielo ocupa más que el agua líquida', 'Porque el agua tiene puentes de hidrógeno y hierve alto', 'Porque el punto triple del agua está a 0,01 °C', 'Porque el agua no tiene punto crítico'];
      E.push({ nivel: 3, titulo: 'La curva que se inclina', enunciado: 'En casi todas las sustancias, la curva entre sólido y líquido se inclina a la derecha; en el agua, a la izquierda. ¿Por qué?', datos: ['A 0 °C, 1 g de hielo ocupa unos 1,09 mL y 1 g de agua líquida, unos 1,00 mL'], alternativas: ops,
        solucion: [{ texto: 'Apretar favorece al estado que ocupa menos. En el agua, ese es el líquido: con más presión, el hielo se funde a menos temperatura, y la curva se inclina a la izquierda.' },
          { texto: ['La ', letra('A'), ' lo dice al revés; la ', letra('C'), ' explica la ebullición, no la fusión; la ', letra('D'), ' da un dato cierto que no explica la inclinación, y la ', letra('E'), ' es falsa: está a 374 °C.'] }],
        respuesta: [letra('B'), ', el hielo ocupa más que el agua líquida'] });
    }
    return E;
  })();

  const diagrama = {
    id: 'diagrama-fases',
    titulo: 'El mapa de las fases',
    pregunta: '¿Cómo se lee en qué estado está una sustancia a cierta presión y temperatura?',
    temas: ['Diagrama de fases'],
    pieza: 'ejes',
    aprendizaje: 'Cada región es un estado; en una curva conviven dos y en el punto triple, tres. En el agua, apretar el hielo puede fundirlo.',
    actividad: 'Mover el punto por el mapa del CO₂ y leer en qué estado está.',
    lee: {
      tarjetas: [
        { titulo: 'CO₂ en un extintor', texto: 'Un extintor de CO₂ guarda el dióxido de carbono muy apretado. Al usarlo, sale por la bocina como un chorro blanco y muy frío. El mismo CO₂ puede ser sólido, líquido o gas, según su presión y su temperatura.',
          pieza: 'quim-liquidos', dibujo: OBJ('extintor', 'Un extintor de CO₂', { etiqueta: 'CO₂' }) },
        { titulo: 'Un mapa de estados', texto: 'Un diagrama de fases es un mapa: en un eje va la temperatura y en el otro, la presión. Cada región dice qué estado es el estable ahí, y las curvas son las fronteras, donde dos estados conviven.' },
        { titulo: 'Qué mirar', texto: 'En el juego, mueve la temperatura y la presión del CO₂ y lee en qué región cae el punto.' },
      ],
    },
    ejemplos: EJEMPLOS_DF,
    juega: {
      consigna: 'El diagrama de fases del CO₂, con sus tres fronteras. Mueve el punto con la temperatura y la presión, y lee en qué estado está.',
      mision: { texto: 'Pon el CO₂ líquido a 20 °C.', logrado: v => Math.abs(v.t - 20) < 1e-9 && faseCO2(v.t, v.p) === 'líquido',
        bien: 'Listo: a 20 °C, el CO₂ es líquido solo con decenas de atmósferas.' },
      voz: 'Busca la región del líquido.',
      leyenda: [{ s: T_, t: 'temperatura, en °C' }, { s: P_, t: 'presión, en atm' }, { s: 'curvas', t: 'fronteras entre dos estados' }],
      controles: [{ id: 't', etiqueta: 'T', color: 'c-h', min: -90, max: 40, paso: 5, inicio: -40, unidad: '°C', decimales: 0 },
        { id: 'p', etiqueta: 'P', color: 'c-o', min: 1, max: 90, paso: 1, inicio: 5, unidad: 'atm', decimales: 0 }],
      dibujo: v => dibCO2(v),
      lectura: v => ['A ', Tt(`${menos(f(v.t, 0))} °C`), ' y ', Pp(`${f(v.p, 0)} atm`), `: ${faseCO2(v.t, v.p)}`],
      minimo: 4,
      arrastres: [{ id: 'punto', etiqueta: 'punto del mapa: temperatura y presión', color: 'c-o',
        donde: v => { const g = EJES().geometria(dibCO2(v).datos); return { x: g.X(v.t), y: g.Y(v.p) }; },
        mover: (pt, v) => { const g = EJES().geometria(dibCO2(v).datos); return { t: Math.max(-90, Math.min(40, Math.round(inversa(g.X, -100, 40)(pt.x) / 5) * 5)), p: Math.max(1, Math.min(90, Math.round(inversa(g.Y, 0, 90)(pt.y)))) }; } }],
    },
    predice: {
      pregunta: 'Un bloque de hielo a −2 °C se aprieta muchísimo, sin que cambie su temperatura. ¿Qué tiende a pasarle?',
      datos: ['A 0 °C, 1 g de hielo ocupa unos 1,09 mL y 1 g de agua líquida, unos 1,00 mL'],
      voz: 'Piensa qué estado del agua ocupa menos.',
      opciones: [
        { id: 'c', texto: 'Se funde, aunque siga bajo cero', correcta: true },
        { id: 'firme', texto: 'Sigue sólido y más firme: apretar junta las partículas', error: 'QM-PRESION-SOLIDIFICA', siFuera: 'Bien que apretar acerca las partículas. Pero en el agua, el estado que ocupa menos es el líquido, no el hielo: apretado, el hielo se funde.' },
        { id: 'vapor', texto: 'Pasa a vapor, porque la presión lo empuja afuera', error: 'QM-PRESION-VAPOR', siFuera: 'Es cierto que algo cambia. Pero apretar no lleva al vapor, que ocupa muchísimo más: lleva al estado que ocupa menos.' },
        { id: 'nada', texto: 'Nada: solo la temperatura cambia el estado', error: 'QM-FASE-SOLO-T', siFuera: 'Bien que la temperatura importa. Pero la presión también decide el estado: por eso el agua hierve a otra temperatura en la altura.' },
      ],
      dibujo: mapaPredice(false),
      revelar: mapaPredice(true),
      coincide: 'Coincide: en el agua, el líquido ocupa menos que el hielo, y apretarlo lo funde.',
      noCoincide: 'El hielo ocupa más que el agua líquida: si lo aprietas mucho, se funde aunque esté bajo 0 °C.',
    },
    mira: {
      haz: ['Calienta a 1 atm', 'Baja la presión al mínimo', 'Sigue la curva hasta el final', 'Aprieta el hielo'],
      pieza: 'quim-liquidos',
      datos: Object.assign({}, mapaAgua({ triple: 3, critico: 4, recta: { w: W1, desde: 2 } }).datos),
      voz: 'Leamos el mapa del agua por partes.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Cada región es un estado: a la izquierda, frío y apretado, el sólido; arriba al centro, el líquido; abajo, con poca presión, el gas.' },
        { estado: { corte: 2 }, texto: 'A 1 atm, la recta horizontal cruza dos fronteras: la fusión a 0 °C y la ebullición a 100 °C. Sobre cada curva conviven dos estados.' },
        { estado: { corte: 3 }, texto: 'En el punto triple, 0,01 °C y 0,006 atm, conviven hielo, agua y vapor. Con menos presión no hay agua líquida: el hielo sublima.' },
        { estado: { corte: 4 }, texto: 'En el punto crítico, 374 °C y 218 atm, termina la curva de ebullición: más allá, el líquido y el gas ya no se distinguen.' },
        { estado: { corte: 4 }, texto: 'La frontera entre el hielo y el agua se inclina a la izquierda: el hielo ocupa más que el agua líquida, y apretarlo favorece al líquido. En casi todas las otras sustancias, a la derecha.' },
      ],
    },
    regla: {
      texto: 'Cada región del diagrama de fases es el estado estable a esa presión y temperatura; sobre una curva conviven dos estados, y en el punto triple, los tres. Pasado el punto crítico, líquido y gas no se distinguen. A presión fija, el cambio es una recta horizontal. En el agua, apretar el hielo puede fundirlo.',
      ecuacion: ['curva: 2 estados', SEP, 'punto triple: 3 estados'],
      condicion: 'la sustancia es pura y está en equilibrio: el diagrama dice qué estado es estable, no cuánto tarda en cambiar.',
      voz: 'Ubica el punto y lee la región: el mapa no corre solo.',
      dibujo: mapaAgua(),
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 5: el café se descafeína con CO₂ supercrítico (OpenStax, Chemistry 2e §10.4). Pregunta: al
  // bajar a 1 atm y 25 °C, el CO₂ cae en la región del gas y se va (otra situación que la Predice del hielo).
  diagrama.mundo = {
    hecho: 'El café se descafeína con CO₂ supercrítico',
    parrafos: [
      'Para quitarle la cafeína al café, muchas plantas usan CO₂ pasado su punto crítico, a más de 31 °C y unas 73 atm. Ese fluido entra en los granos como un gas y disuelve la cafeína como un líquido, sin dejar sabores raros.',
      'Cuando termina, se baja la presión y el CO₂ cambia de región en el diagrama. Así sale de los granos sin dejar residuo, algo que no se logra con un solvente que queda líquido.',
    ],
    pregunta: {
      texto: 'Al terminar, la planta deja el CO₂ a 1 atm y a unos 25 °C. ¿Qué pasa con el CO₂ que quedó en los granos?',
      opciones: [
        { id: 'c', texto: 'Pasa a gas y se va', correcta: true },
        { id: 'liquido', texto: 'Queda líquido, mojando los granos', error: 'QM-SIEMPRE-LIQUIDO', siFuera: 'Es cierto que el CO₂ puede ser líquido. Pero solo con más de 5,1 atm; a 1 atm y 25 °C su región es la del gas.' },
        { id: 'solido', texto: 'Se vuelve hielo seco dentro del grano', error: 'QM-FASE-LECTURA', siFuera: 'Bien que piensas en el mapa. Pero el sólido del CO₂ está a menos de −56 °C con presión, o a −78,5 °C a 1 atm; a 25 °C es gas.' },
      ],
      porque: 'A 1 atm y 25 °C, el punto cae en la región del gas del CO₂: está por debajo de la curva de vaporización y lejos del sólido. Por eso escapa del grano.',
    },
    fuente: 'OpenStax, Chemistry 2e, §10.4: descafeinado del café con CO₂ supercrítico.',
  };

  // Así se resuelve: rectas del CO₂ a presiones que no están en el banco del generador (1, 2, 10, 20, 40 y 60 atm).
  const RES5 = [3, 15, 30, 50];
  diagrama.resuelve = {
    generar(s) {
      const P = RES5[idx(s, RES5.length)], c = ML.calentarAPresion('co2', P, -100, 0).cambios, bajo = P < CO2.triple.P;
      const nom = { 'sólido>líquido': 'fusión', 'líquido>gas': 'vaporización', 'sólido>gas': 'sublimación' }, txt = c.map(x => nom[`${x.de}>${x.a}`]).join(' y después ');
      const dato = bajo ? `A ${P} atm, el CO₂ sólido sublima a ${menos(f(c[0].T, 1))} °C`
        : `A ${P} atm, el CO₂ funde a ${menos(f(ML.temperaturaCurva('co2', 'fusion', P), 1))} °C y hierve a ${menos(f(ML.temperaturaCurva('co2', 'vaporizacion', P), 1))} °C`;
      return { enunciado: `Se calienta CO₂ sólido de −100 °C a 0 °C a ${P} atm, fijos. ¿Qué cambios de estado ocurren?`, datos: [dato, D5T],
        pasos: [
          { tipo: 'pide', texto: 'Se piden los cambios de estado a lo largo de una recta horizontal del mapa del CO₂.' },
          { tipo: 'datos', texto: `La presión queda en ${P} atm; la temperatura va de −100 °C a 0 °C.` },
          { tipo: 'regla', texto: 'A presión fija, cada curva que cruza la recta es un cambio de estado. Bajo el punto triple no hay líquido.', ecuacion: ['curva: 2 estados', SEP, 'punto triple: 3 estados'] },
          { tipo: 'aplica', texto: bajo ? `${P} atm está bajo los 5,1 atm del punto triple: la recta cruza solo la curva de sublimación.`
            : `${P} atm está sobre el punto triple: hay líquido. La recta cruza la fusión${c.length > 1 ? ' y, antes de 0 °C, la vaporización' : ', y la vaporización queda pasando los 0 °C'}.` },
          { tipo: 'sentido', texto: `Se compara con el dato: ${dato.replace(/^A \d+ atm, /, '')}${c.length > 1 || bajo ? ', antes de 0 °C' : ''}.` },
        ],
        respuesta: [txt[0].toUpperCase() + txt.slice(1)] };
    },
  };
  diagrama.ahoraTu = {
    voz: 'Ubica la recta y cuenta las curvas que cruza.',
    generar: s => desdeGenerador(['region', 'recta', 'agua-presion'], s),
  };

  // =====================================================================================================================
  // ---------- Idea 6: aire húmedo y gas sobre agua (la misma pregunta y los mismos ids de opción, otros números) ----------
  // Objeto: la ropa tendida (quim-liquidos). Juego: el aire de un cuarto a 20 °C en la lupa; cada molécula de vapor aporta
  // 1,75 mmHg, y a 20 °C caben 17,5 mmHg (10 moléculas); lo que sobra se condensa. Cambia: el vapor · Permanece: la
  // temperatura · Debe verse: cuánto del máximo está ocupado. Se reserva: enfriar (la Predice). Errores: QM-HR-FRIO,
  // QM-HR-FIJA, QM-HR-INVERTIDA, QM-GAS-HUMEDO.
  const PS20 = pv1(20), KV = PS20 / 10;                     // 17,5 mmHg; 1,75 mmHg por molécula de la lupa
  function cuarto(k, extra = {}) {
    const cabe = 10, gas = Math.min(k, cabe), gotas = k - gas;
    const parts = [{ e: 'N2', n: 4 }, { e: 'H2O', n: gas }];
    const caja = { titulo: 'Aire a 20 °C', forma: 'caja', particulas: parts, cuenta: [{ e: 'N2', texto: 'N₂ del aire' }, { e: 'H2O', texto: 'vapor de agua' }], rotulo: gotas ? `${gotas} se condensan` : `HR ${f(10 * k, 0)} %` };
    const L = lupa([caja], Object.assign({ alt: gotas ? `Lupa (un modelo): aire a 20 °C con más vapor del que cabe; ${gotas} moléculas de agua se condensan en gotas.` : `Lupa (un modelo): aire a 20 °C con ${k} moléculas de vapor de agua, el ${f(10 * k, 0)} % de las 10 que caben.` }, extra));
    if (gotas) L.datos.cajas[0].particulas.push(...Array.from({ length: gotas }, (_, i) => ({ e: 'H2O', n: 1, x: 0.15 + 0.16 * i, y: 0.9 })));
    return L;
  }
  // La Predice (la misma pregunta): aire a 25 °C con 60 % se enfría a 15 °C. Cada molécula de la lupa: 2,37 mmHg.
  const P6 = { c1: 25, c2: 15, hr: 60 };
  P6.ps1 = pv1(P6.c1); P6.ps2 = pv1(P6.c2); P6.pv = Math.round(P6.ps1 * P6.hr / 10) / 10;
  const KV6 = P6.ps1 / 10;
  const cajaHR = (c, ver, extra = {}) => {
    const n = Math.round(P6.pv / KV6), cabe = Math.floor(pv1(c) / KV6 + 1e-9), gas = Math.min(n, cabe), gotas = n - gas;
    const parts = [{ e: 'N2', n: 3 }].concat(ver ? [Object.assign({ e: 'H2O', n: gas }, extra)] : []);
    return { titulo: `${c} °C`, forma: 'caja', particulas: parts, cuenta: ver ? [{ e: 'N2', texto: 'aire' }, { e: 'H2O', texto: 'agua' }] : [{ e: 'N2', texto: 'aire' }], rotulo: ver ? (gotas ? 'rocío' : `HR ${f(100 * P6.pv / pv1(c), 0)} %`) : '?', _gotas: ver ? gotas : 0 };
  };
  const conGotas = L => { L.datos.cajas.forEach((c, i) => { const g = L.datos.cajas[i]._gotas || 0; for (let j = 0; j < g; j++) c.particulas.push(Object.assign({ e: 'H2O', n: 1, x: 0.5 + 0.2 * (j % 2 ? 1 : -1) * Math.ceil(j / 2), y: 0.92 }, c.particulas[0] && c.particulas[0].desde ? { desde: c.particulas[0].desde } : {})); }); return L; };
  const enfria = ver => conGotas(lupa([cajaHR(P6.c1, true), cajaHR(P6.c2, ver)], { flechas: true, cuentaPorFila: 1,
    alt: ver ? `Lupa (un modelo): el mismo aire a ${P6.c1} °C, con ${f(P6.pv, 1)} mmHg de vapor (60 %), y a ${P6.c2} °C, donde solo caben ${f(P6.ps2, 1)} mmHg: una molécula de agua queda como gota de rocío.`
      : `Lupa (un modelo): aire a ${P6.c1} °C con ${f(P6.pv, 1)} mmHg de vapor; la caja de ${P6.c2} °C tiene un «?».` }));

  // Ejemplos de la idea 6. Revisados aparte (verif/ejemplos.py): humedades y presiones con Antoine propio.
  // Letras correctas de nivel 3: E, C, B, A, D.
  const D6H = ['HR = 100 · ', PV, ' / ', PSAT, ' (humedad relativa)'];
  const D6S = [PSECO, ' = ', PTOT, ' − ', PV, ' (el vapor suma su presión al gas)'];
  const sat = (...ts) => `Presión de vapor del agua (mmHg): ${ts.map(t => `${t}\u00a0°C, ${f(pv1(t), 1)}`).join('; ')}`;
  const pct = x => `${f(x, 0)} %`;
  const EJEMPLOS_GH = (() => {
    const E = [];
    E.push({ nivel: 1, titulo: 'La humedad de un cuarto', enunciado: 'El aire de un cuarto a 20 °C tiene vapor de agua con 8,8 mmHg de presión. ¿Cuál es su humedad relativa?', datos: [D6H, sat(20)],
      solucion: [{ texto: 'Se compara el vapor que hay con el que cabe a 20 °C.', ecuacion: [`HR = 100 · 8,8 / ${f(pv1(20), 1)} ≈ ${pct(100 * 8.8 / pv1(20))}`] }], respuesta: [pct(100 * 8.8 / pv1(20))] });
    E.push({ nivel: 1, titulo: 'Oxígeno sobre agua', enunciado: 'Se recoge oxígeno sobre agua a 20 °C; con el agua de adentro al nivel de la de afuera, el gas está a 760 mmHg. ¿Cuál es la presión del oxígeno seco?', datos: [D6S, sat(20)],
      solucion: [{ texto: 'El gas recogido lleva vapor de agua: se le resta.', ecuacion: [PSECO, ` = 760 − ${f(pv1(20), 1)} = `, mmHg(760 - pv1(20))] }], respuesta: [mmHg(760 - pv1(20))] });
    E.push({ nivel: 1, titulo: 'Aire saturado', enunciado: 'Aire a 30 °C tiene 100 % de humedad relativa. ¿Qué presión tiene su vapor de agua?', datos: [D6H, sat(30)],
      solucion: [{ texto: 'Con 100 %, el vapor que hay es todo el que cabe: la presión de vapor del agua a 30 °C.' }], respuesta: [mmHg(pv1(30))] });
    E.push({ nivel: 1, titulo: 'Cuánto cabe a 10 °C', enunciado: 'En una noche fría, el aire está a 10 °C. ¿Cuánta presión de vapor de agua puede tener, como máximo, sin que se forme rocío?', datos: [sat(10, 20)],
      solucion: [{ texto: 'El máximo es la presión de vapor del agua a esa temperatura: a 10 °C, unos 9,2 mmHg.' }], respuesta: [mmHg(pv1(10))] });
    E.push({ nivel: 1, titulo: 'La mitad de lo que cabe', enunciado: 'El aire de Lima, a 30 °C, tiene 50 % de humedad relativa. ¿Qué presión tiene su vapor?', datos: [D6H, sat(30)],
      solucion: [{ texto: 'El 50 % de lo que cabe a 30 °C.', ecuacion: [PV, ` = 0,5 · ${f(pv1(30), 1)} ≈ `, mmHg(0.5 * pv1(30))] }], respuesta: [mmHg(0.5 * pv1(30))] });
    {
      const v = Math.round(pv1(30) * 0.4 * 10) / 10, hr = 100 * v / pv1(20);
      E.push({ nivel: 2, titulo: 'Más fresco, más húmedo', enunciado: 'Aire a 30 °C con 40 % de humedad relativa se enfría a 20 °C, sin ganar ni perder vapor y a presión fija. ¿Qué humedad relativa tiene ahora?', datos: [D6H, sat(20, 30)],
        solucion: [{ texto: 'Primero el vapor que hay.', ecuacion: [PV, ` = 0,4 · ${f(pv1(30), 1)} ≈ `, mmHg(v)] }, { texto: 'Después se compara con lo que cabe a 20 °C.', ecuacion: [`HR = 100 · ${f(v, 1)} / ${f(pv1(20), 1)} ≈ ${pct(hr)}`] }], respuesta: [pct(hr)] });
    }
    E.push({ nivel: 2, titulo: 'El punto de rocío', enunciado: 'El aire de una noche tiene vapor de agua a 12,7 mmHg. Si se enfría, ¿a qué temperatura empieza a formarse rocío?', datos: [sat(10, 15, 20)],
      solucion: [{ texto: 'Se forma rocío cuando el vapor que hay llega a ser todo lo que cabe: cuando la presión de vapor del agua baja a 12,7 mmHg. En la tabla, a 15 °C.' }], respuesta: [gC(15)] });
    {
      const Pt = 0.98 * 760;
      E.push({ nivel: 2, titulo: 'Un gas medido en atm', enunciado: 'Se recoge hidrógeno sobre agua a 25 °C; el gas está a 0,98 atm. ¿Cuál es la presión del hidrógeno seco, en mmHg?', datos: [D6S, D4A, sat(25)],
        solucion: [{ texto: 'Primero la presión total en mmHg.', ecuacion: ['0,98 · 760 = ', mmHg(Pt)] }, { texto: 'Después se resta el vapor.', ecuacion: [PSECO, ` = ${f(Pt, 1)} − ${f(pv1(25), 1)} = `, mmHg(Pt - pv1(25))] }], respuesta: [mmHg(Pt - pv1(25))] });
    }
    E.push({ nivel: 2, titulo: 'Qué día seca más', enunciado: 'Dos días a 20 °C: uno con 30 % de humedad relativa y otro con 80 %. ¿Cuál seca más rápido la ropa, y por qué?', datos: [D6H],
      solucion: [{ texto: 'Con 30 %, al aire le falta mucho para llenarse: el agua de la ropa pasa a vapor con más facilidad. Con 80 %, ya está casi lleno.' }], respuesta: ['El de 30 %: le cabe más vapor'] });
    E.push({ nivel: 2, titulo: 'La ventana empañada', enunciado: 'Un cuarto a 22 °C tiene vapor de agua a 15 mmHg. El vidrio de la ventana está a 12 °C. ¿Se empaña el vidrio?', datos: [sat(12, 22)],
      solucion: [{ texto: `Junto al vidrio, el aire se enfría a 12 °C, donde solo caben unos ${f(pv1(12), 1)} mmHg. Hay 15 mmHg: el vapor que sobra se condensa en el vidrio.` }], respuesta: ['Sí: se forma agua en el vidrio'] });
    {
      const Pt = 760, ps = pv1(27), Ps = Pt - ps, n = Ps / 760 * 0.25 / (0.082 * 300);
      const al = alternativas(`${f(n, 4)} mol`, [{ v: `${f(Pt / 760 * 0.25 / (0.082 * 300), 4)} mol`, por: 'no resta el vapor de agua' }, { v: `${f(Ps / 760 * 0.25 / (0.082 * 27), 3)} mol`, por: 'usa la temperatura en °C' }, { v: `${f(Ps * 0.25 / (0.082 * 300), 2)} mol`, por: 'deja la presión en mmHg con R en atm' }, { v: `${f((Pt + ps) / 760 * 0.25 / (0.082 * 300), 4)} mol`, por: 'suma el vapor en vez de restarlo' }], 'E', x => x, conColor('c-f'));
      E.push({ nivel: 3, titulo: 'Moles de oxígeno seco', enunciado: 'Se recogen 0,25 L de oxígeno sobre agua a 27 °C y 760 mmHg. ¿Cuántos moles de oxígeno hay?', datos: [D6S, sat(27), 'n = PV / (RT), con R = 0,082 atm·L/(mol·K), T en kelvin y P en atm', 'T(K) = T(°C) + 273', D4A], alternativas: al.alternativas,
        solucion: [{ texto: 'Primero la presión del oxígeno seco, en atm.', ecuacion: [PSECO, ` = 760 − ${f(ps, 1)} = ${f(Ps, 1)} mmHg ≈ ${f(Ps / 760, 3)} atm`] },
          { texto: 'Después, la ecuación de los gases con 300 K.', ecuacion: [Nn('n'), ` = ${f(Ps / 760, 3)} · 0,25 / (0,082 · 300) ≈ `, Nn(`${f(n, 4)} mol`)] }, al.explica], respuesta: al.respuesta });
    }
    {
      const v = Math.round(pv1(30) * 0.7 * 10) / 10;
      const al = alternativas('Se forma rocío: queda en 100 %', [{ v: '70 %', por: 'deja la humedad igual, como si no dependiera de la temperatura' }, { v: pct(70 * pv1(20) / pv1(30)), por: 'cree que al enfriar la humedad baja' }, { v: pct(100 * v / pv1(20)), por: 'hace la cuenta bien, pero pasa de 100 %, que no puede ser' }], 'C', x => x);
      E.push({ nivel: 3, titulo: 'Una noche de verano', enunciado: 'Aire a 30 °C con 70 % de humedad relativa se enfría a 20 °C, sin ganar ni perder vapor y a presión fija. ¿Qué pasa con su humedad relativa?', datos: [D6H, sat(20, 30)], alternativas: al.alternativas,
        solucion: [{ texto: 'El vapor que hay.', ecuacion: [PV, ` = 0,7 · ${f(pv1(30), 1)} ≈ `, mmHg(v)] }, { texto: `A 20 °C caben solo ${f(pv1(20), 1)} mmHg: sobra vapor y se condensa.` }, al.explica], respuesta: al.respuesta });
    }
    {
      const ps = pv1(25), x = 100 * ps / 745;
      const ops = [`${f(100 * (745 - ps) / 745, 1)} %`, `${f(x, 1)} %`, '50 %', `${f(ps, 1)} %`, '0 %'];
      E.push({ nivel: 3, titulo: 'Cuánto es vapor', enunciado: 'Se recoge hidrógeno sobre agua a 25 °C, y el gas está a 745 mmHg. ¿Qué parte de esa presión es del vapor de agua?', datos: [D6S, sat(25)], alternativas: ops,
        solucion: [{ texto: 'El vapor aporta su presión de vapor a 25 °C; se divide entre la total.', ecuacion: [`100 · ${f(ps, 1)} / 745 ≈ ${f(x, 1)} %`] },
          { texto: ['La ', letra('A'), ' da la parte del hidrógeno; la ', letra('C'), ' reparte a medias; la ', letra('D'), ' confunde mmHg con porcentaje, y la ', letra('E'), ' olvida que el gas recogido lleva vapor.'] }],
        respuesta: [letra('B'), `, unos ${f(x, 1)} %`] });
    }
    {
      const a = 100 * 10 / pv1(15), b = 100 * 15 / pv1(25);
      const ops = [`El de 15 °C, con unos ${f(a, 0)} %`, `El de 25 °C, con unos ${f(b, 0)} %`, 'El de 25 °C, porque tiene más vapor', 'Los dos igual', `El de 15 °C, con unos ${f(100 * 10 / 15, 0)} %`];
      E.push({ nivel: 3, titulo: 'Dos cuartos', enunciado: 'Un cuarto a 15 °C tiene vapor de agua a 10 mmHg; otro, a 25 °C, a 15 mmHg. ¿Cuál tiene mayor humedad relativa?', datos: [D6H, sat(15, 25)], alternativas: ops,
        solucion: [{ texto: 'Se compara cada vapor con lo que cabe a su temperatura.', ecuacion: [`100 · 10 / ${f(pv1(15), 1)} ≈ ${f(a, 0)} %`, SEP, `100 · 15 / ${f(pv1(25), 1)} ≈ ${f(b, 0)} %`] },
          { texto: ['La ', letra('B'), ' hace bien la cuenta del cuarto de 25 °C, pero ', `${f(b, 0)} %`, ' es menos que ', `${f(a, 0)} %`, '; la ', letra('C'), ' mira solo cuánto vapor hay; la ', letra('D'), ' no compara con lo que cabe, y la ', letra('E'), ' divide entre el vapor del otro cuarto.'] }],
        respuesta: [letra('A'), `, el de 15 °C`] });
    }
    {
      const v = Math.round(pv1(20) * 0.7 * 10) / 10;
      const ops = ['A 18 °C', 'A 15 °C', 'A 12 °C', 'Al llegar a 14 °C', 'A 10 °C'];
      E.push({ nivel: 3, titulo: 'Cuándo aparece el rocío', enunciado: `Aire a 20 °C con 70 % de humedad relativa (vapor a ${f(v, 1)} mmHg) se enfría poco a poco. ¿Cuál es la temperatura más alta de la lista a la que ya hay rocío?`, datos: [D6H, sat(10, 12, 14, 15, 18)], alternativas: ops,
        solucion: [{ texto: `Hay rocío cuando lo que cabe baja de ${f(v, 1)} mmHg. A 15 °C caben ${f(pv1(15), 1)} mmHg: todavía cabe. A 14 °C caben ${f(pv1(14), 1)}: ya sobra.` },
          { texto: ['La ', letra('A'), ' y la ', letra('B'), ' son temperaturas donde todavía cabe todo el vapor; la ', letra('C'), ' y la ', letra('E'), ' también tienen rocío, pero son más bajas: el rocío ya apareció antes, a 14 °C.'] }],
        respuesta: [letra('D'), ', al llegar a 14 °C'] });
    }
    return E;
  })();

  const humedad = {
    id: 'gas-humedo',
    titulo: 'Aire húmedo y gas sobre agua',
    pregunta: '¿Cuánto vapor de agua cabe en el aire y qué pasa cuando sobra?',
    temas: ['Gases húmedos y humedad relativa'],
    pieza: 'quim-particulas',
    aprendizaje: 'La humedad relativa compara el vapor del aire con el que cabe a esa temperatura; si sobra, se condensa. Un gas sobre agua lleva vapor.',
    actividad: 'Agregar vapor de agua al aire de un cuarto y leer su humedad relativa.',
    lee: {
      tarjetas: [
        { titulo: 'La ropa que se seca', texto: 'La ropa mojada se seca porque su agua pasa al aire como vapor. Un día seco la seca rápido; uno húmedo, lento. El aire puede llevar vapor de agua, pero solo hasta un límite.',
          pieza: 'quim-liquidos', dibujo: OBJ('ropa', 'Ropa tendida en un cordel') },
        { titulo: 'Qué tan lleno está', texto: 'La humedad relativa dice qué parte de ese límite ya está ocupada: 50 % es la mitad de lo que cabe, y 100 %, el aire lleno de vapor. Lo que pasa del límite se condensa en gotitas.' },
        { titulo: 'Un gas sobre agua', texto: 'En el laboratorio, un gas se recoge en una probeta llena de agua, puesta boca abajo en una cubeta. El que se junta arriba es un gas húmedo: lleva vapor de agua mezclado, que también empuja.' },
        { titulo: 'Qué mirar', texto: 'En el juego, cada bolita de agua de la lupa es vapor del aire de un cuarto a 20 °C. Agrega vapor y lee la humedad relativa.' },
      ],
    },
    ejemplos: EJEMPLOS_GH,
    juega: {
      consigna: 'El aire de un cuarto a 20 °C, en la lupa. Cada molécula de vapor aporta 1,75 mmHg; a 20 °C caben 17,5 mmHg.',
      mision: { texto: 'Deja el aire con 60 % de humedad relativa.', logrado: v => Math.round(v.k) === 6,
        bien: 'Listo: 6 de las 10 moléculas que caben. El aire está al 60 % de su límite.' },
      voz: 'Mira cuánto del límite ya está ocupado.',
      leyenda: [{ s: PV, t: 'presión del vapor de agua del aire' }, { s: 'HR', t: 'humedad relativa' }, { s: 'bolitas con punto', t: 'nitrógeno del aire' }, { s: 'bolita llena con dos huecas', t: 'una molécula de agua' }],
      controles: [{ id: 'k', etiqueta: 'Vapor', min: 0, max: 13, paso: 1, inicio: 2, unidad: 'moléculas', decimales: 0 }],
      dibujo: v => cuarto(Math.round(v.k)),
      lectura: v => { const k = Math.round(v.k); return k > 10 ? [`No cabe: con 17,5 mmHg, ${k - 10} se condensan`] : [PV, ` = ${f(k * KV, 2)} mmHg de 17,5: HR = ${f(10 * k, 0)} %`]; },
      minimo: 3,
    },
    predice: {
      pregunta: `Aire a ${P6.c1}\u00a0°C con ${P6.hr}\u00a0% de humedad relativa se enfría en la noche a ${P6.c2}\u00a0°C, a presión constante y sin ganar ni perder vapor. ¿Qué pasa?`,
      datos: [`Presión de vapor del agua: a ${P6.c1}\u00a0°C, unos ${f(P6.ps1, 1)}\u00a0mmHg; a ${P6.c2}\u00a0°C, unos ${f(P6.ps2, 1)}\u00a0mmHg`],
      voz: `Compara el vapor que hay con el que cabe a ${P6.c2} °C.`,
      opciones: [
        { id: 'c', texto: 'Se forma rocío: el vapor sobra', correcta: true },
        { id: 'baja', texto: 'La humedad relativa baja, porque hace frío', error: 'QM-HR-FRIO', siFuera: 'Bien que la humedad relativa cambia al enfriar. Pero sube, no baja: a menos temperatura cabe menos vapor, y el mismo vapor ocupa más del límite.' },
        { id: 'igual', texto: `Sigue en ${P6.hr} %: no entró ni salió vapor`, error: 'QM-HR-FIJA', siFuera: `Es cierto que el vapor es el mismo. Pero a ${P6.c2} °C cabe mucho menos, y la proporción cambia: el vapor ya no cabe entero.` },
      ],
      dibujo: enfria(false),
      revelar: enfria(true),
      coincide: `Coincide: hay ${f(P6.pv, 1)} mmHg de vapor y a ${P6.c2} °C solo caben ${f(P6.ps2, 1)} mmHg.`,
      noCoincide: `A ${P6.c2} °C caben ${f(P6.ps2, 1)} mmHg de vapor; había ${f(P6.pv, 1)} mmHg: el resto se condensa.`,
    },
    mira: {
      haz: ['Enfría el cuarto a 20 °C', 'Enfríalo a 15 °C', 'Recoge un gas sobre agua'],
      datos: conGotas(lupa([
        Object.assign(cajaHR(P6.c1, true), { rotulo: `HR ${P6.hr} %` }), cajaHR(20, true), cajaHR(P6.c2, true),
      ], { flechas: true, separacion: 20, cuentaPorFila: 1, alt: `Lupa (un modelo): el mismo aire, con ${f(P6.pv, 1)} mmHg de vapor, a ${P6.c1} °C (${P6.hr} %), a 20 °C y a ${P6.c2} °C, donde una molécula de agua queda como gota.` })).datos,
      voz: 'Enfriemos paso a paso sin cambiar el vapor.',
      pasos: [
        { estado: { corte: 1 }, texto: `A ${P6.c1} °C caben unos ${f(P6.ps1, 1)} mmHg de vapor, y hay ${f(P6.pv, 1)} mmHg.`, ecuacion: [`HR = 100 · ${f(P6.pv, 1)} / ${f(P6.ps1, 1)} ≈ ${P6.hr} %`] },
        { estado: { corte: 2 }, texto: `A 20 °C caben menos, ${f(pv1(20), 1)} mmHg: el mismo vapor ya ocupa más del límite.`, ecuacion: [`HR = 100 · ${f(P6.pv, 1)} / ${f(pv1(20), 1)} ≈ ${f(100 * P6.pv / pv1(20), 0)} %`] },
        { estado: { corte: 3 }, texto: `A ${P6.c2} °C caben solo ${f(P6.ps2, 1)} mmHg: el vapor que sobra se condensa en gotitas, el rocío. La temperatura a la que el aire se llena justo es su punto de rocío.` },
        { estado: { corte: 3 }, texto: 'Un gas recogido sobre agua lleva vapor mezclado. Por la ley de Dalton, su presión total es la del gas seco más la del vapor.', ecuacion: [PSECO, ' = ', PTOT, ' − ', PV] },
      ],
    },
    regla: {
      texto: 'La humedad relativa compara la presión del vapor de agua del aire con la más alta posible a esa temperatura. Si el aire se enfría, cabe menos: la humedad relativa sube y, al llegar a 100 %, el vapor que sobra se condensa. Un gas recogido sobre agua lleva vapor: su presión seca es la total menos la del vapor.',
      ecuacion: ['HR = 100 · ', { frac: [PV, PSAT] }, ' %', SEP, PSECO, ' = ', PTOT, ' − ', { llave: [PV], nota: 'del agua', color: 'c-o' }],
      condicion: 'el aire no gana ni pierde vapor y la presión total no cambia; la presión de saturación es la presión de vapor del agua a la temperatura del aire.',
      voz: 'Primero cuánto cabe; después, cuánto hay.',
      dibujo: cuarto(6, { alt: 'Lupa (un modelo): aire a 20 °C con 6 moléculas de vapor de agua, el 60 % de las 10 que caben.' }),
    },
    mundo: null, resuelve: null, ahoraTu: null,
  };

  // «En el mundo» de la idea 6: el aliento que se ve en una mañana fría (Universidad de Illinois, «Ask the Van»). El aire
  // exhalado sale a unos 35 °C, casi lleno de vapor (motor: unos 42 mmHg); a −5 °C caben unos 3 mmHg (CRC, sobre hielo).
  const ALIENTO = { t: 35, pv: pv(35) };
  humedad.mundo = {
    hecho: 'En una mañana fría, tu aliento se ve',
    parrafos: [
      `El aire que sale de tus pulmones está a unos 35 °C y casi lleno de vapor de agua, con unos ${f(ALIENTO.pv, 0)} mmHg. En una mañana de helada en Juliaca, a −5 °C, el aire de afuera solo admite unos 3 mmHg de vapor.`,
      'Al salir, tu aliento se enfría de golpe al mezclarse con ese aire frío. Ya no puede llevar tanto vapor, y una parte se condensa en una nubecita de gotitas, que es lo que ves.',
    ],
    pregunta: {
      texto: '¿Por qué en una tarde cálida, a 25 °C, casi nunca ves tu aliento?',
      opciones: [
        { id: 'c', texto: 'Mezclado con aire tibio, su vapor todavía cabe y no se condensa', correcta: true },
        { id: 'menos', texto: 'De tarde los pulmones sueltan menos vapor', error: 'QM-ALIENTO-MENOS', siFuera: 'Bien que piensas en el vapor del aliento. Pero el aire de los pulmones sale casi igual de húmedo a toda hora: lo que cambia es cuánto cabe afuera.' },
        { id: 'sube', texto: 'El vapor caliente sube tan rápido que no se alcanza a ver', error: 'QM-VAPOR-SUBE', siFuera: 'Es cierto que el aliento tibio sube. Pero el vapor no se ve nunca: lo que se ve son gotitas, y a 25 °C no llegan a formarse.' },
      ],
      porque: 'A 25 °C el aire admite mucho más vapor que a −5 °C. Al mezclarse con él, el vapor del aliento no pasa del límite, la humedad relativa no llega a 100 % y no se forman gotitas.',
    },
    fuente: 'Universidad de Illinois, «Ask the Van», Seeing Your Breath: el vapor del aliento se condensa en gotitas.',
  };

  // Así se resuelve: gas sobre agua con temperaturas y presiones que no están en el banco del generador.
  const RES6 = [['oxígeno', 16, 735], ['hidrógeno', 24, 752], ['nitrógeno', 26, 731], ['oxígeno', 27, 744]];
  humedad.resuelve = {
    generar(s) {
      const [gas, t, Pt] = RES6[idx(s, RES6.length)], ps = pv1(t), seco = Pt - ps;
      return { enunciado: `Se recoge ${gas} en una probeta sobre agua a ${t} °C. Con el agua de adentro al nivel de la de afuera, el gas está a ${Pt} mmHg. ¿Cuál es la presión del ${gas} seco?`, datos: [D6S, sat(t)],
        pasos: [
          { tipo: 'pide', texto: `Se pide la presión del ${gas} solo, sin el vapor de agua.` },
          { tipo: 'datos', texto: `El gas recogido está a ${Pt} mmHg y a ${t} °C; el vapor de agua aporta su presión de vapor a esa temperatura.` },
          { tipo: 'regla', texto: 'Por la ley de Dalton, la presión total es la suma de la del gas seco y la del vapor.', ecuacion: [PSECO, ' = ', PTOT, ' − ', PV] },
          { tipo: 'cuentas', texto: 'Se reemplazan los números.', ecuacion: [PSECO, ` = ${Pt} − ${f(ps, 1)} = `, mmHg(seco)] },
          { tipo: 'sentido', texto: 'El gas seco sale un poco menor que la presión total: el vapor de agua aporta solo unos milímetros de mercurio.' },
        ],
        respuesta: [mmHg(seco)] };
    },
  };
  humedad.ahoraTu = {
    voz: 'Primero cuánto cabe a esa temperatura; después, cuánto hay.',
    generar: s => desdeGenerador(['humedad', 'gas-seco', 'rocio'], s),
  };

  // =====================================================================================================================
  // ---------- Laboratorio (docs/teoria.md §4b): mesas sin preguntas ----------
  // Mesa 1 (3D, va primera): la celda que se repite, solo en modo celda (la vista de ocho celdas pinta los vecinos en
  // naranja, que en esta unidad es la presión). Mesa 2: agua y etanol bajo la misma presión de afuera, en mmHg. Mesa 3: el
  // mapa completo del CO₂, con las curvas del motor. Los retos se comprueban con las mismas cuentas que dibujan.
  const redDe = v => { const c = ML.celda(v.red); return { datos: { modo: 'celda', sitios: c.sitios, radio: v.tam === 1 ? c.radio : 0.14, nombre: c.nombre, giro: v.giro || 0,
    alt: `Celda ${c.nombre}${v.tam === 1 ? ', con las esferas de su tamaño real' : ', con esferas chicas'}: de cada esfera cuenta el trozo que queda dentro.` }, estado: {} }; };
  const curvaE = Array.from({ length: 17 }, (_, i) => [5 * i, pvE(5 * i)]);
  const dibDos = p => ({ datos: ejesPv({
    x: { min: 0, max: 110, paso: 20, nombre: 'T', unidad: '°C', decimales: 0, color: 'h' },
    y: { min: 0, max: 800, paso: 200, nombre: 'P', unidad: 'mmHg', decimales: 0, color: 'o' },
    curvas: [{ puntos: curvaPv.filter(([t]) => t <= 105), color: 'o', rotulo: 'agua', en: [90, 300] }, { puntos: curvaE, color: 'o', discontinua: true, rotulo: 'etanol', en: [40, 420] }, linea(p, { puntos: [[0, p], [110, p]] })],
    puntos: [{ x: ebu(p), y: p, color: 'h', rotulo: `${f(ebu(p), 0)} °C`, guias: true }, { x: ebuE(p), y: p, color: 'h', rotulo: `${f(ebuE(p), 0)} °C`, guias: true }],
    alt: `Presión de vapor del agua y del etanol contra la temperatura. Con ${f(p, 0)} mmHg afuera, el agua hierve a ${f(ebu(p), 0)} °C y el etanol a ${f(ebuE(p), 0)} °C.`,
  }), estado: {} });
  const curvasCO2Hasta = pmax => [CURVAS_CO2[0], { puntos: Array.from({ length: 6 }, (_, i) => { const p = CO2.triple.P + i * (pmax - CO2.triple.P) / 5; return [ML.temperaturaCurva('co2', 'fusion', p), p]; }), color: 'tinta' }, CURVAS_CO2[2]];
  const dibMapa = v => ({ datos: ejesCO2({ y: { min: 0, max: 100, paso: 20, nombre: 'P', unidad: 'atm', decimales: 0, color: 'o', borde: true }, curvas: curvasCO2Hasta(100).concat(REGIONES_CO2),
    puntos: [{ x: v.t, y: v.p, color: 'o', rotulo: faseCO2(v.t, v.p) }, { x: CO2.triple.T, y: CO2.triple.P, color: 'h', rotulo: 'triple' }, { x: CO2.critico.T, y: CO2.critico.P, color: 'h', rotulo: 'crítico' }],
    alt: `Mapa del CO₂ con un punto a ${menos(f(v.t, 0))} °C y ${f(v.p, 0)} atm, en la región del ${faseCO2(v.t, v.p)}; el punto triple y el crítico, marcados.` }), estado: {} });
  let minLiq_ = null;
  const minLiq = () => {
    if (minLiq_ === null) { minLiq_ = Infinity; for (let t = -100; t <= 40; t += 2) for (let p = 1; p <= 100; p++) if (faseCO2(t, p) === 'líquido') minLiq_ = Math.min(minLiq_, p); }
    return minLiq_;
  };
  const sinLiquido = q => q === 'sólido' || q === 'gas';
  // Mesa 4 (17 dic 2026): «Cristales de verdad», la mesa 3D que va primera. Cinco sólidos reales: el alumno ve el objeto
  // de todos los días (grano de sal, clavo, bobina de cobre, diamante, hielo que flota), la cámara entra a su celda y se
  // cuentan solos, uno por uno, los trozos que le tocan a la celda o los vecinos de un átomo. Todo lo calcula
  // nucleo/cristal3d.js (partículas por celda, vecinos, densidad con ρ = Z·M / (N_A·a³), parte hundida del hielo y el
  // avance del recorrido); la pieza quim-cristal-3d solo dibuja. Colores: partículas por celda c-i (como la idea 2),
  // vecinos c-f (en esta unidad, c-f solo aparece en un ejemplo de la idea 6, con n), densidad en tinta.
  const Vv = t => ({ v: 'c-f', t: String(t), m: 'vecinos' });
  const CR_OBJ = { nacl: 'grano', fe: 'clavo', cu: 'bobina', diamante: 'gema', hielo: 'hielo' };
  const CR_TXT = { nacl: 'Sal de mesa', fe: 'Hierro (clavo)', cu: 'Cobre (cable)', diamante: 'Diamante', hielo: 'Hielo' };
  const CR_NOM = { nacl: { Na: 'Na⁺', Cl: 'Cl⁻' }, fe: { Fe: 'Fe' }, cu: { Cu: 'Cu' }, diamante: { C: 'C' }, hielo: { H2O: 'H₂O' } };
  const CR_PART = { nacl: ['ion', 'iones'], fe: ['átomo', 'átomos'], cu: ['átomo', 'átomos'], diamante: ['átomo', 'átomos'], hielo: ['molécula', 'moléculas'] };
  const crCache = {};
  const crDe = k => crCache[k] || (crCache[k] = { c: X.cristal(k), b: X.bloque(k), o: X.ordenCelda(k) });
  const densTxt = k => `${f(crDe(k).c.densidad, 2)} g/cm³`;
  const crColores = k => { const r = {}; for (const e of crDe(k).c.especies) { const el = e === 'H2O' ? 'O' : e; r[e] = { claro: EL.color(el, 'claro'), oscuro: EL.color(el, 'oscuro') }; } return r; };
  const crObjeto = k => (k === 'hielo' ? `hielo: ${f(crDe(k).c.hundido * 100, 0)} % bajo el agua` : { nacl: 'grano de sal', fe: 'clavo de hierro', cu: 'bobina de cobre', diamante: 'diamante tallado' }[k]);
  const partTxt = (k, n) => `${f(n, 2)} ${CR_PART[k][n === 1 ? 0 : 1]}`;
  function dibCristal(v) {
    const k = v.cristal, q = crDe(k), vec = v.vista === 'vecinos', cu = X.conteo(k, v.vista, v.t), rec = X.recorrido(v.t, cu.total);
    const base = { vista: v.vista, objeto: CR_OBJ[k], colores: crColores(k), nombres: CR_NOM[k], recorrido: rec, giro: v.giro || 0,
      rotuloObjeto: crObjeto(k), hundido: q.c.hundido, vista3: { giro: 30, inclinacion: k === 'hielo' ? 14 : 22 } };
    if (vec) {
      const radios = {}; for (const e of q.c.especies) radios[e] = q.c.radios[e] * 0.5;
      return { datos: Object.assign(base, { bloque: q.b, radios, cuenta: cu.contados ? `${cu.parcial} ${cu.parcial === 1 ? 'vecino' : 'vecinos'}` : '',
        alt: `${q.c.corto}: un ${CR_PART[k][0]} del cristal y sus vecinos más cercanos; van ${cu.parcial} de ${q.c.coordinacion}. Densidad: ${densTxt(k)}.` }), estado: {} };
    }
    const sitios = q.c.sitios.map(s => Object.assign({}, s, { r: q.c.radios[s.especie] * 0.6 }));
    return { datos: Object.assign(base, { sitios, orden: q.o, cuenta: cu.contados ? `= ${f(cu.parcial, 2)}` : '',
      alt: `${q.c.corto}: celda ${q.c.red}, con esferas encogidas para ver adentro; de cada una cuenta el trozo de adentro. Van ${partTxt(k, cu.parcial)} de ${f(q.c.particulasPorCelda, 0)}. Densidad: ${densTxt(k)}.` }), estado: {} };
  }
  function lecturaCristal(v) {
    const k = v.cristal, q = crDe(k), cu = X.conteo(k, v.vista, v.t), flota = q.c.flota ? ' · flota' : '';
    if (!cu.contados) { const o = crObjeto(k); return [`${o[0].toUpperCase()}${o.slice(1)} · ${densTxt(k)}`]; }
    if (v.vista === 'vecinos') return cu.completo ? [`${q.c.corto}: `, Vv(`${q.c.coordinacion} vecinos`), ` por ${CR_PART[k][0]} · ${densTxt(k)}${flota}`]
      : [`${q.c.corto}, van: `, Vv(`${cu.parcial} ${cu.parcial === 1 ? 'vecino' : 'vecinos'}`)];
    if (!cu.completo) return [`${q.c.corto}, van: `, Aa(partTxt(k, cu.parcial))];
    if (k === 'nacl') return ['Sal: ', Aa('4 Na⁺ y 4 Cl⁻'), ` por celda · ${densTxt(k)}`];
    return [`${q.c.corto}: `, Aa(partTxt(k, q.c.particulasPorCelda)), ` por celda · ${densTxt(k)}${flota}`];
  }
  // Al cambiar de cristal o de vista (con un control, «Muéstrame» o un caso guardado), el recorrido vuelve a empezar
  // desde el objeto y sigue solo (como «Arma la molécula» de la Mesa 1.0). Con movimiento reducido, queda la cuenta completa.
  function montarCristal(controles, o) {
    const raiz = controles && controles.closest && controles.closest('.te-labo, .te-idea');
    if (!raiz || typeof window === 'undefined') return;
    const v = o.valores, quieto = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const claveDe = () => `${v.cristal},${v.vista}`;
    let clave = claveDe();
    const revisar = () => {
      if (!controles.isConnected) { soltar(); return; }
      if (claveDe() === clave) return;
      clave = claveDe();
      o.pintar({ t: quieto() ? 100 : 0 });
      const seguir = controles.querySelector('.te-play[aria-pressed="true"]');
      if (seguir && !quieto()) seguir.click();
    };
    const alCambiar = () => setTimeout(revisar, 0);
    function soltar() { raiz.removeEventListener('click', alCambiar); raiz.removeEventListener('input', alCambiar); }
    raiz.addEventListener('click', alCambiar); raiz.addEventListener('input', alCambiar);
    if (quieto()) o.pintar({ t: 100 });
  }
  const completoEn = (v, vista) => v.vista === vista && X.conteo(v.cristal, vista, v.t).completo;
  const MESA_CRISTAL = {
    // Exploración libre (decisión de Gerson, 15 nov: sin predicciones; los retos son invitaciones).
    id: 'cristal-real', titulo: 'Cristales de verdad', pieza: 'quim-cristal-3d',
    consigna: 'Mira el objeto: la cámara entra a su celda y cuenta sola los trozos que le tocan. Cambia de cristal o cuenta vecinos.',
    controles: [
      { id: 'cristal', etiqueta: 'Cristal', opciones: X.ORDEN.map(k => ({ valor: k, texto: CR_TXT[k] })) },
      { id: 'vista', etiqueta: 'Contar', opciones: [{ valor: 'celda', texto: 'Lo que le toca a la celda' }, { valor: 'vecinos', texto: 'Los vecinos de un átomo' }] },
      { id: 't', etiqueta: 'Recorrido', min: 0, max: 100, paso: 2, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 8 } },
      { id: 'giro', etiqueta: 'Giro', min: 0, max: 360, paso: 15, inicio: 0, unidad: '°', decimales: 0, auto: { velocidad: 12 } },
    ],
    dibujo: v => dibCristal(v),
    lectura: v => lecturaCristal(v),
    montar: montarCristal,
    invitaciones: [
      { texto: 'Busca el metal en que cada átomo toca a 12 vecinos.', logrado: v => v.vista === 'vecinos' && crDe(v.cristal).c.coordinacion === 12,
        bien: 'El cobre: 12 vecinos, lo más que caben alrededor de una esfera igual.', pista: 'Elige «Los vecinos de un átomo» y prueba los dos metales.' },
      { texto: 'Encuentra el sólido que flota en el agua.', logrado: v => crDe(v.cristal).c.flota,
        bien: 'El hielo: cada molécula se une solo a 4 vecinas y deja huecos.', pista: 'El agua líquida tiene 1,00 g/cm³: busca un cristal con menos.' },
      { texto: 'En el diamante, pausa cuando la cuenta de la celda ya terminó.', logrado: v => v.cristal === 'diamante' && completoEn(v, 'celda'),
        bien: 'Son 8: 1 de los vértices, 3 de las caras y 4 enteros adentro.', pista: 'Elige el diamante y espera a que se cuente el último átomo de adentro.' },
      { texto: 'En la sal, deja que se cuenten los Cl⁻ que rodean a un Na⁺.', logrado: v => v.cristal === 'nacl' && completoEn(v, 'vecinos'),
        bien: 'Son 6, uno por cada cara: arriba, abajo y a los cuatro lados.', pista: 'Elige «Los vecinos de un átomo» con la sal y espera a que termine.' },
      { texto: 'Guarda dos cristales con los mismos vecinos, uno más del triple de denso.',
        logrado: (v, g) => g.some(a => g.some(b => crDe(a.cristal).c.coordinacion === crDe(b.cristal).c.coordinacion && crDe(a.cristal).c.densidad > 3 * crDe(b.cristal).c.densidad)),
        bien: 'Diamante e hielo: misma red, pero la celda del hielo es casi seis veces mayor.', pista: 'Busca dos cristales con 4 vecinos y guarda los dos.' },
      { texto: 'Guarda el hierro y el cobre. El de más vecinos, ¿es también el más denso?',
        logrado: (v, g) => g.some(a => a.cristal === 'fe') && g.some(a => a.cristal === 'cu'),
        bien: `Sí: el cobre (12 vecinos) tiene ${densTxt('cu')}; el hierro (8), ${densTxt('fe')}.`, pista: 'Guarda un caso con el hierro y otro con el cobre.' },
    ],
  };
  const LAB = [
    MESA_CRISTAL,
    {
      id: 'celda-se-repite', titulo: 'La celda que se repite', pieza: 'quim-red-3d',
      consigna: 'La celda gira sola: de cada esfera solo cuenta el trozo de adentro. Pausa y gírala con el dedo; cambia de red.',
      controles: [
        { id: 'red', etiqueta: 'Red', opciones: ML.REDES_ORDEN.map(k => ({ valor: k, texto: RED_TXT[k] })) },
        { id: 'tam', etiqueta: 'Esferas', opciones: [{ valor: 0, texto: 'Chicas' }, { valor: 1, texto: 'Tamaño real' }] },
        { id: 'giro', etiqueta: 'Giro', min: 0, max: 360, paso: 30, inicio: 0, unidad: '°', decimales: 0, auto: { velocidad: 30 } },
      ],
      dibujo: v => redDe(v),
      lectura: v => { const q = cuentaCelda(v.red); return [`${q.texto} = `, Aa(atomosTxt(q.n)), ` · ${f(v.giro || 0, 0)}°`]; },
      invitaciones: [
        { texto: 'Arma una celda a la que le tocan 4 átomos.', logrado: v => ML.celda(v.red).atomosPorCelda === 4,
          bien: 'Ocho octavos y seis mitades: 1 + 3 = 4. No son 14.', pista: 'Prueba la red con un átomo en el centro de cada cara.' },
        { texto: 'Con esferas chicas, busca un átomo que cuente entero para la celda.', logrado: v => v.tam === 0 && ML.celda(v.red).sitios.some(s => s.fraccion === 1),
          bien: 'El del centro no se reparte con otra celda: cuenta 1.', pista: 'Busca una red con un átomo justo en el centro del cubo.' },
        { texto: 'Con esferas de tamaño real, mira dónde se tocan en la red centrada en las caras.', logrado: v => v.tam === 1 && v.red === 'fcc',
          bien: 'Se tocan a lo largo de la diagonal de cada cara.', pista: 'Elige «Tamaño real» y la red centrada en las caras.' },
        { texto: 'Guarda dos redes: una con el doble de átomos por celda que la otra.',
          logrado: (v, guardados) => guardados.some(a => guardados.some(b => ML.celda(a.red).atomosPorCelda === 2 * ML.celda(b.red).atomosPorCelda)),
          bien: 'Más átomos en el mismo cubo: más masa en el mismo volumen.', pista: 'Guarda la cúbica simple y después la centrada en el cuerpo.' },
      ],
    },
    {
      id: 'dos-liquidos', titulo: 'Agua y etanol, misma presión', pieza: 'ejes',
      consigna: 'Sube o baja la presión de afuera, como si cambiaras de altura. Compara dónde hierve cada líquido.',
      controles: [{ id: 'p', etiqueta: 'P externa', color: 'c-o', min: 150, max: 760, paso: 5, inicio: 470, unidad: 'mmHg', decimales: 0 }],
      dibujo: v => dibDos(v.p),
      lectura: v => [Pp(`${f(v.p, 0)} mmHg`), ` → agua ${f(ebu(v.p), 0)} °C · etanol ${f(ebuE(v.p), 0)} °C`],
      arrastres: [{ id: 'presion', etiqueta: 'línea de la presión de afuera', color: 'c-o',
        donde: v => { const g = EJES().geometria(dibDos(v.p).datos); return { x: g.X(ebu(v.p)), y: g.Y(v.p) }; },
        mover: (pt, v) => ({ p: Math.max(150, Math.min(760, Math.round(inversa(EJES().geometria(dibDos(v.p).datos).Y, 0, 800)(pt.y) / 5) * 5)) }) }],
      invitaciones: [
        { texto: 'Busca la presión de afuera a la que el agua hierve a 90 °C.', logrado: v => f(ebu(v.p), 0) === '90',
          bien: 'Es como a unos 3000 m de altura. ¿Y el etanol, dónde hierve ahí?' },
        { texto: 'Consigue que el agua hierva por debajo de 70 °C.', logrado: v => ebu(v.p) < 70,
          bien: 'Con tan poca presión, una papa tarda muchísimo en cocerse.' },
        { texto: 'Busca la presión más baja en que el etanol todavía hierve sobre 60 °C.', logrado: v => v.p > 150 && ebuE(v.p) > 60 && ebuE(v.p - 5) <= 60,
          bien: 'Cinco milímetros de mercurio menos y ya hierve bajo 60 °C. La curva manda.' },
        { texto: 'Guarda dos casos: que el agua del segundo hierva donde hervía el etanol del primero.',
          logrado: (v, g) => g.some(x => x.p !== v.p && f(ebu(v.p), 0) === f(ebuE(x.p), 0)) && g.some(x => x.p === v.p),
          bien: 'Bajando la presión, el agua imita al etanol: lo que cambió fue afuera.' },
      ],
    },
    {
      id: 'mapa-co2', titulo: 'El mapa completo del CO₂', pieza: 'ejes',
      consigna: 'Pasea el punto por todo el mapa. Busca el hielo seco que sublima, el CO₂ líquido y el fluido supercrítico.',
      controles: [
        { id: 't', etiqueta: 'T', color: 'c-h', min: -100, max: 40, paso: 2, inicio: -78, unidad: '°C', decimales: 0 },
        { id: 'p', etiqueta: 'P', color: 'c-o', min: 1, max: 100, paso: 1, inicio: 1, unidad: 'atm', decimales: 0 },
      ],
      dibujo: v => dibMapa(v),
      lectura: v => [Tt(`${menos(f(v.t, 0))} °C`), ' y ', Pp(`${f(v.p, 0)} atm`), ` → ${faseCO2(v.t, v.p)}`],
      arrastres: [{ id: 'punto', etiqueta: 'punto del mapa: temperatura y presión', color: 'c-o',
        donde: v => { const g = EJES().geometria(dibMapa(v).datos); return { x: g.X(v.t), y: g.Y(v.p) }; },
        mover: (pt, v) => { const g = EJES().geometria(dibMapa(v).datos); return { t: Math.max(-100, Math.min(40, Math.round(inversa(g.X, -100, 40)(pt.x) / 2) * 2)), p: Math.max(1, Math.min(100, Math.round(inversa(g.Y, 0, 100)(pt.y)))) }; } }],
      invitaciones: [
        { texto: 'Pon el CO₂ líquido a 10 °C, la temperatura de una mañana fresca en Arequipa.', logrado: v => v.t === 10 && faseCO2(v.t, v.p) === 'líquido',
          bien: 'A 10 °C también pide decenas de atmósferas: el CO₂ líquido siempre va muy apretado.' },
        { texto: 'Busca la menor presión a la que el CO₂ puede ser líquido.', logrado: v => faseCO2(v.t, v.p) === 'líquido' && v.p === minLiq(),
          bien: 'Bajo el punto triple no hay líquido: por eso el hielo seco no moja.' },
        { texto: 'Lleva el punto a la zona del fluido supercrítico.', logrado: v => faseCO2(v.t, v.p) === 'supercrítico',
          bien: 'Pasado el punto crítico, ya no se distingue el líquido del gas.' },
        { texto: 'Guarda dos casos a la misma presión: uno sólido y otro gas, sin líquido entre ellos.',
          logrado: (v, g) => v.p < CO2.triple.P && sinLiquido(faseCO2(v.t, v.p))
            && g.some(x => x.p === v.p && sinLiquido(faseCO2(x.t, x.p)) && faseCO2(x.t, x.p) !== faseCO2(v.t, v.p))
            && g.some(x => x.t === v.t && x.p === v.p),
          bien: 'Bajo 5,1 atm, el sólido pasa directo a gas: eso es sublimar.' },
      ],
    },
  ];
  const LAB_IDEAS = { 'cristal-real': ['cristales'], 'celda-se-repite': ['cristales'], 'dos-liquidos': ['presion-vapor'], 'mapa-co2': ['diagrama-fases'] };

  // ---------- Glosario (2 a 4 palabras por idea, cada una en la primera idea que la usa) ----------
  const GLOS_1 = [
    { termino: 'fusión', formas: ['fusión', 'funde', 'fundir', 'se funde'], simple: 'Cuando un sólido se derrite y queda líquido.',
      def: 'El paso de sólido a líquido: la sustancia gana calor y sus partículas dejan su lugar fijo.',
      ejemplos: ['El hielo de un raspado que se derrite al sol.', 'La mantequilla en una sartén caliente.', 'A 1 atm, el hielo funde a 0 °C.'], ver: ['vaporización'] },
    { termino: 'vaporización', formas: ['vaporización', 'vaporiza', 'evaporación', 'se evapora', 'evapora', 'evaporan', 'se evaporan'], simple: 'Cuando un líquido pasa a gas, hierva o no.',
      def: 'El paso de líquido a gas: desde la superficie, a cualquier temperatura, o con burbujas, al hervir.',
      ejemplos: ['Un charco que se seca al sol.', 'El agua que hierve en una olla.', 'La gasolina de un frasco destapado.'], ver: ['condensación'] },
    { termino: 'condensación', formas: ['condensación', 'condensa', 'se condensa', 'condensan', 'se condensan'], simple: 'Cuando un gas se enfría y vuelve a ser líquido.',
      def: 'El paso de gas a líquido: el vapor pierde calor y sus moléculas, las mismas, se juntan.',
      ejemplos: ['Las gotas en la tapa de una olla.', 'El espejo del baño después de la ducha.', 'Las gotas en una pared fría de la cocina.'], ver: ['vaporización'] },
    { termino: 'sublimación', formas: ['sublimación', 'sublima', 'sublimar', 'subliman'], simple: 'Cuando un sólido pasa directo a gas, sin derretirse.',
      def: 'El paso de sólido a gas sin pasar por líquido. Del gas al sólido directo es el paso inverso.',
      ejemplos: ['La naftalina que se achica en el ropero.', 'El hielo seco, que se achica sin dejar charco.', 'La escarcha es la sublimación inversa del vapor.'], ver: ['fusión'] },
  ];
  const GLOS_2 = [
    { termino: 'sólido cristalino', formas: ['sólido cristalino', 'sólidos cristalinos', 'cristalino', 'cristalina', 'cristalinos', 'cristalinas'], simple: 'Un sólido hecho como un muro de ladrillos iguales.',
      def: 'Sólido cuyas partículas forman un patrón que se repite en las tres direcciones. Funde a una temperatura fija.',
      ejemplos: ['La sal de mesa, en cubitos.', 'El cuarzo, en prismas de caras planas.', 'El cobre de un cable.'], ver: ['celda unitaria', 'sólido amorfo'] },
    { termino: 'sólido amorfo', formas: ['sólido amorfo', 'sólidos amorfos', 'amorfo', 'amorfa', 'amorfos', 'amorfas'], simple: 'Un sólido sin cristales: se rompe en curvas y se ablanda de a pocos.',
      def: 'Sólido que no forma caras planas ni funde a una temperatura fija: se ablanda poco a poco al calentarlo.',
      ejemplos: ['El plástico de una botella.', 'El vidrio de una ventana.', 'Un caramelo duro.'], ver: ['sólido cristalino'] },
    { termino: 'celda unitaria', formas: ['celda unitaria', 'celdas unitarias', 'celda', 'celdas'], simple: 'La cajita más pequeña que, repetida, arma todo un cristal.',
      def: 'La caja más pequeña de un cristal que, repetida como ladrillos, lo arma entero. Cuenta lo que queda dentro.',
      ejemplos: ['Cúbica simple: 1 átomo por celda.', 'Un átomo de esquina se reparte entre 8 celdas.', 'Un átomo de cara se reparte entre 2.'], ver: ['sólido cristalino'] },
  ];
  const GLOS_3 = [
    { termino: 'tensión superficial', formas: ['tensión superficial'], simple: 'La «piel» tensa de la superficie de un líquido.',
      def: 'El jalón hacia adentro de las moléculas de la superficie de un líquido; baja al calentar.',
      ejemplos: ['Un clip que flota sobre el agua.', 'Las gotas redondas de agua en una hoja.', 'El detergente la baja.'], ver: ['capilaridad'] },
    { termino: 'viscosidad', formas: ['viscosidad', 'viscoso', 'viscosa', 'viscosos', 'viscosas'], simple: 'Cuánto le cuesta a un líquido fluir.',
      def: 'La resistencia de un líquido a fluir: crece con la atracción entre sus moléculas y baja al calentar.',
      ejemplos: ['La miel tiene mucha; el agua, poca.', 'El aceite caliente corre más rápido que el frío.', 'La glicerina cae como un jarabe.'], ver: ['tensión superficial'] },
    { termino: 'capilaridad', formas: ['capilaridad', 'capilar', 'capilares'], simple: 'Un líquido que sube solo por un tubito o por poros finos.',
      def: 'La subida de un líquido por un tubo muy delgado, porque se atrae a la pared. Más angosto, más sube.',
      ejemplos: ['El agua que sube por un papel toalla.', 'El agua en un tubito de vidrio.', 'La cera derretida que sube por la mecha de una vela.'], ver: ['tensión superficial'] },
  ];
  const GLOS_4 = [
    { termino: 'presión de vapor', medida: 'mmHg', formas: ['presión de vapor', 'presiones de vapor'], simple: 'Cuánto empuja el vapor que sale de un líquido.',
      def: 'La presión que alcanza el vapor sobre su líquido en un recipiente cerrado, cuando ya escapan tantas moléculas como vuelven.',
      ejemplos: ['Agua a 20 °C: unos 17,5 mmHg.', 'Agua a 100 °C: 760 mmHg.', 'Acetona a 20 °C: unos 185 mmHg.'], ver: ['ebullición'] },
    { termino: 'ebullición', formas: ['ebullición', 'temperatura de ebullición', 'punto de ebullición'], simple: 'Cuando se forman burbujas de vapor en todo el líquido.',
      def: 'Paso de líquido a gas con burbujas dentro: ocurre cuando su presión de vapor iguala la de afuera.',
      ejemplos: ['El agua hierve a 100 °C en Lima.', 'En Juliaca, a unos 87 °C.', 'El etanol, a 78 °C a 1 atm.'], ver: ['presión de vapor'] },
    { termino: 'volátil', local: true, formas: ['volátil', 'volátiles'], simple: 'Que se evapora con facilidad.',
      def: 'Que pasa a vapor con facilidad: tiene mucha presión de vapor porque sus moléculas se atraen poco.',
      ejemplos: ['La acetona del quitaesmalte.', 'La gasolina.', 'El alcohol se evapora antes que el agua.'], ver: ['presión de vapor'] },
  ];
  const GLOS_5 = [
    { termino: 'diagrama de fases', formas: ['diagrama de fases', 'diagramas de fases'], simple: 'Un mapa que dice si algo es sólido, líquido o gas.',
      def: 'Gráfica de presión contra temperatura que dice qué estado de una sustancia es el estable en cada punto.',
      ejemplos: ['El del agua.', 'El del CO₂.', 'Cada sustancia tiene el suyo.'], ver: ['punto triple', 'punto crítico'] },
    { termino: 'punto triple', formas: ['punto triple'], simple: 'El único lugar del mapa donde caben los tres estados juntos.',
      def: 'La única presión y temperatura en que el sólido, el líquido y el gas de una sustancia conviven.',
      ejemplos: ['Agua: 0,01 °C y 0,006 atm.', 'CO₂: −56,6 °C y 5,1 atm.', 'Bajo su presión, el sólido sublima.'], ver: ['diagrama de fases'] },
    { termino: 'punto crítico', formas: ['punto crítico'], simple: 'Desde ahí, el líquido y el gas ya no se distinguen.',
      def: 'La presión y la temperatura desde las cuales el líquido y el gas ya no se diferencian.',
      ejemplos: ['Agua: 374 °C y 218 atm.', 'CO₂: 31 °C y 72,8 atm.', 'Es donde termina la curva de ebullición.'], ver: ['diagrama de fases'] },
  ];
  const GLOS_6 = [
    { termino: 'humedad relativa', simbolo: 'HR', medida: '%', formas: ['humedad relativa'], simple: 'Qué tan lleno de vapor de agua está el aire.',
      def: 'La presión del vapor de agua del aire comparada con la más alta posible a esa temperatura, en porcentaje.',
      ejemplos: ['50 %: la mitad de lo que cabe.', '100 %: el aire saturado.', 'Un día seco de la sierra: menos de 30 %.'], ver: ['punto de rocío'] },
    { termino: 'punto de rocío', formas: ['punto de rocío'], simple: 'La temperatura a la que el aire empieza a mojar todo.',
      def: 'La temperatura a la que el aire, al enfriarse, queda justo saturado de vapor de agua.',
      ejemplos: ['Aire con 12,7 mmHg de vapor: unos 15 °C.', 'Con más vapor, el punto de rocío es más alto.', 'Un vaso más frío que él se moja.'], ver: ['humedad relativa'] },
    { termino: 'gas húmedo', formas: ['gas húmedo', 'gases húmedos'], simple: 'Un gas que lleva vapor de agua mezclado.',
      def: 'Gas mezclado con vapor de agua: su presión es la del gas seco más la del vapor.',
      ejemplos: ['Oxígeno recogido en una probeta sobre agua.', 'El aire de un día de lluvia.', 'El aire que exhalas.'], ver: ['humedad relativa'] },
  ];

  // ---------- La unidad ----------
  const LETRAS_U = { P: 'presión, en mmHg o atm', T: 'temperatura, en °C', P_vapor: 'presión de vapor', P_externa: 'presión de afuera', P_sat: 'presión de vapor del agua a la temperatura del aire',
    P_total: 'presión total del gas recogido', P_seco: 'presión del gas seco', T_eb: 'temperatura de ebullición', h: 'subida del líquido en el tubo', r: 'radio del tubo',
    n: 'cantidad de gas, en mol', V: 'volumen', R: 'constante de los gases', A: 'una clase de átomo de una celda', B: 'otra clase de átomo de una celda' };
  const HISTORIA = {
    texto: 'Saber cuándo pueden convivir hielo, agua y vapor pide más que nombrar estados. En 1878, Josiah Willard Gibbs publicó un estudio sobre el equilibrio de sustancias con varias fases que ordenó esas observaciones con temperatura y presión. Un diagrama de fases actual resume esas condiciones de equilibrio. No es una película del calentamiento: dice qué fase es estable, no cuánto tarda en cambiar.',
    pregunta: '¿Qué tendrías que medir para saber si el agua está sólida, líquida o gaseosa?',
    fuente: { titulo: 'OpenStax, Chemistry 2e, §10.4', url: 'https://openstax.org/books/chemistry-2e/pages/10-4-phase-diagrams' },
  };
  const IDEAS_U = [estados, cristales, capilar, vapor, diagrama, humedad];
  const PROBAR = { GLP, AUTO, ALIENTO, P6, KAG, W1, U0, U100, PV25, HIELO_U, KV, CIUDAD, subida, ebu, pv, pv1, cuentaCelda, faseCO2 };
  return {
    unidad: 'quimica.liquidos-y-solidos',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/plantillas/liquidos-y-solidos/motor.js', '/plantillas/liquidos-practica/motor.js', '/nucleo/elementos.js',
      '/nucleo/kit/piezas/quim-particulas.js', '/nucleo/kit/piezas/quim-liquidos.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/quim-red-3d.js',
      '/nucleo/cristal3d.js', '/nucleo/kit/piezas/quim-cristal-3d.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/liquidos-y-solidos.js'],
    letras: LETRAS_U,
    historia: HISTORIA,
    glosario: [...GLOS_1, ...GLOS_2, ...GLOS_3, ...GLOS_4, ...GLOS_5, ...GLOS_6],
    laboratorio: LAB,
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS_U,
    _probar: PROBAR,
  };
});
