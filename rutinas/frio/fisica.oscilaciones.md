# Lector en frío: «Movimiento armónico simple» (fisica.oscilaciones)

1 dic 2026. Capturas a 390 px (`--entera --lector`, puerto 4543) en el scratchpad de la sesión
(`e11/fisica-cierre/lector/`); el informe del lector está en `e11/fisica-cierre/informe-lector.md`. Las cuentas le
salieron todas bien. Lo que lo trabó, en resumen: la idea 4 habla de crestas sin mostrar una gráfica x–t y presenta
ω · t + φ en bloque; dibujos que contradicen el texto (bolitas «del mismo tamaño» de distinto radio, un carrito más allá
de la amplitud, «resorte sin pesa» con pesa); recuadros punteados sin nombre; una linterna que parecía parlante;
rótulos encimados; «1π»; y un Dato que regalaba la respuesta.

## Correcciones de la ronda 1

Cada una con su prueba en `contenido/teoria/fisica/oscilaciones.test.js` («Lector en frío, ronda 1») o en
`nucleo/kit/piezas/fis-mas.test.js` («lector en frío (1 dic)»), y capturas nuevas en `e11/fisica-cierre/final/`.

| Lo que señaló | Corrección |
| --- | --- |
| Idea 4: la regla habla de crestas y no hay gráfica x–t antes de los ejemplos | El último paso de «Mira» es la gráfica x–t del mismo vaivén (20 cm, 4 s): «Una cresta sube 20 cm, la amplitud; entre dos crestas pasa un período, 4 s». La pieza `fis-mas` tiene la escena `grafica`, que dibuja con la pieza `ejes` |
| Idea 4, Mira: «el carrito hace el mismo vaivén» y no hay carrito | «El carrito de la predicción va y viene como esta sombra y esta pesa» |
| Idea 4: ω y φ llegan juntas en «ω · t + φ» | Lee, tarjeta 2: «la frecuencia angular ω dice cuántos radianes gira la rueda en cada segundo… La fase inicial φ es el ángulo donde estaba la clavija al empezar» |
| Idea 4: «biela» y «cigüeñal» | Entran al glosario de la unidad (sin `simple`: son palabras del ejemplo, no de la idea, y el Resumen de la idea 4 ya tiene sus 4) |
| Idea 4, Ahora tú: «1π m/s» | «π m/s» (también «π²»). Prueba: 400 semillas sin «1π» ni «1 ·» como factor (salían «1 · 2 = 2 s» con T₀ = 1 s, que ya no se sortea) |
| Idea 5, Predice: «del mismo tamaño» y la de 200 g más grande | Mismo radio; la pesada se distingue por el relleno (opción `relleno` de la pieza). También en «Mira» y en el ejemplo 5.2 (20 g y 80 g), que tenía lo mismo |
| Idea 6, Así se resuelve: con A = 6 cm el carrito está en +10 | El dibujo usa la amplitud del enunciado como escala (también en «Ahora tú» y en el tipo de rapidez en un punto); sin el recuadro del otro extremo |
| Idea 3, Lee: «resorte sin pesa» con una pesa colgada | La tarjeta dibuja el resorte solo (opción `sinPesa` de la pieza): «sin pesa: su largo natural» |
| Idea 3, Predice (y tarjetas 07 y 08): la punteada de arriba sin nombre | «sin pesa» en Predice, «Mira» paso 4 y los ejemplos 3.3, 3.8, 3.9 y 3.15 |
| Idea 1, Ahora tú: tres alternativas y «No sé» | Sin m = 1 kg en ese tipo (con 1 kg, «por la masa» daba lo mismo). Igual en las ideas 3 y 5, que también tenían semillas con tres. Prueba: 4 alternativas en 400 semillas de las seis ideas |
| Tarjeta 03 (1.14): el Dato regala la D | El Dato es la segunda ley; el criterio del MAS es la regla de la idea |
| Tarjeta 16 (6.3): falta la amplitud y hay un recuadro en +10 | No hace falta la amplitud (piden la rapidez en el centro con 4 J): se quita el recuadro |
| Tarjeta 18 (6.14): las falsas antes de la resta | Primero «Lo perdido es la diferencia: 1 − 0,64 = 0,36 J»; después las alternativas falsas |
| Tarjeta 07: «T = ?» suelto | El rótulo lleva los datos del dibujo: «1 kg; 100 N/m; T = ?» |
| Recuadros punteados sin explicar | Los que marcan algo llevan rótulo (opción `{ x, t }` de la pieza): «suelta aquí» (Predice 6), «centro» (Predice 1 y 4, ejemplo 6.11), «sale» (Predice 4), «otro extremo» (Lee de la idea 2), «extremo» (ejemplo 6.2). Los de los ejemplos 1.8 y 6.3 y de «Así se resuelve» de la idea 1 se quitan: la regla ya marca ±A |
| La linterna parece un parlante | Linterna de mano acostada: mango con botón, cabeza más ancha con su vidrio y tres rayos hacia la rueda (dibujo de prueba) |
| «k ·δ sa» en el Juega de la idea 3 | Con flechas de fuerza, «sin pesa» va a la izquierda del resorte. La prueba de la pieza mira la pesa de 0,1 kg |
| «L = 0,4 m» toca el hilo (tarjeta 14) | El rótulo del largo se separa 12 px del hilo (antes 8) |
| «12,5 N/m» llega al borde (tarjeta 06) | Ya parte en dos renglones: las dos relaciones de la cuenta van con el separador suelto (auditoría, M1) |
| La «J» sola en el Juega de la idea 6 | Espacio duro entre el número y su unidad en las lecturas de los juegos y del laboratorio |
| El péndulo de 0,5 m se ve chiquito | Escala de 90 px por metro (antes 75): sigue en la misma escala para los cinco largos, porque la misión compara largos |
| «Ya sabes de Trabajo y energía que…» | «Ya sabes, de la unidad «Trabajo y energía», que…» (igual en la idea 4 con «Movimiento circular») |

**Sin cambio:** tarjeta 09, «el Dato casi regala el método»: el Dato es la fórmula del período colgado, que el contrato
pide en Datos (punto 13); el alumno tiene que despejar δ y usar f = 1/T. El lector vio solo el primer paso de Lee, Mira
y «Así se resuelve»; lo que pedía de ellos (que la de 200 g también cuesta moverla) está en el paso 2 de «Mira».
