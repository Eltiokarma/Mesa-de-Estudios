# Auditoría de contenido: «Razones y proporciones» (aritmetica.razones-y-proporciones)

3 dic 2026. Auditor externo de cierre (`docs/metodo/unidad/cierre-delegado.md`, con `5-auditor.md` y `6-correcciones.md`),
que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10 y las 21 lecciones de
`docs/metodo/unidad/lecciones-e10-e11.md`, revisadas idea por idea. Decisiones: `docs/etapa12/propuesta-aritmetica.md`.
Lo que vio el lector en frío está en `rutinas/frio/aritmetica.razones-y-proporciones.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/razones-y-proporciones.js` (sin `calidad: 2`, sin commit): 6 ideas con sus
  momentos y «En el mundo», los 90 ejemplos, «Ahora tú» y «Así se resuelve».
- La pieza `nucleo/kit/piezas/arit-proporcion.js` y su prueba; la práctica `plantillas/razones-proporciones/` (18 tipos,
  `casos.json`, `papel.json`); el par ari-45 de la prueba del curso; el bloque RZ de `nucleo/avance.js`.
- Las vecinas `aritmetica.magnitudes-proporcionales`, `aritmetica.razonamiento-numerico` (en `main`) y la idea 4 de
  `aritmetica.estadistica`, buscando hechos, objetos y reglas repetidos.
- La app a 390 px con `--entera` (servidor propio en el puerto 4562): 48 momentos y 90 ejemplos, 138 capturas sin md5
  repetido ni pantalla de error, antes (`scratchpad/e12/aritmetica-cierre/lector/`) y después de corregir (`despues/`).

**Cuentas, rehechas aparte** (scratchpad `e12/aritmetica-cierre/`: `dump.js` vuelca los ejemplos; `muestras.js`, los
generadores; `cuentas.js` resuelve «Ahora tú», «Así se resuelve» y los casos de la práctica leyendo el texto, con fórmulas
cerradas o fuerza bruta, sin el código ni la prueba de la unidad).
- **Las 6 predicciones** con sus distractores: 4 (1/250, 1/4, 750) · 6 vasos (7, 13,5, «no se puede») · 10 (14, 25, 5) ·
  4, 6 y 5 (2-3-5, 2-6-5, 5-6-4) · 48 km/h (50, √2400 ≈ 49, 100) · 3 (9, 12, 6).
- **Las 6 preguntas de «En el mundo»**: 2050 g (2005, 2010) · 1950 g (2965, 1,95, 4615) · 4200 (8610, 4100, 4000) · 0,17
  soles (3,45, 68; antes 0,175, 3,55, 70) · Norte 0,6 contra Sur √0,27 ≈ 0,52 · 498/100 ≈ 5 (200, 249).
- **Los 90 ejemplos, a mano**, con cada alternativa de nivel 3 contra su explicación: cuatro explicaciones no daban el
  valor de su alternativa (abajo, M2 a M5).
- **«Ahora tú» y «Así se resuelve»**: 200 + 200 semillas por idea (2 400 casos), 0 fallas, antes y después de corregir.
- **Práctica**: los 18 casos de `casos.json`: 16 con el resolvedor y 2 a mano (la cadena 3 a 4 y 5 a 1 da 15 : 20 : 4,
  k = 5 y b = 100; la media proporcional de 64 y 100 es 80). Los 8 problemas de `papel.json`, a mano.
- **ari-45**: A (3 : 6 : 8, k = 6, b = 36; sin igualar 20; c = 48) y B (6 : 15 : 20, k = 6, b = 90; 210; 120): bien.
- **Validador con `calidad: 2` simulada** (200 semillas): 0 hallazgos antes; después de corregir aparecieron topes de
  texto por lo agregado y se ajustaron hasta 0. Ecuaciones a 390 px: ninguna se corta (61 pantallas, 438 renglones).

## Hallazgos

### Altas (un alumno aprende algo falso o no puede seguir)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 7, lección 18 | medias · La regla | `regla.texto` era un arreglo con las fichas M_A, M_G, M_H; la app lo escribe con `esc()` y salía «,[object Object],,» tres veces (lo vio el lector). | Texto plano; los símbolos quedan en la ecuación. Prueba nueva: lo que la app escribe tal cual es texto. |
| A2 | 1, lección 8 y 9 | restar-dividir · «Así se resuelve», «Ahora tú», ejemplos 2, 6, 7, 8, 12, 15 | Un viaje de 4 h, una soga, un saco de arroz y una canción se dibujaban como jarra y vaso («un tiempo dentro de una jarra»). | Escena nueva `medidas`: barra con reloj, pesa o regla; jarras solo para líquidos. Prueba en la pieza. |

### Medias (se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | lección 3 | proporcion, medias, serie, partes · La regla | Se nombran por primera vez en la regla: proporción aritmética, «discreta» (idea 2); media geométrica, MA × MH = MG², continua, media y tercera proporcional (idea 5); diferencias y k³ (idea 4); la diferencia en partes (idea 3). | Un paso de «Mira» con ejemplo para cada uno; la condición de la idea 5 trae 4/6 = 6/9. |
| M2 | lección 15 | serie · ejemplo 11 | B = 25 «junta sin igualar (3 : 5 : 7)», pero 3 : 5 : 7 da k = 14,5 y b = 72,5. | B = 72,5 con su cuenta. |
| M3 | lección 15 | cambios · ejemplo 11 | D = 20 «suma las parejas solo a las mujeres», pero ese error da k = 17,5 (140 personas). | D = 15, «da solo las mujeres». |
| M4 | lección 15 | restar-dividir · ejemplo 12 | E = 6 «toma 3 min como 300 s»: 300 ÷ 50 = 6 no sale de ninguna lectura del enunciado. | E = 6,4: «toma 1 min como 100 s: 320 ÷ 50». |
| M5 | lección 15 | partes · ejemplo 11 | C = 20 «reparte 400 entre 20»: es la raíz de 400. | «Saca la raíz de 400, como si 400 fuera la suma por sí misma». |
| M6 | lección 11 | serie · «Así se resuelve», «Ahora tú», ejemplos | En a/2 = b/3 = c/5, b iba en turquesa (consecuente en el juego) y c sin color. | El color sigue al papel: las tres letras naranja, los números turquesa. La prueba de colores lo distingue. |
| M7 | lección 12 | serie · ejemplo 4 | Datos: «En una serie, (c − a)/(8 − 3) = k»: el paso hecho con los números. | La propiedad general de la diferencia. |
| M8 | lección 12 y 13 | medias · ejemplo 8 | Faltaba en Datos la propiedad que se usa, y 17 − x = x − 31 da restas de −7. | 31 − x = x − 17 y la propiedad de extremos y medios en Datos. |
| M9 | lección 12 | medias · ejemplos 11 y 14 | Datos «MA × MH = MG²» casi regala la respuesta (lector). | Datos con las tres definiciones; el resuelto deduce MA × MH = a × b = MG². |
| M10 | lección 1 | cambios · ejemplos 8, 10, 11, 13, 14 | «En cruz: 25k + 50 = 21k + 70, así que k = 5» dentro de la prosa; el 14 decía «k = 5» antes de calcularlo. | Las igualdades a la ecuación, una por renglón; k se calcula antes de nombrarlo. |
| M11 | lección 4 y 19, especial 3 | cambios · Lee y Juega | «El club de ajedrez» con 3 varones por mujer (estereotipo) y parejas que «llegan» a una reunión de ajedrez (poco natural); «Una pareja es un varón y una mujer» se leía como definición general. | Ensayo del taller de marinera: llegan parejas de baile, cada una de un varón y una mujer. El dato dice «Cada pareja que llega o se va es de un varón y una mujer». Números iguales (9 y 3, 9 parejas, 18 y 12). |
| M12 | lección 19 | restar-dividir · «En el mundo» | «Cerca de 1/40» con fuente Britannica. | Fuente primaria: Weber en la traducción de Ross y Murray, «más o menos como 39 a 40»; el texto dice «Weber escribió que… más o menos 1/40». |
| M13 | lección 6 y 19 | serie · «En el mundo» | Dólar a 4 soles y 3,5 soles: no creíbles en el Perú y sin fecha. | BCRP, interbancario venta del 13 nov 2026: 3,401 → «unos 3,40»; el euro y el peso, dichos como números de ejemplo. |
| M14 | lección 19 | cambios · «En el mundo» | Fuente: Wikipedia. «Cientos de veces» subestima el contraste. | Fuente: WCAG 2.2 (la razón de contraste suma la luz ambiente a los dos brillos); «mil veces o más»; brillo extra para el sol. |
| M15 | lección 6 | medias · Mira | «Con 120 km» entre Juliaca y Puno (están a unos 45 km). | 48 km: 0,8 h + 1,2 h = 2 h; 96 ÷ 2 = 48. |
| M16 | lección 6 | serie · ejemplo 13 | «15 L» en una jarra de refresco. | 15 vasos de A y 4 de B en una olla (misma respuesta, 7 a 12). |

### Bajas (estilo)

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | medias · «En el mundo» | Países A y B contra alternativas A y B. | País Norte y país Sur. |
| B2 | Mira de proporcion, medias y restar-dividir | Notas bajo el dibujo que repetían el paso y dejaban un hueco; «4 por 6 = 2 por 3» se leía como producto. | Sin notas. |
| B3 | serie · Mira | `SEP` entre dos fracciones las apilaba como torre. | «y» en el mismo renglón. |
| B4 | partes · Juega y Mira | «2 : 3 es 2 : 3»; «Caja de 35 útiles» con un solo paquete a la vista. | «la razón de la librería»; «¿cuántos paquetes?». |
| B5 | restar-dividir · ejemplos 8 y 15 | Lo nombrado primero (bolsa, ancho) iba en turquesa arriba. | Naranja arriba, como en el resto. |
| B6 | cambios · generadores de la unidad y de la práctica | «por cada 1 mujer», «por cada 1 novela» (lección 2). | «por cada mujer»; las pruebas leen las dos formas. |
| B7 | cambios · La regla | h sin decir qué es. | «se les suma o se les resta lo mismo, h». |
| B8 | serie y partes · íconos | Rosa como paleta y lapicero como cápsula (lector). | Rosa en copa y lapicero con punta; siguen como dibujo de prueba. |
| B9 | estadística, idea 4 | También enseña la armónica para rapideces de igual distancia. | Sin cambio: el orden es el previsto (el glosario de estadística dice que las medias se estrenan aquí). |
| B10 | proporcion · ejemplo 6 | 4 huevos para 6 panes de yema es mucho huevo. | Sin cambio (barato pero no confunde). |

## Lo que está bien y hay que copiar al molde

- La prueba propia que resuelve «Ahora tú» y «Así se resuelve» leyendo el texto y exige un solo valor correcto y ningún
  distractor a menos del 2 %: el resolvedor independiente del auditor coincidió en los 2 400 casos.
- Las predicciones cambian una sola cosa respecto del juego (unidad, factor no entero, total escondido, término común,
  distancias iguales, del final al inicio) y cada distractor tiene su error con su valor.
- Letra correcta del nivel 3 repartida A–E en cada idea; niveles que suben de verdad (3 → 8 → 14).
- Los hechos de «En el mundo» no se repiten con las vecinas ni con otras unidades del curso.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `texto-plano` | `regla.texto`, `regla.condicion`, `titulo`, `pregunta`, `aprendizaje`, `actividad` son cadenas (la app los escribe con `esc()`). | Sí, trivial; hoy está en la prueba de esta unidad. Conviene en `Teoria.problemas` para todas. |
| `objeto-magnitud` | Una jarra o un vaso solo con rótulo de volumen; un tiempo, un peso o un largo, con su objeto. | Por pieza: hoy en `arit-proporcion.test.js`. |
| `sep-fracciones` | `SEP` entre dos fracciones sueltas las apila en el celular. | Sí: en «Mira», un `SEP` con fracción a los dos lados y nada más. |
| `por-cada-1` | «por cada 1 x» en lo generado. | Sí, una expresión regular en la prueba de textos. |
| `explica-valor` | Cada alternativa de nivel 3 sale de su explicación (la cuenta del error da su valor). | No en general; la prueba de la unidad podría rehacerla con un motor de errores. |

## Correcciones (3 dic)

Todo lo alto y lo medio quedó corregido; de lo bajo, todo menos B9 y B10 (anotados arriba). Cada cambio con su prueba:

- **A1**: `regla.texto` de medias en texto plano. Prueba nueva «lo que la app escribe tal cual es texto plano, sin
  “[object Object]”» en `razones-y-proporciones.test.js` (con la versión anterior falla: el texto era un arreglo).
- **A2**: escena `medidas` en `arit-proporcion.js` (barra con reloj, pesa o regla; texto alternativo que lo dice); `dosCosas`
  elige jarra solo para volúmenes. Prueba nueva «cada magnitud con su objeto: jarras solo para volúmenes» (falla con la
  versión anterior: «Viaje 1: 2 h», «Soga: 3 m» y «Costal: 48 kg» eran jarras) y tres muestras de `medidas` en la prueba
  de encuadre.
- **M1**: pasos nuevos en «Mira»: idea 2 (discreta con 2/3 = 6/9; proporción aritmética 9 − 6 = 5 − 2 con 9 + 2 = 6 + 5),
  idea 3 (25 − 10 = 3 × 5), idea 4 (diferencia y producto de la serie de los ramos: 48/162 = 8/27), idea 5 (media
  geométrica ≈ 48,99 entre 48 y 50; continua, media y tercera proporcional con 4/6 = 6/9). El validador (igualdades) las
  comprueba.
- **M2 a M5, M7 a M10, M15, M16**: cuentas rehechas aparte; el validador y la prueba de colores pasan.
- **M6**: `ecSerie` y los ejemplos de serie con las letras en naranja y los números en turquesa; la prueba de colores
  acepta b naranja solo cuando b está arriba de una fracción del enunciado (falla si vuelve a turquesa).
- **M11**: Lee, consigna, actividad y título del grupo («En el ensayo»); `D_PAREJA` en la unidad y en la práctica, con
  `papel.json` regenerado (`node herramientas/papel-generador.js razones-proporciones`).
- **M12 a M14**: párrafos y fuentes (las fuentes cortas en `fuente`, el detalle en un comentario). Búsquedas: la cita de
  Weber, «roughly bearing the relation 39 to 40, i.e. when one is 1/40 heavier», sale de la traducción de Ross y Murray;
  el dato del BCRP (serie PD04638PD, 13Nov26 3.401); WCAG define la razón de contraste con 0,05 de luz ambiente («typical
  viewing flare») a los dos lados. No pude abrir las páginas de origen (el proxy de la sesión bloquea bcrp.gob.pe, w3.org
  y springer.com): las cifras vienen de los resultados de búsqueda que citan esas páginas. Gerson puede abrir
  `estadisticas.bcrp.gob.pe/estadisticas/series/diarias/resultados/PD04638PD/html/2026-11-01/2026-11-13/` para confirmar.
- **B6**: `porCada` en la unidad y su par en el generador; las pruebas de la unidad y de la práctica leen «por cada mujer»
  como «por cada 1 mujer».
- Topes del validador después de agregar texto: 0 hallazgos con 200 semillas. `ecuaciones-ancho.js`: todo cabe.

Decidido por la sesión, Gerson revisa después: el contexto de marinera en la idea 6 (en vez del club de ajedrez); la
escena `medidas` como dibujo de prueba (reloj, pesa, regla); los países «Norte» y «Sur».
