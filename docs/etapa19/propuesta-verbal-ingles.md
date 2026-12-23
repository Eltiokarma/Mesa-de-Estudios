# Propuesta: «Lectura en inglés» (`razonamiento-verbal.lectura-en-ingles`)

23 dic 2026 · Etapa 19 del plan de calidad · Rama «Textos especiales», después de Tema e idea principal, Sentido
contextual e Inferencias. Encargo: `docs/metodo/unidad/etapa-delegada.md`, `lecciones-e10-e11.md` y
`redaccion-delegada.md` (criterio delegado: nada espera el visto bueno de Gerson; la sección 10 dice qué se decidió y
qué se descartó). Modelo de unidad terminada: `textos-discontinuos` (etapa 17, `calidad: 2`), con su fábrica de
preguntas por familias de error, su juez aparte y su medida de fugas; modelo de este documento:
`docs/etapa17/propuesta-razonamiento-verbal.md`.

Leído: CLAUDE.md, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, ideas, ejemplos,
práctica, reglas del validador, etapa delegada, lecciones, redacción), `docs/teoria.md` (4e a 4j y §5), las decisiones de
las etapas 2 a 5 y 17, la teoría anterior de la unidad (v0.2.0, tres ideas, completa), su ficha del catálogo, la
plantilla `lectura-ingles` (formato lectura), la investigación de ChatGPT
(`docs/investigacion/etapa21/razonamiento-verbal.lectura-en-ingles.md`, por verificar), las 210 preguntas de San Marcos
clasificadas en esta unidad (`docs/datos/admision-unmsm.csv`), los glosarios y las ideas de las unidades vecinas (Tema e
idea principal, Sentido contextual, Inferencias, Compatibilidad, Extrapolación) y la pieza `rv-soporte`.

**Lo que pregunta la admisión, en corto.**
- **San Marcos** (210 preguntas clasificadas, 2019-I a 2027-I) trae un texto breve en inglés con un bloque de
  preguntas, casi siempre en inglés: sentido contextual, sinónimo o antónimo de una palabra (49), inferencia (34),
  afirmación falsa o compatible según el texto (43), tema, idea principal, resumen o título (41), extrapolación (18),
  dato (10) e intención (7). Las trampas anotadas: un falso amigo («typical» por «tradicional»), el sentido más
  frecuente de una palabra de varios sentidos, términos absolutos (always, only, all), negaciones invertidas, un detalle
  o un solo caso como idea principal, invertir quién hace qué y responder con lo que se sabe del mundo.
- **UNI:** completa oraciones (preposiciones, cuantificadores, construcciones verbales); es gramática más que
  lectura. Esta unidad no la reemplaza: lo dice el texto de la ficha y la decisión 9.
- **Errores con respaldo:** los de la investigación son hipótesis de diseño salvo tres del estudio de Anvari y
  Farvardin (2016: traducir palabra por palabra, no volver a comprobar el sentido, dejar una palabra pendiente). Todos
  caben en códigos que ya están en `codigos.json`: no hacen falta códigos nuevos.

## 0. Diagnóstico de la teoría anterior (v0.2.0) contra el contrato

- Tres ideas (palabras que engañan, main idea y summary, dicho o no dicho), sin misión, sin leyenda, sin ejemplos, sin
  `actividad`, sin `simple` ni tres ejemplos en el glosario, sin Datos y con colores verde y carmín fuera de la paleta
  de lectura del curso.
- El objeto de la primera pantalla era un texto suelto en `rv-texto`, sin soporte, autor ni destinatario (contrato,
  punto 1 de verbal).
- Faltaban los dos tipos que más pregunta San Marcos después del sentido contextual: la inferencia y la afirmación que
  el texto vuelve falsa («Which statement is NOT true?»), con su trampa principal: marcar como falso lo que el texto
  solo no menciona.
- La predicción de la idea 2 contaba un hecho real sin fuente (las vicuñas cazadas en los sesenta) y varios textos
  afirmaban datos del mundo («Potatoes first grew in the Andes», el camino inca) que no se pueden cotejar sin red.
- La mesa `cuantificadores` no practicaba ninguna idea (`docs/teoria.md` 4g la dejaba pendiente).
- La práctica era solo el banco de lectura (`lectura-ingles`, formato lectura), sin generador por idea.

## 1. Las ideas en orden

1. **La palabra en su oración** (`palabras-que-enganan`, rehecha). Una palabra que se parece al español puede ser un
   cognado (significa lo mismo) o un falso amigo (significa otra cosa); una palabra de varios sentidos toma el que
   encaja en su oración. Se decide probando el sentido en la oración entera.
2. **Las palabras pequeñas** (`palabras-pequenas`, nueva). «Not», «never», «all», «some», «few», «a few», «no»,
   «used to» y «will» son cortas y cambian el sentido entero: quién, cuántos y cuándo.
3. **Main idea, title y purpose** (`main-idea`, rehecha). La main idea cubre todo el texto; el título la nombra en
   pocas palabras; el purpose dice para qué se escribió. Un detalle, la primera oración sola o una frase demasiado
   amplia se quedan cortos o se pasan.
4. **True, false o not stated** (`stated-or-not`, rehecha). Una afirmación es true si el texto la dice (con otras
   palabras también), false si una frase la contradice y not stated si el texto no la decide. «Which statement is NOT
   true?» pide la que el texto contradice, no la que no menciona.
5. **Lo que el texto sugiere** (`infer`, nueva). Lo que se infiere sale de juntar lo que el texto dice; no agrega
   causas, no pasa de algunos a todos y no choca con ninguna frase.

Orden: cada idea usa solo lo anterior (la 2 lee palabras sueltas como la 1, pero las que cambian el alcance; la 3 pasa
al texto entero; la 4 compara frases con lo que la 1 y la 2 enseñan a leer; la 5 va un paso más allá de lo dicho, con
el «not stated» de la 4 como límite). La unidad pide Tema e idea principal, Sentido contextual e Inferencias (usa
«idea principal», «contexto» e «inferencia» sin volver a explicarlos); no usa como términos «compatible»,
«incompatible» ni «extrapolar».

## 2. La primera pantalla de cada idea («Lee»)

El documento del juego en su soporte (`rv-soporte`), con quién lo escribe y para quién, y dos tarjetas más: qué se
estrena y qué mirar al jugar.

1. Aviso del club de inglés en el mural de un colegio de Juliaca (para los alumnos).
2. Mensaje del delegado en el grupo del aula, con los resultados de un simulacro.
3. Folleto de la biblioteca del colegio sobre su rincón de lectura.
4. Hoja del cuaderno de inglés de una alumna: «About me».
5. Mensaje de un compañero en el chat del salón, la mañana de la feria del libro.

## 3. La misión de «Juega»

1. Dos controles: la palabra del aviso y cómo la lees (la palabra española parecida u otro sentido). Misión: «Lee
   "Actually" con el sentido que encaja en su oración». La lectura dice si el sentido encaja con el resto de la oración.
2. Dos controles: el cuantificador (all, most, a few, few, no) y el verbo (passed, failed). Misión: «Arma la oración que
   dice que aprobaron unos cuantos». La lectura dice cuántos aprobaron en palabras.
3. Un control: la propuesta de main idea (A a D; decisión 11). Misión: «Halla la propuesta que cubre las tres
   oraciones».
4. Dos controles: el statement (A, B, C) y la oración. Misión: «Halla la oración que vuelve false al statement B». Los
   ids de los controles son los de la mesa vieja `stated`, para mudar sus casos guardados tal cual.
5. Un control: la conclusión (A a D). Misión: «Halla la conclusión que no está escrita y sale de juntar oraciones».

## 4. La predicción de cada idea (sin Datos)

1. «I was so embarrassed!» en el mensaje de una alumna que se cayó delante de su clase: ¿qué quiere decir? El juego
   no tenía esa palabra (avergonzada, no embarazada).
2. «My grandmother used to sell bread in the market»: ¿qué dice? El juego practicó cuantificadores; el tiempo
   («used to»: antes sí, ya no) llega aquí por primera vez.
3. Mensaje del club de lectura: «What is the main purpose of the message?» El juego buscó la main idea; el propósito
   es nuevo.
4. Cartel del museo: «Which statement is NOT true according to the text?» El juego clasificó afirmaciones; aquí la
   trampa es la que el texto no menciona.
5. Nota de mamá en la refrigeradora: «What can be inferred from the note?» El juego mostró qué conclusión sale de juntar
   oraciones; aquí aparecen la que choca y la que agrega un motivo.

## 5. Qué es «dato» en esta unidad y qué no se da

El texto en inglés es el dato. Los Datos de cada ejercicio dan las definiciones de la idea (cognado y falso amigo; qué
cambian not, few y used to; main idea, title y purpose; true, false y not stated; inferir), nunca la respuesta, la
traducción de la palabra que se pregunta, el paso ni consejos. Predice va sin Datos. Las palabras del texto que no son
la que se pregunta se pueden glosar en el enunciado, nunca la decisiva (investigación, §4).

## 6. Colores y símbolos

Solo la paleta de lectura del curso: la evidencia, turquesa (`c-i`); lo que engaña, choca o va más lejos, naranja
(`c-o`); la respuesta o el sentido que encaja, violeta (`c-f`). `letras: {}` (no hay variables). Las comillas «» marcan
la palabra o la frase que se mira. Sin verde ni carmín (la versión anterior los usaba).

## 7. Ejemplos resueltos (15 por idea)

Setenta y cinco preguntas sobre textos propios y breves, de nivel A2–B1, con temas cercanos al alumno de Juliaca y del
Perú (el colegio, el mercado, la combi, la feria, el club, la familia). Ningún texto afirma un dato del mundo como
hecho: son avisos, mensajes y páginas de cuaderno ficticios. Tres niveles: 1, juzgar una lectura (sí o no y por qué);
2, tres alternativas con «la trampa»; 3, la hoja del simulacro con cinco alternativas. En las ideas 1 y 2 las
alternativas van en español (la trampa del falso amigo solo existe frente al español); en las ideas 3 a 5, en inglés,
como en el examen. Cada alternativa incorrecta dice por qué falla contra el texto. La letra correcta se reparte.

## 8. Práctica, códigos y datos del mundo

- **Plantilla nueva `plantillas/ingles-por-idea/`** (formato predicciones): veinte textos (cuatro por idea, ninguno de
  la teoría), dos tipos por idea (nivel 2 y examen), cuatro trampas por texto con su familia y su código. Papel de 8
  problemas con `datos`. La plantilla vieja `lectura-ingles` (lectura) sigue en la ficha como segunda práctica, sin
  `"rehacer"` (decisión 5).
- **Juez aparte:** `CLAVE` en las pruebas, escrita leyendo cada texto; `casos.json` sale de ese juez.
- **Fugas medidas** en la teoría y en la práctica, en palabras y en letras: la más larga, la más corta, la que más y la
  que menos repite el texto, la que trae «not», la que trae una palabra absoluta. Todas entre el azar − 10 y el azar
  + 10, en la unidad y por idea.
- **Códigos:** RV54 (falso amigo), RV18 (el sentido más frecuente), RV19 (mismo campo), RVS7 (un detalle cercano),
  RV10 (negación), RV11 (alcance), RV55 (tiempo), RV5 (eco), RV1, RV2, RV4, RV3, RV13 y RV66 (main idea, título,
  propósito), RV9, RV36, RV34, RV8, RV7 y RVA1 (afirmaciones e inferencias). Ninguno nuevo.
- **En el mundo:** no va (decisión 6).
- **Historia:** se queda la del Marco común europeo de referencia (2001, ampliado en 2020), sin fechas que no se puedan
  cotejar más allá de esas dos.
- **Laboratorio:** cinco mesas: una por idea salvo la 2 (decisión 10), con el juego sin la misión y sus retos, y la mesa
  `cuantificadores`, que se conserva en la idea 4. Las mesas viejas `palabras` y `stated` salen: sus casos guardados se mudan a las mesas de las
  ideas 1 y 4 (`mesaRetirada`, con su prueba en `nucleo/avance.test.js`).
- **Prueba del curso:** razonamiento verbal no tiene prueba en `catalogo/pruebas/`: no se crean ítems (igual que en las
  etapas 14 y 17).

## 9. Lo que se corrigió en las unidades verbales anteriores y aquí se evita desde el principio

- Ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10, medido en palabras y en letras.
- «Not stated» es correcta en unos ejercicios y trampa en otros; lo mismo «True» y «False».
- El glosario no trae la respuesta de ninguna predicción (ni «avergonzada», ni «ya no», ni la sala 4, ni el lunes, ni
  la mamá que no almuerza en casa).
- Ningún aviso público lleva el nombre de una persona; los textos con nombres son de cuaderno o de chat.
- Ningún texto afirma un hecho del mundo que no se pueda cotejar sin red.
- El comienzo de cada `siFuera` calza con su opción, y nunca lleva dos «pero».

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas, dos nuevas (`palabras-pequenas` e `infer`).** Las tres de antes conservan su id con otra Predice. Se
   separan las palabras pequeñas (antes iban dentro de la idea 1) porque San Marcos pregunta mucho por negaciones y
   términos absolutos, y se suma la inferencia (34 preguntas, el segundo tipo más frecuente). El avance va en
   `REHECHAS_E6` (marcas `prediccionLEI` y `estudiadaLEI`): quien terminó las tres de antes conserva «Ya la estudié».
   Descartado: cuatro ideas con la inferencia dentro de la 4 (mezclaba «lo dice» con «se sigue»).
2. **Alternativas en español en las ideas 1 y 2; en inglés en las 3 a 5.** La trampa del falso amigo solo existe frente
   al español, y leer «what does the sentence say» con versiones en español comprueba la comprensión sin pedir más
   inglés del que se lee. Las preguntas de las ideas 3 a 5 siguen la forma del examen (pregunta y alternativas en
   inglés). Descartado: sinónimos en inglés en la idea 1 (piden un vocabulario que el alumno de A2 no tiene y borran el
   falso amigo).
3. **La unidad pide Sentido contextual e Inferencias**, además de Tema e idea principal. Usa «contexto», «acepción» e
   «inferencia» sin volver a definirlos. Descartado: definirlos otra vez (el glosario del curso tiene una definición por
   término).
4. **Fábrica de la unidad modelo.** Los documentos, las preguntas con familias de error y los ejemplos de tres niveles se
   arman con las mismas funciones de `textos-discontinuos` (copiadas en el archivo, no compartidas: cada unidad tiene
   las suyas). Descartado: escribir cada ejemplo a mano (el modelo ya probó la forma con el auditor y el lector).
5. **Plantilla nueva `ingles-por-idea`** (20 textos propios, cuatro por idea, dos tipos por idea: nivel 2 con tres de
   las cuatro trampas al azar y examen con las cuatro; papel de 8, lo que da `herramientas/papel-generador.js`). El
   banco `lectura-ingles` se queda como segunda práctica, sin `"rehacer"`: es un banco de lectura (formato `lectura`),
   no una escena vieja, y los otros cursos verbales lo dejan así junto a su práctica por idea.
6. **Sin «En el mundo».** Es opcional, y sin red no se puede cotejar un hecho real en su fuente primaria; un dato sin
   fuente se quita. Si después se quiere, los falsos amigos de un diccionario bilingüe (Cambridge, RAE) son el candidato
   más seguro. Descartado: hechos del lago, la papa o el camino inca, que la versión anterior traía sin fuente.
7. **La mesa `cuantificadores` pasa a la idea 4** (sus sellos son true, false y not stated, que estrena esa idea).
   Las mesas `palabras` y `stated` salen y se mudan a las mesas de sus ideas; los retos de `stated` pasan uno a uno
   porque la mesa nueva conserva los mismos cuatro.
8. **Sin ítems de la prueba del curso** (verbal no tiene `catalogo/pruebas/razonamiento-verbal.json`).
9. **La gramática de la UNI no entra.** Completar oraciones con preposiciones o tiempos es otro tema (inglés básico),
   no lectura; la ficha lo deja dicho en sus temas.
10. **Idea 2 sin mesa propia.** Su juego (el chat del delegado) ya es la mesa de cuantificadores en pequeño; la mesa
    `cuantificadores` se queda en la idea 4 y pasa a la pieza `rv-soporte` (cuaderno con la oración y su tarjeta), con
    su id, sus controles y sus cuatro invitaciones, para no perder lo guardado.
11. **El juego de la idea 3 tiene un solo control** (la propuesta A a D). Con dos controles la misión se cumplía con tres
    combinaciones; la invitación 3 de la mesa pide ahora guardar dos propuestas que cubran un número distinto de
    oraciones.
12. **Juli en lugar de Ilave** (Ilave se lee «llave»; hay una prueba del curso que lo vigila) y **«Pollería sign» en vez
    de «Sold out»** (el título daba la respuesta).
13. **La regla de la idea 1 se escribe «palabra + su oración = su sentido»**, no con flecha: a 390 px la flecha partía el
    renglón en mal sitio (`herramientas/ecuaciones-ancho.js`).
14. **Fugas en los dos idiomas.** La prueba de la unidad y la de la práctica cuentan negaciones y palabras absolutas en
    español y en inglés (not, never, all, every, only…), y cada idea queda dentro del azar ± 10 por regla.
