# Propuesta: «Compatibilidad e incompatibilidad» (`razonamiento-verbal.compatibilidad`)

Etapa 15 (10 dic 2026). Constructor con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`). Gerson revisa después.
Investigación previa usada por secciones: `docs/investigacion/etapa15/razonamiento-verbal.compatibilidad.md` (ChatGPT, por
verificar): de ahí salen el orden «decir lo mismo → tres resultados → alcance → juntar pistas → idea principal», la
advertencia terminológica sobre «compatible» y varias trampas. Sus ideas 5 (voces y dos cartas) y 6 (texto y tabla) no
entran: son de Textos argumentativos y dialécticos y de Textos discontinuos. Ningún texto de la investigación se copió.

## 0. Diagnóstico de la teoría anterior (v0.2.0) contra el contrato

- Dos ideas, sin ejemplos resueltos, sin misión, sin «En el mundo», con la pieza vieja `rv-texto` (frases sueltas, sin
  soporte ni emisor: falla el punto 1 del contrato para verbal).
- La idea 1 («Dice, deduce, contradice o no sabe») repetía la idea 1 de Inferencias, rehecha en la etapa 14 («Dicho,
  inferido, posible o contradicho»). Sellos en verde y carmín, fuera de la paleta de lectura.
- La predicción de la idea 1 (cuantificadores) usaba algo que la unidad no enseñaba en ninguna idea.
- Sin práctica propia: solo `lectura-verbal` (banco viejo).

## 1. Las ideas en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `cuatro-casillas` (conserva id) | Compatible, incompatible o sin decidir | Una afirmación es compatible con un texto si el texto la respalda (la dice, con esas u otras palabras, o la obliga), incompatible si choca con él, y si el texto no habla de eso, no la decide. |
| 2 | `choque-implicito` (nueva) | Chocar sin decirlo | Una afirmación puede chocar con un texto sin negar ninguna oración: choca con lo que varias obligan juntas, en cadena. |
| 3 | `alcance` (nueva) | Todos, algunos, ninguno | Al comparar se conserva el alcance: «todos» respalda «al menos uno», pero no al revés; «no todos» solo niega «todos». |
| 4 | `idea-principal` (conserva id) | Chocar con la idea principal | Es incompatible con la idea principal lo que niega lo que el texto entero sostiene; chocar con un detalle o repetir lo que el texto admite no alcanza. |

Cubre los tres temas de la ficha (compatibilidad e incompatibilidad explícita e implícita; incompatibilidad con la idea
principal). Pide Inferencias (y, por ella, Tema e idea principal). No adelanta Extrapolación (no cambia condiciones del
texto) ni Textos argumentativos (no usa «tesis» ni «argumento»: dice «lo que el texto sostiene» y «razones»).

## 2. La primera pantalla de cada idea («Lee»)

El texto en su soporte (`rv-soporte`), con quién lo escribe y para quién: 1) aviso de la biblioteca municipal en su
mural; 2) informe de la feria de ciencias en el mural del colegio; 3) folleto de talleres de la casa de la cultura;
4) nota de los alumnos de 5.º B en el periódico mural, sobre el biohuerto.

## 3. La misión de «Juega» (una sola combinación la cumple; el código la comprueba)

1. Cuatro afirmaciones contra el aviso: «Busca la que repite casi todas las palabras del aviso y, aun así, choca con él».
2. Tres afirmaciones y tres pares de oraciones: «Busca las dos oraciones que, juntas, chocan con la afirmación A».
3. El folleto cambia de alcance (todos, al menos uno, ninguno) y la afirmación también; la casilla la calcula el código
   recorriendo los casos posibles (regla 1): «Con “Ningún taller…”, busca la afirmación compatible que no dice “ningún”».
4. Cuatro afirmaciones contra la nota del biohuerto: «Busca la que choca con lo que el texto entero sostiene».

## 4. La predicción de cada idea (sin Datos; algo que el juego no mostró)

1. El juego solo trae afirmaciones que el aviso respalda o con las que choca. Predice: una afirmación sobre algo que el
   aviso no menciona (el refrigerio): no es compatible ni incompatible.
2. El juego junta dos oraciones seguidas. Predice: tres eslabones separados por una oración que no viene al caso.
3. El juego no usa «no todos». Predice: «No todos los talleres de agosto piden materiales» respalda «al menos uno no».
4. El juego trae la idea principal escrita en su última oración. Predice: un texto que no la escribe en ninguna y que
   admite algo en contra («es cierto que pedalear cansa…»).

## 5. Qué es «dato» en esta unidad y qué no se da

Las definiciones de trabajo (compatible, incompatible, no decidida; qué asegura cada palabra de alcance; idea principal
y detalle). Nunca la respuesta ni la oración que decide. En la idea 3, «No todos: niega “todos”, nada más»: la
definición, no el paso hecho.

## 6. Colores y símbolos

Paleta de lectura de todo verbal: evidencia o respaldo en turquesa (i), lo que choca o engaña en naranja (o), la
respuesta en violeta (f). Sin verde ni carmín. Sin letras de fórmula (`letras: {}`); las oraciones van numeradas.

## 7. Ejemplos resueltos (15 por idea)

Nivel 1: un texto y una afirmación («¿compatible, incompatible o el texto no la decide?»; en la idea 4, «¿es
incompatible con la idea principal?»). Nivel 2: tres alternativas. Nivel 3: hoja de simulacro con cinco, con la
pregunta de San Marcos («¿Qué afirmación es incompatible con el texto?», la más frecuente: 47 preguntas contra 27 de
compatibilidad en 2019-I a 2027-I, `docs/clasificacion-unmsm-admision.md`). Textos propios, de Puno y alrededores.

## 8. Práctica, códigos y datos del mundo

- Plantilla nueva `plantillas/compatibilidad/` (formato predicciones), dos tipos por idea, textos que no están en la
  teoría, juez aparte en su prueba y papel con Datos. `lectura-verbal` queda en «Más mesas del tema» (`rehacer`).
- Códigos (todos ya en `codigos.json`; ninguno nuevo): RV1, RV5, RV7, RV8, RV9, RV10, RV11, RV34, RV36, RV53, RVR2, RVR3.
- En el mundo: 1) San Marcos pregunta más por lo incompatible que por lo compatible (clasificación del repo); 2) en
  Venus, una vuelta sobre sí mismo dura más que una vuelta al Sol (NASA, Venus Fact Sheet); 3) no todos los pingüinos
  viven en el hielo: el de Humboldt anida en la costa del Perú y de Chile (SERFOR; ficha del MMA de Chile); 4) Darwin
  dedicó el capítulo VI de «El origen de las especies» a las dificultades de su propia teoría (Darwin Online, 1859).
- Historia: Aristóteles, «Sobre la interpretación» (qué frase niega a otra), con la Stanford Encyclopedia como fuente.
- Fugas medidas con un script, por idea, en palabras y en letras (la más larga, la más corta, la que más y la que
  menos repite el texto, la que trae negación, la que trae un absoluto, la última).

## 9. Lo que se evita desde el principio (lecciones de verbal)

- Ninguna regla de forma entre el azar − 10 y el azar + 10 queda fuera; hay correctas con «no» y sin «no», con
  «todos» y sin «todos», para que la negación y los absolutos no delaten.
- El glosario no trae la respuesta de ninguna predicción (refrigerio, Colibrí, «no todos», la bicicleta).
- Una sola respuesta: juez aparte en la prueba de la unidad, escrito leyendo cada texto.

## 10. Decisiones tomadas (decidido por la sesión; Gerson revisa después)

1. **«Compatible» en el sentido del examen.** Elegida: compatible = lo que el texto respalda (lo dice o lo obliga);
   lo que el texto no menciona queda «sin decidir» (ni compatible ni incompatible). Motivo: así clasifican las claves de
   San Marcos y el código RV36. Descartada: el sentido lógico amplio («puede ser cierto a la vez»), que es el que usa el
   glosario de Eliminación de oraciones para dos ideas; aquí el término va con `local: true` y la regla lo dice.
2. **Cuatro ideas; fuera voces y tablas.** Elegida: explícita, implícita, alcance e idea principal. Descartadas las
   ideas 5 y 6 de la investigación (dos cartas; texto con tabla), que pertenecen a unidades posteriores de la rama.
3. **La idea 3 se queda en cantidad y frecuencia** (todos, algunos, no todos, ninguno; siempre, a veces, nunca).
   Descartado: «puede/debe» y «solo si» (los cubren Inferencias, idea 2, y Extrapolación).
4. **«Algunos» = «al menos uno».** Se enseña que no dice si son todos. No hay ejercicios que dependan de leer «algunos»
   como «no todos» (discutible), ni de «no todos» como «algunos sí».
5. **Sin ítems para la prueba del curso.** `catalogo/pruebas/razonamiento-verbal.json` no existe: verbal no tiene
   prueba de curso (igual que en la etapa 14). Los ids `cmp-01` y `cmp-02` quedan reservados y sin usar; crear el banco
   cambia el alcance y lo decide la sesión.
6. **«Detalle» en la idea 4** es un dato periférico (fecha, lugar, cifra). Una afirmación que niega una razón no se usa
   como trampa de «choca con un detalle», porque se puede defender que también debilita la idea principal.
7. **Códigos reutilizados:** RV5 (se juzga por las palabras y no por el sentido) sirve para las dos caras: aceptar lo que
   copia con un dato cambiado y rechazar lo que dice lo mismo con otras palabras. RV34 para quien solo acepta lo escrito.
8. **Marcas de avance** `prediccionCMP` y `estudiadaCMP` (las dos ideas viejas conservan su id con otra Predice).
9. **Fugas de la práctica, en total y no por idea** (tercer tramo, 10 dic; decidido por la sesión, Gerson revisa
   después). Con tres textos por idea, cada texto pesa unos 33 puntos dentro de su idea, así que «azar ± 10» por idea no
   se puede cumplir en todas las reglas a la vez. La prueba del generador exige ± 10 en total (antes ± 15) y las
   medidas por idea quedan anotadas en `rutinas/auditoria/razonamiento-verbal.compatibilidad.md`. La salida es subir a
   cuatro o cinco textos por idea si Gerson quiere el ± 10 también por idea. Descartado: forzar el largo de cada
   afirmación hasta cuadrar cada idea, porque deja frases artificiales.
