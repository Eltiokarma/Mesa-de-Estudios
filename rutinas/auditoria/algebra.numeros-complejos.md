# Auditoría de contenido: «Números complejos» (algebra.numeros-complejos)

10 dic 2026. Auditor externo (cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la
unidad. Revisé los 13 puntos del contrato, `docs/molde-unidad.md` §10 y `docs/metodo/unidad/lecciones-e10-e11.md` en las
seis ideas. Decisiones del constructor: `docs/etapa16/propuesta-algebra.md` (§10). Lo que vio el lector en frío está en
`rutinas/frio/algebra.numeros-complejos.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/numeros-complejos.js` (sin `calidad: 2`): las 6 ideas con sus momentos, los 90
  ejemplos, «Ahora tú» y «Así se resuelve» en 200 semillas por idea, el glosario y los seis «En el mundo».
- La pieza `nucleo/kit/piezas/alg-complejo.js` y su prueba.
- La práctica `plantillas/complejos-practica/` (15 tipos, `casos.json`, `papel.json`) y los ítems `nc-01` y `nc-02` de
  `catalogo/pruebas/algebra.json`.
- La app a 390 px (`--entera --lector`, 139 capturas, y 48 capturas finales de los momentos), servidor propio en el
  puerto 4712. `ecuaciones-ancho.js`: «todo cabe» (62 pantallas, 497 renglones).
- Validador con `calidad: 2` simulado en 400 semillas: 0 hallazgos antes y después de las correcciones.

**Cuentas.** Rehechas con scripts propios en `/tmp/claude-0/s/373945784915/scratchpad/algebra/aud/`, sin el código de la
unidad y sin `_v`: `rehacer.py` lee los números **del texto que ve el alumno** (a + bi con raíces y fracciones, r cis θ,
«Centro … y radio …»), resuelve con la aritmética compleja de Python (potencias por multiplicación, raíces comprobadas
elevando, extremos del disco con |z₀| ± R, igualdad resolviendo el sistema 2 × 2) y compara cada opción.
- **Teoría:** 2 400 preguntas («Ahora tú» y «Así se resuelve», 200 semillas × 6 ideas, los 18 tipos): 2 400 cuadran
  con una sola opción buena, 0 fallas. Un distractor a menos del 2 %: 3√7 junto a √65 (|8 − i|, restar los cuadrados).
- **Ejemplos:** los 90 rehechos a mano (los 30 de nivel 3 con cada alternativa y su explicación). Todos cuadran.
- **Predice:** 7 − 2 = 5 y −2 − (−2) = 0 (5; 5i, 5 − 4i, 9 − 4i); 1 · i · i = −1 (1, 2i, −i); (4 + i)(4 − i) = 17
  (15 = 16 − 1, 15 + 8i = (4 + i)², √17); 6 ÷ 2 = 3 y 150° − 30° = 120° (4 = 6 − 2, 5° = 150 ÷ 30, 180° = 150 + 30);
  cuatro raíces de u⁴ = 1; circunferencia de centro 2 + i y radio 3.
- **En el mundo:** 4 · 4 = 16 y 8 · 8 = 64; Mandelbrot con c = i: i, −1 + i, −i, −1 + i…; √(60² + 80²) = 100;
  3 > 2; cis 0° + cis 120° + cis 240° = 0 y 360° ÷ 6 = 60°; √145 ≈ 12,04 > 12.
- **Práctica:** 3 600 problemas leídos del texto (600 semillas por idea): 3 600 cuadran, 0 fallas; dos distractores a
  menos del 2 % (3√7 junto a √65; 10 junto a √104). Papel: los 8 a mano. `nc-01` y `nc-02`: las 16 opciones a mano.

**Hechos de «En el mundo».** No pude abrir `igp.gob.pe` (la red de la sesión no lo deja). La búsqueda web muestra
reportes vulcanológicos diarios del IGP (18 sep 2023, 2 dic 2023, 19 abr 2024) con la recomendación de no acercarse a
menos de 12 km del cráter del Sabancaya: se cambió «en sus reportes de los últimos años» por «en sus reportes de 2023 y
2024», con la fuente fechada. Steinmetz 1893 (Congreso Internacional de Electricidad, Chicago) confirmado en fuentes
secundarias y en el prefacio de su libro de 1897. QAM de 16 y 64 puntos en IEEE 802.11a/g, Mandelbrot 1980, Cooley y
Tukey 1965 y la trifásica son hechos de libro: los di por buenos sin abrir el PDF.

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 10, 13 | idea 3, «En el mundo» | «La corriente de los enchufes cambia de sentido 60 veces por segundo»: con 60 Hz cambia 120 veces. Enseña algo falso. | «En el Perú, la corriente de los enchufes da 60 idas y vueltas por segundo: es alterna». |

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 2, 13 | idea 3, Lee (tarjeta «El módulo») | La ecuación es |3 + 4i| = 5: la misión pide «módulo 5 fuera de los ejes». Lee resuelve la misión. | |5 + 12i| = 13. |
| M2 | 2, 13 | idea 6, Lee (tarjeta «Restar es medir») | (4 + 3i) − (1 − i) = 3 + 4i, |3 + 4i| = 5: es justo la misión (z a distancia 5 de 1 − i sin compartir partes) y el ejemplo 6.1. | (7 + 7i) − (1 − i) = 6 + 8i, |6 + 8i| = 10. |
| M3 | 13 | ejemplos 2.11 y 2.14 | Datos: «(x²)⁴ = x⁸» en (1 + i)⁸ y «(x²)³ = x⁶» en (1 − i)⁶: el paso de partir el exponente viene hecho. | La propiedad con otros exponentes: (x³)² = x⁶ y (x³)⁴ = x¹². |
| M4 | 13 | ejemplo 4.9 | El resuelto usa −90° + 360° = 270° y Datos no trae cómo se lleva un argumento negativo a 0°–360°. | Dato «Un argumento negativo se lleva entre 0° y 360° sumando 360°». |
| M5 | 5 (§5b) | idea 3, Predice, Mira y regla | z̄ en turquesa (el color de w), violeta en el juego; en la regla, w también turquesa (lector: «pensé que w era el conjugado»). | z̄ en violeta en todas; los catetos de la Mira, en tinta. |
| M6 | 13 | práctica, tipos `potencia-i` y `binomio` | El enunciado decía «Las potencias de i se repiten cada cuatro.» y «El cuadrado de 1 + i es un imaginario puro.»: el método en el enunciado. | «Una potencia de i con exponente n.» y «z = 1 + i. ¿Cuánto vale zⁿ?». Papel regenerado. |
| M7 | 1, 8 | idea 4, Juega | Ventana ±5 para flechas de largo 1 a 4: z, w, z · w y 75° encimados junto al origen. | Ventana [−4,5; −2,5] × [4,5; 4,5] (37 % más grande) y el arco a 24 px. |
| M8 | 3 | idea 4, regla | «radianes» y «r·eⁱᶿ» sin presentar. | La regla dice que es otra escritura, con θ en radianes, «otra unidad: π rad = 180°». |
| M9 | 18 | voces de «Ahora tú» (ideas 2, 3 y 6) | «Distribuye, y cambia i²» en una potencia de i; «El conjugado solo cambia un signo» en un módulo; «El centro es lo que se resta a z» lleva a 1 + 5i en |z − 1 + 5i|. | Voces que sirven a todos los tipos («Cada i es un cuarto de vuelta, e i² = −1»; «Escribe la resta como z − (centro)…»). |

### Baja

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| B1 | 10 | idea 3, «En el mundo» | Ventilador de 50 Ω a 220 V: 4,4 A, casi 1 kW. | 300 y 400 Ω, módulo 500 Ω (0,44 A). |
| B2 | 19 | idea 6, «En el mundo» | «En sus reportes de los últimos años» sin fecha comprobada. | Reportes de 2023 y 2024, fuente con fechas. |
| B3 | 10 | idea 5, «En el mundo» | «el cable de retorno puede ser delgado»: en alta tensión no hay cable de vuelta; «de módulo 1» como si fuera la medida. | «la línea no necesita un cable de vuelta»; «las tres del mismo módulo; tomándolo como 1…». |
| B4 | 15 | «Ahora tú» idea 3 y práctica | 3√7 junto a √65 (1,6 %) y 10 junto a √104 (1,9 %). | El generador descarta esos casos (teoría y práctica), con prueba. |
| B5 | 1 | idea 1, Juega al abrir | z = 1 + i y w = 1 + 2i casi en la misma recta: w tapada por z + w. | Abre en z = 3 + i. |
| B6 | 13 | ejemplo 4.14 | Mezcla opciones polares y binómicas sin decir en qué forma se responde. | «…, en forma binómica?»; −4 (4 cis 180°) y −6 + 6√3 i (12 cis 120°, sin dividir entre 3), con su cuenta. |
| B7 | 15 | ejemplo 6.11 | «2π resta los radios antes de elevar y olvida un factor» no da su cuenta. | «π·(4 − 2) = 2π». |

## Lo que está bien y hay que copiar al molde
- La pieza coloca los rótulos sola y descarta el número de eje que pisaría algo; con una prueba numérica de encuadre.
- La Predice de cada idea pregunta lo que el juego no muestra (resta tras la suma, i² tras i, z · z̄ tras z̄, división
  tras el producto, u⁴ tras u³, la figura tras la distancia).
- Las explicaciones de «Ahora tú» empiezan por «Bien …» y terminan con el valor de su opción.
- El recálculo propio de la prueba de la unidad lee cada opción de su texto.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `lee-mision` | Ninguna ecuación de Lee cumple la misión de su juego (se evalúa `mision.logrado` con los números de Lee). | Sí, cuando la misión es sobre valores que aparecen en Lee como «a + bi». Aquí, como prueba propia. |
| `dato-exponente` | Un dato de propiedad («(x²)⁴ = x⁸») no repite los exponentes de la pregunta. | Sí, comparando exponentes. Prueba propia en la unidad. |
| `voz-por-tipo` | La voz de «Ahora tú» no nombra una operación que algún tipo de la idea no usa. | No: necesita saber qué usa cada tipo. A mano. |
| `enunciado-metodo` | El enunciado de la práctica no trae una frase de método («se repiten», «es un imaginario puro»). | Parcial, con lista de frases. Prueba propia en la práctica. |

## Correcciones (10 dic)
Todas las de arriba, cada una con su prueba (fallan con la versión del constructor):
`contenido/teoria/algebra/numeros-complejos.test.js` (Lee sin la misión, z̄ violeta, Datos sin el paso, «En el mundo»,
voces, distractores a más del 2 %) y `plantillas/complejos-practica/generador.test.js` (enunciado sin método,
distractores a más del 2 %). Además, del lector (ver `rutinas/frio/algebra.numeros-complejos.md`): números del eje real
que faltaban (la pieza prueba el otro lado del eje), el molinete con su aspa de antes, el aspersor reconocible, la figura
de Mandelbrot, la flecha u² y su leyenda, y los ejemplos 2.3, 2.8, 2.14, 3.8, 3.14, 5.14 y 6.14.

Rehecho tras corregir: validador con `calidad: 2` en 400 semillas (0), `rehacer.py` (2 400 de 2 400), práctica (3 600
de 3 600, ningún distractor a menos del 2 %), `ecuaciones-ancho.js` (todo cabe), pruebas de la unidad, la pieza, la
práctica, `catalogo/pruebas/pruebas.test.js` y `nucleo/avance.test.js` en verde.

**Decidido por la sesión, Gerson revisa después:**
- **Laboratorio:** la unidad queda sin mesas. Las seis ideas ya tienen su juego con misión sobre la pieza nueva, y la
  escena vieja sigue en «Más mesas del tema» con `rehacer`. Rehacer mesas (por ejemplo, una de regiones con varios
  discos) puede esperar a la ronda de laboratorios.
- Los objetos de Lee (mapa, molinete, cerro, radar, rueda, aspersor) siguen como dibujos de prueba.
- El radio del Sabancaya se presenta con las fechas de los reportes vistos (2023 y 2024); si el IGP cambia el radio antes
  de publicar, se actualiza.
