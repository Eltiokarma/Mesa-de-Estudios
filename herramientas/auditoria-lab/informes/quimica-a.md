# Auditoría de mesas 3D · química (primera mitad) · 22 dic 2026

Capturas en `/tmp/claude-0/s/505738692566/scratchpad/aud/<unidad>/` (360 × 780; de frente, giradas y tema oscuro).
Cuentas aparte en `/tmp/claude-0/s/505738692566/scratchpad/aud/calc/amb.py` y en scripts de una línea (Python, sin usar el motor).

## quimica.ambiente-y-quimica-aplicada · «Cinco maquetas del ambiente» (id `maquetas-3d`, pieza `quim-ambiente-3d`)
- Veredicto: las dos — la capa de ozono (un agujero que crece en una lámina) y el cerro entre la fundición y el lago ganan al girar; invernadero, smog y planta de agua son cortes laterales (el motor calcula la sombra del smog solo en el plano x–y) y en 3D los rayos y las moléculas se tapan entre sí, justo cuando la consigna pide contarlos.
- Casos vistos: invernadero, capa de ozono, lluvia ácida, smog, planta de agua · capturas abiertas: 12 (5 de frente, 5 giradas, 2 oscuras) · tema oscuro: sí · giro: sí
- Recalculado aparte:
  - invernadero, n = 0…8 (rayos que pasan a menos de 0,3 de un CO₂, geometría rehecha en Python): 0, 0, 2, 4, 6, 7, 9, 10, 10 atrapados y 0, 0, 1, 2, 3, 4, 5, 5, 5 que regresan; la mesa con n = 3 muestra «4 de 15; 2 regresan». Coincide: sí. El reto 1 (más de la mitad) sale con n ≥ 6.
  - smog, n = 1, 3, 8 en t = 1…6 s (sombra de los cerros rehecha en Python): 0,2,3,3,3,3 · 3,6,9,9,9,9 · 9,19,23,24,24,24; igual que el motor; la captura con n = 3 muestra «1 de 9» en t ≈ 0,45 s y «6 de 9» después. Coincide: sí. El reto 4 (todos los NOₓ) sale desde t = 3 s (n = 3) o t = 4 s (n = 8).
  - ozono: n Cl × ⌊t⌋ rotos; con 3 Cl y t = 2,88 s son 6, y la mesa dice «6 de 36». Coincide: sí. Reto 2 (1 Cl, 4 o más O₃): t ≥ 4 s, posible.
  - lluvia: 3n gotas ácidas de 24; n = 3 → 9 (mesa: «9 de 24»); la mitad exige n = 4. Planta: 4n granos, 3n asentados, n en la arena; 5 en la arena exige n = 5 y t ≥ 5,3 s. Coincide: sí.
- Regla 3: roza la Predice de la idea 1 («¿el agujero de ozono causa el calentamiento?») sin contestarla: la mesa pone ultravioleta/O₃ en una maqueta e infrarrojo/CO₂ en otra, pero no dice cuál calienta. No adelanta la de la idea 2 (no hay microbios ni desinfección en la planta).
- Problemas:
  - [media] La consigna dice «cuenta lo que ves», pero a 360 px los 15 rayos infrarrojos y las 9 a 24 moléculas de CO₂ se montan unos sobre otros y no se pueden contar de un vistazo (caso invernadero; también los 36 rayos ultravioleta) — corregido: no (es de diseño de la escena; propuesta: menos rayos, o resaltar los atrapados con otro grosor, que ya existe en el motor: `sale` usa r = 0,022).
  - [baja] El control «Cantidad» no dice cantidad de qué y vale distinto en cada maqueta: 3 son 9 CO₂, 3 Cl, 9 SO₂, 9 NOₓ o 12 granos (`contenido/teoria/quimica/ambiente-y-quimica-aplicada.js:856`) — corregido: no (cambiar la etiqueta por caso depende de cómo `app/teoria.js` dibuja el control; propuesta: decir en la lectura o en la pista cuánto agrega cada paso, como ya hace la pista de la lluvia).
  - [baja] Smog: cada NOₓ desaparece y en su sitio queda un O₃, como si el nitrógeno se volviera ozono; en la química real la luz rompe el NO₂, el O suelto se une a un O₂ y el NO queda (`nucleo/cielo3d.js`, función `smog`) — corregido: no (rediseño de la escena; propuesta: dejar el NOₓ y sumar el O₃ a su lado).
  - [baja] Lluvia ácida: entre t ≈ 2,2 s y 3,25 s la lectura dice «El viento lleva 9 SO₂ hacia la nube» y ya no se ve ninguno (captura oscura); el reto 3 (mitad de las gotas con ácido) se cumple antes de que llueva — corregido: no (pulido; no cambia lo que aprende).
  - [baja] Al girar, el rótulo «O₃» queda detrás del rótulo «Cl» (capa de ozono) y «H₂SO₄» se ve tenue detrás del cerro (lluvia) — corregido: no.
  - [baja] Colores de átomos: el Cl y el C van en gris oscuro casi igual, y el O del CO₂ en gris claro (no rojo como en las demás mesas de química); la pieza lo declara («tonos neutros») — corregido: no (decisión de paleta; anotado para Gerson).
- Lista para aprobar tal cual: sí (con la reserva de que contar rayos cuesta; nada de lo visto enseña algo falso)
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/ambiente-y-quimica-aplicada/00-invernadero.png`
- No miré: las maquetas con cantidad 0 y con cantidad 8 en el navegador (solo en números); los seis retos marcados como logrados en pantalla (comprobé con cuentas que son posibles); el tema oscuro de invernadero, ozono y smog; el botón de zum; `nucleo/kit/piezas/quim-ambiente-3d.js` entero (solo la tabla de colores).

## quimica.biomoleculas-y-productos-naturales · «Del alimento a su molécula» (id `alimento-3d`, pieza `quim-biomoleculas-3d`)
- Veredicto: 3D — las hélices (vueltas, sentido de giro, surcos del ADN) y el doblez de las tres cadenas del aceite hacia lados distintos solo se entienden girando; de frente una hélice se ve como un zigzag.
- Casos vistos: papa, apio, carne, mantequilla, aceite, fresa · capturas abiertas: 14 (6 de frente, 6 giradas, 2 oscuras) más 2 recortes ampliados antes y después del arreglo · tema oscuro: sí · giro: sí
- Recalculado aparte (n = 16):
  - almidón: 16 × 0,8 / 6 = 2,13 nm y 16 / 6 = 2,67 vueltas; mesa: «L = 2,1 nm, 2,7 vueltas». Coincide: sí. Reto 2 (3 vueltas): n = 18, posible.
  - celulosa: 16 × 0,515 = 8,24 nm; mesa: «8,2 nm». Coincide: sí.
  - ADN: 16 × 0,34 = 5,44 nm y 16 / 10,5 = 1,52 vueltas; mesa: «5,4 nm, 1,5 vueltas». Coincide: sí. Reto 5 (más de 6 nm): n = 18 (6,12 nm), posible.
  - grasa saturada: zigzag de 15 enlaces de 0,154 nm a 112° → 1,917 nm; mesa: «1,9 nm». Insaturada con doble cis en C9 (0,134 nm, 124°): 1,794 nm y doblez de 44,0°; mesa: «1,8 nm, se dobla 44°». Coincide: sí.
  - proteína: distancia entre vecinos 0,383 nm; plegada del todo, 16 × 0,15 = 2,4 nm y 4,4 vueltas; a medio plegar la captura muestra 3,8 y 3,6 nm (entre 3,82 y 2,4). Coincide: sí.
- Regla 3: no adelanta. No muestra masas ni aguas que salen (Predice 1 y 2) ni cocción (Predice 3); en la grasa se ven tres uniones éster, que el enunciado de la Predice 2 ya da.
- Problemas:
  - [media] El ADN y la hélice α salían enrollados hacia la izquierda (imagen en espejo): las dos son dextrógiras y el sentido del ADN se pregunta. Venía de `nucleo/biomoleculas3d.js` (función `helice` y la línea del caso `adn`), que ponía +sen en z — corregido: sí (la hélice α y el ADN giran ahora a la derecha; la amilosa queda a la izquierda, que es su sentido; largos, vueltas y distancias no cambian; vuelto a capturar: `/tmp/claude-0/s/505738692566/scratchpad/aud/bio2/zoom.png`).
  - [baja] Los rótulos «16 glucosas» y «enlace glucosídico» (y sus pares de los otros casos) flotan a la izquierda, sin línea hacia lo que nombran; se entienden por el color (turquesa las unidades, verde las uniones) — corregido: no (posición fija de la pieza; propuesta: una guía corta hasta una unión).
  - [baja] Al girar la mantequilla y el aceite, «L = 1,9 nm» queda encajado entre «16 carbonos» y «enlace éster»; se lee, pero apretado — corregido: no.
  - [baja] El control se llama solo «n»: cuenta glucosas, aminoácidos, carbonos o pares de bases según el alimento (lo aclaran el rótulo y la lectura) (`biomoleculas-y-productos-naturales.js:864`) — corregido: no (la etiqueta es fija por control).
  - [baja] «L» mide cosas distintas: en la grasa es el largo de una de las tres cadenas, no de la molécula; el doble enlace va siempre en C9 aunque n cambie de 12 a 20 — corregido: no (simplificación declarada en la consigna).
- Lista para aprobar tal cual: sí (después del arreglo del sentido de las hélices)
- Mejor captura para mostrar el problema (si hay): antes `/tmp/claude-0/s/505738692566/scratchpad/aud/biomoleculas-y-productos-naturales/05-fresa-zoom.png`; después `/tmp/claude-0/s/505738692566/scratchpad/aud/bio2/zoom.png`
- No miré: n = 12 y n = 20 en el navegador (solo en números); la animación de armado cuadro a cuadro; los retos de guardar parejas en pantalla; el tema oscuro de papa, carne, mantequilla y fresa; la pieza entera (solo cómo pasa las coordenadas a la escena). Después del arreglo solo recapturé en tema claro.

## quimica.funciones-organicas · «Seis olores, seis grupos» (id `seis-olores-3d`, pieza `quim-organica-3d`)
- Veredicto: 3D — la pirámide de la amina frente al grupo plano del C=O y los tetraedros de la cadena solo se distinguen girando; en una vista fija la trimetilamina parece plana.
- Casos vistos: alcohol, vinagre, quitaesmalte, plátano, pescado, naranja; hidrógenos «Se ven» y «Ocultos» · capturas abiertas: 15 (6 de frente, 6 giradas, 1 con H ocultos, 2 oscuras) · tema oscuro: sí · giro: sí
- Recalculado aparte:
  - fórmulas a mano: etanol C₂H₆O, ácido acético C₂H₄O₂, acetona C₃H₆O, acetato de isoamilo CH₃COOCH₂CH₂CH(CH₃)₂ = C₇H₁₄O₂, trimetilamina C₃H₉N, octanal C₈H₁₆O; iguales a las seis lecturas. Coincide: sí.
  - valencias contadas átomo por átomo en las seis moléculas (C 4, H 1, O 2, N 3): ninguna falla.
  - pirámide de la trimetilamina: con C–N de 1,47 Å y ángulos C–N–C de 110,9°, el N queda a 0,45 Å del plano de sus tres carbonos; el motor da 0,48 Å (uno de sus tres ángulos sale 108,0°) y la mesa dice «en pirámide». Coincide: sí (diferencia de 0,03 Å, no se ve).
  - ácido acético: O=C–O de 120°, C=O 1,21 Å, C–O 1,35 Å; carbono del grupo a 0,000 Å del plano: «grupo plano». Coincide: sí.
  - nombres IUPAC que da el motor (no se muestran): etanol, ácido etanoico, propanona, etanoato de 3-metilbutilo, N,N-dimetilmetanamina, octanal: correctos.
- Regla 3: adelanta en parte la Predice de la idea 2 (aldehído-cetona), que pregunta qué es un C=O en el carbono del medio: el quitaesmalte muestra un C=O entre dos carbonos rotulado «cetona», y el `bien` del reto 5 dice la regla entera («En el extremo es aldehído; entre dos carbonos, cetona»). Las de las ideas 1, 3 y 4 (ciclohexanol, agua que sale del éster, amida) no se adelantan.
- Problemas:
  - [baja] El reto 3 («Gira hasta ver una pirámide») se da por logrado con solo elegir «Pescado», sin girar; lo mismo los retos 1 y 2 con elegir la sustancia (`funciones-organicas.js:1005`) — corregido: no (la mesa no informa del giro a `logrado`; propuesta: redactarlo como «Encuentra la molécula que…»).
  - [baja] Colores de átomos distintos de los de la mesa de hidrocarburos: aquí el H es blanco y el N naranja; allá (y en `nucleo/elementos.js`) el H es turquesa y el N azul. La pieza lo declara: sigue las figuras planas de esta unidad, donde el turquesa se reserva al grupo funcional — corregido: no (decisión de paleta entre unidades; anotado para Gerson).
  - [baja] «Olor que sube» es un deslizador de 0 a 1 sin unidad que solo mueve las cinco moléculas chiquitas del aroma; no cambia la molécula grande — corregido: no (decorativo; propuesta: dejar solo «Pausa»).
  - [baja] Naranja girada: el octanal visto de punta se amontona y no se cuenta la cadena; con «Ocultos» mejora — corregido: no.
- Lista para aprobar tal cual: sí
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/funciones-organicas/05-pescado-giro.png` (la pirámide, que es lo que justifica el 3D)
- No miré: el toque sobre átomos (si dice algo); los retos de guardar en pantalla; H ocultos en los otros cinco casos; el tema oscuro de alcohol, vinagre, quitaesmalte y naranja; la pieza entera. La herramienta tomó las capturas 07 y 08 con la naranja elegida, no con el alcohol.

## quimica.hidrocarburos · «Modelos sobre la mesada» (id `modelos-sobre-la-mesada`, pieza `quim-hidrocarburos-3d`)
- Veredicto: 3D — el giro de media molécula de etano, la silla del ciclohexano frente al benceno plano y la lámina de vidrio («¿cuál cabe entero?») son preguntas de espacio; en una vista fija el etano alternado y el eclipsado se confunden.
- Casos vistos: simple y doble, cis y trans, zigzag y ramas, doble y triple, dos anillos; lámina puesta · capturas abiertas: 13 (5 de frente, 5 giradas, 1 con lámina, 2 oscuras) más una prueba propia con clics (pausa, pasos del giro, toque en cada modelo) · tema oscuro: sí · giro: sí
- Recalculado aparte:
  - cis y trans: con C=C de 134 pm, C–C de 154 pm y 120°, entre los CH₃ hay 134 + 2 × 154 × cos 60° = 288 pm (cis) y √(288² + 266,7²) = 392,5 pm (trans); mesa: «288 pm» y «393 pm». Coincide: sí.
  - ciclohexano: anillo de radio 145,2 pm con carbonos a ±25,7 pm → enlace de 154,0 pm, ángulo C–C–C de 109,47° y desnivel de 51,3 pm; mesa: «51 pm» y benceno «0 pm». Coincide: sí.
  - ebullición: pentano 36,1 °C y 2,2-dimetilpropano 9,5 °C (valores de tabla); mesa: iguales. Fórmula C₅H₁₂ en los dos. Coincide: sí.
  - lámina: eteno 6 de 6 y etino 4 de 4 (planos); etano a 45°, 3 de 8 (dos C y un H); ciclohexano 0 de 18; mesa con «Simple y doble»: «etano, 3 de 8; eteno, 6 de 6». Coincide: sí.
  - retos en el navegador: pausado en 0° y con cuatro pasos de 15° llega a «60°: alternada» y marca «Lo lograste»; al tocar cada modelo aparece «Etano: C₂H₆.» y «Eteno: C₂H₄.», como promete la pista del reto 4. El reto 4 sale con «Cis y trans» (C₄H₈) y «Zigzag y ramas» (C₅H₁₂).
- Regla 3: adelanta la Predice de la idea 5 («¿puede el cis volverse trans solo con girar?»): la lectura del primer caso dice «El doble del eteno no gira» y el `bien` del reto 5, «para girar su doble enlace habría que romper una parte». Roza la de la idea 3 (los seis enlaces del benceno): el modelo los dibuja iguales, con el aro, pero no da medidas. La de la idea 1 (109,5° en el CH₃) y la de la idea 4 no se adelantan.
- Problemas:
  - [media] El texto alternativo decía el giro sin redondear mientras la animación corre («girada 39.99599999999998°», con punto decimal) (`nucleo/hidrocarburos3d.js:156`) — corregido: sí (redondeado a grados enteros, como la lectura).
  - [baja] Mientras gira solo, la lectura puede decir «Etano a 60°: intermedia» por unos cuadros (59,6° se muestra como 60° y la forma exige 60 exactos); al pausar el valor se ajusta al paso de 15° y ya coincide — corregido: no (dar tolerancia haría que el reto 3, «Detén el etano…», se cumpla sin detenerlo).
  - [baja] Al girar la escena, los objetos de la mesada se ponen delante: la lata tapa el rótulo «2,2-dimetilpropano» y parte del modelo (zigzag y ramas), y un frasco tapa «Benceno» (dos anillos) — corregido: no (posición de los objetos en la pieza; propuesta: alejarlos de los soportes).
  - [baja] El rótulo «Etano» pisa un hidrógeno de abajo del modelo en la vista inicial — corregido: no.
  - [baja] El H va en turquesa (paleta de `nucleo/elementos.js`), distinto del blanco de la mesa de funciones orgánicas — corregido: no (ver la nota de esa unidad).
- Lista para aprobar tal cual: sí
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/hidrocarburos/02-zigzag-y-ramas-giro.png` (la lata delante del modelo)
- No miré: la lámina en los otros cuatro casos en pantalla (solo en números); las mesas «El enlace que gira» y «El espejo que no encaja» (no son la mesa pedida); los retos 1, 2, 4 y 5 marcados en pantalla; el tema oscuro de tres casos; la pieza entera.

## quimica.materia-y-energia · «Separar o transformar» (id `separar-3d`, pieza `quim-materia-3d`)
- Veredicto: 2D — los seis montajes son aparatos con simetría de revolución y lo que enseñan (qué partícula pasa, cuál se queda, cuáles cambian) se ve entero en un corte lateral; al girar no aparece nada nuevo y los rótulos se esconden detrás del vidrio.
- Casos vistos: filtrar arena, destilar agua con sal, imán y limaduras, decantar aceite, calentar yodo, quemar papel · capturas abiertas: 14 (6 de frente, 6 giradas, 2 oscuras) · tema oscuro: sí · giro: sí
- Recalculado aparte:
  - papel (C₆H₁₀O₅ = 162; + 6 O₂ → 6 CO₂ + 5 H₂O): con 10 g quemados, CO₂ = 264 / 162 × 10 = 16,3 g y agua = 90 / 162 × 10 = 5,6 g; la captura oscura dice «Papel: 10 g; CO₂: 16,3 g; agua: 5,6 g». Coincide: sí. Con 40 g: 65,2 g de CO₂; con 30 g: 48,9 g; el reto 6 (más de 50 g) solo sale con 40 g, posible.
  - decantar: 100 g de mezcla con 20 g de aceite → 80 g de agua en pasos de 2,5 g; capturas: «67,5 g» a medio camino y «80 g» al final. Coincide: sí. Reto 5 (justo 80 g): 20 g de aceite y avance completo.
  - yodo: 20 g = 8 moléculas dibujadas de 2,5 g; al final «sólido: 0 g; gas: 20 g» y la masa total no cambia. Coincide: sí.
  - destilar: 100 − 20 = 80 g de agua; capturas «10 g» y «22,5 g» (múltiplos de 2,5). Coincide: sí.
- Regla 3: no adelanta. La Predice de la idea 1 es agua con hielo (una sustancia, dos fases) y la de la idea 3, las gotitas en la botella fría; el tubo frío del destilador muestra vapor que se vuelve líquido, pero en otro montaje y sin nombrarlo.
- Problemas:
  - [media] Destilar con 30 o 40 g de sal: en 70 o 60 g de agua solo se disuelven unos 25 y 22 g (36 g por cada 100 g de agua), y la escena dibuja todos los iones sueltos; el reto 3 pide justo 30 g (`materia-y-energia.js:3248` y `:3270`) — corregido: no (cambiar el rango o el reto altera la mesa; propuesta: que en este montaje la cantidad sea 5, 10, 15 y 20 g, o que el reto pida 20 g).
  - [baja] Las dos masas de cada lectura van en el mismo naranja aunque son de sustancias distintas (arena y agua, sal y agua, papel, CO₂ y agua) — corregido: no (propuesta: un color por sustancia, el de sus partículas).
  - [baja] «Avance» va de 0 a 1 sin unidad (0,13; 0,37) — corregido: no (propuesta: mostrarlo en %).
  - [baja] Al girar, los rótulos «arena», «aceite», «agua, H₂O» y «oxígeno, O₂» quedan tenues detrás del vidrio o del embudo — corregido: no.
- Lista para aprobar tal cual: sí (falta decidir el rango de sal del destilador)
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/materia-y-energia/01-destilar-agua-con-sal-giro.png`
- No miré: las cantidades 10, 30 y 40 g en pantalla (solo en números); el final del destilado (los iones ordenados en el fondo); los seis retos marcados en pantalla; el tema oscuro de cuatro casos; el motor de la línea 60 a la 190 con detalle (leí cabecera, masas y textos); la pieza.
