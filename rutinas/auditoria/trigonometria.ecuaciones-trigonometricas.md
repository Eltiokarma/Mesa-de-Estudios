# Auditoría de contenido: «Ecuaciones trigonométricas» (trigonometria.ecuaciones-trigonometricas)

3 dic 2026. La hizo un auditor externo que no escribió la unidad (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`).
Se revisó idea por idea contra `docs/metodo/unidad/lecciones-e10-e11.md`.
- Contrato: `docs/plan-calidad.md` §3.
- Vara: `docs/molde-unidad.md`.
- Decisiones: `docs/etapa13/propuesta-trigonometria.md`.
- Lo que vio el lector en frío: `rutinas/frio/trigonometria.ecuaciones-trigonometricas.md`.

**Qué se revisó.**
- **La teoría** (`contenido/teoria/trigonometria/ecuaciones-trigonometricas.js`): las 6 ideas con sus momentos, los 90
  ejemplos, el glosario, el laboratorio y la cabecera.
- **Las piezas** `trig-pos`, `trig-ct` y `trig-fn`: se usan sin cambios (son de la rama; no se tocaron).
- **La práctica:** `plantillas/trig-ecuaciones/` (generador, casos y los 8 problemas de papel) y la ficha de
  `plantillas/circunferencia-trig/plantilla.json`.
- **Lo compartido:** `prediccionET` y `estudiadaET` de `nucleo/avance.js` (su prueba pasa), `tri-26` y `tri-27` de
  `catalogo/pruebas/trigonometria.json` y `verificar.js`, y la línea de `catalogo/cursos/trigonometria.json`.
- **La app a 390 px** con `--entera --lector`, servidor propio en el puerto 4585: 139 capturas de momentos y ejemplos, sin
  pantallas de error ni repetidas (md5). Se sacaron de nuevo después de las correcciones.
- **Validador con `calidad: 2` simulada** en 200 semillas, con `texto-crudo` y `distractor-valor`: sin hallazgos al
  empezar. Tras las correcciones salieron cinco topes de palabras (pasos y párrafos nuevos); se acortaron. Al cerrar,
  sin hallazgos.
- **`ecuaciones-ancho`** a 390 px: 58 pantallas y 352 renglones; ninguna se corta ni se parte en mal sitio.

## Coherencia con la rama

- **Unidad en cada pantalla.** Las ideas 1 y 2 van en grados y lo dicen en Lee, la leyenda y cada pregunta
  («[0°; 360°⟩»). Desde la 3, el eje de `trig-fn` va en radianes (la pieza no tiene eje en grados) y la leyenda lo avisa
  («π es 180°»). Mira de la idea 3 rotulaba π/6 y 5π/6 con el texto en grados: ahora rotula 30° y 150°, y el texto da
  los dos (M7). Los ejercicios de examen piden «en grados» o «en radianes» en el enunciado. Bien.
- **Colores.** x en carmín, α en violeta, lo vertical (sen, tan, la cinta horizontal) en naranja y lo horizontal (cos,
  la cinta vertical, c) en turquesa, como en «Funciones trigonométricas inversas». Sin verde. La prueba propia lo mide.
  Menor: en la regla de la idea 2, u va en tinta (junta coseno y tangente; la propuesta lo prevé).
- **La forma de la academia,** x = 180°k + (−1)ᵏα. Entraba en Mira con k = 1 y 2, pero sin nombre y sin decir qué es
  (−1)ᵏ, y con k contando medias vueltas cuando Lee había dicho que k cuenta vueltas. En la regla aparecía sin ningún
  k concreto. Ahora Mira la presenta como «la forma compacta» de los libros y del examen, dice que k cuenta medias
  vueltas y que (−1)ᵏ vale 1 con k par y −1 con k impar, y la prueba con k = 0, 1 y 2. La regla la nombra y repite k = 1
  y 2. Entró al glosario (M6).

## Hechos de «En el mundo» (fuente primaria)

| Idea | Hecho | Verificación |
| --- | --- | --- |
| cortes-recta | La declinación del Sol sigue casi un seno: cada valor intermedio, dos días al año | Cooper (1969), «The absorption of radiation in solar stills», *Solar Energy* 12, 333-346: δ = 23,45° sen(360°(284 + n)/365); lo recogen Duffie y Beckman y pvlib (`declination_cooper69`). Cooper usa 23,45°; la unidad dice 23,44° (la inclinación actual del eje). Se dejó: el «≈» lo cubre |
| coseno-tangente | Un brazo robot de dos tramos llega con el codo arriba o abajo | Craig, *Introduction to Robotics*, cap. 4 (cinemática inversa del brazo plano de dos tramos): cos θ₂ sale de la geometría y θ₂ = ±arccos. Con cos = 1 el brazo está estirado (una postura); fuera de alcance, el número pasa de 1. Se cumple |
| solucion-general | Las ventanas a Marte se abren cada unos 26 meses | NASA y JPL: ventanas cada unos 26 meses; período sinódico de unos 780 días. Perseverance salió el 30 de julio de 2020; la ventana siguiente fue en 2022. Se cumple |
| extremos | Algunos años tienen 13 lunas llenas | NASA Science («Blue Moon»): 12 lunaciones son unos 354 días; cada unos dos años y medio hay 13. Con d ≤ 10, d + 12 · 29,53 ≤ 365. Se cumple. No se explicaba cómo se cuenta el «día d» (lector): ahora dice que el 1 de enero es el día 1 |
| argumento | Un motor de 4 polos a 1800 rpm con la red de 60 Hz | La cuenta es correcta (120 f/p). Pero repetía la corriente de 60 Hz del Perú y el factor 2 de los focos de `funciones-trigonometricas` (idea 3, misma fuente COES). Se cambió por el reloj (M8) |
| argumento (nuevo) | Las agujas del reloj se juntan 22 veces al día, no 24 | Cuenta directa: el minutero da 12 vueltas por vuelta del horario; se juntan cuando 11x = 360°k, cada 360°/11 ≈ 32,7° del horario (1 h 5 min 27 s). Se comprueba en cualquier reloj. Hecho matemático, sin fuente externa: decidido por la sesión, Gerson revisa |
| factorizar | Un CD abre la luz en pocos arcoíris | ECMA-130 (CD, paso de pista 1,6 µm) y ECMA-267 (DVD, 0,74 µm). Con 0,65 µm: CD, m = 1 y 2 (m = 3 pide 1,22); DVD, solo m = 1 (m = 2 pide 1,76). El texto decía «un CD muestra dos arcoíris a cada lado, y no más»: falso para la luz azul, que asoma en un tercer orden (3 · 0,45 < 1,6). Ahora habla solo de la luz roja (M9) |

## Soluciones equivalentes (barrido propio)

Script aparte (no usa el código de la unidad): cada alternativa escrita como familia («180°k + (−1)ᵏ · 30°»,
«kπ/3 + π/9», «360°k ± 120°», dos familias con «o») o como lista de ángulos se convierte en el conjunto de sus valores
en [−1500°; 1500°], y se compara con el de la correcta. Probado primero con pares equivalentes conocidos (las dos familias
del seno contra la forma compacta, 180°k ± 60° contra 180°k ± 120°, en grados y en radianes): los detecta.
- **La teoría:** los ejemplos de nivel 3, las 6 Predice y «Ahora tú» en 400 semillas por idea, 221 preguntas distintas,
  172 comparables: **ninguna alternativa incorrecta es equivalente a la correcta**.
- **`trig-ecuaciones`:** 18 tipos × 300 semillas, 3135 preguntas distintas: **ninguna equivalente**.

## Cuentas rehechas aparte

Resolvedor propio: lee el texto que ve el alumno, arma f(x) y busca raíces por barrido de 0,05° en el intervalo que dice
la pregunta (corchetes incluidos); las familias se comparan con el barrido de [−1080°; 1080°].
- **«Ahora tú»**, 400 semillas por idea (212 casos distintos que el resolvedor lee, más 23 de «n-ésima» que se le
  agregaron): todas las correctas calzan.
- **«Así se resuelve»**, todas las listas, y los ejemplos sin alternativas: 100 de 106 por script; los otros seis
  (decimales con coma, el caso de t, el producto con raíz doble en 0°) a mano. Todos bien.
- **Ejemplos de nivel 3 y Predice:** por script o a mano (la Predice de la idea 3, 60°, 300° y 420°; la de la 6, cuatro
  soluciones; la suma 180° de (2 sen x − 1)(cos x − 3) = 0). Bien.
- **Distractores:** la prueba propia ya los recalcula desde su error (tabla `DISTRACTORES`); se revisaron a mano los de
  la idea 1 (180°, 210°, 360° del ej. 11; 225°, 135°, 45°, −45° del ej. 14) y la idea 5 (5π del ej. 13: sen 2x = −1/2 da
  7π/12 + 11π/12 + 19π/12 + 23π/12 = 5π). Bien.
- **`trig-ecuaciones`:** 18 tipos × 300 semillas, 3135 preguntas: todas las correctas calzan con el barrido.
- **«En el mundo»:** 30/23,44 ≈ 1,28; 20 + 12 · 29,53 ≈ 374 > 365; 360°/11 ≈ 32,7° y 22 encuentros en [0°; 720°⟩;
  3 · 0,65/1,6 ≈ 1,22; 0,65/0,74 ≈ 0,88; 2 · 0,65/0,74 ≈ 1,76.

## Hallazgos

### Graves (un alumno aprende algo falso o no puede leerlo)

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| G1 | L12, contrato 13 | «Ahora tú» y «Así se resuelve» de las ideas 2 a 6, y `trig-ecuaciones` | Datos sin la regla del signo cuando u es negativo: cos x = −1/2 con solo cos 60° = 1/2, arccos y cos(360° − x); tan x = −1 sin tan(−x); sen 2x = −1/2 sin sen(−x). Tampoco el valor en el eje (cos 0° = 1, sen 270° = −1). Barrido: 10 casos en la idea 2, 13 en la 4, 6 en la 5, 8 en la 3; en la práctica, 7 tipos (par-cos, dos-cond, familia, suma-tramo, fam-arg, cuantas-arg, suma-arg). El lector se trabó en tres ideas | `conExtra`/`extraDe` en la teoría y en el generador: con u negativo va la regla del signo; con 0 o ±1, el valor en el eje; en radianes, con π. En «Así se resuelve» de la idea 3 faltaba además el valor notable. Prueba en la teoría y en la práctica |
| G2 | L19 | idea 6, «En el mundo» | «Por eso un CD muestra dos arcoíris a cada lado, y no más»: la luz azul (0,45 µm) tiene tercer orden | Se habla solo de la luz roja; la pregunta pide «en cuántas direcciones sale la luz roja» |

### Medias (el alumno se traba o duda)

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | L12 | idea 5 (5 ejemplos, «Ahora tú», «Así se resuelve») y `trig-ecuaciones` | Datos traía el método: «Si la función recibe 2x, se resuelve para el ángulo 2x y después se despeja x» (y decía «2x» en ejercicios con 3x) | Fuera; donde hacía falta, la familia de la función (D3.senG). Prueba: ninguna línea de Datos dice «se resuelve» o «se despeja» |
| M2 | L2 | idea 6, «Así se resuelve» (semilla 7) | «Halla las soluciones de 2 sen²x − 0.5 = 0»: decimal con punto | El caso cambió a 2 sen²x − 5 sen x + 2 = 0. Prueba: ningún «\d.\d» en lo que se ve. `texto-crudo` no lo mira (tabla de abajo) |
| M3 | lector | idea 1, «Ahora tú» | Tipo 1 con sen x = −1/2 en [0°; 360°⟩: la misma pregunta que la Predice | El tipo 1 ya no toma −1/2. Prueba |
| M4 | lector | idea 2, «Así se resuelve» | 2 cos x − 1 = 0 (y ± 1/2) eran los casos de Mira | La lista va con √2/2 y √3/2. Prueba |
| M5 | L3, L9 | idea 2, Predice; ejemplos 3 y 5 | La pregunta daba «√3/3 m» sin decir que la pared está a 1 m; los ejemplos con la lámpara no la nombraban en el enunciado | La Predice dice «La lámpara está a 1 m de la pared»; los dos ejemplos la presentan. Prueba |
| M6 | punto 9, L3 | idea 3, Mira y regla | Forma compacta sin nombre, (−1)ᵏ sin explicar, k que pasa de vueltas a medias vueltas; la regla sin k concretos | Ver «Coherencia con la rama». Glosario: «forma compacta». Prueba |
| M7 | L11, lector | idea 3, Mira | Rótulos π/6 y 5π/6 con el texto en grados | Rótulos 30° y 150°. Prueba |
| M8 | L19 | idea 5, «En el mundo» | Repetía la corriente de 60 Hz del Perú de `funciones-trigonometricas` | El reloj: 11x = 360°k, 22 encuentros al día. Prueba |
| M9 | L19, lector | idea 6, «En el mundo» | El CD ilustra el descarte de un seno mayor que 1, no el factorizar | El párrafo dice que cada m da su ecuación, como cada factor, y la que pide un seno fuera de [−1; 1] se descarta (además de G2) |
| M10 | L3 | idea 5, regla | Nombraba «x + 30°» sin haberlo mostrado antes | Lee («El ángulo de adentro») lo presenta con sen(x + 30°) |
| M11 | L12 | idea 1, ejemplos 14 y 15; idea 2, ejemplo 13 | El 14 pedía los dos giros del seno con α negativo sin dar la forma; el 15 y el 13 usaban −1/2 sin sen(−x) | Datos con la forma de los dos giros (`D1.dosGiros`) y la regla del signo |
| M12 | L9, L8, lector | Lee de las ideas 1, 2, 3 y 6; Juega de la 6; ejemplo 8 de la idea 5 | Texto y dibujo no calzaban: «bicicleta de cabeza» con solo la rueda; «cinta vertical» que no está; plato y piñón sin decir que son iguales; «válvula» sin válvula; un plano de gráfica vacío | Lee 1: «la rueda de una bicicleta gira en el aire»; Lee 2: habla del trazo turquesa del avance; Lee 3: plato y piñón del mismo tamaño, la rueda gira lo mismo que el pedal; Lee 6 dibuja la válvula en 0°; la leyenda de Juega 6 dice «giro donde una cinta corta la rueda»; el ejemplo 8 va sin figura |

### Menores

- Regla de la idea 1: el «Vale si» traía notas («Con u = 1 o u = −1…»). Ahora solo la condición (L5).
- Predice de la idea 3: Datos sin cos(360° − x) = cos x (solo la mascota lo recordaba). Se agregó.
- Ejemplo 3 de la idea 1 (sen x = 2): el resuelto hablaba de una rueda y una cinta que no se dibujan. Ahora: «Ningún
  seno pasa de 1».
- En la idea 2, «Una es la que da la calculadora» (sen x = −1/2 da −30°, fuera de la vuelta). Se dejó: el error sigue
  siendo quedarse con una.
- La regla de la idea 2 dibuja solo el coseno; la media vuelta de la tangente se ve en Mira (paso 4) y en la Predice.
  No se agregó otra figura: decidido por la sesión, Gerson revisa.
- La cinta naranja del eje (idea 6) casi no se ve sobre el eje: es de la pieza `trig-pos`, que no es de esta unidad.
- La lámpara de `trig-ct` no se reconoce sin el texto (lector); ya va marcada `data-prueba` en la pieza.

## Lo que está bien y hay que copiar al molde

- La progresión de seno, coseno y tangente con un objeto por función (la rueda en dos cintas y la lámpara): el segundo
  giro de cada una se ve.
- La prueba propia rehace todo leyendo el texto con un evaluador que no usa el código, y ya encontró dos alternativas
  equivalentes al escribir.
- Las Predice de conteo (5 en [0°; 720°], 6 con tres vueltas, 4 al no dividir) obligan a mirar corchetes y factores.

## Reglas que faltan en el validador

| Regla | Qué mira | ¿Automática? |
| --- | --- | --- |
| `datos-signo` | En trigonometría, si el ejercicio pide f(x) = u con u negativo, Datos trae la regla del signo (o el valor negativo); con u = 0 o ±1, el valor en el eje | Sí, por patrón. Está como prueba propia en la teoría y en `trig-ecuaciones` |
| `datos-metodo` | Ninguna línea de Datos dice cómo se resuelve («se resuelve para…», «se despeja…») | Sí. Hoy `datos-consejo` mira solo el comienzo de la línea |
| `texto-crudo`: decimal con punto | «0.5» en lo que ve el alumno | Sí: «\d\.\d» fuera de las URL y los números de versión |
| `alternativa-equivalente` | Ninguna alternativa incorrecta da el mismo conjunto que la correcta (familias con k, ±, (−1)ᵏ, radianes) | Sí, con el barrido de este informe; vale para la rama de ecuaciones e inecuaciones |
| `ahora-tu-predice` | «Ahora tú» no repite la pregunta de la Predice de su idea | Sí, comparando la ecuación y el intervalo |

## Correcciones (3 dic)

Todas con su prueba, que falla con la versión anterior (comprobado corriendo la prueba nueva contra una copia de la
unidad de antes de las correcciones).

- **G1.** `extraDe`/`conExtra` en la teoría (ideas 2 a 6) y en `trig-ecuaciones` (el generador las agrega desde
  `_datos`, sin pasar de 6 líneas). Pruebas: «Datos alcanzan…» (teoría y práctica). `papel.json` regenerado.
- **G2 y M9.** «En el mundo» del CD reescrito (luz roja, «direcciones»; cada m como un factor).
- **M1.** `D5.dentro` fuera de la teoría y `D.dentro` fuera del generador. Prueba «Datos sin el método».
- **M2.** RES6 sin el 0.5. Prueba «nada de decimales con punto».
- **M3 y M4.** Listas de la idea 1 y RES2. Prueba propia.
- **M5.** Predice y ejemplos 3 y 5 de la idea 2. Prueba propia.
- **M6 y M7.** Mira de la idea 3 en cinco pasos (la forma compacta en dos), regla con k = 1 y 2, rótulos en grados,
  glosario «forma compacta». Prueba propia.
- **M8.** Reloj en lugar del motor. Prueba propia y números en «En el mundo: los números de cada hecho».
- **M10 a M12 y menores:** corregidos como dice la tabla; sin prueba aparte los de texto de Lee (se ven en las capturas).
- **Topes:** cinco textos nuevos pasaban del tope; se acortaron. Validador con `calidad: 2` simulada: sin faltas.
- **Capturas** sacadas de nuevo en `scratchpad/e13/trigonometria-cierre/capturas-final/`.

**Decidido por la sesión, Gerson revisa después:** el reloj como hecho de la idea 5 (hecho matemático, sin fuente
externa); no agregar dibujo de la tangente a la regla de la idea 2.
