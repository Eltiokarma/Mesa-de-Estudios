# Auditoría de contenido: «Eliminación de oraciones» (razonamiento-verbal.eliminacion-de-oraciones)

2 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa11/propuesta-verbal.md` (§12 resume este cierre).
Lo que vio el lector en frío y cómo se corrigió: `rutinas/frio/razonamiento-verbal.eliminacion-de-oraciones.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/eliminacion-de-oraciones.js` (v0.3.0, sin `calidad: 2`): 5 ideas con sus
  momentos, 75 ejemplos, «Así se resuelve» (4 hojas por idea), «Ahora tú» (6 casos por idea), glosario, 5 mesas.
  En total, 135 textos (130 en ejercicios y 5 de «Lee» y «Juega»).
- La práctica `plantillas/eliminacion-oraciones/`: 10 tipos (2 por idea), banco de 20 textos, `casos.json`, `papel.json`.
- La pieza compartida `rv-soporte` (`estado.fondo`), los códigos RVE, la ficha del catálogo y las marcas del avance.
- La app a 390 px con `--entera --lector` (puerto 4548): 115 capturas antes y otra tanda después de corregir, sin
  pantallas de error ni md5 repetidos (la subcarpeta `lector/` trae 15 copias, como siempre).

**Cuentas (en verbal: cada clave, rehecha leyendo el texto).** Scripts en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e11/rv-cierre/aud/`.
- `dump.js` vuelca los 155 textos (135 de la teoría y 20 del banco) con sus oraciones; `ciego.txt` los muestra sin la
  clave ni el criterio. Leí los 155 en ciego y escribí mi clave (`miclave.js`) antes de mirar la del constructor: coincidió
  en 154. El que no (pan de quinua) era ambiguo (A9). Además leí cada texto contra su título para buscar una segunda
  oración defendible: así salieron A1 a A9 y M1 a M5.
- Con mi clave se comprobaron 2089 respuestas de la teoría: las 5 predicciones, los 75 ejemplos (y la letra de los 25 de
  nivel 3), 200 semillas de «Ahora tú» y 200 de «Así se resuelve» por idea, la misión de los cuatro juegos de tapar y la
  pregunta de cada «En el mundo». Y 2000 problemas del generador. Cero diferencias después de corregir.
- `mifuga.js` mide 12 reglas que no leen, con otra forma de contar palabras que `fugas.js` (raíz de cinco letras,
  Jaccard): la más larga y la más corta (en letras y en palabras), la que más y la que menos repite el título, la última,
  la primera, el par más parecido (cualquiera de las dos y la más corta del par), la más aislada y la que no abre con
  conector.
- Validador con `calidad: 2` simulada: sin hallazgos (200 semillas) antes y después.

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 10, 13 | Idea 3, «Las lluvias de enero» (Ahora tú) | «En julio, en cambio, no cayó una gota. Ese mes fue de los más secos…»: «Ese mes» retoma julio, la oración más cercana, y entonces la 4 no niega nada. | «Aquel enero fue de los más secos…». |
| A2 | 10, 13 | Idea 3, «El río Coata en febrero» (Así se resuelve) | «Ese mes, el río llevó menos caudal que nunca» viene después de «En abril…»: se puede leer abril, y no hay choque. | «Aquel febrero, el río…». |
| A3 | 10 | Idea 3, «El equipo de vóley» | «En marzo cayó derrotado…» sigue a «El año pasado, en cambio, perdió la final»: puede ser marzo del año pasado. | «En marzo de este año…». |
| A4 | 10 | Idea 3, «El bus de las comunidades» (ejemplo de nivel 2) | «Como nadie los recoge, esos estudiantes llegan caminando» sigue a «Los sábados no hay recorrido»: se lee como lo que pasa los sábados. | «A los alumnos de las comunidades nadie los recoge: llegan caminando todos los días.» |
| A5 | 10 | Idea 3, «Las clases de natación»; idea 5, «El examen de recuperación»; banco, «El concurso de dibujo» | Dos datos chocan (gratuitas / cinco soles; lunes 8 / martes 9; viernes 20 / viernes 27) y ninguna otra oración elige: quitar la primera deja un texto igual de coherente. | Que otra oración confirme lo afirmado: «…y en ninguno se paga», «Ese lunes lo darán…», «Hasta ese día, cada alumno…». |
| A6 | 10 | Idea 4, «Plantas que resisten las heladas» (Predice, Mira y Regla) | «Con esa papa se prepara el chuño» habla del uso, no de resistir heladas: es tan impertinente como la 4 es redundante. Lo vio también el lector. | «Por eso, esa papa se siembra en las partes más altas, donde otras se hielan.» |
| A7 | 10 | Idea 2, «Las abejas y las flores»; idea 5, «El agua del caño»; banco, «La oca» | Una oración de otro aspecto además de la que sobra: el tamaño de la colmena (no habla de flores); la ducha (el texto trata de cepillarse); la mazamorra (el título era «La cosecha de la oca»). | Abejas que visitan miles de flores; un caso de una familia que cierra el caño; título «La oca». |
| A8 | 10 | Idea 3, «La cosecha de habas» (Ahora tú) | «Aun así, el precio en la feria bajó» solo tiene sentido después de la 3, que es la que sobra. Lo vio el lector. | «Por eso, en la feria hubo muchas habas para vender», que retoma la 1. |
| A9 | 10 | Banco, «El pan de quinua» | «Su valor en proteína supera al del pan blanco» y «Ese pan de quinua tiene más proteína que el de trigo solo» dicen lo mismo; el «dice más» anotado («de qué pan se habla») no se ve. Mi clave dio la 3. | La 3 dice también por qué: «…porque la quinua es rica en ella». |
| A10 | 10, 1 | `MUNDO_5` (GCC) y `MUNDO_4` (Pew) | Compilador, procesador, «código muerto», `-fdce`: un alumno de 5.º no lo entiende (el lector tampoco). Los enlaces rotos de Pew se entienden, pero quedan lejos. | Triaje en emergencia (NTS 042-MINSA) y el drenaje bajo Machu Picchu (Wright y Valencia Zegarra, 2000). |

### Media

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 10 | Idea 1, «Abrigo para las heladas»; idea 5, «El descanso de la vista» | El título no cubre una oración que se queda: «las clases empezarán a las ocho y media» no es abrigo; «no usar el celular a oscuras» no es descanso. | «Los niños y las heladas»; «La vista y el celular». |
| M2 | 10 | Idea 3, «El nuevo paradero» | «Hoy todavía se detienen en el lugar antiguo» puede ser cierto aunque el paradero se haya mudado: las combis paran donde quieren. | «Hoy el paradero sigue junto a la plaza, donde siempre estuvo.» |
| M3 | 10 | Idea 4, «La cuota», «Préstamo de libros», «La tarjeta del bus»; idea 4, «La entrada al museo» | La que sobra por redundante también choca con la excepción («todos juntan esa misma suma», «cada libro», «nadie viaja sin», «cada vez que entra»). El lector dudó del tipo en la cuota. | Que la redundante diga lo mismo que la general, sin un «todos» que niegue el caso aparte. |
| M4 | 10 | Idea 2, «El reloj de sol», «La alpaca huacaya» | La que sobra parecía traer algo propio («hacia dónde apunta», «rizos apretados»). | «Esa mancha oscura sirve para saber la hora»; «…crespo, lleno de rizos». |
| M5 | 9, 10 | Banco, «El club de ajedrez» | «Por ejemplo, los mayores enseñan…» sin idea general que ejemplificar. | «En cada reunión del club, los mayores…». |
| M6 | 10 | Redundancia: la más corta | Con mi conteo, en los 56 textos de redundancia la más corta es la que sobra en el 34 % (azar 22 %); en la práctica, «la más corta del par más parecido» acierta el 36 % (azar 23 %). | Alargar sin agregar información la que sobra en los textos donde era la más corta. |
| M7 | 4 | Hojas de nivel 3 de los ejemplos | Las alternativas salían dos veces: en la lista del ejercicio y dentro de la hoja (lector, tarjetas 03, 06, 09, 12 y 15). | La hoja trae solo el texto; las alternativas, una vez. |
| M8 | 12 | `corta()`, razones de cada incorrecta | «habla del aspecto con otras palabras», «repite una palabra, pero aporta», «habla de otro momento» (suena a motivo para eliminar). Lo vio el lector. | «sigue en el tema, aunque no repita el título», «repite una palabra, pero trae algo nuevo», «no choca, porque habla de otro momento». |

### Baja

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| B1 | 10 | Toda la unidad | La 1 nunca sobra (0 de 155): en las hojas de examen, «Oración 1» se descarta sin leer. Es la regla que la unidad enseña (la que presenta el tema no sobra, RV38) y es fiel al examen. | Dejarlo; vigilar. |
| B2 | 10 | Práctica | Dos textos por tipo: la práctica se repite pronto. | Para una tanda futura: crecer el banco a 6 por idea. |
| B3 | 2 | App, `app/teoria.js:1283` | El aviso del juego dice «Arrastra los círculos de la figura, o usa − y +», y en verbal los controles son botones «la 1…la 5». Es de la app, no de la unidad. | Para la sesión: si todos los controles son de opciones, «o toca los botones de abajo». |
| B4 | 4 | Pieza compartida `rv-soporte` | La raya punteada del doblez al pie del folleto parecía decir que el texto seguía (lector). | Quitarla (cambio de una línea, con prueba). |
| B5 | 12 | Regla de la idea 1 | «La que habla de ese aspecto con otras palabras se queda» se entiende a la segunda lectura (lector). | «Una oración puede seguir en ese aspecto sin repetir ninguna palabra del título, y se queda.» |

**Lo que se comprobó y está bien.**
- Hechos del mundo. **Art. 190 del Código Procesal Civil** («Pertinencia e improcedencia»): «Los medios probatorios deben
  referirse a los hechos y a la costumbre cuando ésta sustenta la pretensión. Los que no tengan esa finalidad, serán
  declarados improcedentes por el Juez.» El párrafo de la unidad lo dice bien (texto vigente reproducido por LP Derecho;
  el SPIJ y LP Derecho no abren desde esta sesión, así que se cotejó con los extractos de búsqueda). **Art. I del Título
  Preliminar del Código Civil** («Abrogación de la ley»): «La ley se deroga sólo por otra ley. La derogación se produce
  por declaración expresa, por incompatibilidad entre la nueva ley y la anterior o cuando la materia de ésta es
  íntegramente regulada por aquélla.» El párrafo de la unidad lo dice bien. Ziv y Lempel (1977), IEEE Transactions on
  Information Theory 23(3): correcto. Los dos hechos legales quedan (son los que mejor explican pertinencia e
  incompatibilidad); los dos que se cambian (A10) pasan a salud y a historia peruana, así que la idea 1 a 5 queda con
  derecho, computación cercana, derecho, historia e ingeniería inca y salud pública.
- Códigos RVE1 a RVE8: en `codigos.json` y en el informe de ideas erróneas con respaldo «Hipótesis»; el generador les da
  `hipotesis` (solo RV30 es `parcial`); en 2000 problemas no sale otro respaldo. Ningún texto de la unidad ni de la
  práctica dice que sean errores frecuentes o medidos. `herramientas/codigos-verbal.js` regenera `codigos.json` igual.
- Regla 5: los 155 textos son propios (altiplano, colegio, barrio); ninguno copia un examen ni un manual. Los PDF de
  exámenes no están en el contenedor: el cotejo es por tema, no literal.
- `estado.fondo` de `rv-soporte` solo actúa si se pasa: las otras seis unidades verbales y su prueba siguen en verde.
- Marcas del avance `prediccionEO` y `estudiadaEO`: su prueba en verde; no las tocó este cierre.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
|---|---|
| Una oración que retoma un tiempo («ese mes», «ese día») no tiene, entre ella y su referente, otra oración que nombre otro tiempo. | En parte: avisar cuando una oración empieza por «Ese/Esa + mes, día, año, verano» y la anterior no nombra el mismo tiempo. |
| En incompatibilidad, lo afirmado lo confirma al menos otra oración, además de la que lo dice. | No (lectura); el juez puede anotarlo («lo afirmado, y la 3 lo confirma»). |
| El título cubre cada oración que se queda (no solo la que sobra queda fuera). | No; lectura contra el título, oración por oración. |
| Cada clave del juez trae una nota con por qué se queda cada oración que no sobra. | Sí: ya lo exigen la prueba de la unidad y la del generador. |
| Ninguna regla que no lee acierta más que el azar más 10 puntos también por criterio (no solo en el total). | Sí: `fugas.js` por grupos. |

## Correcciones (2 dic)

Cada una con su prueba, que falla con la versión anterior (con los archivos de antes, fallan 6 pruebas de la unidad y 1
del generador; con los de ahora, todo en verde).
- **A1 a A9, M1 a M5 y lo del lector.** Textos corregidos por lectura: 21 de la teoría y 4 del banco. Por M6 se
  alargaron, sin agregar información, ocho redundantes que eran las más cortas (cocina, cuota, botellas, murciélagos y
  papas en la teoría; campana, luz y botiquín en el banco). Cada texto se
  volvió a leer en ciego. Pruebas: «relecturas del auditor…» (unidad y generador) y la clave del juez, que ahora trae
  `NOTAS`: por cada texto, por qué se queda cada oración que no sobra («juez aparte: cada texto trae su nota…»).
- **A10.** `MUNDO_4`: «Lo que no se ve sostiene a Machu Picchu» (Wright y Valencia Zegarra, 2000; Wright en NOVA:
  «50 por ciento, quizá 60» del esfuerzo bajo tierra; el texto dice «cerca de la mitad»). `MUNDO_5`: «En emergencia no
  se atiende por orden de llegada» (NTS N.° 042-MINSA/DGSP-V.01, RM 386-2006/MINSA; prioridades I a IV). `MUNDO_2`, sin
  palabras de computación sin explicar y sin RFC en la fuente visible. Prueba: «En el mundo: sin jerga de computación…».
- **M6.** Con mi conteo, después: ninguna regla pasa del azar más 11 puntos en el total, por criterio ni en la práctica
  (la más corta en redundancia, 25 %; en la práctica, la más alta es «la última», 30 % contra 23 %).
- **M7.** Las hojas de nivel 3 de los ejemplos van sin alternativas dentro (las da la lista). Prueba: «lector en frío: la
  hoja de examen…».
- **M8, B5.** Frases de `corta()` y de la regla de la idea 1. La de «otro momento» cambia según el criterio
  («no choca…» en incompatibilidad; «cuenta otro momento, que ninguna otra dice» en las demás).
- **B4.** `rv-soporte`: el folleto sin la raya punteada del doblez. Prueba en `rv-soporte.test.js` («folleto: sin raya
  punteada al pie»). Toca a todos los folletos de verbal; sus pruebas siguen en verde.
- **B1, B2.** Se dejan (decidido por la sesión, Gerson revisa después).
- **B3.** No se toca `app/`: queda para la sesión (un cambio de una línea en `app/teoria.js:1283` y subir `VERSION` en
  `app/sw.js`).

Pruebas: `eliminacion-de-oraciones.test.js` (47), `plantillas/eliminacion-oraciones/*.test.js` (30),
`rv-soporte.test.js`, las otras unidades verbales, `lectura-verbal` y `avance.test.js` en verde. En
`contenido/teoria/teoria.test.js` fallan dos pruebas ajenas (Máximos y mínimos y el glosario de razonamiento matemático,
de otro agente). `papel.json` regenerado. No se corrió `npm run catalogo` (la ficha del catálogo no cambió en este cierre).
No se marcó `calidad: 2`.
