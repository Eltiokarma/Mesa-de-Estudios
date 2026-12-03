# Propuesta de ideas: «Valor absoluto y ecuaciones con radicales» (`algebra.valor-absoluto-y-radicales`)

Etapa 12 del plan de calidad, rama «Ecuaciones e inecuaciones» de Álgebra (después de «Inecuaciones», calidad 2; la
siguen «Sistemas» y «Programación lineal») · método delegado (`docs/metodo/unidad/etapa-delegada.md`, con las lecciones
de `lecciones-e10-e11.md`) · 3 dic 2026

Gerson: delegaste el criterio, así que esta propuesta ya está aplicada. Lo que decidí sin ti está al final, en
«Decisiones tomadas (Gerson revisa después)». No encontré ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), `docs/teoria.md` (4e, 4f, 4h, 4i, 4j, 4k
y §5), las decisiones de `docs/etapa2/` a `docs/etapa5/`, la unidad anterior de la rama (`algebra.inecuaciones`: su
propuesta `docs/etapa11/propuesta-algebra.md`, su mapa, la idea 1 en código, su prueba propia, su auditoría y el informe
del lector en frío), la unidad actual entera (`contenido/teoria/algebra/valor-absoluto-y-radicales.js`, v0.2.0, cuatro
ideas), su ficha del catálogo, sus tres plantillas (`grafica-perillas`, `sistemas-ecuaciones`, `inecuaciones-planteo`,
las tres compartidas), la investigación de ChatGPT (`docs/investigacion/etapa12/algebra.valor-absoluto-y-radicales.md`,
por verificar), los errores documentados (`docs/investigacion/encargo-3/B-errores-algebra.md`, ficha BA08, y
`docs/investigacion/algebra-funciones-ideas-erroneas.md`, AL22 y AL23), las 6 preguntas de San Marcos de
`docs/datos/admision-unmsm.csv` y la prueba del curso. Vecinas: la idea `radicales` de «Exponentes y radicales» (enseña
√(x²) = |x| y que la raíz cuadrada no es negativa) y el mapa de «Números reales».

## Qué se pregunta en los exámenes

`docs/datos/admision-unmsm.csv` tiene **6 preguntas de San Marcos** (2022 a 2026-II) en esta unidad, todas de valor
absoluto; ninguna de radicales (la UNI sí los pide: CEPRE-UNI 2026-2, semana 4, según la investigación).

| Qué piden | Periodo | Idea |
| --- | --- | --- |
| Igualdad de dos valores absolutos, \|a\| = \|b\|, y usar sus soluciones (trampa: un solo caso) | 2024-I | 2 |
| Ecuación cuadrática en \|x\| | 2022 | 2 |
| Inecuación cuadrática en \|x − a\| y mayor entero | 2025-I | 3 |
| Inecuación con un valor absoluto dentro de otro (trampa: solo el de afuera) | 2025-II | 3 |
| Valor numérico con valor absoluto (trampa: olvidar las barras y dar un negativo) | 2025-II | 1 |
| \|a\| + \|b\| y \|a + b\|: cuándo son iguales (signos iguales) | 2026-II | 1 |

## 0. Diagnóstico de la teoría actual contra el contrato

`valor-absoluto-y-radicales.js` (v0.2.0, sin `calidad: 2`) tiene cuatro ideas (`distancia`, `casos-absoluto`,
`radical-ecuacion`, `radical-inecuacion`) y tres mesas con retos.
1. **Punto 1:** ninguna idea tiene objeto; todas juegan con la recta o los ejes.
2. **Regla 3 (jugar, después predecir):** el juego de la idea 1 deja elegir la distancia y pinta el «= r»; su Predice
   (|x − 1| ≤ 3) es otra relación pero la regla de la distancia ya está en el juego y en Lee. El juego de la idea 3
   compara los cuadrados de los dos lados y su voz pide «un x con cuadrados iguales y lados distintos»: enseña el
   candidato extraño antes de la Predice. El de la idea 4 deja poner k negativo, que es justo la Predice (≥ −2).
3. **Puntos 2, 3, 12 y 13:** sin misión, leyenda, aprendizaje, actividad, pregunta, datos ni ejemplos (0 de 60); glosario
   sin `simple` y con un ejemplo o ninguno.
4. **Notación:** intervalos «(a, b)», cuando el curso (Inecuaciones, Funciones, Trigonometría, San Marcos) usa ⟨a; b⟩.
5. **§5b:** solución verde junto al centro naranja; carmín para el candidato extraño.
6. **Orden y examen:** la inecuación con valor absoluto no tiene idea propia (está mezclada con la distancia), y no hay
   \|a\| = \|b\|, ecuación cuadrática en \|x\|, enteros de una inecuación ni ecuaciones con dos raíces. «Ahora tú» no
   llega a examen.

## 1. Las ideas, en orden

**Cinco ideas.** Las cuatro de hoy conservan su `id`; entra `inecuacion-absoluto` en el tercer lugar.

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `distancia` | Valor absoluto es distancia | \|u\| es la distancia de u al 0, nunca negativa; la distancia entre x y a es \|x − a\|, y las barras no se reparten en una resta. |
| 2 | `casos-absoluto` | Ecuación con valor absoluto | \|u\| = k tiene dos soluciones si k > 0, una si k = 0 y ninguna si k < 0; con x al otro lado, cada candidato se comprueba. |
| 3 | `inecuacion-absoluto` (nueva) | Inecuación con valor absoluto | Con k > 0, \|u\| < k es el tramo −k < u < k, y \|u\| > k son los dos tramos de afuera; los bordes entran con ≤ o ≥. |
| 4 | `radical-ecuacion` | Ecuación con radicales | Elevar al cuadrado puede traer candidatos de más: √u = v pide u = v² y además v ≥ 0; cada candidato se comprueba. |
| 5 | `radical-inecuacion` | Inecuación con radicales | Primero el dominio; con k ≥ 0, √u < k es 0 ≤ u < k²; con k negativo no se eleva: la raíz ya es mayor. |

## 2. Objeto de la primera pantalla (pieza nueva `alg-absoluto`, de prueba)

| Idea | Objeto (Lee, tarjeta 1) | Juego |
| --- | --- | --- |
| 1 | El termómetro de Juliaca en una madrugada de junio (−7 °C) | La recta: mover x y medir su distancia a un número fijo a (todo a la derecha del 0) |
| 2 | Un paradero en una avenida recta: el micro avisa que está a 300 m | La recta: el centro a y la distancia k > 0, y los números que la cumplen |
| 3 | La balanza de una envasadora: una bolsa de 1 kg de azúcar se acepta si se aparta menos de 10 g | La recta: probar números en \|x − 2\| < 3 o ≤ 3 |
| 4 | Una loseta cuadrada de 2025 cm² y su lado de 45 cm | Los ejes: los dos lados de √(x + 7) = x + 1 para cada x |
| 5 | Un terreno cuadrado de 400 m² y su lado de 20 m | Los ejes: la curva y = √(x − 1) bajo la recta y = k, con k positivo |

## 3. Misión de «Juega»

1. Deja x a la izquierda de a, a distancia 3 de a (a = 3 y x = 0, o a = 4 y x = 1).
2. Haz que las soluciones sean −1 y 5 (a = 2, k = 3).
3. Halla el mayor número que cumple \|x − 2\| ≤ 3 (x = 5).
4. Halla el x con el que los dos lados valen lo mismo (x = 2).
5. Haz que la solución sea [1; 5⟩ (k = 2).

## 4. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (código, respaldo) |
| --- | --- | --- | --- |
| 1 | a = 2 y x = −3: ¿cuánto vale \|x − a\|? | 5 | −5 (TAL-DIST-NEGATIVA), 1 (AL22: \|x\| − \|a\|, parcial), 3 (TAL-DESDE-CERO) |
| 2 | \|x − 2\| = −3 | ∅ | {−1; 5} (TAL-NEGATIVO: abre los casos sin mirar el signo), {−1} (AL22: quita las barras), {−5; 1} (NR6: centro con el signo cambiado) |
| 3 (nueva) | \|x − 1\| > 3 | ⟨−∞; −2⟩ ∪ ⟨4; +∞⟩ | ⟨−2; 4⟩ (TAL-EXTERIOR), ⟨4; +∞⟩ (AL22), {−2; 4} (TAL-FRONTERAS; documentado en Altarawneh y Alkhateeb 2024 según la investigación, sin verificar: hipótesis) |
| 4 | √(x + 6) = x; al cuadrar salen 3 y −2 | {3} | {−2; 3} y {−2} (TAL-EXTRANA), ∅ (TAL-DESCARTA) |
| 5 | √(x − 1) ≥ −2 | [1; +∞⟩ | ℝ (TAL-DOMINIO), [5; +∞⟩ (TAL-CUADRAR), ∅ (TAL-NEGATIVO) |

Las Predice 4 y 5 conservan pregunta, correcta e ids de opción (cambia la escritura del intervalo de la 5). Las 1 y 2
cambian: van en `cambian` del avance.

## 5. Tabla de letras y símbolos (va en `letras`)

| Letra | Significado (uno solo en la unidad) |
| --- | --- |
| x | la incógnita; en los juegos, el número que se mueve o se prueba |
| a | el número fijo desde el que se mide la distancia (el centro) |
| k | el número con que se compara: la distancia pedida, el límite o el otro lado de la raíz |
| u | lo que está dentro de las barras o de la raíz |
| v | el otro lado de una ecuación con raíz, √u = v |
| w | otra expresión dentro de barras, en \|u\| = \|w\| |
| p, q | números de un ejercicio, como en \|x − p\| + \|x − q\| |
| t | en «En el mundo» de la idea 2, la hora del día |
| N, n | en «En el mundo» de la idea 5, los envases del lote y los que se abren |

## 6. Mapa de colores por magnitud (§5b)

- **violeta (c-f):** la incógnita x, los candidatos y el conjunto solución: lo que se busca (como en Inecuaciones);
- **naranja (c-o):** el centro a, y en las ideas 4 y 5 el lado con la raíz, √u (la curva);
- **turquesa (c-i):** k, la distancia o el límite con que se compara, y en las ideas 4 y 5 el otro lado (la recta);
- **tinta:** los signos, los números que no cumplen y los candidatos descartados. **Ni carmín ni verde** (antes: verde
  la solución junto al naranja, carmín el candidato extraño). Lo comprueba la prueba propia.

## 7. Práctica: qué existe y qué falta por idea

Hoy la unidad tiene tres plantillas compartidas y viejas: `grafica-perillas` (escena de funciones), `sistemas-ecuaciones`
y `inecuaciones-planteo`. Ninguna separa las ideas. Se crea **`valor-absoluto-practica`** (formato «predicciones»,
`TIPOS_POR_IDEA`, tres o cuatro tipos por idea) y las tres viejas pasan a «Más mesas del tema» (`rehacer` para esta
unidad), con `unidades` en cada problema de su papel (ya lo tenían).

| Idea | Tipos |
| --- | --- |
| 1 | distancia (1) · evaluar (2; San Marcos 2025-II) · sin-barras (2) · dos-barras (3) |
| 2 | lineal (1) · dos-modulos (2; San Marcos 2024-I) · con-x (2) · cuadratica-abs (3; San Marcos 2022) |
| 3 | adentro (1) · afuera (2) · k-especial (2) · enteros (3; San Marcos 2025-I) |
| 4 | raiz-constante (1) · extrana (2) · aislar (2) · dos-raices (3) |
| 5 | menor (1) · mayor (2) · negativo (2) · dos-raices-ineq (3) |

## 8. Datos del mundo («En el mundo», uno por idea; buscados en la web el 3 dic)

1. **El año 0 de los astrónomos.** Los historiadores pasan del año 1 a. C. al 1 d. C.; Jacques Cassini (*Tables
   astronomiques*, 1740) numeró 0 al 1 a. C. y −1 al 2 a. C., y así la distancia entre dos años es \|x − a\| (ISO 8601 usa
   esa numeración). Pregunta: del 1 de enero del 5 a. C. al del 5 d. C. → 9 años (no 10). Verificado en resúmenes
   (Wikipedia, IMCCE); se dice «la tradición atribuye» porque La Hire ya lo usó en 1702.
2. **Las dos sombras de Vitruvio.** *De architectura*, libro I, cap. 6: se marca la punta de la sombra de una varilla en
   la mañana, se traza una circunferencia y se marca de nuevo en la tarde, cuando la sombra vuelve a tocarla; el norte
   queda en medio. \|t − 12\| = 2 da 10 y 14. Pregunta: 8 y 30 de la mañana → 3 y 30 de la tarde. Verificado en la
   traducción de Morgan (Perseus).
3. **La tensión de la casa.** NTCSE (D. S. 020-97-EM): la tensión en baja tensión urbana puede apartarse hasta ±5 % de la
   nominal (220 V → de 209 a 231 V) y la energía es de mala calidad si se sale por más del 5 % del periodo de medición;
   la NTCSER (R. D. 016-2008-EM/DGE) da ±7,5 % en zonas rurales. Pregunta: 205 V en una casa rural → sí cumple. El ±5 % y
   el ±7,5 % están en una presentación de Osinergmin y en el texto citado por FAOLEX; no se pudo abrir el PDF de la norma
   desde esta sesión: queda para el auditor.
4. **Los monos de Bhaskara.** *Bijaganita* (siglo XII), trad. de Colebrooke (1817): la quinta parte de una manada menos
   tres, al cuadrado, entró en una cueva y quedó un mono a la vista; la ecuación da 50 y 5, y Bhaskara descarta 5
   porque la quinta parte menos tres sería negativa. Pregunta propia: (x/4 − 2)² + 3 = x da 4 y 28 → 28. Verificado
   solo en resúmenes secundarios: se dice con cautela («según la traducción de Colebrooke»).
5. **El plan n = 1 + √N de la OMS.** Guía de muestreo de productos farmacéuticos (Serie de Informes Técnicos 929, 2005,
   anexo 4): con material parejo y proveedor confiable se abren n = 1 + √N envases de un lote de N. Pregunta: abrir a lo
   más 16 → lotes de hasta 225. Verificado en la ficha de la OMS (los planes n, p y r) y en una guía secundaria (la
   fórmula); el PDF no se pudo abrir desde esta sesión.

Descartados por repetidos: el paso cenital del Sol (Trigonometría), la tablilla YBC 7289 (dos historias), las encuestas
(dos unidades).

## 9. Riesgos de orden (`requiere`)

- La unidad pide `algebra.inecuaciones` (intervalos ⟨a; b⟩, sentido, «y»/«o», puntos críticos) y, por las raíces,
  **se agrega `algebra.exponentes-y-productos-notables`** a su `requiere` (enseña √a como lado y √(x²) = \|x\|). Las
  dos van antes en el árbol; no hay ciclo.
- Las cuadráticas que salen al cuadrar se resuelven factorizando (x + m)(x + n), con la identidad en los datos
  (unidad «Ecuaciones de primer y segundo grado», que está en la cadena).
- Funciones (gráfica de \|x\| y de √x) no entra: los ejes se usan como en Inecuaciones, con dos lados que se comparan.

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas, sin partir.** Entra `inecuacion-absoluto` (dos preguntas de San Marcos y un tema del catálogo que
   hoy no tiene idea propia). *Descartadas:* las seis ideas de ChatGPT (separa «raíz principal», que ya enseña la idea
   `radicales` de Exponentes y radicales, y «varias raíces», que aquí va como caso de examen de la idea 4) y dejar la
   inecuación mezclada con la distancia.
2. **Los juegos ya no enseñan la Predice:** el de la idea 1 no cruza el 0 (todo a la derecha del 0; la Predice cruza);
   el de la idea 2 solo deja distancias positivas (la Predice pide −3); el de la idea 3 prueba «< 3» y «≤ 3» (la Predice
   pide «> 3»); el de la idea 4 compara los dos lados sin cuadrarlos (antes la voz pedía el candidato extraño); el de la
   idea 5 solo deja k positivo (la Predice es ≥ −2).
3. **Se conservan dos Predice** (radicales, pregunta, correcta e ids); las de `distancia` y `casos-absoluto` cambian
   (la vieja de la idea 1, \|x − 1\| ≤ 3, es ahora tema de la idea 3; la de la idea 2, \|2x − 1\| = x − 4, pasa a «Así se
   resuelve» y a «Ahora tú»). El avance: `REHECHAS_E6` con `cambian: ['distancia', 'casos-absoluto']` y quien terminó
   las cuatro de antes conserva «Ya la estudié» (`estudiadaVA`).
4. **Colores:** x y la solución violeta, el centro naranja, k turquesa (como los bordes de Inecuaciones), y en las raíces
   la curva naranja y la recta turquesa; ni carmín ni verde. El candidato que no cumple va hueco y en tinta (un círculo
   hueco «no entra», como en Inecuaciones).
5. **Intervalos con ⟨a; b⟩** y conjuntos con {−1; 5}, ∅ y ℝ, como Inecuaciones.
6. **Las tres escenas viejas** pasan a «Más mesas del tema» con `rehacer` para esta unidad.
7. **Requisito nuevo** `algebra.exponentes-y-productos-notables` (raíz cuadrada, √(x²) = \|x\|). *Descartado:* repetir
   esa idea aquí.
8. **Hechos de «En el mundo»** de calendario, arquitectura, electricidad, historia y salud. Dos (Bhaskara y la OMS) se
   verificaron en fuentes secundarias y van con cautela.
9. **Ítems de la prueba:** dos a la reserva (`va-01`, la suma de las soluciones de \|px + q\| = \|rx + s\|; `va-02`, los
   enteros de \|px − q\| ≤ k), con la práctica nueva.

## Cambios (3 dic, notas de la sesión sobre la idea 1 y revisión de capturas)

- **Reglas sin igualdades en el párrafo** (las cinco ideas): el texto dice la regla en palabras y las igualdades van en
  la ecuación, una por renglón. La regla de la idea 1 trae los dos casos (x ≥ a y x < a) y el caso numérico; la de la
  idea 4, √u = v ⇔ u = v² y v ≥ 0; la de la idea 5, √u < k ⇔ 0 ≤ u < k². Mira de la idea 1 suma un paso: restar las
  distancias al 0 no da la distancia (|−3| − |2| = 1 ≠ 5).
- **«Vale si» con solo lo que tiene que cumplirse** en las cinco reglas; las propiedades pasaron al texto o a Mira.
- **Figuras de Predice que no dejan medir ni ver la respuesta:** idea 1, la recta solo con −5, 0 y 5 y los puntos
  rotulados «x = −3» y «a = 2»; idea 4, solo los candidatos −2 y 3 en el eje (con las dos curvas se veía el corte en 3);
  idea 5, solo la recta y = −2 (con la curva se veía que siempre queda arriba). Decidido por la sesión.
- Las manijas de los juegos 2 y 4 van fuera de los puntos de color (debajo de la recta; en el eje x).

## Cierre (3 dic, auditor y lector en frío)

Detalle en `rutinas/auditoria/algebra.valor-absoluto-y-radicales.md` y `rutinas/frio/algebra.valor-absoluto-y-radicales.md`.
Lo que cambia de esta propuesta:
- **§8.3 (NTCSE):** el ±7,5 % para redes secundarias urbano-rurales y rurales está en la misma NTCSE, numeral 5.1.2; la
  fuente ya no cita la NTCSER. La medición de tensión dura por lo menos una semana (decía «un mes»).
- **§8.4 (Bhaskara):** el 5 cumple (x/5 − 3)² + 1 = x; lo descarta la historia, no el cuadrado. El hecho lo dice así y lo
  escribe con raíz, x/5 − 3 = √(x − 1), donde el 5 sí es extraño; la pregunta va con x/4 − 2 = √(x − 3) (28; el 4 es
  extraño). Decidido por la sesión, Gerson revisa después.
- **§8.1 (Cassini):** Cassini llamó 0 al 1 a. C.; los negativos son la escritura de hoy, y La Hire (1702) lo usó antes.
- **Práctica, `cuadratica-abs`:** un |x| negativo y otro positivo o 0 (antes casi solo salían 0 y 1 soluciones).
- **«Ahora tú» de las ideas 2 y 4:** una variante por semilla, la misma que su «Así se resuelve».
- **Dibujos de prueba:** losetas iguales, terreno sin árbol y uno nuevo, las sombras de Vitruvio.
