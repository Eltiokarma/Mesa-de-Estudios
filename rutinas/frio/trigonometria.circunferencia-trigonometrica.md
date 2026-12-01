# Lector en frío: «Circunferencia trigonométrica» (trigonometria.circunferencia-trigonometrica)

1 dic 2026, cierre delegado. El lector, un alumno de 5.º de Juliaca, miró las capturas de
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e10/trigonometria-cierre/lector/`,
que se sacaron antes de la auditoría. Su informe está en `…/trigonometria-cierre/informe-lector.md`. La auditoría está en
`rutinas/auditoria/trigonometria.circunferencia-trigonometrica.md`.

## Correcciones de la ronda 1

Cada corrección tiene su prueba: `lector R1` a `R4` en `circunferencia-trigonometrica.test.js` y la prueba de objetos en
`nucleo/kit/piezas/trig-ct.test.js`. Las cinco fallan con la versión anterior (la unidad y la pieza de antes, guardadas en
`…/trigonometria-cierre/aud/`) y pasan con la nueva. Las capturas nuevas, de todas las ideas, están en
`…/trigonometria-cierre/ronda1/` (138, sin errores de página ni repetidas).

**Tarjeta 18 (área OAT en 120°):** es la M2 de la auditoría, y ya estaba corregida cuando llegó el informe. «1/2»
pasó a «1» (toma OT como altura) y √3/4 se explica como el área de OAP.

**Datos y dibujos que regalaban la respuesta, y niveles que no subían**
- Tarjeta 04 (sen 270°): el dato «B′ es el punto más bajo» se cambió por las coordenadas de A, B, A′ y B′.
- Tarjeta 10 (¿existe sec 90°?): el dato «cos 90° = 0» se cambió por «el arco de 90° termina en B(0, 1)». El resuelto
  dice ahora que cos 90° es la abscisa de B.
- Tarjeta 07 (signo de tan 135°): el dibujo ya no prolonga OP hasta la pared; muestra P, la lámpara y la recta x = 1.
- Tarjeta 09 (tres tangentes): tiene dibujo con los radios de 100°, 170° y 200° y la recta x = 1, sin prolongar OP. La
  frase final explica el último orden con palabras claras.
- Tarjeta 15: el ejemplo 14 de la idea 5 pasa a ser «Dos cuadrantes y un borde»: θ entre 90° y 270°, y E = 2 cos θ + 3.
  La respuesta es [1; 3⟩, porque el −1 se alcanza en 180°; la cuenta se rehízo con un barrido de θ en la prueba. Ya no
  repite el molde de nivel 2 ni la respuesta de «Así se resuelve». La letra correcta sigue siendo la B. Entra en los
  Datos la notación [a; b⟩.

**Rótulos encimados (la B3 de la auditoría).** La pieza `trig-ct` acomodaba los rótulos de los puntos para que no
pisaran otro texto ni otro punto, pero no miraba los trazos. Por eso B quedaba bajo la punta del eje y, T sobre la
pared, A′ bajo la recta y la O bajo la flecha de 240°. Ahora prueba primero un lado que no pise texto, puntos ni trazos:
ejes con sus puntas, rectas, flechas y arcos, y del objeto solo los trazos gruesos (paredes y biela). Si no hay lugar, se
conforma con no pisar texto ni puntos; A, B, A′, B′ y O ceden el rótulo. La figura de la regla de la idea 3 pasó de 40° a
55°: con 40°, T, Q, P, B y «cot» caían en la misma esquina. La prueba R1 lo comprueba en las cinco figuras que señaló el
lector.

**Dibujos que no se reconocían**
- La lámpara tiene ahora sus dos conos de luz.
- La torre del molino es punteada, más ancha abajo y con su línea de suelo, para que no se lea como un aspa más larga.
  Las tres aspas ya medían lo mismo (0,98 del radio).
- En Mira de la idea 2, cada flecha corta del coseno lleva su valor al lado (≈ −0,17 y ≈ −0,98).
- En el juego de la idea 5, la flecha «al entrar» se toma a 22° del borde, no a 12°, para que se vea punteada.

**En el mundo**
- Idea 1: sin «x87», «manual» ni «mil radios de arco». Dice que el seno que calculaban unos procesadores de Intel
  fallaba cerca de los múltiplos de π cuando π llevaba pocas cifras.
- Idea 6: sin «OpenGL» ni «tarjeta de video». Habla de «la computadora» y de los programas de dibujo en 3D; la fuente
  (Khronos) se queda.
- Idea 2: la figura marca desde dónde se mide θ (una recta punteada a la derecha, «θ = 0°») y el radio hasta la luna.
  Los letreros pasan a 20 o más en un lienzo de 520, y la luna lleva su nombre.
- Ideas 3 y 4: tienen figura nueva (el globo con la hoja del mapa; la Tierra con el satélite a 6,6 radios y las rectas
  que la rozan). El lector dijo que ahí sí la necesitaba. El texto de la idea 3 dice ahora que el punto de contacto es
  el centro del mapa.
- Sobre los «En el mundo» sin dibujo: en las seis unidades de trigonometría con `calidad: 2`, 20 de 30 tienen figura y
  ninguna unidad las tiene todas («Ángulo trigonométrico» y «Longitud de arco» tienen 2 de 5). No es una falla. Esta
  unidad pasa de 1 a 3 de 6. Las de las ideas 1, 5 y 6 quedan sin dibujo.

**Ahora tú, Así se resuelve, voces y «Vale si»**
- Áreas, Ahora tú: los Datos dicen qué lado es la base, cuánto mide (BB′ = 2) y hasta dónde se mide la altura, en los
  dos tipos de triángulo.
- Seno y coseno: la voz de Ahora tú ya no dice «compara»; dice «Ubica P en su cuadrante y lee cada línea con su signo».
  En «Así se resuelve», los dos radios llevan su rótulo (130°, 160°…).
- Variación, «Vale si»: queda solo la condición («θ avanza en sentido antihorario y se queda dentro de un cuadrante,
  sin llegar a sus bordes»).
- Áreas, «Vale si»: queda «el radio mide 1 y la altura se mide perpendicular a la base», sin lo de la tangente.

**Lo que no se cambió**
- Tarjeta 01 (π/2 ≈ 1,57 sin darlo): sale de π ≈ 3,14, que está en los Datos.
- Tarjeta 08 (√3 fuera de los Datos): no hace falta para decir «son iguales».
- Tarjeta 10, título que repite la pregunta: es de nivel 1 y se lee bien.
- Seno y coseno, «el plato ya no aparece» en Mira: Mira trabaja con la C.T. sola a propósito; el plato está en Lee, en
  el juego y en la regla.
- Juego de la idea 1, marcas «3» y «−3» juntas cerca de A′: en el borde están de verdad a solo 2π − 6 ≈ 0,28 una de
  otra, y que se junten enseña que 3 casi llega a media vuelta. Gerson revisa después.
- El rótulo «cos» del juego de la idea 2 queda cerca de P y B en 60°: lo pone `trig-pos`, que es compartida y no se
  toca. Queda anotado.

Después de corregir: la prueba de la unidad (18 de 18), la de la pieza, la de la práctica y la de la teoría en verde
para esta unidad. El validador con `calidad: 2` simulada no da faltas, y `chk.js` vuelve a dar 357 de 357 en «Ahora tú».
