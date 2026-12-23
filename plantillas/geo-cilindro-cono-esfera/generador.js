/*
 * Generador «Cilindro, cono y esfera»: la práctica de las seis ideas de geometria.solidos-de-revolucion
 * (contenido/teoria/geometria/solidos-de-revolucion.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['geo-cilindro-cono-esfera']) y en Node (require). Propuesta:
 * docs/etapa19/propuesta-geometria.solidos-de-revolucion.md. Etapa 19: la unidad no tenía práctica por idea (las
 * escenas compartidas «solidos» y «ampliadora», y «geo-revolucion», de examen, siguen en «Más mesas del tema»).
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   cilindro         lata (1): área lateral, total o volumen · bisel (2): tronco de cilindro con el promedio de g₁ y g₂
 *   cono             cucurucho (1): volumen · lateral (2): la generatriz con Pitágoras y el área lateral
 *   desarrollo       angulo (1): el ángulo del sector, 360° · r ÷ g · gorro (2): el radio del cono desde el sector
 *   zona-y-casquete  zona (1): 2πRh · casquete (2): la altura desde el círculo del corte
 *   esfera           pelota (1): volumen · sube (3): el agua que sube al hundir una bola
 *   pappus           tubo (2): rectángulo apartado del eje · rosquilla (2): círculo que gira (π²)
 * Todos se resuelven con el texto (sin figura).
 *
 * Datos (contrato, punto 13): una línea por dato, las mismas de la teoría, nunca el paso hecho. Errores: GE14, GE19,
 * GE20 y GE21 (docs/investigacion/geometria-ideas-erroneas.md) y GE-SR1 a GE-SR6 (hipótesis de la etapa 19, las mismas
 * de la teoría). Cada explicación dice qué es el valor que dio el alumno. Cuentas comprobadas aparte (casos.json,
 * «verificacion») y en generador.test.js, que rehace cada respuesta desde el texto.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-cilindro-cono-esfera';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const PI = Math.PI;
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const RESPALDO = { GE14: 'documentado', GE19: 'documentado', GE20: 'documentado', GE21: 'documentado' };
  const er = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: GE });
  // Un valor con π o con π² escrito como en la teoría («24π», «8π/3», «40π²»); si no, con coma.
  function pi2(x, u) {
    const c = x / (PI * PI);
    for (let q = 1; q <= 12; q++) { const r = Math.round(c * q); if (r > 0 && Math.abs(c * q - r) < 1e-9 * Math.max(1, r)) return `${r === 1 ? '' : P.formatear(r)}π²${q === 1 ? '' : `/${q}`} ${u}`; }
    return null;
  }
  const texto = (forma, u) => x => (forma === 'pi2' ? pi2(x, u) : forma === 'pi' ? P.pi(x, u) : null) || (u === '°' ? `${f(x)}°` : `${f(x)} ${u}`);
  const tp = x => P.pi(x) || f(x);

  const D = {
    al: 'Área lateral de un cilindro: 2πrh.',
    ab: 'Área de una base: πr².',
    at: 'Área total: el área lateral más las dos bases.',
    v: 'Volumen de un cilindro: V = πr²h.',
    tc: 'Tronco de cilindro: V = πr² · (g₁ + g₂) ÷ 2.',
    vc: 'Volumen de un cono: V = πr²h ÷ 3.',
    g: 'Generatriz del cono: g² = r² + h².',
    alc: 'Área lateral de un cono: πrg.',
    th: 'Desarrollo del cono: sector de radio g y ángulo θ = 360° · r ÷ g.',
    az: 'Área de una zona o de un casquete: A = 2πRh.',
    corte: 'Corte a la distancia d del centro: r² = R² − d².',
    ve: 'Volumen de la esfera: V = 4πR³ ÷ 3.',
    pa: 'Teorema de Pappus-Guldin: V = A · 2πd (A: área de la región; d: distancia de su centroide al eje).',
    circ: 'Área de un círculo de radio r: πr².',
  };
  const TERNAS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15]];

  // ---------- Idea 1: cilindro ----------
  function lata(rng) {
    // Con V, la altura es múltiplo de 3: así V ÷ 3 no repite las cifras de la correcta («512π/3» junto a «512π»).
    const r = rng.entero(2, 9), pide = rng.elegir(['AL', 'AT', 'V']), h = pide === 'V' ? 3 * rng.entero(1, 5) : rng.entero(3, 15);
    const AL = 2 * PI * r * h, AB = PI * r * r, AT = AL + 2 * AB, V = AB * h, val = { AL, AT, V }[pide];
    const errores = {
      AL: [er('GE19', PI * r * h, `${tp(PI * r * h)} usa πr en lugar de 2πr: la etiqueta da toda la vuelta.`), er('GE-SR1', AT, `${tp(AT)} suma las dos tapas: es el área total.`), er('GE14', V, `${tp(V)} es el volumen, en cm³.`), er('GE19', 4 * PI * r * h, `${tp(4 * PI * r * h)} usa el diámetro como radio.`)],
      AT: [er('GE-SR1', AL, `${tp(AL)} es solo el área lateral: faltan las dos tapas.`), er('GE-SR1', AL + AB, `${tp(AL + AB)} suma una sola tapa; son dos.`), er('GE14', V, `${tp(V)} es el volumen, en cm³.`)],
      V: [er('GE20', V / 3, `${tp(V / 3)} divide entre 3: ese tercio es del cono.`), er('GE14', AL, `${tp(AL)} es el área lateral.`), er('GE19', 2 * PI * r * r * h, `${tp(2 * PI * r * r * h)} usa 2πr² como base.`), er('GE-SR1', PI * h * h * r, `${tp(PI * h * h * r)} cambia el radio por la altura: π · ${h}² · ${r}.`)],
    }[pide];
    const preg = { AL: '¿Cuánto mide su área lateral?', AT: '¿Cuánto mide su área total?', V: '¿Cuál es su volumen?' }[pide];
    return { enunciado: [`Un tarro cilíndrico tiene ${r} cm de radio y ${h} cm de altura.`], pregunta: [preg],
      datos: pide === 'V' ? [D.v] : pide === 'AL' ? [D.al] : [D.al, D.ab, D.at], valor: val, forma: 'pi', u: pide === 'V' ? 'cm³' : 'cm²', errores,
      solucion: [[{ AL: `2π · ${r} · ${h} = `, AT: `2π · ${r} · ${h} + 2 · π · ${r}² = `, V: `π · ${r}² · ${h} = ` }[pide], v('x', tp(val)), '.']],
      _datos: { tipo: 'lata', idea: 'cilindro', nivel: 1, pide } };
  }
  function bisel(rng) {
    let r, g1, g2;
    do { r = rng.entero(2, 8); g1 = rng.entero(2, 10); g2 = rng.entero(g1 + 1, 16); } while ((g1 + g2) % 2);
    const V = PI * r * r * (g1 + g2) / 2;
    return { enunciado: [`Un tubo de ${r} cm de radio se corta en bisel: su generatriz menor mide ${g1} cm y la mayor, ${g2} cm.`], pregunta: ['¿Cuál es el volumen del tronco de cilindro?'],
      datos: [D.tc], valor: V, forma: 'pi', u: 'cm³',
      errores: [er('GE-SR2', PI * r * r * g2, `${tp(PI * r * r * g2)} usa la generatriz mayor: ese cilindro contiene al tronco.`), er('GE-SR2', PI * r * r * g1, `${tp(PI * r * r * g1)} usa la menor: ese cilindro queda dentro del tronco.`),
        er('GE-SR2', PI * r * r * (g1 + g2), `${tp(PI * r * r * (g1 + g2))} suma las generatrices sin promediar.`), er('GE20', V / 3, `${tp(V / 3)} divide entre 3, como en un cono.`), er('GE19', 4 * V, `${tp(4 * V)} usa el diámetro como radio.`), er('GE19', PI * r * (g1 + g2) / 2, `${tp(PI * r * (g1 + g2) / 2)} no eleva el radio al cuadrado.`)],
      solucion: [[`El promedio de las generatrices es (${g1} + ${g2}) ÷ 2 = ${(g1 + g2) / 2}.`], [`π · ${r}² · ${(g1 + g2) / 2} = `, v('x', tp(V)), '.']],
      _datos: { tipo: 'bisel', idea: 'cilindro', nivel: 2 } };
  }

  // ---------- Idea 2: cono ----------
  function cucurucho(rng) {
    const r = rng.entero(2, 9), h = 3 * rng.entero(1, 5), V = PI * r * r * h / 3;
    return { enunciado: [`Un cono tiene ${r} cm de radio y ${h} cm de altura.`], pregunta: ['¿Cuál es su volumen?'],
      datos: [D.vc], valor: V, forma: 'pi', u: 'cm³',
      errores: [er('GE20', 3 * V, `${tp(3 * V)} es el cilindro de la misma base y altura: falta el tercio.`), er('GE20', V * 1.5, `${tp(1.5 * V)} divide entre 2 en lugar de 3.`),
        er('GE19', 4 * V, `${tp(4 * V)} usa el diámetro como radio.`), er('GE14', PI * r * h, `${tp(PI * r * h)} multiplica πr por h: no es un volumen.`)],
      solucion: [[`La base mide π · ${r}² = ${tp(PI * r * r)}.`], [`${tp(PI * r * r)} · ${h} ÷ 3 = `, v('x', tp(V)), '.']],
      _datos: { tipo: 'cucurucho', idea: 'cono', nivel: 1 } };
  }
  function lateral(rng) {
    const [a, b, c] = rng.elegir(TERNAS), k = rng.entero(1, 2), r = a * k, h = b * k, g = c * k, AL = PI * r * g;
    return { enunciado: [`Un cono tiene ${r} cm de radio y ${h} cm de altura.`], pregunta: ['¿Cuánto mide su área lateral?'],
      datos: [D.g, D.alc], valor: AL, forma: 'pi', u: 'cm²',
      errores: [er('GE21', PI * r * h, `${tp(PI * r * h)} usa la altura, ${h}; la superficie va por la generatriz, ${g}.`), er('GE-SR1', AL + PI * r * r, `${tp(AL + PI * r * r)} suma la base: es el área total.`),
        er('GE19', 2 * AL, `${tp(2 * AL)} usa 2πrg, como en el cilindro.`), er('GE19', PI * r * (r + h), `${tp(PI * r * (r + h))} toma g = r + h; va con Pitágoras: g = ${g}.`)],
      solucion: [[`La generatriz: √(${r}² + ${h}²) = ${g}.`], [`π · ${r} · ${g} = `, v('x', tp(AL)), '.']],
      _datos: { tipo: 'lateral', idea: 'cono', nivel: 2 } };
  }

  // ---------- Idea 3: desarrollo ----------
  const PARES = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6], [1, 5], [2, 5], [3, 5], [4, 5], [5, 12], [7, 12]];
  function angulo(rng) {
    const [n, d] = rng.elegir(PARES), k = rng.entero(1, 3), r = n * k, g = d * k, th = 360 * r / g;
    return { enunciado: [`Un cono tiene ${r} cm de radio y ${g} cm de generatriz. Se corta por una generatriz y se extiende su superficie lateral.`], pregunta: ['¿Qué ángulo tiene el sector que se obtiene?'],
      datos: [D.th], valor: th, forma: 'num', u: '°',
      errores: [er('GE-SR3', 360 * g / r, 'Invierte la razón: el sector nunca pasa de 360°.'), er('GE-SR3', 180 * r / g, 'Usa 180° en lugar de una vuelta entera.'),
        er('GE-SR3', 360 - th, 'Es el ángulo que falta para completar la vuelta.'), er('GE-SR3', 360 * r / (r + g), 'Divide entre r + g; va solo la generatriz.')],
      solucion: [[`El arco del sector es el borde de la base: θ = 360° · ${r} ÷ ${g}.`], [v('x', `${f(th)}°`), '.']],
      _datos: { tipo: 'angulo', idea: 'desarrollo', nivel: 1 } };
  }
  function gorro(rng) {
    let g, th;
    do { g = rng.entero(4, 30); th = rng.elegir([60, 90, 120, 135, 144, 150, 180, 216, 240, 270, 288, 300]); } while (!Number.isInteger(g * th / 360 * 2));
    const r = g * th / 360;
    return { enunciado: [`Con un sector circular de ${g} cm de radio y ${th}° se arma un gorro cónico, sin que sobre ni falte papel.`], pregunta: ['¿Qué radio tiene la base del gorro?'],
      datos: [D.th], valor: r, forma: 'num', u: 'cm',
      errores: [er('GE-SR3', g, 'Es el radio del sector: en el gorro es la generatriz.'), er('GE-SR3', g * th / 180, 'Usa 180° en lugar de 360°.'),
        er('GE-SR3', g - r, 'Resta en lugar de tomar la fracción del ángulo.'), er('GE-SR3', 2 * PI * g * th / 360, 'Es el largo del arco: el borde de la base, no su radio.')],
      solucion: [[`El arco mide ${th}/360 de 2π · ${g}, y es el borde de la base, 2πr.`], [`r = ${g} · ${th} ÷ 360 = `, v('x', `${f(r)} cm`), '.']],
      _datos: { tipo: 'gorro', idea: 'desarrollo', nivel: 2 } };
  }

  // ---------- Idea 4: zona y casquete ----------
  function zona(rng) {
    const R = rng.entero(3, 15), h = rng.entero(1, Math.min(2 * R - 1, 12)), A = 2 * PI * R * h, casq = rng.elegir([true, false]);
    return { enunciado: [casq ? `A una esfera de ${R} cm de radio se le corta un casquete de ${h} cm de altura.` : `Dos planos paralelos separados ${h} cm cortan una esfera de ${R} cm de radio.`],
      pregunta: [casq ? '¿Cuánto mide la superficie curva del casquete?' : '¿Cuánto mide la zona entre ellos?'],
      datos: [D.az], valor: A, forma: 'pi', u: 'cm²',
      errores: [er('GE-SR4', PI * R * h, `${tp(PI * R * h)} olvida el 2 de 2πRh.`), er('GE-SR4', 4 * PI * R * R, `${tp(4 * PI * R * R)} es toda la esfera.`),
        er('GE-SR4', PI * h * h, `${tp(PI * h * h)} trata la altura como un radio.`), er('GE19', 4 * PI * R * h, `${tp(4 * PI * R * h)} usa el diámetro en lugar del radio.`)],
      solucion: [[`Solo importan el radio, ${R}, y la altura, ${h}.`], [`2π · ${R} · ${h} = `, v('x', tp(A)), '.']],
      _datos: { tipo: 'zona', idea: 'zona-y-casquete', nivel: 1, casq } };
  }
  function casquete(rng) {
    const [a, b, c] = rng.elegir(TERNAS), k = rng.entero(1, 2), rc = a * k, d = b * k, R = c * k, chico = rng.elegir([true, false]), h = chico ? R - d : R + d, A = 2 * PI * R * h;
    return { enunciado: [`Un plano corta una esfera de ${R} cm de radio en un círculo de ${rc} cm de radio.`], pregunta: [`¿Cuánto mide el casquete ${chico ? 'más pequeño' : 'más grande'}?`],
      datos: [D.corte, D.az], valor: A, forma: 'pi', u: 'cm²',
      errores: [er('GE-SR4', 2 * PI * R * (chico ? R + d : R - d), `Es el casquete ${chico ? 'grande' : 'chico'}.`), er('GE-SR4', 2 * PI * R * d, `Usa la distancia al centro, ${d}, como altura.`),
        er('GE-SR4', PI * rc * rc, 'Es el círculo plano del corte.'), er('GE-SR4', 2 * PI * R * rc, `Usa el radio del corte, ${rc}, como altura.`)],
      solucion: [[`El plano está a √(${R}² − ${rc}²) = ${d} del centro; la altura es ${R} ${chico ? '−' : '+'} ${d} = ${h}.`], [`2π · ${R} · ${h} = `, v('x', tp(A)), '.']],
      _datos: { tipo: 'casquete', idea: 'zona-y-casquete', nivel: 2, chico } };
  }

  // ---------- Idea 5: esfera ----------
  function pelota(rng) {
    const R = 3 * rng.entero(1, 4), diam = rng.elegir([true, false, false]), V = 4 * PI * R ** 3 / 3;
    return { enunciado: [`Una bola maciza tiene ${diam ? `${2 * R} cm de diámetro` : `${R} cm de radio`}.`], pregunta: ['¿Cuál es su volumen?'],
      datos: diam ? [D.ve, 'El radio es la mitad del diámetro.'] : [D.ve], valor: V, forma: 'pi', u: 'cm³',
      errores: [er('GE14', 4 * PI * R * R, `${tp(4 * PI * R * R)} es el área de la superficie.`), er('GE20', 3 * V, `${tp(3 * V)} olvida dividir entre 3.`),
        er('GE-SR5', 2 * PI * R ** 3, `${tp(2 * PI * R ** 3)} es el cilindro que la envuelve.`), ...(diam ? [er('GE19', 8 * V, `${tp(8 * V)} usa el diámetro como radio.`)] : [er('GE19', 4 * PI * R * R / 3, 'Eleva el radio al cuadrado; en un volumen va al cubo.')])],
      solucion: [[diam ? `El radio es ${R} cm.` : `R = ${R}.`], [`4π · ${R}³ ÷ 3 = `, v('x', tp(V)), '.']],
      _datos: { tipo: 'pelota', idea: 'esfera', nivel: 1, diam } };
  }
  function sube(rng) {
    let Rc, Rb, s;
    // La bola es más angosta que el balde (Rb < Rc): con el mismo radio no se hundiría sola (segunda auditoría, 23 dic).
    do { Rc = rng.entero(3, 15); Rb = rng.entero(1, Rc - 1); s = 4 * Rb ** 3 / (3 * Rc * Rc); } while (Math.abs(s * 100 - Math.round(s * 100)) > 1e-9 || s > 2 * Rb);
    return { enunciado: [`En un balde cilíndrico de ${Rc} cm de radio, con agua, se hunde por completo una bola de ${Rb} cm de radio.`], pregunta: ['¿Cuánto sube el agua?'],
      datos: [D.ve, D.v], valor: s, forma: 'num', u: 'cm',
      errores: [er('GE20', 3 * s, 'Olvida dividir entre 3 el volumen de la bola.'), er('GE19', 2 * s, 'Usa un círculo del balde de diámetro igual a su radio.'),
        er('GE-SR5', 2 * Rb ** 3 / (Rc * Rc), 'Usa el cilindro que envuelve a la bola en lugar de la bola.'), er('GE19', 4 * Rb ** 3 / (3 * Rc), 'Divide entre el radio del balde, no entre el área de su base.'), er('GE19', s / 4, 'Usa el diámetro del balde como radio: su base sale cuatro veces mayor.'), er('GE-SR5', s / 2, 'Usa media bola, 2πR³ ÷ 3; la bola entera está bajo el agua.')],
      solucion: [[`La bola ocupa 4π · ${Rb}³ ÷ 3; la base del balde mide π · ${Rc}².`], [`4 · ${Rb ** 3} ÷ (3 · ${Rc * Rc}) = `, v('x', `${f(s)} cm`), '.']],
      _datos: { tipo: 'sube', idea: 'esfera', nivel: 3 } };
  }

  // ---------- Idea 6: Pappus ----------
  function tubo(rng) {
    const w = rng.entero(1, 4), h = rng.entero(2, 8), cerca = rng.entero(1, 6), d = cerca + w / 2, A = w * h, V = A * 2 * PI * d;
    return { enunciado: [`Un rectángulo de ${w} cm de ancho y ${h} cm de alto, paralelo a un eje, tiene su lado cercano a ${cerca} cm del eje, y gira una vuelta alrededor de él.`], pregunta: ['¿Qué volumen engendra?'],
      datos: [D.pa], valor: V, forma: 'pi', u: 'cm³',
      errores: [er('GE-SR6', A * 2 * PI * cerca, `Usa el lado cercano, a ${cerca}; va el centro, a ${f(d)}.`), er('GE-SR6', A * 2 * PI * (cerca + w), `Usa el lado lejano, a ${cerca + w}.`),
        er('GE-SR6', A * PI * d, 'Usa πd, media vuelta.'), er('GE-SR6', PI * (cerca + w) ** 2 * h, 'Es el cilindro sin el hueco.')],
      solucion: [[`El área es ${A}; el centro está a ${cerca} + ${f(w / 2)} = ${f(d)}.`], [`${A} · 2π · ${f(d)} = `, v('x', tp(V)), '.']],
      _datos: { tipo: 'tubo', idea: 'pappus', nivel: 2 } };
  }
  function rosquilla(rng) {
    const r = rng.entero(1, 4), d = r + rng.entero(1, 8), V = PI * r * r * 2 * PI * d;
    return { enunciado: [`Un círculo de ${r} cm de radio gira una vuelta alrededor de un eje que está a ${d} cm de su centro.`], pregunta: ['¿Qué volumen tiene la rosquilla que engendra?'],
      datos: [D.pa, D.circ], valor: V, forma: 'pi2', u: 'cm³',
      errores: [er('GE-SR6', PI * r * r * 2 * PI * (d - r), `Usa el borde cercano, a ${d - r}.`), er('GE-SR6', PI * r * r * 2 * PI * (d + r), `Usa el borde lejano, a ${d + r}.`),
        er('GE-SR6', PI * r * r * PI * d, 'Usa πd, media vuelta.'), er('GE14', 2 * PI * r * 2 * PI * d, 'Usa el borde del círculo: esa es la superficie.')],
      solucion: [[`El área es π · ${r}² y el centro recorre 2π · ${d}.`], [`${tp(PI * r * r)} · ${tp(2 * PI * d)} = `, v('x', pi2(V, 'cm³')), '.']],
      _datos: { tipo: 'rosquilla', idea: 'pappus', nivel: 2 } };
  }

  const TIPOS = { lata, bisel, cucurucho, lateral, angulo, gorro, zona, casquete, pelota, sube, tubo, rosquilla };
  const IDEAS = { cilindro: ['lata', 'bisel'], cono: ['cucurucho', 'lateral'], desarrollo: ['angulo', 'gorro'], 'zona-y-casquete': ['zona', 'casquete'],
    esfera: ['pelota', 'sube'], pappus: ['tubo', 'rosquilla'] };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, de lo básico al examen.
  const PAPEL = { 'papel-1': 'lata', 'papel-2': 'cucurucho', 'papel-3': 'angulo', 'papel-4': 'zona', 'papel-5': 'lateral', 'papel-6': 'casquete', 'papel-7': 'tubo', 'papel-8': 'sube' };

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng), correcta = pr.valor, txt = texto(pr.forma, pr.u);
      const errores = rng.barajar(pr.errores).filter(e => Number.isFinite(e.valor) && e.valor > 0 && Math.abs(e.valor - correcta) >= 0.02 * correcta && P.enEscala(e.valor, correcta, e.id));
      const alternativas = P.armar({ correcta, errores, rng, texto: txt });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: correcta, unidad: pr.u }, _datos: Object.assign({ valor: correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Cilindro, cono y esfera', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
