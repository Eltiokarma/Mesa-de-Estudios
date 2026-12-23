/* «Ver el camino» de geometria.triangulos (docs/ver-el-camino.md). Formato en nucleo/camino.js. Contenido propio. */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/camino.js') : root.Camino);
  if (nodo) module.exports = def; else (root.Caminos = root.Caminos || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, function (Camino) {
  'use strict';
  const { G } = Camino;
  const X = { v: 'c-h', t: 'x' };
  const gr = n => `${n}°`, n2 = x => String(x).replace('.', ','), casi = (a, b) => Math.abs(a - b) < 1e-6;
  const hacia = (P, g) => G.polar(P, 1, g);
  // Triángulo con BC en la horizontal (B en el origen, lado a) y ángulos b y c en esos vértices.
  const conAngulos = (a, b, c) => { const B = [0, 0], C = [a, 0]; return { B, C, A: G.corte(B, hacia(B, b), C, hacia(C, 180 - c)) }; };

  const punta = { id: 'punta-hacia-adentro', nombre: 'La figura con una punta hacia adentro',
    senal: 'Un cuadrilátero tiene un vértice hundido hacia adentro.',
    regla: ['exterior = suma de los dos interiores lejanos'],
    generar(rng) {
      const A = [0, 0], B = [8, 0]; let a, b, c, C, D, P;
      // Que ningún tramo quede tan corto que sus ángulos no se lean, ni la perpendicular o la bisectriz se confundan con la prolongación.
      do { a = rng.entero(38, 72); b = rng.entero(18, 42); c = rng.entero(20, 42); C = G.polar(A, rng.elegir([8, 9, 10]), a); D = G.corte(B, hacia(B, 180 - b), C, hacia(C, a + 180 + c)); P = G.corte(B, D, A, C); }
      while (a + b + c > 142 || Math.abs(b - c) < 3 || Math.abs(a + b - 90) < 14 || Math.abs(G.angulo(B, A, D) - a / 2) < 6 || G.dist(P, C) < 4.2 || G.dist(D, P) < 3 || G.dist(D, B) < 2.6 || G.dist(D, C) < 2.6);
      const x = a + b + c, pideX = rng.entero(0, 2) > 0, p = { A, B, C, D, P, H: G.pie(D, A, C) };
      p.J = G.corte(A, hacia(A, a / 2), C, D); if (G.dist(p.J, C) > G.dist(C, D)) p.J = G.corte(A, hacia(A, a / 2), B, D);
      return { pide: pideX ? 'Halla el ángulo x, en el vértice D.' : `El ángulo BDC mide ${x}°. Halla el ángulo x.`, clave: `${a}-${b}-${c}-${pideX}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'D'] }, { seg: ['D', 'C'] }, { seg: ['C', 'A'] }, { ang: ['B', 'A', 'C'], t: gr(a) }, { ang: ['A', 'B', 'D'], t: gr(b) }, { ang: ['A', 'C', 'D'], t: pideX ? gr(c) : 'x' }, { ang: ['B', 'D', 'C'], ...(pideX ? { t: 'x' } : {}) }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La prolongación de BD hasta P, en AC', bien: true, dibuja: [{ seg: ['D', 'P'] }] },
            { texto: 'La bisectriz del ángulo A', dibuja: [{ seg: ['A', 'J'], sinPuntos: true }], porque: 'No pasa por D salvo en un caso especial. Parte la figura en pedazos con ángulos que no conoces.' },
            { texto: 'La perpendicular desde D al lado AC', dibuja: [{ seg: ['D', 'H'] }, { recto: ['D', 'H', 'C'] }], porque: 'Sale un triángulo rectángulo con C, pero no usa los ángulos de A y de B.' }],
          queda: { dibuja: [{ seg: ['D', 'P'] }] } },
          { pregunta: 'Mira el triángulo ABP. ¿Cuánto mide el ángulo BPC?', opciones: [
            { texto: `${a + b}°: es exterior y suma A y B`, bien: true },
            { texto: `${180 - a - b}°: lo que falta para 180°`, porque: 'Eso mide el ángulo APB, que está dentro del triángulo. BPC es su vecino, el exterior.' },
            { texto: `${a}°: mide lo mismo que el ángulo A`, porque: 'El exterior suma los dos interiores lejanos. Falta contar el ángulo B.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'P'] }, { ang: ['B', 'P', 'C'], t: gr(a + b) }] } },
          { pregunta: '¿Qué es el ángulo BDC en el triángulo DPC?', opciones: [
            { texto: 'El exterior en D: suma P y C', bien: true },
            { texto: 'El interior en D: P, C y D suman 180°', porque: 'El interior en D es PDC. BDC queda al otro lado de DC: es el exterior.' },
            { texto: 'Un ángulo igual al de P', porque: 'Falta sumar el ángulo C. El exterior siempre es mayor que cada interior lejano.' }] }],
        cierre: pideX ? { texto: 'Los tres ángulos de las otras puntas suman el ángulo de D.', ec: [X, ` = ${a + b}° + ${c}° = ${x}°`] }
          : { texto: 'Al exterior en D le quitas el ángulo de P.', ec: [X, ` = ${x}° − ${a + b}° = ${c}°`] },
        comprobar: () => casi(G.angulo(B, D, C), x) && casi(G.angulo(A, C, D), c) && casi(G.dist(A, p.P) + G.dist(p.P, C), G.dist(A, C)) };
    } };

  const cadena = { id: 'cadena-de-isosceles', nombre: 'Una cadena de segmentos iguales',
    senal: 'Varios segmentos iguales van y vienen entre dos rectas que salen de un punto.',
    regla: ['isósceles, exterior, isósceles, exterior…'],
    generar(rng) {
      const a = rng.entero(15, 27), x = 3 * a, r = a * Math.PI / 180, pideX = rng.moneda(), A = [0, 0];
      const p = { A, B: G.polar(A, 5, a), C: [10 * Math.cos(r), 0], D: G.polar(A, 5 + 10 * Math.cos(2 * r), a) }; p.E = [Math.max(p.C[0], p.D[0]) + 3, 0]; p.F = G.polar(A, G.dist(A, p.D) + 1.5, a);
      const dado = pideX ? [{ ang: ['B', 'A', 'C'] }, { ang: ['D', 'C', 'E'], t: 'x' }] : [{ ang: ['B', 'A', 'C'], t: 'x' }, { ang: ['D', 'C', 'E'], t: gr(x) }];
      const en = k => (pideX ? gr(k * a) : k === 1 ? 'x' : `${k}x`);
      return { pide: `AB, BC y CD miden igual${pideX ? `, y el ángulo A mide ${a}°` : ''}. Halla el ángulo x.`, clave: `${a}-${pideX}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'E'] }, { seg: ['A', 'F'], sinPuntos: true }, { seg: ['A', 'B'], raya: 1 }, { seg: ['B', 'C'], raya: 1 }, { seg: ['C', 'D'], raya: 1 }, ...dado] },
        pasos: [
          { pregunta: '¿Por qué triángulo empiezas?', opciones: [
            { texto: 'Por ABC: es isósceles y toca el ángulo A', bien: true, dibuja: [{ poli: ['A', 'B', 'C'] }] },
            { texto: 'Por BCD: es isósceles, porque BC = CD', dibuja: [{ poli: ['B', 'C', 'D'] }], porque: 'Sí es isósceles, pero todavía no sabes nada de sus ángulos. Deja ese triángulo para después.' },
            { texto: 'Por ACD: es el más grande y tiene a los otros', dibuja: [{ poli: ['A', 'C', 'D'] }], porque: 'ACD no tiene dos lados iguales, así que conocer A no te da sus otros ángulos.' }],
          queda: { dibuja: [{ poli: ['A', 'B', 'C'] }, { ang: ['A', 'C', 'B'] }] } },
          { pregunta: '¿Cuánto mide el ángulo CBD?', opciones: [
            { texto: `${en(2)}: es exterior del triángulo ABC`, bien: true },
            pideX ? { texto: `${en(1)}: es igual al ángulo A`, porque: 'El que mide igual que A es ACB. CBD es el exterior: suma esos dos.' }
              : { texto: 'x: mide lo mismo que ACB', porque: 'ACB sí mide x, igual que A. Pero CBD es el exterior: suma esos dos.' },
            { texto: `${en(3)}: es el triple del ángulo A`, porque: 'El exterior en B suma los dos interiores lejanos, A y C, que miden lo mismo: es el doble.' }],
          queda: { dibuja: [{ ang: ['C', 'B', 'D'], t: en(2) }, { ang: ['C', 'D', 'B'] }] } },
          { pregunta: '¿De qué triángulo es exterior el ángulo DCE?', opciones: [
            { texto: 'De ACD: suma los ángulos A y D', bien: true },
            { texto: 'De BCD: suma los ángulos B y D', porque: 'El exterior se forma al prolongar un lado. AE prolonga AC, que es lado de ACD y no de BCD.' },
            { texto: 'De ABC: suma los ángulos A y B', porque: 'El exterior de ABC en C es el ángulo BCE, que incluye además a BCD.' }] }],
        cierre: pideX ? { texto: 'El ángulo D mide lo mismo que CBD, porque BC = CD.', ec: [X, ` = ${a}° + ${2 * a}° = ${x}°`] }
          : { texto: 'El ángulo D mide lo mismo que CBD, 2x. Con el de A suma el triple de x.', ec: [`3`, X, ` = ${x}°   ⇒   `, X, ` = ${a}°`] },
        comprobar: () => casi(G.angulo(p.D, p.C, p.E), x) && casi(G.dist(p.B, p.C), 5) && casi(G.dist(p.C, p.D), 5) && casi(G.dist(A, p.B), 5) };
    } };

  const medias = (T, cual) => [{ ang: ['A', 'B', cual] }, { ang: [cual, 'B', 'C'] }];
  const interiores = { id: 'dos-bisectrices', nombre: 'Dos bisectrices que se cruzan',
    senal: 'Dos bisectrices interiores se cruzan y solo conoces el tercer ángulo.',
    regla: ['ángulo I = 90° + mitad de A'],
    generar(rng) {
      let b, c; do { b = 2 * rng.entero(17, 42); c = 2 * rng.entero(17, 42); } while (b + c > 142 || b + c < 80 || b + c === 90 || b + c === 120 || Math.abs(b - c) < 14); // con 120°, B + C y BIC coinciden
      const a = 180 - b - c, m = (b + c) / 2, x = 180 - m, p = conAngulos(8, b, c); p.I = G.incentro(p.A, p.B, p.C); p.H = G.pie(p.I, p.B, p.C);
      const marcas = [...medias(p, 'I'), { ang: ['A', 'C', 'I'], raya: 2 }, { ang: ['I', 'C', 'B'], raya: 2 }], pideX = rng.entero(0, 2) > 0;
      return { pide: `BI y CI son bisectrices. ${pideX ? 'Halla el ángulo x.' : `El ángulo BIC mide ${x}°. Halla el ángulo x.`}`, clave: `${b}-${c}-${pideX}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'C'] }, { seg: ['C', 'A'] }, { seg: ['B', 'I'] }, { seg: ['C', 'I'] }, { ang: ['B', 'A', 'C'], t: pideX ? gr(a) : 'x' }, { ang: ['B', 'I', 'C'], ...(pideX ? { t: 'x' } : {}) }] },
        pasos: [
          { pregunta: '¿Qué ángulos marcas como iguales?', opciones: [
            { texto: 'Las dos mitades de B, y las dos de C', bien: true, dibuja: marcas },
            { texto: 'La mitad de B con la mitad de C', dibuja: [{ ang: ['I', 'B', 'C'] }, { ang: ['I', 'C', 'B'] }], porque: 'Serían iguales si el triángulo ABC fuera isósceles, con AB = AC. Nadie lo dice.' },
            { texto: 'El ángulo A con el ángulo BIC', dibuja: [{ ang: ['B', 'A', 'C'] }, { ang: ['B', 'I', 'C'] }], porque: 'I está más cerca de BC que A: desde ahí el lado se ve con un ángulo mayor.' }],
          queda: { dibuja: marcas } },
          { pregunta: '¿En qué triángulo haces la primera suma de ángulos?', opciones: [
            { texto: 'ABC, donde B y C están enteros', dibuja: [{ poli: ['A', 'B', 'C'] }], ...(pideX ? { bien: true } : { porque: 'ABC viene después. Ahí todavía no conoces ningún ángulo.' }) },
            { texto: 'BIC, donde están las dos mitades', dibuja: [{ poli: ['B', 'I', 'C'] }], ...(pideX ? { porque: 'BIC viene después. Ahí todavía no conoces ningún ángulo.' } : { bien: true }) },
            { texto: 'ABI, donde hay una mitad de B', dibuja: [{ poli: ['A', 'B', 'I'] }], porque: 'En ABI no aparece el ángulo C, y su ángulo en A es solo un pedazo del entero.' }],
          queda: { dibuja: [{ poli: pideX ? ['A', 'B', 'C'] : ['B', 'I', 'C'] }] } },
          pideX ? { pregunta: `B y C suman ${b + c}°. ¿Cuánto suman sus mitades IBC e ICB?`, opciones: [
            { texto: `${m}°, la mitad de ${b + c}°`, bien: true },
            { texto: `${b + c}°, lo mismo que los enteros`, porque: 'En el triángulo BIC solo entra una mitad de cada ángulo.' },
            { texto: `${a / 2}°, la mitad de ${a}°`, porque: 'Esa es la mitad de A. Las mitades que están en BIC son las de B y de C.' }] }
            : { pregunta: `Las mitades IBC e ICB suman ${m}°. ¿Cuánto suman B y C enteros?`, opciones: [
              { texto: `${b + c}°, el doble de ${m}°`, bien: true },
              { texto: `${m}°, lo mismo que las mitades`, porque: 'Cada ángulo entero tiene dos mitades: la suma se duplica.' },
              { texto: `${x}°, igual que el ángulo BIC`, porque: `Las mitades suman lo que le falta a ${x}° para 180°. Los enteros, el doble de eso.` }] }],
        cierre: pideX ? { texto: 'En el triángulo BIC, x es lo que falta para 180°.', ec: [X, ` = 180° − ${m}° = ${x}°`] }
          : { texto: 'En el triángulo ABC, x es lo que falta para 180°.', ec: [X, ` = 180° − ${b + c}° = ${a}°`] },
        comprobar: () => casi(G.angulo(p.B, p.I, p.C), 90 + a / 2) && casi(G.angulo(p.B, p.A, p.C), a) && casi(x, 90 + a / 2) };
    } };

  const exterior = { id: 'bisectriz-exterior', nombre: 'Una bisectriz interior y una exterior',
    senal: 'Se cruzan una bisectriz interior y la de un ángulo exterior.',
    regla: ['ángulo E = mitad de A'],
    generar(rng) {
      let a, b; do { a = 2 * rng.entero(18, 45); b = 2 * rng.entero(17, 36); } while (180 - a - b < 34 || a === b);
      const c = 180 - a - b, x = a / 2, p = conAngulos(7, b, c), e = (180 - c) / 2;
      p.E = G.corte(p.B, hacia(p.B, b / 2), p.C, hacia(p.C, e)); p.Q = [Math.max(p.E[0], 7) + 1.5, 0]; if (p.Q[0] < 10.5) p.Q[0] = 10.5;
      const marcas = [...medias(p, 'E'), { ang: ['A', 'C', 'E'], raya: 2 }, { ang: ['E', 'C', 'Q'], raya: 2 }], pideX = rng.entero(0, 2) > 0;
      return { pide: `BE es bisectriz del ángulo B y CE, del exterior ACQ. Halla el ángulo x.`, clave: `${a}-${b}-${pideX}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['B', 'Q'] }, { seg: ['C', 'A'] }, { seg: ['B', 'E'] }, { seg: ['C', 'E'] }, { ang: ['B', 'A', 'C'], t: pideX ? gr(a) : 'x' }, { ang: ['B', 'E', 'C'], t: pideX ? 'x' : gr(x) }] },
        pasos: [
          { pregunta: '¿Qué ángulos marcas como iguales?', opciones: [
            { texto: 'Las dos mitades de B, y las dos de ACQ', bien: true, dibuja: marcas },
            { texto: 'La mitad de B con la mitad de ACQ', dibuja: [{ ang: ['E', 'B', 'C'] }, { ang: ['E', 'C', 'Q'] }], porque: 'Son mitades de ángulos distintos. Si fueran iguales, BE y CE serían paralelas y no se cortarían.' },
            { texto: 'El ángulo ACB con el ángulo ACQ', dibuja: [{ ang: ['A', 'C', 'B'] }, { ang: ['A', 'C', 'Q'] }], porque: 'Juntos forman 180°, pero solo serían iguales si AC fuera perpendicular a BQ.' }],
          queda: { dibuja: marcas } },
          { pregunta: '¿Qué dos triángulos tienen un exterior sobre la recta BQ?', opciones: [
            { texto: 'ABC, con ACQ, y EBC, con ECQ', bien: true, dibuja: [{ poli: ['A', 'B', 'C'] }, { poli: ['E', 'B', 'C'] }] },
            { texto: 'Solo ABC, con el ángulo exterior ACQ', dibuja: [{ poli: ['A', 'B', 'C'] }], porque: 'Falta uno: EBC también tiene el lado BC, y su exterior en C es ECQ.' },
            { texto: 'ABC, con ACQ, y ACE, con el mismo ángulo', dibuja: [{ poli: ['A', 'B', 'C'] }, { poli: ['A', 'C', 'E'] }], porque: 'ACE no tiene ningún lado sobre BQ, así que ahí no se forma su exterior.' }],
          queda: { dibuja: [{ poli: ['E', 'B', 'C'] }] } },
          { pregunta: 'ACQ es el doble de ECQ y ABC, de EBC. ¿Qué sale?', opciones: [
            { texto: 'El ángulo A es el doble del ángulo E', bien: true },
            { texto: 'El ángulo A es igual al ángulo E', porque: 'A es ACQ menos ABC; E es ECQ menos EBC. Al duplicar los dos, la resta también se duplica.' },
            { texto: 'El ángulo A y el ángulo E suman 180°', porque: 'A es ACQ menos ABC, y E es ECQ menos EBC. Son dos restas, y una es el doble de la otra.' }] }],
        cierre: { texto: 'Cada exterior suma sus dos interiores lejanos. Por eso A es el doble de E.', ec: pideX ? [X, ' = ', { frac: [`${a}°`, '2'] }, ` = ${x}°`] : [X, ` = 2 · ${x}° = ${a}°`] },
        comprobar: () => casi(G.angulo(p.B, p.E, p.C), x) && casi(G.angulo(p.B, p.A, p.C), a) && casi(G.angulo(p.A, p.C, p.E), G.angulo(p.E, p.C, p.Q)) };
    } };

  const equilatero = { id: 'equilatero-pegado', nombre: 'El isósceles que nadie nombra',
    senal: 'Un equilátero y un isósceles comparten un lado.',
    regla: ['equilátero: tres lados iguales y tres ángulos de 60°'],
    generar(rng) {
      const fuera = rng.moneda(), t = 2 * (fuera ? rng.elegir([12, 14, 16, 18, 20, 22, 36, 38, 40, 42, 44, 46]) : rng.elegir([46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 62, 63, 64, 65, 66, 67, 68])), ap = fuera ? t + 60 : t - 60, x = (180 - ap) / 2, A = [0, 0], L = 6;
      const p = { A, B: G.polar(A, L, 0), C: G.polar(A, L, t), D: G.polar(A, L, ap) };
      const igual = [{ seg: ['A', 'B'], raya: 1 }, { seg: ['A', 'C'], raya: 1 }, { seg: ['A', 'D'], raya: 1 }];
      return { pide: `AB = AC, ACD es equilátero y el ángulo BAC mide ${t}°. Halla el ángulo x.`, clave: `${t}-${fuera}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'] }, { seg: ['A', 'C'] }, { seg: ['B', 'C'] }, { seg: ['C', 'D'] }, { seg: ['A', 'D'] }, { seg: ['B', 'D'] }, { ang: fuera ? ['A', 'B', 'D'] : ['A', 'D', 'B'], t: 'x' }] },
        pasos: [
          { pregunta: '¿Qué tres segmentos miden igual?', opciones: [
            { texto: 'AB, AC y AD', bien: true, dibuja: igual },
            { texto: 'AB, AC y BC', dibuja: [{ seg: ['A', 'B'], raya: 1 }, { seg: ['A', 'C'], raya: 1 }, { seg: ['B', 'C'], raya: 1 }], porque: `ABC sería equilátero, y su ángulo A mediría 60°. Mide ${t}°.` },
            { texto: 'AB, BD y AD', dibuja: [{ seg: ['A', 'B'], raya: 1 }, { seg: ['B', 'D'], raya: 1 }, { seg: ['A', 'D'], raya: 1 }], porque: 'De BD no sabes nada: es un segmento que une dos puntas.' }],
          queda: { dibuja: igual } },
          { pregunta: '¿Qué triángulo miras para hallar x?', opciones: [
            { texto: 'ABD: es isósceles, porque AB = AD', bien: true, dibuja: [{ poli: ['A', 'B', 'D'] }] },
            { texto: 'ABC: es isósceles, porque AB = AC', dibuja: [{ poli: ['A', 'B', 'C'] }], porque: 'Es isósceles, pero x no es ninguno de sus ángulos.' },
            { texto: 'BCD: comparte el lado CD con el equilátero', dibuja: [{ poli: ['B', 'C', 'D'] }], porque: `Un lado del ángulo x es ${fuera ? 'BA' : 'DA'}, y ese no es lado de BCD.` }],
          queda: { dibuja: [{ poli: ['A', 'B', 'D'] }] } },
          { pregunta: '¿Cuánto mide el ángulo BAD?', opciones: [
            { texto: fuera ? `${ap}°: a ${t}° le sumas 60°` : `${ap}°: a ${t}° le quitas 60°`, bien: true },
            { texto: fuera ? `${Math.abs(t - 60)}°: la diferencia entre ${t}° y 60°` : `${t + 60}°: la suma de ${t}° y 60°`, porque: fuera ? 'El equilátero está por fuera del ángulo BAC: su ángulo de 60° se agrega.' : 'El equilátero está dentro del ángulo BAC: su ángulo de 60° se quita.' },
            { texto: '60°: es un ángulo del equilátero', porque: 'El de 60° es CAD. BAD va de AB hasta AD.' }] }],
        cierre: { texto: `En ABD, los dos ángulos de la base se reparten lo que deja el de ${ap}°.`, ec: [X, ' = ', { frac: [`180° − ${ap}°`, '2'] }, ` = ${x}°`] },
        comprobar: () => casi(G.angulo(A, p.B, p.D), x) && casi(G.dist(p.C, p.D), L) && casi(G.angulo(p.B, A, p.C), t) };
    } };

  const doble = { id: 'angulo-doble', nombre: 'Un ángulo, el doble de otro', dificil: true,
    senal: 'Un ángulo del triángulo mide el doble de otro.',
    regla: ['fabrica un isósceles con el ángulo doble'],
    generar(rng) {
      let h, c; do { h = rng.entero(2, 14); c = rng.entero(5, 22); } while (h / c < 0.36 || h / c > 0.74 || Math.abs(2 * h - c) < 0.18 * c);
      const x = h + c, p = { B: [0, 0], A: [h, Math.sqrt(c * c - h * h)], H: [h, 0], D: [2 * h, 0], C: [2 * h + c, 0], M: [h + c / 2, 0] };
      const b = G.angulo(p.A, p.B, p.C); p.E = G.corte(p.B, hacia(p.B, b / 2), p.A, p.C);
      return { pide: `AH es altura y el ángulo B es el doble de C. Halla HC.`, clave: `${h}-${c}`,
        figura: { puntos: p, gira: [0, 0, 180, 20, -20, 160], dibujo: [{ seg: ['A', 'B'], largo: String(c) }, { seg: ['A', 'C'] }, { seg: ['B', 'H'], largo: String(h) }, { seg: ['H', 'C'] }, { seg: ['A', 'H'] }, { recto: ['A', 'H', 'C'] }, { ang: ['A', 'B', 'C'], t: '2α' }, { ang: ['A', 'C', 'B'], t: 'α' }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'AD, igual a AB, con D en HC', bien: true, dibuja: [{ seg: ['A', 'D'] }] },
            { texto: 'La bisectriz del ángulo B', dibuja: [{ seg: ['B', 'E'], sinPuntos: true }], porque: 'Sale un isósceles, pero sus lados iguales no están sobre HC ni usan la altura.' },
            { texto: 'La mediana desde A hasta la mitad de BC', dibuja: [{ seg: ['A', 'M'], sinPuntos: true }], porque: 'Parte BC en dos mitades, y no sabes cuánto mide BC. Tampoco usa el ángulo doble.' }],
          queda: { dibuja: [{ seg: ['A', 'B'], raya: 1 }, { seg: ['A', 'D'], raya: 1 }, { ang: ['A', 'D', 'B'], t: '2α' }] } },
          { pregunta: '¿Cuánto mide el ángulo DAC?', opciones: [
            { texto: 'α, porque ADB suma DAC y C', bien: true },
            { texto: '2α, igual que su vecino ADB', porque: 'ADB es exterior del triángulo ADC: suma DAC y C, así que es mayor que cada uno.' },
            { texto: 'Falta el valor de α para saberlo', porque: 'No hace falta el valor. El exterior mide 2α y C mide α: la diferencia ya está.' }],
          queda: { dibuja: [{ poli: ['A', 'D', 'C'] }, { ang: ['D', 'A', 'C'], t: 'α' }] } },
          { pregunta: '¿Cuánto mide DC?', opciones: [
            { texto: `${c}: ADC es isósceles y DC = AD`, bien: true },
            { texto: `${h}: mide lo mismo que HD`, porque: 'HD mide lo mismo que BH, porque ABD es isósceles. DC es otro pedazo.' },
            { texto: `${2 * h}: mide lo mismo que BD`, porque: 'BD y DC serían iguales si D fuera el punto medio de BC, y nada lo dice.' }],
          queda: { dibuja: [{ seg: ['D', 'C'], largo: String(c) }] } }],
        cierre: { texto: 'En el isósceles ABD, la altura AH también es mediana: HD = BH. Luego sumas HD y DC.', ec: [`HC = ${h} + ${c} = ${x}`] },
        comprobar: () => casi(G.dist(p.H, p.C), x) && casi(G.angulo(p.A, p.B, p.C), 2 * G.angulo(p.A, p.C, p.B)) && casi(G.dist(p.A, p.B), c) };
    } };

  const TERNOS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
  const desigualdad = { id: 'mayor-valor-entero', nombre: 'La diagonal que fija los topes',
    senal: 'Piden el mayor o el menor valor entero de un lado, y la figura no es un triángulo.',
    regla: ['diferencia < lado < suma'],
    generar(rng) {
      const [u, v, d] = rng.elegir(TERNOS), [a, b] = rng.moneda() ? [u, v] : [v, u]; let c; do c = rng.entero(Math.ceil(d * 0.5), Math.floor(d * 1.3)); while (c === d);
      const mayor = rng.moneda(), lo = Math.abs(d - c), hi = d + c, x = mayor ? hi - 1 : lo + 1, B = [0, 0], A = [0, a], C = [b, 0];
      const g = Math.atan2(a, -b) * 180 / Math.PI, D = G.polar(C, c, g - rng.entero(62, 82)), p = { A, B, C, D, K: G.pie(D, B, C) };
      return { pide: `El ángulo B es recto. Halla el ${mayor ? 'mayor' : 'menor'} valor entero que puede tener AD.`, clave: `${a}-${b}-${c}-${mayor}`,
        figura: { puntos: p, dibujo: [{ seg: ['A', 'B'], largo: String(a) }, { seg: ['B', 'C'], largo: String(b) }, { seg: ['C', 'D'], largo: String(c) }, { seg: ['D', 'A'] }, { recto: ['A', 'B', 'C'] }] },
        pasos: [
          { pregunta: '¿Qué trazas primero?', opciones: [
            { texto: 'La diagonal AC', bien: true, dibuja: [{ seg: ['A', 'C'] }] },
            { texto: 'La diagonal BD', dibuja: [{ seg: ['B', 'D'] }], porque: 'BD parte el ángulo recto, y ninguno de sus dos triángulos tiene dos lados y un ángulo conocidos.' },
            { texto: 'La perpendicular desde D a la recta BC', dibuja: [{ seg: ['D', 'K'], sinPuntos: true }, { seg: ['C', 'K'], sinPuntos: true }], porque: 'No sabes con qué inclinación sale CD, así que no puedes hallar esa altura.' }],
          queda: { dibuja: [{ seg: ['A', 'C'] }] } },
          { pregunta: '¿Cuánto mide AC?', opciones: [
            { texto: `${d}: por Pitágoras, con los lados ${a} y ${b}`, bien: true },
            { texto: `${a + b}: es la suma de ${a} y ${b}`, porque: 'Ir por B es más largo que ir derecho de A a C. Con el ángulo recto en B vale Pitágoras: AC² = AB² + BC².' },
            { texto: 'Puede tomar varios valores, como AD', porque: 'El ángulo recto en B deja fija la distancia de A a C. La que varía es AD.' }],
          queda: { dibuja: [{ poli: ['A', 'C', 'D'] }, { seg: ['A', 'C'], largo: String(d) }] } },
          { pregunta: 'En el triángulo ACD, ¿entre qué valores está AD?', opciones: [
            { texto: `Entre ${lo} y ${hi}, sin llegar a ninguno`, bien: true },
            { texto: `Entre ${lo} y ${hi}, contando los dos`, porque: 'En los extremos, A, C y D quedan en una misma recta: ya no hay triángulo.' },
            { texto: `Entre ${Math.min(c, d)} y ${Math.max(c, d)}, que son los otros dos lados`, porque: 'El tercer lado no tiene que quedar entre los otros dos. Los topes son su diferencia y su suma.' }] }],
        cierre: { texto: mayor ? `AD es menor que ${hi}: el mayor entero es el anterior.` : `AD es mayor que ${lo}: el menor entero es el siguiente.`, ec: [`${lo} < AD < ${hi}   ⇒   AD = ${x}`] },
        // El cuadrilátero existe con AD = x: el triángulo ACD cierra, y con un entero más allá ya no.
        comprobar: () => { const cierra = z => z < c + d && c < z + d && d < z + c, real = G.dist(A, D); return cierra(x) && !cierra(mayor ? x + 1 : x - 1) && casi(G.dist(A, C), d) && real > lo && real < hi; } };
    } };

  return { unidad: 'geometria.triangulos', familias: [punta, cadena, interiores, desigualdad, equilatero, exterior, doble] };
});
