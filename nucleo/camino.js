/*
 * «Ver el camino»: práctica repetida de las decisiones que van antes de la cuenta (docs/ver-el-camino.md).
 * En geometría: qué trazo, qué figura aparece, qué teorema toca. En trigonometría y álgebra: qué trozo reconozco y a
 * qué equivale. Aquí vive todo lo que no toca la pantalla: el formato de las familias, el dibujo de las figuras (SVG en
 * texto), qué casos tocan en una sesión y el validador que comprueba cada caso. La pantalla es app/camino.js.
 * Funciona en el navegador (window.Camino) y en Node (require).
 *
 * Archivo de una unidad (contenido/camino/<curso>/<unidad>.js): { unidad, familias: [familia…] }
 *   familia = { id, nombre, senal, regla?, generar(rng) → caso, aEscala?: false (con razon), dificil?: true }
 *     senal   qué se ve en el dibujo o la expresión que avisa que toca esta idea (una oración)
 *     regla   partes de nucleo/ecuacion.js con la igualdad que se usa
 *   caso = { pide, figura | expresion, pasos: [paso…], cierre: { texto, ec? }, clave, comprobar?() , vale?, valores? }
 *     pide      lo que pide el problema: «Halla x.»
 *     figura    { puntos: { A: [x, y] }, dibujo: [elemento…], gira?: false, refleja?: false }  (y hacia arriba)
 *     expresion partes de Ecuacion; un trozo tocable va en { marca: 'a', partes: […] }
 *     paso      { pregunta, opciones: [{ texto | ec, dibuja?, marca?, vale?, bien?: true, porque }], queda?: { dibuja?, ec?, pide? } }
 *               dibuja: elementos que la opción muestra en la figura al tocarla · marca: trozo que resalta
 *               queda: lo que se añade a la figura, o la expresión nueva, cuando el paso está resuelto
 *               porque: por qué esa opción no lleva a la respuesta (obligatorio en las que no van)
 *     clave     texto que identifica la forma y los números del caso (para no repetirlo)
 *     comprobar () → true si la cuenta del cierre es correcta por un camino independiente
 *     vale      función(…valores) con el número que vale la expresión; queda.vale y opcion.vale se comparan con ella
 *     valores   () → lista de listas de argumentos para vale; letras: ['a', 'b'], a qué letra va cada uno (si hay más de una)
 *               El validador lee la expresión escrita y la evalúa: tiene que dar lo mismo que vale.
 *
 * Elementos del dibujo (los puntos se nombran por su letra):
 *   { seg: ['A','B'], largo?: '7', raya?: 1|2|3 (marcas de igualdad), punteado?, sinPuntos? }   { recta: ['A','B'] } se prolonga
 *   { circ: ['O', r] }   { arco: ['O','A','B'] } de A a B en sentido antihorario   { poli: ['A','B','C'] } relleno
 *   { ang: ['A','B','C'], t?: '60°', raya?: 1|2 } ángulo con vértice B, el menor de los dos   { recto: ['A','B','C'] }
 *   { punto: 'A', t?: 'A' }  (t: '' lo deja sin letra)   { texto: 'r', en: 'P' }   { paralela: ['A','B'] } flecha de paralelismo
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('./azar.js') : root.Azar, nodo ? require('./ecuacion.js') : root.Ecuacion);
  if (nodo) module.exports = api; else root.Camino = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, Ecuacion) {
  'use strict';
  const ANCHO = 340, ALTO = 270, MARGEN = 34;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const n1 = x => Math.round(x * 10) / 10;

  // ---------- Puntos ----------
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1]], suma = (a, b) => [a[0] + b[0], a[1] + b[1]], por = (a, k) => [a[0] * k, a[1] * k];
  const norma = a => Math.hypot(a[0], a[1]), dist = (a, b) => norma(resta(a, b)), uni = a => { const l = norma(a) || 1; return [a[0] / l, a[1] / l]; };
  const cruz = (a, b) => a[0] * b[1] - a[1] * b[0], punto = (a, b) => a[0] * b[0] + a[1] * b[1];
  const angulo = (A, B, C) => { const u = resta(A, B), v = resta(C, B); return Math.atan2(Math.abs(cruz(u, v)), punto(u, v)) * 180 / Math.PI; };
  // Construcciones que se repiten en las familias.
  const G = {
    dist, angulo, suma, resta, por,
    polar: (O, r, g) => [O[0] + r * Math.cos(g * Math.PI / 180), O[1] + r * Math.sin(g * Math.PI / 180)],
    entre: (A, B, t = 0.5) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t],
    pie: (P, A, B) => { const d = resta(B, A), t = punto(resta(P, A), d) / punto(d, d); return suma(A, por(d, t)); },
    corte: (A, B, C, D) => { const r = resta(B, A), s = resta(D, C), k = cruz(r, s); if (Math.abs(k) < 1e-9) throw new Error('rectas paralelas'); return suma(A, por(r, cruz(resta(C, A), s) / k)); },
    giro: (P, O, g) => { const a = g * Math.PI / 180, d = resta(P, O); return [O[0] + d[0] * Math.cos(a) - d[1] * Math.sin(a), O[1] + d[0] * Math.sin(a) + d[1] * Math.cos(a)]; },
    // Triángulo con lados a (BC), b (CA), c (AB): A arriba, B y C en la horizontal.
    triangulo: (a, b, c) => { const x = (a * a + c * c - b * b) / (2 * a); return { A: [x, Math.sqrt(c * c - x * x)], B: [0, 0], C: [a, 0] }; },
    incentro: (A, B, C) => { const a = dist(B, C), b = dist(C, A), c = dist(A, B), p = a + b + c; return [(a * A[0] + b * B[0] + c * C[0]) / p, (a * A[1] + b * B[1] + c * C[1]) / p]; },
    circuncentro: (A, B, C) => { const m = G.entre(A, B), k = G.entre(B, C), p = resta(B, A), q = resta(C, B); return G.corte(m, suma(m, [-p[1], p[0]]), k, suma(k, [-q[1], q[0]])); },
  };

  // ---------- Figura ----------
  const nombresDe = e => (e.seg || e.recta || e.poli || e.ang || e.recto || e.arco || e.paralela || (e.circ && [e.circ[0]]) || (e.punto && [e.punto]) || (e.en && [e.en]) || []);
  /*
   * Coloca la figura en el lienzo: un giro y, a veces, un reflejo al azar (para que se reconozca la forma y no la
   * posición), y la escala que la hace caber. extra: los elementos de las opciones, que también tienen que caber.
   */
  function encuadre(figura, rng, extra = []) {
    const ps = figura.puntos, gira = figura.gira === false ? 0 : Array.isArray(figura.gira) ? rng.elegir(figura.gira) : rng.elegir([0, 0, 90, 180, 270, 20, -20, 35, -35, 160]);
    const espejo = figura.refleja === false ? 1 : rng.moneda() ? 1 : -1;
    const a = gira * Math.PI / 180, T = p => { const x = p[0] * espejo, y = p[1]; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const caja = (p, r = 0) => { x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); y1 = Math.max(y1, p[1] + r); };
    for (const e of [...figura.dibujo, ...extra]) {
      for (const n of nombresDe(e)) if (!ps[n]) throw new Error(`el punto ${n} no está en puntos`);
      if (e.circ) caja(T(ps[e.circ[0]]), e.circ[1]); else for (const n of nombresDe(e)) caja(T(ps[n]));
      if (e.arco) { const O = ps[e.arco[0]], r = dist(O, ps[e.arco[1]]); for (const g of barrido(O, ps[e.arco[1]], ps[e.arco[2]])) caja(T(G.polar(O, r, g))); }
    }
    const k = Math.min((ANCHO - 2 * MARGEN) / Math.max(1e-6, x1 - x0), (ALTO - 2 * MARGEN) / Math.max(1e-6, y1 - y0));
    const dx = ANCHO / 2 - k * (x0 + x1) / 2, dy = ALTO / 2 + k * (y0 + y1) / 2;
    return { k, espejo, P: p => { const q = T(p); return [dx + k * q[0], dy - k * q[1]]; } };
  }
  // Grados de A a B alrededor de O, en sentido antihorario.
  function barrido(O, A, B) {
    const g = p => Math.atan2(p[1] - O[1], p[0] - O[0]) * 180 / Math.PI; let a = g(A), b = g(B); if (b <= a) b += 360;
    const l = []; for (let x = a; x < b; x += 5) l.push(x); l.push(b); return l;
  }
  const ANCHO_LETRA = 8.4;
  const cajaTexto = (c, t) => { const w = Math.max(10, [...String(t)].length * ANCHO_LETRA) / 2 + 2; return [c[0] - w, c[1] - 10, c[0] + w, c[1] + 10]; };
  const cruzan = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  // Largo del tramo pq que cae dentro de la caja (muestreo: basta para comparar posiciones).
  const pisa = (c, p, q) => { let n = 0; for (let i = 0; i <= 40; i++) { const x = p[0] + (q[0] - p[0]) * i / 40, y = p[1] + (q[1] - p[1]) * i / 40; if (x > c[0] && x < c[2] && y > c[1] && y < c[3]) n++; } return n; };

  /*
   * capas: [{ clase, dibujo }] de abajo arriba; la primera suele ser la figura del enunciado.
   * Devuelve { svg, choques } (choques: rótulos que quedaron encima de otro o fuera; lo mira el validador).
   */
  function dibujar(figura, enc, capas, alt) {
    const ps = figura.puntos, P = n => enc.P(ps[n]), fondo = [], lineas = [], arriba = [], tramos = [], rotulos = [], conLetra = new Map();
    const linea = (a, b, clase, extra = '') => { lineas.push(`<path class="${clase}" d="M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}"${extra}/>`); tramos.push([a, b]); };
    for (const { clase, dibujo } of capas) for (const e of dibujo) {
      const c = `cm-l ${clase}${e.punteado ? ' pt' : ''}`;
      if (e.seg || e.recta) {
        const [a, b] = (e.seg || e.recta).map(P), u = uni(resta(b, a)), v = [-u[1], u[0]], m = G.entre(a, b);
        if (e.recta) linea(suma(a, por(u, -18)), suma(b, por(u, 18)), c); else linea(a, b, c);
        for (let i = 0; i < (e.raya || 0); i++) { const s = suma(m, por(u, (i - (e.raya - 1) / 2) * 5)); lineas.push(`<path class="cm-raya ${clase}" d="M${n1(s[0] - v[0] * 6)} ${n1(s[1] - v[1] * 6)}L${n1(s[0] + v[0] * 6)} ${n1(s[1] + v[1] * 6)}"/>`); }
        if (e.largo) { const w = 11 + Math.abs(v[0]) * ([...String(e.largo)].length * ANCHO_LETRA) / 2;
          rotulos.push({ t: e.largo, clase: `cm-num ${clase}`, orden: 1, sitios: [0.5, 0.4, 0.6, 0.3, 0.7].flatMap(f => { const q = G.entre(a, b, f); return [suma(q, por(v, w)), suma(q, por(v, -w))]; }) }); }
        if (!e.sinPuntos) for (const n of e.seg || e.recta) if (!conLetra.has(n)) conLetra.set(n, { t: n, clase });
      } else if (e.paralela) {
        const [a, b] = e.paralela.map(P), u = uni(resta(b, a)), v = [-u[1], u[0]], m = G.entre(a, b, 0.42), q = suma(m, por(u, -7));
        lineas.push(`<path class="cm-raya ${clase}" d="M${n1(q[0] + v[0] * 6)} ${n1(q[1] + v[1] * 6)}L${n1(m[0])} ${n1(m[1])}L${n1(q[0] - v[0] * 6)} ${n1(q[1] - v[1] * 6)}"/>`);
      } else if (e.circ) {
        const o = P(e.circ[0]), r = e.circ[1] * enc.k; lineas.push(`<circle class="${c}" cx="${n1(o[0])}" cy="${n1(o[1])}" r="${n1(r)}"/>`);
        for (let g = 0; g < 360; g += 10) tramos.push([G.polar(o, r, g), G.polar(o, r, g + 10)]);
      } else if (e.arco) {
        const O = ps[e.arco[0]], r = dist(O, ps[e.arco[1]]), l = barrido(O, ps[e.arco[1]], ps[e.arco[2]]).map(g => enc.P(G.polar(O, r, g)));
        lineas.push(`<path class="${c}" d="M${l.map(p => `${n1(p[0])} ${n1(p[1])}`).join('L')}"/>`); l.slice(1).forEach((p, i) => tramos.push([l[i], p]));
      } else if (e.poli) fondo.push(`<path class="cm-area ${clase}" d="M${e.poli.map(n => P(n).map(n1).join(' ')).join('L')}Z"/>`);
      else if (e.recto) {
        const [a, b, d] = e.recto.map(P), u = por(uni(resta(a, b)), 11), v = por(uni(resta(d, b)), 11), x = suma(b, u), y = suma(x, v), z = suma(b, v);
        lineas.push(`<path class="cm-raya ${clase}" d="M${n1(x[0])} ${n1(x[1])}L${n1(y[0])} ${n1(y[1])}L${n1(z[0])} ${n1(z[1])}"/>`); tramos.push([x, y], [y, z]);
      } else if (e.ang) {
        const [a, b, d] = e.ang.map(P), u = uni(resta(a, b)), v = uni(resta(d, b)), g = angulo(a, b, d), corto = Math.min(dist(a, b), dist(d, b));
        const bis = g > 179 ? [-u[1], u[0]] : uni(suma(u, v)), giro = cruz(u, v) > 0 ? 1 : 0;
        const r0 = Math.min(g < 35 ? 30 : 20, corto * 0.55);
        for (let i = 0; i < (e.raya || 1); i++) { const r = r0 + i * 4, x = suma(b, por(u, r)), y = suma(b, por(v, r)); lineas.push(`<path class="cm-raya ${clase}" d="M${n1(x[0])} ${n1(x[1])}A${n1(r)} ${n1(r)} 0 0 ${giro} ${n1(y[0])} ${n1(y[1])}"/>`); }
        if (e.t) { const medio = [...String(e.t)].length * ANCHO_LETRA / 2 + 4, base = Math.max(r0 + 14, Math.min(70, medio * 0.75 / Math.max(0.18, Math.sin(g * Math.PI / 360))));
          rotulos.push({ t: e.t, clase: `cm-num ${clase}`, orden: 0, sitios: [0, 7, 14, 22, 32, -6].map(m => suma(b, por(bis, base + m))) }); }
      } else if (e.punto) conLetra.set(e.punto, { t: e.t === undefined ? e.punto : e.t, clase, bolita: true });
      else if (e.texto) { const q = P(e.en); rotulos.push({ t: e.texto, clase: `cm-num ${clase}`, orden: 1, sitios: [[0, 0], [0, -14], [0, 14], [16, 0], [-16, 0]].map(d => suma(q, d)) }); }
      else throw new Error(`elemento desconocido: ${JSON.stringify(e)}`);
    }
    for (const [n, { t, clase, bolita }] of conLetra) {
      const q = P(n); if (bolita || clase) arriba.push(`<circle class="cm-punto ${clase}" cx="${n1(q[0])}" cy="${n1(q[1])}" r="3"/>`);
      if (t) rotulos.push({ t, clase: `cm-letra ${clase}`, orden: 2, sitios: [15, 21].flatMap(r => Array.from({ length: 16 }, (_, i) => G.polar(q, r, i * 22.5))) });
    }
    // Rótulos: cada uno va al sitio que menos pisa trazos y otros rótulos; los que tienen menos libertad van primero.
    const puestas = [], numeros = [], choques = []; let texto = '';
    for (const r of rotulos.sort((a, b) => a.orden - b.orden)) {
      let mejor = null;
      r.sitios.forEach((s, i) => { const c = cajaTexto(s, r.t);
        const fuera = Math.max(0, 3 - c[0], c[2] - ANCHO + 3) + Math.max(0, 3 - c[1], c[3] - ALTO + 3);
        const encima = puestas.reduce((t, o) => t + cruzan(c, o), 0), rayas = tramos.reduce((t, [p, q]) => t + pisa(c, p, q), 0);
        // Dos medidas muy juntas se leen como si fueran del mismo lado.
        const junto = r.orden === 2 ? 0 : numeros.filter(q => dist(q, s) < 30).length * 5;
        const costo = fuera * 40 + encima * 6 + rayas * 3 + i * 0.6 + junto; if (!mejor || costo < mejor.costo) mejor = { s, c, costo, fuera, encima }; });
      if (mejor.fuera > 2 || mejor.encima > 14) choques.push(r.t);
      puestas.push(mejor.c); if (r.orden !== 2) numeros.push(mejor.s); texto += `<text class="${r.clase}" x="${n1(mejor.s[0])}" y="${n1(mejor.s[1])}">${esc(r.t)}</text>`;
    }
    return { svg: `<svg viewBox="0 0 ${ANCHO} ${ALTO}" class="cm-fig" role="img" aria-label="${esc(alt || 'Figura del problema')}">${fondo.join('')}${lineas.join('')}${arriba.join('')}${texto}</svg>`, choques };
  }

  // ---------- Casos ----------
  // Arma un caso de una familia con una semilla: opciones barajadas y figura encuadrada con todos sus trazos.
  function armar(fam, semilla) {
    const rng = Azar.crear(`${fam.id}|${semilla}`);
    let primero = null;
    // Si en alguna pantalla del caso dos rótulos se enciman, se prueba otra orientación y después otros números.
    for (let i = 0; i < 6; i++) {
      const caso = fam.generar(rng);
      caso.familia = fam.id; caso.pasos.forEach(p => { p.opciones = rng.barajar(p.opciones); });
      if (!caso.figura) return caso;
      const extra = caso.pasos.flatMap(p => [...p.opciones.flatMap(o => o.dibuja || []), ...((p.queda && p.queda.dibuja) || [])]);
      for (let j = 0; j < 3; j++) { caso.enc = encuadre(caso.figura, rng, extra); if (!primero) primero = Object.assign({}, caso); if (!encimados(caso).length) return caso; }
    }
    return primero;
  }
  const capasDe = (caso, hechos, prueba) => [{ clase: '', dibujo: caso.figura.dibujo }, ...caso.pasos.slice(0, hechos).filter(p => p.queda && p.queda.dibuja).map(p => ({ clase: 'nuevo', dibujo: p.queda.dibuja })),
    ...(prueba && prueba.dibuja ? [{ clase: 'prueba', dibujo: prueba.dibuja }] : [])];
  // Pantallas del caso con rótulos encimados o fuera del marco: la figura limpia, cada paso resuelto y cada trazo a prueba.
  function encimados(caso) {
    const malas = [], ver = (hechos, prueba, donde) => { const x = dibujar(caso.figura, caso.enc, capasDe(caso, hechos, prueba)).choques; if (x.length) malas.push(`${x.join(', ')} en ${donde}`); };
    ver(0, null, 'la figura');
    caso.pasos.forEach((p, k) => { p.opciones.forEach(o => { if (o.dibuja) ver(k, o, `el paso ${k + 1}, opción «${o.texto || ''}»`); }); if (p.queda && p.queda.dibuja) ver(k + 1, null, `el paso ${k + 1} resuelto`); });
    return malas;
  }
  // Una expresión, sin que el renglón se parta entre la razón y su ángulo («cos» | «60°»).
  // Un «  ·  » con dos espacios a cada lado separa dos igualdades (con uno es un producto): cada una va en su renglón.
  const enLineas = ec => (Array.isArray(ec) ? ec : [ec]).flatMap(p => (typeof p === 'string' && /\s{2,}·\s{2,}/.test(p) ? p.split(/\s{2,}·\s{2,}/).flatMap((t, i) => (i ? ['   ·   ', t] : [t])).filter(t => t !== '') : [p]));
  const expr = ec => Ecuacion.html(enLineas(ec)).replace(/\b(sen|cos|tan|cot|sec|csc|log|ln|arcsen|arccos|arctan) (?=\S)/g, '$1\u00a0')
    .replace(/((?:sen|cos|tan|cot|sec|csc)(?:<\/span>)?<sup[^>]*>[^<]*<\/sup>(?:<\/span>)?) (?=\S)/g, '$1\u00a0');
  // Lienzo del caso con `hechos` pasos resueltos y, si se da, una opción a prueba. → HTML
  function lienzo(caso, hechos = 0, prueba = null) {
    const quedas = caso.pasos.slice(0, hechos).map(p => p.queda || {});
    if (caso.figura) {
      return dibujar(caso.figura, caso.enc, capasDe(caso, hechos, prueba), `Figura del problema. ${caso.pide}`).svg;
    }
    const ec = quedas.reduce((e, q) => q.ec || e, caso.expresion);
    const antes = ec === caso.expresion ? '' : `<div class="cm-antes">${expr(caso.expresion)}</div>`;
    return `${antes}<div class="cm-expr"${prueba && prueba.marca ? ` data-marca="${esc(prueba.marca)}"` : ''}>${expr(ec)}</div>`;
  }

  // ---------- Avance de cada familia: est.camino[unidad][familia] ----------
  // { mirada, vistos, bien, racha, toca } · racha: casos seguidos sin fallar ningún paso · toca: fecha del próximo repaso.
  // Los plazos son una hipótesis, como los del repaso (nucleo/repaso.js): espaciar tiene respaldo, estos días no.
  const PLAZOS = [1, 3, 7, 21], RAPIDA = 2, SESION = 8, NUEVAS = 3;
  const sumarDias = (f, n) => new Date(Date.UTC(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10)) + n * 864e5).toISOString().slice(0, 10);
  // Una ficha que llega rota (estado viejo, otra versión, una unión rara) se endereza: sin esto, vistos y racha quedan
  // en NaN para siempre y la familia nunca se da por vista.
  const esObj = x => !!x && typeof x === 'object' && !Array.isArray(x), entero = v => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);
  const sana = x => { x.mirada = !!x.mirada; for (const k of ['vistos', 'bien', 'racha', 'plazo']) x[k] = entero(x[k]); x.toca = /^\d{4}-\d\d-\d\d$/.test(x.toca) ? x.toca : null; return x; };
  const ficha = (est, u, f) => { const c = est.camino = esObj(est.camino) ? est.camino : {}; const m = c[u] = esObj(c[u]) ? c[u] : {}; return m[f] = sana(esObj(m[f]) ? m[f] : {}); };
  const leer = (est, u, f) => { const x = ((esObj(est.camino) ? est.camino : {})[u] || {})[f]; return esObj(x) ? x : null; };
  // cuenta: false en el caso que va pegado al «Mira». El alumno acaba de ver ese camino resuelto: acertar ahí suma
  // vistos y bien, pero no racha (si no, «ya la ves» llegaba a los dos minutos de verla por primera vez).
  function anotar(est, u, f, limpio, hoy, cuenta = true) {
    const x = ficha(est, u, f); x.vistos++;
    if (limpio) { x.bien++; if (cuenta) { x.racha++; if (x.racha >= RAPIDA && (!x.toca || x.toca <= hoy)) { x.toca = sumarDias(hoy, PLAZOS[Math.min(x.plazo, PLAZOS.length - 1)]); x.plazo++; } } }
    else { x.racha = 0; x.plazo = 0; x.toca = hoy; }
    return x;
  }
  // Dónde vuelve la familia fallada: dos casos después, corrida hasta un lugar donde no quede pegada a otro caso de la
  // misma familia. Si no hay tal lugar (una sola familia, o falló el último caso), dos casos después y ya.
  function lugarDeVuelta(items, i, id) {
    const de = k => (items[k] ? items[k].fam.id : null), desde = Math.min(i + 3, items.length);
    for (let p = desde; p <= items.length; p++) if (de(p - 1) !== id && de(p) !== id) return p;
    for (let p = desde - 1; p > i + 1; p--) if (de(p - 1) !== id && de(p) !== id) return p; // no hay lugar más allá: un caso después
    return desde;
  }
  // «Ya la ves»: dos casos seguidos sin fallar. Desde ahí se pregunta solo la primera decisión (modo rápido).
  const dominada = x => !!x && x.racha >= RAPIDA;
  /*
   * sesion(lista, est, rng, hoy) → los ítems de hoy, en orden: { unidad, fam, mira }.
   * lista: [{ unidad, fam }]. Hasta tres familias nuevas por sesión (cada una abre con su «Mira»); el resto sale de las
   * que tocan o están flojas. Nunca van dos casos seguidos de la misma familia si hay otra (mezclar tipos tiene respaldo:
   * Rohrer y otros, 2020; docs/investigacion/verificacion-pogil-v2.md).
   */
  function sesion(lista, est, rng, hoy, n = SESION) {
    const con = lista.map(x => ({ ...x, f: leer(est, x.unidad, x.fam.id) }));
    const vistas = con.filter(x => x.f && x.f.mirada), nuevas = con.filter(x => !(x.f && x.f.mirada)).slice(0, NUEVAS);
    const peso = x => (!dominada(x.f) ? 0 : x.f.toca && x.f.toca <= hoy ? 1 : 2);
    const repaso = rng.barajar(vistas).sort((a, b) => peso(a) - peso(b));
    const grupo = [...nuevas, ...repaso.slice(0, Math.max(nuevas.length ? 2 : 5, 5 - nuevas.length))];
    if (!grupo.length) return [];
    const cuenta = new Map(grupo.map(x => [x, 0])), sale = [];
    while (sale.length < n) {
      const prev = sale.length ? sale[sale.length - 1].x : null;
      const libres = grupo.filter(x => x !== prev || grupo.length === 1), min = Math.min(...libres.map(x => cuenta.get(x)));
      const x = libres.find(y => cuenta.get(y) === min); cuenta.set(x, min + 1); sale.push({ x });
    }
    const ya = new Set();
    return sale.map(({ x }) => { const mira = !(x.f && x.f.mirada) && !ya.has(x); ya.add(x); return { unidad: x.unidad, fam: x.fam, mira }; });
  }

  // ---------- Leer una expresión como la ve el alumno ----------
  /*
   * evaluar(partes, valores) → número. Lee lo que está escrito (sin mirar vale), con las reglas del cuaderno: el producto
   * sin signo («2x», «3(a + b)», «sen x cos x»), sen²x, fracciones, raíces y potencias. Así el validador ve un paréntesis
   * que falta. valores: { x: 1.3 }. Un ángulo con ° se pasa a radianes. Lo que no sabe leer lanza un error.
   */
  const FUN = { sen: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x),
    arcsen: Math.asin, arccos: Math.acos, arctan: Math.atan, log: Math.log10, ln: Math.log, 'log₂': Math.log2, 'log₃': x => Math.log(x) / Math.log(3) };
  const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  function fichas(partes, L = []) {
    for (const p of Array.isArray(partes) ? partes : [partes]) {
      if (Array.isArray(p)) fichas(p, L);
      else if (typeof p === 'string' || typeof p === 'number') {
        const re = /\s*(?:(\d+(?: \d{3})*(?:,\d+)?)(°?)|(arcsen|arccos|arctan|sen|cos|tan|cot|sec|csc|log₂|log₃|log|ln)(?![a-z])|([a-zA-Zα-ωπφ])([₀-₉]?)|([⁰¹²³⁴-⁹]+)|([+\-−×·÷/()[\]{}|°])|(\S))/gu; let m; const t = String(p);
        while ((m = re.exec(t)) && m[0]) {
          if (m[1]) L.push({ n: +m[1].replace(/ /g, '').replace(',', '.') * (m[2] ? Math.PI / 180 : 1) });
          else if (m[3]) L.push({ f: m[3] }); else if (m[4]) L.push({ v: m[4] + (m[5] || '') });
          else if (m[6]) L.push({ e: [...m[6]].reduce((a, c) => a * 10 + SUP[c], 0) }); else if (m[7]) L.push({ s: m[7] });
          else if (m[8]) throw new Error(`no sé leer «${m[8]}» en «${t}»`);
        }
      } else if ('v' in p) fichas(p.t, L);
      else if ('marca' in p) fichas(p.partes, L);
      else if (p.sup) { fichas(p.sup[0], L); L.push({ e: p.sup[1] }); }
      else if (p.frac) L.push({ g: ev => evaluar(p.frac[0], ev) / evaluar(p.frac[1], ev) });
      else if (p.raiz) L.push({ g: ev => { const x = evaluar(p.raiz, ev), i = p.indice ? evaluar(p.indice, ev) : 2; return i % 2 === 1 && x < 0 ? -((-x) ** (1 / i)) : x ** (1 / i); } });
      else if (p.par) { L.push({ s: '(' }); fichas(p.par, L); L.push({ s: ')' }); }
      else if (p.abs) L.push({ g: ev => Math.abs(evaluar(p.abs, ev)) });
      else if (p.sub) fichas([Ecuacion.texto(p.sub[0]) + [...String(Ecuacion.texto(p.sub[1]))].map(c => '₀₁₂₃₄₅₆₇₈₉'[c] || c).join('')], L);
      else throw new Error(`no sé leer ${JSON.stringify(p)}`);
    }
    return L;
  }
  function evaluar(partes, ev) {
    const L = fichas(partes); let i = 0;
    const es = c => L[i] && L[i].s && c.includes(L[i].s), expo = x => { while (L[i] && L[i].e !== undefined) { const e = L[i++].e; x **= typeof e === 'number' ? e : evaluar(e, ev); } return x; };
    const cierra = { '(': ')', '[': ']', '{': '}', '|': '|' };
    function atomo() {
      const t = L[i++]; if (!t) throw new Error('la expresión queda abierta');
      if (t.n !== undefined) return expo(t.n);
      if (t.v) { if (t.v === 'π') return expo(Math.PI); if (!(t.v in ev)) throw new Error(`la letra ${t.v} no tiene valor`); return expo(ev[t.v]); }
      if (t.g) return expo(t.g(ev));
      if (t.s && cierra[t.s]) { const x = suma(t.s === '|'); if (!es(cierra[t.s])) throw new Error('falta cerrar un paréntesis'); i++; return expo(t.s === '|' ? Math.abs(x) : x); }
      if (t.f) { let e = 1; if (L[i] && L[i].e !== undefined) { const x = L[i++].e; e = typeof x === 'number' ? x : evaluar(x, ev); } return FUN[t.f](angulo()) ** e; }
      throw new Error(`no esperaba «${t.s || '?'}»`);
    }
    // El argumento de una función: sen 2x, sen(a + b), sen x · … (se corta en un signo, en otra función o en un paréntesis).
    function angulo() { if (es('([{')) return atomo(); let x = es('−-') ? (i++, -1) * atomo() : atomo(); while (L[i] && (L[i].v || L[i].n !== undefined || (L[i].g && L[i - 1].f))) x *= atomo(); if (es('/')) { i++; x /= atomo(); } return x; }
    function producto(enAbs) {
      let x = es('−-') ? (i++, -producto(enAbs)) : atomo();
      for (;;) { if (es('×·')) { i++; x *= es('−-') ? (i++, -atomo()) : atomo(); } else if (es('÷/')) { i++; x /= atomo(); }
        else if (L[i] && !es('+−-)]}') && !(enAbs && es('|'))) { if (L[i].n !== undefined && L[i - 1].n !== undefined) throw new Error('dos números seguidos sin signo'); x *= atomo(); } else return x; }
    }
    function suma(enAbs) { let x = producto(enAbs); while (es('+−-')) { const w = L[i++].s === '+' ? 1 : -1; x += w * producto(enAbs); } return x; }
    const x = suma(false); if (i < L.length) throw new Error('sobra un trozo al final'); return x;
  }

  // Las letras de una expresión, en el orden en que se leen.
  function letrasDe(ec) { const l = []; try { evaluar(ec, new Proxy({}, { has: (_, k) => { if (!l.includes(k)) l.push(k); return true; }, get: () => 1.1 })); } catch (e) { /* lo dice escrito() */ } return l; }

  // ---------- Validador ----------
  const palabras = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
  const TOPES = { nombre: 7, senal: 24, pide: 24, pregunta: 14, opcion: 12, porque: 32, cierre: 42 };
  const num = t => { const m = String(t).replace(/\s/g, '').match(/^(\d+(?:,\d+)?)(°?)$/); return m ? { v: +m[1].replace(',', '.'), g: !!m[2] } : null; };
  const cerca = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
  /*
   * El valor con que empieza una opción escrita, si empieza con uno solo: «120°, el doble de A» → «120°»; «2x: es exterior» → «2x».
   * No lo hay cuando la opción es una cuenta o un intervalo («4 · 9 − 2 · 10 = 16», «21 − x», «4 de 8», «Entre 4 y 38…»):
   * ahí el primer número no es la respuesta. Sirve para ver que una opción falsa no afirma el mismo valor que la correcta.
   */
  function valorInicial(t) {
    const m = String(t).trim().match(/^(\d+(?:,\d+)?(?:√\d+|[a-zα-ωπ])?°?|[xα-ωπ]°?)(?![\wáéíóúñ°])([^:;,.]*)/);
    if (!m || /[\d+−\-·×÷=<>/]/.test(m[2]) || /^\s+(de|y|a|o|por|entre|veces)\s/.test(m[2] + ' ')) return null;
    return m[1].replace(/\s/g, '');
  }
  function revisarCaso(fam, caso) {
    const m = [], mal = t => m.push(`${fam.id}: ${t}`);
    const textos = [];
    const corto = (campo, t, donde = campo) => { if (!String(t || '').trim()) return mal(`falta ${donde}`); textos.push(t); if (palabras(t) > TOPES[campo]) mal(`${donde} pasa de ${TOPES[campo]} palabras: «${t}»`); };
    corto('pide', caso.pide); corto('cierre', caso.cierre && caso.cierre.texto);
    if (!caso.clave) mal('falta clave');
    if (!caso.figura === !caso.expresion) mal('va figura o expresion, una de las dos');
    if (!Array.isArray(caso.pasos) || caso.pasos.length < 1 || caso.pasos.length > 4) mal('lleva de 1 a 4 pasos');
    const args = caso.vale ? (caso.valores ? caso.valores() : [[0.37], [1.13], [2.2]]) : [];
    // Lo escrito vale lo que dice vale. letras: a qué letra va cada argumento (si hay una sola, se encuentra sola).
    const escrito = (ec, donde) => {
      if (!caso.vale || caso.noSeLee) return;
const letras = caso.letras || letrasDe(ec);
      try { for (const a of args) { const v = evaluar(ec, Object.fromEntries(letras.map((l, i) => [l, a[i]]))); if (!cerca(v, caso.vale(...a))) return mal(`${donde}: lo escrito, «${Ecuacion.texto(ec)}», vale ${v} y debería valer ${caso.vale(...a)} (¿falta un paréntesis?)`); } }
      catch (e) { mal(`${donde}: ${e.message}. Si de verdad no se puede leer, noSeLee: 'razón'`); }
    };
    const igual = g => args.every(a => cerca(g(...a), caso.vale(...a)));
    for (const [i, p] of (caso.pasos || []).entries()) {
      const d = `paso ${i + 1}`; corto('pregunta', p.pregunta, `pregunta del ${d}`);
      if (p.opciones.length < 3 || p.opciones.length > 4) mal(`${d}: lleva 3 o 4 opciones`);
      if (p.opciones.filter(o => o.bien).length !== 1) mal(`${d}: una sola opción lleva bien`);
      const vistos = new Set();
      for (const o of p.opciones) {
        if (!o.texto === !o.ec) mal(`${d}: cada opción lleva texto o ec`);
        const t = o.texto || Ecuacion.texto(o.ec); if (o.ec) Ecuacion.revisar(o.ec, d);
        if (vistos.has(t)) mal(`${d}: opción repetida «${t}»`); vistos.add(t);
        if (o.texto) corto('opcion', o.texto, `opción del ${d}`);
        if (!o.bien) corto('porque', o.porque, `porque de «${t}»`);
        if (o.vale && caso.vale && !!o.bien !== igual(o.vale)) mal(`${d}: «${t}» ${o.bien ? 'no vale lo mismo que la expresión' : 'vale lo mismo que la expresión y está marcada como falsa'}`);
      }
      // Una opción falsa no puede empezar con el mismo valor que la correcta: el alumno que la elige tiene la respuesta bien.
      const buena = p.opciones.find(o => o.bien), vb = buena && buena.texto && valorInicial(buena.texto);
      if (vb) for (const o of p.opciones) if (!o.bien && o.texto && valorInicial(o.texto) === vb) mal(`${d}: «${o.texto}» es falsa y empieza con el mismo valor que la correcta, «${buena.texto}»`);
      if (caso.figura && p.opciones.some(o => o.dibuja) && !p.opciones.every(o => o.dibuja)) mal(`${d}: si una opción dibuja, dibujan todas`);
      if (p.queda && p.queda.ec) { Ecuacion.revisar(p.queda.ec, d); escrito(p.queda.ec, d); }
      if (p.queda && p.queda.vale && !igual(p.queda.vale)) mal(`${d}: la expresión que queda no vale lo mismo`);
      if (p.queda && p.queda.ec && caso.vale && !p.queda.vale) mal(`${d}: queda.ec sin queda.vale`);
    }
    if (caso.expresion) { Ecuacion.revisar(caso.expresion, 'expresion'); escrito(caso.expresion, 'expresion'); }
    if (caso.cierre && caso.cierre.ec) Ecuacion.revisar(caso.cierre.ec, 'cierre');
    if (caso.comprobar) { if (caso.comprobar() !== true) mal('comprobar() no da true'); } else if (!caso.vale) mal('falta comprobar() o vale');
    for (const t of textos) { if (/—/.test(t)) mal(`raya en «${t}»`); if (/ -\d|\d\.\d/.test(t)) mal(`signo menos o coma decimal en «${t}»`); }
    if (caso.figura) {
      // La verdad del dibujo: los números de los lados guardan la misma escala y los ángulos miden lo que dicen.
      const ps = caso.figura.puntos, capas = [caso.figura.dibujo, ...caso.pasos.map(p => (p.queda && p.queda.dibuja) || [])];
      if (fam.aEscala !== false) {
        const ks = [];
        for (const e of capas.flat()) {
          const n = num(e.largo || e.t); if (!n) continue;
          if (e.seg && !n.g) ks.push([dist(ps[e.seg[0]], ps[e.seg[1]]) / n.v, `${e.seg.join('')} = ${e.largo}`]);
          if (e.ang && n.g && Math.abs(angulo(...e.ang.map(x => ps[x])) - n.v) > 1) mal(`el ángulo ${e.ang.join('')} dice ${e.t} y mide ${angulo(...e.ang.map(x => ps[x])).toFixed(1)}°`);
        }
        for (const [k, t] of ks) if (Math.abs(k / ks[0][0] - 1) > 0.02) mal(`${t} no guarda la escala de ${ks[0][1]}`);
      } else if (!fam.razon) mal('aEscala: false lleva su razon');
      for (const e of capas.flat()) {
        if (e.recto && Math.abs(angulo(...e.recto.map(x => ps[x])) - 90) > 0.6) mal(`${e.recto.join('')} lleva marca de ángulo recto y mide ${angulo(...e.recto.map(x => ps[x])).toFixed(1)}°`);
      }
      // Los rótulos tienen que caber sin encimarse, en la figura limpia, con cada opción a prueba y resuelta.
      encimados(caso).forEach(x => mal(`rótulos encimados: ${x}`));
    }
    return m;
  }
  // Todo un archivo: { problemas, claves } con `n` semillas por familia.
  function revisar(def, n = 60) {
    const m = [], ids = new Set();
    for (const f of def.familias) {
      if (!/^[a-z0-9-]+$/.test(f.id) || ids.has(f.id)) m.push(`id de familia inválido o repetido: ${f.id}`); ids.add(f.id);
      for (const c of ['nombre', 'senal']) if (!f[c] || palabras(f[c]) > TOPES[c]) m.push(`${f.id}: ${c} falta o pasa de ${TOPES[c]} palabras`);
      if (f.regla) Ecuacion.revisar(f.regla, f.id);
      const claves = new Set(), vistos = new Set(); let larga = 0, total = 0;
      for (let i = 0; i < n; i++) {
        let caso; try { caso = armar(f, `prueba-${i}`); } catch (e) { m.push(`${f.id}: ${e.message}`); break; }
        claves.add(caso.clave);
        for (const x of revisarCaso(f, caso)) if (!vistos.has(x) && vistos.size < 12) { vistos.add(x); m.push(`${x}  [semilla prueba-${i}]`); }
        for (const p of caso.pasos) { const l = p.opciones.map(o => (o.texto || Ecuacion.html(o.ec).replace(/<[^>]+>/g, '')).length), b = p.opciones.findIndex(o => o.bien); total++; if (l.every((x, k) => k === b || x < l[b])) larga++; }
      }
      if (claves.size < 8) m.push(`${f.id}: solo ${claves.size} casos distintos en ${n} semillas (mínimo 8)`);
      if (total && larga / total > 0.6) m.push(`${f.id}: la opción correcta es la más larga en ${Math.round(100 * larga / total)} % de los pasos`);
    }
    return m;
  }

  return { ANCHO, ALTO, SESION, RAPIDA, G, angulo, dibujar, encuadre, armar, lienzo, expr, ficha, leer, anotar, lugarDeVuelta, dominada, sesion, evaluar, revisar, revisarCaso, valorInicial, TOPES };
});
