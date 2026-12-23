# Auditoría de contenido: «Geometría analítica» (geometria.geometria-analitica)

23 dic 2026. Auditor externo (Fable; cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de `5-auditor.md` y de la tanda B2), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Decisiones del constructor: `docs/tanda-b2/propuesta-geometria.md`. Lector en frío: `rutinas/frio/geometria.geometria-analitica.md`.

**Veredicto: pasa a calidad 2: sí** (sin hallazgos graves; las medias quedaron corregidas y con prueba).

## Qué se revisó
- Los 90 ejemplos, leídos uno por uno en texto llano, con la cuenta rehecha a mano: respuesta y el valor de cada distractor que explican los 30 de nivel 3. Sin errores.
- «Ahora tú» y «Así se resuelve»: 200 semillas por idea de cada uno (2 400 preguntas, 25 tipos), con un script propio que lee el texto que ve el alumno, evalúa las ecuaciones con su propio analizador y rehace cada cuenta sin el código de la unidad. La marcada es la única que cumple; ninguna opción repetida ni a menos del 2 % de la correcta: 0 fallas (repetido después de las correcciones).
- Las 6 Predice con sus distractores, las 6 misiones (ninguna cumplida al abrir, todas alcanzables con los controles; lecturas del juego evaluadas en varios puntos), las reglas con su caso y las 6 preguntas de «En el mundo».
- Práctica `plantillas/geometria-analitica-practica/`: 3 semillas de cada uno de los 18 tipos y los 8 problemas de papel, a mano. Sin errores. Papeles viejos (`geometria-analitica`, `conicas`, `geo-analitica`): respuestas y pasos idénticos a `b18a2c3`; solo se agregaron la unidad y los Datos.
- Validador simulando `calidad: 2` (60 semillas): 0. Regla del papel simulando la marca: 0.
- Predicciones contra `b18a2c3`: mismas preguntas, ids y correctas (cambia solo que la ecuación de la elipse va como fracción). **No hace falta bloque en `nucleo/avance.js`**, y no se tocó.
- Laboratorio contra `b18a2c3`: las cuatro mesas con sus ids, controles, rangos, retos y casos guardados; la mesa 3D `lugares-3d`, sin ninguna diferencia. En las tres planas cambiaron colores y rótulos («partes de AP»).
- Tema oscuro y pantalla ancha: las cuatro mesas en claro y oscuro, celular y ancha (16 capturas, sin errores de página); los 48 momentos en oscuro (celular) y en claro (ancha), y los 90 ejemplos en ancha. Miré hojas de contacto de Lee, Juega, Mira, La regla, «En el mundo» y «Así se resuelve» de las seis ideas en oscuro, y de las ideas 1 a 3 en ancha: nada se sale, nada pierde contraste.

## Graves
Ninguna.

## Medias (corregidas)
| # | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|
| M1 | Idea 6, Juega, pista de la misión | «Busca un punto que esté a la misma altura de los dos focos»: ese punto está en el eje mayor, donde los tramos no son iguales | «Busca un punto de la curva justo encima del centro, entre los dos focos» |
| M2 | Idea 3, «Así se resuelve», paralelas | El paso de datos mostraba «12 y −13» como ecuación, con la «y» en turquesa, como si fuera la variable | Los dos números van en el texto del paso |
| M3 | Idea 4, «Así se resuelve», forma general | «La mitad del número que va con x, al cuadrado» mostraba 3² para −6x y (−5)² para +10y: eran las coordenadas del centro, no las mitades | (−3)² y 5² |
| M4 | Idea 5, «Ahora tú» y «Así se resuelve», arco | Arcos de puente de 8 m de ancho y 32 m de alto; la comprobación decía «a la mitad del ancho» en cualquier x | Ningún arco más alto que ancho; «Una parábola baja despacio cerca del centro» |
| M5 | Idea 3, «En el mundo» | «Debajo de los cables… no se puede construir»: el código tiene excepciones (219.B.6) | «Salvo excepciones, dentro de esa faja no debe haber casas» |
| M6 | Idea 5, «En el mundo», título | «una antena de teléfonos pasó a mirar estrellas»: la fuente habla de una estación de comunicaciones por satélite y de un radiotelescopio «casi listo» | «Cerca de Huancayo hay una antena parabólica de 32 m» |
| M7 | Idea 5, La regla | «si es negativo, abre hacia el lado contrario» hacía a p negativa; los Datos ponen el menos aparte (lector) | «con signo menos, abre hacia el lado contrario» |
| M8 | Idea 5, Juega, Mira y La regla | Se pide comparar PF con PD y no había D ni rótulo de la directriz (lector) | Letra D en el pie y rótulo «directriz» |

## Menores
- Corregidas: la voz de la Predice 5 («¿Qué punto está a la misma distancia que la directriz?») no se entendía; en el ejemplo 14 de la idea 3, la «y» de «− 8 y − 4» salía coloreada; el ejemplo 8 de la idea 2 usa «en y = 2x + 7 la pendiente es 2» sin decir por qué (ahora lo dice); en «Mira» de la idea 5 faltaba el renglón entre igualar las distancias y x² = 4py; y todo lo barato del lector (ver su archivo).
- Sin corregir: (a) La regla de la idea 2 nombra los cortes con los ejes, que no salen en Juega ni en Mira (la frase se explica sola); (b) en la mesa `elipse-libre` un semieje va en violeta y el otro en turquesa (no se tocó por conservar las mesas); (c) la mesa 3D lleva la distancia en carmín (decisión 8 del constructor); (d) el problema p9 del papel viejo `geometria-analitica` pide un área por coordenadas, que esta unidad no enseña (trae su Dato); (e) los seis dibujos de «Lee» son de prueba.

## «En el mundo»: fuentes abiertas el 23 dic 2026
| Idea | Dato | URL | ¿Abierta? | Veredicto |
|---|---|---|---|---|
| 1 | El punto focal está entre los dedos (promedio de x e y); la distancia sale con hypot; escala = distancia actual entre la anterior | developer.android.com/reference/android/view/ScaleGestureDetector y el código en github.com/aosp-mirror/platform_frameworks_base | Sí, las dos | Correcto (`focusX = sumX / div`, `Math.hypot(spanX, spanY)`) |
| 2 | Pendiente mínima del orden de 0,5 %, salvo casos | portal.mtc.gob.pe … Manual.de.Carreteras.DG-2018.pdf, 303.03.01 | Sí (PDF) | Correcto, textual |
| 3 | Faja de 25 m para 220 kV, línea al centro | cdn.www.gob.pe/uploads/document/file/95751/RM_214_2011_DM.pdf, 219.B.2 y tabla 219 | Sí (PDF) | Dato correcto; se suavizó «no se puede construir» (M5) |
| 4 | Arco de 9,15 m desde el punto penal; 16,5 m y 11 m | theifab.com/laws/latest/the-field-of-play/ | Sí | Correcto, textual |
| 5 | Antena de 32 m en Sicaya, 3370 m, donada al IGP | astronomia.unam.mx/journals/rmxac/article/view/2017rmxac..49...59i | Sí | Correcto; la fuente no nombra Huancayo (Sicaya es un distrito de esa provincia) y el título se cambió (M6) |
| 6 | Reflector HM-3: a = 138 mm, c = 114 mm | pmc.ncbi.nlm.nih.gov/articles/PMC1994997 | Sí | Correcto; «por el agua» no está con esas palabras (el artículo usa los parámetros del agua) |

No quedó ninguna fuente sin abrir.

## Qué no comprobé
- En pantalla ancha, las ideas 4 a 6 y los ejemplos solo se capturaron (sin errores de página), no los miré. En oscuro no miré los ejemplos (no se capturaron).
- Después de las últimas correcciones de figura (rótulos (1; 1), (1; 3), C(1; −4), «directriz» y D) vi los de las ideas 2 y 5; el de C(1; −4) se movió una vez más y no se volvió a capturar.
- `herramientas/ecuaciones-ancho.js` a 390 px sí se corrió: 568 renglones, ninguna ecuación se corta.
- La práctica en todas sus semillas (tiene su camino aparte en `generador.test.js`); no corrí la suite entera ni `teoria.test.js` (los corre la sesión).

## Correcciones (23 dic)
Archivos: `contenido/teoria/geometria/geometria-analitica.js`, su `.test.js` (cinco pruebas «auditoría: …», que fallan con la versión del constructor) y `nucleo/kit/piezas/geo-lugar.js` (una planta del jardín, movida). No cambian títulos de ideas ni plantillas: no hace falta `npm run catalogo`.

## Decisiones para Gerson
1. Los seis dibujos de prueba de «Lee» (lancha, rampa, tubería, cabra, antena, jardín): el lector no reconoció el muelle, la isla, la tubería, la estaca ni las estacas del jardín sin el texto.
2. La división como fracción del camino, sin la fórmula de pesos (decisión 1 del constructor): leída de corrido se sigue sin saltos (Lee → 8 tramos → fracción → avances); el lector no se trabó ahí.
3. Igualar los colores de la mesa 3D y de `elipse-libre` con los de la unidad: decidido por la sesión no tocarlas.
4. La hipérbola y la ecuación de la tangente quedan fuera (decisiones 3 y 4 del constructor).

## Fallas de `app/` (solo anotadas)
- Un enunciado con dos fracciones grandes (ejemplo 14 de la idea 6) parte la suma en dos renglones.
- En los Datos, «|−7|» puede partirse después de la barra.
- «Arrastra los círculos» cuando hay uno solo.

## Reglas que propondría para el validador
| Regla | ¿Automática? |
|---|---|
| Una ficha de variable «y» después de «número + espacio» es la conjunción | Sí |
| La pista de una misión cumple `logrado` en el estado que describe | Parcial |
| Medidas de objetos generados: alto no mayor que el ancho en arcos y túneles | Sí, por tipo |
