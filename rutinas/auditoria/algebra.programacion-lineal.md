# Auditoría de contenido: «Inecuaciones con dos variables y programación lineal» (algebra.programacion-lineal)

10 dic 2026, tercer tramo de la Etapa 15. La hizo un agente que no escribió la unidad (cierre delegado,
`docs/metodo/unidad/cierre-delegado.md`). Antes terminó lo que el constructor dejó a medias: los ítems `pln-01` y
`pln-02` de la prueba del curso, las capturas de las ideas 2 a 5, `ecuaciones-ancho`, la prueba de las cuentas de los 75
ejemplos, las fugas de forma y los «En el mundo». Se revisó idea por idea contra `docs/metodo/unidad/lecciones-e10-e11.md`.
- Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`.
- Decisiones: `docs/etapa15/propuesta-algebra.md` (§10, decisiones 1 a 12; la 10 a 12 son de esta auditoría).
- Lector en frío: `rutinas/frio/algebra.programacion-lineal.md` (con sus «Correcciones de la ronda 1»).

**Qué se revisó.**
- **La teoría** (`contenido/teoria/algebra/programacion-lineal.js`): 5 ideas, 75 ejemplos, glosario, 4 mesas de laboratorio.
- **La pieza** `nucleo/kit/piezas/alg-region.js` (dibujo de prueba) y su prueba.
- **La práctica:** `plantillas/programacion-lineal-practica/` (20 tipos, 4 por idea; 20 casos; papel de 8).
- **Lo compartido:** `pln-01` y `pln-02` de `catalogo/pruebas/algebra.json` (reserva) y su bloque de `verificar.js`; el
  bloque `PLN` de `nucleo/avance.js` (su prueba, en verde; no hizo falta tocarlo: las Predice conservan sus `id`).
- **La app a 390 px** con `--entera --lector`, servidor propio en el puerto 4701: 40 momentos y 75 ejemplos. En la primera
  tanda, la Predice de la idea 2 salió como «Abriendo la teoría...» (el lector no la pudo ver); se volvió a sacar todo con
  más espera (copia de la herramienta en el scratchpad, 45 s): 115 capturas, ninguna de error, ninguna repetida (md5).
- **Validador con `calidad: 2` simulada:** 0 problemas (prueba propia, 60 semillas), antes y después de las correcciones.
- **`ecuaciones-ancho`** con todos los momentos (`mira, regla, resuelve, ejemplos, lee, juega, predice, ahora-tu`):
  76 pantallas, 388 renglones, ninguna ecuación cortada, salida del ancho ni partida en mal sitio (después de las
  correcciones; la regla 2 ganó un renglón «x ≥ 0, y ≥ 0» y la 4 uno «(0; 0): 0», y siguen cabiendo).
- **`papel-reglas`** con la marca simulada sobre las tres plantillas de la ficha: 0 fallas.

## Hechos de «En el mundo» (fuente primaria)

| Idea | Hecho | Verificación | Quedó |
| --- | --- | --- | --- |
| 1 | EsSalud: la mochila no debe pasar del 10 % del peso del escolar | Notas de prensa de essalud.gob.pe («Mochila escolar no debe superar el 10 % del peso del alumno», ?p=38412 y ?p=63305). Alguna nota da «10 % o 15 %» | Verificado; fuente con el título de la nota |
| 2 | Octógonos: sólidos con azúcar ≥ 10 g, sodio ≥ 400 mg o grasas saturadas ≥ 4 g por 100 g (D. S. 012-2018-SA, segunda columna, desde el 17 set 2021) | Nota de Indecopi (art. 4 del Manual, segunda columna; adhesivos hasta el 17 mar 2022) y tabla de la notificación a la OMC (800 → 400 mg de sodio) | Verificado |
| 3 | Tres puntos por victoria desde el Mundial de 1994 | Museo de la FIFA («USA 94: A World Cup of firsts»). El 1995 como año de adopción general sale de resúmenes | Fuente reescrita: «la FIFA adoptó el sistema en 1995», sin «en todas sus competiciones» |
| 4 | Stigler (1945), 77 alimentos, 9 nutrientes, 39,93 USD/año; Laderman (1947) con el símplex: 9 personas, unos 120 días-persona, 39,69 USD | Dantzig, «The Diet Problem», Interfaces 20(4), 1990 (fuente ya citada; cifras conocidas y coherentes) | Sin cambio |
| 5 | Alimento balanceado (truchas del Titicaca) formulado al costo mínimo con programación lineal | Práctica corriente de la industria (manuales de formulación de la FAO); no hay fuente peruana que lo diga para Puno | Con cautela: «suele calcularse» |

## Cuentas rehechas aparte

- **Los 75 ejemplos, a mano** (vértices cruzando rectas, Z en cada uno, enteros por conteo): los 25 de nivel 3 y los 50
  de nivel 1 y 2. Todas las respuestas coinciden. Las de nivel 3, con su letra: B, D, A, E, C · C, A, E, B, D · D, B, E,
  A, C · A, C, E, D, B · E, C, B, A, D (cinco de cada letra).
- **Prueba nueva** «las cuentas escritas en los 75 ejemplos son verdaderas» (`programacion-lineal.test.js`): cada
  igualdad y cada «a ≤ b: verdadero/falso» de las ecuaciones de las soluciones se rehace con aritmética propia (más de
  100 cuentas), y en los de nivel 3 la alternativa de la letra marcada vale lo que dice la respuesta. El comentario del
  código que citaba un script del scratchpad (que ya no existe) ahora apunta a esta prueba.
- **Predice:** las cinco, con sus distractores (la prueba propia ya las rehacía; se agregó la idea 4 con el texto nuevo):
  x − y ≥ 2 en (6; 1) y (1; 6); vértices del carrito (0; 0), (8; 0), (8; 2), (6; 4), (0; 7), con (8; 3) fuera;
  Z = 3x + 4y vale 24 en los tres puntos y 36 en (12; 0) y (0; 9); 5x + 2y: 40, 44, 38, 14 y 0; con x + y ≥ 6,
  mínimo 18 en (6; 0) y sin máximo.
- **Misiones y juegos:** las cinco se logran y no están logradas al empezar (prueba propia); empate de la idea 5 solo
  con p = 2 y p = 4.
- **«Ahora tú» y «Así se resuelve»:** 400 semillas por idea en la prueba propia, con vértices por cruce de rectas y
  enteros por fuerza bruta. Se revisó que el camino no usa el código de la unidad. Se leyeron a mano 3 casos de la idea 5
  (sin tope, vacía, enteros: el máximo entero 23 en (2; 5) y el tope 71/3, comprobados).
- **Práctica:** 600 problemas y 400 semillas por idea en `generador.test.js` (camino propio); se leyó un problema de
  cada uno de los 20 tipos y se rehízo el de «taller» (220 en (6; 2)) y el de «enteros».
- **Ítems:** `pln-01` A (s = 11, m = 7, n = 2) y B (s = 13, m = 6, n = 2): 4 vértices, 8 cruces en total, 5 y 3 los
  errores. `pln-02` A (5x + 3y, y ≥ 2, x + y ≥ 8): mínimo 24 en (0; 8), 36 en (6; 2), 6 en (0; 2), 0 en el origen;
  B (5x + 2y, y ≥ 3, x + y ≥ 7): 14, 26, 6 y 0. El verificador de `verificar.js` da lo mismo.

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 13 · prueba del curso | `catalogo/pruebas/algebra.json`, `pln-01`/`pln-02` | `pln-01A` traía «5» en el enunciado (y ≤ 5) y era la respuesta; `pln-01B`, «4» en x ≤ 4; A era pentágono y B rectángulo (no paralelas); `pln-02A` era el ejemplo 8 de la idea 5 | Rehechos (decisión 10 de la propuesta) |
| A2 | 13 · Predice sin regalo | Idea 3, Predice, Datos | «El plan (12; 0) deja 36 soles» dice dónde corta la recta de 36: es la respuesta (lo marcó el lector) | Cambiado por «Un plan (x; y) es x litros de emoliente e y litros de quinua» |

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 10 · rótulos | Ideas 2, 3, 4 y 5: Predice, Mira, regla y juego | Medido con script sobre las 60 figuras: «(8; 2)», «(6; 4)», «(8; 0)» cruzados por rectas; «Z = 40» por la recta de 44; «Z = 18» sobre el eje y; números del juego 5 sobre la recta de nivel; Z = 36 tapa la flecha del eje x (ideas 3 y 5) | Posiciones nuevas, recta de 36 cortada en y = 0,4; prueba nueva que lo mide |
| M2 | 1 · coherencia | Idea 2, Juega, lectura | «Hornilla: 8 ≤ 14» con una consigna de 140 minutos (lo marcó el lector) | La lectura dice «80 min ≤ 140 min»; el «Revisemos» de la Predice, «120 minutos» |
| M3 | 10 · fuga de forma | Idea 4, Predice | La correcta, «En (8; 2)», era la más corta y la única sin razón | «En (8; 2), en el borde de la derecha» (ni la más larga ni la más corta) |
| M4 | 2 · la regla | Idea 4, regla y Mira | La tabla no traía (0; 0) = 0 y el mínimo parecía 14; «Z = 44» salía dos veces (recta y punto) | Fila «(0; 0): 0» en la regla y en Mira; la recta no lleva rótulo cuando los vértices muestran su Z |
| M5 | 2 · la regla | Idea 2, regla | El «Vale si» pide contar x ≥ 0 e y ≥ 0 y la ecuación no los traía | Renglón «x ≥ 0, y ≥ 0» |
| M6 | 13 · pasos | Ejemplos «La cantidad óptima», «Máximo y mínimo sin tope», «El origen sobre la recta» | «2x = 18 − 8», «2y = 6 − 4» sin decir que se restan ecuaciones; «2·3 = 6» sin decir que y = 0 queda a la izquierda | El paso lo dice en palabras; la cuenta queda «0 ≤ 2·3» |
| M7 | 2 · comprobación | Comentario de los ejemplos | Citaba `cuentas-ejemplos.js` en un scratchpad que no existe | Prueba nueva de las cuentas y comentario corregido |

### Menor

| # | Dónde | Evidencia | Quedó |
| --- | --- | --- | --- |
| B1 | Idea 2, «Ahora tú», voz | «Un cruce solo es vértice si cumple todo» con preguntas de puntos | «Cada punto o cruce, contra todas las restricciones» |
| B2 | Idea 5, Juega, deslizador | «3 S/»: la app escribe la unidad detrás del número | Sin unidad; la etiqueta dice «p: soles por litro de emoliente». Para la app: un `prefijo` en los controles (no se tocó `app/`) |
| B3 | Ejemplo «Costo mínimo» (nivel 2) | Sin región, donde más ayuda (lector) | Con su región; los de nivel 3 quedan sin dibujo (decisión 11) |
| B4 | Idea 1, Predice | Opciones en 2 × 2 sin la cuarta esquina: la correcta es la única que comparte rasgo con las otras dos (convergencia) | Queda: cada opción sale de un error real; anotado |
| B5 | Idea 2, regla | «(0; 7)» roza el comienzo de x + 2y = 14 (sin taparse; con halo) | Queda; la prueba lo tolera a menos de 16 px de su punto |
| B6 | Idea 2, Juega | Con el plan en los extremos (12; 3) o (2; 10), el punto pasa sobre «hornilla» o «litros» | Queda (punto móvil) |
| B7 | Ejemplo 3 de la idea 4 | Repite el resultado de la misión del juego (34 en (6; 4)) | Queda: es el ejemplo de entrada, en la pestaña de ejemplos |
| B8 | «En el mundo» 3 y 5 | Fuente de más («en todas sus competiciones») y afirmación sin fuente local | Reescritos con cautela |

### Lo que se midió y está bien

- Fugas de forma (script, letras y palabras) en las 5 Predice y los 25 ejemplos de examen: 1 de 30 (M3, corregida). En
  los de examen la letra correcta está repartida, 5 por letra.
- Ninguna figura de ejemplo deja leer la respuesta (al agregar dibujos se comprobó: los de nivel 3 la regalaban y se
  quitaron).
- Colores: x naranja, y turquesa, Z violeta en todo; sin verde ni carmín (prueba propia).

## Lo que está bien y hay que copiar al molde

- Un solo hilo (el carrito) en las cinco ideas: la región de la idea 2 vuelve en la 3, la 4 y la 5, y el alumno ya la conoce.
- La prueba propia rehace «Ahora tú» y «Así se resuelve» por otro camino en 400 semillas, con un comparador por tipo.
- La prueba de las cuentas escritas en las ecuaciones (nueva): sirve igual para cualquier unidad con cuentas en `ecuacion`.

## Reglas que faltan en el validador

| Regla | Automática | Cómo |
| --- | --- | --- |
| Rótulo sobre trazo en piezas de plano | Sí | Con la `geometria` de la pieza: caja del rótulo contra cada recta visible y los ejes, por paso de Mira (la prueba nueva de esta unidad) |
| Recta que termina en la punta de la flecha de un eje | Sí | Extremo de la recta igual a (xmax; ymin) o (xmin; ymax) |
| Datos de la Predice que dan un caso del valor que se pregunta | En parte | Buscar en Datos el número que nombra la pregunta («= 36») |
| Cuentas escritas en `ecuacion` | Sí | Rehacer las igualdades y comparaciones numéricas (prueba nueva) |
| Ítem de prueba igual a un ejemplo de la teoría | Sí | Hoy `pruebas.test.js` compara con el generador y las Predice, no con los ejemplos |

## Correcciones (10 dic)

Todo lo Alta y lo Media quedó corregido, y lo Menor barato (B1, B2, B3, B8), cada cosa con su prueba en
`contenido/teoria/algebra/programacion-lineal.test.js` (13 pruebas, en verde). Corridas contra la versión del commit
`ae1aefb`, fallan tres: las Predice (M3), las figuras fijas (M1) y la de lo que señaló el lector (A2, M2, M4, M5, B2).
- A1: `pln-01` y `pln-02` rehechos; `catalogo/pruebas/pruebas.test.js` de álgebra en verde.
- A2, M2 a M5, M6, B1 a B3: como dice la tabla.
- M1: posiciones de rótulos elegidas con un script que prueba las ocho posiciones contra las rectas de cada figura (y, en
  el juego de la idea 5, contra la recta de nivel para p de 1 a 6).
- M7: prueba «las cuentas escritas en los 75 ejemplos son verdaderas».
- Pendiente: B4 a B7 (menores, anotados); B2 en la app.
