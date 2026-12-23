# Propuesta de ideas: «Áreas y líneas notables con trigonometría»

`trigonometria.areas-y-lineas-notables` · Etapa 18, parte 2 (cuenta A) · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`, `lecciones-e10-e11.md`, `reglas-validador.md`) · 22 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad. Las dudas van como **decisiones tomadas** (sección
9), cada una con su motivo y la opción descartada. **No hay ningún conflicto crítico.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4, 4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, etapa-delegada, redaccion-delegada,
lecciones-e10-e11), las decisiones de la Etapa 17, la propuesta de trigonometría de la Etapa 17 (títulos y una idea por
sección), «Transformaciones y series trigonométricas» (mapa, cabecera, idea 1 entera en código, prueba propia) y la
cabecera de «Triángulos rectángulos», la unidad actual entera (v0.1.0), su ficha del catálogo, sus dos plantillas
compartidas (`caso-ambiguo`, `trig-oblicuangulos`), la investigación `docs/investigacion/etapa19/trigonometria.areas-y-
lineas-notables.md` (§1 a §4), las cinco preguntas de San Marcos de la unidad (`docs/datos/admision-unmsm.csv`) y el mapa
de «Triángulos oblicuángulos» que está en `main` (la otra sesión la rehace en otra rama: no la toqué).

---

## Lo que pregunta la admisión

**Catálogo:** UNI, semanas 15 y 16; San Marcos, tema 3. **San Marcos, admisión 2019-I a 2027-I: cinco preguntas.** Tres
son de **área con dos lados y el ángulo** (un terreno con un ángulo notable, 2019-I; el ángulo de un bebedero para un
volumen dado, 2020-I; el seno de un ángulo igualando dos expresiones del área, 2024-II), una es de **una ceviana por
áreas** (los dos ángulos iguales de la hipotenusa: una bisectriz, 2021) y una de **área con circunradio y semiperímetro**
(2023-I). **CEPRE-UNI 2026-2** (de la investigación): semana 15, áreas con dos lados y ángulo, con tres lados, con R, r y
p; semana 16, cevianas, bisectrices interior y exterior, medianas, exradios y áreas compuestas.

Pesa: **el área con dos lados y el ángulo comprendido** (y despejar de ella un lado o el ángulo), **Herón**, **S = p · r**
y **S = abc/(4R)**, y **la bisectriz por áreas**. Menos: exradios, medianas con la ley de cosenos y cuadriláteros.

---

## 0. Qué tiene hoy la unidad y qué se queda o sale

1. Cinco ideas sin Lee, misión, leyenda, aprendizaje, actividad, ejemplos, «Así se resuelve», «En el mundo» ni datos.
2. **Punto 1:** ninguna abre con un objeto: todas son triángulos de examen sobre `trig-plano`.
3. **Colores:** el ángulo en naranja y los largos calculados en verde, contra la regla de la rama (ángulos en carmín, sin
   verde junto al naranja ni al carmín).
4. La idea 4 juntaba Stewart, mediana y bisectriz en una sola regla; la bisectriz por áreas, que es lo que pregunta San
   Marcos, no estaba.
5. La práctica son dos plantillas **compartidas con Triángulos oblicuángulos** (`caso-ambiguo`, escena;
   `trig-oblicuangulos`, generador): ninguna tiene tipos por idea de esta unidad.

**Se quedan** los cinco `id` (`area-dos-lados`, `heron-semiangulos`, `area-y-radios`, `cevianas`, `area-cuadrilatero`),
los cinco con otra Predice (bloque propio `ARL` en `nucleo/avance.js`), las tres mesas del laboratorio **sin tocar** (ids,
controles, retos y figuras, como pide el encargo) y la historia (Brahmagupta). **Sale** el teorema de Stewart como
nombre (su contenido queda como «la ley de cosenos en el triángulo chico»).

---

## 1. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `area-dos-lados` | Dos lados y su ángulo | El área es la mitad de dos lados por el seno del ángulo que forman; un ángulo y su suplemento dan la misma área. |
| 2 | `heron-semiangulos` | Herón: solo los tres lados | Con los tres lados, el semiperímetro da el área (Herón) y el seno y el coseno de la mitad de cada ángulo. |
| 3 | `area-y-radios` | Tres radios para una área | El área es p · r con el radio de adentro, abc/(4R) con el de afuera y rₐ(p − a) con un exradio. |
| 4 | `cevianas` | Cevianas: partir el triángulo | Una ceviana reparte el área como reparte la base; la bisectriz parte la base en razón c : b y su largo sale por áreas. |
| 5 | `area-cuadrilatero` | Cuadrilátero con dos diagonales | El área de un cuadrilátero es la mitad del producto de sus diagonales por el seno del ángulo entre ellas. |

**Por qué este orden.** La 1 da la fórmula madre. La 2 la usa para llegar a Herón (con el seno del doble). La 3 parte
el área en tres triángulos desde el centro de la pileta y usa la ley de senos con la 1. La 4 suma las áreas de las dos
partes (idea 1 con el ángulo mitad, que ya dio la 2). La 5 suma cuatro triángulos alrededor del cruce (idea 1 otra vez).

**Lo que se da por sabido** (`requiere`: «Triángulos oblicuángulos»): base por altura entre dos, la ley de senos
(a/sen A = 2R), la ley de cosenos, la reducción sen(180° − x) = sen x y el seno del doble. Como «Triángulos oblicuángulos»
y «Ángulo doble» se están rehaciendo o no pasaron todas el contrato aquí, **cada ejercicio que usa una de esas leyes la
trae en Datos**. **No entra:** la ley de tangentes y las proyecciones (son de la unidad anterior), la bisectriz
exterior, Brahmagupta como fórmula (solo en la historia) y el área de polígonos de más de cuatro lados.

---

## 2. Objeto de la primera pantalla (pieza nueva `trig-area`, dibujos de prueba)

| Idea | Objeto | Qué es el triángulo |
| --- | --- | --- |
| 1 | Una laptop vista de costado, abierta sobre la mesa | la base (b), la pantalla (c) y la línea del borde a la punta; A en la bisagra |
| 2 | Un terreno triangular con tres estacas y un cordel | solo se midieron los tres lados con wincha |
| 3 | Una plaza triangular con una pileta redonda que toca los tres lados | el radio de la pileta es r |
| 4 | Una chacra triangular partida por un cerco que sale de la esquina A | el cerco es la ceviana AD |
| 5 | Una cometa de dos varillas cruzadas | las varillas son las diagonales d₁ y d₂ |

La pieza `nucleo/kit/piezas/trig-area.js` dibuja el objeto (marcado `data-prueba`) debajo de la figura de `trig-plano`
(la misma escala, los mismos campos y las mismas manijas). Su prueba mide con números que el objeto y los rótulos caben
con 4 de margen y que ningún rótulo pisa a otro, en todos los casos del juego.

---

## 3. Misión de «Juega»

| Idea | Misión (el motor la comprueba) | Qué no deja ver el juego |
| --- | --- | --- |
| 1 | «Abre la pantalla hasta lograr la mayor área posible» (A = 100°, el mejor de la grilla) | el ángulo va de 25° en 25° desde 25°: ningún par suma 180° |
| 2 | «Arma un terreno de exactamente 12 m²» (5, 5, 6 u 8, 5, 5) | los lados van de 5 a 9 m: todos cierran |
| 3 | «Consigue una pileta de radio exactamente 2 m» (6, 8, 10) | el área queda fija por los lados: no hay dos plazas de igual área a la vista |
| 4 | «Mueve D hasta que las dos partes tengan la misma área» (D en el punto medio) | D va de 0,5 en 0,5: el pie de la bisectriz (35/13) no está en la grilla |
| 5 | «Cruza las varillas para usar 600 cm² de papel» (30° o 150°) | el cruce E está fijo: no se mueve en el juego |

---

## 4. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | Dos laptops iguales (base 24 cm, pantalla 20 cm), una abierta 40° y otra 140°: ¿cuál encierra más área? | La misma área | la de 140°, más abierta (AREA-ANGULO) · la de 40°: la otra está echada (AREA-OBTUSO) · la de 140°, 3,5 veces más (TR10) |
| 2 | Con una soga de 30 m se marcan lados de 7, 8 y 15 m: ¿cuánta área encierra? | Ninguna: las estacas quedan en línea | 28 m²: la mitad de 7 por 8 (HERON-RECTO) · 60 m²: base 15 y alto 8 (T-HM) · 30 m²: lo que mide la soga (T-PER) |
| 3 | Dos plazas de 84 m², de lados 13, 14, 15 y 7, 24, 25: ¿en cuál cabe la pileta más grande que toca los tres lados? | En la de 13, 14 y 15 | en las dos igual (RADIO-AREA) · en la de 7, 24, 25: es más grande (RADIO-PERIMETRO) · en la de 7, 24, 25: tiene el lado más largo (RADIO-LADO) |
| 4 | El cerco parte la esquina A (AB = 5, AC = 8) en dos ángulos iguales: ¿cómo quedan las dos partes? | Mayor la parte junto a AC | iguales (BIS-MEDIANA) · mayor la de AB (BIS-CRUZA) · no se sabe sin medir A (T-NUM) |
| 5 | Se corre el cruce de las varillas hasta la mitad de la larga, sin cambiar el ángulo: ¿qué pasa con el papel? | No cambia | aumenta: se vuelve rombo (CUAD-ROMBO) · disminuye (CUAD-CRUCE) · depende de los cuatro lados (CUAD-FALTAN) |

Los Datos de cada Predice traen valores (los lados, el perímetro, el área), nunca la fórmula.

---

## 5. Tabla de letras (va también en el campo `letras`)

| Letra | Significado único en la unidad |
| --- | --- |
| A, B, C | los vértices del triángulo y, en una fórmula, el ángulo de ese vértice («sen A») |
| a, b, c | los lados opuestos a A, B y C: a = BC, b = CA, c = AB |
| S | el área (S₁ y S₂: las áreas de las dos partes que deja una ceviana) |
| h | una altura |
| p | el semiperímetro, la mitad de a + b + c |
| r, R, rₐ | inradio, circunradio y el exradio que toca el lado a |
| I, O | el centro de la circunferencia inscrita y el de la circunscrita |
| D, t | el pie de una ceviana sobre BC y su largo AD |
| d₁, d₂, θ, E | las diagonales de un cuadrilátero, el ángulo entre ellas y su punto de cruce |
| K, L, M, N | los vértices de un cuadrilátero de examen (no se usan A, B, C, D, que ya tienen dueño) |

---

## 6. Mapa de colores (§5b y la regla de la rama)

- **carmín (h):** los ángulos (A, B, C, θ y sus mitades), con su arco;
- **turquesa (i):** los lados y las diagonales que se dan (a, b, c, d₁, d₂);
- **naranja (o):** los largos que se calculan sobre la figura: h, r, R, rₐ, t;
- **violeta (f):** el área S, que es lo que se busca casi siempre;
- **tinta:** los vértices, p, los objetos, lo que se pide antes de hallarlo («?»).
- **Verde: no se usa.** Lo comprueba la prueba propia.

---

## 7. Práctica y datos del mundo

**Práctica nueva:** `plantillas/trig-areas/` (formato «predicciones», `TIPOS_POR_IDEA`, tres tipos por idea), armada con
los mismos constructores de «Ahora tú» (una herramienta los copia de la unidad), con un juez propio que no usa ni el
generador ni la unidad: arma cada triángulo con coordenadas y mide áreas, radios y cevianas con geometría analítica.

| Idea | Tipos (nivel) |
| --- | --- |
| 1 | `al-area` (1) dos lados y el ángulo · `al-angulo` (2) el ángulo o un lado desde el área · `al-incluido` (3) el ángulo comprendido sale de los otros dos |
| 2 | `he-area` (1) Herón · `he-mitad` (2) seno, coseno o tangente de la mitad · `he-altura` (3) una altura con Herón |
| 3 | `ra-in` (1) inradio · `ra-circ` (2) circunradio · `ra-ex` (3) exradio |
| 4 | `ce-pie` (1) el pie de la bisectriz · `ce-bis` (2) el largo de la bisectriz · `ce-cos` (3) una ceviana con la ley de cosenos |
| 5 | `cu-area` (1) diagonales y ángulo · `cu-despeja` (2) el ángulo o una diagonal · `cu-dos` (3) dos triángulos |

Las dos plantillas viejas siguen en la ficha, después de la nueva (son de las dos unidades; no las toqué).

**Prueba del curso:** `arl-01` (área de un isósceles: el ángulo comprendido de 120° sale de los de la base, 30° y 30°;
respuestas con √3, comprobadas como texto) y `arl-02` (inradio con Herón, triángulos 11-25-30 y 17-25-28, que no están
en la lista de Herón de la unidad), a la reserva, con su cuenta aparte en `verificar.js` (coordenadas y cordón).
Ninguno sale en la unidad ni en la práctica (lo comprueban las dos pruebas propias).

**«En el mundo»** (ninguno estaba en la app; la red de la sesión no abre las fuentes: se escriben con cautela):

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | Los topógrafos miden un terreno desde un punto: distancias a las esquinas y ángulos entre ellas; el área es la suma de triángulos con dos lados y su ángulo | Ghilani y Wolf, *Elementary Surveying*, capítulo de áreas (por verificar) |
| 2 | Herón escribió la fórmula en su *Métrica* con un triángulo de lados 7, 8 y 9: bajo la raíz queda 720 y él mismo aproxima esa raíz | Heath, *A History of Greek Mathematics*, vol. II (por verificar) |
| 3 | Con un pedazo del borde de una vasija, la arqueología calcula el diámetro de la vasija entera: tres puntos del borde fijan la circunferencia | Orton y Hughes, *Pottery in Archaeology* (por verificar) |
| 4, 5 | Sin «En el mundo» | no encontré un hecho que la regla explique y que no sea un problema vestido (decisión 7) |

---

## 8. Riesgos de orden con otras unidades

- «Triángulos oblicuángulos» (otra sesión) da la ley de senos con 2R y la ley de cosenos: aquí van en Datos y no se
  vuelven a enseñar. Si esa unidad cambia sus letras (α, β, γ), esta unidad las cambia al integrar.
- «Ángulo doble» da sen 2x = 2 sen x cos x: va en Datos en la idea 2 y en la 4.

---

## 9. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas, no seis.** La bisectriz por áreas entra en la idea 4 con el reparto del área y la ceviana por cosenos;
   cada parte de la regla tiene su tipo en «Ahora tú». Descartado: una sexta idea solo para la bisectriz (repetiría la
   figura y el juego de la 4).
2. **Los tres lados comparten el turquesa.** Son la misma magnitud (un lado que se da) y la letra los distingue; los
   largos que se calculan van en naranja y el área en violeta. Descartado: un color por lado (habría que usar verde junto
   al naranja y al carmín).
3. **A, B, C nombran el vértice y su ángulo**, como en el examen («sen A»). Descartado: α, β, γ de la investigación (la
   rama usa α y β para «dos ángulos de un problema»).
4. **El laboratorio no se toca** (encargo): sus mesas conservan sus colores viejos (ángulo naranja, altura verde) hasta
   que la cuenta B lo pase al molde nuevo. Queda anotado.
5. **La laptop como primer objeto.** Se reconoce sin texto y su abertura es el ángulo comprendido. Descartado: la vela
   (su tela no cambia de área) y el compás (patas iguales).
6. **Las plantillas compartidas se quedan en la ficha** y no se tocan (las rehace o etiqueta la otra sesión). Con
   `calidad: 2` la regla `papel-unidades` las revisaría: ver «Lo que saldría del validador» en el mensaje final.
7. **Sin «En el mundo» en las ideas 4 y 5.** No hallé un hecho real que la regla explique sin vestir un problema; los de
   1 a 3 no se pudieron abrir en su fuente y van con cautela. Descartado: inventar uno.
8. **Errores:** TR10 y TR25 son del informe de la rama; T-HM, T-PER y T-NUM, de la investigación (documentados o
   hipótesis, según su tabla); los AREA-*, HERON-*, RADIO-*, BIS-*, CE-* y CUAD-* son hipótesis de aula.

## Pendiente para la cuenta B

Nada: por el ajuste del 22 dic, el bloque del avance (`prediccionARL`) lo agrega esta unidad, con su prueba.
