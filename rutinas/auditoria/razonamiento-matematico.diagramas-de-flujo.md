# Auditoría de contenido: «Diagramas de flujo y operadores» (razonamiento-matematico.diagramas-de-flujo)

10 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 17, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md`, las 21 lecciones de `docs/metodo/unidad/lecciones-e10-e11.md` y la §4 de
`docs/revision-14-etapas.md`, idea por idea. Propuesta: `docs/etapa17/propuesta-razonamiento-matematico.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/diagramas-de-flujo.js` (rama `claude/etapa-17`): 6 ideas
  (paso-a-paso, condicion, seguir-un-bucle, contador-y-acumulador, operadores, tabla-de-operacion) con sus 90 ejemplos,
  Lee, juego y misión, Predice, Mira, regla, «En el mundo», «Así se resuelve» y «Ahora tú» (1200 semillas de cada uno),
  el glosario (15 términos) y `letras`. También su prueba propia.
- La pieza `nucleo/kit/piezas/rm-flujo.js` (escenas `flujo`, `maquina`, `tabla`) y su prueba.
- La práctica nueva `plantillas/rm-flujo-ideas/` (18 tipos, `casos.json`, `papel.json`, prueba) y la vieja
  `plantillas/rm-diagramas-flujo` (con `"rehacer": true`).
- Los bloques compartidos: `prediccionDF`/`estudiadaDF` en `nucleo/avance.js`; `df-01` y `df-02` en
  `catalogo/pruebas/verificar.js` y en la reserva de `catalogo/pruebas/razonamiento-matematico.json` (6 códigos `DF-…`).
- La app a 390 px con servidor propio en el puerto 4713 (`--entera --lector`).

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/810348975748/scratchpad/aud-razonamiento-matematico/scripts/`:
`volcar.js` saca lo que ve el alumno —enunciado, nodos de la figura, celdas de la tabla, descripción en pasos— y
`cuentas.py` lo resuelve con un intérprete propio en Python con fracciones exactas, sin el código de la unidad).
- 2552 respuestas, 0 diferencias: los 90 ejemplos, 200 semillas de «Así se resuelve» y 200 de «Ahora tú» por idea
  (2400), 3 semillas por tipo de la práctica (54) y los 8 problemas de `papel.json` (escritos en pasos).
- A mano, los 30 ejemplos de nivel 3 con cada distractor: todos con su valor exacto salvo uno (abajo, M4). Letras de
  nivel 3 por idea: C A E B D · A D B E C · B D A E C · D A E B C · E C A D B · C E B A D.
- Las 6 predicciones con sus distractores (11 · 14, 7, 8; S/ 8 · S/ 12; ninguna vuelta; 31 · 32, 5, 15; 10 · 16, 11, 6;
  neutro 3 en la tabla 3412/4123/1234/2341), las 6 misiones (7 vasos con inicio 10 o 6; paquete de 2 kg; 7 → 22 en 3
  vueltas; S/ 25 con 5 depósitos; a = 2 y b = 5; 3 ∗ 1 = 0) y las 6 preguntas de «En el mundo» (7; «3 o más» incluye
  el 3; Collatz con 21 da 7 vueltas: 21, 64, 32, 16, 8, 4, 2, 1; Luhn con 2583 da 3 + 7 + 5 + 4 = 19; (4 ∗ 8) ∗ 12 = 9 con
  7 y 8 de distractores; ningún gesto neutro).
- La reserva: `df-01` A (3 → 48; 24, 40, 96) y B (5 → 80; 40, 70, 160); `df-02` A (5 ∗ 8 = 21; 18, 15, 10) y B
  (4 ∗ 5 = 14; 13, 12, 8). Bien.

**Validador.** Con `calidad: 2` simulada y 200 semillas: 0 hallazgos (la prueba propia lo corre). Las reglas del papel
simuladas: 0 fallas.

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| A1 | 1 y 8 (se entiende; lo que se dice es verdad) | idea 1, ejemplo 7 y «Así se resuelve» del tipo «mostrado» (función `resuelto`, rama de secuencias) | «Mostrar antes de cambiar»: x = 7, +5, mostrar, ×2. El último paso dice «Al llegar a «Fin», x vale 12», y x vale 24. Pasa en todo caso «mostrado» con 3 cajas o menos y una caja después de «mostrar». | Si se pide lo mostrado y hay una caja después, el último paso dice «“mostrar x” escribe el valor de ese momento…». |
| A2 | 13 y lección 13 (no se adivina sin leer) | «Ahora tú» de las ideas 3 y 4, y de la idea 1 tipo «dos» | Ordenadas las opciones, la correcta está siempre en el mismo puesto: bucles (los tres tipos) y registros (tipos 0 y 1) con la correcta nunca la mayor ni la menor (0 %, «la tercera menor» acierta el 100 %); idea 1 tipo «dos» e idea 4 tipo «tres», siempre la mayor (100 %). Medido en 400 semillas por tipo. | Elegir cuántos distractores van por debajo de la correcta (al azar, sembrado por el caso) y sumar errores reales del lado que falta. |

### Media

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 13 (fuga de forma), encargo | práctica `rm-flujo-ideas`, tipo «cero» | La correcta es la mayor o la menor en 3 de cada 100 problemas (1800 semillas, `medirFugas`). Sus cuatro errores caen dos a cada lado. | Equilibrar en `cerrar` y sumar dos errores reales: el número del rombo (DF-06) y hacer la caja de después antes del bucle (DF-02). Prueba con piso del 20 %. |
| M2 | 13 (fuga de forma) | práctica, todos los tipos | Con una regla que no lee («la k-ésima menor»), varios tipos pasan de lejos el azar más 10 puntos: contar y sumar +78, final-bucle +62, vueltas +45, inicio +41, cero +34, final +30. Con la medida de la casa (`probarFugas`, extremo ≤ 75 %) solo falla «cero» por abajo. | Equilibrar en `cerrar` para todos; en «sumar», el error de sumar los valores después del cambio; en registros C, el «una vuelta menos» siempre. Queda alto en contar, vueltas, final-bucle e inicio (ver «Reglas que faltan»). |
| M3 | 8 (verdad) y 1 | idea 1, ejemplo 8 (y todo caso con «x ← x + y») | «La caja «x ← x + y» toma el valor que y tiene en ese momento y le suma el valor de y». Dice y donde va x, y sin números. | «toma el valor que x tiene en ese momento, 4, y le suma el valor de y, 1». |
| M4 | 15 (distractor con su valor) | idea 5, ejemplo 11 | «15 mete cada resultado en el lugar de b y no en el de a»: así sale 14 (3 ∗ 4 = 10, 2 ∗ 10 = 14), que es otra opción. El 15 sale de cambiar de lugar los datos en las tres cuentas: 2 ∗ 1 = 5, 3 ∗ 5 = 11, 2 ∗ 11 = 15. | Decir el error que da 15. |
| M5 | 1 (se entiende) | idea 5, ejemplos 8 y 10 (y «Así se resuelve» con dos paréntesis sumados o restados) | En (3 ∗ 2) − (2 ∗ 3), el segundo paso dice «Ese resultado ocupa el lugar de su paréntesis. Ahora la cuenta es 2 ∗ 3»: el 7 no entra en 2 ∗ 3. | «Después, el otro paréntesis: en 2 ∗ 3, …». |
| M6 | 3 (nada antes de presentarlo) | idea 1, Lee, tarjeta 4 | El texto presenta «La caja inclinada «mostrar x»», pero el dibujo de esa tarjeta no tiene ninguna caja inclinada. Los ejemplos la usan desde el 5. | Agregar la caja «mostrar x» al dibujo de la tarjeta. |
| M7 | 10 y lección 19 («En el mundo» no regala su pregunta) | idea 6, «En el mundo» | El título dice «Piedra, papel o tijera no tiene neutro» y el párrafo cierra «no existe un gesto que «no haga nada»»; la pregunta es «¿Cuál de los tres gestos es el elemento neutro?». | Título «… es una tabla de operación»; el párrafo deja solo la fila de la piedra, y el alumno prueba los otros dos. |
| M8 | 10 y lección 19 (hechos con fuente primaria) | ideas 1 y 2, «En el mundo» | Sin red a las fuentes primarias (fourmilab.ch tampoco resuelve en esta sesión). La forma de la tabla de Lovelace y «donde el sol cae más fuerte por la altura» quedaron sin confirmar en la fuente. | Lovelace con cautela («según las copias que se conservan»); la sierra, con lo que dice la OMS en general (a más altura, más radiación UV). |
| M9 | lección 4 (palabra de doble sentido) | idea 5, Lee y juego; idea 1, voz; idea 3, ejemplo 12 | «recibe» es el término del glosario para «←» (guarda y borra el anterior), y se usa con otro sentido: «La segunda recibe las mismas tarjetas», «Esta máquina recibe dos tarjetas», «recibe S/ 7 en cada vuelta». En la consigna sale subrayado y su ficha dice otra cosa. | «A la segunda entran…», «suma S/ 7…», «Mira qué valor usa la segunda caja». |

### Baja

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| B1 | lección 2 (concordancia) | idea 3, ejemplo 5 y todo bucle de una vuelta | «Son 1 vuelta.» La prueba de concordancia no lo veía. | «El bucle da 1 vuelta.» |
| B2 | 8 | idea 3, ejemplo 6 y bucles de cero vueltas | «Al salir, x conserva el valor que le dejó la última vuelta» cuando no hubo ninguna. | «… conserva el valor del inicio: ninguna vuelta lo cambió». |
| B3 | 1 | idea 1, regla | «Una caja como la de abajo» con dos cajas en la ecuación. | «Cada caja, como las de abajo, …». |
| B4 | lección 5 | ideas 1 a 6, «Vale si» | Varias condiciones traen una nota después del «;» («si te saltas una caja…»). | Dejar; es estilo de toda la unidad y se entiende. |
| B5 | lección 12 | idea 1, ejemplo 15 | Datos: «Deshacer una caja: aplicar la operación contraria…». Da el método. | Dejar: es el nivel 3 que estrena la idea de deshacer y la práctica no la da. Anotado. |
| B6 | lección 1 | idea 5, ejemplo 11 | «1 ∗ 2 = 4 y 4 ∗ 3 = 11» dentro del texto del paso. | Dejar: dos igualdades cortas; la cuenta final va en la ecuación. |
| B7 | 10 | idea 5, «En el mundo» | «Por eso un reglamento de notas dice exactamente cómo se calcula el promedio final» es una generalización sin fuente. | Dejar; es de sentido común y no es un dato. |
| B8 | 4 y lección 11 (un color por variable) | pieza `rm-flujo`, cajas del diagrama | La leyenda dice «x (naranja)» y la tabla de vueltas pinta x de naranja, pero en las cajas («x ← x + 5», «¿x < 20?») la x va en tinta. | Decisión de la pieza (texto de caja en un solo color, legible en rombos chicos). Se deja y se anota para Gerson. |

## Lo que está bien y hay que copiar al molde

- La prueba propia rehace todo con un intérprete que **ejecuta el dibujo** (nodos y flechas), no el programa: si la
  figura y la cuenta se separan, falla.
- El juego no deja ver la Predice: la balanza no ofrece el paquete de 3 kg, el frasco no llega a S/ 20, la perilla es otra
  tabla que la de Predice.
- Cada distractor de Predice y de «Ahora tú» sale de un modo de error del motor (`correr(p, { viejo | orden | falta |
  mas | menos | … })`), con su código y su valor: el valor del siFuera es el de la opción por construcción.
- La práctica dibuja su propio SVG y escribe la descripción completa en pasos como `alt`; el papel usa esa misma
  descripción. Su prueba la vuelve a ejecutar.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `fuga-puesto` | En «Ahora tú» y en la práctica, por tipo, ninguna regla «la k-ésima menor/mayor» acierta más que el azar más 10 puntos; como mínimo, la correcta es extremo entre 10 % y 75 %. `probarFugas` solo pone techo. | Sí: `medirFugas` con piso, y el puesto en el orden. Ya se pide como piso en la prueba de esta unidad y de su práctica. |
| `regla-texto-plano` | `regla.texto` es texto plano (el lector lo pinta sin colores y un arreglo mostraba «[object Object]»). | Sí. |
| `resuelto-fin` | Una frase «Al llegar a «Fin», x vale N» en un resuelto se comprueba ejecutando el dibujo. | Solo en unidades con diagramas (prueba propia, ya está). |
| `concordancia-verbo` | «Son 1 …», «Quedan 1 …»: verbo plural con 1. | Sí, en `texto-crudo`. |

## Correcciones (10 dic)

Todas con su prueba, que falla con la versión anterior (comprobado poniendo el archivo viejo en su lugar).

- **A1, M3, B1, B2, M5:** en `resuelto` y `resueltoEx` de la unidad. Prueba nueva «los resueltos dicen lo que de verdad
  pasa…» en `diagramas-de-flujo.test.js`: ejecuta el dibujo y compara cada «Al llegar a «Fin», x vale N» (90 ejemplos y
  200 semillas de «Así se resuelve» por idea), y rechaza «toma el valor que y … le suma el valor de y», «la última
  vuelta» con cero vueltas, «Son 1 …» y «Ese resultado ocupa…» entre dos paréntesis sueltos.
- **A2:** `opcionesTexto` elige cuántos distractores van por debajo de la correcta con un azar sembrado por el caso, y se
  sumaron tres errores reales: «hiciste las dos primeras cajas al revés» (idea 1, tipo «dos»), «respondiste el valor de x
  al salir» (DF-14, vueltas) y «una vuelta de más» también en el tipo de tres cajas (idea 4). Extremo por tipo ahora entre
  14 % y 64 %. Prueba nueva «fuga de forma en «Ahora tú»» (entre 10 % y 75 %, 400 semillas por tipo).
- **M1 y M2:** `equilibrar` en `cerrar` de `rm-flujo-ideas` (azar propio sembrado por los datos, para no mover
  `casos.json`); en «cero», dos errores nuevos; en «sumar», el de sumar después del cambio; en registros C, «una vuelta
  menos» siempre. «cero» pasa de 3 % a 26 % de extremo. Pruebas nuevas: `probarFugas` de la casa y un piso del 20 % por
  tipo. `papel.json` regenerado con `herramientas/papel-generador.js`. **Queda** la medida estricta alta en contar
  (+64), sumar (+35), final-bucle (+48), vueltas (+38) e inicio (+42): los errores reales de contar caen casi todos por
  encima (n + 1, la suma, el valor al salir). Decidido por la sesión, Gerson revisa después: se acepta con la medida de la
  casa y se propone `fuga-puesto` para todo el curso.
- **M4:** el ejemplo 11 de la idea 5 dice ahora «15 cambia de lugar los dos datos en cada cuenta: 2 ∗ 1, después 3 ∗ 5
  y después 2 ∗ 11».
- **M6:** la tarjeta 4 de Lee de la idea 1 dibuja la caja «mostrar x».
- **M7:** «En el mundo» de la idea 6 se titula «Piedra, papel o tijera es una tabla de operación» y solo cuenta la fila
  de la piedra (al papel lo deja igual; a la tijera, no). La prueba nueva lo comprueba.
- **M8:** Lovelace: «Las escribió en una tabla, la de su nota G: según las copias que se conservan, cada fila es una
  operación y unas columnas guardan las variables…». Sierra: «suele ser más alto que en la costa, porque a más altura hay
  menos aire que frene esa radiación». Decidido por la sesión, Gerson revisa después: los cuatro hechos se quedan
  (Collatz «hasta 20 cifras» queda por debajo de 2⁶⁸; la patente de Luhn y el umbral 3 de la OMS son conocidos), y se
  verifican en la fuente primaria cuando haya red.
- **M9:** cinco textos cambiados; la prueba nueva rechaza «recibe» con el otro sentido en Lee, juego y ejemplos.
- **B3:** regla de la idea 1. B4 a B8 se dejan, con su razón arriba; B8 queda para Gerson.

Después de las correcciones: `ecuaciones-ancho` completo (53 pantallas, 367 renglones): sin hallazgos. Las cuentas
aparte se volvieron a correr: 2552, 0 diferencias. Las correcciones del lector en frío están en
`rutinas/frio/razonamiento-matematico.diagramas-de-flujo.md` («Correcciones de la ronda 1»).
