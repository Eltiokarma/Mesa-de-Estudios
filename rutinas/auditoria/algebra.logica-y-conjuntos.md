# Auditoría de contenido: «Lógica, conjuntos y juegos lógicos» (algebra.logica-y-conjuntos)

10 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 17, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md`, las 21 lecciones de `docs/metodo/unidad/lecciones-e10-e11.md` y la §4 de
`docs/revision-14-etapas.md`, idea por idea. Propuesta: `docs/etapa17/propuesta-algebra.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/logica-y-conjuntos.js` (rama `claude/etapa-17`): 6 ideas (condicional,
  equivalencias, operaciones, potencia, cuantificadores, certezas) con sus 90 ejemplos, Lee, juego y misión, Predice,
  Mira, regla, «En el mundo», «Así se resuelve» y «Ahora tú», el glosario, `letras` y las tres mesas del laboratorio.
  También su prueba propia.
- La pieza `nucleo/kit/piezas/alg-logica.js` y su prueba.
- La práctica nueva `plantillas/logica-conjuntos-practica/` (18 tipos, `casos.json`, `papel.json` de 8, prueba con
  oráculo) y las viejas `conjuntos` y `logica` con `"rehacer"` (solo su entrada de esta unidad).
- Los bloques compartidos: `prediccionLGC`/`estudiadaLGC` en `nucleo/avance.js` y su prueba; `lgc-01` y `lgc-02` en
  `catalogo/pruebas/verificar.js` y en la reserva de `catalogo/pruebas/algebra.json` (seis errores nuevos).
- La unidad hermana `aritmetica.logica-proposicional` (solo leída, sin tocar): sus Predice y sus «En el mundo».
- La app a 390 px con servidor propio en el puerto 4718 (`--entera --lector`). La máquina estaba muy cargada (el
  catálogo tardaba 8 s): la herramienta de capturas se copió al scratch con esperas largas y reintentos.

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/810348975748/scratchpad/aud-algebra/scripts/`, sin el código
de la unidad: `oraculo.js` lee el texto que ve el alumno, con un analizador de fórmulas propio, conjuntos contados
elemento por elemento y las pistas de la cola probadas en los 24 órdenes; `valida.js` corre el validador con
`calidad: 2` simulada).
- Los 90 ejemplos, a mano desde el texto plano, con cada distractor de los 30 de nivel 3: todos bien (p. ej.
  condicional 11: VFF; 13: con p V, q F y r V, (F ∨ V) → V da V; equivalencias 12: 2 filas; 15: 1 fila;
  operaciones 11: zonas 10, 9, 8, 5, 4, 3, 3 y ninguno 8, con 11, 14 y 29 de sus errores; potencia 11: 2⁵ = 32 con 128
  sin descontar el cruce; 13: 2⁶ − 2 = 62; 14: 2⁴ = 16; certezas 11: Teo, Rosa, Sergio, Vilma; 12: tres órdenes con
  Rosa primera; 13: 6 + 4 + 2 = 12). Una explicación de distractor no daba su cuenta (potencia 13, «5 y 7»).
- Las 6 predicciones (las dos nuevas y las cuatro que quedan): idea 2, la contrarrecíproca coincide en las 4 filas;
  idea 3, 12 + 9 − 5 = 16 armando los dos talleres; idea 4, 2⁴ = 16; idea 6, tres órdenes con Lía antes que Nico y en
  los tres Nico no es primero. Las nuevas: idea 1, de los casos con q falsa solo p falsa deja p → q verdadera; idea 5,
  de Rosa, Luis y Pedro, solo Rosa es de bus y no tarde.
- Las 6 preguntas de «En el mundo» (con las tres nuevas): Filón, a mediodía «si es de día, es de noche» es V → F;
  Hempel, la contrarrecíproca de «múltiplo de 4 → par» (6 tumba a las otras dos); quena −curso: 80 − 30 = 50; cinco
  segmentos: 2⁵ = 32; n² + n + 11: primos de 0 a 9 (11, 13, 17, 23, 31, 41, 53, 67, 83, 101) y 121 = 11 · 11 en n = 10
  (143 = 11 · 13 en n = 11); n² + n + 41 primo de 0 a 39 y 1681 = 41² en 40, comprobado con un script; damas: «100
  partidas no prueban todas».
- 200 semillas de «Ahora tú» y «Así se resuelve» por idea (2400 casos): el oráculo rehace 19 de los 24 tipos (valor,
  valores, condición, equivalente, cuántas V, tautología, cuenta de dos y tres conjuntos, operaciones, cuántos
  subconjuntos, propios, potencia de la unión, afirmaciones con ∈ y ⊂, contraejemplo, cadena, valor de cuantificador,
  certeza, orden y seguro): **0 diferencias** y en las preguntas de opciones una sola opción cumple. Los otros cinco
  (rompe, niega una frase, traduce, niega un cuantificador, parentesco) se leyeron a mano en 35 casos: todos bien.
- La práctica: 3 casos por tipo leídos a mano y los 8 problemas del papel rehechos (VFF; la contrarrecíproca; 27; 8;
  B; 9; 12; en la cola quedan N, L, M, O y M, O, N, L, y lo seguro es «Lía no es la tercera»). Su prueba propia ya
  rehace 400 semillas por idea con su oráculo.
- El validador con `calidad: 2` simulada, 200 semillas: 0 problemas antes y después de las correcciones. Las reglas del
  papel (`herramientas/papel-reglas.js`) sobre las tres plantillas: 0.

## Hallazgos

### Alta (un alumno no puede resolver o aprende algo falso)

Ninguno.

### Media (se traba, duda o ve algo repetido o dudoso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 9, lección 19 | ideas 1 y 5, Predice | La de la idea 1 (Dana sin libro y con carné, ¿rompe?) es la de Aritmética (caja sin etiqueta y con sello). La de la idea 5 (negación exacta de «todos aprobaron») es la de Aritmética («todas las cajas tienen etiqueta»). Quien hace las dos unidades predice dos veces lo mismo. | Otra pregunta de la misma idea que el juego no muestre (decisión de la sesión). |
| M2 | lección 19 | ideas 1, 2 y 5, «En el mundo» | Wason 1968, Shannon 1938 y el 641 de Euler son también los «En el mundo» de Aritmética (ideas 3, 2 y 6). | Tres hechos nuevos, verificados en fuente secundaria seria. |
| M3 | 3, lección 3 | idea 2, «Ahora tú» de tautologías | `p ↔ q` sale como opción en 82 de 4800 casos (y en la mesa 1 del laboratorio) sin que ↔ se presente en la unidad ni en Datos. | Su definición en Datos cuando sale. |
| M4 | 13, lección 12 | idea 2, «Ahora tú» de negar una frase (forma «si») y ejemplo 9 | Los Datos traen `~(p → q) ≡ p ∧ ~q`, que es justo lo que se practica, y solo esa ley: no hay nada que elegir. En las formas «y» y «o» solo va De Morgan, que también delata la forma. | Las dos leyes en las tres formas: el alumno elige. |
| M5 | 10, lección 19 | idea 6, «En el mundo» | «Las damas, revisadas jugada por jugada» y «las damas» sin más: el programa de Schaeffer no revisó las 5 × 10²⁰ posiciones (IEEE Spectrum: unas 10¹⁴) y lo resuelto son las damas inglesas de 8 × 8 (las de 10 × 10 no). | Título sin «jugada por jugada» y «damas inglesas, de 8 × 8 casillas». |
| M6 | 3, 9 | idea 5, ejemplo 15 | Datos: «Contraejemplo de “si p, entonces q”» para ∀x ∈ A: x² > x, que no tiene «si… entonces». | La definición de contraejemplo de un «para todo». |

### Baja (estilo)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| B1 | 5 | idea 3, regla | El código cambiaba «reúne los elementos que» por «reúne lo que están en A»: falta de concordancia. | «reúne a los que están en A, en B o en ambos». |
| B2 | 15 | idea 4, ejemplo 13 | «5 y 7 salen de no devolver bien los dos que se quitaron»: no da su cuenta. | 31 + 1 = 32 = 2⁵; 128 = 2⁷, el doble de 64. |
| B3 | 13 | idea 6, ejemplo 4 | Datos: «Seguro: pasa en todos los órdenes que cumplen las pistas» para una bolsa de caramelos. | «en todos los casos posibles». |
| B4 | 5 | práctica, tipo suf-nec | «¿Qué palabra va en el espacio?» y la respuesta es «ni necesaria ni suficiente». | «¿Qué va en el espacio?». |
| B5 | 15 | idea 4, «Ahora tú» de potencia de la unión | «18 […] así sale 18» no dice la cuenta (16 + 4 − 2). | Queda: el valor es exacto. |
| B6 | 4 | laboratorio, mesa 1 | ↔ en la lista de fórmulas sin definir (mesa sin misión). | Queda: la ficha de la mesa podría decirlo; no se tocó. |

## Lo que está bien y hay que copiar al molde

- Las seis ideas con un mismo objeto de la casa (la biblioteca, los talleres, el carrito, los focos, la cola), dibujado
  con una sola pieza de prueba y los colores por papel (p y A naranja, q y B turquesa, lo pedido violeta), sin verde ni
  carmín: V y F por la letra.
- La prueba propia que rehace «Ahora tú» y «Así se resuelve» en 400 semillas con un analizador de fórmulas propio, y
  las pistas de la cola probadas en los 24 órdenes.
- Los distractores que dicen en qué fila se apartan («con p V, q F, esta da F y aquella V»): el valor exacto del error
  sale del caso.
- La práctica que no repite ninguna Predice (lista `PREDICE` en el generador, ahora con las nuevas).

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `mundo-repetido` | Ningún «En el mundo» repite el hecho de otra unidad (mismo autor y año en `fuente`). Hoy solo lo ve quien lee las dos. | Sí: comparar autor y año de las `fuente` de todas las unidades (falsos positivos: dos trabajos del mismo autor el mismo año). |
| `predice-hermana` | Dos unidades que el catálogo marca como hermanas (mismo tema en dos cursos) no hacen la misma Predice. | A medias: comparar las palabras de las preguntas; marcar para revisión, no fallar. |
| `simbolo-sin-dato` | Un signo lógico o de conjuntos (↔, ⊂, ∈, Δ…) que sale en una opción generada está en Datos, en `letras` o en un momento anterior de la idea. | Sí, con una lista de signos y sus definiciones por unidad. |

## Correcciones (10 dic)

Cada corrección con su prueba (la prueba falla con la versión anterior). Lo que es de Gerson va como «decidido por la
sesión, Gerson revisa después» en `docs/etapa17/propuesta-algebra.md` (decisiones 10 y 11).

| Hallazgo | Qué se hizo | Prueba |
| --- | --- | --- |
| M1 | Idea 1: Predice nueva (nadie rompió la regla y Eva no dejó su carné: no se llevó libro), con la figura de Eva con el libro «no se sabe», su revelado, y una línea en la Mira («Elio está como Eva»). Idea 5: Predice nueva (¿quién basta para tumbar «todos los que llegaron en bus llegaron tarde»?: Rosa), con su cartel y la Mira que dice que el contraejemplo tiene que ser de los que habla la frase. Distractores: LGC-INAC (documentado) y tres hipótesis anotadas. La práctica actualiza su lista `PREDICE`. La marca LGC del avance no cambia (las seis ideas ya estaban en `cambian`). | `logica-y-conjuntos.test.js`: «las Predice…» rehace las dos nuevas; «idea 1, 5 y En el mundo…» comprueba que no preguntan lo de Aritmética. |
| M2 | Idea 1: Filón de Megara (regla del condicional, hace unos 2300 años). Idea 2: la paradoja de los cuervos de Hempel (1945), con la pregunta sobre «múltiplo de 4 → par». Idea 5: n² + n + 41 (Euler, 1772), con la pregunta sobre n² + n + 11. Cuentas con un script; fuentes en el comentario de cada una. | «idea 1, 5 y En el mundo…»: ningún autor y año de `fuente` está en Aritmética. |
| M3 | `casoTauto` agrega la definición de ↔ a Datos cuando una opción la trae. | El validador y el oráculo, 200 semillas (0 casos con ↔ sin su dato). |
| M4 | Negar una frase («Ahora tú», «Así se resuelve» y los ejemplos 8 y 9): Datos con las dos leyes (De Morgan y la negación del condicional) en las tres formas. | Validador en verde; lectura de 20 casos. |
| M5 | Título «Las damas: un empate demostrado» y «damas inglesas, de 8 × 8 casillas»; comentario con IEEE Spectrum (10¹⁴ posiciones evaluadas). | Lectura. |
| M6 | Ejemplo 15 de la idea 5: «Contraejemplo de un “para todo”: un elemento de A que no cumple la condición». | Validador en verde. |
| B1–B4 | Regla de la idea 3 («reúne a los que están en A, en B o en ambos»), cuenta de 5 y 7 en el ejemplo 13 de la idea 4, Datos del ejemplo 4 de la idea 6, «¿Qué va en el espacio?» en la práctica. | Validador (tope de palabras de la regla) y prueba de la práctica en verde. |
| B5, B6 | Quedan (anotadas arriba). | — |

Capturas (139, sin duplicados ni pantallas de error, en `/tmp/claude-0/s/810348975748/scratchpad/aud-algebra/lector`):
se miraron las de las ideas 2, 4 y 5 que el constructor no abrió y las de las Predice y «En el mundo» nuevos. Bien:
nada encimado ni fuera de la tarjeta; la figura de la Predice de la idea 2 y de la 5 dejan un hueco blanco bajo el
dibujo (las notas reservadas), sin daño. En la Predice nueva de la idea 5 el cartel decía «Todos los que llegaron…» y la
pregunta «Todos los alumnos que llegaron…»: se igualó. La voz de la Predice de la idea 1 («¿Qué le habría pasado a Eva
con un libro en la mano?») guiaba demasiado: pasó a «Piensa en los dos casos posibles de Eva: con libro y sin libro».
Ecuaciones a 390 px (`ecuaciones-ancho`, copia con esperas largas): 65 pantallas, 328 renglones, todo cabe.

Pruebas: `contenido/teoria/algebra/logica-y-conjuntos.test.js` (12, en verde), `nucleo/kit/piezas/alg-logica.test.js`,
`plantillas/logica-conjuntos-practica/generador.test.js` (en verde), validador con `calidad: 2` simulada en 200 semillas
(0 problemas), oráculo propio en 200 semillas (0 diferencias), reglas del papel (0).
