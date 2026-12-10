# Auditoría de contenido: «Frecuencia de sucesos» (razonamiento-matematico.frecuencia-de-sucesos)

10 dic 2026. Auditor externo de la Etapa 15 (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió
la unidad: el constructor se cortó a medias por límite de créditos y este mismo agente terminó lo que faltaba
(`docs/etapa15/decisiones.md`, sección de RM). Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10.
Reglas automáticas: `docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa15/propuesta-razonamiento-matematico.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/frecuencia-de-sucesos.js` (sin `calidad: 2`): 4 ideas con sus
  momentos (Lee, Juega, Predice, Mira, La regla, En el mundo, Así se resuelve, Ahora tú), 60 ejemplos, glosario de 12
  términos.
- La práctica: `plantillas/rm-sucesos-ideas` (generador, 8 casos, papel de 8), el papel de `plantillas/traslados-sucesos`
  (escena con `rehacer`) y el de `plantillas/rm-ciclos` en lo que toca a esta unidad.
- Los ítems `fs-01` y `fs-02` de `catalogo/pruebas/razonamiento-matematico.json` (reserva) y su verificador.
- Capturas a 390 px de los momentos de las 4 ideas y de los 60 ejemplos (`--entera --lector`).

**Cuentas rehechas aparte** (script propio en el scratchpad, sin el código de la unidad: toques y tomas simulados uno por
uno, múltiplos comunes probando cada número, el ciclo recorrido etapa por etapa):
- Los 60 ejemplos, uno por uno (los 20 de nivel 3 con sus alternativas): 60/60 bien.
- Las 4 predicciones con el valor de cada distractor; las 4 misiones; las 4 preguntas de «En el mundo»: todo bien.
- 200 semillas de «Ahora tú» y 200 de «Así se resuelve» por idea (1600 casos): la correcta coincide y es única; ningún
  distractor coincide con la respuesta; ningún texto con NaN, undefined ni [object Object]. (4 semillas de la idea 2 con
  «durante 12 horas» no las lee mi lector; resueltas a mano: bien.)
- El papel de `rm-sucesos-ideas` (8) y los p1 a p7 de `traslados-sucesos`: bien. Los casos de `rm-sucesos-ideas`: 8/8.
- Los ítems `fs-01` y `fs-02`, formas A y B, con cada distractor.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso, o la unidad no se puede integrar)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | Prueba del curso | `catalogo/pruebas/razonamiento-matematico.json`, `fs-01` y `fs-02` | `pruebas.test.js` fallaba: los seis códigos de error de los dos ítems no estaban en el diccionario, y `fs-01A`, `fs-01B` y `fs-02B` repetían problemas del generador (campanadas de 5 toques, herrero, buses a Ayaviri y Lampa). La prueba mediría memoria de la práctica. | Ítems reescritos con objetos que la práctica no usa (bombo de la banda, silbato del tren; máquinas de un taller, juegos de un parque) y las seis entradas del diccionario. |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 15 (no repetir) | idea 3, «Así se resuelve» y «Ahora tú» | En la app, «Así se resuelve» abre con la semilla 0 (MCM de 9 y 15, letreros) y el primer «Ahora tú» (semilla 500) pide otra vez el MCM de 9 y 15 (combis). 9 de 200 semillas repetían números. | Cada uno toma los ritmos de una mitad distinta de la lista (`mitad(PARES3)`, `mitad(TRIOS3)`); 0 coincidencias en 600 semillas. |
| M2 | 15 (no repetir) | `rm-sucesos-ideas/papel.json` p1 contra el ejemplo 6 de la idea 2 | El papel (semillas fijas) pide 2 pastillas cada 12 h durante 2 días, el mismo caso que el ejemplo resuelto 6 (respuesta 10). | El ejemplo 6 pasa a 4 días (18 pastillas); el papel no se edita a mano. |
| M3 | 13 (datos) | Datos de «ciclo» (unidad y generador) con la fuente de la plaza | Los Datos dicen «las etapas van … sin pausas» y una de las etapas se llama «pausa» (papel p3 y p7, «Ahora tú» de la idea 4). | «… en el mismo orden, una detrás de otra, y al terminar la última vuelve la primera». Papel regenerado. |
| M4 | 5b (colores) | figuras de semáforo (idea 4, ej. 1, 4, 8, 12, 15 y «Ahora tú») | La etapa «verde» se pinta con el naranja de los datos y «rojo» en gris, por el color de su papel. Un alumno puede dudar al ver la luz verde en naranja. La leyenda lo aclara. | Las etapas de un ciclo van en tinta, de clara a oscura (no son variables); ver Correcciones. |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | Predice 3, `siFuera` de 16 | «el altavoz del sorteo»: el nombre solo está en el rótulo del dibujo, no en la pregunta. | «el altavoz que suena cada 8 minutos». |
| B2 | Idea 2, ejemplo 15 | «Beto tiene las mismas pastillas» se lee como el mismo medicamento. | «la misma cantidad de pastillas». |
| B3 | Fugas de forma (medidas con script, letras y palabras) | Predice 4: la correcta es la más corta por una letra (31 contra 32 y 33). Idea 4 «Ahora tú»: las tres etapas son siempre las mismas tres palabras («La luz roja» es la más corta cuando toca), así que la forma no delata. Ejemplos de nivel 3: 2 de 20 con la correcta más corta por una letra. Predicciones y «En el mundo»: ninguna fuga en palabras. | Sin cambio: diferencias de una letra o conjuntos fijos. |
| B4 | Predice 4, Datos | «De 8:00 a 10:14 pasan 2 horas y 14 minutos» ayuda a no olvidar las horas (el error FS-E18). Es una equivalencia, no la relación que se predice. | Sin cambio. |

## Lo que se miró en las capturas

- **Predice 1** (nota de la sesión): la figura dibuja solo las 4 campanadas con «6 s» y escribe «8 campanadas: ¿cuánto
  tiempo?», sin marcas para la tanda de 8. Ya no se puede contar la respuesta en el dibujo: confirmado.
- Predice 2, 3 y 4: la tira de las tomas, las dos tiras de los altavoces (solo hasta antes de la primera coincidencia,
  con «…») y la tira del ciclo de 0 a 18 con «…»: ninguna muestra la respuesta.
- Ejemplos con figura (idea 3, ej. 12; idea 4, ej. 15): rótulos sin encimarse, las figuras no traen la respuesta.
- Una captura salió en «Cargando…» (Predice de la idea 2) y se repitió.

## Lo demás del contrato

- Orden: ninguna idea usa algo de una posterior; «múltiplo» y «MCM» entran en la idea 3 con listas; «residuo» y
  «cociente» están en el glosario.
- Notación: N, t, T, k, a, b, C y r se presentan en «Las letras» de cada idea y en el campo `letras`; un solo significado.
- Niveles: los de nivel 3 combinan dos pasos (otra tanda, otro ritmo, tres ritmos, cronómetro que arranca en otra
  etapa); la letra correcta va de A a E una vez por idea.
- «En el mundo»: vacunas a los 2, 4 y 6 meses (MINSA, NTS 196); Olimpiadas I (1896), XXXIII (2024) y XXXIV (2028), que
  se numeran por periodo de 4 años; las cuentas de 260 y 365 días, MCM 18 980 = 52 × 365; Mundiales masculinos de 1950 a
  2026 sin faltar (residuo 2) y femeninos desde 1991 (residuo 3; 2027 en Brasil es la décima edición, FIFA). Verificado.
- Papel de `traslados-sucesos`: p1 a p7 son de esta unidad (pastillas, campanadas, buses, alarmas, descansos,
  almuerzos: todos de frecuencia) y p8 a p10 de Traslados (puntos cardinales, giros, fichas). Tiene sentido. La escena
  tiene `rehacer` para esta unidad, así que la regla del papel no le pide Datos; simulada con la marca: 0 fallas.
  Nota para Traslados: p9 dice «Un soldado»; se podría cambiar por «Un guía».
- Ítems de la prueba: la respuesta no está en el enunciado, los atajos son iguales en A y B, cada distractor sale del
  verificador con su error.

## Lo que está bien y hay que copiar al molde

- La figura de la Predice que corta la tira con «…» cuando lo pedido es contar sucesos.
- Distractores con su cuenta exacta en el `siFuera` («2 × 9 = 18; falta la primera toma»).
- La prueba propia de la unidad, con resolvedores que leen el enunciado y simulan.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| El primer «Así se resuelve» (semilla 0) y los primeros «Ahora tú» que da la app (semillas 500 en adelante) no tienen los mismos números. | Sí: comparar los números de los enunciados en esas semillas. |
| El papel de semillas fijas no repite el caso de un ejemplo resuelto. | Sí: comparar números y tipo del papel con los ejemplos. |
| Los Datos no contradicen el nombre de una etapa o un objeto del enunciado. | No (lector). |

## Correcciones (10 dic)

- **A1.** `fs-01` y `fs-02` reescritos: `fs-01` A «el bombo de la banda suena 5 veces en 8 segundos… ¿cuánto dura una
  tanda de 11 golpes?» (20 s; 17,6 / 16 / 22) y B «el tren silba 4 veces en 9 segundos… 10 silbidos» (27 s; 22,5 /
  20,25 / 30); `fs-02` A «una máquina sella una caja cada 8 s y otra pega una etiqueta cada 12 s… en 144 s» (7; 6 / 2 /
  19) y B «la montaña rusa arranca cada 6 min y la rueda grande cada 10 min… en 120 min» (5; 4 / 3 / 21). Seis entradas
  nuevas en el diccionario (`FS-E01-regla-de-tres`, `RMP1-por-toque`, `RMP1-entre-toques`, `FS-E08-sin-primera`,
  `FS-E10-producto`, `FS-E14-uno-solo`). Cuentas rehechas aparte. `pruebas.test.js` de RM en verde, sin parecidos ni
  avisos de papel (`node catalogo/pruebas/parecidos.js`).
- **M1.** Además de partir los ritmos de la idea 3, una regla común a las cuatro ideas: `lado(clave, cual)` reparte cada
  caso entre «Así se resuelve» y «Ahora tú» (nunca de los dos). En 400 semillas de uno y 600 del otro, 0 casos repetidos
  en las cuatro ideas. (El lector en frío vio la repetición en la idea 2: ver `rutinas/frio/`.)
- **M2.** Ejemplo 6 de la idea 2: 2 pastillas cada 12 h durante 4 días, 18 pastillas.
- **M3.** Datos del ciclo: «las etapas van siempre en el mismo orden, una detrás de otra, y al terminar la última vuelve
  la primera» (unidad y generador); `papel.json` regenerado con `herramientas/papel-generador.js`.
- **M4.** Resuelto con lo del lector en frío: las etapas de un ciclo ya no llevan color de variable (ver `rutinas/frio/`).
- **B1, B2.** Hechas. En la Predice 3 el enunciado nombra ahora los dos altavoces («el de las ofertas», «el del
  sorteo»), como el dibujo.
- **Ecuaciones a 390 px** (`herramientas/ecuaciones-ancho.js`): 0 que no caben y 3 partidas después de «→» (Mira 4 de la
  idea 4; ejemplos 9 y 12 de la idea 2). En las 11 ecuaciones con «→» de la unidad, el espacio después de la flecha es
  ahora irrompible: si el renglón se parte, la flecha baja con el resultado. El barrido no pudo abrir «Así se resuelve»
  de la idea 2 (tiempo agotado con la máquina cargada); sus ecuaciones con «→» llevan el mismo arreglo.
- **Regla del papel** simulando `calidad: 2` (punto 18): 0 fallas en las plantillas de la ficha.

### Pendiente

- Pruebas que habría que invertir al poner `calidad: 2`: ninguna encontrada que exija que la unidad no la tenga.
