# Propuesta: «Textos discontinuos e infografías» (`razonamiento-verbal.textos-discontinuos`)

10 dic 2026 · Etapa 17 del plan de calidad · Rama «Comprensión de lectura», después de Inferencias, Compatibilidad y
Extrapolación, y antes de Texto y contexto. Encargo: `docs/metodo/unidad/etapa-delegada.md`,
`docs/metodo/unidad/lecciones-e10-e11.md` y la §4 de `docs/revision-14-etapas.md` (criterio delegado: nada espera el
visto bueno de Gerson; la sección 10 dice qué se decidió y qué se descartó). Modelo de unidad terminada: `inferencias`
(su banco de preguntas con familias de error y su juez de la práctica), con
`docs/etapa14/propuesta-razonamiento-verbal.md` como modelo de este documento.

Leído: CLAUDE.md, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (etapa delegada, lecciones,
reglas del validador, ideas, ejemplos, práctica), `docs/teoria.md` (4f, 4k y §5), la teoría anterior de la unidad
(v0.2.0, tres ideas, completa), su ficha del catálogo, la plantilla `textos-discontinuos` (formato lectura), la
investigación de ChatGPT (`docs/investigacion/etapas-17-20/razonamiento-verbal.textos-discontinuos.md`, por verificar),
las 80 preguntas de San Marcos clasificadas en esta unidad (`docs/datos/admision-unmsm.csv`) y la unidad Inferencias
con su mapa, una idea en código y su cierre.

**Lo que pregunta la admisión, en corto.**
- **San Marcos** (80 preguntas, 2019-I a 2027-I) casi nunca pide «leer el dato»: pide qué **se infiere** o **se
  sostiene** de la infografía, qué es **incompatible** con el cuadro o el gráfico, qué pasaría si la tendencia siguiera,
  qué **función** cumple la infografía frente al texto, qué destaca el título y a quiénes se refiere una tasa. Las
  trampas anotadas: términos absolutos, generalizar a todo el país, atribuir al gráfico datos del texto, causas
  plausibles que la figura no muestra, leer otra serie y confundir la unidad de una tasa.
- **UNI:** la ficha pone la unidad en la semana 13 y el sílabo CEPRE-UNI 2023-2 nombra «lectura de textos
  discontinuos». No hay examen de verbal de la UNI en el repo: su forma va como hipótesis.
- **Errores con respaldo:** RV45 (otra fila, columna o barra), RV46 (cantidad contra parte), RV47 (junto no es causa),
  RV48 (el título o el texto en vez de los datos), RV68 (explicar el gráfico por su aspecto; parcial, Minedu 2019),
  RVR1 (se borra una condición o una excepción), RV11, RV7, RV9, RV8, RV34 y RVR3. Todos están ya en `codigos.json`:
  no hacen falta códigos nuevos (la hipótesis RVG1 de la versión anterior no estaba en el catálogo y pasa a RV68).

## 0. Diagnóstico de la teoría anterior (v0.2.0) contra el contrato

- Tres ideas (proporción en una tabla, escala del eje, texto y gráfico). Dos de las tres predicciones eran cuentas (una
  proporción, un porcentaje de aumento): la unidad se leía como aritmética, no como lectura. Faltaba lo que más
  pregunta San Marcos: qué permiten concluir los datos.
- La tabla era una lista de frases en `rv-texto`, sin filas, columnas, encabezados ni notas; ningún documento tenía
  soporte, autor ni destinatario (contrato, punto 1 de verbal).
- Sin misión, sin leyenda, sin ejemplos, sin «En el mundo», sin `simple` en el glosario. Colores verde y carmín, fuera
  de la paleta de lectura del curso. La historia hablaba de una guerra (Nightingale en Crimea).
- La práctica era solo el banco de lectura (`plantillas/textos-discontinuos`, formato lectura), sin generador por idea.

## 1. Las ideas en orden

1. **Fila, columna y nota** (`tabla`, rehecha). Un dato de una tabla es el cruce de una fila y una columna; el
   encabezado dice qué es y en qué unidad, y la nota al pie lo cambia o lo limita.
2. **La clave del gráfico** (`escala`, rehecha). Antes de comparar barras se lee qué mide cada una (título y unidad:
   cantidades o partes de un grupo) y desde qué número sale el eje; si no sale de cero, se comparan los números.
3. **Texto y gráfico se completan** (`texto-y-grafico`, rehecha). En un texto mixto, el párrafo cuenta hechos y el
   gráfico o la tabla da las cifras; una pregunta se responde con la parte que trae el dato, y «según el gráfico» pide
   solo el gráfico.
4. **Lo que los datos permiten decir** (`conclusion`, nueva). De una tabla o un gráfico se sostiene lo que sus datos
   muestran; no se sostiene lo que agrega una causa, pasa de un grupo a todos, habla de lo que no se midió o choca con
   un dato.

Orden: cada idea usa solo lo anterior (la 2 lee barras sabiendo leer una fila; la 3 junta párrafo y figura; la 4 juzga
conclusiones sobre documentos que ya se saben leer). La unidad pide Inferencias (usa «se infiere» sin volver a
explicarlo); no usa como términos «compatible», «incompatible» ni «extrapolar».

## 2. La primera pantalla de cada idea («Lee»)

Una figura con el documento del juego en su soporte (`rv-soporte`: mural, cartel, folleto, puerta) y dos tarjetas: qué
es la idea en una frase y qué mirar al jugar. Ninguna adelanta la respuesta de «Predice» (lo comprueba la prueba
propia).

## 3. La misión de «Juega»

Todas con `rv-soporte` (paleta de lectura i/o/f).
- Idea 1, tabla de talleres de vacaciones en el mural de la casa de la cultura: se elige fila y columna, y la lectura
  dice el cruce. Misión: averiguar cuánto cuesta el taller que empieza a las 11:00 (hay que entrar por una columna y
  salir por otra). Una sola combinación la cumple.
- Idea 2, gráfico de la cooperativa (quinua vendida en dos ferias): se elige desde qué número sale el eje (0, 60 u
  80). Misión: que una barra se vea cuatro veces más larga que la otra, sin que cambien los números.
- Idea 3, boletín de la biblioteca (párrafo y barras): se elige una afirmación y el boletín marca qué parte la
  sostiene. Misión: la que sostienen las dos partes a la vez.
- Idea 4, encuesta de 5.º A sobre cómo llegan al colegio: se elige una conclusión y la lectura dice si se sostiene o
  por qué va más lejos. Misión: la que se sostiene sin agregar nada.

## 4. La predicción de cada idea (sin Datos)

1. Cartel de buses con una nota («* No sale los domingos»): es domingo, ¿cuál es el primer bus? El juego no tenía nota.
2. Gráfico de aprobados en **porcentaje de cada sección**, con el tamaño de cada sección en la nota: ¿qué muestra? El
   juego movió el eje; aquí la clave es la unidad (parte de un grupo, no cantidad).
3. Folleto con párrafo y gráfico: «**según el gráfico**», ¿qué se puede afirmar? Una opción es verdad, pero la dice el
   párrafo. El juego nunca limitó la pregunta a una parte.
4. Mural con dos hechos del mismo mes (riego nuevo y más cosecha): ¿qué se sostiene? El juego mostró lo que generaliza,
   lo que no se midió y lo que choca; la causa aparece aquí por primera vez.

## 5. Qué es «dato» en esta unidad y qué no se da

El documento es el dato. Los Datos de cada ejercicio dan las definiciones de la idea (fila, columna, nota; título,
unidad, eje, porcentaje; texto mixto, «según el gráfico»; se sostiene, va más lejos, contradice), nunca la respuesta,
el paso ni consejos. Predice va sin Datos.

## 6. Colores y símbolos

Solo la paleta de lectura (evidencia turquesa, lo que engaña o choca naranja, la respuesta violeta); `letras: {}`. Las
filas y las barras se marcan enteras. El único símbolo es «*», que la idea 1 presenta («nota»), y «%», que la idea 2
dice en palabras («de cada 100»). Los documentos son de un caso ficticio y lo dicen («Datos de un caso ficticio»); los
reales están solo en «En el mundo», con su fuente.

## 7. Ejemplos resueltos (15 por idea)

Sesenta preguntas sobre documentos propios de Puno y alrededores (Juliaca, Ayaviri, Lampa, Juli, Chucuito, Capachica,
Taquile, Azángaro), en tres niveles: 1, juzgar una lectura (sí o no y por qué); 2, tres alternativas con «la trampa»;
3, la hoja del simulacro con cinco alternativas. Cada alternativa incorrecta dice por qué falla contra el documento.
La letra correcta se reparte.

## 8. Práctica, códigos y datos del mundo

- **Plantilla nueva `plantillas/tablas-y-graficos/`** (formato predicciones). Dieciséis documentos (cuatro por idea,
  ninguno de la teoría), dos tipos por idea (nivel 2 y examen), cuatro trampas por documento con su familia y su código.
  Papel de 8 problemas con `datos`, ocho documentos distintos. La plantilla vieja `textos-discontinuos` (lectura) sigue
  en la ficha y pasa a «Más mesas del tema» (`"rehacer": true`).
- **Juez aparte:** `CLAVE` en `generador.test.js`, escrita leyendo cada documento. `casos.json` sale de ese juez.
- **Fugas medidas** en la teoría y en la práctica, en palabras y en letras: la más larga, la más corta, la primera, la
  última, la que más repite el título, la que trae un número, la que dice «no». Todas entre el azar − 10 y el azar + 10.
- **En el mundo:** el censo de 2017 tiene dos totales y los dos son ciertos (INEI: 29 381 884 censados y 31 237 385 de
  población total); el primer gráfico de barras (Playfair, 1786, comercio de Escocia en un año); el aviso del SENAMHI
  (el mapa pinta el nivel, el texto dice las fechas); las cigüeñas y los nacimientos (Matthews, 2000).
- **Historia:** PISA 2000 separa los textos en continuos y discontinuos (OCDE; guía del Minedu).
- **Laboratorio:** cuatro mesas, una por idea, con el juego sin la misión y tres retos; más «El eje libre» de la
  versión anterior (`rv-barras`), que se conserva en la idea 2.
- **Prueba del curso:** razonamiento verbal no tiene prueba en `catalogo/pruebas/` (igual que en la etapa 14): no se
  crean `txd-01` ni `txd-02` (decisión 8).

## 9. Lo que se corrigió en las unidades verbales anteriores y aquí se evita desde el principio

- Ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10, medido en palabras y en letras.
- La opción «No se puede saber» es correcta en algunos ejercicios y trampa en otros.
- La correcta no es siempre la que trae un número ni la que repite el título.
- El glosario no trae la respuesta de ninguna predicción (ni las 8:30, ni la sección A, ni el mes del riego).
- Ningún documento se llama «Ilave» (se leía «llave»); los nombres propios de personas no van en avisos públicos.
- Las cuentas no van en la prosa: van en la `ecuacion` del paso (solo hay cuentas en la idea 2).

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cuatro ideas, una nueva (`conclusion`).** Las tres de antes conservan su id con otra Predice; se suma «Lo que los
   datos permiten decir», porque es lo que más pregunta San Marcos (qué se infiere o se sostiene de la infografía). El
   avance va en `REHECHAS_E6` (bloque `TXD` de `nucleo/avance.js`): quien terminó las tres de antes conserva «Ya la
   estudié». Descartado: dejar tres ideas y meter las conclusiones en la idea 3 (la idea 3 ya pide decir qué parte trae
   el dato; juntarlas mezclaba dos preguntas).
2. **Las predicciones dejan de ser cuentas.** Las de la versión anterior (una proporción, un porcentaje de aumento)
   hacían de la unidad aritmética. Ahora piden leer: la nota, la unidad del gráfico, la parte que se pide y la causa
   que nadie midió. Las cuentas quedan en ejemplos de la idea 2, con su cuenta en la `ecuacion` del paso.
3. **Sin códigos nuevos.** La hipótesis RVG1 (el largo de la barra con el eje cortado) no estaba en `codigos.json` y
   pasa a RV68 (explicar el gráfico por su aspecto).
4. **Historia: PISA 2000 en vez de Nightingale** (la versión anterior hablaba de la guerra de Crimea, fuera por regla).
5. **Eje con mínimo en `rv-soporte`** (`barras.eje.min`, bloque «Etapa 17» con su prueba) y el corte del eje de
   `rv-barras` en tinta (antes carmín). `rv-barras` solo lo usa esta unidad; `rv-soporte` lo usan las unidades verbales,
   y sin `eje` dibuja igual que antes.
6. **Plantilla nueva `tablas-y-graficos`** (16 documentos, dos tipos por idea) en vez de rehacer el banco de lectura;
   la plantilla vieja `textos-discontinuos` queda con `"rehacer": true`. Su juez (`CLAVE` en `generador.test.js`) y
   `casos.json` salen de leer cada documento; el papel fija sus ocho documentos para que no se repitan.
7. **Fugas medidas con el documento entero.** La regla «la que más (o menos) repite» se mide contra todo lo que
   escribe el documento (oraciones, tabla, gráfico y notas), no solo sus oraciones, porque en esta unidad el dato
   vive en la tabla o el gráfico. Para dejar cada regla entre azar − 10 y azar + 10 en las cuatro ideas se cambiaron
   unas veinte alternativas de la práctica y siete de la teoría (largo o palabras, sin cambiar lo que dicen), y en
   cuatro «Ahora tú» de la idea 1 se cambió una trampa de RV45 por otra familia (RV34 o RV8) para que dos incorrectas
   no compartan código.
8. **Sin ítems para la prueba del curso.** Razonamiento verbal no tiene `catalogo/pruebas/razonamiento-verbal.json`
   (la etapa 14 hizo lo mismo con Inferencias); crearlo es decisión de Gerson, con sus diez pares por forma.
9. **«En el mundo» verificado solo por búsqueda.** El proxy de la sesión no abre inei.gob.pe, senamhi.gob.pe ni las
   revistas: los cuatro hechos (los dos totales del censo de 2017 del INEI, el gráfico de barras de Playfair de 1786,
   los niveles de aviso del SENAMHI y el artículo de Matthews de 2000 sobre cigüeñas y nacimientos) se cotejaron con
   resúmenes. Hay que verlos en su fuente primaria antes de `calidad: 2`.
10. **«No se puede saber» (o «la tabla no lo dice») es correcta en varios ejercicios de la teoría y en cuatro
    documentos de la práctica**, y trampa en otros: la regla «la que dice no» queda dentro del azar.
11. **(Auditor, 10 dic) Comienzo propio del `siFuera` cuando el de la familia no calza.** Una trampa puede traer
    `{ abre, trampa }` en la teoría y `{ abre }` en la práctica; las causas que el documento no nombra pasan de RV47 a
    RV8 («eso suele pasar»). Descartado: cambiar el código de cada trampa para que calce el comienzo (el error del alumno
    es el mismo; lo que fallaba era la frase). Decidido por la sesión, Gerson revisa después
    (`rutinas/auditoria/razonamiento-verbal.textos-discontinuos.md`, M1 a M6).
12. **(Auditor, 10 dic) «En el mundo» con cautela.** Se quitó «que nunca pasan de cuatro días» (SENAMHI, sin fuente),
    Playfair queda como «el gráfico de barras más antiguo que se conoce» y la correcta de Matthews dice «en general».
    El cotejo en la fuente primaria sigue pendiente (decisión 9).

## Estado al parar (10 dic 2026, retoma de la tarde)

**Fases 1 a 5 terminadas; falta el cierre (auditor y lector en frío).** Lo hecho en la retoma:

- Práctica `plantillas/tablas-y-graficos/` terminada: banco afinado (fugas por idea dentro de azar ± 10, medidas en
  letras y en palabras), juez con `limpio` en los dos lados, `casos.json` (16 casos, uno por documento, sacados del
  juez), `papel.json` (8 problemas con Datos, ocho documentos fijos) y la regla del papel sin hallazgos. 26 pruebas en
  verde.
- Prueba propia `contenido/teoria/razonamiento-verbal/textos-discontinuos.test.js` (45 pruebas): juez aparte por
  documento, cuentas de la idea 2 rehechas, fugas por idea, paleta, M7, R2, R5, misión única, códigos, Datos, glosario
  sin respuestas, «En el mundo» y numeración del simulacro. En verde, con el validador simulado con `calidad: 2` (200
  semillas) en 0.
- Teoría: siete alternativas cambiadas por las fugas, cuatro trampas de «Ahora tú» (idea 1) cambiadas por códigos
  repetidos, y 28 porqués sin el segundo «pero».
- Ficha del catálogo: `requiere: inferencias`, plantillas `tablas-y-graficos` y `textos-discontinuos` (esta con
  `"rehacer": true`). `npm run catalogo` corrido.
- `herramientas/ecuaciones-ancho.js`: todo cabe (35 pantallas). Capturas de las cuatro ideas en el scratchpad.
- Sin ítems de la prueba del curso (decisión 8).
