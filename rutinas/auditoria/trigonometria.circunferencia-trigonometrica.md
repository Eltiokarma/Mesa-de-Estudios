# Auditoría de contenido: «Circunferencia trigonométrica» (trigonometria.circunferencia-trigonometrica)

1 dic 2026. Auditor externo del cierre delegado (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §5b y §10. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones del autor: `docs/etapa10/propuesta-trigonometria.md` (§9).

**Qué se revisó.**
- La teoría `contenido/teoria/trigonometria/circunferencia-trigonometrica.js` (v0.2.0, sin `calidad: 2`): las 6 ideas con
  sus momentos, los 90 ejemplos, «Ahora tú» y «Así se resuelve», el glosario y los seis «En el mundo».
- La pieza nueva `nucleo/kit/piezas/trig-ct.js` y su prueba; la práctica `plantillas/trig-circunferencia/` (18 tipos,
  `casos.json` con 36 casos y `papel.json` con 8 problemas); `tri-20` y `tri-21` de la prueba del curso; `prediccionCT` y
  `estudiadaCT` de `nucleo/avance.js`.
- La app a 390 px con `--entera` (servidor propio, puerto 4515): 48 momentos y 90 tarjetas en
  `/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e10/trigonometria-cierre/lector/`
  (antes) y `…/trigonometria-cierre/despues/` (con las correcciones). La herramienta de capturas se cayó por tiempo con la
  máquina cargada (carga ~10); se corrió una copia con más espera (`capturas-lento.js` en el mismo scratch).

**Cuentas.** Rehechas con scripts propios en `…/trigonometria-cierre/aud/`, que de la unidad solo leen el texto:
- `chk.js`: «Ahora tú» y «Así se resuelve» de las seis ideas en 200 semillas (357 preguntas distintas de «Ahora tú»): el
  texto se traduce a la cuenta (cuadrante por cos y sen del arco, coterminales por diferencia de vueltas, coordenadas,
  comparaciones, cortes T y Q, recíprocas, condición de k, variación por barrido del cuadrante, intervalos de a·f(θ)+b
  por barrido, áreas por la fórmula del cordón con P y T de verdad y las expresiones evaluadas en cinco ángulos del
  cuadrante). **357 de 357: una sola alternativa calza y es la marcada.** Los 50 casos distintos de «Así se resuelve»
  (`gen.js`), comprobados uno por uno: todos bien.
- Los 90 ejemplos, a mano con el volcado `dump.js` (enunciado, alternativas, resuelto y respuesta): cada respuesta y, en
  los 30 de nivel 3, el valor de cada alternativa equivocada con el error que dice su resuelto. Todo cuadra salvo M2.
- Las seis predicciones con sus distractores (`pred.js`) y las seis misiones: bien.
- Los 36 casos de `casos.json` y los 8 problemas del papel, rehechos uno por uno: bien. Cada problema del papel trae datos
  y hay al menos uno por idea.
- `tri-20` (O, B, P en 210° y 300°) y `tri-21` (2 − 3 cos θ en el II; 1 − 2 sen θ en el III): bien, con cada distractor.
- Validador con `calidad: 2` simulada y 200 semillas (dentro de la prueba propia): sin faltas antes y después.

**Hechos de «En el mundo», contra fuente primaria (búsqueda web, 1 dic).**
- Dawson y el x87: se sostiene que Dawson (randomascii, 9 oct 2014) mostró que `fsin` reduce con un π de 66 bits y falla
  cerca de los múltiplos de π. **No** se sostiene «Intel corrigió su manual» tal cual: Intel dijo que no era un error de
  la instrucción, que no la cambiaría y que aclararía la documentación (The Register, 10 oct 2014; artículo de Intel «The
  Difference Between x87 Instructions FSIN, FCOS, FSINCOS, and FPTAN and Their Mathematical Counterparts»). «Un π con
  pocas cifras» era engañoso: 66 bits son unas 20 cifras, más que un `double`; el problema es que no alcanzan para
  números grandes. Corregido (M4).
- Satélite geoestacionario y 81°: se sostiene. arccos(6378/42 164) = 81,3°, el límite geométrico en el meridiano del
  satélite (demo de la Universidad de Erlangen: ±81,3°; Planetary Society: 81°). El uso práctico es menor (unos 70 a 75°),
  pero el texto habla de lo que «ven», que es el límite geométrico.
- Mareas: se sostiene. En la costa peruana son semidiurnas (DHN, informes nacionales a GLOSS y a la OHI), con dos
  pleamares y dos bajamares al día; el ciclo semidiurno de 12 h 25 min da unas 6 h de bajamar a pleamar. El modelo «sigue
  a sen θ» va marcado como aproximado. La fuente se precisó.

**Colores (encargo 3).** La regla de la unidad (sen, tan y csc naranja; cos, cot y sec turquesa; θ carmín; área violeta)
se comparó con las seis unidades de la rama con `calidad: 2`. No choca: en «Ángulos en posición normal» y «Reducción» la
ordenada y es naranja y la abscisa x turquesa, y en «Razones» y «Triángulos rectángulos» el cateto opuesto (lo vertical)
es naranja y el adyacente turquesa. Con r = 1, sen θ es la ordenada y cos θ la abscisa: el mismo color de siempre.
Ninguna unidad cerrada pinta tan, cot, sec o csc con otro color (esas razones van en tinta o, como valor pedido, en
violeta). La única diferencia: en «Posición normal» el valor de la razón que se pide va en violeta; aquí, como en
«Reducción», en tinta y negrita, porque el violeta es del área. Se deja así (decidido por la sesión, Gerson revisa
después). Dos magnitudes comparten color (sen y tan; cos y sec): la decisión 6 de la propuesta lo cubre y la prueba
propia comprueba que ningún dibujo junta dos líneas del mismo color sin su nombre.

## Hallazgos

### Alta
Ninguno: no hay cuentas ni respuestas falsas.

### Media

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 3 (jugar, predecir, ver) | idea 4, `juega` (inicio y voz) y Lee «Qué mirar al jugar» | El juego abre en θ = 60°, la misma figura que revela Predice (M = 2 con cos 60° = 0,5, que es el distractor REC-INVERSA); la voz y Lee preguntan «¿Algún cruce cae dentro de la pileta?», que es la pregunta de Predice | Abrir en 30° y cambiar la voz y Lee por preguntas que no sean la de Predice |
| M2 | 13 y credibilidad | idea 6, ejemplo 14 «El triángulo OAT en 120°» | La alternativa «1/2» no sale de ningún error, y su explicación («usa la altura de P») da √3/4, que ya está como «divide dos veces» | Cambiar «1/2» por «1» (toma OT, de largo 2, como altura) y explicar √3/4 como el área de OAP |
| M3 | 7 (encargo 4: ecuación en su línea) | idea 3 ej. 10; idea 5 ej. 12; idea 6 ej. 13 y 15; «Así se resuelve» de la idea 5; idea 2 `aprendizaje`; siFuera de Predice 4; porqué de los mundos 3, 4 y 6; misión de la idea 6 | Cuentas dentro del párrafo: «tan 30° = (1/2) ÷ (√3/2) = √3/3 y cot 30° = √3», «sec 120° = 1 ÷ (−1/2) = −2 y …», «mide 2 · 1 ÷ 2 = 1», «1 − cos 60° = 1/2», «sec 60° = 1 ÷ 0,5 = 2», «1 · 1/2 ÷ 2 = 1/4»; en la idea 5, las dos cuentas de los extremos unidas con «y» en una sola línea | Cada cuenta a su `ecuacion`, con el separador de línea; en los textos cortos sin campo de ecuación, decirlo en palabras |
| M4 | 10 (credibilidad) | `MUNDO1` | «Intel corrigió su manual» y «un π con pocas cifras» no se sostienen tal cual (ver arriba) | Reescribir con lo que dicen Dawson, The Register e Intel; fuente con fecha |

### Baja

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| B1 | encargo 2 | `MUNDO4` | El satélite geoestacionario no tiene nada del Perú y Física (`gravitacion`) usa el mismo tipo de satélite (allí, su altura y periodo) | Anclarlo al Perú: el GOES-19 está en 75,2° O, casi en el meridiano de Lima (NOAA, 7 abr 2025) |
| B2 | 13 | `MUNDO5` | La fuente («tablas de mareas») no dice qué se toma de ella | Precisar: mareas semidiurnas en la costa (DHN) |
| B3 | 6 (dibujos) | Regla de la idea 3 (40°) | «T», «cot» y «Q» quedan apretados junto a la recta y = 1 (captura `claro-cel-lineas-tangente-cotangente-5-regla.png`); se leen, pero justo | No se corrige: pide mover el ángulo de la figura de la regla y repasar la prueba de rótulos de `trig-ct`. Queda anotado |
| B4 | 3 | idea 2, juego y Predice | El juego llega a 105° y 165°, cerca de 100° y 170° de Predice; no la muestra, pero la sugiere | No se corrige: es el diseño de la propuesta (los ángulos de Predice no son múltiplos de 15°) |
| B5 | 7 | idea 5, «Así se resuelve» | «−3 · (0) + 2»: paréntesis alrededor de un 0 o un 1 positivos | Paréntesis solo con negativos (hecho con M3) |

## Lo que está bien y hay que copiar al molde
- La prueba propia recalcula «Ahora tú» y «Así se resuelve» leyendo el texto, con Math y la fórmula del cordón, en 400
  semillas, y cada distractor con su error.
- El cuidado de la predicción de la idea 1: las marcas del borde llegan solo hasta 3 y una prueba lo comprueba.
- Las áreas con el valor sin signo (TR12 al revés) explicadas en la regla y practicadas con base en los dos ejes.
- La práctica nueva con tres tipos por idea, del nivel 1 al de examen, y casos verificados con un script que no usa el
  generador.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `juego-revela` | El estado inicial del juego no es la figura de `revelar` de Predice, y ni la voz del juego ni «Qué mirar al jugar» repiten la pregunta de Predice | Sí: comparar los datos de `juega.dibujo(inicio)` con `predice.revelar` y buscar en la voz las palabras clave de la pregunta (parcial) |
| `cuenta-en-parrafo` | Ningún texto de un resuelto, `siFuera`, porqué, `bien` o `aprendizaje` trae una cuenta: dos «=» en la misma frase, o una operación (÷ · ×) con su «=» | Sí: la prueba M3 de esta unidad lo hace con un regex por frase; sirve para el validador |
| `distractor-explicado` | En los ejemplos de nivel 3, dos alternativas no se explican con el mismo error | Solo en parte (que cada alternativa aparezca en el último paso del resuelto); el valor lo revisa el auditor |

## Correcciones (1 dic)

Cada corrección con su prueba en `contenido/teoria/trigonometria/circunferencia-trigonometrica.test.js` (pruebas M1 a M4);
las cinco fallan con la versión anterior (copia en `…/trigonometria-cierre/aud/antes.js`, corrida con `antes.test.js`) y
pasan con la nueva.

- **M1.** El juego de la idea 4 abre en 30° (sec ≈ 1,15; csc = 2), no en 60°. La voz dice «Mueve P por toda la vuelta y
  sigue los dos cruces, M y N»; «Qué mirar al jugar» pregunta qué cruce se cambia de lado al pasar de un cuadrante a
  otro. La misión (sec θ = −2) no se cumple al abrir. Queda la limitación de B4: jugar muestra que M nunca entra, pero ya
  no se le pregunta ni se le muestra el caso de Predice.
- **M2.** Ejemplo 14 de la idea 6: «1/2» pasa a «1» (base 1 por OT = 2, entre 2); √3/4 se explica como el área de OAP.
  La letra correcta no cambia.
- **M3.** Las cuentas salieron del párrafo: ejemplos 10 de la idea 3, 12 de la idea 5, 13 y 15 de la idea 6 (cada una en
  su `ecuacion`, con `SEP` donde van dos); «Así se resuelve» de la idea 5 pone cada extremo en su línea y sin paréntesis
  alrededor de un número positivo (B5); el `aprendizaje` de la idea 2, el `siFuera` de REC-INVERSA, los porqué de los
  mundos 3, 4 y 6, un `siFuera` del mundo 6 y la misión de la idea 6 lo dicen en palabras («sec 60° vale 2»).
- **M4.** `MUNDO1` dice ahora que el x87 guarda π con unas 20 cifras, que falla cerca de los múltiplos de π y que Intel
  aclaró su documentación sin cambiar la instrucción; fuente: Dawson (9 oct 2014) y The Register (10 oct 2014).
- **B1.** `MUNDO4` nombra el GOES-19, casi en el meridiano de Lima (75,2° O), con la NOAA en la fuente. El hecho sigue
  siendo el mismo (no ve más allá de unos 81°): no encontré uno igual de bueno para secante y cosecante, cercano al Perú y
  con fuente (el horizonte desde un cerro ya está usado). **Decidido por la sesión, Gerson revisa después**: si cuenta
  el satélite como repetido con Física, la idea 4 se queda sin un hecho mejor por ahora.
- **B2.** Fuente de `MUNDO5` precisada (mareas semidiurnas en la costa, DHN).
- **Colores:** sin cambios; la comparación con la rama está arriba. **Decidido por la sesión, Gerson revisa después.**
- **Pendiente:** B3 (rótulos apretados en la regla de la idea 3) y B4 (idea 2), por lo dicho en la tabla.

Después de corregir: prueba de la unidad (14 de 14), de la pieza y de la práctica en verde; validador con `calidad: 2`
simulada sin faltas; `chk.js` vuelve a dar 357 de 357. Capturas nuevas de todas las ideas (también las 1, 3, 4 y 5, que
eran anteriores a unos ajustes) en `…/trigonometria-cierre/despues/`.
