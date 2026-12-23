# Informe del grupo `fisica-b` (revisión de Mesas 1 a 6, 22 dic 2026)

Cinco mesas 3D de física y, más rápido, la mesa vieja `flechas-espacio`. Cada una se jugó en la app real con `herramientas/revision/jugar.js` (pasada completa antes de tocar nada) y, después de los cambios, con un script propio de Playwright que mueve los controles y saca capturas de la figura (`/tmp/claude-0/s/085848463552/scratchpad/rev/v2/`). Capturas de antes: `/tmp/claude-0/s/085848463552/scratchpad/rev/{magnetismo,optica,tablero,induccion,vectores,flechas}/`. Capturas de después: `/tmp/claude-0/s/085848463552/scratchpad/rev/v2/` (prefijos `mag-`, `opt-`, `ind-`, `v3-`, `v4-`).

Cuatro avisos que valen para las cinco:

- **Regla 3 y el laboratorio.** La pestaña «Laboratorio» no se bloquea: se abre antes de responder las Predice. Estas mesas practican justo las ideas de su unidad, así que quien entra antes ve el fenómeno que la Predice pregunta. No es un cambio chico de rótulo: en casi todos los casos lo que adelanta es un caso entero de la mesa (por ejemplo «Dos cables, sentidos opuestos»). El bloqueo «tras predecir» solo existe para los Ejemplos, en `app/teoria.js`, fuera de mis archivos. **Propuesta:** que el laboratorio (o los casos de una mesa que llevan `ideas`) se abra recién cuando el alumno respondió la Predice de esas ideas, igual que los Ejemplos. Hasta decidir eso, en cada mesa anoto qué Predice adelanta y dónde.
- **Retos que se dan por logrados solos.** La app evalúa el reto al tocar un control, con los valores de ese instante. Si la mesa reajusta valores en su `montar` (óptica) o el tiempo corre solo (inducción, `flechas-espacio`), a veces sale «Lo lograste» sin que el alumno haya hecho lo que pide el reto. Mitigué el caso de óptica en mis archivos; la causa está en `app/teoria.js`. **Propuesta:** evaluar el reto después de que `montar` reajuste, y en los retos de «pausa» exigir que la animación esté en pausa.
- **Celular echado.** `echado-claro-00.png` (780 × 360) muestra la cabecera de la unidad, la barra de mesa y solo el borde superior de la figura. La página no se rompe, pero la escena echada no se puede juzgar desde esa captura; depende de la cáscara (`app/`).
- **Errores de JS:** ninguno de la app en las seis corridas. En óptica `jugar.js` dio un `TimeoutError` propio al querer tocar el control θ, que está oculto fuera de «Dos espejos» (es del arnés).

---

## fisica.magnetismo · «Imanes, cables y cargas» (id `imanes-cables-cargas`, pieza `fis-campo-3d`)
- Recomendación: **va con mejoras** (las chicas ya aplicadas) — la física y los sentidos están bien y el 3D aporta de verdad; queda sin resolver que adelanta tres Predice.
- Qué aporta el 3D: **necesario** — las líneas alrededor del cable, la espira y el solenoide son círculos en planos perpendiculares a la corriente, y la hélice del electrón solo existe en el espacio; en plano hay que recurrir a puntos y aspas.
- Jugada: casos vistos cable, espira, solenoide, imán, dos cables (iguales y opuestos), electrón en el campo (θ = 0°, 45°, 60°, 90°), corriente 2, 6 y 10 A, sentido «Así» y «Al revés» · capturas abiertas 25 (17 de antes, 8 de después) · oscuro sí · computadora sí · girada sí · echado sí (solo cabecera)
- Recalculado aparte (script propio, `/tmp/claude-0/s/085848463552/scratchpad/chk-campo.js`, y a mano):
  - Cable a 2 cm, B = μ₀I/(2πr): 2, 6 y 10 A → 20, 60 y 100 μT; la mesa muestra 20, 60 y 100 μT. Coincide.
  - Espira de 3 cm, B = μ₀I/(2R): 6 A → 126 μT; la mesa, 126 μT. Coincide (2 A: 42; 10 A: 209).
  - Solenoide de 20 vueltas en 8 cm, B = μ₀NI/L: 6 A → 1,885 mT; la mesa, 1,88 mT. Coincide. Reto 2 («15 veces» el de la espira): 1,885/0,126 = 15. Coincide.
  - Dos cables a 4 cm, F/L = μ₀I²/(2πd): 2, 6 y 10 A → 0,02; 0,18 y 0,5 mN/m; la mesa, lo mismo. Coincide.
  - Bobinas del electrón (dos de 50 vueltas, radio 5 cm, separadas 5 cm) con 6 A → 5,395 mT; la mesa, 5,4 mT. Coincide.
  - Electrón con v = 1,2·10⁷ m/s: r = m·v·sen θ/(e·B) → 1,265 cm a 90° y 1,095 cm a 60°; la mesa, 1,26 y 1,09 cm. Coincide (trunca en vez de redondear el segundo: 1,095 → 1,09).
  - Reto 1 («cuatro veces el campo de la Tierra»): 100/25 = 4. Coincide. El 25 μT de la Tierra es el valor que trae la unidad; no lo contrasté con una fuente externa.
  - Sentidos (mano derecha): corriente hacia arriba → líneas antihorarias vistas desde arriba y brújulas tangentes, sumadas al campo de la Tierra; imán: líneas de N a S por fuera y brújulas con ellas; corrientes iguales se atraen, opuestas se repelen; electrón (carga negativa) con B hacia arriba gira antihorario visto desde arriba y la F apunta al centro. Todo correcto.
- Regla 3: **adelanta** tres Predice.
  - Idea 6 (dos cables con corrientes opuestas → «se alejan»): el caso «Dos cables, sentidos opuestos» muestra las flechas F hacia afuera y la lectura dice «se repelen»; el reto 6 lo pide.
  - Idea 4 (carga que se mueve paralela al campo → no hay fuerza): con θ = 0° la lectura dice «sin fuerza, el electrón sigue recto» y el reto 4 lo pide. Además la idea 4 no figura en las ideas de la mesa.
  - Idea 2 (invertir la corriente): «Al revés» muestra el mismo B con las líneas en sentido contrario (con otro número que la Predice).
- Se entiende sin profesor: **a medias** — la consigna y la lectura se entienden; confunde el control «Sentido de la corriente» en el caso del imán (voltea los polos, no hay corriente) y que la figura es chica en 360 px.
- Problemas:
  - [alta] Adelanta las Predice de las ideas 6, 4 y 2 (arriba) — corregido: no (son casos enteros de la mesa, no un rótulo; propuesta: bloqueo por idea en `app/teoria.js`, ver aviso general).
  - [media] El rótulo de la corriente quedaba fijo en «I = 6 A» aunque el alumno pusiera 2 o 10 A (`nucleo/kit/piezas/fis-campo-3d.js`, `mover`) — corregido: sí (el rótulo de cada cable se actualiza con `h.moverEtiqueta` en cada pintada; después: «I = 2 A» con «B = 20 μT»).
  - [media] En los dos cables con 6 A o menos, el rótulo «F» tapaba la flecha corta (`nucleo/campo3d.js:316-317`) — corregido: sí (el rótulo baja a `zF − 1,05`; la flecha se ve entera).
  - [media] En el electrón, el rótulo «electrón» pisaba «F» y «v», y después «r = 1,26 cm» (`fis-campo-3d.js`, `campo3d.js`) — corregido: sí (el nombre va centrado bajo la bolita y el radio se rotula más abajo, bajo el círculo).
  - [media] En el imán, el control se llama «Sentido de la corriente» con «Así / Al revés» y lo que hace es voltear norte y sur (`contenido/teoria/fisica/magnetismo.js:2539`) — corregido: no (la etiqueta del control es fija para toda la mesa; propuesta: apagar el control en el caso «imán» con su motivo, o llamarlo «Sentido» a secas).
  - [baja] El comentario de cabecera del motor decía bobinas de 100 vueltas y 4 cm; el código usa 50 vueltas, radio 5 cm (`nucleo/campo3d.js`) — corregido: sí (solo el comentario).
  - [baja] El radio a 60° se muestra 1,09 cm y la cuenta da 1,095 — corregido: no (es redondeo de coma flotante; no cambia nada que el alumno use).
- Mejoras que quedan por hacer: decidir el bloqueo por Predice; la etiqueta del control en el imán; agrandar un poco el encuadre en celular (las brújulas se ven muy chicas).
- Capturas clave: antes `…/rev/magnetismo/cel-claro-23-i-min.png` (I = 6 A con B = 20 μT) y `…/rev/magnetismo/cel-oscuro-15-caso-carga.png` (rótulos pisados); después `…/rev/v2/mag-01-cable-I2.png`, `…/rev/v2/mag-03-iguales-6A.png`, `…/rev/v2/v3-carga-90.png`.
- No miré: la escena echada más allá de la cabecera; «Pista» y «Muéstrame» solo en los retos 1 y 2 (funcionan: «Muéstrame» deja B = 100 μT); los retos 3 a 6 no los logré a mano en la app, solo leí su condición; el valor 25 μT del campo terrestre contra una fuente; lector de pantalla.

## fisica.optica-geometrica · «La vela y sus imágenes» (id `vela-imagenes`, pieza `fis-optica-3d`)
- Recomendación: **va con mejoras** (ya aplicadas las chicas) — cuentas y signos correctos en los nueve casos; adelanta la Predice de la idea 4.
- Qué aporta el 3D: **de contexto, con dos casos donde es necesario** — el cono de rayos que sale de la llama y se junta en la pantalla y las imágenes de «Dos espejos» se entienden mejor en el espacio; el trazado de rayos principales de lentes y espejos vive igual de bien en 2D.
- Jugada: casos vistos espejo plano, cóncavo, espejo de aumento, retrovisor, lupa, proyector, lente divergente, pecera, dos espejos (60° y 45°), dₒ y f en sus extremos, objeto en el foco · capturas abiertas 26 (20 de antes, 6 de después) · oscuro sí · computadora sí · girada sí · echado sí (solo cabecera)
- Recalculado aparte (1/f = 1/dₒ + 1/dᵢ, m = −dᵢ/dₒ, a mano):
  - Proyector, dₒ = 15, f = 10 → dᵢ = 30 cm, m = −2 (real, invertida); la mesa, «dᵢ = 30 cm, m = −2: real, invertida». Coincide.
  - Cóncavo, dₒ = 25, f = 10 → dᵢ = 16,7 cm, m = −0,67; la mesa, lo mismo. Coincide.
  - Espejo de aumento y lupa, dₒ = 6, f = 10 → dᵢ = −15 cm, m = 2,5 (virtual, derecha); la mesa, lo mismo. Coincide.
  - Retrovisor y divergente, f = −10: con dₒ = 20 → −6,7 cm, m = 0,33 (antes); con dₒ = 15 → −6 cm, m = 0,4 (ahora); la mesa, lo mismo. Coincide.
  - Proyector con f = 15, dₒ = 20 → dᵢ = 60 cm, m = −3; la mesa, lo mismo. Coincide.
  - Pecera, n = 1,33: 32/1,33 = 24,1 cm y 40/1,33 = 30,1 cm; la mesa, 24,1 y 30,1. Coincide.
  - Dos espejos, 360/θ − 1: 60° → 5 y 45° → 7; la mesa, 5 y 7. Coincide.
  - Objeto en el foco: «rayos paralelos, no hay imagen». Correcto.
- Regla 3: **adelanta** la Predice de la idea 4 («objeto más cerca que el foco de un espejo cóncavo» → virtual, derecha y más grande, detrás): el caso «Espejo de aumento» arranca ahí y la lectura dice «dᵢ = −15 cm, m = 2,5: virtual, derecha». De la idea 3 (espejo plano) solo se ve el principio, con otros números. Ideas 1, 2, 5 y 6: no adelanta.
- Se entiende sin profesor: **a medias** — la lectura dice todo (real o virtual, derecha o invertida), pero en 360 px los rayos, la vela y la imagen quedan chicos y la imagen virtual del retrovisor es pálida.
- Problemas:
  - [alta] Adelanta la Predice de la idea 4 — corregido: no (es un caso entero; mismo bloqueo que propongo arriba).
  - [alta] «Muéstrame» del reto 2 (imagen tres veces más alta) terminaba mostrando otra cosa: la app ponía el caso que cumple y el `montar` de la mesa le reescribía dₒ y f con los valores de partida del caso; quedaba «dᵢ = −15 cm, m = 2,5: virtual» con el cartel «Lo viste con ayuda» (`contenido/teoria/fisica/optica-geometrica.js:621-626`) — corregido: sí (los valores de partida solo se ponen cuando el toque fue en el control «Caso»; después: «dᵢ = 60 cm, m = −3: real, invertida»). «Volver al inicio» sigue dando el proyector de partida.
  - [media] Falso «Lo lograste» del reto 1 (imagen real del mismo tamaño) al pasar de Retrovisor o Lente divergente a Lupa, Proyector o Cóncavo: por un instante quedaba dₒ = 20 = 2f (`nucleo/optica3d.js:49,52`) — corregido: sí, mitigado (esos dos casos parten ahora de dₒ = 15; comprobé en la app que Retrovisor → Lupa y Divergente → Proyector ya no lo dan por logrado). La causa de fondo está en `app/` (aviso general).
  - [media] Los rótulos «F» quedaban sobre la llama y sobre «imagen real / imagen virtual» (`nucleo/kit/piezas/fis-optica-3d.js:504`) — corregido: sí (van bajo el eje, junto a la marca del foco).
  - [baja] «imagen real», dᵢ y la pantalla aparecen desde el inicio, antes de que la luz llegue — corregido: no (cambia la coreografía de la pieza; propuesta: mostrarlos cuando los rayos terminan de llegar).
  - [baja] El reto 2 solo se logra con f = 15 y dₒ = 20 (única combinación con m ≤ −3 que cabe en el riel) — corregido: no (es posible y «Muéstrame» ahora lo enseña; propuesta: pedir «al menos 2,5 veces»).
  - [baja] «dₒ» y «dᵢ» se rozan en algunas vistas giradas; en el retrovisor «dᵢ = −6 cm» queda corto bajo el espejo — corregido: no (pulido).
- Mejoras que quedan por hacer: bloqueo por Predice; imagen virtual más visible en el retrovisor; rótulos de la imagen al llegar la luz.
- Capturas clave: antes `…/rev/optica/pc-claro-21-caso-proyector.png` (falso logro) y `…/rev/v2/opt-muestrame2.png` (Muéstrame mostrando otra cosa); después `…/rev/v2/v3-opt-muestrame2.png`, `…/rev/v2/opt-00-entrada.png`, `…/rev/v2/opt-retrovisor.png`.
- No miré: el control θ con el arnés (lo moví con mi script, 45° y 60°, no los demás valores); un caso guardado y vuelto a abrir después de mi cambio de `montar` (lo razoné por el código, no lo jugué); retos 3 a 6 logrados a mano; la escena echada; lector de pantalla.

## fisica.corriente-y-circuitos · «El tablero de los focos» (id `tablero-focos`, pieza `fis-tablero-3d`)
- Recomendación: **va con mejoras** — cuentas correctas en los seis circuitos y al quemar focos; el 3D aquí es adorno y la topología de los circuitos mixtos cuesta leerla en celular.
- Qué aporta el 3D: **viviría mejor en 2D** — el tablero es plano y girarlo no revela nada; lo que enseña (cargas que circulan, brillo de cada foco, qué se apaga) se ve igual o mejor en un esquema plano con el mismo movimiento.
- Jugada: casos vistos un foco, dos en serie, dos en paralelo, uno y dos en paralelo, luces de Navidad, una casa; 1 a 4 pilas; foco 1 y foco 2 quemados · capturas abiertas 13 (11 de antes, 2 de después) · oscuro sí · computadora sí · girada sí · echado sí (solo cabecera)
- Recalculado aparte (a mano; 4 pilas = 6 V, focos de 6 Ω):
  - Un foco: I = 1 A, Req = 6 Ω, P = 6 W; la mesa, lo mismo. Coincide. Con 1 pila (1,5 V): 0,25 A y 0,38 W. Coincide.
  - Dos en serie: 0,5 A, 12 Ω, 1,5 W cada uno; la mesa, lo mismo. Coincide.
  - Dos en paralelo: 2 A, 3 Ω, 6 W cada uno. Coincide.
  - Uno y dos en paralelo: Req = 6 + 3 = 9 Ω, I = 0,67 A, P₁ = 2,67 W, P₂ = P₃ = 0,67 W, V₁ = 4 V; la mesa, lo mismo. Coincide.
  - Luces de Navidad (seis en serie): 36 Ω, 0,17 A, 0,17 W cada uno, V₁ = 1 V. Coincide.
  - Una casa (tres en paralelo): 2 Ω, 3 A, 6 W cada uno. Coincide.
  - Foco quemado: en serie I = 0 y V₁ = 6 V (toda la tensión cae en el corte); en el mixto con el foco 2 quemado, P₃ = 1,5 W; en la casa, 2 A y los otros siguen igual. Coincide.
  - Las cargas se mueven en sentido convencional, de + a − por fuera de la pila.
- Regla 3: **adelanta a medias** la Predice de la idea 3 («otro foco igual en paralelo → el doble de corriente»): se ve comparando «Un foco» (1 A) con «Dos en paralelo» (2 A), con otros números. Las demás, no.
- Se entiende sin profesor: **a medias** — «Un foco», serie, paralelo y Navidad se leen solos; en «Uno y dos en paralelo» y «Una casa» los cables en perspectiva a 360 px no dejan ver qué está en serie con qué.
- Problemas:
  - [media] La lectura separaba con «·» («I = 0,5 A · Req = 12 Ω · P₁ = 1,5 W»), que en esta unidad es el signo de multiplicar (`contenido/teoria/fisica/corriente-y-circuitos.js`, lectura de `mesaTablero`) — corregido: sí (ahora «I = 0,5 A; Req = 12 Ω; P₁ = 1,5 W»).
  - [media] La topología de los dos circuitos con ramas no se distingue en celular — corregido: no (es rediseño; propuesta: pasarla a 2D como esquema, o al menos separar más las ramas y marcar los nudos).
  - [media] Idea 3 adelantada a medias — corregido: no (bloqueo por Predice).
  - [baja] «P₁» y «P₂» se rozan en serie y los rótulos se pisan en vistas giradas — corregido: no (pulido; con la vista inicial se leen).
  - [baja] V y ε comparten naranja — corregido: no (está documentado en la pieza como decisión: las dos son tensiones).
  - [baja] Con «Un foco», elegir «El foco 2» quemado no hace nada y no avisa — corregido: no (propuesta: apagar esa opción con su motivo).
- Mejoras que quedan por hacer: decidir si esta mesa pasa a 2D (es la candidata más clara de mis cinco); topología de los mixtos; opción «El foco 2» con un solo foco.
- Capturas clave: después `…/rev/v2/v3-tab-entrada.png` y `…/rev/v2/v3-tab-mixto.png` (lectura con punto y coma); la topología difícil, `…/rev/tablero/` (capturas de «Uno y dos en paralelo» y «Una casa» en `cel-claro`).
- No miré: «Muéstrame» del reto 1 (no lo ofrece: es un reto de casos guardados, solo da pista); retos 3 a 5 logrados a mano; el reto 1 guardando de verdad los dos casos; la escena echada; lector de pantalla.

## fisica.induccion-electromagnetica · «Donde nace la corriente» (id `donde-nace-3d`, pieza `fis-induccion-3d`)
- Recomendación: **va con mejoras** — signos de Lenz y números correctos en los seis montajes; es la mesa que más Predice adelanta (cuatro).
- Qué aporta el 3D: **de contexto** — el imán entrando a la bobina, el generador que gira y el núcleo del transformador ganan con volumen; la varilla sobre rieles y la espira que cruza el campo son figuras planas que vivirían igual en 2D.
- Jugada: casos vistos imán y bobina (entrando, quieto dentro, saliendo), varilla sobre rieles, espira que cruza (entra, dentro, sale), generador, transformador (100, 200 y 400 vueltas), con batería (cerrar, corriente fija, abrir) · capturas abiertas 19 (11 de antes, 8 de después) · oscuro sí · computadora sí · girada sí (tapada en parte por el galvanómetro) · echado sí (solo cabecera)
- Recalculado aparte (script propio, `/tmp/claude-0/s/085848463552/scratchpad/chk-ind.js`):
  - Varilla: ε = B·L·v = 0,15·v → 0,45 V con v = 3 m/s; la mesa, 0,45 V. Coincide (reto 4).
  - Espira que cruza: ε = N·B·L·v → 2 V con v = 2 m/s y 200 vueltas; la mesa, −2 V al entrar, 0 V dentro («Φ no cambia») y +2 V al salir. Coincide.
  - Generador: pico N·B·A·ω con B = 0,1 T, A = 36 cm², ω = 5π·v → 2,262 V con v = 2 y 200 vueltas, 4,52 V con 400; la mesa, 2,26 y 4,52 V. Coincide.
  - Transformador: Vs = 220·Ns/200 → 110, 220 y 440 V; la mesa, lo mismo. Coincide.
  - Imán: ε = −N·dΦ/dt comprobada con derivada numérica del Φ del motor; coincide en signo y valor (−0,72 V entrando, +1,55 V saliendo en los instantes capturados, 0 V quieto dentro).
  - Batería: pulso negativo al cerrar, 0 V con la corriente fija y pulso positivo y mayor al abrir. Coincide con el motor.
  - Lenz: polo N entrando → la bobina le pone una cara N («cara N: repele»); saliendo → «cara S: atrae»; varilla con B hacia abajo → corriente antihoraria vista desde arriba; espira entrando con B hacia arriba → horaria. Todo correcto.
- Regla 3: **adelanta** cuatro Predice.
  - Idea 2 (imán quieto dentro de la bobina → no hay corriente): reto 1 y lectura «ε = 0 V; Φ no cambia».
  - Idea 3 (el polo N se aleja → la bobina lo atrae): rótulo «cara S: atrae».
  - Idea 4 (varilla que se detiene → foco apagado): con v = 0 la lectura lo dice.
  - Idea 6 (transformador con batería → 0 V): el caso «Con batería» con la corriente fija.
- Se entiende sin profesor: **a medias** — cada montaje se entiende, pero son seis fenómenos distintos en una mesa y el signo de ε (por qué negativo al entrar) no se explica en ningún lado.
- Problemas:
  - [alta] Adelanta las Predice de las ideas 2, 3, 4 y 6 — corregido: no (son casos y rótulos centrales de la mesa; bloqueo por Predice).
  - [media] La lectura separaba con «·» y mostraba Φ con otros decimales que el rótulo de la figura (`contenido/teoria/fisica/induccion-electromagnetica.js`, `lecturaTaller`) — corregido: sí (punto y coma, y Φ con los mismos decimales que el rótulo: «Φ = 0,027 mWb; ε = −0,72 V»).
  - [media] En el transformador, «220 V alterna» tapaba «Np = 200» (`nucleo/induccion3d.js:367`) — corregido: sí (va donde va «12 V continua» en el caso de la batería; los dos se leen).
  - [media] El reto 1 («Pausa con el imán quieto dentro…») se da por logrado al tocar cualquier control mientras el imán está dentro, sin pausar; lo vi en computadora y con mi script (`induccion-electromagnetica.js:696`) — corregido: no (el reto no recibe el estado de pausa; propuesta en el aviso general).
  - [media] En los caminos abiertos (bobina del imán) las cargas rebotan en los extremos en vez de seguir: cerca de cada punta algunas van contra el sentido de la corriente (`nucleo/induccion3d.js:81-94`, `cargasEn`) — corregido: no (lo leí en el código y no lo distinguí con seguridad en las capturas quietas; propuesta: que las cargas de un camino abierto salgan por un extremo y entren por el otro).
  - [baja] El reto 4 (0,45 V) y el del transformador no traen pista propia: sale la genérica «Cambia un control a la vez…» — corregido: no (propuesta: «Sube la velocidad hasta 3 m/s» y «Prueba con la mitad de vueltas»).
  - [baja] Varios rótulos se rozan en vistas giradas y el galvanómetro tapa la bobina al girar — corregido: no (pulido).
- Mejoras que quedan por hacer: bloqueo por Predice; reto de pausa; cargas en caminos abiertos; pistas propias; una línea que diga por qué ε cambia de signo.
- Capturas clave: antes `…/rev/v2/ind-trafo-100.png` (rótulos pisados); después `…/rev/v2/v3-trafo.png`, `…/rev/v2/ind-iman-entra2.png` («cara N: repele»), `…/rev/v2/ind-iman-sale.png` («cara S: atrae»), `…/rev/v2/ind-entra-entra.png`.
- No miré: el movimiento en vivo (solo capturas quietas en instantes elegidos), así que el rebote de las cargas y el sentido de giro de las cargas en la animación no los vi moverse; el generador en más de un instante; retos 2, 3 y 6 logrados a mano; la unidad no tiene prueba propia (`induccion-electromagnetica.test.js` no existe), solo `node --check`; la escena echada; lector de pantalla.

## fisica.vectores · «Cinco lugares con flechas» (id `lugares-3d`, pieza `fis-vectores-3d`)
- Recomendación: **va con mejoras** (ya aplicadas) — cuentas correctas en los cinco lugares y en los productos; adelanta una Predice.
- Qué aporta el 3D: **necesario** — tres componentes de un salón, un dron que avanza, dobla y sube, y tres vientos a 120° no caben en el plano; la diagonal de la caja y A × B perpendicular al piso solo se ven girando.
- Jugada: casos vistos salón, dron, poste, dos sogas, andamio; mirar suma, componentes y «ángulo y productos» · capturas abiertas 24 (16 de antes, 8 de después) · oscuro sí · computadora sí · girada sí · echado sí (solo cabecera)
- Recalculado aparte (a mano):
  - Salón: √(7,5² + 5² + 3²) = 9,5 m; parcial con dos flechas, 9,01 m; la mesa, 9,5 y 9,01. Coincide.
  - Dron: 50 y 20 m en el piso y 20 m hacia arriba → R = 70 m; tras dos tramos, 67,08 m; la mesa, 70 m y 67,08 m. Coincide.
  - Poste: tres vientos de 500 N → 1 200 N hacia abajo; parcial con dos, 854 N; la mesa, lo mismo. Coincide.
  - Dos sogas: 50 N y 30 N a 60° → √(2500 + 900 + 1500) = 70 N; la mesa, 70 N. Coincide.
  - Andamio: tres diagonales de cara de 2,83 m → 6,93 m; la mesa, 6,93 m. Coincide.
  - Productos: salón A·B = 0 y |A × B| = 7,5·5 = 37,5 m², θ = 90°; dron A·B = 800, |A × B| = 600 m², θ = 36,9°; andamio A·B = 4, |A × B| = 6,93 m². La mesa, lo mismo. Coincide.
- Regla 3: **adelanta** la Predice de la idea 4 (dos vectores a 90° → A·B = 0): el salón en «Ángulo y productos» muestra «θ = 90°» y «A·B = 0», con otros módulos. De la idea 3 (3 N y 4 N a 90°) solo se ve el principio.
- Se entiende sin profesor: **sí** — las flechas llegan de a una, la lectura cuenta «Van 2 de 3 flechas; suma parcial…» y los objetos se reconocen.
- Problemas:
  - [media] En el andamio, las esquinas llevaban letras A, C, F, H, G y las flechas también se llaman A, B y C: «A» y «C» nombraban dos cosas, y las letras se pisaban con los rótulos (`nucleo/kit/piezas/fis-vectores-3d.js:246`) — corregido: sí (se quitaron las letras de las esquinas; ningún texto de la mesa las usaba).
  - [media] En «Dos sogas» la figura quedaba muy chica y A, B, R y θ se amontonaban (`nucleo/vectores3d.js:59`) — corregido: sí (la cámara de ese lugar se acerca, `acerca: 0,76`; los cuatro rótulos se leen en claro y oscuro).
  - [media] En «Ángulo y productos», «área = 37,5 m²» quedaba tapada por «θ = 90°» (`fis-vectores-3d.js:373`) — corregido: sí (el rótulo del área va al 90 % de la diagonal del paralelogramo).
  - [alta] Adelanta la Predice de la idea 4 — corregido: no (bloqueo por Predice).
  - [baja] En el dron, «B = 20 m» y «C = 20 m» se rozan en celular (en computadora se leen bien) — corregido: no (pulido).
  - [baja] R y A × B usan el mismo violeta; nunca aparecen juntos — corregido: no (es la decisión de color de la unidad: violeta es «el resultado»).
- Mejoras que quedan por hacer: bloqueo por Predice; rótulos del dron en celular.
- Capturas clave: antes `…/rev/vectores/cel-oscuro-15-caso-cubo.png` (letras de esquina), `…/rev/vectores/pc-claro-12-caso-fuerzas.png` (sogas chicas), `…/rev/vectores/cel-claro-24-t-max.png` (área tapada); después `…/rev/v2/v4-pc-cubo.png`, `…/rev/v2/v4-oscuro-sogas.png`, `…/rev/v2/v4-salon-prod.png`.
- No miré: el poste en «Ángulo y productos» después de mis cambios; retos 3 a 6 logrados a mano («Pista» y «Muéstrame» sí en los retos 1 y 2: funcionan); la escena echada; lector de pantalla.

### fisica.vectores · «Flechas en el espacio» (id `flechas-espacio`, pieza `fis-espacio-3d`) — pasada rápida, solo el color
- A × B quedó en **violeta** (`c-f`) en los tres sitios: la flecha y el paralelogramo en la figura, el rótulo «A × B» y la pista del reto («la flecha violeta de A⃗ × B⃗»); en la lectura, A va en naranja y B en turquesa y el resultado no lleva color. `nucleo/fisica3d.js:46-49` usa `c-f` para la flecha y la cara. No quedó verde suelto en esta mesa: los `c-d` que siguen en `fisica3d.js` son de otras escenas (F, Φ, λ, g). Coincide con la mesa nueva (`lugares-3d`), donde A × B también es violeta.
- Dos cosas que vi de paso, sin corregir (la mesa no era de revisión completa):
  - [media] El reto 1 («Arma una A que mida justo 3…») sale «Lo lograste» sin hacer nada: A en z sube y baja sola y, al tocar cualquier control cuando pasa por 2, se cumple (`…/rev/flechas/texto.txt`, captura `cel-claro-02-ver-comp-inicio.png`). Mismo origen que el aviso general.
  - [baja] La lectura llega a mostrar «A = √(4 + 1 + 3,98) = 3» (redondea el resultado y no el sumando) y el rótulo «Ax» tapa la «x» del eje.
- No miré: nada más de esta mesa (cuentas, retos 2 a 5, computadora en detalle).
