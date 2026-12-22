# Auditoría de las mesas 3D · trigonometría (22 dic 2026)

Capturas en `/tmp/claude-0/s/505738692566/scratchpad/aud/<unidad>/` (360 × 780). Las `xN-*.png` son interacciones extra hechas con `aud/extra.js` (clics reales en los controles). Las cuentas «aparte» se hicieron a mano o con la calculadora, sin el motor.

## trigonometria.angulo-trigonometrico · «El giro que sube en espiral» (id `giro-3d`, pieza `trig-giro-3d`)
- Veredicto: 3D — por el eje, 30° y 390° terminan igual; solo de costado la cinta en espiral deja contar las vueltas, y eso es justo la idea (el giro no es la dirección final). Con una vista fija se pierde una de las dos mitades. El reloj, solo, viviría bien en 2D.
- Casos vistos: Escalera, Tornillo, Danzante, Caño, Reloj; Mirar: Por el eje, De costado · capturas abiertas: 14 · tema oscuro: sí (Escalera, Reloj) · giro: sí (los cinco)
- Recalculado aparte:
  - Escalera, θ = 390°: 2,16 m × 390/360 = 2,34 m; la mesa dice «sube 2,34 m»; coincide: sí. A media animación, 241° → 1,446 m; el rótulo dice «1,45 m»; sí.
  - Tornillo, 390°: 4 mm × 390/360 = 4,333 mm; «sale unos 4,33 mm»; sí. A 339°: 3,77 mm; rótulo «3,8 mm»; sí.
  - Caño, 390°: 2 + 390/360 = 3,083 vueltas; «abierto unas 3,08 vueltas»; sí.
  - Reloj, 390° antihorario desde las 10:00: el minutero retrocede 390/6 = 65 min → 8:55; «marca las 8:55»; sí. En la captura final el minutero está en el 11 y el horario casi en el 9.
  - 390° = 390π/180 = 13π/6 rad; sí.
  - Retos: 3,24 m = 1,5 vueltas = 540°; −6 mm = −1,5 vueltas = −540°; 5π/2 = 450°; cerrar el caño = −720°; 11:05 = 65 min adelante = −390°. Todos alcanzables con el paso de 30° y el rango ±720°.
- Regla 3: no adelanta la Predice de la idea 1 (timón, 150° − 240° = −90°: otro objeto y dos giros seguidos). Roza la de la idea 4 (¿cuántos radios caben en la vuelta? 2π): con θ = 360° la lectura dice «360° = 2π rad» y la pista del reto 4 dice «Una vuelta mide 2π = 4π/2 radianes». No lo dice como «pitas», pero el dato está a la vista.
- Problemas:
  - [media] En la escalera, al empezar el giro (hasta unos 100°) el rótulo de la altura («0,49 m») queda debajo del rótulo «θ = 81°» y no se lee (`00-escalera.png`, `00-escalera-oscuro.png`, `07-mirar-de-costado.png`). Sale de `nucleo/kit/piezas/trig-giro-3d.js:239-241` (las dos etiquetas se anclan casi al mismo punto mientras la cinta está baja) — corregido: no (es mover anclas en la pieza; propuesta: anclar la altura al pie del poste o al lado opuesto de la cinta mientras `d.ga` < 120°).
  - [baja] Mientras corre la animación, la figura rotula «θ = 81°» y la lectura dice «θ = 390°»: la misma letra con dos valores a la vez. — corregido: no (propuesta: que el rótulo vivo no lleve «θ =», solo «81°», o que diga «va en 81°»).
  - [baja] Al girar la escena, «lado inicial» queda detrás de la manija del caño o de la danzante y se ve atenuado (`03-can-o-giro.png`, `02-danzante-giro.png`). Se entiende igual. — corregido: no.
  - [baja] La mesa arranca con θ = +390° en todos los objetos; en el reloj eso hace que el minutero vaya hacia atrás (de 10:00 a 8:55). Es correcto y enseña el signo, pero el alumno lo ve antes de que nadie se lo explique; el reto 6 y su pista sí lo aclaran. — corregido: no.
- Lista para aprobar tal cual: sí (con el rótulo de la altura pendiente de pulir)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/angulo-trigonometrico/00-escalera.png
- No miré: `05-mirar-en-3d.png`; el tema oscuro de Tornillo, Danzante y Caño; ningún giro negativo ni θ = 0 en el navegador (solo leí el motor: «baja», «entra», «cerrado», «no sube ni baja»); no pulsé «Guardar este caso», así que no vi cumplirse el reto 1 ni ningún otro en pantalla; la lupa y el botón de velocidad.

## trigonometria.angulos-en-posicion-normal · «Del faro al robot» (id `posicion-3d`, pieza `trig-posicion-3d`)
- Veredicto: 2D — x, y, r y el cuadrante viven en un plano (tres casos son un piso visto en perspectiva y el molino es un plano de frente); girar no muestra nada nuevo y además cambia dónde quedan «izquierda» y «fondo». Desde una sola vista cenital no se pierde nada.
- Casos vistos: Faro, Grúa, Molino, Robot · capturas abiertas: 10 · tema oscuro: sí (Faro, Molino) · giro: sí (los cuatro)
- Recalculado aparte:
  - P(4; 3): r = √(16 + 9) = 5, cuadrante I; la mesa dice «x = 4, y = 3, r = 5: cuadrante I»; coincide: sí.
  - Grúa a medio giro (t = 0,06): ángulo = 36,87° × 0,06/0,7 = 3,16°; x = 5 cos 3,16° = 4,99 → «5»; y = 5 sen 3,16° = 0,28 → «0,3»; sí.
  - Molino (t = 0,28): 14,75°; x = 4,84 → «4,8»; y = 1,27 → «1,3»; sí.
  - Retos: (−3; −4) da r = 5 dentro del rango ±4; x = 0, y = −4 da r = 4. Alcanzables. Ninguno está cumplido al abrir.
- Regla 3: no adelanta. La Predice de la idea 1 pide cos θ en P(−12; 5) y la de la idea 2, el signo de tan 225°: la mesa no muestra razones, solo x, y, r, y sus coordenadas llegan a ±4.
- Problemas:
  - [media] Los ejes no llevan nombre ni flecha, y no hay rótulos de cuadrante. El reto 1 habla de «a la izquierda y al fondo», pero después de girar la escena el lado positivo de x queda a la izquierda (`00-faro-giro.png`, `03-robot-giro.png`). — corregido: no (es agregar etiquetas en `nucleo/kit/piezas/trig-posicion-3d.js`, cerca de la línea 149; propuesta: «x» e «y» en la punta positiva de cada eje).
  - [media] Durante el 70 % de cada ciclo la lectura dice «girando» y da la x y la y del punto que viaja («x = 5, y = 0,3») mientras los controles dicen x = 4, y = 3: dos valores de x a la vez, y la animación se repite sin parar. — corregido: no (es la intención de la mesa, «mira qué signos cambian»; propuesta: que la lectura dé siempre las de P y que los valores vivos queden solo en los rótulos de la figura, o que el giro corra una vez y se detenga).
  - [media] Al girar la escena, los rótulos de x e y se enciman o quedan detrás de la figura y no se leen (`02-molino-giro.png`: «x = 4,7» debajo de «y = 1,6»; `03-robot-giro.png`: los dos atenuados). — corregido: no (pieza).
  - [baja] El arco de θ no lleva su valor en grados; la mesa nunca dice cuánto mide θ. Para estas ideas no hace falta, pero la consigna habla de «el lado final gira hasta P».
- Lista para aprobar tal cual: no (faltan los nombres de los ejes; y la decisión de fondo es pasarla a 2D)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/angulos-en-posicion-normal/03-robot-giro.png
- No miré: ningún punto de los cuadrantes II, III o IV en el navegador, ni P sobre un eje, ni P en el origen (solo leí el motor y los retos); el tema oscuro de Grúa y Robot; no cumplí ningún reto en pantalla; la lupa.

## trigonometria.coordenadas-polares-y-complejos · «Un largo y un giro» (id `polares-3d`, pieza `trig-polares-3d`)
- Veredicto: las dos — el radar y la grúa son el plano polar visto desde arriba (2D: la altura no dice nada); solo la escalera usa la tercera dimensión, donde la altura es el exponente n y evita que las potencias que pasan de 360° se encimen.
- Casos vistos: Radar, Grúa, Escalera; además Escalera con |z| = 1 y n = 6, Escalera con |z| = 0,9 y θ = 45°, Radar y Grúa en (4; 240°) · capturas abiertas: 12 · tema oscuro: sí (Radar, Escalera) · giro: sí (los tres)
- Recalculado aparte:
  - Radar (3; 60°): x = 3 cos 60° = 1,5; y = 3 sen 60° = 2,598; la mesa dice «(1,5; 2,6) en km»; coincide: sí.
  - Grúa (30 m; 60°): (15; 25,98) m; sí.
  - Radar (4; 240°): (−2; −3,464); «(−2; −3,46)»; sí. Grúa (40 m; 240°): (−20; −34,64); sí.
  - Escalera, |z| = 1,2, θ = 60°, n = 5: 1,2⁵ = 2,488 y 5 · 60° = 300°; «largo 2,49, giro 5 · 60° = 300°»; sí. Rótulo del escalón 4: 1,2⁴ = 2,074 y 240°; «z⁴: 2,07 y 240°»; sí.
  - Escalera, |z| = 0,9, θ = 45°, n = 6: 0,9⁶ = 0,531 y 270°; «0,53» y «270°»; sí.
  - Retos: x = 2 con r = 4 y θ = 60°; n · θ = 360° con n = 6 y θ = 60° (o 4 y 90°). Alcanzables.
- Regla 3: no adelanta. La Predice de la idea 1 usa r = −2 (aquí r va de 1 a 4) y la de De Moivre pide (1 + i)⁸ = 16 (aquí |z| solo es 0,9, 1 o 1,2 y n llega a 6).
- Problemas:
  - [media] Tres controles no hacen nada según el caso: en Radar y Grúa, |z| y n; en Escalera, r (`03-z-0-9.png`, `04-z-1.png`, `05-z-1-2.png` son idénticas). La consigna lo avisa, pero los controles siguen ahí y se pueden mover. — corregido: no (depende de `app/teoria.js`: los controles no se pueden ocultar por caso; propuesta: partir la mesa en dos, o que la app permita `soloEn`).
  - [media] En la escalera nada dice que el escalón k es zᵏ ni qué es z: la lectura habla de «Escalón 5: largo 2,49», el control se llama |z| y la consigna no lo enlaza. El rótulo «z⁴: 2,07 y 240°» de la figura es la única pista. — corregido: no (propuesta de lectura: «z⁵ mide 2,49 y está girado 5 · 60° = 300°»).
  - [baja] La consigna decía «En el barco y la grúa» y el control se llama «Radar». — corregido: sí (ahora dice «En el radar y la grúa», `contenido/teoria/trigonometria/coordenadas-polares-y-complejos.js`, consigna de `polares-3d`).
  - [baja] En Radar y Grúa los segmentos de x e y (turquesa) no llevan rótulo en la figura; solo la lectura da el par. — corregido: no.
  - [baja] Con r = 4 el bote queda en el borde del disco del radar (`x3-radar-240-4.png`). — corregido: no.
  - [baja] Mientras corre la animación de la escalera, el rótulo va por «z⁴» y la lectura habla del escalón 5 (el último). — corregido: no.
- Lista para aprobar tal cual: no (los controles muertos y la escalera sin explicar qué es z)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/coordenadas-polares-y-complejos/02-escalera.png
- No miré: el tema oscuro de la Grúa; la escalera vista desde arriba (el reto 5 lo pide: «Mírala desde arriba»); θ = 0° y θ = 345°; no guardé casos, así que no vi cumplirse el reto 3; los retos 2, 4 y 5 solo los comprobé con la cuenta, no en pantalla.

## trigonometria.funciones-trigonometricas · «Cuatro lugares, una misma onda» (id `ondas-3d`, pieza `trig-ondas-3d`)
- Veredicto: las dos — la gráfica y = A sen(Bx + C) + D vive en el papel (2D) y en la marea, el resorte y la guitarra el 3D es decorado; solo la rueda gana con el giro, porque su trazo es una hélice que de frente es la onda y de costado es el círculo.
- Casos vistos: Marea, Rueda, Resorte, Guitarra; además Marea con A = 2, B = 4, C = 90°, D = 2,5; Rueda en pausa con B = 1; Guitarra con B = 4 · capturas abiertas: 13 · tema oscuro: sí (Rueda, Guitarra) · giro: sí (los cuatro)
- Recalculado aparte:
  - Marea, A = 1,5, B = 2, D = 3: de 3 − 1,5 = 1,5 a 3 + 1,5 = 4,5 m; T = 360°/2 = 180°; 24 h/2 = 12 h; la mesa dice «de 1,5 a 4,5 m · T = 180°: cada 12 h»; coincide: sí. En x = 200°: 1,5 sen 400° + 3 = 3,96 m; el texto alternativo dice 3,96 m; sí.
  - Rueda, x = 284,5°: 1,5 sen 569° + 3 = 2,27 dm; sí. T = 180° → 0,5 s; sí.
  - Guitarra, x = 56°: 1,5 sen 112° + 3 = 4,39 mm; sí. 110 × B = 220 veces por segundo con B = 2 y 440 con B = 4; sí (la mesa lo mostró en `x5-guitarra-B4.png`).
  - Marea con A = 2, B = 4, D = 2,5: de 0,5 a 4,5 m, T = 90°, cada 6 h; sí, y el reto 1 se marcó cumplido.
  - Rueda, B = 1, x = 210°, A = 2, D = 2,5: 2 sen 210° + 2,5 = 1,5 dm; rótulo «y = 1,5 dm»; sí.
- Regla 3: no adelanta de forma directa. Las Predice piden el arranque de cos x, el máximo de −3 sen x + 1 y el periodo de 2 sen(x/2): aquí A es positivo, B es entero de 1 a 4 y no hay coseno. Sí enseña los patrones (va de D − A a D + A; T = 360°/B), que es lo que esas ideas concluyen.
- Problemas:
  - [media] El reto 4 («pausa cuando el foco pase por la altura del eje») es imposible con 10 de las 32 combinaciones de B y C (B = 2 con C = 45°, 135°, 225° o 315°; B = 4 con C = 45°, 90°, 135°, 225°, 270° o 315°): x avanza de 15° en 15° y sen(Bx + C) nunca da 0. Lo comprobé con un barrido propio. Quien viene del reto 3 (C = 90°) con B = 4 queda trabado. — corregido: sí, en parte (la pista ahora dice «Mueve x hasta dejar el foco al lado del eje. Si no llega, cambia C.»; el reto y su condición no se tocaron).
  - [media] Al girar la escena más de un cuarto de vuelta se mira el papel por detrás: la onda desaparece, el objeto queda tapado y la escena parece vacía (`00-marea-giro.png`, `01-rueda-giro.png`, `02-resorte-giro.png`, `03-guitarra-giro.png`). La consigna invita a girar. — corregido: no (pieza y `vivo3d.js`; propuesta: limitar el giro a ±80° o dibujar la onda por las dos caras del papel).
  - [baja] La lectura no es una oración («de 1,5 a 4,5 m · T = 180°: cada 12 h») y no nombra qué va de 1,5 a 4,5. — corregido: no (propuesta: «El agua va de 1,5 a 4,5 m y se repite cada 12 h»; el periodo en grados ya está rotulado en la figura).
  - [baja] Con B = 1 el rótulo «T = 360°» queda detrás del trazo y se ve atenuado (`x4-rueda-costado.png`). — corregido: no.
  - [baja] La marea real tarda unas 12 h 25 min entre pleamares; la mesa da 12 h con B = 2. La consigna ya avisa que los tiempos no están a escala.
- Lista para aprobar tal cual: no (el giro deja la escena vacía; el reto 4 sigue dependiendo de B y C)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/funciones-trigonometricas/01-rueda-giro.png
- No miré: la rueda de costado (mi giro corto no movió la cámara y no lo repetí), así que no vi el círculo de la hélice con mis ojos; el tema oscuro de Marea y Resorte; C distinto de 0° y 90°; no vi cumplirse los retos 2 a 5 en pantalla (el 2 solo por la lectura «440 veces por segundo»); la mesa vecina «La hélice y su sombra» no era parte del encargo.

## trigonometria.razones-trigonometricas-agudas · «El triángulo escondido» (id `triangulo-escondido-3d`, pieza `trig-razones-3d`)
- Veredicto: las dos — en la caja el triángulo está de pie sobre la diagonal del piso y no se ve en ninguna cara: hay que girar para encontrarlo (3D). En la rampa, la escalera, el techo y la cometa el triángulo está en un plano vertical y la mejor vista es la de frente, que es un 2D; ahí girar solo sirve para «descubrirlo».
- Casos vistos: Rampa, Escalera, Techo, Cometa, Caja; Ángulo: θ abajo y α arriba; además Rampa con θ = 65° y tamaño 2, Techo con θ = 15° y tamaño 2, Caja con θ = 30° mirando α · capturas abiertas: 16 · tema oscuro: sí (Rampa, Caja) · giro: sí (los cinco)
- Recalculado aparte:
  - Rampa, θ = 40°, H = 2 m: CO = 2 sen 40° = 1,286; CA = 2 cos 40° = 1,532; sen θ = 0,643; la mesa dice «CO = 1,29 m», «CA = 1,53 m», «≈ 0,64»; coincide: sí. Triángulo chico: 0,667 ÷ 1,038 = 0,643; sí.
  - Rampa mirando α = 50°: opuesto = 1,53; 1,53 ÷ 2 = 0,766; «≈ 0,77»; sí, y los colores de CO y CA cambian de lado.
  - Escalera (2,5 m): 1,607 y 1,915; «1,61» y «1,92»; sí. Techo (3 m): 1,928 y 2,298; «1,93» y «2,3»; sí. Cometa (5 m): 3,214 y 3,830; sí. Caja (50 cm): 32,1 y 38,3; sí.
  - Rampa, θ = 65°, tamaño 2: 4 sen 65° = 3,625; «3,63 ÷ 4 ≈ 0,91»; sí. Techo, 15°, tamaño 2: 6 sen 15° = 1,553; «1,55 ÷ 6 ≈ 0,26»; sí. Caja, α = 60°: 50 cos 30° = 43,3; «43,3 ÷ 50 ≈ 0,87»; sí.
  - Retos: seno 0,5 con θ = 30° (o α con θ = 60°); en la caja, CO > CA desde θ = 50°. Alcanzables.
- Regla 3: adelanta la Predice de la idea 1 («miras desde α, entre la escalera y la pared: ¿cuál es el cateto opuesto?» → el piso): es el mismo objeto y la misma pregunta que el reto 2 («En la escalera, haz que el piso sea el cateto opuesto») y su «bien» da la respuesta. También muestra el principio de la Predice de la idea 2 (el cociente del triángulo chico y del grande es el mismo): la lectura pone los dos cocientes uno al lado del otro.
- Problemas:
  - [media] Regla 3, lo de arriba. En el laboratorio no bloquea nada (excepción del 15 nov), pero la mesa aparece listada bajo la idea 1 y quien entra antes de la Predice ve la respuesta. — corregido: no (no se cambia el orden ni el sentido de los retos; propuesta: mover el reto 2 a otro objeto, por ejemplo la cometa, o mostrar la mesa solo después de la idea 2).
  - [media] En la caja mirando α, el rótulo «α = 60°» pisa a «H = 50 cm» (`x3-caja-30-arriba.png`). — corregido: no (anclas en `nucleo/kit/piezas/trig-razones-3d.js`).
  - [media] Al girar, CO y CA quedan detrás del objeto y se ven atenuados hasta casi no leerse (`00-rampa-giro.png`, `02-techo-giro.png`). — corregido: no (pieza y kit).
  - [baja] El triángulo chico (el del viajero) no lleva rótulos en la figura; sus dos números solo están en la lectura, con un decimal más que los del grande.
  - [baja] La lectura es larga para 360 px (dos renglones, dos cocientes): «sen θ ≈ 1,29 ÷ 2 ≈ 0,64; hasta la patineta: 0,667 ÷ 1,038 ≈ 0,64». Se lee, pero pasa de 12 palabras. — corregido: no.
  - [baja] Con θ = 15° y tamaño 2 la casa se sale del cuadro por la derecha (`x2-techo-15-k2.png`); con θ = 65° y tamaño 2 la «rampa de patinaje» mide 3,63 m de alto, poco creíble. — corregido: no.
  - [baja] La patineta casi no se distingue a 360 px (se ve una pieza azul sobre la rampa).
- Lista para aprobar tal cual: no (decidir qué hacer con la Predice de la idea 1; el rótulo pisado de la caja)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/razones-trigonometricas-agudas/x3-caja-30-arriba.png
- No miré: la caja girada hasta ver el triángulo de frente (solo la vista inicial y un giro de unos 130°); el tema oscuro de Escalera, Techo y Cometa; tamaño 1,5; no guardé casos, así que no vi cumplirse los retos 1 y 5; los retos 2, 3 y 4 solo con la cuenta.

## trigonometria.recta-en-el-plano · «La pendiente en cinco lugares» (id `pendiente-3d`, pieza `trig-pendiente-3d`)
- Veredicto: 2D — la pendiente es Δy ÷ Δx en un plano; girar solo deforma la inclinación que se ve y, mirada desde atrás, una recta de pendiente positiva parece bajar. Con la vista de frente no se pierde nada y se gana la lectura limpia de Δx, Δy y θ.
- Casos vistos: Teleférico, Escalera eléctrica, Tobogán, Carretera, Vigas del techo; además Tobogán con m = −1/2, vertical en Tobogán y en Vigas, viga horizontal, Carretera con −4 ÷ 60, Teleférico con m = 4, Escalera con m = −3/4 · capturas abiertas: 18 · tema oscuro: sí (Escalera eléctrica, Carretera) · giro: sí (los cinco)
- Recalculado aparte:
  - Δx = 5, Δy = 2: m = 0,4; θ = arctan 0,4 = 21,80°; la mesa dice «m = 0,4», «θ ≈ 22°», «2/5 ≈ tan 22°»; coincide: sí. Teleférico: 500 m y 200 m; sí.
  - Carretera: 2 m ÷ 50 m = 0,04 = 4 %; θ = 2,29°; «0,04: 4 % de subida», «θ ≈ 2,3°», señal «4 %»; sí.
  - Carretera, −4 ÷ 60 = −0,0667 → 7 % de bajada; θ = 180° − 3,81° = 176,19°; «≈ −0,0667: 7 % de bajada», «θ ≈ 176,2°»; sí.
  - Vigas: m₁ = 2/5, m₂ = −5/2, producto −1; sí.
  - Tobogán, −2 ÷ 4 = −0,5; θ = 180° − 26,57° = 153,43°; «−1/2 ≈ tan 153°»; sí. Escalera, −3/4: 143,13°; «≈ tan 143°»; sí. Teleférico, 4 ÷ 1: 75,96°; «≈ tan 76°»; sí.
  - Retos: 10 % con Δx = 1 (10 m) y Δy = 1 (1 m); m₂ = −2 con Δx = 2, Δy = 1. Alcanzables.
- Regla 3: adelanta la Predice de la idea «pendiente» (¿pendiente de la recta por (2; 1) y (2; 5)? → no tiene, es vertical): con Δx = 0 la lectura dice «Δx = 0: vertical, θ = 90° y no hay pendiente», y el reto 3 pide justo «una recta que no tenga pendiente» y explica por qué. La mesa vieja «Dos puntos en cualquier cuadrante» ya hacía lo mismo.
- Problemas:
  - [media] Regla 3, lo de arriba. — corregido: no (no se quitan retos ni se cambia su orden; propuesta: que el caso vertical diga solo «Δx = 0: recta vertical» y deje el «no hay pendiente» para después de la idea, o mostrar la mesa al terminar la idea).
  - [media] Al girar, los rótulos de Δx, Δy y θ quedan detrás del vidrio o de la figura y no se leen (`01-escalera-ele-ctrica-giro.png`, `02-toboga-n-giro.png`, `03-carretera-giro.png`), y la recta vista desde atrás parece de pendiente contraria mientras el rótulo sigue en «m = 0,4». La consigna lo presenta como aprendizaje («Al girar, m no cambia»), pero no es parte de la idea. — corregido: no (es el argumento del veredicto 2D).
  - [media] El control dice Δx = 5 y la figura «Δx = 500 m» (teleférico) o «Δx = 50 m» (carretera, donde además Δy va de 1 en 1 m). La consigna solo avisa lo del teleférico; lo de la carretera solo aparece en la pista del reto 4. — corregido: no (no toqué la consigna porque no puedo correr el validador de largo; propuesta: «Un paso vale 100 m en el teleférico; en la carretera, 10 m de avance y 1 m de subida.»).
  - [baja] En la escalera eléctrica la figura rotula m₁ y m₂ y la lectura decía «m». — corregido: sí (la lectura ahora dice «m₁ = Δy ÷ Δx = …» en ese caso; `contenido/teoria/trigonometria/recta-en-el-plano.js`, lectura de `pendiente-3d`; vuelto a capturar).
  - [baja] θ y m llevan el mismo color (naranja) en figura y lectura: dos variables, un color. Viene de la unidad (`recta-en-el-plano.js:38`), no de la mesa. — corregido: no.
  - [baja] En la carretera el rótulo dice «m = −0,07» y la lectura «≈ −0,0667». — corregido: no.
  - [baja] En el teleférico, el rótulo «θ ≈ 22°» tapa la cabina cuando sale de la torre baja (`00-telefe-rico.png`).
  - [baja] El reto 3 vale «en cualquier lugar»: una carretera o un cable de teleférico vertical se pueden armar y no son creíbles.
- Lista para aprobar tal cual: no (la idea pide 2D; y decidir qué hacer con la Predice)
- Mejor captura para mostrar el problema (si hay): /tmp/claude-0/s/505738692566/scratchpad/aud/recta-en-el-plano/01-escalera-ele-ctrica-giro.png
- No miré: `x2-tobogan-vertical.png` y `x4-punto.png` (las tomé, leí su lectura y no las abrí); el tema oscuro de Teleférico, Tobogán y Vigas; no guardé casos (reto 6); la unidad no tiene prueba propia (`recta-en-el-plano.test.js` no existe).

## Cambios hechos
- `contenido/teoria/trigonometria/coordenadas-polares-y-complejos.js`: consigna de `polares-3d`, «barco» → «radar».
- `contenido/teoria/trigonometria/funciones-trigonometricas.js`: pista del reto 4 de `ondas-3d`.
- `contenido/teoria/trigonometria/recta-en-el-plano.js`: lectura de `pendiente-3d` en el caso de la escalera (m₁).

## Pruebas corridas
`node --test` sobre los seis motores (`nucleo/giro3d`, `posicion3d`, `polares3d`, `ondas3d`, `razones3d`, `recta3d`), las seis piezas (`nucleo/kit/piezas/trig-*-3d.test.js`) y las pruebas de unidad que existen (`angulo-trigonometrico`, `angulos-en-posicion-normal`, `funciones-trigonometricas`, `razones-trigonometricas-agudas`): 136 pruebas, 136 pasan. No corrí `npm test`, `npm run catalogo` ni `contenido/teoria/teoria.test.js`.

## Lo que se repite en las seis mesas
- Al girar unos 130°, los rótulos quedan detrás de la figura y se atenúan o se enciman. Es del kit (`vivo3d.js`), no de cada mesa.
- La animación corre sola y en bucle: el rótulo vivo de la figura y la lectura muestran valores distintos de la misma letra (giro, posición, polares).
- Tres mesas dejan a la vista la respuesta o el principio de una Predice de su idea (razones: idea 1 y 2; recta: pendiente; ángulo: roza la idea 4).
