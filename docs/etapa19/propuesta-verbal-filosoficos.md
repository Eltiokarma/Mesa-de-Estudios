# Propuesta: «Textos filosóficos y científicos» (`razonamiento-verbal.textos-filosoficos-y-cientificos`)

23 dic 2026 · Etapa 19 del plan de calidad · Rama «Textos especiales», después de Textos argumentativos y dialécticos
y antes de Lectura en inglés. Encargo: `docs/metodo/unidad/etapa-delegada.md`, `docs/metodo/unidad/lecciones-e10-e11.md`
y `docs/metodo/unidad/redaccion-delegada.md` (criterio delegado: nada espera el visto bueno de Gerson; la sección 10
dice qué se decidió y qué se descartó). Modelo de unidad terminada: `extrapolacion` (calidad 2, etapa 16), con su banco
de preguntas por familias de error, su juez aparte y sus fugas medidas; `textos-discontinuos` (etapa 17) como la
propuesta de verbal más reciente.

Leído: CLAUDE.md, `docs/molde-unidad.md`, `docs/metodo/unidad/` (etapa delegada, lecciones, redacción, ideas,
ejemplos, práctica, LEEME y los títulos de las reglas del validador), la teoría anterior de la unidad (v0.2.0, dos
ideas, completa por tramos), su ficha del catálogo, la plantilla `textos-filosoficos-cientificos` (formato lectura), la
investigación de ChatGPT (`docs/investigacion/etapa20/razonamiento-verbal.textos-filosoficos-y-cientificos.md`, por
verificar; leída por secciones), las preguntas de San Marcos de textos científicos y filosóficos
(`docs/datos/admision-unmsm.csv`, 10 clasificadas), `docs/etapa17/propuesta-razonamiento-verbal.md` (títulos y una
idea por sección), la unidad `extrapolacion` (mapa, idea 1 en código, cierre y su prueba) y los mapas y el glosario de
las vecinas: Textos argumentativos (tesis, argumento, objeción, postura), Definiciones (idea 5, la definición dentro del
texto), Inferencias (segura o probable), Compatibilidad (todos, algunos, ninguno), Extrapolación y Textos discontinuos
(idea 4: lo que los datos permiten decir, con la causa que nadie midió).

**Lo que pregunta la admisión, en corto.**
- **San Marcos** trae textos científicos y filosóficos en casi todas sus pruebas, pero no les pone una pregunta
  propia: les hace las de siempre (tema, sentido contextual, inferencia, incompatibilidad, extrapolación). Lo que cambia
  es lo que hay que separar para responder: en el científico, lo que se midió de lo que se propone para explicarlo, y lo
  que el método permite concluir; en el filosófico, el sentido que el autor le da a una palabra común y el caso que pone
  a prueba una afirmación general. Las trampas que se repiten en los solucionarios: dar por comprobada una hipótesis,
  generalizar, poner una causa, responder con la idea común que el autor discute y con un ejemplo en vez del concepto.
- **UNI:** la ficha pone la unidad en la semana 20 (CEPRE-UNI 2026-2: «textos filosóficos y científicos»). No hay examen
  de verbal de la UNI en el repo: su forma va como hipótesis.
- **Errores con respaldo:** RV52 (hipótesis como hecho), RV42 (se confunde la función de una parte), RV47 (junto no es
  causa), RV67 (procedimiento al que le falta algo), RV33 (se atribuye al autor lo que solo cita), RV56 (ejemplo en vez
  del concepto), RVR2 (posibilidad por certeza), RVR3 (relación al revés), RVX1 (caso que no cumple las condiciones),
  RV7, RV8, RV9, RV11, RV34 y RV36. Todos están en `codigos.json`: no hacen falta códigos nuevos.

## 0. Diagnóstico de la teoría anterior (v0.2.0) contra el contrato

- Dos ideas: «Dato, método, explicación y límite» y «Pregunta, término, tesis y objeción». La segunda repetía lo que
  ya enseña Textos argumentativos (tesis, objeción, respuesta) y su Predice («¿qué entiende el autor por valiente?») es
  la pregunta de la idea 5 de Definiciones. La primera mezclaba en un juego cuatro funciones y su Predice era la de la
  idea 4 de Textos discontinuos (van juntos o uno causa el otro).
- Sin misión, sin leyenda, sin ejemplos, sin «En el mundo», sin `simple` en el glosario ni `letras`. Colores verde y
  carmín (fuera de la paleta de lectura). Texto en `rv-texto`, sin soporte, autor ni destinatario (contrato, punto 1 de
  verbal). «Ahora tú» con cinco textos por idea y trampas «El texto no lo dice» sin explicación.
- La historia citaba como fuente una página del Instituto Cervantes que habla del texto argumentativo, no de Descartes
  ni de la revista.
- La práctica era solo el banco de lectura (`plantillas/textos-filosoficos-cientificos`, formato lectura), sin
  generador por idea.

## 1. Las ideas en orden

1. **Lo observado y lo propuesto** (`texto-cientifico`, rehecha). En un texto científico, lo que se observó o midió es
   un hecho del texto; lo que se propone para explicarlo es una hipótesis, y se reconoce por sus marcas («quizá»,
   «podría», «se cree», «una explicación posible») o porque el texto dice que falta comprobarla.
2. **La comparación decide** (`metodo`, nueva). Para decir que algo produce un efecto, el estudio compara dos grupos
   que solo se diferencian en eso; sin grupo para comparar, o con dos diferencias a la vez, el texto no permite
   concluir la causa, y lo que vale para el grupo estudiado no vale sin más para todos.
3. **El sentido que fija el autor** (`texto-filosofico`, rehecha). Un texto filosófico suele fijar el sentido de una
   palabra común («aquí llamaremos…», «entenderé por…»); desde ahí, para decidir un caso se aplica el sentido del autor,
   no el de todos los días ni un ejemplo suelto.
4. **El caso que pone a prueba** (`contraejemplo`, nueva). Una afirmación sobre todos los casos se pone a prueba con un
   caso que cumple la condición y no el resultado: ese caso basta para que ya no valga para todos. Un caso que encaja
   no la prueba, uno de otro grupo no la toca, y «no todos» no es «ninguno».

Orden: las dos primeras leen textos científicos (primero qué es hecho y qué hipótesis; después qué permite concluir el
método); las dos últimas, filosóficos (primero el sentido de un término; después cómo se pone a prueba una afirmación
general, que muchas veces es una definición). La unidad pide Tipología textual (en `requiere`) y usa «se infiere» con
el sentido de Inferencias sin volver a explicarlo. No usa como términos «tesis», «argumento», «objeción» ni «postura»
(Textos argumentativos), ni «compatible» (Compatibilidad), ni «extrapolar» (Extrapolación).

## 2. La primera pantalla de cada idea («Lee»)

La primera tarjeta muestra el texto del juego en su soporte (`rv-soporte`): el cuaderno del club de ciencias (idea 1),
el informe del biohuerto en el mural (idea 2), la hoja del club de filosofía (idea 3) y el periódico mural con una
afirmación general (idea 4). Dos o tres tarjetas más: qué es la idea en una frase con un caso de la vida y qué mirar al
jugar. Ninguna adelanta la respuesta de «Predice» (lo comprueba la prueba propia).

## 3. La misión de «Juega»

Todas con `rv-soporte` y la paleta de lectura (i turquesa, o naranja, f violeta).
- Idea 1, cuaderno del club de ciencias de Juli: cuatro oraciones sobre las lombrices del biohuerto; se elige una oración y la lectura dice si cuenta lo observado o
  propone una explicación, y con qué palabra lo avisa. Misión: encontrar la oración que propone sin dar por comprobado.
- Idea 2, informe de las macetas de habas: dos controles (con o sin maceta para comparar; una diferencia o dos). La
  lectura dice si el informe puede decir que el abono hizo crecer las habas. Misión: dejar el estudio que sí lo permite
  (una sola combinación).
- Idea 3, la hoja del club de filosofía sobre «amigo» (el autor llama amigo a quien busca nuestro bien): se elige uno
  de cuatro casos y la lectura dice si cumple el sentido del autor. Misión: el caso que el autor llamaría amigo.
- Idea 4, periódico mural con «Todo el que lee mucho escribe sin faltas»: se elige uno de cuatro casos y la lectura
  dice si la pone en duda, si encaja o si no la toca. Misión: el caso que la pone en duda.

## 4. La predicción de cada idea (sin Datos)

1. Texto con una observación, una explicación propuesta y un plan para comprobarla el año que viene: «según el texto,
   ¿qué ya se sabe?». El juego marcaba oraciones sueltas; aquí aparece por primera vez lo que falta comprobar.
2. «Para saber si estudiar con música ayuda a recordar, ¿qué comparación sirve?»: se elige el diseño. El juego decía
   qué permite un estudio ya hecho; aquí hay que armarlo.
3. Texto que llama trabajo a toda actividad que cuida o transforma algo para otros; caso: cocinar para la familia sin
   cobrar. ¿Es trabajo para el autor? El juego aplicaba el sentido del autor a casos sin choque con el uso común; aquí
   el uso de todos los días dice otra cosa.
4. «Toda planta necesita luz para crecer bien»; caso: un hongo crece en la oscuridad. ¿Qué pasa con la afirmación? El
   juego mostró casos de personas que leen; aquí el caso es de otro grupo (un hongo no es planta) y no la toca.

## 5. Qué es «dato» en esta unidad y qué no se da

El texto es el dato. Los Datos de cada ejercicio dan las definiciones de la idea (observación, hipótesis; grupo de
comparación, una sola diferencia; sentido que fija el autor; caso que pone a prueba), nunca la respuesta, el paso ni
consejos. Predice va sin Datos.

## 6. Colores y símbolos

Solo la paleta de lectura (evidencia o lo que se cumple turquesa, lo que engaña, falla o va más lejos naranja, la
respuesta violeta); `letras: {}`. Las oraciones se marcan enteras, con fondo. No hay símbolos: las oraciones van
numeradas. Los textos son propios, de casos ficticios del Perú (Puno y alrededores); los hechos reales están solo en
«En el mundo» y en la historia.

## 7. Ejemplos resueltos (15 por idea)

Sesenta preguntas sobre textos propios, en tres niveles: 1, juzgar una respuesta (sí o no y por qué); 2, tres
alternativas con «la trampa»; 3, la hoja del simulacro con cinco alternativas. Cada alternativa incorrecta dice por qué
falla contra el texto. La letra correcta se reparte (nivel 3: cada letra una vez por idea, sin repetir lugar entre
ideas; «Así se resuelve»: cada letra tres o cuatro veces en las 16 hojas).

## 8. Práctica, códigos y datos del mundo

- **Plantilla nueva `plantillas/textos-filosoficos-y-cientificos/`** (formato predicciones). 24 textos propios (seis por
  idea, ninguno de la teoría), dos tipos por idea (nivel 2 y examen), cuatro trampas por texto con su familia y su
  código. Papel de 8 problemas con `datos`. La plantilla vieja `textos-filosoficos-cientificos` (lectura) sigue en la
  ficha y pasa a «Más mesas del tema» (`"rehacer": true`).
- **Juez aparte:** `CLAVE` en `generador.test.js` y en la prueba de la unidad, escrita leyendo cada texto.
- **Fugas medidas** en la teoría y en la práctica: la más larga, la más corta (en palabras y en letras), la que más y
  la que menos repite el texto, la que trae conector, la que duda, la que niega, la que trae coma. Todas entre el azar
  − 10 y el azar + 10.
- **En el mundo** (solo hechos muy conocidos, contados con cautela; no hay red para cotejar): Wegener propuso en 1912
  que los continentes se mueven, con observaciones que sí tenía y una explicación que tardó décadas en aceptarse
  (idea 1); James Lind comparó en 1747 seis parejas de marineros con escorbuto y solo la pareja de cítricos mejoró
  pronto (idea 2); Aristóteles separó tres clases de amistad en la Ética a Nicómaco (idea 3); Edmund Gettier publicó
  en 1963 un artículo de unas tres páginas con casos que ponían a prueba la definición «saber es creer algo verdadero
  con buenas razones» (idea 4).
- **Historia:** en 1665, la Royal Society de Londres empezó a publicar Philosophical Transactions, de Henry Oldenburg,
  para contar observaciones y experimentos con el modo en que se hicieron.
- **Laboratorio:** una mesa por idea (el juego sin la misión y tres retos). «¿Cuánto puede decir el informe?»
  (`cuanto-dice`) se conserva en la idea 2, rehecha en `rv-soporte` con los mismos controles. Las mesas viejas
  `informe` y `amistad` salen: sus casos guardados se mudan a las mesas nuevas de las ideas 1 y 3 (`nucleo/avance.js`,
  `mesaRetirada`, con su prueba).
- **Prueba del curso:** razonamiento verbal no tiene prueba en `catalogo/pruebas/` (igual que en las etapas 14 a 17):
  no se crean ítems.

## 9. Lo que se corrigió en las unidades verbales anteriores y aquí se evita desde el principio

- Ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10, medido en palabras y en letras.
- «No se puede saber» es correcta en algunos ejercicios y trampa en otros; la que duda («quizá», «podría») es correcta
  cuando se pregunta por la hipótesis y trampa cuando se pregunta por lo comprobado.
- El glosario no trae la respuesta de ninguna predicción (ni el plan del año que viene, ni la música, ni cocinar, ni el
  hongo).
- Ningún texto se llama «Ilave»; los nombres propios de personas no van en avisos públicos.
- Cada `siFuera` empieza por lo que el alumno pensó bien y dice por qué falla contra ese texto.

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cuatro ideas, dos nuevas.** `texto-cientifico` y `texto-filosofico` conservan su id con otra Predice; se suman
   `metodo` y `contraejemplo`. El avance va en `REHECHAS_E6` (marcas `prediccionTFC` y `estudiadaTFC`): una predicción
   vieja sin huella se vuelve a preguntar, y quien terminó las dos de antes conserva «Ya la estudié». Descartado: dejar
   dos ideas (no alcanzaban para lo que pregunta la admisión: método y caso que pone a prueba).
2. **Fuera tesis, objeción y respuesta.** Las enseña Textos argumentativos, con esos términos en su glosario. Aquí la
   parte filosófica se queda con lo propio del texto filosófico: el sentido que el autor fija y el caso que pone a
   prueba una afirmación general. Descartado: conservar la idea 2 vieja (repetía la unidad vecina).
3. **«Junto no es causa» no es la Predice de la idea 1.** Ya es la Predice de la idea 4 de Textos discontinuos. Aquí
   la causa aparece en la idea 2, desde el método (qué comparación hace falta), y la idea 1 se queda con hecho e
   hipótesis.
4. **Sin códigos nuevos.** El caso que encaja y se toma como prueba va con RVR2 (posibilidad por certeza); el caso de
   otro grupo, con RVX1 (no cumple la condición); «no todos» leído como «ninguno», con RV11.
5. **Mesas `informe` y `amistad` retiradas con mudanza** (`nucleo/avance.js`, marcas `mesaInformeTFC` y
   `mesaAmistadTFC`). En `informe`, la oración de la hipótesis (k 3) pasa a la que propone en `cuaderno` (k 4) y las
   demás a la 1; su reto de la hipótesis pasa al reto 1 de `cuaderno` (marcar «quizá»), los otros se quedan guardados
   sin mostrarse. `amistad` jugaba con oraciones y `amigo` con casos: sus casos empiezan en el caso 1 y sus retos no
   pasan. `cuanto-dice` conserva su id y sus
   controles: lo guardado sigue sirviendo.
6. **«En el mundo» y la historia sin cotejo en la fuente.** No hay red: se eligieron hechos muy conocidos (Wegener,
   Lind, Aristóteles, Gettier, Philosophical Transactions) y se cuentan sin cifras dudosas. Hay que verlos en su fuente
   antes de `calidad: 2`.
7. **Plantilla nueva en vez de rehacer el banco de lectura.** `textos-filosoficos-y-cientificos` (predicciones) con
   `TIPOS_POR_IDEA`; la vieja queda con `"rehacer": true`.
8. **Sin ítems para la prueba del curso** (verbal no tiene `catalogo/pruebas/razonamiento-verbal.json`).
9. **Glosario sin «evidencia», «correlación» ni «límite».** Son de otras unidades verbales (o lo serían con otra
   definición) y el glosario lleva una definición por curso. Quedan: texto científico, observación, hipótesis, método,
   grupo de comparación, sorteo, texto filosófico, sentido del autor, uso común, afirmación universal y contraejemplo.
10. **Un saber de fuera, a propósito.** En la idea 4, el ejemplo de «Los que viven en el agua» pide saber que el delfín
   es un mamífero. Es saber escolar seguro y el ejercicio no se entiende sin él; se dejó.
11. **Práctica de la plantilla con autores ficticios.** Los 24 textos del banco son de alumnos, clubes y vecinos
   inventados; ninguno atribuye una idea a un filósofo o científico real (regla 5). Las respuestas de `casos.json` se
   escribieron a mano, aparte del generador.
