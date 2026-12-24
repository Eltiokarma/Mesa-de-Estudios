# Auditoría de contenido: «Lugar geométrico y cónicas» (trigonometria.conicas)

24 dic 2026. Auditor externo (cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`, encargo de `5-auditor.md`), que no escribió la unidad. Árbol `/home/user/mesa-e20`, rama `a/etapa-20-parte-2`. Propuesta del constructor: `docs/etapa20/propuesta-trigonometria.conicas.md`.

**Veredicto: pasa a calidad 2: sí, después de las correcciones de abajo.** No hay graves abiertas, y las medias quedaron corregidas, cada una con su prueba.

## Qué se revisó
- **Los 90 ejemplos**, leídos uno por uno en texto llano, con la cuenta rehecha a mano: la respuesta, los pasos y, en los 30 de nivel 3, cada alternativa contra su explicación. Hay una sola correcta en cada uno. Las cinco alternativas de nivel 3 caen en los puestos A a E, una vez cada una por idea, y cada nivel 3 pide al menos dos pasos.
- **Las 6 Predice, rehechas por otro camino.** Circunferencia (x − 3)² + (y + 2)² = 25. Parábola con p = −2: x² = −8y. Elipse con a = 5, c = 4 y b = 3: x²/9 + y²/25 = 1. Hipérbola con a = 3 y b = 4: asíntotas y = ±(4/3)x. La recta y = 2 corta a y² = 4x sin ser tangente: es paralela al eje y la ecuación queda de primer grado. Rotación: con θ = 45°, A′ = 3 y C′ = −1, así que 3x′² − y′² = 1 e I = 12 > 0, una hipérbola. Las seis están bien, y cada distractor sale de su error.
- **«Ahora tú» y «Así se resuelve»**: 300 semillas por idea, con la prueba propia, que rehace la respuesta desde `_v` sin el código de la unidad, y 200 semillas leídas con un script mío (`sesgo2.js`, `rango.js`, `ver.js` en el SCRATCH). Tipos con focos, directrices, a, b y c: la elipse siempre trae a > c, la hipérbola c > a, p ≠ 0 y el foco va del lado hacia donde abre la curva. La tangencia sale con Δ = 0 rehecho (circunferencia: n² = r²(1 + m²); parábola: n = p/m). Rotación: tan 2θ = B/(A − C) y el giro de 45° con xy = (x′² − y′²)/2.
- **Escala y lugar de lo rotulado**: la prueba propia comprueba que cada curva dibujada cumple su ecuación y que la escala es igual en x y en y. Además medí en las capturas los focos, vértices, directrices y puntos de contacto rotulados, y el lector en frío los midió por su cuenta: todos están donde dice el texto.
- **Laboratorio**: las 5 mesas, con su consigna, lecturas, retos e invitaciones. Ninguna escribe la respuesta de una Predice ni lleva a ella: foco-y-directriz solo usa p > 0, cuerda-libre tiene los focos horizontales, recta-y-parabola no admite una recta paralela al eje y cono-corte no toca las ecuaciones. Los Juega de las 6 ideas también, en toda su grilla de controles (`juega.js`).
- **Práctica** `plantillas/conicas-practica/`: los 8 problemas de papel, rehechos a mano (todos bien), y la prueba del generador con su verificación aparte.
- **Validador simulando `calidad: 2`** (200 semillas): antes daba 1 problema (la lectura de esferas-dandelin) y ahora 0.
- **«En el mundo»**, cotejado con WebSearch: el fallo de la CIJ (27 ene 2014: paralelo hasta las 80 millas y luego la línea equidistante hacia el suroeste), el ILMT de Devasthal (4 m, mercurio, primera luz en 2022), el Moon Fact Sheet (0,3633 y 0,4055 millones de km), el aviso del Federal Register del 7 ene 2010 (Loran-C se apaga el 8 feb 2010), el círculo de 2,135 m de World Athletics y el 3I/ATLAS (descubierto el 1 jul 2025 en Río Hurtado, tercer objeto interestelar). Las fuentes publican una excentricidad de 6,1 a 6,2, y el texto de la NASA no la da en lo que pude abrir; por eso quedó «unos 6».

## Graves
Ninguna.

## Medias (corregidas)
| # | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|
| M1 | Toda la unidad, los 62 `mal()` (las 6 Predice y los 18 tipos generados) | La plantilla cerraba con «…Pero ⟨paso correcto⟩; así sale ⟨opción mala⟩». Se leía como si el paso correcto diera la opción mala, por ejemplo: «se resta la coordenada…: x − 3, y + 2; así sale (x + 3)² + (y − 2)² = 25» | El cierre es ahora «Con ese tropiezo sale ⟨opción⟩.» La explicación sigue dando su valor. Prueba: todo distractor generado termina en su valor y ninguno dice «así sale» |
| M2 | Tipos numéricos de 5 ideas (distFoco, extremos, otroFoco, tangParab, angulo) | La correcta nunca era la mayor ni la menor (100 % en el medio): con descartar los extremos se adivinaba | Las variantes cambian los distractores, todos de errores reales: \|x\|, y − p, y + 4p, 2a sola, 2a sumada dos veces, n = 0 (recta por el vértice), 135°, 0°, la menor distancia y 2a. Ahora, por idea, ningún puesto pasa del 45 % (39/22/20/20, 39/19/42, 0/39/20/41, 20/25/16/40, 17/14/40/29). Prueba de 300 semillas por idea |
| M3 | Idea 1, «completar» | Un distractor podía salir «radio √-15»: con el signo de G cambiado, el lado derecho quedaba negativo | En ese caso va otro error real: el centro sin dividir entre −2. Prueba: ninguna opción lleva √ de un número negativo ni √0 |
| M4 | Idea 3, «extremos» | Un satélite con un foco en el centro de la Tierra y la menor distancia de 100 a 900 km: quedaba bajo tierra (el radio de la Tierra es de 6371 km) | Ahora es un asteroide con el Sol en un foco, con distancias en millones de km. Prueba |
| M5 | Idea 1, ejemplo 14 (tarjeta 03 del lector) | «El 16 suma los catetos 8 y 6 y le resta el radio»: esa cuenta da 11 | La alternativa es 17, y la explicación dice que suma los catetos en vez de usar la distancia y le suma el radio. La primera línea dice ahora que el centro es (2; 2) y de dónde salen el 8 y el 6 |
| M6 | Juega de las 6 ideas (pedido f) | Con P sobre un foco o el centro se pisaban unos 28 rótulos: «d» sobre «(1; 2)», «PF» sobre «F», «PF₁» sobre «PF₂»… | En la pieza, un tramo de menos de 36 px no lleva rótulo, y si dos rótulos se pisan cede el del tramo y después el fijo. El rótulo de la estaca va del lado contrario a P. Prueba que recorre la grilla entera del Juega (antes, 28 choques; ahora, 0) |
| M7 | Lectura de esferas-dandelin (pedido d) | Escribía «2,6 − 1,89 = 0,72» con números redondeados: es la única falla del validador con `--c2` | Solo se cambiaron por «≈» los dos «=» numéricos de la cadena (hipérbola y elipse). No se tocaron ids, controles, retos ni casos |

## Menores
- Corregida: idea 3, ejemplo 12. «El 2√7 resta 9 de 16» pasa a decir también que duplica la raíz.
- Anotada para Karma (pedido h, no se toca el laboratorio): los colores de la teoría y los de las mesas no coinciden. En las mesas, PF₂ y PD van en `c-d`, y p, a, c, b, e y 2a en `c-o`. En la teoría, PF₂ y PD van en naranja (`o`), p y a en violeta (`f`), c en carmín (`h`), y b y e en tinta.
- El laboratorio recta-y-parabola solo marca «tangente» con Δ = 0 y nunca muestra una recta que corte la curva en un solo punto sin ser tangente. No adelanta la Predice 5, pero tampoco la ayuda (Karma).

## Lo que está bien y hay que copiar al molde
- `_v` en cada caso generado y una prueba que rehace la respuesta desde ahí, por otro camino.
- La prueba «toda cónica generada existe» de 400 semillas.
- La prueba de que cada curva cumple su ecuación y tiene la misma escala en x y en y.
- Las mesas, recorridas con una lista de prohibidos sacada de las respuestas de las Predice.

## Reglas que faltan en el contrato o el validador
| Regla | Qué mira | ¿Automática? |
|---|---|---|
| `tamano-correcta` | Por idea, en los tipos con opciones numéricas, el puesto de la correcta de menor a mayor no pasa del 45 % (aquí estaba en el medio el 100 % de las veces) | Sí, como la prueba de esta unidad |
| `raiz-negativa` | Ninguna opción ni dato muestra √ de un número negativo («√-15») | Sí, con una expresión regular |
| `asi-sale` | Una explicación de distractor no debe decir «así sale X» justo después de enunciar el paso correcto | A medias: avisar si hay «así sale» y antes viene «se resta», «se suma» o «va», sin un verbo del alumno en pasado |
| `rotulos-figura` | En los estados fijos (Predice, Mira, La regla, Así se resuelve) ningún texto pisa a otro ni lo cruza un trazo; los números de los ejes incluidos | Sí: la prueba de esta unidad sirve para toda pieza basada en trig-plano |

## Correcciones (24 dic)
Las medias M1 a M7 y la menor de la idea 3 están corregidas como dice la tabla. Pruebas nuevas en `contenido/teoria/trigonometria/conicas.test.js`:
- la grilla del Juega sin rótulos encimados;
- los estados fijos sin choques entre rótulos ni trazos sobre rótulos o números;
- ningún puesto de la correcta pasa del 45 % por idea;
- los distractores dan su valor, sin «así sale» y sin raíces imposibles, y «extremos» habla del Sol.

Se ajustó la prueba de «extremos» a «millones de km».

**Pieza** `nucleo/kit/piezas/trig-conica.js`: ahora tiene un colocador de rótulos. Antes de dibujar, cada rótulo visible busca un sitio libre cerca del suyo, sin trazos, puntos, objetos, nombres de ejes ni otros rótulos encima. Vale para los rótulos de puntos, curvas, tramos, rectas, arcos y los fijos. La opción `rotuloEn: 'punta'` lleva el rótulo al extremo del tramo. Los números de los ejes ceden si los cruza un trazo o quedan bajo un punto. Se exporta `cajaTexto`. En los 42 estados fijos de la unidad, los choques bajaron de 115 a 0.

Validador con `calidad: 2` y 200 semillas: 0. Pruebas de la unidad, de la pieza, de las dos plantillas, `contenido/teoria/teoria.test.js` y trig-plano: 261 en verde.

Pendiente menor: en la fuente de la app, la ecuación de La regla de la elipse («x²/169 + y²/25 = 1») queda pegada a la flecha del eje y. A 320 px no cabe entera a un solo lado del eje. La regla mide con la estimación de ancho del kit y da 0 choques.

## Colores de las mesas (24 dic, decisión de Karma)
Las cinco mesas del laboratorio usan ahora la tabla de colores de la teoría. Antes, PF₂ y PD iban en verde, y p, a, c, b, e y 2a en naranja. Ahora PF y PF₁ van en turquesa; PF₂ y PD, en naranja; p, a, 2a, r y Δ, en violeta; c, en carmín; b y e, en tinta, sin color.
- **foco-y-directriz:** el control p y la manija del foco van en violeta. El tramo PD va en naranja y la directriz, en tinta, como en la idea 2.
- **cuerda-libre:** el control a va en violeta; el control c y la manija de F₂, en carmín. El tramo PF₂ va en naranja; b, en tinta. En las lecturas «2a = … < 2c» y «a = c», cada letra lleva su color.
- **recta-y-parabola:** Δ va en violeta en la lectura. m y k no están en la tabla de la teoría y siguen en naranja.
- **esferas-dandelin:** la mesa le pasa sus colores a `trig-dandelin-3d` con `datos.colores`. Ese parámetro nuevo es opcional: los colores por omisión de la pieza no cambian. PF₂, PD, F₂ y su columna van en naranja; 2a, en violeta; la directriz de la parábola, en tinta; e, en tinta en la lectura.
- **cono-corte:** sin cambios. φ, g y «plano bajo el vértice» no son letras de la teoría.

No cambiaron ids, controles, rangos, retos, invitaciones, casos ni el texto de las lecturas. Una prueba nueva en `conicas.test.js` comprueba primero la tabla contra las fichas de las seis ideas. Después revisa las lecturas, los controles, las manijas, los tramos planos y el SVG de respaldo de la mesa 3D. Con los colores de antes, falla.

## Segunda auditoría (24 dic 2026, auditor independiente)
Cuentas rehechas con scripts propios, sin el código de la unidad: los 90 ejemplos (a mano, con sus alternativas), las 6 Predice, Mira, La regla y «En el mundo»; 4 800 casos de «Ahora tú» y «Así se resuelve» (400 semillas por idea) y 3 000 de la práctica, todos desde sus parámetros; 47 643 puntos de curva contra su ecuación, 227 rótulos de ecuación contra su curva y 165 focos rotulados contra a, b y c; 85 260 comprobaciones de la mesa de Dandelin (cada esfera es tangente al cono y al plano, el punto de contacto con el plano es el foco, PA = PF por la generatriz, e = sen φ / sen g, las columnas igualan). Cada reto de las cinco mesas se puede lograr y ninguno viene logrado al abrir.

Corregido (cada cosa con su prueba):
- **Práctica, «indicador» (media):** uno de cada cuatro enunciados decía «Una curva cumple…» de una ecuación sin puntos (por ejemplo −2x² − 3xy − 2y² − 8 = 0) o degenerada (I = 0). Esos casos se descartan.
- **Práctica, «cortes» (menor):** la solución decía «comparten uno punto» y el enunciado no tenía verbo.
- **Regla 4 en las mesas 2D (media):** la curva iba en carmín, el color de c (en «Cuerda y focos libres» se veían juntas); pasa a tinta. En «Recta contra parábola» la recta, m y su corte iban en naranja y el corte se llamaba k; ahora van en carmín, como la regla de la idea 5, el corte se muestra como n (el control conserva el id `k`) y el punto de contacto sale en violeta. Las manijas de P ya no van en carmín.
- **Menores:** «distancias a ellos» de antenas y boyas; el alt «(3/4)x + −6,25»; «PF ≈ 2» cuando es exacto; el rótulo «x² = 4y» de la mesa, que pisaba la curva.

Queda:
- **Fuentes de «En el mundo»:** solo pude abrir MacTutor (Apolonio: cuatro libros en griego, siete en árabe; coincide). Los hosts de las otras seis fuentes (CIJ, DST de la India, NASA, Federal Register, World Athletics) no están permitidos en esta sesión; los datos coinciden con lo que cotejó el primer auditor, pero no los releí.
- Mesa 3D de Dandelin: la curva, P y la ecuación siguen en carmín (ahí no aparece c); pasarlos a tinta pide tocar la lógica de la pieza compartida. «El cono que se corta» sigue con φ en naranja, g en turquesa y el plano en verde: no son letras de la teoría.
- En las mesas 2D (pieza trig-plano, sin colocador de rótulos) la curva o una manija puede cruzar un número del eje.
- Los 90 ejemplos no llevan figura.
