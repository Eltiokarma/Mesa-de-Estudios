# Propuesta de ideas: «Resolución de triángulos oblicuángulos»

`trigonometria.triangulos-oblicuangulos` · Etapa 18 del plan de calidad, primera unidad de la rama «Resolución de
triángulos» · fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`) · 22 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad. Las dudas van como **decisiones tomadas** (sección
9), cada una con su motivo y la opción descartada. **No hay ningún conflicto crítico.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), las
decisiones de las etapas 2 a 5 y 17, la propuesta de trigonometría de la Etapa 17 (formato), «Triángulos rectángulos»
(calidad 2: ayudas, idea 1 entera, ejemplos, glosario y cierre), las piezas `trig-vista` y `trig-plano`, la teoría
actual de esta unidad (v0.1.0, entera), su ficha del catálogo, sus dos plantillas (`caso-ambiguo` y `trig-oblicuangulos`),
la prueba del curso (`catalogo/pruebas/trigonometria.json`), el glosario del curso, la investigación de ChatGPT
(`docs/investigacion/etapas-17-20/trigonometria.triangulos-oblicuangulos.md`, entera) y las preguntas de San Marcos de la
unidad (`docs/datos/admision-unmsm.csv`).

Pedido de Karma para esta etapa: que la trigonometría entrene también la **visión**: mirar la figura y reconocer qué ley
usan sus datos (senos o cosenos) y dónde conviene trazar una altura. Se cumple con una idea propia (la 4) y con ejemplos
de «¿qué ley?» en todas las demás. Cuidado pedido con el caso ambiguo: **todo ejercicio que pide un valor tiene un solo
triángulo** (la prueba propia lo comprueba con fuerza bruta).

## Lo que pregunta la admisión

San Marcos (2019-II a 2026-I, `docs/datos/admision-unmsm.csv`): ley de senos con ángulo doble (2019-II), ley de cosenos
en una lámina (2020-I), cosenos con una ceviana (2021), senos y proyecciones con dos veleros (2022), lado mínimo con
cosenos y área (2023-I), cosenos con dos depresiones desde un faro (2023-I), ley de tangentes (dos preguntas, 2026-I).
La UNI la trae en la semana 14 del sílabo. Los rumbos se preguntan mucho, pero en razonamiento matemático
(«Traslados y puntos cardinales»); aquí van como aplicación de las leyes.

Lo que más pesa en el examen: elegir la ley por los datos, la ley de cosenos con el coseno negativo de un obtuso, el
«a² = b² + c² ± bc» que delata 60° o 120°, la altura que parte un triángulo en dos notables y la ley de tangentes.

## 0. Qué tiene hoy la unidad y qué se queda o sale

v0.1.0 (14 nov), sin calidad. Cinco ideas: `ley-de-senos` (triángulo inscrito; Predice: el diámetro), `caso-ambiguo`
(compás; Predice: A = 30°, a = 5, b = 8, dos triángulos), `ley-de-cosenos` (Predice: √129), `proyecciones-tangentes` y
`rumbos`. Sin ejemplos, sin «Lee», sin misiones, sin leyendas, sin datos. Laboratorio de cuatro mesas: la mesa 3D
`torre-rumbos` (primera) y tres planas.

- **Se quedan** los cinco ids (con otra Predice cada uno) y el laboratorio entero, con sus ids y su orden (la mesa 3D
  primero, sin cambios). Se reusan sus dibujos del compás, de las proyecciones y de los rumbos, rehechos sobre
  `trig-plano`.
- **Sale** el circunradio: la razón común «2R» es de «Áreas y líneas notables», que define circunradio y circunferencia
  circunscrita (decisión 3). Sale del glosario «diámetro». «Inscrito» se queda (sin `simple`), porque «inradio», de
  Áreas y líneas notables, lo nombra; la idea 1 lo usa en un ejemplo de nivel 3.
- **Entra** una idea nueva, `que-ley` («¿Senos, cosenos o una altura?»): la visión que pidió Karma.
- Cambian los colores: los ángulos pasan todos a carmín (regla de la rama) y sale el verde (decisión 4).

## 1. Las ideas, en orden

| # | id | título | aprendizaje (lo que el alumno puede decir al terminar el juego) |
|---|----|--------|----|
| 1 | `ley-de-senos` | Cada lado con su ángulo | Cada lado entre el seno de su ángulo opuesto da lo mismo en los tres: un lado crece con el seno de su ángulo, no con el ángulo. |
| 2 | `caso-ambiguo` | ¿Uno, dos o ningún triángulo? | Con dos lados y el ángulo opuesto a uno, el lado que gira puede cortar dos veces: el seno da B y también 180° − B. |
| 3 | `ley-de-cosenos` | Pitágoras con corrección | Con dos lados y el ángulo entre ellos, el tercero sale de a² = b² + c² − 2bc cos A; si A es obtuso, la corrección suma. |
| 4 | `que-ley` | ¿Senos, cosenos o una altura? | Con un lado y su ángulo opuesto van los senos; sin esa pareja, los cosenos; con dos ángulos notables sobre un lado, una altura. |
| 5 | `proyecciones-tangentes` | Sombras y tangentes | Cada lado es la suma de las sombras de los otros dos sobre él; con un ángulo obtuso, una sombra se resta. |
| 6 | `rumbos` | Rumbos: desde el norte o el sur | Un rumbo se mide desde el norte o el sur hacia el este o el oeste; dos rumbos dan el ángulo para la ley de cosenos. |

Orden: senos antes que el caso ambiguo (lo usa); cosenos antes de «¿qué ley?» (elige entre las dos); proyecciones y
rumbos al final porque usan las dos leyes.

## 2. Objeto de la primera pantalla (piezas sin cambios; dibujos de prueba)

Todas las ideas usan `trig-plano` (sin ejes): el triángulo con su centro de gravedad en el origen, así los rótulos de los
lados salen hacia afuera y los de los ángulos hacia adentro. No hace falta pieza nueva ni tocar una común.

1. Un triángulo con la base AB fija; el dedo arrastra el vértice C. Los lados a y b llevan su largo.
2. El compás: A fijo en 30°, el lado b de 8 y el lado a que gira desde C hasta cortar el suelo (una, dos o ninguna vez).
3. Una bisagra: los lados b y c fijos (3 y 5) y el ángulo A que se abre de 30° a 150°; el lado a se estira.
4. Un triángulo con dos ángulos notables en la base y el lado conocido; el alumno elige desde qué vértice baja la altura.
5. Un triángulo con las sombras de a y b sobre la base (proyecciones), cada una del color de su lado.
6. La rosa de los vientos con dos visuales desde un faro.

## 3. Misión de «Juega»

1. «Haz que el lado a mida el doble que b.» Se logra con A = 90° y B = 30°: el ángulo es el triple, el seno el doble.
2. «Busca el largo de a con el que el compás apenas toca el suelo.» a = 8 · sen 30° = 4: un solo triángulo, rectángulo.
3. «Abre A hasta que a² sea igual a b² + c².» Con 90°, el coseno es 0: queda Pitágoras.
4. «Baja la altura que parte el triángulo en dos triángulos notables.» Es la que sale del vértice del ángulo que no es
   notable.
5. «Haz que B sea obtuso y mira la sombra de a.» La sombra sale del triángulo: se resta.
6. «Pon el segundo bote al sureste, a 90° del primero.» Las dos visuales forman un ángulo recto.

## 4. La predicción de cada idea

Cada Predice da en «Datos» solo valores y equivalencias (nunca la ley), y sus opciones salen de errores con nombre.

1. A = 30°, B = 120°, a = 4 cm: ¿b? → **4√3 cm**. Errores: 16 cm (TR10, el lado crece como el ángulo), 4√3/3 cm
   (LS-INVERSA, la pareja invertida), 4 cm (LS-OPUESTO, el lado opuesto al otro 30°).
2. A = 30°, b = 12 cm, a = 10 cm: sale sen B = 3/5 y la calculadora da B ≈ 37°. ¿Hay otro triángulo? → **sí, con
   B ≈ 143°**. Errores: «no, la calculadora da uno» (TR23), «sí, con B ≈ 113°» (180° − 30° − 37°: es C, no B), «no: la
   altura mide 6 cm» (LS-NINGUNO). Los datos no son los del par tri-09 de la prueba del curso (A = 30°, a = 5, b = 8 o
   b = 6), que ni la teoría ni la práctica repiten.
3. b = 3, c = 5, A = 120°: ¿a? → **7**. Errores: √19 (LC-SIGNO, restó la corrección), √34 (LC-PITAGORAS, sin
   corrección), 8 (LC-SUMA, b + c).
4. B = 53°, C = 45°, BC = 14 cm: ¿la altura desde A? → **8 cm**. Errores: 7 cm (ALT-MITAD, la altura no cae en el punto
   medio), 11,2 cm (ALT-HIPOTENUSA, BC no es hipotenusa), 14 cm (ALT-TODO, toda la base como cateto de 45°).
5. a = 20 cm, b = 15 cm, A = 127°, B = 37°: ¿c? → **7 cm**. Errores: 25 cm (LP-SIGNO, suma las sombras; Pitágoras da lo
   mismo), 16 cm (LP-UNA, solo la sombra de a), 9 cm (LP-OTRA, solo la de b).
6. Un bote al N50°E y otro al S70°E desde un faro: ¿ángulo entre las visuales? → **60°**. Errores: 20° (RUMBO-RESTA),
   120° (RUMBO-SUMA), 30° (RUMBO-ESTE, mide desde el este).

## 5. Tabla de letras (va también en el campo `letras`)

| letra | qué es |
|---|---|
| A, B, C | los vértices del triángulo y la medida de su ángulo (la notación del examen) |
| a, b, c | el lado opuesto a A, a B y a C |
| h | una altura del triángulo |
| m, n | las sombras (proyecciones) de dos lados sobre el tercero |
| θ | el ángulo entre dos visuales, o un rumbo |
| N, S, E, O | los puntos cardinales |

Las alternativas de los ejemplos de nivel 3 se nombran por su valor (las figuras tienen los puntos A, B y C).

## 6. Mapa de colores (§5b, la regla de la rama)

- Los ángulos A, B, C y θ en **carmín** (c-h).
- El lado a en **naranja** (c-o), el lado b en **turquesa** (c-i), el lado c en **tinta**.
- La altura h y las sombras m y n: h en tinta, punteada; las sombras con el color del lado que proyectan.
- Sin violeta y sin verde. La respuesta va en el color de su magnitud (un lado c, en tinta y negrita).

## 7. Práctica y datos del mundo

Plantilla nueva `trig-leyes-triangulo` (formato predicciones, tres tipos por idea: nivel 1, 2 y 3), con los mismos
constructores de «Ahora tú» copiados con herramienta, `juez.js` independiente que rehace cada cuenta, `casos.json`,
`papel.json` (de herramientas/papel-generador.js) y su prueba. La ficha de la unidad queda con `trig-leyes-triangulo` y
`caso-ambiguo` (la escena pasa a «Más mesas del tema» con `"rehacer": true`; la usan los pares tri-09 y tri-10 de la
prueba del curso). `trig-oblicuangulos` sigue con «Áreas y líneas notables», que la comparte.

| idea | nivel 1 | nivel 2 | nivel 3 |
|---|---|---|---|
| ley-de-senos | ls-lado: lado con dos ángulos | ls-ala: lado entre dos ángulos (C primero) | ls-razon: ángulos en razón, lados en razón |
| caso-ambiguo | ca-cuantos: cuántos triángulos | ca-segundo: el otro ángulo | ca-unico: el valor cuando el dato decide |
| ley-de-cosenos | lc-lado: el tercer lado | lc-angulo: un ángulo con tres lados | lc-forma: a² = b² + c² ± bc |
| que-ley | ql-cual: qué ley usan los datos | ql-altura: la altura entre dos notables | ql-examen: elegir y calcular |
| proyecciones-tangentes | pt-proy: suma de sombras | pt-tan: ley de tangentes | pt-forma: expresiones con a cos B |
| rumbos | ru-angulo: ángulo entre rumbos | ru-rumbo: el rumbo de vuelta | ru-distancia: dos tramos y cosenos |

Dos ítems para la reserva de la prueba del curso (`tob-01`, `tob-02`, con su verificador en `catalogo/pruebas/verificar.js`):
la ley de cosenos con 120° (dos lanchas, dos ciclistas) y la altura entre dos notables (un árbol y una torre vistos desde
la otra orilla). Errores nuevos de la prueba: ALT-MITAD, ALT-MEDIO y ALT-HIPOTENUSA (hipótesis de aula).

«En el mundo»: no va en esta versión (es opcional; decisión 8).

## 8. Riesgos de orden con otras unidades

- Usa de «Triángulos rectángulos» (calidad 2): razones de 30°, 37°, 45°, 53° y 60°, la altura y los ángulos de
  depresión. De «Reducción al primer cuadrante» (calidad 2): sen(180° − x) = sen x y cos(180° − x) = −cos x.
- La ley de tangentes usa semisuma y semidiferencia, de «Transformaciones» (calidad 2): se citan, no se redefinen.
- No usa circunradio ni área (son de «Áreas y líneas notables», que viene después).

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas: las cinco de antes y «¿Senos, cosenos o una altura?».** Motivo: Karma pidió entrenar la visión, y elegir
   la ley es lo que decide el examen. Descartado: repartir la elección en las otras ideas sin una propia.
2. **Ningún ejercicio que pide un valor tiene dos triángulos.** Cuando los datos son LLA, el enunciado da a ≥ b o dice si
   el ángulo es agudo u obtuso. Las preguntas de «¿cuántos?» son las únicas con varios.
3. **Sale el circunradio (2R).** Es de «Áreas y líneas notables», que lo define y viene después; adelantarlo dejaba un
   término sin definir. Descartado: mantener la Predice del diámetro.
4. **Todos los ángulos en carmín; a naranja, b turquesa, c tinta.** Es la regla de la rama; la pareja lado–ángulo se lee
   por la letra (a minúscula frente a A mayúscula), y el juego de la idea 1 la marca con un arco. Descartado: el color
   por pareja de la versión vieja (usaba verde junto a naranja).
5. **Notación A, B, C para vértices y ángulos**, como el examen. Las alternativas se nombran por su valor.
6. **Errores:** TR10, TR23, TR24 y TR25 del informe de la rama (hipótesis de aula); los LS-*, LC-*, ALT-*, LP-*, LT-* y
   RUMBO-* son hipótesis de aula (la investigación de ChatGPT los describe sin fuente medida: TO-01 a TO-16).
7. **Las dos plantillas viejas se quedan donde están.** `caso-ambiguo` pasa a «Más mesas del tema» con `"rehacer": true`
   (sigue en las dos fichas; su papel dice de qué unidad es cada problema: p1 a p8 de esta, p9 y p10 de Áreas);
   `trig-oblicuangulos` sale de esta ficha y de su `plantilla.json`, y sigue solo en «Áreas y líneas notables» (su fila de
   `nucleo/repaso-tipos.js` sale: ya no es mixta; sus tipos circunradio, faro y ley-tangentes quedan fuera del repaso).
8. **Sin «En el mundo» en esta versión.** La investigación trae el puente Q'eswachaka, que no es un triángulo oblicuángulo
   resuelto; no hallé un hecho verificable que no repitiera otra unidad. Queda para la sesión que audita.
