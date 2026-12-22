/* «Ver el camino» de trigonometria.transformaciones-trigonometricas (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const def = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const rad = Math.PI / 180, FN = { sen: Math.sin, cos: Math.cos };
  const m = (marca, ...partes) => ({ marca, partes });
  const F = (n, d) => ({ frac: [n, d] }), rz = n => ({ raiz: [String(n)] });
  const LETRAS = ['x', 'α', 'θ', 'β'], otra = f => (f === 'sen' ? 'cos' : 'sen');
  // Unidad de los ángulos: grados, o múltiplos de una letra. a(n) escribe el ángulo y v(n) lo mide.
  function unidad(rng, grados) {
    if (grados) return { a: n => `${String(n).replace('.', ',')}°`, v: n => () => n * rad, extra: {}, k: '°' };
    const l = rng.elegir(LETRAS); return { a: n => (n === 1 ? l : n % 1 ? `${2 * n === 1 ? '' : 2 * n}${l}/2` : `${n}${l}`), v: n => x => n * x, extra: { letras: [l] }, k: l };
  }
  // Semisuma M y semidiferencia D: los ángulos son M + D y M − D.
  const MEDIOS = [[2, 1], [3, 1], [3, 2], [4, 1], [4, 3], [5, 2], [5, 1], [5, 3], [6, 1]];
  const enGrados = (rng, ms) => { const M = rng.elegir(ms); let D; do D = 5 * rng.entero(1, 7); while (D >= M || M + D > 89 || [30, 45, 60].some(z => z === D || z === M + D || z === M - D)); return [M, D]; };

  // En 360 px, una expresión larga solo se parte después de un signo: nunca entre «sen» y su ángulo ni en medio de un producto.
  const fija = p => (typeof p === 'string' ? p.replace(/ (?!\()/g, '\u00a0') : Array.isArray(p) ? p.map(fija) : p && p.frac ? { frac: p.frac.map(fija) } : p && p.sup ? { sup: p.sup.map(fija) } : p);
  const cortes = ps => ps.flatMap(p => (typeof p === 'string' ? p.split(/ (?=[+−·] (?![^(]*\)))/).flatMap(x => { const z = x.match(/^([+−·]) (.*)$/); return z ? [`\u00a0${z[1]}`, ' ', fija(z[2])] : [fija(x)]; }).filter(Boolean) : p.marca ? { marca: p.marca, partes: cortes(p.partes) } : fija(p)));
  const pega = x => x && x.replace(/(sen|cos|tan|cot|csc)(²?) (?=[\dα-ωx])/g, '$1$2\u00a0').replace(/(\d) (?=(sen|cos|tan|cot|csc)[² \u00a0])/g, '$1\u00a0');
  const conCortes = f => ({ ...f, generar: rng => { const k = f.generar(rng); if (k.expresion) k.expresion = cortes(k.expresion); k.cierre.texto = pega(k.cierre.texto);
    for (const p of k.pasos) { p.pregunta = pega(p.pregunta); if (p.queda && p.queda.ec) p.queda.ec = cortes(p.queda.ec);
      for (const o of p.opciones) { if (o.ec) o.ec = cortes(o.ec); else o.texto = pega(o.texto); if (o.porque) o.porque = pega(o.porque); } }
    return k; } });

  const suma = { id: 'dos-que-se-suman', nombre: 'Una suma de senos o cosenos',
    senal: 'Dos razones iguales, con ángulos distintos, se suman.',
    regla: ['sen α + sen β = 2 sen M cos D', '   ·   ', 'cos α + cos β = 2 cos M cos D', '   ·   ', 'M = ', F('α + β', '2'), ' ,  D = ', F('α − β', '2')],
    generar(rng) {
      const deg = rng.moneda(), u = unidad(rng, deg), [M, D] = deg ? enGrados(rng, [30, 60, 40, 50, 55]) : rng.elegir(MEDIOS), f = rng.elegir(['sen', 'cos']), fn = FN[f], g = rng.moneda();
      const [P, Q] = g ? [M + D, M - D] : [M - D, M + D], a = u.a, val = x => fn(u.v(P)(x)) + fn(u.v(Q)(x)), pr = (h, i) => [`2 ${h} ${a(M)} ${i} ${a(D)}`];
      const v = (h, i, w = 1) => x => w * 2 * FN[h](u.v(M)(x)) * FN[i](u.v(D)(x));
      const nota = deg && (M === 30 || M === 60) ? { raiz: (f === 'sen') === (M === 60) } : null;
      return { pide: 'Escribe la suma como un producto.', clave: `${u.k}${f}${P}-${Q}`, vale: val, ...u.extra, expresion: [m('a', `${f} ${a(P)}`), ' + ', m('b', `${f} ${a(Q)}`)],
        pasos: [
          { pregunta: '¿Qué dos ángulos llevará el producto?', opciones: [
            { texto: `${a(M)} y ${a(D)}`, bien: true },
            { texto: `${a(2 * M)} y ${a(2 * D)}`, porque: 'Esos son la suma y la diferencia de los ángulos. Falta la mitad de cada una.' },
            { texto: `${a(M + D)} y ${a(M - D)}`, porque: 'Esos son los ángulos de la suma. El producto lleva la semisuma y la semidiferencia.' }] },
          { pregunta: '¿Qué producto sale?', opciones: [
            { ec: pr(f, 'cos'), bien: true, vale: val },
            f === 'sen' ? { ec: pr('cos', 'sen'), vale: v('cos', 'sen'), porque: 'Ese sale de una resta de senos. En la suma, el seno se queda con la semisuma.' } : { ec: pr('sen', 'cos'), vale: v('sen', 'cos'), porque: 'Ese sale de una suma de senos. Aquí se suman cosenos.' },
            f === 'sen' ? { ec: pr('cos', 'cos'), vale: v('cos', 'cos'), porque: 'Ese sale de una suma de cosenos. Aquí se suman senos.' } : { ec: pr('sen', 'sen'), vale: v('sen', 'sen'), porque: 'Dos senos salen de una resta de cosenos. Aquí se suman.' }],
          queda: { ec: pr(f, 'cos'), vale: val } }],
        cierre: nota ? { texto: `La semisuma es notable: ${f} ${M}° vale ${nota.raiz ? '√3/2' : '1/2'}.`, ec: [`2 ${f} ${M}° cos ${D}° = `, ...(nota.raiz ? [rz(3), ` cos ${D}°`] : [`cos ${D}°`])] }
          : { texto: 'Ya es un producto: se puede simplificar o igualar a cero factor por factor.' } };
    } };

  const resta = { id: 'dos-que-se-restan', nombre: 'Una resta de senos o cosenos',
    senal: 'Dos razones iguales, con ángulos distintos, se restan.',
    regla: ['sen α − sen β = 2 cos M sen D', '   ·   ', 'cos α − cos β = −2 sen M sen D', '   ·   ', 'M = ', F('α + β', '2'), ' ,  D = ', F('α − β', '2')],
    generar(rng) {
      const deg = rng.moneda(), u = unidad(rng, deg), [M, D] = deg ? enGrados(rng, [30, 60, 40, 50, 55]) : rng.elegir(MEDIOS), f = rng.elegir(['sen', 'cos']), fn = FN[f], g = rng.moneda();
      const [P, Q] = g ? [M + D, M - D] : [M - D, M + D], a = u.a, val = x => fn(u.v(P)(x)) - fn(u.v(Q)(x));
      const h = otra(f), w = (g ? 1 : -1) * (f === 'sen' ? 1 : -1), pr = (i, j, z = 1) => [`${z < 0 ? '−' : ''}2 ${i} ${a(M)} ${j} ${a(D)}`];
      const v = (i, j, z = 1) => x => z * 2 * FN[i](u.v(M)(x)) * FN[j](u.v(D)(x)), sd = `${g ? '' : '−'}${a(D)}`;
      return { pide: 'Escribe la resta como un producto.', clave: `${u.k}${f}${P}-${Q}`, vale: val, ...u.extra, expresion: [m('a', `${f} ${a(P)}`), ' − ', m('b', `${f} ${a(Q)}`)],
        pasos: [
          { pregunta: 'Sin mirar el signo, ¿qué producto sale?', opciones: [
            { ec: pr(h, 'sen'), bien: true },
            f === 'sen' ? { ec: pr('sen', 'cos'), porque: 'Ese sale de una suma de senos. En la resta, las razones se cruzan.' } : { ec: pr('cos', 'cos'), porque: 'Ese sale de una suma de cosenos. La resta de cosenos da dos senos.' },
            f === 'sen' ? { ec: pr('sen', 'sen'), porque: 'Dos senos salen de una resta de cosenos. Aquí se restan senos.' } : { ec: pr('cos', 'sen'), porque: 'Ese sale de una resta de senos. Aquí se restan cosenos.' }] },
          { pregunta: '¿Y con su signo?', opciones: [
            { ec: pr(h, 'sen', w), bien: true, vale: val },
            { ec: pr(h, 'sen', -w), vale: v(h, 'sen', -w), porque: `En el orden de la resta, la semidiferencia es ${sd}.${f === 'cos' ? g ? ' Como la resta de cosenos trae un menos, queda el menos.' : ' La resta de cosenos trae otro menos: los dos se compensan.' : g ? ' Es positiva: no aparece un menos.' : ' Su seno cambia de signo.'}` },
            { ec: [`${w < 0 ? '−' : ''}2 ${h} ${a(D)} sen ${a(M)}`], ...(f === 'cos' ? { ec: [`${w < 0 ? '−' : ''}2 sen ${a(2 * M)} sen ${a(2 * D)}`], vale: x => w * 2 * Math.sin(u.v(2 * M)(x)) * Math.sin(u.v(2 * D)(x)), porque: 'Los ángulos del producto son la semisuma y la semidiferencia: falta la mitad de cada uno.' }
              : { vale: x => w * 2 * Math.cos(u.v(D)(x)) * Math.sin(u.v(M)(x)), porque: `Los ángulos están cambiados: el coseno va con la semisuma, ${a(M)}.` }) }],
          queda: { ec: pr(h, 'sen', w), vale: val } }],
        cierre: { texto: f === 'sen' ? 'En la resta de senos, el coseno se queda con la semisuma.' : 'La resta de cosenos da dos senos, y el signo depende del orden.' } };
    } };

  const fraccion = { id: 'fraccion-de-sumas', nombre: 'Una fracción con los mismos dos ángulos',
    senal: 'Arriba y abajo hay una suma o una resta, y los dos ángulos son los mismos.',
    regla: [F('sen α + sen β', 'cos α + cos β'), ' = tan ', F('α + β', '2'), '   ·   ', F('sen α − sen β', 'cos α + cos β'), ' = tan ', F('α − β', '2')],
    generar(rng) {
      const deg = rng.moneda(), u = unidad(rng, deg), [M, D] = deg ? enGrados(rng, [30, 45, 60, 40, 50]) : rng.elegir(MEDIOS), a = u.a, P = M + D, Q = M - D;
      // [arriba, abajo, factores que quedan]: cada suma es 2 · (razón de M) · (razón de D).
      const S = { ss: [`sen ${a(P)} + sen ${a(Q)}`, 'sen', 'cos'], sr: [`sen ${a(P)} − sen ${a(Q)}`, 'cos', 'sen'], cs: [`cos ${a(P)} + cos ${a(Q)}`, 'cos', 'cos'], cr: [`cos ${a(Q)} − cos ${a(P)}`, 'sen', 'sen'] };
      const [n, d] = rng.elegir([['ss', 'cs'], ['sr', 'cs'], ['cr', 'ss'], ['cr', 'sr'], ['cs', 'ss'], ['cs', 'sr']]).map(k => S[k]);
      const conM = n[1] !== d[1], X = conM ? M : D, Y = conM ? D : M, comun = conM ? n[2] : n[1], queda = conM ? n[1] : n[2], r = queda === 'sen' ? 'tan' : 'cot', no = r === 'tan' ? 'cot' : 'tan';
      const T = (k, z) => x => (k === 'tan' ? Math.tan(u.v(z)(x)) : 1 / Math.tan(u.v(z)(x))), val = T(r, X), pr = z => [`2 ${z[1]} ${a(M)} ${z[2]} ${a(D)}`];
      const VAL = { 30: { tan: [F([rz(3)], '3')], cot: [rz(3)] }, 45: { tan: ['1'], cot: ['1'] }, 60: { tan: [rz(3)], cot: [F([rz(3)], '3')] } }[deg ? X : 0];
      const op = z => (z.includes('+') ? '+' : '−'), junta = `${n[0].slice(0, 3)} ${a(op(n[0]) === '+' ? 2 * M : 2 * D)}`, no45 = deg && X === 45;
      return { pide: VAL ? 'Halla el valor de la expresión.' : 'Reduce la expresión.', clave: `${u.k}${n[0]}${d[0]}`, vale: val, ...u.extra, expresion: [F([m('a', n[0])], [m('b', d[0])])],
        pasos: [
          { pregunta: '¿Qué haces primero?', opciones: [
            { texto: 'Transformar arriba y abajo en productos', bien: true },
            { texto: 'Cancelar término con término, arriba y abajo', porque: 'Solo se cancelan factores. Arriba y abajo hay términos que se suman o se restan.' },
            { texto: `Juntar los ángulos: arriba quedaría ${junta}`, porque: `Las razones no se reparten: ${n[0]} no es ${junta}.` }],
          queda: { ec: [F(pr(n), pr(d))], vale: val } },
          { pregunta: '¿Qué factor se cancela, además del\u00a02?', opciones: [
            { ec: [`${comun} ${a(Y)}`], bien: true },
            { ec: [`${queda} ${a(X)}`], porque: 'Ese factor está solo arriba. Busca el que se repite abajo.' },
            { ec: [`${otra(queda)} ${a(X)}`], porque: 'Ese factor está solo abajo. Busca el que se repite arriba.' }],
          queda: { ec: [F([`${queda} ${a(X)}`], [`${otra(queda)} ${a(X)}`])], vale: val } },
          { pregunta: '¿Qué razón es?', opciones: [
            { ec: [`${r} ${a(X)}`], bien: true, vale: val },
            no45 ? { ec: [`sen ${a(X)}`], vale: () => Math.sin(X * rad), porque: 'Falta dividir entre el coseno.' } : { ec: [`${no} ${a(X)}`], vale: T(no, X), porque: `${no === 'tan' ? 'La tangente es seno entre coseno' : 'La cotangente es coseno entre seno'}. Aquí está al revés.` },
            { ec: [`${r} ${a(Y)}`], ...(deg && X + Y === 90 && no45 ? {} : { vale: T(r, Y) }), porque: `El factor con ${a(Y)} se canceló. Queda ${a(X)}.` }],
          queda: { ec: [`${r} ${a(X)}`], vale: val } }],
        cierre: VAL ? { texto: `Queda una razón notable: la de ${conM ? 'la semisuma' : 'la semidiferencia'}.`, ec: [`${r} ${a(X)} = `, ...VAL[r]] } : { texto: `El factor repetido se fue y quedó una razón de ${conM ? 'la semisuma' : 'la semidiferencia'}.` } };
    } };

  const producto = { id: 'producto-que-se-abre', nombre: 'Un producto que conviene abrir',
    senal: 'Un producto de razones de ángulos distintos, junto a otra razón con la suma o la diferencia de esos ángulos.',
    regla: ['2 sen α cos β = sen(α + β) + sen(α − β)'],
    generar(rng) {
      const deg = rng.entero(1, 3) === 1, u = unidad(rng, deg), a = u.a; let A, B;
      if (deg) do { A = 5 * rng.entero(4, 11); B = 5 * rng.entero(1, 8); } while (B >= A || A + B > 85 || [30, 45, 60].some(z => [A, B, A + B, A - B].includes(z))); else [A, B] = rng.elegir([[2, 1], [3, 1], [4, 1], [3, 2], [5, 1], [5, 2], [4, 3], [5, 3]]);
      const tipo = rng.elegir(['sc', 'cc', 'ss']), f = tipo === 'sc' ? 'sen' : 'cos', fn = FN[f], s1 = a(A + B), s2 = a(A - B), quita = rng.moneda(), vf = z => x => fn(u.v(z)(x));
      const p = { sc: rng.moneda() ? `2 sen ${a(A)} cos ${a(B)}` : `2 cos ${a(B)} sen ${a(A)}`, cc: `2 cos ${a(A)} cos ${a(B)}`, ss: `2 sen ${a(A)} sen ${a(B)}` }[tipo];
      // El producto es x1·f(A+B) + x2·f(A−B); se quita uno y queda el otro.
      const [x1, x2] = tipo === 'ss' ? [-1, 1] : [1, 1], va = quita ? A + B : A - B, qd = quita ? A - B : A + B, wv = quita ? x1 : x2, wq = quita ? x2 : x1;
      const val = x => wq * vf(qd)(x), T = (w, t) => ` ${w > 0 ? '+' : '−'} ${t}`, abre = tipo === 'ss' ? `cos ${s2} − cos ${s1}` : `${f} ${s1} + ${f} ${s2}`, cola = T(-wv, `${f} ${a(va)}`), R = `${wq < 0 ? '−' : ''}${f} ${a(qd)}`;
      return { pide: 'Reduce la expresión.', clave: `${u.k}${p}${quita}`, vale: val, ...u.extra, expresion: [m('a', p), ...cola.match(/^( [+−] )(.*)$/).slice(1).map((z, i) => (i ? m('b', z) : z))],
        pasos: [
          { pregunta: '¿Cómo se abre el producto?', opciones: [
            { ec: [abre], marca: 'a', bien: true },
            tipo === 'ss' ? { ec: [`cos ${s1} − cos ${s2}`], marca: 'a', porque: `En seno por seno va primero el ángulo diferencia, ${s2}.` } : { ec: [`${f} ${s1} − ${f} ${s2}`], marca: 'a', porque: tipo === 'sc' ? 'El menos saldría si el coseno tuviera el ángulo mayor. Aquí ese ángulo lo tiene el seno.' : 'La resta de cosenos sale de seno por seno. Aquí van coseno y coseno.' },
            tipo === 'sc' ? { ec: [`cos ${s1} + cos ${s2}`], marca: 'a', porque: 'Los cosenos salen de dos razones iguales. Seno por coseno da senos.' } : { ec: [`sen ${s1} + sen ${s2}`], marca: 'a', porque: `Los senos salen de seno por coseno. Aquí van ${tipo === 'cc' ? 'dos cosenos' : 'dos senos'}, y eso da cosenos.` }],
          queda: { ec: [abre, cola], vale: val } },
          { pregunta: '¿Qué queda?', opciones: [
            { ec: [R], bien: true, vale: val },
            { ec: [`${wv < 0 ? '−' : ''}${f} ${a(va)}`], vale: x => wv * vf(va)(x), porque: 'Ese término aparece con más y con menos: se anula.' },
            { ec: [`${wq < 0 ? '−' : ''}2 ${f} ${a(qd)}`], vale: x => 2 * wq * vf(qd)(x), porque: 'El 2 se usó al abrir el producto. El término queda una sola vez.' }],
          queda: { ec: [R], vale: val } }],
        cierre: { texto: 'Al abrir el producto apareció el mismo término con el signo contrario.' } };
    } };

  const parejas = { id: 'el-mismo-promedio', nombre: 'Parejas con el mismo promedio',
    senal: 'Tres o cuatro senos o cosenos que se suman, con los ángulos repartidos a los dos lados de un mismo promedio.',
    regla: ['sen x + sen 5x = 2 sen 3x cos 2x', '   ·   ', '3x es el promedio de x y 5x'],
    generar(rng) {
      const tipo = rng.elegir(['tres', 'cuatro', 'fraccion']), deg = rng.entero(1, 3) === 1, u = unidad(rng, deg), a = u.a, f = tipo === 'fraccion' ? 'sen' : rng.elegir(['sen', 'cos']), fn = FN[f];
      let M, D, E = 0;
      if (deg) { do { M = 5 * rng.entero(6, 10); D = 5 * rng.entero(2, 7); E = 5 * rng.entero(1, 5); } while (D >= M || M + D > 85 || E >= D); } else [M, D, E] = rng.elegir(tipo === 'cuatro' ? [[4, 3, 1], [3, 2, 1], [5, 3, 1], [5, 4, 2], [5, 4, 1], [6, 4, 2]] : [[2, 1], [3, 2], [3, 1], [4, 2], [4, 3], [5, 2], [5, 3], [4, 1]]);
      const fv = (z, h = fn) => x => h(u.v(z)(x)), dos = `2 ${f} ${a(M)} cos ${a(D)}`, x2 = `2 cos ${a(D)}`;
      const L = tipo === 'cuatro' ? [M - D, M - E, M + E, M + D] : [M - D, M, M + D], t = z => `${f} ${a(z)}`, pr = (p, q) => a((p + q) / 2);
      const desord = tipo === 'tres' && rng.moneda() ? [L[1], L[2], L[0]] : tipo === 'cuatro' && rng.moneda() ? [L[1], L[0], L[3], L[2]] : L;
      const sumaDe = h => desord.map(z => `${h} ${a(z)}`).join(' + '), base = { ...u.extra, pide: 'Reduce la expresión a un producto.', clave: `${u.k}${f}${tipo}${desord}` };
      if (tipo === 'cuatro') {
        const val = x => L.reduce((s, z) => s + fv(z)(x), 0), par = (p, q, r, s) => `${t(p)} con ${t(q)}, y ${t(r)} con ${t(s)}`, [l1, l2, l3, l4] = L;
        const mal = (p, q, r, s) => ({ texto: par(p, q, r, s), porque: `Sus promedios son ${pr(p, q)} y ${pr(r, s)}: distintos. Los extremos van con los extremos.` });
        return { ...base, vale: val, expresion: [sumaDe(f)], pasos: [
          { pregunta: '¿Qué parejas tienen el mismo promedio?', opciones: [{ texto: par(l1, l4, l2, l3), bien: true }, mal(l1, l2, l3, l4), mal(l1, l3, l2, l4)],
            queda: { ec: [m('a', dos), ' + ', m('b', `2 ${f} ${a(M)} cos ${a(E)}`)], vale: val } },
          { pregunta: '¿Qué factor común sacas?', opciones: [
            { ec: [`2 ${f} ${a(M)}`], bien: true }, { ec: ['2'], porque: `El 2 se repite, pero hay algo más que está en los dos términos: ${f} ${a(M)}.` }, { ec: [`2 cos ${a(D)}`], porque: `cos ${a(D)} está en un solo término. Busca lo que se repite.` }],
          queda: { ec: [`2 ${f} ${a(M)} (cos ${a(D)} + cos ${a(E)})`], vale: val } }],
        cierre: { texto: 'El paréntesis es otra suma de cosenos: se transforma igual y todo queda como un producto.' } };
      }
      const extremos = { texto: `${tipo === 'fraccion' ? `Las de ${a(M - D)} y ${a(M + D)}` : `${t(M - D)} y ${t(M + D)}`}`, bien: true };
      const mal = (p, q) => ({ texto: tipo === 'fraccion' ? `Las de ${a(p)} y ${a(q)}` : `${t(p)} y ${t(q)}`, porque: `Su promedio es ${pr(p, q)}, y ningún término tiene ese ángulo. No aparece un factor común.` });
      const elige = { pregunta: tipo === 'fraccion' ? '¿Qué razones juntas, arriba y abajo?' : '¿Qué dos términos juntas primero?', opciones: [extremos, mal(M - D, M), mal(M, M + D)] };
      if (tipo === 'fraccion') {
        const val = x => Math.tan(u.v(M)(x)), par = h => `${h} ${a(M)}`, ter = h => [`2 ${h} ${a(M)} cos ${a(D)} + ${h} ${a(M)}`];
        return { ...base, pide: 'Reduce la expresión.', vale: val, expresion: [F([sumaDe('sen')], [sumaDe('cos')])], pasos: [
          { ...elige, queda: { ec: [F(ter('sen'), ter('cos'))], vale: val } },
          { pregunta: '¿Qué factor sacas arriba, y cuál abajo?', opciones: [
            { texto: `Arriba ${par('sen')} y abajo ${par('cos')}`, bien: true },
            { texto: `Arriba y abajo, ${x2}`, porque: `${x2} multiplica a un solo término en cada lado. El factor tiene que estar en los dos.` },
            { texto: `Arriba y abajo, ${par('sen')}`, porque: `Abajo no hay ${par('sen')}: los dos términos llevan ${par('cos')}.` }],
          queda: { ec: [F([`sen ${a(M)} (2 cos ${a(D)} + 1)`], [`cos ${a(M)} (2 cos ${a(D)} + 1)`])], vale: val } },
          { pregunta: '¿Qué queda al cancelar el paréntesis?', opciones: [
            { ec: [`tan ${a(M)}`], bien: true, vale: val }, ...(deg && M === 45 ? [{ ec: ['tan 90°'], porque: 'El ángulo que queda es el promedio, no su doble.' }] : [{ ec: [`cot ${a(M)}`], vale: x => 1 / val(x), porque: 'Arriba quedó el seno y abajo, el coseno.' }]),
            { ec: [`tan ${a(3 * M)}`], porque: 'Los ángulos no se suman: el que queda es el promedio.' }], queda: { ec: [`tan ${a(M)}`], vale: val } }],
        cierre: { texto: 'El promedio de los extremos es el ángulo del medio, y por eso todo se factoriza.' } };
      }
      const val = x => L.reduce((s, z) => s + fv(z)(x), 0);
      return { ...base, vale: val, expresion: [sumaDe(f)], pasos: [
        { ...elige, queda: { ec: [m('a', dos), ' + ', m('b', t(M))], vale: val } },
        { pregunta: '¿Qué factor común sacas?', opciones: [
          { ec: [t(M)], bien: true }, { ec: [`2 ${f} ${a(M)}`], porque: 'El 2 está en un solo término. El otro no lo tiene.' }, { ec: [`cos ${a(D)}`], porque: `cos ${a(D)} está en un solo término. Busca lo que se repite.` }].filter((o, i, l) => l.findIndex(z => z.ec[0] === o.ec[0]) === i),
        queda: { ec: [`${t(M)} (2 cos ${a(D)} + 1)`], vale: val } }],
      cierre: { texto: 'El promedio de los extremos es el ángulo del medio, y por eso hay factor común.' } };
    } };

  const notable = { id: 'promedio-notable', nombre: 'Dos que promedian un ángulo notable',
    senal: 'Varios términos en grados que no son notables, pero dos de ellos promedian 30°, 60° o 120°.',
    regla: ['cos 80° + cos 40° = 2 cos 60°\u00a0cos\u00a020°', '   ·   ', '2 cos 60° = 1'],
    generar(rng) {
      const t = rng.elegir([
        { M: 60, f: 'cos', op: 1, r: 'cos', w: 1 }, { M: 120, f: 'cos', op: 1, r: 'cos', w: -1 }, { M: 30, f: 'sen', op: 1, r: 'cos', w: 1 }, { M: 60, f: 'sen', op: -1, r: 'sen', w: 1 }]);
      const { M, f, op, r, w } = t, z = rng.elegir([1, -1]), ajeno = rng.moneda(), SI = [0, 30, 45, 60, 75, 90, 105, 120, 135, 150]; let d, e;
      // El tercer término: uno cualquiera que no se junta con nadie, o la cofunción de lo que sale (y entonces se anula o se duplica).
      do { d = rng.elegir([5, 8, 10, 12, 14, 16, 20, 25]); e = ajeno ? rng.entero(6, 84) : f === r ? 90 - d : d; }
      while (ajeno && ((e + M + d) % 2 || e === d || e === 90 - d || [30, 45, 60, M + d, M - d].includes(e) || [M + d, M - d].some(g => SI.includes((g + e) / 2) || SI.includes(Math.abs(g - e) / 2))));
      const f3 = ajeno ? f : otra(f), tercero = `${f3} ${e}°`, P = M + d, Q = M - d, S = z > 0 ? '+' : '−';
      const una = `${r} ${d}°`, val = () => w * FN[r](d * rad) + z * FN[f3](e * rad), dos = `${f} ${P}° ${op > 0 ? '+' : '−'} ${f} ${Q}°`, res = `${w < 0 ? '−' : ''}${una}`, delante = z > 0 && rng.moneda();
      const prod = `2 ${M === 30 ? 'sen' : 'cos'} ${M}° ${una}`, doble = !ajeno && w + z !== 0, vm = M === 30 ? 'sen 30° vale 1/2' : M === 60 ? 'cos 60° vale 1/2' : 'cos 120° vale −1/2';
      const mal = g => ({ texto: `${f} ${g}° y ${tercero}`, porque: ajeno ? `Su semisuma es ${(g + e) / 2}°, que no es un ángulo notable. Busca otra pareja.` : 'Uno es seno y el otro es coseno. Primero mira los dos que tienen la misma razón.' });
      return { pide: 'Reduce la expresión.', clave: `${M}${f}${d}-${e}${z}${delante}`, vale: val,
        expresion: delante ? [m('c', tercero), ' + ', m('a', dos)] : [m('a', dos), ` ${S} `, m('c', tercero)],
        pasos: [
          { pregunta: '¿Qué dos términos juntas primero?', opciones: [{ texto: `${f} ${P}° y ${f} ${Q}°`, bien: true }, mal(P), mal(Q)],
            queda: { ec: delante ? [`${tercero} + ${prod}`] : [`${prod} ${S} ${tercero}`], vale: val } },
          { pregunta: `¿A qué se reduce ${prod}?`, opciones: [
            { ec: [res], bien: true },
            doble ? { ec: [w < 0 ? '−' : '', F('1', '2'), ` ${una}`].filter(x => x !== ''), porque: `${vm}, pero adelante hay un 2: los dos números se cancelan.` } : { ec: [`${w < 0 ? '−' : ''}2 ${una}`], porque: `${vm}: ese medio se cancela con el 2.` },
            { ec: [`${w < 0 ? '' : '−'}${una}`], porque: M === 120 ? 'cos 120° es negativo: el producto lleva un menos.' : `${M === 30 ? 'sen 30°' : 'cos 60°'} es positivo: no aparece un menos.` }],
          queda: { ec: delante ? [tercero, ` ${w < 0 ? '−' : '+'} ${una}`] : [`${res} ${S} ${tercero}`], vale: val } }],
        cierre: ajeno ? { texto: `${f === 'sen' && op < 0 ? 'La resta' : 'La suma'} se redujo a una sola razón: de tres términos quedan dos.` }
          : { texto: `${f === r ? `Como los ángulos suman 90°, ${tercero} es igual a ${una}. ` : ''}${doble ? 'Los dos términos son iguales y se juntan.' : 'Los dos términos se anulan.'}`, ec: [`${delante ? `${tercero} ${w < 0 ? '−' : '+'} ${una}` : `${res} ${S} ${tercero}`} = ${doble ? `${w < 0 ? '−' : ''}2 ${una}` : '0'}`] } };
    } };

  const cadena = { id: 'seno-de-ayuda', nombre: 'El seno de ayuda',
    senal: 'Un producto de solo cosenos, con ángulos que se van duplicando.',
    regla: ['cos x · cos 2x · cos 4x = ', F('sen 8x', '8 sen x')],
    generar(rng) {
      const caso = rng.elegir([{ g: 20, n: 3, v: '1/8' }, { g: 40, n: 3, v: '−1/8' }, { g: 36, n: 2, v: '1/4' }, { l: 1 }, { l: 1 }, { l: 2 }, { g: 10, n: 3 }, { g: 5, n: 3 }, { g: 7, n: 2 }, { g: 11, n: 2 }]);
      const u = unidad(rng, !caso.l), a = u.a, A = caso.g || caso.l, n = caso.n || rng.entero(2, 3), N = 2 ** n, ks = [1, 2, 4].slice(0, n), ang = z => a(A * z);
      const val = x => ks.reduce((p, z) => p * Math.cos(u.v(A * z)(x)), 1), orden = rng.barajar(ks), c = z => `cos ${ang(z)}`, resto = ks.slice(1).map(c).join(' · ');
      const ult = ks[n - 1], raro = n === 3 ? { ec: [`sen ${ang(2)}`], porque: `Junta cos ${ang(2)} y cos ${ang(4)}, pero cos ${ang(1)} queda suelto. Empieza por el ángulo menor.` } : { ec: [`sen ${ang(2)}`], porque: `Se junta con cos ${ang(2)}, pero cos ${ang(1)} queda suelto. Empieza por el ángulo menor.` };
      const vq = (p, q, k) => x => Math.sin(u.v(A * p)(x)) / (k * Math.sin(u.v(A * q)(x)));
      return { pide: caso.v ? 'Halla el valor de la expresión.' : 'Reduce la expresión a una fracción.', clave: `${u.k}${A}-${orden}`, vale: val, ...u.extra, expresion: [orden.map(c).join(' · ')],
        pasos: [
          { pregunta: '¿Qué factor pones arriba y abajo?', opciones: [
            { ec: [`sen ${ang(1)}`], bien: true }, raro,
            { ec: [`cos ${ang(1)}`], porque: 'Dos cosenos del mismo ángulo no dan el seno del doble. Falta un seno.' }],
          queda: { ec: [F([`sen ${ang(1)} · ${c(1)}`], [`sen ${ang(1)}`]), ` · ${resto}`], vale: val } },
          { pregunta: `¿A qué es igual sen ${ang(1)} · ${c(1)}?`, opciones: [
            { ec: [F('1', '2'), ` sen ${ang(2)}`], bien: true },
            { ec: [`sen ${ang(2)}`], porque: `sen ${ang(2)} es el doble de ese producto: falta el medio.` },
            { ec: [F('1', '2'), ` sen ${ang(1)}`], porque: 'Al juntarse seno y coseno, el ángulo se duplica.' }],
          queda: { ec: [F([`sen ${ang(2)}`], [`2 sen ${ang(1)}`]), ` · ${resto}`], vale: val } },
          { pregunta: '¿Qué queda al repetir hasta el último coseno?', opciones: [
            { ec: [F(`sen ${ang(N)}`, `${N} sen ${ang(1)}`)], bien: true, vale: val },
            { ec: [F(`sen ${ang(N)}`, `${n === 3 ? 6 : 2} sen ${ang(1)}`)], vale: vq(N, 1, n === 3 ? 6 : 2), porque: n === 3 ? 'Los tres 2 se multiplican: 2 · 2 · 2 es 8.' : 'Cada coseno deja un 2 abajo, y aquí hay dos cosenos.' },
            { ec: [F(`sen ${ang(ult)}`, `${N} sen ${ang(1)}`)], vale: vq(ult, 1, N), porque: `Falta duplicar una vez más: sen ${ang(ult)} todavía se junta con cos ${ang(ult)}.` }],
          queda: { ec: [F(`sen ${ang(N)}`, `${N} sen ${ang(1)}`)], vale: val } }],
        cierre: caso.v ? { texto: `El seno de ${ang(N)} es ${caso.v[0] === '−' ? `el opuesto del de ${ang(1)}: se cancelan y queda un menos.` : `igual al de ${ang(1)}, y los dos se cancelan.`}`, ec: [F(`sen ${ang(N)}`, `${N} sen ${ang(1)}`), ' = ', ...(caso.v[0] === '−' ? ['−'] : []), F('1', String(N))] } : { texto: 'Cada coseno dejó un 2 abajo y duplicó el ángulo de arriba.' } };
    } };

  return { unidad: 'trigonometria.transformaciones-trigonometricas', familias: [suma, resta, fraccion, producto, parejas, notable, cadena].map(conCortes) };
});
