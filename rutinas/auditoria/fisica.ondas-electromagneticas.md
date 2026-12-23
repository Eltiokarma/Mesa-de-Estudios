# Auditoría · fisica.ondas-electromagneticas (23 dic 2026, agente que no la escribió)

**Veredicto: pasa a calidad 2 con las correcciones de abajo, ya hechas.** No hallé errores de física ni de cuentas. Una falla grave de presentación (G1) y siete medias, todas cerradas. Quedan dos cosas para Gerson (al final).

## Qué se revisó
- La unidad entera, idea por idea (0.3.0, 4 ideas), su práctica (12 tipos), su papel (8 problemas) y `casos.json`.
- Cuentas rehechas a mano: los 60 ejemplos con cada alternativa de nivel 3, las 4 Predice con sus distractores, las 4 preguntas de «En el mundo», los 4 Mira, las misiones y los retos del laboratorio. Con script propio (`aud-…/gen.js`): 200 semillas de «Así se resuelve» y «Ahora tú» por idea (son 6 y 12 casos distintos por idea; los 72 leídos uno por uno). Práctica: fórmulas de los 12 tipos leídas contra su enunciado, `generador.test.js` (400 semillas por idea) y los 8 del papel a mano.
- Validador con `calidad: 2` y 200 semillas: 0 hallazgos antes y después de corregir.
- Fuentes de «En el mundo» abiertas otra vez (23 dic): JPL (Voyager, 18 nov 2026, 25 900 millones de km, 24 h por tramo), IGP (PDF de Yanque: 64 módulos cruzados de 12 × 12 dipolos, 18 432), gob.pe (195 capitales de provincia), CDC (UVA, UVB, UVC), OMS (altura), Andina (14 ene 2022: 22 capitales de región y 180 de provincia) y Corning (PDF: 1,4676 y 1,4682). Todo coincide con el texto.
- Lo guardado, contra main v336: los 4 ids de idea, los ids de opciones (`todas-a-c` suma `fuerte`), controles y arrastres de los 4 juegos, las 5 mesas con sus controles e invitaciones y `laboratorioIdeas`: iguales. Solo cambió la pregunta de `todas-a-c`, con su entrada `prediccionOEM` en `nucleo/avance.js` y su prueba.
- Figuras: hojas de contacto de los 32 momentos en celular claro y, después de corregir, las 32 en oscuro.

## Grave
- **G1 · campos-cruzados, ejemplo 14 (intensidad).** El resuelto no llegaba a la respuesta: la línea «por partes» llevaba tres ecuaciones y `Ej` solo pinta la primera, así que se veía «3 × 10⁸ · 8,85 × 10⁻¹² = 0,002655» y de ahí saltaba a las trampas. También lo marcó el lector.

## Medias
- **M1 · glosario, «ondas de radio».** El ejemplo «Una emisora FM mide unos 3 m» es la respuesta de la Predice de `espectro`. `glosario-predice` no lo ve porque el término no es de esa idea.
- **M2 · glosario, «vacío» y «ultravioleta».** «El camino de una señal hasta un satélite» apunta a la Predice de la idea 1, y «Una onda de 250 nm, que el ozono absorbe» es la pregunta de «En el mundo» de la idea 3.
- **M3 · espectro, regla dibujada (Lee, Juega, Predice, Mira, regla, «Ahora tú» y mesa).** Las guías punteadas de la fila de arriba tachaban «ultravioleta», «rayos X» e «infrarrojo». Está igual en main.
- **M4 · espectro, banda visible.** Iba de 10⁻⁶·⁴ a 10⁻⁶·¹ m: al final del recorrido el juego leía «visible, 7,94 × 10⁻⁷ m», y Mira dice que llega a 700 nm.
- **M5 · espectro, color.** El punto λ de la regla y su manija iban en naranja, el color de E; λ es verde en toda la unidad (regla 4).
- **M6 · todas-a-c, Juega.** «Mírala viajar a mitad de rapidez» se lee como que la onda va a c/2. La voz pedía ver «si el punto se mueve», y el punto siempre se mueve.
- **M7 · espectro, ejemplo 3 (ordenar).** Los Datos traían la lista ya ordenada: era la respuesta.

## Menores
- m1 · espectro: la misión decía «ciclos por segundo», palabra que no se presenta; Lee y la leyenda dicen hertz y «ondas por segundo».
- m2 · espectro, «Vale si»: terminaba con una nota que no es condición («Los límites entre bandas son acuerdos»).
- m3 · espectro, «En el mundo»: la frase de la altura sale de la OMS y la fuente no la nombraba.
- m4 · mesa «Recorre todo el espectro»: «más energía que el violeta» (E = hf no se enseña aquí, decisión 6 de la propuesta).
- m5 · todas-a-c y cambio-de-medio: «Lee» sin figura. todas-a-c, Mira paso 4: λ y f sin nombre (f no se había dicho en la unidad).
- m6 · espectro, Lee: «log λ», los números de la regla y el punto lleno o hueco no se explicaban antes del juego. El control «recorrido» no decía nada.
- m7 · cambio-de-medio, Predice: «Nada: cambian las tres» sin que las opciones fueran tres cosas parejas; la correcta era la única con justificación («y por eso su color»).
- m8 · título «La onda dentro del agua» con «un líquido» en el enunciado; «caben cierto número».
- m9 (sin tocar) · práctica `entre-medios`: con 300 o 480 nm dentro del material, la «luz» mide en el aire 360 a 768 nm, a veces fuera del visible. No es falso (el enunciado no dice que se vea); para dejar solo visibles hay que rehacer la lista y `casos.json`.
- m10 (sin tocar) · campos-cruzados, «Ahora tú»: el distractor «un campo crece cuando el otro baja» vale más que la amplitud (k + 1)/k; es hipótesis y sirve.

## Correcciones (23 dic)
| Falla | Qué se hizo | Prueba |
| --- | --- | --- |
| G1 | El resuelto termina en «I = ½ · 0,002655 · 40 000 = 53,1 W/m²». `Ej` ahora lanza un error si una línea trae más de una ecuación. | `ondas-electromagneticas.test.js`, «auditoría» |
| M1, M2 | Ejemplos nuevos: radio de mano de 150 MHz (2 m), envase sellado al vacío, onda de 300 nm. | ídem |
| M3 | `nucleo/kit/piezas/recta.js`: un intervalo con `guia: false` no dibuja guías (sin la marca, todo sale igual). La regla del espectro la usa en sus bandas. | ídem, «pieza recta» |
| M4 | Visible de −6,4 a −6,15 (398 a 708 nm), también en la mesa. | ídem |
| M5 | Punto λ y manija en verde, en el juego y en la mesa. | ídem |
| M6 | «en cámara lenta»; la voz pide ver «si cambia el tiempo de llegada». | ídem |
| M7 | Datos con los rangos de las cuatro bandas en sus unidades; el resuelto las pasa a metros. | ídem |
| m1 a m8 | «más de 10²⁰ Hz»; la nota pasó al texto de la regla; fuente con la OMS; «onda más corta que la violeta»; `dibujo` en una tarjeta de Lee de las ideas 2 y 4 (la recta y la onda del juego); Mira nombra λ y f; la tarjeta 2 de Lee dice qué es «log λ» y los puntos; control «lugar en la banda»; opción correcta «Su frecuencia» (el color pasó a `coincide`; la huella es de la pregunta, que no cambió); título y concordancia. | validador y prueba propia |

Decidido por la sesión, Gerson revisa después: el cambio en la pieza `recta` (opcional, no cambia ninguna otra unidad) y los textos de las opciones de la Predice de `cambio-de-medio`.

## Para Gerson
1. **Contrato, punto 1.** Ninguna idea abre con un objeto reconocible: son la onda en perspectiva, una recta d–t, la regla del espectro y unos ejes. Faltan dibujos de una antena con su satélite, el radar de Jicamarca y una fibra o un vaso con agua. Lista de vectores sugerida: antena parabólica, satélite, torre de radio, rollo de fibra, vaso con láser.
2. **cambio-de-medio, Juega.** Elegir rojo, verde o violeta no cambia el color de la curva: va en naranja porque es E. El lector lo notó. Opciones: pintar una franja del color elegido bajo la curva, o dejarlo.

## Lo que está bien y hay que copiar al molde
- La Predice de `todas-a-c` lleva lo visto en el juego (la onda no cambia el tiempo) a un caso que el juego no tiene (otra intensidad, 100 años luz).
- «=» o «≈» según el número escrito sea exacto (`ig`, `igD`), y números pegados a su unidad (`pega`).
- La prueba propia rehace los 60 ejemplos y los generadores leyendo el enunciado, no los datos internos.

## Reglas que propondría para el validador
| Regla | Qué mira | ¿Automática? |
| --- | --- | --- |
| `glosario-predice` amplia | Los ejemplos de **todo** el glosario contra las Predice de **todas** las ideas (hoy solo los términos que la idea estrena). | Sí |
| `resuelto-llega` | La última ecuación del resuelto de un ejemplo numérico contiene el valor de la respuesta. | Sí |
| `color-letra` | Un punto o manija rotulado con una letra de `letras` lleva el color de esa letra en la unidad. | Sí, con una tabla letra → color |
