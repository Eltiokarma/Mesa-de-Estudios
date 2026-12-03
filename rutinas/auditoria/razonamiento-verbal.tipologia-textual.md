# Auditoría de contenido: «El texto y sus tipos» (razonamiento-verbal.tipologia-textual)

3 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10, `docs/metodo/unidad/reglas-validador.md` y
`docs/metodo/unidad/lecciones-e10-e11.md` (revisadas idea por idea). Decisiones: `docs/etapa12/propuesta-verbal.md`.
Lo que vio el lector en frío y cómo se corrigió: `rutinas/frio/razonamiento-verbal.tipologia-textual.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/tipologia-textual.js` (5 ideas, 75 ejemplos, 4 hojas de «Así se
  resuelve» y 6 casos de «Ahora tú» por idea, 5 predicciones, 5 «En el mundo», glosario y mesas).
- La práctica `plantillas/tipos-de-texto/` (10 tipos, banco de 34 textos, `casos.json`, `papel.json`), la ficha de
  `plantillas/tipologia-textual/`, los códigos RVT1 a RVT11 (`codigos.json` y la sección RVT del informe de ideas erróneas).
- La app a 390 px con `--entera --lector` (puerto 4568): 115 capturas antes (`lector/`) y 115 después (`lector2/`), sin
  pantallas de error ni md5 repetidos.

**Cuentas (en verbal: cada clave rehecha leyendo el texto).** Scripts en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e12/rv-cierre/aud/`.
- `dump.js` vuelca con un camino propio (busca las hojas dentro de cada figura) los textos de la teoría, con sus
  oraciones, opciones y la respuesta marcada; leí los 5 × (15 + 4 + 6) ejercicios, las 5 predicciones, los 5 «En el
  mundo» y los 34 textos del banco contra su título, buscando una segunda respuesta defendible, sobre todo en las fronteras
  descriptivo/expositivo y expositivo/argumentativo. Mi clave coincidió con la del constructor en todos; las dudas reales
  están abajo (A1, M1 a M6) y se corrigieron.
- `fugas.js` mide, con su propia forma de contar palabras (sin tildes ni palabras vacías), siete reglas que no leen: la más
  larga, la más corta, la que más palabras repite del texto, la que empieza con «Sí», la que empieza con «No», la última y
  la primera. En la teoría (85 ejercicios distintos) y el generador (34 ítems; las posiciones, sobre 3000 semillas por idea).
- Validador con `calidad: 2` simulada (200 semillas): sin hallazgos después de corregir.

## Graves

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| A1 | 13 (fuga) | hojas «El texto es, fundamentalmente,» de las ideas 2 y 4 (teoría y generador) | La frase que más palabras repite del texto acertaba el 51 % en la teoría y el 62 % en el generador (azar 20 %): la correcta parafraseaba el título. | Distractores que repiten tanto o más (Taquile, Maras, Hilario, perros, Elsa, ruido, bancas, andenes, deporte, cosecha, tienda, noche sin luz). Ahora 18 % (teoría + generador). Prueba nueva en las dos suites. |

## Medias

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| M1 | 14 | generador, «Las cometas de agosto» (clave «Ninguna») | «Ese mes es bueno porque sopla viento…»: «es bueno» se lee como valoración del autor. | La 2 dice «Se elige ese mes porque…»; el texto pasa a tomar partido en la 3 («debería organizar un concurso»). |
| M2 | 13 (fuga) | generador, «¿En qué oración toma partido?» (orden fijo, «Ninguna» al final) | La última acertaba el 38 % (azar 23 %): 2 de los 4 textos de tres oraciones eran «Ninguna». | Con M1 queda 1 de 4; la última acierta el 25 %. Prueba nueva. |
| M3 | 10, 19 | «En el mundo» de la idea 1 | «Es cierto que son solo dos palabras» y «con dos palabras»: «INGRESÉ. LLEGO JUEVES» tiene tres. | «tres palabras». |
| M4 | 10 | «Ahora tú» de la idea 3, «El caño de la cancha» | «Una gota por segundo llena varios baldes al día»: con gotas de 0,05 a 0,25 mL son 4 a 22 L al día. | «bota más de cien litros de agua al mes» (cierto con cualquier tamaño de gota). |
| M5 | 3, 15 | ideas 1, 2 y 4: descartes de las hojas de examen | «C no es por eso», «B no funciona: falta lo que lo hace texto»; en Hilario, «la 4 da un dato» descartaba «cómo se hace un charango»; igual en quinua, perros, ruido, Basilia y bolsas. | Idea 1: cada descarte dice por qué (quién lo firma, que sí van juntas…). Ideas 2 y 4: campo `por` con el descarte propio de esa alternativa. |
| M6 | 14 | ejemplos y predicción de la idea 4, ejemplo de la idea 2 | El cuaderno «de Sonia» cuenta lo que hizo Sonia en tercera persona; igual Martín, Rosa, Juana, Simón y la versión A de la helada: no se sabe quién escribe. | El autor es otra persona (Carmen escribe sobre su amiga Sonia, Nilda, Edwin, Flor, Wilmer, Kevin). |

## Menores

| # | Dónde | Evidencia | Corrección |
|---|---|---|---|
| B1 | Predice de la idea 2 | Los `siFuera` de «Expositivo» y «Argumentativo» repetían «y no cuenta nada que pase». | `organiza()` del descriptivo ya no lo dice (teoría y generador); el de expositivo no repite la frase. |
| B2 | Predice de la idea 4 | «Es cierto que la 2 muestra cómo es algo»: describen la 2 y la 3. | `siFueraTipo` nombra todas: «la 2 y la 3 muestran cómo es algo». |
| B3 | hoja «El agua del canal» | «¿Hace bien la junta en prohibir el riego de noche?»: el aviso pide, no prohíbe. | «en pedir que no se riegue de noche». |
| B4 | «Quinua en el desayuno» | «La quinua tiene más proteína que el pan»: cierto en crudo, falso cocida. | «tiene proteína, hierro y fibra». |
| B5 | «La sal de Maras» | «cientos de pozas»: son unas tres mil o más. | «miles». |
| B6 | «En el mundo» de la idea 5 | «OCDE» sin explicar. | «en el promedio de los países de la OCDE (la organización que hace la prueba)». |
| B7 | «Un semáforo en la esquina» | «necesita… con urgencia» se explicaba como «valora». | «necesita» sale de la lista de valorar: «propone o pide». |
| B8 | idea 5, nivel 3 | La más corta acierta el 38 % en la teoría (azar 26 %), pero es el juego fijo «Literal / Inferencial / Crítico»: «Literal» y «Crítico» miden igual. Con el banco, 31 %. | No se corrige: no es una pista del texto. Se anota. |

**Hechos de «En el mundo» (fuente primaria o la mejor accesible; www.gutenberg.org, marxists.org e iapt-taxon.org no
están permitidos en la red de la sesión).**
- Telegramas: Western Union dejó el servicio el 27 de enero de 2006 (aviso de la empresa citado por Live Science, NY Sun y
  ANSI); cobro por palabra, bien. Cuenta de palabras corregida (M3).
- Planta nueva: Código de Melbourne, art. 39.2 (desde el 1 ene 2012, descripción o diagnosis en latín o inglés). Lo sé del
  texto del código; la página de la IAPT no se pudo abrir. Se mantiene.
- D. Leg. 1044, art. 16: principio de autenticidad; 16.2 pide advertir la publicidad «publirreportaje o anuncio
  contratado» (tesis PUCP y resoluciones que lo citan). Indecopi sancionó influenciadores por historias de Instagram sin
  aviso: Res. 055-2022/CCD (0,43 UIT) y 013-2025/CCD (47 UIT). Bien.
- Darwin: cap. XIV de la 1.ª ed., «Recapitulation and Conclusion», empieza «As this whole volume is one long argument»
  (en ediciones posteriores es el cap. XV; la fuente dice 1859, bien).
- PISA 2018: 8,7 % de nivel 5 o 6 en lectura, promedio OCDE (OCDE, vol. I). El nivel 5 distingue hecho y opinión «con
  señales implícitas». Bien; jerga corregida (B6).

**Códigos.** RVT1 a RVT11 están como `hipotesis` en `codigos.json` y en la tabla RVT del informe de ideas erróneas. Los
códigos prestados (RV6, RV7, RV13, RV14, RV33, RV34, RV41, RV42, RV49, RV50, RV57, RV58) están registrados.

**Regla 5.** Los textos son propios: escenas de colegio y comunidad del altiplano, con nombres, lugares y cifras
propios de la unidad, y ninguno con la forma de los textos de examen o de academia que se citan en las fuentes. No busqué
frases sueltas en la web.

**Lecciones e10-e11, idea por idea.** 1 (ecuación sola, `ecuaciones-ancho.js` a 390 px: todo cabe después de acortar la
de la idea 2), 2 (prueba propia), 3 (sin términos de otras unidades, prueba propia), 5 (los «Vale si» empiezan por la
condición), 6 (números: M4, B4, B5), 7-10 (la figura de la regla es el texto de la regla; el lector no vio nada encimado),
11 (paleta i/o/f; las ecuaciones de las reglas 2 y 4 no explicaban sus colores: corregido, ver frío), 12 (Datos con
definiciones, sin el paso), 13 (A1, M2), 14 (M1, M6 y las cinco dudas del lector), 15 (cada distractor con código; dos
incorrectas no lo comparten), 17 (los niveles suben 1 → 2 → 3), 18 (voces correctas), 19 (hechos arriba), 21 (solo los
bloques TT).

## Reglas que propondría para el validador

| Regla | ¿Automática? |
|---|---|
| En verbal, la opción que más palabras repite del texto no acierta más que el azar + 10 puntos (por unidad y en el generador). | Sí: ya está en las dos pruebas de esta unidad; se puede llevar a `probarFugas`. |
| Si el soporte es un cuaderno o un mensaje, el que firma no aparece en tercera persona como sujeto del texto. | Sí, aproximada (nombre de `de` al inicio de una oración). |
| Un descarte de una hoja de examen nombra algo de su alternativa (o dice «ninguna oración…»). | En parte: buscar una palabra de la alternativa en su descarte. |
| Un chat (`soporte: 'mensaje'`) no lleva título ni «Para». | Sí. |

## Correcciones (3 dic)

Todo lo grave y medio está corregido, y lo menor salvo B8. Cada cambio tiene su prueba: el juez aparte de las dos suites
(con las claves nuevas: «cometas» 3, la pregunta del canal), las dos pruebas nuevas de fugas (antes daban 51 % y 62 %;
ahora pasan) y el validador con `calidad: 2` (sin hallazgos, 200 semillas). `papel.json` regenerado con
`herramientas/papel-generador.js`. Pasan `tipologia-textual.test.js` (44), `generador.test.js` (30), `teoria.test.js`,
`avance.test.js` y `rv-soporte.test.js` (264 en total). Las correcciones que pidió el lector están en el informe de frío.
