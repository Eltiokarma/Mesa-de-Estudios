# Lector en frío: «El texto y sus tipos» (razonamiento-verbal.tipologia-textual)

3 dic 2026. Un lector (alumno de 5.º de Juliaca, solo capturas `--entera --lector`) leyó los momentos de las cinco ideas y
15 tarjetas de ejemplos. Informe completo en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e12/rv-cierre/informe-lector.md`.
Acertó todas, pero dudó entre dos opciones en tres textos (queso, alpaca y el yogur de «En el mundo»), y también en la
tarjeta del bus. Lo que lo trabó:

1. Tarjeta del queso: dos de tres oraciones narran; faltaba explicar el «Por ejemplo» y la trampa.
2. Tarjeta de la alpaca: «suave y abriga mucho» empujaba a descriptivo; no había trampa.
3. «En el mundo» de la idea 3: «Los niños que lo toman crecen fuertes» parecía valoración del autor.
4. Tarjeta 15 (ajedrez): «¿Pueden jugar veinte alumnos a la vez?» pedía saber que se juega de a dos.
5. Tarjeta 08 (bus): la duda real estaba en la 3, «apenas un minuto», y la trampa hablaba de la 2.
6. La misión de la idea 3 («una opinión que no es del autor») no se entendía, y en el texto A no hay ninguna.
7. La regla de propósito y la de tipo dominante pintan oraciones sin decir qué es cada color.
8. La regla de la idea 1: la fórmula dice «lugar» y la definición, «situación».
9. Lee de la idea 2: «De: Rosa», y el texto habla de Rosa en tercera persona.
10. Ahora tú de la idea 1: el chat con título y «De / Para» no parece un chat.
11. Tarjetas 03 y 12: descartes vagos («no es por eso») o que no responden a su opción (Hilario).
12. Tarjeta 14: «la 1 y la 2 habla»; la frase de las cuatro salía dos veces.

## Correcciones de la ronda 1

1. **Queso** (idea 4, ejemplo 3): el texto es ahora dos oraciones que explican (cuajar, prensar y secar) y una que empieza
   con «Por ejemplo» y cuenta lo de doña Felipa (diez litros, un queso de un kilo). Nueva «La trampa» (campo `nota`): la
   3 cuenta un suceso, pero el «Por ejemplo» la pone al servicio de la explicación.
2. **Alpaca** (idea 2, ejemplo 3): «Se cría por su fibra, que se usa para tejer chompas y mantas» (sin rasgos). Nueva
   trampa: la 1 dice cómo es la alpaca, pero de todas, como tema, no de una concreta.
3. **Yogur**: «Tiene calcio. Un vaso trae la quinta parte del calcio diario de un niño. Pídelo en tu tienda». Las dos
   primeras son datos; solo la última pide algo. El `siFuera` de la cifra lo dice.
4. **Ajedrez**: la 3 dice «…el colegio presta diez, y en cada uno juegan dos». La pregunta queda inferencial con lo
   escrito (diez tableros, dos por tablero: veinte).
5. **Bus** (idea 3, ejemplo 8): la trampa ahora es la 3: «apenas» suena a opinión, pero solo dice cuánto se alarga el
   viaje y apoya la 1; quien valora es la 1, con «Es injusto».
6. **Misión de la idea 3**: «En el texto B, toca la oración donde opinan otras personas, y no el autor».
7. **Colores de las reglas**: la regla no tiene leyenda en la app, así que la ecuación hace de leyenda. Idea 2: «las
   oraciones (turquesa) → propósito (violeta) → tipo», igual que la figura (las cuatro oraciones en turquesa). Idea 4: «la
   secuencia que organiza (violeta) da el tipo · las demás (naranja) la apoyan». Antes la ecuación pintaba la que
   organiza en turquesa y la figura en violeta. Comprobadas a 390 px con `ecuaciones-ancho.js`.
8. **Regla de la idea 1**: «texto = todo, propósito y situación».
9. **Tercera persona**: quien firma ya no es el protagonista. La helada la escribe Kevin; «El primer día», Nilda; «La
   quinua de Rosa», Edwin; «El cerro de Sonia», su amiga Carmen (también en la pregunta de la predicción); «El primer
   viaje en tren», Flor; «La tormenta en el lago», Wilmer.
10. **Chats**: en `figTx`, un soporte `mensaje` ya no lleva título ni «Para»; el nombre del chat dice con quién se habla y
    queda «De: Luis». Vale para todos los chats de la unidad.
11. **Descartes**: idea 1, cada descarte dice por qué esa razón no es la que falla («sí se sabe quién lo escribe (Pedro) y
    para quién (su profesora)», «sus oraciones sí van juntas; lo que falta es la situación»). Ideas 2 y 4: campo `por` con
    el descarte de cada alternativa (Hilario: «ninguna oración explica cómo se hace un charango»), y lo mismo en quinua,
    perros, ruido, Basilia y bolsas. La trampa de nivel 2 ya no repite la solución: «la 3 cuenta un suceso, y eso tienta
    a elegir “narrativo”; pero esa oración no organiza el texto: está al servicio de la 2».
12. **Tarjeta 14**: «la 1 y la 2 hablan de eso, pero no lo dicen: hay que deducirlo uniendo lo que dicen» (sin repetir
    la cuenta). Corregida también la concordancia en el generador.
13. Menor, de la tarjeta 09: «necesita… con urgencia» se explica como «propone o pide», no como «valora».

Después de corregir: rehíce la clave con `dump.js` (las mismas respuestas, con los textos nuevos), volví a medir las
fugas (la que más repite, 18 %; la más larga, 14 %; la más corta, 15 %; azar 20-23 %) y saqué las capturas otra vez
(`…/e12/rv-cierre/lector2/`, 115, sin errores ni repetidas).
