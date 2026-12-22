/* «Ver el camino» de trigonometria.arcos-compuestos (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const s = Math.sin, c = Math.cos, t = Math.tan, rad = Math.PI / 180, R3 = Math.sqrt(3);
  const m = (marca, ...partes) => ({ marca, partes });
  const F = (n, d) => ({ frac: [n, d] }), rz = n => ({ raiz: [String(n)] });
  const LETRAS = ['x', 'α', 'θ', 'β'];
  const NOTABLES = [30, 45, 60, 90];
  // Valores exactos que se muestran en los cierres.
  const SEN = { 30: [F('1', '2')], 45: [F([rz(2)], '2')], 60: [F([rz(3)], '2')], 90: ['1'] };
  const COS = { 30: SEN[60], 45: SEN[45], 60: SEN[30], 90: ['0'] };
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));

  // En 360 px, una expresión larga solo se parte después de un signo: nunca entre «sen» y su ángulo ni en medio de un producto.
  const fija = p => (typeof p === 'string' ? p.replace(/ /g, '\u00a0') : Array.isArray(p) ? p.map(fija) : p && p.frac ? { frac: p.frac.map(fija) } : p && p.sup ? { sup: p.sup.map(fija) } : p);
  const cortes = ps => ps.flatMap(p => (typeof p === 'string' ? p.split(/ (?=[+−·] )/).flatMap(x => { const z = x.match(/^([+−·]) (.*)$/); return z ? [`\u00a0${z[1]}`, ' ', fija(z[2])] : [fija(x)]; }).filter(Boolean) : p.marca ? { marca: p.marca, partes: cortes(p.partes) } : fija(p)));
  const pega = x => x && x.replace(/(sen|cos|tan|cot|csc)(²?) (?=[\dα-ωx])/g, '$1$2\u00a0').replace(/(\d) (?=(sen|cos|tan|cot|csc)[² \u00a0])/g, '$1\u00a0');
  const conCortes = f => ({ ...f, generar: rng => { const k = f.generar(rng); if (k.expresion) k.expresion = cortes(k.expresion); k.cierre.texto = pega(k.cierre.texto);
    for (const p of k.pasos) { p.pregunta = pega(p.pregunta); if (p.queda && p.queda.ec) p.queda.ec = cortes(p.queda.ec);
      for (const o of p.opciones) { if (o.ec) o.ec = cortes(o.ec); else o.texto = pega(o.texto); if (o.porque) o.porque = pega(o.porque); } }
    return k; } });

  // Dos ángulos que no son notables y cuya suma (o resta) sí lo es; o dos múltiplos de una letra.
  function pareja(rng, w, conLetra) {
    if (conLetra) {
      const l = rng.elegir(LETRAS), [p, q] = rng.elegir([[2, 1], [3, 1], [4, 1], [3, 2], [5, 2], [4, 3], [5, 1], [5, 3]]), k = n => (n === 1 ? l : `${n}${l}`), r = p + w * q;
      return { A: k(p), B: k(q), R: k(r), r, l, fA: x => p * x, fB: x => q * x, k: `${l}${p}${q}` };
    }
    const r = rng.elegir([30, 60]); let b, a; // 45° no: ahí el seno y el coseno valen lo mismo
    do { b = rng.entero(7, 28); a = r - w * b; } while (a < 7 || a <= b || NOTABLES.includes(a) || a + b === 90);
    return { A: `${a}°`, B: `${b}°`, R: `${r}°`, r, a, b, fA: () => a * rad, fB: () => b * rad, k: `${a}-${b}` };
  }

  const cruz = { id: 'productos-cruzados', nombre: 'Seno con coseno, cruzados',
    senal: 'Dos productos con los mismos dos ángulos, y cada producto junta un seno con un coseno.',
    regla: ['sen α cos β ± cos α sen β = sen(α ± β)'],
    generar(rng) {
      const w = rng.moneda() ? 1 : -1, S = w > 0 ? '+' : '−', N = w > 0 ? '−' : '+', letra = rng.moneda(), v = pareja(rng, w, letra), { A, B, R } = v;
      const val = x => s(v.fA(x)) * c(v.fB(x)) + w * c(v.fA(x)) * s(v.fB(x));
      const uno = rng.moneda() ? `sen ${A} cos ${B}` : `cos ${B} sen ${A}`, dos = rng.moneda() ? `cos ${A} sen ${B}` : `sen ${B} cos ${A}`;
      return { pide: letra ? 'Reduce la expresión.' : 'Halla el valor de la expresión.', clave: `${v.k}${w}${uno[0]}${dos[0]}`, vale: val, ...(letra ? { letras: [v.l] } : {}),
        expresion: [m('a', uno), ` ${S} `, m('b', dos)],
        pasos: [
          { pregunta: '¿De dónde sale este desarrollo?', opciones: [
            { ec: [`sen(${A} ${S} ${B})`], bien: true, vale: val },
            { ec: [`sen(${A} ${N} ${B})`], vale: x => s(v.fA(x) - w * v.fB(x)), porque: `El seno conserva el signo: entre los dos productos hay un ${w > 0 ? 'más' : 'menos'}.` },
            { ec: [`cos(${A} ${N} ${B})`], vale: x => c(v.fA(x) - w * v.fB(x)), porque: 'El coseno junta coseno con coseno y seno con seno. Aquí cada producto mezcla las dos razones.' }],
          queda: { ec: [`sen(${A} ${S} ${B})`], vale: val } },
          { pregunta: '¿Qué queda?', opciones: [
            { ec: [`sen ${R}`], bien: true, vale: val },
            { ec: [`sen ${A} ${S} sen ${B}`], vale: x => s(v.fA(x)) + w * s(v.fB(x)), porque: 'El seno no se reparte entre los dos ángulos. Primero se hace la cuenta del paréntesis.' },
            letra ? (v.r === 1 ? { ec: [`sen ${v.l} · cos ${v.l}`], vale: x => s(x) * c(x), porque: 'El desarrollo entero se vuelve una sola razón. Ya no queda un producto.' }
              : { ec: [`${v.r} sen ${v.l}`], vale: x => v.r * s(x), porque: `El ${v.r} multiplica al ángulo, no al seno.` })
              : { ec: [`cos ${R}`], vale: () => c(v.r * rad), porque: `El desarrollo es de un seno, así que queda el seno de ${R}.` }],
          queda: { ec: [`sen ${R}`], vale: val } }],
        cierre: letra ? { texto: 'Los dos productos se juntaron en un solo seno.' } : { texto: 'Los ángulos sueltos no son notables, pero el que resulta sí.', ec: [`sen ${R} = `, ...SEN[v.r]] } };
    } };

  const iguales = { id: 'productos-parejos', nombre: 'Coseno con coseno, seno con seno',
    senal: 'Un producto de dos cosenos junto a un producto de dos senos, con los mismos dos ángulos.',
    regla: ['cos α cos β ∓ sen α sen β = cos(α ± β)'],
    generar(rng) {
      const w = rng.moneda() ? 1 : -1, S = w > 0 ? '+' : '−', N = w > 0 ? '−' : '+', letra = rng.moneda(), v = pareja(rng, w, letra), { A, B, R } = v;
      const val = x => c(v.fA(x)) * c(v.fB(x)) - w * s(v.fA(x)) * s(v.fB(x));
      const cc = rng.moneda() ? `cos ${A} cos ${B}` : `cos ${B} cos ${A}`, ss = rng.moneda() ? `sen ${A} sen ${B}` : `sen ${B} sen ${A}`;
      // La resta de ángulos lleva un más, así que los senos también pueden ir primero.
      const alReves = w < 0 && rng.moneda();
      return { pide: letra ? 'Reduce la expresión.' : 'Halla el valor de la expresión.', clave: `${v.k}${w}${cc}${ss}${alReves}`, vale: val, ...(letra ? { letras: [v.l] } : {}),
        expresion: alReves ? [m('b', ss), ' + ', m('a', cc)] : [m('a', cc), ` ${N} `, m('b', ss)],
        pasos: [
          { pregunta: '¿De dónde sale este desarrollo?', opciones: [
            { ec: [`cos(${A} ${S} ${B})`], bien: true, vale: val },
            { ec: [`cos(${A} ${N} ${B})`], vale: x => c(v.fA(x) - w * v.fB(x)), porque: `En el coseno el signo va al revés: el ${w > 0 ? 'menos' : 'más'} entre los productos viene de una ${w > 0 ? 'suma' : 'resta'} de ángulos.` },
            { ec: [`sen(${A} ${S} ${B})`], vale: x => s(v.fA(x) + w * v.fB(x)), porque: 'El seno mezcla un seno y un coseno en cada producto. Aquí van coseno con coseno y seno con seno.' }],
          queda: { ec: [`cos(${A} ${S} ${B})`], vale: val } },
          { pregunta: '¿Qué queda?', opciones: [
            { ec: [`cos ${R}`], bien: true, vale: val },
            { ec: [`cos ${A} ${S} cos ${B}`], vale: x => c(v.fA(x)) + w * c(v.fB(x)), porque: 'El coseno no se reparte entre los dos ángulos. Primero se hace la cuenta del paréntesis.' },
            letra ? (v.r === 1 ? { ec: [`cos ${v.l} · sen ${v.l}`], vale: x => s(x) * c(x), porque: 'El desarrollo entero se vuelve una sola razón. Ya no queda un producto.' }
              : { ec: [`${v.r} cos ${v.l}`], vale: x => v.r * c(x), porque: `El ${v.r} multiplica al ángulo, no al coseno.` })
              : { ec: [`sen ${R}`], vale: () => s(v.r * rad), porque: `El desarrollo es de un coseno, así que queda el coseno de ${R}.` }],
          queda: { ec: [`cos ${R}`], vale: val } }],
        cierre: letra ? { texto: 'Los dos productos se juntaron en un solo coseno.' } : { texto: 'Los ángulos sueltos no son notables, pero el que resulta sí.', ec: [`cos ${R} = `, ...COS[v.r]] } };
    } };

  const disfraz = { id: 'desarrollo-disfrazado', nombre: 'El desarrollo con un factor cambiado',
    senal: 'Dos productos con tres ángulos distintos, y dos de esos ángulos suman 90°.',
    regla: ['sen(90° − α) = cos α', '   ·   ', 'cos(90° − α) = sen α'],
    generar(rng) {
      const w = rng.moneda() ? 1 : -1, v = pareja(rng, w, false), { a, b } = v, deSeno = rng.moneda();
      const S = (deSeno ? w > 0 : w < 0) ? '+' : '−', N = S === '+' ? '−' : '+';
      // Factores del desarrollo: [razón, grados, marca].
      const fs = deSeno ? [['sen', a, 'a'], ['cos', b, 'b'], ['cos', a, 'c'], ['sen', b, 'd']] : [['cos', a, 'a'], ['cos', b, 'b'], ['sen', a, 'c'], ['sen', b, 'd']];
      const i = rng.entero(0, 3), otra = r => (r === 'sen' ? 'cos' : 'sen'), esc = ([r, g]) => `${r} ${g}°`, comp = ([r, g, k]) => [otra(r), 90 - g, k];
      const ver = fs.map((f, j) => (j === i ? comp(f) : f)), ang = fs[i][1];
      const val = () => (deSeno ? s(v.r * rad) : c(v.r * rad));
      const junto = l => [m(l[0][2], esc(l[0])), ' ', m(l[1][2], esc(l[1])), ` ${S} `, m(l[2][2], esc(l[2])), ' ', m(l[3][2], esc(l[3]))];
      // Los otros factores también tienen cofunción, pero cambiarlos trae un ángulo que no está.
      const malos = rng.barajar([0, 1, 2, 3].filter(j => j !== i && 90 - fs[j][1] !== ang && fs[j][1] !== ang)).slice(0, 2);
      const opMal = j => ({ texto: `${esc(ver[j])} por ${esc(comp(ver[j]))}`, marca: ver[j][2], porque: `La igualdad es cierta, pero trae ${90 - ver[j][1]}°, un ángulo que no está en los productos. El que sobra es ${90 - ang}°.` });
      const nom = deSeno ? 'sen' : 'cos', no = deSeno ? 'cos' : 'sen', W = w > 0 ? '+' : '−', Wn = w > 0 ? '−' : '+';
      return { pide: 'Halla el valor de la expresión.', clave: `${a}-${b}-${w}-${deSeno}-${i}`, vale: val, expresion: junto(ver),
        pasos: [
          { pregunta: '¿Qué factor cambias?', opciones: [
            { texto: `${esc(ver[i])} por ${esc(fs[i])}`, marca: ver[i][2], bien: true }, ...malos.map(opMal)],
          queda: { ec: junto(fs), vale: val } },
          { pregunta: '¿De dónde sale este desarrollo?', opciones: [
            { ec: [`${nom}(${a}° ${W} ${b}°)`], bien: true, vale: val },
            { ec: [`${nom}(${a}° ${Wn} ${b}°)`], vale: () => (deSeno ? s : c)((a - w * b) * rad), porque: deSeno ? 'El seno conserva el signo que hay entre los productos.' : 'En el coseno, el signo entre los productos es el contrario al de los ángulos.' },
            { ec: [`${no}(${a}° ${W} ${b}°)`], vale: () => (deSeno ? c : s)(v.r * rad), porque: deSeno ? 'El coseno junta coseno con coseno. Aquí cada producto mezcla las dos razones.' : 'El seno mezcla las dos razones en cada producto. Aquí van coseno con coseno y seno con seno.' }],
          queda: { ec: [`${nom} ${v.r}°`], vale: val } }],
        cierre: { texto: 'Con el factor cambiado, los dos productos usan los mismos dos ángulos.', ec: [`${nom} ${v.r}° = `, ...(deSeno ? SEN : COS)[v.r]] } };
    } };

  const tangente = { id: 'uno-y-raiz-de-tres', nombre: 'El 1 y la √3 son tangentes',
    senal: 'Una fracción con una tangente arriba y abajo, y un 1 o una √3 sueltos.',
    regla: ['1 = tan 45°', '   ·   ', rz(3), ' = tan 60°'],
    generar(rng) {
      const w = rng.moneda() ? 1 : -1, S = w > 0 ? '+' : '−', N = w > 0 ? '−' : '+', g = rng.elegir([45, 60]), T = g === 45 ? 1 : R3;
      const letra = rng.moneda(), l = rng.elegir(LETRAS); let b; do b = rng.entero(6, 27); while (NOTABLES.includes(g + w * b));
      const B = letra ? l : `${b}°`, fB = letra ? x => x : () => b * rad, val = x => t(g * rad + w * fB(x)), G0 = `tan ${g}°`;
      const nombre = g === 45 ? 'del 1 de arriba' : 'de √3';
      const giro = rng.moneda() && w > 0; // En la suma, la tangente puede ir primero.
      const arriba = p => (giro ? [`tan ${B} + `, m('a', p)] : [m('a', p), ` ${S} tan ${B}`]);
      return { pide: letra ? 'Reduce la expresión a una sola tangente.' : 'Escribe la expresión como una sola tangente.', clave: `${g}${w}${B}${giro}`, vale: val, valores: () => [[0.37], [1.13], [2.2]], ...(letra ? { letras: [l] } : {}),
        expresion: [F(arriba(g === 45 ? '1' : rz(3)), g === 45 ? [`1 ${N} tan ${B}`] : [`1 ${N} `, m('a', rz(3)), ` tan ${B}`])],
        pasos: [
          { pregunta: `¿Qué escribes en lugar ${nombre}?`, opciones: [
            { ec: [G0], marca: 'a', bien: true },
            ...(g === 45 ? [{ ec: ['tan 90°'], marca: 'a', porque: 'La tangente de 90° no existe. La que vale 1 es la de 45°.' },
              { ec: ['sen 90°'], marca: 'a', porque: 'También vale 1, pero arriba hay una tangente. Con dos tangentes aparece una fórmula.' }]
              : [{ ec: ['tan 30°'], marca: 'a', porque: 'La tangente de 30° es más chica que 1. La que vale √3 es la de 60°.' },
                { ec: ['2 sen 60°'], marca: 'a', porque: 'También vale √3, pero la acompaña una tangente. Con dos tangentes aparece una fórmula.' }])],
          queda: { ec: [F(arriba(G0), [`1 ${N} ${G0} · tan ${B}`])], vale: val } },
          { pregunta: '¿De dónde sale esta fracción?', opciones: [
            { ec: [`tan(${g}° ${S} ${B})`], bien: true, vale: val },
            { ec: [`tan(${g}° ${N} ${B})`], vale: x => t(g * rad - w * fB(x)), porque: 'El signo de los ángulos es el de arriba, en el numerador. Abajo va el contrario.' },
            { ec: [`tan ${g}° ${S} tan ${B}`], vale: x => T + w * t(fB(x)), porque: 'Eso es solo el numerador. El denominador también cuenta.' }],
          queda: { ec: [`tan(${g}° ${S} ${B})`], vale: val } }],
        cierre: letra ? { texto: `Con ${g === 45 ? 'el 1' : '√3'} escrito como tangente, toda la fracción es una sola razón.` } : { texto: 'Toda la fracción es la tangente de un solo ángulo.', ec: [`tan(${g}° ${S} ${b}°) = tan ${g + w * b}°`] } };
    } };

  const V = { // Valores exactos de los ángulos que se parten.
    sen: { 15: [F([rz(6), ' − ', rz(2)], '4')], 75: [F([rz(6), ' + ', rz(2)], '4')], 105: [F([rz(6), ' + ', rz(2)], '4')] },
    cos: { 15: [F([rz(6), ' + ', rz(2)], '4')], 75: [F([rz(6), ' − ', rz(2)], '4')], 105: [F([rz(2), ' − ', rz(6)], '4')] },
    tan: { 15: ['2 − ', rz(3)], 75: ['2 + ', rz(3)], 105: ['−2 − ', rz(3)] } };
  const partir = { id: 'partir-el-angulo', nombre: 'Partir el ángulo en dos notables',
    senal: 'Piden una razón de 15°, 75° o 105°: no son notables, pero salen de juntar dos que sí.',
    regla: ['75° = 45° + 30°', '   ·   ', '15° = 45° − 30°'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan']), o = rng.elegir([
        { g: 75, a: 45, b: 30, w: 1, no: [['70° + 5°', 'Suma 75°, pero no conoces las razones de 70° ni las de 5°.'], ['60° + 15°', 'Suma 75°, pero 15° tampoco es notable: quedas en el mismo problema.']] },
        { g: 15, a: 45, b: 30, w: -1, no: [['10° + 5°', 'Suma 15°, pero ninguno de los dos es notable.'], ['75° − 60°', 'Da 15°, pero 75° tampoco es notable: quedas en el mismo problema.']] },
        { g: 15, a: 60, b: 45, w: -1, no: [['20° − 5°', 'Da 15°, pero no conoces las razones de 20° ni las de 5°.'], ['90° − 75°', 'Da 15°, pero 75° tampoco es notable: quedas en el mismo problema.']] },
        { g: 105, a: 60, b: 45, w: 1, no: [['100° + 5°', 'Suma 105°, pero no conoces las razones de 100° ni las de 5°.'], ['90° + 15°', 'Suma 105°, pero 15° tampoco es notable: quedas en el mismo problema.']] }]);
      const { g, a, b, w } = o, S = w > 0 ? '+' : '−', N = w > 0 ? '−' : '+', fn = { sen: s, cos: c, tan: t }, val = () => fn[f](g * rad), P = (x, y, z, k, q = S) => [`${x} ${a}° ${y} ${b}° ${q} ${z} ${a}° ${k} ${b}°`];
      const des = f === 'sen' ? P('sen', 'cos', 'cos', 'sen') : f === 'cos' ? P('cos', 'cos', 'sen', 'sen', N) : [F([`tan ${a}° ${S} tan ${b}°`], [`1 ${N} tan ${a}° · tan ${b}°`])];
      const rep = { ec: [`${f} ${a}° ${S} ${f} ${b}°`], vale: () => fn[f](a * rad) + w * fn[f](b * rad), porque: `${f === 'tan' ? 'La tangente' : f === 'sen' ? 'El seno' : 'El coseno'} no se reparte entre los dos ángulos.` };
      const mal = f === 'sen' ? { ec: P('sen', 'cos', 'cos', 'sen', N), vale: () => s((a - w * b) * rad), porque: 'El seno conserva el signo de los ángulos. Este desarrollo lo cambia.' }
        : f === 'cos' ? { ec: P('cos', 'cos', 'sen', 'sen', S), vale: () => c((a - w * b) * rad), porque: 'El coseno lleva el signo contrario al de los ángulos.' }
          : { ec: [F([`tan ${a}° ${S} tan ${b}°`], [`1 ${S} tan ${a}° · tan ${b}°`])], porque: 'El denominador lleva el signo contrario al del numerador.' };
      return { pide: 'Halla el valor exacto.', clave: `${f}${g}${a}`, vale: val, expresion: [`${f} `, m('a', `${g}°`)],
        pasos: [
          { pregunta: `¿Cómo partes ${g}°?`, opciones: [{ ec: [`${a}° ${S} ${b}°`], marca: 'a', bien: true }, ...o.no.map(([x, porque]) => ({ ec: [x], marca: 'a', porque }))],
            queda: { ec: [`${f}(${a}° ${S} ${b}°)`], vale: val } },
          { pregunta: '¿Cuál es el desarrollo?', opciones: [{ ec: des, bien: true, vale: val }, rep, mal], queda: { ec: des, vale: val } }],
        cierre: { texto: 'Ahora todas las razones son de ángulos notables: se reemplazan y se opera.', ec: [`${f} ${g}° = `, ...V[f][g]] } };
    } };

  const onda = { id: 'seno-mas-coseno', nombre: 'Seno más coseno, una sola onda',
    senal: 'Un seno y un coseno del mismo ángulo, sin exponentes, cada uno con su número.',
    regla: ['a sen x + b cos x = R sen(x + φ)', '   ·   ', 'R = ', { raiz: [{ sup: ['a', '2'] }, ' + ', { sup: ['b', '2'] }] }],
    generar(rng) {
      const l = rng.elegir(LETRAS), k = rng.entero(1, 4), w = rng.moneda() ? 1 : -1, S = w > 0 ? '+' : '−';
      const tipo = rng.elegir([30, 45, 60]), dos = tipo === 45;
      const nk = (n, q) => (q === 1 ? (n === 1 ? [] : [String(n)]) : n === 1 ? [rz(q)] : [String(n), rz(q)]); // n√q, sin escribir el 1
      const val = x => (dos ? k * Math.SQRT2 : 2 * k) * s(x + w * tipo * rad);
      const ca = nk(k, tipo === 30 ? 3 : 1), cb = nk(k, tipo === 60 ? 3 : 1), Rr = dos ? nk(k, 2) : [String(2 * k)], Rt = dos ? `${k === 1 ? '' : k}√2` : String(2 * k);
      const con = (n, r) => [...n, n.length ? ` ${r} ${l}` : `${r} ${l}`];
      const lados = `Los catetos ${dos ? `${k} y ${k}` : `${k} y ${k === 1 ? '' : k}√3`} dan la hipotenusa ${Rt}.`;
      const fr = q => (q === 1 ? F('1', '2') : F([rz(q)], '2')), fa = fr(tipo === 30 ? 3 : tipo === 45 ? 2 : 1), fb = fr(tipo === 60 ? 3 : tipo === 45 ? 2 : 1);
      const otro = dos ? 30 : 90 - tipo;
      return { pide: `Halla el mayor valor de la expresión cuando ${l} toma cualquier valor.`, clave: `${l}${k}${w}${tipo}`, vale: val,
        expresion: [m('a', ...con(ca, 'sen')), ` ${S} `, m('b', ...con(cb, 'cos'))],
        pasos: [
          { pregunta: '¿Qué número sacas como factor?', opciones: [
            { ec: Rr, bien: true },
            { ec: dos ? [String(2 * k)] : [String(k), ' + ', ...nk(k, 3)], porque: `Es la suma de los dos números. ${lados} Con esa sí salen un seno y un coseno.` },
            { ec: dos ? [String(k)] : nk(k, 3), porque: `Adentro, ${dos ? 'cada razón quedaría multiplicada' : 'una razón quedaría multiplicada'} por 1, y así no sale el desarrollo de una suma. ${lados}` }],
          queda: { ec: [...Rr, '(', m('c', fa), ` sen ${l} ${S} `, m('d', fb), ` cos ${l})`], vale: val } },
          { pregunta: 'Esos números son el coseno y el seno de un ángulo. ¿Cuál?', opciones: [
            { ec: [`${tipo}°`], bien: true },
            { ec: [`${otro}°`], porque: dos ? 'En 30° el seno y el coseno son distintos. Aquí los dos números son iguales.' : `En ${otro}° están cambiados. El número que va con sen ${l} es el coseno del ángulo que buscas.` },
            { ec: [dos ? '60°' : '45°'], porque: dos ? 'En 60° el seno y el coseno son distintos. Aquí los dos números son iguales.' : 'En 45° el seno y el coseno son iguales. Aquí los dos números son distintos.' }],
          queda: { ec: [...Rr, `(cos ${tipo}° sen ${l} ${S} sen ${tipo}° cos ${l})`], vale: val } },
          { pregunta: '¿De dónde sale el paréntesis?', opciones: [
            { ec: [`sen(${l} ${S} ${tipo}°)`], bien: true },
            { ec: [`cos(${l} ${S} ${tipo}°)`], porque: 'El coseno junta coseno con coseno y seno con seno. Aquí van cruzados.' },
            { ec: [`sen ${l} ${S} sen ${tipo}°`], porque: 'Falta multiplicar cada seno por el coseno del otro ángulo.' }],
          queda: { ec: [...Rr, ` sen(${l} ${S} ${tipo}°)`], vale: val } }],
        cierre: { texto: `Un seno llega como máximo a 1, así que el mayor valor es ${Rt}.` } };
    } };

  const mira = { id: 'angulo-de-mira', nombre: 'El ángulo de mira',
    senal: 'Desde un punto P se ve un segmento AB, y piden la tangente del ángulo θ con que se ve.',
    regla: ['tan(α ± β) = ', F('tan α ± tan β', '1 ∓ tan α · tan β')],
    generar(rng) {
      const tipo = rng.elegir(['entre', 'debajo', 'encima']); let a, b, e, d, p, q, den;
      do {
        d = rng.entero(4, 9); b = rng.entero(tipo === 'debajo' ? 4 : 2, 6); a = b + rng.entero(tipo === 'entre' ? 4 : 3, 7);
        e = tipo === 'entre' ? rng.entero(b + 2, a - 2) : tipo === 'debajo' ? rng.entero(2, b - 2) : a + rng.entero(2, 3);
        p = Math.abs(a - e); q = Math.abs(b - e); den = tipo === 'entre' ? d * d - p * q : d * d + p * q;
      } while (den < 6 || p === q || a > 12 || mcd(d * (a - b), den) < 2);
      const n = d * (a - b), k = mcd(n, den), suma = tipo === 'entre', r = den === k ? [String(n / k)] : [F(String(n / k), String(den / k))];
      const pt = { O: [0, 0], A: [0, a], B: [0, b], Q: [d, 0], P: [d, e], H: [0, e] };
      pt.T = G.pie(pt.A, pt.P, pt.B); pt.K = G.corte(pt.P, G.suma(pt.P, G.suma(G.por(G.resta(pt.A, pt.P), 1 / G.dist(pt.A, pt.P)), G.por(G.resta(pt.B, pt.P), 1 / G.dist(pt.B, pt.P)))), pt.A, pt.B);
      const fr = (x, y) => { const z = mcd(x, y); return y === z ? String(x / z) : `${x / z}/${y / z}`; };
      const enc = { entre: 'H cae entre A y B: α queda a un lado de PH y β, al otro. Juntos forman θ.', debajo: 'H cae fuera de AB, así que un ángulo contiene al otro. El mayor es α.', encima: 'H cae fuera de AB, así que un ángulo contiene al otro. El mayor es β.' }[tipo];
      const [M, Me] = tipo === 'encima' ? ['β', 'α'] : ['α', 'β'], bien = { entre: 'θ = α + β', debajo: 'θ = α − β', encima: 'θ = β − α' }[tipo], S = suma ? '+' : '−', N = suma ? '−' : '+';
      return { pide: 'OA y QP son perpendiculares a OQ. Halla tan θ.', clave: `${a}-${b}-${e}-${d}`,
        figura: { puntos: pt, gira: false, dibujo: [{ seg: ['O', 'Q'], largo: String(d) }, { seg: ['Q', 'P'], largo: String(e) }, { seg: ['O', 'B'], largo: String(b) }, { seg: ['B', 'A'], largo: String(a - b) }, { seg: ['P', 'A'] }, { seg: ['P', 'B'] }, { recto: ['Q', 'O', 'A'] }, { recto: ['O', 'Q', 'P'] }, { ang: ['A', 'P', 'B'], t: 'θ' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'PH, perpendicular a la recta OA', bien: true, dibuja: [{ seg: ['P', 'H'] }, ...(tipo === 'encima' ? [{ seg: ['A', 'H'], punteado: true }] : [])] },
            { texto: 'AT, perpendicular a la recta PB', dibuja: [{ seg: ['A', 'T'] }], porque: 'AT queda inclinada, y los datos están sobre OA, QP y OQ. No sabes cuánto miden AT ni PT.' },
            { texto: 'La bisectriz PK de θ', dibuja: [{ seg: ['P', 'K'] }], porque: 'Parte θ en dos mitades, pero no forma un triángulo rectángulo con lados conocidos.' }],
          queda: { dibuja: [{ seg: ['P', 'H'], largo: String(d) }, { recto: ['P', 'H', 'O'] }, ...(tipo === 'encima' ? [{ seg: ['A', 'H'], punteado: true }] : [])] } },
          { pregunta: 'Si α = ∠APH y β = ∠BPH, ¿cuánto es θ?', opciones: ['θ = α + β', 'θ = α − β', 'θ = β − α'].map(x => (x === bien ? { ec: [x], bien: true } : { ec: [x], porque: enc })),
            queda: { dibuja: [{ poli: ['P', 'H', tipo === 'encima' ? 'B' : 'A'] }] } },
          { pregunta: '¿Cómo hallas tan θ?', opciones: [
            { ec: [F(`tan ${M} ${S} tan ${Me}`, `1 ${N} tan ${M} · tan ${Me}`)], bien: true },
            { ec: [F(`tan ${M} ${S} tan ${Me}`, `1 ${S} tan ${M} · tan ${Me}`)], porque: 'El denominador lleva el signo contrario al del numerador.' },
            { ec: [`tan ${M} ${S} tan ${Me}`], porque: 'La tangente no se reparte entre los dos ángulos: falta dividir entre el denominador.' }] }],
        cierre: { texto: `En los triángulos rectángulos con ángulo recto en H, tan\u00a0α\u00a0=\u00a0${fr(p, d)} y tan\u00a0β\u00a0=\u00a0${fr(q, d)}.`, ec: ['tan θ = ', ...r] },
        comprobar: () => Math.abs(Math.tan(G.angulo(pt.A, pt.P, pt.B) * rad) - n / den) < 1e-9 };
    } };

  return { unidad: 'trigonometria.arcos-compuestos', familias: [cruz, iguales, partir, tangente, mira, onda, disfraz].map(conCortes) };
});
