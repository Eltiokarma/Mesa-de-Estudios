# Informe del grupo `geometria-trigo` (revisión de Mesas 1 a 6, 22 dic 2026)

Siete mesas 3D (cuatro de geometría, tres de trigonometría) y una pasada rápida a la mesa vieja «La varilla y el diedro». Cada una se jugó en la app real con `herramientas/revision/jugar.js` (pasada completa antes de tocar nada) y, después de cada cambio, con un script propio de Playwright (`…/rev/gt/paso.js`: fija controles, toca botones, gira y captura). Las capturas están en `/tmp/claude-0/s/085848463552/scratchpad/rev/<unidad>/` y las de después en `/tmp/claude-0/s/085848463552/scratchpad/rev/gt/`.

Avisos que valen para todas:

- **Regla 3 y el laboratorio.** La pestaña «Laboratorio» se abre sin haber respondido las Predice. Tres de estas mesas muestran justo la respuesta de una Predice porque esa respuesta es el corazón de la mesa (Euler al cortar una esquina, la esfera que ocupa 2/3 del cilindro, el área que se cuadruplica). Eso no se arregla con un cambio chico en la mesa: lo decide quien coordina (bloquear la mesa hasta responder la Predice de sus ideas, en `app/`, o cambiar la Predice).
- **Celular echado (780 × 360).** La captura solo muestra la cabecera de la unidad, la barra de mesa y un borde de la figura. La página no se rompe, pero ahí no se puede juzgar la mesa. Depende de `app/`, no lo toqué.
- **«Muéstrame» en celular.** En «Del papel al cono» mi script no pudo tocar «Muéstrame» en celular (el botón queda debajo de la figura fija al hacer scroll automático); en computadora sí funcionó. Lo tomo como límite de mi script, no como falla comprobada de la app.
- No hubo errores de JavaScript en ningún `texto.txt`.

Pruebas corridas al final (todas juntas): `node --test` sobre `nucleo/torno3d`, `geo-torno-3d`, `nucleo/prismas3d`, `geo-corte-3d`, `nucleo/solidos3d`, `geo-espacio-3d`, `geo-esquinas-3d`, `geometria-del-espacio.test.js`, `poliedros.test.js`, `circunferencia-trigonometrica.test.js`, `trig-noria-3d`, `plantillas/circunferencia-trig/motor.test.js`, `nucleo/dandelin3d`, `trig-dandelin-3d`, `nucleo/enrollar3d`, `trig-enrollar-3d` y `longitud-de-arco-y-sector.test.js`: **231 pruebas, 231 pasan, 0 fallan**. Además pasé las siete unidades por `Teoria.problemas(def)` (el validador de formato, sin correr `teoria.test.js`): 0 problemas en las siete. No existen `solidos-de-revolucion.test.js`, `prisma-y-piramide.test.js` ni `conicas.test.js`.

---

## geometria.poliedros · «Corta las esquinas» (id `esquinas-3d`, pieza `geo-esquinas-3d`)
- Recomendación: **va con mejoras** — las cuentas están bien en todos los casos y el 3D es necesario, pero la mesa muestra tal cual la respuesta de la Predice de la idea 2 (y la de la idea 1). Eso lo tiene que decidir quien coordina; no lo cambié.
- Qué aporta el 3D: **necesario** — para contar las caras nuevas y los vértices hay que girar: desde una vista fija los cortes de atrás no se ven y el conteo no se puede comprobar.
- Jugada: casos vistos los 10 sólidos, con 0, 1, algunas y todas las esquinas, corte de 10 % a 50 % · capturas abiertas unas 45 (de 104) · oscuro sí · computadora sí · girada sí · echado sí
- Recalculado aparte (script propio `…/rev/euler.js`, con fórmulas mías: con q < 50 %, V′ = V − k + Σgrados, A′ = A + Σgrados, C′ = C + k; al 50 %, V′ = V − k + aristas tocadas):
  - 495 casos (10 sólidos, k de 0 a todas, q de 10 a 50): 0 diferencias con el motor y C + V = A + 2 en todos.
  - Cubo, 1 esquina: 7 caras, 10 vértices, 15 aristas → la mesa muestra 7, 10, 15, coincide.
  - Cubo, 8 esquinas al 30 %: 14, 24, 36; al 50 %: 14, 12, 24 → coincide.
  - Tetraedro, 4 esquinas al 50 %: 8, 6, 12 (un octaedro) → coincide. Dodecaedro e icosaedro, todas al 50 %: 32, 30, 60 → coincide.
  - Reto 5 (cubo con 4 cortes): 10, 16, 24 → la pista dice lo mismo, coincide.
- Regla 3: **adelanta la Predice de la idea 2** («A un jabón con forma de cubo se le corta una esquina… ¿Cómo queda?» → 7 caras, 10 vértices y 15 aristas): el cubo es el sólido de partida, al primer toque la lectura dice 7, 10 y 15, y el reto 1 («Corta el cubo hasta que tenga 10 vértices», bien «8 − 1 + 3 = 10. Y 7 + 10 = 15 + 2») lo repite. **También adelanta la de la idea 1** (aristas del prisma hexagonal → 18): con «Prisma hexagonal» la lectura muestra 8 caras + 12 vértices = 18 aristas + 2. Las de las ideas 3 y 4 (bipirámide no regular; varilla de 17 cm) no se ven.
- Se entiende sin profesor: sí — tocar una esquina la corta y la lectura cuenta; se sabe qué hacer al abrir.
- Problemas:
  - [alta] La mesa muestra la respuesta de las Predice de las ideas 2 y 1 (lectura y reto 1; `contenido/teoria/geometria/poliedros.js`, mesa `esquinas-3d`) — corregido: no (es lo que la mesa enseña; cambiar el sólido de partida y el reto 1 solo lo tapa a medias, porque el cubo sigue en la lista. Propuesta: bloquear la mesa hasta responder las Predice de las ideas 1 y 2, en `app/`; o cambiar la Predice de la idea 2 por un sólido que la mesa no tenga).
  - [baja] Si se elige otro sólido menos de unos 320 ms después de tocar «Vista inicial», la cámara se queda con la distancia del sólido anterior: la pirámide cuadrada sale cortada arriba y el tetraedro queda chico (celular y computadora, claro y oscuro). Lo reproduje con `…/rev/gt/race.js` (con 0 ms se corta, con 400 ms no) — corregido: no (es de `nucleo/kit/vivo3d.js`; propuesta: que la transición de «Vista inicial» apunte a la distancia vigente o se cancele al cambiar de clave).
  - [baja] «caras» va en naranja en la lectura, pero en la figura solo las caras nuevas son naranjas — corregido: no (pulido; decidir si la lectura pinta «caras» en tinta).
- Mejoras que quedan por hacer: decidir lo de la Regla 3; la carrera de «Vista inicial» en vivo3d.
- Capturas clave: `…/rev/poliedros/cel-claro-00-entrada.png`, `…/rev/gt/race.png` (la carrera), `…/rev/p1.png` a `…/rev/p8.png` (tiras de lo abierto).
- No miré: «Pista» ni «Muéstrame» en esta mesa; las 59 capturas que no abrí (sobre todo extremos de sólidos repetidos y oscuro de computadora salvo la entrada); el arrastre con dos dedos y la lupa.

## geometria.solidos-de-revolucion · «El torno» (id `torno-3d`, pieza `geo-torno-3d`)
- Recomendación: **va con mejoras** (dos ya aplicadas) — fórmulas y números bien; queda sin resolver que la mesa muestra el 2/3 de la Predice de la idea 4.
- Qué aporta el 3D: **necesario** — el barrido de la figura plana alrededor del eje es justo lo que el dibujo plano no deja ver; al girar la vista se entiende que el sólido es de revolución y se ve la parte barrida.
- Jugada: casos vistos rectángulo, triángulo, semicírculo, trapecio, rectángulo separado del eje y semielipse, con θ de 22,5° a 360° y r, h en sus extremos · capturas abiertas unas 30 · oscuro sí · computadora sí · girada sí · echado sí
- Recalculado aparte (a mano):
  - Cono r = 1,5, h = 2: V = π·2,25·2/3 = 3π/2; A total = π·1,5·2,5 + 2,25π = 6π → la mesa muestra 3π/2 y 6π, coincide.
  - Esfera r = 1,5: V = 4π·3,375/3 = 9π/2; A = 9π → coincide.
  - Tronco r = 2, h = 3 (radio menor 1): V = π·3·(4 + 2 + 1)/3 = 7π; A ≈ 14,49π → coincide.
  - Tubo r = 3, h = 4: V = 27π; A = 99π/2 → coincide. Rectángulo r = 2, h = 3 a 22,5°: V = 3π/4 → coincide.
  - Pappus en el motor: centroide del trapecio a 7r/18 del eje, verificado a mano.
- Regla 3: **adelanta la Predice de la idea 4** («¿Qué fracción del volumen del cilindro ocupa la esfera?» → 2/3): la lectura dice «esfera · V = …: 2/3 del cilindro», la probeta tiene marcas de 1/3 y 2/3 y el reto 3 lo pregunta y lo responde. La de la idea 2 (cono r = 3, h = 4, área lateral → 15π) la adelantaba el «bien» del reto 4: **corregido**. Las demás (63π, 216°, 20π, 24π de Pappus) no se ven.
- Se entiende sin profesor: a medias — en computadora sí; en celular la figura queda chica y los rótulos se enciman al girar.
- Problemas:
  - [alta] La lectura, la probeta y el reto 3 muestran el 2/3 de la Predice de la idea 4 — corregido: no (la comparación con el cilindro es el diseño de la mesa; propuesta: bloquear hasta responder esa Predice, o cambiar la Predice de la idea 4 por otra comparación).
  - [alta] El reto 4 («Arma un cono completo cuya área total sea 24π», bien «r = 3 y h = 4 dan g = 5: base 9π y lateral 15π») daba el 15π de la Predice de la idea 2 — corregido: sí (ahora pide 6π: «r = 1,5 y h = 2 dan g = 2,5: base 2,25π y lateral 3,75π»; en la grilla solo ese caso da 6π; `contenido/teoria/geometria/solidos-de-revolucion.js:838`).
  - [media] El rótulo de la probeta decía «V = ≈ 0,31» (dos signos) y usaba «V» para la fracción, no para el volumen de la lectura — corregido: sí (ahora dice «1/9 del cilindro», «2/3 del cilindro», «todo el cilindro» o «vacía»; `nucleo/kit/piezas/geo-torno-3d.js:46` y `:224`).
  - [media] En celular la figura queda chica (la distancia es fija para que quepa h = 6) y los rótulos r, h y θ se pisan entre sí y con el tirador cuando θ pasa por delante — corregido: no (no es un cambio chico: pide que la distancia dependa de r y h, y mover r y h fuera del recorrido de θ).
  - [baja] La lectura dice «esferoide achatado/alargado», término que el temario no usa — corregido: no (propuesta: «elipse girada: sólido achatado/alargado»; decidir).
- Mejoras que quedan por hacer: Regla 3 de la idea 4; encuadre y rótulos en celular.
- Capturas clave: `…/rev/gt/tor1a.png` y `…/rev/gt/tor1b.png` (probeta después del cambio), `…/rev/t1.png` a `…/rev/t5.png`.
- No miré: el reto 4 nuevo jugado en la app (lo comprobé con el motor sobre la grilla, no tocando los controles); «Muéstrame»; las capturas de computadora en oscuro salvo la entrada.

## geometria.prisma-y-piramide · «El prisma que se corta» (id `prisma-corte`, pieza `geo-corte-3d`)
- Recomendación: **va** (con el arreglo de rótulos ya aplicado) — las áreas, los volúmenes y las secciones coinciden con mis cuentas en los ocho sólidos y no adelanta ninguna Predice.
- Qué aporta el 3D: **necesario** — la sección de un plano inclinado (el hexágono del cubo, el trapecio del tronco) no se adivina desde una vista; y el despliegue pasa del sólido al plano, que es lo que el alumno tiene que imaginar.
- Jugada: casos vistos los 8 sólidos, armados y desplegados, con el corte a varias alturas e inclinaciones · capturas abiertas unas 30 · oscuro sí · computadora sí · girada sí · echado sí
- Recalculado aparte (a mano):
  - Volúmenes: cubo 8; ladrillo 9,6; prisma triangular 3√3 ≈ 5,2; hexagonal ≈ 6,5; oblicuo 8 (igual que el cubo, Cavalieri: la sección a media altura mide 4 en los dos); pirámide 6; pirámide hexagonal ≈ 5,07; tronco 7 → la mesa muestra lo mismo en los ocho.
  - Áreas lateral/total al desplegar: cubo 16/24; ladrillo 16/28; triangular 18/21,46; hexagonal 15/20,2; oblicuo 18/26; pirámide 15/24; pirámide hexagonal 13,08/18,92; tronco 18,25/23,25 → coincide en los ocho.
  - Secciones: hexágono del cubo 3√3 ≈ 5,2 → 5,2; cubo con el plano a 80°: 4,06 → 4,06; trapecio del tronco a 75°: mi integral da 4,659 → 4,66. Coincide.
- Regla 3: no adelanta — las Predice usan otros números (96 cm³, 13 cm, 60, 56, 60 cm³, 1/8). El tronco de la mesa da 7 y el reto de la pirámide habla del área de la sección (1/4), no del volumen (1/8).
- Se entiende sin profesor: sí.
- Problemas:
  - [media] El rótulo del área de la sección tapaba «h = …» (prisma triangular, hexagonal y pirámide hexagonal) y «arista 2,5» del oblicuo — corregido: sí (`h` sube a media regla y «arista» baja a un quinto de la arista; `nucleo/kit/piezas/geo-corte-3d.js:280` y `:286`).
- Mejoras que quedan por hacer: ninguna.
- Capturas clave: `…/rev/gt/cor1a.png` a `…/rev/gt/cor1d.png` (después), `…/rev/c1.png` a `…/rev/c6.png`.
- No miré: los retos 3 a 6 con «Pista» y «Muéstrame» (probé los dos botones en los retos 1 y 2: llevan al hexágono de 5,2 y al triángulo de 3,33); el oscuro de computadora salvo la entrada.

## geometria.geometria-del-espacio · «Rectas y planos en el aula» (id `rectas-aula-3d`, pieza `geo-espacio-3d`)
- Recomendación: **va** (con dos arreglos ya aplicados) — los ángulos y las distancias coinciden con mis cuentas; queda un adelanto parcial y menor de la idea 1.
- Qué aporta el 3D: **necesario** — dos rectas que se cruzan solo se distinguen de dos que se cortan al girar; desde una vista fija AC y EF parecen tocarse.
- Jugada: casos vistos las 7 situaciones con el aula de 6 × 4 × 3 y con largo, ancho y alto en sus extremos · capturas abiertas unas 35 (de 78) · oscuro sí · computadora sí · girada sí · echado sí
- Recalculado aparte (a mano, aula de 6 × 4 × 3):
  - Se cruzan: φ = arctan(4/6) ≈ 33,69°, AE = 3 m → coincide. Con 6 × 3 × 4: arctan(3/6) ≈ 26,57°, AE = 4 m → coincide.
  - Sombra: θ = arctan(3/√52) ≈ 22,59°, AC ≈ 7,21 m, GC = 3 m → coincide. Con 6 × 3 × 4: 30,81°, 6,71 m, 4 m → coincide.
  - Paralelas: AH = √(16 + 9) = 5 m → coincide. Tres perpendiculares: EB = √(36 + 9) ≈ 6,71 m → coincide. Diedro: arctan(3/4) ≈ 36,87° → coincide. Se cortan: ≈ 45,18° → coincide.
- Regla 3: adelanto parcial de la idea 1 («¿Qué ángulo forma la varilla con c?» → 90°): la situación «perpendicular al piso» dice «AE ⟂ piso; 90° con AB, AC y AD». Es el mismo hecho con otro objeto, no la misma pregunta. Las demás (8,66 m; 13 m; 12 cm; 2√2 cm; 70°) no se ven.
- Se entiende sin profesor: sí.
- Problemas:
  - [media] Los rótulos de las medidas iban sin unidad («AH = 5») y la lectura con unidad («AH = 5 m») — corregido: sí (se agregó « m» a AH, AE, GC, sombra AC y EB; `nucleo/kit/piezas/geo-espacio-3d.js:84-109`, y los dos textos esperados de `geo-espacio-3d.test.js:67` y `:69`).
  - [media] El reto 6 («En «paralelas», separa AB y HG justo 5 m») venía cumplido con las medidas de partida (ancho 4, alto 3) — corregido: sí (ahora pide «…justo 5 m en un aula más alta que ancha»; con ancho 4 y alto 3 no se cumple y con ancho 3 y alto 4 sí, comprobado en la app; `contenido/teoria/geometria/geometria-del-espacio.js:2254`).
  - [media] «perpendicular al piso» muestra «90° con AB, AC y AD», cerca de la Predice de la idea 1 — corregido: no (no es la misma pregunta; si se quiere cerrar, quitar ese caso obliga a tocar la lectura y `enPiso` del motor; lo dejo a decisión).
  - [baja] En «se cortan» con largo 3 el rótulo φ queda atenuado detrás de E; a los 350 ms de «se cruzan», «copia de EF» pisa φ y B, y se acomoda al terminar la entrada — corregido: no (pulido).
  - [baja] EB va en naranja y AH, AE y GC en turquesa, aunque todas son distancias — corregido: no (en «tres perpendiculares» EB es la recta que se estudia; decidir si se unifica).
- Mejoras que quedan por hacer: ninguna obligatoria.
- Capturas clave: `…/rev/gt/x3.png` (después: rótulos con « m» y reto 6), `…/rev/a1.png` a `…/rev/a6.png`.
- No miré: «Pista» y «Muéstrame» de los retos 1 a 5; las 43 capturas que no abrí.

### Mesa vieja «La varilla y el diedro» (id `varilla-diedro-3d`), pasada `--rapido`
- No queda verde suelto: la varilla y sus extremos van en naranja, el ángulo (α, φ) en carmín, la altura y PH en turquesa, la arista y la sombra en tinta; la cara horizontal del diedro tiene un tinte turquesa. Coinciden figura, rótulo y lectura en lo que abrí (6 capturas: entrada clara y oscura, varilla girada, diedro de frente y girado, echado).
- Cuentas: sombra = 2·cos 30° ≈ 1,73 y altura = 1; PH = 2·sen 60° ≈ 1,73. Coinciden.
- [baja] La lectura no trae unidades ni nombra el ángulo («sombra ≈ 1,73; altura = 1; 30°»); el rótulo H va en tinta en «varilla» y en turquesa en «diedro»; «φ» roza «arista» en el diedro. No lo toqué (el encargo era solo comprobar colores).
- No miré: extremos de los deslizadores, computadora, retos.

## trigonometria.circunferencia-trigonometrica · «La noria» (id `noria`, pieza `trig-noria-3d`)
- Recomendación: **va con mejoras** — los valores están todos bien, pero es la mesa donde el 3D menos aporta y en «Notables» la lectura casi nunca muestra un notable mientras gira sola.
- Qué aporta el 3D: **de contexto** — la circunferencia trigonométrica es plana y la mesa se lee mejor de frente; al girar la vista las flechas de seno y coseno se acortan en pantalla y los rótulos se enciman. Lo que suma es la noria como objeto reconocible, no la profundidad. Viviría igual o mejor en 2D.
- Jugada: casos vistos los 5 (Seno y coseno, Signos, Notables, Vueltas, Tangente), con θ en 45°, 60°, 90°, 100°, 120°, 135°, 150°, 180°, 200°, 225°, 240°, 300°, 315°, −600° y girando sola · capturas abiertas unas 35 · oscuro sí · computadora sí · girada sí · echado sí
- Recalculado aparte (tabla mía de exactos y `Math`):
  - Los 16 notables: seno y coseno exactos, comparados uno por uno con lo que muestra la mesa (150°: 1/2 y −√3/2; 240°: −√3/2 y −1/2; 315°: −√2/2 y √2/2, vistos en captura) → coincide.
  - Tangente: 225° → 1; 120° y 300° → −√3; 90° → no existe; 100° → −5,67 → coincide.
  - Vueltas: −600° = 360°·(−2) + 120° → coincide. Girando sola: sen 669° = sen 309° ≈ −0,78 → coincide.
  - Signos: 200° → III, sen − y cos −; 180° → sobre un eje, sen 0 y cos − → coincide.
- Regla 3: no adelanta — ninguna Predice se lee en la mesa (III cuadrante con t = 4; «a la izquierda de B»; sec θ = 0,5 no existe; √3/4 m²). Explorando se puede deducir la de la idea 2 (cos 100° frente a cos 170°) y la de la idea 5 (cómo varía la tangente en el II cuadrante), pero la mesa no las dice.
- Se entiende sin profesor: a medias — «Seno y coseno», «Signos» y «Vueltas» sí; «Notables» confunde mientras gira sola.
- Problemas:
  - [media] En «Tangente», cuando |tan θ| pasa de lo que cabe en la pared (por ejemplo 60°, 100°, 120°), T y la flecha desaparecen, pero la lectura seguía diciendo «T está arriba de A» sin nada que mirar — corregido: sí (la lectura agrega «, fuera de la pared»; `contenido/teoria/trigonometria/circunferencia-trigonometrica.js:2130` y `:2158`. Sigue en 12 palabras).
  - [media] En «Notables», mientras la rueda gira sola, la lectura dice casi siempre «θ = 669°: no es notable» y el arco da varias vueltas; solo cae en un notable al mover θ con − y + — corregido: no (propuesta: que en «Notables» el giro automático salte de notable en notable o arranque en pausa; cambia el comportamiento del control, no es chico).
  - [media] Los rótulos «sen θ», «cos θ», P, θ y el valor se pisan cerca de los ejes y con ángulos chicos (por ejemplo en 150° «−√3/2» tapa «150°») — corregido: no (son cinco rótulos alrededor de un punto; pide repartirlos por cuadrante).
  - [baja] Cerca de 180° la lectura puede decir «cos θ ≈ −1» sin ser exacto — corregido: no (pulido).
- Mejoras que quedan por hacer: el giro automático de «Notables»; el reparto de rótulos; decidir si esta mesa se queda en 3D.
- Capturas clave: `…/rev/gt/x1.png` (tangente «fuera de la pared», después), `…/rev/gt/nor1a.png` a `…/rev/gt/nor1c.png`, `…/rev/p2.png` (Notables girando sola en computadora), `…/rev/n1.png` a `…/rev/n4.png`.
- No miré: arrastrar la canastilla con el dedo (solo moví θ con el control); «Muéstrame» (abrí «Pista» en el reto 2 y el reto 1 se logró en 135°); los retos 3 a 6.

## trigonometria.conicas · «Las esferas del cono» (id `esferas-dandelin`, pieza `trig-dandelin-3d`)
- Recomendación: **va** (con un arreglo ya aplicado) — la geometría es exacta y es el mejor uso del 3D del grupo; es una mesa exigente para leer en celular.
- Qué aporta el 3D: **necesario** — las esferas de Dandelin tocan el cono y el plano a la vez; sin girar no se ve por qué los puntos de contacto son los focos.
- Jugada: casos vistos los 5 cortes, con d de 0,6 a 1,2 y P en 0 %, 25 %, 50 % y girando sola · capturas abiertas unas 24 · oscuro sí · computadora sí · girada sí · echado sí
- Recalculado aparte (script propio, sin el motor: e = sen φ / sen 65°, y distancias medidas entre puntos):
  - Excentricidad: circunferencia 0; elipse 0,5517; alargada 0,7802; parábola 1; hipérbola 1,0866 → la mesa muestra 0; 0,55; 0,78; 1; 1,09, coincide.
  - Elipse d = 1: 2a = 1,16; en P al 25 %, PF₁ = PF₂ = 0,58 → coincide. Alargada: 2a = 1,69 (0,84 + 0,84) → coincide. Con d = 0,6 y 1,2: 2a = 0,70 y 1,39, e igual → coincide.
  - Hipérbola: PF₂ − PF₁ = 0,9 en todo P; en el vértice PF₁ = c − a ≈ 0,04 → coincide. Parábola: PF = PD en todo P → coincide.
  - PF₁ + PF₂ = 2a, PF₂ − PF₁ = 2a y PF = PD con error del orden de 1e-16; cada foco es el punto donde su esfera toca el plano.
- Regla 3: no adelanta — las Predice (x² = 4y; b = 3; b = 4; k = −1; ninguna curva) no se ven.
- Se entiende sin profesor: a medias — hay que saber qué es un foco; la consigna lo dice en una frase y el glosario lo cubre, pero en celular la figura es densa (cono, plano, dos esferas, columnas y seis rótulos).
- Problemas:
  - [media] Dos retos piden comparar la excentricidad («…Compara e», «…e no cambia»), pero en la elipse, la elipse alargada y la hipérbola la lectura no mostraba e (solo salía en la circunferencia y la parábola) — corregido: sí (la lectura agrega «e = 0,55», «e = 0,78», «e = 1,09»; `contenido/teoria/trigonometria/conicas.js:733-734`).
  - [media] En celular «F₁» y «P», y «PF₁», «PF₂» y «2a» se pisan según dónde esté P y cómo se gire; en la hipérbola «2a» tapa «PF₁» — corregido: no (las columnas están pegadas a propósito para comparar alturas; propuesta: poner sus rótulos arriba de cada columna).
  - [baja] La ecuación del rótulo usa decimales con coma dentro de una fracción («x²/0,58² + y²/0,48² = 1»): correcta, pero pesada de leer a 360 px — corregido: no.
- Mejoras que quedan por hacer: rótulos de las columnas.
- Capturas clave: `…/rev/gt/x2.png` (después: e en la lectura), `…/rev/d1.png` a `…/rev/d4.png`, `…/rev/conicas/pc-claro-15-caso-hiperbola.png`.
- No miré: «Pista» ni «Muéstrame» (el reto 1 se logró con P al 25 %); los retos de guardar dos casos; la lupa.

## trigonometria.longitud-de-arco-y-sector · «Del papel al cono» (id `sector-completo`, pieza `trig-enrollar-3d`)
- Recomendación: **va con mejoras** (una ya aplicada) — cuentas bien y conserva arco y área del sector; queda el reto 5, que da la respuesta de la Predice de la idea 2.
- Qué aporta el 3D: **necesario** — el papel plano se vuelve cono: el arco pasa a ser el borde de la boca y el radio pasa a ser la generatriz. Eso no existe en una vista plana.
- Jugada: casos vistos θ de 30° a 330° y r de 12 a 36 cm, con el papel plano, a medias y cerrado (barquillo, gorro, cucurucho, embudo, lámpara) · capturas abiertas unas 37 · oscuro sí · computadora sí · girada sí (dos, con mi script; `jugar.js` no gira esta mesa porque su primer control es un deslizador) · echado sí
- Recalculado aparte (a mano: s = θ·2πr/360°, boca = r·θ/360°, h = √(r² − boca²), A = θ·πr²/360°):
  - 120°, 30 cm: s = 20π, boca 10, h ≈ 28,3, A = 300π → coincide.
  - 90°, 24 cm: 12π, 6, 23,2, 144π → coincide. 240°, 30 cm: 40π, 20, 22,4, 600π → coincide.
  - 180°, 36 cm: 36π, 18, 31,2, 648π → coincide. 330°, 12 cm: 22π, 11, 4,8, 132π → coincide. 30°, 36 cm: 6π, 3, 35,9, 108π → coincide.
  - Lo del sector se conserva: la lectura sigue mostrando s y A, y el rótulo de A está sobre el papel mientras está plano.
- Regla 3: **adelanta la Predice de la idea 2** (varillas del doble: «el arco se duplica y el área se cuadruplica»): el reto 5 («Guarda dos conos del mismo ángulo: uno con cuatro veces el papel del otro», bien «El doble de radio da cuatro veces el área: r entra dos veces en A») es esa respuesta. Ese reto ya estaba igual en la mesa anterior «El abanico, libre». Las demás (2π/3 m; 400π cm²; 2 vueltas) no se ven.
- Se entiende sin profesor: sí — los objetos son reconocibles y la consigna dice qué pasa con el arco.
- Problemas:
  - [alta] El reto 5 da la respuesta de la Predice de la idea 2 — corregido: no (cambiar el factor a triple o nueve veces enseña la misma relación; propuesta: reemplazar el reto 5 por uno de alturas, por ejemplo «Guarda dos conos del mismo radio de papel: uno el doble de alto que el otro», o bloquear hasta responder la Predice. Lo decide quien coordina).
  - [media] Con el papel plano y un soporte alto (barquillo, embudo) el papel se salía del cuadro por abajo y el rótulo de s no se veía: la cámara miraba siempre a media altura del objeto armado — corregido: sí (con el papel plano la cámara mira más abajo y sube mientras se enrolla; `nucleo/kit/piezas/trig-enrollar-3d.js:143` y `:313`). Con 90°/24 cm, 240°/30 cm y 180°/36 cm ya entra entero; con 30°/36 cm todavía se corta la punta del papel.
  - [baja] En la lámpara plana (330°, 36 cm) «r = 36 cm» pisa «θ = 330°» — corregido: no (pulido).
  - [baja] La lectura dice «2π · 10 cm» sin nombrar que 10 cm es el radio de la boca; el rótulo «radio de la boca» aparece recién con el cono cerrado — corregido: no (la lectura ya está en 12 palabras).
- Mejoras que quedan por hacer: el reto 5; el encuadre del barquillo con r = 36 cm.
- Capturas clave: `…/rev/gt/x1.png` (antes: papel fuera de cuadro), `…/rev/gt/x5.png` y `…/rev/gt/x6.png` (después), `…/rev/gt/sec1a.png`, `…/rev/gt/sec1b.png`, `…/rev/s1.png`, `…/rev/s2.png`.
- No miré: «Muéstrame» en celular (mi script no pudo tocarlo; en computadora funcionó en los retos 1 y 2, que llevaron a bocas de 12 y 20 cm); los retos 3 a 6 jugados; el encuadre nuevo en computadora y en oscuro (solo lo vi en celular claro).
