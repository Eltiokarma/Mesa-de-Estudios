# Lector en frío: «Soluciones y coloides» (quimica.soluciones)

3 dic 2026. Un lector (alumno de 5.º de Juliaca, sin conocer la app) miró las capturas de los momentos de las seis ideas
y las tarjetas de ejemplos 01 a 15. Las tarjetas 16, 17 y 18 las revisó el auditor con la misma pauta. Informe completo:
`scratchpad/e13/quimica-cierre/informe-lector.md`.

## Lo que encontró
1. La «C» de «°C» sale pintada como la variable C (idea 2: «Así se resuelve», «Ahora tú»; tarjetas 04 a 06).
2. Texto y dibujo que no calzan: en Lee el primer vaso es agua con azúcar y en Juega y Mira es agua con sal; «una hora
   en 6 segundos» con el deslizador en minutos; «matraz» donde se ve un vaso (Juega 4) y «botella» donde se ve un vaso
   (Predice 5); el matraz de la bureta parece un triángulo aplastado.
3. Conceptos que llegan en la Regla sin haberlos jugado: %m/v, %v/v, ppm y densidad (idea 3), molalidad (idea 4),
   normalidad, θ y equivalentes (idea 6), con N y C del mismo color.
4. «Ahora tú» de la idea 3 repite los números del Juega; la pista de Bruna en «Ahora tú» de la idea 6 no calza con un
   problema de normalidad; en la idea 1, los Datos casi regalan la respuesta.
5. Dibujos: en la curva, la raya punteada de «lo que sobra» se confunde con la curva del NaCl, el punto hueco cae sobre el
   cruce de las dos curvas y en la Regla hay una raya vertical a 20 °C sin explicar; en Mira 4 los frascos salen vacíos;
   en Mira 5 las bolitas salen encimadas y no se dice cuánto vale cada una; en la idea 6 los íconos de H⁺ y OH⁻ no
   tienen valor y OH⁻ se parece a H₂O.
6. Tarjetas: ninguna trae dibujo; en la 11 se confunden m y M; en la 15 no se explica el 1180 ni qué es la «fiola».

## Correcciones de la ronda 1
1. **«°C».** Era el pintor de letras de la unidad (`RE_LETRA` en `soluciones.js`), no el núcleo: ahora no toma la letra
   que sigue a «°». Prueba nueva («la C de °C no se pinta como la molaridad»), que falla con la versión anterior.
2. **Texto y dibujo.**
   - El primer vaso es agua con sal en Lee, en la pieza (`quim-soluciones`, vista `vasos`) y en el juego.
   - La consigna dice que t cuenta los minutos y que la hora pasa en segundos.
   - Juega 4: «la lupa muestra su interior», y la caja se titula «Lupa del matraz».
   - Predice 5: «jarra» en vez de «botella», y los Datos dicen que cada bolita es 0,005 mol.
   - El matraz de la bureta tiene cuello y cuerpo cónico alto.
3. **Conceptos en la Regla.** No se recortan: Lee de la idea 3 ya nombra %m/v, %v/v y ppm, y Mira los presenta paso a
   paso (pasos 2 a 5: %m/v, densidad, %v/v, ppm); la molalidad está en Mira 4, paso 4, y la normalidad y θ en Mira 6,
   pasos 4 y 5 (θ y el equivalente vienen de Estequiometría, en `requiere`). El lector solo vio el paso 1 de cada Mira.
   N y C en naranja: decisión de la unidad (toda concentración en naranja); queda para Gerson.
4. **Predicciones y misiones.**
   - El Juega 3 empieza en 10 g de sal y 140 g de agua (ningún «Ahora tú» usa 140 g); prueba nueva.
   - La voz de «Ahora tú» de la idea 6 pasa a «Primero mira qué piden: normalidad, volumen o masa. Después, qué fórmula
     de los Datos lo da».
   - Los Datos de la idea 1 se quedan: la tabla de tamaños es la herramienta, como una fórmula (decidido por la sesión).
5. **Dibujos.**
   - El Juega 2 muestra solo la curva del KNO₃, y la consigna y la leyenda dicen «la raya entre los puntos, lo que
     sobra».
   - En la Regla 2, la raya vertical lleva su rótulo, «se separa».
   - Mira 4: el texto ya no da por hecha la misión («La misión pedía 45 g…»). Los frascos A y B se llenan en el paso 3,
     que es el que los usa.
   - Mira 5: vasos más altos (las 8 bolitas se cuentan) y el paso 1 dice «8 bolitas de 0,005 mol cada una».
   - Idea 6: la leyenda dice «bolita: 0,5 mmol», «OH⁻: O y H» y «agua: O y dos H».
6. **Tarjetas.**
   - Sin figura, como el resto del curso: el método no la exige.
   - La 11 y todas las demás dicen «Masa molar del X: M = …» (teoría y práctica).
   - La 15 y la 13 hablan de «matraz aforado» en vez de «fiola», y la 15 explica el 1180: «tomo 1 L, que son 1000 mL; con
     la densidad, pesa 1180 g», con 1,18 · 1000 = 1180 g en su ecuación.
7. **Tarjetas 16 a 18** (revisadas por el auditor): las cuentas en la prosa («El HCl trae 0,1 · 20 = 2 mmol…») pasaron a
   su ecuación, y lo mismo en otros 9 textos de la unidad. Prueba nueva sobre la prosa.

Capturas después de corregir: `scratchpad/e13/quimica-cierre/despues/` (momentos y ejemplos) y `despues2/` (momentos,
con el rótulo final de la Regla 2). Sin errores de página ni md5 repetidos; `ecuaciones-ancho`: todo cabe a 390 px.
