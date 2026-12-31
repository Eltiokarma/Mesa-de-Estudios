/* «Rosa, con el doble», fuera de la pizarra: las 32 frases que Tilo ya tiene grabadas, en el mismo mercado y con las mismas acciones.
   Lo que cambia es la comparación: la otra vez va al lado, en un carrito transparente. La pizarra se usa una sola vez (docs/formas-de-explicar.md). */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports; let G = root.GUION_PIZARRA; if (n && !G) { const w = global.window; global.window = {}; delete require.cache[require.resolve('../../app/pizarra/guion-tilo.js')]; require('../../app/pizarra/guion-tilo.js'); G = global.window.GUION_PIZARRA; global.window = w; } const api = fabrica(G.doble, n ? require('../../app/pizarra/kit.js') : root.KitPizarra, n ? require('./viaje.js') : root.Viaje, n ? require('./acciones.js') : root.AccionesMundo); if (n) module.exports = api; else root.LeccionDobleMundo = api; })(typeof self !== 'undefined' ? self : this, function (GUION, K, V, A) {
'use strict';
const D = { m: 40, F: 60, mu: .1, d: 4, f: 40, D: 0, P: 400 }, num = x => String(Math.round(x * 100) / 100).replace('.', ',').replace('-', '−'), { texto } = K, valor = v => ({ l: v, vel: v, ej: 20 * v * v });
/** Lo que se lee sobre el carrito de la vez pasada. */
const OTRA = { 1: '20 kg', 2: '3 m/s', 3: '30 J por metro' };

// ---------- Lo que se escribe, una sola vez ----------
const BX = 62, Q = 4.2, F1 = 38, F2 = 23, F3 = 8, fila = (n, y, tinta, de, orig) => ({ tipo: 'granos', n, q: Q - .6, tinta, vuela: orig, en: i => [BX + (de + i + .5) * Q, y + 2.6] });
const piezas = {
  l1: texto('Rosa puso', 8, F1, 'o', 6), b1: fila(24, F1, 'o', 0, [24, 74]), n1: texto('240 J', 168, F1 - .6, 'o', 7.4), l2: texto('el roce quitó', 8, F2, 'i', 6), b2: fila(16, F2, 'i', 8, [44, 61]), n2: texto('160 J', 168, F2 - .6, 'i', 7.4), l3: texto('trabajo neto', 8, F3, 'e', 6), b3: fila(8, F3, 'e', 0, [80, 84]), n3: texto('80 J', 168, F3 - .6, 'e', 7.4),
  m1: texto('40 kg ÷ 2 = 20', 116, 98, 't', 6.4), e1: texto('20 × [v:rapidez]', 116, 83, 't', 6.4), e2: texto('× [v:rapidez]', 128, 71, 't', 6.4), e3: texto('= [e:80 J]', 128, 58, 't', 7.6),
};
const PIZARRA = { w: 210, h: 120, piezas, marcos: { todo: [0, 0, 210, 120], izq: [6, 55, 106, 114] }, puntos: { dibujo: [56, 84] } };

// ---------- Cómo empieza ----------
const inicio = Object.assign({ mundo: V.quieta('mercado'), camara: V.quieta('par'), tilo: V.quieta('disco'), cara: 'calma', mira: 'alumno', senala: null, estampa: { mundo: 'mercado', toma: 'fichaC', marco: 'izq' }, w_dib: 0,
  x: 0, gira: 0, ent: -2.6, beto: 0, suelta: 0, sola: 0, agarra: 0, cubos: 1, piso: 1, g1: 0, g2: 0, g3: 0, g4: 0, q1: 0, q2: 0, q3: 0, q4: 0, z1: 0, z2: 0, z3: 0, z4: 0, liso15: 0, z15: 0, vv: 0, l: 1, F: 0, R: 0, P: 0, N: 0, dec: 0, rF: 0, rR: 0, rP: 0, rN: 0, rM: 0, rD: 0, rO: 0, rT: 0, cota: 0, c0: 0, c1: 4, r1: 0, r2: 0, r1q: 0, r2q: 0, r3q: 0, r4q: 0, rE: 0, rQ: 0, ej: 0, rK: 0, rV0: 0, rV: 0, vel: 2, r0: 0, tibio: 0, losa: 0, losa0: 0, rL: 0, rH: 0, rJ: 0, rG: 0, liso: 0, vit: 0, fan: 0, fx: 1.5, fm: 0, m0: 0, m1: 0, m2: 0, p1: 0, p2: 0, p3: 0, p4: 0, seg: 0 }, Object.fromEntries(Object.keys(piezas).map(k => ['w_' + k, 0])));
const { pon, ya, escribe, mira, senala, suelta, calla, cero, entra, vuelve, mudas } = A(piezas, inicio, 'mercado'), cam = (camara, en = 0, dura = 1.3) => ({ en, camara, dura });

// ---------- Las acciones ----------
/** Un metro más, con todo lo que pasa en él: 6 cubos entran, 4 se quedan en el piso y 2 siguen. */
const metro = (k, en, lleva) => [pon({ x: k }, en, .85, { mas: .05 }), pon({ ['g' + k]: 1 }, en, .5, { mas: .2, lineal: 1 }), pon({ ['q' + k]: 1 }, en, .55, { mas: .6 }), pon({ [`r${k}q`]: 1 }, en, .3, { mas: .9 }), pon({ rE: 0 }, en, .2), ya({ ej: 20 * k }, lleva), pon({ ['z' + k]: 1 }, lleva, .4), pon({ rE: 1 }, lleva, .3), pon({ [`r${k}q`]: 0 }, lleva, .3, { mas: .9 })];
/** De la respuesta de cada uno al mismo hecho: la décima parte de 400. */
const roza = (cuatro, doble, fin) => [mira('alumno'), pon({ N: 1 }, 0, .5), senala('fN', cuatro), pon({ dec: 1, rP: 0 }, cuatro, .6), pon({ rD: 1, rR: 0 }, cuatro, .4, { mas: .5 }), pon({ R: 1 }, doble, .6), senala('fR', doble), suelta(fin)];
const HACE = {
  g1: [mira('carro'), pon({ ent: 0 }, 0, 2.6, { curva: z => 1 - (1 - z) * (1 - z) }), pon({ rM: 1 }, 'cuarenta', .4), senala('sacos', 'cuarenta'), pon({ fan: 1 }, 'kilogramos', .6), ya({ rT: 0 }), pon({ rT: 1 }, 'doble', .1), suelta()],
  g2: [calla(0), pon({ fan: 0 }, 0, .4), cam('tres'), senala('rosa', 'empuja'), pon({ F: 1 }, 'fuerte', .6), pon({ rF: 1 }, 'sesenta', .4), pon({ cota: 1, rF: 0 }, 'lejos', .8), senala('adelante', 'lejos'), suelta()],
  g3: [calla(0), pon({ cota: 0, F: 0 }, 0, .3), ya({ fx: .2 }), pon({ fan: 1 }, 0, .4), ya({ rT: 2 }, 'solto'), pon({ fx: 3.4 }, 'solto', 1.7, { curva: z => z * z }), mira('adelante', 'solto'), pon({ rV0: 1 }, 'ahora', .4), senala('carro', 'ahora'), suelta('fin', 'abre')],
  gmas: [mira('alumno', 0, 'asiente'), senala('rosa', 'fuerza'), senala('piso', 'rozamiento'), suelta()], gigual: [mira('alumno')], glento: [mira('alumno', 0, 'abre')], gns: [mira('alumno', 0, 'asiente')],
  h1: [calla(0), pon({ fan: 0 }, 0, .4), cam('fuerzas'), pon({ rM: 1 }, 'doble', .4), senala('sacos', 'masa'), pon({ P: .5, rM: 0 }, 'aprieta', .5), pon({ P: 1 }, 'doble#2', .6), senala('fP', 'piso'), ya({ rP: 2 }, 'cuatrocientos'), senala('ruedas', 'ruedas'), senala('piso', 'piso#2'), pon({ rO: 1 }, 'coeficiente', .4), suelta()],
  h2: [pon({ rO: 0 }, 0, .3), pon({ R: .5, rR: 1 }, 'frena', .5), senala('fR', 'frena'), suelta('fin', 'espera')],
  h40: roza('decima', 'roza', 'fin'), h20: roza('aprieta', 'roza', 'fin'), h4: roza('cuatrocientos', 'son', 'fin'), hns: roza('decima', 'cuarenta', 'fin'),
  i1: [calla(0, { P: 0, N: 0, dec: 0, F: 1 }), cam('sigue', 0, 1), pon({ x: 1 }, 'un', 1, { mas: .1 }), mira('carro', 'un'), pon({ g1: 1 }, 'da', .8, { lineal: 1 }), senala('cubos', 'da'), pon({ q1: 1 }, 'quita', .7), pon({ r1q: 1 }, 'cuarenta', .4), senala('sueltosN', 'quita'), ya({ ej: 20 }, 'quedan'), pon({ z1: 1, rE: 1 }, 'quedan', .45), senala('cubos', 'quedan'), suelta()],
  i2: [pon({ r1q: 0 }, 0, .3), cam('par', 0, 1.1), ya({ fx: 2.6, fm: 1 }), pon({ fan: 1 }, 'otra', .5), ya({ rT: 3 }, 'quedaban'), senala('otra', 'quedaban'), senala('rosa', 'empuja'), senala('cubos', 'queda'), suelta()],
  i3: [calla(0), pon({ fan: 0 }, 0, .4), ya({ fm: 0 }, .45), cam('tres'), pon({ cota: 1 }, 'cuatro', .7), senala('adelante', 'cuatro'), suelta('cuanta', 'espera')],
  i80: [mira('alumno', 0, 'asiente'), mira('carro', 'miralo')], i240: [mira('alumno'), senala('rosa', 'pone'), senala('piso', 'rozamiento'), suelta()], i160: [mira('alumno'), senala('piso', 'rozamiento'), suelta()], ins: [mira('alumno', 0, 'asiente')],
  i4: [pon({ cota: 0 }, 0, .3), cam('sigue', 0, .9), mira('cubos'), ...metro(2, 'dos', 'cuarenta'), ...metro(3, 'tres', 'sesenta'), ...metro(4, 'cuatro', 'ochenta'), pon({ suelta: 1, F: 0, R: 0 }, 'suelta', .4), { en: 'ochenta', senala: 'cubos', mira: 'cubos' }, suelta()],
  i5: [calla(0), ...vuelve('fichaC', 'izq', 0, 1.1), escribe('l1', .75, .4), escribe('b1', undefined, .6), escribe('n1', undefined, .3), escribe('l2', 'rozamiento', 'llevo'), escribe('b2', 'ciento', .6), escribe('n2', undefined, .35), escribe('l3', 'trabajo', 'neto'), escribe('b3', 'es', .4), escribe('n3', 'ochenta', .5), suelta()],
  j1: [mira('alumno'), escribe('m1', 'mitad', 'veinte'), escribe('e1', 'por', 'rapidez#2'), escribe('e2', 'otra', 'rapidez#3'), escribe('e3', 'dar', 'ochenta'), suelta()],
  '~entra': [ya(Object.assign({}, { vv: 1, x: 1.6, suelta: 1, sola: 1 }, valor(1)), .01), ...entra('corre', 'izq', 0, 1.4)], j2: [mira('alumno', 0, 'abre'), pon({ rV: 1, rE: 1 }, 0, .4)],
  jt1: [mira('cubos')], jt3: [mira('cubos')], jt4: [mira('cubos')], jt5: [mira('cubos')], j3: [mira('alumno', 0, 'celebra'), senala('cubos', 'ochenta'), pon({ rK: 1, rE: 0 }, 'ochenta', .3), senala('carro', 'sale'), suelta()],
  '~sale': [calla(0), cam('carrera', 0, 1.1), pon({ cubos: 0 }, 0, .2), ya({ vv: 0, suelta: 0, fm: 0 }, .25), pon({ x: 0, sola: 0, fx: 0, fan: 1 }, .3, .6), mira('carro', .4), pon({ F: 1 }, .9, .2), pon({ x: 4 }, 1.2, 4, { curva: z => z * z }), pon({ fx: 7 }, 1.2, 4, { curva: z => { const t = 4 * z; return (t < 2 ? .75 * t * t : 3 + 3 * (t - 2) - .5 * (t - 2) * (t - 2)) / 7; } }), ya({ rT: 2 }, 3.2), pon({ F: 0, suelta: 1 }, 5.2, .3), ya({ vel: 2 }, 5.2), pon({ rV: 1 }, 5.2, .3)],
  j4: [mira('alumno', 0, 'abre'), senala('rosa', 'fuerte'), senala('carro', 'carrito'), suelta()],
  j5: [calla(0), pon({ fan: 0 }, 0, .4), cam('fuerzas', 0, 1.1), pon({ rM: 1 }, 'doble', .4), senala('sacos', 'masa'), pon({ P: 1, rM: 0 }, 'pesa', .5), senala('fP', 'pesa'), pon({ N: 1 }, 'aprieta', .5), pon({ rP: 1 }, 'aprieta', .3), pon({ R: 1 }, 'rozamiento', .5), ya({ rR: 2 }, 'quita'), senala('fR', 'rozamiento'), suelta()],
  j6: [mira('alumno'), pon({ N: 0, P: 0 }, 0, .4), ya({ rP: 0 }), pon({ F: 1, rF: 1 }, 'mirar', .4), senala('rosa', 'empujon'), pon({ rM: 1 }, 'cuanta', .4), senala('sacos', 'cuanta'), senala('fR', 'cuanto'), suelta('fin', 'celebra')],
};
const FORMA = { P: ['i5', 'j1'], A: ['j2', 'jt1', 'jt3', 'jt4', 'jt5', 'j3'], Q: ['gmas', 'gigual', 'glento', 'gns', 'h2', 'h40', 'h20', 'h4', 'hns', 'i3', 'i80', 'i240', 'i160', 'ins'], M: ['g1', 'g2', 'g3', 'h1', 'i1', 'i2', 'i4', 'j4', 'j5', 'j6'] };
const frases = Object.assign(Object.fromEntries(GUION.map(f => [f.id, f])), mudas({ '~entra': [1.5, 3], '~sale': [5.8, 4, 'Los dos salen a la vez: el transparente es el de la otra vez.'] })), CARA = { calma: 'E0', explica: 'E1', curioso: 'E2', piensa: 'E4', alegria: 'E7', complice: 'E3', sorpresa: 'E6', escucha: 'E3', duda: 'E5' };
const PASOS = [
  { d: ['g1', 'g2', 'g3'] }, { id: 'g', preg: 'Antes salió a 3 m/s. ¿Y ahora?', ok: 'lento', apuesta: 1, ops: [['mas', 'Más rápido'], ['lento', 'Más lento'], ['igual', 'Igual'], ['ns', 'No sé']], va: { mas: 'gmas', lento: 'glento', igual: 'gigual', ns: 'gns' } },
  { d: ['h1', 'h2'] }, { id: 'h', preg: '¿Con cuánto frena ahora el rozamiento?', ok: '40', ops: [['20', '20 N'], ['40', '40 N'], ['4', '4 N'], ['ns', 'No sé']], va: { 20: 'h20', 40: 'h40', 4: 'h4', ns: 'hns' } },
  { d: ['i1', 'i2', 'i3'] }, { id: 'i', preg: '¿Con cuánta energía lo suelta?', ok: '80', ops: [['240', '240 J'], ['160', '160 J'], ['80', '80 J'], ['ns', 'No sé']], va: { 240: 'i240', 160: 'i160', 80: 'i80', ns: 'ins' } },
  { d: ['i4', 'i5'] }, { btn: 'Ahora, la rapidez' }, { d: ['j1', '~entra', 'j2'] },
  { busca: 2, id: 'v', preg: '¿Con qué rapidez lleva 80 J?', van: [1, 2, 3, 4, 5], dice: { 1: 'jt1', 2: 'j3', 3: 'jt3', 4: 'jt4', 5: 'jt5' }, unidad: 'm/s' }, { d: ['~sale', 'j4', 'j5', 'j6'] },
  { propio: 'por', preg: 'Explícaselo a alguien con tus palabras: si Rosa empujó más fuerte y más lejos, ¿por qué el carrito salió más lento?', luego: 'Tilo lo diría así: «Le dio 240 J, más que antes. Pero con 40 kg aprieta el doble, y el rozamiento le quitó 160. Le quedaron 80 J para mover el doble de masa: por eso salió a 2 m/s y no a 3».' },
];
const INICIA = ['g1', 'h1', 'i1', 'j1', '~sale'];
const CASA = { titulo: 'Pruébalo en tu mesa', pasos: ['Pon una caja vacía en la mesa, empújala un palmo y suéltala. Mira hasta dónde llega sola.', 'Llénala de libros. Antes de empujar, apuesta: ¿qué tendrás que cambiar para que llegue igual de lejos?', 'Pruébalo. ¿Empujaste más fuerte, más lejos o las dos cosas?'] };
const DESCUBRISTE = { titulo: 'Lo que descubriste', lineas: [['El rozamiento', 'aprieta con 400 N, el doble: frena con 40 N, el doble'], ['Rosa le dio', '60 N × 4 m = 240 J'], ['El rozamiento le quitó', '40 N × 4 m = 160 J'], ['Se quedó con', '240 − 160 = 80 J: 20 J por metro. La otra vez eran 30'], ['Su rapidez', '80 = 20 × v × v, así que v = 2 m/s. La otra vez fueron 3']], vale: 'Vale con el piso plano, el empujón horizontal y g = 10 m/s².' };
async function mundos(T3, op, root) { const L = api; return { mercado: root.MundoMercado.abrir(T3, L, root.Gente3D), salon: await root.MundoPizarra.abrir(T3, L, op) }; }
const api = { id: 'doble', unidad: 'fisica.trabajo-y-energia', titulo: 'Rosa, con el doble', tema: 'Trabajo y energía', quien: 'tilo', partes: ['La situación', 'El rozamiento', 'Metro a metro', 'La rapidez', '¿Por qué salió más lento?'], enunciado: 'En el mismo piso, el carrito de Rosa tiene ahora <b>40 kg</b>. Ella lo empuja desde el reposo con <b>60 N</b> horizontales a lo largo de <b>4 m</b>. El coeficiente de rozamiento sigue en <b>0,1</b>. ¿Con qué rapidez lo suelta? <span class="chico">(g = 10 m/s²)</span>', frases, HACE, FORMA, CARA, PASOS, INICIA, CASA, DESCUBRISTE, PIZARRA, OTRA, inicio, D, num, valor, mundos, conVoz: 1, respaldo: 'doble' };
return api;
});
