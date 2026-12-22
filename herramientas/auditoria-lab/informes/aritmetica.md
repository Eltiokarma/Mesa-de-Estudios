# Auditoría de las mesas 3D de la Mesa 7 · Aritmética (22 dic 2026)

Ocho unidades, una mesa 3D cada una. Cada mesa se miró en el navegador con `capturar.js --oscuro --todo` y, donde hizo
falta, con un script propio de Playwright (`/tmp/claude-0/s/505738692566/scratchpad/aud/paso.js`: clics reales en los
botones, en − y + y en Pausa) para ver el final de la animación, los valores extremos y los retos. Las capturas están en
`/tmp/claude-0/s/505738692566/scratchpad/aud/<unidad>/` (las `NN-*.png` son de `capturar.js`; las `x-*.png`, `d*.png` y
`e*.png`, del script; las carpetas `v2/` son de después de los arreglos). Los números se recalcularon a mano, sin el motor.

Resumen: 1 mesa `3D` (Numeración), 2 `2D` (Estadística y Mezclas) y 5 `las dos`. Ningún error de ciencia en los números. Lo más repetido: **retos que se
cumplían solos con los valores de partida** (3 mesas, corregido), plurales con 1 (3 mesas, corregido) y un problema de
glosario que no es de las mesas pero se ve en una: la palabra «base» suelta abre la definición de «base del porcentaje»
en nueve unidades de Aritmética (corregido solo en Numeración; la raíz está en `porcentajes.js`).

Pendiente para quien coordina: `npm run catalogo` (el arreglo del glosario de Numeración solo se ve después de
regenerar `app/datos/glosario/aritmetica.json`), `contenido/teoria/teoria.test.js` y subir `VERSION` en `app/sw.js` si
corresponde (cambiaron cinco motores de `nucleo/`).

## aritmetica.analisis-combinatorio · «Contar sin listar» (id `contar-sin-listar`, pieza `ari-conteo-3d`)
- Veredicto: las dos — el ropero sí usa el volumen (polos × pantalones × pares son tres ejes y cada atuendo ocupa un lugar); el candado, la cola, la mesa redonda y el equipo son escenas de contexto: desde una vista fija no se pierde nada, y la ronda se lee mejor desde arriba.
- Casos vistos: ropero, candado, cola, mesa redonda, equipo · capturas abiertas: 14 · tema oscuro: sí (ropero y mesa redonda) · giro: sí (los cinco)
- Recalculado aparte: ropero 5 · 3 · 2 = 30, la mesa dice 30, coincide sí · candado 5³ = 125, dice 125, sí · cola 5 · 4 · 3 = 60 y el 6.º orden de la lista es A-C-E, dice 60 y A-C-E, sí · ronda 5! ÷ 5 = 24 y el resultado 8 es la ronda 2 girada 2 asientos, dice lo mismo, sí · equipo C(5, 3) = 60 ÷ 6 = 10 y el resultado 10 cae en el segundo equipo (A, B, D), sí · después del arreglo: 4 · 2 · 2 = 16, 4² = 16, 4 · 3 = 12, 24 ÷ 4 = 6 y 12 ÷ 2 = 6, coincide sí
- Regla 3: adelantaba la Predice de la idea 3 («5 personas en una mesa redonda» → 24) porque la mesa abría con n = 5 y «Mesa redonda» mostraba «120 ÷ 5 = 24 rondas» con un toque; con n = 5 y r = 2 la cola da 5 · 4 = 20, la respuesta de la Predice de la idea 5. Mitigado (ver abajo), no eliminado: n = 5 sigue al alcance del control.
- Problemas:
  - [media] Con los valores de partida (n = 5, r = 3), un toque en «Mesa redonda» dejaba ver la respuesta de la Predice 3, `contenido/teoria/aritmetica/analisis-combinatorio.js:709` — corregido: sí (la mesa abre con n = 4 y r = 2; ningún reto se cumple de entrada ni al cambiar solo de lugar, y la prueba de la unidad lo comprueba). Queda a criterio: cambiar los números de las Predice 3 y 5 (por ejemplo 6 personas) para que la mesa no pueda reproducirlas.
  - [media] El reto 5 («justo 10 equipos») se cumplía solo al entrar a «Equipo» con los valores de partida (C(5, 3) = 10), y su «bien» hablaba de «elegir 2 de 5» aunque en pantalla hubiera 3 elegidos — corregido: sí (con n = 4 de partida ya no se cumple solo; «bien» ahora dice «Con 5 personas, elegir 2 o elegir 3 da los mismos 10 equipos.»).
  - [baja] En candado y cola la lectura no lleva color por variable («5 · 5 · 5 = 125» va en negro; en el ropero n es naranja y r turquesa) — corregido: no (en la cola los factores 5 · 4 · 3 no son n ni r; propuesta: colorear solo el candado).
  - [baja] El control r no hace nada en la mesa redonda — corregido: no (la consigna ya lo avisa: «r no cuenta»).
  - [baja] «Resultado» llega a 36: en el candado de 216 claves o la ronda de 120 solo se recorren los primeros — corregido: no (no confunde: la lectura da el total).
- Lista para aprobar tal cual: sí (con la salvedad de la Regla 3: decidir si se cambian las Predice 3 y 5)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/analisis-combinatorio/03-mesa-redonda.png (antes: «120 ÷ 5 = 24 rondas») y /tmp/claude-0/s/505738692566/scratchpad/aud/analisis-combinatorio/v2/00-ropero.png (después)
- No miré: n = 3 y n = 6 en pantalla; r = 1; el reto 4 (guardar una cola y un equipo) con clics; las capturas giradas y oscuras después del cambio de valores de partida; el botón de lupa.

## aritmetica.estadistica · «Cinco datos, cinco lugares» (id `lugares-3d`, pieza `arit-estadistica-3d`)
- Veredicto: 2D — las cinco escenas comparan alturas o posiciones contra una misma línea (nivel del agua, marcas de la tabla, fila de plantas, filas por talla, notas en una recta); en perspectiva, con los vasos en ronda, el de 2 cm queda tapado por el de 9 cm y los niveles se comparan peor que de perfil.
- Casos vistos: vasos unidos, balancín, plantas, zapatos, dos salones · capturas abiertas: 13 · tema oscuro: sí (vasos y dos salones) · giro: sí (los cinco)
- Recalculado aparte: vasos 4 + 9 + 2 + 6 + 4 = 25 y a mitad de camino 5,9 + 4,1 + 4,1 + 2,2 + 8,7 = 25,0 (el agua se conserva), dice 25, coincide sí · balancín con apoyo en 4: giro neto 25 − 5 · 4 = +5, baja el lado derecho, dice «baja el lado derecho», sí · plantas: ordenadas 2, 4, 4, 6, 9, mediana 4 y media 5, dice Me = 4 cm y x̄ = 5 cm, sí · zapatos: tallas 34, 39, 32, 36, 34, moda 34, sí · salones: σ de 9, 10, 10, 10, 11 = √(2/5) = 0,632 y de 4, 10, 10, 10, 16 = √(72/5) = 3,795, dice 0,63 y 3,79, sí · después del arreglo (dato 8): 27 ÷ 5 = 5,4 y σ de 2, 10, 10, 10, 18 = √(128/5) = 5,06, dice 5,4 y 5,06, sí
- Regla 3: no adelanta el caso (la Predice de la idea 3 cambia 9 por 90 en 2, 4, 9; la de la idea 6 pide la varianza de 2, 4, 9). Roza la idea 3: el reto 3 hace ver que la mediana sigue en 4 cuando cambia un dato; es otro caso, con cinco datos.
- Problemas:
  - [media] El reto 1 («que el agua se empareje justo en 5 cm») se cumplía solo: con el dato de partida 6 la media ya era 5 y bastaba esperar a que la escena avanzara, `contenido/teoria/aritmetica/estadistica.js:882` — corregido: sí (el dato de partida ahora es 8: media 5,4; comprobé que ningún reto se cumple con los valores de partida en t = 0, 0,5 y 1).
  - [media] Reto 2 del balancín: la tabla queda horizontal solo en un paso de «Avance» (0,02; menos de una décima de segundo con la escena corriendo), y la pista mandaba a «llevar el apoyo a ese número» sin decir que el apoyo se mueve con «Avance» — corregido: sí, en parte (pista nueva: «Calcula la media y llévale el apoyo: cada 0,1 de «Avance» es una marca.»). Sigue pendiente de diseño: un control propio para el apoyo sería más claro.
  - [media] En los vasos, de frente, el rótulo «2 cm» queda encima del vaso de 9 cm (el de 2 cm está detrás): hay que girar para saber cuál es cuál — corregido: no (es de la disposición en ronda; ver el veredicto).
  - [baja] Los cinco datos llevan el mismo naranja: no se distingue «Tu dato» de los cuatro fijos — corregido: no (propuesta: marcar el dato del alumno con un borde o con «tú»).
  - [baja] Al girar la zapatería, los rótulos de talla se enciman con las cajas y con «f = 1» — corregido: no (pulido).
- Lista para aprobar tal cual: no (funciona y los números están bien, pero la idea vive en un plano: lo que falta es decidir si se rehace en 2D)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/estadistica/00-vasos-unidos.png (el «2 cm» sobre el vaso de 9 cm) y /tmp/claude-0/s/505738692566/scratchpad/aud/estadistica/03-zapatos-giro.png
- No miré: los datos extremos 1 y 10 en pantalla (solo los calculé); el momento en que la tabla queda horizontal en pantalla (lo comprobé con la función del reto: se logra con Avance 0,54 y no con 0,56); las capturas giradas después del cambio; los retos 3 y 4 con clics.

## aritmetica.numeracion · «La misma cantidad, otra base» (id `lugares-3d`, pieza `ari-numeracion-3d`)
- Veredicto: 3D — unidad, fila, capa y caja son b, b² y b³ puestos en tres ejes (la caja de 125 bombones, la capa de 100 cajas); en una vista fija las filas del fondo se tapan y un cubo se confunde con una capa. Los focos y el reloj son planos, pero comparten la mesa.
- Casos vistos: almacén (10), huevos (12), bombones (5), focos (2), reloj (60) · capturas abiertas: 20 · tema oscuro: sí (focos y huevos) · giro: sí (los cinco)
- Recalculado aparte: 157 = 1 · 144 + 1 · 12 + 1 = 111₍₁₂₎, la mesa dice 111₍₁₂₎, coincide sí · 157 = 125 + 25 + 5 + 2 = 1112₍₅₎, sí · 157 = 128 + 16 + 8 + 4 + 1 = 10011101₍₂₎, sí · 157 s = 2 min 37 s, sí · pasos intermedios: 13 docenas y 1 huevo (13 · 12 + 1 = 157), 6 capas, 1 fila y 2 bombones (150 + 5 + 2), 31 filas y 2 (155 + 2), sí · retos: 1111₍₅₎ = 156, 100₍₁₂₎ = 144, 64 = 1000000₍₂₎, 180 s = 3 min, sí
- Regla 3: no adelanta de entrada (N = 157). Con «Bombones» y N = 24 → 25 se puede reproducir la Predice de la idea 1 (44₍₅₎ + 1 = 100₍₅₎), pero hay que buscarlo; la Predice de la idea 3 es en base 3, que la mesa no tiene.
- Problemas:
  - [media] La palabra «base» de la consigna y del control «Lugar y base» se puede tocar y abre la definición de **«base del porcentaje»** («Se explica en Tanto por ciento…»), no la de numeración. No es de la mesa: `contenido/teoria/aritmetica/porcentajes.js:2323` declara la forma suelta «base», y el glosario del curso la marca en nueve unidades (también en numeros-racionales y potenciacion-y-radicacion, donde «base» es otra cosa) — corregido: sí, solo en Numeración (`glosarioSin: ['muestra', 'base del porcentaje']`, como ya se hacía con «muestra»; se ve después de `npm run catalogo`). Propuesta de raíz: quitar «base» de las formas de `porcentajes.js` (no es mi unidad).
  - [baja] En los focos, el rótulo «128» toca el borde izquierdo de la figura a 360 px, y al girar los rótulos de cifras y valores se enciman — corregido: no (posición en la pieza; pulido).
  - [baja] Con la figura girada 130°, los rótulos del almacén y de los bombones quedan detrás de las piezas y se ven tenues — corregido: no (se leen con «Vista inicial»).
  - [baja] La lectura muestra el numeral final aunque las piezas sigan sueltas — corregido: no (el texto alternativo sí dice «todavía sin agrupar»; no confunde).
- Lista para aprobar tal cual: sí (después de `npm run catalogo`)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/numeracion/00-base.png (la ficha de «base del porcentaje» sobre la mesa de numeración)
- No miré: N = 1 y N = 240 en pantalla; el reto 1 y el reto 2 con «Guardar este caso»; el reloj con N < 60; el efecto del arreglo del glosario en pantalla (lo comprobé con `Glosario.indice` en Node: «base del porcentaje» deja de aparecer en Numeración).

## aritmetica.magnitudes-proporcionales · «Cuatro parejas que cambian juntas» (id `parejas-3d`, pieza `ari-proporcion-3d`)
- Veredicto: las dos — el muro (obreros × horas × días = 96 cubos: el bloque cambia de forma y conserva el volumen) y la linterna (los mismos 36 rayos sobre n × n cuadros) necesitan profundidad; el tanque es un nivel que sube y los engranajes giran en un plano: de perfil se ven igual o mejor.
- Casos vistos: tanque y caños, engranajes, obreros y muro, linterna · capturas abiertas: 15 · tema oscuro: sí (muro y linterna) · giro: sí (los cuatro)
- Recalculado aparte: tanque 600 ÷ (2 · 10) = 30 min y con 6 caños 10 min, la mesa dice 30 y 10, coincide sí · engranajes 24 · 2 = 48 dientes; 48 ÷ 16 = 3 vueltas y 48 ÷ 8 = 6, sí · muro 96 ÷ (2 · 8) = 6 días y 96 ÷ (6 · 4) = 4, sí · linterna 36 ÷ 2² = 9, 36 ÷ 3² = 4 y 36 ÷ 6² = 1, sí · además repasé a mano las 36 combinaciones de n y horas que imprime la lectura
- Regla 3: no adelanta (la Predice 2 duplica caudal y tanque, y la mesa tiene el tanque fijo; el queso de la idea 3 no está; la obra es de 96 horas-obrero y no la de la Predice 4).
- Problemas:
  - [media] El reto 3 («que la rueda dorada dé justo 3 vueltas») se cumplía al entrar a «Engranajes»: con n = 2, el valor de partida, la rueda ya tiene 16 dientes y da 3 vueltas, `contenido/teoria/aritmetica/magnitudes-proporcionales.js:2463` — corregido: sí (ahora pide 6 vueltas, que sale con n = 1: 8 dientes; «bien» y pista ajustados).
  - [media] Plural con 1 en la lectura: «6² × 1 rayos = 36» y «48 dientes × 1 vueltas = 48» — corregido: sí («1 rayo», «1 vuelta»).
  - [media] En el muro, los rótulos «8 horas», «6 días» y «2 obreros» van apilados encima del bloque y no pegados a la arista que mide cada uno: no se sabe qué lado es cuál, y es justo lo que la escena quiere mostrar — corregido: no (es posición en la pieza `ari-proporcion-3d`; propuesta: un rótulo por arista, como en la caja de MCD).
  - [baja] El rótulo del tanque decía «minuto 9» con 173 L (20 L/min × 9 = 180): redondeaba el minuto al entero — corregido: sí (`nucleo/proporcion3d.js`: ahora «8,7 min»; con la escena en pausa el número es exacto).
  - [baja] El control «n» no dice qué es en cada escena y «Horas al día» no hace nada fuera del muro — corregido: no (la consigna lo avisa: «Las horas solo cuentan en el muro»).
  - [baja] El muro y sus obreros son chicos dentro del encuadre a 360 px — corregido: no (hay lupa).
- Lista para aprobar tal cual: sí (el rótulo del muro queda como mejora)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/magnitudes-proporcionales/v2/x-muro-n6h4.png (tres rótulos apilados) y /tmp/claude-0/s/505738692566/scratchpad/aud/magnitudes-proporcionales/v2/x-linterna-n6.png (antes: «1 rayos»)
- No miré: el reto 2 (guardar dos tanques) con clics; las capturas giradas y oscuras después de los arreglos; el muro con días no enteros en pantalla (5,33 y 2,67: solo el texto); el botón de lupa.

## aritmetica.mcd-y-mcm · «¿MCD o MCM? Cinco escenas» (id `caja-que-se-llena`, pieza `arit-mcdmcm-3d`)
- Veredicto: las dos — la caja, la poza y el cubo de ladrillos piden una medida que cierre en tres lados a la vez, y hay que girar para ver si el fondo y el alto cierran; las bandejas y los faros (una línea de tiempo) viven en un plano.
- Casos vistos: caja, poza, bandejas, ladrillos, faros · capturas abiertas: 21 · tema oscuro: sí (caja y faros) · giro: sí (los cinco)
- Recalculado aparte: caja con cubos de 5: caben 2 · 1 · 1 = 2 y sobran 12 − 10, 8 − 5 y 6 − 5 = 2, 3 y 1 cm, la mesa dice 2, 3 y 1, coincide sí · caja con cubos de 2 (MCD de 12, 8 y 6): 6 · 4 · 3 = 72, sí · poza con losetas de 2 dm: piso 6 · 4 = 24, paredes 2 · (6 · 3) + 2 · (4 · 3) = 60, total 84, sí; con losetas de 5: 2 en el piso, 4 y 2 en las paredes = 8, sí · bandejas: 2 con 6, 4 y 3 en cada una; con 5 sobran 2, 3 y 1, sí · ladrillos: MCM = 24, 24/12 · 24/8 · 24/6 = 2 · 3 · 4 = 24 ladrillos; con 48, 4 · 6 · 8 = 192, sí · faros: coinciden a los 24 s, sí
- Regla 3: no adelanta (la Predice 1 usa rollos de 24 y 36 m y la 2, múltiplos de 12 y 18; los números de la mesa llegan a 12).
- Problemas:
  - [media] En el cubo de ladrillos los rótulos decían «2 de 12», «3 de 8» y «4 de 6», sin unidad y fáciles de leer como «2 de cada 12», `nucleo/mcdmcm3d.js:115` — corregido: sí (ahora «2 × 12 cm», «3 × 8 cm» y «4 × 6 cm»; recapturado).
  - [media] La mesa «Ladrillos que arman un cubo» (`ladrillos-cubo`) sigue en el laboratorio y repite la escena «Ladrillos» de esta mesa — corregido: no (es la pregunta abierta; ver al final).
  - [baja] La tira de los faros no tiene números: solo la bandera dice en qué segundo está — corregido: no (propuesta: marcar 0, 12, 24… en la tira).
  - [baja] Escala: ladrillos de 12 × 8 × 6 cm y un «cubo de 5 cm» sobre una tarima de obra, sin aviso — corregido: no (no afecta la cuenta).
  - [baja] «Tiempo» fuera de los faros solo dice cuánto va armado — corregido: no (se ve al cambiar de escena; no estorba).
- Lista para aprobar tal cual: sí (falta decidir qué pasa con `ladrillos-cubo`)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/mcd-y-mcm/x-ladrillos-m24.png (antes: «2 de 12») y /tmp/claude-0/s/505738692566/scratchpad/aud/mcd-y-mcm/v2/x-ladrillos-m24.png (después); para la repetición, /tmp/claude-0/s/505738692566/scratchpad/aud/mcd-y-mcm/viejo/00-inicio.png
- No miré: A, B y C distintos de 12, 8 y 6 en pantalla; los retos 2 a 6 con clics; las mesas «Rollos de cualquier largo», «Tres combis» y «Euclides» (de «Tres combis» solo leí la consigna y los retos en el código); medidas mayores de 48 en los ladrillos (el tope de 1200 ladrillos dibujados).

## aritmetica.mezclas-y-aleaciones · «La media en equilibrio» (id `balanza-3d`, pieza `arit-mezclas-3d`)
- Veredicto: 2D — es una palanca: valores sobre una regla, cantidades en las puntas y un apoyo que camina; todo pasa en un plano. Al girar no aparece nada nuevo y el molino, la licuadora o el horno tapan el apoyo y los rótulos.
- Casos vistos: café, refresco, pintura, oro · capturas abiertas: 12 · tema oscuro: sí (refresco y oro) · giro: sí (los cuatro)
- Recalculado aparte: café 3 kg de S/ 24 y 6 kg de S/ 36: (72 + 216) ÷ 9 = 32, la mesa dice S/ 32, coincide sí · oro 3 g de 12 quilates y 6 g de 24: 180 ÷ 9 = 20 quilates, ley 20/24 = 0,833, sí; con 5 g y 5 g, 18 quilates y ley 0,75, sí · pintura 9 L al 0 % y 1 L al 60 %: 6 %, sí · refresco 1 L de agua y 9 L de zumo: 90 %, sí · retos: S/ 33 pide C₂ = 3 C₁, 20 % de azul pide C₁ = 2 C₂ y 15 quilates pide C₁ = 3 C₂; los tres salen con cantidades de 1 a 9, sí
- Regla 3: no adelanta (las Predice usan S/ 30 y 42, almíbar que hierve, quinua de S/ 9 y 15 y un anillo de 18 quilates; la mesa usa otros valores y no muestra la media hasta que la regla queda a nivel: antes el apoyo dice «?»).
- Problemas:
  - [baja] El texto alternativo decía «Una regla en equilibrio» también cuando seguía cayendo, y «oro de 12 quilates (12 quilates)» — corregido: sí (`nucleo/mezclas3d.js` y el texto de respaldo de la pieza: «Una regla sobre un apoyo» y «aleación de oro (12 quilates)»).
  - [baja] Girada 130°, los objetos del fondo tapan el apoyo y el rótulo de un platillo queda tenue — corregido: no (es del veredicto: la escena se lee de frente).
  - [baja] La pintura («azul al 60 %» con blanca al 0 %) repite la forma del refresco (0 % con 100 %): no hay un caso con dos concentraciones intermedias — corregido: no (va con la pregunta abierta).
- Lista para aprobar tal cual: sí como contenido (números, texto y retos bien); no como 3D: la idea es plana y conviene decidir si se rehace en 2D
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/mezclas-y-aleaciones/01-refresco-giro.png (girada: el «100 %» tapado y nada nuevo que ver) frente a /tmp/claude-0/s/505738692566/scratchpad/aud/mezclas-y-aleaciones/v2/e3.png (de frente, a nivel)
- No miré: los retos 2 y 3 con clics (el 3 pide guardar dos casos); cantidades iguales en pantalla, salvo el oro con 5 g y 5 g; las capturas giradas y oscuras después del cambio del texto alternativo.

## aritmetica.numeros-racionales · «Una parte de otra parte» (id `parte-de-parte-3d`, pieza `ari-fracciones-3d`)
- Veredicto: las dos — solo el queso usa el volumen (cuñas por capas: el segundo corte va en el alto); la torta es una cuadrícula que se entiende desde arriba, el tanque es un nivel y la pelota, un perfil de alturas.
- Casos vistos: torta, queso, tanque, pelota; además torta con 1/2 de 1/2 y con 3/4 de 3/5 · capturas abiertas: 12 · tema oscuro: sí (queso y pelota) · giro: sí (los cuatro)
- Recalculado aparte: 1/2 de 3/4 = 3/8 y en la torta 4 columnas × 2 filas = 8 trozos, 3 tomados, la mesa dice 3/8 y «3 de 8 trozos», coincide sí · tanque: pasa 3/8 y queda 3/4 − 3/8 = 3/8, sí · 3/4 de 3/5 = 9/20, 9 de 20 trozos (conté 9 levantados en la captura), sí · 2/3 de 3/5 = 6/15 = 2/5, sí · retos: 2/3 · 3/4 = 1/2 con 6 de 12 trozos; queda 1/4 con 3/4 y 2/3 o con 1/2 y 1/2; 3/5 · 1/2 = 3/10; 1/2 · 2/5 = 1/5 < 1/4, sí
- Regla 3: no adelanta (la Predice de la idea 3 usa 1/2 y 1/3; el 1/3 no está entre las opciones, y lo dice el comentario del código).
- Problemas:
  - [baja] Texto alternativo: «1/2 de 1/2 son 1 trozos», `nucleo/fracciones3d.js:80` — corregido: sí («1 trozo», en torta y queso).
  - [baja] Pelota: el primer rebote sube a 3/4 y el segundo a 1/2 de esa altura; una pelota real rebota siempre la misma fracción, y el examen lo pregunta así — corregido: no (propuesta: avisarlo en la consigna, o que en la pelota las dos fracciones sean la misma).
  - [baja] El control de la animación se llama «Pasos» y muestra un número de 0 a 1 — corregido: no (en las otras mesas se llama «Avance»; no quise renombrar un control).
- Lista para aprobar tal cual: sí
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/numeros-racionales/03-pelota.png (dos rebotes con fracciones distintas)
- No miré: seis de las ocho capturas de las otras opciones (`05` a `09` y `11`: solo leí su texto en `texto.txt`); queso, tanque y pelota con fracciones distintas de 3/4 y 1/2; el reto 2 con «Guardar este caso»; las otras tres mesas del laboratorio.

## aritmetica.potenciacion-y-radicacion · «Cuatro construcciones con N piezas» (id `obras-3d`, pieza `ari-cuadrados-cubos-3d`)
- Veredicto: las dos — el cubo de cajas y el queso en capas son k³ y no existen sin profundidad (las capas se separan en el alto); el patio es un cuadrado que se lee desde arriba, y las gradas usan la altura solo para distinguir los marcos en L.
- Casos vistos: patio, gradas en L, cubo de cajas, queso en capas, con N = 30 y N = 80 · capturas abiertas: 17 · tema oscuro: sí (cubo de cajas y queso) · giro: sí (los cuatro)
- Recalculado aparte: 30 = 5² + 5 y faltan 36 − 30 = 6, la mesa dice 5² + 5 y faltan 6, coincide sí · 30 = 3³ + 3 y faltan 64 − 30 = 34, sí · 80 = 8² + 16 y falta 1 (la pila de 16 llega a una marca de la punta del poste de 17), sí · 80 = 4³ + 16 y faltan 125 − 80 = 45, sí · retos: 49 y 64 son los cuadrados entre 41 y 80; 1 + 3 + 5 + 7 + 9 + 11 = 36; 64 = 8² = 4³, sí
- Regla 3: no muestra los casos de las Predice (N llega a 80: ni la bandeja de 9 × 9 ni el cubo de 8 × 8 × 8). Sí enunciaba la regla que pregunta la Predice de la idea 3 («¿cuántos pueden sobrar como máximo?»): el «bien» del reto 2 decía «pueden sobrar hasta 2k». Corregido (abajo). El poste de 2k + 1 marcas sigue dejando ver el patrón para k ≤ 8; es parte del diseño.
- Problemas:
  - [media] El «bien» del reto 2 daba la regla de la Predice 3 («El patio siguiente pide 2k + 1 losetas: pueden sobrar hasta 2k»), `contenido/teoria/aritmetica/potenciacion-y-radicacion.js:2407` — corregido: sí («Con una loseta más, la pila llega a la punta y sale el patio siguiente.»).
  - [baja] Plural con 1: la lectura decía «faltan 1» (N = 80, 63, 48…) y el texto alternativo «Sobran 1 y faltan 1» — corregido: sí («falta 1», «Sobra 1»; la prueba de la pieza fijaba «Sobran 1» y la actualicé).
  - [baja] En las gradas cada «pieza» es una columna de distinta altura: N cuenta columnas, no bloques iguales — corregido: no (la consigna habla de «piezas»; propuesta: decir «columnas» en el texto alternativo o dibujar los bloques apilados).
  - [baja] En el cubo de cajas, de frente, el rótulo «r = 3» cae sobre las cajas carmín y se ve tenue — corregido: no (se lee; pulido).
  - [baja] La palabra «base» suelta, si aparece en la teoría de esta unidad, abre «base del porcentaje» (ver Numeración) — corregido: no (no está en esta mesa; se arregla de raíz en `porcentajes.js`).
- Lista para aprobar tal cual: sí
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/potenciacion-y-radicacion/v2/x-patio-80.png (después: «falta 1»)
- No miré: N = 4 (el mínimo) en pantalla; los cuadrados y cubos exactos (36, 49, 64, 27) en pantalla, solo en las cuentas; el reto 5 con «Guardar este caso»; las otras mesas del laboratorio («El cubo de cubitos», que también es 3D y se parece al cubo de cajas).

## Preguntas abiertas

### mcd-y-mcm: la mesa anterior de ladrillos quedó repetida

**Qué encontré.** El laboratorio tiene hoy cinco mesas, las mismas cinco que en `main`: «¿MCD o MCM? Cinco escenas» (`caja-que-se-llena`), «Ladrillos que arman un cubo» (`ladrillos-cubo`), «Rollos de cualquier largo», «Tres combis en el paradero» y «Euclides». La Mesa 7 no agregó una mesa: hizo crecer la primera (antes era solo la caja) y le puso, entre sus cinco escenas, una de ladrillos. Esa escena hace lo mismo que `ladrillos-cubo` (un ladrillo de a × b × c y el lado del cubo que cierra, que es el MCM) y lo hace mejor: ladrillos dibujados sobre una tarima, rótulos con unidad, la lectura «2 × 3 × 4 = 24 ladrillos (MCM)» y la comparación directa con la caja usando los mismos tres números (reto 6). La mesa vieja es el cubo abstracto de cubitos, con rótulos «×2, ×3, ×5» y sin unidad. Lo único que la vieja tiene y la nueva no son sus cinco retos; tres de ellos se pueden hacer en la escena nueva tal cual («el cubo más chico con ladrillos de 2 × 3 × 4», «un cubo justo que no sea el más chico», «un ladrillo cuyo cubo más chico mida 60 cm»). Hay una segunda repetición, más suave: los faros de la mesa nueva y «Tres combis en el paradero» enseñan lo mismo (el MCM como primera coincidencia en el tiempo), pero con formas distintas: los faros en una escena con tira de tiempo, las combis en una recta con salidas que se arrastran.

**Recomendación.** Sacar `ladrillos-cubo` del laboratorio y pasar uno o dos de sus retos a la mesa nueva; dejar «Tres combis». Motivos: (1) dos mesas seguidas con el mismo control y la misma respuesta hacen que el alumno crea que hay algo distinto que entender; (2) la escena nueva es más clara que la vieja; (3) «Tres combis» es justamente el 2D arrastrable que Gerson pide para lo que vive en una recta, y la mesa 3D no lo reemplaza. Cuidado al hacerlo: el lector guarda los logros por posición del reto (lo dice el comentario de la mesa en `mcd-y-mcm.js`; no revisé cómo los guarda `app/teoria.js`), así que quitar la mesa puede dejar sin lugar los logros que algún alumno tenga en `ladrillos-cubo`, y los retos nuevos tienen que ir al final de la lista de la mesa nueva (la sesión anterior ya cuidó eso con el reto 6). Si Gerson prefiere no tocar logros guardados, la alternativa barata es dejarla y moverla al final del laboratorio.

### mezclas-y-aleaciones: la mesa no usa alcohol

**Qué encontré.** La regla es de la etapa 16 («sin bebidas ni grados alcohólicos») y la prueba de la unidad la vigila en todo lo que ve el alumno. La mesa tiene café (precios), refresco (agua y zumo: 0 % y 100 %), pintura (blanca y azul: 0 % y 60 %) y oro (quilates). **Se entiende igual:** la balanza no depende del ingrediente, y el café y el oro son casos que cualquier postulante reconoce (precio medio y aleación son dos de las tres familias del examen). Lo que falta es la tercera familia tal como la escribe el examen: dos mezclas de concentraciones intermedias, dadas «en grados» («se mezclan 20 L de 40° con 30 L de 70°»). La teoría de la unidad ya tiende ese puente sin nombrar el alcohol (ejemplo «Concentración en grados»: «una mezcla de 35° tiene 35 % de líquido puro»), pero la mesa no: sus dos casos de concentración tienen un ingrediente al 0 %, así que nunca se ve el caso que más cae, y la pintura repite la forma del refresco.

**Recomendación.** Mantener la regla y cambiar un caso, no agregar alcohol: que «Pintura» pase a ser una mezcla de dos concentraciones intermedias escrita en grados, con el mismo lenguaje del ejemplo de la teoría (por ejemplo «líquido de 40°» y «líquido de 70°», o un producto que no sea bebida, como vinagre o almíbar al 20 % y al 60 %). Así la mesa cubre las tres formas del examen (precio, grados y quilates) sin romper la regla. Lo que Gerson tendría que decidir: si «grados» puede aparecer en la mesa sin decir de qué (yo diría que sí, porque la teoría ya lo hace) y si el alcohol de farmacia, que no es bebida, entra o no en la regla (el ítem ari-22 del banco todavía dice «alcohol de 60° de farmacia», según `docs/etapa16/decisiones.md`). No lo cambié: es un caso nuevo de la escena, con sus objetos, y eso es rediseño.
