# Propuesta de ideas: «Relaciones métricas»

`geometria.relaciones-metricas` · Etapa 10 del plan de calidad, octava unidad de la rama «Geometría plana» (sigue a
«Puntos notables del triángulo», con `calidad: 2`; la siguen «Polígonos regulares» y «Áreas de regiones triangulares y
cuadrangulares», que la pide) · fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`) · 1 dic 2026

Gerson delegó el criterio: esta propuesta es el guion con el que se escribe la unidad, y la sección 9 trae las decisiones
que tomé, cada una con su motivo y la alternativa descartada. **No hay ningún CONFLICTO CRÍTICO.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada), `docs/teoria.md` (4, 4e, 4f, 4h, 4i, 4j, 4k y §5), las
decisiones de las etapas 2 a 9 (en la etapa 4 Gerson mandó aquí «la condición de obtusángulo»), la propuesta de Puntos
notables (`docs/etapa9/propuesta-geometria.md`) como modelo de formato, la unidad modelo
(`contenido/teoria/geometria/puntos-notables.js`: su mapa, la idea 1 en código y su prueba), la teoría actual de esta
unidad (v0.2.0: seis ideas sin Lee, misión, leyenda, datos, ejemplos, «Así se resuelve» ni «En el mundo», todas con un
diagrama abstracto en la primera pantalla), su ficha en `catalogo/cursos/geometria.json`, sus cinco plantillas, la
investigación de ChatGPT (`docs/investigacion/etapa10/breve/geometria.relaciones-metricas.md`; la versión larga no llegó),
los errores de `docs/investigacion/encargo-3/B-errores-geometria.md` (ficha BG08) y la «Actualización 1 dic 2026» de
`docs/investigacion/geometria-ideas-erroneas.md`, y las once preguntas de San Marcos 2021–2027 de
`docs/datos/admision-unmsm.csv` que tocan la unidad.

---

## Lo que pregunta la admisión

San Marcos, 2021 a 2027-I (11 preguntas): el triángulo rectángulo y sus proyecciones (5: altura² = producto de
proyecciones, cateto² = hipotenusa · proyección, cuerda en una semicircunferencia, Pitágoras con un notable, Marlen), el
cuadrilátero de diagonales perpendiculares (2, diferencia de cuadrados), la mediana (1), Euclides en una corona circular
(1), Ptolomeo en un heptágono regular (1) y la tangente en una semicircunferencia (1). Herón y Stewart no salen solos: van
como paso dentro de un problema. La UNI (CEPRE, semanas 7 y 8) pide las mismas seis familias. Por eso la idea 1 carga el
nivel de examen más alto, y las ideas 3 y 4 terminan con problemas de dos pasos.

## 0. Qué tiene hoy la unidad y qué se queda o sale

- **Seis ideas** con los temas bien repartidos (`triangulo-rectangulo`, `euclides`, `stewart`, `heron`, `potencia`,
  `ptolomeo`). **Se quedan los seis `id`** y se reescriben enteras: todas cambian su Predice (avance: §9, decisión 3).
- **Las tres mesas del laboratorio** (`potencia-libre`, `euclides-libre`, `ptolomeo-libre`) se quedan con sus ids; se
  pasan a los colores de la unidad (sin verde) y a las letras de la tabla.
- **La práctica `geo-relaciones-metricas`** (solo de esta unidad) se rehace por idea, con `TIPOS_POR_IDEA`, Datos en cada
  problema y errores de `docs/investigacion/`. Conserva sus mejores tipos de examen (semicircunferencia, corona, Marlen,
  trapecio isósceles, heptágono).
- `triangulo-estira`, `geo-triangulos-notables` y `geo-proporcionalidad` van a «Más mesas del tema» de esta unidad
  (`"rehacer"`); `geo-circunferencia-metrica` (cuerdas, secantes y tangente, compartida con Circunferencia) se queda.

## 1. Las ideas, en orden

Triángulo ABC con los nombres de siempre: a = BC, b = CA, c = AB. B es el vértice de arriba y AC la base, en todas las
ideas de triángulos (la altura BH en la idea 1, la ceviana BD en la 3).

| # | id | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `triangulo-rectangulo` | La altura y sus proyecciones | En un triángulo rectángulo en B, la altura parte la hipotenusa en m y n: h² = m · n, c² = b · m, a² = b · n y a · c = b · h. |
| 2 | `euclides` | Pitágoras sin ángulo recto | Frente a un ángulo agudo, el lado al cuadrado es a² + c² − 2a · m; frente a uno obtuso, + 2a · m. El lado mayor dice si el triángulo es acutángulo, rectángulo u obtusángulo. |
| 3 | `stewart` | El largo de una ceviana | Stewart da el largo de cualquier ceviana BD con los lados y los tramos AD y DC; con D en el punto medio sale la mediana, y con la bisectriz, BD² = BA · BC − AD · DC. |
| 4 | `heron` | Área con los tres lados | Con los tres lados y el semiperímetro s, el área es √(s(s − a)(s − b)(s − c)), sin medir ninguna altura; un lado es altura solo si el ángulo es recto. |
| 5 | `potencia` | Cuerdas, secantes y tangente | Desde un punto P, el producto de los dos tramos de cualquier recta que corta la circunferencia es el mismo, y con la tangente es PT². |
| 6 | `ptolomeo` | Diagonales del cuadrilátero inscrito | Con los cuatro vértices en una circunferencia, AC · BD = AB · CD + AD · BC (Ptolomeo), y Viette da AC ÷ BD. |

Requisito nuevo en el catálogo: `geometria.puntos-notables` (trae Circunferencia, para las ideas 5 y 6, y el
semiperímetro s, para la idea 4). Antes solo pedía Proporcionalidad, y las ideas 5 y 6 usan ángulos inscritos.

## 2. Objeto de la primera pantalla (dibujos de prueba, bloque `metrica` nuevo en `geo-objeto`)

1. **El tijeral de un techo**: las dos vigas inclinadas se cruzan en ángulo recto en la cumbrera B, el tirante AC es la
   hipotenusa y el pendolón BH, la altura. Debajo, la pared de la casa.
2. **La lámpara de escritorio con codo**: la base C sobre la mesa, el brazo CB, el codo B y el brazo BA con el foco en A.
3. **La chacra triangular con un canal de riego** que sale de la toma B y llega al cerco AC en D.
4. **El terreno con una laguna en medio**: los tres lados se miden con wincha, pero la altura cruza el agua.
5. **El jardín redondo de una plaza** con dos senderos rectos que se cruzan en P.
6. **La mesa redonda con cuatro sillas** A, B, C y D en su borde.

## 3. Misión de «Juega» (meta que el motor comprueba)

1. Tirante de 10 m; el control corre la cumbrera (AH de 0,5 en 0,5 m). **«Corre la cumbrera hasta que HC mida cuatro
   veces AH.»** Solo AH = 2 m. Lectura: «AH ÷ BH = BH ÷ HC», con sus valores (la semejanza, sin el cuadrado).
2. Brazos de 30 cm y 40 cm; el control abre el codo (de 10° en 10°). **«Abre el codo hasta que AC² sea justo
   BC² + BA².»** Solo 90°. Lectura: AC² frente a BC² + BA² y la clase del codo (agudo, recto u obtuso).
3. Chacra de 50, 70 y 80 m; el control corre D por AC (de 5 en 5 m). **«Corre la llegada del canal hasta que las dos
   parcelas tengan la misma área.»** Solo D en el punto medio. Lectura: el largo del canal y el reparto de las áreas
   (AD : DC).
4. Base de 12 m y los otros dos lados de 5 a 15 m. **«Consigue un terreno de 30 m².»** Solo 5 y 13 (en un orden o en el
   otro): ahí un lado es la altura, porque el ángulo B quedó recto. Lectura: la altura desde A y el área = base · altura ÷ 2.
5. Jardín de 10 m de radio, P a 5 m del centro; el control gira un sendero. **«Gira el sendero hasta que P quede justo en
   su mitad.»** Solo el sendero perpendicular a OP. Lectura: PA · PB = PC · PD con sus valores (siempre 75 m²).
6. Mesa de 60 cm de radio con A y C opuestas; el control corre la silla D por el borde. **«Corre la silla D hasta que las
   cuatro sillas formen un rectángulo.»** Solo D opuesta a B. Lectura: AC · BD y AB · CD + AD · BC, iguales.

## 4. La predicción de cada idea (con sus errores)

1. **Otro techo: AH = 4 m y HC = 9 m. ¿Cuánto mide el pendolón BH?** (no está a escala). Correcta 6 m. 6,5 m, el promedio
   (GE18); ≈ 9,85 m, Pitágoras con 4 y 9 como catetos (GE11); 36 m, h² sin la raíz (GE18).
2. **Tres varillas de 12, 18 y 20 cm se unen por sus puntas. ¿Qué triángulo forman?** Correcta: acutángulo (400 < 468).
   «No forman triángulo: 12² + 18² no da 20²» (GE11, **ficha BG08, documentado**); obtusángulo (la desigualdad al revés,
   GE-EUC1); rectángulo (GE-EUC3). Las varillas se dibujan sueltas: armadas, el dibujo mostraría el ángulo.
3. **Otra chacra: AB = 70 m, BC = 110 m, AC = 140 m. ¿Cuánto mide el canal BM al punto medio de AC?** Correcta 60 m. 90 m,
   el promedio de AB y BC (GE-MED1); 70 m, la mitad de AC, que solo vale con el ángulo B recto (GE-MED4); ≈ 92,2 m, sin
   restar AC²/4 (GE-MED2).
4. **Un terreno de 13 m, 14 m y 15 m. ¿Cuál es su área?** Correcta 84 m² (con la altura 12 sobre el lado de 14, que sale
   con lo de la idea 2, o con Herón). 91 m² y 105 m², un lado como altura (**GE7, documentado**); 42 m², el perímetro
   (**GE4, documentado**).
5. **Desde la entrada P, fuera del jardín, un sendero lo cruza en A y B con PA = 4 m y AB = 12 m; otro apenas lo toca en T.
   ¿Cuánto mide PT?** Correcta 8 m. ≈ 6,93 m, PA · AB (GE-POT2); 10 m, el promedio de 4 y 16 (GE-POT1); 12 m, la cuerda AB
   (GE-SEG-diferencia, parcial: toma la diferencia de dos tramos como si fuera uno).
6. **La silla D se sale del borde de la mesa. ¿Cómo queda AC · BD frente a AB · CD + AD · BC?** Correcta: menor. «Igual,
   como antes» (GE-PTO1); «mayor» (GE-PTO1); «depende de dónde quede D» (GE-PTO3).

## 5. Tabla de letras y símbolos (campo `letras`)

| Letra | Significado único en la unidad |
| --- | --- |
| a, b, c | los lados BC, CA y AB de un triángulo ABC (en la idea 1, b es la hipotenusa) |
| h | una altura: en la idea 1, la altura BH a la hipotenusa; en la 4, la altura desde un vértice |
| m, n | proyecciones: m = AH y n = HC en la idea 1; m, la proyección de c sobre la recta de a en la idea 2 |
| H | el pie de una altura |
| D | el punto donde una ceviana llega al lado (idea 3) o la cuarta silla (idea 6) |
| M | el punto medio de un lado |
| s | el semiperímetro (viene de Puntos notables) |
| S | el área de un triángulo |
| P | el punto por donde pasan las rectas de la idea 5 |
| T | el punto de tangencia |
| O | el centro de la circunferencia |
| r | el radio de la circunferencia (en la idea 4, el inradio, que viene de Puntos notables) |
| x | lo que se pide, un número |

## 6. Mapa de colores (§5b y las reglas del curso)

Un color por papel en toda la unidad, como en Puntos notables: **naranja** (`c-o`) el tramo o la proyección que toca A (m,
AH, AD, PA) y el primer par de lados opuestos de Ptolomeo (AB, CD); **turquesa** (`c-i`) el tramo que toca C (n, HC, DC,
PB) y el segundo par (AD, BC); **carmín** (`c-h`) los ángulos (el codo B de la idea 2); **violeta** (`c-f`) solo lo pedido
y su resultado, en el texto del resuelto y en la respuesta; en las figuras lo pedido va con «?» en tinta. Lados, alturas,
cevianas y diagonales, en tinta. **Sin verde.**

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

`geo-relaciones-metricas` se rehace con cuatro tipos por idea (nivel 1 a 3) y Datos en todos: idea 1 (altura,
cateto, la otra proyección, semicircunferencia), idea 2 (lado frente a agudo, frente a obtuso, la proyección desde tres
lados, clasificar), idea 3 (mediana, lado desde la mediana, bisectriz, Stewart), idea 4 (área, altura, lados por k,
inradio), idea 5 (cuerdas, tangente, dos secantes, tangente desde la distancia al centro), idea 6 (diagonal, Viette,
trapecio isósceles, equilátero inscrito). Papel de 8 problemas, generado.

### 7b. Datos del mundo («En el mundo», `docs/teoria.md` 4k; uno por idea, ninguno usado antes en la app)

1. **La viga más fuerte de un tronco** (manuales de carpintería: Cyclopedia of Carpentry and Building, Cassell's
   Carpentry): se parte el diámetro en tres y se levantan perpendiculares; cateto² = diámetro · proyección da sus lados.
2. **El codo de un brazo robótico de dos tramos**: el robot decide cuánto doblar el codo con la distancia al objeto
   (cinemática inversa de dos eslabones; J. J. Craig, *Introduction to Robotics*, cap. 4, por verificar la página).
3. **Las líneas de comprobación del levantamiento con cinta**: se mide una línea de un vértice a un punto del lado
   opuesto y se compara con la que dan los lados (Stewart).
4. **El área de una chacra con solo una wincha** (FAO, manual de capacitación «Measurement of areas»): triángulos de los
   que se miden los tres lados.
5. **La flecha de los rieles curvos** (método de Hallade; cuerdas de 20 m en el manual de vía de Indian Railways): con la
   cuerda y su flecha sale el radio de la curva.
6. **La red de caminos más corta entre tres pueblos** (punto de Fermat): los caminos se juntan a 120°, y Ptolomeo en el
   cuadrilátero inscrito da TD = TB + TC.

## 8. Riesgos de orden con otras unidades (`requiere`)

- La idea 2 usa «frente al lado mayor está el ángulo mayor» (Triángulos): va en los Datos de Predice.
- Las ideas 5 y 6 usan ángulos inscritos y semiinscritos (Circunferencia): por eso el requisito pasa a Puntos notables.
- Herón (idea 4) no adelanta Áreas poligonales: solo usa base · altura ÷ 2, que ya se sabe, y el inradio de Puntos
  notables (S = r · s) como dato.
- Ni trigonometría ni coordenadas: la ley de cosenos aparece solo como lo que es Euclides, sin coseno.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas con los seis ids de hoy**, y la bisectriz dentro de Stewart (idea 3). Motivo: los siete temas de la ficha
   caben sin pasar de seis; la bisectriz es un caso de Stewart. *Descartado:* una séptima idea para la bisectriz.
2. **La condición de obtusángulo va en la idea 2** (decisión de la etapa 4) y su Predice usa el error documentado BG08
   («no forman triángulo porque no cumplen Pitágoras»). *Descartado:* la Predice de hoy (b² con el ángulo de 120°), que
   va a «Mira».
3. **Avance:** los seis ids conservan su nombre con otra Predice; la unidad va a `REHECHAS_E6` con la marca
   `prediccionRMT` (sin `estudiada`, porque no se sumaron ideas).
4. **Notación de academia**: recto en B, hipotenusa b, proyecciones m y n, altura h; en Stewart, los segmentos por sus
   puntos (BD, AD, DC), para que m y n sigan siendo solo proyecciones. *Descartado:* la notación de la versión de hoy (C
   recto, p y q), que no es la de los libros peruanos.
5. **Predice de la idea 4 con el error del lado como altura** (GE7, documentado) y no con Herón: el alumno puede hallar la
   altura con lo de la idea 2, y la regla trae Herón como el camino corto. *Descartado:* «7056» (área sin raíz) como
   distractor de Predice: antes de la regla nadie llega a ese número.
6. **Predice de la idea 6 cualitativa** (la silla fuera del borde: el producto queda menor). Motivo: deja claro cuándo vale
   Ptolomeo; Stewart, Ptolomeo y Viette no tienen errores estudiados (vacío que confirma el informe B), así que sus
   distractores son hipótesis (GE-PTO).
7. **Requisito `geometria.puntos-notables`** en vez de `geometria.proporcionalidad-y-semejanza` (la incluye).
8. **Bloque nuevo `metrica` en `geo-objeto`** (aditivo, una línea `ESCENAS.metrica = metrica`), como `notable` en la etapa 9.
9. **Prueba del curso:** rme-01 y rme-02 a la reserva (las formas ya tienen sus pares).
10. **Códigos:** GE7, GE4, GE11 (con BG08), GE18 y GE-SEG-diferencia de la investigación; nuevos como hipótesis GE-EUC1 a
    GE-EUC3, GE-MED1 a GE-MED4, GE-HER1 y GE-HER2, GE-POT1 a GE-POT3, GE-PTO1 a GE-PTO3 y GE-RM1 a GE-RM3 (idea 1).

### Decisiones chicas al escribir (fases 2 a 5)

- **Notas de la sesión a la idea 1 (aplicadas en las seis ideas):** cada igualdad de «La regla» va en su propio renglón
  (separador de renglón de la regla grande) y el párrafo de la regla no lleva igualdades metidas (se dicen con palabras;
  las letras van a Datos y al dibujo); la altura h lleva color propio, **carmín**, en el dibujo, la ecuación, la lectura y
  el «?» de la Predice (también en Herón); «pares» del techo pasó a «vigas inclinadas» en toda la unidad.
- **a, b y c van en tinta**, a propósito: los colores de la unidad marcan los tramos y proyecciones (naranja junto a A,
  turquesa junto a C) y la altura; dar color a los tres lados obligaría a usar el verde junto al naranja (0,010 en
  protanopía, molde §5b) y a repetir colores dentro de una misma figura. El nombre del lado (BA, BC, AC) lo identifica.
- **El carmín de h y el del ángulo B (idea 2)** no se cruzan: no aparecen juntos en ninguna figura.
- **Stewart en forma de fracción** (BD² = (BA² · DC + BC² · AD) ÷ AC − AD · DC) en la regla, Mira y Datos: la forma de
  academia, en una línea, se partía después de «+» a 390 px (`ecuaciones-ancho`).
- **Figuras con «?» dibujadas con otras medidas** y con «El dibujo no está a escala.» (se agrega solo); la prueba de la
  unidad mide que lo pedido no se lea en el dibujo. Ejemplos sin figura donde los rótulos no cabían.
- **Rótulo de un lado entero con un punto encima** (AC con H o D; BC con H): una cota con llave, como en
  Proporcionalidad; se agregó `cotas` al bloque `metrica` de `geo-objeto`.
- **Juego de la lámpara sin el rótulo del ángulo** (pisaba la distancia AC punteada); el valor está en el control.
- **Jardín con P a 5 m del centro** (antes 8): con 8, el sendero fijo quedaba amontonado junto a A.
- **Mira de Ptolomeo con dos momentos**: la silla D fuera del borde (las cuentas no coinciden) y, desde el paso 3, D en el
  borde enfrente de B (el rectángulo).
- **Práctica rehecha** (`geo-relaciones-metricas` 0.2.0): 25 tipos en seis ideas, con Datos; Marlen y la semicircunferencia
  siguen como tipos; el trapecio de diagonales perpendiculares, la corona, el heptágono y el trapecio isósceles quedaron en
  los ejemplos de la teoría. `geo-circunferencia-metrica` (compartida): se agregaron los Datos a sus cinco problemas de
  papel de esta unidad. `geo-triangulos-notables` pasa a «Más mesas del tema» también aquí.
- **Prueba del curso:** los pares quedaron como **rme-01 y rme-02** (rm-01 ya era de Razonamiento matemático), en la
  reserva, con su verificador y cinco códigos nuevos en el diccionario del banco.

### Cierre: auditoría y lector en frío (1 dic; `rutinas/auditoria/geometria.relaciones-metricas.md`)

- **h en carmín y a, b, c en tinta se quedan** (decidido por la sesión, Gerson revisa después): en ninguna figura se
  juntan una altura y un ángulo en carmín, y el carmín es el único color libre que se separa del naranja y del turquesa
  de las proyecciones.
- **Stewart se escribe BD² + AD · DC = (BA² · DC + BC² · AD) ÷ AC** en la regla, Mira y Datos: con «− AD · DC» después de
  la fracción, ese término bajaba solo al otro renglón a 390 px. La mediana lleva la mitad de AC² como fracción.
- **«Viète»** con tilde (el tema del catálogo sigue «Viette» hasta que lo cambie la sesión).
- **«En el mundo», fuentes revisadas:** la viga (Cyclopedia, 1909; Cassell's, 1907) y Hallade (Indian Railways, cap. IV,
  párr. 401) se sostienen; Craig se cita por sección (§4.4) con Lynch y Park; las líneas de comprobación se comparan con
  el plano (Stewart es otra manera, no lo que dicen los manuales); la FAO (Training Series 16/1, cap. 10) enseña los tres
  lados entre otros métodos, no «recomienda»; el punto de Fermat se cita con Courant y Robbins, y Ptolomeo sí es lo que da
  TD = TB + TC.
- **Ejemplos cambiados por el lector en frío:** Stewart 14 pide AD desde BD; Herón 14 pide la altura con raíz; Ptolomeo 8
  con otros números; Ptolomeo 14 sin la diagonal (Ptolomeo y Viète juntos dan AC = 65); dibujos nuevos en las tarjetas
  de la idea 1 (14), Herón (8) y Potencia (3, 8 y 14).
