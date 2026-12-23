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

## Segunda auditoría (23 dic)

Auditor independiente, sobre el árbol `e18/razonamiento-verbal.textos-argumentativos-y-dialecticos` (unión de las dos
partes de la etapa 18 sobre main v336). No leí el informe de arriba hasta terminar la lectura propia. En verbal no hay
cuentas: lo que se rehízo es la clave.

**Qué se leyó, y cómo.** Con un volcado propio (un `require` de la unidad y un impresor; no usa el juez ni las
funciones de la unidad): los 60 ejemplos con su figura, alternativas y resuelto; las 4 predicciones con su «Mira» y su
«La regla»; los 4 juegos, opción por opción, con lo que dice la lectura y si la misión se da por cumplida; los 24
«Ahora tú» y las 16 hojas de «Así se resuelve» (200 semillas por idea: salen solo esos 6 y 4 casos, sin combinaciones:
una sola correcta, cuatro opciones distintas, cada incorrecta con su código y su porqué, la letra marcada es la de la
respuesta; 0 problemas en 1600 generaciones); el glosario (12 términos), la historia, los 4 «En el mundo»; las 3 mesas
del laboratorio (todas las combinaciones de controles: ningún reto está cumplido al abrir, ninguno se cumple con más
de 2 de 8 estados sin guardar); la práctica nueva `plantillas/argumentos-y-debate` (16 textos con sus 64 trampas, 200
semillas por idea: 0 problemas; las 8 hojas del papel). **En cada pregunta intenté defender cada distractor** contra el
texto: 100 preguntas de la teoría y 16 de la práctica, unas 400 alternativas incorrectas.

**Lo que corrigió la primera auditoría, comprobado.** A1 (la tesis ya no va siempre al final en la idea 2; fugas por
idea dentro de ±10 en la prueba), M2 (un color por función en «Mira»), M3, M4 («El huerto de la azotea»), M5 («El
concurso de matemática»), M6 (rótulos), B1 a B5: todo está en el árbol y con prueba. **M1 ya no vale:** la plantilla
`argumentos-y-debate` existe (generador por idea, juez `CLAVE`, casos y papel) y va primera en la ficha.

### Hallazgos nuevos

| # | Gravedad | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- | --- |
| S1 | Media | 13 (una sola respuesta) | idea 3, «En el mundo» (Oxford) | La pregunta era «¿Qué papel cumple esa frase [la moción] en el debate?», con buena «Es lo que un equipo defiende y el otro ataca» y trampa «Es la tesis de un solo equipo». La trampa es cierta: la moción «Esta casa cree que las tareas sobran» **es** la tesis del equipo que la defiende (la propia buena lo dice). Dos respuestas defendibles. | Hecha: la pregunta pide la cuestión del debate. Buena: «Si las tareas sobran»; trampas: «Que las tareas sobran» (RV60: la respuesta de un solo lado) y «Las tareas del colegio» (RV2: demasiado amplio). Es la misma distinción de la idea (cuestión, tesis de uno, tema amplio). |
| S2 | Media | 13 (una sola respuesta) | idea 4, ejemplos 11 y 15 | «¿Qué propuesta es una síntesis?»: la trampa «Construir otra piscina en el barrio» da al club su piscina vacía y a las familias dónde nadar: recoge las dos razones mejor que la buena. «Que haya menos alumnos por aula» atiende la razón de B (el examen oral toma tiempo con cuarenta). El resuelto las despachaba con «no recoge a ningún lado: cambia de asunto», que no es cierto. | Hecha: «Bajar el precio de la entrada a la piscina» y «Que el examen se tome en otro salón», que sí cambian de asunto. |
| S3 | Media | definición estable | idea 4, ejemplos 4, 7 y 12 | «Desacuerdo razonado: cierre sin acuerdo, con las razones de cada lado claras» (Datos). En tres textos el cierre dice «deja las dos razones» y un lado no trae ninguna («Unos padres quieren los talleres en la mañana del sábado.»; «…la feria en el patio del colegio.»; los dos lados de «El nombre de la promoción», donde además «honrar a alguien que nos enseñó» no vale para un sabio de Puno). | Hecha: cada lado con su razón («porque entre semana trabajan hasta tarde», «que ya tiene mesas y agua», «porque nos enseñó cinco años», «para recordar de dónde somos»); la 3 de la promoción queda «buscan honrar a alguien». Prueba general: todo cierre que nombra «razones» trae una en cada lado. |
| S4 | Baja | ortografía y gramática | idea 4, 11 alternativas | «Le da la razón a los que…», «a los de quinto», «a los vecinos»: el pronombre no concuerda con el plural (va «les»). En una unidad de verbal no puede quedar. | Hecha: «Les da la razón a los…» (11); «Le da la razón al último que habló» se queda. Prueba. |
| S5 | Baja | definición estable | idea 1, nivel 2 (familia `inicio`) y ejemplo 3 | En «Opinión sobre los simulacros» el resuelto decía que la 1 es una de las que «dicen por qué», y la línea de «La trampa» que «solo presenta el caso». En «Pedido de la junta vecinal», «Lo correcto» daba una razón y el texto trae dos (los perros y el camión). | Hecha: «presenta el caso: no es lo que el autor pide aceptar»; el resuelto de la junta nombra las dos razones. Prueba. |
| S6 | Baja (para Gerson) | regla 3 | ideas 2 y 3, Lee y Juega | La propuesta (§4) y el informe de arriba dicen que la concesión y el punto común aparecen recién en la Predice. No es así: el juego de la idea 2 ya trae «Es cierto que en vacaciones hay que descansar» y su lectura dice «acepta algo del otro lado»; la tarjeta 2 de «Lee» de la idea 3 define el punto común, y el juego lo muestra («A y B dicen sí: ahí coinciden»). Ninguna pantalla da la respuesta de la Predice (son otros textos), pero la Predice aplica lo ya visto a un texto nuevo; no pide algo que el alumno todavía no vio. | No se tocó (decidido por la sesión, Gerson revisa después): en comprensión de lectura la predicción es siempre sobre un texto nuevo, y quitar el punto común del juego de la idea 3 obliga a rehacer su leyenda y su «Lee». Si Gerson quiere la lectura estricta, el cambio es: sacar la concesión del artículo del juego de la idea 2 y el punto común del mural de la idea 3. |
| S7 | Baja (para Gerson) | regla 4 | laboratorio | Las tres mesas siguen con los colores viejos: la tesis en naranja, la objeción en carmín y la cuestión en verde, y en la teoría la tesis es violeta, la objeción naranja y la cuestión violeta. Es la decisión 3 de la propuesta (la etapa 18 no toca el laboratorio), pero el alumno ve dos códigos de color en la misma unidad. La lectura de «Arma el debate» parte la frase en un lugar raro («**Discuten qué** hacer, no el dato»). | No se tocó: `herramientas/laboratorio/` y las mesas tienen otro dueño en esta etapa. Anotado. |
| S8 | Baja | 13 | idea 3, ejemplo 15 («La limpieza del aula») | «¿Qué sostiene el texto A?» con la trampa «Que el aula queda sucia al final del día»: A lo afirma (a1). La unidad usa «sostiene» siempre como «defiende» (igual que en la idea 2 con lo concedido) y el resuelto lo explica («es el problema, no lo que propone la delegada»), así que la clave se defiende; pero es la alternativa más discutible que queda. | No se tocó: la forma «¿qué sostiene el autor B?» es la de San Marcos y la trampa enseña justo eso. Anotado. |
| S9 | Baja | regla 3 (misión, no predicción) | glosario | Tres ejemplos del glosario dicen la respuesta de una **misión** del juego (no de una predicción): «En la carta del quiosco, la tesis es que abra también a la salida», «En los fondos del viaje: ¿conviene una feria de comidas?», «Guardar el celular y sacarlo para buscar datos junta a los dos lados». El término se puede tocar en «Lee», antes de jugar. | No se tocó: el molde pide ejemplos del glosario anclados en los textos de la unidad, y la regla R1 solo protege las predicciones. Anotado. |

**Sin hallazgos:** las 4 predicciones (una sola respuesta; ningún «Lee», «Juega», «Mira» ni término del glosario trae
su respuesta); los 24 «Ahora tú» y las 16 hojas; la práctica y el papel; el uso de «tesis», «razón», «objeción»,
«concesión», «refutación», «cuestión», «punto común», «antítesis», «síntesis» y «desacuerdo razonado», que es el
mismo en los Datos, la regla, el glosario y los resueltos (la idea 4 avisa que «tesis» pasa a ser «la primera
postura»). La B6 de arriba (en la Predice del uniforme la objeción citada es la libertad y lo concedido es el precio)
sigue igual; coincido en no moverla.

**Regla 5 (textos propios).** Las 481 oraciones distintas de los textos de la teoría y la práctica, buscadas de a seis
palabras seguidas en `fuentes/`, `docs/datos/` y `docs/investigacion/` (10 MB de texto: exámenes clasificados, OCR e
informes): 0 coincidencias. Ninguna oración se repite entre dos textos de la unidad ni entre la teoría y la práctica.
Todos los firma un cargo o un grupo; ningún nombre de persona.

**Temas sensibles.** Nada de política partidaria, religión, alcohol, violencia ni salud sexual. Lo más cercano a un
tema discutido en un colegio: el uniforme (Predice 2: el autor lo defiende, concediendo el precio), el celular en clase
(la síntesis no da la razón a nadie), las clases de quechua (la autora las defiende contra «es perder el tiempo», que
va citado), las golosinas y frituras del quiosco, los perros de la calle (cierra sin decidir) y las clases virtuales en
días de helada. En todos el texto es de un autor ficticio con cargo, la postura contraria aparece con su razón y la
pregunta nunca pide decir quién tiene razón. No veo nada que un colegio objete. Galileo va sin el proceso ni la Iglesia.

**«En el mundo» y la historia, con la red de esta sesión** (alcanza plato.stanford.edu; no alcanza oxford-union.org ni
JSTOR):
- Toulmin, *The Uses of Argument*, Cambridge University Press, 1958: **verificado** (SEP, «Informal Logic», bibliografía
  y texto; «warrant» como pieza del argumento). Que fuera «inglés» (nació en Londres): no cotejado aquí.
- Galileo, *Dialogo*, Florencia, 1632; Salviati por Copérnico y Simplicio aristotélico: **verificado** (SEP, «Galileo
  Galilei»). «Tres personajes» y «cuatro jornadas»: la SEP nombra a Sagredo y la «Day Three»; el número de jornadas,
  **no verificado** en una fuente alcanzable (es el dato corriente).
- Hegel: «he never adopted Fichte's triadic thesis—antithesis—synthesis language… (Mueller 1958: 411–2)» y la ficha
  de Mueller, JHI 19(3): 411–14: **verificado** (SEP, «Hegel's Dialectics»). Que lo difundió Chalybäus: **no
  verificado** aquí (lo dice el artículo de Mueller, que no pude abrir).
- Oxford Union, 1823, mociones «This House…», voto por las puertas del sí y del no: **no verificado** (sin acceso; el
  primer auditor lo cotejó por búsqueda, la votación por puertas solo en prensa estudiantil).
- Historia (Aristóteles, *Retórica*: razones, carácter de quien habla, emociones de quien escucha): **verificado** (SEP,
  «Aristotle's Rhetoric»). La fuente que cita la unidad es la del Centro Virtual Cervantes, no cotejada.

**Capturas que abrí.** En oscuro, celular (390): los 8 momentos de la idea 1, el laboratorio, el glosario y las
tarjetas 4, 7, 12 y 15 de la idea 4 (con el texto corregido). En oscuro, ancha: Lee y Juega de las ideas 1, 3 y 4,
Predice y Mira de la idea 3, «Así se resuelve» y «Ahora tú» de la idea 4, laboratorio y glosario (1280); y a 1366,
ya con las correcciones, «En el mundo» de la idea 3 (la pregunta nueva de Oxford), Juega de la idea 2, Mira de la idea
4 y el laboratorio. Nada cortado, encimado ni ilegible; las marcas turquesa, naranja y violeta se
distinguen sobre el fondo oscuro. Una cosa menor, de la pieza y no de la unidad: el recuadro de la «Pregunta», el
«Cierre» y la «Cuestión» lleva borde y etiqueta naranjas antes de marcarse, y en esta unidad el naranja es «lo que
choca» (la prueba de la primera auditoría solo mira las marcas).

**Lector en frío nuevo:** no lo lancé. La única pantalla nueva es la pregunta de Oxford, que se lee sola; lo demás son
cambios de una frase.

### Correcciones (23 dic, segunda auditoría)

S1 a S5 hechas, en dos commits. Cinco pruebas nuevas al final de `textos-argumentativos-y-dialecticos.test.js`
(«2.ª auditoría: …»); las cuatro primeras fallan con la versión anterior (comprobado poniendo el archivo de `HEAD` y
volviendo). El juez `CLAVE` no cambió (ninguna buena cambió de redacción). Resultado: prueba de la unidad 58/58,
`plantillas/argumentos-y-debate/generador.test.js` 26/26, `contenido/teoria/teoria.test.js` de la unidad en verde,
validador con `calidad: 2` simulada sin hallazgos (200 semillas, dentro de la prueba de la unidad). No cambió ningún id
de idea ni de opción: el bloque `prediccionTAD`/`estudiadaTAD` de `nucleo/avance.js` sigue valiendo.

### Reglas que propondría (además de las de arriba)

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| La trampa «cambia de asunto» de una síntesis | Que no resuelva el choque por otro camino (otra piscina, menos alumnos): se lee, no se calcula. | No: va en el encargo del constructor de verbal. |
| Cierre «con razones» | Un texto de desacuerdo razonado trae una razón en cada lado (marca de causa o de fin en las dos primeras oraciones). | Sí: la prueba de esta auditoría. |
| Concordancia «le/les» | Ninguna alternativa con «le … a los/las». | Sí, con una expresión regular en la prueba común de verbal. |
| «En el mundo» con la definición de la idea | Si su pregunta usa las palabras de la idea (tesis, cuestión), las trampas se juzgan con la misma definición que los ejemplos. | No. |

### Últimos arreglos (23 dic, por encargo del coordinador)

Gerson delegó: lo dudoso se decide con la opción recomendada y se anota; un dato sin fuente se quita.

**Fuentes.** Salió todo lo que no pude cotejar:
- «En el mundo» de la idea 3: la Oxford Union (1823, voto por puertas) se reemplazó por las cartas de Leibniz y Clarke
  (1715-1716) sobre qué es el espacio. Cotejado en la Stanford Encyclopedia of Philosophy: «Samuel Clarke» (cartas de
  1715-1716, que pasaban por la princesa Carolina; Clarke sale en defensa de Newton; el espacio absoluto es «aquello en
  que las cosas están») y «Absolute and Relational Space and Motion: Classical Theories» (Leibniz, tercera carta: el
  espacio es «un orden de coexistencias»). La pregunta sigue pidiendo la cuestión; buena: «Si el espacio existe por sí
  mismo»; trampas: la postura de un solo lado (RV60) y el tema demasiado amplio (RV2). Los ids `c`, `e1`, `e2` no
  cambiaron. Leibniz y Clarke no se usan en ninguna otra unidad de verbal.
- Idea 2 (Galileo): fuera «Tres personajes conversan durante cuatro jornadas»; queda «En el libro conversan varios
  personajes».
- Idea 4 (Hegel): fuera Chalybäus, del párrafo y del porqué; queda que esas tres palabras son de Fichte (cotejado).
- Historia: la URL del Centro Virtual Cervantes se cambió por la entrada «Aristotle's Rhetoric» de la SEP (cotejada: las
  tres vías de persuasión).

**S7 (Regla 4), hecha.** El laboratorio usa ahora la paleta de la teoría: tesis, conclusión y cuestión en violeta;
objeción citada y postura de cada autor en naranja; razón y punto común en turquesa. Ya no hay verde ni carmín. Los
retos no cambian de lógica (tesis y conclusión siguen compartiendo color; las posturas siguen siendo las de naranja).
**No hecho, se reporta:** en `nucleo/kit/piezas/rv-soporte.js` el recuadro de la «Pregunta», el «Cierre» y la «Cuestión»
nace naranja (`c = col('frase') || 'o'`) y solo cambia cuando la unidad lo marca; no admite un color neutro por
parámetro. Cambiarlo toca la pieza para todas las unidades de verbal, así que no la toqué. Lo mismo el círculo que se
arrastra en `rv-texto` («círculo naranja» en las consignas): es el cursor de la pieza.

**S8, hecha.** En «La limpieza del aula» (idea 3, ejemplo 15), la trampa «Que el aula queda sucia al final del día»
(el texto A sí lo afirma, y la pregunta es «¿Qué sostiene el texto A?») se cambió por «Turnos de limpieza por grupos,
solo los viernes» (familia media: la delegada dice «cada día» y «cuatro alumnos»).

**S6 y S9 se quedan como están, para que Gerson lo sepa:** aplicar en la predicción algo ya visto en una idea anterior
no adelanta la respuesta (decisión del coordinador).

**Capturas.** Abrí las de celular oscuro de las ideas 2, 3 y 4 (los 8 momentos de cada una): nada cortado, encimado ni
ilegible; las tres marcas se distinguen. Recapturé en oscuro, celular y 1366, lo que cambió: «En el mundo» de la idea 3
y las mesas del laboratorio con tesis, objeción y cuestión marcadas.

**Pruebas.** Tres nuevas («2.ª auditoría: …»: colores del laboratorio, datos cotejados, trampa del aula); las tres
fallan con la versión anterior. Unidad 61/61, generador de la práctica 26/26, `teoria.test.js` de la unidad en verde,
200 semillas de «Ahora tú» y «Así se resuelve» sin problemas.
