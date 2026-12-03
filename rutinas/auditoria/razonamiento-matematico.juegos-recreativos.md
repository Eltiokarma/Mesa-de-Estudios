# Auditoría de contenido: «Elementos recreativos» (razonamiento-matematico.juegos-recreativos)

3 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10 y `docs/metodo/unidad/lecciones-e10-e11.md`
(revisadas idea por idea). Lo que vio el lector en frío está en `rutinas/frio/razonamiento-matematico.juegos-recreativos.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/juegos-recreativos.js` (sin `calidad: 2`): 6 ideas (dominó,
  puntos del dominó, dados en pila, puntos a la vista, el dado que rueda, cerillas) con sus momentos, los 90 ejemplos,
  «En el mundo», «Así se resuelve» y «Ahora tú» (200 semillas por idea).
- La pieza nueva `rm-juegos` (dominó, dados, rueda y cerillas) con las pruebas comunes `rm-pruebas.js`.
- La práctica `plantillas/rm-recreativos-ideas/` y las fichas compartidas de `dados-caras`, `dados-domino`,
  `probabilidad-dados`, `rm-trasvases` y `rm-movimientos`; los pares rm-36 y rm-37 de la prueba del curso.
- La app a 390 px (servidor propio, puerto 4586): 48 momentos y 90 ejemplos; `ecuaciones-ancho`: 48 pantallas,
  314 renglones, todo cabe.

**Cuentas, por otro camino.** Modelo propio en Python (`scratchpad/e13/rm-cierre/cuentas/`), sin el motor: las fichas
del dominó listadas una por una, un cubo con sus seis normales que se gira de verdad (las 24 posiciones salen de
rotarlo), el vuelco sobre una arista como rotación de 90°, y las cerillas probando todas las maneras de quitar.
- «Ahora tú» y «Así se resuelve», 200 semillas por idea (2 400 preguntas), y las seis Predice, resueltas desde el texto
  que ve el alumno: 0 diferencias en la correcta (las 41 «diferencias» del primer pase eran el separador de miles,
  «1 365», mal leído por mi script).
- Quiralidad: las 535 ternas arriba-frente-derecha que dice o dibuja la unidad son todas del mismo dado (1 arriba,
  2 al frente, 4 a la derecha); ninguna respuesta depende de una quiralidad no fijada. Los Datos la fijan.
- Visibilidad: lo tapado de cada dado (piso, pared, vecinos) contado cara por cara: bien. Mínimo de cerillas para no
  dejar cuadrados (1 × k, 2 × 2, 3 × 3): búsqueda exhaustiva, bien.
- Los 90 ejemplos, con cada distractor de nivel 3 rehecho desde su error: bien. rm-36 y rm-37 con sus distractores:
  bien.
- Validador con `calidad: 2` simulada, 200 semillas: 0 problemas.

## Hallazgos

### Alta
Ninguna. Ninguna respuesta mal y ninguna que dependa de la quiralidad.

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 2 (dibujo y texto) | pieza, dados | Las caras del dado eran transparentes: la mesa, la pared y las casillas se veían a través. | Cara opaca (`var(--card)`) debajo del tinte. Prueba en la pieza. |
| 2 | 9 (hueco) | Juega de la idea 1 (y 2 y 6) | Con n = 1, el alto reservado para el juego más grande quedaba vacío. | `huecos`: lugares punteados y tenues del juego más grande (dominó y cerillas). |
| 3 | 13 (argumento) | idea 6, ejemplo «Romper el 3 × 3» | «Probando todas las maneras» no se puede comprobar. | Argumento: con 5, cuatro tendrían que ser de adentro y siempre queda entero un 2 × 2; 5 + 1 = 6. |
| 4 | 3 (de dónde sale) | Mira de la idea 1 | F = (n+1)(n+2)/2 llegaba sin la suma por parejas. | Paso 3: 7 + 6 + … + 1 = 7 × 8 / 2 = 28. |
| 5 | 4 (doble sentido) | ideas 4 y 5 | «Hacia el fondo» suena a «abajo», y «toca el fondo de la caja» lo usaba en otro sentido. | Tarjeta Lee «Derecha o fondo» con su tablero; dato `D5_FONDO` en cada pregunta; «toca el piso de la caja». |
| 6 | 7 (datos suficientes) | idea 2, «Ahora tú», «Así se resuelve», tarjetas 05 y 06 | Pedían los puntos de todo el juego sin dar «n + 2 veces». | Dato `D2_VECES` en esos casos (no en los que piden las veces). |
| 7 | 5 (letras) | ideas 3 y 4 | «O» (las tapadas) se confunde con el cero; k no se decía en palabras. | T «de tapadas»; k dicha en la regla y en Lee. |
| 8 | 1 (regla) | idea 3 | «Se resta a de 7 por dado» se entendía mal. | «Las tapadas suman 7 por cada dado, menos a.» |
| 9 | 3 | idea 6 | La regla daba las cerillas sin enseñar a contarlas; «quitar 3» sin justificar. | Contar por líneas (Lee, consigna, regla, `D6_LINEAS`); Mira justifica 2 + 1. |
| 10 | 2 | idea 5, «Ahora tú» y «Así se resuelve» | Sin tablero dibujado. | `figRueCaso`: 5 casillas hacia donde vuelca, con «…». |

### Baja
| # | Punto | Dónde | Evidencia | Corrección / estado |
|---|---|---|---|---|
| 1 | 10 | toda la unidad | El dado de referencia es el 1-2-4 en sentido antihorario (el occidental común); hay dados asiáticos al revés. | Queda: la unidad lo fija en los Datos. Para Gerson. |
| 2 | 10 | `dados-domino`, problemas de papel 3 y 4 | Dibujan el dado de la quiralidad contraria a la de la unidad. | Queda: no cambia ninguna respuesta (solo se usan opuestas). Para la próxima vuelta de esa plantilla. |
| 3 | 15 | papel de `rm-recreativos-ideas` | La correcta es D en 5 de 8. | Queda; menor. |
| 4 | catálogo | prueba del curso | rm-03 (falacia del jugador) y rm-04 (mesa redonda) miden probabilidad y conteo, no esta unidad. | Se dejan para no tocar las formas; rm-36 y rm-37 entran a la reserva (propuesta §4). |
| 5 | 19 | toda la unidad | «Cerillas»: en Perú se dice «fósforos». | Para Gerson. |
| 6 | 7 | idea 2, ejemplo 5 | La figura deja contar la respuesta. | Queda; es nivel 1. |
| 7 | 5 | ideas 1, 3, 6 | Valor de una letra en violeta (letra naranja o turquesa). | El valor va en el color de su letra; prueba nueva. |
| 8 | 19 | ideas 1, 3, 4 | «algunas», «el resto», «la mitad» salían subrayadas como términos del glosario. | Reescritas. |

## Lo que está bien y hay que copiar al molde
- El dado se genera de las 24 posiciones de un cubo girado: los dibujos nunca muestran un dado imposible.
- La prueba propia resuelve cada pregunta desde el texto que ve el alumno con un modelo aparte (fichas listadas,
  cubo girado, cerillas por fuerza bruta).

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `valor-color-letra` | En «L = … = valor», el valor va en el color de L. | Sí (la prueba de la unidad ya lo hace; sirve para todas). |
| `glosario-falso` | Palabras comunes («resto», «mitad», «algunas») no se marcan como término si van en su sentido común. | En parte: lista de palabras de riesgo por curso. |
| `quiralidad-fija` | Una unidad que dibuja dados dice su quiralidad en los Datos y todas sus ternas son de ese dado. | Sí, con el modelo del cubo. |
| `alto-vacío` | Un dibujo que reserva el alto del caso más grande no deja ese espacio vacío. | En parte: medir el área sin trazos en el primer estado. |

## Para el núcleo (no es de esta unidad)
- En la primera pantalla de la primera idea (Lee del dominó), el globo de Faro sale sin el zorro en la captura; en las
  demás ideas sí sale. Parece la carga de la mascota en la app, no la unidad: no se tocó.
- `catalogo/catalogo.test.js` falla por `plantillas/trig-fundamentales/plantilla.json` (sin archivo de papel): es de
  otra sesión.

## Correcciones (3 dic)
Todo lo medio y lo bajo marcado como corregido, cada cosa con su prueba (las 12 pruebas «cierre» fallan con la versión
anterior, comprobado contra las copias de `scratchpad/e13/rm-cierre/*.antes.js`):
- `contenido/teoria/razonamiento-matematico/juegos-recreativos.js`: letras T, c y x (sin O ni C); datos `D2_VECES`,
  `D5_FONDO` y `D6_LINEAS`; reglas de las ideas 3, 4 y 6 reescritas; tarjeta «Derecha o fondo»; tableros de la
  idea 5; Mira de las ideas 1, 2 y 6; argumento del 3 × 3; valores en el color de su letra; palabras del glosario.
- `nucleo/kit/piezas/rm-juegos.js`: caras opacas; puntos del 7 al 12 (cuadrícula de 3 × 3 y 3 × 4); `huecos`; `hasta`;
  cerilla con palito hueco y cabeza llena, sin colores fijos.
- Pruebas: unidad, pieza y práctica en verde (36); `avance`, `repaso-tipos` y las cinco plantillas compartidas en verde
  (296); validador 0 problemas; `ecuaciones-ancho` todo cabe.

Decidido por la sesión, Gerson revisa después: el dado 1-2-4 de referencia; «cerillas» en vez de «fósforos»; rm-03 y
rm-04 siguen con la unidad.
