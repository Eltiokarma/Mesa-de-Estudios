# Auditoría de contenido: «Números reales e intervalos» (algebra.numeros-reales)

23 dic 2026. Auditor externo (cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`docs/metodo/unidad/5-auditor.md`), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara:
`docs/molde-unidad.md`. Reglas automáticas: `docs/metodo/unidad/reglas-validador.md`. Decisiones de la unidad:
`docs/etapa18/propuesta-algebra.md`. Lector en frío: `rutinas/frio/algebra.numeros-reales.md`. Primera auditoría de la
unidad rehecha (Etapa 18).

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/numeros-reales.js` (sin `calidad: 2`): las 5 ideas con sus momentos, los 75
  ejemplos, el glosario (17 términos), la historia, las 3 mesas del laboratorio con sus 12 retos, y «Ahora tú» y «Así se
  resuelve» en 200 semillas por idea; la prueba propia.
- La práctica `plantillas/reales-practica/` (20 tipos, 4 por idea, `casos.json` y `papel.json`).
- Los pares de la reserva `re-01` y `re-02` (`catalogo/pruebas/algebra.json`) y la ficha del catálogo.
- La app en celular (390 px) y en pantalla ancha (1280 px, lo que saca `herramientas/capturas-teoria.js --ancha`), en
  claro y en oscuro, antes y después de corregir, con servidor propio en el puerto 4201. En oscuro y en ancho no hay
  nada cortado ni ilegible.

**Validador.** `Teoria.problemas` con `calidad: 2` simulada (60 semillas): sin hallazgos, antes y después de corregir.
`herramientas/papel-reglas.js` simulando la marca: sin hallazgos en las tres plantillas de la ficha.
`papel-generador.js`: el papel queda igual después de los cambios del generador.

**Cuentas.** Rehechas con un script propio (`recuento.js`, en el scratchpad de la sesión,
`e18out/algebra.numeros-reales/`), que **lee solo el texto que ve el alumno** (enunciado y opciones): no usa `_v`, ni
`_datos`, ni el código de la unidad. Cada pregunta se reconoce por su forma (186 formas distintas) y se resuelve por su
lado: los conjuntos, como predicados evaluados en los extremos y en un punto de cada tramo; la imagen de un intervalo,
calculando la expresión en los dos extremos después de comprobar por muestreo que es monótona; los enteros, contados uno
por uno; a ± c, por las cuatro esquinas. Cada opción se lee de su texto (intervalo, unión, {…}, ∅, cadena de
desigualdades, número) y un intervalo mal escrito no cuenta como correcto.
- **3028 cuentas, 0 fallas**, antes y después de corregir: 1000 casos de «Ahora tú» (una sola opción cumple y es la
  marcada, cuatro opciones distintas), 1000 respuestas de «Así se resuelve», 1000 problemas de la práctica (200 por idea,
  los 20 tipos), los 20 casos de `casos.json` y los 8 problemas del papel.
- Los 75 ejemplos, uno por uno, a mano: la respuesta, y en los 25 de nivel 3 el valor de cada alternativa con el error que
  su explicación le atribuye. Todos cuadran.
- Las cinco Predice con sus distractores (ninguno vale lo que la correcta; 0,999… = 1 es cierto y por eso no está en
  ⟨0; 1⟩), las cinco misiones (ninguna cumplida al abrir; cada «bien» es cierto siempre que se cumple), los 12 retos del
  laboratorio, los pasos de los cinco «Mira» y los pares `re-01` ([1; 9], [−2; 8]) y `re-02` ([−11; 7⟩, ⟨−10; 6]).

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)
Ninguno. No hay una cuenta mal ni una regla falsa.

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | Regla 3 | Laboratorio, mesa «Dos intervalos» | El laboratorio se abre con 0 ideas hechas y la mesa abría con `[−1; 3] ∩ ⟨3; 5⟩ = ∅`: los números y la respuesta de la Predice de la idea 3 | Abre con A = [−4; 0] y B = ⟨−1; 6⟩ |
| M2 | Regla 3 | Laboratorio, mesa «Supremo, ínfimo…» | Abría con «sup 3, sin máximo», y dos retos decían «que S no tenga máximo» y «uno con máximo y otro sin él»: la Predice de la idea 5 pregunta si un tramo abierto tiene mayor elemento | Abre con los dos extremos dentro; consigna y retos hablan de si el extremo «está en S» |
| M3 | 4, lector | Idea 1, «Así se resuelve» y «Ahora tú» | El primer caso ordenaba decimales, justo después de una regla sobre invertir al multiplicar; la voz decía «mira el signo del número que multiplica» también cuando no se multiplica nada | El primer tipo es `afin`; voz nueva |
| M4 | Regla 4 | Ideas 3 y 4, laboratorio | La x del eje salía naranja en la idea 3 y en dos mesas (violeta en el resto); en la idea 4 el tramo de x llevaba el rótulo «x» en naranja junto a la x violeta del eje | Todos los ejes en violeta; el tramo se rotula con su intervalo |
| M5 | 3 | Idea 5, juego | Dos manijas iguales, sin letra: no se sabía cuál era b y cuál c; con c dentro del tramo, no se veía | b y c con su letra; S escrito arriba |
| M6 | 3 | Ideas 2, 3 y 5 | ∈ y ⇔ sin leer en la tarjeta que los estrena; ∅ y {3} en las opciones de la Predice 3 sin decir qué son; «sup S» sin presentar | Una frase en «Lee» (ideas 2 y 5) y un dato de notación en la Predice 3 |
| M7 | 13 | Idea 4, Datos | «Si x está entre p y q, kx + m está entre kp + m y kq + m» y «Si 0 < p ≤ x ≤ q…»: cuatro letras para decir una idea, y es el paso hecho | Datos en palabras, sin p ni q |
| M8 | 3 | Ejemplo «Un conjunto sin techo» | «Si k es positivo, k + 1 está en S…»: k sin presentar (en la unidad k es el factor que multiplica) | Resuelto sin letra |
| M9 | Mensajes | Idea 3 «Ahora tú» y práctica (`union`) | Con dos tramos que se tocan, la explicación decía «entre 3 y 3 hay un hueco» (25 de 3000 semillas en la práctica) | Dice «el 3 no está en A ni en B» |
| M10 | Mensajes | Idea 4 «Ahora tú» (`afin-pos`) | El error «suma m a un solo extremo» podía salir como un intervalo al revés, `[9; 4⟩`, con la explicación «Bien el 9» | m se suma al extremo que deja el intervalo bien ordenado |
| M11 | Mensajes | Práctica (`afin`, `afin-neg`) | Con m = 0, dos explicaciones decían «Bien sumar 0» (36 de 3000 semillas) | Otro texto cuando m = 0 |
| M12 | 4 | Ejemplos de la idea 3 | Ninguna tarjeta de operaciones traía la recta; el lector releyó «Un agujero en el medio» | Recta con los dos tramos (sin el resultado) en nueve ejemplos |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | Laboratorio, reto 1 de «Dos intervalos» | Se cumplía con A reducido a un punto dentro de B, y el «bien» decía «se tocan en un extremo» | El reto pide dos tramos de verdad |
| B2 | Idea 5, `supremo` | «por debajo de el 4» | «del 4» |
| B3 | Idea 3, Lee y regla | «A ∩ B junta lo que está en los dos»; el «Vale si» era un consejo | «deja»; condición de verdad |
| B4 | Idea 4, Mira y regla | Puntos sobre el eje 1/x con el rótulo «x = 5»; la regla usaba p y q | Rótulos 1/2, 1/5, 1/4; regla en palabras |
| B5 | Idea 2, Mira | El tramo x < 1 en naranja (el color de a) | Violeta |
| B6 | Idea 1 | `aprendizaje`: «dos desigualdades iguales»; en el juego, «a» quedaba pegada a «k·a» al abrir | «del mismo sentido»; abre con a = −2 y b = 3 |
| B7 | Letras | La d no se usa; la c también es el número suelto de la idea 5 | Tabla al día |
| B8 | Idea 5, Predice | Dato «El 1 lleva ⟩», cortado | «…: no está en el intervalo» |

### Sin corregir (se anotan)
- **Idea 4, juego:** la recta va de −14 a 14 y el dibujo queda chico en el celular. Achicar k y m cambia la misión; se deja.
- **Idea 4, regla:** el tramo 1/x va dibujado sobre un eje que dice «x». La pieza `recta` no permite un eje sin nombre.
- **Manijas huecas:** la app dibuja toda manija de arrastre como un círculo hueco, y en esta unidad «hueco» significa «no
  entra» (ideas 2 y 5, laboratorio). Es de `app/teoria.js`, que tiene otro dueño.
- **Idea 2, nivel 3:** «La pieza de la fábrica» no es más difícil que «La maleta del viaje» (lector).
- **Dibujos de prueba:** la ficha del taller no marca el tramo de 12 a 16 en su regla, y la bolsa de papa se reconoce por
  el cartel. Son SVG de prueba (`alg-reales`).
- **`re-01` (reserva):** mide |x − a| ≤ r, y el valor absoluto salió de esta unidad (lo enseña
  `algebra.valor-absoluto-y-radicales`). Sus cuentas están bien; la etiqueta de unidad quedó vieja.

## Regla 3, 4 y 5
- **Regla 3.** Lee, Juega, Mira, glosario, título y pregunta de cada idea no traen la respuesta de su Predice (prueba
  propia, y revisión a mano). El juego de la idea 3 prepara la trampa (con B = [m; 5⟩ el 3 entra; en la Predice, B abre con
  ⟨) sin resolverla. Los ejemplos se abren después de predecir. El laboratorio sí adelantaba dos (M1, M2). **Queda:** en la
  mesa «Supremo, ínfimo…», si el alumno saca un extremo, la lectura dice «sin máximo»; es lo que la mesa enseña y ya no
  sale al abrir.
- **Regla 4.** Corregida (M4, B5). Prueba propia: todos los ejes en violeta y ningún rótulo «x» en otro color.
- **Regla 5.** Los 75 ejemplos y los generadores son propios. No hay texto, figura ni solución tomados de un manual. Las
  dos preguntas de San Marcos (2021 y 2025-I) solo orientan el tipo; están en `docs/datos/admision-unmsm.csv`.

## Datos del mundo real y fuentes

| Dato | Dónde | Fuente | Estado |
| --- | --- | --- | --- |
| «En el siglo XIX, varios matemáticos los fundaron con cortes de racionales o con sucesiones; Dedekind publicó su propuesta en 1872» | Historia | O’Connor y Robertson, «The real numbers: Stevin to Hilbert», MacTutor | **Verificado** (página leída el 23 dic: los cortes, de 1858, se publicaron en 1872; Méray, Heine y Cantor, con sucesiones) |
| San Marcos 2021 pidió la imagen de un intervalo por una expresión racional; 2025-I, desigualdad de medias | Comentarios y propuesta | `docs/datos/admision-unmsm.csv`, filas 426 y 1732 | **Verificado** en el CSV del repo |
| F = 1,8C + 32 | Ejemplo «Una noche en grados Fahrenheit» | Definición de la escala | Exacto; no necesita fuente |
| 0,999… = 1 | Predice de la idea 5 | Matemática | Exacto |
| NR-01: entre dos decimales próximos «no hay otro» (Vamvakoussi y Vosniadou, 2004) | Código de error | `docs/investigacion/etapas-17-20/algebra.numeros-reales.md` | **No verificado** por esta auditoría (el artículo no está en un sitio alcanzable); la investigación dice haberlo consultado |
| Madrugadas de −8 °C y −3 °C en el altiplano de Puno; Juliaca, de 4 a 7 °C a las 6 p. m. y 9 °C menos a medianoche; de −10 °C a 0 °C en julio | Lee y ejemplos de las ideas 1 y 4 | Ninguna | **No verificado.** Son situaciones posibles, no mediciones citadas; el texto no las presenta como dato |
| Papa a S/ 3 el kilo; maletas de hasta 23 kg en un bus; piezas de 49,5 a 50,5 mm; descuento del cine a menores de 12 y mayores de 65 | Lee y ejemplos | Ninguna | **No verificado.** Situaciones inventadas y creíbles |

La unidad no trae «En el mundo» (decisión 6 de la propuesta). No se agregó: no hubo un hecho nuevo verificable en su
fuente.

## Lo que está bien y hay que copiar al molde
- Las cuentas: 3028 de 3028. La prueba propia ya rehacía cada conjunto por una grilla; es la más completa que vi.
- El juego de la idea 3 deja el 3 dentro de B y la Predice lo saca con un corchete: enseña a mirar el extremo.
- Cada distractor de nivel 3 trae la cuenta del error que lo produce.
- «Ahora tú» y «Así se resuelve» vetan los enunciados de los ejemplos, de la Predice y de la misión.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| El laboratorio, al abrir, no muestra la respuesta de una Predice: la lectura de cada mesa en su estado inicial y el texto de consigna y retos se comparan con la correcta de cada Predice | Sí, igual que `mundo-predice` |
| Ningún reto del laboratorio está cumplido al abrir | Sí |
| El color del eje de `recta` es el de la variable del eje en `colores` | Sí |
| Una opción con forma de intervalo está bien escrita (menor; mayor), salvo que su error sea justamente no ordenar | Sí, con una lista de ids de error |
| La voz de «Ahora tú» vale para todos los tipos de la idea | No; a mano |

## Correcciones (23 dic)
Todas con prueba que falla en la versión anterior (5 pruebas nuevas en `numeros-reales.test.js` y 1 en
`generador.test.js`; se comprobó poniendo el archivo anterior: fallan las 4 de contenido, y las 2 del laboratorio son
nuevas).
- M1, M2, B1: valores de inicio y textos de las dos mesas; el reto «un solo número» pide dos tramos.
- M3 a M12 y B2 a B8: como dice cada fila.
- **Decidido por la sesión, Gerson revisa después:**
  1. El primer tipo de práctica de la idea 1 pasa a ser `afin` (antes `ordenar`). Ordenar decimales sigue saliendo, de tercero.
  2. Los Datos de la idea 4 van en palabras, y el del inverso usa un ejemplo con números (3 < 4, pero 1/3 > 1/4).
  3. Los ejemplos de nivel 1 conservan como Dato la propiedad que aplican («Sumar o restar el mismo número…»). El lector
     dice que «regala la respuesta» (tarjetas 01, 02 y 10); en un ejemplo de un paso, la herramienta y el paso coinciden. No se tocó.
  4. Las Predice de las ideas 1 y 4 siguen saltando a algo que el juego no mostró (5 − a; 1/x): es la regla 3, y la voz
     de cada una dice cómo probar. No se tocó.
  5. Las mesas del laboratorio abren antes de predecir. Se cambió su estado inicial; cerrar cada mesa hasta que se
     prediga su idea sería un cambio de `app/teoria.js`.

## Pruebas
- `node --test contenido/teoria/algebra/numeros-reales.test.js`: 19 de 19 (antes, 12).
- `node --test --test-name-pattern='algebra/numeros-reales\.js' contenido/teoria/teoria.test.js`: 1 de 1.
- `npm run test:corto -- 'plantillas/reales-practica/*.test.js'`: 34 de 34 (antes, 33).
- `alg-reales.test.js`, `recta.test.js` y `mapa-unidad.test.js`: 15 de 15. La suite entera no se corrió.
- `recuento.js`: 3028 cuentas, 0 fallas.

**Merece calidad 2: sí**, cuando Gerson dé el visto bueno. No queda nada alto ni medio abierto, el validador simulado
pasa y el lector resolvió un ejercicio propio de cada idea. Lo pendiente es de dibujo (SVG de prueba, manijas huecas) y
de decisión (lista de arriba).

## Pasada final (23 dic, después del primer informe)
Pedida por la sesión coordinadora. Cambia varias cosas que arriba figuran como «sin corregir» o «no se tocó»:
- **Salto de la Predice 1 (5 − a).** El juego ahora multiplica por k y suma m: muestra k·a + m y k·b + m, cada uno en su
  fila. El alumno toca un caso de la misma clase (un negativo por a, más un número). El de la Predice no se puede armar: m
  llega a 3 y k = −1 con m = 5 no existe en la grilla (prueba). k va de −2 a 2 para que todo quepa en la recta.
- **Salto de la Predice 4 (1/x).** El juego deja elegir la expresión: kx + m o k/x + m, con x en [1; 2⟩. El alumno ve un
  inverso antes de predecir; la Predice (x en [2; 5]) no se puede armar, y ninguna lectura trae 1/5 ni 0,2 (prueba). «Lee»
  sigue sin nombrar 1/x. Cada lectura del juego se rehízo por otra ruta: 400 valores de x por cada uno de los 70 estados.
- **Dibujo apretado de la idea 4.** La recta va de −7 a 7 (antes, de −14 a 14) y el tramo de x sube a la tercera fila.
  La misión pasó a ⟨−1; 1] (k = −2, m = 3 con kx + m; es la única solución de la grilla).
- **Datos que regalaban** (tarjetas 01, 02 y 10 del lector, y dos más del mismo corte): «Sumar a los dos lados», «Sumar
  dos desigualdades», «Sumar a un intervalo», «Multiplicar por 2» y «Cambiar de signo» dan ahora el dato que hace falta
  (qué significa x ∈ ⟨−1; 4], que 2x es el doble, que sumar corre el número en la recta) y no la propiedad aplicada. El
  resuelto de «Sumar dos desigualdades» se reescribió para salir de su Dato (a + c < 4 + c < 5).
- **Ficha del taller.** La pieza `alg-reales` acepta `tramo: [12, 16]`: una cinta naranja apoyada en la regla, con sus dos
  medidas. Sigue siendo SVG de prueba.
- **`re-01`.** Ya no mide valor absoluto: mide A − B con B dentro de A ([−2; 6] − ⟨1; 4] y [0; 7⟩ − [2; 5]), con el motor
  `numeros-reales` (`operar`, diferencia) y tres errores nuevos en el diccionario, que reemplazan a los tres que solo
  usaba el par viejo. Se tocó solo esa entrada, su línea de `verificar.js` y esas tres claves del diccionario.
  `npm run catalogo` regeneró `app/datos/` (el diccionario de `pruebas.json`, y el glosario de álgebra, que estaba un
  término atrás).
- **Solo anotado (app, otro dueño):** manijas de arrastre siempre huecas; laboratorio abierto antes de predecir.

Pruebas después de la pasada: `numeros-reales.test.js` 22 de 22; `alg-reales.test.js` 4 de 4; `pruebas.test.js`,
`catalogo.test.js`, `reales-practica`, la plantilla `numeros-reales` y `glosario.test.js`: 161 de 161 en conjunto;
validador con calidad 2 simulada: sin problemas; `recuento.js`: 3028 cuentas, 0 fallas. Capturas nuevas del lector en
`e18out/algebra.numeros-reales/lector2/` (111, sin repetidas ni páginas de error).

## Segunda ronda del lector (23 dic)
El segundo lector no halló cuentas malas ni fugas de Predice. Lo que señaló y cómo quedó:
- **Grave para esta unidad: manijas huecas sobre extremos que entran** (juegos de las ideas 3, 4 y 5). La manija es de la
  app y siempre es un aro hueco. Ahora va sobre el eje (fila 0), al pie de la guía, y el extremo queda en su fila, lleno o
  hueco según su corchete. Lo mismo en las dos mesas de recta del laboratorio. En la idea 4 se quitó el arrastre: los
  controles son la expresión, k y m. Prueba: en cada estado de la grilla, toda manija está sobre el eje y el relleno de
  cada extremo dibujado coincide con el conjunto escrito. `app/teoria.js` no se tocó.
- **Idea 1, misión y pista (cambio de la pasada final).** La misión decía «suma un m y logra…», y con m no se logra; la
  pista decía «k = 0», que tampoco. Misión: «Con a < b, pon k·a + m a la derecha de k·b + m». Pista: «Mueve m y después k.
  Mira cuál de los dos cambia el orden». Prueba: mover m nunca cambia si la misión está cumplida, la pista no nombra un
  valor que no la cumpla y ni pista ni misión dicen «negativo».
- **Idea 5, juego:** abre con c = 5, fuera del tramo, para que se vea para qué sirve el número suelto.
- **Tarjeta 14:** «¿El conjunto S = ⟨0; +∞⟩ tiene alguna cota superior?» y «S no está acotado superiormente». Tarjetas 02,
  11 y 13: resueltos reescritos en frases de una sola cosa.
- **Textos.** Idea 2, pista de la Predice: «Mira si el 4 cumple. Después, si hay un último número que cumpla». Idea 3,
  regla: A′ con ejemplo (si A = ⟨−1; 3], A′ = ⟨−∞; −1] ∪ ⟨3; +∞⟩). Idea 4, regla: un solo criterio (calcular en los dos
  extremos y ordenar; si la expresión baja, los extremos cambian de lugar) y dibujo en la recta de 0 a 1. Idea 5: «sup S»
  dicho en la regla, sin «densidad»; la opción es «0,999… (nueves sin fin)» y su porqué dice que es otra forma de escribir
  1; un Dato avisa que el dibujo muestra solo el final del intervalo, y «Mira» dice «visto de cerca». Idea 1, «Vale si»:
  «se sabe si el número que multiplica es positivo o negativo».
- **Sin tocar:** la flecha del tramo que sale por la izquierda la dibuja la pieza `recta`, compartida; se aclara con
  texto. El hueco blanco bajo el dibujo de las tarjetas 07 y 08 es alto reservado de la pieza.

Pruebas: `numeros-reales.test.js` 25 de 25; validador con calidad 2 simulada: sin problemas; `teoria.test.js` (patrón de
la unidad) 1 de 1; `reales-practica` 34 de 34; `recuento.js`: 3028 cuentas, 0 fallas. Capturas miradas después: los
juegos de las ideas 3, 4 y 5, la regla de la idea 4, el laboratorio y la tarjeta 14.
