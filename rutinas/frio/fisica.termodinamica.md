# Lector en frío: «Termodinámica» (fisica.termodinamica)

3 dic 2026. El informe completo del lector (un alumno de 5.º de Juliaca que vio los 48 momentos y las 18 tarjetas, una por
nivel de cada idea) quedó en el scratchpad de la sesión. Rehízo todas las cuentas que se ven y no encontró ninguna mala.
Lo que lo trabó fueron los signos y las palabras.

## Lo que señaló

1. **primera-ley, barras:** «hacia arriba» era «entra» para Q y «sale» para W, con el mismo dibujo.
2. **primera-ley, regla:** el «Vale si» metía la otra convención (ΔU = Q + W con el trabajo recibido) como si fuera otra regla.
3. **primera-ley, «Ahora tú»:** «¿cuánto calor recibe?» con respuesta −200 J y 200 J entre las opciones: trampa de palabras.
4. **trabajo-area, Datos:** traían «Q > 0 si recibe calor» antes de enseñar Q.
5. **cuatro-procesos:** «Cuatro procesos» contra «Tres maneras»; la funda aislante no se reconoce; la leyenda no explica ΔU; los topes del pistón casi no se ven; la hornilla y la flecha de Q en la Predice adelantan que el calor entra; c_v y c_p sin explicar en Mira y la regla.
6. **ciclo:** «los calores del motor se cuentan positivos» cambiaba la convención en letra chica; no se decía que Q_cal = W + Q_frío es la primera ley con ΔU = 0; el volumen mínimo no estaba escrito; rótulos encimados en la Predice, la regla y la tarjeta 14; «unos 17,6 %» sin un error claro.
7. **maquina-termica:** el volante parece un ventilador; «η = 50 %» iba sobre la flecha del trabajo; la refrigeradora no tiene dibujo propio.
8. **gas-ideal, Predice:** los Datos casi regalan la respuesta.
9. **Tarjeta 05:** la presión baja a 100 kPa sin decir cómo.

## Correcciones de la ronda 1

| # | Qué se hizo |
| --- | --- |
| 1 | Cada barra de Q y W lleva debajo «entra» o «sale», según su signo (pieza: campo `sub`). Prueba en `termodinamica.test.js` |
| 2 | El «Vale si» dice solo «Q es el calor que recibe el gas y W, el trabajo que hace el gas». La otra convención queda como aviso en Mira (paso 6): «algunos libros … escriben la ley con un “+”; el resultado físico es el mismo» |
| 3 | La pregunta es «¿Cuánto vale Q, el calor que recibe (negativo si lo cede)?», en «Así se resuelve» y «Ahora tú» |
| 4 | Los ejercicios de la idea 2 traen «Convención: W > 0 si el gas se expande; W < 0 si lo comprimen» |
| 5 | La tarjeta 1 dice «En el juego, el mismo helio cambia de tres maneras… La cuarta manera llega después del juego». El juego rotula «funda aislante», «pistón trabado» o «pesa libre» cuando no hay flecha de calor; la leyenda explica ΔU; los topes son más grandes. La Predice ya no tiene hornilla ni flecha de Q. Mira 1 dice que el isocórico se calcula con el calor molar a volumen fijo, y la regla, que el de presión fija lo supera en R (c_v y c_p se presentan en la tarjeta 2 de Lee) |
| 6 | Lee, Mira y la regla dicen que en un motor los calores van sin signo, «cuánto entra y cuánto sale», y que su diferencia es el trabajo por la primera ley con ΔU = 0. El juego escribe «V: 2 a 4 L». «W neto = 300 J» va sobre el rectángulo y «W = ?» dentro del triángulo. «Unos 17,6 %» sale de dividir entre la suma de los calores y lo dice su explicación: se dejó |
| 7 | El volante lleva el rótulo «motor» («motor eléctrico» en la refrigeradora); «η = 50 %» va aparte, arriba de la flecha. La refrigeradora sí tiene dibujo propio (flechas al revés y enchufe) en el paso 5 de Mira, que el lector no vio porque las capturas muestran el primer paso |
| 8 | Se cambió el segundo dato por «La temperatura mide la energía de movimiento promedio de cada átomo». Los dos datos se quedan: sin ellos no se puede razonar (decidido por la sesión, Gerson revisa) |
| 9 | «Después se enfría con el volumen fijo hasta 100 kPa y, a esa presión, se comprime…» |

Se volvieron a sacar las capturas de los momentos y los ejemplos.
