# Propuesta de ideas: «Suma y diferencia de ángulos»

`trigonometria.arcos-compuestos` · Etapa 15 del plan de calidad, segunda unidad de la rama «Identidades» · fases 1 a 5 con
criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, con las lecciones de `lecciones-e10-e11.md`) · 10 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad. Las dudas van como **decisiones tomadas** (sección
9), cada una con su motivo y la opción descartada. No hay ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e, 4f, 4h a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), las
decisiones de las etapas 2 a 5, la propuesta de «Identidades fundamentales» (`docs/etapa14/propuesta-trigonometria.md`) y
su idea 1 entera en código, con sus ayudas, glosario, laboratorio y la lista de sus pruebas; las piezas `trig-plano`,
`trig-pos`, `trig-ct` y `trig-vista`; la teoría actual de esta unidad (v0.1.0); su ficha del catálogo; sus plantillas
(`identidades-trig`, `trig-angulos-verticales`, `trig-identidades`); la investigación de ChatGPT
(`docs/investigacion/etapa15/trigonometria.arcos-compuestos.md`, por secciones; todo recalculado); las cuatro preguntas de
San Marcos de la unidad (`docs/datos/admision-unmsm.csv`) y la lista de hechos ya usados en «En el mundo» del curso.

---

## Lo que pregunta la admisión

**Catálogo:** UNI, semana 7; San Marcos, tema 8. **San Marcos, admisión 2019-I a 2027-I:** cuatro preguntas de la unidad:
una **condición entre tangentes de tres ángulos que suman 90°** (2019-I), la **tangente de una suma en un cuadrado con un
punto medio** (2019-II) y dos veces el **ángulo con que se ve un objeto elevado**, que es la tangente de una diferencia
(2021 y 2023-I). **UNI 2019-1, pregunta 33** (de la investigación): el seno de una suma desde razones y cuadrantes.
**CEPRE-UNI 2026-2, sesión 7.1:** razones de sumas y diferencias, tres ángulos e identidades auxiliares.

Pesa: **la tangente de la suma y de la diferencia** (tres de cuatro en San Marcos), **el seno y el coseno de la suma
desde razones con su cuadrante**, **reconocer una fórmula escrita al revés** (sen 20° cos 10° + cos 20° sen 10°),
**tres ángulos con suma conocida** y **el máximo de a sen x + b cos x**.

---

## 0. Qué tiene hoy la unidad y qué se queda o sale

1. Cuatro ideas (`seno-suma`, `tangente-suma`, `una-sola-onda`, `tres-angulos`) sin Lee, misión, leyenda, aprendizaje,
   actividad, ejemplos, «Así se resuelve», «En el mundo» ni datos en los ejercicios.
2. **Punto 1:** ninguna idea abre con un objeto: rayos en un plano, dos curvas en ejes, un triángulo suelto.
3. **Colores contra la rama:** α naranja, β turquesa, piezas de la altura en verde. La rama decidió: los ángulos en
   carmín, lo vertical (sen, tan) naranja, lo horizontal (cos) turquesa, sin verde.
4. La idea 1 junta seno y coseno, suma y diferencia: cuatro fórmulas en una sola regla.
5. «Ahora tú» no llega a nivel de examen: no hay cuadrantes, ni fórmula al revés, ni ángulo de observación.
6. La práctica de la ficha no es por idea: `trig-identidades` es de ángulo doble y triple (dos tipos sueltos de esta
   unidad), `trig-angulos-verticales` no trae datos y la escena `identidades-trig` mezcla tres unidades.

**Se quedan:** los cuatro `id`, las tres mesas del laboratorio con sus `id` (`suma-diferencia`, `tangente-fina`,
`ondas-libres`), redibujadas con los objetos y los colores nuevos, y la historia (Ptolomeo). **Entra**
`coseno-diferencia`. **Cambia el orden:** `tres-angulos` pasa antes de `una-sola-onda`, porque sale de la tangente.

---

## 1. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `seno-suma` | El seno no se reparte | sen(α + β) = sen α cos β + cos α sen β: cada seno por el coseno del otro; nunca sen α + sen β. |
| 2 | `coseno-diferencia` (nueva) | El coseno y las restas | cos(α + β) = cos α cos β − sen α sen β; para restar, β cambia de sentido y cambia el signo del medio. |
| 3 | `tangente-suma` | La tangente y su denominador | tan(α ± β) = (tan α ± tan β) / (1 ∓ tan α tan β); si el denominador da 0, la tangente del total no existe. |
| 4 | `tres-angulos` | Tres ángulos que suman 180° | Si A + B + C = 180°, la suma de las tres tangentes es su producto; si suman 90°, los productos de a dos suman 1. |
| 5 | `una-sola-onda` | Dos aportes, una sola diagonal | a sen x + b cos x = R sen(x + φ), con R = √(a² + b²): va de −R a R, no hasta a + b. |

**Por qué este orden.** La 1 construye el seno de la suma con dos tramos de altura; la 2 repite la construcción con el
avance y deduce las restas con el giro al revés; la 3 divide las dos anteriores; la 4 aplica la 3 a tres ángulos con
suma conocida; la 5 lee la fórmula de la 1 al revés para juntar dos aportes en uno.

**Lo que se da por sabido** (`requiere`: «Identidades fundamentales», que trae toda la rama): la circunferencia de
radio 1 con sen x como altura y cos x como avance, los signos por cuadrante, los valores notables, tan x = sen x / cos x,
sen²x + cos²x = 1 y el triángulo rectángulo (cateto = hipotenusa por el seno o el coseno; va en «Lee» y en los datos).
**Lo que no entra:** ángulo doble, mitad y triple (sen 2x no se nombra; α + α se evita), transformaciones de suma a
producto y ecuaciones.

---

## 2. Objeto de la primera pantalla (piezas sin cambios; dibujos de prueba)

| Idea | Objeto | Pieza | Qué mide del objeto |
| --- | --- | --- | --- |
| 1 | Una rueda de la fortuna de radio 1: la canastilla P gira α y después β | `trig-pos`, rueda | La altura real de P y la «torre» de las dos alturas sueltas |
| 2 | La misma rueda: el avance de P, que puede girar hacia adelante o de regreso | `trig-pos`, rueda | El avance real y las dos piezas, cos α cos β y sen α sen β |
| 3 | Una lámpara frente a una pared a 1 m: la mancha T sube con cada giro | `trig-ct`, pared | La altura de la mancha, tan(α + β), y la suma de las dos alturas sueltas |
| 4 | Un banderín triangular de cartulina con sus tres esquinas | `trig-plano` | Las tangentes de sus tres ángulos: su suma y su producto |
| 5 | Un ropero echado que se para girando sobre una esquina | `trig-plano` | La altura de su esquina más alta: el aporte del largo y el del fondo |

El banderín y el ropero se dibujan con segmentos de `trig-plano` (sin pieza nueva); si no se reconocen, son los primeros
que Gerson cambia (§9).

## 3. Misión de «Juega»

| Idea | Control | Misión | Se cumple con |
| --- | --- | --- | --- |
| 1 | α de 10° a 50° y β de 10° a 40°, de 10° en 10° | Lleva la canastilla a lo más alto de la rueda | α + β = 90° |
| 2 | α de 20° a 80°, β de 10° a 60°; sentido: avanza o regresa | Con el giro de regreso, deja el avance en 1 | regresa y α = β |
| 3 | α y β de 5° a 40°, de 5° en 5° | Deja la mancha a 1 m de altura con los dos giros | α + β = 45° |
| 4 | A y B de 30° a 80°, de 5° en 5° (C es lo que falta para 180°) | Arma el banderín con las tres tangentes iguales | A = B = 60° |
| 5 | x de 0° a 30°, de 5° en 5° (ropero de 2 m por 1,5 m) | Levanta el ropero hasta que su largo aporte 1 m de altura | x = 30° |

## 4. La predicción de cada idea

Ninguna se ve en el juego.

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | La canastilla está en 60°, a 0,87 de altura, y gira 60° más. ¿A qué altura queda? | A la misma, 0,87 | 1,73, el doble (TR16); más alta, sin llegar al doble (COMP-MONOTONA, hip.) |
| 2 | Con α = 60° y β = 30° la canastilla llega a 90°: avance 0. ¿Qué cuenta da 0? | cos 60° cos 30° − sen 60° sen 30° | la misma con «+» (COMP-SIGNO, hip.); cos 60° + cos 30° (TR16); sen 60° cos 30° − cos 60° sen 30° (COMP-CRUCE, hip.) |
| 3 | La lámpara gira 60° y después 30°. Cada giro solo da mancha (1,73 m y 0,58 m). ¿Dónde cae con los dos? | En ningún punto: el haz queda paralelo a la pared | 2,31 m, la suma (TR16); muy arriba, pero cae (COMP-DOMINIO, hip.) |
| 4 | En un banderín, tan A = 2 y tan B = 3. ¿Cuánto vale tan C? | 1 | 5, la suma (TR16); 6, el producto (COMP-PROD, hip.); −1 (COMP-SUPLEMENTO, hip.) |
| 5 | El ropero de 2 m por 1,5 m está echado; el techo, a 2,4 m. ¿Se puede parar girándolo sobre su esquina? | No: en el giro la esquina llega a 2,5 m | Sí: nunca pasa de 2 m (COMP-EXTREMOS, hip.); no: llega a 3,5 m (COMP-SUMA-AB, hip.) |

## 5. Tabla de letras (va también en el campo `letras`)

| Letra | Significado en toda la unidad |
| --- | --- |
| α, β | el primer giro y el segundo giro (dos ángulos) |
| θ | un ángulo que se pide, como el ángulo con que se ve un objeto |
| A, B, C | los tres ángulos de un triángulo (o tres ángulos con suma conocida) |
| x | el ángulo que cambia en a sen x + b cos x: la inclinación del ropero |
| a, b | los coeficientes del seno y del coseno: el largo y el fondo del ropero |
| R | el mayor valor de a sen x + b cos x: la diagonal, √(a² + b²) |
| φ | el ángulo auxiliar: el que forma la diagonal con el largo |
| P | la canastilla, o la esquina más alta del ropero |
| Q | el pie de la perpendicular que baja de P al primer rayo |
| O | el centro de la rueda, la lámpara o la esquina de apoyo |
| T | la mancha de luz en la pared |
| E | la expresión que se calcula |
| d, h | una distancia por el suelo y una altura, en metros |

En la rama, x fue el ángulo de las identidades; aquí los dos giros son α y β, como en el examen, y x queda para la
expresión a sen x + b cos x. Los puntos P, Q, O y T nunca aparecen junto a los ángulos A, B y C.

## 6. Mapa de colores (§5b, la regla de la rama)

| Color | Magnitud |
| --- | --- |
| carmín (h) | los ángulos: α, β, θ, A, B, C, x y φ, con su letra y su arco |
| naranja (o) | lo vertical: sen (la altura), tan (la altura de la mancha) y el aporte a sen x |
| turquesa (i) | lo horizontal: cos (el avance) y el aporte b cos x |
| violeta (f) | lo que se pide: el resultado y la respuesta; en el ropero, la diagonal R |
| tinta | el radio 1, la torre de alturas sueltas, a, b, E, ejes y objetos |

Verde: no se usa. Con el color por dirección, la fórmula del seno se ve mezclada (naranja por turquesa en los dos
productos) y la del coseno, pareja (turquesa por turquesa, naranja por naranja).

## 7. Práctica y datos del mundo

**Práctica:** plantilla nueva `trig-compuestos` (formato «predicciones»), con `TIPOS_POR_IDEA` (15 tipos, tres por
idea, del nivel 1 al de examen), `casos.json` verificado con un juez aparte y `papel.json` con datos.
`trig-identidades` deja la unidad (es de ángulo doble y triple; sus tipos `condicional` y `terreno` salen de la fila del
repaso). `identidades-trig` (escena de tres unidades) va a «Más mesas del tema» con `rehacer` para esta unidad.
`trig-angulos-verticales` (sin datos en su papel) va también a «Más mesas» con `rehacer: true`; su tipo de examen, el
ángulo con que se ve una antena, entra en la idea 3 y en la práctica nueva.

**«En el mundo»** (hechos nuevos, fuera de la lista de usados):
1. La calculadora halla senos juntando giros pequeños de una tabla corta: el método CORDIC (Volder, 1959).
2. Antes de los logaritmos, los astrónomos multiplicaban con sumas y una tabla de cosenos: la prostaféresis.
3. Un cuadro colgado alto se ve más chico desde muy cerca: el problema de Regiomontano (1471).
4. En 1844, Zacharias Dase calculó 200 cifras de π con tres giros pequeños que juntos dan 45°.
5. Un ropero alto se arma echado, y el fabricante pide un techo más alto que el ropero: su diagonal.

## 8. Riesgos de orden con otras unidades

- No se nombra sen 2x ni cos 2x: ningún ejercicio suma un ángulo consigo mismo con esos nombres (la Predice de la idea 1
  gira 60° y 60°, pero se resuelve con la fórmula de la suma).
- La idea 5 no dibuja la gráfica de la función (eso es de «Funciones trigonométricas», que no está en `requiere`): usa
  el ropero y su diagonal. El rango de a sen x + b cos x se dice como «mayor y menor valor».
- El ángulo de observación usa la tangente en un triángulo rectángulo (cateto opuesto entre adyacente), de «Razones
  trigonométricas»; va en los datos.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas; entra `coseno-diferencia`; `tres-angulos` pasa antes de `una-sola-onda`.** Motivo: la idea 1 vieja
   pedía cuatro fórmulas a la vez; el coseno y las restas tienen su propia construcción y su propio error (el signo). La
   investigación proponía seis (una de «sumar giros no es sumar alturas» sin fórmula): esa va dentro del juego de la idea
   1. Descartado: seis ideas.
2. **Colores por dirección, como en la rama** (ángulos carmín, seno y tangente naranja, coseno turquesa), en vez de un
   color por ángulo (α naranja, β turquesa). Los ángulos se distinguen por su letra. Descartado: un color por ángulo,
   que choca con las cinco unidades de la rama ya hechas.
3. **La idea 5 cambia de objeto y de título:** el ropero que se para («Dos aportes, una sola diagonal») en vez de dos
   ondas en ejes. Motivo: la gráfica de la función no está en lo que la unidad pide; la altura de la esquina del ropero
   es a sen x + b cos x y su máximo es la diagonal, que se ve. El `id` `una-sola-onda` se conserva.
4. **Objetos:** rueda de la fortuna (ideas 1 y 2), lámpara y pared (3), banderín (4) y ropero (5); los dos últimos con
   segmentos de `trig-plano`, sin pieza nueva. Descartado: una pieza `trig-ropero`.
5. **Práctica:** `trig-compuestos` nueva; `trig-identidades` sale de la ficha; `identidades-trig` y
   `trig-angulos-verticales` van a «Más mesas del tema».
6. **«En el mundo»:** los cinco hechos de la sección 7. El del ropero (5) cita las instrucciones de un fabricante; la
   cuenta de la diagonal es propia. El de Dase (4) no usa la identidad de las tres tangentes, sino la herramienta de la
   idea (agrupar y aplicar dos veces la tangente de la suma).
7. **Errores:** TR16 (linealidad, parcial, de `docs/investigacion/trigonometria-ideas-erroneas.md`), TR11 y TR12; los
   COMP-* son hipótesis (de la tabla de la investigación: LIN, SIG, XYC, DOM, OMI, IND, MON).
8. **Prueba del curso, a la reserva:** `aco-01` (seno de la suma desde dos razones, ángulos agudos) y `aco-02` (tangente
   del ángulo con que se ve una antena). Ningún generador ni ejemplo los repite.
9. **Historia:** se queda la de Ptolomeo (MacTutor).
10. **Avance:** los cuatro ids conservados cambian su Predice (marca `prediccionACO`); entra una idea, así que quien
    terminó las cuatro de antes conserva «Ya la estudié» (marca `estudiadaACO`).
11. **El ropero de la idea 5 se para de costado, y su medida corta es el ancho** (decidido por la sesión en el cierre, 10
    dic; Gerson revisa después). Un ropero de 1,5 m de fondo no existe; de 1,5 m de ancho, sí. Las cuentas no cambian
    (2 m por 1,5 m, diagonal 2,5 m). «En el mundo» y el ejemplo 14 siguen con el fondo (58 cm y 0,7 m), que son medidas
    reales. La práctica `trig-compuestos` y «Ahora tú» dan a cada medida un objeto que la tiene (ya no salen
    refrigeradoras de 2,4 m). Descartado: cambiar el ropero por uno de 2,4 m por 0,7 m (rehacer misión, Mira y regla).
12. **La lámpara de la idea 3 es un foco de pie de un solo haz** (decidido por la sesión). La pieza `trig-ct` ganó la
    opción `foco: true` (opt-in; la circunferencia trigonométrica sigue con su lámpara de dos haces) y la escena ya no
    dibuja ejes, que cruzaban el foco. Si el foco tampoco se reconoce, es el primer dibujo que Gerson cambia.
13. **El banderín cuelga de un cordel**, con dos vecinos cortados a los lados: A y B arriba, C abajo (decidido por la
    sesión). Con el palito abajo se leía como un eje.
14. **Los rótulos de los tramos (sen α cos β, cos α sen β, cos α cos β, sen α sen β) van en tinta** (decidido por la
    sesión). El tramo conserva el color de su dirección (naranja lo vertical, turquesa lo horizontal); el producto mezcla
    un seno y un coseno, y en la fórmula cada factor lleva su color. Con el rótulo de color, «sen α sen β» salía turquesa
    en el dibujo y naranja en la fórmula. Descartado: colorear el producto entero en la fórmula.
15. **Sin la flechita del segundo giro** en el juego de la idea 2: nadie la explicaba y tapaba la α. El sentido lo dicen
    el control («avanza» o «regresa») y el rayo punteado del primer giro.

## 10. Estado al cierre (10 dic 2026, cierre delegado)

- **Pruebas:** la propia de la unidad (18, con cinco nuevas del cierre), la práctica `trig-compuestos`, las de
  `identidades-trig` y `trig-angulos-verticales`, `nucleo/repaso-tipos.test.js`, las piezas `trig-ct` y `trig-pos`, y la
  parte de trigonometría de `teoria.test.js`, `pruebas.test.js`, `avance.test.js` y `catalogo.test.js`, en verde. Las
  fallas que quedan en las compartidas son de otras unidades en obra (química, geometría y razonamiento matemático).
- **Validador con `calidad: 2` simulada:** 0 problemas en 200 semillas. Regla del papel con la marca simulada: 0 fallas.
- **Cuentas rehechas aparte:** 1 000 «Ahora tú» y 1 000 «Así se resuelve» (200 por idea), 300 problemas de la práctica
  (20 por tipo), los 75 ejemplos (los 25 de nivel 3 con cada distractor a mano), las 5 predicciones, los 5 «En el mundo»,
  el papel (8) y los ítems `aco-01` y `aco-02`. Todo cuadra.
- **Rótulos:** una prueba mide cada texto contra cada trazo y punto en todas las figuras (Juega en todo su recorrido, Mira
  paso a paso, ejemplos, «Así se resuelve» y «Ahora tú»): 0 encimados.
- **`ecuaciones-ancho`:** ninguna fórmula se parte dentro de un paréntesis ni en un operador. Quedan 19 renglones con el
  resultado corto solo después del último «=» (las cuentas de fracciones de las ideas 1 y 2 y dos de tangentes), que la
  herramienta acepta y la app arreglará.
- **Fugas de forma:** la correcta casi nunca es la más larga ni la más corta (entre 0 y 9 % en «Ahora tú», contra un 20 %
  por azar); en Predice ya no lo es. En «En el mundo» de las ideas 1 y 4 la correcta es la más corta porque es un número
  (0,8 y 1).
- **«En el mundo», verificado:** CORDIC (Volder, IRE Transactions on Electronic Computers, 1959), Regiomontano (carta de
  1471, en Dörrie), Dase (200 cifras en 1844, con 1/2, 1/5 y 1/8; Crelle 27), el Sol en Juliaca (latitud 15,5° S más la
  declinación de 23,44° da unos 39° de la vertical al mediodía del solsticio) y el ropero PAX (IKEA pide 244 cm de techo
  para armar echado uno de 236 cm; la guía del Reino Unido, 245 cm para el de 58 cm de fondo). El texto dice «unos
  244 cm».
- **Pendiente para la sesión:** poner `calidad: 2` e invertir las pruebas que lo exigen (lista en
  `rutinas/auditoria/trigonometria.arcos-compuestos.md`), subir `VERSION` de `app/sw.js` y revisar con Gerson los
  dibujos de prueba (rueda, foco, banderín, ropero y los dos de «En el mundo»).
