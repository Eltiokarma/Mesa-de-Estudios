# Auditoría de contenido: «Tablas, gráficos y suficiencia de datos» (razonamiento-matematico.tablas-graficos-y-suficiencia)

10 dic 2026. Auditor externo de cierre (`docs/metodo/unidad/cierre-delegado.md`, con `5-auditor.md` y `6-correcciones.md`),
que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa16/propuesta-razonamiento-matematico.md` (con «Estado al
cerrar el constructor»). La unidad está en la rama `claude/etapa-16`, sin `calidad: 2`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/tablas-graficos-y-suficiencia.js`: las 6 ideas con sus momentos
  (Lee, Juega, Predice, Mira, regla, «En el mundo»), los 90 ejemplos, «Ahora tú» y «Así se resuelve» (600 y 200 semillas
  por idea), letras, glosario (20 términos) e historia.
- La práctica `plantillas/rm-datos-ideas/` (18 tipos, `casos.json`, `papel.json`); `tablas-graficos` y `rm-planteo` solo en
  lo que toca a esta unidad (papel al día). La pieza `nucleo/kit/piezas/rm-datos.js`, los ítems tg-01 y tg-02 de
  `catalogo/pruebas/razonamiento-matematico.json` y el bloque TG de `nucleo/avance.js`.
- La app a 390 px con `--entera` (servidor propio en el puerto 4715).

**Cuentas rehechas aparte.**
- A mano, los 30 ejemplos de nivel 3 con cada distractor (casillas cruzadas, sectores sin ángulo, porcentaje de un
  porcentaje y aumento, ganados de un equipo, marcador de un triangular, suficiencia por casos), las 6 predicciones y las
  6 preguntas de «En el mundo» (5,5 ÷ 19,9 = 27,6 %; 5,5 ÷ 25,4 = 21,7 %; 24 × 90 ÷ 360 = 6 h; 2 × 172 = 344; 18 − 15 = 3).
- En Python (`rehacer.py` en el scratchpad de la sesión, `razonamiento-matematico/aud/`), leyendo solo el texto que ve el
  alumno, 651 ejercicios de «Ahora tú» y «Así se resuelve» de los tipos que se resuelven con el enunciado (dos grupos con
  su porcentaje, «de ellos», aumento, ganados, empates, partidos, casillas cruzadas): 651 bien, ninguna otra opción
  coincide. Los tipos que se leen en la figura los rehace la prueba de la unidad desde los datos de la figura (fuerza
  bruta de tablas, marcadores y casos), que corrí en 300 y 150 semillas.
- La práctica: los 8 problemas del papel a mano y los 18 casos con la prueba del generador; tg-01 y tg-02 a mano (35 %,
  65 %, 4 y 2 empates, con cada distractor).
- Validador con `calidad: 2` simulada, 200 semillas: sin hallazgos (antes y después de las correcciones).

## Hallazgos

| # | Gravedad | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- | --- |
| 1 | Alta | 13 y 5 (fuga de forma) | `tPartido`, idea 5, «Ahora tú» | La correcta (los goles de un partido) era la menor de las cuatro en 182 de 200 semillas: todos los errores suman de más. | Errores reales que quedan por debajo: dividir entre 2 (T22) y repartir el total entre los tres partidos (T09), con `ordenAhora`. |
| 2 | Alta | fuga de forma | `tQuePct` y `tDeEllos`, idea 3 | El porcentaje de una barra y el «de ellos» eran siempre la menor de las opciones. | `sin-100` (no multiplica por 100, T03) y `otra-parte` (el porcentaje de la otra parte, T01) delante en «Ahora tú». |
| 3 | Media | fuga de forma | `tCasilla` (idea 5), `tFila` y `tGeneral` (idea 1) | La correcta era la menor en 52 %, 52 % y 60 % de las semillas (azar 25 %). | «vecina» (copia otra casilla, T02) y orden de «Ahora tú» que pone primero los errores que pueden quedar por debajo. |
| 4 | Media | fuga de forma (práctica) | `plantillas/rm-datos-ideas/generador.js` | Con cinco alternativas, la correcta era la menor en 90 % («partido»), 83 % («deellos»), 62 % («casilla»), 55 % («sector»), 54 % («general») y 43 % («empates»). | Los mismos errores reales que en la teoría, más «el porcentaje del círculo» (g ÷ 3,6, T03) en «sector» y E par en 65 % de los empates. |
| 5 | Media | texto crudo | idea 3, tipo «juntar», ejemplo 8 y semillas | «el 32.5 %» y «32.5 × 40 ÷ 100» con punto decimal (el enunciado y la cuenta usaban el número crudo). La prueba de la unidad no lo veía. | `num()` en el enunciado, la cuenta y los `siFuera` de `tJuntar`; la prueba de texto crudo busca «\d.\d». |
| 6 | Media | 13 (cuenta del distractor) | `tEquipo`, idea 4, ejemplos 12 y 14 y «Ahora tú» | «4» y «3» se explicaban como «cree que todos los puntos son de victorias», pero 14 ÷ 3 y 10 ÷ 3 no son enteros: el valor era la parte entera, sin decirlo. | El `siFuera` y el resuelto dicen «caben 4 victorias y sobran 2 puntos»; en la práctica, igual. |
| 7 | Media | 10 y texto | `tDos` y `tUna`, idea 6, ejemplo 11 y semillas | «II solo: (1, 12) da -11; (2, 11), -9»: casos con «cuántos más» negativos, con guion en vez de signo menos. | Los casos que se muestran tienen respuesta positiva; si no hay dos así, el caso no se usa (`malo6`). |
| 8 | Media | 13 («En el mundo» regala) | idea 6, «En el mundo» | El segundo párrafo decía «con dos estaciones… todavía quedan dos lugares posibles», y la pregunta era justo esa. | El párrafo dice que cada estación traza su círculo y que se usan al menos tres; cuántos cruces dejan dos lo deduce el alumno. |
| 9 | Media | 10 (hechos del mundo) | ideas 1 y 3, «En el mundo» | Las cifras del INEI (Puno 2017: cerca de 1 173 000 y 631 000; educación superior 19,9 % y 25,4 %) no se pudieron abrir en la fuente: el sitio del INEI y los de Minedu y el Congreso no cargan desde la sesión. Un buscador confirma el 19,9 % de 2007; un agregador da otra cifra urbana (sobre la población total, no la censada). | Quedan como aproximadas («cerca de», «alrededor de», «valores aproximados» en la fuente). Gerson comprueba en la publicación del INEI. |
| 10 | Baja | concordancia | `respuestaDe` | Con 1 la respuesta salía sin unidad («1», ejemplos 2 y 8 de la idea 5) para no escribir «1 goles». | Unidad en singular: «1 gol», «1 partido», «1 empate». |
| 11 | Baja | concordancia | `ej()`, idea 4, ejemplo 15 | «1 son los partidos empatados». | «1 es el número de partidos empatados». |
| 12 | Baja | claridad | idea 6, pregunta por el total | «¿Cuántos hay en total, entre los dos?» (y con monedas, «Cuántos»). | «¿Cuántos animales / útiles / vehículos hay en total?», «¿Cuántas monedas hay en total?». |
| 13 | Baja | molde §3 | ideas 2, 3 y 4, nivel 3 | Tres ejemplos de nivel 3 traen 4 alternativas (A a D) y los demás 5: el error que faltaba no daba un número limpio. | Se deja: la letra se reparte igual (6 de cada una). Anotado. |

No encontré figuras que escriban la respuesta, letras sin presentar, colores cruzados ni Datos con el paso hecho: las
pruebas de la unidad y el validador los cubren y las capturas lo confirman. En suficiencia, las opciones fijas de examen
están repartidas: en «Ahora tú» ninguna es la correcta más de 34 de cada 100 veces que sale, y la más larga y la más
corta no pasan del 35 %. En la práctica, «Ni con los dos datos» y «Cada dato alcanza» no son nunca la correcta en los tipos
«dos» y «combinada», pero sí en «redundante»; sumados los tres tipos, ninguna opción pasa del 27 % (azar 20 %). Lo dejo así.

## Lo que está bien y hay que copiar al molde

- Los ejemplos, «Así se resuelve» y «Ahora tú» salen del mismo tipo con parámetros (regla 1), y la prueba de la unidad los
  resuelve desde la figura por fuerza bruta, sin el código de la unidad.
- La suficiencia se decide por casos enteros y fuerza bruta, y la respuesta se reparte por semilla (`meta6`).
- `distintos()` descarta solo los distractores a menos del 2 % y los que repiten otra opción.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `fuga-valor` | En «Ahora tú» numérico, por tipo, la correcta no es la menor ni la mayor de las opciones más de 4 de cada 10 veces. | Sí: se mide en 200 semillas; las pruebas nuevas de la unidad y de la práctica ya lo hacen. |
| `decimal-punto` | Ningún número con punto decimal en lo que ve el alumno («32.5 %»). | Sí: «\d\.\d» fuera de «5.º»; `texto-crudo` no lo mira. |
| `mundo-regala` | Ningún párrafo de «En el mundo» trae la frase que responde su pregunta. | En parte: comparar la opción correcta con los párrafos (palabras y números en común). |
| `respuesta-sin-unidad` | Una respuesta de 1 lleva su unidad en singular. | Sí. |

## Correcciones (10 dic)

Cada corrección con su prueba, que falla con la versión anterior.

- **1 a 3 (fugas por valor en la teoría).** Un caso puede traer `ordenAhora`: «Ahora tú» toma sus tres distractores en ese
  orden y los ejemplos siguen con el de `errores` (no cambian sus alternativas ni sus letras). Errores nuevos, todos con su
  cuenta en el `siFuera`: `mitad` (T22) y `tercio` (T09) en el partido; `sin-100` (T03) en el porcentaje de una barra;
  `otra-parte` (T01) en «de ellos»; `vecina` y `vecina-2` (T02) en la casilla de goles; `vecina` en «general». Después,
  en 600 semillas, la correcta es la menor como mucho en 37 % (casilla de la tabla del quiosco) y 35,5 % (casilla de
  goles), y en los demás tipos entre 0 y 32 %. Prueba nueva en la unidad: «“Ahora tú” numérico (600 semillas): en cada
  tipo, la correcta no es la menor ni la mayor más de 4 de cada 10 veces» (antes fallaba con 182 de 200).
- **4 (práctica).** Los mismos errores en `rm-datos-ideas` (más `g ÷ 3,6` en «sector» y E par en el 65 % de los empates);
  `papel.json` regenerado (cambian 3 líneas de alternativas). Ahora la correcta es la menor como mucho en 39 % (partido,
  con 5 alternativas). Prueba nueva en `generador.test.js` (≤ 40 % por tipo, 400 semillas). Los 18 casos no cambiaron de
  entrada ni de respuesta (comprobado).
- **5.** `num()` en `tJuntar`; la prueba de texto crudo busca también «\d.\d».
- **6.** `siFuera` y resuelto con «caben N victorias y sobran R puntos»; igual en la práctica.
- **7.** `dosCasos` prefiere casos con respuesta positiva y `malo6` descarta el caso si no los hay. En 600 semillas de
  «Ahora tú» y «Así se resuelve», ningún número negativo (antes 2). El ejemplo 11 muestra ahora «(7, 6) da 1; (8, 5), 3».
- **8.** Segundo párrafo de «En el mundo» de la idea 6 reescrito.
- **9.** Sin cambio en el texto: ya dice «cerca de» y «alrededor de», y la fuente, «valores aproximados» o «redondeadas».
  Decidido por la sesión, Gerson revisa después contra la publicación del INEI.
- **10 a 12.** Hechos (singular con 1, «es el número de partidos empatados», preguntas por el total con su sustantivo).
- **13.** Se deja.

Pruebas en verde: la de la unidad (11), `rm-datos` (pieza), `rm-datos-ideas` (8), `catalogo/pruebas/pruebas.test.js`,
validador con `calidad: 2` simulada en 200 semillas (0 hallazgos) y reglas del papel con la marca simulada en
`rm-datos-ideas`, `tablas-graficos` y `rm-planteo` (0). `herramientas/papel-generador.test.js` falla solo por
`trig-multiples`, que no es de esta unidad (el «papel que no está al día» que se vio en otra corrida). Ninguna prueba
exige que la unidad no tenga `calidad: 2`.
