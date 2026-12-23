# Auditoría de contenido: «Inducción electromagnética» (fisica.induccion-electromagnetica)

23 dic 2026. Auditor externo (cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`docs/metodo/unidad/5-auditor.md`), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara:
`docs/molde-unidad.md`. Reglas automáticas: `docs/metodo/unidad/reglas-validador.md`. Decisiones:
`docs/etapa19/propuesta-fisica.induccion-electromagnetica.md`. Lo que vio el lector en frío está en
`rutinas/frio/fisica.induccion-electromagnetica.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/fisica/induccion-electromagnetica.js`: las 6 ideas con sus 8 momentos, los 90 ejemplos,
  «Ahora tú» y «Así se resuelve» (60 a 200 semillas por idea), «En el mundo» con sus fuentes y el laboratorio (solo
  leído: **no se tocó ninguna mesa**).
- La pieza compartida `nucleo/kit/piezas/fis-espira.js` y `nucleo/kit/piezas/ejes.js` (puntos con `desvio`).
- La práctica `plantillas/fis-induccion/` (generador y `papel.json`).
- La app a 390 px: 139 capturas antes (`lector/`) y 138 después de corregir (`lector2/`), con servidor propio en el puerto
  4523. La herramienta de capturas se usó desde una copia en el scratch (`capturas-teoria.js`), con
  `serviceWorkers: 'block'`, esperas más largas y recarga si sale el aviso del catálogo (otro agente editaba en paralelo).

**Cuentas.** Rehechas a mano y con scripts propios (`dump.js`, `dump3.js`, `validar.js` en el scratch), sin usar el
código de la unidad para la cuenta:
- Los 90 ejemplos: las 90 respuestas son correctas (la tabla `RESPUESTAS` de la prueba las rehace con su fórmula).
- Las 18 de nivel 3, alternativa por alternativa: cada distractor se rehízo desde el error que dice su explicación. Antes de
  corregir, **7 explicaciones no cuadraban con su número** (flujo 11 D, 13 D, 14 B y E, 15 D; generador 14 B; Lenz 14 A
  y B al revés) y Lenz 13 tenía dos alternativas con el mismo sentido. Después, `ALTERNATIVAS` las rehace todas.
- **Lenz, a mano con la regla de la mano derecha:** cada sentido de `lenzFrente`, de las lecturas del juego, de
  `imanEspiraFig` (⊗ arriba y ⊙ abajo para un campo inducido hacia la izquierda), de la región (sale de un campo que
  entra → flujo baja → campo inducido entra → horaria → el lado de arriba va a la derecha) y de las semillas de «Ahora tú».
  Todos coinciden con el texto. La Predice y su misión dan horaria, bien.
- Generador: 311 V de pico, 60 Hz, período 16,7 ms, ω ≈ 377 rad/s; la gráfica ahora dibuja eso (antes, 1 Hz).
- «En el mundo»: las seis preguntas (1,6 × 10⁻⁵ Wb; sin cambio de flujo no hay señal; ruedas a poca velocidad; 1750 V;
  120 cambios de sentido; la mitad de corriente) están bien.
- Validador simulado con `calidad: 2`: 0 problemas (después de acortar dos textos que pasaban su tope). Regla del papel:
  0 fallas.

**Predice frente a las mesas 3D.** Ninguna Predice es el caso que ya muestran `donde-nace-3d` y `espira-sombra-3d`.
Caso límite: la invitación de `espira-sombra-3d` («deja el flujo en la mitad…») lleva a la espira a 60°, y la Predice de
Flujo pregunta por el flujo a 60° del plano. No es el mismo caso (la Predice prueba ángulo con el plano frente a ángulo con
la normal), pero queda anotado para Gerson.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Dónde | Evidencia | Cómo quedó |
|---|---|---|---|
| A1 | Generador · Predice, Mira, La regla | El texto dice 60 Hz; la gráfica dibuja una vuelta en 1 s (1 Hz). | Eje en ms (0 a 50), tres vueltas de 16,7 ms, pico 311 V. Prueba: el período dibujado entre dos subidas por cero es 1000/60 ms. |
| A2 | Generador · Lee | Los dos imanes muestran el norte a la bobina y las flechas van de uno al otro. | El de la derecha muestra su sur. Prueba. |
| A3 | Lenz, ejemplo 14 (anillo cortado) | Las explicaciones de A (horaria) y B (antihoraria) estaban cruzadas: sin el corte, la corriente sería antihoraria. | Corregidas. Prueba: la alternativa «antihoraria» es la que «olvida que el anillo está cortado». |
| A4 | Lenz, ejemplo 13 | Dos alternativas decían el mismo sentido: dos respuestas posibles. | D pasa a «depende de lo rápido que salga». Prueba: ningún nivel 3 de Lenz repite sentido. |
| A5 | Flujo, ejemplos 11, 13, 14 y 15; generador 14 | La explicación del distractor no da su número (14 B: «solo el flujo del final» es 0,048, no 0,072). | Valores y explicaciones rehechos; `ALTERNATIVAS` los rehace desde su error. |
| A6 | Transformador: «Ahora tú», ejemplos 7, 10 y 14, papel | «De 2000 y 500 vueltas» no dice cuál es el primario, y las dos lecturas tienen su opción. | Todos nombran el primario. Prueba sobre ejemplos, 200 semillas de cada generador y el papel. |

### Media (se entiende con esfuerzo o con ayuda)

| # | Dónde | Evidencia | Cómo quedó |
|---|---|---|---|
| M1 | Flujo, ejemplo 7 | La figura marcaba θ = 53°, que es el paso que se pide. | Marca los 37° con el plano, el dato. Prueba. |
| M2 | Flujo · Predice, revelar | «Sombra = 0,25 m²» da un área que la Predice no tiene. | «Sombra: la mitad de la espira». Prueba. |
| M3 | Flujo · Ahora tú | El arco de 37° quedaba suelto bajo una espira corta. | El radio del arco depende de la media espira (tope 0,8). Prueba en 60 semillas. |
| M4 | Flujo · Lee | El texto nombra un imán grande que no está dibujado. | Dice que el imán queda fuera del dibujo. |
| M5 | Generador · Juega | El pico depende de B y A, que no se ven; «Vueltas, N» y «Vueltas por segundo» se confunden. | La consigna da B = 0,2 T y A = 0,02 m²; los controles son «Vueltas de alambre, N» y «Giros por segundo, f». |
| M6 | Faraday · Juega, Mira, La regla | Rótulos encimados con la línea o con el punto que se arrastra («A\|ε\|», «\|ε\| = 40 V» tachado). | `desvio` por punto en `ejes.js` (pieza compartida, el valor por defecto no cambia). Con flujo bajo, el rótulo va entre la línea y el eje. Prueba. |
| M7 | Lenz · Juega, La regla | «campo de la espira» e «I horaria» sobre las cruces y la barra. | Huecos en la zona bajo los rótulos y rótulos movidos. |
| M8 | Lenz · Predice | «Horaria, vista desde la pantalla» no dice desde dónde. | «Horaria, para ti que miras la pantalla». |
| M9 | Barra · todas las figuras | «ℓ = 0,5 m» tapado por el foco; la regla de 0 a 10 sin unidad; «B entra» bajo la flecha v. | La regla dice «m»; ℓ va a la derecha de la barra si a la izquierda choca con el foco; el rótulo de B va del lado sin flecha. Pruebas en `fis-espira.test.js` (fallan con la pieza vieja). |
| M10 | Transformador · Así se resuelve | El secundario era un aro suelto, sin tocar sus cables. | Los cables tocan el primer y el último aro. Prueba. |
| M11 | Barra, ejemplo 8 | Da ε = 1,2 V sin la cuenta. | `ε = 0,6 · 0,5 · 4 = 1,2 V` y luego I. |
| M12 | Ejemplos sin dibujo (las 18 tarjetas del lector) | Ninguna tarjeta tenía figura. | Figuras en Lenz 2, 4, 5, 6, 7, 10, 11, 12, 13, 15; barra 2, 8, 11, 12; transformador 2, 7, 11. Sin figura donde daría la respuesta (baterías, barra en cm). Prueba: las figuras no muestran la corriente ni Vs. |
| M13 | Lenz · Ahora tú y Así se resuelve, espira y región | Un tercio de las semillas no tenía dibujo. | `regionFig` con campo que entra o sale; la solución marca la corriente con una flecha sobre el lado de arriba. Prueba en 60 semillas. |
| M14 | Niveles 3 que no suben | Generador 12 era el ejemplo 6 con otros números; transformador 13 era el 3, y el 14, el 10 casi tal cual. | Reescritos de dos pasos: generador 12 pide el eficaz (44,5 V); transformador 13, la corriente del primario (0,1 A); transformador 14, toma y batería (48 V y 0 V). |

### Menor

| # | Dónde | Evidencia | Cómo quedó |
|---|---|---|---|
| m1 | Faraday · Juega | 16,7 V se escribía «\|ε\| = 17 V». | «≈» cuando el valor está redondeado (la mesa queda igual). Prueba. |
| m2 | Lenz · La regla | La llave «contra el cambio» abrazaba un «−» solo y dejaba un hueco. | La llave va sobre «−N · ΔΦ/Δt». |
| m3 | Lenz, ejemplo 15 | «ninguna» por «ninguno». | Corregido. |
| m4 | Transformador · Ahora tú | «Recibe 220 V y 10 A en el primario» después de «El primario recibe». | Quitado. |
| m5 | Generador · Mira | El eje de ε solo muestra −400, 0 y 400 (la pieza raleó las marcas). | Queda: no estorba leer los 311 V del texto. |
| m6 | Barra · figura | La regla horizontal está en metros, pero la separación de los rieles no está a la misma escala (ℓ = 0,5 m se ve como unos 2 m). | Queda para Gerson: cambiarlo toca la pieza que usa la mesa `barra-libre`. |
| m7 | Niveles 3 que siguen flojos | Barra 14 (P = F · v), transformador 11 y 12, generador 11, Faraday 11 y 13 son de un paso. | Quedan para Gerson. |

### «En el mundo»: fuentes cotejadas (WebSearch, 23 dic)

| Idea | Hecho | Cotejo | Cambio |
|---|---|---|---|
| Flujo | Qi2 (2023) centra el celular con imanes | Anuncio del Wireless Power Consortium, CES, 3 ene 2023: el «Magnetic Power Profile» alinea las bobinas para perder menos energía. | El texto separa «corrido» (menos campo) de «ladeado» (menos área). |
| Faraday | Pastilla de guitarra; con nailon no suena | Sweetwater y StewMac: la cuerda de acero cambia el flujo; una pastilla magnética no sirve con nailon. | «Miles de vueltas» no se pudo cotejar: queda «alambre muy fino». Fuente ampliada. |
| Lenz | SCMaglev, 603 km/h, 21 abr 2015; ruedas a poca velocidad | Guinness World Records (serie L0, Central Japan Railway). Despega a unos 150 km/h (resumen técnico de SCMaglev). | «Bobinas sin conexión a ninguna pila» era impreciso (la vía tiene otras bobinas que sí reciben corriente para empujar): ahora dice que las que lo levantan no reciben corriente. Se agrega «por debajo de unos 150 km/h». |
| Barra | TSS-1R, 1996, cable de 19,7 km, unos 3500 V | Informe de la junta de investigación (NASA, NSSDC) y ESA: STS-75, febrero de 1996; se cortó a unos 19,7 km con unos 3500 V. | Fuente corregida (la cita a Geophysical Research Letters no se pudo cotejar). |
| Generador | Perú 60 Hz, Bolivia 50 Hz | Tablas de frecuencia por país (World Standards y otras) coinciden. El artículo de IEEE Spectrum (V. Smil, 2021) existe, pero con otro título y sin la lista por país. | Fuente corregida. |
| Transformador | Línea Azángaro–Juliaca–Puno, 220 kV, 115 km, 2018 | Nota de prensa de Red Eléctrica, junio de 2018: «Red Eléctrica commissions the Azángaro-Juliaca-Puno line in Peru», 115 km. | Sin cambio en el hecho. |

La tabla de fuentes de la propuesta (§7) se actualizó con lo mismo.

### Colores: choque con las mesas 3D (anotado, no se toca)

La teoría usa la paleta del método (`docs/diseno.md`): Φ violeta (`c-f`), ε naranja (`c-o`), B turquesa (`c-i`). Las
mesas 3D `donde-nace-3d` y `espira-sombra-3d`, y las lecturas del laboratorio que las acompañan en el archivo de la unidad
(cerca de las líneas 2048 a 2085 y 2288), usan Φ verde (`c-d`) y ε carmesí (`c-h`). El alumno que pasa del momento a la
mesa ve el mismo Φ en otro color. **Lo decide la sesión con Gerson:** el laboratorio no se toca en este cierre.

## Reglas nuevas para el validador

| Regla | Qué detecta | Cómo se automatiza |
|---|---|---|
| Período dibujado | Una gráfica en el tiempo que acompaña un texto con frecuencia f dibuja otro período. | Si el momento nombra «N Hz» o «N veces por segundo», las subidas por cero de la curva distan 1/f en la unidad del eje (s o ms). |
| Primario nombrado | «De N y M vueltas» en un enunciado con dos bobinas. | Regex `de \d+ y \d+ vueltas` en ejemplos, generadores y papel de ideas con `transformador`. |
| Sentido repetido | Dos alternativas de nivel 3 con el mismo sentido (horaria, antihoraria, entra, sale). | Primera palabra de cada alternativa; ninguna se repite. |
| Explicación con su número | La explicación de un distractor no da el valor que se muestra. | Que cada ficha de `examen()` traiga la expresión de su error (`valor: () => …`) y la prueba la compare con lo que se muestra. Aquí se hace a mano con `ALTERNATIVAS`. |
| Rótulo «=» redondeado | Un rótulo de figura escribe «= 17 V» por 16,7. | En las piezas, si el rótulo sale de un número no entero que se redondea, va «≈». |
| Figura que da el paso | La figura del ejemplo trae el valor que el ejemplo pide calcular (θ = 53° cuando el enunciado da 37° con el plano). | Que ningún número de la figura sea la respuesta ni un resultado intermedio de `solucion`. |

## Correcciones (23 dic)

Decididas por la sesión; Gerson revisa después. Todas con su prueba en
`contenido/teoria/fisica/induccion-electromagnetica.test.js` (22 pruebas; las nuevas fallan con la versión de `HEAD`,
comprobado en una copia), `nucleo/kit/piezas/fis-espira.test.js` (8; las dos nuevas fallan con la pieza vieja) y
`nucleo/kit/piezas/ejes.test.js` (14).

- A1 a A6, M1 a M14 y m1 a m4: como dice cada tabla.
- La mesa «Subidas de flujo» (`flujo-tiempo`) conserva su dibujo: el momento usa `faradayDib(…, claro = true)` y la mesa
  una copia aparte (`faradayMesa`). Comprobado: las 5 mesas dibujan igual que en `HEAD`. La pieza `fis-espira` sí cambió,
  y la mesa `barra-libre`, que la usa, hereda la unidad «m» en la regla y los rótulos sin encimarse (cambia la pieza, no
  la definición de la mesa).
- `plantillas/fis-induccion/generador.js` y `papel.json`: los enunciados del transformador nombran el primario.
- Pruebas corridas: la de la unidad (22/22), `contenido/teoria/teoria.test.js` (164/164), `plantillas/fis-induccion/`,
  `ejes`, `fis-espira` y `fis-iman` (39/39). Validador simulado con `calidad: 2`: 0 problemas.

## Segunda auditoría (23 dic, auditor independiente)

Encargo de la Etapa 19 (segunda auditoría). Árbol propio, servidor propio (puerto 4303). Cada cambio, con su commit y su
prueba.

**Cuentas rehechas aparte** (scripts del auditor, fuera del repo): los 90 ejemplos con sus 18 juegos de alternativas
(todas cuadran), 3 semillas de «Así se resuelve» y «Ahora tú» por idea, los 18 casos de `plantillas/fis-induccion/casos.json`
y 216 problemas del generador (12 semillas por tipo) con un oráculo propio: 0 discrepancias. Las medidas de la mesa 3D
(generador, varilla, espira que cruza, transformador) se rehicieron a mano con las constantes de `nucleo/induccion3d.js`.
Signos de Lenz y de la barra (v × B hacia arriba con B que entra; F contra v): bien.

| # | Qué | Cómo quedó |
|---|---|---|
| S1 | Regla 4: las mesas 3D y la mesa de los rieles pintaban Φ verde, ε carmín y v naranja (el color de ε en la teoría). | Φ violeta, ε naranja, v en tinta en `induccion3d.js`, `fis-induccion-3d.js`, la función `espira` de `fisica3d.js` (solo colores; las tres las usa solo esta unidad) y en las lecturas. La «sombra verde» de las consignas es ahora violeta. Prueba nueva. |
| S2 | Barra: la regla horizontal está en metros y la separación de los rieles no sigue esa escala (0,5 m serían 12 px). | Se rotula: «Lee» y la leyenda del juego lo dicen. La mesa «Rieles con todo suelto», con la barra fija, ya no dibuja la regla (`barra.regla: false`). |
| S3 | Regla 3: el reto 4 de «La espira y su sombra» (la mitad del flujo de frente, 60°) y el reto 3 de «La espira que gira» (0,15 Wb, solo a 60°) repetían el par de la Predice de Flujo. | Reto de voltear la espira (180°) y reto de 45° con el campo al máximo. Prueba nueva. |
| S4 | Regla 5: cifras de «En el mundo» sin fuente que se pudiera abrir desde los hosts permitidos. | Se quitaron Qi2 (2023), los 603 km/h, 2015 y 150 km/h del SCMaglev, los 3500 V del TSS-1R, Perú 60 Hz y Bolivia 50 Hz, y la línea Azángaro–Juliaca–Puno (2018, 115 km). Lo que queda se leyó en: arXiv:1410.8635 (Qi y la alineación), arXiv:2509.07129 (pastilla y nailon), CRS IF11834 en archive.org (maglev, suspensión electrodinámica), NASA NTRS 20000025437 en archive.org (TSS-1R, STS-75, 19 695 m), arXiv:2312.10575 (7800 m/s, 0,32 gauss), arXiv:1810.06876 (redes de 50 o 60 Hz), arXiv:1806.01613 (líneas de 220 kV o más) y el artículo de Faraday leído el 24 nov 1831 (archive.org, jstor-107956, §10 y §27) para la historia. |
| S5 | Barra · Ahora tú: «La fuerza sola es 0,04 W». | «Sin la rapidez sale 0,04 W». |
| S6 | Barra · Juega: la «v» quedaba bajo el círculo del arrastre. | La «v» va en la cola de la flecha. Prueba. |
| S7 | Mesa 3D: el reto de la varilla escribía «B·L·v» y «la secundaria». | «B·ℓ·v» y «el secundario», como la teoría. |
| S8 | Mesa «Subidas de flujo»: los rótulos «\|ε\| = 50 V» de la subida y de la bajada se pisaban entre sí y con el círculo del arrastre (se vio en la captura de 360 y de 1333). | La mesa usa el mismo dibujo que el juego (eje hasta 1,2 Wb, rótulos apartados). Mismos controles: los casos guardados no cambian. Prueba actualizada. |

**Queda para Gerson.** (1) «En el mundo» perdió sus dos datos locales (la línea de Puno y Perú 60 Hz frente a Bolivia
50 Hz): vuelven si alguien abre y guarda la fuente (nota de prensa de Red Eléctrica; tabla de frecuencias por país). (2) En
el maglev, que las bobinas que levantan no reciben corriente y que el tren va sobre ruedas cuando va lento es la
descripción de la suspensión electrodinámica; el informe leído nombra la técnica, no ese detalle. (3) La barra sigue sin
escala vertical (rotulado, no redibujado). (4) Niveles 3 de un paso (m7 de arriba). (5) `Kit.formatear` escribe «2 200 V»
y el texto a mano «2200 V»: es del kit, no de la unidad.
