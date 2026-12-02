# Propuesta de ideas: «Funciones trigonométricas»

`trigonometria.funciones-trigonometricas` · Etapa 11 del plan de calidad, cuarta unidad de la rama «Ángulos de cualquier
medida» (la anterior, «Circunferencia trigonométrica», cerró con `calidad: 2` el 1 dic) · fases 1 a 5 con criterio
delegado (`docs/metodo/unidad/etapa-delegada.md`) · 1 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad. Las dudas van como **decisiones tomadas** (sección 9),
cada una con su motivo y la opción descartada. No hay ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e, 4f, 4h a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, etapa-delegada), la propuesta, la
auditoría y el informe de frío de «Circunferencia trigonométrica», su código (ayudas, idea 1 entera, glosario,
laboratorio) y su prueba propia, la pieza `trig-ct`, la teoría actual de esta unidad (v0.1.0, entera), su ficha del
catálogo, sus plantillas (`circunferencia-trig`, escena compartida, y `trig-extremos`), `trig-circunferencia` como modelo de
práctica, la investigación breve de ChatGPT (`docs/investigacion/etapa11/breve/…`), `encargo-3/B-errores-trigonometria.md`,
`trigonometria-ideas-erroneas.md` con sus actualizaciones, el temario (unidad 13), la prueba del curso, las siete
preguntas de San Marcos de esta unidad, el mapa de «Funciones» de álgebra (dominio, rango, vértice: lo que se da por
sabido) y la lista de hechos ya usados en «En el mundo».

---

## Lo que pregunta la admisión

**Catálogo:** UNI, semanas 9 a 11; San Marcos, temas 15 y 16. **Banco Cuzcano:** unas 178 fichas; **rango y extremos,
104**; dominio, 40; gráficas e intersecciones, 17; amplitud, periodo y frecuencia, 9; asíntotas, 8. Son de academia:
inspiran el tipo de pregunta, no se copian.

**San Marcos, admisión real 2019-I a 2027-I** (siete preguntas en esta unidad):

| Periodo | Qué piden | Dónde cae |
| --- | --- | --- |
| 2021 (n.º 40) | Área de una puerta bajo un techo coseno | Fuera: pide identidades (cos²) |
| 2021 (n.º 45) | Máximo de a sen + b cos | Fuera: arcos compuestos |
| 2023-II (n.º 45) | Temperatura máxima con coseno doble | Fuera: arcos dobles |
| 2024-II (n.º 43) | Primera hora en que una temperatura senoidal llega a su valor medio | Ideas 2 y 3 (línea media y periodo), nivel examen |
| 2026-I (n.º 44) | Rango de una función racional en coseno | Idea 6, nivel examen |
| 2026-II (n.º 45) | Ajustar un modelo coseno con datos de su gráfica | Ideas 2 y 3, nivel examen |
| 2027-I (n.º 44) | Rango de una cuadrática en seno con dominio restringido | Idea 6, nivel examen |

Pesa **el rango**: de A sen x + D, de la secante movida, y sobre todo cuando x solo recorre un tramo (la trampa es mirar
solo los bordes y no la cresta que cae adentro).

---

## 0. Qué tiene hoy la unidad y qué se queda o sale

1. **Cinco ideas** (`altura-desenrollada`, `amplitud-periodo`, `tangente-ramas`, `secante-copas`, `periodo-general`) sin
   misión, leyenda, aprendizaje, actividad, ejemplos, «En el mundo» ni datos en los ejercicios. Tienen Lee y «Así se
   resuelve».
2. **Punto 1: ningún objeto en la primera pantalla.** Las cinco abren con la gráfica sola (`trig-onda`).
3. **Colores contra la rama:** la curva en carmín (el color de los ángulos), x en naranja, el periodo en verde junto al
   carmín (0,038 en deuteranopía). La rama decidió (circunferencia, decisión 4): θ y t carmín; sen, tan y csc naranja;
   cos, cot y sec turquesa.
4. **Lecturas y reglas con «·» que encadenan igualdades**, cuentas dentro del párrafo (lección 1 de la Etapa 10).
5. **La predicción de la idea 4 repite la de la unidad anterior** (¿existe sec θ = 1/2?, ya se preguntó en
   Circunferencia, idea 4). La de la idea 1 (sen(13π/6)) ya la responde Circunferencia (las vueltas de 2π).
6. **Falta lo que más pregunta el examen:** el rango cuando x recorre un tramo, la cuadrática en seno y la racional en
   coseno; la línea media D (temperaturas, precios).
7. **Ningún ejercicio trae `datos`; «Ahora tú» no llega a nivel de examen.**

**Se queda:** los cinco `id`, la predicción del periodo de 2 sen(x/2) (pasa a la idea 3), la de tan x = 1000 (idea 4),
las cuatro mesas del laboratorio con sus `id` y sus retos, la historia (Euler) y casi todo el glosario.
**Sale o cambia:** los títulos, el orden (el periodo pasa a la idea 3), los colores, la primera pantalla (cada idea tiene
su objeto), las predicciones de las ideas 1, 2, 5 y la vieja de la 3; `trig-extremos` (decisión 9). **Entra** una idea
nueva, `rango-tramo`.

---

## 1. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `altura-desenrollada` | La vuelta hecha gráfica | y = sen x anota la altura del punto que gira, y = cos x su avance a la derecha; las dos van de −1 a 1 y se repiten cada 2π. |
| 2 | `amplitud-periodo` | Amplitud y línea media | En y = A sen x + D la onda sube y baja \|A\| alrededor de la línea media y = D: va de D − \|A\| a D + \|A\|. |
| 3 | `periodo-general` | El periodo: el ancho de la onda | En A sen(Bx + C) + D el periodo es 2π/\|B\|; A, C y D no lo cambian; una suma se repite cuando las dos ondas coinciden. |
| 4 | `tangente-ramas` | Tangente y cotangente: ramas | tan x no existe donde cos x = 0 y cot x donde sen x = 0; cada rama toma todos los reales y se repite cada π. |
| 5 | `secante-copas` | Secante y cosecante: copas | sec x = 1/cos x y csc x = 1/sen x nunca toman valores entre −1 y 1: copas con vértice en 1 o en −1, cada 2π. |
| 6 | `rango-tramo` (nueva) | El rango en un tramo | Si x recorre solo un tramo, el rango sale de los bordes y de las crestas o valles que caen dentro. |

**Por qué este orden.** La 1 construye la gráfica desde la circunferencia (lo que la rama acaba de cerrar). La 2 mueve la
onda en vertical (A y D) y la 3 en horizontal (B y el periodo), cada una con su objeto, para no confundir los dos números
(TR18, TR19). La 4 y la 5 son las funciones con denominador: dominio con asíntotas; la 5 usa el rango de la 2. La 6 junta
todo para el nivel de examen (rango con tramo, cuadrática y racional), por eso va al final.

**Lo que se da por sabido** (`requiere`: Circunferencia trigonométrica y Funciones de álgebra): el radián, la C.T., las
seis líneas con signo, sen(x + π) = −sen x (Reducción), dominio y rango, el vértice de una cuadrática y los intervalos
[a; b] y ⟨a; b⟩.
**Lo que no entra:** identidades (cos² = 1 − sen², arcos dobles), a sen x + b cos x, |sen x|, verso y coverso (el sílabo
UNI los nombra; quedan fuera, decisión 7), ecuaciones (cuántos x dan sen x = k va a «Ecuaciones»), inversas.

---

## 2. Objeto de la primera pantalla (pieza nueva `trig-fn`, dibujos de prueba)

La pieza pone el objeto a la izquierda y la gráfica a la derecha, con la **misma escala vertical**: una raya punteada
lleva la altura del objeto al punto de la gráfica. Así se ve que la gráfica «anota» algo del objeto.

| Idea | Objeto | Qué anota la gráfica |
| --- | --- | --- |
| 1 | Una rueda de la fortuna de radio 1 con su canastilla P | La altura de P respecto del eje (sen x) |
| 2 | La rueda de la fortuna en metros: radio A, eje a D del suelo | La altura de la canastilla sobre el suelo |
| 3 | La rueda trasera de una bicicleta con su válvula, y el pedal | La altura de la válvula cuando el pedal gira x |
| 4 | Una lámpara que gira frente a una pared a 1 m | La altura de la mancha de luz en la pared (tan x) |
| 5 | Un pan largo cortado en diagonal (una rodaja) | El largo del corte, en diámetros (sec x) |
| 6 | La rueda de la fortuna con un tramo del recorrido marcado | La altura de P en ese tramo |

## 3. Misión de «Juega»

| Idea | Control | Misión | Se cumple con |
| --- | --- | --- | --- |
| 1 | x de 0° a 360°, de 15° en 15° (abre en 30°) | Busca otro x de la primera vuelta con la canastilla a la misma altura | x = 150° (5π/6) |
| 2 | A de 3 a 7 m, D de 8 a 12 m | Arma la rueda para que la canastilla suba de 1 m a 15 m | A = 7, D = 8 |
| 3 | B = 1, 2, 3 o 4 (el piñón) y x | Elige el piñón con el que la válvula repite su altura cada π/2 | B = 4 |
| 4 | x de −75° a 255°, de 15° en 15° | Busca un x mayor que π donde la tangente vuelva a valer 1 | x = 225° |
| 5 | x de −75° a 75° | Corta la rodaja para que mida el doble del grosor del pan | x = ±60° |
| 6 | fin del tramo b, con el tramo desde 0 | Deja el tramo más largo en el que la altura vaya de 0 a 1 | b = 180° |

## 4. La predicción de cada idea

Ninguna se ve en el juego: el control no llega al caso, o la función preguntada no está en el juego.

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | Si ahora se anota cos x (el avance de P a la derecha), ¿cómo empieza esa gráfica? | En 1, y baja hasta −1 en π | En 0 y sube, como el seno (TR11); en 0 y baja (TR20); en −1 y sube (TR12) |
| 2 | ¿Cuál es el valor máximo de y = −3 sen x + 1? | 4 | −2, suma A con su signo (FUN-AMP-SIGNO, hip.); 3, la amplitud sin la línea media (TR19); 1, solo la línea media (FUN-SOLO-D, hip.) |
| 3 | ¿Cuál es el periodo de y = 2 sen(x/2)? | 4π | π, multiplica por B (TR18); 2π, como sen x (PER-FIJO, hip.); 2, el número de adelante (PER-AMPLITUD, hip.) |
| 4 | ¿Hay algún x para el que tan x = 1000? | Sí, muy cerca de π/2 | No, no pasa de 1 (F-RAN al revés, hip. TAN-RANGO); no, la gráfica llega a 3 (TAN-VENTANA, hip.); sí, justo en π/2 (F-DOM, hip.) |
| 5 | Entre π/2 y 3π/2, ¿qué valores toma sec x? | −1 o menos: una copa boca abajo con vértice en −1 | 1 o más (TR12, sin signo); todos los reales, como la tangente (FUN-COMO-TAN, hip.); entre −1 y 0 (REC-INVERSA, parcial) |
| 6 | Con x de π/6 a 2π/3, ¿entre qué valores está sen x? | De 1/2 a 1 | De 1/2 a √3/2, solo los bordes (FUN-BORDES, hip.; trampa de San Marcos); de −1 a 1, toda la vuelta (TRCT-RANGO); de 0 a 1 (FUN-DESDE-CERO, hip.) |

## 5. Tabla de letras (va también en el campo `letras`)

| Letra | Significado en toda la unidad |
| --- | --- |
| x | la entrada: un número real, el ángulo en radianes (en el juego, también en grados) |
| y | la salida: el valor de la función |
| P | la canastilla o el punto que gira |
| A | el número que multiplica a la función (su valor sin signo es la amplitud) |
| B | el número que multiplica a x |
| C | el número que se suma a Bx dentro de la función |
| D | el número que se suma al final: la altura de la línea media |
| T | el periodo |
| f | la frecuencia (ondas por unidad de x, o por segundo) |
| k | un número entero (para las asíntotas x = π/2 + kπ) |
| u | un valor de sen x o cos x que se acota (idea 6) |
| a, b | los bordes de un tramo de x |

Fuera a propósito: θ (aquí la entrada es x, como en la gráfica) y r (el radio es 1 o A).

## 6. Mapa de colores (§5b, la regla de la rama)

| Color | Magnitud |
| --- | --- |
| carmín (h) | x, la entrada, y su marca en el eje |
| naranja (o) | la curva y el valor de sen, tan y csc |
| turquesa (i) | la curva y el valor de cos, cot y sec |
| violeta (f) | el periodo T (su llave) y el rango cuando es lo que se pide (la franja) |
| tinta | A, B, C, D, ejes, asíntotas, objetos, la línea media y el valor de una razón en una respuesta (en negrita) |

Verde: no se usa. Dos curvas del mismo color nunca van solas: si se juntan dos senos (suma de ondas), cada una lleva su
nombre y una va discontinua.

## 7. Práctica y datos del mundo

**Práctica nueva:** `plantillas/trig-funciones/`, un generador con `TIPOS_POR_IDEA` (18 tipos, tres por idea, del nivel 1
al de examen), `casos.json` verificado con un script aparte y `papel.json` con datos. `circunferencia-trig` va a «Más
mesas del tema» (`rehacer`); `trig-extremos` sale de la ficha (decisión 9).

**«En el mundo»** (hechos nuevos, fuera de la lista de usados):
1. Audífonos que cancelan el ruido: emiten la misma onda corrida media vuelta (P. Lueg, patente US 2 043 416, 1936).
2. Horas de luz en Puno: de 11 h 11 min (21 jun) a 13 h 4 min (21 dic); en Lima, de 11 h 25 min a 12 h 50 min
   (WeatherSpark, 2026). Línea media y amplitud.
3. La corriente del Perú es de 60 Hz (COES/SEIN): un foco parpadea 120 veces por segundo, dos por cada onda.
4. La cámara gran angular del celular: un lente común pone cada punto a f · tan θ del centro, y por eso nunca llega a
   180° (la tangente no existe en 90°).
5. Las carreteras de montaña suben en zigzag: el camino mide el desnivel por csc del ángulo; la de Machu Picchu (Hiram
   Bingham) sube unos 400 m en unos 8 km.
6. Las heladas de Puno llegan antes del amanecer (SENAMHI): la temperatura del día es una onda con su mínimo ahí; en un
   tramo de horas, el mínimo puede estar en un borde.

## 8. Riesgos de orden con otras unidades

- No adelanta «Ecuaciones trigonométricas»: ningún ejercicio pide todos los x con sen x = k; la misión de la idea 1 pide
  un x en el juego, sin fórmula.
- No usa identidades: la cuadrática y la racional de la idea 6 vienen ya escritas en sen x o en cos x.
- «Movimiento armónico simple» (física, se rehace en paralelo) usa x = A cos(ωt): aquí no hay tiempo ni ω; la idea 3
  habla de frecuencia en hercios solo en «En el mundo».

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, con `rango-tramo` nueva y el periodo separado de la amplitud.** Motivo: rango y extremos son 104 de 178
   fichas y dos preguntas de San Marcos; separar lo vertical (A, D) de lo horizontal (B) evita confundirlos (TR18, TR19).
   Descartado: la «suma de ondas» como idea propia (queda en el nivel de examen de la idea 3).
2. **Nuevas predicciones en las ideas 1, 2 y 5; la del periodo pasa a la idea 3 (`periodo-general`).** La 5 vieja
   repetía la de Circunferencia. Las cinco ideas viejas cambian de Predice: entran en `REHECHAS_E6` con su marca
   (`prediccionFT`, `estudiadaFT`).
3. **Pieza nueva `trig-fn` (objeto + gráfica con la misma escala vertical) sobre `trig-onda`.** `trig-onda` solo la usa
   esta unidad y se queda para el laboratorio. Los rótulos de las curvas y de los puntos se acomodan solos para no
   pisarse (lección 11).
4. **Colores de la rama:** la curva toma el color de su función (sen naranja, cos turquesa), x carmín, el periodo violeta;
   A, B, C y D en tinta, con su letra. Descartado: A, B, D con colores propios (chocaban con las curvas y el verde no se
   puede junto al naranja).
5. **Intervalos con [a; b] y ⟨a; b⟩**, como álgebra y la rama.
6. **x en radianes en la gráfica; el control del juego en grados** con su valor en π en la lectura (el alumno trae los
   dos; la regla dice «x en radianes»).
7. **Verso, coverso y exsecante no entran** (la investigación lo deja a Gerson): no aparecen en San Marcos ni en las
   fichas con más peso.
8. **Errores:** TR11, TR12, TR13, TR18 (hip.), TR19 (hip.), TR20 y REC-INVERSA, del informe; F-RAN de Weber (2005) como
   FUN-RANGO-FUERA (parcial); hipótesis nuevas: FUN-AMP-SIGNO, FUN-SOLO-D, FUN-BORDES, FUN-DESDE-CERO, FUN-COMO-TAN y
   los PER-*, TAN-*, SEC-* de la versión vieja.
9. **`trig-extremos` sale de esta unidad** (cambio mínimo en su `plantilla.json`, compartido). Sus tipos `senoide`,
   `racional` (mobius) y `secante` (max-f) serían de aquí, pero la práctica nueva los cubre con datos; `asenbcos`,
   `asenbcos-doble`, `cuadratica-coseno`, `simplifica`, `secante` (otra), `puerta` y `cuadratica-hora` piden identidades o
   arcos dobles, y `area-ct` es de Circunferencia. Queda en Identidades, donde conviene repartir sus tipos con
   `TIPOS_POR_UNIDAD` al rehacerla.
10. **Prueba del curso, a la reserva:** dos ítems nuevos (`tri-22` y `tri-23`): el rango de a sen x + d en un tramo y el
    periodo de una suma de dos ondas.

---

## 10. Estado al cerrar la escritura (1 dic)

- **Teoría** (`contenido/teoria/trigonometria/funciones-trigonometricas.js`, v0.2.0): seis ideas con Lee (con su objeto),
  juego con misión y leyenda, predicción con datos, Mira, regla con dibujo, «En el mundo», «Así se resuelve» y «Ahora tú»
  de tres tipos (del nivel 1 al de examen, con datos), y 15 ejemplos por idea (las 30 de nivel 3 con la letra correcta
  repartida, 6 por letra). Glosario de 16 términos con `simple` y tres ejemplos (de 2 a 4 por idea); tabla `letras`;
  laboratorio de cuatro mesas con los colores nuevos. No declara `calidad: 2`; con la marca simulada y 200 semillas, el
  validador no da faltas.
- **Regla sin igualdades en el párrafo** (nota de la sesión, 1 dic): en las seis reglas, los valores van en palabras o en
  la ecuación («donde el coseno vale 0», no «donde cos x = 0»).
- **Pieza nueva** `nucleo/kit/piezas/trig-fn.js` (rueda de la fortuna, bicicleta, lámpara y pan, de prueba; la gráfica a
  la derecha con la misma escala vertical; rótulos que se acomodan solos) con su prueba numérica de encuadre y rótulos.
- **Práctica nueva** `plantillas/trig-funciones/` (18 tipos, tres por idea; 36 casos verificados con un script que no usa
  el generador; papel de 8 problemas con datos). `circunferencia-trig` pasa a «Más mesas del tema» (`rehacer`);
  `trig-extremos` sale de la ficha y de `nucleo/repaso-tipos.js` (ya no es mixto).
- **Prueba del curso:** `tri-22` y `tri-23` a la reserva, con su verificador en `catalogo/pruebas/verificar.js`.
- **Avance:** la unidad entra en `REHECHAS_E6` (`prediccionFT`, `estudiadaFT`) con su prueba.
- **Cuentas rehechas aparte:** los ejemplos y los «En el mundo» (68 comprobaciones con Math, barridos de x y búsqueda del
  periodo, scratchpad `e11/trigonometria/cuentas-ejemplos.js`); «Ahora tú» y «Así se resuelve» en 400 semillas por idea en
  la prueba propia (`funciones-trigonometricas.test.js`), leyendo el texto de la pregunta.

## 11. Cierre delegado (1 dic): auditoría y lector en frío

Informes: `rutinas/auditoria/trigonometria.funciones-trigonometricas.md` y `rutinas/frio/trigonometria.funciones-trigonometricas.md`.
Ninguna falla alta. Cambios que tocan esta propuesta:
- **§7, hecho 2:** Lima da 11 h 26 min con los números de la pregunta (medido, 11 h 25 min); la fuente pasa a las horas
  de salida y puesta del Sol comprobadas (WeatherSpark no se pudo abrir).
- **§7, hecho 4:** no es «un lente común», sino un lente rectilíneo; los ojo de pez sí pasan de 180°.
- **§7, hecho 5:** se dice que la inclinación de la carretera se mide desde el suelo (cosecante), y la del pan desde la
  vertical (secante).
- **§7, hecho 6:** la mínima llega «de madrugada, cerca de la salida del Sol», como dice SENAMHI.
- **§2:** la bicicleta trae plato, piñón y cadena; la lámpara, pie y dos haces. Los juegos en grados marcan los grados
  sobre el eje en radianes (la app no rotula el control con dos unidades).
- **Ejemplos:** 80 de 90 con figura del planteamiento, como el resto de la rama.
