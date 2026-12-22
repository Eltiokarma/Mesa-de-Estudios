# Barrido ligero del laboratorio de química (22 dic 2026)

Encargo: `herramientas/auditoria-lab/encargo-barrido.md`. No se corrigió nada ni se tocó otro archivo del repo.

**Qué se miró.** Las 22 hojas de `/tmp/claude-0/s/505738692566/scratchpad/barrido/quimica/` (ninguna faltó y ningún `.txt` trae «ERRORES») con su texto. Las hojas traen **104 mesas** sin contar las 10 de las 52 ya auditadas: 49 son las «mesas libres» de `mesas.tsv` y 55 son los juegos de cada idea (título «El juego: …») más la unidad `tabla-periodica` entera, que no figuran en `mesas.tsv` pero abren en el laboratorio; van todas en la tabla, las segundas marcadas con (j). Las 7 mesas 3D de tandas anteriores se capturaron con `capturar.js`, una por vez.

Carpetas de capturas: `/tmp/claude-0/s/505738692566/scratchpad/bar/q-<unidad>-<id>/` (capturar.js) y recortes ampliados en `/tmp/claude-0/s/505738692566/scratchpad/bar/z/`.

## 1. Tabla (una fila por mesa)

| unidad | mesa (id) | hoy | dimensión | motivo | problema de sentido | gravedad | qué miré |
|---|---|---|---|---|---|---|---|
| materia-y-energia | juego-propiedades (j) | 2D | bien | balanza y probeta se leen de frente | ninguno a la vista (170 g / 20 cm³ = 8,5 ✓) | — | hoja + texto |
| materia-y-energia | hielo-a-vapor | 2D | bien | curva T–Q, vive en un plano | la lectura dice «0,7 kcal … fundido 73 %»; con 0,7 exacto sale 75 % (el Q real es 0,68 y se muestra redondeado) | baja | hoja + texto + recálculo |
| materia-y-energia | gramo-carbon | 2D | bien | conteo de balones en fila | el rótulo se parte en «vale 10 / 000»; 100 mg → 9 × 10¹² J ✓ | baja | hoja + texto + recálculo |
| materia-y-energia | juego-vida-media (j) | 2D | bien | lupa de bolitas | a los 955 años dice «quedan 15 de 16»; la exponencial da 14,3 (el motor parece soltar una bolita cada 716 años, lineal dentro de la vida media) | baja | hoja + texto + grep del código (no leí `Motor.atomosQueQuedan`) |
| estructura-atomica | arma-ion | 2D | bien | conteo de p⁺, n⁰ y e⁻; el modelo de capas es plano | ninguno a la vista | — | hoja + texto |
| estructura-atomica | juego-modelos-atomicos (j) | 2D | bien | la desviación de la alfa ocurre en un plano | ninguno a la vista | — | hoja + texto |
| estructura-atomica | nube-orbital | 3D | bien | los lóbulos y nodos solo se ven al girar y cortar | al abrir, el 1s tiene muy pocos puntos (se arma solo); lóbulos ψ+ y ψ− bien en 2pz, 3dz² y 3dxy | — | hoja + texto + 5 capturas (3 de frente, 2 con giro) |
| estructura-atomica | atomo-dentro | 3D | bien | orbitales p en tres ejes alrededor del núcleo | al abrir se ve casi vacío (núcleo chico, 0 e⁻); a medio llenado la lectura del Fe dice «→ [He] 2s² 2p¹», que es la configuración del boro con el rótulo Fe: confunde si se pausa ahí | baja | hoja + texto + 4 capturas (2 con giro) |
| estructura-atomica | cajas-ion | 2D | bien | diagrama de cajas | ninguno a la vista (Cl: 3p⁵, 1 desapareado ✓) | — | hoja + texto |
| tabla-periodica | periodos-grupos-bloques (j) | 2D | bien | tarjetas en filas | ninguno a la vista | — | hoja + texto |
| tabla-periodica | ubicacion-lewis (j) | 2D | bien | tabla | el título promete «notación de Lewis» y en lo que abre no hay ningún símbolo de Lewis (solo configuración) | baja | hoja + texto |
| tabla-periodica | bloques-transicion (j) | 2D | bien | tabla | ninguno a la vista (Sc: [Ar] 4s² 3d¹ ✓) | — | hoja + texto |
| tabla-periodica | metales-no-metales (j) | 2D | bien | tabla con escalera | el probador con foquito va dibujado dentro del hueco de la tabla, muy chico | baja | hoja + texto |
| propiedades-periodicas | tres-propiedades | 2D | bien | tabla coloreada | la manija (círculo naranja) tapa el símbolo del elemento elegido: «Na» no se lee | media | hoja + texto + recorte ampliado |
| propiedades-periodicas | dos-elementos | 2D | bien | tabla con barras | las dos manijas tapan «N» y «O», justo los que se comparan | media | hoja + texto + recorte ampliado |
| propiedades-periodicas | juego-radio-ionico (j) | 2D | bien | dos círculos a escala | ninguno a la vista | — | hoja + texto |
| enlace-quimico | dos-atomos | 2D | bien | dos símbolos y un par | la figura es casi solo texto: «Na +», «Cl −» en letra chica y «ΔEN = 2,23» en un cuadro vacío | baja | hoja + texto |
| enlace-quimico | juego-enlace-ionico (j) | 2D | bien | símbolos de Lewis | ninguno a la vista | — | hoja + texto |
| enlace-quimico | juego-lewis-octeto (j) | 2D | bien | Lewis es notación plana | ninguno a la vista (H₂O: 2 pares libres ✓) | — | hoja + texto |
| enlace-quimico | juego-dativo-excepciones (j) | 2D | bien | cuenta electrones, no forma | ninguno a la vista en NH₃; PCl₅ y SF₆ no los abrí | — | hoja + texto |
| enlace-quimico | resonancia-libre | 2D | bien | el NO₃⁻ es plano de verdad | ninguno a la vista (24 e⁻ ✓, cargas formales + en N y − en los O simples ✓) | — | hoja + texto |
| geometria-molecular | molecula-gira | 3D | bien | la geometría es el tema | en la vista de frente del SO₂ un O queda justo detrás del S y los rótulos S y O se pisan; NH₃, H₂O, PCl₅ y XeF₄ bien | baja | hoja + texto + 5 capturas (2 con giro) |
| geometria-molecular | juego-hibridacion (j) | 2D | bien | cuenta σ y π; la forma ya está en molecula-gira | ninguno a la vista | — | hoja + texto |
| geometria-molecular | dos-dipolos | 2D | bien | suma de dos vectores en un plano | ninguno a la vista (2 · 1,5 · cos 52,5° = 1,83 ✓); dibujo chico | — | hoja + texto + recálculo |
| geometria-molecular | juego-fuerzas-intermoleculares (j) | 2D | bien | dos moléculas y una línea | la figura es una fórmula en línea («Cl—H ····· Cl—H») y nada más | baja | hoja + texto |
| nomenclatura-inorganica | juego-estados-oxidacion (j) | 2D | bien | fichas y cuadritos | ninguno a la vista (−6 con S en 0 ✓) | — | hoja + texto |
| nomenclatura-inorganica | juego-tres-nombres (j) | 2D | bien | tabla de nombres | ninguno a la vista | — | hoja + texto |
| nomenclatura-inorganica | estados-raros | 2D | bien | fichas | ninguno a la vista | — | hoja + texto |
| nomenclatura-inorganica | sal-a-mano | 2D | bien | fichas | ninguno a la vista; figura mínima (dos fichas y dos cuadritos) | — | hoja + texto |
| nomenclatura-inorganica | juego-sales-acidas-basicas-hidratadas (j) | 2D | bien | fichas | ninguno a la vista | — | hoja + texto |
| mol-y-composicion | isotopos | 2D | bien | barra de 100 % | ninguno a la vista (35,42 u ✓) | — | hoja + texto + recálculo |
| mol-y-composicion | atomos-o-masa | 2D | bien | dos barras | ninguno a la vista (CH₄: 75 % C ✓) | — | hoja + texto |
| mol-y-composicion | juego-leyes-ponderales (j) | 2D | bien | dos barras a escala | ninguno a la vista | — | hoja + texto |
| reacciones-y-balance | juego-indicios (j) | 2D | bien | lupa antes/después | ninguno a la vista | — | hoja + texto |
| reacciones-y-balance | juego-clasificar (j) | 2D | bien | lupa antes/después | ninguno a la vista | — | hoja + texto |
| reacciones-y-balance | metano-libre | 2D | bien | conteo de átomos en dos cajas | ninguno a la vista (C 1·H 4·O 2 contra C 1·H 2·O 3 ✓) | — | hoja + texto |
| reacciones-y-balance | juego-oxida-reduce (j) | 2D | bien | recta de EO | ninguno a la vista | — | hoja + texto |
| reacciones-y-balance | juego-cambio-eo (j) | 2D | bien | tabla | texto alternativo dice «las 1 Ag⁺ ganan» | baja | hoja + texto |
| reacciones-y-balance | semirreacciones | 2D | bien | ecuación y cuenta de cargas | ninguno a la vista (+7 contra +2 ✓); es una ecuación, una tabla de dos números y un deslizador | — | hoja + texto |
| estequiometria | juego-razon-molar (j) | 2D | bien | lupa | ninguno a la vista | — | hoja + texto |
| estequiometria | juego-via-de-los-moles (j) | 2D | bien | cadena de cajas | ninguno a la vista | — | hoja + texto |
| estequiometria | limitante-libre | 2D | bien | lupa antes/después | ninguno a la vista (3 N₂ + 6 H₂ → 4 NH₃, sobra 1 N₂ ✓) | — | hoja + texto |
| estequiometria | hierro-azufre | 2D | bien | barras de masa | ninguno a la vista (88 + 8 = 96 ✓); las barras ocupan media figura | — | hoja + texto |
| estequiometria | caliza | 2D | bien | barra que se recorta | la barra entera (112 g de CaO si todo fuera puro y rindiera 100 %) no lleva rótulo; el alumno ve «base 89,6 g» y dos recortes sin saber de dónde sale el largo total; 62,7 g ✓ | baja | hoja + texto + recálculo |
| estequiometria | juego-masa-equivalente (j) | 2D | bien | fichas | ninguno a la vista | — | hoja + texto |
| gases | juego-presion-temperatura (j) | 2D | bien | lupa | ninguno a la vista | — | hoja + texto |
| gases | cilindro-completo | 2D | bien | cilindro en corte | lectura «0,2 mol · 4,1 L · 300 K → 1,19 atm»; con esos números sale 1,20 (el V real es 4,13 y se muestra redondeado) | baja | hoja + texto + recálculo |
| gases | mezcla-embolo | 2D | bien | cilindro en corte | ninguno a la vista (0,98 atm ✓) | — | hoja + texto + recálculo |
| gases | juego-graham (j) | 2D | bien | curva v–M | un solo rótulo «N₂ y O₂» para dos puntos pegados | baja | hoja + texto |
| gases | juego-gas-de-reaccion (j) | 2D | bien | cadena de cajas | ninguno a la vista (1,23 L ✓) | — | hoja + texto |
| liquidos-y-solidos | juego-orden-y-libertad (j) | 2D | bien | lupa | ninguno a la vista | — | hoja + texto |
| liquidos-y-solidos | cristal-real | 3D | bien | contar trozos de esfera en vértices, caras y centro pide profundidad | a media cuenta la lectura da fracciones sueltas («van: 0,63 iones»); la sal termina en 4 Na⁺ y 4 Cl⁻ ✓ | baja | hoja + texto + 5 capturas de capturar.js (solo el objeto, 2 con giro) + 6 capturas propias dejando correr 5 a 9 s (`bar/z/cristal2.png`) |
| liquidos-y-solidos | celda-se-repite | 3D | bien | lo mismo: octavos y mitades | ninguno a la vista (1, 2 y 4 átomos ✓) | — | hoja + texto + 5 capturas (2 con giro) |
| liquidos-y-solidos | juego-capilaridad (j) | 2D | bien | tubos en corte | el título dice «y viscosidad» y la mesa no muestra viscosidad; 14,9 mm ✓ | baja | hoja + texto + recálculo |
| liquidos-y-solidos | dos-liquidos | 2D | bien | curvas P–T | el rótulo «etanol» queda debajo de «67 °C 87 °C» y tachado por la línea punteada: no se lee | media | hoja + texto + recorte ampliado |
| liquidos-y-solidos | mapa-co2 | 2D | bien | diagrama de fases | con eje lineal hasta 80 atm, la línea sólido–gas queda pegada al eje: el reto de «el hielo seco que sublima» pasa en una franja de 3 px; además el rótulo naranja «gas» del punto choca con «triple» | media | hoja + texto + recorte ampliado |
| liquidos-y-solidos | juego-gas-humedo (j) | 2D | bien | lupa | ninguno a la vista | — | hoja + texto |
| soluciones | juego-sistemas-dispersos (j) | 2D | bien | vaso en corte | ninguno a la vista | — | hoja + texto |
| soluciones | dos-sales | 2D | bien | curvas de solubilidad | ninguno a la vista (KNO₃ a 60 °C: 110 g ✓) | — | hoja + texto |
| soluciones | juego-porcentajes (j) | 2D | bien | columna | ninguno a la vista | — | hoja + texto |
| soluciones | juego-concentracion (j) | 2D | bien | lupa | ninguno a la vista; dos bolitas en un rectángulo grande | — | hoja + texto |
| soluciones | mezcla-dos | 2D | bien | tres vasos | ninguno a la vista (0,267 mol/L ✓) | — | hoja + texto + recálculo |
| soluciones | juego-estequiometria-solucion (j) | 2D | bien | vaso en corte | ninguno a la vista | — | hoja + texto |
| cinetica-quimica | juego-rapidez-pendiente (j) | 2D | bien | gráfica | ninguno a la vista | — | hoja + texto |
| cinetica-quimica | perfil-catalizador | 2D | bien | perfil de energía | el eje «avance» lleva números (0 y 14) que no significan nada | baja | hoja + texto |
| cinetica-quimica | juego-factores-velocidad (j) | 2D | bien | gráfica | al abrir, la recta violeta tapa a la punteada y queda aplastada (20 mL en un eje hasta 160) | baja | hoja + texto |
| cinetica-quimica | juego-orden-reaccion (j) | 2D | bien | gráfica | ninguno a la vista (6,25 veces ✓) | — | hoja + texto |
| cinetica-quimica | curva-con-todo | 2D | bien | gráfica | ninguno a la vista (0,8 · e^(−1,4) = 0,2 ✓) | — | hoja + texto + recálculo |
| equilibrio-quimico | juego-equilibrio-dinamico (j) | 2D | bien | gráfica | ninguno a la vista (equilibrio en 0,25 y 0,30 con Kc = 0,36 ✓) | — | hoja + texto + recálculo |
| equilibrio-quimico | juego-kc-kp (j) | 2D | bien | recta | ninguno a la vista | — | hoja + texto |
| equilibrio-quimico | mezcla-libre | 2D | bien | recta numérica con Q y Kc | ninguno a la vista (Q = 0,72 ✓) | — | hoja + texto |
| equilibrio-quimico | juego-grado-reaccion (j) | 2D | bien | lupa | ninguno a la vista | — | hoja + texto |
| equilibrio-quimico | juego-presiones-kp (j) | 2D | bien | lupa | ninguno a la vista | — | hoja + texto |
| acidos-y-bases | juego-acido-da-proton (j) | 2D | bien | fórmulas | la figura es «Cl—H + H₂O» en una línea de texto chico | baja | hoja + texto |
| acidos-y-bases | juego-fuerte-no-es-concentrado (j) | 2D | bien | lupa | ninguno a la vista | — | hoja + texto |
| acidos-y-bases | juego-ph-al-diluir (j) | 2D | bien | recta de pH | ninguno a la vista | — | hoja + texto |
| acidos-y-bases | juego-constante-de-acidez (j) | 2D | bien | lupa | ninguno a la vista | — | hoja + texto |
| acidos-y-bases | curva-de-titulacion | 2D | bien | gráfica | ninguno a la vista (pH 2,15 ✓, salto en 12,5 mL ✓) | — | hoja + texto + recálculo |
| electroquimica | juego-pila-galvanica (j) | 2D | bien | pila en corte | ninguno a la vista | — | hoja + texto |
| electroquimica | juego-potencial-fem (j) | 2D | bien | escala de potenciales | ninguno a la vista | — | hoja + texto |
| electroquimica | escala-completa | 2D | bien | escala de potenciales | ninguno a la vista (1,10 V ✓) | — | hoja + texto |
| electroquimica | juego-celda-electrolitica (j) | 2D | bien | celda en corte | ninguno a la vista | — | hoja + texto |
| electroquimica | bano-libre | 2D | bien | celda en corte | ninguno a la vista (3,175 g ✓) | — | hoja + texto + recálculo |
| electroquimica | mapa-libre | 2D | bien | diagrama E–pH | la vertical de pH 5,7 vale solo para Zn²⁺ 1 mol/L y la figura no lo dice; rótulo «E (V)» muy chico | baja | hoja + texto + recálculo |
| hidrocarburos | cadena-que-crece | 2D | bien | fórmula semidesarrollada | en zigzag los enlaces C–C quedan en rayitas de 3 px y la manija tapa el subíndice del último CH₃ | media | hoja + texto + recorte ampliado |
| hidrocarburos | a-contra-b | 2D | bien | compara conectividad, no forma | los mismos enlaces en rayita: cuesta «seguir las uniones», que es lo que pide la consigna | media | hoja + texto + recorte ampliado |
| hidrocarburos | espejo-no-encaja | 3D | bien | la quiralidad no existe en plano | en la vista inicial el cuarto sustituyente queda justo detrás del carbono y su rótulo cae encima: el átomo central se lee «Cl» (o «H» en CH₂FCl), el C no tiene rótulo y solo se ven tres sustituyentes | media | hoja + texto + 5 capturas (2 con giro) |
| hidrocarburos | juego-reacciones-organicas (j) | 2D | bien | fórmulas | ninguno a la vista | — | hoja + texto |
| hidrocarburos | enlace-que-gira | 3D | bien | el giro alrededor del C–C es el tema | ninguno a la vista; los H van sin rótulo | — | hoja + texto + 5 capturas (2 con giro) |
| funciones-organicas | misma-formula | 2D | bien | fórmulas | ninguno a la vista | — | hoja + texto + recorte ampliado |
| funciones-organicas | grupo-en-la-cadena | 2D | bien | fórmula con posición | la manija tapa el subíndice del último CH₃ (se lee «CH») | baja | hoja + texto + recorte ampliado |
| biomoleculas-y-productos-naturales | polimero | 2D | bien | cadena de bloques | al abrir, un «Glc» queda suelto abajo a la izquierda, lejos de los otros tres | baja | hoja + texto |
| biomoleculas-y-productos-naturales | grasa-mixta | 2D | bien | fórmula semidesarrollada | el doble enlace C=O no se ve (queda un muñón bajo el O) y el enlace C–C₁₅H₃₁ es un punto: el éster no se reconoce; además el «doble cis» del reto no se dibuja, solo se nombra | media | hoja + texto + recorte ampliado |
| biomoleculas-y-productos-naturales | juego-vitaminas-solubilidad (j) | 2D | bien | dos capas | ninguno a la vista | — | hoja + texto |
| biomoleculas-y-productos-naturales | juego-productos-naturales (j) | 2D | bien | anillo plano | enlaces del anillo en rayitas, como en hidrocarburos | baja | hoja + texto |
| biomoleculas-y-productos-naturales | dobles-y-color | 2D | bien | gráfica | el rótulo «luz visible (400–700 nm)» queda tachado por el borde de la franja; se ve un solo punto por vez, sin los otros tres ni la tendencia | baja | hoja + texto + recorte ampliado |
| recursos-naturales | dos-platos | 2D | bien | recta de temperaturas | ninguno a la vista | — | hoja + texto + recorte ampliado |
| recursos-naturales | juego-octanaje (j) | 2D | bien | lupa | ninguno a la vista (17 y 3 de 20 ✓) | — | hoja + texto |
| recursos-naturales | oxigeno-libre | 2D | bien | lupa antes/después | ninguno a la vista | — | hoja + texto |
| recursos-naturales | mena-barras | 2D | bien | dos barras | ninguno a la vista (18 kg ✓) | — | hoja + texto |
| ambiente-y-quimica-aplicada | juego-eutrofizacion (j) | 2D | bien | cadena de cajas | ninguno a la vista | — | hoja + texto |
| ambiente-y-quimica-aplicada | tres-filtros | 2D | bien | barra que se recorta | mientras corre el primer filtro, las manijas del segundo y el tercero flotan sueltas bajo la barra, sin nada que las explique | baja | hoja + texto |
| ambiente-y-quimica-aplicada | juego-polimeros-adicion (j) | 2D | bien | cadena | la leyenda «2 etilenos: 4 grupos CH₂, sin subproducto» ocupa todo el ancho y toca los dos bordes | baja | hoja + texto + recorte ampliado |
| ambiente-y-quimica-aplicada | cubo-partido | 2D | las dos | la gráfica A–k está bien en 2D, pero el cubo que se parte nunca se ve: de dónde salen las caras nuevas solo se entiende viendo los cubitos separarse | la mesa se llama «Arista y cortes juntos» y no dibuja ni arista ni cortes; «entero» se pisa con la guía punteada | baja | hoja + texto + recorte ampliado |

## 2. Listas

### Las que cambiaría de dimensión

- **ambiente-y-quimica-aplicada · cubo-partido → las dos.** Hoy es solo una recta A = 6a²k. Lo que enseña (cortar no cambia el volumen y sí destapa caras) pide ver el cubo abrirse en k³ cubitos; con un cubo girable al lado de la gráfica, cada punto de la recta tendría su objeto. Un dibujo isométrico fijo también serviría, pero las caras de atrás no se contarían.
- Ninguna 3D sobra: las siete de tandas anteriores (nube-orbital, atomo-dentro, molecula-gira, cristal-real, celda-se-repite, enlace-que-gira, espejo-no-encaja) enseñan algo con el giro. Ninguna otra 2D pide volumen: las estructuras de Lewis, las fórmulas semidesarrolladas y las lupas de partículas son notación plana, y la geometría ya está en molecula-gira.

### Las que fallan en sentido (media; no encontré ninguna alta)

1. **hidrocarburos · espejo-no-encaja**: el átomo central se lee «Cl» o «H» y falta un sustituyente a la vista. `/tmp/claude-0/s/505738692566/scratchpad/bar/q-hidrocarburos-espejo-no-encaja/01-chfcl.png` (montaje: `bar/z/espejo.png`).
2. **biomoleculas · grasa-mixta**: el C=O del éster no se ve y los enlaces son puntos. `/tmp/claude-0/s/505738692566/scratchpad/bar/z/bio.png`.
3. **hidrocarburos · cadena-que-crece y a-contra-b**: enlaces en rayitas de 3 px y manija sobre el CH₃. `/tmp/claude-0/s/505738692566/scratchpad/bar/z/hc.png`.
4. **liquidos-y-solidos · dos-liquidos**: «etanol» ilegible. `/tmp/claude-0/s/505738692566/scratchpad/bar/z/liq.png` (mitad izquierda).
5. **liquidos-y-solidos · mapa-co2**: la sublimación aplastada contra el eje y «gas» pisando «triple». `/tmp/claude-0/s/505738692566/scratchpad/bar/z/liq.png` (mitad derecha).
6. **propiedades-periodicas · tres-propiedades y dos-elementos**: la manija tapa el símbolo del elemento elegido. `/tmp/claude-0/s/505738692566/scratchpad/bar/z/pp.png`.

Tres de estos seis salen de la misma pieza, `quim-molecula` en modo semidesarrollado (enlaces cortos, manija sobre el último grupo): arreglarla una vez mejora también grupo-en-la-cadena, juego-productos-naturales y juego-reacciones-organicas.

### Las más pobres como interacción (candidatas al molde 2D)

- **enlace-quimico · dos-atomos**: dos símbolos chicos y un número en un cuadro vacío; no se ve ni la nube ni el par que se corre.
- **geometria-molecular · juego-fuerzas-intermoleculares** y **acidos-y-bases · juego-acido-da-proton**: una fórmula en una línea.
- **reacciones-y-balance · semirreacciones** y **juego-cambio-eo**: ecuación, tabla de dos números y un deslizador.
- **nomenclatura-inorganica · sal-a-mano**, **juego-sales-acidas-basicas-hidratadas** y **juego-tres-nombres**: fichas o una tabla de nombres con un selector.
- **biomoleculas · dobles-y-color**: cuatro puntos que se ven de a uno; no queda dibujada la tendencia.
- **soluciones · juego-concentracion**: dos bolitas en un rectángulo.
- **ambiente · cubo-partido**: una recta (ver arriba).

## 3. No miré

- De cada mesa 2D vi solo el estado en que abre (una captura de 360 × 640 por mesa en la hoja, cortada abajo: en varias no se ven todos los controles ni el reto completo). No cambié opciones ni moví deslizadores en ninguna 2D; por ejemplo, no vi PCl₅ ni SF₆ en juego-dativo-excepciones, el híbrido de resonancia-libre, el ácido oleico en grasa-mixta, ni las otras semirreacciones.
- No comprobé si algún reto sale ya cumplido al abrir más allá del texto del reto en la hoja (todos dicen «0 de n»). En molecula-gira y celda-se-repite el reto apareció logrado solo por recorrer las opciones con capturar.js, que es lo esperable.
- En las 3D: de nube-orbital abrí 5 de 28 capturas; de atomo-dentro, 4 de 14; de molecula-gira, 5 de 22; de enlace-que-gira, 5 de 10; de espejo-no-encaja, 5 de 8; de celda-se-repite, 5 de 6. De cristal-real no vi el final de la cuenta de hierro, diamante ni hielo, ni cobre en ningún momento, y de «Los vecinos de un átomo» solo el hielo a medio contar. No probé «Cortada», «Nodos a la vista» ni «Misma escala» de nube-orbital, ni «Dipolos a la vista» de molecula-gira, ni «A lo largo del enlace» de enlace-que-gira, ni giré la copia en espejo-no-encaja (no sé si el CHFCl₂ llega a «encaja»).
- No comprobé la configuración final del Fe³⁺ en atomo-dentro (solo lo vi a medio llenar, con 14 y 18 e⁻).
- No leí el código de ninguna mesa salvo un grep en `materia-y-energia.js` para el conteo del carbono-14; no abrí `Motor.atomosQueQuedan`.
- Tema oscuro: no lo miré.
- No recalculé más números que los marcados con «recálculo» en la tabla.
