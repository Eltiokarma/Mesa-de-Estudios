# Auditoría de fisica.optica-geometrica (cierre delegado, etapa 19, 23 dic 2026)

Auditor: cierre delegado (no escribí la unidad). Árbol `a/etapa-19-parte-2`. Calidad 2 sin marcar (la pone Gerson).

## Cuentas rehechas aparte

- Los 90 ejemplos (15 por idea), a mano: todos correctos, también los signos de espejos y lentes (convexo f = −R/2, divergente con f < 0, dᵢ < 0 virtual, m < 0 invertida, fabricante con R > 0 en cara convexa).
- Generadores «Así se resuelve» y «Ahora tú» de las seis ideas: cada respuesta correcta (Snell 15 casos distintos de «Ahora tú» y 6 de «Así se resuelve»; plano, cóncavo, lente y fabricante, todos).
- Práctica `plantillas/fis-optica`: 18 tipos × 3 semillas, correctos.
- Predices: 1 → unos 53°; 2 → no sale (reflexión total); 3 → la misma parte del cuerpo; 4 → dᵢ = 20/3 ≈ 6,7 cm, m = −1/3; 5 → imagen entera y más tenue; 6 → 40 cm.
- Misiones: 41,8° (θ₂ con agua), ≥ 80° a 48° (82,2°), d = 8, d = 20, d = 15, n = 1,5 con R = 20 (única en la grilla).

## Graves

1. **RT «Ahora tú», el medio de afuera mal nombrado.** `afuera(n2)` escribía «el agua (n = 4/3)» para todo n₂ ≠ 1, y `CRIT_AT` tiene n₂ = 1,2. Tres problemas con respuesta falsa para lo que se lee: 1,5 → «agua» marcaba 53° (con agua sale 62,7°); 2 → 37° (41,8°); 2,4 → 30° (33,7°). El siFuera del distractor «aire» decía «afuera hay agua».
2. **RT «Ahora tú» tipo 1, c = 45°:** el distractor «coseno» (n₂ / cos 45°) valía lo mismo que la correcta: «√2 ≈ 1,41» y «1,41» a la vez.
3. **RT «Ahora tú» tipo 0, 5/3 → 4/3:** «37°» y «unos 37°» como dos opciones.
4. **Ejemplo 3 del espejo cóncavo (tarjeta 10):** la figura trazaba los rayos, que se cruzan en la respuesta (15 cm), y «dᵢ = ?» flotaba en el aire. Lo mismo en el ejemplo 1 de la lente (rayos hasta la imagen).

## Medias

1. Práctica, tipo `circulo`: Datos sin sen 37° / sen 53°; no se llega a θc.
2. Explicaciones de distractores falsas: lente #13 («−30 cm resta al revés»; en verdad suma 1/dₒ), fabricante #11 («26,7 usa n en vez de n − 1»: eso da 13,3; 26,7 es n y una sola cara), fabricante #12 (0,15 D no sale de ningún error; sumar en centímetros da 0,015), fabricante #14 (25 D y 2,5 D con explicaciones que no se entienden).
3. Fabricante, Mira pasos 3–4: mezcla «diferencia» y «razón» y omite el −1 (1,5 y 1,125 no dan el «cuatro veces»).
4. Distractor «hipotenusa» y «coseno» de RT con el coseno real (14,95 en lugar de 15): el examen usa los valores de tabla.
5. Predice 4 (punto c del encargo): mostraba la imagen de f = 10 cm, del mismo tamaño, sin «?» ni aviso: empuja a «no cambia».
6. Figuras: imagen real punteada como la virtual; espejo plano que bajaba del piso, rayos que cruzaban la vela y bajaban del piso, «tu ojo» sin ojo; rótulos dₒ, dᵢ y F cruzados por rayos; linterna fuera del agua a ángulos grandes; θc pegado a «agua» (lector en frío).

## Menores

- Lente #11: «Se invierte el resultado: x(75 − x) = 900» (no se invierte nada).
- Plano #5: título «Un letrero en el espejo» para un problema de la mano.
- Snell #8, #10, #14, RT #8 y fabricante #14 sin «Índice del aire: 1»; RT «Ahora tú» tipo 1 lo daba también con agua afuera.
- Práctica `rapidez`: distractor negativo (−150 000 km/s con n = 2,5).
- «el que llega al centro» (¿del espejo o de curvatura?).
- Fuentes de «En el mundo» (punto f): las seis verificadas con WebSearch (USNO 34′; MTC 2023, 13 640 km y 180 capitales; Pepper's ghost en la Royal Polytechnic, 1862; FMVSS 111 S5.4.2; Kepler 1604 / Lindberg 1976; córnea 43 de 60 D, SPIE). No se quitó nada.
- Punto (d): las mesas del laboratorio (vela-imagenes y las otras tres) no muestran el caso de ningún Predice; con los controles libres se puede armar f = 5 y dₒ = 20, pero solo explorando. No se tocó.
- Punto (e): los papeles de `refraccion-snell` (8) y `ondas-electromagneticas` (10) traen `unidades` y `rehacer: ["fisica.optica-geometrica"]`; la simulación del punto 18 con calidad 2 (`herramientas/papel-reglas.js`, las cinco plantillas de la unidad) da 0 hallazgos.

## Reglas nuevas para el validador (propuestas)

| Regla | Qué comprobaría | La habría atrapado |
|---|---|---|
| opciones-casi-iguales | En «Ahora tú», ningún par de opciones con el mismo número (a menos del 2 %), con o sin «unos» o «≈» | graves 2 y 3 |
| medio-nombrado | Si el enunciado nombra un medio con índice, el índice que usa la cuenta es ese | grave 1 |
| figura-ejemplo-sin-respuesta | Una figura de ejemplo con «?» no dibuja la imagen ni rayos del lado de la respuesta; el «?» va anclado a una flecha o cota | grave 4 |
| imagen-real-continua | En las piezas ópticas, imagen real con trazo continuo y virtual punteada | media 6 |
| datos-sin-respuesta | Ningún Dato repite la frase de la regla que es la respuesta («debe medir la mitad», «el mismo tamaño») | lector, punto 3 |
| distractor-con-signo | Ningún distractor de magnitud positiva (rapidez, distancia) sale negativo | menor de práctica |

## Correcciones (23 dic)

Todas en `contenido/teoria/fisica/optica-geometrica.js` salvo donde se indica; cada una con su prueba que falla con la versión del constructor (comprobado corriendo las pruebas nuevas contra `HEAD`: 9 fallan).

- Grave 1: `afuera` nombra cada medio («el aire», «el agua (n = 4/3)», «un plástico de índice 1,2») y el siFuera de «aire» dice el medio real. Prueba: «ángulo crítico: el medio de afuera se nombra con su índice…».
- Graves 2 y 3: `opciones` descarta un distractor cuyo número esté a menos del 2 % de otra opción; para que el tipo 1 siga con cuatro, nuevo distractor «tangente». Prueba: «Ahora tú: ninguna opción repite el número de otra…» (400 semillas × 6 ideas).
- Grave 4: `banco` y `haz` aceptan `preg`: una flecha punteada de largo fijo (40 px) con «dᵢ = ?» / «f = ?», sin rayos (`rayos: false`). Ejemplos del cóncavo, de la lente (con vista más chica, la lente ya no se ve diminuta) y del fabricante. Prueba: «ejemplos con pregunta en la figura…».
- Media 1: `plantillas/fis-optica/generador.js` da sen 37° y sen 53° en `circulo`; `papel.json` regenerado con `herramientas/papel-generador.js`. Prueba nueva en `generador.test.js`.
- Media 2: las cuatro explicaciones reescritas; en fab #12 la alternativa pasa a «0,015 D» y en fab #14 «2,5 D» pasa a «10,7 D» (usar n en vez de n − 1), con la letra correcta en su sitio. La prueba de respuestas de ejemplos sigue en verde.
- Media 3: pasos 3 y 4 con «razón menos 1»: 0,5 en el aire, 0,125 en el agua, cuatro veces menos.
- Media 4: tabla `COS` de examen para «coseno» e «hipotenusa».
- Media 5 (punto c, decidido por la sesión, Gerson revisa después): la figura de Predice 4 deja la imagen vieja tenue y escribe «antes: f = 10 cm» y «ahora: f = 5 cm → ¿imagen?»; al revelar, «ahora: f = 5 cm». Prueba «Predice 4…».
- Media 6: ver «Correcciones de la ronda 1» en `rutinas/frio/fisica.optica-geometrica.md` (pieza y figuras).
- Menores: lente #11 con el paso de sumar fracciones; título «La mano que levantas»; índice del aire en los cinco ejemplos y RT tipo 1 solo con aire; rapidez con n ≥ 1,8 usa «entre n − 1» (prueba en `generador.test.js`); «el que llega al vértice, el punto del medio del espejo».

Comprobación: pruebas de la unidad y de la pieza 26/26, `plantillas/fis-optica` 9/9, `contenido/teoria/teoria.test.js` (óptica) en verde, `herramientas/ecuaciones-ancho.js` (MESA_URL en el puerto propio) sin cortes, simulación del punto 18 con calidad 2 sin hallazgos, capturas nuevas sin errores de página.
