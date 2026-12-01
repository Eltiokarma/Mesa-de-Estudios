# Auditoría de contenido: «Sucesiones y series numéricas» (aritmetica.sucesiones-y-series)

1 dic 2026. Auditor externo del cierre delegado (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3 y §5. Formato: `docs/teoria.md`. Vara: `docs/molde-unidad.md` §10. Reglas
automáticas: `docs/metodo/unidad/reglas-validador.md`. Guion: `docs/etapa10/propuesta-aritmetica.md`. Lo que vio el
lector en frío está en `rutinas/frio/aritmetica.sucesiones-y-series.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/sucesiones-y-series.js` (v0.3.0, sin `calidad: 2`; pasa a v0.3.1):
  las 6 ideas con sus 8 momentos (con «En el mundo»), los 90 ejemplos, «Ahora tú» y «Así se resuelve» (200 semillas de
  cada uno por idea), el glosario, las mesas.
- La pieza nueva `arit-sucesion` y su prueba.
- La práctica `plantillas/sucesiones-series/`: 18 tipos en las 6 ideas, `casos.json` y `papel.json` (8).
- Los ítems ari-41 y ari-42 de la prueba del curso (`catalogo/pruebas/aritmetica.json`, `verificar.js`) y el bloque de
  Sucesiones de `nucleo/avance.js` (migración `prediccionSS` y `estudiadaSS`, con su prueba).
- La app a 390 px con `--entera` (servidor propio en el puerto 4512): 48 momentos y 90 ejemplos; `ecuaciones-ancho.js`.

**Cuentas rehechas aparte** (scripts en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e10/aritmetica-cierre/`):
- `verif.js` lee solo el texto de cada caso de «Ahora tú» y «Así se resuelve» (enunciado y respuesta) y recalcula por
  fuerza bruta: cada sucesión término a término, cada «cuántos» contando, cada reparto sumando hasta agotar, cada
  sumatoria sumando, cada segundo orden extendiendo las diferencias, cada suma sin fin con a₁ ÷ (1 − r) leído del texto,
  cada «cuál se acerca» comprobando que sea geométrica con |r| < 1. **200 semillas × 2 × 6 ideas = 2 400 casos, 0
  diferencias**; ninguna opción repetida.
- El generador `sucesiones-series`: los 18 tipos en 400 semillas por idea y los 8 de papel, con fórmulas propias desde
  los parámetros de `_datos` (y una muestra de 3 por tipo leída a mano contra su enunciado): **2 408 casos, 0
  diferencias**.
- Los 90 ejemplos a mano (respuesta y cada alternativa de los 30 de nivel 3 con su explicación). Todas las respuestas
  cuadran; tres explicaciones de trampas no (M5, M8 y la tarjeta 12 del lector).
- ari-41 (A y B) y ari-42 (A y B), con cada distractor: cuadran.
- Validador con `calidad: 2` simulada y 200 semillas (`Teoria.problemas`): sin hallazgos antes y después.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 10, 13 (dato del mundo) | Idea 6, «En el mundo» (párrafo 1 y fuente) | «En 1904, Helge von Koch dibujó una figura así: a cada lado de un triángulo equilátero…». El artículo de 1904 (Arkiv för Matematik, Astronomi och Fysik 1) arma la curva sobre un segmento; el copo cerrado no aparece en sus artículos (arXiv 2308.15093, «Who invented von Koch's snowflake curve?»). Hecho de memoria, falso. | Decir que von Koch publicó la curva sobre un segmento y que en los tres lados de un triángulo sale el copo; fuente con el título y el segmento. |
| A2 | 13 (datos), lector | Idea 5, ejemplo 8 «Bacterias en dos horas» | Datos: aₙ = a₁rⁿ⁻¹; resuelto: 100 × 2⁶. Quien usa la fórmula con n = 6 saca 2⁵ = 3 200 (el lector lo hizo). La respuesta 6 400 es correcta, pero el resuelto no dice que las 100 del comienzo son el término 1 y que tras 6 duplicaciones se está en el 7. | Paso nuevo: «el término 1 son las 100 del comienzo… se llega al término 7», ecuación a₇ = 100 × 2⁷⁻¹. |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 13 (paso hecho) | Idea 5, ejemplo 6 «La razón desde dos términos» (`D5.raiz`) | Datos: «Si r³ = 27, r = 3, porque 3 × 3 × 3 = 27»: la respuesta, ya despejada. Igual en «Así se resuelve» de la idea 5: «q × q × q = q³» del caso (el lector: «casi regala r»). | La tabla de cubos de «Ahora tú» («Cubos: 2³ = 8; 3³ = 27; 4³ = 64; 5³ = 125») en los dos. |
| M2 | 13 (paso hecho) | Idea 1, ejemplo 8 «Múltiplos de 7 en un tramo» | Datos: «105 = 15 × 7; 294 = 42 × 7»: con eso sale 42 − 15 + 1 sin pensar (lector, tarjeta 02). | Dato: «Los múltiplos de 7 son 7 × 1, 7 × 2…»; el resuelto halla 105 y 294 dividiendo 100 y 300 entre 7. |
| M3 | 5 (notación) | Idea 3, «Ahora tú» `casoCuadratica`, con b = 1 | «Σ (2k² + 1k)», «más 1 veces la de los números» y el `siFuera` «1k no es 1» (semilla 4 y otras). | `bk = b === 1 ? 'k' : …` en pregunta, `siFuera` y solución. |
| M4 | 13 (equación en su línea; nota de la sesión) | Lee (ideas 1, 3 y 6), Mira (ideas 1 y 2) y cuatro resueltos | Igualdades dentro del párrafo: «en la gradería, a₁ = 6 y a₃ = 10» (repite la ecuación de la tarjeta), «57 − 12 = 45 asientos más», «36 ÷ 4 = 9 aumentos», «3 + 39 = 42», «2 × 2 = 4», «S₁ = 1, S₂ = 1,5…». `ecuaciones-ancho.js` partía 5 renglones después de «=» (ejemplos 4 de la idea 1, 10 de la 3 y 5 de la 6; «Comprueba desde a₅» de «Así se resuelve» 5). | Texto en palabras y la cuenta en `ecuacion`, en su línea. |
| M5 | 10, 13 | Idea 2, ejemplo 11 «Un reparto que se agota», alternativa E | «8: como si todos recibieran S/ 85»: 690 ÷ 85 = 8,1…, ningún error da 8. | E = 6: olvida el ÷ 2, (30 + 85) × n = 690. |
| M6 | 13 (herramienta que falta) | Idea 6, ejemplo 15 «Dos razones posibles» | El resuelto plantea 9r² − 9r + 2 = 0 y lo resuelve: ni Datos ni la unidad (aritmética) dan la ecuación de segundo grado. | Resolver probando las alternativas: con a₁, r = 4 ÷ a₁ y la suma tiene que dar 18 (12 y 6 cumplen; 14, 22 y 18 no). |
| M7 | 10, 13 (dato del mundo) | Idea 5, «En el mundo» | Fuente «UHD Alliance; ITU-R BT.2100»: HDR10 lo anunció la Consumer Technology Association (HDR10 Media Profile, 2015). La pregunta «el valor más alto de cada color» es discutible en video (rango limitado 64–940 en BT.2100). | Fuente CTA e IEC 61966-2-1 (sRGB); pregunta: «el número más alto que cabe en esos 10 bits». |
| M8 | 10 | Idea 5, ejemplo 14 «Una razón de un medio», alternativa B | «63: no divide entre r − 1»: 64 × (1/64 − 1) = −63, no 63 (lector, tarjeta 15). | B = −63 y la explicación con la cuenta; la fórmula en su propio paso, aparte de «Las trampas». |

### Baja (estilo)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| B1 | errores reales | AL34 en «cuántos términos» (Predice 1, `casoCuantos`, generador `cuantos`) y en la idea 4 (lugar 92) | El estudio (Aguerrea y otros 2022, 20 de 42 ingresantes a pedagogía en Chile) mide el error al hallar un término: a₂₀ = 5 + 19. En «Ahora tú» (término de lugar k) se usa así, bien. En las preguntas al revés, (último − primero) + 1 es el mismo error, por transferencia; los comentarios decían «documentado» sin más. | Anotar en la teoría y el generador que ahí va por transferencia. |
| B2 | 10 | Idea 3, «En el mundo» de Kepler | «Kepler afirmó que la forma en que los fruteros apilan naranjas…»: Kepler habló de esferas iguales; los fruteros son la imagen. Fuente sin el artículo de Hales de 1998. | «para apilar bolas iguales…, como los fruteros apilan naranjas»; fuente con arXiv math/9811071 y Flyspeck. |
| B3 | 13 | Idea 5, «Ahora tú» de bacterias en minutos | Dato «Se duplica cada 40 minutos»: repite el enunciado; no es herramienta. | Quitarlo (queda la fórmula). |
| B4 | 10 | Idea 1, «Ahora tú» `casoDos` | El distractor RM2 puede coincidir con un término dado (a₆ = 21, a₁₃ = 63: «63»). | Sin cambio: el `siFuera` lo explica; anotado. |
| B5 | 2.º «En el mundo» | Idea 2 | El título «cuesta unas cuatro veces más» responde la pregunta; solo 3 opciones (lector). | Título «Ordenar por selección es sumar una progresión» y una cuarta opción («ocho veces», AT-CUBO). |

**«En el mundo», los cuatro hechos de memoria (encargo de la sesión).** Verificados en la web:
- **Kepler y Hales**: se sostiene. Kepler, *Strena seu de nive sexangula* (1611); Hales, «An overview of the Kepler
  conjecture», arXiv math/9811071 (nov 1998), densidad π/√18 ≈ 0,74048 de la pila cúbica de caras centradas (la de los
  fruteros); el README del proyecto Flyspeck (github.com/flyspeck) dice «completed August 10, 2014»; la cuenta oficial es
  *Forum of Mathematics, Pi* 5 (2017), arXiv 1501.02155. Ajuste de redacción (B2).
- **Ordenamiento por selección**: se sostiene. Knuth, TAOCP vol. 3 (2.ª ed., 1998), §5.2.3 «Sorting by selection», pp.
  138–141; (n − 1) + … + 1 = n(n − 1)/2. Solo se precisó la fuente.
- **0 a 255 y HDR10**: los números se sostienen; la fuente de HDR10 estaba mal (M7).
- **Copo de Koch**: falso en la atribución (A1). Las cuentas (borde × 4/3; área agregada 1/3 y razón 4/9, suma 3/5;
  copo 8/5 del triángulo) se sostienen.
No se pudieron abrir Wikipedia ni Cambridge desde la sesión (red); se usaron arXiv y GitHub.

**AL34 (encargo de la sesión).** Ficha en `docs/investigacion/algebra-funciones-ideas-erroneas.md` (fila AL34: «aₙ₊₁ =
aₙ + 1», a₂₀ = 5 + 19 = 24, 20 de 42, documentado) y su uso en `aritmetica-razonamiento-ideas-erroneas.md` («Idea 1,
Ahora tú, término de lugar k: a₁ + (k − 1)»). En la unidad: «Ahora tú» `casoTermino` da p + k − 1 con `siFuera` «cada
salto suma q, no 1»: bien usado, y el generador `termino` igual. La cifra «20 de 42» se citaba como «futuros
profesores»: son ingresantes a pedagogía en matemática, en Chile; se precisó. Los usos al revés quedan por transferencia
(B1).

## Lo que está bien y hay que copiar al molde

- La prueba de la unidad rehace la correcta de «Ahora tú» desde el texto de la pregunta, recorriendo la sucesión, en
  400 semillas; y cada nivel 3 con una sola alternativa que cuadra.
- Las Predice no se adelantan: el juego 1 va hacia adelante y la Predice hacia atrás; el 5 llega a 4 niveles y la Predice
  suma 5; el 6 solo tiene razones positivas y la Predice es con −1. La prueba «lo previo no delata» lo vigila.
- Distractores de San Marcos con su periodo (AT-PRIMERO 2021, AT-ENTRE-TERMINOS 2025-II, AT-CERO-GANA 2023-I).
- La pieza `arit-sucesion` prueba con números encuadre, rótulos y fidelidad (un asiento por cada uno contado).

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
|---|---|
| **Una alternativa explicada como «X hace tal cosa» vale lo que esa cosa da** (M5, M8, tarjeta 12): 690 ÷ 85 no es 8; 64 × (1/64 − 1) es −63. | Parcial: cuando la explicación trae la cuenta («no divide entre r − 1»), una prueba por ejemplo; en general es lectura. |
| **El exponente del resuelto es el de la fórmula de Datos** (A2): si Datos dice rⁿ⁻¹, la ecuación lleva aₖ y r^(k−1). | Sí, para la PG: buscar `sub` y `sup` en la ecuación y comparar. |
| **Ninguna igualdad entre números dentro de la prosa de Lee y Mira** (M4): la cuenta va en `ecuacion`. | Sí: regex sobre `lee.tarjetas[].texto` y `mira.pasos[].texto` (prueba nueva de la unidad). |
| **Un coeficiente 1 no se escribe** («1k», «1 veces») en pregunta, opciones y solución (M3). | Sí: regex en 400 semillas. |
| **Datos sin la cuenta del caso** («q × q × q = q³» con el q del caso, «105 = 15 × 7»): ya existe `datos-respuesta`, pero no ve el valor intermedio. | Parcial: una línea de Datos de la forma «número × número = número» cuyo resultado aparece en el resuelto. |
| **«En el mundo» con fuente primaria verificada** antes del cierre: los cuatro de memoria tenían un error de atribución y una fuente equivocada. | No: lectura; el validador solo puede pedir que la fuente no sea «Wikipedia» a secas. |

## Correcciones (1 dic)

Paso 3 del cierre (`docs/metodo/unidad/6-correcciones.md`), junto con las notas del lector en frío (ver
`rutinas/frio/aritmetica.sucesiones-y-series.md`, «Correcciones de la ronda 1»). Pruebas nuevas al final de
`sucesiones-y-series.test.js` (bloques «Auditoría» y «Lector en frío, ronda 1»: 10) y de `arit-sucesion.test.js` (2).
Cada una apunta a un texto o un valor que la versión anterior tenía (el «1k», «a₁ = 6» en Lee, «Si r³ = 27, r = 3», la
alternativa 8, el r² del resuelto, las fuentes, 2⁶ sin a₇, la alternativa 63, «crece» en la figura, la lectura con dos
«4», las filas de puntitos y los 81 encimados), así que fallan con ella.

| Hallazgo | Qué se hizo |
|---|---|
| A1 | Párrafo 1 de la idea 6: «En 1904, Helge von Koch publicó esta curva: al tercio central de un segmento…; hecha en los tres lados de un triángulo, da el copo de Koch». Fuente con el título de la revista y «la curva sobre un segmento»; el detalle (arXiv 2308.15093) en el comentario. |
| A2 | Ejemplo «Bacterias en dos horas»: dos pasos, el segundo con «el término 1 son las 100 del comienzo… se llega al término 7» y a₇ = 100 × 2⁷⁻¹. Prueba: el exponente es el lugar menos 1. |
| M1 | `D5.raiz` = «Cubos: 2³ = 8; 3³ = 27; 4³ = 64; 5³ = 125», en el ejemplo 6 y en «Así se resuelve» de la idea 5. |
| M2 | Dato «Los múltiplos de 7 son 7 × 1, 7 × 2, 7 × 3…»; el resuelto divide 100 y 300 entre 7. |
| M3 | `bk` en pregunta, `siFuera` y solución. Prueba en 400 semillas. |
| M4 | Lee 1 (tarjeta 2), Lee 3 (tarjeta 1), Lee 6 (tarjeta 2, con su ecuación S₁, S₂, S₃), Mira 1 (pasos 1 y 2), Mira 2 (pasos 1 y 2), ejemplos 4 (idea 1), 10 (idea 3), 5 (idea 6) y el paso «Comprueba desde a₅» de «Así se resuelve» 5. `ecuaciones-ancho.js`: de 5 cortes malos a 0 (el de la regla 4 se resolvió con renglones de continuación, ver el lector). |
| M5 | E = 6 («olvida dividir entre 2: (30 + 85) × n = 690 da n = 6»). Prueba con cada alternativa recalculada. |
| M6 | El resuelto prueba las alternativas (12 y 6 dan 18; con 14 la suma es 19,6). Prueba: sin r² y solo 6 y 12 cumplen. |
| M7 | Fuente: IEC 61966-2-1 (sRGB) y CTA, HDR10 Media Profile (2015). Pregunta: «¿Cuál es el número más alto que cabe en esos 10 bits?». |
| M8 | B = −63, con la cuenta en «Las trampas»; la fórmula en su propio paso, con (1/2)⁶ = 1/64. |
| B1 | Comentario de la idea 1 y cabecera del generador: AL34 medido al hallar un término; «cuántos» y la idea 4, por transferencia. |
| B2 | Kepler: «para apilar bolas iguales lo que más mete es…, como los fruteros apilan naranjas»; fuente con Hales 1998 (arXiv) y Flyspeck; detalle en el comentario (fuente ≤ 140 caracteres). |
| B3 | Ese dato se quitó; queda la fórmula. |
| B4 | Sin cambio. |
| B5 | Título y cuarta opción (ver el lector). |
| Knuth | Fuente con edición y páginas. |

Después de corregir: pruebas de la unidad, la pieza y la práctica en verde (53); validador con `calidad: 2` simulada y
200 semillas, sin hallazgos; `verif.js` 2 400 de 2 400; `npm run catalogo` sin cambios en `app/datos/`; `ecuaciones-ancho`
sin cortes malos; capturas de los momentos rehechas en `…/aritmetica-cierre/despues/`. La versión pasa a 0.3.1. La
propuesta (`docs/etapa10/propuesta-aritmetica.md` §9) anota la verificación de los hechos.

**Para Gerson (decidido por la sesión, Gerson revisa después).** La regla de la idea 4 escribe cada fórmula en dos
renglones, el segundo empezando con «+», porque a 390 px no cabe en uno; la alternativa era factorizar (aₙ = a₁ + (n −
1)(d + δ(n − 2)/2)), que no es la forma de los libros ni la de los Datos.
