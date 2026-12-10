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

- **Plantilla nueva `plantillas/tablas-y-graficos/`** (formato predicciones). Doce documentos (tres por idea, ninguno
  de la teoría), dos tipos por idea, cuatro trampas por documento con su familia y su código. Papel de 8 problemas con
  `datos`. La plantilla vieja `textos-discontinuos` (lectura) sigue en la ficha y pasa a «Más mesas del tema».
- **Juez aparte:** `CLAVE` en `generador.test.js`, escrita leyendo cada documento. `casos.json` sale de ese juez.
- **Fugas medidas** en la teoría y en la práctica, en palabras y en letras: la más larga, la más corta, la primera, la
  última, la que más repite el título, la que trae un número, la que dice «no». Todas entre el azar − 10 y el azar + 10.
- **En el mundo:** el censo de 2017 tiene dos totales y los dos son ciertos (INEI: 29 381 884 censados y 31 237 385 de
  población total); el primer gráfico de barras (Playfair, 1786, comercio de Escocia en un año); el aviso del SENAMHI
  (el mapa pinta el nivel, el texto dice las fechas); las cigüeñas y los nacimientos (Matthews, 2000).
- **Historia:** PISA 2000 separa los textos en continuos y discontinuos (OCDE; guía del Minedu).
- **Laboratorio:** cuatro mesas, una por idea, con el juego sin la misión y tres retos; más «El eje libre» de la
  versión anterior (`rv-barras`), que se conserva en la idea 2.
- **Prueba del curso:** `txd-01` y `txd-02` van a la reserva de `catalogo/pruebas/razonamiento-verbal.json`.

## 9. Lo que se corrigió en las unidades verbales anteriores y aquí se evita desde el principio

- Ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10, medido en palabras y en letras.
- La opción «No se puede saber» es correcta en algunos ejercicios y trampa en otros.
- La correcta no es siempre la que trae un número ni la que repite el título.
- El glosario no trae la respuesta de ninguna predicción (ni las 8:30, ni la sección A, ni el mes del riego).
- Ningún documento se llama «Ilave» (se leía «llave»); los nombres propios de personas no van en avisos públicos.
- Las cuentas no van en la prosa: van en la `ecuacion` del paso (solo hay cuentas en la idea 2).

## 10. Decisiones tomadas (Gerson revisa después)

Se completa al terminar la construcción (ver abajo).

## Estado al parar (WIP, 10 dic 2026)

La sesión se detuvo por créditos. **No está lista para integrar.**

- **Fase alcanzada:** fases 1 a 4 (propuesta, las cuatro ideas con sus momentos, 15 ejemplos por idea, glosario, «En el
  mundo», historia y laboratorio). El archivo de la unidad carga y pasó `Teoria.problemas` con 0 problemas, también
  simulando `calidad: 2` con 200 semillas (medido antes del último ajuste de fugas; el último armado dio 0 y 0).
- **Ideas completas:** `tabla`, `escala`, `texto-y-grafico` y `conclusion` (nueva). Fugas de forma medidas en palabras y
  en letras (14 reglas, unidad y por idea): todas dentro de azar ± 10 en la última medición.
- **Hecho además:** `barras.eje` en `rv-soporte` (con prueba, 37 en verde); corte del eje de `rv-barras` en tinta;
  bloque TXD en `nucleo/avance.js` con su prueba (pasa); `npm run catalogo` corrido una vez con la unidad nueva.
- **Falta:**
  1. La prueba propia `contenido/teoria/razonamiento-verbal/textos-discontinuos.test.js` (juez aparte `CLAVE`, `CUENTAS`
     de la idea 2, paleta i/o/f, glosario sin respuestas de Predice, fugas). El medidor está en
     `SCRATCH/fugas.js` y `SCRATCH/lista.js` y sirve de base.
  2. La práctica: `plantillas/tablas-y-graficos/` (generador con `TIPOS_POR_IDEA`, casos, papel, pruebas), modelo
     `plantillas/inferencias/`. No se empezó.
  3. La ficha en `catalogo/cursos/razonamiento-verbal.json` (`requiere: inferencias`, plantilla nueva, la vieja a
     «rehacer») y los ítems de reserva `txd-01` y `txd-02` (`catalogo/pruebas/razonamiento-verbal.json` no existe aún).
  4. Capturas miradas de las ideas 2 a 4 y de los ejemplos (solo se miraron Juega, Predice y La regla de la idea 1),
     `herramientas/ecuaciones-ancho.js`, la regla del papel y releer las opciones que cambiaron al equilibrar las fugas.
  5. La sección 10 (decisiones) de esta propuesta, y `npm run catalogo` otra vez (el glosario cambió después).
- **Cómo retomar:** las partes de la unidad están en `SCRATCH/partes/` (p0 a p4 y pz) y se arman con
  `SCRATCH/build.sh` (valida fuera del árbol; `--c2 200` simula la marca); el archivo del árbol es la copia armada, así
  que también se puede seguir editándolo directo. `SCRATCH` es
  `/tmp/claude-0/s/270121874815/scratchpad/razonamiento-verbal` (se puede perder: lo que importa ya está en el árbol).
- **Decisiones ya tomadas, para Gerson:** cuatro ideas con una nueva (`conclusion`); las cuentas de la versión anterior
  salen de las predicciones; sin códigos nuevos (RVG1 pasa a RV68); historia de PISA 2000 en vez de Nightingale (guerra);
  hechos de «En el mundo» verificados solo por búsqueda web (el proxy no abre inei.gob.pe, wikipedia ni gwern);
  «No se puede saber» es correcta en cuatro ejercicios.
