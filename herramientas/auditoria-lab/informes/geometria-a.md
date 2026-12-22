# Auditoría de las mesas 3D · geometría (primera mitad) · 22 dic 2026

Cinco unidades: áreas poligonales, circunferencia, geometría analítica, longitud y áreas circulares, polígonos regulares.
Capturas en `/tmp/claude-0/s/505738692566/scratchpad/aud/<unidad>/` (las `NN-*.png` son de `capturar.js`; las `x-*.png` y `hoja*.png`, de un script propio que pausa, fija los deslizadores con eventos reales y fotografía).

Resumen: ninguna mesa enseña algo falso; todos los números recalculados coinciden. Las cuatro de geometría plana (circunferencia, analítica, circulares y casi toda polígonos) viven en un plano: el 3D es decorado y, en vista oblicua, deforma justo lo que se compara (un ángulo de 90°, una circunferencia que se ve elipse). Solo dos cosas usan la profundidad de verdad: la altura sobre la cara inclinada (carpa y techo de áreas) y las losetas que se doblan en la esquina de un poliedro.

## geometria.areas-poligonales · «Superficies que se cortan» (id `superficies-3d`, pieza `geo-areas-3d`)
- Veredicto: las dos — el corte que arma el rectángulo (la idea) se lee mejor de frente, que ya es un 2D; la profundidad solo enseña algo en la carpa y el techo, donde la altura de la cara (sobre la tela) no es la altura vertical (mástil 3,2 m contra h = 4 m). En vela, cometa y mural, girar no agrega nada: el mural girado se ve de canto.
- Casos vistos: carpa, techo, vela, cometa, mural; vista «En su lugar» y «De frente»; corte en 0, 0,5 y 1; b = 6 y h = 3 · capturas abiertas: 19 · tema oscuro: sí (cometa y techo) · giro: sí (los cinco)
- Recalculado aparte:
  - carpa b = 4, h = 4: S = 4 · 4 ÷ 2 = 8 m²; mástil = 0,8 · 4 = 3,2 m (triángulo 2,4-3,2-4). La mesa muestra 8 m² y «mástil 3,2 m»: coincide. Con b = 6, h = 3: 9 m² y 2,4 m: coincide.
  - techo b = 4, h = 4: (8 + 4) ÷ 2 · 4 = 24 m²; sube 0,6 · 4 = 2,4 m: coincide. Con b = 6, h = 3: (10 + 6) ÷ 2 · 3 = 24 m², sube 1,8 m: coincide.
  - cometa 6 dm y 3 dm: 6 · 3 ÷ 2 = 9 dm²; el rectángulo final mide 1,5 por 6 = 9: coincide. Mural 6 y 3: 18 m²: coincide.
  - Retos: carpa de 10 m² sale con b · h = 20 (4 y 5); dos techos de igual área: (b + 2) · h, 6 · 4 = 8 · 3 = 24 (b = 4, h = 4 y b = 6, h = 3, como dice la pista).
- Regla 3: adelanta la Predice de la idea 4 (cometa de 90 cm por 60 cm, varillas a escuadra que no se cruzan por el medio). El caso «Cometa» es el mismo objeto con la misma condición, su lectura escribe «S = b · h ÷ 2» y el corte la arma como medio rectángulo: descarta las tres opciones falsas (5 400, «no se puede: no es un rombo», 1 350). Los números de la Predice no se alcanzan (b y h llegan a 6 dm), pero el método sí. En menor grado, el mural muestra «S = b · h» con h a escuadra, que es lo que pregunta la Predice de la idea 3 (marco torcido); ahí la mesa no muestra el lado inclinado como número tentador. Ver «Preguntas abiertas».
- Problemas:
  - [media] Regla 3 con la cometa (arriba) — corregido: no (decisión de Gerson; recomendación al final).
  - [media] En la cometa, las varillas llevan las letras «b» y «h» (rótulos y deslizadores), y la unidad las llama d₁ y d₂ (regla de las ideas 3 y 4, tabla `letras`: b es la base y h la altura). `nucleo/areas3d.js:88` — corregido: no (los deslizadores «b» y «h» son comunes a los cinco casos; cambiar solo el rótulo dejaría la figura distinta del control; va junto con la decisión de la cometa).
  - [baja] Carpa «De frente»: el rótulo «mástil 3,2 m» queda en la punta de la línea carmín de h = 4 m (el mástil punteado queda detrás de la cara) y parece nombrarla; el rótulo de h sale atenuado detrás de las piezas — corregido: no (posición de rótulos de la pieza; propuesta: esconder «mástil» en la vista de frente o correrlo al pie).
  - [baja] Mural «En su lugar»: «b = 4 m» y «h = 4 m» quedan juntos abajo, sobre la escalera y la maceta; se leen, pero lejos del lado vertical que nombra b — corregido: no (pulido).
- Lista para aprobar tal cual: no (falta decidir la cometa; lo demás es pulido)
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/areas-poligonales/hoja1.png` (cometa de frente en corte 0, 0,5 y 1, con la lectura «S = 6 · 3 ÷ 2 = 9 dm²»)
- No miré: los retos 2 a 5 jugados en el navegador (los revisé en el código y con cuentas); las capturas oscuras de carpa, vela y mural; `05-vista-en-su-lugar.png`; la lupa y el pellizco; un celular real; las otras tres mesas de la unidad (2D).

## geometria.circunferencia · «La circunferencia en cinco lugares» (id `circunferencia-3d`, pieza `geo-circunferencia-3d`)
- Veredicto: 2D — los cinco teoremas (inscrito = mitad del arco, radio ⟂ tangente, flecha, tangentes iguales, tangente exterior) viven en el plano de la circunferencia, y la vista oblicua deforma justo los ángulos que se comparan (el anfiteatro se mira a 48° de inclinación; los 90° de la carreta no se ven a escuadra). Desde una vista fija de frente no se pierde nada; el único giro con algo de sentido es el del helado (el par de tangentes da la vuelta a la bola), y eso no lo pide ninguna idea.
- Casos vistos: anfiteatro, carreta, puente, helado, faja; «Medida» en 1, 3 y 5 en los cinco · capturas abiertas: 25 · tema oscuro: sí (anfiteatro y faja) · giro: sí (los cinco)
- Recalculado aparte:
  - puente: flecha = r − √(r² − 12²). r = 15: 15 − 9 = 6 m; r = 12: 12 m; r = 37: 37 − 35 = 2 m. La mesa: 6, 12 y 2 m: coincide.
  - helado: VT = 3 ÷ tan(α/2). 60°: 5,196; 80°: 3,575; 40°: 8,24. La mesa: 5,2, 3,6 y 8,2 cm: coincide.
  - faja: √(130² − (r₁ − 20)²). r₁ = 70: 120; r₁ = 98: 104; r₁ = 20: 130. La mesa: 120, 104 y 130 cm: coincide.
  - anfiteatro: arco 80°, 120° y 40° dan 40°, 60° y 20° desde P: coincide. Carreta: 90° con pendiente 0° y 20°: coincide.
- Regla 3: no adelanta. Predice 1 (cuerdas a igual distancia del centro), 2 (Pitot) y 4 (ángulo semiinscrito) preguntan cosas que la mesa no muestra: el puente tiene la cuerda fija, no hay cuadrilátero circunscrito y el anfiteatro solo muestra el inscrito, que es lo que ya enseña el Juega de la idea 4.
- Problemas:
  - [media] Faja con «Medida» en 1 (dos poleas de 20 cm, el destino del reto 6): el rótulo «r₁ = 20 cm» tapaba la polea izquierda, su radio y la escuadra en T₁ — corregido: sí (`nucleo/circunferencia3d.js`: con r₁ menor que 40 el rótulo va a la izquierda de la polea; vuelto a capturar con Medida 1 y 2, de frente y girado).
  - [baja] El control «Medida» muestra 1 a 5, sin unidad ni significado; el valor real (80°, 15 m…) solo sale en la lectura — corregido: no (es el diseño del control; propuesta: que el valor mostrado sea la medida del caso).
  - [baja] En el puente, «Movimiento» solo mueve un bote: no cambia nada de la geometría — corregido: no (decorado; propuesta: que el bote marque algo, o avisarlo en la consigna).
  - [baja] Helado: en algunos instantes de la vuelta los rótulos T, S y O quedan uno sobre otro (el plano de las tangentes se ve de canto) — corregido: no (dura un instante; `03-helado.png`).
  - [baja] Reto 1: «con la misma medida» se refiere al control «Medida»; puede leerse como «el mismo ángulo» — corregido: no (se entiende con la pista).
- Lista para aprobar tal cual: sí, con el arreglo de la faja (si se queda en 3D); el veredicto pide pasarla a 2D
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/circunferencia/faja-k1-zoom.png` (antes) y `hoja5.png` (después)
- No miré: los retos jugados en el navegador (los seis revisados en el código y con cuentas: 60° pide arco 120°, media circunferencia pide r = 12, tangentes menores que 4 cm solo con 80°, tramo = d con poleas iguales); las capturas oscuras de carreta, puente y helado; la lupa; un celular real; las otras mesas de la unidad.

## geometria.geometria-analitica · «Lugares en el plano cartesiano» (id `lugares-3d`, pieza `geo-analitica-3d`)
- Veredicto: 2D — todo ocurre en el plano cartesiano (distancia, pendiente, punto medio, circunferencia, parábola) y la propia mesa lo admite con el botón «De frente… como en tu cuaderno»; en la vista «El lugar» la circunferencia del aspersor se ve como elipse (y la unidad enseña la elipse en la idea 6) y los catetos Δx y Δy se acortan distinto. Desde la vista fija de frente no se pierde nada de la idea; se pierde el edificio.
- Casos vistos: dron, carretera, puente, aspersor, antena; vista «El lugar» y «De frente»; Q en (4; 2), (2; 2), (2; 4), (3; 2), (5; 3), (6; 1), (6; 4) · capturas abiertas: 21 · tema oscuro: sí (aspersor y antena) · giro: sí (los cinco)
- Recalculado aparte:
  - dron A(−2; −1), Q(4; 2): d² = 6² + 3² = 45, d ≈ 6,71. Q(2; 2): 4² + 3² = 25, d = 5. La mesa: 6,71 y 5: coincide.
  - carretera A(−4; 0): Q(4; 2) da 2 ÷ 8 = 0,25; Q(2; 4) da 4 ÷ 6 ≈ 0,67: coincide.
  - puente A(−4; −1): Q(4; 2) da M(0; 0,5); Q(3; 2) da M(−0,5; 0,5): coincide.
  - aspersor C(1; 0): Q(4; 2) da r² = 13, r ≈ 3,61; Q(6; 4) da 41, r ≈ 6,4: coincide.
  - antena x² = 4py: Q(4; 2) da p = 2, F(0; 2), QF = QD = 4; Q(6; 1) da p = 9, QF = √(36 + 64) = 10; Q(2; 4) da p = 0,25, QF = 4,25; Q(5; 3) da p = 25/12 ≈ 2,08, QF ≈ 5,08: coincide.
- Regla 3: no adelanta más de lo que ya muestra el Juega. Aviso: el caso inicial de la antena, Q(4; 2) con F(0; 2), es justo la parábola de la Predice de la idea 5 («¿dónde está el foco de x² = 8y?», respuesta (0; 2), y su texto de acierto cita el punto (4; 2)). La mesa no escribe la ecuación, así que no la responde sola; el Juega de la idea 5 ya muestra «x² = 8y» con el foco arrastrable. Las Predice 1 (reparto 1 : 2), 2 (recta vertical) y 4 (completar cuadrados) no salen en la mesa: Δx nunca es 0 y el aspersor solo da la forma canónica, igual que el Juega de la idea 4.
- Problemas:
  - [baja] Reto 1, texto de acierto: preguntaba «¿Hay otro lugar para Q?» y en la mesa no lo hay (con x de 2 a 6 e y de 1 a 4, la única distancia 5 es Q(2; 2)): mandaba a buscar algo que no existe; además decía «catetos 3 y 4» cuando la figura muestra Δx = 4 y Δy = 3 — corregido: sí (`contenido/teoria/geometria/geometria-analitica.js`: «Con catetos 4 y 3, la hipotenusa mide 5: es el triángulo 3, 4 y 5.»).
  - [baja] El caso inicial de la antena coincide con la Predice de la idea 5 (arriba) — corregido: no (el inicio de x e y es común a los cinco casos; propuesta: iniciar y en 1, que da foco en (0; 4) y deja los demás casos con números limpios: M(0; 0), m = 0,125).
  - [baja] La lectura va toda en tinta y la figura tiene Δx naranja, Δy turquesa y d o r carmín: el color no une figura y lectura — corregido: no (las demás lecturas de la unidad tampoco llevan color; propuesta: colorear los dos sumandos y el resultado).
  - [baja] Antena: «QF = QD ≈ 5,08 · foco a 2,08 del vértice»: el primer número lleva «≈» y el segundo, también redondeado, no — corregido: no (pulido; propuesta: «foco a casi 2,08»).
  - [baja] Encuadre en los extremos: con Q(6; 4) y «De frente», la circunferencia del aspersor toca el borde de arriba; con Q(6; 1), el rótulo «F(0; 9)» de la antena queda pegado al borde — corregido: no (`nucleo/analitica3d.js:87`, escala fija 0,33 del aspersor; propuesta: escala según r).
- Lista para aprobar tal cual: sí como mesa (números y retos bien); el veredicto pide 2D, que aquí ya existe a medias en «De frente»
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/geometria-analitica/hoja1.png` (aspersor hecho elipse en «El lugar» y el dron «De frente», que es la figura del cuaderno) y `hoja3.png` (extremos)
- No miré: los retos 2 a 5 jugados en el navegador (revisados con cuentas: pendiente 0,5 con Q(2; 3) o Q(4; 4); torre en cruce con x par e y impar; mismo radio con Q(2; 2) y Q(3; 1); foco a 1 con Q(2; 1) o Q(4; 4)); el reto 1 sí se cumplió en el navegador; las capturas oscuras de dron, carretera y puente; `05-vista-el-lugar.png`; la prueba `contenido/teoria/teoria.test.js` (esta unidad no tiene prueba propia; solo comprobé que el archivo carga); las otras mesas de la unidad.

## geometria.longitud-y-areas-circulares · «Cinco cosas redondas» (id `redondos-3d`, pieza `geo-redondos-3d`)
- Veredicto: 2D — cada medida vive en un plano: la rueda se entiende de perfil, la pizza, la cabra y la pista desde arriba, y el canto de la colchoneta es su corte; la vista oblicua vuelve elipses los círculos y no deja comparar largos. Desde una vista fija (de perfil o en planta) no se pierde nada; lo que da el 3D es reconocer el objeto.
- Casos vistos: rueda, pizza, colchoneta, cabra atada, pista; avance en 0 y 1; r = 2, 5 y 6; R = 8 y 10 · capturas abiertas: 18 · tema oscuro: sí (pizza y cabra) · giro: sí (los cinco)
- Recalculado aparte:
  - rueda r = 3: 2π · 3 = 6π ≈ 18,85 cm; r = 6: 12π ≈ 37,7 cm. La mesa: 18,8 y 37,7: coincide.
  - colchoneta r = 3, R = 8: π(64 − 9) = 55π cm²; largo = 55π ÷ 2 ≈ 86,4 cm. r = 2, R = 10: 96π y 48π ≈ 150,8 cm. La mesa: 55π y 86; 96π y 151: coincide.
  - cabra, cuerda 3 m: ¾ · 9π = 6,75π m². Cuerda 6 m: ¾ · 36π + 2 · ¼ · 4π = 29π. Cuerda 2 m: 3π. La mesa: 6,75π, 29π y 3π: coincide.
  - pista: 2π(8 − 3) = 10π ≈ 31,4 m; 2π(8 − 6) = 4π ≈ 12,6 m; 2π(10 − 2) = 16π ≈ 50,3 m: coincide. Pizza r = 5: 25π dm²: coincide.
- Regla 3: no adelanta más de lo que ya muestran los Juega. La rueda («una vuelta: 2πr») es el mismo juego de la idea 1, y su Predice pide 50 vueltas con el radio; la corona de la colchoneta la muestra el Juega de la idea 4 (pileta y vereda con su área en la lectura); la pizza no da el largo del arco de una tajada (Predice 3) y las lúnulas (Predice 5) no están en la mesa.
- Problemas:
  - [baja] Reto 1, texto de acierto: decía «con 5 cm de radio, unos 31,4 cm» también cuando el alumno lo lograba con r = 6 (37,7 cm) — corregido: sí (`contenido/teoria/geometria/longitud-y-areas-circulares.js`: «Una vuelta avanza el borde, 2πr: con 5 cm de radio ya son unos 31,4 cm.»).
  - [baja] El control «R» no cambia nada en rueda, pizza y cabra — corregido: no (la consigna ya avisa: «en la colchoneta y la pista también cambia R»; propuesta: atenuar R en esos casos, que depende de `app/teoria.js`).
  - [baja] Colchoneta al empezar (avance 0): los rótulos «r» y «R» caen sobre el canto del rollo, que es lo que hay que mirar, y el rollo queda pegado al borde izquierdo — corregido: no (pulido; `x-colch-2-10-ini.png` dentro de `hoja3.png`).
  - [baja] La lectura de la cabra da solo el resultado («Pasto: S = 6,75π m²»), sin decir que son tres cuartos de círculo — corregido: no (lo dice el reto 4 al cumplirse; propuesta: «¾ · π · 3²»).
- Lista para aprobar tal cual: sí (si se queda en 3D); el veredicto pide 2D
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/longitud-y-areas-circulares/hoja1.png` (los cinco casos: en todos, lo que se mide está en un plano que la cámara mira de lado)
- No miré: los retos 2 a 5 jugados en el navegador (revisados con cuentas; el 1 sí se cumplió con r = 6); `x-pista-2-10-med.png` (la tomé y no la abrí); las capturas oscuras de rueda, colchoneta y pista; la lupa; un celular real; las otras mesas de la unidad.

## geometria.poligonos-regulares · «Cuatro objetos y su centro» (id `poligonos-3d`, pieza `geo-poligonos-3d`)
- Veredicto: las dos — radio, apotema y lado viven en el plano del polígono (el lápiz se entiende de perfil; la tuerca y la glorieta, en planta), pero las losetas que se doblan hasta cerrar la esquina de un poliedro no existen en plano: ahí la profundidad es la idea (el hueco de 360° − k · ángulo se vuelve esquina). Desde una vista fija se pierde solo eso.
- Casos vistos: lápiz, tuerca y llave, glorieta, losetas; n = 3, 5, 6 y 8; ℓ = 1, 2 y 3; k = 3, 4 y 5; avance 0, 0,16, 0,5 y 1 · capturas abiertas: 30 · tema oscuro: sí (lápiz y glorieta) · giro: sí (los cuatro, y el icosaedro)
- Recalculado aparte:
  - hexágono ℓ = 2: R = 2, a = √3 ≈ 1,73; llave 2a ≈ 3,46 cm; piso 6 · 2 · 1,732 ÷ 2 ≈ 10,39 m². La mesa: 2, 1,73, 3,46 y 10,39: coincide.
  - octógono ℓ = 3: a = 1,5 ÷ tan 22,5° ≈ 3,62; R = 1,5 ÷ sen 22,5° ≈ 3,92; piso 8 · 3 · 3,621 ÷ 2 ≈ 43,46 m²; llave ≈ 7,24 cm: coincide.
  - triángulo ℓ = 3: R = √3 ≈ 1,73, a ≈ 0,87; ℓ = 1: piso √3 ÷ 4 ≈ 0,43 m²: coincide. Pentágono ℓ = 2: R ≈ 1,70, a ≈ 1,38: coincide.
  - losetas: 3 · 120° = 360°; 5 · 60° = 300° (hueco 60°, icosaedro); 3 · 108° = 324° (dodecaedro); 4 · 120° = 480°, caben 3; 3 · 135° = 405°, caben 2: coincide.
- Regla 3: no adelanta. La Predice 1 (sombrilla de 10 varillas, 72°) no se alcanza (n llega a 8 y la mesa no muestra el ángulo entre radio y lado). La Predice 2 (octógono de lado 4 m, unos 77 m²) no sale: ℓ llega a 3 m; la glorieta muestra R, a y el área, igual que el Juega de la idea 2.
- Problemas:
  - [media] Los rótulos de R, a y ℓ iban sin unidad («R = 2») y la unidad cambia con el objeto (cm, m, dm): no se sabía qué medía cada número — corregido: sí (`nucleo/poligonos3d.js`: cada rótulo lleva su unidad, «R = 2 cm», «a ≈ 1,73 m», «ℓ = 2 dm»; vuelto a capturar los cuatro objetos y los casos más apretados: no se pisan).
  - [media] Reto 1 (lápiz parado en una arista): con «avance» en 0,48 la lectura ya decía «Centro a 2 cm» y el reto no se cumplía (pedía más de 0,9995 · R); pausando a mano, la ventana era de 0,14 s — corregido: sí (`contenido/teoria/geometria/poligonos-regulares.js`: el reto vale desde que la lectura muestra el radio, con el mismo redondeo; la pista ahora dice «Pausa y lleva «avance» a 0,5: ahí el lápiz se apoya en una sola arista.»; comprobado en el navegador con avance 0,5).
  - [baja] Fuera de escala sin aviso: un lápiz de lado 2 cm mide 4 cm de grueso, y una glorieta de 3 lados de 1 m tiene 0,43 m² (la persona no cabe: `x-glorieta-3-1.png` en `hoja3.png`) — corregido: no (propuesta: avisar en la consigna que el lápiz está agrandado, y en la glorieta empezar ℓ en 2 m o multiplicarlo).
  - [baja] «avance» no mueve nada en las losetas cuando no hay hueco o no caben (por ejemplo el caso inicial, 3 hexágonos), y «k» solo sirve en las losetas — corregido: no (la consigna avisa lo de k; propuesta: pausar el avance en esos casos).
  - [baja] Con losetas triangulares dobladas, los tres rótulos tapan la esquina que se cierra — corregido: no (pulido; `hoja6.png`).
  - [baja] La tuerca queda con la caja de herramientas y el mango cortados por el borde del cuadro — corregido: no (encuadre de la pieza).
- Lista para aprobar tal cual: sí, con los dos arreglos hechos
- Mejor captura para mostrar el problema (si hay): `/tmp/claude-0/s/505738692566/scratchpad/aud/poligonos-regulares/hoja1.png` (antes, sin unidades) y `hoja5.png` (después)
- No miré: los retos 2 a 6 jugados en el navegador (revisados con cuentas: piso de más de 40 m² solo con n = 8 y ℓ = 3; sin hueco con 6 triángulos, 4 cuadrados o 3 hexágonos; poliedro con (3; 3), (3; 4), (3; 5), (4; 3) y (5; 3)); cubo, tetraedro y octaedro en pantalla (vi icosaedro y dodecaedro); las capturas oscuras de tuerca y losetas; la lupa; un celular real; las otras mesas de la unidad.

## Preguntas abiertas

### areas-poligonales: el caso «Cometa» y la Predice de la idea 4

Qué encontré:
- La Predice está en `contenido/teoria/geometria/areas-poligonales.js`, idea 4 «Trapecio y cuadrilátero cualquiera» (líneas 1850 a 1864): una cometa con varillas a escuadra de 90 cm y 60 cm que no se cruzan por el medio; respuesta 2 700 cm² (la mitad del producto). Las opciones falsas son el producto entero (5 400), «no se puede: no es un rombo» y un cuarto (1 350).
- La mesa es la primera del laboratorio y se abre desde el atajo «Laboratorio» sin haber pasado por la idea 4. Su caso «Cometa» tiene la misma condición (varillas a escuadra, cruce a 0,65 de la larga, no al medio), la lectura escribe «S = 4 · 4 ÷ 2 = 8 dm²» y el corte voltea dos piezas hasta armar un rectángulo de media varilla corta por la varilla larga. Quien lo ve sabe que es la mitad del producto y que no hace falta que sea rombo: la Predice queda respondida en el método, aunque sus números (9 dm por 6 dm) no se alcancen con los deslizadores (el código ya lo cuidó: comentario de la línea 2295).
- La rama `origin/mesa7/areas-poligonales` no existe en este repo; los mensajes de los cuatro commits de la mesa no hablan del tema.
- Además, la cometa llama «b» y «h» a las varillas, y la unidad las llama d₁ y d₂.

Opciones:
1. Dejarlo: la mesa es exploración libre (excepción del 15 nov a la regla 3) y los números no coinciden. En contra: el encargo de esta auditoría pide que la mesa no deje ver la respuesta de una Predice, y aquí se ve el método entero.
2. Cambiar la lectura (por ejemplo, solo «S = 8 dm²»): no alcanza. Con 4 y 4 dando 8, y con el corte a la vista, el alumno igual deduce la mitad del producto.
3. Moverlo después de la Predice: sería lo ideal, pero hoy ninguna mesa esconde un caso según el avance del alumno; habría que agregarlo en `app/teoria.js`.
4. Quitar el caso: limpio para la regla 3, pero se pierde el único corte que voltea piezas y hay que rehacer el reto 4.
5. Volver rombo la cometa de la mesa (que las varillas se crucen por el medio de las dos): el rombo por sus diagonales ya lo da la regla de la idea 3, que el alumno pasa antes que la idea 4, de modo que la mesa repetiría algo ya enseñado y la Predice conservaría su pregunta («¿y si no se cruzan por el medio?», con la opción «no se puede: no es un rombo» todavía viva).

Mi recomendación: la opción 5, y en el mismo cambio rotular las varillas d₁ y d₂. Es el cambio más chico que deja la mesa completa (cinco casos, cinco retos, el volteo) y devuelve a la Predice algo que predecir. Toca `nucleo/areas3d.js` (el cruce en 0,5 en vez de 0,65, los rótulos y el texto alternativo), sus casos de prueba y el nombre del caso si se quiere («Cometa de rombo»). Si Gerson prefiere que la mesa no toque para nada el semiproducto antes de la idea 4, entonces la opción 4 (quitar el caso y cambiar el reto 4 por otro del mural o la vela). No hice ninguno de los dos cambios.

### Avisos menores que también son de Gerson (no venían como pregunta)
- geometria-analitica: el caso inicial de la antena es la misma parábola de la Predice de la idea 5. Propuesta barata: iniciar «y de Q» en 1.
- Las mesas de circunferencia, geometría analítica y longitud y áreas circulares salen con veredicto 2D. En analítica el 2D ya está a medias (botón «De frente»); en las otras dos habría que hacerlo.
