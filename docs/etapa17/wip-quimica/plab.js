
  // =====================================================================================================================
  // ---------- Laboratorio (docs/teoria.md §4b): mesas sin preguntas ----------
  // La primera abre la escala a nueve pares y a los dos sentidos (el juego de la idea 3 trae seis). La segunda deposita
  // cuatro metales con la corriente y el tiempo que se quiera. Las lecturas dicen entradas y resultado, para que el caso
  // guardado se lea solo. Los retos los comprueban las mismas cuentas del motor.
  const LAB_PARES = ['Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Pb', 'Cu', 'Ag'];
  const eLab = v => red(E0(v.ion) - E0(v.met));
  const escalaLab = v => escala(LAB_PARES, v.met === v.ion ? [] : [salto(E0(v.met), E0(v.ion), fV(eLab(v)))], {
    alt: `Escala de potenciales con una flecha del par ${parT(v.met)} al par ${parT(v.ion)}: E° = ${fV(eLab(v))}.` });
  const depLab = v => MC.faraday({ especie: v.x, I: v.i, s: v.t });
  const LAB_BANO = ['Cu', 'Ag', 'Ni', 'Zn'];
  const LAB = [
    {
      id: 'escala-completa', titulo: 'Cualquier metal, cualquier ion', pieza: 'recta',
      consigna: 'Elige un metal y la disolución de un ion. La flecha va del metal al ion: busca qué pares reaccionan solos.',
      controles: [
        { id: 'met', etiqueta: 'Metal', inicio: 'Zn', opciones: LAB_PARES.map(x => ({ valor: x, texto: x })) },
        { id: 'ion', etiqueta: 'Disolución', inicio: 'Cu', opciones: LAB_PARES.slice().reverse().map(x => ({ valor: x, texto: ion(x) })) },
      ],
      dibujo: v => REC(escalaLab(v)),
      lectura: v => (v.met === v.ion ? [`${v.met} en ${ion(v.ion)}: es su propio ion, no pasa nada.`] : [`${v.met} en ${ion(v.ion)}: `, E_, ' = ', volt(eLab(v)), eLab(v) > 0 ? ', ocurre sola.' : ', no ocurre.']),
      invitaciones: [
        { texto: 'Pon un metal en una disolución con la que no reaccione.', logrado: v => v.met !== v.ion && eLab(v) < 0, bien: 'El par del ion tiene menor potencial que el del metal: no le quita electrones.' },
        { texto: 'Busca la reacción de mayor E° de toda la escala.', logrado: v => v.met === 'Mg' && v.ion === 'Ag', bien: `Magnesio en Ag⁺: los dos extremos de la escala, ${fV(red(E0('Ag') - E0('Mg')))}.` },
        { texto: 'Busca el par que reacciona solo con el menor E° posible.',
          logrado: v => eLab(v) > 0 && LAB_PARES.every(a => LAB_PARES.every(b => red(E0(b) - E0(a)) <= 0 || red(E0(b) - E0(a)) >= eLab(v) - 1e-9)),
          bien: 'Muy poco, pero positivo: igual ocurre sola. Lo que manda es el signo.' },
        { texto: 'Guarda un par y el mismo par al revés.',
          logrado: (v, guardados) => v.met !== v.ion && guardados.some(g => g.met === v.ion && g.ion === v.met) && guardados.some(g => g.met === v.met && g.ion === v.ion),
          bien: 'El mismo número con el signo cambiado: solo uno de los dos sentidos ocurre solo.' },
      ],
    },
    {
      id: 'bano-libre', titulo: 'Deposita otro metal', pieza: 'quim-electro',
      consigna: 'El mismo baño, ahora con el metal que elijas. Cambia la corriente y el tiempo, y compara las masas.',
      controles: [
        { id: 'x', etiqueta: 'Metal', opciones: LAB_BANO.map(x => ({ valor: x, texto: `${x} (${ion(x)})` })) },
        { id: 'i', etiqueta: 'I', min: 1, max: 10, paso: 1, inicio: 5, unidad: 'A', decimales: 0 },
        { id: 't', etiqueta: 't', min: 965, max: 9650, paso: 965, inicio: 1930, unidad: 's', decimales: 0 },
      ],
      dibujo: v => { const r = depLab(v); return { pieza: 'quim-electro', datos: { vista: 'objeto', objeto: 'bano', I: `${v.i} A`, t: `${fmt(v.t, 0)} s`, m: `${fmt(r.g, 3)} g`, capa: Math.min(1, r.g / 40),
        alt: `Baño de ${nom(v.x)}: la fuente marca ${v.i} A, el cronómetro ${fmt(v.t, 0)} s y la balanza ${fmt(r.g, 3)} g.` }, estado: {} }; },
      lectura: v => { const r = depLab(v); return [`${v.x}: `, coul(r.Q), ' → ', molE(r.molE), ' de ', e_, ' → ', gram(r.g)]; },
      invitaciones: [
        { texto: 'Deposita más de 20 g de plata.', logrado: v => v.x === 'Ag' && depLab(v).g > 20, bien: 'Un electrón por átomo y átomos pesados: la plata junta masa rápido.' },
        { texto: 'Guarda cobre y plata con la misma corriente y el mismo tiempo.',
          logrado: (v, guardados) => ['Ag', 'Cu'].includes(v.x) && guardados.some(g => ['Ag', 'Cu'].includes(g.x) && g.x !== v.x && g.i === v.i && g.t === v.t) && guardados.some(g => g.x === v.x && g.i === v.i && g.t === v.t),
          bien: 'La misma carga, y la plata pesa más del triple: un electrón por átomo.' },
        { texto: 'Guarda dos casos del mismo metal con igual masa y distinta corriente.',
          logrado: (v, guardados) => guardados.some(g => g.x === v.x && g.i !== v.i && Math.abs(depLab(g).g - depLab(v).g) < 1e-9) && guardados.some(g => g.x === v.x && g.i === v.i && g.t === v.t),
          bien: 'La masa sigue a la carga, corriente por tiempo, no a la corriente sola.' },
        { texto: 'Busca el metal que menos masa deposita con la misma carga.', logrado: v => LAB_BANO.every(x => depLab(v).g <= depLab(Object.assign({}, v, { x })).g + 1e-12), bien: 'El níquel: dos electrones por átomo y la masa molar más baja de los cuatro.' },
      ],
    },
    {
      id: 'mapa-libre', titulo: 'El mapa del zinc, sin meta', pieza: 'quim-electro',
      consigna: 'Mueve el punto por el diagrama del zinc. Guarda los puntos que quieras comparar.',
      controles: [
        { id: 'ph', etiqueta: 'pH', min: 0, max: 14, paso: 0.5, inicio: 7, decimales: 1 },
        { id: 'e', etiqueta: 'E', min: -1.4, max: 0.4, paso: 0.1, inicio: -0.5, unidad: 'V', decimales: 1 },
      ],
      dibujo: v => MAPA({ x: v.ph, y: v.e }),
      lectura: v => [`pH ${fmt(v.ph, 1)}; `, Em_, ' = ', volt(v.e), `: ${({ ion: 'Zn²⁺ disuelto', hidroxido: 'Zn(OH)₂ sólido', metal: 'zinc metálico' })[MP.zona(v.ph, v.e)]}.`],
      invitaciones: [
        { texto: 'Encuentra un punto de pH 13 donde el zinc quede metálico.', logrado: v => v.ph === 13 && MP.zona(v.ph, v.e) === 'metal', bien: 'A pH 13 hay que bajar más que a pH 3: la línea inclinada baja.' },
        { texto: 'Guarda dos puntos con el mismo potencial: uno de Zn²⁺ y otro de Zn(OH)₂.',
          logrado: (v, guardados) => guardados.some(g => Math.abs(g.e - v.e) < 1e-9 && MP.zona(g.ph, g.e) !== MP.zona(v.ph, v.e) && ['ion', 'hidroxido'].includes(MP.zona(g.ph, g.e)) && ['ion', 'hidroxido'].includes(MP.zona(v.ph, v.e))) && guardados.some(g => g.ph === v.ph && g.e === v.e),
          bien: 'Solo cambiaste el pH y cruzaste la línea vertical.' },
        { texto: 'A 0,4 V, busca el pH más alto con el zinc disuelto.', logrado: v => Math.abs(v.e - 0.4) < 1e-9 && v.ph === 5.5, bien: 'Medio punto más de pH y ya cruzas la vertical, cerca de 5,7.' },
      ],
    },
  ];
  const LAB_IDEAS = { 'escala-completa': ['espontaneidad'], 'bano-libre': ['electrolisis-faraday'], 'mapa-libre': ['pourbaix'] };
  const PROBAR = { C1, PB, PH0, pintar, conv, escala, mapaDatos, pilaDatos, LAB_PARES };
