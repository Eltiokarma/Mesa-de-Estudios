# Auditoría de contenido: «Longitud de la circunferencia y áreas circulares» (geometria.longitud-y-areas-circulares)

3 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 13, `docs/metodo/unidad/cierre-delegado.md`), que no
escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md` (con `texto-crudo` y `distractor-valor`) y las 21 lecciones de
`docs/metodo/unidad/lecciones-e10-e11.md`, revisadas idea por idea. Propuesta: `docs/etapa13/propuesta-geometria.md`. Lo
que vio el lector en frío está en `rutinas/frio/geometria.longitud-y-areas-circulares.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/longitud-y-areas-circulares.js` (sin commit, en el árbol de trabajo): 5 ideas con
  sus momentos, los 75 ejemplos, «Ahora tú» (25 tipos) y «Así se resuelve» (15 tipos), «En el mundo» y la historia de
  Arquímedes, el glosario y las 3 mesas.
- El bloque `circular` de `nucleo/kit/piezas/geo-objeto.js` (nuevo, solo añadido).
- La práctica `plantillas/geo-areas-circulares/` (24 tipos, `casos.json`, `papel.json`), el papel p9 y p10 de
  `angulo-inscrito`, `ampliadora` (solo su `rehacer`), lac-01 y lac-02 de `catalogo/pruebas/geometria.json` con su
  verificador, y `prediccionLAC` de `nucleo/avance.js`.
- La app a 390 px (`--entera --lector`, servidor propio en el puerto 4588): 40 momentos y 75 ejemplos. Capturas en
  `/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e13/geometria-cierre/lector/`
  (130, sin pantallas de error; las únicas repetidas por md5 son las 15 copias previstas de `lector/lector/`).

**Cuentas.** Rehechas con scripts propios en `…/scratchpad/e13/geometria-cierre/aud/`, que leen solo el texto:
- A mano, **los 75 ejemplos** (los 25 de nivel 3 con la explicación de cada alternativa), **las 5 predicciones** con cada
  distractor, las 5 preguntas de «En el mundo», lac-01 y lac-02 en sus dos formas y el papel p9 y p10.
- `pi.js`: las opciones de Predice, de los ejemplos con alternativas y de 400 semillas de «Ahora tú» por idea (2 000), en
  busca de π mezclada con decimales, de la correcta como única con π o sin π, y de opciones equivalentes.
- `practica.js`: **7 200 problemas** de la práctica (300 por tipo), resueltos desde el enunciado con fórmulas propias; el
  texto de cada alternativa contra su valor; ninguna a menos del 2 %; π y decimales sin mezclar.
- La prueba propia de la unidad rehace 400 semillas de «Ahora tú» y 400 de «Así se resuelve» por idea (las regiones
  raras por integración de Simpson) y la corrí: en verde.
- `compara.js`: **5 629 figuras** de las otras unidades de geometría (y las muestras de `redondo` y `semejante`) dibujadas
  con el `geo-objeto` de HEAD y con el del árbol: el mismo md5 (antes y después de las correcciones). El bloque nuevo no
  cambia ninguna otra escena.
- Validador con `calidad: 2` simulada (200 semillas, en la prueba propia): 0 problemas antes y después.
- Hechos: CatEye 700×23C = 2 096 mm (tabla de CatEye, Garmin y Wahoo); World Athletics TR 14.2 y 14.4 (carril de
  1,22 m; el carril 1 se mide a 30 cm del borde y los demás a 20 cm); Arquímedes, «Medida del círculo», prop. 3
  (223/71 < π < 22/7 con polígonos de 96 lados) y Zu Chongzhi, 355/113; pupila de unos 2 a 8 mm (Watson y Yellott 2012);
  π/4 ≈ 78,5 % y π/(2√3) ≈ 90,7 % en las latas.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 10, lección 19 | Idea 3, «En el mundo» (pista) | «¿Cuántos metros delante del carril 1 sale el carril 3?» con respuesta 7,7 m. El carril 1 se mide a 30 cm del borde y los demás a 20 cm (TR 14.2 y 14.4): del 1 al 2 el adelanto es unos 3,52 m, y del 1 al 3, unos 7,35 m. La respuesta es falsa para la pista real. | Preguntar del carril 2 al 4 (los dos medidos a 20 cm: 2 · π · 1,22 ≈ 7,7 m) y decir «del carril 2 hacia afuera» en el párrafo. |
| A2 | 13, pedido 1 | Idea 1, «Ahora tú» del radio desde el borde (`casoRadioL1`) | «El borde mide 62π cm. ¿Cuánto mide su radio?» con la opción «97,34 cm»: es 31π con π ≈ 3,14, en una pregunta exacta que no da 3,14. Quien deja la π escribe «31π cm», que no está. | El distractor se escribe «31π cm». |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | pedido 1, lección 16 | Idea 1, Predice y su revelar | Los Datos dicen «π vale unos 3,14», pero «≈ 125,7 m» y «una vuelta ≈ 125,7 cm» salen con el π real: con 3,14 dan 125,6. | 125,6 en la opción, el rótulo y el texto alternativo. |
| M2 | pedido 1, 13 | Idea 3, Predice | Pide «≈ 15,7 cm» (5π) sin decir qué valor de π usar. | Datos: «π vale unos 3,14». |
| M3 | pedido 1, 13 | Idea 5, Predice y «Ahora tú» de las lúnulas | La correcta (24 cm²) es la única opción sin π: se adivina sin leer. | Predice: «48 cm²» (el rectángulo de los catetos) en vez de «24 + 12,5π». «Ahora tú»: el mismo distractor; en la práctica, la mitad del triángulo. |
| M4 | pedido 3, 13 | Idea 5: ejemplo 9 y «Ahora tú» de las lúnulas; práctica `lunulas` | Solo la Predice decía qué son «las lúnulas» de la figura; en los demás, solo el dibujo (y «Ahora tú» no lo trae). | Un dato fijo, `D_LUN`: «las partes de los semicírculos de los catetos que quedan fuera del semicírculo de la hipotenusa», en todos. |
| M5 | 14 | Idea 2, «En el mundo» (pupila) | «Dos tercios menos» dice lo mismo que «La tercera parte»: dos opciones equivalentes. | «La sexta parte» (multiplica por 2 en vez de elevar; GE-LAC2). |
| M6 | lección 19 | Idea 4, «En el mundo» (Moray) | «Abajo hace más calor que arriba»: las fuentes dicen que la temperatura cambia de arriba abajo, pero no coinciden en el sentido. | «La temperatura cambia de un andén a otro». |
| M7 | lección 9, pedido 2 | Idea 1 (carretilla), idea 3 (aspersor), idea 5 (plumilla) | La carretilla es una rueda de bicicleta sola; el aspersor, un punto bajo la marca del ángulo recto, sin topes; del limpiaparabrisas solo se ve lo limpio. | Tolva, mango y pata de la carretilla; cabeza con boquillas y dos topes; brazo y goma de la plumilla (todo `data-prueba`). |
| M8 | 15 | Idea 3, ejemplo 13; idea 5, ejemplo 11 | «5π cm toma 25 cm como radio» (así da 10π: es la ida sola con 25 cm); «16π − 16 cm² usa círculos enteros» (así da 32π − 16: usa semicírculos). | Decir el error completo. |
| M9 | lección 4 | Idea 4, ejemplo 15 | «Dos radios que suman 16 y se llevan 6». | «… y cuya diferencia es 6». |

### Baja (estilo)

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| B1 | lección 4 | Idea 1, «Ahora tú» de una vuelta | «50 cm es el ancho de la rueda» (el ancho de una rueda es el de su llanta). | «el diámetro de la rueda, de lado a lado». |
| B2 | 3 | Idea 4, ejemplo 14 | «Dos cuarto de círculo». | «Dos cuartos». |
| B3 | 4 | Lector en frío | Las figuras, los rótulos y la teoría que faltaba: ver `rutinas/frio/`. | Ahí. |

## Lo que está bien y hay que copiar al molde

- La prueba propia rehace las regiones curvas por integración numérica, sin las fórmulas de la unidad: atrapa una fórmula
  mal escrita aunque el generador y la explicación coincidan.
- `kp` y `ops` no dejan escribir «1π» ni múltiplos de π con más de tres decimales, y descartan distractores a menos del
  2 %.
- Los «Así se resuelve» tienen otro contexto que «Ahora tú» (pista, juguete, espejo frente a plato, rueda, tapa).
- La historia de Arquímedes cuenta bien qué probó (las dos cotas) y aclara que 22/7 no es π.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `pi-mezcla` | En una pregunta que no da 3,14 ni 22/7 y tiene opciones con π, ninguna opción es un decimal sacado de π (97,34 por 31π); en una que da 3,14, ninguna opción lleva π. | Sí: texto de las opciones y de la pregunta con sus Datos. |
| `pi-sola` | La correcta no es la única opción con π, ni la única sin π cuando las demás la llevan (4 o más opciones). | Sí. |
| `pi-valor` | Si la correcta es un «≈» de un número con π y la pregunta no la pide exacta, los Datos dicen qué π usar, y todas las opciones salen con ese π. | Parcial: lo primero sí; lo segundo, con la cuenta. |
| `opcion-igual` | Dos opciones no dicen lo mismo con otras palabras («la tercera parte» y «dos tercios menos»). | No: a mano (en números, sí: el mismo valor). |
| `rotulo-largo` | El rótulo de un radio no va junto a un tramo que mide otra cosa (R junto al borde recto de un trapecio circular, que mide R − r). | Parcial: comparar el largo del tramo junto al rótulo con el valor que dice. |

## Correcciones (3 dic)

Cada una con su prueba en `contenido/teoria/geometria/longitud-y-areas-circulares.test.js` (las seis pruebas nuevas al
final, «Auditoría y lector en frío del 3 dic») o en `plantillas/geo-areas-circulares/generador.test.js`. Todas fallan con
la versión anterior: buscan «97,34», «125,7», la falta de `D_LUN`, «Dos tercios menos», «carril 1», «más calor», la falta
de 37,5π en Mira, las figuras sin `carretilla`, `tope`, `plumilla` y `ojo`, y los textos viejos.

- **A1**: la pregunta va del carril 2 al 4; el párrafo dice «del carril 2 hacia afuera»; la fuente cita TR 14.2 y 14.4.
- **A2**: el distractor es «31π cm» (`kpU`).
- **M1, M2**: 125,6 m y 125,6 cm; «π vale unos 3,14» en la Predice 3.
- **M3**: Predice 5 con «48 cm²»; `casoLun5` con el rectángulo (y queda fuera «24 + …π», por el corte a 4 opciones); la
  práctica con «la mitad del triángulo» (con el rectángulo, la correcta quedaba en el centro y fallaba la prueba de fugas).
- **M4**: `D_LUN` en Predice, ejemplo 9, `casoLun5` y la práctica.
- **M5**: «La sexta parte». **M6**: «la temperatura cambia de un andén a otro».
- **M7**: el bloque `circular` de `geo-objeto` suma `carretilla`, `topes`, `brazo` (plumilla) y `ojos` (ver el lector);
  las otras escenas siguen con el mismo md5 que en HEAD.
- **M8, M9, B1, B2**: los textos.
- Códigos: GE-LAC2 y GE-LAC5 amplían su hipótesis en `docs/investigacion/geometria-ideas-erroneas.md`; la propuesta
  (§4) anota las predicciones cambiadas.
- Lo que no es decisión de la sesión: ninguno.
