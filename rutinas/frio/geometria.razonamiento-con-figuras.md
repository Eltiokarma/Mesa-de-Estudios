# Lector en frío: «Razonamiento con figuras» (geometria.razonamiento-con-figuras)

3 dic 2026, cierre de la Etapa 14 (`docs/metodo/unidad/cierre-delegado.md`). Un lector nuevo, solo con las capturas a 390 px
(`--entera --lector`) de /tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e14/geometria-cierre/lector/:
las seis ideas, sus momentos y una muestra de tarjetas de ejemplos. Vio la versión de antes de la auditoría. Su informe va
tal cual; debajo, lo que se corrigió.


Soy alumno de 5.º de Juliaca. Solo vi capturas. De Lee y Mira solo veo la primera tarjeta o el primer paso; lo digo una vez y no lo cuento como falla.

## Parte 1: momentos

### 1. Perímetro (baldosas)
- **Lee:** una T de 5 baldosas con «10 cm» debajo. No sé de qué lado es ese 10 cm: ¿de una baldosa o de toda la base? Me hizo dudar.
- **Juega:** una fila de baldosas con N, E y P. Con N=5, E=4 da P=120. Se entiende: cada unión esconde dos lados.
- **Predice:** un 2×3 de 15 cm. Conté E=7, 24−14=10 lados, 150. Me salió.
- **Mira:** «4·6=24 lados». Lo entendí.
- **Regla:** P=(4N−2E)·ℓ. En el dibujo sale la letra ℓ sola, sin decir que es el lado de la baldosa. Lo de «el borde del hueco también se cuenta» no lo vi dibujado.
- **Mundo:** pingüinos juntos pierden menos calor. Fila: 64−30=34; bloque: 64−48=16, o sea menos de la mitad. Bien.
- **Así se resuelve:** 3×5 de 8 cm. E=12+10=22, 60−44=16, 16·8=128. Lo seguí.
- **Ahora tú:** 5 en fila de 15 cm, 12·15=180. No tiene dibujo, pero no hace falta.
- **Aprendí:** cada unión le quita dos lados al borde.
- **Mi ejercicio:** un 2×2 de 5 cm tiene N=4 y E=4: (16−8)·5=40 cm. Se comprueba: el borde son 8 lados de 5 cm.

### 2. Series con ciclos
- **Lee y Juega:** mayólicas con flecha y rayas, se ven bien. En la 6.ª conté derecha con 3 rayas.
- **Predice:** la figura 100. 100=4·25+0 da la flecha como en la 4.ª (izquierda) y 100=3·33+1 da 1 raya. Me salió.
- **Mira:** la quinta cajita ya muestra la flecha hacia la izquierda con 1 raya antes de explicar. En Mira no dice que es la 100.ª (en la Regla sí). Me confundió: pensé que era la 5.ª.
- **Regla:** n = k·q + resto. La q no se explica nunca. «k-ésima» suena raro.
- **Mundo:** cigarras, 2024+221=2245. Bien.
- **Así se resuelve:** octavos de vuelta, la 99.ª: 99=8·12+3, como la 3.ª. Lo seguí.
- **Ahora tú:** cuartos de vuelta, la 24.ª: 24=4·6, como la 4.ª, izquierda (A). Los Datos dicen «un cuarto de vuelta son 2 octavos; una vuelta, 8 octavos». Eso sobra y me hizo pensar que tenía que usar ciclo 8. Neri dice «un resto para cada rasgo», pero aquí hay un solo rasgo.
- **Aprendí:** el resto de dividir entre el ciclo dice a qué figura se parece.
- **Mi ejercicio:** colores rojo, azul, verde en ciclo. La 50.ª: 50=3·16+2, azul.

### 3. Una regla para todas (distribución)
- **Lee:** tarjetas triangulares con número al centro. Se entiende.
- **Juega:** a·b+c cumple en las 3 (2·3+4=10, 5·1+3=8, 4·2+6=14). Bien. «Cumple en turquesa» lo entendí.
- **Predice:** a·b−c cumple en las tres; en la cuarta da 5·3−4=11 (B). Neri avisa bien que una regla puede cumplir en una sola.
- **Mira:** en la 1.ª tarjeta cumplen tres reglas. Muy claro.
- **Regla:** «centro = regla(a, b, c)»: la a y la b tienen color, la c no. ¿Por qué?
- **Mundo:** la regla de Titius. No entiendo de dónde sale el 384 de Neptuno: la lista que dan es 0, 3, 6, 12, 24, 48… y no dice cuál número toca a cada planeta. Igual pude contestar B.
- **Así se resuelve:** (a+b)·c, 9·7=63. Bien.
- **Ahora tú:** a+b·c; 6+8·2=22 (D). Hay que saber que la multiplicación va antes de la suma. Si no, sale 28 (C), que justo está entre las opciones. Está bien como trampa, pero nadie lo recuerda antes.
- **Aprendí:** la regla se prueba en todas las tarjetas, no en una.
- **Mi ejercicio:** tarjetas (1,2,3→6) y (2,2,5→9) con reglas a+b+c o a·b+c. La primera da 6 y 9; la segunda da 5 y 9, así que falla en la 1.ª. Con (3,1,4) sale 8.

### 4. Contar por parejas (conteo de triángulos)
- **Lee y Juega:** paraderos A, B, C y los tramos entre ellos. Los paraderos con su cartelito se reconocen más o menos. La misión de 21 tramos sale con 7 paraderos (6+5+4+3+2+1).
- **Predice:** el tijeral de 5 maderos y 1 viga. **Conté yo en el dibujo: 4+3+2+1=10. Coincide con la respuesta (B).** Pero es un salto: en el juego conté tramos, no triángulos, y nada me enseñó que un triángulo es «una pareja de maderos». Los números 1 y 5 están metidos dentro de unos postes grises, raro.
- **Mira 1/4:** aparecen r=5 y t=1 sin decir qué son r y t en esta pantalla. Adiviné: r son los maderos y t la viga.
- **Regla:** dibujo de 4 rayos y 2 transversales. **Conté: 6 triángulos por cada transversal, 12 en total; la fórmula da 2·4·3÷2=12. Coincide.** El texto usa k, la fórmula p, r y t: tres letras para la misma idea de «cosas». Aparecen palabras nuevas (abanico, transversal, rayo) que antes eran maderos y viga. «Ida y vuelta» no lo entendí.
- **Mundo:** central telefónica, 50·49÷2=1225 (B). Bien.
- **Así se resuelve:** 8 postes de luz. Se dibujan igual que los paraderos (cartel naranja) y no se ve ningún cable: no los reconocería como postes de luz. El paso 1 dice «Piden cuántos tramos hay entre dos postes», que suena a un solo par de postes.
- **Ahora tú:** 12 puntos, 66 (C). Neri: «Busca qué pareja fija cada figura»; no lo entendí.
- **Lo que más me trabó:** la idea habla de triángulos, pero Juega, Así se resuelve y Ahora tú son de segmentos. Practico segmentos y nunca practico triángulos yo solo.
- **Mi ejercicio:** 6 rayos y 3 transversales: 3·6·5÷2=45 triángulos.

### 5. Contar rectángulos (conteo de cuadriláteros)
- **Lee:** una ventana 2×2 con listones. Se reconoce.
- **Juega:** el deslizador dice «filas de vidrios 1, columnas 2», y arriba dice h=2, v=3. Son dos números distintos para lo mismo, y la leyenda «h los listones horizontales» no dice que el marco cuenta. Tardé en entender por qué h=2 si veo 1 fila. **Conté 3 rectángulos y coincide.** La misión de 30 sale con 2 filas y 4 columnas (3·10).
- **Predice:** ventana 3×4. **Conté por parejas: 6 parejas de horizontales × 10 de verticales = 60 (D). Coincide.**
- **Mira:** aquí sí dice «con el marco»: h=4, v=5. Con los colores se entiende bien.
- **Regla:** dibujo 2×3, 3·6=18. Neri: «Parejas por parejas», muy corto.
- **Mundo:** Excel con 5 filas y 3 columnas. Hay que pensar solo que 5 filas son 6 líneas: 15·6=90 (D). El dibujo parece una ventana, no una hoja de cálculo.
- **Así se resuelve:** el problema es de un armario con huecos y varillas, pero los Datos hablan de ventana, vidrios, listón y marco. Cambia el vocabulario. El dibujo es igual a la ventana: no veo un armario.
- **Ahora tú:** 2×4, h=3 y v=5: 3·10=30 (B). **Conté y coincide.**
- **Aprendí:** un rectángulo es elegir dos rayas horizontales y dos verticales.
- **Mi ejercicio:** 1×5 vidrios: h=2, v=6, 1·15=15.

### 6. Cubitos por pisos y clases (cubos ocultos)
- **Lee y Juega:** cajas contra una esquina. **Con n=2 conté 5 cajas y 1 tapada (la de atrás, debajo de la de arriba). Coincide.** La misión de 30 sale con 4 pisos (1+4+9+16).
- **Predice:** el cubo 4×4×4 pintado; sin pintura quedan 2·2·2=8 (B). **Conté en Mira: los pisos 2 y 3 tienen 4 cada uno, 8. Coincide.** Pero es un salto grande: el juego era una pila escalonada de cajas y nunca vuelve; la regla y todo lo demás son del cubo pintado. No entiendo qué tiene que ver la pila con lo que sigue. «Clases», en el título, tampoco lo entendí.
- **Regla:** el rótulo «2·2·2=8» está debajo de «arriba», pero los cubitos de color están en el piso 2 y el piso 3. Parece que el 8 es del piso de arriba. Las cuatro fórmulas sí se entienden. Comprobé con n=4: 8+24+24+8=64.
- **Mundo:** Rubik de 5: 125−27=98 (A). Buenísimo.
- **Así se resuelve:** n=7, 6·25=150.
- **Ahora tú:** es **la misma pregunta de Predice** (cubo de 4, sin pintura, 8). Ya sé la respuesta de memoria, no practico nada nuevo.
- **Mi ejercicio:** n=6 con 2 caras pintadas: 12·4=48.

## Parte 2: tarjetas de ejemplos

| N.º | ¿Qué piden? | ¿Tengo todo? | ¿Sigo el resuelto? | Dibujo | Raro |
|---|---|---|---|---|---|
| 01 | Uniones de la L | Sí | Sí. Conté 3 | Ayuda | — |
| 02 | E con borde de 120 | Sí | Sí: 28−16=12 | No hay; no hace falta | — |
| 03 | Perímetro de la U | Sí | Sí, 160 (6 uniones) | Ayuda; «10 cm» bajo una baldosa es ambiguo | La frase del distractor de 120 («borde del cuadrado 3 por 3 sin las dos paredes del entrante») enreda |
| 04 | Octavos, la 4.ª | Sí | Sí | Ayuda | El dato del cuarto de vuelta sobra |
| 05 | La 30.ª | Sí | Sí | No hay | El dato de los octavos sobra |
| 06 | Dos rasgos, mcm 12 | Sí | Me pierdo en «1+12·4=49 → 5», es un salto | Ayuda | Errata: «iguales a la 1.ª la 1.ª,» |
| 07 | Regla (a+b)c | Sí | Sí, 15 | Ayuda | — |
| 08 | Hallar b=4 | Sí | Sí | Ayuda | — |
| 09 | Distribución | Sí | Sí | Ayuda | Buena |
| 10 | Abanico de 3 rayos | Falta qué es t | Sí, 3 | Los números 1, 2, 3 bajo la base parecen puntos, no rayos | **Conté 3, coincide** |
| 11 | 4 rayos | Sí | Sí | Ayuda | **Conté 3+2+1=6, coincide** |
| 12 | Torneo, 132 | El dato de segmentos queda lejos de partidos de ida y vuelta | Sí | — | — |
| 13 | Ventana 2×3 | Sí | Sí | Ayuda | **Conté a mano 6+4+2+3+2+1=18, coincide** |
| 14 | Estrella | Sí | Sí | Ayuda | **Conté 8, coincide** |
| 15 | Filas | Sí | Sí, 4 | Ayuda | — |
| 16 | Cubito central | Sí | Sí, 1 | Ayuda | **Coincide** |
| 17 | 125 | Sí | Sí | Ayuda | — |
| 18 | 216 | Sí | Sí | Ayuda | — |

- **Mejor se entienden:** 01, 13 y 09.
- **Peor se entienden:** 06 (salto y errata), 10 (la t sin definir y el dibujo engaña) y 03 (el texto del distractor).
- **Niveles:** sí suben dentro de cada idea.
- **Recuadro «Datos»:** ayuda casi siempre. En series mete datos que sobran (octavos o cuartos) y distraen. No regala la respuesta.

## Lo que me trabó
- Perímetro, Lee y tarjeta 03: «10 cm» debajo de la figura; no sé si es una baldosa o toda la base.
- Perímetro, Regla: ℓ aparece sin decir que es el lado.
- Series, Mira: la 5.ª cajita ya muestra la respuesta de la 100.ª sin rótulo; parece la 5.ª figura.
- Series, Regla: la q de n = k·q + resto no se explica.
- Series, Ahora tú y tarjetas 04 y 05: el dato de octavos o cuartos sobra y despista; Neri habla de «cada rasgo» cuando hay uno solo.
- Distribución, Regla: a y b con color, c sin color.
- Distribución, Mundo: no se ve de dónde sale el 384 de Neptuno en la lista 0, 3, 6, 12, 24, 48…
- Distribución, Ahora tú: hace falta saber que · va antes que +, y nadie lo recuerda.
- Triángulos, Predice: salto de tramos (juego) a triángulos sin puente.
- Triángulos, Mira 1/4: r y t aparecen sin decir qué son.
- Triángulos, Regla: k, p, r y t para lo mismo; maderos y viga pasan a llamarse rayos y transversal sin aviso; «ida y vuelta» sin ejemplo.
- Triángulos, Así se resuelve: los postes de luz se dibujan igual que los paraderos y no hay cable; «tramos entre dos postes» suena a un solo par.
- Triángulos, Así se resuelve y Ahora tú: son de segmentos; nunca practico contar triángulos yo solo.
- Triángulos, Ahora tú: Neri «Busca qué pareja fija cada figura» no se entiende.
- Rectángulos, Juega: «filas de vidrios 1» frente a h=2; la leyenda no dice que el marco cuenta como listón.
- Rectángulos, Así se resuelve: el problema dice armario, huecos y varillas, y los Datos ventana, vidrios y listón; el dibujo no parece armario.
- Rectángulos, Regla: Neri «Parejas por parejas» no dice nada.
- Cubos, Juega frente al resto: la pila escalonada no vuelve; todo lo demás es el cubo pintado. «Clases» en el título no se entiende.
- Cubos, Regla: «2·2·2=8» está debajo de «arriba», pero los cubitos de color están en los pisos 2 y 3.
- Cubos, Ahora tú: repite tal cual la pregunta de Predice (cubo de 4 sin pintura, 8).
- Tarjeta 06: errata «iguales a la 1.ª la 1.ª,» y el salto «1+12·4=49 → 5».
- Tarjeta 10: la t no está en Datos; los números bajo la base parecen puntos, no rayos.
- Tarjeta 03: la frase del distractor de 120 enreda.
- Conteos hechos por mí: tijeral 10, abanico de la Regla 12, tarjetas 10 (3), 11 (6), 13 (18), 14 (8), ventanas 3, 60 y 30, cajas 5 con 1 tapada, cubo pintado 8. Todo coincide con la respuesta.

## Correcciones de la ronda 1

Capturas después de corregir en `…/scratchpad/e14/geometria-cierre/despues/` (139, sin errores de página ni repetidas).

| Lo que trabó | Qué se hizo |
| --- | --- |
| Triángulos: Así se resuelve y Ahora tú casi solo de segmentos | Ahora tú: abanico, triángulo partido (nuevo), segmentos, tijeral e inverso; el resuelto de postes pasa a un triángulo partido con paralelas. Prueba: al menos 60 % de los casos son de triángulos |
| Triángulos: salto de tramos a triángulos; la Predice daba 10, como el juego | Tijeral de 6 maderos (15); el juego va de 2 a 5 paraderos (misión de 6 tramos) y no puede mostrar 15. Voz de la regla: «Cada triángulo es una pareja de rayos con una transversal» |
| Triángulos: r y t sin decir qué son; maderos y viga pasan a rayos y transversal | Primer paso de Mira: «Los maderos son rayos que salen del vértice (r) y la viga es una transversal (t)» |
| Triángulos: k, p, r y t; «ida y vuelta» | La regla va en palabras, sin k; la condición explica ida y vuelta (A contra B no es B contra A) |
| Triángulos: postes de luz como paraderos; Neri «qué pareja fija» | Ese resuelto ya no existe; voz nueva |
| Tarjeta 10: falta t en los Datos | Dato «Triángulos de un abanico con transversales paralelas» y «paralelas» en los enunciados |
| Cubos: Ahora tú repite la Predice | Con «quedan sin pintura», n va de 5 a 10 (la Predice es n = 4). Prueba |
| Cubos: la pila no vuelve; «clases» | Título «Los cubitos que no se ven»; Neri en la Predice une el juego («contaste por pisos las cajas tapadas») con el cubo; Mira suma un paso con las cuatro clases (8 + 24 + 24 + 8 = 64) |
| Cubos: «2·2·2=8» bajo «arriba» | La nota dice «pisos 2 y 3: 2 · 2 · 2 = 8» |
| Perímetro: ℓ sin decir qué es | La regla nombra ℓ, el lado de la baldosa |
| Series: q sin explicar, «k-ésima» | Regla, dato y resuelto: «q es el cociente», «con resto 0, como la del lugar k» |
| Series: Mira sin rótulo de la 100.ª | El rótulo se ve desde el primer paso |
| Series: datos de octavos o cuartos que sobran; Neri «cada rasgo» | Cada problema lleva solo el dato de su giro; voz «Divide el lugar entre el ciclo y mira el resto» |
| Tarjeta 06: errata y salto «1 + 12 · 4 = 49» | Sin errata; la solución lista 1, 13, 25, 37, 49 y dice que la 61.ª ya pasa de 60 |
| Distribución: c sin color | Los tres en tinta |
| Distribución: Neptuno 384 | El párrafo da el número de cada planeta (Mercurio 0 … Urano 192, Neptuno 384) |
| Distribución: · antes que + | Dato del orden de las operaciones cuando la regla mezcla · con + o − |
| Rectángulos: «filas 1» frente a h = 2 | La leyenda dice «con el marco» |
| Rectángulos: armario con datos de ventana | El resuelto del armario lleva su propio dato de rejilla |
| Rectángulos: Neri «Parejas por parejas» | «Una pareja de horizontales con una de verticales» |
| Tarjeta 03: distractor de 120 | Explicación reescrita |

**Queda para Gerson (dibujos de prueba):** el «10 cm» de las baldosas, que no dice si es una baldosa o la base; los
números del tijeral y del abanico, que caen dentro de los postes o bajo la base y parecen puntos; la hoja de cálculo
y el armario, que se dibujan como ventana.
