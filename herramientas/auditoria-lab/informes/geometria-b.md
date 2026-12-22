# Auditoría de mesas 3D · geometría (segunda mitad) · 22 dic 2026

Unidades: proporcionalidad-y-semejanza, puntos-notables, relaciones-metricas, simetria. Capturas en
`/tmp/claude-0/s/505738692566/scratchpad/aud/<unidad>/` (las `NN-*.png` son de `capturar.js`; las `x-*.png` y `y-*.png`,
de un script propio con clics reales en − y +, Pausa y cambio de caso; las `y-` son posteriores a mis cambios).

## geometria.proporcionalidad-y-semejanza · «Triángulos semejantes en el espacio» (id `semejanza-3d`, pieza `geo-semejanza-3d`)
- Veredicto: 2D — en los cinco lugares los dos triángulos están en un plano vertical (o en dos paralelos); al girar se ven de canto, se tapan los rótulos y la perspectiva deforma justo lo que la idea pide comparar (ángulos iguales y lados proporcionales). Lo único que usa el fondo es el ancho de la sombra del gato y de la fachada (área × k²), y eso también se ve de frente.
- Casos vistos: Sombras, Linterna, Cámara oscura, Espejo, Maqueta · capturas abiertas: 17 · tema oscuro: sí (Cámara oscura y Espejo) · giro: sí (los cinco)
- Recalculado aparte:
  - Sombras, k = 2,5 y d = 1,2: ciprés 1,6 · 2,5 = 4 m y sombra 1,2 · 2,5 = 3 m; la mesa muestra «1,6 · 2,5 = 4 m. Base: 1,2 · 2,5 = 3 m»; coincide: sí.
  - Espejo, k = 3 y d = 1,5: por reflexión los ángulos en el espejo son iguales, así que edificio = 1,6 · 4,5 ÷ 1,5 = 4,8 m; la mesa muestra 4,8 m y 4,5 m; coincide: sí.
  - Linterna, k = 3 y d = 2: sombra 0,8 · 3 = 2,4 m a 6 m, área × 3² = 9; la mesa muestra «Altura × 3: 2,4 m. Área de la sombra × 9»; coincide: sí.
  - Maqueta, k = 2,5 y d = 2: 5 m por 4 m, área × 6,25; la mesa muestra 5 m, 4 m y «× 6,25»; coincide: sí.
  - Cámara oscura, k = 1 y d = 1,5: imagen = casita = 0,8 m, las dos a 1,5 m del hueco; coincide: sí.
  - Sombras con d = 1,6 (reto 2): tan = 1,6 ÷ 1,6 = 1, Sol a 45°; el «bien» lo dice; coincide: sí (no lo capturé, lo calculé).
- Regla 3: adelanta en parte la Predice de la idea 5 (área de figuras semejantes: «lados a la mitad, ¿qué parte del área?» → la cuarta parte), porque en Linterna y Maqueta la lectura dice de entrada «Altura × 2 … Área × 4» y el reto 6 lo remata («4 veces el área, no el doble»). Es la relación inversa con otro objeto, y la mesa es exploración libre; lo dejo anotado para que Gerson decida. La Predice de la idea 3 (poste de 4 m) usa los mismos números que el reto 1 (1,6 · 2,5 = 4), pero su dificultad es armar la sombra de 5 m y eso la mesa no lo muestra. La de la idea 4 (ADE ∼ ACB sin paralela) no se toca.
- Problemas:
  - [media] Al girar unos 130°, los triángulos quedan de canto y los rótulos se montan: en Linterna «1,2 m» queda tapado por «2,4 m» (solo se lee «m»), en Espejo y Maqueta «1,2 m» queda debajo de «1,6 m», en Cámara oscura «1,2 m» y «2,4 m» se ven velados sobre la casita — corregido: no (es consecuencia de girar una figura plana; propuesta: pasar a 2D o limitar el giro).
  - [baja] La consigna dice «La luz avanza en cámara lenta», pero en Maqueta no hay luz: el control «Avance» coloca las fachadas (`contenido/teoria/geometria/proporcionalidad-y-semejanza.js:2662`) — corregido: no (la consigna es una sola para los cinco casos; propuesta: «La animación va en cámara lenta»).
  - [baja] Maqueta poco creíble: la «maqueta» mide 1,6 m de alto y hasta 2 m de ancho, y el edificio a lo más 4,8 m (k ≤ 3); la consigna no avisa — corregido: no (propuesta: llamarla «casa de muñecas y casa» o avisar que no está a escala).
  - [baja] El control «d, base del chico» (línea 2667) nombra el triángulo, no la escena: en Linterna es la distancia de la linterna al gato y en Espejo, la de la persona al espejo — corregido: no (un solo control para cinco casos).
  - [baja] El «bien» del reto 4 decía «pantalla» y la escena y el texto alternativo dicen «papel» — corregido: sí (línea 2685: «La casita y el papel quedan a la misma distancia del hueco: k = 1.»).
- Lista para aprobar tal cual: sí en ciencia y texto; no como 3D (la idea vive en un plano: decidir si se pasa a 2D).
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/proporcionalidad-y-semejanza/01-linterna-giro.png` (triángulos de canto y rótulo tapado)
- No miré: los retos 2, 3, 4 y 6 cumplidos en pantalla (vi cumplirse el 1; el 5 lo vi con sus valores pero sin estar activo); el tema oscuro de Sombras, Linterna y Maqueta; el giro con k o d en los extremos; el zoom (lupa); «Guardar este caso»; la pieza `geo-semejanza-3d.js` línea por línea (solo busqué «papel/pantalla»); velocidades distintas de Normal.

## geometria.puntos-notables · «Cuatro lugares por encontrar» (id `lugares-3d`, pieza `geo-puntosnotables-3d`)
- Veredicto: las dos — la placa necesita 3D (la respuesta es la caída fuera del plano: de arriba no se vería hacia dónde se inclina); antena, aspersor y tres luces son planta pura y de lado la perspectiva acorta las distancias que hay que comparar: irían mejor en 2D visto desde arriba.
- Casos vistos: Placa en un dedo, Antena, Aspersor, Tres luces, con triángulo acutángulo, rectángulo y obtusángulo · capturas abiertas: 17 · tema oscuro: sí (placa al final de la caída y tres luces en el obtusángulo, de frente y girada) · giro: sí (los cuatro casos)
- Recalculado aparte:
  - Placa, acutángulo A(4,5; 10,5) B(0; 0) C(15; 0): baricentro (6,5; 3,5); con el dedo en (8; 4) falta √(1,5² + 0,5²) = 1,58 cm; la mesa muestra «1,6 cm» (alt 1,58); con el dedo en (6,5; 3,5), «La placa se sostiene sin inclinarse»; coincide: sí. Con el dedo en (1; 0,5): 6,26 cm; la mesa, «6,3 cm»; sí.
  - Antena, acutángulo, en (8; 4): √54,5 = 7,38; √80 = 8,94; √65 = 8,06 km; la mesa muestra 7,4, 8,9 y 8,1 km; coincide: sí.
  - Antena, obtusángulo A(4,5; 4,5) B(0; 0) C(12; 0): circuncentro (6; −1,5), fuera, a √38,25 = 6,18 km de los tres; la mesa muestra «6,2 km» tres veces y da el reto por logrado; coincide: sí.
  - Aspersor, 13-14-15, en (8; 4): 4 m a BC, 36 ÷ 15 = 2,4 m a CA, 76 ÷ 13 = 5,85 m a AB; la mesa muestra 4, 2,4 y 5,8 m; coincide: sí. Incentros: (6; 4) con r = 4, (3; 3) con r = 3 (lo vi: «3 m, 3 m y 3 m») y (7; 2) con r = 2: los tres caen en la grilla de 0,5.
  - Tres luces: ortocentro H = A + B + C − 2·O: (4,5; 4,5), (0; 0) y (4,5; 7,5). En el obtusángulo con la estatua en (4,5; 7,5) y en el rectángulo con la estatua en (0; 0) la mesa dice «3 luces de 3»; coincide: sí.
- Regla 3: no muestra ninguna respuesta de entrada, pero quien resuelve Antena o Tres luces con el triángulo obtusángulo descubre lo que preguntan las Predice de las ideas 2 y 4 (el circuncentro y el ortocentro quedan fuera): la mesa usa la misma configuración de la idea 2 (obtuso en A, O al otro lado de BC). La consigna y las pistas no lo dicen (el comentario del código lo cuida) y el alumno tiene que encontrarlo solo; como exploración libre me parece aceptable, lo anoto. Las Predice de las ideas 1 (8 cm de 12) y 3 (AF = 3 m) no se tocan.
- Problemas:
  - [baja] Los controles «A lo ancho» y «A lo largo» no llevan unidad (cm en la placa, km en la antena, m en el jardín y la plaza) (`contenido/teoria/geometria/puntos-notables.js:3054`) — corregido: no (la unidad cambia con el caso y el control es uno; no confunde).
  - [baja] La consigna dice «Mueve el objeto» sin decir con qué: se mueve con «A lo ancho» y «A lo largo», no arrastrando — corregido: no (no probé si la figura admite arrastre; propuesta: «Mueve el objeto con los dos controles»).
  - [baja] Un reto solo se marca cuando es el reto activo: llegué a «3 luces de 3» con el reto de la placa a la vista y siguió en «0 de 6» — corregido: no (es comportamiento de `app/teoria.js`, fuera de mi alcance; vale para todas las mesas).
- Lista para aprobar tal cual: sí
- Mejor captura para mostrar el problema (si hay): no hay problema que mostrar; la que mejor defiende el 3D es `/tmp/claude-0/s/505738692566/scratchpad/aud/puntos-notables/x-placa-borde.png` (la placa caída con C en la mesa)
- No miré: el reto 6 (guardar dos casos) en pantalla; Antena y Aspersor en tema oscuro; la placa en los triángulos rectángulo y obtusángulo en equilibrio; el frente de onda de la antena llegando a cada pueblo cuadro a cuadro; la pieza `geo-puntosnotables-3d.js` (no la leí); el zoom; si la figura admite arrastrar el objeto.

## geometria.relaciones-metricas · «Cinco lugares y sus medidas» (id `metricas-3d`, pieza `geo-metricas-3d`)
- Veredicto: las dos — el Cuarto es 3D de verdad (la diagonal del espacio sale de dos Pitágoras en planos distintos) y el Faro y la Bola usan el giro para mostrar que el producto no cambia con la dirección; las Tres pozas (vista de planta) y el Techo (un corte vertical) viven en un plano y en 2D se leerían igual o mejor.
- Casos vistos: Tres pozas, Techo, Cuarto, Faro, Bola de vidrio · capturas abiertas: 19 · tema oscuro: sí (Faro y Techo) · giro: sí (los cinco)
- Recalculado aparte:
  - Tres pozas 6 y 8: 36 + 64 = 100, b = 10 m; la mesa muestra «b² = 36 + 64 = 100: b = 10 m»; coincide: sí. Con 8 y 1: √65 = 8,06; sí.
  - Techo 3 y 4: con B(0; h), A(−3; 0), C(4; 0), el ángulo recto pide −12 + h² = 0, h = 3,46 m; la mesa, «h ≈ 3,46 m»; coincide: sí. Con 2 y 8: h = 4 m; sí. Con 8 y 1: 2,83; sí.
  - Cuarto 2 por 6 por 3: 4 + 36 + 9 = 49, d = 7 m; coincide: sí. Con 1 por 8: √74 = 8,60; la mesa, «≈ 8,6 m»; sí.
  - Faro 2 m y mundo de 6 m: PT² = (r + m)² − r² = 5² − 3² = 16, PT = 4 m; la mesa, «PT² = 2 · 8 = 16: PT = 4 m»; coincide: sí. Con 3 y 4: √21 = 4,58; sí. Con 8 y 1: √72 = 8,49; sí.
  - Bola 3 y 4: la otra varilla marca 3,34 y 3,59 → 11,99; con 1 y 8, 4,08 · 1,96 = 8,0; coincide: sí (el producto se conserva: s² − 2qs − mn = 0 tiene raíces de producto −mn).
- Regla 3: no da los números de las Predice (tope de 8 m puesto a propósito: no salen 4 y 9 ni PA = 4 con AB = 12), pero la lectura escribe la regla en el mismo contexto: «h² = 3 · 4 = 12» en un techo con pendolón (Predice de la idea 1: pendolón con 4 m y 9 m) y «PT² = PA · PB» (Predice de la idea 5). El reto 2 además descarta el distractor del promedio («El promedio, 5, no es la altura»). Adelanta el método, no la respuesta; lo anoto para Gerson.
- Problemas:
  - [media] En la Bola de vidrio la lectura decía «PC · PD = 3 · 4 = 12» con los números de PA y PB, mientras los rótulos marcan PC ≈ 3,34 y PD ≈ 3,59: se leía como si PC fuera 3 y PD, 4 — corregido: sí (`contenido/teoria/geometria/relaciones-metricas.js:2803`: «PC · PD = PA · PB = 3 · 4 = 12»; recapturado en `y-bola-fix.png`).
  - [baja] El texto alternativo del Techo decía «El pendolón parte la viga», y en la unidad AC es el «tirante» (34 veces) y «vigas» son las inclinadas — corregido: sí (`nucleo/metricas3d.js:102`: «parte el tirante»).
  - [media] En la Bola, cuando la varilla que gira pasa cerca de la fija, los cuatro rótulos se juntan y no se sabe cuál nombra a cuál («PC ≈ 3,34» al lado de «PA = 3», «PD ≈ 3,59» encima de «PB = 4»); al girar la vista, PA y PB se ven velados detrás de la bola — corregido: no (pasa en un tramo de la animación; propuesta: llevar los rótulos de PC y PD más afuera o apartarlos cuando el ángulo entre varillas es chico; es de la pieza).
  - [baja] La bola de vidrio mide de 2 a 16 m de diámetro (los tramos van en metros) y la consigna solo avisa del faro; los rótulos de la bola van sin unidad («PA = 3») mientras los demás casos la llevan (`nucleo/metricas3d.js:161`) — corregido: no (propuesta: avisar en la consigna que la bola tampoco está a escala, o poner «m» en esos rótulos).
  - [baja] En las pozas los rótulos «c² = 9», «a² = 16», «b² = 25» son áreas y van sin «m²» (`nucleo/metricas3d.js:67`) — corregido: no (la lectura sí cierra con «b = 5 m»; ponerlo alarga el rótulo).
  - [baja] Faro con el faro mucho más alto que el mundo (8 m y 1 m): PA, PB y PT quedan casi encimados en una sola raya y el mundo es un punto — corregido: no (extremo raro; se lee igual en los rótulos).
  - [baja] En el Faro de frente, cuando el barco pasa por detrás, el rótulo «PT ≈ 4,58 m» se ve velado encima del faro (`03-faro.png`) — corregido: no (dura un tramo del giro).
- Lista para aprobar tal cual: sí (con los dos cambios hechos)
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/relaciones-metricas/04-bola-de-vidrio.png` (lectura vieja y rótulos juntos); después del cambio, `y-bola-fix.png`
- No miré: el reto 5 (guardar techo y bola) en pantalla; el giro con tramos extremos; el tema oscuro de Tres pozas, Cuarto y Bola; la pieza `geo-metricas-3d.js` (no la leí); el nivel del agua de las pozas cuadro a cuadro (vi t = 0,14 y t = 0,6); el zoom.

## geometria.simetria · «Objetos que calzan consigo mismos» (id `objetos-3d`, pieza `geo-objetos-simetria-3d`)
- Veredicto: 3D — los planos, los ejes y el centro de simetría de un cuerpo solo se comprueban en el espacio: desde una vista fija no se ve si la copia sobra por detrás, ni el giro del cubo sobre su punta, ni la inclinación de las aspas que hace fallar el reflejo del ventilador.
- Casos vistos: Mariposa, Flor, Ventilador, Cubo, Cántaro, Silla; y los cinco movimientos · capturas abiertas: 27 · tema oscuro: sí (Cubo y Ventilador) · giro: sí (los seis objetos)
- Recalculado aparte (a mano, con la geometría de cada objeto; la mesa no tiene números sino «calza / sobra»):
  - Silla girada 30°: su único plano es el que tiene normal (cos 30°; 0; −sen 30°), o sea ángulo 30°; la mesa en 30° dice «Calza: es plano de simetría» y en 45°, «Sobra naranja»; coincide: sí.
  - Flor de 6 pétalos: 360° ÷ 6 = 60°; la mesa en eje vertical a 60° dice «Calza con un giro de 60°: 6 veces por vuelta»; plano vertical a 30°, calza; coincide: sí.
  - Ventilador de 3 aspas inclinadas: calza a 120° («3 veces por vuelta») y no calza con el plano a 30° (el reflejo invierte la inclinación); coincide: sí.
  - Cubo: plano vertical a 45° calza (plano diagonal); plano horizontal calza; por el centro calza; giro de 120° sobre la diagonal lleva (−0,85; 0,85; 0,85) a (0,85; −0,85; 0,85), que es otro vértice, y la captura pone P′ justo ahí; «3 veces por vuelta»; coincide: sí.
  - Cántaro con las asas a 60°: plano a 60° (entre las asas) calza, giro de 180° calza («2 veces por vuelta»), por el centro no calza; coincide: sí. Mariposa: plano a 0° calza, a 45° no; sí.
- Regla 3: no adelanta. La Predice de la idea 4 pregunta cuántos planos tiene un cubo (9): esta mesa deja probar los verticales y el horizontal uno por uno (5 de los 9) y no da ningún conteo. La de la idea 2 (romboide: media vuelta sí, voltear no) se parece al reto del ventilador, pero con otro objeto y sin decir la respuesta. Fuera de mi encargo, lo anoto: la mesa vecina `planos-3d` sí da el 9 («9 planos de simetría» con «todos los de simetría» y el «bien» «El cubo gana con 9», `contenido/teoria/geometria/simetria.js:1756` y `:1773`).
- Problemas:
  - [media] El cántaro se veía de entrada con una sola asa (la otra quedaba detrás del cuerpo), y el reto 6 habla de «las dos asas» y de qué pasaría «con una sola asa» — corregido: sí (`nucleo/simetria3d.js:137`: la vista inicial del cántaro pasa de giro 18 a −80; se ven las dos asas y el plano de 45° queda de lado; `y-cantaro-vista.png`). Probé −42 y lo descarté: el plano se veía de canto y parecía partir bien el cántaro.
  - [media] El texto alternativo de los giros decía «alrededor de el eje vertical» — corregido: sí (`nucleo/simetria3d.js:144`: «alrededor del eje…»).
  - [media] Con giro de 0° la lectura dice «Giro de 0°: la copia no se movió» y el texto alternativo decía «La copia calza justo encima: es una simetría» — corregido: sí (`nucleo/simetria3d.js:151`: «La copia no se movió: un giro de 0° no cuenta como simetría.»).
  - [media] El control «Ángulo del plano vertical o del giro» no cambia nada con «Reflejo: plano horizontal» ni con «Por el centro» (`contenido/teoria/geometria/simetria.js:1795`) — corregido: no (la etiqueta ya dice a qué se aplica; propuesta: apagarlo o esconderlo en esos dos movimientos, y eso depende de `app/teoria.js`).
  - [baja] La lectura da el veredicto antes de que la copia llegue: con el avance en 0,02 o 0,26 ya dice «Sobra naranja: no es una simetría» y todavía no se ve naranja (`04-ca-ntaro.png`, `05-silla.png`); la consigna pide mirar «al llegar» (línea 1802) — corregido: no (cambia el sentido de la lectura y quizá pruebas; propuesta: mientras la copia viaja, «La copia va en camino»).
  - [baja] Con «Giro: eje inclinado» en la mariposa, el rótulo «eje» queda velado detrás del cuerpo (`09-movimiento-giro-eje-incl.png`) — corregido: no (pulido de la pieza).
- Lista para aprobar tal cual: sí (con los tres cambios hechos)
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/simetria/04-ca-ntaro.png` (antes: una sola asa y veredicto sin naranja a la vista); después, `y-cantaro-vista.png`
- No miré: los retos 3 y 6 (guardar casos) en pantalla; cada objeto con cada movimiento (vi 17 de las 30 combinaciones); el giro de la vista después de cambiar la vista inicial del cántaro; el tema oscuro de los otros cuatro objetos; la pieza `geo-objetos-simetria-3d.js` (solo cómo usa `vista`); la mesa `planos-3d` en el navegador (no era de mi encargo); el zoom.

## Cambios y pruebas

- `contenido/teoria/geometria/proporcionalidad-y-semejanza.js`: «pantalla» → «papel» en el «bien» del reto 4.
- `contenido/teoria/geometria/relaciones-metricas.js`: lectura de la Bola de vidrio.
- `nucleo/metricas3d.js`: «viga» → «tirante» en el texto alternativo del Techo.
- `nucleo/simetria3d.js`: vista inicial del cántaro, «alrededor del» y texto alternativo del giro de 0°.
- `geometria.puntos-notables`: sin cambios.
- Pruebas: `node --test` de `nucleo/{semejanza3d,puntosnotables3d,metricas3d,simetria3d}.test.js` y `nucleo/kit/piezas/geo-{semejanza,puntosnotables,metricas,objetos-simetria}-3d.test.js`: 42 de 42. `contenido/teoria/geometria/{simetria,proporcionalidad-y-semejanza,relaciones-metricas}.test.js`: 52 de 52. No corrí `puntos-notables.test.js` (no toqué esa unidad), `npm test` ni `teoria.test.js`.
- Para quien coordina: no cambié `VERSION` de `app/sw.js` (cambiaron dos motores de `nucleo/`).
