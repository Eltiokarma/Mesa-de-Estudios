/*
 * Generador «¿Físico, químico o nuclear?»: práctica de la idea 3 de «Materia y energía» (quimica.materia-y-energia;
 * contenido/teoria/quimica/materia-y-energia.js, idea «fisico-quimico-nuclear»). Formato "predicciones"
 * (docs/arquitectura.md). Funciona en el navegador (window.Generadores['cambios-materia']) y en Node (require). No usa
 * ningún motor de escena: el tipo de cambio sale de comparar las partículas de antes y de después, con las reglas de la
 * teoría (las mismas sustancias: físico; sustancias nuevas con los mismos elementos: químico; otro elemento: nuclear), y
 * las cuentas, de contar átomos (los átomos de cada elemento se conservan en un cambio químico).
 *
 * Tipos (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   cual       (1) entre cuatro fenómenos, el único químico (o el único físico)
 *   propiedad  (1) entre cuatro rasgos, la única propiedad química (o la única física)
 *   lupa       (2) la lupa de un frasco cerrado antes y después (figura de partículas): ¿qué cambio fue?
 *   atomos     (2) contando átomos, cuántas moléculas de un producto hay después (sin balancear la ecuación)
 *   contar     (3) como San Marcos: cuántos de una lista I a IV son cambios químicos
 *   balanza    (3) lana de acero que arde sobre una balanza, en un frasco abierto o cerrado: ¿qué marca al final?
 * _datos: cual { tipo, nivel, pide: 'quimico'|'fisico', ids }; propiedad { tipo, nivel, pide, ids }; lupa { tipo, nivel,
 *   caso }; atomos { tipo, nivel, caso }; contar { tipo, nivel, ids }; balanza { tipo, nivel, cerrado, frasco (g), lana (g) }.
 * Respuestas: cual y propiedad, 'fen:<id>' y 'prop:<id>'; lupa, 'cambio:fisico|quimico|nuclear'; atomos y contar, un
 *   número; balanza, la masa en g.
 *
 * Figura (lupa): de partículas, nunca de variables (docs/etapa2/decisiones.md): átomos en tinta con su símbolo, el antes
 * a la izquierda y el después a la derecha, cada uno con su estado (sólido, líquido o gas) en el título. No dice el tipo
 * de cambio. Lo nuclear, un solo ejemplo, como en la teoría: el carbono-14 que pasa a nitrógeno-14, sin partículas
 * subatómicas ni vida media. El papel no lleva figura.
 * Colores (balanza): un color fijo por magnitud, la tabla de la unidad (COLOR, copia de `colores` de la teoría; la
 * compara plantillas/materia-energia/colores.test.js): las tres masas (frasco, lana y lo que marca) en naranja; la
 * etiqueta de cada una dice cuál es.
 * Toda molécula dibujada lleva los átomos de su fórmula (auditoría, 17 nov, A1: el propano salía con 2 H): el propano
 * usa un hidrógeno más chico (h) para caber; generador.test.js cuenta los átomos de cada especie contra su fórmula.
 * Datos (docs/plan-calidad.md §3, punto 13): las definiciones de los tres cambios o de las dos propiedades entre las que
 * se elige; la conservación de los átomos y lo que lleva cada molécula; «cada 56 g de hierro toman 24 g de oxígeno».
 * Errores: MA1, MA2, MA3, MA4 y MA5 (docs/investigacion/quimica-materia-nomenclatura-organica-ideas-erroneas.md,
 *   respaldo parcial: el informe los mide con otros ítems); los de la teoría QM-NUCLEAR, QM-CUENTA-O,
 *   QM-MOLECULAS-IGUALES, QM-MASA-SE-VA y QM-SOLO-SOLIDO, y los nuevos QM-FORMA (romper o moler como cambio de
 *   sustancia), QM-SUBINDICE (cuenta los átomos sin dividir entre los de cada molécula), QM-SUMA-OXIDO (suma el óxido
 *   entero, sin restar el hierro que ya estaba) y QM-CONTEO, todos hipótesis.
 * Cuentas comprobadas con un script aparte (casos.json, «verificacion») y con el recálculo de generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'cambios-materia';
  const FMA = 'docs/investigacion/quimica-materia-nomenclatura-organica-ideas-erroneas.md';
  // QM-SUBINDICE: parcial por el encargo 3 (1 dic 2026), es NO1/ES11 visto en partículas (Casado y Raviolo 2005;
  // Salame y Casino 2021, tabla 2); docs/investigacion/quimica-materia-nomenclatura-organica-ideas-erroneas.md.
  const err = (id, explicacion) => (/^MA\d/.test(id) || id === 'QM-SUBINDICE'
    ? { id, explicacion, respaldo: 'parcial', fuente: FMA } : { id, explicacion, respaldo: 'hipotesis', fuente: null });
  const e = (valor, id, explicacion) => ({ valor, ...err(id, explicacion) });
  const v = P.v;
  const limpio = x => Number(x.toPrecision(12));
  const f = (x, d = 2) => P.formatear(limpio(x), d).replace(/^(−?\d) (\d{3})(?=,|$)/, '$1$2');
  const SUBI = '₀₁₂₃₄₅₆₇₈₉';
  const fm = x => String(x).replace(/\d/g, c => SUBI[c]);
  const lista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const NUM = ['I', 'II', 'III', 'IV'];

  // Un color fijo por magnitud (docs/molde-unidad.md §5b): la tabla de la unidad, copia de `colores` de la teoría
  // (contenido/teoria/quimica/materia-y-energia.js). La práctica carga solo este archivo, así que la tabla va copiada;
  // plantillas/materia-energia/colores.test.js comprueba que coincida. Cada variable dice su magnitud (`mag`).
  const COLOR = { masa: 'o', volumen: 'i', longitud: 'i', densidad: 'f', calor: 'f', 'por gramo': 'i', temperatura: 'd', energía: 'f', luz: 'i',
    'energía de un balón': 'd', balones: 'h', tiempo: 'i', 'vida media': 'f', 'vidas medias': 'h', factor: 'i' };
  const va = (nombre, mag) => ({ nombre, mag, color: COLOR[mag] });

  // ---- Definiciones (las mismas de la teoría) ----
  const DEF_FIS = 'Cambio físico: las mismas partículas cambian de estado, de forma o de lugar';
  const DEF_QUI = 'Cambio químico: aparecen sustancias nuevas, hechas con los mismos átomos';
  const DEF_NUC = 'Cambio nuclear: un átomo pasa a ser de otro elemento';
  const DEF_PF = 'Propiedad física: se mide sin transformar la sustancia en otra';
  const DEF_PQ = 'Propiedad química: solo se ve cuando la sustancia se transforma en otra';
  const DEF_LUPA = 'En la lupa, cada bolita es un átomo; los átomos pegados forman una partícula';
  const DEF_CONS = 'En un cambio químico, los átomos de cada elemento son los mismos antes y después';

  // ---- Fenómenos: tipo de cambio y clase (para el error) ----
  // clase: estado (cambio de estado), disolver, forma (romper, moler), quimico, nuclear.
  const FEN = {
    escarcha: { texto: 'Se forma escarcha sobre el pasto en una helada', clase: 'estado' },
    clavo: { texto: 'Un clavo de hierro se oxida en el patio', clase: 'quimico' },
    lena: { texto: 'La leña arde en el fogón', clase: 'quimico' },
    azucar: { texto: 'El azúcar se disuelve en el té', clase: 'disolver' },
    alcohol: { texto: 'El alcohol de un algodón se evapora', clase: 'estado' },
    // (17 nov, auditoría B10) Sin «pasa a»: así no repite la definición de cambio nuclear de los datos.
    c14: { texto: 'Un hueso antiguo pierde carbono-14 y gana nitrógeno-14', clase: 'nuclear' },
    vinagre: { texto: 'El vinagre con bicarbonato hace burbujas de un gas nuevo', clase: 'quimico' },
    vidrio: { texto: 'Un vidrio se rompe en pedazos', clase: 'forma' },
    espejo: { texto: 'El espejo del baño se empaña con la ducha', clase: 'estado' },
    gas: { texto: 'El gas de la cocina arde en la hornilla', clase: 'quimico' },
    leche: { texto: 'La leche se agria y se corta', clase: 'quimico' },
    hielo: { texto: 'Un cubo de hielo se derrite en la mesa', clase: 'estado' },
    sal: { texto: 'La sal se disuelve en la sopa', clase: 'disolver' },
    papa: { texto: 'Se muele el maíz para hacer harina', clase: 'forma' },
    pan: { texto: 'El pan se tuesta y se pone negro', clase: 'quimico' },
    chicha: { texto: 'La chicha fermenta y se vuelve ácida', clase: 'quimico' },
  };
  const tipoDe = c => (c === 'quimico' ? 'quimico' : c === 'nuclear' ? 'nuclear' : 'fisico');
  const POR_QUE = {
    estado: 'Las mismas moléculas pasan a otro estado: no aparece ninguna sustancia nueva.',
    disolver: 'Las partículas se reparten en el líquido, pero siguen siendo las mismas.',
    forma: 'Cambia la forma o el tamaño; las partículas son las mismas.',
    quimico: 'Aparece una sustancia que antes no estaba, con los mismos átomos.',
    nuclear: 'Un átomo pasa a ser de otro elemento: eso no ocurre en un cambio químico.',
  };
  // Por qué no es la elegida, según su clase y lo que se pide.
  function siFueraFen(clase, pide) {
    if (clase === 'nuclear') return ['QM-NUCLEAR', 'Algo cambia, cierto. Pero el carbono-14 pasa a ser nitrógeno, otro elemento, y eso no lo hace ninguna reacción química ni un cambio de estado: es nuclear.'];
    if (pide === 'quimico') return {
      estado: ['MA1', 'Algo cambió a la vista, cierto. Pero las moléculas son las mismas, solo en otro estado: el vapor o el hielo siguen siendo agua. Es físico.'],
      disolver: ['MA3', 'El azúcar o la sal desaparecen a la vista, cierto. Pero sus partículas siguen enteras, repartidas en el líquido, y vuelven a aparecer si se evapora el agua: es físico.'],
      forma: ['QM-FORMA', 'Cambió la forma, cierto. Pero los pedazos son del mismo material, con las mismas partículas y las mismas propiedades: es físico.'],
    }[clase];
    return ['MA2', 'Algo cambió a la vista, cierto. Pero no es solo de forma o de estado: aparece una sustancia que antes no estaba, hecha con los mismos átomos. Es químico.'];
  }
  function tCual(rng) {
    const pide = rng.elegir(['quimico', 'fisico']);
    const buenos = Object.keys(FEN).filter(k => tipoDe(FEN[k].clase) === pide);
    const malos = Object.keys(FEN).filter(k => tipoDe(FEN[k].clase) !== pide);
    const bueno = rng.elegir(buenos), otros = rng.barajar(malos).slice(0, 3);
    const errores = otros.map(k => { const [id, ex] = siFueraFen(FEN[k].clase, pide); return { clave: 'fen:' + k, texto: FEN[k].texto, ...err(id, ex) }; });
    return {
      variables: {}, enunciado: ['Mira estos fenómenos.'], pregunta: [`¿Cuál es un cambio ${pide === 'quimico' ? 'químico' : 'físico'}?`],
      datos: [DEF_FIS, DEF_QUI, DEF_NUC],
      alternativas: P.armarTexto({ correcta: { clave: 'fen:' + bueno, texto: FEN[bueno].texto }, errores, rng }),
      respuesta: { valor: 'fen:' + bueno, texto: FEN[bueno].texto, unidad: '' },
      solucion: [
        [`Para cada fenómeno, pregunta si después siguen las mismas partículas.`],
        [`${FEN[bueno].texto}: ${POR_QUE[FEN[bueno].clase].toLowerCase()}`],
        [`De los otros, ${otros.map(k => `«${FEN[k].texto.toLowerCase()}» es ${tipoDe(FEN[k].clase) === 'quimico' ? 'químico' : tipoDe(FEN[k].clase) === 'nuclear' ? 'nuclear' : 'físico'}`).join('; ')}.`],
      ],
      _datos: { tipo: 'cual', nivel: 1, pide, ids: [bueno, ...otros] },
    };
  }

  // ---- Propiedades: física o química ----
  const PROP = {
    arde: { texto: 'El gas de la cocina arde', clase: 'quimica' }, oxida: { texto: 'El hierro se oxida con el aire húmedo', clase: 'quimica' },
    zinc: { texto: 'El zinc reacciona con los ácidos', clase: 'quimica' }, papel: { texto: 'El papel se enciende con facilidad', clase: 'quimica' },
    agria: { texto: 'La leche se agria con el tiempo', clase: 'quimica' }, bicarbonato: { texto: 'El bicarbonato reacciona con el vinagre', clase: 'quimica' },
    conduce: { texto: 'El cobre conduce la electricidad', clase: 'fisica' }, hierve: { texto: 'El alcohol hierve a unos 78 °C', clase: 'fisica' },
    brilla: { texto: 'El oro brilla', clase: 'fisica' }, densidad: { texto: 'El aceite tiene unos 0,92 g/mL', clase: 'fisica' },
    funde: { texto: 'El hielo se funde a 0 °C', clase: 'fisica' }, duro: { texto: 'El diamante es muy duro', clase: 'fisica' },
    disuelve: { texto: 'El azúcar se disuelve en agua', clase: 'fisica' },
  };
  function tPropiedad(rng) {
    const pide = rng.elegir(['quimica', 'fisica']);
    const bueno = rng.elegir(Object.keys(PROP).filter(k => PROP[k].clase === pide));
    const otros = rng.barajar(Object.keys(PROP).filter(k => PROP[k].clase !== pide)).slice(0, 3);
    const errores = otros.map(k => ({ clave: 'prop:' + k, texto: PROP[k].texto, ...(pide === 'quimica'
      ? err('MA1', 'Es un rasgo de la sustancia, cierto. Pero se observa sin que la sustancia se vuelva otra, y se puede volver a medir: es física.')
      : err('MA2', 'Es un rasgo de la sustancia, cierto. Pero solo se ve cuando la sustancia se transforma en otra, y después ya no queda la de antes: es química.')) }));
    return {
      variables: {}, enunciado: ['Mira estos rasgos de algunas sustancias.'], pregunta: [`¿Cuál es una propiedad ${pide === 'quimica' ? 'química' : 'física'}?`],
      datos: [DEF_PF, DEF_PQ],
      alternativas: P.armarTexto({ correcta: { clave: 'prop:' + bueno, texto: PROP[bueno].texto }, errores, rng }),
      respuesta: { valor: 'prop:' + bueno, texto: PROP[bueno].texto, unidad: '' },
      solucion: [
        ['Pregunta por cada rasgo: después de observarlo, ¿queda la misma sustancia? Si queda, es una propiedad física; si se transforma en otra, es química.'],
        [`«${PROP[bueno].texto}»: ${pide === 'quimica' ? 'para verlo, la sustancia se transforma en otra.' : 'se observa y la sustancia sigue siendo la misma.'}`],
        [`Los otros tres ${pide === 'quimica' ? 'se observan sin transformar la sustancia, así que son propiedades físicas' : 'solo se ven al transformar la sustancia, así que son propiedades químicas'}.`],
      ],
      _datos: { tipo: 'propiedad', nivel: 1, pide, ids: [bueno, ...otros] },
    };
  }

  // ---- Figura: la lupa de antes y la de después ----
  // Átomos: radio y relleno (0 hueco, 1 claro, 2 medio, 3 oscuro con la letra en el color de la tarjeta), para leerse en
  // grises. El N va oscuro para no confundirse con el H hueco (lector en frío y auditoría, B3). h: el mismo H, más chico.
  const ATOMO = { H: [6, 0], h: [4.5, 0], O: [8.5, 2], C: [8.5, 1], N: [8.5, 3], Fe: [9.5, 1] };
  const SIMBOLO = a => (a === 'h' ? 'H' : a);
  const ESP = {
    H2O: { formula: 'H2O', nombre: 'agua', at: [['O', 0, -2], ['H', -11, 6], ['H', 11, 6]] },
    O2: { formula: 'O2', nombre: 'oxígeno', at: [['O', -8, 0], ['O', 8, 0]] },
    H2: { formula: 'H2', nombre: 'hidrógeno', at: [['H', -6, 0], ['H', 6, 0]] },
    N2: { formula: 'N2', nombre: 'nitrógeno', at: [['N', -8, 0], ['N', 8, 0]] },
    NH3: { formula: 'NH3', nombre: 'amoniaco', at: [['N', 0, 2], ['H', -12, 6], ['H', 12, 6], ['H', 0, -11]] },
    CO2: { formula: 'CO2', nombre: 'dióxido de carbono', at: [['O', -16, 0], ['C', 0, 0], ['O', 16, 0]] },
    C3H8: { formula: 'C3H8', nombre: 'propano', at: [['C', -15, 0], ['C', 0, 0], ['C', 15, 0], ['h', -26, -7], ['h', -26, 7], ['h', -15, -13],
      ['h', 0, -13], ['h', 0, 13], ['h', 26, -7], ['h', 26, 7], ['h', 15, 13]] },
    Fe: { formula: 'Fe', nombre: 'hierro', at: [['Fe', 0, 0]] },
    Fe2O3: { formula: 'Fe2O3', nombre: 'óxido de hierro', at: [['Fe', -9, -6], ['Fe', 9, -6], ['O', -14, 8], ['O', 0, 8], ['O', 14, 8]] },
    C: { formula: 'C', nombre: 'carbono-14', at: [['C', 0, 0]] },
    N: { formula: 'N', nombre: 'nitrógeno-14', at: [['N', 0, 0]] },
  };
  const ESTADO = { s: 'sólido', l: 'líquido', g: 'gas' };
  // Casos de la lupa: partículas de antes y de después y su estado.
  const LUPAS = {
    agua: { antes: [['H2', 4], ['O2', 2]], despues: [['H2O', 4]], est: ['g', 'g'] },
    funde: { antes: [['H2O', 5]], despues: [['H2O', 5]], est: ['s', 'l'] },
    amoniaco: { antes: [['N2', 2], ['H2', 6]], despues: [['NH3', 4]], est: ['g', 'g'] },
    c14: { antes: [['C', 6]], despues: [['C', 4], ['N', 2]], est: ['s', 's'] },
    hierve: { antes: [['H2O', 4]], despues: [['H2O', 4]], est: ['l', 'g'] },
    propano: { antes: [['C3H8', 1], ['O2', 5]], despues: [['CO2', 3], ['H2O', 4]], est: ['g', 'g'] },
    oxido: { antes: [['Fe', 4], ['O2', 3]], despues: [['Fe2O3', 2]], est: ['s', 's'] },
    condensa: { antes: [['H2O', 4]], despues: [['H2O', 4]], est: ['g', 'l'] },
  };
  const W = 320, K = 1.4;
  const n1 = x => Math.round(x * 10) / 10;
  const xml = P.xml;
  const ancho = s => K * (Math.max(...ESP[s].at.map(([a, x]) => x + ATOMO[a][0])) - Math.min(...ESP[s].at.map(([a, x]) => x - ATOMO[a][0])));
  const izq = s => K * Math.min(...ESP[s].at.map(([a, x]) => x - ATOMO[a][0]));
  function particula(s, x0, cy) {
    const cx = x0 - izq(s);
    return ESP[s].at.map(([a, dx, dy]) => {
      const r = n1(K * ATOMO[a][0]), rel = ATOMO[a][1], x = n1(cx + K * dx), y = n1(cy + K * dy), fs = n1(K * (a === 'h' ? 6 : a.length > 1 || a === 'H' ? 7.5 : 9));
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${rel ? 'currentColor' : 'none'}"${rel ? ` fill-opacity="${[0, 0.12, 0.28, 0.62][rel]}"` : ''} stroke="currentColor" stroke-width="1.2"/>`
        + `<text x="${x}" y="${n1(y + fs * 0.36)}" font-size="${fs}" text-anchor="middle" fill="${rel === 3 ? 'var(--card)' : 'currentColor'}">${xml(SIMBOLO(a))}</text>`;
    }).join('');
  }
  function filas(capa, util) {
    const quedan = capa.map(([s, n]) => [s, n]), ps = [];
    while (quedan.some(q => q[1] > 0)) for (const q of quedan) if (q[1] > 0) { ps.push(q[0]); q[1]--; }
    const rs = [[]]; let x = 0;
    for (const s of ps) { const a = ancho(s) + 8; if (x + a > util && rs[rs.length - 1].length) { rs.push([]); x = 0; } rs[rs.length - 1].push(s); x += a; }
    return rs;
  }
  // Alto de una partícula y distancia de su centro a su borde de arriba (cada fila mide lo que su partícula más alta).
  const altoP = s => K * (Math.max(...ESP[s].at.map(([a, , y]) => y + ATOMO[a][0])) - Math.min(...ESP[s].at.map(([a, , y]) => y - ATOMO[a][0])));
  const arriba = s => -K * Math.min(...ESP[s].at.map(([a, , y]) => y - ATOMO[a][0]));
  const altoFila = fila => Math.max(...fila.map(altoP)) + 8;
  function figuraLupas(c) {
    const gap = 18, pw = (W - 8 - gap) / 2, top = 22;
    const paneles = [{ titulo: `Antes, ${ESTADO[c.est[0]]}`, capa: c.antes }, { titulo: `Después, ${ESTADO[c.est[1]]}`, capa: c.despues }];
    const altoDe = rs => rs.reduce((t, fila) => t + altoFila(fila), 0);
    const H = n1(Math.max(...paneles.map(pn => altoDe(filas(pn.capa, pw - 12)) + 14))), alto = Math.round(top + H + 6);
    let s = `<svg viewBox="0 0 ${W} ${alto}" width="${W}" height="${alto}" xmlns="http://www.w3.org/2000/svg">`;
    paneles.forEach((pn, k) => {
      const x0 = 4 + k * (pw + gap), rs = filas(pn.capa, pw - 12);
      let y = top + (H - altoDe(rs)) / 2;
      s += `<text x="${n1(x0 + pw / 2)}" y="15" font-size="12" text-anchor="middle" fill="currentColor">${xml(pn.titulo)}</text>`;
      s += `<rect x="${n1(x0)}" y="${top}" width="${n1(pw)}" height="${H}" rx="12" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
      rs.forEach(fila => {
        const hf = altoFila(fila);
        let x = x0 + (pw - (fila.reduce((t, q) => t + ancho(q) + 8, 0) - 8)) / 2;
        for (const q of fila) { s += particula(q, x, y + (hf - altoP(q)) / 2 + arriba(q)); x += ancho(q) + 8; }
        y += hf;
      });
    });
    const xm = n1(4 + pw + gap / 2), ym = n1(top + H / 2);
    s += `<path d="M${n1(xm - 6)} ${ym}h11m-5 -5l5 5l-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    return s + '</svg>';
  }
  const describe = capa => lista(capa.map(([s, n]) => `${n} ${n === 1 ? 'partícula' : 'partículas'} de ${ESP[s].nombre} (${fm(ESP[s].formula)})`));
  // El tipo de cambio por las partículas: las mismas sustancias, físico; si no, ¿cambian los elementos?
  const elementos = capa => [...new Set(capa.flatMap(([s]) => ESP[s].formula.match(/[A-Z][a-z]?/g)))].sort().join();
  function tipoLupa(c) {
    const sa = c.antes.map(([s]) => s).sort().join(), sd = c.despues.map(([s]) => s).sort().join();
    if (sa === sd) return 'fisico';
    return elementos(c.antes) === elementos(c.despues) ? 'quimico' : 'nuclear';
  }
  const OPC = {
    fisico: 'Físico: las mismas partículas, en otro estado',
    quimico: 'Químico: otras partículas, los mismos átomos',
    nuclear: 'Nuclear: aparecen átomos de otro elemento',
  };
  // La cuarta opción: el error típico de cada caso, con el mismo largo que las otras.
  const CUARTA = {
    fisico: ['quimico-estado', 'Químico: al cambiar de estado, es otra sustancia', 'MA1', 'Cambió el estado, cierto. Pero las partículas son las mismas antes y después, solo más juntas o más separadas: un cambio de estado es físico.'],
    quimico: ['fisico-atomos', 'Físico: los átomos son los mismos que antes', 'MA2', 'Los átomos se conservan, cierto. Pero se unieron de otra forma y armaron partículas nuevas, así que hay una sustancia que antes no estaba: es químico.'],
    nuclear: ['quimico-nuclear', 'Químico: los átomos de carbono se reordenan', 'QM-NUCLEAR', 'Algo cambió en la lupa, cierto. Pero aparecen átomos de nitrógeno que antes no estaban, y una reacción química solo reordena átomos, no los cambia: es nuclear.'],
  };
  const SI_LUPA = {
    fisico: ['MA2', 'Miraste las dos lupas, bien. Pero después hay partículas que antes no estaban; en un cambio físico seguirían las mismas, solo en otro estado o lugar.'],
    quimico: ['MA1', 'Algo cambió, cierto. Pero las partículas de después son las mismas de antes; un cambio químico tendría sustancias nuevas.'],
    nuclear: ['QM-NUCLEAR', 'Algo cambió, cierto. Pero los elementos son los mismos antes y después; un cambio nuclear tendría átomos de un elemento nuevo.'],
  };
  function tLupa(rng) {
    const real = rng.elegir(['fisico', 'quimico', 'nuclear', 'quimico', 'fisico']);
    const caso = rng.elegir(Object.keys(LUPAS).filter(k => tipoLupa(LUPAS[k]) === real)), c = LUPAS[caso];
    const errores = Object.keys(OPC).filter(k => k !== real).map(k => {
      const [id, ex] = real === 'nuclear' && k === 'quimico' ? ['QM-NUCLEAR', 'Hay un cambio, cierto. Pero un cambio químico solo reordena los átomos y no crea átomos de otro elemento, y aquí aparece el nitrógeno: es nuclear.'] : SI_LUPA[k];
      return { clave: 'cambio:' + k, texto: OPC[k], ...err(id, ex) };
    });
    const [cid, ctx, cerr, cex] = CUARTA[real];
    errores.push({ clave: 'cambio:' + cid, texto: ctx, ...err(cerr, cex) });
    return {
      variables: {}, enunciado: ['La figura muestra la lupa de un frasco cerrado, antes y después de un cambio.'], pregunta: ['¿Qué tipo de cambio es?'],
      datos: [DEF_LUPA, DEF_FIS, DEF_QUI, DEF_NUC],
      figura: { svg: figuraLupas(c), alt: `Lupa de un frasco cerrado, un modelo y no una foto; cada bolita es un átomo con su símbolo. Antes, en estado ${ESTADO[c.est[0]]}: ${describe(c.antes)}. Después, en estado ${ESTADO[c.est[1]]}: ${describe(c.despues)}.` },
      alternativas: P.armarTexto({ correcta: { clave: 'cambio:' + real, texto: OPC[real] }, errores, rng }),
      respuesta: { valor: 'cambio:' + real, texto: OPC[real], unidad: '' },
      solucion: [
        [`Antes hay ${lista(c.antes.map(([s]) => fm(ESP[s].formula)))}, y después, ${lista(c.despues.map(([s]) => fm(ESP[s].formula)))}.`],
        [real === 'fisico' ? `Son las mismas partículas, que solo pasan de ${ESTADO[c.est[0]]} a ${ESTADO[c.est[1]]}.`
          : real === 'quimico' ? 'Hay partículas nuevas, pero los elementos son los mismos: los átomos se unieron de otra forma.'
            : 'Aparecen átomos de nitrógeno, que antes no estaban: un átomo de carbono pasó a ser de otro elemento.'],
        [`Es un cambio ${real === 'fisico' ? 'físico' : real === 'quimico' ? 'químico' : 'nuclear'}.`],
      ],
      _datos: { tipo: 'lupa', nivel: 2, caso },
    };
  }

  // ---- Contar moléculas contando átomos ----
  // antes: [fórmula, n]; fijo: un producto que ya se dice cuántos hay; pide: el producto que se cuenta; el: el elemento
  // que solo está en lo que se pide (después).
  const ATOMOS = {
    propano: { antes: [['C3H8', 1], ['O2', 5]], fijo: ['CO2', 3], pide: 'H2O', el: 'H' },
    propanoC: { antes: [['C3H8', 1], ['O2', 5]], fijo: ['H2O', 4], pide: 'CO2', el: 'C' },
    agua: { antes: [['H2', 4], ['O2', 2]], fijo: null, pide: 'H2O', el: 'H' },
    oxido: { antes: [['Fe', 4], ['O2', 3]], fijo: null, pide: 'Fe2O3', el: 'Fe' },
    amoniaco: { antes: [['N2', 2], ['H2', 6]], fijo: null, pide: 'NH3', el: 'N' },
    metano: { antes: [['CH4', 2], ['O2', 4]], fijo: ['CO2', 2], pide: 'H2O', el: 'H' },
    etano: { antes: [['C2H6', 2], ['O2', 7]], fijo: ['CO2', 4], pide: 'H2O', el: 'H' },
  };
  const cuenta = f => { const r = {}; for (const [, s, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) r[s] = (r[s] || 0) + (+n || 1); return r; };
  function tAtomos(rng) {
    const caso = rng.elegir(Object.keys(ATOMOS)), x = ATOMOS[caso];
    const at = {}; for (const [fo, n] of x.antes) for (const [s, k] of Object.entries(cuenta(fo))) at[s] = (at[s] || 0) + k * n;
    const enPide = cuenta(x.pide), k = enPide[x.el];
    const correcta = at[x.el] / k;
    const errores = [];
    // El otro elemento de lo que se pide, contado como si todo fuera a parar ahí.
    const otro = Object.keys(enPide).find(s => s !== x.el);
    if (otro && x.fijo && cuenta(x.fijo[0])[otro]) {
      const malo = at[otro] / enPide[otro];
      errores.push(e(malo, 'QM-CUENTA-O', `Contar átomos está bien. Pero el ${otro} también va en el ${fm(x.fijo[0])}, así que no todo termina en ${fm(x.pide)}; cuenta un elemento que solo esté ahí. Así salen ${f(malo)}.`));
    }
    errores.push(e(x.antes.reduce((t, [, n]) => t + n, 0), 'QM-MOLECULAS-IGUALES', `Algo se conserva, cierto, pero son los átomos de cada elemento, no las partículas: al unirse de otra forma pueden armar más o menos moléculas. Antes hay ${x.antes.reduce((t, [, n]) => t + n, 0)} partículas.`));
    if (k > 1) errores.push(e(at[x.el], 'QM-SUBINDICE', `Son ${at[x.el]} átomos de ${x.el}, bien contados. Pero cada ${fm(x.pide)} lleva ${k}, así que hay que repartirlos de ${k} en ${k} para saber cuántas moléculas salen.`));
    errores.push(e(correcta + 1, 'QM-CONTEO', `Contar átomos de ${x.el} está bien. Pero revisa cuántos lleva cada ${fm(x.pide)}: con ${correcta + 1} moléculas harían falta más átomos de los que hay.`));
    errores.push(e(correcta - 1, 'QM-CONTEO', `Contar átomos de ${x.el} está bien. Pero revisa cuántos lleva cada ${fm(x.pide)}: con ${correcta - 1} moléculas sobrarían átomos sin usar.`));
    // Un elemento de átomos sueltos (el hierro) no forma moléculas: «4 átomos de Fe» (auditoría, 17 nov, M9).
    const suelto = fo => /^[A-Z][a-z]?$/.test(fo);
    const antes = lista(x.antes.map(([fo, n]) => `${n} ${suelto(fo) ? (n === 1 ? 'átomo' : 'átomos') : (n === 1 ? 'molécula' : 'moléculas')} de ${fm(fo)}`));
    return {
      variables: {}, enunciado: [`En un frasco cerrado hay ${antes}. Reaccionan del todo y, después, hay ${x.fijo ? `${x.fijo[1]} moléculas de ${fm(x.fijo[0])} y ` : 'solo '}moléculas de ${fm(x.pide)}.`],
      pregunta: [`¿Cuántas moléculas de ${fm(x.pide)} hay después?`],
      datos: [DEF_CONS, 'En una fórmula, el subíndice dice cuántos átomos de ese elemento hay'],
      alternativas: P.armar({ correcta, errores: errores.filter(q => q.valor > 0 && q.valor !== correcta && P.enEscala(q.valor, correcta, q.id)), rng, texto: q => String(q) }),
      respuesta: { valor: correcta, unidad: '' },
      solucion: [
        [`Se cuenta un elemento que después solo esté en ${fm(x.pide)}: el ${x.el}.`],
        [`Antes hay ${x.antes.filter(([fo]) => cuenta(fo)[x.el]).map(([fo, n]) => `${n} × ${cuenta(fo)[x.el]}`).join(' + ')} = ${at[x.el]} átomos de ${x.el}.`],
        [`Cada ${fm(x.pide)} lleva ${k}, así que se forman ${at[x.el]} ÷ ${k} = ${correcta} moléculas.`],
      ],
      _datos: { tipo: 'atomos', nivel: 2, caso },
    };
  }

  // ---- Contar los químicos de una lista (San Marcos) ----
  function tContar(rng) {
    const ids = rng.barajar(Object.keys(FEN)).slice(0, 4), n = ids.filter(k => FEN[k].clase === 'quimico').length;
    if (n === 0 || n === 4) return null;
    const estado = ids.filter(k => FEN[k].clase === 'estado').length, dis = ids.filter(k => FEN[k].clase === 'disolver').length;
    const nuc = ids.filter(k => FEN[k].clase === 'nuclear').length;
    const errores = [
      e(n + estado, 'MA1', `Los químicos están bien. Pero un cambio de estado no forma sustancias nuevas: el agua que se evapora o se congela sigue siendo agua. Es físico. Así contaste ${n + estado}.`),
      e(n + dis, 'MA3', `Los químicos están bien. Pero disolver no forma sustancias nuevas: lo disuelto sigue entero en el líquido. Es físico. Así contaste ${n + dis}.`),
      e(n + nuc, 'QM-NUCLEAR', `Los químicos están bien. Pero el carbono-14 que pasa a nitrógeno cambia de elemento, y eso es nuclear, no químico. Así contaste ${n + nuc}.`),
      e(n - 1, 'MA2', `El criterio está bien, pero se te pasó uno que forma una sustancia nueva, como un óxido o un gas que antes no estaba. Así contaste ${n - 1}.`),
      e(n + 1, 'QM-CONTEO', `El criterio está bien, pero contaste uno que deja las mismas partículas, aunque cambie de aspecto. Así contaste ${n + 1}.`),
      e(4, 'MA1', 'En todos cambia algo, cierto. Pero romperse, disolverse o cambiar de estado deja las mismas partículas; solo en algunos aparecen sustancias nuevas. Así contaste 4.'),
    ].filter(q => q.valor !== n && q.valor > 0 && q.valor <= 4);
    return {
      variables: {}, enunciado: [`Mira estos fenómenos: ${ids.map((k, i) => `${NUM[i]}. ${FEN[k].texto}.`).join(' ')}`],
      pregunta: ['¿Cuántos son cambios químicos?'], datos: [DEF_FIS, DEF_QUI, DEF_NUC],
      alternativas: P.armar({ correcta: n, errores, rng, texto: q => String(q) }), respuesta: { valor: n, unidad: '' },
      solucion: [
        ['Un cambio es químico solo si después hay una sustancia que antes no estaba. Cambiar de estado, disolver o romper son cambios físicos.'],
        ['Clasifico cada uno: ' + ids.map((k, i) => `${NUM[i]}, ${tipoDe(FEN[k].clase) === 'quimico' ? 'químico' : tipoDe(FEN[k].clase) === 'nuclear' ? 'nuclear' : 'físico'}`).join('; ') + '.'],
        [n === 1 ? 'Solo uno es químico.' : `Son ${n} químicos.`],
      ],
      _datos: { tipo: 'contar', nivel: 3, ids },
    };
  }

  // ---- La balanza: lana de acero que arde ----
  function tBalanza(rng) {
    const cerrado = rng.moneda(), lana = rng.elegir([2.8, 5.6, 11.2]), frasco = rng.elegir([150, 200, 250]);
    const O = limpio(lana * 24 / 56), oxido = limpio(lana + O), correcta = cerrado ? frasco : limpio(frasco + O);
    const errores = cerrado ? [
      e(frasco + O, 'MA5', `El hierro toma ${f(O)} g de oxígeno, cierto. Pero ese oxígeno ya estaba dentro del frasco cerrado y la balanza ya lo pesaba: ${f(frasco + O)} g lo cuenta dos veces.`),
      e(frasco - lana, 'QM-MASA-SE-VA', `El hierro se transforma, cierto. Pero arder no destruye átomos: el hierro de la lana queda en el óxido, sobre la balanza. Así saldrían ${f(frasco - lana)} g.`),
      e(frasco - O, 'QM-MASA-SE-VA', `Se gasta oxígeno del aire de adentro, cierto. Pero no se va: queda unido al hierro en el óxido, dentro del frasco. Así saldrían ${f(frasco - O)} g.`),
      e(oxido, 'QM-SOLO-SOLIDO', `La masa del óxido, ${f(oxido)} g, está bien. Pero la balanza pesa todo lo que tiene encima: el frasco y lo que hay dentro, no solo el óxido.`),
    ] : [
      e(frasco, 'MA4', `Los átomos se conservan, cierto. Pero el frasco está abierto: entra oxígeno del aire, se une al hierro y se queda sobre la balanza. Así dirías ${f(frasco)} g.`),
      e(frasco - lana, 'QM-MASA-SE-VA', `El hierro se transforma, cierto. Pero arder no destruye átomos: el hierro de la lana queda en el óxido, sobre la balanza. Así saldrían ${f(frasco - lana)} g.`),
      e(frasco + oxido, 'QM-SUMA-OXIDO', `Sumar lo que se forma está bien. Pero el hierro del óxido ya estaba en la balanza: lo único nuevo es el oxígeno que entró. Así saldrían ${f(frasco + oxido)} g.`),
      e(oxido, 'QM-SOLO-SOLIDO', `La masa del óxido, ${f(oxido)} g, está bien. Pero la balanza pesa todo lo que tiene encima: el frasco y lo que hay dentro, no solo el óxido.`),
    ];
    return {
      variables: { m: va('masa del frasco con la lana', 'masa'), l: va('masa de la lana de acero', 'masa'), x: va('lo que marca al final', 'masa') },
      enunciado: [`Sobre una balanza, un frasco ${cerrado ? 'cerrado' : 'abierto'} con `, v('l', `${f(lana)} g`), ' de lana de acero (hierro) marca ', v('m', `${f(frasco)} g`),
        `. La lana arde por completo${cerrado ? ' con el oxígeno de adentro' : ' con el oxígeno del aire'}.`],
      pregunta: ['¿Qué ', v('x', 'marca la balanza'), ' al final?'],
      datos: ['Al arder, el hierro se une al oxígeno y forma óxido de hierro', 'Cada 56 g de hierro toman 24 g de oxígeno', 'Los átomos no se crean ni se destruyen'],
      alternativas: P.armar({ correcta, errores: errores.filter(q => q.valor > 0 && P.enEscala(q.valor, correcta, q.id)), rng, texto: q => `${f(q)} g` }),
      respuesta: { valor: correcta, unidad: 'g' },
      solucion: [
        ['Cada 56 g de hierro toman 24 g de oxígeno, así que la lana toma ', v('l', `${f(lana)} g`), ` × 24 ÷ 56 = ${f(O)} g.`],
        [cerrado ? 'El frasco está cerrado, así que ese oxígeno ya estaba adentro y nada entra ni sale.' : 'El frasco está abierto, así que ese oxígeno entra del aire y su masa se suma.'],
        [cerrado ? ['Por eso la balanza marca lo mismo que antes: ', v('x', `${f(correcta)} g`), '.'] : [v('m', `${f(frasco)} g`), ` + ${f(O)} g = `, v('x', `${f(correcta)} g`), '.']].flat(),
      ],
      _datos: { tipo: 'balanza', nivel: 3, cerrado, frasco, lana },
    };
  }

  const TIPOS = ['cual', 'cual', 'propiedad', 'propiedad', 'lupa', 'lupa', 'lupa', 'atomos', 'atomos', 'contar', 'contar', 'balanza', 'balanza'];
  const NIVEL = { cual: 1, propiedad: 1, lupa: 2, atomos: 2, contar: 3, balanza: 3 };
  const CONSTRUIR = { cual: tCual, propiedad: tPropiedad, lupa: tLupa, atomos: tAtomos, contar: tContar, balanza: tBalanza };
  // Papel (regla 6); la lupa lleva figura y no va.
  const PAPEL = { 'papel-1': 'cual', 'papel-2': 'propiedad', 'papel-3': 'cual', 'papel-4': 'atomos', 'papel-5': 'atomos',
    'papel-6': 'contar', 'papel-7': 'balanza', 'papel-8': 'balanza' };

  function generar(semilla) {
    const rng = Azar.crear(ID + '|' + semilla);
    const tipo = PAPEL[String(semilla)] || rng.elegir(TIPOS);
    for (let intento = 0; intento < 300; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      if (pr && pr.alternativas.length >= 4) {
        return { id: `${ID}#${semilla}`, variables: pr.variables, enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos,
          alternativas: pr.alternativas, solucion: pr.solucion, respuesta: pr.respuesta, _datos: pr._datos,
          ...(pr.figura ? { figura: pr.figura } : {}) };
      }
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  return { id: ID, titulo: '¿Físico, químico o nuclear?', generar, NIVEL, FEN, PROP, LUPAS, ATOMOS, ESP, COLOR };
});
