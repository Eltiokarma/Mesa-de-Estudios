# Propuesta: «Eliminación de oraciones» (`razonamiento-verbal.eliminacion-de-oraciones`)

2 dic 2026 · Etapa 11 del plan de calidad · Cuarta y última unidad de la rama «Oraciones y orden», después de Conectores,
Cohesión y coherencia y Plan de redacción (las tres con `calidad: 2`). Encargo: `docs/metodo/unidad/etapa-delegada.md`
(criterio delegado: nada espera el visto bueno de Gerson; la sección 10 dice qué se decidió y qué se descartó). Modelo de
formato y de unidad terminada: `docs/etapa10/propuesta-verbal.md` y `plan-de-redaccion.js`, con su auditoría y su
lector en frío.

Leído: CLAUDE.md, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`), las decisiones de las etapas 2 a 9, `docs/teoria.md` (4e a 4k y §5), la
teoría actual de la unidad (v0.2.0, entera), su ficha del catálogo, las fichas de errores (RV30, RV31, RV32, RV36, RV38;
BV07 del encargo 3), la investigación breve de ChatGPT de esta unidad
(`docs/investigacion/etapa11/breve/razonamiento-verbal.eliminacion-de-oraciones.md`, por verificar), la clasificación
de San Marcos y Plan de redacción (mapa, idea 1 en código, glosario, laboratorio, prueba propia, auditoría y lector).

**Lo que pregunta la admisión, en corto.**
- **San Marcos: nada.** Desde 2019 su verbal es solo lectura (`docs/clasificacion-unmsm-admision.md`, punto 5).
- **UNI.** La investigación ubica dos preguntas de suprimir por impertinencia o redundancia en el solucionario 2021-1
  (primera prueba, 16 y 23). No están en `fuentes/examenes/`, así que el formato (un título, cinco oraciones numeradas y
  cinco alternativas con el número de la que sobra) va **como hipótesis**, como en las tres unidades anteriores. La ficha
  del catálogo pone la unidad en la semana 6 de la UNI.
- **Errores con respaldo:** RV30 (se elimina lo pertinente; parcial, BV07, Terao e Ishii 2020, transferencia desde
  resumen) y RV31 (parcial, Otero y Kintsch 1992). RV32, RV36 y RV38 siguen en hipótesis. Los demás van como hipótesis
  con códigos propios RVE1 a RVE8 (sección 8).

Lo que tomo de la investigación: que la pertinencia depende del **aspecto** del tema que desarrolla el texto, no de las
palabras que comparte (su idea 1); que la redundancia se juzga por lo que se dice y no por las palabras (su idea 2); la
prueba de supresión, tapar y releer (su idea 3); la excepción que parece de más (BV07 del encargo 3 trae el mismo
ejemplo); y que no se enseña «eliminar la más larga», «la más general» ni «la que repite una palabra». Lo que descarto y
por qué: su «una repetición puede aclarar o enfatizar» como regla (en el examen, la paráfrasis sobra; enseñarlo haría
dudar de toda clave); «si varias supresiones son justificables, el ítem necesita revisión editorial» (aquí cada texto
tiene una sola oración que sobra, comprobado por código); la moneda del BCRP como dato del mundo (no explica la regla).

---

## 0. Diagnóstico de la teoría actual (v0.2.0) contra el contrato

1. **Faltan los campos del contrato:** sin `calidad`, sin Ejemplos, `lee`, `mision`, `leyenda`, `aprendizaje`,
   `actividad`, `pregunta`, `resuelve` ni `mundo`; glosario con un ejemplo por término y ningún `simple`; ningún ejercicio
   trae `datos`.
2. **Punto 1:** la primera pantalla es la tarjeta suelta de `rv-texto`, sin soporte (quién escribe y para quién).
3. **Colores:** verde para el tema y carmín para lo que sobra: no es la paleta de lectura de verbal.
4. **Fugas:** en «Ahora tú» la oración que sobra es casi siempre la 3 o la 4 y suele copiar palabras de la 1; la pregunta
   dice el criterio y, con él, la mitad de la respuesta. No hay ningún texto donde haya que elegir el criterio.
5. **Falta:** el aspecto (mismo tema, otra cosa), la oración que parece de más y no sobra (excepción, ejemplo, la que
   otra retoma) y la forma del examen sin criterio.
6. **Historia:** la fuente es el diccionario del CVC con el título «Matriz de teoría…» (la misma falla que corrigieron
   las unidades anteriores).
7. **Práctica:** solo `lectura-verbal`, sin ejercicios por idea.

Se queda: los tres `id` de idea (guardan el avance), tapar una oración y releer (el gesto), la quena, la llama del
laboratorio como idea de «tres cintas».

---

## 1. Las ideas en orden

Cinco. Los tres `id` de hoy se quedan (con otro juego y otra Predice); dos son nuevas. El orden cambia: primero el tema y
su aspecto, porque las otras dos preguntas lo suponen.

| # | id | Título (≤ 6) | `aprendizaje` (≤ 25 palabras) |
| --- | --- | --- | --- |
| 1 | `impertinencia` | **Lo que se sale del tema** | Sobra la oración que habla de otro asunto o de otro aspecto del tema, aunque repita palabras del título. |
| 2 | `redundancia` | **Lo que repite sin aportar** | Sobra la oración que dice lo que otra ya dijo, aunque con otras palabras; de las dos, la que dice menos. |
| 3 | `incompatibilidad` | **Lo que contradice al texto** | Sobra la oración que niega lo que el texto afirma sobre lo mismo y al mismo tiempo; un contraste no contradice. |
| 4 | `tapar-y-releer` (nueva) | **Lo que no se puede quitar** | Antes de eliminar, se tapa y se relee: no sobra la oración que otra retoma, ni una excepción o un dato nuevo. |
| 5 | `sin-criterio` (nueva) | **Elegir sin que digan el criterio** | Sin criterio dado, cada oración pasa tres preguntas; sobra la única que falla una, y la forma no decide. |

`pregunta` (Resumen): 1. «¿Cuándo una oración se sale del tema?» · 2. «¿Cuándo una oración solo repite?» · 3. «¿Cuándo una
oración contradice al texto?» · 4. «¿Qué oraciones parecen de más y no se pueden quitar?» · 5. «¿Cómo se elige la que
sobra si no te dicen por qué?».

`actividad` (≤ 16): 1. «Tapar cada oración del folleto de la totora y releer sin ella.» · 2. «Tapar cada oración del
afiche de la cocina mejorada y ver qué se pierde.» · 3. «Tapar cada oración del aviso de la biblioteca y buscar la que
choca.» · 4. «Tapar las oraciones del aviso de préstamos que parecen de más.» · 5. «Tachar en el simulacro las
alternativas cuya oración el texto necesita.»

**Límites con la rama.**
- **Cohesión y coherencia** (en la cadena de `requiere`) estrenó «contradicción», «repetición», «sustitución» y
  «referente»: aquí se usan sin definirlas. «Repetición» allá es un recurso para retomar; aquí se dice expresamente que
  repetir una palabra no es repetir información.
- **Plan de redacción** (antes; pasa a `requiere`) estrenó «retomar» y «enlace»; aquí se usan. Aquí no se ordena nada.
- **Conectores** estrenó «contraste», «alternativa» y «descartar»; **Tema e idea principal**, «tema».
- **No** se usan «paráfrasis» ni «síntesis» (Resumen y síntesis, otra rama), ni «conclusión» (Inferencias), ni «pista»
  ni «contexto» (Sentido contextual).

## 2. La primera pantalla de cada idea

| Idea | Soporte (`rv-soporte`) | Quién lo escribe y para quién |
| --- | --- | --- |
| 1 | Folleto «Los usos de la totora» | una asociación de artesanos de Puno, para los visitantes |
| 2 | Afiche de la posta «La cocina mejorada» | la posta de salud de Cabana, para las familias |
| 3 | Aviso del mural «La biblioteca del colegio» | la Dirección, para los estudiantes |
| 4 | Aviso en la puerta «Préstamo de libros» | la biblioteca municipal de Juliaca, para los lectores |
| 5 | Hoja de simulacro, pregunta 8, «El lago Umayo» | (hoja de examen) |

## 3. La misión de «Juega»

Ideas 1 a 4: se arrastra la cinta a una oración (o se elige su número con el control «Tapar»); la oración queda tapada y
la lectura dice qué se pierde. El código decide qué se pierde con cada una (regla 1): cada texto trae, por oración, lo que
aporta, qué retoma y si habla de otro aspecto, repite o niega a otra; una sola oración no deja pérdida (si hay cero o dos,
lanza un error). Misión: «Tapa la oración que el texto no extraña al releerlo» (con su variante por idea). Idea 5: tocar
cada alternativa A–E para tacharla; misión: «Tacha las cuatro alternativas cuya oración el texto necesita» (32
combinaciones, una cumple).

## 4. La predicción de cada idea (sin Datos, como en Cohesión y Plan)

| Idea | Lo que el juego no mostró | Correcta |
| --- | --- | --- |
| 1 | el mismo animal, otro aspecto (la esquila de la alpaca y una oración sobre dónde vive) | la que habla de dónde vive |
| 2 | dos oraciones que dicen lo mismo sin una palabra en común, y otra que repite una palabra pero trae algo nuevo | la paráfrasis que dice menos |
| 3 | una contradicción dicha con otras palabras, junto a una de otro momento y un dato que el texto no menciona | la que niega sin repetir palabras |
| 4 | un ejemplo y una excepción que parecen de más, y la que sobra es larga | la redundante, no el ejemplo |
| 5 | dos candidatas: una corta que no repite palabras del título, y otra que sí sobra | la que de verdad falla una pregunta |

## 5. Qué es «dato» en esta unidad y qué no se da

**Entra:** qué se elimina («sobra la oración que, quitada, no deja pérdida»), la definición del criterio que se practica
(impertinente, redundante, incompatible) y, en las ideas 4 y 5, lo que no sobra y los tres criterios juntos. **No entra:**
qué oración sobra, de qué aspecto habla el texto, qué oración repite a cuál ni consejos.

## 6. Colores y símbolos

Paleta de lectura (papel fijo en todo verbal), **siempre como fondo de la oración entera con una barra a su izquierda**
(nuevo `estado.fondo` de `rv-soporte`; lección 1 de las etapas 10 y 11: el subrayado punteado violeta se confundía con el
glosario):

| Papel | Token |
| --- | --- |
| Lo que decide: la oración que ya dice lo mismo, la que el texto afirma, la que retoma | `i` turquesa |
| Lo que falla: la oración que queda rota sin la tapada | `o` naranja |
| La respuesta: la oración que sobra | `f` violeta |
| Lo descartado: alternativa tachada, oración eliminada en la solución | raya de tinta |

Sin verde ni carmín (prueba propia). Antes de responder, ninguna figura trae colores. `letras: {}`. Las oraciones se
numeran 1 a 5 (no I a V), como en Plan de redacción.

## 7. Ejemplos resueltos (15 por idea)

Figura: el texto en su soporte, sin marcas. Nivel 1: tres o cuatro oraciones con el criterio dicho. Nivel 2: cinco
oraciones con el criterio dicho y una trampa (la que repite una palabra, la del contraste, la excepción). Nivel 3: hoja de
simulacro con cinco oraciones y cinco alternativas A–E que dicen el número de una oración; la letra correcta va A, B, C, D
y E una vez por idea, y rota entre ideas. La solución sale del mismo motor: por qué sobra la que sobra y qué se pierde con
cada una de las demás.

**Cómo se recalcula:** un juez aparte, en la prueba de la unidad, con la clave escrita leyendo cada texto (el número de
la oración que sobra), que no usa el código de la unidad.

**Fugas de forma (lo que encontró la auditoría de Plan):** una prueba mide, en todos los textos de la unidad y de la
práctica, que la que sobra no se adivina por ser la más corta, la más larga, la que menos palabras comparte con el título,
la que más comparte con otra oración, ni por su lugar (1 a 5): ninguna de esas cuentas acierta más que el azar más 10
puntos, y ningún lugar pasa del 30 % en los textos de cinco oraciones.

## 8. Práctica, códigos y datos del mundo

**Qué existe:** `lectura-verbal` (formato lectura, compartida): pasa a «Más mesas del tema» con `rehacer`.

**Qué falta:** generador propio `plantillas/eliminacion-oraciones/` (formato «predicciones»), dos tipos por idea
(`TIPOS_POR_IDEA`): uno con criterio dicho y cuatro o cinco alternativas, y uno de examen. Banco de textos propios con
sus anotaciones; el generador comprueba que una sola oración sobra y da a cada incorrecta el código de lo que de verdad se
perdería. `casos.json` con un juez aparte; `papel.json` con `herramientas/papel-generador.js`.

**Códigos nuevos, como hipótesis** (informe del curso, sección «Eliminación de oraciones (códigos RVE, etapa 11)»;
`herramientas/codigos-verbal.js` lee también las filas RVE, cambio mínimo en archivo compartido):

| Código | Error |
| --- | --- |
| RVE1 | Se toma un contraste («sin embargo», «aunque») por contradicción |
| RVE2 | De dos oraciones que dicen lo mismo, se quita la que dice más |
| RVE3 | Se quita una oración porque repite una palabra o la idea general, aunque traiga algo nuevo (un ejemplo, un caso) |
| RVE4 | Se quita una oración que otra retoma, sin releer |
| RVE5 | Se toma por ajena una oración del aspecto porque no repite las palabras del título |
| RVE6 | Se toma por contradicción lo que habla de otro momento |
| RVE7 | De dos oraciones que chocan, se quita la que el resto del texto confirma |
| RVE8 | Se quita una excepción porque parece contradecir la regla general (BV07) |

Se usan junto con RV30, RV36 y RV38. Dos incorrectas de una predicción o de un «Ahora tú» no comparten código.

**En el mundo** (`docs/teoria.md`, 4k; verificado con búsqueda web, 2 dic):
1. El juez rechaza una prueba que no se refiere a los hechos del juicio, aunque sea verdadera (Código Procesal Civil del
   Perú, art. 190, «Pertinencia e improcedencia»).
2. Los programas que comprimen archivos (ZIP, PNG) cambian un trozo repetido por una referencia a donde ya apareció (Ziv y
   Lempel, 1977; RFC 1951, DEFLATE).
3. Una ley nueva deroga a la anterior si son incompatibles sobre la misma materia (Código Civil, Título Preliminar, art. I).
4. ~~Al borrar una página web, los enlaces que la nombraban quedan rotos (Pew Research Center, 2024).~~ Cambiado en el
   cierre (§12): bajo Machu Picchu, cerca de la mitad del trabajo inca son capas de piedra que drenan la lluvia; no se ven,
   pero los andenes dependen de ellas (Wright y Valencia Zegarra, 2000).
5. ~~El compilador borra el código que nadie usa (GCC, `-fdce`).~~ Cambiado en el cierre (§12): en la emergencia de un
   hospital, el triaje ordena por gravedad, no por orden de llegada (NTS N.° 042-MINSA/DGSP-V.01).

**Prueba del curso:** verbal no tiene banco en `catalogo/pruebas/`: no se agregan ítems, igual que en las unidades
anteriores. **Prueba propia:** `contenido/teoria/razonamiento-verbal/eliminacion-de-oraciones.test.js`.

## 9. Lo que se corrigió en Plan de redacción (y antes) y aquí se evita desde el principio

- **La correcta no se adivina por la forma** (auditoría de Plan, A1): prueba de fugas sobre largo, palabras compartidas y
  lugar; las alternativas son todas «Oración k», del mismo largo.
- **Una sola respuesta** (A2): el motor exige una sola oración que sobra; entre dos que dicen lo mismo, la otra dice algo
  más y el texto lo anota; un juez aparte confirma la clave.
- **La letra y el lugar se reparten** (M1): A–E una vez por idea en el nivel 3, la letra rota entre ideas, y la oración
  que sobra cambia de lugar.
- **Marcas que no se confunden con el glosario** (B2): fondo y barra, sin subrayado.
- **Ni «pista», ni «contexto», ni «conclusión», ni «síntesis», ni «paráfrasis»; ni Ilave; chicha, solo la morada.**

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas: los tres `id` de hoy (en otro orden) y dos nuevas (`tapar-y-releer`, `sin-criterio`).** Motivo: lo
   que el examen exige y la unidad no tenía es saber qué no se elimina y elegir sin criterio. Descartado: las tres ideas
   de la investigación tal cual (pertinencia, redundancia, supresión), porque deja fuera la incompatibilidad, que sí
   aparece en los simulacros de academia.
2. **El aspecto va dentro de la idea 1**, no como idea aparte: es la misma pregunta («¿habla de lo que desarrollan las
   demás?») en su caso difícil.
3. **Redundancia: sobra la que dice menos.** Cada texto con dos oraciones parecidas anota qué dice de más la otra; no hay
   dos oraciones exactamente iguales en información. Descartado: «sobra la que llega después» (no es un criterio de
   sentido y daba dos respuestas).
4. **Alternativas del examen con el número de la oración, en un orden que rota** («A) Oración 3 B) Oración 4…»), no I a V
   en orden: así la letra correcta se reparte sin obligar a que sobre la oración 1. Formato UNI como hipótesis.
5. **Requiere Plan de redacción y Tema e idea principal** (antes solo Tema e idea principal): la unidad usa «retomar» y
   «enlace», y en la rama va después de Plan.
6. **Códigos RVE1 a RVE8 como hipótesis**; RVE8 liga con BV07 (la condición que se elimina).
7. **Marcas con fondo** (`estado.fondo` en `rv-soporte`, cambio mínimo en pieza compartida, con su prueba).
8. **El avance:** las tres ideas que conservan su `id` cambian de Predice y la unidad suma dos: entra en `REHECHAS_E6`
   (marcas `prediccionEO` y `estudiadaEO`, con su prueba).
9. **Práctica propia `plantillas/eliminacion-oraciones/`**, y `lectura-verbal` a «Más mesas del tema» para esta unidad.

## 11. Fases 2 a 5 (2 dic): lo que cambió al escribir

La unidad quedó escrita entera (`eliminacion-de-oraciones.js`, versión 0.3.0, **sin** `calidad: 2`) con su prueba
propia (`eliminacion-de-oraciones.test.js`, 43 pruebas) y su práctica (`plantillas/eliminacion-oraciones/`). Con
`calidad: 2` simulada, el validador no encuentra nada en 200 semillas; `ecuaciones-ancho.js`: todo cabe.

**Cambios respecto del guion (Gerson revisa después):**
10. **Predice de la idea 1** (nota de la sesión): el título pasó a «La esquila de la alpaca» y la oración 1 cuenta el
    primer paso (el corral limpio y seco); se quitó la fecha de esquila, que no se pudo respaldar con una fuente. Se
    revisaron con el mismo criterio los aspectos de todos los textos (vicuña, kañiwa, reloj de Lampa, hierbas, lluvias):
    ninguno deja una segunda oración defendible como impertinente.
11. **Fugas de forma, medidas y corregidas.** Al terminar, «el par de oraciones más parecidas y, de él, la que va después»
    acertaba el 67 % (azar, 22 %) y «la más corta», el 30 %. Se reescribieron unas 80 oraciones (la que sobra dice lo mismo
    con otras palabras, o se alarga, y dos textos cambian de orden). Ahora ninguna regla que no lee pasa del azar más 11
    puntos (`plantillas/eliminacion-oraciones/fugas.js`, que usan las dos pruebas); en la práctica, igual.
12. **Palabras de doble sentido:** «calles sin pista» (pista = asfalto) pasó a «calles de tierra»; «sonidos muy altos»
    (volumen o tono), a «chillidos muy finos».
13. **Glosario:** 11 términos (eliminar, aspecto, impertinencia; redundancia, dato nuevo; incompatibilidad, compatible;
    suprimir, excepción; criterio, candidata). «Compatible» se conserva porque Compatibilidad lo nombra desde «no se puede
    saber». Para que «excepción» se estrene en la idea 4, las explicaciones de las ideas 2 y 3 dicen «un caso aparte».
14. **Laboratorio:** una mesa por idea; «redundancia» y «contradice» conservan su id; sale «tres-cintas».
15. **`estado.fondo` en `rv-soporte`** (cambio mínimo en pieza compartida, con su prueba): la marca de una oración entera
    va con fondo y barra a la izquierda, sin subrayado.

## 12. Cierre delegado (2 dic): auditoría y lector en frío

Informes: `rutinas/auditoria/razonamiento-verbal.eliminacion-de-oraciones.md` y
`rutinas/frio/razonamiento-verbal.eliminacion-de-oraciones.md`. Lo que cambió respecto de §1 a §11 (decidido por la
sesión, Gerson revisa después):

16. **Una sola respuesta, leída de nuevo.** El auditor releyó en ciego los 155 textos (teoría y banco) y escribió su
    clave: coincidió en 154. Se corrigieron 25 textos (21 de la teoría y 4 del banco) que admitían una segunda oración («ese mes» que retomaba otro mes,
    dos datos que chocaban sin que el resto eligiera, una oración de otro aspecto, una que dependía de la que sobra, una
    redundante que además chocaba con el caso aparte, títulos que no cubrían una oración que se queda). La clave del juez
    trae ahora una nota por texto: por qué se queda cada oración que no sobra.
17. **Fugas por criterio.** Además del total, ninguna regla que no lee pasa del azar más 11 puntos dentro de cada
    criterio (se alargaron sin agregar información ocho redundantes que eran las más cortas).
18. **En el mundo.** Las ideas 4 y 5 cambian de hecho (Machu Picchu y el triaje); el de los archivos ZIP se reescribe sin
    palabras de computación. Los dos hechos legales quedan, verificados en su texto (CPC, art. 190; Código Civil, Título
    Preliminar, art. I). Así las cinco ideas tienen derecho, archivos, derecho, ingeniería inca y salud pública.
19. **Hojas de examen de los ejemplos:** sin alternativas dentro de la hoja (salen una vez, en la lista).
20. **`rv-soporte`:** el folleto sin la raya punteada del doblez (toca a todos los folletos de verbal).
21. **Para la sesión:** el aviso «usa − y +» del juego lo pone `app/teoria.js` para todo juego con arrastre; en verbal los
    controles son botones. No se tocó `app/`.
