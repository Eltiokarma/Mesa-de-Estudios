# Auditoría de contenido: «Interés y descuento» (aritmetica.interes-y-descuento)

10 dic 2026. Cierre delegado de la Etapa 15 (`docs/metodo/unidad/cierre-delegado.md`): el auditor no escribió la unidad.
Antes de auditar terminó la fase de constructor que faltaba (propuesta, práctica, ítems de prueba, catálogo de errores),
así que la práctica `interes-descuento` la escribió el mismo agente que la audita: su revisión es la de sus pruebas, que
rehacen todo desde el texto. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10. Reglas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa15/propuesta-aritmetica.md` §7. Lector en frío:
`rutinas/frio/aritmetica.interes-y-descuento.md` (sus correcciones están allí, «Correcciones de la ronda 1»).

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/interes-y-descuento.js` (6 ideas, 90 ejemplos, glosario, historia) y su prueba.
- La pieza `arit-interes` (libreta, aviso, letra, línea del tiempo, barras, tabla) y su prueba.
- La práctica nueva `plantillas/interes-descuento/` (18 tipos, 18 casos, papel de 10) y la escena vieja `interes`.
- Los ítems `ids-01` e `ids-02` de `catalogo/pruebas/aritmetica.json` y su verificador.
- La app a 390 px (`--entera`): los 48 momentos y los 90 ejemplos, en el puerto 4702; `ecuaciones-ancho` sobre la unidad.

**Cuentas, rehechas aparte** (scripts en `/tmp/claude-0/s/197816629962/scratchpad/aritmetica/`):
- `cuentas.py` (Python, fracciones exactas, desde el enunciado): los 90 ejemplos (86 coinciden al leer el número; los 4
  restantes son de formato y se miraron a mano: «2 años y 6 meses», «12 años y 6 meses», «el 10 de abril», «2 meses y
  15 días»), las 6 predicciones con sus 19 distractores, los 6 «En el mundo» y las 5 misiones con controles (cada una
  con una sola solución en la grilla: 6 %; 10 % y 2 años; 12 % y 5 meses; 24 % y 10 meses; S/ 2000 a 8 meses).
- `casos.py`: los 18 casos de `casos.json` y los 10 problemas del papel, periodo por periodo y por búsqueda: 28/28.
- «Ahora tú»: 400 semillas por idea, la correcta desde el texto (prueba propia, `LEER`) y, nuevo, **cada distractor**
  rehecho desde el texto con la cuenta de su error (`ERR`, 2400 casos). «Así se resuelve»: 200 por idea.
- Práctica: 300 semillas por idea leídas del texto que ve el alumno (búsqueda de capital, de meses y de tasa, saldo
  periodo por periodo, fecha que equilibra las letras), cada distractor contra su error y las igualdades de la solución.
- `ids-01` e `ids-02`: el verificador busca el capital sol por sol y la fecha día por día.
**Todo cuadra**, salvo lo que se anota abajo como hallazgo (el ejemplo 4 de la idea 6 y los distractores a menos del 2 %).

**Validador con `calidad: 2` simulada**: 0 problemas (antes y después). `ecuaciones-ancho`: 5 partidas al empezar
(«= 30 000» solo en otro renglón, idea 6), 0 al terminar. Regla del papel simulando la marca: 0 hallazgos.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 6 (notación) y verdad | idea 6, ejemplo 4 | Decía que la letra de S/ 1000 a 8 meses «pesa más en el promedio» que la de S/ 3000 a 2 meses, con «peso = valor × plazo». En el vencimiento común el peso es el valor: la fecha (3,5 meses) queda junto a la de S/ 3000. Contradice el juego y la Predice. | Ejemplo rehecho («¿queda más cerca de los 2 meses o de los 8?», 3,5); el producto valor × plazo se llama «aporte» en toda la idea. |
| A2 | 10 (credibilidad) | ideas 2 y 3: ejemplos, «Ahora tú», «Así se resuelve»; Predice de la idea 5 | Depósitos al 12–40 % anual (y en «Ahora tú», al 20 %); Predice con una letra al 50 % anual. | Depósitos hasta 10 %; lo demás, préstamos o deudas; Predice 5 a 25 % en 4 años. Prueba nueva en las ideas 2 y 3. |
| A3 | 13 / reglas | práctica | No existía: ni generador por idea, ni casos, ni papel con Datos; la ficha solo tenía la escena vieja. | `interes-descuento` (18 tipos), casos y papel; `interes` a «Más mesas» (`rehacer`). |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 16 (forma) | «Ahora tú», todas las ideas | Se tomaban siempre los 3 primeros errores de la lista: en varios tipos la correcta nunca era la mayor ni la menor (nota de la sesión); medido aquí, en la TEA la correcta era la más larga el 50 % y en el capital compuesto, la más corta el 31 %. | `opciones` junta todos los errores y reparte cuántos van debajo con una semilla del caso; más errores reales por tipo. Prueba: la correcta es un extremo al menos el 15 % en cada tipo. |
| M2 | 15 (distractores) | ejemplos 3.12, 3.13, 3.15, 4.13, 4.15 | Distractores a menos del 2 % de la correcta (S/ 2997,30 junto a S/ 3000; S/ 1102,50 junto a S/ 1105,17). | Cambiados por otros errores reales; 4.13 con 2 % mensual. Prueba nueva. |
| M3 | 7 | idea 6, ejemplos 6, 8, 10, 13, 14 | `ecuaciones-ancho`: «= 30 000» solo en el renglón siguiente. | Fracción apilada o productos en renglones separados. |
| M4 | 19 («En el mundo») | idea 3 | «Las tasas se informan como efectivas» (Res. SBS 3274-2017) no se leyó en la fuente; los PDF no se abren desde la sesión. | Reescrito con cautela (los avisos «suelen» dar la TEA; TCEA y TREA según el portal de la SBS). Gerson decide si se vuelve a la frase firme. |
| M5 | 13 | idea 2, Predice | El dibujo decía «Préstamo» y el revelado y Mira, «Depósito a plazo fijo», para la misma deuda. | «Préstamo» en los tres. |
| M6 | 6 | catálogo de errores | La cabecera citaba ID-* en `aritmetica-razonamiento-ideas-erroneas.md`, pero la sección no existía. | Sección «Interés y descuento (10 dic)». |
| M7 | 13 | «Ahora tú», idea 3, TEA | Sin tabla de potencias: 1,02⁴ a mano. Y «0,08243216 × 100 = 8,24 %» con «=». | Potencias del caso en Datos; «≈» cuando se redondea. |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | toda la unidad | «S/ 1200» se partía al final del renglón (Datos de la Predice 5). | Espacio duro en los 537 «S/ n» escritos a mano. |
| B2 | idea 2, ejemplos 2, 7, 8, 10, 12; idea 3, ejemplos 1, 3–7, 11, 12, 14, 15 | «Depósito» con tasas de préstamo. | Préstamos y deudas. |
| B3 | práctica | — | Los ítems de prueba se escribieron con palabras distintas de la práctica (la regla de parecidos los marcaba). |

## Lo que está bien y hay que copiar al molde
- Las Predice de las seis ideas ponen a prueba un error real con su cuenta (tiempo en otra unidad, deshacer con resta,
  tasa por periodo, tiempo desde la firma, descuento sobre el nominal, promedio sin pesos).
- La prueba propia lee «Ahora tú» y «Así se resuelve» del texto, sin el código de la unidad.
- La pieza `arit-interes` mide sus rótulos (nada encima de nada en todas las figuras de la unidad).

## Reglas que faltan en el contrato o el validador
| Regla | ¿Automática? |
| --- | --- |
| En «Ahora tú», la correcta es a veces la mayor o la menor de las opciones (no siempre en medio). | Sí: por tipo, con 200 semillas. |
| En los ejemplos de nivel 3, ninguna alternativa incorrecta a menos del 2 % de la correcta (hoy solo se mide en «Ahora tú»). | Sí. |
| «S/», «%» y la unidad no se separan de su número al final de un renglón. | Sí: espacio duro o medir en `ecuaciones-ancho`. |
| Un depósito o ahorro con tasa creíble (hasta 10 % anual en el Perú); lo demás, deudas. | A medias: palabras clave. |

## Pruebas que hay que invertir al poner `calidad: 2`
Ninguna: ninguna prueba exige que la unidad no tenga la marca.

## Correcciones (10 dic)
Todo lo de arriba quedó corregido, cada cosa con su prueba (salvo B1 y B3, que se miraron en captura y con la regla de
parecidos):
- Prueba propia (`interes-y-descuento.test.js`): tasas creíbles en las ideas 2 y 3; la correcta no siempre en medio;
  cada distractor de «Ahora tú» rehecho desde el texto; ningún distractor de nivel 3 a menos del 2 %; la Predice 5 con
  25 % y 4 años. 29 pruebas en verde.
- Práctica: `plantillas/interes-descuento/generador.test.js` (casos, tipos por idea, recálculo desde el texto,
  distractores, forma por tipo, Datos, igualdades, respaldo, tasas creíbles): 11 pruebas en verde.
- Pieza: la línea del tiempo pone los rótulos en dos filas cuando uno quedaría lejos de su punto (lector), y vuelve a
  una fila si una guía cruzara un rótulo; la prueba de rótulos de la pieza sigue en verde.
Pendiente (para Gerson): los factores 1,1 y 1,06 van en turquesa, el color de la tasa, porque la unidad pinta «la tasa
y su factor» (el lector lo marcó); y si la frase de la SBS se puede afirmar firme.
