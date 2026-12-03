# Auditoría de contenido: «Tanto por ciento y operaciones comerciales» (aritmetica.porcentajes)

3 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10 y `docs/metodo/unidad/lecciones-e10-e11.md`
(revisadas idea por idea). Lo que vea el lector en frío va en `rutinas/frio/aritmetica.porcentajes.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/porcentajes.js` (sin `calidad: 2`, sin commit): 6 ideas (base, variación,
  sucesivos, costo y venta, grupos, IGV) con sus momentos, los 90 ejemplos, «En el mundo», «Así se resuelve» y «Ahora
  tú» (200 semillas por idea), el glosario y el laboratorio.
- La pieza `nucleo/kit/piezas/arit-porcentaje.js` y su prueba.
- La práctica `plantillas/porcentajes/` (generador, `casos.json`, `papel.json`) y lo que la unidad toca de
  `porcentajes-planteo/` y `porcentajes-sucesivos/` (fichas con `"rehacer": true`).
- Lo compartido: el ícono (−20 % → −30 %) en `app/dibujos/aritmetica.js`, `catalogo/cursos/aritmetica.json`, ari-48 y
  ari-49 en `catalogo/pruebas/aritmetica.json` y `verificar.js`, `prediccionPJ` y `estudiadaPJ` en `nucleo/avance.js`,
  `nucleo/repaso-tipos.js` y la sección de Etapa 14 de `docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`.
- La app a 390 px con servidor propio (puerto 4589): ver «Capturas y 390 px».

**Cuentas, por otro camino** (scripts propios en `scratchpad/e14/aritmetica-cierre/`, sin el código de la unidad):
- `rehace.py`: las 2 400 preguntas de «Ahora tú» y «Así se resuelve» (200 semillas por idea), leídas del texto que ve el
  alumno y recalculadas con fracciones exactas: parte y base, lo que queda tras dos gastos, variación y precio de
  antes, cupones sucesivos y el cupón que falta, costo, lista y rebaja, ganancia sobre el costo o sobre la venta, grupos
  juntos, tablas de doble entrada, tamaño de un grupo, IGV directo e inverso. 0 diferencias, antes y después de corregir.
- Los 90 ejemplos (los 30 de nivel 3 con cada distractor rehecho desde el error que nombra su explicación; por ejemplo:
  sueldo 1200 → 630 y 540/210/840/570; 15 % sobre 170 → 195,50/185/144,50/25,50; 30 % y 20 % → 104 % y 10/50/6;
  polos con envío y dañados → 33 y 24/26,40/30; rebaja sobre lista 250 → 200; turno tarde → 20 y 60/180/80/10;
  Lima y regiones → 12 % y 12,5/25/6/48; boleta 295 con rebaja → 500 y 590/442,50/250/241,90). Todos bien.
- Predice: 100 → 35 (14 de 40); 125/100 → 20 % menos; 200 → 162 con 10 % y 10 %; renta 59 000; 4 + 32 = 36 de 100;
  IGV de 59 → 9 (valor 50). Bien.
- Práctica: 54 problemas del generador (3 semillas por tipo) y los 3 `casos.json` que cambiaron, rehechos con
  fracciones; el `papel.json` nuevo (216; 20 %; 295; 4620; 40 %; 13 %; 9,88; 25 %; 540; 108). Bien.
- Prueba del curso: ari-48 y ari-49 con sus distractores. Bien.
- Validador con `calidad: 2` simulada, 200 semillas: «sin problemas» al empezar y al terminar (ya trae `texto-crudo` y
  `distractor-valor`).

**Los cinco focos del encargo.**
1. **IGV.** El texto dice que el 18 % junta 15,5 % de IGV y 2,5 % de Impuesto de Promoción Municipal en 2026, por la Ley
   32387, y que la parte municipal sube después sin que cambie el total. Es correcto: la tabla de SUNAT («Concepto, tasa
   y operaciones gravadas - IGV», orientacion.sunat.gob.pe/node/1737) y la ley en El Peruano (visor 2410141-1) dan
   2026: IGV 15,5 % + IPM 2,5 %; el IPM sube medio punto por año hasta 4 % en 2029. Desde esta sesión no se pudieron
   abrir las páginas de SUNAT ni de El Peruano (la red no las deja pasar): se leyeron sus fragmentos en el buscador y un
   resumen de RSM Perú, que coinciden. Si Gerson quiere la cita de primera mano, basta abrir esas dos páginas.
2. **Ganancia sobre el costo o sobre la venta.** Todos los enunciados de la teoría, la práctica y la prueba del curso
   dicen «del costo» o «de la venta»; el glosario («ganancia») dice que se toma del costo «salvo que digan "de la
   venta"». Ninguna alternativa incorrecta es correcta con la otra lectura (el distractor «venta» de cada tipo da el
   valor de la otra base y su explicación lo dice). Bien.
3. **Grupos.** La consigna partía «(B₁ = 20)» entre dos renglones (media 4). Las tablas de doble entrada piden «¿Qué
   porcentaje de los que [columna] son [fila]?»: la base es una sola, la columna, y la tabla trae sus rótulos de fila y
   de columna. Una sola lectura. Bien.
4. **«Alcohol puro».** El p7 de `porcentajes-planteo/papel.json` está asignado a `aritmetica.mezclas-y-aleaciones`, no a
   esta unidad: no se tocó. Aviso: el tipo `extracciones` del generador de `porcentajes-planteo` también usa alcohol, y es
   de mezclas.
5. **Ícono −30 %.** El cambio del ícono no adelanta ninguna Predice ni misión. `VERSION` de `app/sw.js` no se tocó.

## Lecciones de las etapas 10 y 11, idea por idea

| Lección | base | variación | sucesivos | costo-venta | grupos | IGV |
|---|---|---|---|---|---|---|
| 1 ecuación en su línea | misión con cuenta | Mira 4, «Coincide» y misión | Mira 4 y misión | «porque» | consigna, resuelve 1 y 2, «porque», ejemplos | «Coincide», misión, «porque» |
| 2 nada crudo | bien | bien | bien | bien | bien | bien |
| 3 nada antes de presentarlo | bien | bien | bien | bien | bien | bien |
| 4 doble sentido | bien | bien | bien | «pasa al costo» | bien | bien |
| 5 «Vale si» | bien | bien | bien | bien | bien | bien |
| 6 números creíbles | ahorro del 75 % | práctica: precios | bien | bien | aulas de 80 a 120, B₂ hasta 720 | práctica: precios |
| 7 dibujo y regla, mismo caso | bien (prueba) | bien | bien | bien | bien | bien |
| 8 dibujo que no adelanta | bien | bien | bien | bien | glosario da la misión | glosario da el paso de la Predice |
| 9-10 objetos y nada encimado | ver capturas | ver capturas | ver capturas | ver capturas | ver capturas | ver capturas |
| 11 un color por variable | bien | bien | bien | bien | bien | bien |
| 12 datos sin el paso | bien | bien | bien | bien | bien | bien |
| 13 no se adivina | bien (prueba) | bien | bien | bien | bien | bien |
| 14-16 una respuesta, distractores | bien | bien | bien | bien | bien | bien |
| 17 niveles que suben | bien | bien | bien | bien | bien | bien |
| 18 voz de la mascota | bien | bien | bien | bien | bien | bien |
| 19 «En el mundo» | bien | bien | bien | bien | bien | bien (foco 1) |
| 20-21 integración | bien | bien | bien | bien | bien | bien |

## Hallazgos

### Alta
Ninguna. Las cuentas están bien en todas partes y nada enseña algo falso.

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 10 (lección 6) | idea 5: Predice, `casoN` (tipo 2 de «Ahora tú» y «Así se resuelve»), ejemplo 13 | «5.º B tiene cuatro veces más alumnos»: un aula de 80; el generador daba «En 5.º A hay 120 alumnos» y B₂ hasta 720; el ejemplo 13, un aula de 60. | Predice con dos colegios (Ayaviri, 20 alumnos de 5.º; Juliaca, 80); `casoN` con turnos, academias y colegios, n₁ de 40 a 200 y B₂ de 20 a 600; ejemplo 13 con los turnos de una academia. |
| 2 | 10 (lección 6) | idea 1, contexto `ahorro` | «Rosa gana S/ 1200 al mes y ahorra el 75 %». | El ahorro no pasa del 25 %. |
| 3 | 10 (lección 6) | práctica, tipos `variacion`, `antes`, `total`, `resto`, `igv` | Un balón de vóley de S/ 8, un kilo de quinua de S/ 80, unos audífonos de S/ 800; «Carla gasta el 40 % en un libro». | Precios por cosa; Carla pasa a «la familia de Carla ahorró … para el colegio» (matrícula y útiles). |
| 4 | foco 3, lección 1 | idea 5, consigna de Juega | «Marca alumnos en 5.º A (B₁ = 20) y en 5.º B (B₂ = 40)»: la igualdad se parte entre dos renglones a 390 px. | «Hay 20 alumnos en 5.º A y 40 en 5.º B. Marca alumnos y lee cada porcentaje y el de las dos aulas.» |
| 5 | 1 (lección 1) | Mira 4 de variación («100 ÷ 125 = 0,8») y de sucesivos («1,2 × 0,8 = 0,96»); «Así se resuelve» de grupos tipo 1 («suma 12 + 8 = 20») y tipo 2 (la ecuación de las partes en el texto de la regla) | Cuentas con «=» dentro de la prosa. | La cuenta va al campo `ecuacion` y el texto la dice en palabras. |
| 6 | 8, 3 | glosario: «valor de venta» y «porcentaje global» | «Total S/ 59: es S/ 50» es el paso intermedio de la Predice del IGV (total 59); «5 de 20 y 10 de 40: 15 de 60» es la respuesta de la misión de grupos. | «Total S/ 236: es S/ 200»; «6 de 20 y 8 de 40: 14 de 60». |
| 7 | práctica por idea | `plantillas/porcentajes/papel.json` | Los 8 problemas no tenían ninguno de costo y venta (idea 4). | Papel nuevo de 10 problemas, al menos uno por idea, de básico a avanzado (`origen` lo explica). |
| 8 | redacción | idea 1: solución de «Ahora tú» tipo 2 y ejemplo 11 | «El 25 % de la comida se toma de esos 840»: se lee como el 25 % de la comida, no lo que se gasta en comida. | «Lo que gasta en comida, el 25 %, se toma de esos 840». |

### Baja
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 4 | idea 4, Lee 2 y glosario «precio de venta» | «Si el precio de venta pasa al costo»: «pasa a» se lee como «se convierte en». | «supera al costo». |
| 2 | redacción | idea 5, ejemplo 12 | Título «Aprobados por turno» con filas Varones y Mujeres. | «Mujeres entre los aprobados». |
| 3 | redacción | idea 1, ejemplo 5 | «¿Cuántas páginas te faltan leer?» | «te faltan por leer». |
| 4 | 1 | misiones de base, variación, sucesivos e IGV; «Coincide» de variación e IGV; «porque» de costo-venta, grupos e IGV; textos de la solución de ejemplos de grupos | Cuenta con «=» en la prosa, a veces repetida en la ecuación de abajo. | En palabras; la cuenta queda en la ecuación. Las explicaciones de distractores (lección 15) siguen dando su valor. |
| 5 | 3 | glosario de la idea 4 | Cinco términos; «pérdida» sin `simple`. | Queda: con `simple` serían cinco en el Resumen y el validador pide de 2 a 4. «Pérdida» se lee bien junto a «ganancia». |
| 6 | 8 | idea 6, misión | La misión pide el valor que da un total de S/ 354 (la cuenta inversa) antes de la Predice, que pide el IGV de un total. | Queda. Decidido por la sesión, Gerson revisa después: el control es el valor y la misión no dice que se divide entre 1,18; el alumno llega probando. |

## Lo que está bien y hay que copiar al molde
- La prueba propia de la unidad rehace «Ahora tú» y «Así se resuelve» leyendo el texto que ve el alumno, con un lector
  por tipo (`LEER`), y comprueba que cada distractor da el valor de su error.
- Ganancia y rebaja: cada enunciado nombra su base («del costo», «de la venta», «del precio de lista») y el glosario lo
  dice. Es el error más frecuente de examen y aquí no deja dudas.
- La Predice de grupos y la de variación tienen distractores de errores documentados (promedio sin ponderar, base
  equivocada) y la explicación de cada uno da su valor.
- «En el mundo» del IGV: dato vigente, fuente oficial y una pregunta con cuenta corta.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `precio-por-contexto` | Cada objeto con precio lleva su rango de soles (y cada grupo de personas, su tamaño: un aula de 5.º hasta unos 45). | Sí en la prueba propia de cada generador (como aquí); en el validador, con una tabla común de rangos por objeto. |
| `glosario-regala` | Un ejemplo del glosario no repite los números de la Predice ni de la misión de su unidad. | Sí: la prueba de esta unidad ya lo hace con los números de la pregunta, las opciones y el «bien». |
| `igualdad-en-consigna` | La consigna de Juega no trae «(X = n)»: se parte a 390 px. | Sí, con una expresión regular sobre `juega.consigna`. |
| `cuenta-en-prosa` | Mira, misión, «Coincide» y «porque» sin cuentas con «=» (ya propuesta en otras auditorías). | Sí: la prueba de esta unidad lo hace para Mira, misión y «Coincide». |
| `papel-por-idea` | El papel de la práctica tiene al menos un problema por idea de la unidad. | Sí, si el generador sabe a qué idea va cada tipo (`TIPOS_POR_IDEA`). |

## Capturas y 390 px
- 139 capturas del lector (8 momentos y 15 ejemplos por idea) con la teoría ya corregida, servidor propio en el puerto
  4589: sin errores de página y sin capturas repetidas (md5).
- `herramientas/ecuaciones-ancho.js` (MESA_URL del puerto 4589): 54 pantallas, 346 renglones; ninguna ecuación se corta
  ni se parte en mal sitio. La primera pasada perdió Mira de variación por un tiempo de espera; la segunda la midió.
- Vistas a mano: Juega de grupos (la consigna nueva cabe en tres renglones, sin igualdades), Predice de grupos (tabla de
  dos colegios), Mira de variación y de grupos (la cuenta va en su renglón). Nada se encima ni se sale de la tarjeta.

## Correcciones (3 dic 2026)
Cada corrección tiene una prueba en `contenido/teoria/aritmetica/porcentajes.test.js` (bloque «Auditoría del 3 dic») o
en `plantillas/porcentajes/generador.test.js`. Con la versión de antes, esas pruebas fallan: las cuatro de la teoría
(copia vieja en el scratchpad, 4 fallas) y la de precios del generador.

| Hallazgo | Qué se hizo |
|---|---|
| Media 1 | Predice con Ayaviri (20) y Juliaca (80); datos, tablas, Mira, «Coincide» y explicaciones al mismo caso. `CTX_N` con academias, turnos y colegios; n₁ de 40 a 200, B₂ de 20 a 600, enunciados de hasta 40 palabras. Ejemplo 13 con los turnos de una academia (respuesta 20, rehecha). Prueba: «números creíbles» (ningún aula de 5.º con más de 45). |
| Media 2 | El ahorro no pasa del 25 %. Misma prueba. |
| Media 3 | Precios por cosa en `variacion`, `antes` y `total`; Carla, con matrícula y útiles; boleta de «una compra». `casos.json` rehecho en las 3 entradas que cambiaron. Prueba: «precios creíbles». |
| Media 4 | Consigna nueva, sin igualdades. Prueba: «la consigna no parte una igualdad entre paréntesis». |
| Media 5 | Mira 4 de variación y sucesivos, «Así se resuelve» de grupos (tipos 1 y 2): la cuenta pasa al campo `ecuacion`. Prueba: «ni Mira ni la misión ni "Coincide" traen la cuenta dentro de la prosa». |
| Media 6 | Ejemplos del glosario nuevos (236 → 200; 6 de 20 y 8 de 40). Prueba: «el glosario no regala la Predice ni la misión». |
| Media 7 | `papel.json` de 10 problemas, uno o más por idea, respuestas rehechas aparte; `papel-reglas` sin hallazgos. |
| Media 8 | «Lo que se va en comida, el 25 %, se toma de eso» (generado) y lo mismo en el ejemplo 11. |
| Baja 1-4 | Corregidas. |
| Baja 5-6 | Quedan, con la razón en su fila. |

Después de corregir: validador con `calidad: 2` simulada (200 semillas) sin problemas; `rehace.py` 2400/2400; pruebas
de la unidad (29), la pieza y las tres plantillas en verde; `npm run catalogo` arma.

Ronda 1 del lector en frío (mismo día): sus hallazgos y lo que se hizo están en `rutinas/frio/aritmetica.porcentajes.md`,
«Correcciones de la ronda 1». Lo que toca la pieza (`restoDesde` en el aula de Mira, el tramo de las barras, el ícono de
la mochila) lleva su prueba en `nucleo/kit/piezas/arit-porcentaje.test.js`. Capturas nuevas en
`scratchpad/e14/aritmetica-cierre/lector2/` (139, sin errores ni repetidas); ecuaciones a 390 px: 54 pantallas, todo cabe.
