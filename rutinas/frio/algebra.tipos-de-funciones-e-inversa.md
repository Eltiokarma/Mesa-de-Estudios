# Informe del lector en frío: Tipos de funciones y función inversa

Alumno de 5.º de Juliaca. Solo vi las PNG. En Lee vi solo la tarjeta 1/3, en Mira solo el paso 1 y en «Así se resuelve» solo el paso 1. Lo digo una vez y no lo cuento como falla. No hay capturas de «En el mundo» (6) para paridad, monótona, inyectiva ni modelación; solo para inversa. Las carpetas `claro-cel-ej-*` no estaban en mi encargo y no las revisé.

## Parte 1: momentos

### 1. Funciones par e impar
- **Lee:** un arco de puente con cables verticales, −x violeta y x naranja, 0 al centro con línea punteada. Reconozco el arco y los cables, aunque falta el tablero del puente (la vía por donde se pasa). Entiendo que la altura en x es igual a la altura en −x.
- **Juega:** la gráfica de x² con a = 1 y los puntos (−1; 1) y (1; 1) a la misma altura. Hay que elegir f(x) y a. La misión es «buscar una función impar con a = 2». Se entiende. Aprendí que si la función es par, los dos puntos quedan a la misma altura.
- **Predice:** x² con dominio [−1; 3]. La respuesta es C: 2 está en el dominio y −2 no. Ojo: el recuadro Datos dice «(−2)² = 2² = 4». Ese dato empuja hacia «Sí, es par» (B) en vez de ayudar a ver lo del dominio. Distrae, aunque no regala nada.
- **Mira 1/5:** «Dom = [−1; 3]; cada x busca su pareja −x». Está claro. Aprendí que primero se mira el dominio.
- **La regla:** puntos (−2; 4) y (2; 4), f(−x) = f(x) (par) o −f(x) (impar), y el «Vale si» del dominio simétrico. Está claro.
- **Así se resuelve:** x³ + (2a+2)x² + 6x + (b−5) es impar. Lo comprobé: 2a + 2 = 0 da a = −1, b − 5 = 0 da b = 5, así que a + b = 4.
- **Ahora tú:** 4x⁴ − 4x² es par (C). Comprobado.
- **Mi ejercicio:** g(x) = x³ − x con dominio ℝ. g(−x) = −x³ + x = −g(x), así que es impar.

### 2. Sube, baja y queda acotada
- **Lee:** el perfil de una ruta con una bici chiquita en la cumbre, «sube» en naranja y «baja» en verde azulado. La bici se reconoce. El eje vertical (altura) no tiene nombre; solo dice «distancia recorrida».
- **Juega:** y = x² con a = 1 y b = 3: «[1; 3]: crece, de 1 a 9». Correcto. Para la misión sirve, por ejemplo, [−3; −1]. Aprendí que en un tramo a la izquierda del 0 la parábola solo baja.
- **Predice:** x² − 6x + 10 en [1; 5]. El vértice está en x = 3 y f(3) = 1, así que la respuesta es C. Los Datos f(1) = f(5) = 5 llevan a la trampa (A). Está bien como trampa. Los puntos salen en verde azulado y en Mira los mismos puntos salen en naranja: el color cambia.
- **Mira 1/6:** f(1) = 1 − 6 + 10 = 5 y f(5) = 25 − 30 + 10 = 5. Las cuentas están bien.
- **La regla:** «máx 5» y «mín 1» en el dibujo, la definición con x₁ < x₂ y 1 ≤ f(x) ≤ 5 en [1; 5]. Está claro.
- **Así se resuelve:** x² − 2x − 1 = (x − 1)² − 2, que crece en [1; +∞⟩. Comprobado.
- **Ahora tú:** x² − 4x + 5 en [−1; 1]. El vértice (x = 2) queda fuera; f(1) = 2 y f(−1) = 10, así que el mínimo es 2 (D). Comprobado. Buen ejercicio.
- **Mi ejercicio:** máximo de 5 − x² en [1; 2]. Ahí la función decrece, así que el máximo es f(1) = 4.

### 3. Inyectiva, sobreyectiva, biyectiva
- **Lee:** flechas de Ana, Beto y Carla a los casilleros 1, 2 y 3, y el casillero 4 punteado y vacío. Se entiende muy bien.
- **Juega:** 2x + 1 con la recta y = 2, que la corta una vez en x = 0,5. Para la misión sirve x² o |x| − 1. Aprendí que si una recta horizontal toca la gráfica dos veces, la función no es inyectiva.
- **Predice:** x² de [0; +∞⟩ a [0; +∞⟩ es biyectiva (D). La palabra «codominio» aparece aquí por primera vez en lo que vi; la entendí por el glosario punteado.
- **Mira 1/5:** el texto dice «Con dominio ℝ, la gráfica tiene dos ramas», pero la rama izquierda ya sale punteada, como si estuviera descartada. Me hizo dudar.
- **La regla:** la recta y = 4 toca una vez en (2; 4), la definición y Ran f = B. Está claro.
- **Así se resuelve:** x² + 6x + 10 = (x + 3)² + 1, así que B = [1; +∞⟩. Comprobado.
- **Ahora tú:** |x| + 3 en [0; +∞⟩ es x + 3, con rango [3; +∞⟩ ≠ ℝ: solo inyectiva (D). Comprobado.
- **Mi ejercicio:** f: {1; 2} → {5; 6}, con f(1) = 6 y f(2) = 5, es biyectiva.

### 4. La función inversa
- **Lee:** un termómetro con °C y °F. Comprobé las marcas: 0 → 32, 50 → 122 y 100 → 212. Se reconoce.
- **Juega:** m = 2 y b = 1, así que f(1) = 3 y f⁻¹(3) = 1. Correcto. La misión se cumple con m + b = 1. **Problema:** el eje x va de −4 a 8 en mucho más ancho que el eje y. La diagonal y = x no queda a 45°, y el «reflejo» no se ve como un espejo. Además, la barra de b es violeta, el mismo color de f⁻¹: parece que b es parte de la inversa.
- **Predice:** f(x) = 2x + 6 y f⁻¹(10) = (10 − 6)/2 = 2 (B). El recuadro Datos trae «f(10) = 26», que es justo la respuesta mala A. Ese dato no sirve para resolver y empuja al error.
- **Mira 1/5:** f(2) = 2·2 + 6 = 10. Bien.
- **La regla:** (2; 10) y (10; 2), Dom f⁻¹ = Ran f. Lo comprobé: f⁻¹(x) = (x − 6)/2 pasa por (10; 2). Vuelve el problema de las escalas: la diagonal y = x se ve inclinada a unos 30°, no como espejo.
- **En el mundo:** el cifrado de César. Una H cifrada era E (B). Está bien y es interesante.
- **Así se resuelve:** 2x + 1 con dominio ⟨−2; 2] da ⟨−3; 5]. Comprobado.
- **Ahora tú:** f(x) = 4x + 1 y f⁻¹(5) = 1 (C). Comprobado.
- **Mi ejercicio:** si f(x) = 3x − 2, f⁻¹(7) = 3, porque 3·3 − 2 = 7.

### 5. Un modelo tiene su dominio
- **Lee:** un tanque sobre patas con un caño que gotea y una V. Reconozco el tanque. No hay «torre» como tal, sino un soporte con patas, pero se entiende.
- **Juega:** V₀ = 400 y r = 20, que se vacía en 20 min. Correcto. Para la misión sirve, por ejemplo, 400 y 40. Aprendí que la recta punteada sigue bajando de 0, pero el tanque no.
- **Predice:** (1100 − 200)/50 = 18, así que [0; 18] (A). **En el eje vertical, la etiqueta «1 200» sale cortada por la izquierda.**
- **Mira 1/5:** V(0) = 200. Tiene el mismo corte en «1 200».
- **La regla:** la etiqueta «(18; 1100)» se monta sobre «capacidad», que se lee «apacidad». La recta tapa en parte la etiqueta «(0; 200)». Sigue el «1 200» cortado. El texto y la fórmula 0 ≤ t ≤ 18 están claros.
- **Así se resuelve:** el corral de 20 m con A = x(10 − x). El dominio será ⟨0; 10⟩.
- **Ahora tú:** 300/25 = 12, así que [0; 12] (B). Comprobado.
- **Mi ejercicio:** una vela de 20 cm baja 2 cm por hora: h = 20 − 2t, con dominio [0; 10].

## Parte 2: tarjetas de ejemplos (lector/01 a 15)

Ninguna tarjeta trae dibujo. Solo hay enunciado, Datos, Resuelto y respuesta. No puedo decir si el dibujo ayuda.

| Tarjeta | Me piden | ¿Tengo todo? | ¿Sigo el Resuelto? | Cuentas | Algo raro |
|---|---|---|---|---|---|
| 01 (par, 3) | f(3) si f(−3) = 5 | Sí | Sí | 5 ✓ | – |
| 02 (impar, 8) | f(0) | Sí | Sí | 0 ✓ | – |
| 03 (par·impar, 14) | tipo de h = f·g | Sí | Sí | impar ✓ | «Par e impar a la vez pediría h = 0»: con f = 0 también pasa, pero no cambia la clave |
| 04 (monótona, 3) | mín y máx de 2x+1 en [1; 5] | Sí; los Datos dan el método entero | Sí | 3 y 11 ✓ | Los Datos casi regalan el camino |
| 05 (monótona, 8) | rango de −3x+4 en [−1; 2] | Sí | Sí | [−2; 7] ✓ | – |
| 06 (monótona, 14) | dónde crece x² − 4x + 1 | Sí | Me trabo en «Los de −3 cortan en la altura del vértice»: no entendí qué significa «cortan». Además dice el vértice antes de mostrar la cuenta | (x−2)² − 3 ✓, [2; +∞⟩ ✓ | Frase oscura |
| 07 (sobre, 3) | ¿es sobreyectiva? | Sí | Sí | rango {4; 5; 6} ✓ | – |
| 08 (biyectiva, 8) | tipo de 3x − 1 | Sí | Sí | x = (y+1)/3 ✓ | – |
| 09 (inyectiva, 14) | intervalo donde |x−3|+1 es inyectiva | Sí | Sí | f(2) = f(4) = 2 ✓, [4; 8] ✓ | – |
| 10 (inversa, 3) | 212 °F en °C | Sí | Sí | 180/1,8 = 100 ✓ | – |
| 11 (inversa, 8) | f⁻¹(5) de x + 2 | Sí | Sí | 3 ✓; 1/f(5) = 1/7 ✓ | – |
| 12 (inversa, 14) | f⁻¹(12) de x² − 4x + 7 en [2; +∞⟩ | Sí | Sí, hasta «9 olvida la raíz»: 9 es (x−2)², no un valor de x despejado; la explicación del error es floja | (x−2)² + 3 ✓, 5 ✓, f(12) = 103 ✓ | – |
| 13 (modelo, 3) | costo de 5 km | Sí | Sí | 14 ✓ | – |
| 14 (modelo, 8) | km con 22 soles | Sí | Sí | 9 ✓ | – |
| 15 (modelo, 14) | distancias con 30 soles | Sí | Sí | d ≤ 12 ✓; (30+6)/2 = 18 ✓ | – |

- **Mejor se entienden:** 07 (casillero vacío), 10 (Fahrenheit) y 15 (presupuesto del taxi).
- **Peor se entienden:** 06 (la frase «los de −3 cortan»), 12 («9 olvida la raíz») y 03 (la nota sobre h = 0).
- **Niveles:** sí suben. Las de nivel 3 son de un paso, las de nivel 8 de dos pasos y las de nivel 14 traen alternativas con errores típicos explicados.
- **Datos:** casi siempre ayudan, porque recuerdan la definición. En la 04 regalan el método. En los momentos, dos veces distraen o empujan al error: paridad-Predice «(−2)² = 4» e inversa-Predice «f(10) = 26».

## Lo que me trabó
- Inversa, Juega y La regla: los ejes tienen escalas distintas, la recta y = x no sale a 45° y el reflejo no parece espejo.
- Inversa, Juega: la barra de b es violeta, el mismo color de f⁻¹, y confunde.
- Inversa, Predice: el recuadro Datos trae «f(10) = 26», que es la respuesta mala A y no sirve para resolver.
- Paridad, Predice: el dato «(−2)² = 2² = 4» empuja a responder «es par» y distrae del dominio.
- Modelación, Predice, Mira y La regla: la etiqueta «1 200» del eje V sale cortada por la izquierda.
- Modelación, La regla: «(18; 1100)» se encima sobre «capacidad» («apacidad») y la recta tapa «(0; 200)».
- Inyectiva, Mira 1/5: el texto dice que con dominio ℝ hay dos ramas, pero la izquierda ya sale punteada.
- Monótona, Predice → Mira: los mismos puntos (1; 5) y (5; 5) cambian de verde azulado a naranja.
- Monótona, Lee: el eje vertical (altura) del perfil no tiene nombre.
- Paridad, Lee: el arco no tiene tablero; parece un arco suelto más que un puente.
- Tarjeta 06: «Los de −3 cortan en la altura del vértice» no se entiende.
- Tarjeta 12: «9 olvida la raíz» explica mal el error (9 es (x−2)², no x).
- Tarjetas 01 a 15: ninguna trae dibujo.
- Tarjeta 04: los Datos dan el método completo y regalan el camino.

## Correcciones de la ronda 1 (23 dic 2026, auditor)

Cada una con su prueba («lector: …» en `contenido/teoria/algebra/tipos-de-funciones-e-inversa.test.js` y en
`nucleo/kit/piezas/alg-tipos.test.js`), que falla con la versión de antes (comprobado con una copia de los archivos
anteriores). Capturas de después en `/tmp/claude-0/s/367334410867/scratchpad/etapa19/cierre-funciones/despues/`.

- **inversa / Juega, Predice, Mira y la regla: escalas distintas.** El plano útil de la pieza `ejes` mide 254 × 170 px y
  los dos ejes abarcaban lo mismo (−4 a 8, −2 a 12): y = x salía a unos 34°. Ahora el eje x abarca 1,5 veces lo que el
  eje y (juego: [−6; 12] × [−4; 8]; Predice, Mira y regla: [−5; 13] × [−2; 10]), y = x sale a 45° y el reflejo se ve
  como espejo. Lo mismo en la mesa `espejo` del laboratorio ([−6; 6] × [−4; 4]), que tenía el mismo defecto. El
  rótulo «f» de la recta pasa abajo a la izquierda, lejos del nombre del eje y.
- **inversa / Juega: la barra de b era violeta, como f⁻¹.** Ahora es turquesa, el color de f (b es la altura de f).
- **inversa / Predice: el dato «f(10) = 26» era el distractor A.** Sale; los Datos quedan en «f(x) = 2x + 6».
- **paridad / Predice: «(−2)² = 2² = 4» empujaba a «es par»** (y «(−1)² = 1² = 1», al distractor «f(−1) = f(1)»).
  Salen; los Datos quedan en la fórmula y el dominio [−1; 3], lo único que hace falta.
- **modelación / Predice, Mira y la regla: rótulos.** El eje V rotulaba «1 200» (y «1 000»), que no cabe a la izquierda
  del plano: ahora las líneas van cada 400 L y se rotulan 0 y 800. «capacidad» va al comienzo de su línea, lejos de
  «(18; 1100)», y «(0; 200)» va debajo de la recta que sube, que lo tapaba.
- **inyectiva / Mira 1/5: la rama izquierda salía punteada** mientras el texto decía que la gráfica tiene dos ramas.
  Ahora va llena en los pasos 1 y 2 y se borra en el 3, cuando el texto dice que se borra.
- **monótona / Predice → Mira: los puntos (1; 5) y (5; 5) cambiaban de turquesa a naranja.** Quedan turquesa (son
  salidas de f) en Predice, Mira y la regla.
- **monótona / Lee: el eje vertical del perfil sin nombre.** La pieza dibuja los dos ejes con su flecha y rotula
  «altura» y «distancia recorrida».
- **paridad / Lee: el arco sin tablero.** El tablero es una franja que sigue más allá del arco y el arco apoya en dos
  estribos sobre el río. Sigue marcado como dibujo de prueba (M4); Gerson decide si lo reemplaza.
- **Tarjeta 06 (¿Dónde crece?):** «Los de −3 cortan en la altura del vértice» pasa a «[−3; +∞⟩ y ⟨−∞; −3] usan la
  altura del vértice, −3, que es una salida y no una entrada».
- **Tarjeta 12 (inversa en media parábola):** «9 olvida la raíz» pasa a «9 se queda en (x − 2)² = 9, sin sacar la raíz».
- **Tarjeta 03 (producto de par e impar):** «“Par e impar a la vez” pediría h = 0» pasa a «solo pasa si h vale 0 en todo
  ℝ, y no se sabe; impar lo es siempre».
- **Tarjeta 04 (extremos en los bordes): los Datos regalaban el camino.** El dato «si crece, el mínimo está en el borde
  izquierdo y el máximo en el derecho» pasa a la definición de creciente y la regla general de los extremos (bordes o
  cambio de sentido); lo mismo en la tarjeta de 7 − 2x, que traía el atajo para el máximo.
- **Ninguna tarjeta trae dibujo.** Se deja (decidido por la sesión, Gerson revisa después): las 75 tarjetas son de cuenta
  o de clasificar por la fórmula, y un dibujo de la gráfica delataría la respuesta en la mayoría (el mínimo, el rango, el
  corte); la figura está en los momentos y en el laboratorio.
- **monótona / Predice: «f(1) = f(5) = 5» lleva a la trampa.** Se deja: el lector la leyó como trampa justa; los bordes
  son el planteamiento (la figura ya los muestra) y la pregunta es si el mínimo está en ellos.
- **«codominio» aparece por primera vez en la Predice de inyectiva.** Se deja: lo presenta la tarjeta 2 de Lee (que el
  lector no vio) y es término tocable del glosario.
- **Lee, Mira y «Así se resuelve» vistos solo en su primera pantalla; «En el mundo» solo en la inversa.** No es falla:
  las otras cuatro ideas no traen «En el mundo» (decisión 4 de la propuesta).
