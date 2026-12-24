# Traslados y puntos cardinales (tanda B3, 23 dic 2026)

Unidad `razonamiento-matematico.traslados-y-puntos-cardinales`, v0.3.0. Se rehízo contra el contrato «se entiende sin profesor» con las mismas tres ideas, los mismos ids y las cuatro mesas del laboratorio. Base: `docs/investigacion/etapa20/razonamiento-matematico.traslados-y-puntos-cardinales.md` y `docs/investigacion/codigos-rm-procesos.md`.

## Ideas

| Id | Título | Objeto | Misión | Predicción |
| --- | --- | --- | --- | --- |
| `camino-y-flecha` | Lo caminado y dónde terminas | Plano del barrio donde Rosa reparte menús en bicicleta | Pedalea 7 cuadras y termina a 5 en línea recta (3-4 o 4-3) | 3 al este, 4 al norte y 3 al oeste: ¿a cuántas cuadras termina? (4) |
| `torre-que-se-muda` | La torre que se muda | Torre de Hanói de madera | Muestra una torre de 4 discos justo cuando va a pasar el grande | Con 5 discos son 31; ¿y con uno más grande debajo? (63) |
| `pasar-un-numero` | Un número cambia de grupo | Cartas con puntos de Ana y Beto | Deja a Beto con 6 más que Ana (la carta 9) | Ana suma 26 y Beto 18: ¿qué carta las iguala? (la 4) |

Reglas: `d = √(x² + y²)` con los rumbos contrarios ya restados; `T(n) = 2 · T(n − 1) + 1`, que también es `2ⁿ − 1`; `cambio = 2 · p`.

## Letras y colores

| Color | Qué nombra |
| --- | --- |
| Naranja | L, lo recorrido; la diferencia de las sumas |
| Turquesa | d, la línea recta; p, lo que pasa; los discos de encima |
| Carmín | El disco grande |
| Violeta | T(n), los movimientos |
| Tinta | x, y, n; los palos A, B y C |

Sin verde. Las personas son Ana y Beto porque los palos ya se llaman A y B.

## Práctica

`plantillas/traslados-y-puntos-cardinales-practica/`, doce tipos, cuatro por idea, con contextos que la teoría no usa:

- Idea 1: `distancia`, `regreso`, `girado` (la flecha N no apunta hacia arriba), `sobra`.
- Idea 2: `minimo`, `discos`, `grande`, `faltan`.
- Idea 3: `igualar`, `cartas`, `meta`, `intercambio`.

Los 24 casos de `casos.json` se resolvieron aparte en Python. El papel trae 8 problemas. Las cuatro prácticas de antes siguen en la ficha, después de la nueva; a 25 problemas de su papel se les agregaron los «Datos» que pide la regla `papel-datos` para una unidad con `calidad: 2`, sin tocar enunciados ni respuestas.

## «En el mundo»

| Idea | Dato | URL | Frase | Abierta |
| --- | --- | --- | --- | --- |
| 1 | La hormiga *Cataglyphis fortis* sale por un camino torcido y vuelve por una ruta recta (Müller y Wehner, 1988) | https://pmc.ncbi.nlm.nih.gov/articles/PMC281735 | «integrate their tortuous outbound routes and return home along straight (inbound) routes» | 23 dic 2026 |
| 2 | La hoja de 1883 dice que ocho discos toman más de cuatro minutos | https://www.cs.wm.edu/~pkstoc/page_2.html | «At one move per second it requires more than four minutes to move a tower of eight disks» | 23 dic 2026 |
| 2 | Con 64 discos hacen falta 18 446 744 073 709 551 615 movimientos; ofrecía un millón de francos | https://www.cs.wm.edu/~pkstoc/page_1.html | «which would require more than five billion centuries!» | 23 dic 2026 |
| 2 | Édouard Lucas inventó el juego | https://mathshistory.st-andrews.ac.uk/Extras/Hanoi/ | Página dedicada a la torre de Lucas | 23 dic 2026 |
| 3 | En la tabla mundial de rugby los puntos se intercambian | https://www.world.rugby/rankings/explanation | «sides take points off each other based on the match result. Whatever one side gains, the other loses.» | 23 dic 2026 |
| Historia | La navegación por estima: brújula, corredera y corrientes | https://www.whipplemuseum.cam.ac.uk/explore-whipple-collections/astronomy-and-empire/navigational-arts | «Sailors continued to track location by 'dead reckoning'» | 23 dic 2026 |

Notas: *billion* es mil millones en inglés. Los 6 m y 8 m de la hormiga y los 80 puntos del rugby son casos inventados para la cuenta. No se encontró un dato peruano con fuente primaria para estas tres ideas. No abrieron y no se usan: el PDF de Myrmecological News en zobodat.at (403) y el artículo de Springer (pide ingreso).

## Lo que el alumno ya guardó

- Ideas, mesas y controles conservan sus ids. El juego de la torre sumó `fase` («Momento»): un caso viejo abre en «Inicio» con sus mismos discos (`JUEGOS_CAMBIADOS`).
- Las predicciones de `torre-que-se-muda` y `pasar-un-numero` cambiaron de pregunta: se borran una vez las respuestas sin huella (`REHECHAS_E6`, marca `prediccionTRA`). La de `camino-y-flecha` pregunta lo mismo y se queda.
- No se sumaron ideas: «Ya la estudié» no cambia.

## Decisiones tomadas (Gerson revisa después)

1. La idea 3 pasó de «Pasar un número, mover el doble» a «Un número cambia de grupo»: el título de antes daba la respuesta de la predicción.
2. La predicción de la torre pasó de «con 3 discos son 7, ¿y con 6?» a un solo disco más. Se responde con lo que se vio al jugar, sin adivinar una fórmula.
3. El dibujo de la primera predicción trae dos tramos; con el tercero ya se vería dónde termina.
4. El juego de la torre muestra tres momentos (inicio, pasa el grande, final). Moverla paso a paso queda en la mesa «La mudanza paso a paso».
5. Se quitó de la historia la mención a Mackay (1804): la página del museo lo cita por las observaciones lunares, no por la estima.
6. Los dibujos (barrio, torre, cartas y hormiga) son de prueba de la sesión y llevan `data-prueba="si"`.
7. En un celular de 360 px, el primer control del juego queda debajo de la primera pantalla, como en casi todas las unidades hermanas. El dibujo, la lectura y el control sí se ven juntos al bajar.
8. `calidad: 2` queda fuera hasta la auditoría.

## Pendiente (no se construyó)

La investigación muestra tres tipos frecuentes que ninguna idea cubre: trasvases con jarras, cruces de río y rumbos oblicuos (N 30° E). Hoy se practican en `rm-trasvases`, `rm-movimientos` y `rm-rumbos`, sin teoría. Si Gerson quiere, dan para una o dos ideas nuevas.
