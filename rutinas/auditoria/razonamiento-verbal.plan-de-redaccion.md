# Auditoría de contenido: «Plan de redacción» (razonamiento-verbal.plan-de-redaccion)

1 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa10/propuesta-verbal.md` (§12 resume este cierre).
Lo que vio el lector en frío y cómo se corrigió: `rutinas/frio/razonamiento-verbal.plan-de-redaccion.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/plan-de-redaccion.js` (sin `calidad: 2`): 5 ideas con sus momentos,
  75 ejemplos, «Así se resuelve» (4 hojas por idea), «Ahora tú» (6 a 7 casos por idea), glosario, 5 mesas.
- La práctica `plantillas/plan-redaccion/`: 10 tipos (2 por idea), banco de 20 textos, `casos.json`, `papel.json`.
- La app a 390 px con `--entera --lector` (puerto 4517): 115 capturas antes y otra tanda después de corregir, sin
  pantallas de error ni md5 repetidos.

**Cuentas (en verbal: cada orden, rehecho leyendo el texto).** Scripts en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e10/rv-cierre/aud/`.
- `dump.js` vuelca lo que ve el alumno (oraciones numeradas, alternativas, respuesta), sin las funciones de la unidad.
  Con eso se resolvieron a mano: las 5 predicciones, las 25 hojas de nivel 3 de los ejemplos, los 32 casos distintos de
  «Ahora tú» (200 semillas) y las hojas de «Así se resuelve». Todas las respuestas marcadas son correctas.
- `swaps.js` lista cada incorrecta que difiere de la correcta en una sola oración movida (157 en la teoría, 215 en el
  banco de la práctica) y se leyó cada una como texto corrido: así salieron los órdenes que un lector acepta (A2).
- `fuga.js` y `fuga3.js` miden pistas de forma: la correcta «central» (la que menos difiere de las demás), la más
  periférica y la que abre con el número que más se repite, contra el azar (teoría, 70 preguntas; práctica, 2000).
- Validador con `calidad: 2` simulada: sin hallazgos (prueba de la unidad, 200 semillas).

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 10 (credibilidad), 13 | Práctica, `elegir` del generador; teoría, `desempatar` | Casi todas las incorrectas conservan la oración que abre. En 1811 de 2000 problemas de la práctica la primera oración de la correcta es, sola, la que más alternativas abren; contar primeros números acierta 36 % (azar 22 %). En la teoría, 31 de 70 preguntas. | Preferir mezclas donde la que abre no sea la más repetida; operaciones que adelantan otra oración para emparejar comienzos. |
| A2 | 10, 1 | Ejemplo 15 de la idea 1 («El tren a Cusco»); banco: umayo, rodante, tren, chacra | Órdenes incorrectos que se leen bien: «…se detiene en La Raya. Allí los pasajeros bajan… Ese lugar está a más de cuatro mil metros»; «En sus aguas viven patos… Allí los visitantes las miran… Esas aves anidan…»; «Allí presta libros… Así, cada mes leen más de cien niños. Esos libros se devuelven…». El motor los da por malos porque el enlace escrito a mano («Allí» retoma «Ese lugar») no es el único posible. | Reescribir la última oración para que retome algo que solo dice la anterior. |
| A3 | 10 (hecho del mundo) | `MUNDO_1` | «La sigla va después de su nombre completo» atribuido a la RAE. El DPD («sigla») recomienda la sigla y, a continuación y entre paréntesis, el nombre completo; la Ortografía (2010) admite también el orden inverso. No hay regla de «después». | Hecho: «Una sigla nueva se explica la primera vez»; párrafo con los dos órdenes. |

### Media

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 10 | Hojas de nivel 3 de los ejemplos y «Así se resuelve» | En el mismo lugar de cada idea, la misma letra y el mismo orden (ejemplo 14: siempre D, 3 – 1 – 5 – 2 – 4; ejemplo 15: siempre E, 5 – 3 – 2 – 4 – 1); 2 – 5 – 4 – 1 – 3 es la respuesta del Titicaca, la chicha morada y el Q'eswachaka. (Lo vio también el lector.) | Rotar la letra por idea y dar a cada hoja un orden propio; prueba que lo exija. |
| M2 | 9 | Ahora tú de la idea 1, «La bicicleta de Rosa» | La 2 anuncia «el asiento y … una llanta», pero la correcta desarrolla primero la llanta; la incorrecta 3 – 4 – 2 – 1 sigue el orden anunciado, que es justo la regla de la idea 3. | Anunciar primero la llanta. |
| M3 | 10 | Resuelve de la idea 2, «La feria de Azángaro» | «…tapó el camino. La feria tuvo muy pocos puestos. Sin ese camino, no pudieron llevar su papa.» se lee bien (efecto y después explicación); el enlace «muy pocos puestos → no pudieron llevar» no es una palabra que retome. | «Sin esa papa, la feria…», que retoma «su papa». |
| M4 | 10 (hecho) | `MUNDO_5` | «al pie de cada página iba sola la primera palabra»: el glosario de la UCM dice «la primera palabra, o las primeras letras», en el ángulo inferior derecho. | Corregir el párrafo y precisar la fuente. |
| M5 | 2 | Ejemplo 14 de la idea 3 («El maíz y la quinua») | El resuelto dice que la 1 «necesita antes "El maíz y la quinua"», pero la 1 («El maíz crece…») no tiene palabra que retome (lector, tarjeta 09). | «De los dos, el maíz…», y que la razón de cada incorrecta nombre la palabra que retoma. |
| M6 | 2 | Ejemplo de nivel 1 de la idea 4 («El examen de Sofía») | «Sacó la mejor nota» se da por enlazado con «su examen» (lector, tarjeta 10). | «En ese examen sacó la mejor nota del aula.» |

### Baja

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| B1 | 10 | Fuentes de `MUNDO_2` y `MUNDO_3` | Sin páginas ni título completo de Sollaci y Pereira. | Comentario con la cita completa (la `fuente` visible tiene tope de 140 caracteres). |
| B2 | 4 | Pieza compartida `rv-soporte` | La oración marcada entera en violeta conserva un subrayado punteado violeta (`RAYA.f`), que se parece al de las palabras del glosario y se pisa con el subrayado turquesa de los trozos. Es de la pieza, no de la unidad. | Para la sesión: en marcas de oración entera, solo el fondo (o una barra a la izquierda); el punteado queda para los trozos. |
| B3 | 10 | Todas las hojas de examen | La alternativa «1 – 2 – 3 – 4 – 5» (el orden de la hoja, RVP2) está en casi todas y nunca es la correcta: se descarta sin leer. Es fiel al examen real, pero reduce a cuatro. | Dejarlo (es un error real de postulante); vigilar en el validador. |
| B4 | 10 | Ahora tú, «El cóndor» | «Ese alimento son, sobre todo, animales muertos» (carroña): no es muerte en primer plano, pero roza la regla. | Gerson decide; se dejó. |

**Lo que se comprobó y está bien.**
- Hechos del mundo: OMS 2008, tres momentos (entrada, pausa quirúrgica, salida) y Haynes y otros, NEJM 360 (2009),
  ocho hospitales de ocho ciudades, complicaciones de 11,0 % a 7,0 %: correcto; la mortalidad (1,5 % → 0,8 %) no se
  menciona y nada pone muertes ni accidentes en primer plano. Sollaci y Pereira (2004): BMJ, JAMA, Lancet y NEJM, 1935 a
  1985; IMRAD como único plan de los artículos originales en los ochenta: correcto. CPC del Perú, art. 122: separación de
  las partes expositiva, considerativa y resolutiva: correcto.
- Q'eswachaka: puente de soga sobre el Apurímac, en Cusco (Canas), renovado cada año por las comunidades vecinas con paja
  torcida en sogas delgadas, trenzadas en cables gruesos y tendidos sobre el río: correcto, y el texto se queda en el
  trabajo comunal, sin ritual. Tarwi: menestra andina con mucha proteína que cruda es amarga y hay que desamargar:
  correcto. La chicha de «Así se resuelve» es chicha morada, dicho así en el título y en la primera oración.
- Códigos RVP1 a RVP8: en `codigos.json` y en el informe de ideas erróneas con `respaldo: hipotesis`; el generador les da
  `hipotesis` salvo RV28 (`parcial`). La unidad no dice en ningún texto que sean errores documentados ni frecuentes. La
  ficha BV06 del encargo 3 (Allison, 1989) respalda RV28, no los RVP; ya estaba anotado así.
- Fuga «central» del constructor: corregida en la teoría (0 de 70) y en la práctica (0 de 2000).
- Regla 5: los 20 textos del banco y los de la teoría tratan temas propios del altiplano y del colegio; ninguna oración
  coincide con los documentos de `docs/` ni `fuentes/` (los PDF de exámenes no están en el contenedor, así que el cotejo
  con exámenes es por tema, no literal).

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
|---|---|
| En preguntas de orden, la primera oración de la correcta no es, sola, la que más alternativas abren (además de no ser la central). | Sí: la prueba de la unidad y la del generador ya lo miden; podría ir al validador para todo verbal. |
| Ningún orden correcto se repite entre las hojas de cinco oraciones de una unidad, y la letra de los ejemplos de nivel 3 rota entre ideas. | Sí. |
| Un enlace «retoma» escrito a mano debe ser una palabra que retome (pronombre, demostrativo, sinónimo, conector), no una relación de sentido. | En parte: avisar cuando `w` no empieza por una palabra de retoma de una lista. |
| Lector humano de los incorrectos «de una oración movida»: cada uno se lee como texto corrido. | No: lista automática (`swaps.js`), lectura a mano. |

## Correcciones (1 dic)

Cada una con su prueba, que falla con la versión anterior.
- **A1.** `plantillas/plan-redaccion/generador.js`: `abreDelata` en `elegir` (preferencia: 400 intentos con ella, después
  sin ella) y tres operaciones nuevas que adelantan una oración del medio o la primera de la hoja. Delata: de 1811 a 38 de
  2000; contar primeros números acierta 20,8 % (azar 22,1 %). En la unidad, `desempatar` hace lo mismo (sin tocar el
  «empieza bien» reservado, RVP3); la hoja del juego de la idea 5 queda fuera a propósito. Teoría: de 31 a 7 de 70
  (dos son predicciones escritas a mano; la de la idea 5 enseña justo eso), y contar primeros números acierta 23,6 %
  (azar 21,5 %). Pruebas: «la que abre no se adivina contando primeros números» en
  `generador.test.js` y en la prueba de la unidad.
- **A2.** Tren a Cusco: «Desde esa altura, los pasajeros ven los nevados de cerca.» Banco: «Desde esa orilla, los
  visitantes las miran con binoculares.», «Una vez devueltos, se prestan en otra comunidad.», «Los dos, el lento y el
  rápido, pasan…», «La del río y la de la ladera se riegan…». `papel.json` regenerado. Pruebas: «los textos que admitían
  dos órdenes ya no están en el banco» y «En el mundo y los textos corregidos».
- **A3, M4, B1.** `MUNDO_1`, `MUNDO_5` y comentarios de fuente de `MUNDO_2` y `MUNDO_3`. Prueba: «En el mundo y los
  textos corregidos».
- **M1.** Letras de nivel 3 rotadas por idea; nuevos órdenes en 25 hojas de ejemplos y 20 de «Así se resuelve» (ninguno
  se repite, tampoco con el Q'eswachaka ni la quinua). Prueba: «las hojas de simulacro no repiten el orden correcto…».
- **M2, M3, M5, M6.** Textos corregidos; la razón de cada incorrecta en las hojas nombra la palabra que retoma.
- **B2.** No se toca la pieza compartida: queda para la sesión.
- **B3, B4.** Se dejan; Gerson revisa.

Pruebas: `contenido/teoria/razonamiento-verbal/plan-de-redaccion.test.js` y `plantillas/plan-redaccion/*.test.js` en
verde (90). `npm run catalogo` sin cambios. No se marcó `calidad: 2`.
