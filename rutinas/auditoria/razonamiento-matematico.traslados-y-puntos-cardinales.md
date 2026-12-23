# Auditoría de contenido: «Traslados y puntos cardinales» (razonamiento-matematico.traslados-y-puntos-cardinales)

23 dic 2026. Auditor externo (Fable; cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`, encargo de `5-auditor.md`), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Decisiones del constructor: `docs/tanda-b3/propuesta-traslados-y-puntos-cardinales.md`.

**Veredicto: pasa a calidad 2: sí** (sin hallazgos graves; las medias quedaron corregidas y con prueba).

## Qué se revisó
- Los 45 ejemplos, leídos uno por uno, con la cuenta rehecha a mano: respuesta, pasos, letra y cada distractor de los 15 de nivel 3. Sin errores; una sola alternativa correcta en cada uno. Las ideas 1 y 2, además, con un script propio (camino cuadra por cuadra; torre contada por recursión, sin la fórmula).
- «Ahora tú» y «Así se resuelve»: 200 semillas por idea de cada uno (1 200 preguntas, 9 tipos) con un script que lee el texto que ve el alumno (en el plano girado, el dibujo y su flecha N) y rehace la cuenta sin el código de la unidad. 0 fallas, antes y después de corregir.
- Las 3 Predice con sus distractores, las 3 misiones (ninguna cumplida al abrir; todas alcanzables), los pasos de Mira, las reglas y las 3 preguntas de «En el mundo».
- Práctica `plantillas/traslados-y-puntos-cardinales-practica/`: 2 400 problemas de los 12 tipos rehechos desde el enunciado (0 fallas; letra correcta A 480, B 539, C 514, D 497, E 370), los 24 casos de `casos.json` y los 8 problemas de papel, a mano.
- Los «Datos» agregados a 25 problemas de papel de `rm-movimientos` (6), `rm-rumbos` (10), `rm-trasvases` (6) y `traslados-sucesos` (3): cada línea contra su enunciado y su respuesta; las 10 de rumbos y las 3 de sucesos, con la cuenta rehecha. Solo los problemas de esta unidad recibieron datos: los de `juegos-recreativos` y `frecuencia-de-sucesos` no se tocaron.
- Validador con `calidad: 2` y 200 semillas: 0, antes y después. Reglas del papel: 0.
- Lo guardado contra main (`b3a2e7e3`, unidad 0.2.0): mismos ids de las 3 ideas, de sus controles y manijas, de las 4 mesas con sus controles y rangos, y los retos en la misma posición y con la misma meta (solo cambió la redacción de dos). La torre sumó «Momento» (`JUEGOS_CAMBIADOS`, con prueba). Las Predice de la torre y del número cambiaron de pregunta y se borran una vez (`prediccionTRA`, con prueba); la de lo caminado conserva pregunta, ids y respuesta.
- Fuentes de «En el mundo» y de la historia, abiertas otra vez (abajo).
- Figuras en celular, claro y oscuro: hojas de contacto de los 8 momentos de las 3 ideas y de los 45 ejemplos (claro), y de los momentos en oscuro. Nada encimado ni fuera de la tarjeta; ningún color se pierde en oscuro.

## Graves
Ninguna.

## Medias (corregidas)
| # | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|
| M1 | Papel de `traslados-sucesos`, problema 8 | El dato «Los rumbos contrarios se restan» era el método, no un hecho (lección 12) | «Norte y sur son rumbos contrarios; este y oeste, también.» |
| M2 | Práctica, tipo `meta` | La explicación de una incorrecta decía «así el primero sigue con más»; con la diferencia menor que la mitad de lo pedido era falso (39 y 35, que el segundo tenga 10 más: con 3, el segundo ya queda arriba) | Dice lo que siempre es cierto: «La diferencia tiene que cambiar D + m, no \|D − m\|». Prueba nueva en `generador.test.js` |
| M3 | Idea 3, ejemplos 6 y 12 | Los Datos no daban las sumas (hay que sumar las cartas), pero la figura las escribía y las dibujaba en barras: hacía el primer paso del resuelto | La figura trae solo las cartas (`verSumas: false`, sin barras). Con prueba |
| M4 | Idea 1, «En el mundo» | «Junta los tramos de la ida, igual que tú»: el resumen de Müller y Wehner dice que la hormiga no hace la suma exacta, sino una aproximación | «de un modo aproximado, parecido a como tú juntas los rumbos de Rosa». Con prueba |
| M5 | Idea 3, Juega (lector) | La manija tapaba el número de la carta que pasó, y la consigna decía 30 y 18 con la figura abierta en 27 y 21 | Manija en la esquina de la carta; consigna «Antes, Ana tenía 30 puntos y Beto, 18…». Con prueba |
| M6 | Idea 1, «En el mundo» (lector) | La hormiga, dibujada bajo el rótulo «comida», se tomaba por la comida; las dunas («^») no se reconocían | La comida son migas; la hormiga va sobre la vuelta, con su rótulo; sin dunas |
| M7 | Idea 2, Juega (lector) | La manija tapaba el disco 1 y, en «Pasa el grande», no hacía nada al arrastrarla | Va en el palo, encima del último disco, y a la mitad también cambia los discos. Con prueba |

## Menores
- Corregidas: la Predice de la idea 1 no decía de dónde sale «2 cuadras» (ahora: 5 − 3 = 2, quitarle el tramo al oeste a la línea recta); en el plano girado los Datos no decían de qué lado queda el este; «neto» y «netos», que la unidad nunca presenta, salían en ocho textos de las mesas (ahora «lo que queda»); la fuente decía «traducida por P. Stockmeyer» y la página no nombra traductor («en la versión en inglés que publica»); la historia llamaba «cuerda» a la corredera (el museo dice solo *log*: «instrumento»); en `rm-rumbos` 4, «cos 120° = −1/2» delataba el ángulo (ahora da también cos 60°); la misión de la torre bajó de 3 a 2 renglones en 360 px.
- Del lector, corregidas: la voz de Mira 1 hablaba del oeste antes de que hubiera oeste; «lo que queda de este a oeste» (regla, Datos y letras) pasó a «lo que sobra al restar este y oeste»; el ejemplo 3 de la idea 1 daba en Datos la definición de L, casi la respuesta; «depósito» solo en un título; el ejemplo 3 de la torre afirmaba sin motivo; los ejemplos «faltan» mostraban la torre entera sin decir que es la del inicio; el ejemplo 14 de la idea 3 era más fácil que el 8 (ahora van 12 y vuelven 5).
- Sin corregir, anotadas: el globito de «final» sale echado cuando el último tramo llega de costado (dibujo de prueba); las alternativas de cinco ejemplos de nivel 3 no van de menor a mayor; en el papel de la práctica, los dos «avanzados» son cortos (torre de 4 discos); la regla de la idea 2 presenta 2ⁿ − 1 sin que Mira la muestre (Juega sí deja ver 1, 3, 7, 15 y 31).

## Lo que se preguntó en especial
- **Si algo previo regala la Predice de la idea 2 (31 con 5 discos).** No. Lee da las reglas del juego; la misión y su «Listo» hablan de dónde esperan los discos; la leyenda, el glosario y el ícono no traen 63 ni «el doble más uno». Lo que sí se ve al jugar es «15 de 31» cuando va a pasar el grande: con eso el alumno arma 31 + 1 + 31, que es lo que la idea busca. El juego y la mesa llegan a 5 discos; la torre de 6 no se ve antes.
- **Si acortar la misión sube el primer control en 360 px.** No alcanza. `barrer.js` pide que el primer control termine sobre el borde de la barra (692 px). Hoy termina en 787 (idea 1), 768 (idea 2, después de acortar; antes 791) y 753 (idea 3). Un renglón son unos 23 px: aun con misión y consigna de un renglón faltarían unos 48, 7 y 37 px. Lo que pesa es la figura (200 px), la lectura y el aviso de arrastre. El dibujo sí entra entero en la primera pantalla en las tres. Queda como en las unidades hermanas.

## Fuentes abiertas (23 dic 2026)
| Idea | Fuente | Qué dice | Estado |
|---|---|---|---|
| 1 | pmc.ncbi.nlm.nih.gov/articles/PMC281735 (Müller y Wehner, PNAS, 1988) | «integrate their tortuous outbound routes and return home along straight (inbound) routes»; no es una suma exacta | Abre; texto ajustado (M4) |
| 2 | cs.wm.edu/~pkstoc/page_1.html y page_2.html | Ocho discos de madera; un millón de francos; 18 446 744 073 709 551 615; «more than five billion centuries»; «more than four minutes» con ocho discos | Abren; coincide |
| 2 | mathshistory.st-andrews.ac.uk/Extras/Hanoi | Lucas, París, 1883 | Abre; coincide |
| 3 | world.rugby/rankings/explanation (14 nov 2014) | «sides take points off each other»; «Whatever one side gains, the other loses» | Abre; coincide |
| Historia | whipplemuseum.cam.ac.uk, «Navigational Arts» | Estima con brújula y corredera; las corrientes, por experiencia | Abre; «cuerda» corregido |

## Decidido por la sesión (Gerson revisa después)
- Los «Datos» siguen trayendo la fórmula de la regla (el lector nota que así «casi no hay que recordar nada»): es lo que pide el contrato, punto 13, y la práctica la pliega.
- La figura de un ejemplo de camino muestra dónde termina (es el camino mismo); la línea recta no se dibuja cuando es lo pedido.

## Lo que está bien y hay que copiar
- Los casos de los ejemplos quedan en `_motor.CUENTAS` y la prueba los rehace por otro camino (búsqueda en anchura sobre las 3ⁿ posiciones de la torre).
- El juego de la torre muestra tres momentos en vez de mover disco por disco: deja ver «15 de 31» sin decir la regla.
- `USADOS` y `toca()`: «Así se resuelve» y «Ahora tú» nunca repiten un caso del juego, la Predice o los ejemplos.

## Reglas que propondría para el validador
| Regla | Qué mira | ¿Automática? |
|---|---|---|
| `figura-suma` | Si la figura de un ejemplo escribe un total («suma 45») que no está en el enunciado ni en los Datos y sí en el resuelto | Sí, sobre el SVG |
| `papel-dato-metodo` | Línea de Datos del papel con un verbo de método en impersonal («se restan», «se suman», «se divide») | Sí, por lista de verbos; con excepciones |
| `siFuera-resultado` | Lo que un `siFuera` afirma que pasa «con ese valor» («sigue con más», «quedan iguales») | Solo con una prueba por unidad |
| `manija-sobre-numero` | Una manija cuyo centro cae sobre un rótulo numérico de la figura | Sí, en `barrer.js` |

## Pruebas
`traslados-y-puntos-cardinales.test.js` (13), `rm-traslados.test.js`, práctica (`generador.test.js`), las cuatro plantillas hermanas, `nucleo/avance.test.js`, los cuatro `juegos-cambiados*.test.js`, `herramientas/papel-reglas.test.js`: en verde. `contenido/teoria/teoria.test.js`: en verde. `npm run -s catalogo`: sin cambios en `app/datos`. `ecuaciones-ancho.js`: todo cabe (26 pantallas, 127 renglones). `barrer.js` en pc-1366 y cel-360: laboratorio 4 de 4, juega 3 de 3, mira 3 de 3; primera pantalla lista en todo salvo «Juega» en cel-360 (0 de 3, ver arriba).
