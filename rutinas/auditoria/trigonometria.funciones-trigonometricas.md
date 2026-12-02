# Auditoría de contenido: «Funciones trigonométricas» (trigonometria.funciones-trigonometricas)

1 dic 2026. Auditor externo del cierre delegado (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones del autor: `docs/etapa11/propuesta-trigonometria.md` (§9).

**Qué se revisó.**
- La teoría `contenido/teoria/trigonometria/funciones-trigonometricas.js` (v0.2.0, sin `calidad: 2`): las 6 ideas con
  sus momentos, los 90 ejemplos, «Ahora tú» y «Así se resuelve», el glosario y los seis «En el mundo».
- La pieza nueva `nucleo/kit/piezas/trig-fn.js` y su prueba; la práctica `plantillas/trig-funciones/` (18 tipos,
  `casos.json` con 36 casos y `papel.json` con 8 problemas); `tri-22` y `tri-23` de la prueba del curso; `prediccionFT` y
  `estudiadaFT` de `nucleo/avance.js`; la fila de `trig-extremos` en `nucleo/repaso-tipos.js`.
- La app a 390 px con `--entera` (servidor propio, puerto 4545): 48 momentos y 90 tarjetas en
  `/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e11/trigonometria-cierre/lector/`
  (antes) y `…/trigonometria-cierre/despues/` (con las correcciones). La herramienta de capturas se copió al scratchpad
  con más espera (90 s por pantalla): la máquina estaba cargada. Ninguna captura repetida ni con la pantalla de error.

**Cuentas rehechas aparte** (sin el código de la unidad; scripts en el scratchpad `e11/trigonometria-cierre/`):
- `n3.py` (numpy): las 30 respuestas de nivel 3 de los ejemplos y las 5 predicciones con números, por barridos de x,
  búsqueda del menor corrimiento que repite la función y conteo de cortes. 34 de 34 bien.
- Los otros 60 ejemplos (niveles 1 y 2) se revisaron a mano, con cada distractor explicado contra su valor.
- `chk200.py`: «Ahora tú» y «Así se resuelve», 200 semillas por idea (2400 casos). La pregunta se traduce a una función
  de x desde su texto; el periodo sale de buscar el menor corrimiento, el rango de un barrido de 400 000 puntos, el
  dominio de evaluar cada opción, los cortes de contar cambios de signo. 2400 de 2400 bien (30 avisos del script eran
  dos ceros a 10⁻⁴ que el redondeo contaba dos veces: los ceros de 1 + cos x y 1 + sen x, revisados a mano).
- Los 36 casos de `casos.json` y los 8 problemas del papel, a mano (cortes de cos x = −√2/2 en [0; 5π]: 5; tramos con
  cuenta; cuadráticas en u con su vértice). `tri-22` y `tri-23`, formas A y B.
- Los seis «En el mundo», contra fuente (abajo).
- Validador con `calidad: 2` simulada y 200 semillas: 0 faltas antes y después de corregir.

## Verificación de los hechos del mundo

| Hecho | Qué se comprobó | Resultado |
| --- | --- | --- |
| Lueg, 1936 | Patente US 2 043 416, «Process of silencing sound oscillations», de Paul Lueg, concedida en 1936 (solicitud alemana de 1933, en EE. UU. de 1934): micrófono y altavoz que emiten la onda opuesta. Hay una disputa de prioridad con Coandă (semanas antes), que el texto no contradice: dice «la patentó», no «la inventó primero». | Cierto |
| Horas de luz | Cálculo astronómico propio (refracción −0,833°, declinación ±23,44°): Puno (15,84° S) 11 h 11 min y 13 h 4 min; Lima (12,05° S) 11 h 25 min y 12 h 50 min. Coincide con sunrise-sunset.org y time.now (Puno: 11 h 11 min el 21 jun y 13 h 4 min el 21 dic de 2026). WeatherSpark no se pudo abrir desde la sesión (red cerrada). | Cierto; la cuenta de Lima no calzaba (media) |
| 60 Hz y 120 parpadeos | El SEIN opera a 60 Hz (CEPAL, sobre el COES). El parpadeo al doble de la frecuencia de la red es el de IEEE 1789. | Cierto |
| Lente del celular | Proyección rectilínea: distancia = f · tan θ; en 90° la tangente es infinita y un lente rectilíneo no llega a 180°. Los ojo de pez (f · θ, f · sen θ…) sí pasan de 180° (patente US 8 638 507). El texto decía «lente común» y «nunca llega a 180°»: un ojo de pez también es común en celulares de acción. | Impreciso (media): corregido a «rectilíneo» |
| Hiram Bingham | Unos 8 km de Aguas Calientes a la ciudadela, en zigzag desde 1948; de unos 2040 m a 2430 m, unos 400 m. Un tramo que sube Δh con inclinación α (medida desde la horizontal) mide Δh/sen α = Δh · csc α; con 8 km y 400 m, csc α ≈ 20 (pendiente media del 5 %). La cosecante sí explica el largo. | Cierto; faltaba decir desde dónde se mide el ángulo |
| Heladas de Puno | SENAMHI: la temperatura mínima «generalmente se da en horas de la madrugada». «Justo antes de que salga el Sol» es lo usual en meteorología, pero SENAMHI no lo dice así. | Se suavizó a «de madrugada, cerca de la salida del Sol» |

## Hallazgos

### Alta

Ninguna. Ninguna respuesta, predicción ni caso está mal.

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 10, 13 | idea 2, «En el mundo» (Lima) | Con los datos de la pregunta (12 h 8 min y 12 h 50 min) sale 11 h 26 min; la correcta decía 11 h 25 min (el lector en frío lo encontró). | La correcta pasa a «unas 11 h 26 min» y el porqué dice que medido es 11 h 25 min por el redondeo. Fuente cambiada a la que sí se pudo comprobar. |
| M2 | 10 | idea 4, «En el mundo» | «Un lente común nunca llega a 180°»: es cierto solo para lentes rectilíneos. | Se habla de lentes rectilíneos («los que dejan rectas las líneas rectas») y se dice que los ojo de pez sí pasan de 180°. |
| M3 | 3 | idea 5, «En el mundo» | En el pan el ángulo se mide desde la vertical (secante); en la carretera, desde el suelo (cosecante). No se decía. | Una oración lo dice. |
| M4 | 3 | ejemplos 4.5 y 4.14, Lee de la idea 4 | «Gira x desde la dirección de la pared»: no se sabe si x = 0 apunta a la pared o va paralelo. | «Con giro 0, el haz da de frente a la pared, a la altura de la lámpara», en Lee y en los dos ejemplos. |
| M5 | 13 | ejemplo 4.14 | La correcta decía «De π/3 a π/2»: en π/3 la altura es justo √3, no «más de √3». | «Entre π/3 y π/2, sin los bordes»; el resuelto dice por qué ninguno cuenta. |
| M6 | 13 | «Ahora tú» de amplitud (idea 2), ejemplos 1.8 y 3.8, papel de `trig-funciones` | Los datos daban la respuesta: «la amplitud es \|A\|», «el punto está en (1/2; √3/2)», «el periodo es 360° entre \|B\|». | Datos con herramientas: la línea media y qué es la amplitud; el triángulo de 30° y 60°; la fórmula en radianes y 2π rad = 360°. |
| M7 | 3 | ejemplos 2.9, 2.11, 2.14, 5.12, 6.7 | Los resueltos hablan de «A negativa» y el ejercicio no presenta A. | «El seno va multiplicado por −9, un número negativo…»; títulos «con un menos adelante». |
| M8 | 1, 8 | pestaña «Ejemplos» | 9 de 90 tarjetas con dibujo; las unidades vecinas con `calidad: 2` traen 69 de 90 (Circunferencia) y 60 de 75 (Reducción). | 80 de 90 con figura, todas del planteamiento (objeto, función de base de los datos o el tramo de x), con prueba de que ninguna escribe la respuesta. |
| M9 | 1 | pieza `trig-fn` (bicicleta y lámpara) | El plato, el piñón y la cadena no se reconocían; la lámpara era un círculo con un palo y solo se veía un haz. | Plato dentado con biela y pedal, piñón dentado (más chico con B grande) y cadena, con nombres; lámpara con pie, cabeza de dos focos y dos haces de luz. |
| M10 | 4 | juegos de las ideas 1, 3, 4 y 5 | El control va en grados y la gráfica en radianes, sin puente. La app no deja rotular el control con las dos unidades. | La marca carmín de x en el eje de la gráfica lleva el giro en grados («30°» sobre π/6). |
| M11 | 8 | «Así se resuelve» de la idea 6 (y planos calculados de las ideas 2, 4 y 5) | El eje x cruzaba en y = 1 cuando el rango no incluía el 0. | Todo plano calculado incluye el 0; prueba en 60 semillas. |

### Baja

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| B1 | 8 | pieza: rótulos | «2√3/3» quedaba pegado a «grosor»; «sen(x/2)» y «cos(x/5)» tapaban el «1» del eje; «−π/2 −π/4» salían apretados. | Margen de 4 px entre rótulos y ocho lados más alejados si no hay sitio; rótulos de la suma lejos del eje; marcas del eje x con más aire. |
| B2 | 12 | idea 6, juego | La franja carmín del tramo de x no se explicaba. | Consigna y leyenda nombran las dos franjas. |
| B3 | 9 | idea 6, regla | La segunda ecuación («u = sen x: −1 ≤ u ≤ 1») era de otro caso. | Sigue el mismo tramo: u en [1/2; 1], 2u + 1 en [2; 3]. |
| B4 | 1 | idea 1, Lee | El texto decía que P empieza a la altura del eje y el dibujo la tenía a 50°. | El arco carmín marca el giro x desde la derecha; el texto lo dice. |
| B5 | 6 | idea 4, Mara | «Donde el denominador vale 0» en Mira sin fracción a la vista; «para el periodo, divide π» en «Ahora tú» que pregunta el dominio. | Frases sin el denominador ni el periodo. |
| B6 | 4 | idea 4 | La cotangente estaba solo en el paso 4 de Mira. | También en la figura de la regla, discontinua. |
| B7 | 5 | Predice de la idea 3 | «donde B = 1/2» y la opción con letra B. | La pregunta dice «x va multiplicado por 1/2»; el `siFuera` nombra el número. Las letras A–D de las opciones las pone la app. |
| B8 | — | `docs/investigacion/trigonometria-ideas-erroneas.md` | Las hipótesis FUN-*, PER-*, TAN-*, SEC-* de la unidad (unas 40) no están en el informe de errores; solo en la cabecera de la unidad y en la propuesta, como hicieron TRCT-* en Circunferencia. | No se tocó (no es archivo del auditor). Conviene una tabla de hipótesis de aula en el informe. |

Distractores: los de las predicciones salen de TR11, TR12, TR18, TR19, TR20 (parciales o hipótesis del informe), de
F-RAN de Weber (2005) como FUN-RANGO-FUERA y de hipótesis de aula declaradas. Dos usos de TR12 estiran el código («el
máximo donde está el mínimo» y «empieza en −1»): son errores de signo, cercanos a «el seno sin signo», y su `siFuera`
explica el error real. El respaldo se dice honesto: ningún código se presenta como documentado sin serlo.

Colores: coinciden con Circunferencia trigonométrica (θ/x carmín; sen, tan y csc naranja; cos, cot y sec turquesa;
violeta para lo que se pide; sin verde). La prueba de la unidad lo comprueba.

## Lo que está bien y hay que copiar al molde

- La pieza que pone el objeto a la izquierda con la misma escala vertical y una raya que lleva la altura a la gráfica.
- La prueba propia que recalcula «Ahora tú» leyendo el texto de la pregunta (no los parámetros del generador).
- Las predicciones que el juego no puede mostrar (el control no llega al caso), declaradas en un comentario por idea.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `eje-en-cero` | Todo plano de una pieza de gráficas con el eje x dibujado tiene y = 0 dentro de su rango, o lo avisa. | Sí: mirar `datos.y` de cada figura y semilla. |
| `unidad-control` | Si un control va en grados y la figura en radianes, la figura o la lectura muestran las dos medidas. | En parte: `unidad: '°'` con `x.cada` en la pieza. |
| `ejemplos-con-figura` | En una rama, la proporción de ejemplos con figura no baja mucho de la de sus unidades vecinas. | Sí: contar `figura`. |
| `datos-definicion-respuesta` | Un dato que define lo que se pregunta («la amplitud es \|A\|» cuando se pide la amplitud) cuenta como `datos-respuesta`. | En parte: buscar el sustantivo de la pregunta en los datos con «es». |

## Correcciones (1 dic)

Todo lo medio y lo bajo se corrigió, salvo B8 (fuera del alcance del auditor). Cada cambio tiene su prueba en
`contenido/teoria/trigonometria/funciones-trigonometricas.test.js` (15 pruebas nuevas, al final) o en
`nucleo/kit/piezas/trig-fn.test.js` (4 nuevas), escritas para fallar con la versión anterior.

- M1: Lima 11 h 26 min, con el porqué del redondeo; prueba que la correcta sale de los números de la pregunta.
- M2: lentes rectilíneos y ojo de pez; prueba de texto.
- M3: «desde el suelo» frente a «desde la vertical»; prueba de texto.
- M4, M5: giro 0 en Lee y en 4.5 y 4.14; correcta «Entre π/3 y π/2, sin los bordes»; prueba.
- M6: datos nuevos en «Ahora tú» de amplitud (400 semillas sin «|A|»), en 1.8 y en 3.8; el generador de
  `trig-funciones` y su papel, regenerado con `node herramientas/papel-generador.js trig-funciones`.
- M7: resueltos y títulos sin «A negativa»; prueba.
- M8: 71 figuras nuevas (80 de 90); prueba de que hay al menos 60, de que ninguna escribe la respuesta y de que toda rueda
  cabe a la izquierda de la gráfica (la de 7 m de radio del ejemplo 2.12 se salía con el primer encuadre). Los tramos de la
  idea 6 van sin la curva (con ella se leería la respuesta en la cuadrícula).
- M9: pieza con plato, piñón, cadena, lámpara con pie y dos haces; pruebas de la pieza.
- M10: marca de x con los grados; prueba en los cuatro juegos.
- M11: los planos calculados incluyen el 0; prueba en 60 semillas por idea.
- B1 a B7: hechos como dice la tabla; B1, B2, B3, B4, B5, B6 con prueba.

Decidido por la sesión, Gerson revisa después: la marca en grados sobre el eje (en vez de cambiar el control a
radianes, que la app no permite rotular); los dibujos de plato, piñón y lámpara siguen siendo de prueba.

Pruebas: la de la unidad (26), la pieza (8), `trig-funciones`, `trig-extremos`, `circunferencia-trig`, `nucleo/avance`
y `catalogo/pruebas`: en verde. Validador con `calidad: 2` y 200 semillas: 0 faltas.
