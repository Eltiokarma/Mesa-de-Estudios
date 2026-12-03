# Propuesta de ideas: «Elementos recreativos» (`razonamiento-matematico.juegos-recreativos`)

3 dic 2026 · Etapa 13 del plan de calidad, rama «Números y patrones» de razonamiento matemático (sexta unidad de la
rama, después de Cortes, pesadas y balanzas, con `calidad: 2`) · encargo con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`, lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`). Gerson delegó el
criterio: esta propuesta ya está aplicada en la unidad (v0.4.0, sin `calidad: 2`). Las dudas van al final, en
«Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (etapa-delegada, lecciones-e10-e11, reglas-validador), la propuesta de la unidad anterior de la
rama (`docs/etapa12/propuesta-razonamiento-matematico.md`), la teoría de antes de esta unidad (v0.3.0: tres ideas,
`domino`, `dados` y `cerillas`, más un laboratorio de cuatro mesas), su ficha en
`catalogo/cursos/razonamiento-matematico.json`, sus plantillas (`dados-caras`, escena; `dados-domino`,
`probabilidad-dados`, `rm-trasvases` y `rm-movimientos`, generadores), los pares rm-03 y rm-04 de la prueba del curso,
las 23 preguntas de San Marcos de la unidad en `docs/datos/admision-unmsm.csv`, las fichas RME10 a RME12 de
`docs/investigacion/razonamiento-espacial-ideas-erroneas.md` y la investigación de la etapa
(`docs/investigacion/etapa13/razonamiento-matematico.juegos-recreativos.md`).

## Qué se pregunta en San Marcos (2019-I a 2027-I)

23 filas del CSV llevan esta unidad.

| Qué piden | Cuántas | Trampa anotada | Idea |
| --- | --- | --- | --- |
| Dados apilados, en fila o en L: suma de caras tapadas o visibles, máxima o mínima | 8 | «olvidar que caras opuestas suman siete» | 3 y 4 |
| Dado que rueda por casillas o en circuito: cara de arriba (o suma de visibles) al llegar | 4 | «olvidar que caras opuestas suman siete», «contar la cara de abajo como visible» | 5 |
| Dominó: fichas que cumplen una suma, ficha escondida en una cadena, suma de fichas elegidas | 3 | «repetir fichas que en el juego son únicas», «contar fichas repetidas por orden» | 1 y 2 |
| Dados: sumas posibles de varios lanzamientos | 2 | — | (otra unidad: conteo) |
| Fichas de dos caras, latas que se derriban, saltos en tablero y caballo de ajedrez | 6 | — | fuera de esta teoría |

Las cerillas no salen en el CSV de San Marcos de este periodo, pero sí en los manuales de academia y en el sílabo; la
idea 6 se queda porque la teoría de antes ya la tenía y el conteo de cuadrados de todo tamaño sirve en Conteo de
figuras.

---

## 0. Diagnóstico de la teoría de antes contra el contrato

Tres ideas (`domino`, `dados`, `cerillas`) con Predice que no pedían lo que pregunta el examen (la pila de dados estaba
solo en el laboratorio), sin misión comprobada por el motor y con un laboratorio de cuatro mesas (una 3D) que repetía
las ideas. Faltaban los tipos más preguntados: lo que queda a la vista y el dado que rueda.

## 1. Las ideas, en orden

1. `domino` · **Una ficha por cada pareja** · la caja de dominó de Rosa, fila por fila desde cada doble · misión
   «Agranda el juego hasta que tenga 10 fichas» (n = 3) · Predice: fichas del doble seis → 28 (21, 35, 49).
2. `puntos` · **Los puntos de todo el juego** · el mismo dominó con un número marcado en todas sus mitades · misión
   «Arma el juego en el que cada número sale 6 veces» (n = 4) · Predice: puntos del doble seis → 168 (147, 21, 336).
3. `dados` · **Caras opuestas suman siete** · el dado del ludo de Leo con el cuadro «Abajo» · misión «que toque la mesa
   con el 3» (a = 4) · Predice: pila de 3 con 2 arriba, caras tapadas → 19 (21, 14, 61). Regla `O = 7×k − a`.
4. `a-la-vista` · **Lo que queda a la vista** · el dado contra la pared · misión «Deja a la vista 18 puntos» · Predice:
   fila de 3 dados, lo más que se ve → 49 (60, 54, 42). Regla `V = 21×k − tapadas`.
5. `dado-que-rueda` · **El dado que rueda** · el tablero de la feria, el dado vuelca a la derecha · misión «6 arriba»
   (r = 2) · Predice: 9 vuelcos a la derecha → 3 (4, 6, 1).
6. `cerillas` · **Cerillas y cuadrados de todo tamaño** · la cuadrícula de cerillas de Rosa · misión «30 cuadrados»
   (m = 4) · Predice: en la de 2 × 2, el mínimo de cerillas que se quitan para que no quede ningún cuadrado → 3 (2, 4, 5).

Cada idea trae 15 ejemplos (tres niveles; los de nivel 3 con alternativas A–E y «explica» que nombra cada valor
equivocado), comprobados al cargar.

## 2. Letras y colores

| Letra | Qué es | Color |
| --- | --- | --- |
| n | número más alto del dominó | naranja (dato) |
| F | fichas | violeta (pedido) |
| P | puntos del juego | violeta |
| a | cara de arriba | naranja |
| k | dados | turquesa (factor) |
| O | puntos tapados | violeta |
| V | puntos a la vista | violeta |
| r | vuelcos | turquesa |
| m | lado de la cuadrícula | naranja |
| C | cerillas | turquesa |
| Q | cuadrados | violeta |

O y V no van nunca en la misma igualdad. El violeta solo aparece en las figuras como «seguro», y solo después de
responder.

## 3. Práctica

Plantilla nueva `rm-recreativos-ideas` (18 tipos, tres por idea): domino fichas, con, suma · puntos total, veces,
falta · dados pila, tres, inv · a-la-vista fila, pared, rincon · dado-que-rueda recto, giro, mesa · cerillas cer, cua,
qui. 18 casos en `casos.json` y 8 problemas de papel (`herramientas/papel-generador.js rm-recreativos-ideas`). La tabla
de cerillas que se quitan está verificada por búsqueda exhaustiva (1×2: 1, 1×3: 2, 1×4: 2, 1×5: 3, 1×6: 3, 1×7: 4,
2×2: 3, 2×3: 4, 2×4: 5, 2×5: 6, 3×3: 6).

## 4. En el mundo

Dominós chinos (las tiradas de dos dados), tren mexicano con doble doce (1092 puntos), dados medievales con otro orden
(Eerkens y de Voogt, 2017), el cubo de Rubik de bolsillo (24 cubitos a la vista contados por caras), el robot Cubli de
la ETH de Zúrich que camina volcando y el tablero de ajedrez con 204 cuadrados. Historia: Henry Dudeney (MacTutor).

## 5. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas por tipo de examen.** Se conservan `domino`, `dados` y `cerillas` con otra Predice; entran `puntos`,
   `a-la-vista` y `dado-que-rueda`. Avance: la unidad entra en `REHECHAS_E6` con `prediccionJR` (las tres se vuelven a
   preguntar) y `estudiadaJR` (quien terminó las tres de antes conserva «Ya la estudié»).
2. **Sin laboratorio propio.** Las cuatro mesas viejas (dominó marcado, pila, cuadrícula rectangular y los dados que se
   separan en 3D) salen; cada idea aporta su juego. Descartado: rehacerlas ahora (la mesa 3D se puede recuperar como
   exploración libre si Gerson la quiere).
3. **Plantillas viejas a «rehacer».** `dados-caras` queda `rehacer: true`; `dados-domino`, `probabilidad-dados`,
   `rm-trasvases` y `rm-movimientos` quedan `rehacer` para esta unidad, y en sus papeles cada problema dice su unidad
   (`unidades`): los de probabilidad y conteo van a Aritmética, los de trasvases y canoas a Traslados y puntos
   cardinales, y solo los de dados y dominó se quedan aquí.
4. **Prueba del curso:** rm-03 (falacia del jugador) y rm-04 (mesa redonda) siguen con esta unidad aunque miden
   probabilidad y conteo; se dejaron como estaban para no tocar las formas. Entran a la reserva rm-36 (puntos del
   dominó) y rm-37 (caras tapadas de una torre de dados), verificados en `catalogo/pruebas/verificar.js`.
5. **Dado de la idea 4: se gira, no se elige la cara de la pared.** El control cuenta cuartos de vuelta sobre la cara de
   abajo (0 a 3) y la figura escribe qué cara toca la pared; así nunca se pide una cara imposible (la opuesta de la de
   abajo).
6. **Códigos RMP250 a RMP279** nuevos, todos hipótesis (`docs/investigacion/codigos-rm-procesos.md`, «Elementos
   recreativos»); RME10 a RME12 con el sentido de su ficha.
