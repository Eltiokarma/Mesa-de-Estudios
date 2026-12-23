# Auditoría de contenido: «Textos argumentativos, dialécticos y debate» (razonamiento-verbal.textos-argumentativos-y-dialecticos)

23 dic 2026 (etapa 18, parte 2). Auditor que no escribió la unidad (`docs/metodo/unidad/cierre-delegado.md` +
`5-auditor.md`). Contrato: `docs/plan-calidad.md` §3; vara: `docs/molde-unidad.md`; reglas:
`docs/metodo/unidad/reglas-validador.md`, `etapa-delegada.md` y `lecciones-e10-e11.md`; decisiones del constructor:
`docs/etapa18/propuesta-razonamiento-verbal.textos-argumentativos-y-dialecticos.md` §10.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/textos-argumentativos-y-dialecticos.js` (sin `calidad: 2`): 4 ideas
  con sus momentos, 60 ejemplos, 4 hojas de «Así se resuelve» y 6 «Ahora tú» por idea, las 4 predicciones, los 4 juegos
  con su misión, el glosario y los 4 «En el mundo».
- La práctica de la ficha: `plantillas/lectura-verbal` y `plantillas/textos-dialecticos` (formato lectura, banco y papel
  generado). No hay generador propio de la unidad (ver M1).
- La app a 390 px (`capturas-teoria.js --entera --lector`, servidor propio en el puerto 4421) y
  `herramientas/ecuaciones-ancho.js` (todo cabe: 32 pantallas, 292 renglones).
- `codigos.json`: `node herramientas/codigos-verbal.js` lo vuelve a armar igual (sin diferencias); los 22 códigos que
  usa la unidad existen, RVB1 a RVB8 incluidos (RVB8, «la postura del final gana», no figura en la lista de la propuesta
  §8, pero sí en la investigación y en `codigos.json`).

**Cuentas (en verbal: la clave).**
- **Los 60 ejemplos, las 4 predicciones, las 16 hojas de «Así se resuelve» y los 24 «Ahora tú», leídos uno por uno**
  con un volcado propio (`require` de la unidad y un impresor de texto, figura y alternativas; no usa las funciones de
  juicio de la unidad). Cada alternativa se juzgó contra el texto y la pregunta. Resultado: una sola respuesta
  defendible en todos menos dos, discutibles por la redacción (M4: tarjeta «El huerto de la azotea»; M5: «El concurso
  de matemática»), corregidos. Los generadores de «Ahora tú» y «Así se resuelve» recorren listas de 6 y 4 casos: las
  200 semillas del validador no traen nada que no esté en esa lectura.
- **Citas «la N»** de los resueltos: revisadas a mano en los textos reordenados (11 textos: cada «la 1», «la 4» apunta
  a la oración que dice).
- **Fugas de forma**, con un script propio más amplio que el de la prueba (larga y corta en letras y palabras, la que
  más y menos repite el texto, la que copia la primera o la última oración, la que no empieza como las demás, la que no
  empieza por «Que»), en la unidad y por idea, sobre 84 preguntas con alternativas.

**Sobre la nota (a) del constructor: «la correcta nunca es la más larga ni la más corta».** `etapa-delegada.md` punto
10 la escribe literal, y `lecciones-e10-e11.md` punto 13 (posterior y más preciso) la pide como proporción: «ninguna
regla que no lee … pasa del azar más unos 10 puntos: mídelo con un script». La literal no se puede cumplir en las
preguntas de tres alternativas sin crear otra fuga (la correcta sería siempre la del medio); antes de las
correcciones, la correcta era la más larga o la más corta en 45 de 84 preguntas, cerca de lo que da el azar (≈ 42).
**Decido que la proporción cumple el punto 10**, con una condición que el constructor no midió: que se cumpla también
por idea y con las reglas propias de la unidad (posición de la oración, «Que» inicial). Por idea no se cumplía (A1).

## Hallazgos

| # | Gravedad | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- | --- |
| A1 | Alta | 13 (la respuesta se adivina sin leer) | ideas 1, 2 y 4 | Por idea: en la idea 2, «elige la que copia la última oración» acertaba +41 puntos sobre el azar (la tesis iba al final en todos los textos de «¿qué sostiene?»); en la idea 1, +18; en la idea 4, «elige la que no empieza por «Que»» +17 y «la más corta en palabras» +16 (las síntesis buenas eran frases nominales: «Escrito, más una conversación corta»). La prueba del constructor solo medía largo, repetición y marcas, en la unidad entera. | Hecha: 11 textos reordenados (la tesis al comienzo o en medio: 6 de la idea 2, 4 de la idea 1) y 14 alternativas reescritas sin cambiar su clave; todas las reglas de la unidad entre −10 y +10 en las ideas 1, 2 y 4 (queda ver la nota de abajo). Prueba nueva: tesis al comienzo en 4 textos o más de la idea 2 y regla del «Que» por idea. |
| M1 | Media | §7 del molde, lista §10 («práctica por idea») | ficha del catálogo | La unidad no tiene generador por idea: la propuesta (decisión 6) dejó pendiente la plantilla `argumentos-y-debate`; la práctica es solo el banco de lectura (`lectura-verbal`, `textos-dialecticos`), que no separa tesis, objeción, cuestión y síntesis. | **Pendiente, no se hizo aquí:** es una pieza entera de la fase 3 (generador, juez, casos y papel; 16 textos). Bloquea `calidad: 2`. |
| M2 | Media | 4 y regla 4 (un color por variable) | idea 1 «Mira»; idea 3 juego y «La regla»; idea 2 «La regla»; idea 4 «Mira» | (lector en frío) La razón salía en naranja en el paso 1 de Mira y en turquesa en Juega y La regla; en la idea 3 el naranja era «lo que choca o no sirve» y pintaba la tesis de A; en la idea 2 la 3 y la 4 iban en el mismo violeta sin decir cuál es la tesis; en la idea 4, tesis y antítesis en el mismo naranja sin nombre. | Hecha: idea 1, la razón siempre turquesa; idea 3, el naranja es «lo que dice uno solo: donde se separan» y la pregunta que no sirve ya no se pinta; idea 2, La regla dice «la 3 responde y la 4 dice la tesis»; idea 4, «la 1, tesis» y «la 2, antítesis» por su número (ver G2). |
| M3 | Media | 8 (pantalla bien usada) | idea 3, Juega | (lector) El mural con dos textos mide 555 de alto y el banco de trabajo del celular lo encoge hasta que no se lee sin lupa. | Hecha en lo que toca a la unidad: oraciones de una línea; el alto baja a 492. El resto es de la app (G1). |
| M4 | Media | 13 (una sola respuesta) | idea 3, ejemplo 3 «El huerto de la azotea» | (lector) El texto B decía «La idea es buena», y el «No» sobre «sembrar hierbas en la azotea» quedaba discutible; el resuelto no decía qué sostiene B. | Hecha: B dice «Sembrar hierbas para el comedor es buena idea»; el resuelto dice que B acepta las hierbas y rechaza la azotea. |
| M5 | Media | 13 (datos suficientes) | idea 4, «Ahora tú», «El concurso de matemática» | (lector) La síntesis «por equipos» suponía que competir en equipo quita los nervios, y el texto B no lo dice. | Hecha: B dice «Competir solo, frente a todos, pone nerviosos a muchos alumnos». |
| M6 | Media | 8 | tarjetas de ejemplos con dos textos | (lector) El rótulo «lugar · título» pasaba de 40 letras y salía cortado («uaderno de comunicados»); en el mensaje, el avatar tapaba «de». | Hecha: el rótulo es solo el lugar (36 letras o menos; tres lugares acortados). Prueba nueva. |
| B1 | Baja | 12 (resuelto claro) | nivel 2, los 20 ejemplos | (lector) La trampa se explicaba dos veces seguidas («La trampa: A…» y «A: …»). | Hecha: la letra de la trampa sale de los descartes. |
| B2 | Baja | 12 | nivel 1, los 13 con «No» | (lector) El resuelto decía por qué falla la respuesta mostrada pero no cuál es la buena. | Hecha: línea «Lo correcto: …» con la buena y su porqué. |
| B3 | Baja | 13 | idea 1, ejemplo 3 | «Antes de las seis» era ambiguo. | Hecha: «antes de las seis de la mañana». |
| B4 | Baja | «En el mundo» | ideas 1 y 3 | Toulmin: «una pieza que casi nunca se escribe» exagera (dice que a menudo queda implícita); Oxford: votan los miembros, no «el público». | Hecha: «muchas veces no se escribe»; «los asistentes votan». |
| B5 | Baja | 12 | idea 2, «La regla» | (lector) El «Vale si» costaba leerlo. | Hecha: «la oración la sostiene el autor: no es una idea de otros que cita, ni algo que solo acepta de paso». |
| B6 | Baja | coherencia | idea 2, Predice «El uniforme escolar» | La objeción citada (la libertad) y lo concedido (el precio) son puntos distintos; se entiende, pero la refutación responde a medias. | No se tocó: la Predice pregunta por el precio y funciona; cambiarla mueve el avance. Anotado. |
| B7 | Baja | recuadro «Datos» | todas las tarjetas | (lector) Es igual en todas las de una idea y deja de leerse. | No se tocó: es la definición que el punto 13 pide en cada ejercicio; ya son tres líneas cortas. |

**Nota sobre las fugas que quedan por debajo del azar.** Con el script propio, en las ideas 1 y 3 «la que menos repite
el texto» acierta 13 a 16 puntos *menos* que el azar (la buena retoma palabras del texto más que las trampas de «lo
que el texto no dice»), y en la idea 3 «la que copia la última oración» −12. Ninguna regla acierta por encima del azar
+ 10 en ninguna idea; las de abajo solo ayudan a descartar una alternativa, y la prueba del constructor, que mide la
repetición a su manera, las deja dentro de ±10. No las corregí: anotado para la fase de redacción.

**«En el mundo» (nota b): cotejado por búsqueda.** Toulmin, *The Uses of Argument*, Cambridge University Press, 1958:
datos, afirmación y garantía (que a menudo queda implícita): confirmado. Galileo, *Dialogo*, Florencia, 1632, tres
personajes en cuatro jornadas, Salviati copernicano y Simplicio aristotélico: confirmado. Oxford Union, fundada en 1823
(como United Debating Society), mociones «This House…» y votación por las puertas del sí y del no: confirmado (la
votación por puertas, en reseñas de prensa estudiantil; no encontré el reglamento). Mueller, «The Hegel Legend of
"Thesis-Antithesis-Synthesis"», *Journal of the History of Ideas* 19 (1958), 411-414: confirmado (la cita no da el
número del fascículo, y está bien así); Mueller las llama «términos de Fichte», y su lectura tiene críticos, que el
texto no oculta («se suele decir»). Ninguno queda «sin cotejar».

**Lo que no es de la unidad (G).**
- **G1 (app, cuenta B).** En «Juega», el banco de trabajo limita la figura a `42dvh` en el celular
  (`app/estilos.css`, `.te-idea.te-banco .te-fig svg`). Un soporte con dos textos (Texto A y Texto B) mide más de 450 y
  queda con letra de 9 px. Propuesta: para `rv-soporte` con dos hojas, dejar más alto o poner los textos lado a lado.
- **G2 (decisión de Gerson).** En la idea 4, tesis y antítesis comparten el naranja («lo que choca»); la paleta de
  lectura tiene tres colores y el tercero es la síntesis. Decidido por la sesión: se distinguen por su número («la 1,
  tesis»), Gerson revisa después.
- **G3 (app, cuenta B).** (lector) El selector de ideas corta el botón «1» en la idea 4. Es de `app/teoria.js`; no se
  tocó.

## Lo que está bien y hay que copiar al molde

- El juez aparte en la prueba (clave por texto, escrita leyendo) y la familia de error con su código en cada trampa:
  al reordenar 11 textos, el juez avisó cada clave que había que volver a leer.
- Las cuatro predicciones piden algo que el juego no mostró (tesis al final, concesión, punto común, debate sin
  cierre), con la trampa de su idea anterior.
- Niveles que suben de verdad: juzgar una respuesta, tres alternativas con «La trampa», hoja de simulacro con cinco.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| Fugas por idea y por posición | En verbal, la medición de fugas va por idea y suma «copia la primera / la última oración» y «no empieza como las demás» (o por «Que»). | Sí: el script de esta auditoría (`fugas.js` en el scratchpad) cabe en la prueba común de verbal. |
| Lugar de la tesis | En una idea que pregunta «¿qué sostiene?», la tesis no ocupa el mismo lugar en todos los textos. | Sí, con el juez aparte (índice de la oración que la clave copia). |
| Rótulo del soporte | El rótulo de `rv-soporte` no pasa de 36 letras (en la pieza o en el validador). | Sí. |
| Alto del juego en el banco | Una figura de «Juega» no pasa de unos 480 de alto (o la app le da más lugar). | Sí, con la pieza. |

## Correcciones (23 dic)

Todo lo Alto y Medio de la unidad quedó hecho salvo M1 (práctica por idea), que es una pieza de la fase 3 y bloquea
`calidad: 2`. Las bajas B1 a B5 también; B6 y B7 se anotan. Pruebas nuevas al final de
`textos-argumentativos-y-dialecticos.test.js` («cierre: …», 9 pruebas): las 9 fallan con la versión del constructor
(comprobado con una copia aislada) y pasan con la corregida. La clave del juez se actualizó en 5 textos cuya
alternativa buena cambió de redacción (leída otra vez contra el texto). Resultado: prueba de la unidad 53/53,
`contenido/teoria/teoria.test.js` en verde, validador con `calidad: 2` simulada sin hallazgos (200 semillas),
`ecuaciones-ancho.js` sin cortes, reglas del papel sin hallazgos, `nucleo/avance.test.js` 110/110 (el bloque
`prediccionTAD`/`estudiadaTAD` del constructor sigue valiendo: no cambió ningún id de idea ni de opción).
