# Auditoría de contenido: «Funciones trigonométricas inversas» (trigonometria.funciones-trigonometricas-inversas)

3 dic 2026. Auditor externo del cierre delegado (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`. Reglas: `docs/metodo/unidad/reglas-validador.md` y
`docs/metodo/unidad/lecciones-e10-e11.md` (revisadas idea por idea, tabla al final). Decisiones del autor:
`docs/etapa12/propuesta-trigonometria.md` (§9). La unidad no está en `main`: se auditó en el árbol de trabajo.

**Qué se revisó.**
- La teoría `contenido/teoria/trigonometria/funciones-trigonometricas-inversas.js` (v0.2.0, sin `calidad: 2`): las 6
  ideas con sus momentos, los 90 ejemplos, «Ahora tú», «Así se resuelve», el glosario y los seis «En el mundo».
- Las piezas que usa (`trig-pos`, `trig-ct`, `trig-plano`, sin cambios); la práctica `plantillas/trig-inversas/` (18
  tipos, `casos.json` con 36 casos, `papel.json` con 8 problemas); `tri-24` y `tri-25` de la prueba del curso;
  `prediccionFI` y `estudiadaFI` de `nucleo/avance.js`.
- La app a 390 px con `--entera --lector` (servidor propio, puerto 4565): 48 momentos y 90 tarjetas en
  `/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e12/trigonometria-cierre/lector/`
  (antes; 138 PNG, ninguno repetido ni con la pantalla de error) y `…/trigonometria-cierre/despues/` (con las correcciones).

**Cuentas rehechas aparte** (sin el código de la unidad; scripts en el scratchpad `e12/trigonometria-cierre/`):
- `auditor-cuentas.js`: «Ahora tú» y «Así se resuelve», 200 semillas por idea (2400 casos). La pregunta se traduce desde
  su texto a una expresión numérica con funciones propias (arccot por ramas, arcsec y arccsc con su dominio); las
  ecuaciones se comprueban en cada opción y con un barrido de x en [−30; 30] (unicidad), los rangos con un barrido de
  20 000 puntos (o de la recta entera por la tangente, para arctan, con bordes abiertos), los dominios con un barrido de
  x. 2400 de 2400: una sola opción cumple y es la marcada (los 358 avisos de la primera corrida eran del prefijo
  «Rango:» de la respuesta, no de la cuenta).
- `practica-cuentas.js`: la práctica, 6 semillas por cada uno de los 18 tipos (108 problemas), con el mismo evaluador.
  108 de 108. (Cuatro avisos de «otra raíz» eran la tolerancia del barrido en funciones planas; la unicidad de
  arcsec a + arccsc b = π/2 ⟺ a = b y arctan a + arccot b = π/2 ⟺ a = b se comprueba a mano.)
- Los 30 ejemplos con alternativas, uno por uno: el valor de la correcta y el de **cada distractor desde su error**
  (tabla al final del informe de cambios; ahora es una prueba). Los otros 60 ejemplos (niveles 1 y 2), a mano.
- `casos.json`: el caso que cambió se rehízo con `casos-verif.js` (el script independiente del autor, copiado al
  scratchpad del cierre): 36 de 36. `tri-24` y `tri-25`, formas A y B, a mano.
- Validador con `calidad: 2` simulada y 200 semillas: 0 faltas antes y después de corregir.

## Verificación de los hechos del mundo

La red de la sesión no deja abrir las fuentes primarias (osha.gov, ecfr.gov, guinnessworldrecords.com, movable-type.co.uk
y wikipedia.org responden 403). Se verificó con resúmenes de búsqueda que citan el texto y con cuentas propias; donde
solo hay resúmenes, el texto lo dice con cautela.

| Hecho | Qué se comprobó | Resultado |
| --- | --- | --- |
| Sensor de un eje (idea 1) | AN-1057 (Analog Devices) convierte la salida de un eje con arcoseno; arcsen solo da de −90° a 90°, y sen θ = sen(180° − θ). | Cierto. Es otro hecho que el de Vectores (pantalla que gira con dos ejes), aunque el aparato es el mismo. Se evaluó la latitud: ya está en cuatro unidades (Tumbes–Tacna, Juliaca, satélites, Coriolis) y los GPS no la sacan con un arcoseno; no es mejor. Se queda, como decidió la propuesta (§9.11). |
| Videojuegos (idea 2) | Unity, `Vector3.Angle`: ángulo sin signo, como mucho 180°, calculado con el arco coseno del producto de las direcciones; `SignedAngle` da el sentido. | Cierto. El texto no decía qué número entra (lector en frío): corregido. |
| Pendiente en % y Guinness (idea 3) | Guinness nombró a Ffordd Pen Llech (Harlech) la calle más empinada el 16 jul 2019, con 37,45 % (el tramo de 10 m más empinado). En abril de 2020, tras una apelación, devolvió el título a Baldwin Street (Dunedin), de unos 35 %. arctan 0,3745 ≈ 20,5°. | El récord es el de «calle más empinada del mundo», pero ya no lo tiene (media): el texto lo decía en presente. Corregido. |
| Escalera (idea 4) | OSHA 3124: escalera apoyada con el pie a un cuarto del largo de trabajo. 29 CFR 1926.1053(a)(1): la carga se prueba con la escalera a 75½° de la horizontal. arccos(1/4) = 75,52°. | Cierto (por los textos citados en la búsqueda; los sitios no abren). |
| Distancia en la Tierra (idea 5) | Ley de los cosenos de la esfera: d = R · arccos(sen φ₁ sen φ₂ + cos φ₁ cos φ₂ cos Δλ); el arco coseno va de 0 a π, así que d ≤ πR ≈ 20 015 km. Es identidad matemática; Veness es la referencia de divulgación. | La fórmula es cierta, pero «los mapas digitales calculan con arco coseno» no se puede afirmar (muchos usan haversine o el elipsoide). Corregido a «una fórmula clásica». |
| Brújula (idea 6) | Caruso (Honeywell SSEC, 2000), «Applications of Magnetic Sensors for Low Cost Compass Systems»: rumbo = arctan(Yh/Xh), con una tabla por signos (por ejemplo, 180° − arctan(Yh/Xh) si Xh < 0). | Cierto para las brújulas electrónicas; el artículo no es de celulares. Corregido a «brújula electrónica, como la de muchos celulares», y «corrige con media vuelta» en vez de «le suma 180°» (en la convención de Caruso es una resta). |

## Hallazgos

### Alta (un alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 13, 15 | Ejemplos con alternativas (idea 1: «Una suma con dobles», «Despeja el número», «Tres arcos seno»; idea 2: «Coseno y seno con signos», «Una resta…»; idea 3: «Tres inversas», «Doble y resta», «Despeja el número»; idea 4: «Dos ramas raras», «Una ecuación con la pareja», «Cotangente y tangente»; idea 5: «Seno y coseno juntos», «Tangente al revés», «Enteros del dominio»; idea 6: «Dos que no se cancelan», «Suma de dos cruces») | En 17 ejemplos, explicaciones de distractores que no daban su valor: «4π/3 usa 7π/6» da 8π/3; «1/4 resta 1» da −1/4; «−π/3 usa arctan(1/u)» da −π/2; «1 y −1 dan números entre −1 y 1» (dan 2 y 6, −4 y 4); «−5 olvida el 2» da −9… | Cada distractor rehecho desde su error, con la cuenta escrita; prueba nueva que la rehace por otro camino. |
| A2 | 9, 13 | Prueba del curso | El ejemplo «Una resta que vale π/6» (idea 2) era `tri-25` A tal cual, ya resuelto; «Así se resuelve» (semilla 0) era `tri-25` B; «Ahora tú» de la idea 5 sacaba `tri-24` A y B; la práctica, `tri-24` y `tri-25`. | El ejemplo pasa a «= π/2»; los generadores excluyen esos casos. |
| A3 | 7, 8 | Regla de la idea 2 y de la idea 6 | Rótulos cambiados de lugar: «120°» junto al punto de 60°; «150°» pegado a Q (30°), cruzado por la punteada. Se aprende el ángulo equivocado. | Cada ángulo va en el rótulo de su punto («P: 150°», «Q: 30°»); prueba de distancia rótulo–arco/punto. |
| A4 | 7, 8 | Regla de la idea 5 | La regla dice «es el reflejo de su rama en la recta y = x» y no se veían ni y = x ni la rama del seno; una punteada sin nombre y «arccos» encimado con la marca π. | Dibujo del reflejo en escala real, con «y = x», «y = sen x» y «y = arcsen x». Prueba. |

### Media (se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 11 | Regla de la idea 4 (y Mira y regla de la idea 2) | La misma u en turquesa (arcsec) y naranja (arccsc) en una ecuación. | Idea 4: u en tinta (entra en dos familias); idea 2: u turquesa en toda la regla. Prueba. |
| M2 | 2 (convención) | Regla de la idea 4 | «Son las ramas de los exámenes del Perú» no decía que es una convención. Las preguntas oficiales de la unidad (San Marcos 2023-I n.º 45, arcsec + arccsc = π/2; 2026-I n.º 42, dominio de arcsec) son coherentes con esas ramas; ninguna oficial usa arccot de un negativo. | «Estas ramas son una convención, la de los exámenes del Perú; otros libros eligen otras.» |
| M3 | 3 (unidades) | Reglas de las ideas 1 a 3 | Juega, Predice y Mira en grados; la regla pasaba a radianes sin decirlo («entre −π/2 y π/2»). | La regla de la idea 1 avisa «desde aquí los ángulos van en radianes, como en el examen: π/2 es 90°»; las de las ideas 2 a 4 dan los grados entre comas. |
| M4 | 12 | Ejemplos de nivel 1 (arcsen 1, arccos 0, arctan 0, cos(arccos(−0,3))) y «Ahora tú» 1 de las ideas 1 a 3 | El dato traía el valor pedido («sen(π/2) = 1», «tan 0 = 0», «cos(arccos u) = u»). Idea 6, «Dos que no se cancelan»: el dato era el paso («sen(2π/3) = sen(π/3)»). «Con racionalizar»: el dato era la cuenta entera. | Notables en grados con «π rad = 180°» aparte; la definición sola donde basta; hechos («sen(π − θ) = sen θ», «√3 · √3 = 3») en vez del paso. |
| M5 | 19 | «En el mundo» 3, 5 y 6 | Ver la tabla de hechos. | Corregidos. |
| M6 | 8 | Ejemplo «La mancha baja» y los de la lámpara | La lámpara apuntaba horizontal y la mancha T estaba 1 m más abajo. | La lámpara apunta a T. |
| M7 | 8 | Predice de la idea 4 | «La pared está al costado» y en el dibujo está arriba. | «Arriba de la lámpara en el dibujo, en la dirección del haz que no ha girado» (Lee, Predice, Mira). |
| M8 | 9 | Lee 1 y 2, Juega 1 y 2, Juega 6 | «La canastilla P» sin P en el dibujo; «el sensor» sin sensor; «Q» sin Q cuando coincide con P. | P rotulada en Lee; sin «sensor» en Lee y Juega; «P = Q: 30°» al empezar. |
| M9 | 2 | Así se resuelve y «Ahora tú» (idea 1), rango con arcsen y arccos (idea 5), práctica de la idea 4 | «2 · (−π/6) + 1 · (π/3)», «+ −1 · (−π/6)», «1 · arcsen x + −π/2», «1x = 3». | Ayudas `vez`, `masVez`, `kx`, `masAng`; la prueba de «nada roto» lo exige. |
| M10 | 10 | Juega 4 | «1,06 m» encima del arco del giro («1)06.m»); con 30° cruzaba el eje. | El largo va junto al punto donde el haz toca la pared. |
| M11 | 1 | Regla de la idea 6 y datos de Pitágoras | «si −π/2 ≤» al final de un renglón; «cateto» y «²» en renglones distintos. | Condiciones en su propio renglón; el dato de Pitágoras en palabras. `ecuaciones-ancho.js`: todo cabe. |
| M12 | 16, 1 | «En el mundo» 2 | «Un número que sale de las dos direcciones» no dice cuál. | «El coseno del ángulo entre ellas». |

### Baja (estilo)

| # | Punto | Dónde | Corrección |
| --- | --- | --- | --- |
| B1 | 10 | Juega 2 | La punteada turquesa sin nombre en la leyenda: «avance 1/2, el de la misión». |
| B2 | 1 | Ejemplos de nivel 3 | Las cuentas de los distractores con «=» van en `ecuacion`, una por renglón. |
| B3 | — | Ejemplo «Una pareja que suma» | Faltaba el paso 1/√2 = √2/2. |
| B4 | — | Ejemplo «Con un menos» | Faltaba la línea de partida (−π/2 ≤ arcsen x ≤ π/2). |
| B5 | 9 | Lámpara | Ya va marcada como dibujo de prueba (`data-prueba`, de `trig-ct`); el lector no la reconoce sin el texto. Queda para Gerson. |
| B6 | 8 | Juega 4 con 75° u 85° | El haz sale por arriba de la ventana antes de tocar la pared (la pared queda a 3,7 m de altura). La lectura da el largo; no se tocó. |

## Lecciones e10-e11, idea por idea

| Lección | 1 arcsen | 2 arccos | 3 arctan | 4 otras | 5 gráfica | 6 componer |
| --- | --- | --- | --- | --- | --- | --- |
| 1 ecuación en su línea | ok | ok | ok | ok | ok | corregido (M11) |
| 2 sin «1 ·», «_», «^» | corregido (M9) | ok | ok | corregido (M9) | corregido (M9) | ok |
| 3 nada antes de presentarlo | ok | ok | ok | ok | ok | ok |
| 4 doble sentido | ok | ok | ok | ok | ok | ok |
| 5 «Vale si» | ok | ok | ok | ok | ok | ok |
| 6 números creíbles | ok | ok | ok (pendientes) | ok | ok | ok |
| 7 dibujo y regla, mismo caso | ok | corregido (A3) | ok | ok | corregido (A4) | corregido (A3) |
| 8 dibujo sin falsedad | ok | ok | corregido (M6) | corregido (M7) | ok | ok |
| 9 objetos reconocibles | corregido (M8) | corregido (M8) | lámpara de prueba (B5) | lámpara de prueba | ok | corregido (M8) |
| 10 nada se encima | ok | corregido (B1) | ok | corregido (M10) | corregido (A4) | corregido (A3) |
| 11 un color por variable | ok | corregido (M1) | ok | corregido (M1) | ok | ok |
| 12 datos sin el paso | corregido (M4) | corregido (M4) | corregido (M4) | corregido (M4) | ok | corregido (M4) |
| 13 no se adivina | letra repartida (prueba) | ok | ok | ok | ok | ok |
| 14 una sola respuesta | 2400 casos, una sola | | | | | |
| 15 distractor = su error | corregido (A1) | corregido (A1) | corregido (A1) | corregido (A1) | corregido (A1) | corregido (A1) |
| 16 Predice calculable | ok | ok | ok | ok | ok | ok |
| 17 niveles suben | ok | ok | ok | ok | ok | ok |
| 18 voz de la mascota | ok | ok | ok | ok | ok | ok |
| 19 «En el mundo» | se queda | corregido | corregido | ok | corregido | corregido |
| 20 misiones exactas | sin prueba de animación en el curso; los controles van de 15° en 15° | | | | | |
| 21 archivos compartidos | solo los bloques `prediccionFI`/`estudiadaFI` y `tri-24`/`tri-25` | | | | | |

Las opciones de rango con bordes abiertos y cerrados (⟨…⟩ y […]) difieren en menos del 2 %: es a propósito (error
INV-ABIERTO), y el texto de su «siFuera» lo explica.

## Lo que está bien y hay que copiar al molde

- La prueba propia lee el texto que ve el alumno con un evaluador propio y rehace cada igualdad: atrapó todo menos los
  distractores (que están en prosa). Ahora también los distractores tienen su tabla.
- La convención de ramas declarada una sola vez, con la propiedad del examen (arcsec u + arccsc u = π/2) que solo vale
  con esa convención.
- Grados en el juego y radianes en el examen, con la equivalencia en el dato («π rad = 180°») en vez de la respuesta.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| Cada distractor de un ejemplo con alternativas tiene su cuenta y da su valor exacto. | Sí, con una tabla por unidad (como la de esta prueba); el validador podría pedir que cada alternativa incorrecta aparezca en una explicación con «:» y una cuenta. |
| Los ítems de la prueba del curso no aparecen en los ejemplos, «Ahora tú», «Así se resuelve» ni la práctica de su unidad. | Sí: comparar el enunciado normalizado de `catalogo/pruebas/<curso>.json` con 400 semillas de cada generador. |
| El rótulo de un ángulo queda junto a su arco o su punto, más cerca de él que de otro. | Sí (la prueba de esta unidad sirve para las piezas `trig-*`). |
| Una variable, un color dentro de cada ecuación. | Sí. |
| Si una pantalla cambia de grados a radianes, lo dice. | Parcial: buscar la primera regla con «π» después de momentos con «°». |

## Correcciones (3 dic)

Todo lo Alta y Media, y lo Bajo barato, en `funciones-trigonometricas-inversas.js`, su prueba y `plantillas/trig-inversas/`
(generador y `casos.json`). Cada cambio con su prueba, que falla con la versión anterior:

- **A1.** Distractores rehechos en 17 ejemplos (seis ideas); las cuentas con «=» van en `ecuacion`. Prueba «distractores de los
  ejemplos: cada alternativa incorrecta es el valor de su error» (tabla de 95 distractores calculada aparte; los 24 de opción conceptual se revisaron a mano).
- **A2.** Ejemplo nuevo «Una resta que vale π/2» (x = 0; 1, −1 y π/2 desde sus errores); «Ahora tú» de la idea 2 sin
  C30 ni E30, «Así se resuelve» sin C30; dominios sin arcsen(3x − 2) ni arccos(2x + 3) en la teoría y en la práctica;
  la práctica sin C30 ni E30. Comprobado con 400 semillas de cada generador: ningún ítem de la prueba del curso. El caso
  `caso-ecuacion-1` de `casos.json` cambió y se verificó con el script independiente (36 de 36).
- **A3.** Reglas, Mira y Predice de las ideas 1, 2 y 6, y el juego de la idea 6: el ángulo en el rótulo del punto, del
  lado de afuera y arriba; si P y Q caen en el mismo punto, un rótulo para los dos. Prueba «rótulos de ángulos».
- **A4.** `REFLEJO()` para Lee y la regla de la idea 5. Prueba «regla del reflejo».
- **M1 a M12, B1 a B4.** Como en la tabla. Pruebas: «u con un solo color», «nada roto» (ahora con «1 ·», «+ −», «1x»).
- **Hechos.** Guinness con el cambio de 2020; Tierra «una fórmula clásica»; brújula electrónica y «media vuelta»;
  videojuegos con el número dicho.
- Validador con `calidad: 2` y 200 semillas: 0 faltas. `ecuaciones-ancho.js`: todo cabe (58 pantallas, 323 renglones).
  Pruebas de la unidad (13), de la práctica (10), de la prueba del curso (63) y la de `avance` de esta unidad: en verde.

**Decidido por la sesión, Gerson revisa después:** el sensor de la idea 1 se queda (la latitud no es mejor); u en
tinta en la regla de la idea 4; la lámpara sigue como dibujo de prueba.
