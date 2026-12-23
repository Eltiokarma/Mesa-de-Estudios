/* «Ver el camino» de trigonometria.arcos-multiples (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const def = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const s = Math.sin, c = Math.cos, t = Math.tan, rad = Math.PI / 180;
  const m = (marca, ...partes) => ({ marca, partes });
  const F = (n, d) => ({ frac: [n, d] }), rz = n => ({ raiz: [String(n)] });
  const LETRAS = ['x', 'α', 'θ', 'β'];
  const f = (n, a, e) => (e ? [{ sup: [n, String(e)] }, ` ${a}`] : [`${n} ${a}`]);
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // Coeficiente n/d delante de una razón, sin escribir el 1.
  const co = (n, d = 1) => { const g = mcd(n, d), a = n / g, b = d / g; return b === 1 ? (a === 1 ? [] : [`${a} `]) : [F(String(a), String(b)), ' ']; };
  // Un ángulo base A = nx o en grados; por(k) escribe kA y v(x) lo mide.
  function base(rng, grados, enes = [1, 2, 3]) {
    if (grados) { const g = rng.elegir(grados); return { por: k => `${g * k}°`, v: () => g * rad, k: `${g}`, g }; }
    const l = rng.elegir(LETRAS), n = rng.elegir(enes); return { por: k => (n * k === 1 ? l : `${n * k}${l}`), v: x => n * x, k: `${l}${n}`, l, letras: [l] };
  }
  const conLetra = b => (b.l ? { letras: b.letras } : {});

  // En 360 px, una expresión larga solo se parte después de un signo: nunca entre «sen» y su ángulo ni en medio de un producto.
  const fija = p => (typeof p === 'string' ? p.replace(/ /g, '\u00a0') : Array.isArray(p) ? p.map(fija) : p && p.frac ? { frac: p.frac.map(fija) } : p && p.sup ? { sup: p.sup.map(fija) } : p);
  const cortes = ps => ps.flatMap(p => (typeof p === 'string' ? p.split(/ (?=[+−·] )/).flatMap(x => { const z = x.match(/^([+−·]) (.*)$/); return z ? [`\u00a0${z[1]}`, ' ', fija(z[2])] : [fija(x)]; }).filter(Boolean) : p.marca ? { marca: p.marca, partes: cortes(p.partes) } : fija(p)));
  const pega = x => x && x.replace(/(sen|cos|tan|cot|csc)(²?) (?=[\dα-ωx])/g, '$1$2\u00a0').replace(/(\d) (?=(sen|cos|tan|cot|csc)[² \u00a0])/g, '$1\u00a0');
  const conCortes = f => ({ ...f, generar: rng => { const k = f.generar(rng); if (k.expresion) k.expresion = cortes(k.expresion); k.cierre.texto = pega(k.cierre.texto);
    for (const p of k.pasos) { p.pregunta = pega(p.pregunta); if (p.queda && p.queda.ec) p.queda.ec = cortes(p.queda.ec);
      for (const o of p.opciones) { if (o.ec) o.ec = cortes(o.ec); else o.texto = pega(o.texto); if (o.porque) o.porque = pega(o.porque); } }
    return k; } });

  const producto = { id: 'seno-por-coseno', nombre: 'Seno por coseno del mismo ángulo',
    senal: 'Un seno y un coseno del mismo ángulo se están multiplicando.',
    regla: ['2 sen x cos x = sen 2x'],
    generar(rng) {
      const deg = rng.moneda(), b = base(rng, deg && [15, 15, 10, 20, 25, 35, 40, 75]), A = b.por(1), D = b.por(2), k = rng.elegir([1, 2, 3, 4, 6, 8, 10]);
      const val = x => k * s(b.v(x)) * c(b.v(x)), fin = [...co(k, 2), `sen ${D}`], alReves = rng.moneda(), nota = b.g === 15 || b.g === 75;
      const par = alReves ? `cos ${A} sen ${A}` : `sen ${A} cos ${A}`;
      return { pide: nota ? 'Halla el valor de la expresión.' : 'Escribe la expresión con una sola razón.', clave: `${b.k}${k}${alReves}`, vale: val, ...conLetra(b),
        expresion: [...co(k), m('a', par)],
        pasos: [
          { pregunta: '¿Qué identidad tiene esta forma?', opciones: [
            { ec: [`sen ${D} = 2 sen ${A} cos ${A}`], marca: 'a', bien: true },
            { ec: [`cos ${D} = `, ...f('cos', A, 2), ' − ', ...f('sen', A, 2)], marca: 'a', porque: 'Esa trae dos cuadrados que se restan. Aquí las dos razones se multiplican.' },
            { ec: [...f('sen', A, 2), ' + ', ...f('cos', A, 2), ' = 1'], marca: 'a', porque: 'Esa trae dos cuadrados que se suman. Aquí las dos razones se multiplican.' }] },
          { pregunta: '¿Qué queda, con el número de adelante?', opciones: [
            { ec: fin, bien: true, vale: val },
            { ec: [...co(k), `sen ${D}`], vale: x => k * s(2 * b.v(x)), porque: k === 1 ? `El producto solo es la mitad de sen ${D}: la identidad necesita un 2 adelante.` : k === 2 ? `El 2 ya se usó: 2 sen ${A} cos ${A} completo es sen ${D}.` : `La identidad gasta un 2. De los ${k} sobra la mitad.` },
            { ec: [...co(k, 2), `sen ${A}`], vale: x => k / 2 * s(b.v(x)), porque: 'El ángulo también cambia: el resultado lleva el doble.' }],
          queda: { ec: fin, vale: val } }],
        cierre: nota ? { texto: `El doble de ${A} es ${D}, y su seno vale 1/2.`, ec: [...fin, ' = ', ...(k % 4 ? [F(String(k / mcd(k, 4)), String(4 / mcd(k, 4)))] : [String(k / 4)])] } : { texto: 'El producto se volvió un solo seno, el del ángulo doble.' } };
    } };

  const unoCoseno = { id: 'uno-y-coseno', nombre: 'Uno más o menos un coseno',
    senal: 'Un 1 suma o resta a un coseno sin exponente, dentro de una fracción.',
    regla: ['1 − cos 2x = 2 ', { sup: ['sen', '2'] }, ' x', '   ·   ', '1 + cos 2x = 2 ', { sup: ['cos', '2'] }, ' x'],
    generar(rng) {
      const deg = rng.moneda(), b = base(rng, deg && [10, 20, 25, 35, 40, 50]), A = b.por(1), D = b.por(2), w = rng.moneda() ? 1 : -1, tipo = rng.elegir(['cuadrado', 'arriba', 'abajo']);
      const S = w > 0 ? '+' : '−', N = w > 0 ? '−' : '+', p = w > 0 ? 'cos' : 'sen', q = w > 0 ? 'sen' : 'cos', P = w > 0 ? c : s, Q = w > 0 ? s : c;
      const U = [`1 ${S} cos ${D}`], sen2 = [`sen ${D}`], doble = [`2 sen ${A} cos ${A}`], dosP = ['2 ', ...f(p, A, 2)], dosQ = ['2 ', ...f(q, A, 2)];
      const frac = { cuadrado: [U, [`1 ${N} cos ${D}`]], arriba: [U, sen2], abajo: [sen2, U] }[tipo];
      const val = x => { const a = b.v(x), u = 1 + w * c(2 * a); return tipo === 'cuadrado' ? u / (1 - w * c(2 * a)) : tipo === 'arriba' ? u / s(2 * a) : s(2 * a) / u; };
      const pq = p === 'sen' ? 'tan' : 'cot', qp = p === 'sen' ? 'cot' : 'tan'; // p/q y q/p
      const r = tipo === 'cuadrado' ? f(pq, A, 2) : [`${tipo === 'arriba' ? pq : qp} ${A}`], otra = tipo === 'cuadrado' ? f(qp, A, 2) : [`${tipo === 'arriba' ? qp : pq} ${A}`];
      const T = n => (n === 'tan' ? t : a => 1 / t(a));
      const n1 = tipo === 'abajo' ? sen2 : dosP, d1 = tipo === 'abajo' ? dosP : tipo === 'arriba' ? sen2 : [`1 ${N} cos ${D}`], n2 = tipo === 'abajo' ? doble : dosP, d2 = tipo === 'abajo' ? dosP : tipo === 'arriba' ? doble : dosQ;
      const segundo = tipo === 'cuadrado' ? { pregunta: `¿Y a qué es igual 1 ${N} cos ${D}?`, opciones: [
        { ec: dosQ, bien: true },
        { ec: dosP, porque: `Ese es 1 ${S} cos ${D}. Si cambia el signo, cambia la razón.` },
        { ec: f(q, A, 2), porque: 'Falta el 2 de adelante: el cuadrado solo es la mitad.' }] }
        : { pregunta: `¿Y a qué es igual sen ${D}?`, opciones: [
          { ec: doble, bien: true }, { ec: [`2 sen ${A}`], porque: 'El seno del doble no es el doble del seno: falta el coseno.' },
          { ec: [...f('cos', A, 2), ' − ', ...f('sen', A, 2)], porque: `Ese es cos ${D}. El seno del doble es un producto.` }] };
      return { pide: 'Reduce la expresión.', clave: `${b.k}${w}${tipo}`, vale: val, ...conLetra(b),
        expresion: [F(...frac.map(z => (z === U ? [m('a', ...U)] : [m('b', ...z)])))],
        pasos: [
          { pregunta: `¿A qué es igual 1 ${S} cos ${D}?`, opciones: [
            { ec: dosP, marca: 'a', bien: true },
            { ec: dosQ, marca: 'a', porque: `Ese es 1 ${N} cos ${D}. Con el ${w > 0 ? 'más va el coseno' : 'menos va el seno'}.` },
            { ec: f('sen', D, 2), marca: 'a', porque: `Para eso haría falta un cuadrado: 1 − cos² ${D}. Aquí el coseno no tiene exponente.` }],
          queda: { ec: [F(n1, d1)], vale: val } },
          { ...segundo, queda: { ec: [F(n2, d2)], vale: val } },
          { pregunta: '¿Qué queda al simplificar?', opciones: [
            { ec: r, bien: true, vale: val },
            { ec: otra, vale: x => 1 / val(x), porque: 'Está al revés: mira qué razón quedó arriba.' },
            tipo === 'cuadrado' ? { ec: [`${pq} ${A}`], vale: x => T(pq)(b.v(x)), porque: 'Hay un cuadrado arriba y otro abajo: el cociente también queda al cuadrado.' }
              : { ec: f(tipo === 'arriba' ? pq : qp, A, 2), vale: x => val(x) ** 2, porque: `Un factor ${p} ${A} se cancela con uno de los dos del cuadrado. Queda sin exponente.` }],
          queda: { ec: r, vale: val } }],
        cierre: { texto: 'Con el ángulo a la mitad, arriba y abajo quedaron productos, y los productos se simplifican.' } };
    } };

  const degradar = { id: 'cuadrado-y-angulo-doble', nombre: 'Un cuadrado junto al ángulo doble',
    senal: 'Un cuadrado de seno o coseno acompaña a un coseno con el doble de su ángulo.',
    regla: ['2 ', { sup: ['sen', '2'] }, ' x = 1 − cos 2x', '   ·   ', '2 ', { sup: ['cos', '2'] }, ' x = 1 + cos 2x'],
    generar(rng) {
      const deg = rng.entero(1, 3) === 1, b = base(rng, deg && [10, 20, 25, 35, 40, 50]), A = b.por(1), D = b.por(2), w = rng.moneda() ? 1 : -1, k = rng.entero(1, 5), extra = rng.elegir([0, 0, 1, 2, 3]);
      // 2k cos²A − k cos 2A = k   ·   2k sen²A + k cos 2A = k. Un número suelto cambia el resultado.
      const p = w > 0 ? 'cos' : 'sen', q = w > 0 ? 'sen' : 'cos', S = w > 0 ? '+' : '−', N = w > 0 ? '−' : '+', cola = extra ? ` + ${extra}` : '', fin = k + extra;
      const cuad = m('a', `${2 * k} `, ...f(p, A, 2)), cd = [...co(k), `cos ${D}`], delante = w < 0 && rng.moneda();
      const val = () => fin, par = z => (k === 1 ? [`1 ${z} cos ${D}`] : [`${k}(1 ${z} cos ${D})`]);
      return { pide: 'Halla el valor de la expresión.', clave: `${b.k}${w}${k}${extra}${delante}`, vale: val, ...conLetra(b),
        expresion: delante ? [m('b', ...cd), ' + ', cuad, cola].filter(z => z !== '') : [cuad, ` ${N} `, m('b', ...cd), cola].filter(z => z !== ''),
        pasos: [
          { pregunta: `¿Qué escribes en lugar de ${2 * k} ${p}² ${A}?`, opciones: [
            { ec: par(S), marca: 'a', bien: true },
            { ec: par(N), marca: 'a', porque: `Con el ${w > 0 ? 'menos sale el cuadrado del seno' : 'más sale el cuadrado del coseno'}. Aquí está el ${w > 0 ? 'coseno' : 'seno'}.` },
            { ec: [`${2 * k} − ${2 * k} `, ...f(q, A, 2)], marca: 'a', porque: `Es cierto, pero el ángulo sigue siendo ${A}. El otro término tiene ${D}: conviene llegar a ese.` }],
          queda: { ec: [`${k} ${S} `, ...cd, ` ${N} `, ...cd, cola].filter(z => z !== ''), vale: val } },
          { pregunta: '¿Qué queda?', opciones: [
            { ec: [String(fin)], bien: true, vale: val },
            { ec: [...(extra ? [`${fin} ${S} `] : [`${k} ${S} `]), ...co(2 * k), `cos ${D}`], vale: x => fin + w * 2 * k * c(2 * b.v(x)), porque: `Los dos términos con cos ${D} tienen signos contrarios: se anulan.` },
            { ec: [String(fin + k)], vale: () => fin + k, porque: `Al anularse, los términos con cos ${D} dan 0. No aportan otro número.` }],
          queda: { ec: [String(fin)], vale: val } }],
        cierre: { texto: 'Al bajar el exponente, los dos cosenos quedaron con el mismo ángulo y se anularon.' } };
    } };

  const dosVeces = { id: 'el-doble-dos-veces', nombre: 'El ángulo doble, una y otra vez',
    senal: 'Un seno multiplica a cosenos con ángulos que se duplican. Uno puede venir escrito como cos²\u00a0−\u00a0sen².',
    regla: ['sen x cos x = ', F('1', '2'), ' sen 2x'],
    generar(rng) {
      const deg = rng.entero(1, 3) === 1, tres = rng.moneda(), b = base(rng, deg && [5, 10, 7, 8, 9, 11], [1, 1, 2]), A = b.por(1), k = rng.elegir(tres ? [1, 2, 4, 16] : [1, 2, 8, 12]);
      const cuad = !tres && rng.moneda(), n = tres ? 3 : 2, D = b.por(2), C = b.por(4), H = b.por(8);
      const val = x => { const a = b.v(x); return k * s(a) * c(a) * c(2 * a) * (tres ? c(4 * a) : 1); };
      const dif = ['(', ...f('cos', A, 2), ' − ', ...f('sen', A, 2), ')'];
      const orden = rng.barajar([m('a', `sen ${A}`), m('b', `cos ${A}`), cuad ? m('c', ...dif) : m('c', `cos ${D}`), ...(tres ? [m('d', `cos ${C}`)] : [])]);
      const con = z => z.flatMap((p, i) => (i ? [' · ', p] : [p]));
      const fin = [...co(k, 2 ** n), `sen ${b.por(2 ** n)}`];
      const q1 = [...co(k), ...con(orden.map(o => (o.marca === 'c' ? m('c', `cos ${D}`) : o)))];
      const cambia = { pregunta: '¿En qué se convierte el paréntesis?', opciones: [
        { ec: [`cos ${D}`], marca: 'c', bien: true },
        { ec: ['1'], marca: 'c', porque: 'Da 1 cuando los dos cuadrados se suman. Aquí se restan.' },
        { ec: [`sen ${D}`], marca: 'c', porque: `sen ${D} sale de un producto de seno por coseno. Esta es una resta de cuadrados.` }], queda: { ec: q1, vale: val } };
      const pares = { pregunta: '¿Qué dos factores juntas primero?', opciones: [
        { texto: `sen ${A} y cos ${A}`, bien: true },
        { texto: `cos ${A} y cos ${D}`, porque: 'Son dos cosenos. El seno del doble necesita un seno y un coseno.' },
        { texto: `sen ${A} y cos ${D}`, porque: 'Tienen ángulos distintos. El seno del doble necesita el mismo ángulo en los dos.' }],
      queda: { ec: [...co(k, 2), ...con([`sen ${D}`, `cos ${D}`, ...(tres ? [`cos ${C}`] : [])])], vale: val } };
      const paso = (i, de, a, sigue) => ({ pregunta: `¿A qué es igual sen ${de} · cos ${de}?`, opciones: [
        { ec: [...co(1, 2), `sen ${a}`], bien: true },
        { ec: [`sen ${a}`], porque: 'Falta dividir entre 2: ese medio sale cada vez que se junta un par.' },
        { ec: [...co(1, 2), `sen ${de}`], porque: 'El ángulo se duplica cada vez que se junta un par.' }], queda: { ec: sigue, vale: val } });
      return { pide: 'Escribe la expresión con una sola razón.', clave: `${b.k}${k}${tres}${cuad}${orden.map(o => o.marca).join('')}`, vale: val, ...conLetra(b),
        expresion: [...co(k), ...con(orden)],
        pasos: [...(cuad ? [cambia] : []), pares, paso(2, D, C, tres ? [...co(k, 4), `sen ${C} · cos ${C}`] : fin), ...(tres ? [paso(3, C, H, fin)] : [])],
        cierre: { texto: `Se juntaron ${tres ? 'tres' : 'dos'} pares. Cada uno dejó un 1/2 y duplicó el ángulo.` } };
    } };

  const triple = { id: 'un-cubo-y-el-triple', nombre: 'Un cubo, un 3 y un 4',
    senal: 'La misma razón aparece al cubo con un 4 y sin exponente con un 3, o con múltiplos de ellos.',
    regla: ['sen 3x = 3 sen x − 4 ', { sup: ['sen', '3'] }, ' x', '   ·   ', 'cos 3x = 4 ', { sup: ['cos', '3'] }, ' x − 3 cos x'],
    generar(rng) {
      const deg = rng.moneda(), sen = rng.moneda(), b = base(rng, deg && (sen ? [10, 20, 50, 40] : [10, 20, 50, 40]), [1, 2]), A = b.por(1), T = b.por(3), k = rng.entero(1, 4), w = rng.elegir([1, 1, -1]);
      const n = sen ? 'sen' : 'cos', no = sen ? 'cos' : 'sen', fn = sen ? s : c, cubo = [`${4 * k} `, ...f(n, A, 3)], uno = [`${3 * k} ${n} ${A}`], cuboPrimero = sen ? w < 0 : w > 0;
      const val = x => w * k * fn(3 * b.v(x)), men = z => (k === 1 ? [`−${z}`] : [`−${k} ${z}`]), mas = z => [...co(k), z];
      const bien = (w > 0 ? mas : men)(`${n} ${T}`), mal = (w > 0 ? men : mas)(`${n} ${T}`);
      const VAL = { sen10: '1/2', sen20: '√3/2', sen40: '√3/2', sen50: '1/2', cos10: '√3/2', cos20: '1/2', cos40: '−1/2', cos50: '−√3/2' }[n + b.g];
      return { pide: 'Escribe la expresión con una sola razón.', clave: `${b.k}${n}${k}${w}`, vale: val, ...conLetra(b),
        expresion: cuboPrimero ? [m('a', ...cubo), ' − ', m('b', ...uno)] : [m('b', ...uno), ' − ', m('a', ...cubo)],
        pasos: [
          { pregunta: '¿Qué ángulo está escondido?', opciones: [
            { texto: `El triple: ${n} ${T}`, bien: true, marca: 'a' },
            { texto: `El doble: ${n} ${b.por(2)}`, marca: 'a', porque: `El ángulo doble trae cuadrados o el producto sen ${A} cos ${A}. Aquí hay un cubo.` },
            { texto: `El mismo: ${n} ${A} como factor`, marca: 'b', porque: 'Se puede sacar factor, pero quedan dos términos. El cubo con el 4 y el 3 avisa otra cosa.' }] },
          { pregunta: '¿Qué queda, con su signo y su número?', opciones: [
            { ec: bien, bien: true, vale: val },
            { ec: mal, vale: x => -val(x), porque: sen ? `En el seno del triple, el 3 va con más y el cubo con menos. ${w > 0 ? 'Aquí ya tienen esos signos.' : 'Aquí tienen los contrarios: sale un menos.'}` : `En el coseno del triple, el cubo va con más y el 3 con menos. ${w > 0 ? 'Aquí ya tienen esos signos.' : 'Aquí tienen los contrarios: sale un menos.'}` },
            { ec: (w > 0 ? mas : men)(`${no} ${T}`), vale: x => w * k * (sen ? c : s)(3 * b.v(x)), porque: `El desarrollo tiene solo ${sen ? 'senos' : 'cosenos'}, y es el de ${n} ${T}.` }],
          queda: { ec: bien, vale: val } }],
        cierre: { texto: `Los dos términos eran el desarrollo de ${n} ${T}${k === 1 && w > 0 ? '' : `, multiplicado por ${w < 0 ? '−' : ''}${k}`}.${VAL ? ` Y ${n} ${T} vale ${VAL}.` : ''}` } };
    } };

  const cotTan = { id: 'cotangente-y-tangente', nombre: 'Cotangente y tangente del mismo ángulo',
    senal: 'Una tangente y una cotangente del mismo ángulo se suman o se restan.',
    regla: ['cot x − tan x = 2 cot 2x', '   ·   ', 'tan x + cot x = 2 csc 2x'],
    generar(rng) {
      const deg = rng.entero(1, 3) === 1, b = base(rng, deg && [10, 20, 25, 35, 40, 15]), A = b.por(1), D = b.por(2), suma = rng.moneda(), k = rng.elegir([1, 1, 2, 3, 4]), gira = suma && rng.moneda();
      const val = x => { const a = b.v(x); return k * (1 / t(a) + (suma ? 1 : -1) * t(a)); }, S = suma ? '+' : '−', den = [`sen ${A} cos ${A}`];
      const e = gira ? `tan ${A} + cot ${A}` : `cot ${A} ${S} tan ${A}`, c2 = f('cos', A, 2), s2 = f('sen', A, 2), num = gira ? [...s2, ' + ', ...c2] : [...c2, ` ${S} `, ...s2];
      const sinCuad = gira ? [`sen ${A} + cos ${A}`] : [`cos ${A} ${S} sen ${A}`], r = suma ? 'csc' : 'cot';
      return { pide: 'Escribe la expresión con una sola razón.', clave: `${b.k}${suma}${k}${gira}`, vale: val, ...conLetra(b),
        expresion: k === 1 ? [m('a', e)] : [`${k}(`, m('a', e), ')'],
        pasos: [
          { pregunta: 'En seno y coseno, ¿qué fracción sale?', opciones: [
            { ec: [F(num, den)], marca: 'a', bien: true },
            { ec: [F(sinCuad, den)], marca: 'a', porque: 'Al sacar común denominador, cada numerador se multiplica por lo que le falta. Salen cuadrados.' },
            { ec: [F(num, [`sen ${A} + cos ${A}`])], marca: 'a', porque: 'El común denominador de dos fracciones es el producto de los denominadores, no la suma.' }],
          queda: { ec: [...co(k), k === 1 ? '' : '· ', F(num, den)].filter(z => z !== ''), vale: val } },
          { pregunta: '¿A qué es igual el numerador?', opciones: suma ? [
            { ec: ['1'], bien: true }, { ec: [`cos ${D}`], porque: 'Ese sale cuando los cuadrados se restan. Aquí se suman.' }, { ec: [`sen ${D}`], porque: 'Ese es el doble del producto seno por coseno. Arriba hay una suma de cuadrados.' }]
            : [{ ec: [`cos ${D}`], bien: true }, { ec: ['1'], porque: 'Da 1 cuando los cuadrados se suman. Aquí se restan.' }, { ec: [`−cos ${D}`], porque: 'El cuadrado del coseno va primero y con más: el signo no cambia.' }],
          queda: { ec: [...co(k), k === 1 ? '' : '· ', F(suma ? ['1'] : [`cos ${D}`], den)].filter(z => z !== ''), vale: val } },
          { pregunta: '¿Y a qué es igual el denominador?', opciones: [
            { ec: [F('1', '2'), ` sen ${D}`], bien: true },
            { ec: [`sen ${D}`], porque: `sen ${D} es el doble del producto. Aquí el producto no tiene el 2.` },
            { ec: [`2 sen ${D}`], porque: `El producto es la mitad de sen ${D}, no el doble.` }],
          queda: { ec: [`${2 * k} ${r} ${D}`], vale: val } }],
        cierre: { texto: `El 1/2 de abajo pasa arriba como un 2, y ${suma ? `1 entre sen ${D} es csc ${D}` : `cos ${D} entre sen ${D} es cot ${D}`}.` } };
    } };

  const raiz = { id: 'raiz-y-mitad', nombre: 'Una raíz y el ángulo mitad',
    senal: 'Dentro de una raíz hay 1 más o menos un coseno, dividido entre\u00a02.',
    regla: [{ raiz: [F('1 + cos x', '2')] }, ' = |cos(x/2)|', '   ·   ', { raiz: [F('1 − cos x', '2')] }, ' = |sen(x/2)|'],
    generar(rng) {
      const w = rng.moneda() ? 1 : -1, g = rng.elegir([20, 25, 35, 40, 50, 65, 70, 80, 100, 110, 125, 130, 140, 155, 160, 200, 205, 220, 230, 250]), B = 2 * g;
      const n = w > 0 ? 'cos' : 'sen', no = w > 0 ? 'sen' : 'cos', v = (w > 0 ? c : s)(g * rad), val = () => Math.abs(v), S = w > 0 ? '+' : '−', q = g < 90 ? 'I' : g < 180 ? 'II' : 'III';
      const mas = [`${n} ${g}°`], men = [`−${n} ${g}°`], art = w > 0 ? 'el coseno' : 'el seno';
      return { pide: 'Escribe la expresión sin raíz.', clave: `${w}${g}`, vale: val,
        expresion: [{ raiz: [F([m('a', `1 ${S} cos ${B}°`)], '2')] }],
        pasos: [
          { pregunta: 'Sin mirar el signo, ¿qué sale de la raíz?', opciones: [
            { ec: mas, bien: true, marca: 'a' },
            { ec: [`${no} ${g}°`], marca: 'a', porque: `Con el ${w > 0 ? 'más va el coseno' : 'menos va el seno'} del ángulo mitad.` },
            { ec: [`${n} ${B}°`], marca: 'a', porque: `El ángulo se parte en dos: la mitad de ${B}° es ${g}°.` }],
          queda: { ec: [{ abs: mas }], vale: val } },
          { pregunta: '¿Con qué signo queda?', opciones: [
            { ec: v > 0 ? mas : men, bien: true, vale: val },
            { ec: v > 0 ? men : mas, vale: () => -Math.abs(v), porque: `${g}° está en el cuadrante ${q}, donde ${art} es ${v > 0 ? 'positivo' : 'negativo'}. ${v > 0 ? 'Con un menos adelante' : 'Sin un menos adelante'}, saldría un número negativo.` },
            { ec: [`±${n} ${g}°`], porque: 'La raíz de un número es una sola: la que no es negativa. El cuadrante decide el signo.' }],
          queda: { ec: v > 0 ? mas : men, vale: val } }],
        cierre: { texto: v > 0 ? `En el cuadrante ${q}, ${art} es positivo y sale de la raíz tal como está.` : `En el cuadrante ${q}, ${art} es negativo. Con el menos adelante queda un número positivo.` } };
    } };

  return { unidad: 'trigonometria.arcos-multiples', familias: [producto, unoCoseno, degradar, dosVeces, cotTan, triple, raiz].map(conCortes) };
});
