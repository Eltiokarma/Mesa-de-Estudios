# Encargo 4 para ChatGPT (1 dic 2026)

Este encargo es para una conversación nueva, así que empieza por el contexto. Léelo entero antes de empezar.

## 1. Qué es Mesa de Estudios

Mesa de Estudios es una app web (PWA) para alumnos de 5.º de secundaria y postulantes a universidades públicas del
Perú: UNI, San Marcos, UNA Puno, UNSA y UNSAAC. El público principal es de Juliaca y el altiplano. La hace Gerson, con
Claude como programador, y la meta inmediata es un colegio piloto.

- **Cursos:** química, física, aritmética, álgebra, geometría, trigonometría, razonamiento matemático y razonamiento
  verbal.
- **Repositorio:** https://github.com/Eltiokarma/Mesa-de-Estudios (rama `main`).
- **Documentos que mandan:** `CLAUDE.md`, en la raíz, resume las reglas. El documento base es `docs/fundacional.md`.
  No hace falta leerlo entero; basta la sección de principios.

### Cómo está hecha una unidad de teoría

Cada unidad está en `contenido/teoria/<curso>/<unidad>.js` y tiene varias **ideas**. Cada idea tiene estos momentos, en
este orden:

| Momento | Qué es |
|---|---|
| `lee` | 1 a 3 tarjetas de texto corto |
| `juega` | una escena interactiva |
| `predice` | una pregunta antes de ver la regla, con alternativas; las incorrectas llevan `error: '<código>'` y su `siFuera` (lo que se le dice al alumno si la elige) |
| `mira` | pasos que muestran lo que pasó |
| `regla` | la regla: `texto`, `ecuacion` y `condicion` (cuándo vale) |
| `mundo` | un hecho real que la regla explica; ya auditado, no lo revises |
| `resuelve` | ejemplos resueltos paso a paso, a veces generados por código con «semillas» |
| `ahoraTu` | ejercicios |

Además, cada idea trae términos de **glosario** (`termino` y `def`). Los glosarios de cada curso, ya reunidos, están en
`app/datos/glosario/<curso>.json`, con el campo `entradas`.

### Cómo leer la teoría sin perderte

Los archivos de teoría son largos (hasta 340 KB). Si puedes correr Node:

- `node herramientas/mapa-unidad.js <curso>.<unidad>` da el mapa: ideas, momentos y líneas.
- `node herramientas/mapa-unidad.js <curso>.<unidad> <idea> --texto` da lo que lee el alumno en una idea.
- `--ejemplo <n>` da un ejemplo resuelto.

Si no puedes correr Node, busca en el archivo `lee:`, `predice:`, `regla:` y `resuelve:` dentro de cada idea.

### Reglas del proyecto que debes respetar

1. **La ciencia vive en el código, no en el texto inventado.** Lo que el texto afirma tiene que ser cierto. Puede
   simplificar para 5.º de secundaria, pero no puede enseñar algo falso que el alumno tenga que desaprender.
2. **Contenido propio.** No se copian problemas, soluciones ni textos de academias, solucionarios o libros. La única
   excepción son las preguntas de exámenes **oficiales** de universidades públicas, que se pueden usar citando
   universidad y periodo.
3. **Las alternativas incorrectas salen de errores reales de alumnos**, no inventados. Cada error tiene un código y un
   respaldo: `documentado`, `parcial` o `hipotesis`.
4. **Temas que se evitan como ejemplo:** accidentes con muertos, guerras, alcohol, drogas y religión.
5. **Nivel:** 5.º de secundaria y examen de admisión peruano. La notación es la que usan los exámenes del Perú: coma
   decimal y nomenclatura que todavía preguntan San Marcos y la UNI.

### Lo que ya hiciste (para que no lo repitas)

Ya entregaste estos trabajos, que están en el repositorio:

- `docs/investigacion/verificacion-mundo/` y `verificacion-mundo-2/`: auditoría de fuentes de los 319 «En el mundo» y
  las 60 aperturas.
- `docs/investigacion/encargo-3/A-quimica.md` y `A-fisica.md`: auditoría conceptual de la teoría de química y física.
  Encontró 98 errores de ciencia, ya corregidos. Úsala como modelo de formato y de criterio.
- `docs/investigacion/encargo-3/B-errores-*.md`: errores documentados de alumnos por curso.
- `docs/investigacion/encargo-3/C-examenes.md`: inventario de exámenes oficiales. Solo encontró 6 compendios
  verificados, todos de la UNI.

## 2. Cómo entregar

- **No modifiques nada de la app** (`contenido/`, `nucleo/`, `app/`, `plantillas/`, `catalogo/`). Solo escribes
  informes. Claude aplica los cambios con las pruebas del repo.
- Trabaja en la rama **`investigacion/encargo-4`**, creada desde `main`, en la carpeta `docs/investigacion/encargo-4/`.
- Haz **un archivo por bloque y por curso**. Sube cada archivo en un commit propio apenas lo termines, para que Claude
  pueda aplicarlo mientras sigues.
- Pon la fecha de consulta y el commit de `main` que auditaste al inicio de cada archivo.
- Al inicio de cada archivo va una **tabla de CORREGIR** ordenada por gravedad:
  - **grave:** enseña algo falso, la respuesta marcada como correcta no lo es, o hay dos respuestas correctas;
  - **media:** falta una condición que cambia lo que el alumno entiende, o hay una ambigüedad real;
  - **leve:** notación, redondeo o precisión menor.
- Después, una ficha por hallazgo, con este formato:

```
### <ID> · <curso>.<unidad> · idea <id o número> · <momento>
- Lo que dice el texto: «…» (cita corta, exacta)
- Veredicto: CORREGIR (grave / media / leve)
- Lo correcto: …  (en la forma más simple que sea cierta para 5.º; si hace falta, con su límite)
- Fuente: libro, norma u organismo, con autor, edición o año, página o sección, y enlace si hay.
- Nota: (opcional) por qué importa, contraejemplo, cuenta rehecha.
```

- Las ideas sin hallazgos van en una sola línea por unidad: «Unidad X: ideas 1 a 6 sin observaciones».
- Si no estás seguro de un hallazgo, no lo marques CORREGIR: ponlo en una sección «Dudas» al final, con tu razón.
- Rehaz tú mismo cada cuenta de los ejemplos. Si un ejemplo se genera con semillas, revisa al menos las semillas 0, 1
  y 2.

## 3. Bloque A: auditoría conceptual de la teoría de matemáticas y razonamiento (prioridad 1)

Es el mismo trabajo que hiciste para química y física, ahora para los otros seis cursos, que suman 113 unidades. Haz un
archivo por curso, en este orden:

1. `A-algebra.md` (20 unidades)
2. `A-aritmetica.md` (19)
3. `A-trigonometria.md` (19)
4. `A-geometria.md` (18)
5. `A-razonamiento-matematico.md` (19)
6. `A-razonamiento-verbal.md` (18)

Revisa, en cada idea, los momentos **lee, predice, mira, regla y resuelve**, y los ejercicios de **ahoraTu** si traen
la respuesta escrita. Qué buscar:

**En álgebra, aritmética, trigonometría y geometría**
- **Reglas sin su condición.** Ejemplos: √(a²) = a sin decir que vale para a ≥ 0 (en general es |a|); dividir entre
  una expresión que puede valer cero; elevar al cuadrado una ecuación sin comprobar las soluciones; log(a·b) sin decir
  que a y b son positivos; (aᵐ)ⁿ con base negativa y exponente fraccionario; las leyes de exponentes con 0⁰; el
  dominio de una función; un teorema de geometría que pide un triángulo rectángulo, isósceles o una figura convexa.
- **Definiciones falsas o incompletas.** Por ejemplo: «trapecio» (¿un solo par de lados paralelos o al menos uno?),
  «número primo» (¿se excluye el 1?), «divisor» (¿incluye los negativos?), «polígono regular», «función inyectiva».
  Cuando el Perú usa una convención distinta de la internacional, dilo y recomienda cuál usar, citando un texto del
  Minedu o del examen.
- **Ángulos y unidades.** Grados, minutos y segundos; radianes; signos de las razones por cuadrante; valores exactos de
  30°, 37°, 45°, 53° y 60°, sin olvidar que 37° y 53° son aproximaciones del triángulo 3-4-5.
- **Predice.** ¿La respuesta marcada como correcta lo es? ¿Hay otra opción que también podría ser correcta? ¿El
  enunciado deja algo ambiguo?
- **Ejemplos resueltos.** Rehaz cada cuenta. Revisa signos, redondeos, unidades y que el último paso responda lo que se
  pregunta.

**En razonamiento matemático**
- Que cada pregunta tenga **una sola** respuesta defendible: en sucesiones, que el patrón no sea el único posible sin
  decirlo; en ordenamiento, que los datos alcancen; en verdades y mentiras, que no haya dos soluciones.
- Que los enunciados no dependan de una convención no dicha, como si «entre» incluye los extremos o si «más de»
  significa mayor o igual.
- Que las «certezas» y los «máximos y mínimos» estén bien contados.

**En razonamiento verbal**
- Que la respuesta correcta sea **defendible con el texto** y que ninguna incorrecta también lo sea.
- Definiciones de términos de lingüística o de lectura (tema, idea principal, conectores, sinónimo, antónimo,
  hiperónimo, campo semántico, cohesión) que coincidan con el uso del examen peruano. Si la RAE o la gramática
  académica difiere, dilo.
- Ortografía y gramática de los propios textos, según la RAE y el DPD.
- Si un texto parece copiado de un autor o de un libro, márcalo como grave, porque rompe la regla 2.

## 4. Bloque B: auditoría del glosario (prioridad 2)

Hay 2207 términos en `app/datos/glosario/<curso>.json`:

| Curso | Términos |
|---|---:|
| química | 385 |
| física | 340 |
| aritmética | 288 |
| geometría | 274 |
| trigonometría | 247 |
| razonamiento matemático | 245 |
| álgebra | 241 |
| razonamiento verbal | 187 |

Cada entrada trae `termino`, `def` (la definición), `en` (la unidad donde se define) y `aparece`. Haz un archivo
`B-glosario-<curso>.md` por curso, empezando por química y física.

Por cada término, revisa:

1. **Que la definición sea correcta**, sin errores de ciencia ni de matemática.
2. **Que no sea circular**, es decir, que no use la misma palabra que define ni otra que se define con esta.
3. **Que la entienda un alumno de 5.º** sin otra ayuda.
4. **Que tenga un solo sentido.** Si el término tiene otro significado común que puede confundir (por ejemplo, «fuerza»,
   «trabajo», «potencia», «función», «elemento»), dilo.
5. **Que no choque con otra entrada** del mismo curso o de otro curso. Por ejemplo, «potencia» en física y en
   aritmética. Las dos están bien si cada una dice su campo.

Usa el formato de ficha. Los términos sin observaciones no se listan: basta una línea al final con cuántos revisaste.

## 5. Bloque C: errores documentados que todavía no tienen código (prioridad 3)

Al aplicar tu bloque B anterior, Claude encontró unos 45 errores documentados que ninguna alternativa de la app usa
todavía. Están en `docs/investigacion/*-ideas-erroneas.md` y en `docs/investigacion/codigos-rm-procesos.md`, en las
secciones «Actualización 1 dic 2026», bajo «sin código todavía» o «sin código». Búscalos con esas palabras.

Haz un archivo `C-errores-nuevos.md` con una ficha por error, lista para que Claude cree el código:

```
### <código propuesto, siguiendo el estilo del catálogo: p. ej. GQ-CRECEN, AL-SUC-MAS1>
- Unidad e idea de la app donde entra: <curso>.<unidad>, idea <id>
- El error en una oración: …
- Cómo se ve como alternativa: el enunciado de una pregunta propia (no copiada) y la opción incorrecta que lo representa.
- siFuera (máx. 40 palabras): empieza por lo que el alumno pensó bien y dice dónde se equivocó.
- Fuente: autor, año, país, población, y porcentaje si lo hay (con su denominador).
- Respaldo que le corresponde: documentado / parcial / hipotesis, y por qué.
```

Además, busca **datos peruanos de 5.º de secundaria o de postulantes** para cualquier error de la app. Fuentes
posibles: las ECE de 4.º de secundaria, PISA Perú con sus ítems liberados y su análisis del Minedu, y tesis de la
UNA Puno, UNSA, UNSAAC, PUCP o UNMSM. Si los encuentras, haz un archivo `C-datos-peruanos.md`, con la misma estructura
que tus informes B.

## 6. Bloque D: exámenes oficiales (prioridad 4)

### D1. Segunda búsqueda dirigida

Tu inventario anterior (`docs/investigacion/encargo-3/C-examenes.md`) encontró poco fuera de la UNI. Busca otra vez,
de forma dirigida, en estos sitios:

- Los portales de admisión y de CEPRE de la **UNA Puno** (Dirección de Admisión, CEPREUNA), la **UNSA** (Dirección
  Universitaria de Admisión, CEPRUNSA), la **UNSAAC** (Dirección de Admisión, CEPRU) y **San Marcos** (Oficina Central
  de Admisión, CEPREUNMSM).
- Los portales de transparencia de esas universidades.
- Los repositorios institucionales (DSpace), por si publicaron exámenes o solucionarios oficiales.
- Las redes oficiales de las oficinas de admisión, que a veces cuelgan el PDF.

Mantén la separación de antes: **oficial**, cuando lo publica la universidad o su CEPRE, frente a **no oficial**,
cuando es de una academia, aunque lleve las siglas. Archivo: `D-examenes-2.md`.

### D2. Mapa de las preguntas UNI

Para los seis compendios oficiales de la UNI que ya verificaste (2018-1 a 2021-1), haz una tabla que **no copie
ningún enunciado**:

| Compendio | Prueba | N.º de pregunta | Curso | Unidad de la app (`<curso>.<unidad>`) | Idea, si se puede | Tema en 5 palabras | Dificultad estimada (baja, media o alta) |
|---|---|---|---|---|---|---|---|

Con esto Claude podrá enlazar cada unidad con preguntas oficiales reales, citando universidad y periodo. La lista de
unidades de cada curso está en `catalogo/cursos/<curso>.json`. Archivo: `D-mapa-uni.md`.

## 7. Orden y tamaño

Si tienes que elegir, el orden de prioridad es A, luego B, luego C y luego D. Dentro de A, empieza por álgebra y
aritmética, que son las que más pesan en el examen. Sube cada archivo apenas esté listo. Es mejor un curso completo y
bien revisado que seis a medias.

Al terminar todo, deja un archivo `00-resumen.md` con:

- lo que entregaste;
- el número de hallazgos por gravedad y por curso;
- los vacíos que quedaron;
- lo que no pudiste abrir.
