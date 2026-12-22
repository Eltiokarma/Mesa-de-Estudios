# Informe del grupo `quimica-a` (revisión de Mesas 1 a 6, 22 dic 2026)

Seis mesas 3D de química. Cada una se jugó en la app real con `herramientas/revision/jugar.js` (pasada completa antes de tocar nada, y una pasada `--rapido` después de los cambios). Las capturas están en `/tmp/claude-0/s/085848463552/scratchpad/rev/<unidad>/` (antes) y en `/tmp/claude-0/s/085848463552/scratchpad/rev/quimica-a/despues-<unidad>/` (después). Las capturas se abrieron en hojas de contacto (varias por imagen, a tamaño real), también en `…/rev/quimica-a/`.

Tres avisos que valen para las seis:

- **Regla 3 y el laboratorio.** La pestaña «Laboratorio» no está bloqueada: se puede abrir antes de responder las Predice. Cada una de estas mesas practica justamente una idea de la unidad, así que quien entra antes ve el fenómeno que la Predice de esa idea pregunta. En cada mesa anoto qué Predice toca y si la respuesta se ve **al abrir** o solo **si el alumno arma ese caso**. Lo primero lo corregí donde era un cambio chico (enlace); lo segundo es de la arquitectura (habría que cerrar el laboratorio de una idea hasta responder su Predice, en `app/teoria.js`, que no me toca).
- **Celular echado.** La captura `echado-claro-00.png` solo muestra la cabecera de la unidad y el borde de la figura (780 × 360 no alcanza para más). Sirve para ver que la página no se rompe, no para juzgar la escena echada.
- **«Pista» y «Muéstrame»** no los toqué en la app. Los retos los comprobé aparte con un script de Node (`…/rev/quimica-a/retos.js`) que corre `logrado` de cada reto sobre el valor de inicio y sobre toda la grilla de controles (o su `testigo`): ninguno viene cumplido y todos se pueden lograr.

---

## quimica.geometria-molecular · «Arma la molécula» (id `arma-molecula`, pieza `quim-regiones-3d`)
- Recomendación: **va con mejoras** (ya aplicadas) — la ciencia está bien y es la mesa donde el 3D más aporta; la lectura decía la forma final junto a un ángulo de paso.
- Qué aporta el 3D: **necesario** — el tetraedro, la bipirámide y el octaedro no existen en el plano; la mesa empieza «como en el papel» (cruz de 90°) y se ve salir del plano hasta 109,5°. Desde una sola vista fija no se distingue una pirámide de un triángulo plano.
- Jugada: casos vistos «Tú la armas» (4,0; 2,0; 6,0; 2,3), CO₂, SO₃, PCl₅, SF₆, XeF₄, XeF₂, los cuatro arranques · capturas abiertas 34 · oscuro sí · computadora sí · girada sí · echado sí (solo cabecera)
- Recalculado aparte (geometría de las figuras ideales, a mano, y valores medidos de libro):
  - AX₄: arccos(−1/3) = 109,47° → la mesa da 109,5°, coincide.
  - AX₃, AX₂, AX₆, AX₅: 120°, 180°, 90° y 90° (menor) → 120,0; 180,0; 90,0; 90,0, coincide.
  - AX₃E: el NH₃ mide 107° (dato de libro) → el modelo da 107,1°. AX₂E₂: el H₂O mide 104,5° → el modelo da 105,0° (el reto lo dice: «en el modelo, unos 105°. El agua mide 104,5°»).
  - AX₂E: el modelo da 115,6° (SO₂ medido: 119°); AX₄E: 88,1°; AX₃E₂: 87,8° (ClF₃ medido: 87,5°); AX₅E: 88,0°. Son del modelo de repulsión del motor, no datos medidos: ver problema 2.
  - Nombres: lineal, angular, trigonal plana, piramidal trigonal, tetraédrica, forma de T, balancín, cuadrada plana, bipirámide trigonal, pirámide cuadrada, octaédrica: los de examen. XeF₂ lineal con 5 regiones y XeF₄ cuadrada plana con 6: correcto.
  - Las seis moléculas reales (CO₂, SO₃, PCl₅, SF₆, XeF₄, XeF₂) son todas simétricas: su ángulo es exacto, no del modelo.
- Regla 3: **adelanta si el alumno arma el caso** la Predice de la idea 1 («El nitrógeno del NH₃ forma tres enlaces… y tiene además un par libre. ¿Qué forma tiene?» → piramidal): con 3 átomos y 1 par libre la lectura dice «Forma: piramidal trigonal», y el reto 2 pide armarla (su `bien` nombra el NH₃). Al abrir (4 átomos, 0 pares) no se ve. Las Predice de las ideas 2 (sp del C₂H₂), 3 (CH₂Cl₂ polar) y 4 (H₂O hierve más) no se ven en la mesa.
- Se entiende sin profesor: **sí** — la consigna dice qué mover y la figura responde sola.
- Problemas:
  - [media] La lectura nombraba la forma final con el ángulo de paso: «SF₆: 6 regiones, octaédrica. Ángulo 74,7°», «XeF₂: lineal. Ángulo 151,6°». El reacomodo dura 9 de cada 12 s, así que casi siempre se leía una contradicción (`contenido/teoria/quimica/geometria-molecular.js`, lectura de la mesa) — corregido: sí (mientras se mueven: «SF₆: 6 regiones. Se acomodan: ángulo 74,7°» o «4 regiones. Se acomodan: ángulo 92,4°»; quietas: «SF₆: 6 regiones, octaédrica. Ángulo 90°»). La pasada de después se jugó con «Regiones: tetraédrica. Se acomodan…»; el último retoque (el número de regiones en vez del nombre mientras se mueven) lo comprobé solo en Node y con las pruebas, no en la app.
  - [media] Con pares libres el ángulo es el del modelo (115,6°; 88,1°…) y nada lo decía: un alumno puede llevarse 115,6° como dato — corregido: sí (con pares libres y ángulo distinto del ideal, la lectura dice «Ángulo del modelo 107,1°»).
  - [baja] Al girar, un rótulo de átomo puede tapar el del ángulo unos píxeles (aviso «SE PISAN» «F» con «67,8°»); de frente no pasa — corregido: no (es del giro; el rótulo del ángulo sigue al arco).
- Mejoras que quedan por hacer: decidir si el laboratorio de una idea se abre antes de su Predice (app).
- Capturas clave: antes `…/rev/geo-h2.png` (hoja con SF₆ 74,7° y XeF₂ 151,6°) y `…/rev/geometria-molecular/cel-claro-15-mol-sf6.png`; después `…/rev/quimica-a/geo-despues.png` y `…/rev/quimica-a/despues-geometria-molecular/`.
- No miré: la lupa; tocar una región en la figura para correrla (probé el control «Empiezan»); «Pista» y «Muéstrame» en la app; el modo ahorro y movimiento reducido.

## quimica.estequiometria · «La caja donde reaccionan» (id `caja-reactor`, pieza `quim-reactor-3d`)
- Recomendación: **va con mejoras** (ya aplicadas) — cuentas correctas en las seis ecuaciones y la balanza no cambia; los rótulos se encimaban dentro de la caja.
- Qué aporta el 3D: **de contexto** — la caja con profundidad deja ver 15 moléculas sin que se tapen y girar ayuda a contarlas, pero la idea (paquetes que se arman, lo que sobra con halo, la balanza quieta) se entiende igual en plano.
- Jugada: casos vistos las seis ecuaciones con 6 y 2, y H₂O con 1–2, 9–2, 6–1, 6–9 · capturas abiertas 20 + 10 · oscuro sí · computadora no (solo `texto.txt`) · girada sí · echado no abierta
- Recalculado aparte (a mano, masas de academia):
  - 2 H₂ + O₂ → 2 H₂O con 6 y 2: 6/2 = 3, 2/1 = 2 → limita O₂, 4 H₂O, sobran 2 H₂; masa 6·2 + 2·32 = 76 u → la mesa: «Limita el O₂: sobran 2 H₂; salen 4 H₂O», «Balanza: 76 u», coincide.
  - 3 H₂ + N₂ → 2 NH₃ con 6 y 2: justo, 4 NH₃; 12 + 56 = 68 u → «No sobra nada; se formaron 4 NH₃», 68 u, coincide.
  - CH₄ + 2 O₂ → CO₂ + 2 H₂O con 6 y 2: una vez; sobran 5 CH₄; 96 + 64 = 160 u → coincide.
  - 2 CO + O₂ → 2 CO₂ con 6 y 2: 4 CO₂, sobran 2 CO; 168 + 64 = 232 u → coincide.
  - H₂ + Cl₂ → 2 HCl con 6 y 2: 4 HCl, sobran 4 H₂; 12 + 142 = 154 u → coincide.
  - 2 Al + 3 Cl₂ → 2 AlCl₃ con 6 y 2: 2/3 < 1 → «No alcanza ni para una vez: falta Cl₂»; 162 + 142 = 304 u → coincide.
  - 9 O₂ con 6 H₂: 12 + 288 = 300 u → coincide. La balanza marca lo mismo en t = 0 y al final en todos los casos vistos (conservación de la masa).
- Regla 3: **adelanta solo si el alumno arma el caso** la Predice de la idea 3 («…hay 3 moléculas de N₂ y 6 de H₂… ¿Qué hay en la caja cuando termina?» → 4 NH₃ y 1 N₂): hay que elegir el amoniaco y poner 6 y 3. Con el amoniaco y los valores de inicio (6 y 2) sale «No sobra nada; 4 NH₃», que no es la respuesta. Las demás Predice (12 mol de H₂O, 6 g de H₂, 72 g de agua, 67,2 g de CaO, 98 g) son de moles o gramos y la mesa cuenta partículas: no se ven.
- Se entiende sin profesor: **sí** — «reactivo 1» y «reactivo 2» son vagos, pero la lectura y los rótulos dicen la fórmula.
- Problemas:
  - [media] Rótulos encimados dentro de la caja en el celular: «5 CH₄ sobran» sobre «1 CO₂», «2 H₂ sobran» sobre «4 H₂O», «4 H₂ sobran» sobre «4 HCl» (8 avisos «SE PISAN» en 68 capturas) (`nucleo/kit/piezas/quim-reactor-3d.js`, `colocar`) — corregido: sí (nueva `lugaresRotulos`: si dos rótulos quedan encimados vistos desde la vista de partida, el de arriba sube lo justo; prueba nueva en `quim-reactor-3d.test.js`). Después: 0 avisos en 33 capturas.
  - [baja] Con Al + Cl₂ el caso de inicio (6 y 2) da «No alcanza ni para una vez»: primera impresión pobre de esa ecuación — corregido: no (los controles son comunes a las seis ecuaciones; cambiar el inicio movería el de todas).
  - [baja] Un rótulo puede quedar atenuado detrás de las moléculas («4 H₂» en HCl) — corregido: no (es el atenuado común de `vivo3d.js`).
  - [baja] Cuatro de seis retos no traen pista — corregido: no (no es un error; anotado).
- Mejoras que quedan por hacer: ninguna obligatoria.
- Capturas clave: antes `…/rev/est-h1.png` y `…/rev/estequiometria/cel-claro-09-r-ch4.png`; después `…/rev/quimica-a/est-despues.png`.
- No miré: computadora y echado en imagen; tocar una molécula; «Pista» y «Muéstrame» en la app.

## quimica.gases · «El cilindro que respira» (id `cilindro-3d`, pieza `quim-cilindro-3d`)
- Recomendación: **va** (con un arreglo chico de rótulos ya aplicado) — los cinco procesos dan los números de la ecuación de estado y los aparatos (manómetro, termómetro, regla) se leen bien.
- Qué aporta el 3D: **de contexto** — el cilindro, el émbolo y el manómetro se entienden de frente; la profundidad da el gas «lleno de partículas» y girar deja ver el manómetro y la regla sin que se tapen, pero ninguna ley de los gases necesita la tercera dimensión.
- Jugada: casos vistos los cinco casos, n = 0,1 y 0,4, V₀ = 2 y 5, T₀ = 200 · capturas abiertas 18 + 8 · oscuro sí · computadora sí · girada sí · echado sí (solo cabecera)
- Recalculado aparte (a mano, R = 0,082 atm·L/(mol·K)):
  - Inicio 0,2 mol, 4 L, 300 K: P = 0,2·0,082·300/4 = 1,23 atm; P·V = 4,92 atm·L → la mesa: «1,23 atm · 4 L = 4,92», coincide. En «Se aprieta»: 1,87·2,6 = 4,86 ≈ 4,92 y 2,17·2,3 = 4,99 ≈ 4,92 (valores redondeados; la lectura pone «≈»), coincide (Boyle).
  - n = 0,4: P·V = 0,4·0,082·300 = 9,84 → «≈ 9,84»; T₀ = 200: 0,2·0,082·200 = 3,28 → «= 3,28», coincide.
  - Charles: T ×1,1 → V ×1,1 = 4,4 L, P igual (1,23) → coincide. Gay-Lussac: T ×1,97 → P = 1,23·1,97 = 2,42 atm → coincide. General: T ×1,01 y V ×0,99 → P ×1,02 = 1,25 → coincide.
  - Dalton: helio 0,18 mol → 0,18·0,082·300/4 = 1,11 atm; total 1,23 + 1,11 = 2,34 atm → coincide. El helio va √(28/4) = 2,65 veces más rápido que el N₂ a la misma T (el motor lo usa así).
- Regla 3: **adelanta si el alumno elige «Entra helio»** la idea de la Predice de la idea 4 («…se agregan 2 partículas de He, sin cambiar V ni T. ¿Qué pasa con la presión del N₂?» → sigue igual; sube la total): en ese caso el rótulo «N₂: 1,23 atm» no cambia mientras «P total» sube. Los números no son los de la Predice (0,6 atm). La mesa está asignada a las ideas 1 y 2, no a la 4. Al abrir («Se aprieta») no se ve. La Predice de la idea 2 (60 mL → 56 mL al enfriar) no se puede armar (la mesa solo calienta, en litros).
- Se entiende sin profesor: **sí**.
- Problemas:
  - [media] En «Entra helio», a 360 px, «P total = 2,34 atm» pisaba «N₂: 1,23 atm» y «He: 1,11 atm» (7 avisos) (`nucleo/kit/piezas/quim-cilindro-3d.js:208`) — corregido: sí (los rótulos de las parciales suben 0,75). Después: 0 avisos en 32 capturas.
  - [baja] En «Entra helio» la lectura escribe «2,4 atm» y el rótulo «2,40 atm» — corregido: no (formato de `atm()` de la unidad; no cambia el valor).
  - [baja] Cuatro retos sin pista — corregido: no.
- Mejoras que quedan por hacer: ninguna obligatoria.
- Capturas clave: antes `…/rev/gases/cel-claro-15-caso-dalton.png`; después `…/rev/quimica-a/despues-gases/cel-claro-15-caso-dalton.png`.
- No miré: tocar el manómetro; «Pista» y «Muéstrame» en la app; los extremos de T₀ = 500 K en imagen.

## quimica.enlace-quimico · «Red o moléculas» (id `red-o-moleculas`, pieza `quim-solido-3d`)
- Recomendación: **va con mejoras** (ya aplicadas) — estructuras y ΔEN correctas; abría en la sal, que es la respuesta de la Predice de la idea 1, y llamaba «sólido» al metano y al cloro.
- Qué aporta el 3D: **necesario** — una red cristalina es tridimensional: los 6 vecinos del NaCl, los 4 del diamante o los 12 del aluminio no se cuentan en un dibujo plano (en plano la sal parece tener 4). Girar es lo que deja ver que no hay moléculas.
- Jugada: casos vistos los 10, con 1 y 2 celdas · capturas abiertas 25 + 3 · oscuro sí · computadora sí · girada sí · echado no abierta
- Recalculado aparte (electronegatividades de Pauling, de memoria de tabla: Na 0,93; Mg 1,31; Ca 1,00; Al 1,61; Si 1,90; C 2,55; H 2,20; O 3,44; F 3,98; Cl 3,16):
  - Na–Cl 3,16 − 0,93 = 2,23; Mg–O 3,44 − 1,31 = 2,13; Ca–F 3,98 − 1,00 = 2,98 → la mesa: 2,23; 2,13; 2,98, iónicos, coincide.
  - Si–O 1,54 y O–H 1,24 → covalente polar; C–O 0,89 → polar; C–H 0,35 → apolar (guía < 0,4); C–C, Cl–Cl 0 → apolar; Al–Al → metálico. Coincide.
  - Vecinos: NaCl y MgO 6 (sal de roca); CaF₂: Ca²⁺ 8 y F⁻ 4; diamante 4; SiO₂: Si 4 y O 2; Al 12 (cúbica centrada en las caras, con 2 celdas). La mesa rotula «Cl⁻: 6 vecinos», «F⁻: 4 vecinos», «C: 4 vecinos», «Si: 4 vecinos», coincide. Con 1 celda el Al señalado solo tiene 8 dentro del trozo y la mesa, bien, no pone número.
  - Trozo de sal con 2 celdas: 5³ = 125 iones («más de cien», como dice el reto).
- Regla 3: **adelantaba al abrir** la Predice de la idea 1 («Con una lupa enorme, ¿qué habría dentro de un grano de sal?» → iones de sodio y de cloro alternados): la mesa abría en NaCl con los rótulos «Na⁺» y «Cl⁻: 6 vecinos» y la lectura «iónico; red continua». Corregido en parte: ahora abre en el diamante. La sal sigue a un toque (el reto 1 la pide). La Predice de la idea 2 (Mg₃N₂) no se ve; las de las ideas 3 a 5 tampoco.
- Se entiende sin profesor: **sí** — la luz que no salta entre moléculas se entiende sola.
- Problemas:
  - [alta] Abría en la sal, respuesta de la Predice de la idea 1 (`contenido/teoria/quimica/enlace-quimico.js`, control `s`) — corregido: sí (`inicio: 'C'`: abre en el diamante; el orden de las opciones y los retos no cambian).
  - [media] El control se llamaba «Sólido» y la consigna decía «Elige un sólido», con CH₄ (metano) y Cl₂ (cloro) en la lista, que son gases a temperatura ambiente y se muestran en un globo y un frasco — corregido: sí («Sustancia» en el control, la consigna, dos retos y una pista).
  - [baja] El H₂O figura como «hielo» con 8 moléculas sueltas y sin orden: en el hielo real las moléculas forman una red de puentes de hidrógeno. La mesa lo usa para «entre moléculas no hay enlace», que es cierto — corregido: no (el `bien` del reto 3 ya dice «entre una y otra, solo una atracción débil»).
  - [baja] «CO₂: covalente polar» habla del enlace C–O; la molécula es apolar. La lectura dice «C–O:», así que es correcto, pero puede confundir con la idea de polaridad de la otra unidad — corregido: no.
- Mejoras que quedan por hacer: si se quiere cerrar del todo la Predice de la idea 1, quitar las cargas de los rótulos de la sal hasta que la idea 1 esté respondida (necesita saber el avance: app).
- Capturas clave: antes `…/rev/enlace-quimico/cel-claro-00-entrada.png` (abre en NaCl); después `…/rev/quimica-a/despues-enlace-quimico/cel-claro-00-entrada.png` (abre en el diamante, «Sustancia»; 0 avisos en 43 capturas).
- No miré: el celular echado; tocar un átomo; «Pista» y «Muéstrame» en la app; las fuentes de OpenStax que cita el motor (no las abrí: las estructuras las conozco de libro).

## quimica.cinetica-quimica · «Choques que reaccionan» (id `choques-3d`, pieza `quim-choques-3d`, motor `nucleo/choques3d.js`)
- Recomendación: **va con mejoras** (dos aplicadas, una queda) — el modelo (v = Z · p · f) es correcto y los números salen; la comparación de las dos cajas se apoya en muy pocas reacciones y las notas flotantes se pisan.
- Qué aporta el 3D: **de contexto** en las cajas (los choques y la orientación se entienden en plano; la profundidad da volumen al gas) y **viviría mejor en 2D** «La barrera»: es un perfil de energía, una curva; la loma en 3D no agrega nada al perfil que la unidad ya dibuja en `ejes`.
- Jugada: casos vistos las cinco situaciones, T = 0, 75 y 150 °C, n = 4 y 12, trozos 1, 8 y 27, con y sin catalizador · capturas abiertas 20 + 9 · oscuro sí · computadora sí · girada sí · echado sí (solo cabecera)
- Recalculado aparte (a mano, R = 8,314 J/(mol·K), Eₐ = 6 kJ/mol, con catalizador 3):
  - f a 75 °C: e^(−6000/(8,314·348)) = e^(−2,074) = 0,126 → «13 % con energía»; a 0 °C: 0,071 → «7 %»; a 150 °C: 0,182 → «18 %»; con catalizador a 75 °C: e^(−1,037) = 0,355 → «35 %». Coincide.
  - v a 75 °C contra 25 °C: √(348/298)·e^(721,7·(1/298 − 1/348)) = 1,081·1,416 = 1,53 → «v ×1,5»; a 0 °C: 0,77 → «×0,8»; a 150 °C: 2,44 → «×2,4». Coincide.
  - Concentrar 8 + 8 contra 4 + 4: (8/4)² = 4 → «v ×4»; Z = 8·√(348/298) = 8,6 choques/s → coincide. Moler en 8 trozos: superficie ×2 → «v ×2»; 27 trozos: ×3. Coincide (un cubo en k³ trozos tiene k veces la superficie).
  - RT a 75 °C: 8,314·348/1000 = 2,89 kJ/mol → «2,9». Coincide.
  - Retos: el doble al calentar pide 125 °C o más (a 100 °C da ×1,8); 5 veces al concentrar pide 10 + 10 (6,25); el catalizador da ×3 solo a 50 °C o menos (e^(360,8/T) ≥ 3); 1 de cada 4 pasa la barrera solo con catalizador (sin él, a 150 °C pasa 0,18). Coinciden con sus `bien`.
  - Datos: Eₐ = 6 kJ/mol es baja a propósito (el motor lo explica: con 50 kJ/mol no se vería ningún choque eficaz). La consigna dice «cámara lenta» pero no dice que la barrera es de juguete.
- Regla 3: **adelanta si el alumno elige «Moler el sólido»** la primera mitad de la Predice de la idea 3 («…mármol en trozo… y en polvo… ¿Qué pasa?» → el polvo burbujea más rápido, y al final los dos sueltan el mismo gas): la caja con más trozos reacciona más rápido. La segunda mitad (el mismo gas al final) no se ve. La mesa es la de esa idea. Las Predice con números (0,6 mol/(L·min); 170 kJ/mol; −40 kJ/mol; orden 0; 10 min) no se ven.
- Se entiende sin profesor: **a medias** — «reacciones 2 y 2» (izquierda y derecha) hay que adivinarlo, y con 2 contra 3 reacciones en 12 s el «v ×1,5» de la lectura no se ve en las fichas.
- Problemas:
  - [media] En «La barrera» la lectura decía «Eₐ = 6 · RT = 2,9 kJ/mol» (en el celular, en dos renglones: se lee «Eₐ = 6 RT») y el rótulo «RT = 2,9 kJ/mol»; «RT» no se explica en la unidad (`cinetica-quimica.js:1403`, `quim-choques-3d.js:291`) — corregido: sí (lectura «Eₐ 6 y energía típica 2,9 kJ/mol: pasan 2 de 16»; rótulo «energía típica 2,9 kJ/mol», como ya decía el respaldo plano).
  - [media] En «La barrera», a 360 px, «productos» y «pasaron 3 de 20» se pisaban (`quim-choques-3d.js:183`) — corregido: sí (el contador baja 0,28; en la pasada de después ya no sale ese aviso).
  - [media] Las notas que aparecen 0,9 s en cada choque («les faltó energía», «chocaron de costado») se pisan entre las dos cajas y tapan el rótulo de la temperatura («75 °C» tapado en `cel-oscuro-00-entrada.png`); al girar, los dos contadores («3 reaccionaron») se enciman — corregido: no (salen donde ocurre el choque; arreglarlo bien pide fijar la nota en un lugar de cada caja: cambio de diseño de la pieza. Propuesta: una nota fija bajo cada caja, junto al contador).
  - [media] La comparación se apoya en 0 a 6 reacciones por caja en 12 s: muchas capturas muestran «reacciones 2 y 2» con «v ×1,5». El número de la lectura es correcto, pero la figura no lo deja ver — corregido: no (es del modelo: 8 partículas por reactivo. Propuesta: que la lectura diga «izquierda 2, derecha 3» y que el reloj dure más, o más partículas).
  - [baja] En «Catalizador» y «Moler el sólido», el caso de inicio compara dos cajas iguales o parte de 8 trozos; hay que tocar el control de abajo, que en el celular queda fuera de pantalla — corregido: no (la consigna dice «mueve su control»).
- Mejoras que quedan por hacer: nota fija por caja; lectura que diga «izquierda/derecha»; avisar en la consigna que la barrera es baja a propósito; valorar pasar «La barrera» a 2D.
- Capturas clave: antes `…/rev/cinetica-quimica/cel-claro-15-caso-barrera.png` y `cel-oscuro-00-entrada.png`; después `…/rev/quimica-a/despues-cinetica-quimica/cel-claro-15-caso-barrera.png`.
- No miré: tocar las partículas y las fichas; «Pista» y «Muéstrame» en la app; n = 12 a 150 °C en imagen.

## quimica.equilibrio-quimico · «El recipiente que va y vuelve» (id `recipiente-vivo`, pieza `quim-equilibrio-3d`)
- Recomendación: **va con mejoras** (ya aplicadas) — la química es correcta en las 3 reacciones y los 6 cambios; los rótulos se pisaban al inicio y en el equilibrio (pregunta abierta de Gerson, abajo).
- Qué aporta el 3D: **de contexto** — lo que enseña es la gráfica de concentraciones y la aguja de Q contra Kc, que son planas (la pizarra y la regla). El recipiente con moléculas que nacen y se gastan da el «va y vuelve», pero se entendería igual de frente. En el celular la pizarra queda chica (unos 95 px de ancho): la gráfica, que es lo central, es lo que menos se ve.
- Jugada: casos vistos las 3 reacciones y, con N₂O₄, los 6 cambios · capturas abiertas 10 + 22 (después) · oscuro sí · computadora sí · girada sí · echado no abierta
- Recalculado aparte (script propio en Python, sin el motor: `…/rev/eq_check.py`, bisección sobre el avance):
  - N₂O₄ ⇌ 2 NO₂, 1 mol/L, Kc = 0,36: 4x² + 0,36x − 0,36 = 0 → x = 0,258; [N₂O₄] = 0,742 y [NO₂] = 0,517 → el motor: 0,742 y 0,517, coincide.
  - N₂ + 3 H₂ ⇌ 2 NH₃ (0,6 y 1,8 mol/L, Kc = 0,50): 0,361; 1,082; 0,478 → coincide. H₂ + I₂ ⇌ 2 HI (0,5 y 0,5, Kc = 54): 0,107; 0,107; 0,786 → coincide.
  - Volumen a la mitad: N₂O₄, Q salta a 0,72 > 0,36 → retrocede hacia N₂O₄ (lado con menos moles de gas); NH₃, Q = 0,125 < 0,50 → avanza hacia NH₃; HI, Q = 54 = Kc → no se desplaza. Coincide con el motor y con los `bien` de los retos 3 y 4.
  - Calentar 30 °C (van 't Hoff): N₂O₄ (ΔH = +57 kJ) Kc 0,36 → 1,41, avanza; NH₃ (−92 kJ) 0,50 → 0,248, retrocede; HI (−9,5 kJ) 54 → 50,5, retrocede. Coincide (la captura muestra «Kc = 1,4» y «T = 130 °C»).
  - Agregar reactivo y quitar producto: Q baja (0,215 y 0,135 en el N₂O₄) → avanza. Catalizador: mismas concentraciones finales y mismo Kc, llega antes. Coincide.
  - Datos: Kc = 0,36 a 100 °C (N₂O₄), 0,50 a 400 °C (amoniaco) y 54 a 425 °C (HI), y los ΔH, son los de libro de texto (Chang, Brown); los cito de memoria, no abrí la fuente.
- Regla 3: **adelanta al correr la mesa** la Predice de la idea 1 («…Si pudieras seguir a una sola molécula de N₂O₄, ¿qué le pasaría?» → puede partirse mientras en otro lugar dos NO₂ se unen): es lo que la mesa muestra al llegar al equilibrio (y el `bien` del reto 1). **Adelanta si el alumno elige «Calentar 30 °C»** la de la idea 6 («…de 100 °C a 120 °C… ¿Qué pasa con Kc y con el color?» → Kc aumenta y se oscurece): el rótulo pasa de «Kc = 0,36» a «Kc = 1,4» y el gas se oscurece. La mesa es de las ideas 1, 3 y 6. Las Predice de las ideas 2 (CaCO₃), 3 (duplicar las dos), 4 (0,4 mol/L) y 5 (argón) no se pueden armar.
- Se entiende sin profesor: **a medias** — hay mucho a la vez (moléculas, pizarra, aguja, 5 a 7 rótulos) en 316 px. La consigna guía bien («mira la gráfica y la aguja de Q»).
- Problemas:
  - [media] Rótulos que se pisan al inicio y en el equilibrio (pregunta de Gerson; detalle abajo) — corregido: sí.
  - [media] En el celular la escena ocupa unos 245 de 316 px y la pizarra queda chica — corregido: no (acercar la cámara corta la pizarra al girar; propuesta: en pantallas angostas, subir la pizarra de 2,4 a 3 de ancho o partir la vista).
  - [baja] Un rótulo de moléculas puede quedar atenuado detrás de otras moléculas («7 N₂O₄») — corregido: no (atenuado común de `vivo3d.js`).
  - [baja] Los retos 3 y 4 dicen «el volumen del N₂O₄» y «del HI»; sería más claro «el volumen del recipiente» — corregido: no (se entiende; cambiarlo pasa de 16 palabras).
  - [baja] Cuatro retos sin pista — corregido: no.
- Mejoras que quedan por hacer: la pizarra más grande en el celular.
- Capturas clave: antes `…/rev/equilibrio-quimico/cel-claro-00-entrada.png`, `cel-claro-02-r-no2-inicio.png`, `cel-claro-05-r-nh3-inicio.png`, `cel-oscuro-00-entrada.png`; después `…/rev/quimica-a/eq-despues.png` (hoja con 20 capturas) y `…/rev/quimica-a/despues-equilibrio-quimico/`.
- No miré: el celular echado en imagen; la lupa; tocar una molécula, la pizarra o el medidor; «Pista» y «Muéstrame» en la app; N₂ + 3 H₂ y HI con los cambios «quitar», «comprimir» y «calentar» en imagen (sí en números).

---

## Preguntas abiertas

### «El recipiente que va y vuelve»: rótulos que se pisan al inicio

**Qué encontré** (pasada de antes, 50 capturas; el aviso «SE PISAN» salió en 37 y lo confirmé en la imagen):

1. **Al entrar (350 ms), en celular claro y oscuro:** «[NO₂]» quedaba debajo de «Kc = 0,36» (43 × 6 px) y «10 N₂O₄» tapaba a los dos. Causa: en t = 0 el NO₂ vale 0, su rótulo va al pie de la gráfica, justo donde está el rótulo de Kc; y los rótulos de las curvas salían pegados al cursor, al lado del recipiente.
2. **En el equilibrio, en las tres reacciones (celular):** «[N₂O₄]» con «[NO₂]» (51 × 7 px), «[N₂]» con «[NH₃]» (40 × 7 px), «[H₂]» con «[HI]» y con «Kc = 54». Causa: la pieza separaba los dos rótulos 0,4 unidades, y a 360 px un rótulo mide 0,5 de alto.
3. **En computadora no se pisan de frente** (la escena es más grande y el rótulo mide lo mismo); solo al girar, cuando la pizarra pasa delante del recipiente.
4. Al comprimir, «V = 0,50 L» quedaba entre el émbolo y la pizarra, cerca de los rótulos de las curvas.

**Qué cambié** (solo en `nucleo/kit/piezas/quim-equilibrio-3d.js`, sin tocar `vivo3d.js`):

- `rotulosCurvas`: los dos rótulos de la gráfica se separan 0,7 (antes 0,4; probé 0,62 y a 360 px quedaban a 1 px), ninguno baja de 1,3 (encima del rótulo de Kc) y van 0,8 a la derecha del cursor (antes 0,5), donde la curva todavía no se dibujó.
- `lugaresMol`: el rótulo de moléculas no sale del recipiente hacia la pizarra ni baja hasta el rótulo de Q, y el de arriba queda siempre 0,62 o más sobre el de abajo.
- «V = …» va sobre el émbolo, lejos de la pizarra.
- Pruebas (`quim-equilibrio-3d.test.js`): las dos que miraban esto ahora exigen 0,6 de separación en las 3 reacciones × 6 cambios × todo el tiempo, y los límites nuevos.

**Antes y después:** antes, `…/rev/equilibrio-quimico/cel-claro-00-entrada.png`, `cel-claro-02-r-no2-inicio.png`, `cel-claro-05-r-nh3-inicio.png` y `cel-oscuro-00-entrada.png`; después, la hoja `…/rev/quimica-a/eq-despues.png` (entrada clara y oscura, las tres reacciones de frente y giradas, los seis cambios) y `…/rev/quimica-a/eq-despues-pc.png`. En las dos pasadas de después (con 0,62 y con 0,7 de separación; la segunda en `…/rev/quimica-a/despues2-equilibrio-quimico/` y la hoja `…/rev/quimica-a/eq-despues2.png`): **0 avisos «SE PISAN» en 32 capturas** cada una (celular claro completo; entrada y 3 s en oscuro y en computadora).

**Lo que queda:** girada, la pizarra puede pasar delante del recipiente y sus rótulos se cruzan con los de las moléculas (es del giro, no del inicio). Y los rótulos siguen siendo muchos para 316 px: la solución de fondo es una pizarra más grande en el celular.

**Recomendación:** la mesa va, con este arreglo.
