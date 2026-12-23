# Lector en frío: «Números reales e intervalos» (algebra.numeros-reales)

Ronda 1, 23 dic 2026. Un lector nuevo miró solo las capturas: los momentos de las cinco ideas a 390 px (de «Lee», «Mira»
y «Así se resuelve», la primera tarjeta o el primer paso) y 15 tarjetas de ejemplos, tres por idea. Su informe completo
quedó en el scratchpad de la sesión (`e18out/algebra.numeros-reales/frio.md`). Resumen: comprobó todas las cuentas y
todas salen; inventó y resolvió bien un ejercicio de cada idea; los niveles suben de verdad, salvo en la idea 2. Lo que
falla es de notación, de color y de dibujo.

## Lo que señaló

- **Idea 1.** «Así se resuelve» y «Ahora tú» ordenaban decimales después de una regla sobre invertir; Nox decía «mira el
  signo del número que multiplica» en un ejercicio donde no se multiplica. La regla trae «sumar dos desigualdades» sin
  haberlo visto (lo muestra el paso 4 de «Mira», que el lector no vio). La Predice salta de k·a a 5 − a. En el juego, «a»
  queda pegada a «k·a».
- **Idea 2.** La ficha no dibuja la cinta ni marca el tramo en la regla. Las manijas a y b son huecas siempre, y hueco es
  «no entra».
- **Idea 3.** «{3}» y «∅» en las opciones de la Predice sin explicar. La x del eje, naranja (violeta en las ideas 1 y 2).
  A′ aparece en la regla sin dibujo; el «Vale si» es un consejo. Rótulos encimados en el juego.
- **Idea 4.** La x, naranja sobre el tramo y violeta en el eje. Dibujo apretado. La leyenda no explica m ni ∈. La Predice
  salta a 1/x. En «Mira», un punto en 0,2 con cartel «x = 5». La regla, con p y q nuevas. Datos con p, q, k, m.
- **Idea 5.** No se sabe cuál círculo es b y cuál c. El dato «El 1 lleva ⟩», cortado; «0,999…» enreda. La regla trae
  cuatro palabras nuevas y «sup» sin explicar.
- **Tarjetas.** 14: k sin presentar. 08: la diferencia sin recta. 11 y 12: Datos con letras. 01, 02 y 10: el Dato regala
  la respuesta. 04 y 05: ⇔ sin explicar. Ninguna de las 15 trae dibujo.

## Correcciones de la ronda 1 (23 dic)

Hechas, cada una con su prueba (`rutinas/auditoria/algebra.numeros-reales.md`, «Correcciones»):
- Idea 1: el primer caso de la práctica es el de la regla (`afin`); voz «Piensa en la recta: el menor queda a la
  izquierda»; el juego abre con a = −2 y b = 3, y «a» ya no queda bajo «k·a».
- Ideas 3 y 4 y laboratorio: la x del eje, siempre violeta; el tramo de x se rotula con su intervalo ([1; 3⟩, [2; 5]).
- Idea 3: un dato de la Predice dice qué son ∅ y {3}; «Vale si» con una condición; «A ∩ B deja lo que está en los dos».
  Nueve ejemplos traen la recta con los dos tramos, sin el resultado (entre ellos la tarjeta 08).
- Idea 4: la leyenda explica m; Datos y regla sin p ni q; en «Mira», los puntos se llaman 1/2, 1/5 y 1/4.
- Idea 2: «Lee» dice cómo se leen ∈ y ⇔.
- Idea 5: b y c con su letra y «S = [0; 3] ∪ {1}» escrito sobre la recta; «sup S» y «máx S» presentados en «Lee»; el dato
  dice «El 1 lleva ⟩: no está en el intervalo»; la tarjeta 14 ya no usa k.

No se tocó, y por qué:
- **Los saltos de las Predice** (5 − a, 1/x): la regla 3 pide predecir algo que todavía no se vio. Decisión de Gerson.
- **Datos que «regalan» en nivel 1** (01, 02, 10): en un ejemplo de un paso, la propiedad es la herramienta. Decisión de
  Gerson.
- **Manijas huecas:** las dibuja la app (`app/teoria.js`, otro dueño).
- **La ficha sin cinta, la bolsa de papa:** SVG de prueba; Gerson decide cuáles reemplaza.
- **Idea 4, dibujo apretado:** achicar el rango cambia la misión.
- **«0,999…»:** es un distractor con su explicación; se queda.
- **Regla de la idea 5 con cuatro palabras:** las cuatro están en el glosario y se pueden tocar.
- **Rótulos encimados en el juego de la idea 3:** los pone la pieza `recta` en el medio de cada tramo.

No hubo segunda ronda de lector: las capturas de después las miró el auditor.

## Pasada final (23 dic), antes de la ronda 2
De lo que arriba quedó como «no se tocó», se corrigió después:
- **Saltos de las Predice.** El juego de la idea 1 suma además un número m (k·a + m), y el de la idea 4 deja elegir entre
  kx + m y k/x + m. En los dos, el caso exacto de la Predice no se puede armar.
- **Datos de 01, 02 y 10.** Dan lo que hace falta y no la propiedad ya aplicada (cinco ejemplos de un paso).
- **Idea 4, dibujo apretado.** Recta de −7 a 7, x en [1; 2⟩ en una fila aparte.
- **La ficha.** La regla marca la cinta de 12 cm a 16 cm.
Siguen solo anotadas las manijas huecas (app). Capturas para la ronda 2: `e18out/algebra.numeros-reales/lector2/`.

## Ronda 2 (23 dic)
Un segundo lector miró las capturas nuevas (`e18out/algebra.numeros-reales/lector2/`; informe en
`e18out/algebra.numeros-reales/lector-informe-2.md`). Todas las cuentas dan y nada antes de una Predice regala su
respuesta. Señaló:
- Extremos que se ven huecos aunque el corchete dice que entran (juegos de las ideas 3, 4 y 5).
- Idea 1: la misión «suma un m y logra…» no se logra con m, y la pista «k = 0» tampoco la cumple.
- Tarjeta 14 mal armada y con cierre inexacto; 02, 11 y 13, enredadas.
- Textos: «el último número que cumple», A′ sin ejemplo, «arrastra los círculos» en la idea 4, regla de la idea 4 con
  tres cosas y puntos pegados, «sup» y «densidad» sin explicar, la flecha a la izquierda y la opción «0,999…».

### Correcciones de la ronda 2
Todo corregido, con prueba para los extremos, la misión y la tarjeta 14 (detalle en
`rutinas/auditoria/algebra.numeros-reales.md`, «Segunda ronda del lector»). Las manijas van ahora sobre el eje y cada
extremo se dibuja según su corchete, también en el laboratorio. Quedó sin tocar la flecha del tramo que sale por la
izquierda (pieza compartida; se aclara con texto) y el alto en blanco de las tarjetas 07 y 08.
