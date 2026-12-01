/*
 * Apertura de «Trabajo y energía» (docs/metodo/apertura-pisa.md; criterio en docs/metodo/entrada-pisa.md).
 * El choque está en la Carretera Central: un camión baja de Ticlio a Lima casi sin acelerador, con freno de motor y los
 * frenos a ratos, porque la energía que trae desde arriba es demasiada para dejársela solo a los frenos. Lo que el alumno se lleva va en ficha.seLleva.
 * No adelanta la Predice de la idea 1 (la mochila llevada en horizontal: 0 J), la de la idea 2 (360 J), la de la idea 3
 * (baja 120 J con las dos referencias), la de la idea 4 (los dos toboganes dan la misma rapidez), la de la idea 5 (la
 * rampa de 53°) ni la de la idea 6 (625 W). Colores: la temperatura en verde (c-d), que la unidad no usa para ninguna
 * fuerza; las alturas van en tinta.
 */
(function (raiz, def) {
  if (typeof module === 'object' && module.exports) module.exports = def;
  else (raiz.Aperturas = raiz.Aperturas || {})[def.unidad] = def;
})(typeof self !== 'undefined' ? self : this, (function () {
  // Un camión chico de costado, con la cabina a la derecha, apoyado en (x, y) e inclinado `g` grados.
  const camion = (x, y, g, estilo) => `<g transform="translate(${x} ${y}) rotate(${g})" ${estilo}>
      <rect x="-34" y="-30" width="44" height="26" rx="2" stroke-width="2.5"/>
      <path d="M12 -4V-22h12l8 10v8Z" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="-22" cy="-2" r="6" stroke-width="2.5"/><circle cx="22" cy="-2" r="6" stroke-width="2.5"/></g>`;
  // Termómetro: tubo con su bulbo; `nivel` de 0 a 1.
  const termometro = (x, nivel, texto) => {
    const arriba = 64, abajo = 148, alto = abajo - arriba, h = Math.round(alto * nivel);
    return `<rect x="${x - 8}" y="${arriba}" width="16" height="${alto + 6}" rx="8" style="fill:var(--card)" stroke="currentColor" stroke-width="2.5"/>
      <rect x="${x - 4}" y="${abajo - h}" width="8" height="${h + 6}" rx="4" style="fill:var(--c-d)"/>
      <circle cx="${x}" cy="${abajo + 14}" r="13" style="fill:var(--c-d)" stroke="currentColor" stroke-width="2.5"/>
      <text x="${x - 14}" y="${abajo + 50}" text-anchor="middle" font-size="17" font-weight="800" style="fill:var(--c-d)">frenos</text>
      <text x="${x - 14}" y="${abajo + 71}" text-anchor="middle" font-size="17" font-weight="800" style="fill:var(--c-d)">${texto}</text>`;
  };
  // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/aperturas.md, ficha grave): se retiró el
  // vapor y el tanque de agua. El panel derecho ya no dibuja frenos humeando como algo normal: muestra la energía que hay
  // que quitarle al camión en la bajada, repartida entre el freno de motor, los frenos a ratos y el aire.
  const flecha = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--c-d)" stroke-width="3" stroke-linecap="round"/>
      <circle cx="${x2}" cy="${y2}" r="4" style="fill:var(--c-d)"/>`;
  // La ladera baja de Ticlio (arriba a la izquierda) a Lima (abajo a la derecha), con 35° de pendiente dibujada.
  const panel = (x0, titulo, calculo, pie) => {
    const ladera = `<path d="M${x0 + 8} 100L${x0 + 190} 228H${x0 + 252}V250H${x0 + 8}Z" style="fill:var(--line)"/>
      <path d="M${x0 + 8} 100L${x0 + 190} 228H${x0 + 252}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    const derecha = calculo
      ? `<text x="${x0 + 160}" y="100" text-anchor="middle" font-size="22" font-weight="800" style="fill:var(--c-d)">1,4 GJ</text>
      ${flecha(x0 + 132, 152, x0 + 180, 130)}
      <text x="${x0 + 188}" y="136" font-size="16" font-weight="800" style="fill:var(--c-d)">motor</text>
      ${flecha(x0 + 140, 170, x0 + 196, 162)}
      <text x="${x0 + 204}" y="168" font-size="16" font-weight="800" style="fill:var(--c-d)">frenos</text>
      ${flecha(x0 + 142, 188, x0 + 196, 194)}
      <text x="${x0 + 204}" y="200" font-size="16" font-weight="800" style="fill:var(--c-d)">aire</text>`
      : termometro(x0 + 228, 0.3, 'tibios');
    return `<text x="${x0 + 130}" y="30" text-anchor="middle" font-size="24" font-weight="800" fill="currentColor">${titulo}</text>
      ${ladera}
      <text x="${x0 + 10}" y="72" font-size="18" font-weight="800" fill="currentColor">Ticlio, 4818 m</text>
      <text x="${x0 + 222}" y="272" text-anchor="middle" font-size="18" font-weight="800" fill="currentColor">Lima</text>
      ${camion(x0 + 58, 135, 35, 'style="fill:var(--card)" stroke="currentColor" stroke-dasharray="4 4"')}
      ${camion(x0 + 120, 178, 35, 'style="fill:var(--card)" stroke="currentColor"')}
      ${derecha}
      ${pie.map((l, i) => `<text x="${x0 + 130}" y="${312 + i * 26}" text-anchor="middle" font-size="22" style="fill:var(--muted)">${l}</text>`).join('')}`;
  };
  const svg = `<svg viewBox="0 0 520 350" width="520" height="350" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <line x1="260" y1="12" x2="260" y2="340" style="stroke:var(--line)" stroke-width="2"/>
    ${panel(0, 'Lo que predice', false, ['Frenar entibia,', 'como en tus manos'])}
    ${panel(260, 'Lo que se calcula', true, ['Mucha energía', 'que hay que repartir'])}
  </svg>`;

  return {
    unidad: 'fisica.trabajo-y-energia',
    // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/aperturas.md, ficha grave): antes el texto
    // daba por normal frenar todo el camino y mojar los frenos calientes. Ahora el camión baja controlado, con freno de
    // motor y los frenos a ratos (California DMV, guía para camioneros), y el choque es el tamaño de la energía.
    titulo: '¿Por qué un camión que baja de la sierra sin acelerar no puede bajar solo con sus frenos?',
    parrafos: [
      'Por la Carretera Central, un camión cargado baja de Ticlio, a 4818 m sobre el mar, hasta Lima, casi 4,7 km más abajo, y en casi toda la bajada el chofer no pisa el acelerador. ' +
        'Aun así, no deja que el camión se lance: baja en una marcha baja para que el motor lo retenga, lo que se llama freno de motor, y pisa los frenos solo a ratos para que no se recalienten.',
      'Que haga falta frenar no extraña, pero parece que costaría poco, porque frenar es rozar y el roce apenas calienta, como cuando te frotas las manos. ' +
        'Al frotarte las manos el esfuerzo lo pones tú, mientras que en la bajada nadie empuja al camión ni el motor lo jala. ' +
        'Con esa idea, los frenos solos bastarían para toda la bajada y llegarían a Lima tibios, como tus manos.',
      'El camión trae algo desde arriba por estar a esa altura, y al bajar ese algo no se pierde: si nada lo retuviera se volvería rapidez, y el motor, los frenos y el aire lo van quitando para que el camión no se embale. ' +
        'Si todo lo que trae un camión de 30 t fuera a parar al agua, la cuenta dice que alcanzaría para llevar el agua de casi cuatro tanques de techo desde la temperatura del caño hasta que empiece a hervir, y por eso esa tarea no se les deja solo a los frenos. ' +
        'Ese algo es la energía, y esta unidad trata de ella y del trabajo, que es la manera en que una fuerza la pasa de un cuerpo a otro.',
    ],
    figura: {
      antes: 2,
      svg,
      alt: 'El mismo camión que baja por la ladera desde Ticlio, a 4818 m, hasta Lima. Lo que predice la idea de que frenar es rozar y el roce apenas entibia, como al frotarse las manos: los frenos solos llegan tibios. Lo que se calcula: el camión cargado trae desde arriba unos 1,4 GJ de energía, que hay que irle quitando en la bajada entre el freno de motor, los frenos y el aire.',
    },
    pregunta: 'Si el mismo camión bajara vacío, con menos de la mitad de su masa, ¿crees que en la bajada habría que quitarle más, igual o menos energía que cuando baja cargado?',
    ficha: {
      // Mesa (1 dic, delegado): rótulo honesto: el panel derecho dice cómo se obtiene el dato (docs/metodo/apertura-pisa.md).
      panelDerecho: 'calculado',
      seLleva: 'La energía no desaparece, cambia de forma: la que tiene un camión por estar en la altura hay que irla quitando mientras baja, y es tanta que no se le deja solo a los frenos.',
      alcance: 'Parcial (núcleo: conservación y transformación de la energía en un sistema, con un cálculo de orden de magnitud). El teorema del trabajo y la energía cinética en su forma algebraica no entra en PISA.',
      choque: 'El roce entibia, como las manos que se frotan, así que unos frenos bastarían para la bajada y llegarían tibios; la cuenta dice que un camión cargado trae desde Ticlio energía para calentar hasta 100 °C unos 4100 L de agua, y por eso se baja con freno de motor y los frenos a ratos.',
      atajo: 'El roce calienta, como frotarse las manos: el texto lo da por bueno como mecanismo, pero no dice de dónde viene tanta energía, porque al frotarse las manos el esfuerzo lo pone uno y en la bajada no lo pone nadie. No hay una explicación trampa que se pueda descartar con un dato sencillo.',
      porVerificar: [
        'Altitud de Ticlio (abra de Anticona): 4818 m; Lima, unos 150 m (de memoria): de ahí sale «casi 4,7 km más abajo».',
        'Verificado (auditoría de fuentes, 30 nov, docs/investigacion/verificacion-mundo-2/aperturas.md): en bajadas largas el chofer usa el freno de motor y los frenos de servicio como complemento (California DMV, guía para camioneros: «supplement to the braking effect of the engine»). Se retiró el tanque de agua y el vapor, que presentaban como normal un recalentamiento peligroso.',
        'La cuenta del párrafo 3 (recalculada en la auditoría): 30 000 kg × 9,8 m/s² × 4670 m ≈ 1,37 GJ; calentar agua de 20 °C a 100 °C pide unos 335 kJ por kilo, así que alcanzaría para unos 4100 L, casi cuatro tanques de 1100 L. No la vaporiza. En la realidad se reparte entre freno de motor, frenos, aire y rodadura, por eso el texto dice «si todo fuera a parar al agua».',
        'Que el chofer casi no pise el acelerador al bajar (es lo esperado en una bajada larga, con freno de motor).',
      ],
      notas: [
        'Auditoría de fuentes (30 nov): título, párrafos 1 a 3, figura, pregunta y ficha rehechos para un descenso controlado; el caso (Ticlio a Lima) y la cuenta se conservan. La pregunta ya no promete una temperatura de frenos: pregunta por la energía que hay que quitar.',
        'La pregunta se puede intentar con el párrafo 3: vacío trae menos energía desde arriba, así que hay que quitarle menos. Abre la idea de que la energía depende de la masa y de la altura (idea 3) sin dar la fórmula.',
        'Contenido, para Gerson: el camión es un vehículo, como la combi de la apertura de «Dinámica» (vecina en la rama); el tipo de hecho es distinto (allá se empuja y gana rapidez; aquí se frena y se calienta). Si se quiere evitar dos vehículos seguidos, el reemplazo sería otro choque de energía.',
        'El texto no compara caminos (toboganes o rampas) para no tocar las Predice de las ideas 4 y 5, ni habla de cargar algo en horizontal (idea 1).',
        'Revisión del Escribidor Escribano (27 nov): el párrafo 3 cerraba repitiendo la conservación como regla («Eso que cambia de forma sin desaparecer es la energía»), que la primera oración ya mostraba con el caso; ahora dice «Ese algo es la energía». La primera oración mezclaba «se convertiría» y «convierten» con un inciso entre el sujeto y el verbo («los frenos, para que la rapidez no crezca, lo convierten»); ahora va «sin frenos se volvería rapidez, y los frenos lo vuelven calor para que el camión no se embale». «En la cuenta, si todo…» pasó a «Si todo…, la cuenta dice que alcanzaría», que deja claro que es cálculo. «Lo que uno espera» pasó a «lo que esperarías». No delata: no compara caminos (ideas 4 y 5) ni da la fórmula de la energía potencial (idea 3).',
        'Doble revisión (27 nov): el párrafo 2 decía «lo que esperarías es que la bajada no le cueste nada a nadie y que los frenos lleguen fríos a Lima», y el panel «Lo que predice» ponía «frenos fríos». Era un muñeco de paja: cualquiera sabe que frenar calienta. Ahora la predicción es la que un alumno sí hace, que el roce calienta, y se lleva hasta donde da: como las manos que se frotan, los frenos llegarían tibios, y lo medido es que el agua que les cae sale en vapor, sin que nadie ponga el esfuerzo. El termómetro de «Lo que predice» pasó de «fríos» a «tibios», con el pie «El roce entibia, como en tus manos». «Unos cuatro tanques» pasó a «casi cuatro», porque la cuenta da 3,7. El título, el caso, el párrafo 3 y la pregunta no cambian.',
        'Tercera pasada (27 nov): sin ecuaciones en la oración. «Los frenos trabajan todo el camino» (trabajo de la calle) chocaba con «el trabajo» de la física del párrafo 3, que es el tema: ahora «no se sueltan en todo el camino».',
      ],
    },
  };
})());
