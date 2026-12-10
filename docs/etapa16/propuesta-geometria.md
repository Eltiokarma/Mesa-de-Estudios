# Propuesta de ideas: «Rectas y planos en el espacio»

`geometria.geometria-del-espacio` · Etapa 16 del plan de calidad · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`) · 10 dic 2026

Gerson delegó el criterio: esta propuesta es el guion con el que se escribió la unidad, y la sección 9 trae las
decisiones que tomé, cada una con su motivo y la alternativa descartada. **No hay ningún CONFLICTO CRÍTICO.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, etapa-delegada, lecciones-e10-e11, reglas-validador, redaccion-delegada, cierre-delegado),
`docs/teoria.md` (glosario, 4f a 4k y §5), `docs/3d.md` (§1 y §2), las reglas comunes de la etapa, la propuesta de
Razonamiento con figuras (`docs/etapa14/propuesta-geometria.md`) como modelo de formato, la unidad «Longitud de la
circunferencia y áreas circulares» como modelo de unidad terminada (su mapa, la idea 1 en código y su prueba), la teoría
anterior de esta unidad (v0.2.0: seis ideas sin misión, sin Datos, sin ejemplos y sin «En el mundo»), su ficha en
`catalogo/cursos/geometria.json`, sus plantillas (`geometria-espacio`, escena; `geo-proporcionalidad`, el tipo del
mástil), la investigación previa (`docs/investigacion/etapa16/geometria.geometria-del-espacio.md`), las tres preguntas
de San Marcos clasificadas en esta unidad (`docs/datos/admision-unmsm.csv`) y el glosario del curso
(`app/datos/glosario/geometria.json`).

---

## Lo que pregunta la admisión

San Marcos (3 preguntas, 2019-I a 2027-I): una varilla perpendicular al techo sostenida por cables iguales (Pitágoras
con el pie), un mástil perpendicular al suelo combinado con el teorema de la bisectriz, y el ángulo entre dos varillas
que se cruzan (se traslada una paralela y sale un triángulo equilátero). La UNI (sílabo CEPRE 2026-2, sesiones 24 a 26;
examen 2012-1, preguntas 26 a 28) pide perpendicularidad recta-plano, tres perpendiculares, ángulo recta-plano,
proyecciones, distancia entre rectas cruzadas y diedros. Lo que se repite: hallar el triángulo rectángulo escondido en
una figura del espacio y no confundir el ángulo pedido con otro que se ve en el dibujo.

## 0. Qué tiene hoy la unidad y qué se queda o sale

- **Se queda:** las seis ideas con sus `id` (`recta-perpendicular`, `proyeccion-y-angulo`, `tres-perpendiculares`,
  `diedro`, `rectas-cruzadas`, `triedro`), la pieza `geo-figura` en 3D con los ángulos rectos dibujados en el espacio, las
  cuatro mesas del laboratorio (la mesa 3D «La varilla y el diedro» y las tres mesas libres) y la historia (Monge).
- **Cambia:** todo lo demás. Cada idea gana objeto en la primera pantalla, misión, leyenda, Predice con Datos y
  distractores con su valor, regla explicada, «En el mundo», «Así se resuelve» de cinco pasos, «Ahora tú» con Datos y 15
  ejemplos. La unidad pasa a la versión 0.3.0.
- **Sale:** los senos y cosenos (ver decisión 1), los colores verde y rojo de las figuras viejas (decisión 3) y los
  términos «perspectiva», «planta» y «alzado» del glosario (solo vivían en la historia, que ahora los explica sola).
- **De la investigación previa tomé:** la lista de errores (una sola recta del plano, medir el dibujo, el ángulo con la
  normal por el ángulo con el plano, trazos cualesquiera para medir un diedro, el segmento más corto «a ojo», «si no
  son paralelas se cortan»), la idea de que el plano no es solo el piso y las fuentes de exámenes. **Descarté:** su
  orden de seis ideas (empieza por la determinación del plano y las posiciones relativas, y deja fuera el triedro), sus
  códigos E01 a E19 (sin fuente comprobable; las hipótesis útiles quedaron como GE-ESP1 a GE-ESP12), la proyección de
  áreas (decisión 5), Thales entre planos paralelos (decisión 6) y los datos del mundo de fichas comerciales. Todas las
  cuentas se rehicieron.

## 1. Las ideas, en orden

| # | id | Título | Temas del catálogo | Aprendizaje |
| --- | --- | --- | --- | --- |
| 1 | `recta-perpendicular` | Recta perpendicular a un plano | Recta perpendicular a un plano | Una recta es perpendicular a un plano si forma 90° con dos rectas del plano que se cortan en su pie; entonces lo hace con todas, y la punta, el pie y cualquier punto del plano arman un triángulo rectángulo. |
| 2 | `proyeccion-y-angulo` | Proyección y ángulo con el plano | Proyección ortogonal; Ángulo entre recta y plano | El ángulo de una recta con un plano es el que forma con su proyección; segmento, proyección y altura arman un triángulo rectángulo. |
| 3 | `tres-perpendiculares` | Teorema de las tres perpendiculares | Teorema de las tres perpendiculares | Si PA es perpendicular al plano y AB a una recta del plano, PB también lo es: PB es la distancia de P a esa recta. |
| 4 | `diedro` | Ángulo diedro | Ángulo diedro | Un diedro se mide con dos rayos perpendiculares a la arista, uno en cada cara; con trazos inclinados sale un ángulo menor. |
| 5 | `rectas-cruzadas` | Rectas cruzadas: ángulo y distancia | Distancia entre rectas cruzadas | Dos rectas cruzadas no se cortan ni son paralelas; su ángulo se mide trasladando una, y su distancia es la perpendicular común. |
| 6 | `triedro` | Ángulo triedro | Ángulo triedro | Tres caras forman un triedro si la mayor es menor que la suma de las otras dos y las tres suman menos de 360°. |

Ninguna idea usa algo que llega después. La 2 usa la 1 (la altura es perpendicular al plano); la 3 usa la 1; la 4 usa la
2 (el pie sobre la otra cara); la 5 usa la 1 y la 3 (perpendiculares en un cubo); la 6 no depende de las métricas.

## 2. Objeto de la primera pantalla (dibujos de prueba)

Todos con `geo-figura` en 3D y palabras sobre el dibujo (la pieza no tiene marca `data-prueba`; se anota aquí como
dibujo de prueba): 1, el mástil de la bandera del patio con sus cables y estacas; 2, una viga apoyada en el piso y su
sombra con el sol justo encima; 3, un poste de luz y el borde recto de la vereda; 4, una laptop (teclado, pantalla y
bisagra); 5, un puente peatonal sobre una pista; 6, las tres caras de cartulina de la esquina de una caja.

## 3. Misión de «Juega» (meta que el motor comprueba)

1. Endereza la varilla hasta que forme 90° con m y también con n (inclinación 0°).
2. Levanta la viga hasta que su sombra mida la mitad de la viga (60°).
3. Lleva X al punto del borde más cercano al foco (el pie de la perpendicular desde A; ahí PX = 5 m).
4. Gira los trazos hasta que marquen la abertura completa de la laptop (sesgo 0°).
5. Deja el puente a 5 m de la pista y cruzándola a 90°.
6. Achica la tercera cara hasta la menor con la que el rincón todavía cierra (30°, con caras de 120° y 100°).

## 4. La predicción de cada idea (con sus errores)

| Idea | Predicción | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | La varilla ya forma 90° con m y con n; se traza otra recta c del piso por O, a 45° de m. ¿Qué ángulo forma la varilla con c? | 90°, igual que con m y con n | 45° (GE-ESP2, lee el ángulo en el piso); «un poco menos de 90°» y «no se puede saber» (GE-ESP1) |
| 2 | Una viga de 10 m forma 60° con la vertical. ¿Cuánto mide su proyección sobre el piso? | ≈ 8,66 m | 5 m (GE-ESP4, toma el ángulo con la vertical como ángulo con el piso); 10 m (GE-ESP3); ≈ 11,55 m (GE-ESP3, la sombra «alarga») |
| 3 | Foco a 12 m de alto; el pie del poste a 5 m del borde de la pista. ¿Distancia del foco al borde? | 13 m | 12 m (GE-ESP5, da la distancia al piso); 17 m y ≈ 10,91 m (GE-ESP6, suma o resta mal) |
| 4 | Laptop abierta 30°; el borde alto de la pantalla a 24 cm de la bisagra. ¿A qué altura queda sobre el teclado? | 12 cm | ≈ 20,78 cm (GE-ESP7, el otro cateto); 24 cm (GE-ESP8, distancia a la arista); 8 cm (GE-ESP7, reparte en proporción al ángulo) |
| 5 | Cubo de 4 cm de arista: distancia entre la arista AE y la diagonal BD de la base. | 2√2 cm ≈ 2,83 cm | 4 cm (GE-ESP10, toma AB, perpendicular a una sola); 4√2 cm (GE-ESP10); 0 cm (GE-ESP9, «al prolongarlas se cortan») |
| 6 | Dos caras de 150° y 130°: ¿cuál puede ser la tercera? | 70° | 80° y 100° (GE-ESP11, suma de 360° o más); 20° (GE-ESP12, igualdad en la desigualdad) |

## 5. Tabla de letras y símbolos (campo `letras`)

P un punto fuera del plano; O el pie de la perpendicular desde P; A, B, C puntos del plano; m, n y c rectas del plano; ℓ
la recta del plano a la que se mide una distancia; X un punto que recorre ℓ; B′ la proyección de B; H el pie sobre la
otra cara de un diedro; r y s dos rectas cruzadas; θ el ángulo de una recta con un plano; α la medida de un diedro; φ el
ángulo entre dos rectas cruzadas; d una distancia; a la arista de un cubo; x lo que se busca; k la parte de un triángulo
notable. Los segmentos se nombran por sus extremos. «⊥» se lee «perpendicular a» y «∥», «paralela a» (se presentan en
«Lee»). Las caras de un triedro no llevan letra (a ya es la arista): se llaman por su medida.

## 6. Mapa de colores (§5b y las reglas del curso)

Naranja (`c-o`): el segmento o la recta inclinada que se estudia (el cable, la viga, PB, OP, la recta que se traslada).
Turquesa (`c-i`): la perpendicular (al plano, a la otra cara o común). Carmín (`c-h`): los ángulos (θ, α, φ y las caras
de un triedro). Violeta (`c-f`): solo lo pedido, en el texto del resuelto y en la respuesta; en las figuras lo pedido va
con «?». Lo que está en el plano (proyecciones, rectas del piso, aristas) va en tinta. Sin verde. Es el mismo criterio de
las unidades del curso con calidad 2 (ángulos en carmín, violeta solo para lo pedido, sin verde).

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

Había una escena (`geometria-espacio`, «El cubo que gira»), que queda en «Más mesas del tema» con `"rehacer"`, y el tipo
`mastil` de `geo-proporcionalidad` (su papel ya dice de qué unidad es cada problema). Práctica nueva
`plantillas/geo-rectas-planos` (formato «predicciones», 18 tipos, tres por idea, niveles 1 a 3):

| Idea | Tipos |
| --- | --- |
| recta-perpendicular | cable (1), altura (2), iguales (3) |
| proyeccion-y-angulo | sombra (1), alto (2), tramo (3) |
| tres-perpendiculares | borde (1), pie (2), rect (3) |
| diedro | tapa (1), arista (2), plano (3) |
| rectas-cruzadas | angulo (1), dist (2), caja (3) |
| triedro | cierra (1), rango (2), enteros (3) |

`casos.json` (uno por tipo) calculado con un script de Python aparte que trabaja con coordenadas; la prueba del generador
recalcula 300 semillas por tipo leyendo el enunciado. Papel de 8 problemas con Datos. Dos pares para la prueba del
curso, en la reserva: `ge-01` (tres perpendiculares) y `ge-02` (ángulo de una diagonal con la base).

### 7b. Datos del mundo (uno por idea)

1. El nivel de burbuja se apoya en dos direcciones que se cruzan para saber si una superficie está horizontal.
2. En Puno y Juliaca, dos veces al año el sol pasa justo por encima al mediodía y un poste vertical no da sombra.
3. En un techo inclinado, el agua baja en ángulo recto con la canaleta: en los mapas, cruza las curvas de nivel a 90°.
4. Los paneles solares se inclinan un ángulo cercano a la latitud del lugar.
5. Dos aviones cuyas rutas se cortan en el mapa vuelan a niveles separados 1 000 pies (unos 300 m): sus rutas se cruzan.
6. El balón de fútbol clásico: en cada vértice se juntan dos hexágonos y un pentágono, que suman 348°.

## 8. Riesgos de orden con otras unidades (`requiere`)

La unidad pide Relaciones métricas, y por esa cadena llegan Pitágoras y los triángulos rectángulos notables
(Congruencia), las diagonales del cuadrado, el circuncentro (Puntos notables) y el triángulo equilátero. No usa senos ni
cosenos, que el curso de geometría no ha presentado. Poliedros, que viene después, pide esta unidad: aquí el cubo y la
caja son solo el armazón donde viven rectas y planos; no se calculan áreas ni volúmenes.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Sin senos ni cosenos.** La versión anterior escribía AB′ = AB · cos θ. Elegí trabajar con triángulos notables y
   Pitágoras, porque ninguna unidad de geometría con calidad 2 usa razones trigonométricas y la cadena de `requiere` no
   pasa por trigonometría. Descarté agregar `trigonometria.razones-trigonometricas-agudas` a `requiere`.
2. **Se conservan las seis ideas y sus ids.** La investigación previa proponía otro orden (determinación del plano,
   posiciones relativas…) y dejaba fuera el triedro. Elegí mantener las seis, que calzan una a una con los temas del
   catálogo y con el sílabo de la UNI, y meter «posiciones relativas» dentro de la idea 5 (cortarse, ser paralelas o
   cruzarse). El avance migra con su bloque propio (`prediccionGE` / `estudiadaGE` en `nucleo/avance.js`).
3. **Colores.** Las figuras viejas usaban verde junto a naranja y rojo para lo pedido. Elegí el criterio del curso:
   naranja la oblicua, turquesa la perpendicular, carmín los ángulos, tinta lo que está en el plano y «?» para lo pedido.
4. **La idea 5 suma el ángulo entre rectas cruzadas** (San Marcos 2027-I lo preguntó). El tema del catálogo sigue
   llamándose «Distancia entre rectas cruzadas» para no mover la prueba del curso; descarté partir la idea en dos.
5. **La proyección de un área (S′ = S · cos α) no entra.** Necesita el coseno y cargaba la regla del diedro con una
   tercera cosa. Queda anotada para cuando se rehaga Prisma y pirámide.
6. **Thales entre planos paralelos no entra aquí.** UNI 2012-1 lo preguntó una vez; es proporcionalidad, y esta unidad
   ya tiene seis ideas llenas. Queda anotado para una ampliación de `geo-proporcionalidad`.
7. **Objetos dibujados con `geo-figura`** (mástil, viga, poste, laptop, puente, caja), con palabras sobre el dibujo. Son
   dibujos de prueba; Gerson decide cuáles se encargan como vectores.
8. **Códigos GE-ESP1 a GE-ESP12, todos hipótesis.** Los ocho viejos se reordenaron y se sumaron cuatro; quedan
   descritos en `docs/investigacion/geometria-ideas-erroneas.md` (sección de la etapa 16).

9. **Predice de la idea 2 sin la sombra de 30° en los Datos** (decidido por la sesión, Gerson revisa después). Los Datos
   decían «a 30° del piso la sombra midió ≈ 8,66 m», que es la respuesta. Ahora dan el triángulo de 30° y 60° y √3 ≈ 1,732.
   El juego sí muestra la sombra a 30° (es lo que se juega); se mantiene, porque lo que mide la predicción es pasar del
   ángulo con la vertical al ángulo con el piso.
10. **Distractores sin error real, cambiados** (decidido por la sesión). Ejemplo 11 de la idea 2: «4 cm y 4√6 cm» por
    «4√2 cm y 12 cm» (suma tres aristas) y «4√2 cm y 8 cm» (usa como altura la diagonal de una cara). Ejemplo 12 de la
    idea 6: «x es menor que 90°» por «Existe para cualquier x» (acepta la igualdad, GE-ESP12). En «Ahora tú», el «doble
    de la rampa» pasa a «reparte en proporción al ángulo» (GE-ESP7), y los repartos van con «≈». Los 30° y 120° sin
    explicación de las ideas 4 y 5 se explican como medidas del dibujo en perspectiva o como suplemento.
11. **«Ahora tú» de la idea 5 con pares de rectas nuevos** (AD y FH, AC y DE, CH y AF), porque los anteriores repetían
    los ejemplos 2, 5 y 8. «Así se resuelve» de la idea 5 usa aristas de 10, 14, 18 y 22 cm y «Ahora tú», múltiplos de
    4 desde 8 (no se cruzan ni repiten la predicción, de 4 cm, ni el ejemplo 6, de 6 cm). Los triedros generados evitan
    los pares de la predicción, la misión y los ejemplos 6 y 7, y el caso 2x, 3x, 4x.
12. **Mesas del laboratorio más chicas en su rango** para que los rótulos quepan: sombra con ángulos de 15° en 15° y AB
    desde 2 m; tres perpendiculares con PA desde 1 m; diedro de 30° a 150° con OP desde 2 m. Si una medida no encuentra
    sitio, se quita del dibujo (la lectura la sigue dando). Las lecturas usan «≈» cuando redondean.

## Estado al cerrar el constructor (10 dic)

Un segundo constructor terminó lo que faltaba. La unidad queda lista para el auditor (sin `calidad: 2`; la pone la sesión).

- **Ideas:** las seis completas, 15 ejemplos cada una (5 por nivel). Validador con `calidad: 2` simulada: 0 problemas
  con 400 semillas. Papel de toda la ficha (regla 18): sin fallas, después de dar Datos al problema p7 de
  `geo-proporcionalidad` (el del mástil, de esta unidad).
- **Cuentas rehechas aparte:** `contenido/teoria/geometria/geometria-del-espacio.test.js` (17 pruebas en verde). Los 90
  ejemplos se rehacen con coordenadas en el espacio (distancia de un punto a una recta, ángulo y distancia entre rectas
  cruzadas en una caja con coordenadas, sección del diedro) y con fuerza bruta para los triedros; «Ahora tú» y «Así se
  resuelve», leyendo el texto, en 400 semillas por idea; toda igualdad escrita en una ecuación se evalúa. Salieron y se
  corrigieron: explicaciones de distractores que no daban su valor (ideas 1, 2, 3, 4, 5 y 6), cuentas escritas en la
  prosa (unas 20, ahora en la ecuación o en palabras), redondeos sin «≈» en «Ahora tú» y en las lecturas, y casos que
  repetían la predicción o un ejemplo (decisión 11). La letra correcta de nivel 3 queda 6 por letra.
- **Figuras:** ningún rótulo sin sitio libre en 974 figuras (antes 456, casi todas del laboratorio y del triángulo PAB de
  la idea 3, que ahora se dibuja más ancho); la laptop de 30° se ve más grande; las caras angostas del triedro llevan su
  medida afuera. `herramientas/ecuaciones-ancho.js`: todo cabe (se partieron las reglas de las ideas 3, 5 y 6).
- **«En el mundo»:** comprobados la separación vertical de 1 000 pies (OACI), el Telstar de 1970 (32 gajos, icosaedro
  truncado), las fechas del paso del sol por el cenit en Juliaca y Puno (calculadas con la declinación: 5 a 8 de
  noviembre y 6 a 8 de febrero) y el agua en ángulo recto con las curvas de nivel (la fuente pasa a la guía de cuencas de
  Minnesota; no hallé la página del USGS). El nivel de burbuja y la inclinación de los paneles quedan como regla práctica.
- **Ítems:** `ge-01` y `ge-02` pasan `pruebas.test.js`; las opciones redondeadas de `ge-01` ahora llevan «≈».
- **Falta:** lector en frío y auditor (cierre delegado); `npm run catalogo` final y `VERSION` los hace la sesión.
