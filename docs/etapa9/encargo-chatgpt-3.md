# Encargo 3 para ChatGPT (30 nov 2026)

## Qué cambió desde el encargo 2

Tu auditoría de los 319 «En el mundo» y las 60 aperturas ya está en el repo, y Claude la está aplicando curso por curso.
Lo más útil que encontraste no fueron las cifras. Fueron las **explicaciones científicas falsas**: el óxido de zinc
explicado con un ion aislado en vez de bandas, la batería del celular como si fuera de litio metálico, una regla de
hidruros que no se cumple. Ese tipo de error también puede estar en la teoría misma, y ese es el bloque A.

## Cómo entregar

- **No toques el contenido de la app** (`contenido/`, `nucleo/`, `app/`). Solo escribes informes.
- Sube a la rama **`investigacion/encargo-3`**, carpeta `docs/investigacion/encargo-3/`. Haz un archivo por bloque y
  curso: `A-quimica.md`, `A-fisica.md`, `B-errores-<curso>.md` y `C-examenes.md`. Sube cada archivo en un commit propio
  apenas lo termines.
- Usa el mismo formato de ficha y de gravedad del encargo 2 (grave, media o leve), con la tabla de CORREGIR al inicio.

## Cómo leer la teoría

Cada unidad está en `contenido/teoria/<curso>/<unidad>.js`. Si puedes correr Node,
`node herramientas/mapa-unidad.js <curso>.<unidad>` da el mapa de la unidad. Para ver lo que lee el alumno en una idea:
`node herramientas/mapa-unidad.js <curso>.<unidad> <idea> --texto`.

Cada idea tiene estos momentos:
- **lee:** tarjetas de texto;
- **juega:** la escena;
- **predice:** una pregunta antes de la regla;
- **mira:** lo que pasó;
- **regla:** la regla con su ecuación;
- **mundo:** ya auditado, sáltalo;
- **resuelve:** ejemplos resueltos paso a paso;
- **ahora-tu:** ejercicios.

## Bloque A: auditoría conceptual de la teoría de química y física (prioridad alta)

Revisa idea por idea, en todas las unidades de `contenido/teoria/quimica/` y `contenido/teoria/fisica/`, los momentos
**lee, predice, mira, regla y resuelve**. No mires las cifras sueltas. Mira si la **explicación** es correcta:

1. **La regla.** ¿Es cierta tal como está escrita? ¿Su condición de validez («vale si…») está completa? Por ejemplo,
   una ley de los gases sin decir que la cantidad de gas no cambia, o una fórmula de caída libre sin decir que se
   desprecia el aire.
2. **Simplificación o error.** Separa la simplificación aceptable en 5.º de secundaria y en el examen de admisión
   peruano del error que el alumno tendrá que desaprender en la universidad. Un modelo de Bohr presentado como modelo
   es aceptable. Decir que los electrones «giran en órbitas» como un hecho no lo es.
3. **La Predice.** Su respuesta correcta, ¿es de verdad la correcta? ¿Alguna opción «incorrecta» es en realidad
   correcta en algún caso razonable?
4. **Los ejemplos resueltos.** ¿Cada paso es correcto? Revisa unidades, cifras significativas y signos. Rehaz las
   cuentas.
5. **Notación y nombres.** ¿Siguen a la IUPAC y al SI? ¿Los nombres de compuestos y las unidades son los que usa el
   Perú? Ten en cuenta que San Marcos y la UNI todavía preguntan con nomenclatura tradicional.
6. **Seguridad.** Marca cualquier experimento o situación que invite a algo peligroso.

En cada ficha pon la idea, el momento (lee, regla, etc.) y lo correcto, con una fuente: un libro universitario
(Chang, Atkins, Petrucci, Serway, Halliday, Young y Freedman), la IUPAC o el BIPM. Las confirmadas van en una línea por
idea («Idea n: sin observaciones»).

## Bloque B: errores reales de alumnos, unidad por unidad

En la app, las alternativas incorrectas deben salir de **errores reales** de alumnos, no inventados. Para cada unidad de
los ocho cursos, y sobre todo química, física, álgebra y trigonometría, junta los errores y las ideas previas
documentados en la investigación educativa. Por cada uno:

- el error, en una oración, con un ejemplo concreto (lo que el alumno escribe o responde);
- la fuente: artículo, tesis o evaluación, con autor, año y enlace;
- la población estudiada (país, grado o edad) y, si hay, el porcentaje de alumnos que lo cometen;
- la unidad de la app a la que corresponde.

Prioriza fuentes del Perú y de América Latina: ECE y ENLA del Minedu, tesis de la PUCP, UNSA, UNMSM, UNA Puno y UNSAAC,
y revistas como Relime, Educación Matemática, Enseñanza de las Ciencias o Revista Eureka. Después, las revisiones
internacionales clásicas de *misconceptions*, por ejemplo Driver, Kind o la lista de Hestenes para física.

Para encontrar las unidades, lista `catalogo/` o `contenido/teoria/<curso>/`. Haz un archivo por curso, empezando por
química y física.

## Bloque C: exámenes oficiales de admisión disponibles

La regla 5 del proyecto permite usar las preguntas de los **exámenes oficiales de admisión de universidades
públicas**, citando universidad y periodo. Antes de usarlas hay que saber cuáles existen. Haz un inventario de:

- UNA Puno, UNSA, UNSAAC, UNMSM y UNI, desde 2018;
- por cada examen: universidad, periodo, área o modalidad, si es la prueba completa o solo un solucionario, la URL
  **oficial** de descarga (de la universidad, de su CEPRE o de su oficina de admisión) y si el PDF trae texto o es una
  imagen escaneada.

No descargues ni copies las preguntas en el repo. Solo el inventario con los enlaces. Si un examen solo aparece en
sitios de academias y no en una fuente oficial, anótalo aparte como no oficial.

## Criterios de un buen reemplazo (si propones uno)

- Es real y verificable, con fuente primaria.
- Lo explica la regla de esa idea, y no es un problema de libro con contexto.
- No trata de accidentes con muertos, guerras, alcohol, drogas ni religión.
- No pertenece a otro curso.
- Si se puede, es cercano a un alumno peruano.
