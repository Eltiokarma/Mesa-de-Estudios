# Propuesta: «Plan de redacción» (`razonamiento-verbal.plan-de-redaccion`)

1 dic 2026 · Etapa 10 del plan de calidad · Tercera unidad de la rama «Oraciones y orden», después de Conectores y de
Cohesión y coherencia (`calidad: 2`, etapas 8 y 9). Encargo: `docs/metodo/unidad/etapa-delegada.md` (criterio delegado:
nada espera el visto bueno de Gerson; la sección 10 dice qué se decidió y qué se descartó). Formato y profundidad:
`docs/etapa9/propuesta-verbal.md`. Modelo de unidad terminada: `cohesion-y-coherencia.js`, con su prueba propia y su
práctica (`plantillas/cohesion-coherencia/`).

Leído: CLAUDE.md, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`), las decisiones de las etapas 2 a 9, `docs/teoria.md` (4e a 4k y §5), la
teoría actual de la unidad (v0.2.0, entera), su ficha del catálogo, el temario (§6 de verbal), el informe de códigos
del curso (RV28, RV29, RV37, RV38 y las tablas RVC y RVK), la ficha BV06 del encargo 3
(`docs/investigacion/encargo-3/B-errores-razonamiento-verbal.md`), las preguntas de San Marcos, el glosario del curso,
la investigación breve de ChatGPT de esta unidad (`docs/investigacion/etapa10/breve/razonamiento-verbal.plan-de-redaccion.md`;
la larga no ha llegado) y Cohesión y coherencia (mapa, idea 1 y la 5 en código, glosario, laboratorio, prueba propia y
propuesta), para no repetirla.

**Lo que pregunta la admisión, en corto.**
- **San Marcos: ninguna pregunta propia.** En `admision-unmsm.csv` no hay ninguna fila de esta unidad.
- **UNI.** La investigación ubica tres preguntas de ordenar enunciados en el solucionario 2021-1 (13, 17 y 24). No están
  en `fuentes/examenes/` (vacío), así que el formato (un título, cinco oraciones numeradas y cinco órdenes A–E) va
  **como hipótesis**, igual que en Conectores y Cohesión. La ficha del catálogo pone la unidad en la semana 7 de la UNI.
- **Errores con respaldo:** RV28 (la referencia retoma lo que no debe; ficha BV06, Allison 1989, parcial). RV29 y RV37
  siguen en hipótesis; el encargo 3 dice que la generalidad causó pocos errores y que no hay estudio del «orden por
  cronología». Lo demás va como hipótesis con códigos propios RVP1 a RVP8 (sección 8).

Lo que tomo de la investigación: que el orden no sale de una plantilla universal («de lo general a lo particular» es una
posibilidad, no una ley), las precedencias justificadas («esto tiene que ir antes de aquello»), que una pareja bien
puesta no garantiza la secuencia entera (su idea 3) y sus tres errores O-GEN, O-MAR y O-LOC, que pasan a RVP8, RVP3 y
RV37/RV29 según el caso. Lo que descarto y por qué: su idea 1 del propósito (un aviso urgente que empieza por la acción)
como idea propia, porque en el examen siempre hay un orden con una clave y la unidad no tiene cómo comprobar «el plan
que mejor cumple un propósito»; la inserción de enunciados (ya es la idea 5 de Cohesión); la ambigüedad aceptada («si
dos órdenes cumplen, aceptar ambos»), porque choca con «una sola respuesta»; la ficha del BCRP como dato del mundo (no
explica ninguna regla de la unidad).

---

## 0. Diagnóstico de la teoría actual (v0.2.0) contra el contrato

1. **Faltan los campos del contrato:** sin `calidad`, sin Ejemplos, sin `lee`, `mision`, `leyenda`, `aprendizaje`,
   `actividad`, `pregunta`, `resuelve` ni `mundo`; el glosario trae un ejemplo por término y ningún `simple`; ningún
   ejercicio trae `datos`.
2. **Punto 1:** la primera pantalla es la tarjeta «Texto» de `rv-texto`, sin soporte: no se sabe quién escribe ni para
   quién.
3. **Punto 2:** los juegos no tienen misión; las ideas 2 y 3 eligen entre «Plan A, B o C», que no dicen nada.
4. **Punto 5, colores:** verde para el tema y rojo carmín para el enlace roto. Verde y naranja chocan en protanopía, el
   carmín es de ángulos y no es la paleta de lectura del curso (turquesa, naranja, violeta).
5. **Predicciones:** la de la idea 1 (reciclaje) la responde el juego (el juego mostraba que «por eso» no abre); la de
   la idea 2 es un huaico con familias que pierden sus casas; la de la idea 3 no pide el orden anunciado.
6. **Falta:** el cierre (dónde va lo que recoge el texto y dónde un «por eso» que retoma solo la oración anterior) y la
   forma del examen (descartar órdenes y leer entero el que queda).
7. **«Ahora tú»** siempre pide el orden entero con tres distractores armados igual; ninguno llega al formato de cinco
   alternativas.
8. **Historia:** la fuente es el diccionario del CVC con el título «Matriz de teoría…» (la misma falla que corrigieron
   las cinco unidades anteriores).
9. **Práctica:** solo `lectura-verbal`, sin ejercicios por idea.

Se queda: los tres `id` de idea (guardan el avance), el «por eso» que no puede abrir, el chuño, la quena y la zampoña,
y la mesa de ordenar arrastrando cada oración por su número.

---

## 1. Las ideas en orden

Cinco. Los tres `id` de hoy se quedan (con otro juego y otra Predice); dos son nuevas.

| # | id | Título (≤ 6) | `aprendizaje` (≤ 25 palabras) | Por qué va ahí |
| --- | --- | --- | --- | --- |
| 1 | `abre-y-retoma` | **Qué abre y qué retoma** | Abre la oración que no retoma nada; cada oración que retoma algo va después de lo que retoma. | La precedencia básica: la usan todas las demás. |
| 2 | `tiempo-y-causa` | **El tiempo y la causa ordenan** | En una serie de pasos o hechos, lo que pasa primero va antes; sin marcadores, la causa va antes que su efecto. | El orden de lo que pasa. |
| 3 | `analizar-comparar` | **Analizar y comparar** | Al analizar, el todo va antes y las partes siguen el orden anunciado; al comparar, primero se presentan las dos cosas. | El orden de lo que se describe. |
| 4 | `cierre` (nueva) | **Lo que cierra el texto** | Cierra la oración que recoge lo dicho; un «por eso» va pegado a su causa, aunque quede en medio. | El final, con lo de las ideas 1 a 3. |
| 5 | `descartar-ordenes` (nueva) | **Descartar órdenes en el examen** | Se descarta por la que abre y por un par seguro, y el orden que queda se lee entero: un buen comienzo no basta. | La forma del examen: todo lo anterior en una decisión. |

`pregunta` (Resumen): 1. «¿Qué oración puede abrir un texto y cuáles no?» · 2. «¿Cómo se ordena una serie de pasos o de
hechos?» · 3. «¿Qué va primero cuando se describen partes o se compara?» · 4. «¿Qué oración cierra un texto?» · 5. «¿Cómo
se elige el orden correcto entre cinco alternativas?».

`actividad` (≤ 16 palabras): 1. «Ordenar el folleto de la queñua arrastrando cada oración por su número.» · 2. «Ordenar la
receta del chuño de la abuela Celia, paso por paso.» · 3. «Ordenar el cartel de Música que compara la quena y la
zampoña.» · 4. «Ordenar el folleto del tarwi para que la última oración recoja lo dicho.» · 5. «Tachar en la hoja del
simulacro los órdenes que rompen algún enlace.»

**Límites con las unidades vecinas.**
- **Cohesión y coherencia** (antes, `requiere`) estrenó «referente», «anáfora», «elipsis», «sustitución», «tópico» e
  «inclusión»: aquí se usan sin volver a definirlas. Su idea 5 elige la oración que falta; aquí nunca falta una oración:
  se ordenan todas.
- **Conectores** estrenó «conector», «causa», «consecuencia», «alternativa» y «descartar»: se usan sin definirlas.
- **Eliminación de oraciones** (después) elimina por redundancia, impertinencia o incompatibilidad: aquí no se elimina
  nada (la prueba propia lo vigila).
- **Tema e idea principal**, **Resumen y síntesis**, **Inferencias** y **Tipología** (otra rama) estrenan «tema»,
  «síntesis», «resumen», «conclusión» y «secuencia». «Tema» se usa en su sentido de todos los días (de qué habla el
  texto); «síntesis», «conclusión» y «secuencia» no se usan (se dice «cierre», «lo que recoge», «orden»).

---

## 2. La primera pantalla de cada idea

| Idea | Soporte (pieza `rv-soporte`) | Quién lo escribe y para quién |
| --- | --- | --- |
| 1 | Folleto del vivero municipal de Juliaca, «La queñua», con sus cuatro oraciones desordenadas | el vivero, para los vecinos |
| 2 | Cuaderno de recetas de la abuela Celia, «Cómo se hace el chuño» | la abuela Celia, para sus nietos |
| 3 | Cartel del aula de Música, «Dos flautas andinas» | el profesor de Música, para 5.º |
| 4 | Folleto de una feria de alimentos de Puno, «El tarwi» | una cooperativa de productores, para los visitantes |
| 5 | Hoja de simulacro, pregunta 7, «El puente Q'eswachaka», con cinco órdenes A–E | (hoja de examen) |

Cada oración lleva su número y lo conserva aunque cambie de lugar (campo `num` de `rv-soporte`): el orden se escribe
con esos números, «2 – 4 – 1 – 3», como en el examen.

---

## 3. La misión de «Juega»

En las ideas 1 a 4 se ordenan cuatro oraciones arrastrando cada una por su número (gesto «Ordenar tarjetas» del
temario); el control «Orden n.º» (1 a 24) es la alternativa con − y + para el teclado y el lector de pantalla. El código
decide qué oración queda sin lo que necesita (regla 1): cada oración trae la lista de lo que tiene que ir antes, con la
palabra que retoma y lo que retoma. Una sola de las 24 órdenes no deja ninguna rota.

| Idea | Misión (≤ 16 palabras) |
| --- | --- |
| 1 | «Ordena el folleto para que ninguna oración quede sin lo que retoma.» |
| 2 | «Ordena la receta para que cada paso vaya después del que lo prepara.» |
| 3 | «Ordena el cartel: que «en cambio» y «ambas» lleguen cuando ya se conoce cada flauta.» |
| 4 | «Ordena el folleto para que cierre la oración que recoge lo dicho.» |
| 5 | «Tacha los cuatro órdenes que rompen algún enlace.» (toque sobre cada alternativa; 32 combinaciones, una cumple) |

Lectura en vivo: una oración con la relación («La 1 deja «Esas capas» antes de «muchas capas delgadas»», «Ninguna queda
sin lo que retoma»).

---

## 4. La predicción de cada idea

Siempre sobre algo que el juego no mostró. Sin Datos (como en Cohesión: las palabras se entienden y un dato daba la
relación).

| Idea | Lo que el juego no mostró | Pregunta (resumida) | Correcta |
| --- | --- | --- | --- |
| 1 | otras formas de retomar: «por eso», lo callado y una fecha antigua | mural del cuy: ¿con qué oración empieza? | la que presenta al cuy y dónde vive (no la fecha más antigua ni la que suena más general) |
| 2 | hechos sin marcadores de tiempo | el corte de luz en la tienda de doña Rosa: ¿en qué orden pasaron? | luz → refrigeradora → helados → venta |
| 3 | un todo que anuncia sus partes en un orden | la bicicleta y sus tres sistemas: ¿qué va justo después? | el cuadro, el primero anunciado |
| 4 | un «por eso» que no cierra | la papa seca: ¿dónde va «Por eso, se puede guardar…»? | justo después de su causa, en medio |
| 5 | dos órdenes que empiezan igual y bien | la quinua de la familia Huanca: ¿cuál es el orden? | el que sigue bien hasta el final |

---

## 5. Qué es «dato» en esta unidad y qué no se da

**Entra** (una línea por criterio; las mismas líneas en todo ejercicio de la idea, como pidió la auditoría de Cohesión):
qué es retomar y que lo retomado va antes; cómo se escribe un orden; los marcadores de tiempo y la causa; el todo, las
partes y el orden anunciado; qué es comparar; qué cierra y con qué enlaza un conector; los pasos para descartar. **No
entra:** cuál abre, qué retoma cada oración, el orden (el paso hecho) ni consejos.

---

## 6. Colores y símbolos

**Paleta de lectura** (papel fijo en todo verbal):

| Papel en esta unidad | Token | Trazo |
| --- | --- | --- |
| Lo que decide: la palabra que retoma y lo que retoma, la oración que ya tiene lo suyo | `i` turquesa | continuo |
| Lo que falla: la oración que queda sin lo que retoma, la alternativa que rompe un enlace | `o` naranja | a trazos |
| La respuesta: el orden que cumple, la oración que abre o que cierra | `f` violeta | punteado |
| Lo descartado | raya de tinta | — |

Sin verde ni carmín (prueba propia). Antes de responder, ninguna figura trae colores. `letras: {}`: la unidad no usa
letras de fórmula; las oraciones se numeran 1 a 5 (no I a V; ver decisión 4).

---

## 7. Ejemplos resueltos (15 por idea)

Figura: el texto en su soporte, sin marcas. Nivel 1: un paso (¿cuál abre?, ¿cuál va antes?, ¿cuál cierra?). Nivel 2:
ordenar cuatro oraciones. Nivel 3: hoja de simulacro con cinco oraciones y cinco órdenes A–E; en cada idea las correctas
son A, B, C, D y E una vez. La solución sale de la misma tabla que decide el orden: cada línea dice qué retoma qué
(turquesa) y qué rompe cada incorrecta (naranja, por su letra en negrita).

**Cómo se recalcula:** un script aparte (`<SCRATCH>/rev/revisa.js`) con una clave escrita leyendo cada texto (el orden
correcto de cada ejercicio), que no usa el código de la unidad: comprueba que la respuesta de la unidad es esa, que solo
una alternativa respeta los pares obligados que anoté a mano, que las letras se reparten y que ninguna correcta es la más
larga ni la más corta.

---

## 8. Práctica, códigos y datos del mundo

**Qué existe:** `lectura-verbal` (formato lectura, compartida). Pasa a «Más mesas del tema» con `rehacer` para esta
unidad (cambio mínimo en `plantillas/lectura-verbal/plantilla.json`).

**Qué falta:** generador propio `plantillas/plan-redaccion/` (formato «predicciones»), dos tipos por idea
(`TIPOS_POR_IDEA`): uno de cuatro oraciones y cuatro alternativas, y uno de examen con cinco. Banco de textos propios con
sus precedencias; el generador calcula el único orden que las cumple, arma los distractores con operaciones de error
(abrir con el cierre, adelantar la que retoma, dejar el orden de la hoja, romper el final…), comprueba que cada uno rompe
algo y lanza un error si el banco no cuadra. `casos.json` con un juez aparte; `papel.json` de 8 problemas con
`herramientas/papel-generador.js`.

**Códigos nuevos, como hipótesis** (informe del curso, sección «Plan de redacción (códigos RVP, etapa 10)»;
`herramientas/codigos-verbal.js` lee también las filas RVP, cambio mínimo en archivo compartido):

| Código | Error |
| --- | --- |
| RVP1 | Se pone un efecto antes de su causa, o un paso antes del que lo prepara |
| RVP2 | Se deja el orden en que vienen escritas las oraciones |
| RVP3 | Se da por bueno un orden porque empieza bien o tiene un par bien puesto, sin revisar el resto (O-LOC) |
| RVP4 | Las partes no siguen el orden en que se anunciaron |
| RVP5 | Se cree que todo «por eso» cierra el texto |
| RVP6 | Se cierra con un detalle o un dato nuevo, y no con la oración que recoge lo dicho |
| RVP7 | Se ordena por una sola palabra de orden («primero», «al final», «fin») sin leer qué retoma cada oración (O-MAR) |
| RVP8 | Se supone que siempre abre lo más general, aunque retome algo (O-GEN) |

Se usan junto con RV28, RV29, RV37, RV38 y RVK1. Dos incorrectas de una misma pregunta nunca comparten código.

**Datos del mundo:** pocos y de libro, sin cifras: la queñua crece en las alturas y tiene la corteza en capas; el chuño
se hiela, se pisa y se seca; el tarwi es amargo y se remoja; el Q'eswachaka se vuelve a tejer cada año. Avisos,
cuadernos y murales son ficción didáctica (Juliaca, Puno, Cabana).

**En el mundo** (`docs/teoria.md`, 4k; verificado con búsqueda web, ver sección 11):
1. La sigla va después de su nombre completo (RAE, DPD «sigla»; Ortografía 2010).
2. La lista de cirugía segura de la OMS sigue el orden del tiempo (OMS 2008; Haynes y otros, NEJM 2009).
3. En un artículo científico, la comparación va después de los resultados (Sollaci y Pereira, 2004).
4. Una sentencia se cierra con lo que se decide (Código Procesal Civil, art. 122).
5. Los reclamos de los libros antiguos unían cada página con la siguiente (UCM, *Quid est liber*).

**Prueba del curso:** verbal no tiene banco en `catalogo/pruebas/`: no se agregan ítems, igual que en las unidades
anteriores. **Prueba propia:** `contenido/teoria/razonamiento-verbal/plan-de-redaccion.test.js`.

---

## 9. Lo que se corrigió en Cohesión (y antes) y aquí se evita desde el principio

- **Datos que dejan descartar:** el recuadro es el mismo en todos los ejercicios de una idea.
- **La forma no delata:** las opciones de orden tienen el mismo largo; en las demás, la correcta no es la más larga ni la
  más corta ni la única que empieza distinto.
- **Ni «pista», ni «contexto», ni «conclusión», ni «síntesis», ni «secuencia» suelta, ni «eliminar»; ni Ilave.**
- **El turquesa es lo que decide**, y lo que el resuelto pinta en turquesa es lo que la figura marca.
- **El lugar de la correcta se reparte:** A–E una vez por idea en el nivel 3; en «Así se resuelve», cada letra cuatro
  veces en las 20 hojas.
- **Una sola respuesta:** el código comprueba que cada texto tiene un único orden que cumple sus precedencias.

---

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas: los tres `id` de hoy y dos nuevas (`cierre`, `descartar-ordenes`).** Motivo: el cierre y la forma del
   examen son lo que más se pregunta y la unidad no los tenía. Descartado: las tres ideas de la investigación tal cual
   (propósito, dependencias, revisión), porque la del propósito no se puede comprobar con una sola clave.
2. **Análisis y comparación siguen juntas (idea 3).** Descartado partirlas: las dos dicen «primero se presenta lo que
   después se describe o se compara», y seis ideas pasarían el tope del lector.
3. **Las ideas 1 a 4 se juegan arrastrando oraciones**, con el control «Orden n.º» (1 a 24) para el teclado; la idea 5,
   tocando alternativas para tacharlas. Descartado: los «Plan A, B, C» de la versión anterior (no se ordena nada) y un
   control por lugar (deja repetir oraciones).
4. **Números arábigos, no romanos.** Cada oración conserva su número; el orden se escribe «2 – 4 – 1 – 3». Motivo: la
   decisión de Cohesión (sin romanos) y que «I» o «V» sueltas se leen como letras en los Datos. Descartado: I–V como en
   los solucionarios (es la única diferencia con el formato que se supone de la UNI).
5. **Códigos nuevos RVP1 a RVP8, como hipótesis.** Descartado: usar solo RV28, RV29 y RV37 (dos incorrectas de una
   pregunta compartirían código).
6. **El formato UNI va como hipótesis**: un título, cinco oraciones numeradas y cinco órdenes A–E.
7. **`requiere` sigue siendo Cohesión y coherencia.** «Tema» se usa en su sentido de todos los días; no se pide Tema e
   idea principal (otra rama).
8. **Las mesas:** `abre-y-retoma` y `presentar-comparar` conservan su `id` con el juego nuevo; entran `tiempo-y-causa`,
   `cierre` y `descartar`; sale `ordena-tu` (el tope es de cinco mesas y su juego libre es ahora el de las ideas 1 a 4).
9. **El avance:** las tres ideas que conservan su `id` cambian de Predice y la unidad suma dos: entra en `REHECHAS_E6`
   (marcas `prediccionPL` y `estudiadaPL`, con su prueba).
10. **Práctica propia `plantillas/plan-redaccion/`**, y `lectura-verbal` a «Más mesas del tema» para esta unidad.

---

## 11. Fases 2 a 5 (1 dic): lo que cambió al escribir

La unidad quedó escrita entera (`contenido/teoria/razonamiento-verbal/plan-de-redaccion.js`, versión 0.3.0, **sin**
`calidad: 2`) con su prueba propia (`plan-de-redaccion.test.js`) y su práctica (`plantillas/plan-redaccion/`). Con
`calidad: 2` simulada, el validador no encuentra nada en 200 semillas.

**Las cinco ideas, en una línea cada una (título · objeto · misión · predicción):**
1. Qué abre y qué retoma · folleto del vivero de Juliaca (la queñua) · ordenar sin oración que quede sin lo que retoma
   (2 – 4 – 1 – 3) · el mural del cuy: abre la 3, que presenta al cuy (no la de «por eso», ni la fecha más antigua, ni
   «este animal»).
2. El tiempo y la causa ordenan · cuaderno de recetas de la abuela Celia (el chuño) · cada paso después del que lo
   prepara · la tienda de doña Rosa sin marcadores: luz → refrigeradora → helados → venta.
3. Analizar y comparar · cartel de Música (quena y zampoña) · «en cambio» y «ambas» cuando ya se conoce cada flauta ·
   la bicicleta y sus tres sistemas: después del anuncio va el cuadro, el primero anunciado.
4. Lo que cierra el texto · folleto del tarwi · cierra «En suma» · la papa seca: «Por eso, se puede guardar…» va entre la
   2 y la 3, pegada a su causa.
5. Descartar órdenes en el examen · hoja de simulacro del Q'eswachaka · tachar los cuatro órdenes que rompen un enlace ·
   la quinua de la familia Huanca: de dos órdenes que empiezan 3 – 5 – 1, solo uno sigue bien hasta el final.

**El motor.** Cada texto trae, por oración, qué tiene que ir antes (la palabra que retoma y lo que retoma, la clase del
enlace y si va pegado); el código calcula el único orden que lo cumple (lanza un error si hay cero o dos), lo que rompe
cada orden incorrecto, las marcas y las explicaciones. Ningún texto de la unidad se escribió con su respuesta a mano.

**Cambios respecto del guion (decisiones nuevas, Gerson revisa después):**
11. **La correcta no puede ser la «central».** Como cada orden incorrecto sale de cambiar poco el correcto, el correcto
    quedaba como el que menos difiere de los demás y se adivinaba sin leer (lo midió la prueba de fugas de la práctica;
    en la teoría pasaba en 33 preguntas). El código cambia el incorrecto más parecido por uno más lejano (al revés, la
    primera al final…) hasta que deja de pasar; lo prueban la unidad y el generador.
12. **Lo que abre o el orden que cumple se pinta entero, con fondo violeta** (nota de la sesión, 1 dic): el subrayado
    punteado violeta de un trozo se confundía con las palabras del glosario. Las palabras que retoman siguen subrayadas
    en turquesa continuo, y Mira o la regla dicen «violeta: abre · turquesa: retoma». La sesión pidió verde para
    «retoma»; va turquesa porque la paleta de verbal no usa verde (verde y naranja se confunden en protanopía, decisión
    de la etapa 2).
13. **Predice sin Datos** en las cinco ideas, como en Cohesión.
14. **La oración suelta** (idea 4, Predice y un «Ahora tú») va en una segunda hoja, «Falta ubicar», sin número de lugar:
    la tarjeta `frase` de `rv-soporte` sale con borde naranja y delataba antes de responder.
15. **Códigos RVP1 a RVP8** en el informe del curso y en `codigos.json` (cambio mínimo en `herramientas/codigos-verbal.js`
    para leer las filas RVP). En la práctica, el código de cada incorrecto lo decide lo que de verdad rompe.
16. **En el mundo, verificado con búsqueda web** (la sesión no pudo abrir las páginas, solo sus resúmenes de búsqueda):
    RAE, DPD «sigla»; OMS 2008 y Haynes y otros (NEJM 2009, resumen en PubMed); Sollaci y Pereira (2004, PMC); Código
    Procesal Civil, art. 122 (LP Derecho); UCM, *Quid est liber*, «reclamo». La braille y la pirámide invertida se
    descartaron: ya están en Binomio de Newton y en Tema e idea principal.

## 12. Cierre delegado (1 dic): auditoría y lector en frío

Informe en `rutinas/auditoria/razonamiento-verbal.plan-de-redaccion.md`; correcciones del lector en
`rutinas/frio/razonamiento-verbal.plan-de-redaccion.md`. Lo que cambia respecto de esta propuesta:
- **En el mundo, contra la fuente primaria (búsqueda web; rae.es y PMC no abrieron desde la sesión):** el DPD pone la
  sigla y, entre paréntesis, su nombre completo; la Ortografía admite también el orden inverso. El hecho de la idea 1 ya no
  dice «la sigla va después de su nombre», sino que una sigla nueva se explica la primera vez. El reclamo es «la primera
  palabra, o sus primeras letras», en el ángulo inferior derecho (UCM). OMS/Haynes, Sollaci y Pereira y el art. 122 se
  sostienen; ninguno pone muertes en primer plano.
- **Fugas de forma:** además de la «central», la correcta se delataba porque su primera oración era, sola, la que más
  alternativas abrían (90 % de la práctica, 31 de 70 preguntas de la teoría). El generador y `desempatar` de la unidad
  ahora lo evitan; contar primeros números ya no acierta más que el azar. Las hojas de nivel 3 rotan la letra por idea y
  ningún orden correcto se repite entre las 46 hojas de cinco oraciones.
- **Textos con dos órdenes aceptables** (un «Allí», un «Así» o un «los dos» que podían retomar otra oración; una
  bicicleta que anunciaba las partes en otro orden): reescritos en la teoría (tren a Cusco, feria de Azángaro, bicicleta de
  Rosa) y en el banco de la práctica (Umayo, biblioteca rodante, tren y bus, chacra).
- **Datos:** la línea «Un orden se escribe con los números…» va solo donde la respuesta es un orden (decidido por la
  sesión; Gerson revisa).
