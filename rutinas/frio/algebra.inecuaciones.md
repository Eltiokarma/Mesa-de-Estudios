# Lector en frío: «Inecuaciones» (algebra.inecuaciones)

Ronda 1, 1 dic 2026. Un lector nuevo miró solo las capturas (los ocho momentos de las cinco ideas a 390 px y 15 tarjetas
de ejemplos, tres por idea). Su informe completo quedó en el scratchpad de la sesión (`e11/algebra-cierre/informe-lector.md`).
Resumen: todas las cuentas que rehízo están bien y las tarjetas suben de nivel. Las respuestas a «¿qué aprendiste?»
coinciden con el `aprendizaje` de las cinco ideas. Lo que falla es dibujo, texto y una figura que enseñaba lo contrario
de la regla (el cero del denominador lleno).

## Lo que señaló

- **Contenido.** Fraccionarias: en Predice y en «Ahora tú» el cero del denominador salía como punto lleno; en el juego, p
  y q se veían iguales. Lineales, juego: el texto dice «tinta» y el punto se veía violeta. Sistemas: la lectura «A: 1 ≤ 5,
  no» se leía al revés; la «A» quedaba sobre la punta de la flecha B y, en la regla, «x > 2» sobre la guía del 6; la regla
  nombra «o» sin ejemplo; el Dato de invertir solo decía «< pasa a >». Cuadráticas, regla: Δ sin presentar. Puntos
  críticos: Nox decía «yo había alternado signos»; en «Ahora tú» el −3 caía en una rayita sin número. Fraccionarias, «En
  el mundo»: R₀ se veía «Rₒ».
- **Tarjetas.** 07 y 08: la «a» con dos significados en el mismo Datos (coeficiente y borde de ⟨a; b⟩). 12: «el 2 tiene
  exponente 3» y la explicación de la E. 06: el Dato «la mitad es entera» adelantaba la llave. 15: faltaba 60 < 2x.
- **Dibujos.** El ascensor no se reconocía (sin puertas ni botones); la pelota iba de lado y no llegaba a la marca; el
  «8 cm» no se sabía si era de la lámina o de la caja, y la caja sin tapa se veía cerrada.
- **Tarjetas sin dibujo** (14 de 15): no es falla. Las unidades de álgebra con `calidad: 2` llevan figura en pocos
  ejemplos (Ecuaciones de primer y segundo grado 9 de 90, Polinomios 20 de 90, Factorización 13 de 90, Productos
  notables 14 de 75, División 19 de 90, Ecuaciones polinomiales 8 de 90, Binomio 7 de 90); Inecuaciones tiene 6 de 75,
  las de objeto (ascensor, estatura, caja, recibo) y una parábola y una recta.

## Correcciones de la ronda 1

Cada cosa con su prueba en `contenido/teoria/algebra/inecuaciones.test.js` (las seis pruebas del final, «Lector en frío y
auditoría») o en `nucleo/kit/piezas/alg-limites.test.js` («reconocibles»). Las pruebas miran los textos y las figuras que
señaló el lector, que existían tal cual en la versión anterior.

| Dónde | Qué se hizo |
|---|---|
| Fraccionarias, figuras | Un cero del denominador va **siempre hueco**, en toda figura de la unidad (`rectaSignos`), con o sin desigualdad. Con desigualdad estricta, los ceros de arriba también van huecos; sin desigualdad, llenos (ahí vale 0). Prueba en 200 semillas de «Ahora tú» y «Así se resuelve», en Mira, la regla, el revelar de Predice y las 49 posiciones del juego. |
| Fraccionarias, Predice | La figura de antes de responder va **sin círculos** (la desigualdad arriba y la recta): con −2 hueco y 1 lleno, el dibujo respondía la predicción. Decidido por la sesión, Gerson revisa después. |
| Fraccionarias, juego | p y q llevan su rótulo («p», «q») y q va hueco; con p = q, un solo punto hueco «p = q». La leyenda: «p: el cero de arriba (círculo lleno)», «q: el cero de abajo (círculo hueco)». La lectura con p = q dice «la fracción vale 1, salvo en x = p, donde no existe» (antes decía que valía 1, sin la excepción). El juego deja ver así que q no entra; es lo honesto con el círculo hueco que enseña Lee de la idea 1. Decidido por la sesión, Gerson revisa después. |
| Lineales, sistemas y fraccionarias, juego | La manija del arrastre pasa debajo de la recta (fila de la manija): su anillo violeta tapaba el punto, que sí iba en tinta cuando no cumple; en el juego 5, los anillos turquesa hacían ver p y q huecos los dos. Ahora cada punto se ve como es. |
| Lineales, juego | La lectura escribe un negativo entre paréntesis: «2 · (−1,5) + 3 = 0» (antes «2 · −1,5»). |
| Sistemas, juego | La lectura es «A: 1 > 5 ✗» y «B: 3 ≤ 9 ✓», en dos renglones (antes «A: 1 ≤ 5, no»). |
| Sistemas, rótulos | El rótulo de un rayo (un borde en ∞) va sobre su borde finito, no al medio, en todas las rectas de la unidad: «A» sobre el 3, «B» sobre el 7, «x > 2» sobre el 2. |
| Sistemas, regla | Se quitó «Con «o» basta cumplir una» de la regla y de Nox: no tenía ejemplo y ningún «Ahora tú» lo pide. Lo trae el ejemplo 2.13, con su dato. |
| Datos de invertir | «Multiplicar o dividir … entre un negativo invierte el sentido: < pasa a >, y ≤ pasa a ≥ (y al revés)», en la teoría y en la práctica. |
| Cuadráticas, regla | «El discriminante, Δ = b² − 4ac, dice si hay raíces: si Δ < 0, …». |
| Puntos críticos, Mira | Nox: «¿El signo cambia en cada punto crítico? Miremos el exponente.» |
| Puntos críticos, «Ahora tú» | Cada punto crítico lleva su número encima, en toda recta de signos de la unidad: la pieza ralea los números del eje cuando no caben, y el −3 quedaba sin número. |
| Fraccionarias, «En el mundo» | R₀ con subíndice de verdad (`{ sub }`) en los párrafos y en la línea. |
| Tarjetas 07 y 08 | El dato de intervalos ya no usa letras: «Un borde con ⟨ o ⟩ queda fuera del intervalo; con [ o ], entra; ∞ siempre va con ⟨ o ⟩» (en toda la unidad y en la práctica). |
| Tarjeta 12 (4.14) | «Los puntos críticos son 2, el cero de (x − 2)³, y −1. El factor (x − 2)³ tiene exponente 3, impar: al cruzar 2 el signo cambia, igual que al cruzar −1.» La E: «toma 8 como punto crítico: confunde el cero de (x − 2)³, que es 2, con 2³ = 8». |
| Tarjeta 06 (2.14) | El enunciado dice «Vendió justo la mitad, sin partir ninguno»; el Dato de la mitad entera se fue (queda el de los enteros). |
| Tarjeta 15 (5.14) | «60 + 3x < 5x ⇒ 60 < 2x ⇒ x > 30». |
| Ascensor | Marco con indicador de piso (▲), las dos hojas de la puerta corridas a los lados, botonera afuera (▲ y ▼) y la cabina con placa y cajas. |
| Pelota | Una persona la lanza hacia arriba: camino vertical (sube por un lado, baja por el otro, con flechas) y la marca de la pared llega hasta el camino; la pelota está en la marca. |
| Caja | Las medidas van pegadas a la lámina, con su cota: «10 cm» debajo y «8 cm» a la izquierda. La caja muestra la boca abierta y la pared de atrás por dentro, y dice «la caja, sin tapa». |

Capturas de después: scratchpad de la sesión, `e11/algebra-cierre/despues/`.
