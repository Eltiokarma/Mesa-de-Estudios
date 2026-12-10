# Auditoría de contenido: «Compatibilidad e incompatibilidad» (razonamiento-verbal.compatibilidad)

10 dic 2026 (etapa 15, tercer tramo). Auditor que no escribió la unidad y que además terminó lo que el constructor dejó
a medias (`docs/metodo/unidad/cierre-delegado.md` + `5-auditor.md`). Contrato: `docs/plan-calidad.md` §3; vara:
`docs/molde-unidad.md`; reglas: `docs/metodo/unidad/reglas-validador.md`; decisiones: `docs/etapa15/propuesta-razonamiento-verbal.md` §10.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/compatibilidad.js` (sin `calidad: 2`): 4 ideas con sus momentos, 60
  ejemplos, 4 hojas de «Así se resuelve» y 6 «Ahora tú» por idea, las 4 predicciones, los 4 juegos con su misión, el
  glosario y los 4 «En el mundo».
- La práctica `plantillas/compatibilidad/`: 8 tipos (2 por idea), banco de 12 textos (3 por idea), `casos.json` (21)
  y `papel.json` (8).
- La app a 390 px (`--entera`), servidor propio en el puerto 4707, y `herramientas/ecuaciones-ancho.js`.

**Cuentas (en verbal: la clave).**
- **Los 104 textos de la teoría, leídos uno por uno.** Con un volcado propio (copia de la unidad en el scratchpad que
  solo registra cada pregunta; no usa las funciones de la unidad para juzgar) se leyó cada texto con su afirmación
  buena y sus trampas, y se juzgó cada una contra el texto: casilla (compatible, incompatible, sin decidir) y si es la
  que se pide. Los 20 ejemplos de nivel 1 se leyeron aparte (afirmación y veredicto). Resultado: en 101 hay una sola
  respuesta defendible tal como están; en 3 la buena era discutible (A1, A2, M1) y se corrigieron.
- **Los 12 textos de la práctica**, igual, con el juez escrito a mano de su prueba (trozo de la respuesta por texto).
  Sin respuestas dobles. `casos.json` se rehízo con una clave escrita aparte (texto completo de la respuesta por ítem)
  y ahora cubre los 12 textos.
- **Citas.** Toda «oración N» o «las oraciones N y M» de los 115 textos (teoría y práctica) existe: script propio, 0
  fuera de rango.
- **Idea 3, la casilla del juego** (`casillaAlc`): se rehizo a mano la tabla de 3 × 4 (folleto × afirmación); coincide.
- **Fugas de forma**, medidas con script (palabras y letras, larga, corta, la que más repite el texto, negación,
  absoluto, la última), en la unidad y por idea: todo dentro del azar ± 10 después de las correcciones (la prueba de la
  unidad lo exige). En la práctica (2 000 semillas): larga 21 %, corta 27 %, larga en palabras 23 %, corta en palabras
  13 %, la que más repite 26 %, con azar 22 % (antes: la más larga acertaba 49 %).

## Hallazgos

| # | Gravedad | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- | --- |
| A1 | Alta | 13 (una sola respuesta) | idea 3, «Así se resuelve», hoja «Lanchas del muelle» | «Una lancha sale a las 5» frente a «Ninguna lancha sale después de las 4»: si son las 5 de la mañana, no choca (y el cartel tiene lanchas de la mañana). | Hecha: la oración 3 dice «Ninguna lancha sale de noche» y la buena «Una lancha sale de noche». |
| A2 | Alta | 13 | idea 3, «Ahora tú», «Buses a Juliaca» | «Un bus a Juliaca sale a las 4» frente a «Ningún bus sale antes de las 5 de la mañana»: a las 4 de la tarde no choca. | Hecha: «Un bus a Juliaca sale a las 4 de la mañana.» |
| A3 | Alta | 13 (fuga) | práctica | La correcta era la más larga en 49 % de los problemas (azar 22 %); la prueba del generador fallaba. | Hecha: se reescribieron 20 afirmaciones del banco (buenas y trampas) sin cambiar su casilla; ahora todo dentro de ± 10 en total. La prueba pasa de ± 15 a ± 10. |
| M1 | Media | 13 | idea 3, «Ahora tú», «Juegos del recreo» | «Ayer no hubo profesor en el patio» frente a «En el recreo siempre hay un profesor en el patio»: fuera del recreo no choca. | Hecha: «Ayer, en el recreo, no hubo profesor en el patio.» |
| M2 | Media | práctica | `plantillas/compatibilidad/` | El tercer texto por idea estaba escrito pero sin probar; `casos.json` no cubría «canasta». | Hecha: pruebas en verde (30) y un caso más. |
| B1 | Baja | 13 | idea 3, «Ahora tú», «Postas del distrito» | «La vacuna es gratis en cualquier posta» estira el texto, que habla de las postas del distrito. | Hecha: «… en cualquier posta del distrito.» |
| B2 | Baja | estilo | idea 3, ejemplos 3 y 5 (nivel 1) | La solución quedaba «Sin decidir. «algunos» asegura…»: minúscula después del punto. | Hecha: «El mensaje dice «algunos»: …» y «La oración 1 dice que no todos viven en Juliaca: …». Igual en el porqué de «kioscos» de la práctica. |
| B3 | Baja | estilo | idea 3, «Ahora tú» (6 casos) | Varias soluciones empiezan con una cita en minúscula («no todas llegan» asegura…). Se lee bien después de la letra en los ejemplos; solo en «Ahora tú» abre la frase. | Sin cambiar (cosmético). |
| B4 | Baja | 13 | idea 4, ejemplo «Biblioteca por la tarde» | La trampa de detalle «abrir los lunes y los viernes» cambia los días del pedido mismo; se puede discutir si toca la idea principal. Su explicación lo aclara y la buena es indiscutible. | Sin cambiar; anotado para el lector. |

Sin hallazgos en: datos que regalen el paso (los Datos son las definiciones de las casillas, iguales en teoría y
práctica), Predice sin Datos y sin adelanto en el juego (lo comprueba la prueba M7), notación (no hay símbolos),
ecuaciones a 390 px (36 pantallas, 288 renglones, nada se parte), papel con la marca simulada (0 fallas) y colores
(paleta de lectura, prueba R9).

**«En el mundo».**
- Idea 2, Venus: NASA, Venus Fact Sheet, rotación sideral −5 832,6 h (≈ 243,0 días) y periodo orbital 224,701 días;
  coincide con «unos 243» y «unos 225». Verificado por búsqueda (el sitio de la NASA no se puede abrir desde esta sesión).
- Idea 4, Darwin: «On the Origin of Species» (1859), capítulo VI, «Difficulties on Theory», con la sección
  «Organs of extreme perfection and complication» sobre el ojo, que Darwin admite como dificultad y responde. Se cuenta
  sin citarlo. Verificado por búsqueda (Darwin Online y Gutenberg).

**Pruebas que exigen que la unidad NO tenga `calidad: 2`:** ninguna en las de la unidad y la práctica.

## Lo que está bien y hay que copiar al molde
- El juez de la unidad (`compatibilidad.test.js`): la clave escrita a mano por texto y la prueba de «104 textos
  distintos» hacen que nada se repita entre ejemplos, hojas, «Ahora tú» y predicciones.
- Las familias de trampas (`FAM`) con su casilla y su apertura del «siFuera»: cada explicación empieza por lo que el
  alumno pensó bien y da el porqué contra ese texto.

## Reglas que faltan en el contrato o el validador
| Regla | ¿Automática? |
| --- | --- |
| En verbal, toda hora en una afirmación que se compara con otra hora del texto dice «de la mañana/tarde/noche» si la otra mitad del día cambia la casilla. | Parcial: avisar cuando un número de hora sin «mañana/tarde/noche» aparece junto a «antes de» o «después de». |
| Las fugas de la práctica se miden también por idea y se anotan, aunque con tres textos no se puedan cumplir. | Sí (script de medidas). |

## Correcciones (10 dic)
- A1, A2, M1, B1: afirmaciones y textos corregidos en la unidad; la clave del juez de `compatibilidad.test.js`
  actualizada para esos cuatro textos.
- A3: banco de la práctica reescrito en 20 afirmaciones (ninguna cambia de casilla; cada una releída contra su texto);
  `papel.json` regenerado con `herramientas/papel-generador.js`; `casos.json` rehecho con clave aparte (21 casos, los
  12 textos); la prueba de fugas pasa a ± 10.
- B2: dos porqués de la idea 3 y uno de la práctica.
- Pruebas: `compatibilidad.test.js` (39) y `plantillas/compatibilidad/generador.test.js` (30) en verde.
