# Propuesta de ideas: Óptica geométrica

Unidad: `fisica.optica-geometrica`. Curso: Física. Etapa 19. Fecha: 23 de diciembre de 2026. Método delegado
(`docs/metodo/unidad/etapa-delegada.md` y `lecciones-e10-e11.md`): Gerson delegó el criterio y revisa después.

No hay CONFLICTO CRÍTICO con lo publicado ni con una decisión escrita de Gerson. Un aviso que no llega a conflicto: las
mesas del laboratorio que ya están en la rama (la vela 3D y el banco libre) pintan dₒ en carmín y dᵢ en verde, que es el
par que el molde §5b prohíbe juntar. El laboratorio no se toca en esta etapa; las ideas usan el mapa de colores de la
sección 5 y el choque queda como pregunta para la cuenta B.

## 0. Diagnóstico y alcance

La unidad publicada (versión 0.1.0, sin `calidad: 2`) tiene seis ideas: `snell`, `reflexion-total`, `espejo-plano`,
`espejo-concavo`, `lente-delgada` y `fabricante`. Sus figuras son esquemas de rayos sin objeto: ninguna primera pantalla
muestra una pecera, una linterna o una lupa. Le falta casi todo el contrato: sin «Lee», misión, leyenda, ejemplos, «En el
mundo», «Así se resuelve», `datos`, `letras` ni glosario con `simple`. Cosas que se arrastran: varias Predice se leían en
el dibujo del juego (el rayo ya mostraba hacia dónde se doblaba); la ecuación del fabricante no decía qué signo lleva una
cara cóncava; la reflexión no tenía su regla, aunque el título la nombraba; y el ángulo crítico se pedía sin decir que
solo existe cuando la luz pasa a un medio de índice menor.

**Qué preguntan.** San Marcos, 2019-I a 2027-I (`docs/datos/admision-unmsm.csv`): ocho preguntas de la unidad. Tres son
de Snell (dos ensayos con la trampa de invertir los índices; el índice leído con transportador, con la trampa de medir
desde la superficie; rapideces con la trampa de invertir la relación entre rapidez e índice), una del ángulo límite (la
distancia a la que un objeto sumergido deja de verse), una de la imagen de un espejo cóncavo (objeto entre el foco y el
espejo) y tres de espejos convexos (imagen; usar R como si fuera f; dar f positiva a un convexo). La UNI (semana 19)
pide Snell, el ángulo crítico, espejos esféricos, lentes delgadas, el fabricante y la potencia en dioptrías.

**Alcance.** Seis ideas, con los mismos seis ids y en el mismo orden, porque las mesas del laboratorio las nombran. Las
seis cambian su Predice: la unidad entra en `REHECHAS_E6` sin sumar ni quitar ideas. La mesa `fabricante` usaba el juego
viejo de la idea 6; se le copia ese juego tal cual para que la mesa no cambie.

## 1. Ideas en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `snell` | Reflexión y refracción | La luz reflejada sale con el mismo ángulo; la que pasa cumple n₁ · sen θ₁ = n₂ · sen θ₂, con ángulos medidos desde la normal. |
| 2 | `reflexion-total` | Ángulo crítico y reflexión total | Al pasar a un medio de menor índice, desde sen θc = n₂ / n₁ la luz ya no sale: se refleja toda. |
| 3 | `espejo-plano` | Espejo plano | La imagen está tan detrás del espejo como el objeto delante, es derecha, virtual y del mismo tamaño. |
| 4 | `espejo-concavo` | Espejos esféricos | 1/f = 1/dₒ + 1/dᵢ con f = R/2; el cóncavo tiene f positiva y el convexo, negativa; m = −dᵢ / dₒ. |
| 5 | `lente-delgada` | Lentes delgadas | La lente cumple la misma ecuación; la imagen real queda al otro lado y la divergente tiene f negativa. |
| 6 | `fabricante` | Fabricante y dioptrías | La forma y el material fijan el foco: 1/f = (n_L/n_M − 1)(1/R₁ + 1/R₂); P = 1/f en dioptrías. |

`requiere` sigue en `fisica.magnitudes-y-vectores`. El índice n = c / v se presenta en «Lee» de la idea 1, porque la
ficha no pide antes la unidad de ondas electromagnéticas. Las razones trigonométricas que usa la unidad (37°, 53°, 30°,
60°) van dichas en Datos con su valor.

## 2. Primera pantalla y objeto

| Idea | Objeto que se ve | Qué se mueve |
| --- | --- | --- |
| 1 | Un puntero láser que apunta a la superficie de una pecera | El ángulo del láser y el medio de abajo (agua, vidrio o diamante) |
| 2 | Una linterna en el fondo de una piscina, alumbrando hacia arriba | El ángulo de la linterna, sin llegar al ángulo crítico |
| 3 | Una vela delante de un espejo plano | La distancia de la vela al espejo |
| 4 | Una vela delante de un espejo cóncavo de maquillaje | La distancia de la vela al espejo |
| 5 | Una vela delante de una lupa, con una pantalla al otro lado | La distancia de la vela a la lupa |
| 6 | Una lente de anteojos vista de canto, con un haz de rayos paralelos | El radio de las caras y el índice del vidrio |

Los objetos son dibujos de prueba en SVG (pieza nueva `fis-optica`, marcada con `data-prueba`), como pide
`docs/plan-calidad.md` M4. Las ideas 3 a 5 usan el banco óptico que ya existe (`fis-banco-optico`), con los colores de la
sección 5 pasados por `colores`.

## 3. Misiones

| Idea | Misión | Se logra cuando |
| --- | --- | --- |
| 1 | Haz que el rayo dentro del agua forme 30° con la normal. | θ₂ entre 29° y 31° con agua (θ₁ ≈ 42°) |
| 2 | Haz que la luz salga casi rozando la superficie del agua. | θ₂ ≥ 80° |
| 3 | Deja la vela a 16 cm de su propia imagen. | dₒ = 8 cm |
| 4 | Logra una imagen real del mismo tamaño que la vela. | dₒ = 20 cm con f = 10 cm |
| 5 | Forma la imagen de la vela a 30 cm de la lupa. | dₒ = 15 cm con f = 10 cm |
| 6 | Arma una lente de 5 dioptrías. | n = 1,5 y R = 20 cm |

Ningún `bien` de misión dice el valor del control que la logra.

## 4. Predicciones y errores

| Idea | Pregunta | Correcta | Distractores y su origen |
| --- | --- | --- | --- |
| 1 | La luz sale del agua (n = 4/3) al aire formando 37° con la normal. ¿Con qué ángulo sale? | Se aleja de la normal: unos 53° | 37°, no se desvía (R5, 56,8 %); unos 27°, se acerca como al entrar (R3); no sale del agua (R4, 13,6 %) |
| 2 | La linterna sumergida apunta a 60° de la normal. ¿Qué pasa con la luz? | No sale: se refleja toda hacia el agua | Sale rasante a 90° (RT-RASANTE, hipótesis); sale un poco más abierta, porque siempre sale algo (RT-SIEMPRE, hipótesis); sale a 60° sin desviarse (R5) |
| 3 | Martina se ve de la cintura para arriba y retrocede dos pasos. ¿Qué parte de su cuerpo ve ahora? | La misma parte | Se ve entera (S7, 70 %); ve menos de su cuerpo (hipótesis); depende del tamaño del espejo y no de la distancia, pero cambia (hipótesis) |
| 4 | Con la vela a 20 cm, la imagen sale del mismo tamaño. Sin mover la vela, se cambia el espejo por otro más curvo, de f = 5 cm. ¿Qué pasa con la imagen? | Se acerca al espejo y se achica (dᵢ ≈ 6,7 cm, m = −1/3) | Se acerca y crece (EC-CRECE, hipótesis); pasa detrás y queda derecha (EC-VIRTUAL, hipótesis); no cambia porque la vela no se movió (EC-SOLODO, hipótesis) |
| 5 | Tapas la mitad de arriba de la lupa con una cartulina. ¿Qué pasa con la imagen en la pantalla? | Se ve entera, pero más tenue | Solo se ve la mitad (E1, 66 %); desaparece (hipótesis); se ve entera e igual de brillante (hipótesis) |
| 6 | La lupa de f = 10 cm (n = 1,5) se sumerge en agua (n = 4/3). ¿Cuánto mide ahora su foco? | Se alarga a 40 cm | Sigue en 10 cm (FAB-AIRE, hipótesis); se acorta a 7,5 cm (FAB-INVERSA, hipótesis); la lente pasa a ser divergente (FAB-DIVERGE, hipótesis) |

Los códigos R, S y E son del repo: `docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md` (refracción),
`docs/investigacion/optica-espejos-esfericos.md` (espejos) y `docs/investigacion/optica-ideas-erroneas.md` (lentes).
Los marcados como hipótesis son de diseño y salen de las trampas de San Marcos.

La Predice 4 cambió el 23 dic: la mesa de la vela del laboratorio (Mesa 3D, caso «Espejo de aumento») muestra como
caso propio la vela dentro del foco, a 6 cm de un cóncavo de f = 10 cm, y la Predice de antes preguntaba justo eso. La
mesa no se toca. La vela dentro del foco queda en «Mira» (paso 4) y en los ejemplos (la cara en el espejo de
maquillaje); S5 y S3 ya no son distractores de la Predice.

## 5. Letras, convenciones y colores

| Letra | Qué es | Color |
| --- | --- | --- |
| θ₁ | Ángulo de incidencia, medido desde la normal | naranja |
| θ₂ | Ángulo de refracción, medido desde la normal | turquesa |
| θc | Ángulo crítico | carmín |
| n, n₁, n₂ | Índice de refracción (sin unidades) | tinta |
| v, c | Rapidez de la luz en el medio y en el vacío | tinta |
| dₒ | Distancia del objeto al espejo o la lente | naranja |
| f | Distancia focal | turquesa |
| dᵢ | Distancia de la imagen | violeta |
| R, R₁, R₂ | Radio de curvatura | tinta |
| hₒ, hᵢ, m | Alturas y aumento | tinta |
| P | Potencia de la lente, en dioptrías | violeta |
| n_L, n_M | Índice de la lente y del medio que la rodea | tinta |

Convenciones: la luz va de izquierda a derecha en el banco; dₒ es positiva; f > 0 en el espejo cóncavo y en la lente
convergente, f < 0 en el convexo y en la divergente; dᵢ > 0 es imagen real y dᵢ < 0, virtual; m < 0 es imagen
invertida. Fabricante: R positivo en una cara convexa, negativo en una cóncava, y la cara plana no suma (1/R = 0). Es
la forma que usan las academias; la taxonomía de la UNI la escribe con un signo menos y otra convención de R. La
potencia P = 1/f exige f en metros.

## 6. Ejemplos y práctica

Cada idea lleva 15 ejemplos (cinco por nivel). Práctica nueva `plantillas/fis-optica/`, con tres tipos por idea:

| Idea | Tipos |
| --- | --- |
| 1 | `snell-angulo` (θ₂ con índices y senos de tabla), `snell-indice` (n leído con el transportador), `snell-rapidez` (v en el medio o n con rapideces) |
| 2 | `critico-angulo` (θc), `critico-indice` (n a partir de θc), `critico-circulo` (radio del círculo de luz, R = h · tan θc) |
| 3 | `plano-distancia` (distancia entre objeto e imagen al moverse), `plano-altura` (espejo mínimo H/2), `plano-rapidez` (rapidez de la imagen respecto del objeto) |
| 4 | `espejo-imagen` (dᵢ de un cóncavo), `espejo-convexo` (dᵢ de un convexo dado R), `espejo-altura` (hᵢ con m) |
| 5 | `lente-imagen` (dᵢ de una convergente), `lente-divergente` (dᵢ de una divergente), `lente-objeto` (dₒ para un aumento) |
| 6 | `fab-foco` (f con n y radios), `fab-potencia` (P en dioptrías), `fab-suma` (dos lentes juntas) |

Papel: ocho problemas armados con `herramientas/papel-generador.js`. Las escenas viejas (`optica-lente-delgada`,
`optica-espejo-esferico`, `ondas-electromagneticas`) pasan a «Más mesas del tema» con `rehacer`. La prueba del curso
recibe dos ítems de reserva (Snell con rapideces y espejo convexo), porque las formas ya tienen diez pares.

## 7. Datos del mundo

| Idea | Hecho | Fuente cotejada |
| --- | --- | --- |
| 1 | Al atardecer, el aire dobla la luz del Sol unos 34 minutos de arco: lo vemos cuando ya está bajo el horizonte. | U.S. Naval Observatory, definiciones de salida y puesta |
| 2 | La Red Dorsal Nacional de Fibra Óptica tiene más de 13 500 km y llega a 180 capitales de provincia. | MTC, presentación al Congreso (2023) |
| 3 | El «fantasma de Pepper» (Londres, 1862) es la imagen de un actor escondido, reflejada en un vidrio inclinado. | Royal Polytechnic; History of Science Museum, Oxford |
| 4 | El espejo convexo del copiloto lleva escrito que los objetos están más cerca de lo que parecen. | 49 CFR 571.111 (FMVSS 111) |
| 5 | Kepler explicó en 1604 que el cristalino forma en la retina una imagen invertida. | *Ad Vitellionem Paralipomena* (1604) |
| 6 | La córnea aporta unas 43 de las 60 dioptrías del ojo relajado. | SPIE, *Field Guide to Geometrical Optics* |

El Apolo 11 ya sale en `trigonometria.longitud-de-arco-y-sector`, y la fibra óptica aparece en geometría solo como red
en anillo, sin la reflexión total: no se repite el hecho.

## 8. Orden con otras unidades

`fisica.ondas-electromagneticas` tiene una idea `cambio-de-medio` que dice que la luz se frena en el vidrio; esta unidad
no depende de ella y vuelve a decir n = c / v. Ninguna unidad con `calidad: 2` usa algo de esta.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Mismos seis ids.** Las mesas del laboratorio los nombran; cambiar un id rompería `laboratorioIdeas`.
2. **Colores de las ideas distintos de los del laboratorio.** dₒ naranja, f turquesa y dᵢ violeta en las ideas; las
   mesas siguen con carmín y verde hasta que la cuenta B decida.
3. **Fabricante con «+» y R con signo.** Es la forma que el alumno verá en la academia; la de la taxonomía usa «−».
4. **La reflexión va en la idea 1.** El título viejo la nombraba sin regla; su ley es corta y comparte dibujo.
5. **Sin incidencia normal en el juego de la idea 1.** El control empieza en 10°, porque a 0° no hay nada que ver; la
   incidencia normal va en la regla y en los ejemplos.
6. **El juego de la idea 2 no llega al ángulo crítico.** Así la Predice muestra algo que el alumno no vio.
