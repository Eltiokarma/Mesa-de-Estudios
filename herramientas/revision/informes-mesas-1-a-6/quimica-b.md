# Revisión de Mesas 1 a 6 · grupo `quimica-b` (22 dic 2026)

Seis mesas de cinco unidades de química. Las capturas están en `/tmp/claude-0/s/085848463552/scratchpad/rev/<mesa>/` (el juego completo de `jugar.js`, hecho **antes** de mis cambios) y en `…/rev/<mesa>/despues/` (después, con mi sonda de Playwright sobre la app real). Las capturas de antes no se regeneraron con `jugar.js` después de corregir: el después se comprobó caso por caso con la sonda.

Pruebas corridas al final, todas juntas: los diez `nucleo/*3d.test.js` y `nucleo/kit/piezas/quim-*.test.js` de mis piezas, los cinco `contenido/teoria/quimica/<unidad>.test.js` y `plantillas/celda-galvanica/*.test.js`: **217 pruebas, 217 pasan, 0 fallas**. No corrí `npm test`, `npm run catalogo` ni `contenido/teoria/teoria.test.js` (el encargo lo prohíbe): la suite completa queda por correr al integrar.

Sobre las fuentes: los datos atómicos y los potenciales los cotejé **de memoria** contra los valores que conozco de las tablas usuales (radios de Clementi, energías de ionización del NIST, electronegatividad de Pauling, serie electroquímica del CRC). No abrí ninguna fuente en esta sesión; donde digo «coincide» quiere decir eso.

## quimica.tabla-periodica · «La tabla en columnas» (id `tabla-en-columnas`, pieza `quim-tabla-3d`)
- Recomendación: va con mejoras — las mejoras ya están aplicadas (rótulos del átomo, tamaño y contraste en oscuro); la ciencia está bien. Lo que queda es de pulido.
- Qué aporta el 3D: necesario — la altura de 36 columnas sobre la grilla de la tabla deja ver a la vez la tendencia en el periodo y en el grupo; desde una vista fija de frente las columnas de atrás quedan tapadas, y de arriba se pierde la altura.
- Jugada: casos vistos radio, ionización, electronegatividad, afinidad y carácter metálico, con Z de 1 a 36 · capturas abiertas unas 30 (de 58, más las de antes y después) · oscuro sí · computadora sí · girada sí · echado sí
- Recalculado aparte:
  - Radio del K: 243 pm (Clementi); la mesa muestra 243 pm; coincide sí.
  - Energía de ionización del He: 2372 kJ/mol, la mayor; la mesa la marca como máximo; coincide sí.
  - Afinidad: Cl 349 kJ/mol mayor que F 328 kJ/mol; la mesa los muestra así; coincide sí.
  - Electronegatividad máxima: F 3,98; coincide sí. Br: 4 capas y 7 electrones de valencia; coincide sí.
- Regla 3: no adelanta — las Predice piden Rb (Z = 37), yodo (Z = 53), plata (Z = 47) y si el silicio conduce; la mesa llega al Kr (Z = 36) y al tocar el Si solo dice «semimetal».
- Se entiende sin profesor: a medias — en los metales de transición el átomo muestra «2 de valencia» junto a «grupo 8» (es la definición del glosario, el nivel más alto), y puede chocar con lo que la idea 3 dice del grupo.
- Problemas:
  - [media] En oscuro, «Carácter metálico» no se distinguía: cuerpo de columna contra ficha de metal 2,3:1, y semimetal contra no metal 1,1:1 (medido sobre la captura) — corregido: sí (`nucleo/kit/piezas/quim-tabla-3d.js`, `MUNDO.oscuro`: fichas `metal #544a66`, `semi #40364f`, `nometal #221b2c`, `noble #30283c`, y pie de columna más claro, L186; ahora cuerpo contra ficha de metal 3,04:1 y peana más de 4:1; siguen en tinta, sin verde).
  - [media] Rótulos que se pisan al inicio: en el helio «1 capa» con «2 de valencia», y el Z con el valor de la columna en muchos elementos — corregido: sí (`nucleo/periodica3d.js`, en `escena`: Z y capas apilados al costado del átomo opuesto al elemento, valencia arriba; recorrido Z = 1 a 36 en afinidad, radio y metal, a 360 px y a 1366 px: 0 choques en la vista inicial).
  - [baja] La tabla quedaba chica a 360 px (unos tres cuartos del ancho) — corregido: sí (`distancia: 33`, antes 36; con 31 se cortaba la esquina al girar).
  - [baja] Girada casi de canto, los rótulos se amontonan — corregido: no (haría falta que `vivo3d.js` separe rótulos; no se puede tocar).
  - [baja] El carácter metálico se mide con la energía de ionización (H 0,54; C 0,66): es un modelo discutible — corregido: no (es decisión de diseño; propuesta: que la consigna diga «medido con la ionización»).
  - [baja] En oscuro, la columna marcada se distingue poco por el color; se reconoce por el rombo y el halo — corregido: no.
- Mejoras que quedan por hacer: aclarar «de valencia» en los metales de transición; el rótulo «AE: sin anión estable» del Be es largo; el amontonamiento al girar depende de `vivo3d.js`.
- Capturas clave: antes `…/rev/tabla/antes/osc-metal-z14.png`; después `…/rev/tabla/despues/osc-metal-z14.png`, `…/rev/tabla/despues/cel-claro-He.png`, `…/rev/tabla/despues/cel-osc-metal-z14-giro2.png`.
- No miré: la galería entera en computadora oscuro; el echado después del cambio de distancia (antes del cambio la cáscara de la app ya cortaba la figura en echado); los 36 valores uno por uno contra una fuente abierta.

## quimica.propiedades-periodicas · «La maqueta de las tendencias» (id `maqueta-tendencias`, pieza `quim-relieve-3d`)
- Recomendación: va con mejoras — aplicadas (placa, rótulos de pares y un dato del reto 4). Queda una fuga de Regla 3 que la unidad ya tenía en sus mesas 2D.
- Qué aporta el 3D: necesario — el relieve muestra las dos tendencias a la vez y dónde se rompen; en una vista fija se pierde una de las dos direcciones.
- Jugada: casos vistos tabla entera, periodo 3, halógenos, Na y Cl, excepciones, con las cinco propiedades · capturas abiertas unas 25 (de 70) · oscuro sí · computadora sí · girada sí · echado no
- Recalculado aparte:
  - Extremos de radio: Rb 265 pm y He 31 pm; la mesa los muestra; coincide sí.
  - Ionización: He 2372 y Rb 403 kJ/mol; coincide sí.
  - Halógenos, radio: I 115 pm y F 42 pm; coincide sí. Afinidad Cl 349 y Ca −2; electronegatividad F 3,98 y Rb 0,82; coincide sí.
  - Reto 4: F está en el periodo 2 e I en el 5: tres niveles de diferencia; la mesa decía «cuatro»; coincide no (corregido).
- Regla 3: adelanta la Predice de la idea 1 («¿cómo cambia el radio del Na al Cl?» → baja, de 190 pm a 79 pm) porque los casos «Periodo 3» y «Na y Cl» con Radio rotulan «Na 190 pm > Cl 79 pm». No es una fuga nueva: las mesas que la unidad ya tenía (`tres-propiedades`, `dos-elementos`) muestran lo mismo. No lo cambié: no hay arreglo chico (habría que quitar el caso o el radio). La idea 3 (P 1012 frente a S 1000) no se rotula.
- Se entiende sin profesor: sí — con la salvedad de «Carácter metálico» + «Excepciones».
- Problemas:
  - [media] El rótulo «crece» tapaba la placa de la propiedad («Radio atómico (pm)») a 360 px y al girar — corregido: sí (`nucleo/kit/piezas/quim-relieve-3d.js` L161: la placa queda fija abajo, como pie de figura, y ya no gira con la base; «crece» se movió).
  - [media] En los pares (Na y Cl, excepciones) los dos rótulos de valor se pisaban — corregido: sí (L265: se abren a los lados).
  - [media] Reto 4, texto de acierto: «cuatro niveles más abajo» — corregido: sí (`contenido/teoria/quimica/propiedades-periodicas.js` L1609: «tres»).
  - [alta] Regla 3, idea 1 (arriba) — corregido: no (decide quien coordina; propuesta: en esta mesa, que «Na y Cl» abra en ionización y que el radio de ese par no se rotule con número).
  - [baja] «Carácter metálico» + «Excepciones» dice «O supera a N»: es un artefacto de medir el carácter metálico con la ionización — corregido: no (propuesta: sin excepciones para esa propiedad).
  - [baja] Algunos símbolos quedan tapados por el rótulo del valor.
- Mejoras que quedan por hacer: las dos propuestas de arriba.
- Capturas clave: antes `…/rev/maqueta-tendencias/h1.png`; después `…/rev/maqueta-tendencias/despues/h.png`, `h2.png`, `h3.png`.
- No miré: echado; computadora en oscuro; los 36 datos uno por uno (miré extremos, el periodo 5 y los pares).

## quimica.acidos-y-bases · «El banco del pH» (id `banco-del-ph`, pieza `quim-ph-3d`)
- Recomendación: va con mejoras — aplicadas (rótulos de las lupas y el volumen con un decimal). Las cuentas están todas bien.
- Qué aporta el 3D: de contexto — los frascos, la bureta y las lupas se entienden igual de frente; girar no descubre nada. Da ambiente de laboratorio, no información.
- Jugada: casos vistos casa, fuerte y débil, titulación, dilución, antiácido · capturas abiertas unas 25 (de 56) · oscuro sí · computadora sí · girada sí · echado no
- Recalculado aparte:
  - HCl 0,1 mol/L: pH = 1,00; la mesa 1,00; coincide sí.
  - Acético 0,1 mol/L con Ka 1,8 × 10⁻⁵: x = 1,33 × 10⁻³, pH = 2,88 (α 1,33 %, 1 de cada 40); la mesa 2,88; coincide sí. Con 0,005: 2,30 y 3,54; coincide sí.
  - Titulación de 25 mL: V = 16,8 mL → pH 1,71; V = 25,0 → 7,00; V = 25,2 → 10,60 (la fenolftaleína vira entre 8,2 y 10: correcto); V = 28,9 → 11,86; coincide sí.
  - Dilución ×10 del HCl 0,01: pH 2 → 3; con 48 mL, 2,68; coincide sí.
  - Antiácido: 140 mg de Mg(OH)₂ (58,32 g/mol) → 4,80 mmol de OH⁻, pH 2,70; coincide sí.
- Regla 3: no adelanta el número. La Predice de la idea 3 pide el pH de un HCl de pH 2 diluido 100 veces (4); la mesa parte del mismo frasco y lo diluye 10 veces (pH 3), y el reto dice «el pH subió 1». Adelanta el mecanismo, no la respuesta. Las Predice de las ideas 2, 5 y 6 no se ven.
- Se entiende sin profesor: sí.
- Problemas:
  - [media] En «Fuerte y débil», los rótulos de las dos lupas se pisaban, y el de la escala con la lupa — corregido: sí (`nucleo/kit/piezas/quim-ph-3d.js` L80: lupas en x ±1,42; rótulo de la escala más arriba).
  - [media] Los nombres de los frascos salían atenuados (quedaban dentro de la losa y la app los toma por tapados) — corregido: sí (delante del canto de la mesa).
  - [baja] En la dilución, «V = 14 mL» con concentraciones de 13,5 a 13,75 mL — corregido: sí (`contenido/teoria/quimica/acidos-y-bases.js`: V con un decimal en rótulo, lectura y texto alternativo).
  - [baja] En la titulación, «V (mL)» de la pizarra roza el rótulo de la lupa (8 × 7 px); girada, los rótulos de las lupas se pisan — corregido: no.
  - [baja] El reto de «Fuerte y débil» no trae pista propia: sale la genérica «Cambia un control a la vez…» — corregido: no (propuesta: «Sube la concentración del HCl hasta ver 30 bolitas en su lupa.»).
- Mejoras que quedan por hacer: las dos de arriba.
- Capturas clave: antes `…/rev/banco-del-ph/h1.png` a `h4.png`; después `…/rev/banco-del-ph/despues/h.png`.
- No miré: echado; el viraje del indicador cuadro por cuadro; el después en oscuro y en computadora.

## quimica.electroquimica · «Pilas en el banco» (id `banco-pilas`, pieza `quim-electro-3d`)
- Recomendación: va con mejoras — aplicada la que importaba: la pila de Zn y Ag (1,56 V) se cambió por la de Zn y Ni (0,51 V). Con eso ya no adelanta ninguna Predice.
- Qué aporta el 3D: de contexto — dos vasos, puente y cable se leen bien de frente; girar solo cambia el punto de vista (y al girar los rótulos «ánodo» y «cátodo» se cruzan). El grosor de las placas se ve igual en plano.
- Jugada: casos vistos Daniell, Mg–Cu, Zn–Ag (antes), Zn–Ni (después) · capturas abiertas 12 (de 40, antes) y 4 de después · oscuro sí · computadora no · girada sí · echado no
- Recalculado aparte (F = 96 500 C/mol, masas de academia):
  - Daniell: 0,34 − (−0,76) = 1,10 V; con 5 A y 30 min, Q = 9000 C: Zn −65 · 9000 / (2 · 96 500) = −3,03 g, Cu +2,96 g; la mesa: 1,10 V, −3,03 g, +2,96 g; coincide sí.
  - Mg–Cu: 0,34 − (−2,37) = 2,71 V; con 10 A y 60 min: Mg −4,48 g, Cu +11,84 g; coincide sí.
  - Zn–Ni: −0,25 − (−0,76) = 0,51 V; con 5 A y 30 min: Ni +58,7 · 9000 / (2 · 96 500) = +2,74 g; la mesa: 0,51 V, −3,03 g, +2,74 g; coincide sí.
- Regla 3: no adelanta (después del cambio). Antes adelantaba la Predice de la idea 2 («¿cuánto marca la pila de Zn y Ag?» → 1,56 V) en la lectura, en el rótulo del voltímetro y en el texto alternativo. Las Predice de las ideas 1 (puente salino), 3 (Zn y Cu en HCl), 5 y 6 no se ven en esta mesa; el puente mueve cationes hacia el cátodo y aniones hacia el ánodo sin nombrarlos.
- Se entiende sin profesor: sí.
- Problemas:
  - [alta] Mostraba 1,56 V en Zn–Ag — corregido: sí. `nucleo/electro3d.js` L46 (`zn-ni`, «Pila de Zn y Ni», con el motivo y la fuente en la cabecera; densidad del Ni 8,90 g/cm³); `nucleo/kit/piezas/quim-electro-3d.js` (placa de níquel gris cálido y disolución verde pálido, que es el color real del Ni²⁺); `contenido/teoria/quimica/electroquimica.js` L1427 (reto 4: «…la de zinc y níquel…»; el orden de los retos y los `id` no cambian); las tres pruebas actualizadas, con dos comprobaciones nuevas: ninguna pila de la mesa marca 1,56 V ni usa plata.
  - [baja] Las masas salían con distinta cantidad de decimales («−3 g» junto a «+2,93 g») — corregido: sí (`electroquimica.js` L1366: siempre dos decimales).
  - [baja] Girada media vuelta, «ánodo −» y «cátodo +» quedan cruzados respecto de la lectura, y el rótulo de masa de atrás sale atenuado — corregido: no (es propio de girar).
- Mejoras que quedan por hacer: ninguna obligatoria.
- Capturas clave: antes `…/rev/banco-pilas/h2.png` (1,56 V); después `…/rev/banco-pilas/despues/h.png`.
- No miré: computadora ni echado después del cambio; la animación de los iones del puente cuadro por cuadro (la cubre la prueba de la pieza).

## quimica.electroquimica · «Cubas en el banco» (id `banco-cubas`, pieza `quim-electro-3d`)
- Recomendación: va con mejoras — aplicadas (rótulos y «condiciones normales»). La ciencia está bien: cátodo (−) a la salida de la fuente, ánodo (+), electrones del ánodo a la fuente y de la fuente al cátodo, H₂ el doble que O₂.
- Qué aporta el 3D: de contexto — cuatro montajes reconocibles (tubos, llave, tanque, crisol); girar no agrega información.
- Jugada: casos vistos agua, cobreado, refinación, NaCl fundido · capturas abiertas 8 (antes) y 8 de después · oscuro sí · computadora sí (solo lecturas y choques de rótulos, no abrí las imágenes) · girada sí · echado no
- Recalculado aparte:
  - Agua, 10 A y 30 min: Q = 18 000 C; O₂ = 18 000 / (4 · 96 500) · 22,4 = 1,04 L; H₂ = 2,09 L; la mesa: 18 000 C, 2,09 L y 1,04 L; coincide sí.
  - Cobreado, 9 A y 19 min: Q = 10 260 C; Cu = 63,5 · 10 260 / (2 · 96 500) = 3,38 g; coincide sí.
  - Refinación, 10 A y 55 min: Q = 33 000 C; 10,86 g; coincide sí.
  - NaCl fundido, 10 A y 40 min: Q = 24 000 C; Na = 23 · 24 000 / 96 500 = 5,72 g; Cl₂ = 24 000 / (2 · 96 500) · 22,4 = 2,79 L; coincide sí.
- Regla 3: no adelanta — la Predice de la idea 4 pregunta qué sale en el cátodo con NaCl **en agua** (hidrógeno); la mesa tiene agua con Na₂SO₄ (da H₂) y NaCl **fundido** (da Na), no la salmuera. Deja las dos piezas del razonamiento, no la respuesta. La de la idea 5 (cubas en serie, 10,8 g de Ag) no se puede armar aquí.
- Se entiende sin profesor: sí.
- Problemas:
  - [media] Los litros de gas se calculan con 22,4 L/mol y la mesa no lo decía — corregido: sí (`electroquimica.js` L1436, consigna: «…Los gases están en condiciones normales.»; para no pasar el tope de 25 palabras la consigna perdió «En una cuba,» y quedó «Una fuente empuja los electrones. Elige montaje y corriente: cada segundo son seis minutos. ¿Qué aparece en cada electrodo? Los gases están en condiciones normales.»).
  - [media] En el agua, «H₂» y «O₂» se pisaban siempre (15 × 9 px), y «ánodo +» con «cátodo −» en el cobreado y la refinación — corregido: sí (`quim-electro-3d.js`, `armado`: el rótulo del H₂ va al costado de su tubo; los signos, más separados). Medido al final a 360 px en claro, en los cuatro montajes: 0 choques.
  - [baja] «O₂ 0 L» junto a «H₂ 0,01 L» — corregido: sí (los litros, siempre con dos decimales).
  - [baja] En el NaCl girado, «cátodo −» se cruza con «Q» — corregido: no.
- Mejoras que quedan por hacer: revisar con Gerson la consigna recortada.
- Capturas clave: antes `…/rev/banco-cubas/h1.png`; después `…/rev/banco-cubas/despues/h.png` y `h2.png`.
- No miré: echado; las imágenes de computadora; la entrada de los primeros 350 ms después del cambio.

## quimica.soluciones · «El banco del laboratorio» (id `banco-laboratorio`, pieza `quim-soluciones-3d`)
- Recomendación: va con mejoras — aplicadas (rótulos y «anhidro»). Queda una incoherencia de dibujo: el sólido se pinta azul y la masa molar es la del anhidro.
- Qué aporta el 3D: de contexto — seis montajes de banco; el color y las bolitas se leen igual de frente.
- Jugada: casos vistos los seis · capturas abiertas 8 (antes) y 5 de después · oscuro no (no abrí las de oscuro) · computadora sí (solo lecturas y choques, no abrí las imágenes) · girada sí · echado no
- Recalculado aparte:
  - Matraz: 20 g / 159,5 g/mol = 0,1254 mol; en 0,250 L, 0,502 mol/L; la mesa: n = 0,125 mol, C = 0,5 M (texto alternativo 0,502); coincide sí.
  - Diluir: 100 mL de 0,502 M = 0,0502 mol; a 500 mL, 0,1003 M; coincide sí.
  - Mezclar: 0,0502 + 0,200 · 0,10 = 0,0702 mol en 300 mL = 0,234 M; coincide sí.
  - Sal y azúcar, 30 g: 30 / 58,5 · 2 = 1,03 mol de iones; 30 / 342 = 0,088 mol; razón 11,7 («unas doce veces»); coincide sí.
  - KNO₃, 30 g en 50 g de agua (60 g por 100 g): entre 30 °C (45,8) y 40 °C (63,9), 37,8 °C; la mesa disuelve el último cristal a 38 °C, «caben 30,1 g»; coincide sí.
  - Suero: 9 g en 1000 mL = 0,9 % m/v; 0,154 mol; coincide sí.
- Regla 3: no adelanta — las Predice (agitar la sal del fondo, porcentaje en masa de una salmuera, cuál frasco tiene más volumen, molaridad de lo que queda en la jarra) no se ven en ningún caso.
- Se entiende sin profesor: sí.
- Problemas:
  - [media] El texto no decía que el sulfato de cobre es el anhidro (159,5 g/mol), y la misma unidad tiene un ejemplo con el pentahidratado (249,5 g/mol) — corregido: sí (`contenido/teoria/quimica/soluciones.js` L1403, texto alternativo, y L1443, pista del reto 1: «El CuSO₄ anhidro tiene 159,5 g/mol: masa = 0,50 · 0,250 · 159,5.»).
  - [media] El sólido que se pesa se dibuja azul (`cristalCu`), y el anhidro real es blanco grisáceo; el azul es del pentahidratado — corregido: no (cambiar el color o la masa molar toca el diseño; propuesta: pintar el polvo casi blanco, que se vuelve azul al disolverse, o pasar a CuSO₄·5H₂O con 249,5 g/mol y 31 g para 0,50 M).
  - [media] A 360 px «0,68 mol de iones» tapaba «0,058 mol de azúcar», y «B: 0,1 M» se pisaba con la molaridad de la mezcla — corregido: sí (`nucleo/kit/piezas/quim-soluciones-3d.js` L478: los rótulos de arriba se abren y el de la mezcla sube; sin choques a 360 px ni a 1366 px en los seis casos al final).
  - [baja] La misma solución sale «0,5 M» en el matraz y «0,502 M» al empezar a diluir — corregido: no (propuesta: tres decimales en los dos).
- Mejoras que quedan por hacer: el color del sólido y la coherencia de decimales.
- Capturas clave: antes `…/rev/banco-laboratorio/h2.png`; después `…/rev/banco-laboratorio/despues/h.png`.
- No miré: oscuro; echado; las imágenes de computadora; la tabla de solubilidad del KNO₃ contra el CRC (el motor mismo dice «por contrastar con el CRC Handbook»; los valores son los usuales de los textos).

## Preguntas abiertas

**a) Electroquímica: ¿van las dos mesas?** Sí, las dos, separadas como pidió Gerson. El problema era uno solo: «Pilas» mostraba 1,56 V en Zn–Ag, la respuesta de la Predice de la idea 2. Cambié esa pila por **Zn–Ni: E°celda = −0,25 − (−0,76) = 0,51 V**, con los potenciales de la tabla que ya usa la unidad (`plantillas/celda-galvanica/motor.js`: serie electroquímica de Vanýsek, CRC Handbook, redondeada a dos decimales como en las academias). Por qué esa: el níquel es uno de los seis pares del juego de la idea 2 (Mg, Zn, Fe, Ni, Pb, Cu), que deja la plata fuera a propósito; 0,51 V no es respuesta de ninguna Predice ni de un ejemplo (solo aparece dentro de la solución de «La pareja que más da», cuya respuesta es «Con magnesio»); evité Fe–Cu (0,78 V, la misión del juego), Pb–Cu (0,47 V), Zn–Fe (0,32 V) y Ni–Cu (0,59 V), que sí son respuestas. El zinc sigue de ánodo, así que el reto 4 («el zinc perdió la misma masa en las dos pilas») vale igual, y Mg–Cu sigue siendo la que más marca (reto 1). Dato nuevo: densidad del níquel 8,90 g/cm³ (valor del CRC, de memoria). «Cubas» no adelanta nada.

**b) «Carácter metálico» en oscuro.** Medido: 2,3:1 entre la columna y la ficha de metal, y 1,1:1 entre semimetal y no metal. Arreglado en la pieza, en tinta y sin tocar `kit.css` ni `vivo3d.js`: 3,04:1 y más de 4:1 contra la peana.

**c) Rótulos que se pisan al inicio.** Confirmado («1 capa» con «2 de valencia» en el helio, y Z con el valor). Arreglado en el motor de la escena: 0 choques de Z = 1 a 36 a 360 px y a 1366 px en la vista inicial. La tabla quedaba algo chica a 360 px: acerqué la cámara de 36 a 33. Al girar casi de canto se siguen amontonando; eso pide anticolisión en `vivo3d.js`.

**d) Galio.** No lo toqué: sigue en 41 kJ/mol. No abrí ninguna fuente, así que queda sin resolver, tal como se pidió.

**Para decidir quien coordina:** (1) la fuga de Regla 3 de la maqueta de tendencias (Na 190 pm > Cl 79 pm), que ya existía en las mesas 2D de la unidad; (2) el sólido azul con masa molar de anhidro en Soluciones; (3) la consigna recortada de «Cubas».
