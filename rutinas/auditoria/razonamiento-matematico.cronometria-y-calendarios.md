# Auditoría de contenido: «Relojes y calendarios» (razonamiento-matematico.cronometria-y-calendarios)

3 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10 y `docs/metodo/unidad/lecciones-e10-e11.md`
(revisadas idea por idea). Lo que vea el lector en frío va en `rutinas/frio/razonamiento-matematico.cronometria-y-calendarios.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/cronometria-y-calendarios.js` (sin `calidad: 2`, sin commit): 6
  ideas con sus momentos, los 90 ejemplos, «En el mundo», «Así se resuelve» y «Ahora tú» (200 semillas por idea), el
  glosario y la tabla de letras. Sin laboratorio propio (decisión 2 de la propuesta).
- La pieza `nucleo/kit/piezas/rm-cronos.js` (en las capturas).
- La práctica `plantillas/rm-cronos-ideas/`: 18 tipos, `casos.json` y `papel.json`.
- El avance (`prediccionCC`, `estudiadaCC`), la ficha del catálogo y «rehacer» en `rm-relojes` y `relojes-calendarios`.
- La coherencia con Trigonometría y Física, donde también aparecen las agujas.

**Cuentas, por otro camino** (scripts propios en `scratchpad/e14/rm-cierre/`, sin el código de la unidad ni `_datos`):
- `cuentas.py`: las 2 400 preguntas de «Ahora tú» y «Así se resuelve» (200 semillas por idea), leídas del enunciado
  con expresiones regulares y resueltas con fracciones exactas: la hora por P = kF, partes y exceso; el ángulo menor y
  mayor (también «dentro de» un rato); la hora por un ángulo buscando **todas** las soluciones de la hora (también las
  que llegan «por el otro lado»), con primera o segunda vez; adelantos (marca, real, cuándo vuelve a marcar bien); días
  de la semana con `datetime`; años con `datetime`, comprobando además que el día de partida es verdad y que el verbo
  («cayó» o «cae») va según la fecha de hoy, 3 dic 2026. 0 diferencias, 0 verbos mal, 0 casos con otra solución
  escondida, 0 opciones repetidas.
- `cuentas-plantilla.py`: 3 600 problemas de la práctica (200 por tipo), igual. 0 respuestas distintas; **72** textos de
  alternativa que no dan su valor (alta 2).
- Los 90 ejemplos, a mano y con `datetime`, y cada distractor de nivel 3 rehecho desde el error que nombra su
  explicación. Fallan: ejemplo 6 de la idea 3 (alta 1) y cuatro distractores (media 1).
- Predice: 7:00 a 13:00 con P = 2F → 11:00 (16:00, 4:00, 9:00); 8:20 → 250° − 120° = 130° (120°, 140°, 230°); tras las
  12:00, 30 ÷ 5,5 = 5 5/11 min → 1:05 5/11; 2 min/h → 48 min/día → 720 ÷ 48 = 15 días (30 días, 30 horas); lunes + 100
  = lunes + 2 = miércoles (martes, lunes, sábado); 10 ene 2027 domingo → 10 ene 2028 lunes (`datetime`; el 29 feb 2028
  queda después). Bien.
- Misiones: 18:00 (única en 0–24); 75° solo a las 3:30 en la grilla; menos de 3° solo a las 3:16 (2°); 12 min a las 6 h;
  el último domingo de setiembre de 2025 es el 28 (`datetime`); el 28 de julio vuelve a caer lunes en 2031 (2025 lunes,
  2026 martes, 2027 miércoles, 2028 viernes, 2029 sábado, 2030 domingo, 2031 lunes). Bien.
- «En el mundo»: enero a junio 181 días; mitad 182,5 → 2 jul 12:00; triple 273,75 → 1 oct 18:00; 10:10 → 305° − 60° =
  245°, menor 115° (120°, 125°, 245°); Júpiter y Saturno 1/(1/11,86 − 1/29,46) ≈ 19,9 años; GPS 38 × 7 = 266 µs (38;
  5,4; 912); tercer domingo de junio del 15 al 21; 29 de febrero de 2001 a 2100: 24 (25, 26). Bien, salvo un
  distractor (media 1).
- Papel de la práctica (8 problemas, regenerado tras corregir): 127,5°; 4 h 21 9/11 min; 13:36; lunes; lunes (2199 →
  2200, 2200 no es bisiesto); 12:00; 200°; 7 h 5 5/11 min. Bien.
- Validador con `calidad: 2` simulada, 200 semillas: sin hallazgos antes y después de corregir (ya trae `texto-crudo` y
  `distractor-valor`; no vieron nada de lo de abajo).

**Lo pedido en especial.**
1. Fechas y días: todos rehechos con `datetime` (ejemplos, predicciones, juegos, «En el mundo», 2 400 + 3 600 generados).
   Ninguna fecha mal. Verbo: «cayó» para lo anterior al 3 dic 2026 y «cae»/«caerá» para lo posterior, bien en todo lo
   generado y en los ejemplos; la tarjeta 1 de Lee de la idea 5 decía «el 1 [de setiembre de 2025] cae lunes» (baja 3).
2. Ángulos y adelantos: el horario avanza 0,5° por minuto en Lee, Mira, regla, Datos y en los 4 000 casos. «Vuelve a
   marcar bien» = 12 h de desfase: lo decían Mira, la regla y los Datos, y el distractor «30 días» explica las 24 h; pero
   la Predice hablaba de «el reloj de una oficina», sin decir que es de agujas (con uno digital, la respuesta serían las
   24 h) y la regla no decía por qué bastan 12 (media 4). «Medianoche» sin aclarar en «En el mundo» de la idea 1 («el 1
   de julio a medianoche», que el glosario permite leer como las 0:00 o las 24:00) (baja 2). «Las 12:00» de la Predice
   de la idea 3 da igual mediodía o medianoche: no cambia nada.
3. Bisiestos: regla del 100 y del 400 en Lee, regla, Datos y glosario. R-E24: el criterio es «el 29 de febrero cae entre
   las dos fechas» y «pasan» cuenta días sin el de partida (ejemplo 14: del 1 de enero al 31 de diciembre pasan 364).
   Ninguna fecha de partida o llegada es un 29 de febrero, así que «entre» nunca es dudoso. Bien.
4. Trigonometría: la unidad no dice cuántas veces se juntan las agujas en un día (confirmado: ni «veces al día» ni 22 ni
   11 en ningún texto, también en lo generado). Ojo para Gerson: «En el mundo» de `trigonometria.ecuaciones-trigonometricas`
   dice «tras las 12:00, se juntan hacia la 1:05», que es la respuesta de la Predice de la idea 3 de esta unidad; y
   `fisica.movimiento-circular` tiene un ejemplo con los 65 5/11 min (aquí el ejemplo 10 de la idea 3). Los datos
   coinciden; no lo toco (no son mis archivos).

## Hallazgos

### Alta
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 13 (aprende algo falso) | idea 3, ejemplo 6 «Noventa grados después de las 10» y la regla | «Entre las 10 y las 11, 90° por primera vez → 10 h 38 2/11 min». A las 10:00 el ángulo menor es 60° (por el otro lado) y crece: llega a 90° a las 10 h 5 5/11 min. 10:38 2/11 es la segunda vez. La regla (θ detrás o delante, 2(30H ± θ)/11) no cubre ese caso y no avisa. La prueba propia no lo vio porque su lector de enunciados pedía «un ángulo de» y saltaba el ejemplo. Los generadores no lo tienen (piden dos soluciones y la de «delante» se pasa de 60 min). | El ejemplo pasa a las 5 (5 h 10 10/11 min); la regla avisa: «Si la ventaja pasa de 180°, mira también el otro lado: θ puede llegar antes». |
| 2 | 15 | práctica, tipo `angulo` (72 de 200) | El distractor del horario quieto vale (30H ∓ θ)/6, en tercios de minuto, y se escribía en onceavos: 21,67 min salía «21 7/11 min». | `horaAng` admite denominador 3. |

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 15 | ejemplos escritos a mano y «En el mundo» | Distractores cuyo valor no sale del error que explican: idea 1 ej. 12, «13:30 parte las 12 horas en 3 partes» (da 14:00); idea 2 ej. 13, «20° es la mitad de lo que avanzó el horario» (avanzó 10°); idea 4 ej. 15, «16 de mayo espera 24 horas (96 días)» (el 1 de marzo + 96 días es el 5 de junio); idea 6 ej. 12, «sábado cuenta tres 29 de febrero» (da viernes, igual que la otra opción); idea 5, «En el mundo», «Entre el 21 y el 27: sumaste tres semanas al primer domingo» (da del 22 al 28). | 14:00; 60° (horario a 1° por minuto: 80° − 20°); 5 de junio; miércoles (solo los dos 29 de febrero); del 22 al 28. |
| 2 | 6 (concordancia en lo generado) | «Ahora tú» y «Así se resuelve» de las ideas 1, 3 y 5 | «son de el turno de la panadería», «faltan 1 hora», «pasaron 1 hora», «lo que falta son 1», «sobran 1 día, y esos sí se cuentan», «Bien los 1 día que sobran», «se pide la que cae entre las 1 y las 2». | Verbos y artículos que concuerdan con el número (`pasaron`, `faltan`, `lasH`, `ctx.de`). |
| 3 | 6 (números creíbles) | «Ahora tú» de la idea 1 | «La jornada escolar va de las 9:00 a las 21:00» (jornadas de 6 a 12 h). | El contexto pasa a «la atención del mercado». |
| 4 | 4, punto 2 pedido | idea 4, Predice y regla | «El reloj de una oficina» sin decir que es de agujas; la regla no decía por qué bastan 12 h y no 24. | «El reloj de agujas de una oficina»; la regla: «una vuelta de la esfera, que no distingue las 8 de la mañana de las 8 de la noche». |
| 5 | 4 (doble sentido) y 3 | «esfera» en Lee, Predice, Mira, regla y Datos de las ideas 2 y 4 | «Esfera» es también la pelota de Geometría; nadie la definía. | Lee 2 dice qué es; término nuevo en el glosario. |
| 6 | 3 (fórmula sin presentar) | idea 2 y 3, regla | La 2 saltaba de «6M» y «30H + M ÷ 2» a |30H − 5,5M| sin decir de dónde sale el 5,5; la 3 mostraba 2(30H ± θ)/11 cuando Mira y el texto dicen «entre 5,5». | Regla 2: la diferencia de posiciones y «6° − 0,5° = 5,5°», con las dos formas en la ecuación; regla 3: M = (30H ± θ) ÷ 5,5. |
| 7 | 1 (una igualdad por renglón; nada de fórmulas en la prosa) | reglas de las ideas 1, 2, 3, 4, 5 y 6; Lee 3 de la idea 5 | Ecuaciones de la regla con dos o tres relaciones separadas por coma o flecha (ideas 1, 4 y 6); «A = g × t», «D = 7q + r», «30H − θ», «6M grados» dentro del texto; «17 = 7 × 2 + 3» en Lee. | Separador «   ·   » (cada relación en su renglón en la regla grande) y la prosa en palabras. |
| 8 | 7 (lo que se ve) | idea 3, ejemplos 2 y 3 | La cuenta decía «0 h 32 8/11 min» y la respuesta «12 h 32 8/11 min». | La cuenta escribe 12. |
| 9 | papel, texto crudo | práctica, tipo `opuestas` (p8 del papel) | «5,5M = 210 − 180 = 29.999999999999996». | El número va formateado. |
| 10 | 15 | práctica, `jornada` | Distractor «una hora antes del cierre; no cumple la relación»: no sale de ningún error. | «Leíste "el doble" como "2 horas más"» (P − F = k). |

### Baja
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 2 | tabla de letras | «H: la hora (de 1 a 12)» y el «Vale si» de la regla 2 dice que las 12 valen 0. | La tabla dice que en las cuentas las 12 valen 0. |
| 2 | punto 2 pedido | «En el mundo» de la idea 1 | «El 1 de julio a medianoche pasaron 181 días». | «Al empezar el 1 de julio, a las 0:00». También «septiembre» → «setiembre», como en el resto de la unidad. |
| 3 | punto 1 pedido | idea 5, Lee 1 | «En la hoja de setiembre de 2025, el 1 cae lunes». | «cayó». |
| 4 | 10 | pieza, reloj | Con el minutero en las 12, la aguja tapa el «12» de la esfera (Predice de la idea 4, Lee de la 3). Es lo que pasa en un reloj de verdad. | Queda; anotado. |
| 5 | 13 | idea 4, ejemplos de nivel 3 | La letra A de la alternativa convive con A, el adelanto. Las incorrectas se nombran por su valor, así que no confunde. | Queda; anotado. |

## Lo que está bien y hay que copiar al molde
- La prueba propia lee el enunciado y busca la respuesta minuto a minuto o con `Date`, en 400 + 200 semillas, y
  compara el día de partida con el calendario. Le faltaba leer todas las formas de los ejemplos (alta 1): ahora hay una
  prueba que no salta ninguno.
- El verbo según la fecha de hoy (`cae`), probado en los 6 000 casos.
- Casos ya usados (`_caso`) que «Ahora tú» y «Así se resuelve» no repiten.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `concordancia-uno` | Ningún «faltan 1», «pasaron 1», «sobran 1», «son 1», «los 1 día», «de el», «las 1». `texto-crudo` solo mira el sustantivo («1 horas»), no el verbo ni el artículo. | Sí, con expresiones regulares sobre lo que ya recorre `texto-crudo`. |
| `fraccion-valor` | El texto de una alternativa con fracción («21 7/11») vale lo mismo que su `valor`. | Sí, en la práctica (prueba propia, como aquí). |
| `prueba-salta-ejemplos` | Una prueba propia que resuelve ejemplos «cuando el enunciado es de la práctica» dice cuántos saltó y por qué; si salta uno de nivel 2 o 3, falla. | Sí, en la plantilla de pruebas de unidad. |
| `dos-relaciones` | Una ecuación de la regla con dos «=» separados por coma o flecha va con el separador «   ·   ». | Sí: contar «=» entre separadores. |

## Correcciones (3 dic)
- **Alta 1**: el ejemplo 6 de la idea 3 pasa a «Noventa grados después de las 5» (5 h 10 10/11 min, rehecho: a las 5:00
  el ángulo es 150° y baja; gana 60° a 5,5° por minuto). La regla avisa del otro lado («Si la ventaja pasa de 180°,
  mira también el otro lado: θ puede llegar antes»). La prueba nueva busca la hora de **todos** los ejemplos de la idea
  en pasos de 1/11 de minuto (antes saltaba los que decían «forman 90°» sin «un ángulo de»); falla con la versión
  anterior.
- **Alta 2**: `horaAng` admite tercios; prueba nueva en `generador.test.js` (el texto de cada alternativa vale su
  `valor`; falla con la versión anterior: «4 h 3 4/11 min» por 3,33).
- **Media 1**: los cinco distractores, con prueba que rehace cada valor desde su error.
- **Media 2 y 3**: helpers `pasaron`/`faltan`, `ctx.de`, `lasH` y «sobra 1 día»; «la atención del mercado» por «la
  jornada escolar». Prueba: 120 semillas por idea sin «faltan 1», «de el», «las 1»… (fallaba con «lo que falta son 1»).
- **Media 4 y 5**: «reloj de agujas» en la Predice, la regla dice por qué bastan 12 h, Lee 2 y el glosario definen
  «esfera». Prueba.
- **Media 6 y 7**: reglas de las seis ideas sin fórmulas en la prosa y con una relación por renglón («   ·   »); Lee 3
  de la idea 5 sin la igualdad. `ecuaciones-ancho` a 390 px: 49 pantallas, todo cabe.
- **Media 8**: las 12 en la cuenta (prueba).
- **Media 9 y 10**: papel sin decimales de la máquina y distractor de `jornada` con su error; `papel.json` regenerado y
  sus 8 respuestas rehechas a mano.
- **Bajas 1 a 3**: corregidas. **Bajas 4 y 5**: quedan, anotadas.
- Después: validador con `calidad: 2` simulada (200 semillas) sin hallazgos; `cuentas.py` 2 400/2 400 y
  `cuentas-plantilla.py` 3 600/3 600 con 0 textos de alternativa mal; pruebas de la unidad (15), la pieza y la práctica
  (8) en verde; `npm run catalogo` arma. Lo del lector, en `rutinas/frio/…`, «Correcciones de la ronda 1».
- Para Gerson: J, A y q siguen en tinta (no hay color seguro libre sin verde); la Predice de la idea 3 la responde de
  antemano «En el mundo» de `trigonometria.ecuaciones-trigonometricas` («se juntan hacia la 1:05») para quien llegue
  desde Trigonometría.
