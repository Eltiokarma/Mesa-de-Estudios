# Propuesta de ideas: «Ecuaciones de primer y segundo grado» (`algebra.ecuaciones-lineales-y-cuadraticas`)

Etapa 10 del plan de calidad, rama de entrada de Álgebra («Expresiones algebraicas»: después de «Productos notables»;
la siguen «Inecuaciones», «Ecuaciones polinomiales», «Sistemas» y «Funciones») · método delegado
(`docs/metodo/unidad/etapa-delegada.md`) · 1 dic 2026

Gerson: delegaste el criterio, así que esta propuesta ya está aplicada. Lo que decidí sin ti está al final, en
«Decisiones tomadas (Gerson revisa después)», cada punto con su motivo y la alternativa que descarté. No encontré ningún
conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada), `docs/teoria.md` (§4, 4e, 4f, 4h, 4i, 4j, 4k y §5), las
decisiones de `docs/etapa2/` a `docs/etapa9/`, la propuesta modelo (`docs/etapa5/propuesta-algebra.md`, por secciones), la
unidad modelo `algebra.ecuaciones-polinomiales` (mapa, la idea `viete` entera, su cierre, su auditoría y su prueba
propia), la unidad actual entera, su ficha del catálogo, sus dos plantillas (`traductor-enunciados`,
`sistemas-ecuaciones`), la investigación de ChatGPT (`docs/investigacion/etapa10/algebra.ecuaciones-lineales-y-cuadraticas.md`,
por verificar), la auditoría conceptual del 1 dic (`docs/investigacion/encargo-4/A-algebra.md`: la unidad no tenía
observaciones), los errores documentados (`docs/investigacion/encargo-3/B-errores-algebra.md`, fichas BA05 y BA14) y la
«Actualización 1 dic 2026» de `docs/investigacion/algebra-funciones-ideas-erroneas.md`, las 10 preguntas de San Marcos
de `docs/datos/admision-unmsm.csv` y los ítems alg-09 y alg-10 de `catalogo/pruebas/algebra.json`.

## Qué se pregunta en los exámenes

En `docs/datos/admision-unmsm.csv` hay **10 preguntas de San Marcos** (2021 a 2025-II) en esta unidad:

| Qué piden | Cuántas | Idea |
| --- | --- | --- |
| Planteo lineal: utilidad con costo fijo (3), edades (1), franja alrededor de un rectángulo (1) | 5 | 2 (y 1) |
| Planteo cuadrático: compra con monto fijo (2), rectángulo con un marco (1) | 3 | 4 (nivel examen) |
| Construir la cuadrática con suma y producto: lados de un rectángulo con área y perímetro (trampa: el perímetro como suma) | 1 | 6 |
| Cuadrática cuyas raíces son los cuadrados de las raíces de otra | 1 | 6 |

**Ocho de las diez son de planteo**, y las dos de cuadráticas puras son de suma y producto. La UNI (2021-1, segunda
prueba, pregunta 7, según la investigación) preguntó por un parámetro que anula el coeficiente de x: cuándo hay una
solución, ninguna o todas. La prueba del curso tiene dos ítems de esta unidad (alg-09 y alg-10, «por cada» y «el triple
de un número disminuido en…»), con la escena vieja `traductor-enunciados`.

## 0. Diagnóstico de la teoría actual contra el contrato

`ecuaciones-lineales-y-cuadraticas.js` (v0.2.0, `estado: 'completa'`, sin `calidad: 2`) tenía cinco ideas (`balanza`,
`dividir-entre-x`, `discriminante`, `suma-producto`, `planteo`) y tres mesas con retos. Se quedan: la balanza con gesto,
el candidato que se arrastra por la recta, la Predice de 2x + 5 = 2x + 9, la de x² = 3x (AL15, documentado, 29 de 42), la
de A = 4C (AL1, documentado) y la de 2x² − 10x + 12.

1. **Punto 1:** solo la idea 1 tiene objeto. Tres juegan con ejes o tablas sin objeto.
2. **Puntos 2, 3 y 12:** no hay `mision`, `leyenda`, `aprendizaje`, `actividad` ni `pregunta`.
3. **Punto 13:** ningún ejercicio trae `datos`; no hay ejemplos resueltos (0 de 75); el glosario tiene 14 términos sin
   `simple` y con un ejemplo o ninguno.
4. **Punto 9:** el discriminante usa «completar el cuadrado» en Mira sin que ninguna idea lo enseñe, y la fórmula general
   aparece en la regla sin deducirse. El planteo, que es lo que más pregunta San Marcos, va al final.
5. **§5b:** x naranja, c y P en carmín, Δ y S en verde junto al naranja (protanopía).
6. **Punto 7:** lecturas y pasos separados con «·» («x² = 9 · kx = 12»), que en álgebra se lee como producto.
7. **«Ahora tú» no llega a examen**: no hay parámetro, fracciones, planteo cuadrático ni raíces transformadas.

---

## 1. Las ideas, en orden

**Seis ideas.** Las cinco de hoy conservan su `id`; entra `completar-cuadrado` y el planteo sube al segundo lugar.

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `balanza` | Ecuación de primer grado | Sumar o quitar lo mismo en los dos lados, o dividirlos entre un número distinto de 0, no cambia las soluciones; ax + b = 0 con a ≠ 0 tiene una sola. |
| 2 | `planteo` | Plantear una ecuación | La letra es un número (cuántos alumnos, no «alumno»); cada frase se vuelve una igualdad y la respuesta se comprueba en el enunciado. |
| 3 | `dividir-entre-x` | Producto igual a cero | Una cuadrática se lleva a «= 0» y se factoriza: un producto vale 0 si alguno de sus factores vale 0. Dividir entre x pierde x = 0. |
| 4 | `completar-cuadrado` (nueva) | Completar el cuadrado | x² + bx se completa sumando (b/2)² a los dos lados; un cuadrado igual a d > 0 da dos valores opuestos, y así sale la fórmula general. |
| 5 | `discriminante` | El discriminante | Δ = b² − 4ac decide: dos raíces reales si Δ > 0, una doble si Δ = 0 y ninguna real si Δ < 0; son los cortes de la parábola con el eje x. |
| 6 | `suma-producto` | Suma y producto de raíces | Las raíces de ax² + bx + c = 0 suman −b/a y multiplican c/a; con la suma y el producto se arma la ecuación x² − (suma)x + producto = 0. |

`pregunta` (Resumen): 1 «¿Qué se puede hacer con una ecuación sin cambiar su solución?» · 2 «¿Cómo se convierte una
frase en una ecuación?» · 3 «¿Por qué no conviene dividir entre x?» · 4 «¿Cómo se resuelve x² + 6x = 16 sin factorizar?»
· 5 «¿Cómo sabes cuántas raíces reales tiene una cuadrática sin resolverla?» · 6 «¿Qué dicen los coeficientes de una
cuadrática sobre sus raíces?»

Temas del catálogo: 1 «Ecuación de primer grado»; 2 «Planteo de ecuaciones»; 3 y 4 «Ecuación cuadrática y
discriminante»; 5 «Ecuación cuadrática y discriminante» e «Interpretación geométrica»; 6 «Propiedades de las raíces».

## 2. Objeto de la primera pantalla

| Idea | Objeto | Pieza |
| --- | --- | --- |
| 1 | La balanza de dos platillos del mercado, con cajas iguales cerradas y pesas | `balanza` (la de hoy) |
| 2 | El aula de cómputo: mesas con alumnos sentados | `alg-taller`, objeto `aula` (nueva, de prueba) |
| 3 | El tablero del carpintero de x por x + 2 dm (Lee) y la recta de candidatos (juego) | `alg-taller` `marco`; `recta` |
| 4 | La loseta cuadrada y las tiras de madera que la rodean, con la esquina que falta | `alg-taller` `cuadrado` |
| 5 | El marco de alambre de 20 dm: los rectángulos que encierran un área pedida | `alg-taller` `marco` |
| 6 | La orden del tablero: largo + ancho y área, sin las medidas | `alg-taller` `marco` |

## 3. Misión de «Juega»

1. Deja solo cajas en el platillo izquierdo sin que la balanza se incline (2x = 8).
2. Sienta a 12 alumnos, 4 por mesa (p = 4, M = 3).
3. Con k = 4, busca el candidato distinto de 0 que pone verde el punto (x = 4).
4. Haz que x² + bx + 25 sea un cuadrado completo (b = 10).
5. Pide un área para la que sirva un solo ancho (A = 25, el cuadrado).
6. Arma el tablero cuya ecuación es x² − 11x + 24 = 0 (3 y 8 dm).

## 4. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (código, respaldo) |
| --- | --- | --- | --- |
| 1 | En 2x + 5 = 2x + 9 se quita 2x de cada lado. ¿Cuántas soluciones tiene? | Ninguna | x = 2 (TAL-RESTA, hip.), todo número (TAL-DEGENERADA, hip.), x = 0 (TAL-DEGENERADA, hip.) |
| 2 | 4 alumnos por cada computadora: ¿qué ecuación? | A = 4C | 4A = C (AL1, documentado), A + 4 = C (AL3, parcial), 4A = 4C (AL2, parcial) |
| 3 | ¿Qué conjunto contiene todas las soluciones de x² = 3x? | {0; 3} | {3} (AL15, documentado 29/42), {0} (TAL-RAMA), {−3; 3} (TAL-OPUESTO) |
| 4 (nueva) | x² + 6x = 16: ¿qué conjunto tiene todas sus soluciones? | {−8; 2} | {2} (TAL-UNA-RAIZ: se queda con la raíz positiva; hipótesis: la investigación de ChatGPT lo atribuye a Tall, Lima y Healy 2014, sin verificar), {−7; 1} (TAL-COMPENSA: suma 9 a un solo lado), {−2; 8} (TAL-SIGNO-H) |
| 5 | ¿Cuántas raíces reales tiene 2x² − 4x + 3 = 0? | Ninguna | dos (TAL-DELTA-SIGNO), una doble (TAL-DELTA-CERO) |
| 6 | En 2x² − 10x + 12 = 0, ¿cuánto suman las raíces? | 5 | 10 (TAL-NORMALIZA), −5 (TAL-SIGNO-SUMA), 6 (TAL-PRODUCTO) |

Las predicciones 1, 2, 3, 5 y 6 conservan pregunta, correcta e ids de opción (el avance las respeta). La 4 es nueva.

## 5. Tabla de letras y símbolos

| Letra | Significado (uno solo en la unidad) |
| --- | --- |
| x | la incógnita (lo que pesa una caja, una edad, un ancho en dm); x₁ y x₂ son las dos raíces de una cuadrática |
| a, b, c | los coeficientes de ax² + bx + c = 0 (a, el de x²). En la lineal ax + b = 0, a multiplica a x y b es el número suelto, como en los libros |
| Δ | el discriminante, b² − 4ac |
| k | un número por hallar en el enunciado (parámetro) |
| A, C, M, p | idea 2: alumnos, computadoras, mesas, alumnos por mesa; en la idea 5, A es el área pedida del marco (con aviso) |

Aviso escrito en `letras`: en la idea 5, A es un área (en la idea 2 eran alumnos); cada ejercicio la dice.

## 6. Mapa de colores por magnitud (§5b)

- **violeta (c-f):** la incógnita x, las raíces x₁ y x₂ y sus cuentas (x₁ + x₂, x₁ · x₂): lo que se busca;
- **naranja (c-o):** los coeficientes a, b, c, lo que se lee en la ecuación (y el área pedida A del marco, que hace de c);
  en la idea 2, los alumnos A;
- **turquesa (c-i):** el discriminante Δ y la esquina que completa el cuadrado (lo que se agrega); en la idea 2, las
  mesas o computadoras;
- **tinta:** pesas, parámetro k, números sueltos; **ni carmín ni verde** (no hay ángulos; verde junto a naranja no se
  distingue). Lo comprueba la prueba propia.

## 7. Práctica: qué existe y qué falta por idea

Hoy la unidad tiene dos plantillas compartidas: `traductor-enunciados` (escena de planteo, con RM y Sistemas) y
`sistemas-ecuaciones` (generador de admisión, con Sistemas, Matrices y Valor absoluto). Ninguna separa las ideas. Se
crea **`ecuaciones-cuadraticas-practica`** (formato «predicciones», `TIPOS_POR_IDEA`, cuatro tipos por idea con nivel
de examen) y las dos viejas pasan a «Más mesas del tema» (`rehacer` para esta unidad) con `unidades` en cada problema de
papel.

| Idea | Tipos |
| --- | --- |
| 1 | despejar (1) · paréntesis (2) · fracciones (2) · parámetro k que deja sin solución (3, UNI 2021-1) |
| 2 | consecutivos (1) · edades (2) · utilidad con costo fijo (3, San Marcos 2021 y 2023-I) · por cada (1) |
| 3 | x² = kx (1, AL15) · trinomio factorizado (2) · producto igual a un número (3, AL14) · dominio x²/x (2) |
| 4 | cuadrado igual a d (1) · completar (2) · fórmula general con a ≠ 1 (2) · marco alrededor de un rectángulo (3, San Marcos 2025-II) |
| 5 | cuántas raíces (1) · k para raíz doble (2) · k con a que depende de k (3) · signo de Δ con a y c de signos opuestos (2) |
| 6 | suma (1) · producto (1) · ecuación con suma y producto (2, San Marcos 2022) · raíces al cuadrado (3, San Marcos 2024-I) |

## 8. Datos del mundo («En el mundo», uno por idea; verificados en la web el 1 dic)

1. **Al-jabr**: «álgebra» viene del título del libro de al-Juarismi (Bagdad, hacia 820); *al-jabr* (restaurar) y
   *al-muqábala* (balancear) son las operaciones de sumar y quitar lo mismo en los dos lados (MacTutor, DSB «Al-Khwarizmi»).
2. **El problema de los estudiantes y los profesores** (Clement, Lochhead y Monk, *American Mathematical Monthly* 88,
   1981): un 37 % de universitarios lo respondió mal, casi siempre con 6S = P. *Auditoría (1 dic): el 37 % no se pudo
   comprobar en una fuente accesible; el texto dice «Muchos», sin cifra, y cita además Clement 1982 (JRME 13).*
3. **Boole y x² = x** (*Las leyes del pensamiento*, 1854): x(1 − x) = 0 deja solo 0 y 1, la base de la lógica binaria
   (Stanford Encyclopedia of Philosophy, «George Boole»).
4. **El promedio y los mínimos cuadrados** (Legendre, 1805, apéndice de *Nouvelles méthodes…*): con medidas de una sola
   cantidad, el número que hace mínima la suma de los errores al cuadrado es el promedio; completar el cuadrado lo
   muestra (Encyclopedia of Mathematics, «Legendre»).
5. **Trazado de rayos**: los programas que dibujan sombras y reflejos en películas y videojuegos deciden si un rayo toca
   una esfera con el discriminante de una cuadrática (Haines y otros, *Ray Tracing Gems*, cap. 7, 2019; Shirley, *Ray
   Tracing in One Weekend*).
6. **La tablilla AO 8862** (Louvre, babilónica): pide el largo y el ancho de un rectángulo conociendo su suma y su área
   con algo agregado, lo lleva a una suma y un área y lo resuelve con la mitad de la suma (Høyrup, *Algebra in
   Cuneiform*, cap. 4). *Corregido en la auditoría (1 dic): la tablilla no da el área sola.*

La historia de la unidad pasa de las tablillas y al-Juarismi (que ahora están en «En el mundo» y en la historia de
Productos notables) a las soluciones negativas que Cardano llamó «ficticias» (1545).

## 9. Riesgos de orden (`requiere`)

- La unidad pide `algebra.productos-notables`: el cuadrado de una suma (idea 4) y la diferencia de cuadrados se dan por
  sabidos y van en los datos. La factorización de un trinomio (que es de «Factorización», más adelante en la rama) no se
  pide: en los datos va (x + m)(x + n) = x² + (m + n)x + mn como identidad, y los trinomios de los ejercicios se arman con
  ella.
- Raíces no reales y números complejos no entran: Δ < 0 se dice «ninguna raíz real».
- «Ecuaciones polinomiales» (calidad 2) usa como dato la fórmula general, Δ y −b/a, c/a: no cambia nada allá.

## 10. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, sin partir.** El planteo sube al lugar 2 (8 de 10 preguntas de San Marcos son de planteo y se apoya
   solo en la idea 1); el planteo cuadrático va como nivel examen en las ideas 4 y 6. *Descartada:* dejar el planteo al
   final (las ideas cuadráticas no lo necesitan y el alumno llegaba tarde a lo que más se pregunta).
2. **Idea nueva `completar-cuadrado`** antes del discriminante: la versión anterior usaba completar el cuadrado en Mira
   sin enseñarlo, y la fórmula general aparecía sin deducirse. *Descartada:* la propuesta de ChatGPT de siete ideas
   (separaba «una igualdad hace una promesa» y «despejar sin perder casos»): aquí los casos degenerados ya son la Predice
   de la idea 1, y siete ideas obligaban a partir la unidad.
3. **Se conservan cinco Predice** (pregunta, correcta e ids), porque tres tienen errores documentados (AL1, AL15) y las
   otras dos siguen siendo predicciones de algo que el juego no muestra. Solo la nueva idea suma una; el avance va a
   `REHECHAS_E6` para que quien terminó las cinco ideas de antes conserve «Ya la estudié».
4. **Colores:** x y las raíces en violeta (antes naranja), coeficientes en naranja, Δ en turquesa; ni carmín ni verde.
   Igual que «Ecuaciones polinomiales», para que la rama se lea igual. *Descartada:* conservar los de antes (verde junto a
   naranja).
5. **Letras:** ax + b = 0 para la lineal, como en los libros y la academia (la investigación proponía bx + c = 0 para no
   cambiar el papel de b; se avisa en la tabla de letras). La suma y el producto van como x₁ + x₂ y x₁ · x₂, sin S y P
   (S y P eran estudiantes y profesores en la versión anterior).
6. **Factorizar trinomios** con la identidad (x + m)(x + n) en los datos, sin el aspa (es de «Factorización»).
   *Descartada:* pedir el aspa simple (la unidad no la tiene en `requiere`).
7. **Las escenas viejas** `traductor-enunciados` y `sistemas-ecuaciones` pasan a «Más mesas del tema» con `rehacer` para
   esta unidad, y cada problema de su papel dice de qué unidad es.
8. **Ítems de la prueba:** dos a la reserva (`lc-01` utilidad con costo fijo, `lc-02` ecuación con suma y producto), con
   la práctica nueva; las formas ya tienen 10 pares.
9. **Hechos de «En el mundo» históricos** en las ideas 1 y 6 (al-jabr, la tablilla AO 8862): son lo que la regla hizo
   posible (el nombre del curso, el método de la mitad de la suma). *Descartada:* temperatura en −40 °C = −40 °F (es de
   Física) y claves RSA (ya están en Productos notables).
10. **Práctica, tipo `rectangulo`:** la teoría pide la ecuación con suma y producto (como San Marcos 2022); la práctica
    pide el largo, que sale de ella, porque con las cuatro ecuaciones parecidas la correcta quedaba siempre «en el
    centro» de las alternativas (la regla de fugas del generador). El ítem `lc-02` de la prueba pide la ecuación.
11. **Pieza compartida `balanza`:** opción nueva `pesaAncha` (aditiva; solo esta unidad la usa): con el ancho de siempre
    el número de la pesa sobresalía de su trapecio.

## Cambios (1 dic, notas de la sesión sobre la idea 1)

- La Predice de la idea 1 ya no dibuja en equilibrio 2x + 5 = 2x + 9: la balanza va trabada, con el aviso «Trabada:
  todavía no se suelta». El revelar la muestra inclinada hacia los 9 kg, y «Mira» suma dos pasos que la sueltan con
  cajas de 1 kg y de 4 kg: siempre se inclina hacia el 9.
- Cada ecuación de «La regla» va en su propia línea (texto en palabras, ecuaciones en la fórmula, con «·» de separador
  entre líneas): la fórmula general, Δ = b² − 4ac, ax² + bx + c = 0 y x² − sx + p = 0. Igual en las tarjetas de «Lee»,
  los pasos de «Mira», la consigna de la idea 5 y «En el mundo» de la idea 6. Quedan ecuaciones cortas dentro de los
  pasos de los ejemplos resueltos (cada paso trae además su ecuación aparte).
