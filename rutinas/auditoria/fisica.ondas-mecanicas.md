# Auditoría de contenido: «Ondas mecánicas y sonido» (fisica.ondas-mecanicas)

Auditor: cierre delegado de la etapa 18 (23 dic 2026), sobre el árbol `a/etapa-18-parte-2`. No escribí la unidad.
Objeto: `contenido/teoria/fisica/ondas-mecanicas.js` (6 ideas, 90 ejemplos), la pieza `nucleo/kit/piezas/fis-cuerda.js`, la
práctica `plantillas/fis-ondas/` y el papel de `plantillas/ondas-llegadas/`. El laboratorio (4 mesas, «Cinco ondas» 3D
primera) no se tocó.

## Cómo se revisó

- Capturas del lector (`cierre-ondas/lector`, 138 PNG, sin repetidas ni pantallas de error) y, después de corregir,
  `cierre-ondas/v3` (138 PNG).
- **Cuentas rehechas aparte, por otro camino que el del contenido:**
  - Los 90 ejemplos, a mano, uno por uno: respuesta y valor de cada alternativa incorrecta con el error que dice su
    explicación (por ejemplo, 0,21 s = 1020/4760; 2,53 m/s = √(25,6/4); 0,16π · 10⁶ W = 10⁴ · 16π). Todos cuadran.
  - Predicciones (6) con sus distractores, misiones (6, con la grilla de cada control) y las preguntas de «En el
    mundo» (6): todas cuadran.
  - «Así se resuelve» y «Ahora tú», 200 semillas por idea (2400 casos), con un script propio que **lee el enunciado** y
    rehace la respuesta con las fórmulas (`cierre-ondas/verificar-semillas.js`); en la película (y–t) mide el período en
    la curva dibujada. También comprueba una sola correcta y que ningún distractor valga lo mismo. Resultado final: 0
    fallas. En la primera pasada salieron los hallazgos M5 y M6 (abajo).
  - `fis-ondas/casos.json` (19 casos) y los 8 problemas de su papel, a mano: todos cuadran. Los 7 de `ondas-llegadas`,
    a mano: cuadran.
- Validador simulando `calidad: 2` (`Teoria.problemas` con la marca puesta en memoria, 200 semillas): 0 hallazgos al
  final (al principio también 0; los textos que alargué en las correcciones se ajustaron a sus topes).
- Regla del papel simulando la marca (punto 18 del método): antes, `ondas-llegadas` p1 a p7 sin Datos; después, 0.
- `herramientas/ecuaciones-ancho.js` a 390 px: todo cabe, antes y después.

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 5 (figura), 10 | idea 2, «Así se resuelve» (tipo λ en cm) | El rótulo dice «λ = 30 cm» y la soga dibujada tiene λ = 0,5 m (`soga2(min(4, 200/cm))` se topaba en 4 Hz). La regla en metros deja medir la diferencia. | `sogaLam(λ)`: la soga sale con la λ del caso, su regla y su llave. |
| A2 | 5, 10 | idea 2, «Así se resuelve» (cambio de medio) | Siempre el mismo dibujo (λ₁ = 1 m, λ₂ = 0,5 m) aunque el caso pase del aire al acero (λ quince veces mayor). | `dosMedios(λ₁, λ₂)`: la razón dibujada es la de los datos; sin regla, porque va a escala propia. |
| A3 | 5, 10 | idea 3, «Así se resuelve» | Siempre la soga de k = 2π (λ = 1 m) aunque el caso diga 4π o 5π. | El dibujo usa k y ω del caso. El sentido no se dibuja: es lo que se pregunta (punto 5). |
| A4 | 5 | idea 2, ejemplos 3, 7 y 8 | Ej. 3: dibujo con λ = 2 m y respuesta 2,5 m. Ej. 7: llave «0,6 m» que mide 0,5 m. Ej. 8: llave «cinco crestas: 8 m» que abarca 3 m. Todos con regla. | Perfiles y llaves con los datos de cada ejemplo (ej. 8 en una soga de 10 m). |
| A5 | 5 | idea 6, Predice | «Se enciende otro igual», pero hay un solo parlante dibujado; y 60 dB a 5 m no cuadra con el parlante de Juega (80 dB a 1 m darían 66 dB). | Dos parlantes (`dos: true` en la pieza) y el alumno a 10 m, donde el parlante de Juega da 60 dB. Se conservan pregunta, opciones e ids. |

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 5 | idea 1, ejemplo 8 | Riel de 1,5 km con regla de 0 a 1,4 m. | Sin regla. |
| M2 | 3 (notación) | idea 1, Juega | La lectura usa v sin dar su valor. | La consigna da v = 2 m/s y la lectura escribe 0,5 + 2 · t. |
| M3 | 3 | idea 2, Mira paso 1 | T aparece antes de decir qué es. | «el tiempo de una oscilación, el período T, es 1 s». |
| M4 | 13 (Datos) | idea 5, ejemplos 3 y 13 | Dato «n vientres tienen n + 1 nodos»: es la respuesta del ejemplo 3. | Datos con la definición de nodo y de vientre; el alumno cuenta. |
| M5 | 13 (distractores) | idea 4, «Ahora tú» (v en la cuerda), unas 1 de cada 3 semillas | La alternativa √(μ/F) salía «0 m/s» (un decimal). | Tres decimales debajo de 1 m/s. |
| M6 | 1, 13 | idea 4, «Así se resuelve» y «Ahora tú» (factores) | «Se cambia la tensión por la misma de antes…»; y la explicación del distractor decía «las dos cambiaron» cuando cambiaba una. | `cambioCuerda`: dice solo lo que cambia; el siFuera dice «una de las dos» cuando toca. |
| M7 | 10 (credibilidad) | idea 2, generados (medios) | Sonido en el agua a 1360 m/s y en el aire a 300 m/s. | 1500 m/s y 340 m/s (se agregó λ₁ = 0,75 m para que haya casos exactos). |
| M8 | 9 (niveles) | idea 2, ejemplo 15 | El nivel 3 repetía el ejemplo 5 de nivel 1 (mano más rápida: v igual, λ a la mitad). | Nuevo: triple de frecuencia y una soga el doble de rápida, λ = 1,2 · 2/3 = 0,8 m (letra E, como antes). |
| M9 | 6 (pasos) | idea 6, ejemplos 2, 8, 12 y 14; idea 5, ejemplo 14 | «80 dB es 10⁸ veces el umbral» sin mostrar cómo se deshace el logaritmo; «v = 2 · 0,8 · 50» sin decir de dónde sale. | Dato «Si log x = a, entonces x = 10ᵃ» y el paso escrito; en el 14 de la idea 5, «de f₁ = v/(2L) se despeja v = 2 · L · f₁». |
| M10 | 5 | idea 6, ejemplos 1, 2, 3, 6 y 7; «Así se resuelve» de dos tipos | El dibujo trae una distancia r que el ejercicio no usa. | Sin la cota de r (`cota: false` en la pieza). |
| M11 | 8 (objetos) | pieza, polea y pesa; vibrador; sonómetro | La polea y la pesa eran minúsculas (la pesa se leía como poste); el vibrador era un rectángulo; el sonómetro parecía un celular y su lectura quedaba pegada al parlante. | Polea en el borde de una mesa y pesa con gancho; vibrador con una onda dibujada, cable y varilla; sonómetro con micrófono y pantalla, en la otra mano, con su lectura al lado. |
| M12 | 3, 4 | idea 6, Juega | «I = 10⁻⁴ / 1 = 100 µW/m²»: no se ve r² y µW no se explica. | «I = 10⁻⁴ / r² = 2,5 × 10⁻⁵ W/m²» (con «≈» cuando redondea). |
| M13 | 3 | idea 3, Lee y Juega | «Esta soga» sin escala vertical; el punto naranja sin nombre; rad/m y rad/s sin explicar. | Cota de 2 cm, rótulo «cresta» y la leyenda dice qué es rad/m y rad/s. |

### Baja

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | rótulos de las ideas 1, 2, 4, 5 y 6 y ecuaciones de la regla | «·» como separador («n = 3 · L = 3 · λ/2», «F = 16 N · t = 0,05 s»): se lee como multiplicación. | Punto y coma, coma o renglón aparte; el «·» queda solo para multiplicar. |
| B2 | idea 4, regla | La flecha de v tapaba «kg/m». | F y μ en dos renglones. |
| B3 | color | L turquesa, como y y A. | L en tinta en toda la unidad (la prueba de colores lo dice). |
| B4 | idea 1, Predice | Dato «cerca de 1 m de la mano» sin escala en el dibujo. | «entre la mano y el otro extremo del resorte». |
| B5 | idea 1, «Así se resuelve» y «Ahora tú» | «A los 1 s»; el pulso lleno sin decir de qué instante. | «En t = 1 s»; rótulos «lleno: t = …» y «punteado: t = …». |
| B6 | idea 2, generados | «Pasa a el aire». | «Pasa al aire / al acero / a un vidrio». |
| B7 | idea 3, ejemplo 14 | «12 m divide k entre ω» (falta el × 6). | «12 m usa k/ω = 2 como rapidez». |
| B8 | idea 4, Predice | «Se cambia por otra cuerda» y el dibujo muestra dos cuerdas atadas. | El texto dice que están atadas; mismas opciones e ids. |
| B9 | idea 5, Lee y Juega | Lleno y punteado sin rótulo; «vientre» sin decir qué es en Juega. | Rótulo «llega (lleno); vuelve (punteado)», «vibrador» y la leyenda de n. |
| B10 | pieza, regla | Una cuerda de 2,4 m con la regla hasta 2. | La regla marca el largo entero si no queda pegado a la marca anterior. |
| B11 | idea 6, regla | «∝» sin explicar. | El rótulo dice «a 1 m: 80 dB; a 10 m: 60 dB»; el Dato de amplitud lo dice en palabras. |
| B12 | idea 3, generados | Ejemplos 9 y 15 (rapidez máxima de un punto) son el mismo tipo en niveles 2 y 3. | No se tocó: el 15 suma alternativas con errores reales. |

## Puntos pedidos en el encargo

- **(a) Cuentas:** rehechas aparte, ver arriba. Sin errores de cálculo en el contenido original; los hallazgos de
  cuentas son de presentación (M5) o de texto (M6).
- **(b) D3, papel de `ondas-llegadas`:** sus 7 problemas no traían Datos y la regla del papel con calidad 2 fallaba
  (`p1…p7 papel-datos`). Se agregó el campo `datos` (fórmulas, sin el paso: no se dio «la misma distancia» ni, en p7,
  que la frecuencia no cambia, porque es lo que pregunta). Simulación del punto 18: 0 fallas.
- **(c) D2, detector de igualdades:** confirmado. `TeoriaReglas.igualdadesDe('10⁻¹² · 10⁹ = 10⁻³')` evalúa el lado
  izquierdo como 0 y la marca falsa (igual con `10⁻¹² · 10⁴ = 10⁻⁸`). La unidad no lo dispara porque escribe
  «I₀ · 10⁹». No se tocó `nucleo/`: queda para quien mantenga `nucleo/teoria-reglas.js` (la potencia con exponente
  negativo de dos cifras multiplicada por otra potencia).
- **(d) F y T:** F es la tensión en toda la teoría, los Datos, la práctica y su papel; T es siempre el período. El único
  «T» de tensión es el id interno del control de la mesa «guitarra» del laboratorio, que muestra la palabra «tensión» y
  no la letra (el laboratorio no se toca).
- **(e) Fuentes de «En el mundo»:**
  - Farkas, Helbing y Vicsek (2002), Nature 419: 131-132: **cotejada** (unos 12 m/s, 20 asientos por segundo; resumen
    en Nature y preprint arXiv cond-mat/0210073).
  - Jones y Holderied (2007), Proc. R. Soc. B 274: 905-912: **cotejada la cita** (existe, es la revisión citada); la
    cifra de 68 600 Hz es un ejemplo de la pregunta, no de la fuente.
  - NOAA y red DART: **cotejada** en lo que usa: más de 800 km/h en mar profundo (200 m/s está en el rango), períodos de
    5 min a 2 h y longitudes de cientos de km; los sensores de fondo miden la altura del mar sobre ellos.
  - NIOSH (1998), 98-126: **cotejado** el límite de 85 dBA en 8 h y el cambio de 3 dB; la tabla con 94 dBA → 1 h no se
    pudo abrir (el archivo histórico no está en la red de la sesión), pero sale de esas dos reglas.
  - Fletcher y Rossing (1998), The Physics of Musical Instruments: **sin cotejar** (libro, sin texto en línea); lo que
    se afirma (cuerdas entorchadas, octava en el traste 12) es física estándar.
- **(f) Dibujos sin rótulo:** el resorte con la espira pintada se reconoce. El parlante sí; el sonómetro, la polea con la
  pesa y el vibrador no se reconocían y se rehicieron (M11). Siguen siendo dibujos de prueba (`data-prueba`): Gerson
  decide si se encargan.

## Lo que está bien y hay que copiar al molde

- Cada idea con su objeto en la primera pantalla y la física en el motor (`plantillas/ondas/motor.js`).
- La prueba propia rehace los 90 ejemplos con fórmulas escritas en la prueba, y las misiones se buscan en la grilla de
  sus controles.
- Distractores con errores reales del examen (λ/2 por λ, sumar decibeles, πr² por 4πr², 1/r por 1/r²).
- Predice 3 (película y–t) obliga a distinguir foto y película sin delatar nada.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `escala-dibujo` | Si una figura con regla tiene una llave que dice una medida («0,6 m», «λ = 30 cm»), la llave mide eso en la escala del dibujo. | Sí: la pieza conoce `largo` y las llaves; ya está en la prueba de la unidad (`los dibujos van a la escala de sus datos`). |
| `dibujo-del-caso` | En «Así se resuelve», el dibujo sale de los datos del caso (no de un caso fijo). | En parte: comparar los dibujos de semillas con datos distintos; si son idénticos con datos distintos, avisar. |
| `separador-punto` | En rótulos y lecturas, «·» solo entre factores; entre dos datos va «;» o «,». | Sí: «·» con una letra seguida de «=» a cada lado («F = 16 N · t = …»). |
| `decimales-distractor` | Ninguna alternativa se redondea a 0. | Sí. |
| `igualdad-falsa` (arreglo) | `igualdadesDe` debe evaluar bien productos de potencias de 10 con exponente negativo (D2). | Sí, en `nucleo/teoria-reglas.js`. |

## Correcciones (23 dic)

Todo lo Alto, lo Medio y lo Bajo de las tablas, salvo B12, quedó corregido como dice su columna «Corrección». Archivos:

- `contenido/teoria/fisica/ondas-mecanicas.js`: figuras desde los datos (`sogaLam`, `dosMedios`, soga3 con k y ω del
  caso, perfiles de los ejemplos 3, 7 y 8 de la idea 2), Predice 6 con dos parlantes a 10 m, textos de las ideas 1 a 6,
  Datos nuevos (`D.inv`, `D.nodos`, `D.ampl`), ejemplo 15 de la idea 2 nuevo, medios creíbles, `cambioCuerda`,
  decimales del distractor, L en tinta, separadores.
- `contenido/teoria/fisica/ondas-mecanicas.test.js`: prueba nueva «los dibujos van a la escala de sus datos» (llaves
  con medida, λ de la soga contra el enunciado, razón de dos medios, regla en km) y otra de los ejemplos 3, 7 y 8 de la
  idea 2. Con el archivo anterior fallan las dos (comprobado en una copia aparte: «regla de 1.5 m para una distancia en
  km», «la llave «0,6 m» mide 0.5 m», «ejemplo 3: 2»). Colores: L sale de la lista del turquesa; ejemplo 15 de la idea 2
  con su cuenta (1,2 · 2/3).
- `nucleo/kit/piezas/fis-cuerda.js`: polea, pesa, vibrador, sonómetro, `dos` parlantes, `cota: false`, marca del largo
  en la regla. Su prueba de rótulos sin pisarse sigue en verde (recorre todas las figuras y los juegos de la unidad).
- `plantillas/ondas-llegadas/papel.json`: `datos` en p1 a p7.

Pruebas: `ondas-mecanicas.test.js` y `fis-cuerda.test.js` (14), `contenido/teoria/teoria.test.js` (164),
`herramientas/papel-reglas.test.js` y las de `fis-ondas` y `ondas-llegadas` (55): todo en verde. Validador con
`calidad: 2` simulada: 0. Regla del papel simulada: 0. Ecuaciones a 390 px: todo cabe.

Decidido por la sesión, Gerson revisa después: L en tinta (antes turquesa); los dos parlantes de la Predice 6 a 10 m; el
sentido de la onda no se dibuja en «Así se resuelve» de la idea 3 porque es lo que se pregunta.

## Segunda auditoría (23 dic)

Auditoría independiente, hecha después del cierre anterior y sin leer su informe hasta el final. Árbol
`e18/fisica.ondas-mecanicas`. No se marcó `calidad: 2` ni se subió `VERSION`.

### Qué se rehízo

- **90 ejemplos**, uno por uno: la respuesta y cada distractor, con el error que dice su explicación. Todos cuadran.
- **«Así se resuelve» y «Ahora tú»**: 2400 casos (200 semillas, 6 ideas, 2 momentos) recalculados por un camino aparte,
  leyendo los números del enunciado ya armado (el período se mide en la curva): 0 fallos; cuatro opciones, una correcta,
  sin valores repetidos.
- **Práctica `fis-ondas`**: 3000 semillas recalculadas desde sus datos: 0 fallos.
- **Momentos**: las cuentas de Mira y de las seis preguntas de «En el mundo» (27 s; 5 mm; 240 km; la tercera parte;
  220 Hz; una hora).
- **Laboratorio**: los retos de las cuatro mesas en toda la grilla de controles. Ninguno se cumple al entrar ni con el
  inicio guardado, y todos tienen un estado que los cumple.
- **Validador con `calidad: 2` simulada** (200 semillas): 0. **Regla del papel simulada**: 0 en las tres plantillas
  (`ondas` queda exenta por `rehacer: true`). **Ecuaciones a 390 px**: 60 pantallas, 527 renglones, todo cabe.
- **Regla 3**: ninguna Predice queda adelantada por Lee, Juega ni «En el mundo». **Regla 1**: las cuentas salen de
  funciones del archivo y del motor de las piezas; no hay números escritos a mano en las soluciones generadas.

### Hallazgos y cómo quedaron

Graves: ninguno.

Medios:

- **S1. Citas sin cotejar (regla de Gerson, 23 dic: un dato sin fuente se quita).** Los «En el mundo» de las ideas 4 y
  5 citaban a Fletcher y Rossing, que no se pudo abrir (el libro está en archive.org con préstamo restringido). Se
  reescribieron con lo que sí sostiene una fuente abierta: las leyes de Mersenne de la cuerda que vibra (MacTutor,
  biografía de Mersenne) y la relación inversa entre largo y frecuencia (MacTutor, Archibald, «Mathematics and Music»,
  sobre Galileo). Salieron «las tres cuerdas graves son entorchadas», «el alambre agrega masa sin volver tiesa la
  cuerda», «el traste 12 está justo a la mitad» y «la quinta cuerda, la, suena a 110 Hz»; la pregunta de la idea 5
  conserva sus números como ejercicio, sin presentarlos como dato de una guitarra.
- **S2. Otros datos sin fuente.** «Miden minuto a minuto» (boyas, idea 3) pasó a «miden»; «el oído capta … hasta más de
  1 W/m²» (Lee, idea 6) pasó a hablar solo del umbral; en el glosario, «una conversación da cerca de 10⁻⁶ W/m²», «un
  susurro, unos 30 dB» y «las tres cuerdas graves» se cambiaron por ejemplos de cuenta.
- **S3. «Ahora tú», idea 6, con 4 máquinas:** los Datos no traían `log 2 ≈ 0,3` y la solución ponía «=». Ahora el dato
  va con 2 y con 4, y la solución usa «≈».
- **S4. Distractor que mentía su valor:** al dividir los decibeles entre 100, la opción mostraba «1 dB» para 0,6 y
  0,8 dB, y la explicación decía «sale 1 dB». Ahora muestra el valor con un decimal (teoría y `fis-ondas`).
- **S5. `ondas-llegadas` sin Datos:** todos sus problemas salían con `datos: ''`. Ahora cada tipo trae sus líneas
  (distancia = rapidez · tiempo; v = λ · f y qué pone la fuente; la forma de la onda con k, ω y v = ω/k; el sentido; las
  definiciones de transversal y longitudinal).
- **S6. Correcciones del cierre anterior que quedaron a medias en la práctica:** `fis-ondas` decía «pasa a el vidrio»
  y «la de el acero», y seguía pintando L en turquesa cuando la unidad la pasó a tinta. Corregido.
- **S7. Laboratorio, mesa «guitarra», reto 1:** el `bien` decía «Solo cambió f», falso si se guardan dos cuerdas
  distintas con la misma rapidez (40 N y 0,04 kg/m; 10 N y 0,01 kg/m). Ahora: «Misma rapidez, otra frecuencia: …».

Menores corregidos: la explicación de SO-SIN-UMBRAL decía «sin él sale 100 dB» cuando la cuenta sin el umbral da
−100 dB; ahora dice «sin él, y sin el signo del exponente».

Lo que el cierre anterior dice corregido (A1–A5, M1–M13, B1–B11) se comprobó en pantalla y en las pruebas: lo está,
salvo lo anotado en S6.

### Pruebas nuevas

- `ondas-mecanicas.test.js`: log 2 en Datos con 2 o 4 máquinas y el distractor sin redondear (400 semillas); ninguna
  fuente sin cotejar ni las frases retiradas; el `bien` del reto de la guitarra con dos cuerdas distintas.
- `fis-ondas/generador.test.js`: L sin color; ningún «a el» ni «de el» y ninguna alternativa cuyo texto no sea su
  valor (3000 semillas).
- `ondas-llegadas/generador.test.js`: Datos como lista de líneas, con la fórmula de cada tipo y sin la respuesta
  (400 semillas).

Resultado: 148 pruebas de la unidad, su práctica, sus piezas, el glosario y la regla del papel, en verde (antes 128
sin las dos últimas); `teoria.test.js` de la unidad en verde. `npm run catalogo` regeneró `app/datos/glosario/fisica.json`
(solo cambian tres entradas de esta unidad).

### Datos del mundo real y su fuente

| Dato | Fuente | Estado |
|---|---|---|
| La ola del estadio: unos 20 asientos por segundo, cerca de 12 m/s, medida en videos | Farkas, Helbing y Vicsek (2002), Nature 419: 131 | **Cotejado en esta auditoría** (arXiv cond-mat/0210073: «12 m/s (20 seats/s)», 14 olas en video) |
| Leyes de la cuerda: la frecuencia baja con el grosor y el peso de la cuerda, y va con 1/largo | MacTutor, biografía de Mersenne; Archibald, «Mathematics and Music» | **Cotejado en esta auditoría** (las dos páginas abiertas) |
| Historia de la unidad | MacTutor, Archibald | **Cotejado** (misma página) |
| Murciélagos: chillidos de decenas de miles de hertz, ecolocalización | Jones y Holderied (2007), Proc. R. Soc. B 274: 905-912 | Cotejada la cita por el cierre anterior; **el texto no se pudo abrir desde esta red** |
| Rapidez del sonido en el aire, unos 343 m/s | sin fuente propia (valor de tabla a 20 °C) | no verificado; dato escolar corriente |
| Tsunami: unos 200 m/s en mar profundo, decenas de minutos entre crestas, sensores de fondo con boyas | NOAA, «Tsunami Characteristics» y red DART | Cotejado por el cierre anterior; **no recotejado** (noaa.gov no alcanza desde esta red) |
| NIOSH: 85 dBA en 8 horas, la mitad del tiempo cada 3 dB | NIOSH (1998), 98-126 | Cotejado por el cierre anterior; **no recotejado** (cdc.gov no alcanza). El «daña de a pocos las células del oído interno» no tiene cotejo |
| Una cuerda entorchada lleva un alambre enrollado y tiene más masa por metro | sin fuente (definición del glosario) | no verificado; es la definición del objeto, no una cifra |
| Umbral de audición, 10⁻¹² W/m² | convención de la fórmula de decibeles | no es un dato medido: es el I₀ de la definición |
| Fletcher y Rossing, The Physics of Musical Instruments | — | **Retirada**: no se pudo cotejar |

### Pantalla

Abiertas y miradas: en oscuro (celular), Juega, Predice, Mira y Regla de las ideas 5 y 6, «En el mundo» de las ideas
4 y 5, «Ahora tú» de la 6 y el glosario; en oscuro y ancha, Juega de las ideas 3 y 5, Predice de la 2, Mira de la 1 y
el laboratorio; en claro y ancha, Juega, Predice, Mira y Regla de las ideas 4 y 6 y el laboratorio. Nada cortado ni
encimado; los colores de las magnitudes se distinguen sobre el fondo oscuro; los dos parlantes, el sonómetro, la polea
con la pesa y el vibrador con su rótulo están como dice el cierre anterior.

### Queda para Gerson

- **Decidido por la sesión, Gerson revisa después:** los «En el mundo» de las ideas 4 y 5 ahora cuentan a Mersenne y a
  Galileo en vez de la guitarra (era lo que se podía sostener con una fuente abierta). Si consigue el Fletcher y
  Rossing u otra fuente, se puede volver a la guitarra.
- Las fuentes de Jones y Holderied, NOAA y NIOSH no se pudieron abrir en esta auditoría: valen por el cotejo del cierre
  anterior. La frase del daño al oído interno y los 343 m/s no tienen cotejo propio: decidir si se quitan.
- `ondas-llegadas` sigue con el molde viejo: verde para «lo que se pide», carmín para Δt, explicaciones en tuteo
  («Tomaste…») y rapideces de sismo poco realistas (onda S a 6 km/s). Pide rehacerse, no un parche.
- La escena `ondas` (marcada `rehacer`) usa T como tensión, al revés que la unidad, y su problema de papel 9 es de
  tubos, que la unidad no enseña.
- En el laboratorio λ va en verde y en la teoría en violeta (herencia de la Mesa 4, no se tocó).
- Los dibujos de prueba (polea, pesa, vibrador, sonómetro) se quedan como están (tarjeta e18-om).
- Menores sin tocar: idea 6, ejemplo 11, la explicación de la alternativa B no lleva a su valor; ejemplo 14,
  alternativa E, explicación poco clara; «1 700 Hz» junto a «4080» (formato común del kit).

### Segunda ronda (23 dic, tras las decisiones delegadas por Gerson y el lector en frío 2)

Decisiones anotadas (delegación de Gerson): los 343 m/s se quedan, con «a unos 20 °C» en el texto del murciélago;
Jones y Holderied, NOAA y NIOSH valen con el cotejo del cierre anterior; Mersenne y Galileo en los «En el mundo» de las
ideas 4 y 5, va; `ondas-llegadas` y la escena `ondas` quedan anotadas y no se rehacen ahora; los dibujos de prueba se
quedan.

- **NIOSH:** el cierre anterior solo cotejó el límite de 85 dBA en 8 h y el cambio de 3 dB, no el mecanismo. La frase
  quedó «puede dañar el oído», sin las células del oído interno. «dBA» se explica ahí mismo («decibeles medidos con un
  ajuste que imita al oído»; es la definición de la unidad, sin fuente propia).
- **Regla 4 en el laboratorio:** λ pasó de verde a violeta en las cuatro mesas y en la pieza 3D (marca, topes y rótulo);
  t dejó el carmín, que compartía con f; A va en turquesa (control y rótulo 3D); β en violeta en la lectura de los
  parlantes; la lectura de la guitarra separa con «;» en vez de «·». El verde ya no se usa en la unidad. Con prueba
  (`ondas-mecanicas.test.js` y `fis-ondas-3d.test.js`).
- **Menores de la idea 6:** ejemplo 11, la alternativa B se explica como «cree que 10 dB más es el doble de
  intensidad»; ejemplo 14, la alternativa E pasó a 0,16π · 10¹² W, que sale de dejar I = 10¹⁰ W/m² sin multiplicar por
  el umbral.
- **Lector en frío 2** (lanzado por el coordinador sobre las capturas corregidas; informe y respuestas en
  `rutinas/frio/fisica.ondas-mecanicas.md`): todas sus cuentas dan. Se corrigió lo que regalaba respuestas («En el
  mundo» de la idea 5, Predice de la idea 2), los saltos («En el mundo» de la idea 4, «Ahora tú» de las ideas 2 y 4) y
  las palabras sin explicar.
- **Pantalla:** abiertas en oscuro celular Juega, Predice, Mira y Regla de las ideas 1 a 4 (con lo de la primera ronda,
  las seis ideas quedan vistas en oscuro); el laboratorio en claro y oscuro, ancha, con λ violeta y t sin color; y, tras
  las correcciones del lector, en claro: Predice y Regla de las ideas 1 y 2, Regla de la 3, «En el mundo» de la 4 y la
  5, Regla de la 5 y «Ahora tú» de la 6 con las semillas 10 (4 máquinas: Datos con log 2 ≈ 0,3) y 3 (opción «0,8 dB»);
  en oscuro: Juega de la 3, Predice, Regla y «En el mundo» de la 6 y «Ahora tú» con 4 máquinas.
- **Pruebas:** 151 en verde (unidad, práctica, piezas, glosario, papel y `herramientas/laboratorio`);
  `teoria.test.js` de la unidad en verde; validador con `calidad: 2` simulada, 0; 2400 casos recalculados, 0 fallos;
  ecuaciones a 390 px, todo cabe.

Con esto, de la lista «Queda para Gerson» de arriba salen el color de λ, los menores de la idea 6 y las decisiones de
fuentes. Siguen: `ondas-llegadas` y la escena `ondas` con el molde viejo; ver los dos «En el mundo» nuevos.

De otro dueño, solo anotado: en Juega, la lectura con fórmula se parte en dos renglones en el celular (ideas 1, 4 y 6);
el glosario del curso subraya palabras comunes por las formas de términos de otras unidades («mide» de medir, «instante»,
«brazos» de brazo de palanca, «liso» de superficie lisa). En esta unidad se quitaron «brazos», «instante» y «liso» de
los textos; «mide» se queda.

**Merece calidad 2:** sí, con dos salvedades para Gerson: que vea los «En el mundo» de las ideas 4 y 5, y que las
correcciones del lector 2 no pasaron por un tercer lector (las miró el auditor en pantalla).
