# Lector en frío: Álgebra · Lógica, conjuntos y juegos lógicos

Ronda 1 (10 dic 2026). Lector delegado: alumno de 5.º de Juliaca, solo capturas de celular en tema claro. Ideas en este
orden: condicional, equivalencias, operaciones, potencia, cuantificadores, certezas. Cada idea tiene 8 pantallas (Lee,
Juega, Predice, Mira, La regla, En el mundo, Así se resuelve, Ahora tú). De Lee, Mira y «Así se resuelve» solo veo la
primera tarjeta o el primer paso; no lo cuento como falla.

Comprobé a mano cada tabla de verdad, cada conteo de conjuntos y cada orden de la cola. **No encontré ninguna respuesta
equivocada**, ni en las pantallas ni en los 90 ejemplos (`ej-*`). Lo que más falla es la presentación, sobre todo
la pantalla «La regla».

## Falla grave, que se repite: «La regla» muestra `[object Object]`

En 4 de las 6 ideas, el párrafo de la regla sale roto: donde va una letra de color (p, q, A, B) aparece
`,[object Object],`. Pasa en:

- condicional (5-regla): «El condicional ,[object Object], → ,[object Object],, …». Es la única pantalla donde se
  explican ~, ∧ y ∨, y no se puede leer. Después, en equivalencias y en los ejemplos, el recuadro «Datos» usa ∧ y ∨
  como si ya los conociera.
- operaciones (5-regla): la unión, la intersección, la diferencia y el complemento salen con `[object Object]`.
- potencia (5-regla): «[object Object], ⊂ ,[object Object], significa…», «P(,[object Object],)».
- cuantificadores (5-regla): «∀x ∈ ,[object Object],: ,[object Object],(x)».

Equivalencias y certezas se ven bien. Como alumno, en esas cuatro pantallas no aprendo nada del texto: solo me sirven la
tabla o el dibujo y el recuadro de fórmulas, que sí se ve bien.

## Parte 1: momentos

### 1. Proposiciones y condicional

- **Lee**: veo un cartel («Si te llevas un libro, dejas tu carné»), un muñeco «Ana» y dos iconos: un libro naranja y un
  carné verde. El libro y el carné se reconocen. No pide nada todavía.
- **Juega**: tres alumnos con libro. Toco «dejó su carné / no lo dejó» y abajo dice si cumple o rompe la regla. p = se
  lleva un libro, q = dejó su carné. La misión (que nadie rompa la regla) se entiende. El rótulo «Con libro y sin
  carné: 2 de 3 rompen la regla» sale con otra letra (con serifa), como si fuera otro texto. Aprendí que con libro y
  sin carné se rompe la regla.
- **Predice**: Eva salió, su carné no está y nadie rompió la regla. Respuesta C (no se llevó libro). La comprobé. La
  caja «?» y la caja punteada bajo Eva se entienden. Bien.
- **Mira**: cuatro alumnos, uno por caso (libro/carné). Ana, Beto, Dana y Elio se distinguen bien. Aprendí que hay 4
  casos y que solo uno rompe la regla.
- **La regla**: la tabla p, q, p → q está bien (V V V; V F F; F V V; F F V) y la fila VF está marcada. El texto está
  roto (ver arriba). El recuadro «V → F da F / V → V, F → V y F → F dan V» se entiende.
- **En el mundo**: Filón de Megara. La pregunta (a mediodía, ¿cuál es falsa?) da B: «Si es de día, entonces es de
  noche» es V → F. Bien.
- **Así se resuelve**: piscina y gorro. Solo veo el paso 1. No hay dibujo.
- **Ahora tú**: moto y casco. Respuesta C (Wendy). Es casi copia del «Así se resuelve»: misma forma, cuatro personas,
  mismo «Datos».
- Mi ejercicio: «Si llueve, saco paraguas». Ayer no saqué paraguas y cumplí la regla. ¿Llovió? No: si hubiera llovido
  sin paraguas, sería V → F.

### 2. Equivalencias y tautologías

- **Lee**: «Cartel 1» y un «Cartel 2 ¿?». Se entiende: hay que buscar un cartel que diga lo mismo.
- **Juega**: elijo el cartel 2 (q → p o ~p → ~q) y un alumno. La misión (cumple el 1 y rompe el 2) sale con Dana y q → p.
  Lo comprobé. Bien. El rótulo vuelve a salir con serifa.
- **Predice**: cartel 3 «Si no dejaste tu carné, no te llevas un libro». Revisé los cuatro: da igual que el original en
  todos. Respuesta D. La opción C («como los otros dos carteles») confunde: ¿cuáles otros dos?
- **Mira**: tabla con filas Ana, Beto, Dana y Elio. Los títulos «p → q  ~q → ~p  q → p» llegan pegados al borde
  derecho, y «q → p» casi se corta.
- **La regla**: tabla de p → q, ~q → ~p y ~p ∨ q. La comprobé fila por fila: V F V V en las tres. Está bien. El texto
  se lee bien. «Contingencia» no está subrayada como las demás palabras del glosario. Aparece De Morgan en las
  fórmulas, pero ni la tabla ni el texto lo explican.
- **En el mundo**: cuervos de Hempel. Respuesta C (contrarrecíproca). Bien.
- **Así se resuelve / Ahora tú**: contradicción y tautología. En «Ahora tú», C, ~(p ∧ ~p), es la tautología. Comprobé
  que D, q → (p ∧ q), falla con q V y p F. El «Datos» repite la definición de ∧ y ∨, que no pude leer en la regla de
  la idea 1.
- Mi ejercicio: ¿es tautología p → (p ∨ q)? Solo podría fallar con p V, y entonces p ∨ q es V. Sí, es tautología.

### 3. Operaciones con conjuntos

- **Lee**: ocho fichas de alumnos con insignias A (naranja) y B (verde). Se entiende muy bien.
- **Juega**: elijo una lista (en A, en B, en A y en B…) y se marcan los alumnos. La misión «solo Elsa» sale con «en B, no
  en A». Bien.
- **Predice**: 12 + 9 − 5 = 16 (C). Lo comprobé. El dibujo es solo un cartel con los números y el texto «¿Cuántas
  credenciales?», y abajo queda un hueco blanco grande.
- **Mira**: dos aros A y B. Claro.
- **La regla**: diagrama 7 | 5 | 4: 7 + 5 = 12, 5 + 4 = 9 y la suma da 16. Está bien. Los números quedan sobre un fondo
  de puntitos y se leen con esfuerzo. El texto está roto (ver arriba).
- **En el mundo**: Google y el signo menos. 80 − 30 = 50 (C). Bien. La fuente (`…/2466433).`) se sale del borde de la
  tarjeta.
- **Así se resuelve / Ahora tú**: B − A y A − B = {4, 8} (D). Bien. En «Ahora tú», Nox dice «Primero el cruce», que no
  ayuda mucho en una diferencia.
- Mi ejercicio: A = {1, 2, 3, 4}, B = {3, 4, 5}. A ∪ B = {1, 2, 3, 4, 5}, A ∩ B = {3, 4}, B − A = {5}.

### 4. Subconjuntos y conjunto potencia

- **Lee**: tres frascos de crema (mayonesa m, kétchup k, tártara t). Los tres son el mismo frasco gris. Sin el
  rótulo, no sabría cuál es cuál, ni siquiera que son cremas (parecen botellitas de pegamento).
- **Juega**: con el control «cremas en el carrito» crece la lista de pedidos. Con 1 crema salen ∅ y {m}, que quedan
  separados por un hueco raro. La leyenda pone {m, k} de ejemplo, que todavía no aparece. Aprendí que cada crema
  duplica los pedidos.
- **Predice**: con 4 cremas, 16 (C). Abajo del dibujo queda un hueco blanco grande.
- **Mira / La regla**: la lista de 8 pedidos (∅, {m}, {k}, {m, k}, {t}, {m, t}, {k, t}, {m, k, t}) está completa y sin
  repetidos. Lo comprobé. El texto de la regla está roto.
- **En el mundo**: siete segmentos, 2⁷ = 128. Con cinco segmentos, 2⁵ = 32 (C). Bien.
- **Así se resuelve / Ahora tú**: {4, 6, 5, 1, 5, 1} y {9, 9, 6, 4, 7, 6}. Los dos tienen 4 elementos distintos y la
  respuesta es 16 en ambos. «Ahora tú» es el mismo ejercicio con otros números y el mismo resultado: no me hace pensar
  nada nuevo.
- Mi ejercicio: ¿cuántos subconjuntos propios tiene {a, e, i}? 2³ − 1 = 7.

### 5. Cuantificadores y contraejemplo

- **Lee / Juega**: cinco focos. El foco encendido se dibuja gris relleno con rayitas y el apagado, solo con el
  contorno. Un foco encendido gris no se ve prendido; lo entiendo por las rayitas, no por el color. La misión (que
  «todos» sea F y «algún» sea V) sale apagando uno.
- **Predice**: Rosa (bus y temprano) basta para que la frase sea falsa. A. Bien. El cartel repite el enunciado y abajo
  queda un hueco blanco.
- **Mira**: el foco 4 está apagado y «todos» pasa a ser falso. Claro.
- **La regla**: los focos y las dos frases se ven bien. El texto está roto. Las fórmulas de negación se ven bien, aunque
  se parten en dos renglones.
- **En el mundo**: Euler, n² + n + 41. 40² + 40 + 41 = 1681 = 41². Comprobé la pregunta: n² + n + 11 da primos de 0 a 9
  (11, 13, 17, 23, 31, 41, 53, 67, 83, 101) y con 10 da 121 = 11². Respuesta C. Bien.
- **Ahora tú**: A = {1, 3, 5, 7}. Solo «∀x: x² ≥ x» es verdadera (A). Bien.
- Mi ejercicio: «Todo número de {2, 4, 6, 9} es par». Es falso: el 9 es el contraejemplo.

### 6. Juegos lógicos y certezas

- **Lee**: un quiosco (casita con ventana) y tres siluetas con «?». Se reconoce como un puesto.
- **Juega**: elijo un orden de la cola y se marcan las pistas. Lía, Mario, Nico: pista 1 ✗ y pista 2 ✓. Lo comprobé.
  Las órdenes que cumplen las dos pistas son Mario, Nico, Lía y Nico, Mario, Lía. «Pista 1: × / Pista 2: ✓» quedan
  debajo del dibujo del quiosco, como si fueran del quiosco.
- **Predice**: si Lía está antes que Nico, quedan LMN, LNM y MLN. Solo «Nico no es el primero» pasa en los tres (A).
  Bien.
- **Mira / La regla**: seis órdenes. Están tachados los tres donde Nico va antes que Lía. Correcto. El texto de la regla
  habla de «peor caso», «se suma lo que pide la meta» y «parentescos», que no aparecieron en Lee, Juega ni Mira: me
  dejan perdido.
- **En el mundo**: damas, Schaeffer 2007. Falta un espacio: «nunca.El juego». La pregunta da C. Bien.
- **Así se resuelve**: O M L N, así que el 4.º es Nico. Lo comprobé, y es la única solución.
- **Ahora tú**: L O N M, así que el 2.º es Olga (B). Es la única solución. Bien.
- Mi ejercicio: Ana, Beto y Ciro. Beto está justo detrás de Ana y Ciro no es el último. Solo vale Ciro, Ana, Beto.

## Parte 2: tarjetas de ejemplos (lector/01 a 18)

Ninguna tarjeta trae dibujo, salvo el diagrama de tres aros de operaciones-11 (que no está en `lector/`). Todas las
cuentas están bien.

| # | Idea | Qué piden | ¿Basta lo dado? | Me pierdo en | Notas |
|---|------|-----------|-----------------|--------------|-------|
| 01 | condicional 3 | valor de p ∧ q | sí | — | bien |
| 02 | condicional 8 | ~(p ∨ q) → q | sí | — | «de ~» queda al final del renglón, separado de «(p ∨ q)» |
| 03 | condicional 14 | ¿4 es necesaria para 12? | sí | «Las otras dos no prueban ninguna dirección» | B es correcta. La opción E, «que no se puede clasificar», es rara |
| 04 | equivalencias 3 | p ∧ ~p | sí | — | bien |
| 05 | equivalencias 8 | negar «pan o queso» | sí | — | «~p ∧ / ~q» se parte en dos renglones |
| 06 | equivalencias 14 | ~p → q ≡ ? | casi | «se niega la primera parte: p ∨ q» | da por sabido que negar ~p da p (doble negación) |
| 07 | operaciones 3 | A − B = {1, 5} | sí | — | bien |
| 08 | operaciones 8 | exactamente una mascota = 22 | sí | «14 − 6 = 8» | el 14 sale dos veces (20 − 6 y los 14 de gato) y confunde. El «Datos» da la fórmula de la unión, que el resuelto no usa |
| 09 | operaciones 14 | (A − B) ∪ (B − A) | sí | — | bien |
| 10 | potencia 3 | ¿{2, 7} ⊂ A? | sí | — | usa ∉ sin presentarlo |
| 11 | potencia 8 | «papaya», 8 subconjuntos | sí | — | bien |
| 12 | potencia 14 | aumento de 16, 4 elementos | sí | «8 parte 16 en dos, y 3 sale de…» | la explicación de los errores es telegráfica |
| 13 | cuantificadores 3 | el 2 | sí | — | bien |
| 14 | cuantificadores 8 | negar ∀x: x > 3 | sí | — | bien |
| 15 | cuantificadores 14 | quitar el 9 | sí | — | «∀x ∈ / A» se parte en dos renglones |
| 16 | certezas 3 | 3·2·1 = 6 | sí | — | bien |
| 17 | certezas 8 | caramelos, 6 | sí | — | el «peor caso» solo sale aquí y en la regla rota de la idea |
| 18 | certezas 14 | tío abuelo | **no** | — | el «Datos» no define «tío abuelo»: hay que saberlo de memoria |

- Las que mejor se entienden: 07, 11 y 16.
- Las que peor se entienden: 08 (el 14 repetido), 06 (salto de la doble negación) y 18 (vocabulario no dado).
- ¿Suben los niveles? Sí. En cada idea, la 3 es directa, la 8 pide dos pasos y la 14 tiene alternativas con trampa.
- ¿El recuadro «Datos»? Ayuda casi siempre y no regala la respuesta. A veces distrae: en la 08 trae una fórmula que no
  se usa. En la 18 le falta lo que hace falta.

### Los otros 72 ejemplos (`ej-*`)

Revisé todos los que faltaban. Todas las respuestas están bien: tablas de 4 y 8 filas, el conteo de tres talleres
(10 + 9 + 8 + 5 + 4 + 3 + 3 = 42; 50 − 42 = 8), las colas de cuatro personas (operaciones-11 da Rosa; certezas-12 deja
tres órdenes, y en todos Rosa va primera) y los distractores. Lo raro:

- operaciones-11: «cada cruce de dos, sin los 3 del centro, deja 5, 4 y 3». El 3 de banda y coro sin ajedrez se
  confunde con el 3 del centro, y en «20 − 5 − 3 − 3» no sé cuál 3 es cuál. En el dibujo, el «?» de fuera de los aros
  no está explicado, y el aro C es negro, no de un color de variable.
- operaciones-07: la respuesta (5) coincide con «5 juegan los dos» y puede premiar una mala lectura.
- condicional-07/11/13: la r no tiene color, mientras p y q sí.
- equivalencias-07: la fila VF también sirve, pero la respuesta da solo FV como si fuera la única.
- equivalencias-11: «~p ∨ q niega bien y no cambia el conector» se entiende con dificultad.
- cuantificadores-15: «3 y 5 toman por contraejemplos a los negativos» no explica de dónde sale el 3.

## Lo que me trabó

- condicional 5-regla: el texto sale con `[object Object]`, justo donde se explican ~, ∧ y ∨
- operaciones 5-regla: el texto sale con `[object Object]` (unión, intersección, diferencia, complemento)
- potencia 5-regla: el texto sale con `[object Object]` (⊂, P(A), n(A))
- cuantificadores 5-regla: el texto sale con `[object Object]` (∀, ∃, p(x))
- equivalencias 8-ahora tú y tarjetas: el «Datos» usa ∧ y ∨, que nunca vi explicados de forma legible
- certezas 5-regla: habla de «peor caso», «meta» y «parentescos», que no salen en Lee, Juega ni Mira
- potencia 1-lee y 2-juega: los tres frascos de crema son iguales y grises; sin rótulo no sé qué son
- cuantificadores 1-lee y 2-juega: el foco «encendido» es gris; se ve apagado
- condicional, equivalencias, operaciones y certezas 2-juega: el rótulo del resultado sale con otra letra (serifa)
- certezas 2-juega: «Pista 1/Pista 2» quedan pegadas bajo el quiosco, como si fueran de él
- operaciones 5-regla: los números 7, 5 y 4 sobre puntitos se leen con esfuerzo
- operaciones 6-mundo: la fuente se sale de la tarjeta
- certezas 6-mundo: falta un espacio en «nunca.El juego»
- equivalencias 4-mira: los títulos de las columnas llegan al borde y «q → p» casi se corta
- equivalencias 3-predice: la opción C dice «como los otros dos carteles» sin decir cuáles
- operaciones, potencia y cuantificadores 3-predice: hueco blanco grande bajo un dibujo que solo repite el enunciado
- potencia 7-resuelve y 8-ahora tú: el mismo ejercicio con el mismo resultado (16)
- condicional 7-resuelve y 8-ahora tú: casi copia (regla y cuatro personas)
- tarjeta 08 (operaciones 8): el 14 sale dos veces con distinto sentido
- tarjeta 06 (equivalencias 14): salta la doble negación sin decirlo
- tarjeta 18 (certezas 14): «tío abuelo» no se deduce de los datos
- tarjetas 02, 05 y 15: las fórmulas se parten a media expresión («de ~ / (p ∨ q)», «~p ∧ / ~q», «∀x ∈ / A»)
- ej-operaciones-11: el 3 del centro y el 3 de banda y coro se confunden en el resuelto

## Correcciones de la ronda 1 (10 dic, auditor)

| Lo que trabó | Qué se hizo | Prueba |
| --- | --- | --- |
| «La regla» con `[object Object]` en condicional, operaciones, potencia y cuantificadores (grave) | `regla.texto` pasa a texto plano en las cuatro ideas (la app lo pinta con `esc()`). Con eso ~, ∧, ∨, ⊂, P(A), ∀ y ∃ vuelven a leerse en su regla. | Nueva en `logica-y-conjuntos.test.js`: todo lo que la app pinta como texto plano (regla, condición, títulos, fuentes, controles, glosario) es un texto y no trae «[object Object]». Falla con la versión anterior. |
| Regla de certezas: «peor caso», «meta», «parentescos» sin presentar | La regla los dice en palabras: «la certeza sale del peor caso: la suerte que más tarda en dar lo pedido»; «en una familia, alguien puede ser hijo y padre a la vez». | Validador (tope de 60 palabras). |
| «Así se resuelve» y «Ahora tú» casi iguales (potencia: el mismo ejercicio con 16; condicional: cuatro personas las dos) | Con la misma semilla, «Así se resuelve» sale de otro tipo (corrido dos lugares). | Nueva: en las seis ideas y 40 semillas, los dos son de tipos distintos. Oráculo propio: 0 diferencias en 200 semillas. |
| Tarjeta 18 (certezas 14): «tío abuelo» no sale de los datos | Datos: «Tío: hermano de tu padre. Tío abuelo: hermano de tu abuelo. Bisabuelo: padre de tu abuelo». | Lectura. |
| Tarjeta 06 (equivalencias 14): salta la doble negación | El resuelto lo dice («negar una negación la quita») y va en Datos: ~(~p) ≡ p. | Lectura. |
| Tarjeta 08 (operaciones 8): el 14 con dos sentidos; Datos con una fórmula que no se usa | Gato pasa a 15 (solo gato 9, respuesta 23); Datos: «los 6 están contados entre los 20 y entre los 15». | Rehecho: 14 + 9 = 23. |
| ej-operaciones-11: el 3 del centro y el 3 de banda y coro | Cruces 7, 9 y 5: zonas 9, 11, 7, 4, 6, 2 y 3 (ninguna repite el 3); la respuesta (8) y los distractores (11, 14, 29, 42) quedan, rehechos. | Script: 50 − 42 = 8; 50 − 39 = 11; 50 − 36 = 14; 50 − 21 = 29. |
| ej-operaciones-07: la respuesta 5 coincide con el dato 5 | Total 32: responde 7. | Rehecho. |
| ej-equivalencias-07: la respuesta da una fila como si fuera la única | Pregunta por las filas: son dos (V F y F V). | Rehecho. |
| ej-cuantificadores-15: «3 y 5 toman por contraejemplos a los negativos» | «3 cuenta además al −1, que sí cumple: 1 > −1. 5 cuenta los cinco elementos». | Rehecho. |
| Predice de equivalencias, opción C «como los otros dos carteles» | «como los dos carteles del juego». | Lectura. |
| Regla de equivalencias: De Morgan en las fórmulas, no en el texto | «Las leyes de De Morgan niegan un «y» o un «o»». | Validador. |
| Tarjetas 02, 05 y 15: fórmulas partidas | Espacios que no se parten dentro de ~(p ∨ q) → q, ~p ∧ ~q y ∀x ∈ A. | Validador; `ecuaciones-ancho` (antes: todo cabe). |
| El foco encendido gris se ve apagado | La pieza rellena el foco encendido con naranja, el color de p(x) «x está encendido»; el apagado queda hueco. | Nueva en `alg-logica.test.js`. |
| «En el mundo» de operaciones: la fuente se sale de la tarjeta | La dirección larga pasa a «artículo 2466433 de la ayuda». | Lectura. |
| «nunca.El juego» | Un solo párrafo con su espacio. | Validador. |
| Nox de operaciones («Primero el cruce») | «Ubica cada elemento en su zona». | — |

Quedan, para Gerson o para otra pieza (no son de esta unidad o son dibujos de prueba):
- Las tres botellas de crema iguales y grises (dibujo de prueba de `alg-logica`, M4): pintarlas por crema chocaría con
  los colores de variable; Gerson decide el dibujo.
- «Pista 1/Pista 2» bajo el quiosco, el hueco blanco bajo las figuras de Predice (notas reservadas), los números sobre
  puntitos del diagrama de dos aros (`alg-venn`), los títulos de columna justos en la tabla de equivalencias
  (`alg-tabla`, no se cortan a 390 px) y la letra con serifa de la lectura del juego (estilo de `app/`).
- «Contingencia» sin subrayar y la leyenda {m, k} que sale después de agregar el kétchup: menores.
- En «Ahora tú» de parentescos, los nombres de parentesco de las opciones (nieto, sobrino nieto, bisnieto) no van en
  Datos; el resuelto los explica por generaciones. Queda anotado.
