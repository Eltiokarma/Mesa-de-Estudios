/* «Ver el camino» de trigonometria.razones-trigonometricas-agudas (docs/ver-el-camino.md). Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino, RAD = Math.PI / 180;
  const R = { sen: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x) };
  const CO = { sen: 'cos', cos: 'sen', tan: 'cot', cot: 'tan', sec: 'csc', csc: 'sec' }, REC = { sen: 'csc', csc: 'sen', cos: 'sec', sec: 'cos', tan: 'cot', cot: 'tan' };
  const LADOS = { sen: ['CO', 'H'], cos: ['CA', 'H'], tan: ['CO', 'CA'], cot: ['CA', 'CO'], sec: ['H', 'CA'], csc: ['H', 'CO'] };
  const EL = { sen: 'el seno', cos: 'el coseno', tan: 'la tangente', cot: 'la cotangente', sec: 'la secante', csc: 'la cosecante' }, sin = f => EL[f].slice(3);
  const NOM = { CO: 'el cateto opuesto', CA: 'el cateto adyacente', H: 'la hipotenusa' };
  const g = (f, a) => R[f](a * RAD);
  const m = (marca, ...partes) => ({ marca, partes });
  const F = (n, d) => ({ frac: [n, d] }), RZ = n => ({ raiz: [String(n)] });
  // Un espacio que no se corta entre la razón y su ángulo; el renglón se parte después del signo.
  const ra = (f, a) => `${f}\u00a0${a}°`, op = z => `\u00a0${z}\u2005`;
  const TERNOS = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [20, 21, 29], [21, 20, 29]];
  // Valores exactos de las razones notables, con su escritura.
  const NOT = [['sen', 30, ['1', '2']], ['cos', 60, ['1', '2']], ['sen', 60, [RZ(3), '2']], ['cos', 30, [RZ(3), '2']], ['sen', 45, [RZ(2), '2']], ['tan', 60, [RZ(3)]], ['tan', 30, [RZ(3), '3']], ['tan', 45, ['1']]].map(([f, a, v]) => ({ f, a, v: g(f, a), ec: v.length === 2 ? [F([v[0]], v[1])] : v }));

  const dibuja = { id: 'dibuja-el-triangulo', nombre: 'Un dato basta para dibujar el triángulo',
    senal: 'Dan una sola razón de un ángulo agudo y piden otra.',
    regla: ['sen θ = ', F('CO', 'H'), '   ·   ', 'cos θ = ', F('CA', 'H'), '   ·   ', 'tan θ = ', F('CO', 'CA')],
    generar(rng) {
      const [co, ca, h] = rng.elegir(TERNOS), f = rng.elegir(['sen', 'cos', 'tan']), pd = rng.elegir(['sen', 'cos', 'tan', 'cot', 'sec', 'csc'].filter(z => z !== f && z !== REC[f]));
      const L = { CO: co, CA: ca, H: h }, SEG = { CO: ['B', 'C'], CA: ['A', 'C'], H: ['A', 'B'] }, DI = { CO: 'frente a θ', CA: 'junto a θ', H: 'en la hipotenusa' };
      const p = { A: [0, 0], C: [ca, 0], B: [ca, co] }, [k1, k2] = LADOS[f], n = L[k1], d = L[k2], falta = ['CO', 'CA', 'H'].find(z => z !== k1 && z !== k2), x = L[falta];
      const pone = (y, z) => ({ texto: `${n} ${DI[y]} y ${d} ${DI[z]}`, dibuja: [{ seg: SEG[y], largo: String(n) }, { seg: SEG[z], largo: String(d) }] });
      const otra = f === 'sen' ? 'cos' : 'sen', T = f === 'tan', [a, b] = LADOS[pd].map(z => L[z]), H = falta === 'H';
      return { pide: `θ es agudo y ${d}\u00a0${f}\u00a0θ\u00a0=\u00a0${n}. Halla ${pd}\u00a0θ.`, clave: `${co}-${ca}-${f}-${pd}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'C'] }, { seg: ['C', 'B'] }, { seg: ['A', 'B'] }, { recto: ['A', 'C', 'B'] }, { ang: ['C', 'A', 'B'], t: 'θ' }] },
        pasos: [
          { pregunta: `¿Dónde pones ${n} y ${d}?`, opciones: [{ ...pone(k1, k2), bien: true },
            { ...pone(k2, k1), porque: T ? `Así la tangente de θ sería ${d}/${n}. De ${d} tan θ = ${n} sale tan θ = ${n}/${d}.` : `La hipotenusa es el lado más largo. De ${d} ${f} θ = ${n} sale ${f} θ = ${n}/${d}.` },
            { ...pone(LADOS[otra][0], 'H'), porque: `Con esos lados, ${n}/${d} sería ${EL[otra]}. El dato es ${EL[f]}: divide ${NOM[k1]} entre ${NOM[k2]}.` }],
          queda: { dibuja: pone(k1, k2).dibuja } },
          { pregunta: '¿Cuánto mide el lado que falta?', opciones: [
            { texto: `${x}, por Pitágoras`, bien: true },
            { texto: `${Math.abs(d - n)}, la resta de los otros dos`, porque: 'Los lados no se restan: se restan o se suman sus cuadrados.' },
            { texto: `${n + d}, la suma de los otros dos`, porque: H ? 'La hipotenusa es más corta que ir por los dos catetos.' : 'Sería más largo que la hipotenusa, y un cateto nunca lo es.' }],
          queda: { dibuja: [{ seg: SEG[falta], largo: String(x) }] } },
          { pregunta: `¿Cuánto vale ${pd} θ?`, opciones: [
            { ec: [F(String(a), String(b))], bien: true },
            { ec: [F(String(b), String(a))], porque: `Es${EL[REC[pd]].startsWith('la') ? 'a' : 'e'} es ${EL[REC[pd]]}, su recíproca. ${EL[pd][0].toUpperCase()}${EL[pd].slice(1)} divide ${NOM[LADOS[pd][0]]} entre ${NOM[LADOS[pd][1]]}.` },
            (z => ({ ec: [F(String(L[LADOS[z][0]]), String(L[LADOS[z][1]]))], porque: `Es${EL[z].startsWith('la') ? 'a' : 'e'} es ${EL[z]} de θ. ${REC[pd] === CO[pd] ? `${EL[pd][0].toUpperCase()}${EL[pd].slice(1)} no usa la hipotenusa.` : 'Mira desde el ángulo cuál es el lado opuesto.'}` }))(REC[pd] === CO[pd] ? otra : CO[pd])],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }] } }],
        cierre: { texto: 'Con dos lados y Pitágoras quedan listas las seis razones de θ.', ec: [`${pd} θ = `, F(String(a), String(b))] },
        comprobar: () => { const t = G.angulo(p.C, p.A, p.B) * RAD; return Math.abs(d * R[f](t) - n) < 1e-9 && Math.abs(R[pd](t) - a / b) < 1e-9; } };
    } };

  const mitad = { id: 'mitad-del-angulo', nombre: 'La mitad de un ángulo',
    senal: 'Conoces los lados de un triángulo rectángulo y piden una razón de la mitad de un ángulo.',
    regla: ['tan ', F('θ', '2'), ' = ', F('CO', 'CA + H')],
    generar(rng) {
      const [a, b, c] = rng.elegir([...TERNOS.filter(t => t[1] < 1.8 * t[0]), [6, 8, 10], [8, 6, 10], [9, 12, 15], [12, 9, 15]]), cot = rng.moneda(), f = cot ? 'cot' : 'tan';
      const p = { A: [0, 0], C: [b, 0], B: [b, a], D: [-c, 0], M: [b, a * b / (b + c)] }; p.P = G.pie(p.C, p.A, p.B);
      const q = (n, d) => (cot ? F(String(d), String(n)) : F(String(n), String(d))), mcd = (x, y) => (y ? mcd(y, x % y) : x), k = mcd(a, b + c), [u, w] = cot ? [(b + c) / k, a / k] : [a / k, (b + c) / k];
      return { pide: `θ es el ángulo A del triángulo ABC. Halla ${f}(θ/2).`, clave: `${a}-${b}-${f}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'C'], largo: String(b) }, { seg: ['C', 'B'], largo: String(a) }, { seg: ['A', 'B'], largo: String(c) }, { recto: ['A', 'C', 'B'] }, { ang: ['C', 'A', 'B'], t: 'θ' }] },
        pasos: [
          { pregunta: '¿Qué trazas para que aparezca θ/2?', opciones: [
            { texto: 'Prolongar CA hasta D, con AD\u00a0=\u00a0AB', bien: true, dibuja: [{ seg: ['A', 'D'] }, { seg: ['D', 'B'] }] },
            { texto: 'La bisectriz de A, hasta el lado BC', dibuja: [{ seg: ['A', 'M'] }], porque: 'También sale, pero antes hay que hallar en qué partes queda cortado BC. Prolongando no hace falta.' },
            { texto: 'La altura desde C, hasta el lado AB', dibuja: [{ seg: ['C', 'P'] }, { recto: ['C', 'P', 'A'] }], porque: 'En los triángulos nuevos vuelve a salir θ entero. La mitad no aparece.' }],
          queda: { dibuja: [{ seg: ['A', 'D'], largo: String(c), punteado: true }, { seg: ['D', 'B'], punteado: true }] } },
          { pregunta: '¿Cuánto mide el ángulo D?', opciones: [
            { ec: [F('θ', '2')], bien: true },
            { ec: ['θ'], porque: 'θ queda por fuera del triángulo ABD: es la suma de sus ángulos D y B, que son iguales.' },
            { ec: ['90° − θ'], porque: 'Eso mide el ángulo B del triángulo ABC, no el ángulo D.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'D'] }, { ang: ['A', 'D', 'B'], t: 'θ/2' }] } },
          { pregunta: `¿Cuánto vale ${f}(θ/2) en el triángulo DBC?`, opciones: [
            { ec: [q(a, `${b} + ${c}`)], bien: true },
            { ec: [q(a, c)], porque: `El cateto que toca a D es DC completo, no solo DA. Mide ${c} más ${b}.` },
            { ec: [q(a, b)], porque: `Esa es la ${cot ? 'cotangente' : 'tangente'} de θ, en el triángulo ABC. Desde D, el cateto adyacente es DC.` }] }],
        cierre: { texto: 'Al copiar la hipotenusa sobre la prolongación sale un isósceles, y con él, la mitad del ángulo.', ec: [`${f} `, F('θ', '2'), ' = ', q(a, `${b} + ${c}`), ' = ', ...(w === 1 ? [String(u)] : [F(String(u), String(w))])] },
        comprobar: () => Math.abs(G.angulo(p.C, p.D, p.B) * 2 - G.angulo(p.C, p.A, p.B)) < 1e-9 && Math.abs(R[f](G.angulo(p.C, p.A, p.B) * RAD / 2) - u / w) < 1e-9 };
    } };

  const LIBRES = [10, 15, 18, 20, 22, 25, 35, 40, 48, 50, 55, 65, 70, 72, 75, 80];
  const reciprocas = { id: 'reciprocas-dan-uno', nombre: 'Recíprocas que dan 1',
    senal: 'En un producto hay dos razones recíprocas del mismo ángulo.',
    regla: ['sen θ · csc θ = 1', '   ·   ', 'cos θ · sec θ = 1', '   ·   ', 'tan θ · cot θ = 1'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan', 'cot', 'sec', 'csc']), r = REC[f], a = rng.elegir(LIBRES), N = rng.elegir(NOT), k = rng.elegir([1, 2, 3, 4, 5]), kk = k === 1 ? '' : `${k}\u00a0`;
      const v = k * N.v, [y, z] = rng.barajar(NOT.filter(q => Math.abs(q.v - N.v) > 1e-9)).filter((q, i, l) => l.findIndex(o => Math.abs(o.v - q.v) < 1e-9) === i).slice(0, 2), mid = ra(N.f, N.a);
      const mal = o => ({ ec: o.ec, vale: () => k * o.v, porque: `Es${EL[o.f].startsWith('la') ? 'a' : 'e'} es ${EL[o.f]} de ${o.a}°. Aquí se busca ${EL[N.f]} de ${N.a}°.` });
      const no = `Son ángulos distintos: ese producto no se simplifica. Busca el mismo ángulo en dos razones.`;
      // El resultado en su forma más simple: k por la razón notable.
      const [nu, de] = N.ec[0].frac ? [N.ec[0].frac[0][0], +N.ec[0].frac[1]] : [N.ec[0], 1], q = k % de ? 1 : de, k2 = k / q, d2 = de / q;
      const ar = nu === '1' ? [String(k2)] : k2 === 1 ? [nu] : [String(k2), nu], fin = d2 === 1 ? ar : [F(ar, String(d2))];
      return { pide: 'Calcula el valor exacto, sin calculadora.', clave: `${f}${a}${N.f}${N.a}${k}`, vale: () => v,
        expresion: [`${kk}${ra(f, a)}${op('·')}${mid}${op('·')}${ra(r, a)}`],
        pasos: [
          { pregunta: '¿Qué dos razones juntas?', opciones: [
            { ec: [`${ra(f, a)}  y  ${ra(r, a)}`], bien: true }, { ec: [`${ra(f, a)}  y  ${mid}`], porque: no }, { ec: [`${mid}  y  ${ra(r, a)}`], porque: no }] },
          { pregunta: '¿Cuánto vale ese producto?', opciones: [
            { ec: ['1'], bien: true, vale: () => v },
            { ec: ['0'], vale: () => 0, porque: 'Un número por su recíproco da 1. Daría 0 si se restaran dos cantidades iguales.' },
            { ec: [{ sup: [f, '2'] }, ` ${a}°`], vale: () => v * g(f, a) ** 2, porque: `Eso sale de multiplicar ${EL[f]} por ${EL[f].startsWith('la') ? 'ella misma' : 'él mismo'}. La otra razón es ${EL[r]}.` }],
          queda: { ec: [`${kk}${mid}`], vale: () => v } },
          { pregunta: `¿Cuánto vale ${mid}?`, opciones: [{ ec: N.ec, bien: true, vale: () => v }, mal(y), mal(z)],
          queda: { ec: fin, vale: () => v } }],
        cierre: { texto: `No hace falta saber cuánto vale ${ra(f, a)}: se va con su recíproca.`, ec: fin } };
    } };

  const cofuncion = { id: 'complementarios-se-cambian', nombre: 'Dos ángulos que suman 90°',
    senal: 'Hay dos ángulos que suman 90°, con seno en uno y coseno en el otro, u otra pareja de cofunciones.',
    regla: ['sen θ = cos(90° − θ)', '   ·   ', 'tan θ = cot(90° − θ)', '   ·   ', 'sec θ = csc(90° − θ)'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan', 'cot', 'sec', 'csc']), c = CO[f], a = rng.elegir(LIBRES), b = 90 - a, primero = rng.moneda(), mas = rng.moneda();
      let x, y; do { x = rng.entero(2, 9); y = rng.entero(2, 9); } while (mas && x * y === x + y);   // 2 y 2: el producto vale lo mismo que la suma
      const M = mas ? x : x + y, N = mas ? y : x, res = mas ? M + N : M - N;   // M f a ± N c b, siempre positivo
      const s = mas ? '+' : '−', w = mas ? 1 : -1, v = (M * g(f, a) + w * N * g(c, b)) / g(f, a);
      const arr = seg => (primero || !mas ? [`${M} ${ra(f, a)} ${s} ${N} `, seg] : [`${N} `, seg, ` ${s} ${M} ${ra(f, a)}`]), con = z => (M * g(f, a) + w * N * z) / g(f, a);
      return { pide: 'Calcula el valor exacto, sin calculadora.', clave: `${f}${a}${M}${N}${s}${primero}`, vale: () => v,
        expresion: [F(arr(ra(c, b)), [ra(f, a)])],
        pasos: [
          { pregunta: `¿Qué ves en ${a}° y ${b}°?`, opciones: [
            { texto: 'Suman 90°: son complementarios', bien: true },
            { texto: `Se llevan ${Math.abs(a - b)}°, así que resto los ángulos`, porque: 'La resta de los ángulos no lleva a ninguna regla. Prueba sumándolos.' },
            { texto: 'No son notables: falta un dato', porque: 'No hace falta su valor. Alcanza con que las dos razones se puedan escribir igual.' }] },
          { pregunta: `¿Qué pones en lugar de ${ra(c, b)}?`, opciones: [
            { ec: [ra(f, a)], bien: true, vale: () => con(g(f, a)) },
            { ec: [ra(c, a)], vale: () => con(g(c, a)), porque: 'Cambiaste el ángulo, pero no la razón. Con el complemento cambian los dos.' },
            { ec: [ra(f, b)], vale: () => con(g(f, b)), porque: 'Cambiaste la razón, pero no el ángulo. Con la cofunción cambian los dos.' }],
          queda: { ec: [F(arr(ra(f, a)), [ra(f, a)])], vale: () => con(g(f, a)) } },
          { pregunta: '¿Qué queda al juntar y simplificar?', opciones: [
            { ec: [String(res)], bien: true, vale: () => res },
            { ec: [`${res} ${ra(f, a)}`], vale: () => res * g(f, a), porque: `${ra(f, a)} también está abajo, y se cancela.` },
            mas ? { ec: [String(M * N)], vale: () => M * N, porque: 'Son términos semejantes que se suman: se suman los números, no se multiplican.' } : { ec: [String(M + N)], vale: () => M + N, porque: 'Entre los dos términos hay un signo menos: los números se restan.' }],
          queda: { ec: [String(res)], vale: () => res } }],
        cierre: { texto: `${ra(c, b)} y ${ra(f, a)} son el mismo número, así que arriba hay términos semejantes.` } };
    } };

  const cadena = { id: 'cadena-de-tangentes', nombre: 'Una cadena de tangentes',
    senal: 'Un producto largo de tangentes, con ángulos que suman 90° de dos en dos.',
    regla: ['tan θ · tan(90° − θ) = 1'],
    generar(rng) {
      const f = rng.elegir(['tan', 'tan', 'cot']), [a, b] = rng.barajar([5, 10, 12, 15, 18, 20, 25, 28, 35, 40]).slice(0, 2).sort((x, y) => x - y), md = rng.elegir([45, 45, 30, 60]);
      const l = [a, b, md, 90 - b, 90 - a].sort((x, y) => x - y), v = l.reduce((t, x) => t * g(f, x), 1), N = NOT.find(z => z.f === 'tan' && z.a === (f === 'tan' ? md : 90 - md));
      const prod = q => [l.map(x => (x === 90 - a && q ? ra(CO[f], a) : ra(f, x))).join(op('·'))], q = 90 - a, resto = v / g(f, q);
      return { pide: 'Calcula el producto, sin calculadora.', clave: `${f}${l.join('-')}`, vale: () => v,
        expresion: prod(false),
        pasos: [
          { pregunta: '¿Cómo agrupas los factores?', opciones: [
            { texto: `En parejas que suman 90°: ${a}° con ${q}°`, bien: true },
            { texto: `En orden, como están: ${l[0]}° con ${l[1]}°`, porque: `Suman ${l[0] + l[1]}°, y con esa suma no hay nada que cambiar. Busca el complemento de ${a}°.` },
            { texto: `Todos juntos: ${ra(f, l.reduce((x, y) => x + y, 0))}`, porque: `Un producto de ${sin(f)}s no es ${EL[f]} de la suma de los ángulos.` }] },
          { pregunta: `¿Qué pones en lugar de ${ra(f, q)}?`, opciones: [
            { ec: [ra(CO[f], a)], bien: true, vale: () => resto * g(CO[f], a) },
            { ec: [ra(CO[f], q)], vale: () => resto * g(CO[f], q), porque: 'Cambiaste la razón, pero no el ángulo. Con la cofunción cambian los dos.' },
            { ec: [ra(f, a)], vale: () => resto * g(f, a), porque: 'Cambiaste el ángulo, pero no la razón. Con el complemento cambian los dos.' }],
          queda: { ec: prod(true), vale: () => resto * g(CO[f], a) } },
          { pregunta: `Cada pareja da 1. ¿Cuánto vale todo el producto?`, opciones: [
            { ec: N.ec, bien: true, vale: () => N.v },
            { ec: ['2 + ', ...N.ec], vale: () => 2 + N.v, porque: 'Las parejas se multiplican, no se suman: 1 por 1 sigue siendo 1.' },
            { ec: ['0'], vale: () => 0, porque: 'Las parejas no desaparecen: valen 1, y un factor 1 no cambia el producto.' }],
          queda: { ec: N.ec, vale: () => N.v } }],
        cierre: { texto: `Queda solo el factor sin pareja, ${ra(f, md)}, que es notable.` } };
    } };

  const igualdad = { id: 'razon-igual-a-cofuncion', nombre: 'Una razón igual a su cofunción',
    senal: 'Seno igual a coseno, tangente igual a cotangente o secante igual a cosecante, con ángulos agudos distintos.',
    regla: ['sen α = cos β', '   ·   ', 'α + β = 90°'],
    generar(rng) {
      const f = rng.elegir(['sen', 'cos', 'tan', 'cot', 'sec', 'csc']), c = CO[f]; let x, a, b, k, d;
      do { x = rng.entero(4, 24); a = rng.entero(1, 4); k = rng.entero(1, 4); b = 5 * rng.entero(-4, 8); d = 90 - (a + k) * x - b; } while (b === 0 || d === 0 || Math.abs(d) > 45 || a * x + b < 8 || a * x + b > 82 || a * x + b === 45);
      const an = (n, z) => `${n === 1 ? '' : n}x\u00a0${z < 0 ? '−' : '+'}\u00a0${Math.abs(z)}°`, A = an(a, b), B = an(k, d);
      return { pide: 'Los dos ángulos son agudos. Halla\u00a0x.', clave: `${f}${a}${b}${k}${d}`,
        expresion: [`${f}(${A}) = ${c}(${B})`],
        pasos: [
          { pregunta: '¿Qué tienen que cumplir los dos ángulos?', opciones: [
            { texto: 'Suman 90°', bien: true },
            { texto: 'Son iguales', porque: `Serían iguales si a los dos lados estuviera ${EL[f]}. Aquí hay una razón y su cofunción.` },
            { texto: 'Suman 180°', porque: 'Dos ángulos agudos nunca llegan a 180°.' }] },
          { pregunta: '¿Qué ecuación escribes?', opciones: [
            { ec: [`(${A}) + (${B}) = 90°`], bien: true },
            { ec: [`${A} = ${B}`], porque: 'Esa ecuación iguala los ángulos. Lo que sabes es cuánto suman.' },
            { ec: [`(${A}) − (${B}) = 90°`], porque: 'Dos ángulos agudos no pueden diferenciarse en 90°: el que falta para 90° se suma.' }],
          queda: { ec: [`${A} + ${B} = 90°`] } }],
        cierre: { texto: `Los ángulos salen de ${a * x + b}° y ${k * x + d}°: son agudos y suman 90°.`, ec: [`x = ${x}°`] },
        comprobar: () => { const lee = z => Camino.evaluar([z], { x: x * RAD }); return Math.abs(lee(`${f}(${A})`) - lee(`${c}(${B})`)) < 1e-9 && [A, B].every(z => lee(z) > 0 && lee(z) < Math.PI / 2); } };
    } };

  return { unidad: 'trigonometria.razones-trigonometricas-agudas', familias: [dibuja, reciprocas, cofuncion, igualdad, cadena, mitad] };
});
