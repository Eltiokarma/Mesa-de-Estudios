# Propuesta: «Textos argumentativos, dialécticos y debate» (`razonamiento-verbal.textos-argumentativos-y-dialecticos`)

22 dic 2026 · Etapa 18, parte 2 (cuenta A) · Rama «Textos especiales», primera unidad de la rama, después de toda
«Comprensión de lectura». Encargo: `docs/metodo/unidad/etapa-delegada.md` y `docs/metodo/unidad/lecciones-e10-e11.md`
(criterio delegado: nada espera el visto bueno de Gerson; la sección 10 dice qué se decidió y qué se descartó). Modelo
de unidad terminada: `textos-discontinuos` (etapa 17: banco de documentos con familias de error, juez aparte en la
prueba, fugas medidas), con `docs/etapa17/propuesta-razonamiento-verbal.md` como modelo de este documento.

Leído: CLAUDE.md, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (etapa delegada, lecciones,
reglas del validador, ideas, ejemplos, práctica, redacción), `docs/teoria.md` (4e, 4f, 4h a 4k y §5), la teoría anterior
de la unidad (v0.2.0, tres ideas, sin ejemplos ni misión), su ficha del catálogo, las plantillas `textos-dialecticos` y
`lectura-verbal` (formato lectura), la investigación de ChatGPT (`docs/investigacion/etapa19/razonamiento-verbal.textos-
argumentativos-y-dialecticos.md`, por verificar), las 66 preguntas de San Marcos clasificadas en esta unidad
(`docs/datos/admision-unmsm.csv`), el glosario del curso y las ideas de las vecinas (Tipología textual, Tema e idea
principal, Inferencias, Compatibilidad, Textos discontinuos y, para no pisarla, la propuesta de Texto y contexto).

**Lo que pregunta la admisión, en corto.**
- **San Marcos** (66 preguntas, 2019-I a 2027-I, casi todas sobre un par de textos A y B): sobre todo **el eje de la
  controversia** (unas 40: «¿cuál es la cuestión que discuten?»), **la postura o el argumento de un texto** (unas 12,
  con la trampa de darle a A lo que dice B), **en qué coinciden** (unas 7) y, una vez, **una síntesis razonable** de las
  dos posturas. Las trampas anotadas: el tema demasiado general o demasiado específico, la tesis de un solo texto como
  cuestión, lo que ambos comparten como cuestión, la postura cruzada, los términos absolutos que deforman una postura y
  la pareja con una sola mitad correcta.
- **UNI:** la ficha pone la unidad en la semana 12 del sílabo CEPRE-UNI; las preguntas de la UNI que cita la
  investigación (2018-2) piden el asunto central de un texto que defiende una interpretación. Su forma va como hipótesis.
- **Errores con respaldo:** los que ya están en `codigos.json` (RV1, RV2, RV4, RV7, RV11, RV34, RV42, RV53, RV59, RV60,
  RV61, RV62, RV65, RVR3) y siete nuevos, todos hipótesis (sección 8).

## 0. Diagnóstico de la teoría anterior (v0.2.0) contra el contrato

- Tres ideas (tesis y razones, dos autores, tesis-antítesis-síntesis), bien elegidas, pero sin misión, leyenda,
  ejemplos, «En el mundo», `simple` en el glosario ni Datos. Ningún texto tenía soporte, autor ni destinatario
  (contrato, punto 1 de verbal): eran listas de oraciones en `rv-texto`.
- Colores verde (`d`) y carmín (`h`), fuera de la paleta de lectura del curso.
- La idea 1 mezclaba dos preguntas: qué es la tesis y qué hace el autor con la objeción que cita (su Predice era la de
  la objeción). Lo que más pregunta San Marcos (la cuestión en un par A/B) estaba, pero sin sus trampas reales (el tema
  demasiado general, lo que ambos aceptan).
- El código RVD5 de la Predice 3 era de otra unidad (Definiciones: «se da por cumplido un rasgo que el caso no tiene»).
- La práctica era solo el banco de lectura (`textos-dialecticos` y `lectura-verbal`), sin generador por idea.

## 1. Las ideas en orden

1. **La tesis y sus razones** (`tesis-razones`, rehecha). La tesis es lo que el autor defiende sobre el tema; las
   razones (argumentos) responden «¿por qué?» a la tesis. La tesis no tiene lugar fijo: se reconoce porque las demás
   oraciones la apoyan. El tema solo nombra el asunto, y una razón no repite la tesis con otras palabras.
2. **La objeción y su respuesta** (`objecion-y-respuesta`, nueva). Un autor puede citar lo que piensan otros (la
   objeción) para refutarlo, y puede conceder algo («es cierto que») sin cambiar de postura. Lo citado no es su tesis, y
   lo concedido tampoco: su tesis es la respuesta.
3. **Dos autores, una cuestión** (`cuestion-y-posturas`, rehecha). En un texto dialéctico, la cuestión es la pregunta
   que A y B responden distinto: uno diría «sí» y el otro «no». No es la tesis de uno, ni un tema tan amplio que quepa
   otro debate, ni lo que los dos aceptan (el punto común). Cada postura va con su autor.
4. **Tesis, antítesis y síntesis** (`tesis-antitesis-sintesis`, rehecha). Una síntesis recoge una razón válida de cada
   lado en una propuesta nueva: no repite un lado, no los pega diciendo las dos cosas a la vez y no le da a uno lo que
   dijo el otro. Un debate también puede cerrar sin síntesis (desacuerdo razonado).

Orden: cada idea usa solo lo anterior (la 2 necesita saber qué es una tesis para separarla de lo citado; la 3 junta dos
tesis; la 4 cierra dos posturas ya leídas). La unidad pide Tema e idea principal y Tipología textual (como antes): usa
«tema», «idea principal» y «texto argumentativo» sin volver a explicarlos. «Concesión» ya la define Conectores y
«síntesis» de resumen la define Resumen y síntesis: aquí «síntesis» va como término **local** (el sentido dialéctico).

Lo que la investigación proponía y no entra (decisión 1): el puente entre razón y conclusión (es «Lo que se da por
supuesto», idea 3 de Inferencias), el respaldo y el alcance de una evidencia (son «Lo que los datos permiten decir» de
Textos discontinuos y «Todos, algunos, ninguno» de Compatibilidad) y la evaluación del debate con nombres de falacias
(San Marcos no la pregunta en las 66 preguntas; queda para Textos filosóficos y científicos, si hace falta).

## 2. La primera pantalla de cada idea («Lee»)

Una figura con el texto del juego en su soporte (`rv-soporte`: mural, folleto, puerta, cuaderno) y dos tarjetas: qué es
la idea en palabras del alumno y qué mirar al jugar. Ninguna adelanta la respuesta de «Predice» (lo comprueba la prueba
propia y la regla `antes-predice`).

## 3. La misión de «Juega»

Todas con `rv-soporte` y la paleta de lectura (turquesa i, naranja o, violeta f); un control de botones elige la
oración, la pregunta o el cierre, y la lectura en vivo dice la relación («La 2 responde «¿por qué?» a la 3»).
- Idea 1, carta del municipio escolar a la dirección (cinco oraciones; la tesis va en medio, sin «por eso»): se toca
  una oración y la lectura dice a cuál apoya. Misión: encontrar la oración que todas las demás apoyan.
- Idea 2, artículo del periódico mural sobre las tareas de vacaciones (abre con «Algunos dicen…»): se toca una oración y
  la lectura dice quién habla en ella. Misión: encontrar la oración en que el autor responde a lo que otros dicen.
- Idea 3, dos opiniones en el periódico mural sobre cómo juntar fondos para el viaje de promoción: se elige una de
  cuatro preguntas y la lectura dice qué respondería cada comité. Misión: la pregunta que A responde «sí» y B «no».
- Idea 4, tesis y antítesis sobre el celular en clase: se prueban cuatro cierres en la tarjeta de abajo. Misión: el
  cierre que recoge una razón de cada lado.

## 4. La predicción de cada idea (sin Datos)

1. Nota de los delegados de 5.º con la tesis al final («Por eso pedimos…») y una primera oración que parece mandar:
   ¿qué defienden? El juego tenía la tesis en medio; aquí la trampa es la primera oración (RV4).
2. Artículo sobre el uniforme con una objeción citada **y una concesión** («Es cierto que a algunas familias les
   resulta caro»): ¿qué piensa el autor del precio? El juego solo tenía objeción citada; la concesión aparece aquí.
3. Dos textos sobre un huerto escolar que **comparten un fin** (comer más verduras): ¿cuál es la cuestión? El juego no
   tenía punto común; la trampa nueva es tomar lo compartido por lo que se discute (RV61).
4. Un debate que termina sin cierre (clases los sábados): ¿qué se puede decir del texto? El juego siempre traía
   cierres; aquí no hay ninguno, y la respuesta es que el texto está completo (desacuerdo razonado).

## 5. Qué es «dato» en esta unidad y qué no se da

El texto es el dato. Los Datos de cada ejercicio dan las definiciones de la idea (tesis, razón y tema; objeción,
concesión y refutación; texto dialéctico, cuestión y punto común; tesis y antítesis, síntesis y desacuerdo razonado),
nunca la respuesta, el paso ni un consejo. Ninguna línea trae letras sueltas (no «A y B»). Predice va sin Datos.

## 6. Colores y símbolos

Solo la paleta de lectura, con un papel fijo en la unidad: **turquesa (i)**, lo que apoya o lo que ambos aceptan (las
razones, la concesión, el punto común, la razón que la síntesis recoge); **naranja (o)**, lo que engaña o choca (la
oración que parece mandar, la objeción citada, las propuestas que se oponen, el cierre que no sirve); **violeta (f)**,
lo que se busca (la tesis, la respuesta del autor, la cuestión, la síntesis). Las marcas van con fondo, sobre la oración
entera. `letras: {}`: «A» y «B» son nombres de textos, siempre con la palabra «Texto» al lado en la figura.

## 7. Ejemplos resueltos (15 por idea)

Sesenta preguntas sobre textos propios (cartas, notas, artículos del periódico mural, actas de asamblea, mensajes del
grupo de padres) de colegios y barrios de Puno, Juliaca y alrededores, en tres niveles: 1, juzgar una lectura (sí o no y
por qué); 2, tres alternativas con «La trampa»; 3, la hoja del simulacro con cinco alternativas (en las ideas 3 y 4, con
Texto A y Texto B). Cada alternativa incorrecta dice por qué falla contra el texto. La letra correcta se reparte, y en
el nivel 3 el mismo lugar no repite letra entre ideas.

## 8. Práctica, códigos y datos del mundo

- **Plantilla nueva `plantillas/argumentos-y-debate/`** (formato predicciones). Dieciséis textos (cuatro por idea,
  ninguno de la teoría), dos tipos por idea (nivel 2 y examen), cuatro trampas por texto con su familia y su código.
  Papel de 8 problemas con `datos`. Las plantillas de lectura `textos-dialecticos` y `lectura-verbal` siguen en la ficha;
  `textos-dialecticos` pasa a «Más mesas del tema» (`"rehacer": true`) y la unidad entra en la lista `rehacer` de
  `lectura-verbal` (bloque propio, como las otras diez unidades del curso).
- **Juez aparte:** `CLAVE` en la prueba de la unidad y en `generador.test.js`, escrita leyendo cada texto.
  `casos.json` sale de ese juez.
- **Códigos nuevos** (hipótesis, bloque propio en `contenido/razonamiento-verbal/codigos.json`): RVB1 (la tesis dicha
  con otras palabras se toma por razón), RVB2 (lo que el autor concede se toma por su tesis), RVB3 (se cree que el autor
  rechaza lo que solo concede), RVB4 (se supone que dos autores discrepan en todo porque discrepan en una propuesta),
  RVB5 (la síntesis repite una postura y borra la otra), RVB6 (la síntesis pega las dos posturas sin resolver su choque)
  y RVB7 (se exige que todo debate termine en síntesis, o se decide por quién habla último).
- **Fugas medidas** en la teoría y en la práctica, en palabras y en letras: la más larga, la más corta, la que más y la
  que menos repite el texto, la primera oración copiada, la que dice «no», la que trae una palabra absoluta. Todas entre
  el azar − 10 y el azar + 10.
- **En el mundo:** las partes de un argumento de Toulmin (1958); el *Diálogo* de Galileo (1632), que pone las ideas
  contrarias en boca de un personaje para responderlas; las mociones de la Oxford Union (fundada en 1823), que se
  escriben para que un lado diga sí y el otro no; y la fórmula «tesis, antítesis, síntesis», que se atribuye a Hegel
  aunque él casi no la usó. Ninguno repite un hecho de otra unidad (Darwin y Wikipedia ya están en Compatibilidad y en
  Resumen).
- **Historia:** la *Retórica* de Aristóteles (se conserva, reescrita).
- **Laboratorio:** no se toca (brief de la etapa 18). Las tres mesas (`debate-armado`, `tesis-razones`, `cuestion`)
  siguen con su id, su juego y sus retos; solo cambia a qué idea pertenecen (`tesis-razones` practica las ideas 1 y 2).
  La idea 4 aporta su juego sin la misión.
- **Prueba del curso:** razonamiento verbal no tiene prueba en `catalogo/pruebas/` (igual que en las etapas 14 y 17): no
  se crean ítems.

## 9. Lo que se corrigió en las unidades verbales anteriores y aquí se evita desde el principio

- Ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10, medido en palabras y en letras.
- «El texto no lo dice» es correcta en algunos ejercicios y trampa en otros.
- La correcta no es siempre la que copia la última oración ni la que trae «pero».
- El glosario no trae la respuesta de ninguna predicción (ni la biblioteca hasta las cinco, ni el precio del uniforme,
  ni el huerto, ni el debate sin cierre).
- Los textos no llevan nombres de personas reales; los autores se nombran por su cargo («el comité de 5.º A»).
- Ningún tema de política partidaria, religión, alcohol ni accidentes: el colegio, el barrio, la feria, el lago.

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cuatro ideas, una nueva (`objecion-y-respuesta`).** La investigación proponía seis; tres de ellas ya las enseñan
   otras unidades del curso (supuestos en Inferencias; alcance en Compatibilidad; lo que los datos permiten en Textos
   discontinuos) y la de falacias no la pregunta San Marcos. La objeción sale de la idea 1, que antes mezclaba dos
   preguntas, y gana su propia idea con la concesión. Descartado: seis ideas (repetía tres unidades) y tres ideas (la
   idea 1 seguía con dos preguntas).
2. **Las tres ideas que conservan su id cambian su Predice** (la 1 pasa de la objeción a la tesis al final; la 3, del
   huerto sin punto común al huerto con punto común; la 4, a un debate sin cierre con otros códigos). El avance necesita
   la marca `prediccionTAD`/`estudiadaTAD`, ya puesta en `REHECHAS_E6` (`nucleo/avance.js`) con su prueba.
3. **Paleta de lectura en vez de cuatro colores.** La versión anterior usaba verde para la cuestión y carmín para la
   objeción; ahora la objeción va en naranja (lo que engaña) y la cuestión en violeta (lo que se busca). Las mesas del
   laboratorio conservan sus colores porque no se tocan.
4. **Códigos nuevos RVB1 a RVB8**, todos hipótesis. El RVD5 de la versión anterior era de Definiciones y sale.
5. **«Síntesis» local.** Resumen y síntesis la define como «juntar lo que dicen varios»; aquí es la tercera propuesta
   que integra dos posturas. Va con `local: true`, que existe para las palabras de dos sentidos. Descartado: llamarla
   «propuesta integradora» (San Marcos dice «síntesis»).
6. **Plantilla nueva `argumentos-y-debate`** en vez de rehacer el banco de lectura; cuando exista, `textos-dialecticos`
   queda con `"rehacer": true` y la unidad entra en la lista `rehacer` de `lectura-verbal`. **Hecho (23 dic):** la
   plantilla existe (16 textos, juez `CLAVE` en su prueba, fugas por idea medidas) y va primera en la ficha;
   `textos-dialecticos` lleva `"rehacer": true` y la unidad entró en la lista de `lectura-verbal`. Para que esas marcas
   llegaran a la app, `herramientas/construir-catalogo.js` copia ahora `rehacer` también en los módulos de lectura (antes
   solo en escenas y prácticas: la lista de `lectura-verbal` de las otras diez unidades tampoco llegaba).
7. **«En el mundo» verificado solo de memoria y por búsqueda.** Si la red de la sesión no abre las fuentes, los cuatro
   hechos van con cautela («se atribuye», «casi no») y hay que cotejarlos en su fuente antes de `calidad: 2`.
8. **Sin ítems para la prueba del curso** (verbal no tiene `catalogo/pruebas/razonamiento-verbal.json`).

## Avance (hecho)

El bloque de `REHECHAS_E6` en `nucleo/avance.js` (marcas `prediccionTAD` y `estudiadaTAD`) quedó puesto el 22 dic,
con su prueba en `nucleo/avance.test.js` («Etapa 18, Textos argumentativos rehecha»).
