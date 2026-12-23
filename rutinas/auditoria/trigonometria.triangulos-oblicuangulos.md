# Auditoría de contenido: «Resolución de triángulos oblicuángulos» (trigonometria.triangulos-oblicuangulos)

23 dic 2026. Auditor externo (etapa 18), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara:
`docs/molde-unidad.md`. Reglas automáticas: `docs/metodo/unidad/reglas-validador.md`. Decisiones:
`docs/etapa18/propuesta-trigonometria.md` (§9). Lo que vio el lector en frío está en
`rutinas/frio/trigonometria.triangulos-oblicuangulos.md`.

**Qué se revisó.** La teoría `contenido/teoria/trigonometria/triangulos-oblicuangulos.js` (sin `calidad: 2`): las 6 ideas
con sus 7 momentos, los 90 ejemplos, «Ahora tú» y «Así se resuelve» (200 semillas por idea), el glosario, las 4 mesas del
laboratorio y la historia. La práctica `plantillas/trig-leyes-triangulo/` (18 tipos, `casos.json`, `papel.json` de 8) y
los pares tri-09, tri-10, tob-01 y tob-02 de la prueba del curso. La app a 390 px en claro (132 capturas), y en oscuro
celular, claro ancho (1366) y oscuro ancho: los 42 momentos y las mesas. Servidor propio en el puerto 4204.

**Cuentas.** Rehechas con scripts propios (`/tmp/claude-0/s/621114454648/scratchpad/e18out/trigonometria.triangulos-oblicuangulos/aud/`), que de la unidad solo leen el texto: los 90 ejemplos a mano y con
solver propio (ley de senos, cosenos, fuerza bruta del compás, rumbos como direcciones); las 6 Predice con sus
distractores; 1200 casos de «Ahora tú» (200 semillas × 6 ideas: una sola opción vale lo correcto, mínimo 4 opciones, sin
textos repetidos); todas las variantes de «Así se resuelve» (44); las 6 misiones de juego y las 19 invitaciones del
laboratorio por fuerza bruta (ninguna se cumple sola, todas se alcanzan); el papel y los cuatro pares. Una sola cuenta
mala (M1). Validador con `calidad: 2` simulada y 200 semillas: 0 problemas, antes y después.

## Graves

- **G1. «Así se resuelve» de cosenos: rótulos cruzados.** El enunciado dice «b km hasta Q y c km hasta P» y la figura
  rotulaba MQ con c y MP con b (lo vio el lector; el auditor no lo había visto en el código). Corregido, con prueba.
- **G2. La regla de rumbos no alcanzaba para «Ahora tú».** No cubría «una del norte y otra del sur, hacia lados
  opuestos»: con la regla salía 110° donde es 150°, y «norte y sur: 180° − …» no decía qué se resta. Regla reescrita con
  los cuatro casos; la prueba la compara con las direcciones en 16 pares.
- **G3. Regla 3: la Predice del caso ambiguo mostraba B₁ y B₂.** La pregunta es «¿hay otro triángulo?» y la figura ya
  dibujaba los dos. Ahora dibuja uno solo (opción `solo` del compás); lo revelado trae los dos.

## Medias

- **M1. «Uno, no rectángulo» con un triángulo rectángulo.** `ca-cuantos` con A = 53°, b = 15, a = 20 es el 15-20-25,
  recto en C. Se descarta a = b · tan A, en la unidad y en la práctica (el juez solo miraba el recto en B).
- **M2. Rumbos: dos puntos «P» y un «puerto O».** Mira y «Así se resuelve» llamaban P al puerto y al primer bote, y el
  texto decía «puerto O», «ángulo POQ» (O es el oeste). Ahora: puerto P, botes A y B, ángulo APB.
- **M3. El glosario daba la Predice de la idea 2** («37° y 143° son suplementarios»). Cambiado a 53° y 127°.
- **M4. La mesa «cosenos-libre» armaba 3, 5 y 120° y leía a = 7,** la Predice de la idea 3. b y c van ahora de 4 a 8
  (**decidido por la sesión, Gerson revisa después**).
- **M5. Rótulos encimados** (lector): la H tapaba la medida de la base y «14 cm» parecía medir HC; las cotas de Mira de
  que-ley y de proyecciones tapaban los ángulos; en rumbos se encimaban «8 km», «5 km», «7 km» y «60°». La base va en
  cota por debajo cuando la altura cae dentro, las sombras bajan, y el largo de cada ruta va junto al punto.

## Menores

Corregidas: «el segundo corte cae detrás de A» cuando a = b (cae en A; unidad, papel p2 y mesa del compás); «Con tres
datos que incluyen un lado…» (falso con LLA); Datos con un solo coseno que delataban el ángulo (`lc-angulo`, `lc-forma`,
papel p7); «√289 ≈ 17» (es exacto); «N 60° E gira al revés» (al revés es N 60° O); «4√3 empareja AC con 60°»;
«ceviana» en dos títulos (término de Áreas); números repetidos entre «Así se resuelve» y los ejemplos (muelles a 50 m,
escala 4 del compás); cuatro «Vale si» que no eran condiciones; la ley de tangentes sin «para qué»; el salto a 127° en
el ejemplo 5 del caso ambiguo; la nota de historia atribuía a al-Tusi una pregunta que la fuente no dice.

Sin corregir (se anotan): papel p4 repite los números del ejemplo 13 de que-ley; el ejemplo 15 de proyecciones lista la
ley de proyecciones en Datos y resuelve con senos; tob-02 no da tan 45° = 1 ni, en B, tan 53°; tri-10 figura con la
plantilla «caso-ambiguo» aunque mide cosenos; las respuestas de nivel 3 se nombran con letras A–E junto a vértices A,
B, C; la lectura del juego separa datos con « · », que el lector leyó como multiplicación (es del lector de la app,
otro dueño); en «Así se resuelve» los Datos traen la ley con a, b, c y la figura usa P, Q, M; el globo, el río y los
botes son puntos y flechas (sin objeto dibujado); en rumbos, el arco chico queda bajo el punto del bote en una variante.

## Lo que está bien

Regla 3 en las otras cinco ideas (el juego no da el valor de la Predice); un color por variable (ángulos carmín, a
naranja, b turquesa); contenido propio; ningún ejercicio que pide un valor tiene dos triángulos; letras de nivel 3
repartidas (A7 B6 C6 D4 E7); sin desbordes a lo ancho ni errores de página en claro, oscuro y 1366.

## Fuentes

- Historia: MacTutor, «Nasir al-Din al-Tusi» (verificada el 23 dic: el *Tratado del cuadrilátero* como primera
  exposición del sistema de la trigonometría plana y esférica, con la fórmula de senos para triángulos planos).
- «En el mundo»: no hay (decisión 8 de la propuesta). No se añadió: no se halló un dato verificable propio.

## Ejercicios compartidos con «Áreas y líneas notables»

1. Ejemplo 15 de ley-de-cosenos (AB = 5, B = 60°, D sobre BC con BD = 3, AD = √19) es el tipo `ce-cos` de
   `plantillas/trig-areas` (idea «cevianas»; semillas 98 y 38 dan los mismos números).
2. Predice y Mira de ley-de-cosenos (3, 5, 120° → 7) es el ejemplo 8 de «cevianas» de Áreas (B = 120°, AB = 3, BD = 5).
Los dos miden la ley de cosenos y no usan ninguna propiedad de cevianas ni de áreas: **se quedan aquí**; el auditor de
Áreas cambia los suyos. Los pares tob-* y arl-* no comparten ejercicio.

## «Ver el camino»

`contenido/camino/trigonometria/triangulos-oblicuangulos.js` no contradice la teoría (pareja lado-ángulo, opuesto,
sombras, suplemento, 37°/53°, B₁ y B₂, líneas norte-sur). Diferencias: el camino tiene la familia «diámetro
circunscrito» (a/sen A = 2R), que la propuesta sacó de esta unidad (decisión 3: es de Áreas); usa la incógnita «x» y
«ángulo que forman» donde la teoría dice «entre ellos»; en rumbos nombra los puntos A, C, B (la teoría, P, A, B).

## Reglas propuestas para el validador

- La figura de una Predice no puede rotular puntos con subíndice (B₁, B₂) si la pregunta es de «¿cuántos?» o «¿hay otro?».
- En una figura, ningún rótulo de punto repetido.
- «√n ≈» con n cuadrado perfecto.

## Correcciones

Cuatro commits en la rama `e18/trigonometria.triangulos-oblicuangulos`. Pruebas: práctica y prueba propia, 33 pasan
(eran 23; 10 nuevas); `teoria.test.js` de la unidad pasa; validador con calidad 2 simulada, 0 problemas.

## Segunda pasada (23 dic, pedida por la sesión)

Corregido, con prueba en la prueba propia: el ejemplo 15 de proyecciones se resuelve ahora con la ley de proyecciones
(las dos sombras sobre a miden a/2: la altura es mediana); tob-02 da tan 45° = 1 (forma A) y tan 53° = 4/3 (forma B);
el ejemplo 13 de que-ley pasa a BC = 42 (h = 18) para no repetir el papel p4, que arma `herramientas/papel-generador.js` (BC = 28) y no se edita a mano. De las tarjetas del lector: 08 (despeje de
cos A a la vista, sin θ), 11 (pasos hasta h = 30/√3), 13 (Datos sin la semisuma hecha); niveles: el ejemplo 14 del caso
ambiguo cuenta los enteros a que dan dos triángulos (A = 37°, b = 15: cinco) y el 8 de rumbos gira 150° cruzando el
norte y el este (S 65° E); el arco del compás pasa 14° de cada corte y ya no cruza «a = …» ni «b = …».

Decidido por la sesión: los dos ejercicios compartidos con Áreas se quedan aquí; tri-10 sigue con la plantilla
«caso-ambiguo». Solo se anota (son de la app, otro dueño): las alternativas A–E junto a vértices A, B, C y la lectura
del juego con « · ».

Pruebas al cierre: práctica, prueba propia y `catalogo/pruebas/*.test.js`, 97 pasan y 0 fallan; `teoria.test.js` de la
unidad pasa; validador con calidad 2 simulada, 0 problemas.

## Tercera pasada (23 dic, tras el segundo lector)

El segundo lector no halló cuentas malas ni figuras que contradigan su enunciado. Se corrigió, con prueba:
- **Rótulos de ángulo en el vértice equivocado.** Triángulo muy obtuso (127°, 37°): el rótulo del ángulo agudo de la
  base va fuera del vértice (opción nueva `fuera` del arco en `nucleo/kit/piezas/triangulo.js`, pieza compartida: solo
  actúa si se pide; `tri()` de la unidad la pide con un ángulo menor de 50° y la base menor que la mitad del ancho).
  Compás: con un corte cerca de A, «30°» va a la izquierda de A y «143°» bajo la base, junto a B₁. Proyecciones: las
  sombras del juego van juntas bajo la base. Rumbos: el nombre de cada extremo va más allá de la punta, el arco no pasa
  de la mitad de la ruta, y el rótulo del tramo que une va del lado libre.
- **Figuras que regalaban «¿cuántos?»:** los cuatro ejemplos de nivel 1 del caso ambiguo ya no dibujan cortes ni compás.
- **Textos:** ley-de-senos Juega (arrastrar C o mover A y B; B empieza en 45°, no en el tope); que-ley (la altura «forma»
  dos triángulos rectángulos, caiga dentro o fuera; se dice cuáles son los notables); regla de rumbos en dos renglones
  (todo medido desde el norte: mismo lado, resta; lados opuestos, suma); Mira de cosenos ya no nombra la altura antes
  de dibujarla; ejemplo 3 de que-ley (despeja cos C, sin θ); ejemplo 14 de que-ley (altura dibujada y paso intermedio);
  niveles de proyecciones (el tercer ejemplo es de sombras; las tres tangentes ya no traen la semisuma hecha).

Queda igual, anotado: la ley de tangentes sin juego propio; objetos sin dibujar; los Datos con a, b, c cuando la figura
usa otras letras; la lectura con « · » y las letras A–E (app). Pruebas al cierre: 22 en la prueba propia; con la
práctica, la prueba del curso y el kit, todo en verde; validador con calidad 2 simulada, 0 problemas.

## Cierre: un solo camino en rumbos (23 dic)

La caja de la regla dice «S θ E: a 180° − θ del norte» (antes «= N (180° − θ) E», que no es un rumbo). Predice, Mira
(110° − 50° = 60°), «Ahora tú», «Así se resuelve», los ejemplos 4, 6, 10 y 11 y el papel p6 y p8 explican el ángulo por
el camino de la regla: los dos rumbos desde el norte; mismo lado, resta; lados opuestos, suma. Si las dos rutas nacen en
el sur se miden desde el sur (lo dice el «Vale si»). Cambio igual en la práctica. Prueba propia: 24 pruebas.
