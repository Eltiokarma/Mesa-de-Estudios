# Auditoría de contenido: «Plano cartesiano y la recta» (trigonometria.recta-en-el-plano)

23 dic 2026. Auditor externo (Fable; cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`, encargo de `5-auditor.md`), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Decisiones del constructor: `docs/tanda-b3/propuesta-recta-en-el-plano.md`.

**Veredicto: pasa a calidad 2: sí** (sin hallazgos graves; las medias quedaron corregidas y con prueba).

## Qué se revisó
- Los 90 ejemplos, leídos uno por uno en texto llano, con la cuenta rehecha a mano: respuesta, pasos y distractores. Sin errores; una sola alternativa correcta en cada uno.
- «Ahora tú» y «Así se resuelve»: 200 semillas por idea de cada uno, más 40 semillas altas (2 880 preguntas, 20 tipos), con un script propio que lee el texto que ve el alumno y rehace la cuenta sin el código de la unidad. 0 fallas, antes y después de las correcciones.
- Las 6 Predice con sus distractores, las 6 misiones (ninguna cumplida al abrir, todas alcanzables con los controles), las 6 reglas con su caso, los pasos de Mira y las 6 preguntas de «En el mundo».
- Práctica `plantillas/recta-en-el-plano-practica/`: 3 300 problemas de los 19 tipos rehechos con otro script (0 fallas; la letra correcta se reparte A 694, B 741, C 674, D 629, E 562) y los 8 problemas de papel, a mano. Sin errores.
- Validador simulando `calidad: 2` (200 semillas): 0, antes y después.
- Lo guardado contra main (v336, unidad 0.1.0): mismos ids de las 6 ideas, de los controles y sus rangos, de las 4 mesas del laboratorio con sus controles y retos, y de `laboratorioIdeas`. Las Predice de `pendiente` y `paralelas-perpendiculares` cambiaron de pregunta: están en `nucleo/avance.js` (`prediccionRPL`, con su prueba). Las otras cuatro conservan pregunta, ids y correcta.
- Figuras en celular, claro y oscuro: hojas de contacto de Juega, Predice, Mira y La regla de las 6 ideas y los 3 ejemplos con dibujo. Sin textos encimados ni colores perdidos en oscuro, salvo lo anotado abajo.

## Graves
Ninguna.

## Medias (corregidas)
| # | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|
| M1 | Ideas 1 y 3, Predice | Los Datos traían la fórmula de la regla (contrato, punto 13). En la idea 3, «la mitad del valor absoluto» descartaba dos de los tres distractores | Idea 1: los avances y «forman un triángulo rectángulo». Idea 3: solo el determinante de los dos lados que salen de P. Con prueba |
| M2 | Unidad y práctica, códigos de error | Un mismo código nombraba errores distintos: `DIST-SUMA` cubría siete (un cateto, un tramo, el camino directo…) y `AREA-CAJA`, seis, uno de ellos de puntos alineados. La medición los habría sumado como un solo error | Unos 90 códigos puestos según el error que describe cada «siFuera» (`SOLO-AVANCE`, `DIST-UN-CATETO`, `ECU-CORTE-POR-M`, `ANG-INCLINACION`…). Pruebas en la unidad y en la práctica |
| M3 | Idea 4, tres ejemplos; idea 5, un ejemplo y los casos de «Así se resuelve» y «Ahora tú» con 45° o 135° (lector) | La cuenta usa tan 45° = 1 y los Datos no lo traían; el dato tan(180° − α) no servía con 45° | Los Datos traen los notables; el suplemento solo va cuando la inclinación es obtusa. Con prueba |
| M4 | Idea 6, La regla (lector) | Tres rectas sin rótulo, dos del mismo violeta: no se sabía cuál era la paralela | Rótulos «paralela» y «perpendicular» en el dibujo |
| M5 | Idea 3, La regla (lector) | G(3; 2) salía sin cuenta y «6 · 7 − 3 · 2» no mostraba antes los avances | Se escriben los avances de AB y de AC, y el promedio que da G |
| M6 | Las 6 ideas, Mira (lector) | La voz por defecto, «Paso a paso, conservando origen y sentido», no se entiende y no es de este tema | Una voz propia por idea («Fíjate en el signo de cada avance», «Sigue el triángulo mientras gira»…). Con prueba |

## Menores
- Corregidas: en Mira de la idea 4 la recta tachaba la «y» del eje (se corrió 1 a la derecha, con el mismo triángulo); el aviso «El dibujo no está a escala» en un ejemplo sin dibujo (idea 1, ejemplo 8; con prueba); «volantín» pasó a «cometa»; la solución de pendiente escribía «m = 4/3 = 4/3» (con prueba); el dato de la razón solo hablaba de la x (se agregó «la y, igual»).
- Sin corregir, a gusto de Gerson:
  - (a) Idea 3, Juega: al abrir, la altura punteada cae sobre el lado CB y no se ve; aparece al mover C. El juego tiene solo seis posiciones (x de C en −3, 0 y 3). Empezar en x = 0 la mostraría, pero dejaría la misión a un solo movimiento. No se tocó para no cambiar los controles guardados.
  - (b) Idea 6, Juega: m₁ sale en violeta en la lectura y su recta es negra. El violeta es «lo pedido» en toda la unidad; cambiarlo aquí rompe el color por variable del resto.
  - (c) Colores que se comparten (lector, punto 11): b con la y, «x de C» con Δx, Área con G. Salen de la regla de la unidad: horizontal turquesa, vertical naranja, lo pedido violeta.
  - (d) El dato «La recta que pasa por (1; 3) con pendiente 2 cumple y − 3 = 2(x − 1)» es un ejemplo y no la regla general. Se dejó: la forma con letras x₁, y₁ no se enseña en «La regla», solo en la tarjeta «Otras formas» de Lee.
  - (e) La distancia de un punto a una recta (ejemplo 15 de la idea 6 y un tipo de «Ahora tú») solo se da en Datos, no en «La regla». Decisión 6 de la propuesta; con el dato basta para resolver.
  - (f) «En el mundo» de la idea 6 (retrorreflectores) no tiene dibujo; el lector lo entendió a la segunda lectura.
  - (g) Predice de la idea 2 da los avances en Datos, y la de la idea 5, la voz «Prueba cada opción con el punto»: ayudan, no dan la respuesta.
  - (h) En el glosario, «medianas» aparece dentro de la definición de baricentro sin entrada propia.
  - (i) En celular, el primer control de Juega queda más abajo de la primera pantalla (aceptado por Gerson el 23 dic).

## «En el mundo»: fuentes abiertas el 23 dic 2026
| Idea | Dato | Fuente | ¿Abierta? | Veredicto |
|---|---|---|---|---|
| 1 | Cuadrículas mineras de 1 km de lado y 100 ha | Ley 30428, en sinia.minam.gob.pe | Sí | Correcto |
| 2 | Centro de población de EE. UU.: Maryland en 1790, Misuri en 2020 | census.gov, «Centers of Population» | Sí | Correcto |
| 3 | En un polígono GeoJSON el anillo exterior va en sentido antihorario | RFC 7946, 3.1.6 | Sí | Correcto, textual |
| 4 | Ángulo de reposo de la arena seca, de 30° a 34° | USGS | Sí | Correcto |
| 5 | Estatura = 2,38 × fémur + 61,41, en cm (Trotter y Gleser, varones blancos) | Tabla de Trotter y Gleser, 1952 | Sí | Correcto; el texto dice de qué grupo es |
| 6 | Panel de 100 retrorreflectores de esquina en la Luna; la luz vuelve por donde llegó | NASA JPL | Sí | Correcto |

Ningún dato se quitó.

## Decisiones tomadas (decidido por la sesión; Gerson revisa después)
1. Los códigos de error se renombraron según el criterio que Gerson aplicó a física moderna (un código, un error). Los ids de las opciones no cambiaron, así que lo guardado no se toca. Los códigos de la prueba del tema (`catalogo/pruebas/trigonometria.json`) no se tocaron.
2. En Predice de la idea 3 se deja el determinante escrito (sin él no se puede predecir) y se quita «la mitad» y «el valor absoluto», que son justo lo que la predicción pone a prueba.
3. El ejemplo 1 de la idea 4 («inclinación de 45°, ¿cuál es su pendiente?») no trae tan 45° = 1 en Datos: sería dar la respuesta. Su solución lo saca del triángulo de catetos iguales.
4. Tarjetas 04, 10 y 16 del lector («Datos casi regala»): son de nivel 1 y el contrato pide que Datos baste; se dejan.

## Reglas que convendría pasar al validador común
- Predice: ningún dato repite la primera línea de la ecuación de «La regla» ni sus palabras clave.
- Un código de error no debería usarse en más de tres distractores con «siFuera» distintos dentro de una unidad.
- «El dibujo no está a escala» solo en un ejemplo con figura.
- Mira sin `voz` propia cae en la voz de la mascota del curso: avisar en calidad 2.

## Pruebas (23 dic, con `calidad: 2` puesta)
- Unidad (17) y práctica (32): verdes. `nucleo/avance.test.js`, `nucleo/juegos-cambiados.test.js` y `herramientas/papel-reglas.test.js`: verdes. `herramientas/papel-reglas.js`: nada de esta unidad.
- `contenido/teoria/teoria.test.js`: esta unidad pasa. Falla una prueba ajena, la de `fisica/fisica-moderna.js` («idea 5 (relatividad) mundo: fuente: texto de 8 a 140 caracteres»), que ya venía así en este árbol y no se tocó.
- `npm run -s catalogo`: solo agrega la unidad a la lista de calidad 2 de `app/datos/catalogo.json`.
- `herramientas/ecuaciones-ancho.js`: 55 pantallas, 463 renglones, todo cabe.
- `barrer.js` (pc-1366 y cel-360): laboratorio 7 de 7 mesas en las dos pantallas (primera pantalla lista: 7 y 5); juega 6 de 6 (6 y 0: en celular el primer control queda más abajo); mira 6 de 6 (6 y 6). Sin errores de página.

## Después de la auditoría (cuenta B)
- Idea 6, «Juega»: m₁ va en tinta, como la recta fija; el violeta queda solo para m₂ y la recta que se gira (regla 4). Prueba de la unidad y barrido de «Juega», en verde.
