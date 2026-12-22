/*
 * Escenas 3D del ángulo trigonométrico (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «El giro que
 * sube» (trigonometria.angulo-trigonometrico) en lo que dibuja la pieza «trig-giro-3d» y en lo que miden su lectura y sus
 * retos (regla 1: la figura, la lectura y los retos usan el mismo número). Sin DOM: en el navegador es window.Giro3D.
 *
 *   escena({ caso, g, t, mira }) → { datos, g, radianes, fraccion: [num, den], vueltas, direccion, sube, hora, abierto }
 *     caso  'escalera'  una persona en una escalera de caracol: 12 peldaños de 18 cm por vuelta, sube 2,16 m por vuelta
 *           'tornillo'  un tornillo de madera de rosca común y paso 4 mm: antihorario sale, horario entra
 *           'danza'     una danzante que gira en su sitio: no sube; la cinta se levanta para contar las vueltas
 *           'cano'      la manija de un caño que empieza abierto 2 vueltas: antihorario abre, horario cierra
 *           'reloj'     el minutero de un reloj de pared que empieza a las 10:00: avanzar es girar en sentido horario
 *     g     θ en grados, con su signo (antihorario, positivo, visto desde arriba; en el reloj, visto de frente)
 *     t     avance de la animación, de 0 a 1: gira parejo hasta T_GIRO y después descansa en el final
 *     mira  'libre' | 'eje' (por el eje de giro) | 'lado' (de costado): solo la vista de partida, no la figura
 *
 * Marco propio de cada caso, en sus unidades (m, mm o cm): el eje de giro es y; un punto a distancia r, ángulo a y altura h
 * está en (r cos a, h, −r sen a), así que un giro antihorario visto desde arriba es positivo. En el reloj ese marco se
 * acuesta: el eje mira al alumno. punto() da el lugar en la escena ya acostado y en unidades de la escena.
 * cinta: { r, h0, paso, real }. real: la altura es del objeto (escalera, tornillo) y lleva signo; si no, la cinta se
 * aparta |θ| · paso / 360 solo para que no se encime.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Giro3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const T_GIRO = 0.7, HORA0 = 10 * 60, ABIERTO0 = 2;
  const CASO = {
    escalera: { cinta: { r: 1.55, h0: 0.03, paso: 2.16, real: true }, unidad: 'm', escala: 0.62, inicio: 0, distancia: 7.9 },
    tornillo: { cinta: { r: 27, h0: 13, paso: 4, real: true }, unidad: 'mm', escala: 0.072, inicio: 0, distancia: 9 },
    danza: { cinta: { r: 1.15, h0: 0.04, paso: 0.42, real: false }, unidad: 'm', escala: 1.45, inicio: 0, distancia: 8.4 },
    cano: { cinta: { r: 6, h0: 4, paso: 1.7, real: false }, unidad: 'cm', escala: 0.27, inicio: 0, distancia: 8.4 },
    reloj: { cinta: { r: 16.5, h0: 1, paso: 6, real: false }, unidad: 'cm', escala: 0.115, inicio: 90, distancia: 8.4 },
  };
  const CASOS = Object.keys(CASO);
  const rad = g => g * Math.PI / 180;
  const mod = (a, b) => ((a % b) + b) % b;
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const f = (x, d = 2) => { const r = Math.round(x * 10 ** d) / 10 ** d; return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ','); };
  const horaTexto = m => { const x = mod(Math.round(m), 720); return `${Math.floor(x / 60) || 12}:${String(x % 60).padStart(2, '0')}`; };
  // Dirección del lado final, en grados de 0 a 360 desde el lado inicial: 30° y 390° dan 30.
  const direccion = g => mod(g, 360);
  // Radianes como múltiplo de π, en fracción reducida: 390° → [13, 6].
  const fraccion = g => { if (!g) return [0, 1]; const m = mcd(g, 180); return [g / m, 180 / m]; };
  const avance = t => { const x = Math.min(1, Math.max(0, (t === undefined ? 1 : t) / T_GIRO)); return x > 1 - 1e-9 ? 1 : x; };
  // Altura de la cinta y del objeto sobre el nivel de partida, cuando ya giró a grados.
  const alturaCinta = (caso, a) => { const c = CASO[caso].cinta; return c.paso * (c.real ? a : Math.abs(a)) / 360; };
  const alturaObjeto = (caso, a) => (CASO[caso].cinta.real ? alturaCinta(caso, a) : 0);
  // Marco propio → escena.
  function punto(d, r, a, h) {
    const w = rad(a + d.inicio), x = r * Math.cos(w), y = h, z = -r * Math.sin(w), k = d.escala;
    const p = d.caso === 'reloj' ? [x, -z, y] : [x, y, z];
    return p.map((v, i) => (v - d.centro[i]) * k);
  }
  const VISTAS = {
    libre: { escalera: [-24, 20], tornillo: [-24, 24], danza: [-22, 24], cano: [-26, 26], reloj: [-38, 14] },
    eje: { reloj: [0, 0] }, lado: { reloj: [-78, 8], cano: [-12, 4] },
  };
  const vistaDe = (caso, mira) => { const v = (VISTAS[mira] || {})[caso] || (mira === 'eje' ? [0, 90] : [-12, 6]); return { giro: v[0], inclinacion: v[1] }; };
  function centro(caso, g) {
    if (caso === 'escalera') return [0, alturaCinta(caso, g) / 2 + 0.55, 0];
    return { tornillo: [0, -3, 0], danza: [0, 0.75, 0], cano: [0, 0.5, 0], reloj: [0, 0, 2] }[caso];
  }
  const NOMBRE = { escalera: 'Una persona en una escalera de caracol', tornillo: 'Un tornillo en un bloque de madera, con una llave', danza: 'Una danzante que gira en su sitio',
    cano: 'La manija de un caño', reloj: 'El minutero de un reloj de pared que empezó a las 10:00' };

  function escena(v) {
    const caso = CASO[v.caso] ? v.caso : 'escalera', c = CASO[caso], g = Math.round(v.g || 0), mira = v.mira || 'libre';
    const p = avance(v.t), ga = g * p, sube = alturaObjeto(caso, g);
    const hora = horaTexto(HORA0 - g / 6), abierto = ABIERTO0 + g / 360;
    const u = c.unidad;
    // Si la cuenta no sale exacta con dos decimales, lo dice («unos 4,33 mm»).
    const unos = (x, pal) => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? '' : `${pal} `) + f(x);
    const final = {
      escalera: g ? `${g > 0 ? 'sube' : 'baja'} ${f(Math.abs(sube))} ${u}` : 'no sube ni baja',
      tornillo: g ? `${g > 0 ? 'sale' : 'entra'} ${unos(Math.abs(sube), 'unos')} ${u}` : 'ni entra ni sale',
      danza: `termina como ${f(direccion(g))}°`,
      cano: abierto ? `abierto ${unos(abierto, 'unas')} ${abierto === 1 ? 'vuelta' : 'vueltas'}` : 'cerrado', reloj: `marca las ${hora}`,
    }[caso];
    const [num, den] = fraccion(g);
    const datos = {
      escena: 'giro', caso, g, ga, p, mira, inicio: c.inicio, escala: c.escala, distancia: c.distancia, centro: centro(caso, g), vista: vistaDe(caso, mira),
      cinta: c.cinta, alto: alturaCinta(caso, ga), altoObjeto: alturaObjeto(caso, ga), altoFinal: alturaCinta(caso, g),
      abierto: ABIERTO0 + ga / 360, horario: ga / 12,
      rotulo: `θ = ${f(ga, 0)}°`, rotuloSube: c.cinta.real && g ? `${f(Math.abs(alturaObjeto(caso, ga)), caso === 'escalera' ? 2 : 1)} ${u}` : '',
      alt: `${NOMBRE[caso]}: gira ${f(g, 0)}° ${g > 0 ? 'en sentido antihorario' : g < 0 ? 'en sentido horario' : ''} y ${{ cano: 'queda ', reloj: '' }[caso] || ''}${final}. Una cinta en espiral cuenta las vueltas.`.replace('  ', ' '),
    };
    return { datos, caso, g, radianes: rad(g), fraccion: [num, den], vueltas: g / 360, direccion: direccion(g), sube, hora, abierto, final };
  }
  // Puntos de la cinta (en la escena), de 0 a `hasta` grados.
  function cinta(d, hasta, n) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = hasta * i / n; out.push(punto(d, d.cinta.r, a, d.cinta.h0 + alturaCinta(d.caso, a))); }
    return out;
  }
  return { escena, punto, cinta, alturaCinta, alturaObjeto, direccion, fraccion, horaTexto, avance, CASO, CASOS, T_GIRO, ABIERTO0 };
});
