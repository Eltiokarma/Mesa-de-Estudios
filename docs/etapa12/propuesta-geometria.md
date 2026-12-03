# Propuesta de ideas: «Áreas de regiones triangulares y cuadrangulares»

`geometria.areas-poligonales` · Etapa 12 del plan de calidad, décima unidad de la rama «Geometría plana» (sigue a
«Polígonos regulares», con `calidad: 2` desde el 2 dic; la siguen «Longitud y áreas circulares» y «Prisma y pirámide») ·
fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta es el guion con el que se escribe la unidad, y la sección 9 trae las decisiones
que tomé, cada una con su motivo y la alternativa descartada. **No hay ningún CONFLICTO CRÍTICO.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), `docs/teoria.md` (4e, 4f, 4h a 4k y §5), las
decisiones de `docs/etapa2/` a `docs/etapa5/`, la propuesta de Polígonos regulares (`docs/etapa11/propuesta-geometria.md`)
como modelo de formato, la unidad modelo (`poligonos-regulares.js`: su mapa, la idea 2 en código) con su auditoría y su
informe de frío, y los de Relaciones métricas; la teoría actual de esta unidad (v0.2.0: cinco ideas sin misión, leyenda,
Datos, ejemplos ni «En el mundo», con senos que la rama no da), su ficha en `catalogo/cursos/geometria.json`, sus tres
plantillas, la investigación de ChatGPT (`docs/investigacion/etapa12/breve/geometria.areas-poligonales.md`), la ficha
BG12 de `docs/investigacion/encargo-3/B-errores-geometria.md`, GE1 a GE7 de `docs/investigacion/geometria-ideas-erroneas.md`
y las 14 preguntas de San Marcos de esta unidad en `docs/datos/admision-unmsm.csv`.

---

## Lo que pregunta la admisión

San Marcos (14 preguntas, 2019-II a 2027-I): **relaciones entre áreas** de triángulos con la misma altura o partidos por
medianas y cevianas (6: 2019-II, 2024-I, 2025-I ×2, 2025-II, 2027-I, esta última entre paralelas); triángulos con
notables de 30°, 37° y 53° dentro de cuadrados (3); el equilátero y figuras compuestas (2); el trapecio con sus diagonales
(2026-II); un terreno cuya área sale de Pitágoras (2025-II). La UNI (CEPRE, semanas 10 y 11) pide además las fórmulas con
inradio, circunradio y seno, que en este repo son de Trigonometría («Áreas y líneas notables con trigonometría») y de
Puntos notables (S = r · s). Por eso la idea 2 y la 5 cargan el nivel de examen, y las ideas 1 y 3 usan el notable de 30°
como dato.

**Sin trigonometría.** La rama de geometría no da senos (Relaciones métricas y Polígonos regulares tampoco). La versión
de hoy escribía S = ab · sen C ÷ 2 y S = pq · sen θ ÷ 2: salen. Lo que en la academia se hace con 30°, aquí se hace con el
dato del notable («el cateto opuesto a 30° mide la mitad de la hipotenusa»), que el alumno ya vio en Triángulos.

## 0. Qué tiene hoy la unidad y qué se queda o sale

- **Cinco ideas** con sus ids (`area-del-triangulo`, `razon-de-areas`, `paralelogramos-y-rombos`,
  `trapecios-y-trapezoides`, `relaciones-cuadrilateros`). Los cinco ids se quedan, los cinco con otra Predice (avance:
  §9, decisión 3).
- **Las tres mesas** (`triangulo-libre`, `puntos-medios-libres`, `punto-p-libre`) se quedan con sus ids y retos; pasan a
  los colores y letras de la tabla.
- **La práctica `geo-areas-triangulares`** (solo de esta unidad) se rehace por idea, con `TIPOS_POR_IDEA`, Datos en cada
  problema y errores de `docs/investigacion/`. El papel se regenera.
- Las escenas compartidas `ampliadora` y `triangulo-estira` pasan a «Más mesas del tema» también aquí (`"rehacer"`), y sus
  problemas de papel de esta unidad dicen su unidad y traen Datos.
- Salen: el seno en el triángulo y en el cuadrilátero (Trigonometría), la semejanza k² como regla propia (es la idea 5 de
  Proporcionalidad y semejanza; aquí entra como dato en un ejemplo de examen), y el «triángulo medio» como término (queda
  en un ejemplo, dicho con palabras).

## 1. Las ideas, en orden

| # | id | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `area-del-triangulo` | Base y altura del triángulo | El área del triángulo es base por altura entre 2; la altura cae a escuadra sobre la recta de la base, aunque caiga fuera del lado, y cualquier lado sirve de base con su altura. |
| 2 | `razon-de-areas` | Triángulos con la misma altura | Dos triángulos con el mismo vértice y bases en una misma recta tienen la misma altura: sus áreas están en la razón de sus bases, y una mediana parte el área en dos mitades. |
| 3 | `paralelogramos-y-rombos` | Paralelogramo y rombo | El paralelogramo mide base por su altura a escuadra, no por el lado inclinado; el rombo, con diagonales perpendiculares, es la mitad del rectángulo de sus diagonales. |
| 4 | `trapecios-y-trapezoides` | Trapecio y cuadrilátero cualquiera | El trapecio mide la semisuma de sus bases por la altura; un cuadrilátero cualquiera se parte con una diagonal en dos triángulos, y con diagonales perpendiculares mide la mitad de su producto. |
| 5 | `relaciones-cuadrilateros` | Mitades escondidas en cuadriláteros | Un punto dentro de un paralelogramo forma con dos lados opuestos triángulos que suman la mitad; los puntos medios de un cuadrilátero encierran la mitad, y en el trapecio los triángulos de los costados son iguales. |

`requiere` no cambia: Polígonos y cuadriláteros (paralelogramo, rombo, trapecio, su mediana) y Relaciones métricas
(Pitágoras, Herón). Herón no se repite: aparece solo como dato en un ejemplo de examen de la idea 1.

## 2. Objeto de la primera pantalla (dibujos de prueba)

Bloque nuevo `area` en `geo-objeto` (aditivo, una línea `ESCENAS.area = area`), como `metrica` y `regular`:
1. **Una chacra triangular junto a un canal recto** (`tipo: 'chacra'`): el lindero BC va por el canal, la esquina A en un
   camino paralelo al canal. Reusa la chacra de `metrica` y le agrega el camino.
2. **Un terreno triangular de herencia con una cerca** desde la esquina A hasta el lindero BC (`tipo: 'terreno'`): dos
   lotes, de Rosa y de Juan.
3. **Un marco de madera** (de una ventana o un cuadro) que se tuerce como paralelogramo (`tipo: 'marco'`); el juego usa un
   **lote entre dos avenidas paralelas** de Juliaca.
4. **Un lote en forma de trapecio** con frente a una avenida y fondo paralelo (`tipo: 'lote'`); la Predice usa **una
   cometa** de papel con sus dos varillas cruzadas (`tipo: 'cometa'`).
5. **Una plaza con forma de paralelogramo** con una pileta P y cuatro caminos a las esquinas que la parten en cuatro
   jardines (`tipo: 'plaza'`); la Predice usa un terreno de cuatro lados con estacas en el medio de cada lindero.

## 3. Misión de «Juega» (meta que el motor comprueba)

1. BC = 40 m sobre el canal; el camino de A a 30 m. A corre de 0 a 40 m, de 5 en 5. **«Corre la esquina A hasta que el
   lindero AC caiga a escuadra sobre el canal.»** Solo A sobre C. Lectura: el área con su cuenta y el largo de AB, que
   cambia mientras el área no.
2. BC = 60 m; la cerca AD con D de 5 en 5. **«Corre la cerca hasta que el lote de Rosa mida el doble que el de Juan.»**
   Solo BD = 40 m. Lectura: las dos áreas y los dos tramos, en la misma razón.
3. Lote entre dos avenidas a 16 m, frente de 25 m; el lindero de arriba se corre de −10 a 15 m. **«Corre el lindero de
   arriba hasta que el lote sea un rectángulo.»** Solo corrimiento 0. Lectura: el área con su cuenta y el largo del lado
   inclinado.
4. Lote trapecio: fondo b = 12 m, altura 20 m, frente B de 12 a 30 m, de 2 en 2. **«Cambia el frente hasta que el lote mida
   lo mismo que un rectángulo de 20 m por 20 m.»** Solo B = 28 m. Lectura: la mediana (B + b) ÷ 2 y el área.
5. Plaza paralelogramo de 600 m², P de a una unidad. **«Lleva la pileta P hasta que el jardín de abajo mida el triple
   que el de arriba.»** P a tres cuartos de la altura (varias posiciones a lo ancho, a propósito: el ancho no cambia
   nada). Lectura: la suma de los dos jardines, siempre 300 m².

## 4. La predicción de cada idea (con sus errores)

1. **Otra chacra: BC = 24 m sobre el canal, AB = 17 m, y el camino de A va paralelo al canal, a 8 m; A queda más allá de
   B. ¿Cuál es el área?** Correcta 96 m². 204 m², el lindero AB como altura (**GE7, documentado**); 156 m², la base
   alargada hasta el pie de la altura (GE-AR1, hipótesis); «no se puede: la altura cae fuera» (GE7-a).
2. **Un terreno de 1 200 m²: una cerca va de A al punto medio M de BC, y otra de M al punto medio N de AB. ¿Cuánto mide
   el lote BMN?** Correcta 300 m². 600 m², una sola mitad (GE-AR2); 400 m², tres pedazos iguales (GE6, parcial: se ven
   parecidos); 150 m², tres mitades (GE-AR3).
3. **Un marco de 8 dm por 5 dm se tuerce: sus lados no cambian, pero el de arriba queda a 4 dm del de abajo. ¿Cuál es
   ahora su área?** Correcta 32 dm². 40 dm², «mismos lados, misma área» (**GE5, parcial**); 16 dm², como un triángulo con la altura de 4
   (GE-AR4); 26 dm², el perímetro (**GE4, documentado**).
4. **Una cometa: varillas de 90 cm y 60 cm cruzadas a escuadra; la corta no cruza en el medio de la larga. ¿Cuánto papel
   cubre?** Correcta 2 700 cm². 5 400 cm², el rectángulo de las varillas (GE-AR4); «no se puede: no es rombo» (GE-AR5);
   1 350 cm², la mitad dos veces (GE-AR6).
5. **Un terreno de cuatro lados cualquiera mide 800 m²; se unen las estacas del medio de sus cuatro linderos. ¿Cuánto mide
   el terreno del medio?** Correcta 400 m². 200 m², un cuarto (GE-AR7, «como el triángulo de los puntos medios»); 800 m²,
   igual (GE-AR7); «depende de la forma» (GE6, parcial).

## 5. Tabla de letras y símbolos (campo `letras`)

| Letra | Significado único en la unidad |
| --- | --- |
| S | el área (S₁, S₂: áreas de dos partes) |
| b | la base (en el trapecio, la base menor) |
| B | la base mayor del trapecio |
| h | la altura: a escuadra sobre la recta de la base (hₐ, h_b: la de cada lado) |
| m, n | los dos tramos en que un punto parte una base |
| d₁, d₂ | las diagonales del rombo y del cuadrilátero |
| A, B, C, D, P, M, N, O, H | puntos: vértices, la pileta P, los puntos medios M y N, el cruce O de las diagonales, el pie H de la altura |

B es la base mayor y también un vértice: los textos dicen «la base mayor B» y el vértice siempre va con otro punto
(«el lado AB»). Es la notación de los libros; se avisa en «Lee» de la idea 4.

## 6. Mapa de colores (§5b y las reglas del curso)

Un color por magnitud en toda la unidad: **naranja** (`c-o`) la base b (y el tramo m); **turquesa** (`c-i`) la base mayor
B (y el tramo n); **carmín** (`c-h`) la altura h, como en Relaciones métricas (ningún ángulo en carmín en la misma figura:
aquí no hay ángulos rotulados salvo el recto, que va sin color); **violeta** (`c-f`) solo el área pedida y su resultado,
en el texto del resuelto y en la respuesta; en las figuras lo pedido va con «?» en tinta. Las diagonales: d₁ naranja y
d₂ turquesa (nunca junto a una base con color en la misma figura). Las regiones que se comparan, rellenas en naranja y
turquesa claros. Lados inclinados en tinta. **Sin verde.**

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

`geo-areas-triangulares` 0.2.0 con cuatro tipos por idea (nivel 1 a 3) y Datos en todos: idea 1 (base y altura, altura
fuera, otra altura, isósceles de 30°), idea 2 (ceviana m : n, mediana, cadena de dos cevianas, total desde una parte),
idea 3 (paralelogramo, rombo por diagonales, rombo con lado y diagonal, otra altura), idea 4 (trapecio, altura del
trapecio, trapecio isósceles con Pitágoras, cuadrilátero con diagonales perpendiculares), idea 5 (P dentro, Varignon,
triángulos del trapecio, cuatro triángulos de P). Papel de 10, generado.

### 7b. Datos del mundo («En el mundo», `docs/teoria.md` 4k; uno por idea, ninguno usado antes en la app)

1. **El papiro Rhind, problema 51** (Egipto, hacia 1550 a. C.): el área de un campo triangular de base 4 y altura 10 es la
   mitad de 4 por 10. Las traducciones discuten si ese 10 era la altura o el lado: la regla dice cuál da el área
   (MacTutor, «An overview of Egyptian mathematics»; Gardner, notas de ETSU con la figura del problema 51).
2. **Las siete piezas del tangram** son todas múltiplos del triángulo chico: las grandes son 1/4 del cuadrado, la mediana,
   el cuadrado y el paralelogramo 1/8, las chicas 1/16; las medianas y los puntos medios explican cada mitad (NSW
   Department of Education, «Tangrams: investigating fractions»).
3. **El principio de Cavalieri** (1635): dos figuras que a cada altura tienen tiras del mismo largo tienen la misma área;
   el paralelogramo y el rectángulo de igual base y altura son el primer caso (MacTutor, biografía de Cavalieri).
4. **Los canales de riego de sección trapecial** (FAO, *Irrigation Water Management, Training Manual 7: Canals*, 1992):
   es la forma más usada; en suelo arenoso el talud se abre más, y el caudal es el área mojada por la rapidez.
5. **Varignon** publicó que los puntos medios de un cuadrilátero forman un paralelogramo; su libro salió en 1731, después
   de su muerte (MacTutor, biografía de Varignon). Hecho flojo: va con cautela y queda para Gerson (decisión 7).

## 8. Riesgos de orden con otras unidades (`requiere`)

- Herón y S = r · s son de Relaciones métricas y Puntos notables: solo como dato en ejemplos de examen.
- La semejanza (k²) es de Proporcionalidad y semejanza: solo como dato en un ejemplo de nivel 3 de la idea 2.
- La mediana del trapecio y su semisuma vienen de Polígonos y cuadriláteros: la idea 4 las usa con su nombre.
- El notable de 30° (cateto opuesto = mitad de la hipotenusa) viene de Triángulos: va como dato.
- Nada de senos (Trigonometría).

## 9. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas con los mismos ids y los mismos temas del catálogo.** Motivo: cada tema del catálogo tiene su idea y la
   admisión los pregunta todos. *Descartado:* una idea aparte de «regiones compuestas» (la del breve de ChatGPT): sumar y
   restar áreas entra como paso en las ideas 1 (Mira) y 4 (el cuadrilátero partido) y en los ejemplos de examen.
2. **Sin senos.** La fórmula ab · sen C ÷ 2 y la del cuadrilátero con el ángulo de las diagonales son de Trigonometría
   (`trigonometria.areas-y-lineas-notables`). Aquí el cuadrilátero cualquiera se parte con una diagonal, y el de
   diagonales perpendiculares mide d₁ · d₂ ÷ 2. *Descartado:* mantener el seno con «sen 30° = 1/2» como dato (la rama no
   presenta el seno).
3. **Avance:** los cinco ids conservan su nombre con otra Predice, sin sumar ni quitar ideas. La unidad va a
   `REHECHAS_E6` con la marca `prediccionAPO` (como Relaciones métricas): «Ya la estudié» no se toca.
4. **Colores:** h carmín como en Relaciones métricas; b naranja, B turquesa; S en violeta solo cuando se pide.
5. **Bloque nuevo `area` en `geo-objeto`** (aditivo): chacra con camino, terreno con cerca, marco, lote, cometa y plaza;
   dibujos de prueba con `data-prueba`.
6. **Prueba del curso:** dos ítems a la reserva (ap-01 altura fuera, ap-02 cadena de medianas) con su verificador, si las
   formas ya tienen sus pares.
7. **«En el mundo» de la idea 5 (Varignon) es historia, no consecuencia** (criterio 9 de 4k). No encontré una consecuencia
   real del área de Varignon que un alumno reconozca; queda con cautela para que Gerson decida si se queda o se quita (como
   la idea 6 de Proporcionalidad, que quedó sin «En el mundo»). *Descartado:* inventar un uso.
8. **Códigos:** GE7 y GE4 documentados; GE5 y GE6 parciales; GE-AR1 a GE-AR12, hipótesis (la investigación no tiene
   estudios de razón de áreas ni de cuadriláteros).

### Decisiones chicas al escribir (fases 2 a 5)

- **Predice de la idea 1 con otros números** que los de §4: BC = 24 m, AB = 20 m y el camino a 16 m (correcta 192 m²;
  240 m² el lado como altura, 288 m² la base alargada hasta el pie). Con 24, 17 y 8 la figura quedaba tan chata que el
  rótulo de AB caía sobre la prolongación.
- **Predice de la idea 3:** el distractor «como un triángulo» es 16 dm² (8 · 4 ÷ 2), el que sale con la altura nueva.
- **Predice de la idea 4:** la varilla corta cruza a la larga a 20 cm y 40 cm de sus lados, para que Mira muestre dos
  triángulos de alturas distintas que suman la varilla corta («crucen donde crucen»).
- **«En el mundo» de la idea 3 (Cavalieri):** historia más que consecuencia, como el de la idea 5; se queda con cautela
  para Gerson. El de la idea 2 (tangram) es un objeto real cuyas piezas explica la regla; también se marca.
- **Vértices sin letra en el trapecio** (idea 4): B es la base mayor; el lote y los ejemplos de trapecio llevan solo
  las medidas. Donde hace falta nombrar vértices (las diagonales del trapecio, ejemplo 11), la base mayor es BC.
- **Glosario:** se queda «equivalente» (lo pide el «ver» de Prisma y pirámide) y entran «lindero», «plomada», «canal»,
  «lote», «heredar», «avenida», «marco», «cometa», «varilla», «pileta» y «estaca». Salen «ángulo comprendido», «oblicuo»,
  «razón de áreas», «triángulo medio», «paralelogramo de Varignon» y «papiro Rhind» (ninguna otra unidad los pide).
- **Práctica `geo-areas-triangulares` 0.2.0:** 20 tipos en cinco ideas (base, fuera, otra, treinta · cev, total, cadena,
  punto · par, rombo, romboL, par30 · trap, trapH, diag, trapIso · pdentro, varignon, cuatro, trapLat), papel de 8
  generado; el papel viejo, hecho a mano, se reemplazó. `ampliadora` pasa a «Más mesas del tema» también aquí.
- **Prueba del curso:** no se agregaron ítems de reserva en esta pasada (queda para el cierre; ver el informe).

## 10. Cierre con criterio delegado (3 dic): lo que cambió de esta propuesta

Auditoría en `rutinas/auditoria/geometria.areas-poligonales.md` y lector en frío en
`rutinas/frio/geometria.areas-poligonales.md`.

- **«En el mundo» (§7b).** Se quedan el papiro Rhind (idea 1, ahora con la fuente que sí trae el problema 51: Peet,
  1923, y Hollings, 2025; MacTutor no lo menciona) y los canales de la FAO (idea 4, verificado: el Manual 7 dice que el
  trapecio es la forma más usada y que el caudal es el área mojada por la rapidez). Se reemplazan los tres flojos:
  idea 2, **la herencia repartida con cercas rectas** (Código Civil del Perú, art. 818: iguales derechos sucesorios de
  los hijos; las cercas desde una esquina dan lotes iguales si parten el fondo en tramos iguales); idea 3, **la caja de
  cartón que viaja plana** (FEFCO 0201 y ASTM D5118: la boca es un paralelogramo de paredes fijas cuya altura baja a
  cero); idea 5, **las cuatro esquinas dobladas al centro** (el doblez «blintz» del origami: los dobleces unen los puntos
  medios y las solapas tapan justo la mitad). Decisiones 7 y las chicas de Cavalieri y del tangram: cerradas así,
  decididas por la sesión, Gerson revisa después.
- **Colores (§6).** d₁ y d₂ pasan a tinta (en naranja y turquesa se confundían con b y B en la misma regla).
- **Prueba del curso (§9, decisión 6).** Entran a la reserva ap-01 (altura fuera) y ap-02 (dos medianas seguidas), con su
  verificador en `catalogo/pruebas/verificar.js` y los códigos GE-AR1, GE-AR2, GE-AR3 y GE6-parecidos-iguales en el
  diccionario.

