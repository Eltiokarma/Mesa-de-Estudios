# Lector en frío: algebra.sucesiones-y-series

23 dic 2026, ronda 1. Un lector nuevo, solo con capturas a 390 px (`--entera --lector`), sin el código ni el
`aprendizaje`: los momentos de las seis ideas y 18 tarjetas de ejemplos (niveles 1, 2 y 3 de cada idea). Capturas:
`/tmp/claude-0/s/367334410867/scratchpad/etapa19/cierre-sucesiones/lector/`. Su informe va tal cual; al final,
«Correcciones de la ronda 1». La auditoría del contrato está en `rutinas/auditoria/algebra.sucesiones-y-series.md`.

## Informe del lector en frío: Sucesiones y series

Soy un alumno de 5.º de Juliaca. Miré solo las PNG. De Lee, Mira y «Así se resuelve» veo solo la primera tarjeta o el primer paso (lo digo una vez y no lo cuento como falla). Comprobé todas las cuentas.

### Parte 1: momentos

### 1. progresiones (Tres términos en progresión)
- **Lee:** veo tres pilas de monedas (4, 7, 10) sobre una línea, con «día 1, 2, 3» y «+3» entre pilas. La alcancía de Lucía no se ve, pero las pilas de monedas sí se reconocen. Se entiende qué es una sucesión y un término.
- **Juega:** hay tres deslizadores (a₁, a₂, a₃) y las pilas. La misión es 5 y 13: el medio tiene que ser 9. Aprendí que en una aritmética los dos pasos son iguales.
- **Predice:** de golpe pregunta por una **geométrica** (4, ?, 16), y todo lo que jugué era de sumar. Nox explica qué es una geométrica recién en ese momento. Me trabó: jugué con «+3» y me preguntan algo de multiplicar. La respuesta es 8; el distractor 10 sale de pensar en «sumar», y está bien que esté.
- **Mira:** muestra una tabla con términos y pasos, y a₃ = a₁·r². La letra r (verde) aparece sin que nadie la haya presentado antes. Aprendí que de a₁ a a₃ hay dos pasos de multiplicar.
- **La regla:** 2a₂ = a₁ + a₃ y a₂² = a₁·a₃. El texto empieza por la aritmética, pero la tabla de al lado muestra la geométrica (×r). Lo entiendo, pero el dibujo y la primera frase no hablan de lo mismo.
- **Así se resuelve:** x−2, 2x+6, 4x+6 → 2(2x+6) = 5x+4 → x = 8 (términos 6, 22, 38; d = 16). Está bien.
- **Ahora tú:** 2(2x+2) = (x−2)+(4x−4) → x = 10 (8, 22, 36). Correcta la C. Los distractores 22 (el término del medio) y 14 (d) tienen sentido.
- Mi ejercicio: 3, x, 27 en una geométrica positiva → x² = 81 → x = 9.

### 2. suma-parcial (La suma hasta el lugar n)
- **Lee:** veo filas de asientos (5, 7, 9) con su número. Una gradería no la reconocería, pero los asientos en fila sí. 5+7+9 = 21 ✓.
- **Juega:** n filas con 5, 7, 9…: la misión de 45 se logra con n = 5 (5+7+9+11+13 = 45 ✓). Aprendí que agregar una fila suma lo que tiene esa fila.
- **Predice:** Sₙ = n²+6n; ¿fila 5? El dibujo ya muestra las filas 1 a 4 con 7, 9, 11 y 13 asientos: la siguiente es 15 de pura vista, sin usar la fórmula. **El dibujo regala la respuesta.** (S₅ − S₄ = 55 − 40 = 15 ✓)
- **Mira:** la tabla tiene las filas en el orden n = 4, 5, 1. Me pareció raro que el 1 vaya al final.
- **La regla:** aₙ = Sₙ − Sₙ₋₁, a₁ = S₁ y la suma de m a n. Las flechas de la tabla ayudan.
- **Así se resuelve:** Sₙ = 3n² → a₁₂ = 432 − 363 = 69 ✓ (lo calculé yo).
- **Ahora tú:** 4n² − n → a₅ = 95 − 60 = 35 ✓ (C). El 95 es S₅, buen distractor.
- Mi ejercicio: Sₙ = n² + n → a₆ = 42 − 30 = 12.

### 3. telescopica (Lo de en medio se cancela)
- **Lee:** una barra de chocolate (rectángulo marrón con rayitas) con 1/2, 1/6 y 1/12 sobre una recta de 0 a 1, más un hueco punteado. Como chocolate se reconoce más o menos. Llega a 0,75 ✓.
- **Juega:** tabla con 1/k y −1/(k+1), con las casillas que se anulan punteadas. S₃ = 3/4 ✓. La misión 6/7 se logra con n = 6 ✓. Aprendí que solo sobreviven el primero y el último.
- **Predice:** el enunciado **se corta por la derecha**: «+ 1/(9·11)?» se sale de la pantalla (la captura es más ancha, 914 px). La respuesta es (1/2)(1 − 1/11) = 5/11 ✓; el 10/11 es olvidar el 1/2.
- **Mira:** 1/(k(k+2)) = ½(1/k − 1/(k+2)). Se entiende.
- **La regla:** la fórmula Σ sale rota: «Σₖ₌₁ⁿ» queda sola en una línea y «(bₖ − bₖ₊₁) = b₁ − bₙ₊₁» en otra. El «Vale si» dice: «si k avanza de 1 en 1 y d = 2, sobreviven dos al principio y dos al final». Pero la tabla de arriba tiene d = 2 y solo sobrevive uno al principio (1) y uno al final (−1/11), porque ahí k va de 2 en 2. **La frase contradice el dibujo.** Además la d aquí no es la d de las progresiones (diferencia): la misma letra con otro significado.
- **Así se resuelve:** hasta 1/(20·21) → 1 − 1/21 = 20/21 ✓.
- **Ahora tú:** hasta 1/(29·30) → 29/30 ✓ (B).
- Mi ejercicio: 1/(2·3) + … + 1/(9·10) = 1/2 − 1/10 = 2/5.

### 4. limite (Hacia dónde va una sucesión)
- **Lee:** el gráfico tiene puntos 2, 1, 0,5…, que van bajando hacia 0. A Mateo y la pared no los veo: es solo un gráfico. Si no leo el texto, no sé que son saltos. 4/2ⁿ ✓.
- **Juega:** los botones de sucesiones, con el resumen «crece · acotada · límite 3». La misión pide «acotada que no tenga límite», y las palabras «acotada» y «límite» no las vi definidas en la primera tarjeta de Lee. Supongo que la respuesta es (−1)ⁿ. 3 − 2/n ✓.
- **Predice:** (5n+1)/(n+2) → 5 ✓. a₁ = 2 ✓ y a₁₂ ≈ 4,36 ✓ en el gráfico.
- **Mira:** a₁₀₀₀ = 5001/1002 ≈ 4,991 ✓.
- **La regla:** en el gráfico, «L = 5» y «a menos de 0,5» están **encimados** y tachados por la línea punteada: no se leen. La fórmula «lím … = 5; lím rⁿ = 0» se parte en dos renglones. También aparece r (verde) otra vez, ahora como la base de rⁿ.
- **Así se resuelve:** (3n−3)/(6n+9) → 1/2 ✓.
- **Ahora tú:** (9n−5)/(n+6) → 9 ✓ (B).
- Mi ejercicio: (2n² + 1)/(5n² − n) → 2/5.

### 5. recurrencia (Cada término sale del anterior)
- **Lee:** **no hay dibujo**: el texto habla de un tanque de agua de 1100 L y no se ve ningún tanque.
- **Juega:** gráfico de puntos, deslizador de a₁ y bomba de 200 o 400 L. Tampoco hay tanque: el objeto del que habla el texto nunca aparece. aₙ₊₁ = aₙ/2 + 400 → valor fijo 800, y a₁₀ = 800 + 200/2⁹ ≈ 800,39 ✓. La misión se logra con a₁ = 800. Aprendí que los puntos se juntan en un valor.
- **Predice:** aₙ/3 + 6 desde 0 → 6, 8… → L = 9 ✓ (B).
- **Mira:** a₄ = 26/3 ✓; suben 6, 2 y 2/3 ✓.
- **La regla:** L = β/(1−α), con α y β que aparecen recién aquí (en Juega el «/2» no se llamaba α). Se entiende.
- **Así se resuelve:** −2aₙ − 2 desde 5 → −12, 22, −46 (lo calculé yo).
- **Ahora tú:** −2aₙ − 4 desde −1 → −2, 0, −4 ✓ (C). Nox dice «o busca su valor fijo», pero aquí α = −2 y la regla dice que con eso los términos no se acercan a L. La pista me confundió.
- Mi ejercicio: aₙ₊₁ = 0,5aₙ + 3 → L = 6.

### 6. serie-geometrica (La suma infinita es un límite)
- **Lee:** la barra 1/2, 1/4, 1/8… hacia 1 se entiende, pero es casi igual a la barra de la idea 3.
- **Juega:** r = 1/2 → 2 ✓. La misión 3/2 se logra con r = 1/3 ✓. Aprendí que las sumas se detienen en una altura.
- **Predice:** la armónica. En el gráfico, S₁ = 1, S₂ = 1,5, S₄ ≈ 2,08 y S₈ ≈ 2,72 ✓, pero solo hay 4 puntos en un eje que llega a 60: se ve casi vacío. Respuesta B ✓.
- **Mira:** Nox usa «converger» antes de que se defina.
- **La regla:** en el gráfico se mezclan círculos huecos naranjas (la armónica) con los puntos morados (geométrica), y no hay leyenda que diga cuál es cuál. El naranja venía siendo el color de aₙ. 3,4 ≈ S₁₆ de la armónica ✓.
- **Así se resuelve:** (9/16)/(1/4) = 9/4 ✓.
- **Ahora tú:** (1/25)/(4/5) = 1/20 ✓ (D).
- Mi ejercicio: 3 + 1 + 1/3 + … = 3/(2/3) = 9/2.

### Parte 2: tarjetas de ejemplos

| # | Piden | ¿Todo? | Resuelto | Dibujo | Cuentas / raro |
|---|---|---|---|---|---|
| 01 | a₁ con a₃ = 11, a₄ = 17 | sí | se sigue | no hay | −1 ✓ |
| 02 | a₂₀ con a₅ y a₁₂ | sí | se sigue | no hay | d = 4, 83 ✓ |
| 03 | hipotenusa en PA, menor 9 | sí | «Al desarrollar» se salta el álgebra | no hay (un triángulo ayudaría) | d² + 6d − 27 = 0 ✓, 15 ✓. Datos ya plantea 9, 9+d, 9+2d (adelanta parte de la solución). Aquí la d no tiene color |
| 04 | a₁ con Sₙ = 2n² + n | sí | sí | no | 3 ✓ (el 3 va en morado, el color de S) |
| 05 | a₄+…+a₉ | sí | sí | no | 189 − 27 = 162 ✓. Que la respuesta sea 162, el mismo número que 2·9² en la línea de arriba, confunde |
| 06 | qué forman los términos de 3ⁿ − 1 | sí | sí | no | 2·3ⁿ⁻¹ ✓, D ✓ |
| 07 | chocolate 1/2+…+1/30 | sí | sí | la barra ayuda; termina cerca de 0,83, casi da la respuesta | 5/6 ✓ |
| 08 | hasta 1/(99·100) | sí | sí | no | 99/100 ✓ |
| 09 | suma con raíces | sí | sí | no | 6 ✓. Usa «telescópica» sin que se haya definido |
| 10 | lo que falta para la pared | sí | sí | no (podría ir la pared) | 0 ✓ |
| 11 | desde qué n a menos de 0,01 | sí | sí (la línea se repite en texto y en fórmula) | no | 101 ✓. Datos ya da la distancia 1/n |
| 12 | (n³ − 2n)/(4n² + 1) | sí | sí | no | B ✓, a₁ = −1/5 ✓. Usa «∞/∞» sin presentarlo |
| 13 | valor fijo de aₙ/2 + 5 | sí | sí | no | 10 ✓ |
| 14 | 0,8aₙ + 6 | sí | sí | no | 30 ✓ |
| 15 | a₄ de aₙ/3 + 8 desde 3 | sí | «a₂ = 1 + 8» no muestra 3/3; me costó un poco | no | 9, 11, 35/3 ✓; 107/9 = a₅ ✓. La explicación de la E es rara |
| 16 | ¿converge 1+2+4+…? | sí | sí | no | ✓ |
| 17 | razón si a₁ = 4 y la suma es 6 | sí | sí | no | 1/3 ✓ |
| 18 | Σ 1/(k(k+2)) | sí | sí | no | 3/4 ✓. Usa «telescópica» y una d que no es la de las progresiones |

- **Las que mejor se entienden:** 07 (chocolate con dibujo), 13 (valor fijo) y 17 (razón).
- **Las que peor:** 03 (álgebra saltada y sin triángulo), 15 (pasos comprimidos y la explicación de la E) y 05 (el 162 repetido).
- **Niveles:** sí suben de verdad. La 3 es directa, la 8 usa dos pasos y la 14 trae alternativas y una trampa.
- **Recuadro «Datos»:** casi siempre ayuda, porque recuerda la definición sin dar el número. En la 03 y la 11 adelanta el planteamiento. Casi ninguna tarjeta tiene dibujo (solo la 07).

### Lo que me trabó
- progresiones · Predice: jugué con sumas (+3) y la predicción pregunta por una geométrica que nunca toqué.
- progresiones · Mira: aparece r sin presentarla.
- progresiones · La regla: el texto empieza por la aritmética y la tabla muestra la geométrica (×r).
- suma-parcial · Predice: el dibujo de las filas 1 a 4 (7, 9, 11, 13) regala que la fila 5 tiene 15.
- suma-parcial · Mira: la tabla en orden 4, 5, 1 confunde.
- telescopica · Predice: el enunciado se corta por la derecha («+ 1/(9·11)?» fuera de la pantalla).
- telescopica · La regla: la fórmula Σ sale partida en renglones sueltos.
- telescopica · La regla: el «Vale si» dice que con d = 2 sobreviven dos al principio y dos al final, pero la tabla de arriba (d = 2) deja uno y uno.
- telescopica · La regla / tarjeta 18: la letra d significa otra cosa que en progresiones (diferencia).
- limite · Lee: Mateo y la pared no se ven; solo hay un gráfico.
- limite · Juega: la misión pide «acotada sin límite» y no vi definidas esas palabras.
- limite · La regla: los rótulos «L = 5» y «a menos de 0,5» están encimados y tachados por la línea; no se leen.
- recurrencia · Lee y Juega: se habla de un tanque de agua y no hay ningún tanque dibujado (Lee no tiene dibujo).
- recurrencia · Ahora tú: Nox dice «busca su valor fijo» con α = −2, justo cuando la regla dice que no se acercan.
- serie-geometrica · Mira: Nox usa «converger» antes de definirlo.
- serie-geometrica · La regla: los círculos naranjas (armónica) y los puntos morados no tienen leyenda; el naranja era el color de aₙ.
- serie-geometrica · Predice: 4 puntos en un eje hasta 60; el gráfico se ve vacío.
- tarjeta 03: «Al desarrollar» se salta el álgebra y no hay triángulo; Datos ya plantea los lados.
- tarjeta 05: la respuesta 162 coincide con 2·9² escrito justo arriba; parece que la respuesta ya estaba.
- tarjeta 09 y 18: usan «telescópica» sin haberla definido.
- tarjeta 12: «∞/∞» aparece sin explicación.
- tarjeta 15: «a₂ = 1 + 8» y «a₃ = 3 + 8» no muestran la división; la explicación de la E es confusa.
- Tarjetas en general: casi ninguna tiene dibujo (solo la 07).

## Correcciones de la ronda 1

Hechas junto con la auditoría («Correcciones (23 dic 2026)»), que dice la prueba de cada una. Capturas después:
`/tmp/claude-0/s/367334410867/scratchpad/etapa19/cierre-sucesiones/despues/` y `…/despues2/`.

| Lo que señaló | Qué se hizo |
|---|---|
| progresiones, Predice: pregunta por una geométrica sin haberla jugado; Mira: r sin presentar | La geométrica y r se presentan en la tarjeta 2 de Lee (el lector ve solo la primera). Además, los Datos de Predice dicen «en una progresión geométrica, cada término es el anterior por un mismo número r, la razón» (sin fórmula). El juego sigue siendo de sumas: si fuera de geométricas, delataría la Predice. |
| progresiones, regla: el texto empieza por la aritmética y la tabla muestra la geométrica | Se deja: la tabla es el caso de la Predice y la regla nombra los dos. |
| suma-parcial, Predice: el dibujo de las filas 1 a 4 (7, 9, 11, 13) regala el 15 | La figura de antes de responder dibuja las cinco filas con «?»; las cuentas salen al revelar. |
| suma-parcial, Mira: la tabla en orden 4, 5, 1 | Filas en orden 1, 4, 5 (la fila 1 sigue apareciendo en el último paso). |
| telescopica, Predice: el enunciado se sale por la derecha | «¿Cuánto vale la suma 1/(1 · 3) + 1/(3 · 5) + … + 1/(9 · 11), que tiene cinco términos?»: cabe a 390 px (captura). |
| telescopica, regla: el «Vale si» contradice la tabla (dos y dos frente a uno y uno) | «Si k avanza de p en p, como en la tabla (1, 3, 5…), sobreviven uno al principio y uno al final; si avanza de 1 en 1 con p = 2, dos y dos.» |
| telescopica y tarjeta 18: d con otro significado que en progresiones | La separación se llama p en toda la unidad y en la práctica (auditoría M1). |
| telescopica, regla: la Σ partida en renglones | Se deja: `ecuaciones-ancho` dice que todo cabe y la app parte después de un signo. |
| limite, Lee: Mateo y la pared no se ven | Dibujo de prueba: el patio de lado, con la pared a 4 m y los saltos de Mateo como arcos. |
| limite, Juega: «acotada» y «límite» sin definir | Están en las tarjetas 2 y 3 de Lee; la misión dice además «acotada (con techo y piso)». |
| limite, regla: «L = 5» y «a menos de 0,5» encimados | «L = 5» va a la izquierda de la línea y «a menos de 0,5» sobre el borde de arriba de la banda (captura). |
| recurrencia, Lee y Juega: el tanque no se dibuja | Lee tiene ahora el tanque de frente (dibujo de prueba), con 1000 L y la marca de lleno. Juega sigue con el gráfico de puntos: para Gerson. |
| recurrencia, Ahora tú: Nox pide el valor fijo con α = −2 | «Mira qué piden: un término, o el número al que se acercan.» |
| serie-geometrica, Mira: «converger» antes de definirse | Se deja: «convergente» se define en Lee de la idea 4 y la voz de Mira lo dice («Converger es que las sumas se detengan»). |
| serie-geometrica, regla: círculos naranjas sin leyenda; el naranja era de aₙ | Las sumas de la armónica van huecas en tinta con el rótulo «armónica: 3,4»; la línea violeta dice «geométrica: 2» (captura). |
| serie-geometrica, Predice: 4 puntos en un eje hasta 60 | Antes de responder, el eje llega a n = 9; al revelar, a 64. |
| tarjeta 03: álgebra saltada, sin triángulo, Datos con el planteamiento | Datos generales y el paso del desarrollo (auditoría M6). El triángulo, para Gerson. |
| tarjeta 05: 162 repetido | Del lugar 4 al 10: 230 − 27 = 203. |
| tarjetas 09 y 18: «telescópica» sin definir | Se deja: la define la tarjeta 3 de Lee de la idea 3. |
| tarjeta 11: Datos ya dan la distancia 1/n | Datos: «la distancia entre dos números es el mayor menos el menor»; la cuenta, en el resuelto (también la tarjeta de nivel 3 del mismo tipo, M5). |
| tarjeta 12: «∞/∞» sin explicar | «cree que, si arriba y abajo crecen sin tope, el cociente se acerca a 1» (en los tres ejemplos). |
| tarjeta 15: «a₂ = 1 + 8» y la E confusa | «a₂ = 3/3 + 8 = 9…»; la E: «cree que cada término es el anterior más 1, y da 3 + 1 + 1 + 1 = 6». |
| casi ninguna tarjeta tiene dibujo | Se deja: son cuentas con números; el molde no pide figura en todas. Para Gerson. |
