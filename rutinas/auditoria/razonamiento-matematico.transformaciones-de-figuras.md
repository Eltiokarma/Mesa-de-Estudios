# Auditoría de contenido: «Transformaciones de figuras» (razonamiento-matematico.transformaciones-de-figuras)

23 dic 2026. Auditor del cierre delegado (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad. Etapa 20,
parte 2, árbol `/home/user/mesa-e20` (rama `a/etapa-20-parte-2`, commit del constructor e31bc8b). Contrato:
`docs/plan-calidad.md` §3 y §5; vara: `docs/molde-unidad.md` §10; reglas automáticas: `docs/metodo/unidad/reglas-validador.md`.
Propuesta del autor: `docs/etapa20/propuesta-razonamiento-matematico.transformaciones-de-figuras.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/transformaciones-de-figuras.js` (sin `calidad: 2`): las 6 ideas con
  sus momentos, los 90 ejemplos, «Ahora tú» y «Así se resuelve» (200 semillas por idea), las lecturas de cada juego en
  toda su grilla y las mesas del laboratorio con sus invitaciones.
- La pieza nueva `nucleo/kit/piezas/rm-movimientos.js` (ejes, figuras, espejos, chinche, ruedas, arcos, sectores, cotas,
  colocador de rótulos) y su prueba.
- La práctica `plantillas/rm-movimientos-ideas/` (pruebas en verde, sin cambios).
- La app a 390 px con `--entera --lector` (servidor propio en el puerto 4534): primera tanda en
  `/tmp/claude-0/s/002345161557/scratchpad/e20/cierre-transformaciones/capturas/`, después de corregir en `.../capturas-v2/`.

**Cuentas rehechas por otro camino** (scripts en `/tmp/claude-0/s/002345161557/scratchpad/e20/cierre-transformaciones/scripts/`):
- `volcar.js ej`: los 90 ejemplos rehechos desde su enunciado (pares sumados a mano, giros de 90°/180°/270° como
  (x; y) → (−y; x) y sus potencias, reflejos 2c − x, simetría central 2a − x, k² y k³, P + 2πr, tramos rectos más arcos,
  θ/360 · πr², ab + πd²/4): 0 diferencias.
- Las seis Predice a mano: (4; 6), (−1; 4), (1; 2), 16 fotos (k = 4, antes 9 con k = 3), 24 + 2π y 12,5π.
- La región barrida por el rectángulo que gira sobre una esquina, por integración polar: ab + πd²/4 para θ = 90°, que es lo
  que usa la idea 6 (vale hasta 270°).
- `nivel3.js`: cada distractor de nivel 3 rehecho con un modelo de error propio (no el de la unidad) y comparado con el
  valor que da su explicación: 0 fallas después de corregir.
- `posicion.js` y `rango.js`: puesto por tamaño de la correcta por idea en «Ahora tú» (200 semillas) y en nivel 3.
- `lecturas.js` y `mesas.js`: cada lectura de cada juego en toda su grilla y cada lectura e invitación de las mesas,
  buscando el valor o la frase de cualquier Predice.
- Validador con `calidad: 2` simulada, 200 semillas (prueba 15 de la unidad): sin hallazgos.

## Hallazgos

### Alta
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| A1 | 13 (Predice sin regalo) | semejanza, Juega y Predice | El juego llega a k = 3 y dibuja a escala la copia de 9 cm × 6 cm; Lee dice «Fíjate… cuánto espacio cubre». La Predice preguntaba cuántas fotos de 3 × 2 caben en la copia con k = 3: se contaba en el juego. El lector en frío lo vio igual. | La Predice pasa a k = 4 (16 fotos, fuera del alcance del juego); la mesa no se toca. Mira, pasos y opciones rehechos (4, 8, 16, 64). |
| A2 | 12 (dos pasos en nivel 3) | 8 ejemplos de nivel 3 | Idea 1 ej. 15, idea 2 ej. 13, idea 3 ej. 11, 12 y 14, idea 4 ej. 14, idea 5 ej. 14, idea 6 ej. 14 eran de una sola cuenta (un tipo que ya salía en nivel 1). | Cada uno pasa a un caso de dos pasos (paso desconocido y después aplicarlo; giro alrededor de C; dos espejos; escala 1:200 con área; escalón con moneda; región de 9 × 12). |

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| M1 | 11 (no se adivina) | ideas 4, 5 y 6, «Ahora tú» | La correcta caía en un mismo puesto por tamaño: idea 6 con 61 % en el puesto 1, idea 4 con 47 %, idea 5 con 47 % y 42 %. | `opcionesDe` enumera los tríos de malas posibles, los agrupa por puesto de la correcta y elige el puesto con la semilla. Malas nuevas, reales y con explicación: arco «olvida π», esquina «alto + ancho como radio», volcar «un solo vuelco», región «olvida el sector». Después: ningún puesto pasa del 43 %. |
| M2 | 11 | idea 1, «Ahora tú» de sumas | Con cuatro opciones, la correcta era la mayor en 24 de 40. | Dos malas más: «suma los dos números del paso» y «suma el paso dos veces». |
| M3 | 4 (a escala) | semejanza `perim` y `area`; rodamiento `escalon` | El dibujo del perímetro usaba `Math.min(k, 3)`; el escalón era fijo para cualquier dato; la ampliación del área dibujaba solo la original con un «k = …» suelto y la montaña de foto aunque fuera un mapa. | Las tres figuras salen de sus datos a una sola escala, con las cotas por fuera; la copia va punteada; solo «Una foto» lleva la montaña. |
| M4 | 13 (sin ambigüedad) | rodamiento `escalon` | No decía desde dónde se medían los tramos (se leía de dos maneras). | «toca el piso a L1 cm del pie de un escalón de h cm… hasta tocarlo a L2 cm del borde». |
| M5 | 9 (rótulos) | pieza, ejes | «−1» chocaba con la «O» y se omitía; los rótulos de figuras pisaban los números de los ejes (Predice 1, Mira de girar, tarjetas 04, 07, 09). | Los números se colocan primero y todos, con un lugar alterno; la O va al final; llevan halo y son obstáculo para los demás rótulos. El espejo se rotula solo («x = 2», «eje y»). |

### Baja
| # | Dónde | Evidencia | Corrección |
|---|---|---|---|
| B1 | semejanza, `perim` | «terrenos semejantes… la menor» (género). | «El perímetro de la figura menor». |
| B2 | semejanza, `maqueta` | «240000» sin separar los miles. | `num` separa con espacio fino desde 5 cifras. |
| B3 | rodamiento, `poligono` | «triángulo de lados 9 cm, 9 cm, 9 cm». | «triángulo equilátero de 9 cm de lado». |
| B4 | fichas | FORMAS[5] es una T y se llamaba «cruz». | «Una T de cinco fichas». «Fichas de a dos» pasa a tres (no era de dos pasos). |
| B5 | idea 3, ej. 15 | Los motivos «usa el otro eje» y «cambia los signos de más» son confusos. | No se tocó (menor; el valor sí sale). |

## Lo que está bien y hay que copiar al molde
- Un motor (`_motor`) con las transformaciones como funciones puras y `CUENTAS` con el tipo de cada ejemplo: permite
  probar vértice por vértice que cada figura dibujada sale de la original.
- La pieza coloca los rótulos contra segmentos, círculos y cajas, y su prueba de choques mide cada texto contra cada trazo.

## Reglas que faltan en el validador
| Regla | Qué mira | Cómo |
|---|---|---|
| `nivel3-un-paso` | Un ejemplo de nivel 3 no es del mismo tipo que uno de nivel 1 de su idea. | Con `cuenta.tipo` (o el tipo del generador), comparar niveles. |
| `puesto-tamano` | En «Ahora tú» con opciones numéricas, ningún puesto por tamaño de la correcta pasa del 45 % en 200 semillas. | Leer el número (y k·π) de cada opción. |
| `juego-alcanza-predice` | El valor del control del juego no llega al dato de la Predice cuando el juego dibuja la misma figura. | Comparar el rango del control con el número del enunciado de la Predice (por ahora, prueba de la unidad). |
| `par-partido` | Un par «(a; b)» no lleva un espacio que se corte. | Buscar `\(−?[\d,]+; ` en los textos. |

## Correcciones (23 dic)
Cada corrección tiene una prueba al final de `transformaciones-de-figuras.test.js` («auditoría: …») que falla con la
versión del constructor (comprobado: las 6 fallan con `git show HEAD:…`):
- A1: «la Predice de la ampliación pide un k que el juego no alcanza…».
- A2: «cada ejemplo de nivel 3 pide al menos dos pasos».
- M1 y M2: «por idea, la correcta no se adivina por su tamaño (ningún puesto pasa del 45 %)».
- M3: «el escalón, el perímetro y la ampliación del área se dibujan a escala desde sus datos».
- M4: «el enunciado del escalón dice desde dónde se mide cada tramo».
- M5: en la pieza, «los ejes llevan todos sus números, y ningún rótulo se monta sobre ellos» y «el espejo dice dónde está».
- B2 y los pares partidos: «un par no se parte en dos renglones y los miles van separados».

«En el mundo» (punto f, búsqueda del 23 dic): las ideas 1, 2, 3 y 6 no lo tenían. Se agregó, con fuente leída y una
pregunta que no toca ninguna Predice: idea 1, los mosaicos de la Alhambra que copió Escher en 1936 (traslación con paso
(5; 0)); idea 2, el London Eye (120 m de diámetro, una vuelta en unos 30 min; ¿cuántos grados en 10 min?); idea 3, la
palabra AMBULANCE pintada al revés para leerla en el retrovisor (¿qué letra no cambia?); idea 6, la patente de Mary
Anderson de 1903 (área que barre una goma de 20 a 50 cm con 90°: 525π cm²). El validador (`mundo-predice`) pasa.

Decidido por la sesión, Gerson revisa después: la Predice 4 con k = 4 (en vez de cambiar la mesa); las cuatro historias de
«En el mundo»; el espacio sin corte dentro de los pares.
