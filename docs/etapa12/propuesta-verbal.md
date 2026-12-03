# Propuesta: «El texto y sus tipos» (`razonamiento-verbal.tipologia-textual`)

3 dic 2026 · Etapa 12 del plan de calidad · Primera unidad de la rama «Comprensión de lectura». Encargo:
`docs/metodo/unidad/etapa-delegada.md` y `docs/metodo/unidad/lecciones-e10-e11.md` (criterio delegado: nada espera el
visto bueno de Gerson; la sección 10 dice qué se decidió y qué se descartó). Modelo de formato y de unidad terminada:
`docs/etapa11/propuesta-verbal.md` y `eliminacion-de-oraciones.js`, con su auditoría y su lector en frío (y los de Plan
de redacción).

Leído: CLAUDE.md, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`, `lecciones-e10-e11.md`), las decisiones de las etapas 2 a 9 (lo de verbal),
`docs/teoria.md` (4e a 4k y §5), la teoría actual de la unidad (v0.2.0, entera), su ficha del catálogo, su plantilla
`tipologia-textual` (formato lectura), las fichas de errores (RV13, RV14, RV33, RV41, RV42, RV49, RV57; el vacío
explícito del encargo 3 para esta unidad), la investigación breve de ChatGPT
(`docs/investigacion/etapa12/breve/razonamiento-verbal.tipologia-textual.md`, por verificar), la clasificación de San
Marcos, Eliminación de oraciones (mapa, idea 1 en código, glosario, laboratorio, prueba propia, generador, auditoría y
lector) y los glosarios de las unidades vecinas.

**Lo que pregunta la admisión, en corto.**
- **San Marcos:** desde 2019 no pregunta «¿qué tipo de texto es?» como tal; pregunta la **intención** o el **propósito**
  del autor (15 preguntas) y la **estructura** («el texto es, fundamentalmente, …»; 3 preguntas en textos A/B). Las
  trampas anotadas en `docs/datos/admision-unmsm.csv`: «confundir el propósito explicativo con una historia o un
  alegato», «confundir definición expositiva con elogio o alegato», «elegir una propuesta cuando el texto solo
  describe», «elegir el tema en vez del propósito». Son justo las fronteras de las ideas 2 a 4.
- **UNI:** el catálogo pone la unidad en las semanas 10 y 12 (normas de textualidad, tipos y niveles de lectura). No hay
  examen de verbal UNI en el repo: la forma «¿qué tipo de texto es?» y «la pregunta es de nivel…» va **como hipótesis**,
  como en las unidades anteriores.
- **Errores con respaldo:** RV13 (parcial: ECE 2007, más de un tercio eligió «contarnos una historia») y RV14 (parcial,
  Terao e Ishii 2020). RV41, RV57, RV33, RV42 y RV49 siguen en hipótesis o parciales indirectos. El encargo 3 deja la
  unidad como **vacío explícito**: no hay estudio que mida «todo texto con fechas es narrativo». Los nuevos van como
  hipótesis con prefijo propio, RVT1 a RVT9 (sección 8).

Lo que tomo de la investigación: que el tipo se decide por el propósito y la organización, no por una palabra suelta ni
por el soporte (su T-ETI); que un texto mezcla secuencias y una domina (su T-PUR, su idea 2); que tipo, género y formato
son criterios distintos (lo dejo en una tarjeta de «Lee», sin idea propia). Lo que descarto y por qué: su idea 3 (idea
principal y tesis), porque es de Tema e idea principal (`calidad: 2`) y de Textos argumentativos; «formato continuo y
discontinuo», porque es de Textos discontinuos; el instructivo como quinto tipo (ver decisión 4); la ficha del BCRP como
dato del mundo (no explica ninguna regla de la unidad).

---

## 0. Diagnóstico de la teoría actual (v0.2.0) contra el contrato

1. **Faltan los campos del contrato:** sin `calidad`, Ejemplos, `lee`, `mision`, `leyenda`, `aprendizaje`, `actividad`,
   `pregunta`, `resuelve` ni `mundo`; glosario con un ejemplo por término y ningún `simple`; ningún ejercicio trae
   `datos`.
2. **Punto 1:** la primera pantalla es la tarjeta suelta de `rv-texto`, sin soporte (quién escribe y para quién).
3. **Colores:** verde para el propósito y carmín para lo que engaña: no es la paleta de lectura de verbal.
4. **Dos respuestas posibles:** el cóndor «de alas de tres metros, plumas negras y collar blanco» se da como
   descriptivo y es tan expositivo como descriptivo; la quinua «se lava… luego se cocina» se da como expositivo y muchos
   la llamarían instructivo; «Lleven sus libros. Mañana a las nueve» tiene como clave «Solo con su situación», que no
   es un sí ni un no.
5. **Fugas:** en «Ahora tú» la correcta de la idea 2 es la única opción que empieza distinto («Sí: …» frente a tres
   «No: …») o la más larga; en la idea 1 el texto delata con «debería».
6. **Orden:** la idea de textualidad iba después de la de tipos; la predicción de la idea 1 (cifras que argumentan) es
   la de la mezcla de secuencias, que no tenía idea propia.
7. **Historia:** la fuente es el diccionario del CVC con el título «Matriz de teoría…» (la misma falla de las unidades
   anteriores).
8. **Práctica:** solo `tipologia-textual`, formato lectura, sin ejercicios por idea.

Se queda: los tres `id` de idea (guardan el avance), la helada como tema fijo de las cuatro versiones, la feria como
texto de los niveles y la idea de la mesa «Arma el texto».

---

## 1. Las ideas en orden

Cinco. Los tres `id` de hoy se quedan (con otro juego y otra Predice); dos son nuevas. El orden cambia: primero qué es
un texto, después sus tipos, y al final los niveles de lectura, que se apoyan en lo anterior.

| # | id | Título (≤ 6) | `aprendizaje` (≤ 25 palabras) |
| --- | --- | --- | --- |
| 1 | `normas-textualidad` | **Qué hace que algo sea texto** | Un escrito es texto si sus oraciones forman un todo, tiene un propósito y se entiende en su situación; el largo y los conectores no deciden. |
| 2 | `proposito` | **El propósito decide el tipo** | El tipo lo decide para qué se escribe: contar sucesos, mostrar cómo es algo, explicar un tema o defender una postura; el tema no decide. |
| 3 | `explicar-o-defender` (nueva) | **Explicar o defender una postura** | Un texto argumenta si el autor toma partido: propone, pide o valora; explicar causas con «porque» o con cifras no es tomar partido. |
| 4 | `tipo-dominante` (nueva) | **Varias secuencias, un tipo** | Un texto mezcla trozos que cuentan, describen, explican o argumentan; su tipo lo da el que organiza a los demás, no el más largo. |
| 5 | `niveles` | **Tres niveles de lectura** | Una pregunta es literal si su respuesta está escrita, inferencial si se deduce uniendo partes, y crítica si pide juzgar el texto con razones. |

`pregunta` (Resumen): 1. «¿Cuándo un escrito funciona como texto?» · 2. «¿Qué decide el tipo de un texto?» · 3. «¿Cómo se
sabe si el autor toma partido?» · 4. «¿Qué tipo tiene un texto que mezcla varios?» · 5. «¿Dónde está la respuesta de cada
pregunta?».

`actividad` (≤ 16): 1. «Hacerle preguntas a tres versiones del aviso del agua y ver cuál responde.» · 2. «Tocar las
oraciones de cuatro textos sobre la helada y ver qué hace cada una.» · 3. «Tocar las oraciones de dos textos sobre el
chuño y buscar dónde se toma partido.» · 4. «Tocar cada oración del folleto del riego y buscar la que organiza.» ·
5. «Elegir preguntas sobre la nota de la feria y ver dónde está su respuesta.»

**Límites con la rama y el curso.**
- **Primera unidad de su rama:** no pide nada (`requiere` queda vacío en el catálogo). Lo que estrena puede usarse
  después: «narrativo», «descriptivo», «expositivo», «argumentativo», «propósito», «secuencia», «nivel literal»…
- **No** se estrenan ni se usan como término: «tesis», «argumento», «antítesis» (Textos argumentativos), «emisor»,
  «destinatario», «situación comunicativa» (Texto y contexto: aquí se dice «quién lo escribe, para quién»), «idea
  principal» y «tema central» (Tema e idea principal), «inferencia» y «conclusión» (Inferencias: aquí «se deduce»),
  «texto discontinuo» (Textos discontinuos), «coherencia» y «cohesión» (Cohesión y coherencia, otra rama: aquí «forman
  un todo», «tratan de lo mismo»). «Postura» y «tema» se usan en su sentido de todos los días.

## 2. La primera pantalla de cada idea

| Idea | Soporte (`rv-soporte`) | Quién lo escribe y para quién |
| --- | --- | --- |
| 1 | Aviso en la puerta del local comunal «Corte de agua» (tres versiones: la completa, la de oraciones sueltas y un papel sin firma tirado en el patio) | la junta vecinal, para los vecinos de la calle Lima |
| 2 | Periódico mural de 5.º A: «La helada», en cuatro versiones | cuatro alumnos, para todo el colegio |
| 3 | Mural de la feria escolar: dos textos sobre el chuño | el club de Ciencias y el municipio escolar, para las familias |
| 4 | Folleto «El riego por goteo» | la cooperativa de Taraco, para los socios |
| 5 | Periódico mural: nota «La feria de Taraco crece» | el equipo de prensa del colegio, para todo el colegio |

## 3. La misión de «Juega»

Los controles son botones (verbal no arrastra en el celular; el gesto con la manija se conserva donde ya estaba). El
código calcula todo desde las anotaciones de cada texto (regla 1 en verbal, sección 5).

| Idea | Controles | Lectura en vivo | Misión (el motor la comprueba) |
| --- | --- | --- | --- |
| 1 | Versión (A, B, C) · Pregunta (¿quién?, ¿a quién?, ¿cuándo?, ¿para qué?) | dónde responde el aviso esa pregunta, o que no la responde | «Busca la versión en la que no se sabe cuándo cortarán el agua.» |
| 2 | Versión (A a D) · Oración (1 a 4) | qué hace esa oración: cuenta un suceso, muestra un rasgo, explica, toma partido | «En la versión que defiende algo, toca la oración que lo propone.» |
| 3 | Texto (A, B) · Oración | si esa oración toma partido o no, y por qué | «Toca la oración en la que un autor toma partido.» |
| 4 | Oración (1 a 5) | qué hace esa oración y si organiza a las demás | «Toca la oración que organiza a todas las demás.» |
| 5 | Pregunta (cinco) | dónde está la respuesta: en una oración, uniendo dos, o en un juicio | «Busca la pregunta que se responde uniendo dos oraciones.» |

Cada misión tiene una sola combinación de la grilla que la cumple, y no está cumplida al abrir (prueba propia).

## 4. La predicción de cada idea (sin Datos, como en las unidades verbales anteriores)

| Idea | Lo que el juego no mostró | Correcta |
| --- | --- | --- |
| 1 | un escrito de una sola palabra en la puerta de un baño («OCUPADO») | funciona como texto: en su lugar se entiende completo |
| 2 | un texto sobre una persona (la abuela de Lucía) que no cuenta nada, solo la muestra | descriptivo |
| 3 | un texto lleno de «porque» y de cifras que solo explica (por qué se hiela el lago en las orillas) | el autor no toma partido: explica |
| 4 | un relato con dos de sus cuatro oraciones que describen | narrativo: lo que más ocupa no decide |
| 5 | una pregunta «¿por qué…?» cuya respuesta está escrita con «porque» | literal |

## 5. Qué es «dato» en esta unidad y qué no se da

**Entra:** la definición de lo que se practica («Narrativo: cuenta sucesos en el orden en que pasan», «Toma partido el
autor que propone, pide o valora algo», «Literal: la respuesta está escrita en el texto»…), y en las ideas 4 y 5 las
definiciones juntas. **No entra:** qué tipo es el texto, qué oración toma partido, dónde está la respuesta, ni consejos.

**Regla 1 en verbal.** Cada texto trae, por oración, qué hace (cuenta un suceso, muestra un rasgo, explica, da un
dato, toma partido, apoya la postura, cita a otros) y cuál organiza. El código comprueba lo que se puede comprobar: un
texto argumentativo tiene una y solo una oración que toma partido; uno que no argumenta no tiene ninguna; la que
organiza es del tipo del texto; en la idea 5, una respuesta literal está escrita en su oración y una inferencial no está
escrita en ninguna. Con eso arma el juego, las marcas, las explicaciones de cada alternativa y su código. La clave de
cada texto se revisa aparte, con un juez escrito leyendo los textos (la prueba de la unidad).

## 6. Colores y símbolos

Paleta de lectura, como en Eliminación, **siempre como fondo de la oración entera con una barra a su izquierda**
(`estado.fondo` de `rv-soporte`), sin subrayado:

| Papel | Token |
| --- | --- |
| La evidencia: la oración que organiza, la que responde la pregunta | `i` turquesa |
| Lo que engaña o apoya: la oración de un trozo que no organiza, la cifra, el «porque» | `o` naranja |
| La respuesta | `f` violeta |
| Lo descartado | raya de tinta |

Sin verde ni carmín (prueba propia). Antes de responder, ninguna figura trae colores. `letras: {}`. Oraciones numeradas
1 a 5.

## 7. Ejemplos resueltos (15 por idea)

Figura: el texto en su soporte, sin marcas. Nivel 1: tres o cuatro oraciones claras. Nivel 2: cuatro o cinco oraciones
con una trampa (la cifra, la fecha, el «porque», la opinión de otro, la descripción larga). Nivel 3: hoja de simulacro con
cinco alternativas A–E; la letra correcta va A, B, C, D y E una vez por idea, y rota entre ideas. En las ideas 2 y 4 el
nivel 3 tiene la forma de San Marcos («El texto es, fundamentalmente, …»), con cinco frases: una por tipo y una que toma
un trozo por el todo (RV13). En la idea 3, «¿En qué oración toma partido el autor?» con «Ninguna» como alternativa. En la
idea 5, cinco preguntas sobre un texto: «¿Cuál es de nivel inferencial?».

**Cómo se recalcula:** un juez aparte, en la prueba de la unidad, con la clave escrita leyendo cada texto (el tipo, la
oración o el nivel), que no usa el código de la unidad.

**Fugas de forma:** una prueba mide, en todos los ejercicios con alternativas de la unidad y de la práctica, que la
correcta no se adivina por ser la más larga, la más corta, la primera ni la última, ni (idea 4) por ser el tipo que
ocupa más oraciones o el de la primera oración: ninguna regla pasa del azar más 10 puntos.

## 8. Práctica, códigos y datos del mundo

**Qué existe:** `tipologia-textual` (formato lectura, solo de esta unidad): pasa a «Más mesas del tema» con `rehacer`.

**Qué falta:** generador propio `plantillas/tipos-de-texto/` (formato «predicciones»), dos tipos por idea
(`TIPOS_POR_IDEA`): uno de nivel 2 y uno de examen. Banco de textos propios con sus anotaciones; el generador usa el
mismo motor que la teoría y da a cada incorrecta el código de su error. `casos.json` con un juez aparte; `papel.json`
con `herramientas/papel-generador.js`.

**Códigos nuevos, como hipótesis** (informe del curso, sección «El texto y sus tipos (códigos RVT, etapa 12)»;
`herramientas/codigos-verbal.js` lee también las filas RVT, cambio mínimo en archivo compartido):

| Código | Error |
| --- | --- |
| RVT1 | Se juzga si un escrito es texto por su largo |
| RVT2 | Se da por texto una serie de oraciones bien escritas que no tratan de lo mismo |
| RVT3 | Se exigen conectores para que haya texto |
| RVT4 | Se exige que el escrito diga quién, a quién y cuándo, aunque su lugar ya lo diga |
| RVT5 | Se toman por sueltas oraciones que sí tratan de lo mismo |
| RVT6 | Se decide el tipo por el tema (una persona: narrativo; la ciencia: expositivo) |
| RVT7 | Se confunde mostrar cómo es algo concreto (descriptivo) con explicar un tema (expositivo) |
| RVT8 | Se decide el tipo por la secuencia que ocupa más oraciones |
| RVT9 | Se fija el nivel de una pregunta por lo difícil que parece o porque empieza con «por qué» |
| RVT10 | Se confunde deducir con juzgar |
| RVT11 | Se decide el tipo por palabras sueltas (adjetivos, verbos en pasado) |

Se usan junto con RV1, RV6, RV7, RV13, RV14, RV33, RV34, RV41, RV42, RV49, RV50, RV57 y RV58. Dos incorrectas de una predicción
o de un «Ahora tú» no comparten código.

**En el mundo** (`docs/teoria.md`, 4k; verificado con búsqueda web, 3 dic; ninguno está en
`scratchpad/hechos-usados.txt`):
1. Los telegramas se cobraban por palabra, con un mínimo de diez o quince, y aun así funcionaban como textos: quien los
   recibía sabía quién escribía y de qué (hojas de tarifas de Western Union; Western Union cerró el servicio el 27 de
   enero de 2006).
2. Una planta nueva recibe su nombre científico solo si se publica con una descripción o una diagnosis de sus rasgos; desde
   el 1 de enero de 2012 vale en latín o en inglés (Código Internacional de Nomenclatura, Melbourne, art. 39.2): un texto
   de tema científico con propósito descriptivo.
3. En el Perú, la publicidad que se disfraza de noticia está prohibida: el anuncio tiene que reconocerse como tal
   (D. Leg. 1044, art. 16, principio de autenticidad; Indecopi lo aplica a publirreportajes y a historias de
   influenciadores).
4. Darwin abre el último capítulo de *El origen de las especies* (1859) diciendo que todo el libro es «un largo
   argumento», aunque está lleno de descripciones de palomas y de relatos de sus viajes.
5. En PISA 2018, solo el 8,7 % de los estudiantes de los países de la OCDE llegó a los niveles 5 y 6 de lectura, los
   que distinguen hechos de opiniones con pistas implícitas del contenido o de la fuente.

**Prueba del curso:** verbal no tiene banco en `catalogo/pruebas/`: no se agregan ítems, igual que en las unidades
anteriores. **Prueba propia:** `contenido/teoria/razonamiento-verbal/tipologia-textual.test.js`.

## 9. Lo que se corrigió en las unidades verbales anteriores y aquí se evita desde el principio

- **La correcta no se adivina por la forma** (Plan, A1; Eliminación, M6): en las ideas 1, 2, 4 y 5 las alternativas son
  un juego fijo (los cuatro tipos, los tres niveles, cinco razones), y la clave se reparte entre ellas; en la 3, «Oración
  k» y «Ninguna». Prueba de fugas sobre la unidad y la práctica.
- **Una sola respuesta** (Eliminación, A1 a A9): los textos que mezclan describir y explicar se evitan (una descripción
  muestra una cosa concreta en un momento; una exposición habla de un tema en general); ninguna receta ni instrucción;
  ninguna oración de apoyo con una valoración. El juez aparte confirma la clave y cada texto trae una nota con por qué no
  es de los otros tipos.
- **La letra y el lugar se reparten** (Plan, M1): A–E una vez por idea en el nivel 3, la letra rota entre ideas.
- **Marcas que no se confunden con el glosario** (Plan, B2): fondo y barra, sin subrayado.
- **«En el mundo» sin jerga** (Eliminación, A10): telegramas, plantas, publicidad, Darwin y una prueba escolar.
- **Ni «tesis», ni «emisor», ni «inferencia», ni «idea principal», ni «coherencia»; ni Ilave.**

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas: los tres `id` de hoy y dos nuevas (`explicar-o-defender`, `tipo-dominante`).** Motivo: lo que San
   Marcos pregunta (intención y estructura) cae en la frontera entre explicar y argumentar y en los textos que mezclan
   secuencias, y la unidad no lo enseñaba. Descartado: las tres ideas de la investigación (criterios; relatar, describir y
   orientar; explicar y sostener con idea principal), porque mezclan esta unidad con Tema e idea principal y Textos
   discontinuos.
2. **Textualidad primero**, con tres condiciones de todos los días (un todo, un propósito, una situación) y las siete
   normas de Beaugrande y Dressler solo en la historia. Descartado: enseñar las siete normas como lista (el examen no las
   pide por nombre y cinco de ellas son de otras unidades).
3. **Las alternativas de la idea 1 son razones** («Funciona: en su lugar se entiende completo», «No funciona: sus
   oraciones no tratan de lo mismo»…), no «sí» o «no». Así el largo y los conectores entran como razones falsas.
4. **Cuatro tipos** (narrativo, descriptivo, expositivo, argumentativo), sin el instructivo. Motivo: la ficha del
   catálogo y los exámenes trabajan esos cuatro; una tarjeta de «Lee» dice que algunos libros suman el instructivo y el
   dialogado, y ningún texto de la unidad es una receta ni una instrucción (así no hay dos respuestas). Descartado: cinco
   tipos (el instructivo sería un quinto distractor sin texto que lo use).
5. **Descriptivo y expositivo se separan por lo que muestran**: el descriptivo muestra cómo es una cosa concreta (la
   abuela, la chacra esa mañana); el expositivo informa o explica un tema en general (qué es, cómo funciona, por qué
   ocurre). Lo dicen la regla y los Datos.
6. **El nivel 3 de las ideas 2 y 4 tiene la forma de San Marcos** («El texto es, fundamentalmente, …») con una quinta
   alternativa que toma un trozo por el todo (RV13). Formato UNI como hipótesis en las demás.
7. **Códigos RVT1 a RVT11 como hipótesis**; el encargo 3 dice que la unidad es un vacío sin estudio.
8. **El avance:** las tres ideas que conservan su `id` cambian de Predice y la unidad suma dos: entra en `REHECHAS_E6`
   (marcas `prediccionTT` y `estudiadaTT`, con su prueba).
9. **Práctica propia `plantillas/tipos-de-texto/`**, y `tipologia-textual` a «Más mesas del tema» para esta unidad.
10. **Laboratorio:** una mesa por idea. «proposito» y «aviso» conservan su id con el juego nuevo; «mezcla» (Arma el texto)
    pasa a la idea 4 con su jerarquía revisada.

## 11. Fases 2 a 5 (3 dic): lo que cambió al escribir

La unidad quedó escrita entera (`tipologia-textual.js`, versión 0.3.0, **sin** `calidad: 2`) con su prueba propia
(`tipologia-textual.test.js`, 43 pruebas, con un juez aparte que revisa la respuesta de cada ejercicio) y su práctica
(`plantillas/tipos-de-texto/`, 29 pruebas). Con `calidad: 2` simulada, el validador no encuentra nada en 200 semillas;
`ecuaciones-ancho.js`: todo cabe; la regla del papel simulada no encuentra nada.

**Cambios respecto del guion (Gerson revisa después):**
11. **Códigos:** once en vez de nueve (RVT5, «se toman por sueltas oraciones que sí tratan de lo mismo», y RVT11,
    «palabras sueltas»); los distractores de cada pregunta toman su código de una lista de candidatos, sin repetir.
12. **Glosario (14 términos):** textualidad, propósito, situación; los cuatro tipos; tomar partido y opinión; secuencia y
    dominante; los tres niveles. «Valorar» salió (caía en la idea 2). Para que «tomar partido» se estrene en la idea 3,
    la idea 2 dice «propone o pide algo».
13. **Ninguna oración de las ideas 1 y 2 usa «porque»** en un texto expositivo (la predicción de la idea 3 lo pregunta).
14. **Las alternativas de la idea 1 son cinco razones fijas** («Sí: en su lugar se entiende completo», «Sí: todas sus
    oraciones están bien escritas», «No: sus oraciones no tratan de lo mismo», «No: falta saber quién, para quién o
    cuándo» y «No: tiene demasiado pocas palabras» o «No: no lleva ningún conector»): dos empiezan con «Sí», así la
    correcta no se delata por ser la única positiva.
15. **Idea 3: «En la k» y «Ninguna»**, siete letras cada una: el largo no delata. «Ninguna» es la clave en 8 de 26
    ejercicios.
16. **Fugas medidas y corregidas:** las frases de examen de las ideas 2 y 4 se reescribieron (la correcta era la más
    larga en el 34 % y el 44 %); ahora, en la unidad, la más larga acierta el 13 % y la más corta el 15 % (azar, 22 %),
    y por idea nunca más del azar más 10 puntos. En la práctica, igual (la prueba lo exige).
17. **Idea 5, una pregunta ambigua:** «¿Por qué la junta no quiere que se riegue de noche?» tenía la razón casi escrita
    («cuando nadie vigila las compuertas»): pasó a «¿Alcanza hoy el agua del canal para regar como el año pasado?».
18. **La práctica de niveles** pregunta «¿cuál de estas cuatro (o cinco) preguntas es de nivel…?»: el formato de la
    práctica pide cuatro alternativas o más.
19. **Ecuaciones de la regla** en forma «texto = todo, propósito y lugar»: con flechas se partían a 390 px.
