# Propuesta de ideas: «Razones y proporciones» (`aritmetica.razones-y-proporciones`)

Etapa 12 del plan de calidad, rama de Aritmética que sigue a «Números y operaciones» (primera unidad de la rama de
proporcionalidad, antes de «Magnitudes proporcionales y reparto») · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`, lecciones de `lecciones-e10-e11.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad y él la revisa después. La última sección no
pregunta: dice qué se decidió, por qué y qué se descartó. **No hay ningún conflicto crítico.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4, 4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, el encargo delegado y las lecciones
de las etapas 10 y 11), las decisiones de las etapas 2 a 5, la propuesta de Aritmética de la Etapa 5 (títulos) y la de
la Etapa 11, la unidad anterior de la rama `razonamiento-numerico` (calidad 2: mapa, idea 1 completa en código, cierre,
auditoría y lector en frío), la teoría de antes (v0.2.0, cuatro ideas, entera), su ficha en
`catalogo/cursos/aritmetica.json`, sus dos plantillas (`regla-de-tres`, escena compartida, y `porcentajes-planteo`,
generador compartido que no tiene ningún tipo de razones), la investigación de ChatGPT
(`docs/investigacion/etapa12/aritmetica.razones-y-proporciones.md`, por secciones), los errores de
`docs/investigacion/encargo-3/B-errores-aritmetica.md` (ficha 03, BR03) y de
`docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md` (AR6, AR7, AR14, AR15),
`docs/datos/admision-unmsm.csv` y la vecina `magnitudes-proporcionales` (mapa y la idea `reparto` con `--texto`) y la
idea 4 de `estadistica` (medias ponderada, geométrica y armónica), para no repetir ni adelantar.

## Qué se pregunta en los exámenes

- **CEPRE-UNI** (sílabo 2026-2, semanas 0 y 1, según la investigación [F1]): razón aritmética y geométrica, proporciones
  discretas y continuas, las tres medias y la serie de razones iguales. El catálogo pone la unidad en esas semanas.
- **San Marcos** (`docs/datos/admision-unmsm.csv`, 2019-I a 2027-I): siete preguntas de la unidad.

| Periodo (pregunta) | Qué piden | Idea |
| --- | --- | --- |
| 2022 (33) | Edades proporcionales a números dados, con la suma de sus cuadrados | 3 (nivel examen) |
| 2022 (33) | Razón entre dos grupos y una fracción de cada uno; contar el total | 3 |
| 2023-II (32) | Dos razones con un término común se homogenizan; una diferencia fija la constante (trampa: no homogenizar) | 4 |
| 2024-I (31) | Proporción geométrica continua con suma y diferencia de extremos | 5 |
| 2024-II (32) | Suma, diferencia y producto de dos cantidades proporcionales a números dados | 3 |
| 2024-II (31) y 2026-II (34) | Dos mezclas en razones dadas (sumar las razones en vez de los volúmenes) | 4 (ejemplo de nivel 3); el grueso es de Mezclas |
| 2026-II (31) | La razón entre dos grupos cambia con llegadas y salidas de parejas (trampa: restar solo a un grupo) | 6 |

- UNI 2020-1 (segunda prueba, 6 y 7, en la investigación [F4]): magnitudes directa e inversa y promedio ponderado: son de
  Magnitudes proporcionales y de Estadística. La muestra no permite decir qué tipo es el más frecuente.

## 0. Diagnóstico de la teoría de antes contra el contrato

Cuatro ideas (`restar-dividir`, `proporcion`, `medias`, `serie`), tres mesas, dieciocho términos.

1. **Punto 1:** ninguna primera pantalla tiene un objeto: tiras y una recta.
2. **Puntos 2, 3, 12 y 13:** sin `mision`, `leyenda`, `aprendizaje`, `actividad`, `pregunta`, `datos`, «En el mundo» ni
   ejemplos (0 de 60); glosario sin `simple` ni tres ejemplos.
3. **Lo previo delata:** el glosario traía «4 y 9: b · b = 36, b = 6» (la Predice de `proporcion`) y «40 y 60 km/h: …
   = 48 km/h» (la Predice de `medias`), y «a/3 = b/5 = c/7 y a + b + c = 60: k = 60/15 = 4» (la de `serie`).
4. **Colores:** k en verde junto a a en naranja (el par que el molde prohíbe) y A en carmín; «·» para multiplicar
   (aritmética usa «×»).
5. **Huecos de examen:** ni razones encadenadas (San Marcos 2023-II), ni cambios de razón (2026-II), ni proporción
   continua con suma y diferencia de extremos (2024-I).

## 1. Las ideas, en orden

**Seis** (el tope, sin `septimaIdea`). Hilo: **una razón compara; lo que importa es qué se conserva**. Conservan su `id`
con otra Predice `restar-dividir`, `proporcion`, `medias` y `serie`; entran `partes` y `cambios`.

| # | `id` | Título (≤ 6) | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `restar-dividir` | Comparar restando o dividiendo | La razón aritmética resta (cuánto le lleva a a b) y la geométrica divide (cuántas veces cabe b en a); las dos piden la misma unidad y el orden del enunciado. |
| 2 | `proporcion` | Proporción: dos razones iguales | Dos razones iguales forman una proporción; el producto de los extremos es igual al de los medios, y así se halla el término que falta. |
| 3 | `partes` | La razón en partes iguales | Si a : b = p : q, a tiene p partes iguales y b tiene q; el total tiene p + q partes y la diferencia p − q: se halla una parte, k, y luego cada cantidad. |
| 4 | `serie` | Serie de razones iguales | Si varias razones valen lo mismo, la suma de antecedentes entre la de consecuentes da ese valor; dos razones con un término común se juntan igualando ese término. |
| 5 | `medias` | Proporción continua y medias | La media aritmética conserva la suma, la geométrica el producto (es la media proporcional) y la armónica da la rapidez media de ida y vuelta; MH ≤ MG ≤ MA. |
| 6 | `cambios` | Cuando las cantidades cambian | Sumar lo mismo a dos cantidades conserva su diferencia y cambia su razón; para hallar el inicio se escribe con k, se aplica el cambio y se iguala a la razón final. |

`pregunta`: 1 «¿Qué cambia entre decir “le lleva” y decir “cuántas veces”?» · 2 «¿Cómo hallo el término que falta para
que dos razones sean iguales?» · 3 «Si sé la razón y el total, ¿cuánto hay de cada uno?» · 4 «¿Qué pasa al juntar
varias razones iguales?» · 5 «¿Qué número va en medio de otros dos, y cuál conviene usar?» · 6 «¿Qué se conserva
cuando a dos cantidades se les suma lo mismo?».

`requiere`: `aritmetica.numeros-racionales` (como antes). Fracciones equivalentes, la raíz cuadrada (de Potenciación) y
el paso de litros a mililitros o de kilogramos a gramos van como dato en cada ejercicio.

## 2. Objeto de la primera pantalla (pieza nueva `arit-proporcion`, dibujos de prueba)

1. Dos jarras de refresco de la kermés, con sus marcas de vaso (escena `jarras`).
2. La receta de la jarra chica y la jarra grande: vasos de jugo de maracuyá y vasos de agua (escena `receta`).
3. La caja de útiles de la librería: lápices y lapiceros, en paquetes iguales (escena `paquetes`).
4. Los ramos de la florería: rosas y claveles, y en la Predice, lirios (escena `ramos`).
5. Dos cintas de tela sobre la mesa del taller, y en la Predice, la combi de Juliaca a Puno (escenas `cintas` y `viaje`).
6. La reunión del club, con varones y mujeres, y las parejas que llegan (escena `reunion`).

Ninguno repite los de Razonamiento numérico (corral, hoja, monedero, canicas, pizarra, alcancía) ni los de Magnitudes
proporcionales (piñones, obra, reparto de la cosecha, compañía).

## 3. Misión de «Juega» (el motor la comprueba)

1. «Deja la jarra 1 con el triple de la jarra 2 y que le lleve 8 vasos.» (12 y 4; una sola manera.)
2. «Prepara la jarra grande con 12 vasos de agua y el mismo sabor que la chica.» (2 por 3: 8 de jugo.)
3. «Arma una caja de 30 útiles con 2 lápices por cada 3 lapiceros.» (12 y 18.)
4. «Arma un arreglo con 10 rosas usando ramos enteros.» (Ramos de 2, 4 y 6 rosas: solo 4 + 6.)
5. «Pasa tela de la cinta larga a la corta hasta que midan lo mismo.» (14 y 26 cm: pasar 6.)
6. «Haz llegar parejas hasta que haya 3 varones por cada 2 mujeres.» (9 y 3 al inicio: 9 parejas.)

## 4. La predicción de cada idea (algo que el juego no mostró)

| # | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | Jarra de 1 L y vaso de 250 mL: razón geométrica de la jarra al vaso | 4 | 1/250 (RP-UNI), 1/4 (RP-ORD), 750 (RP-ADI) |
| 2 | 4 de jugo por 6 de agua; con 9 de agua, ¿cuánto jugo? | 6 vasos | 7 (AR6, aditiva), 13,5 (AT-INVIERTE), «no se puede: 9 no es múltiplo de 6» (RP-ENTER) |
| 3 | Caja cerrada: 2 lápices por cada 5 lapiceros, 35 útiles: ¿cuántos lápices? | 10 | 14 (RP-TOT), 25 (RP-ORD), 5 (AT-CONSTANTE) |
| 4 | 2 rosas por cada 3 claveles y 6 claveles por cada 5 lirios: el arreglo más chico | 4, 6 y 5 | 2, 3 y 5 (RP-CAD), 2, 6 y 5 (RP-UNO), 5, 6 y 4 (RP-ORD) |
| 5 | Combi Juliaca–Puno a 60 km/h y vuelta a 40 km/h: rapidez media | 48 km/h | 50 (AR14), unos 49 (AT-MEDIA), 100 (AT-SUMA) |
| 6 | 4 varones por mujer; llegan 6 parejas y quedan 2 por mujer: ¿mujeres al inicio? | 3 | 9 (RP-EST), 12 (AT-CUAL), 6 (RP-UNGRUPO) |

La 1 cambia de unidad (el juego todo en vasos); la 2 tiene un factor no entero (× 1,5; el CSMS mostró que eso empuja a
la respuesta aditiva, AR6); la 3 esconde los paquetes y da el total; la 4 junta dos razones distintas (el juego, razones
iguales); la 5 iguala distancias, no tiempos (el juego conserva la suma); la 6 pide el inicio desde el final (el juego
va del inicio al final). Cuentas rehechas aparte en `SCRATCH/cuentas-propuesta.py`.

## 5. Lo que dice cada regla y adónde llega «Ahora tú»

1. a − b = r (cuánto le lleva, con unidad); a/b = k (cuántas veces, sin unidad); misma unidad, el orden del enunciado,
   «razón» sola es la geométrica. «Ahora tú»: unidades mezcladas, la razón al revés y, a nivel de examen, dadas r y k
   hallar a y b.
2. a/b = c/d ⇔ a × d = b × c; cuarta proporcional; la aritmética a − b = c − d ⇔ a + d = b + c. «Ahora tú»: el término
   que falta en cualquier lugar, recetas y planos con factor no entero, la cuarta diferencial.
3. a/p = b/q = k; a + b = (p + q) × k; a − b = (p − q) × k; a es p/(p + q) del total. «Ahora tú»: con total, con
   diferencia y, a nivel de examen, con el producto o la suma de cuadrados (San Marcos 2022 y 2024-II).
4. a/b = c/d = e/f = k ⇒ (a + c + e)/(b + d + f) = k, también la diferencia; el producto da k³; razones encadenadas
   igualando el término común. «Ahora tú»: con la suma, con el producto y con razones encadenadas y una diferencia
   (San Marcos 2023-II).
5. MA = (a + b)/2, MG = √(a × b), MH = 2 × a × b/(a + b); MH ≤ MG ≤ MA; MA × MH = MG²; en a/x = x/b, x = MG (media
   proporcional) y en a/b = b/c, c es la tercera proporcional. «Ahora tú»: elegir la media por lo que se conserva,
   media y tercera proporcional, y a nivel de examen MG desde MA y MH.
6. Sumar lo mismo a las dos conserva la diferencia; multiplicar conserva la razón; el inicio se escribe con k y se
   iguala a la razón final. «Ahora tú»: llegan parejas, cambia un solo grupo, y dos cambios seguidos (San Marcos 2026-II).

## 6. Tabla de letras (`def.letras`)

a, b las dos cantidades que se comparan, en ese orden (a el antecedente, b el consecuente) · c, d la tercera y la cuarta
de una proporción · e, f la tercera razón de una serie · r la razón aritmética · k el valor de una razón geométrica,
que en una razón «p a q» es lo que vale cada parte · p, q cuántas partes tienen a y b · h lo que se suma a cada una ·
x el término que se busca · MA, MG, MH las tres medias. «×» y «÷» como en toda aritmética; nunca «·».

La investigación de ChatGPT proponía R para el cociente y k solo para la parte, porque «en otros textos k es el
cociente». Aquí k es siempre el valor de una razón geométrica, como en las academias: en a/3 = b/5 = k, k es a la vez el
valor de las razones y lo que vale cada parte; no hay choque.

## 7. Mapa de colores por magnitud (§5b)

Naranja: a, c, e (los antecedentes) y su clase en el dibujo (jarra 1, jugo, lápices, rosas, la cinta corta, varones).
Turquesa: b, d, f (los consecuentes) y su clase (jarra 2, agua, lapiceros, claveles, la cinta larga, mujeres). Violeta:
x, lo que se pide y su resultado, y las tres medias (MA, MG, MH; solo al resolver en las figuras). **Carmín: k**, el valor
de una razón geométrica, en la ecuación y en el número que la reemplaza (nota de la sesión, 3 dic: r y k iban en tinta).
Tinta: r, h, p, q, los totales y la tercera clase (los lirios). Sin verde (no va junto al naranja). Carmín junto a
naranja queda en 0,062 (molde §5b): k siempre va con su letra; las figuras no usan carmín (k no es un objeto).

## 8. Práctica

- `regla-de-tres` (escena compartida con Magnitudes y con Ruedas): pasa a «Más mesas del tema» en esta unidad
  (`"rehacer": ["aritmetica.razones-y-proporciones"]`).
- `porcentajes-planteo` no tiene ningún tipo de razones: sale de la ficha de esta unidad y de su `unidades`.
- Nueva `razones-proporciones`, un generador con `TIPOS_POR_IDEA` (tres tipos por idea), `casos.json` verificado aparte
  y `papel.json` con datos.

## 9. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

1. Ley de Weber (1834): el cambio de peso que apenas se nota es una fracción fija de lo que se carga (cerca de 1/40 con
   pesas); se nota la razón, no la resta. (Britannica.)
2. Las panaderías escriben la receta por cada 100 de harina (el porcentaje del panadero): la misma proporción sirve para
   un pan o para cien.
3. Nacen unos 105 varones por cada 100 mujeres (entre 103 y 107; Naciones Unidas): los varones son 105 de cada 205
   nacimientos, no 105 de cada 100.
4. El tipo de cambio cruzado: el precio entre dos monedas se calcula pasando por una tercera (el dólar): razones
   encadenadas con un término común.
5. El índice de desarrollo humano del PNUD usa, desde 2010, una media geométrica: castiga los desequilibrios.
6. Una pantalla se ve deslavada al sol: la luz reflejada se suma igual al blanco y al negro, y la razón de contraste se
   acerca a 1 aunque la diferencia quede igual.

Ninguno está en `hechos-usados.txt` ni en otra unidad (buscado en `contenido/`): la octava 2 : 1 ya la usa Números
primos (coma pitagórica), Mendel salió por repetir la genética, la escala de mapas y la hoja A4 son de Geometría, y la
temperatura en kelvin está en Gases.

## 10. Riesgos de orden con otras unidades

- Magnitudes proporcionales (la siguiente de la rama) tiene directa e inversa, regla de tres, reparto proporcional y
  compañía: aquí no hay «magnitudes» ni regla de tres; la idea 3 reparte en partes de una razón dada, sin pesos
  inversos ni repartos compuestos.
- Estadística tiene la media ponderada y usa la geométrica para crecimientos: aquí las medias de dos números y por qué se
  eligen; nada de ponderar.
- Planteo de ecuaciones (RM) tiene edades: la idea 6 usa reuniones y pantallas, no edades.
- Mezclas y aleaciones: un ejemplo de nivel 3 de la idea 4 junta dos mezclas por sus partes, sin precio medio ni ley.

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, dos nuevas** (`partes` y `cambios`). Motivo: San Marcos pregunta reparto por partes (2022, 2024-II) y
   cambios de razón (2026-II), y la teoría de antes no los tenía. Descartado: las seis ideas de ChatGPT tal cual (su
   idea 3 «dos partes no son el total» y su idea 4 «coordinar comparaciones» quedan; su idea 2 se junta con la
   proporción).
2. **La proporción continua va con las medias (idea 5), no con la proporción (idea 2).** La media proporcional es la
   media geométrica; así la idea 2 queda en la cuarta proporcional y la 5 dice qué número va en medio. Descartado:
   repartir la continua entre las dos ideas.
3. **k es el valor de una razón geométrica en toda la unidad** (como en las academias del Perú). Descartado: R y k de
   ChatGPT (dos letras para lo que en la serie es lo mismo).
4. **Medias con su nombre de academia: MA, MG, MH** (M con subíndice), en violeta cuando se piden. Descartado: A, G, H
   (A choca con la cifra A de la unidad anterior) y tres colores (no hay tres que vayan juntos sin verde).
5. **Avance:** la unidad entra en `REHECHAS_E6` (marcas `prediccionRZ` y `estudiadaRZ`): las cuatro predicciones que
   cambiaron se vuelven a preguntar y quien terminó las cuatro ideas de antes conserva «Ya la estudié».
6. **Códigos:** AR6 (documentado, CSMS y Van Dooren y otros 2010) y AR14 (parcial) se conservan; RP-ADI = AR6; RP-TOT,
   RP-FIJO (I, Martinez y Dougherty 2018, documentados en su manuscrito) y RP-ENTER (Fernández y Llinares 2012); RP-ORD,
   RP-UNI, RP-UNO, RP-CAD, RP-SER, RP-MED, RP-EST y RP-UNGRUPO (nuevo: el cambio a un solo grupo, la trampa de San
   Marcos 2026-II) como hipótesis. Se anotan en `docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`.
7. **Temas del catálogo:** se conservan los cuatro y se suman «Razón, partes y total» y «Cambios que alteran una
   razón».
8. **Sin laboratorio propio**: cada idea aporta su juego; las tres mesas de antes se van con sus ideas.
9. **Prueba del curso:** un ítem a la reserva, ari-45 (razones encadenadas con diferencia), con su verificador en
   `catalogo/pruebas/verificar.js`. Descartado: ari-46 (cambio con parejas): la prueba común lo marcó como repetido de
   la práctica (el mismo molde de enunciado).
10. **k en carmín y r en tinta** (nota de la sesión, 3 dic). No queda un sexto color seguro: verde no va junto a naranja.
   Descartado: k violeta (choca con x, lo que se pide).
11. **La regla y «Así se resuelve» dicen las cuentas en palabras** (lección 1): las igualdades van en la ecuación.
12. **Datos de la Predice de medias** con «Rapidez media: distancia total entre tiempo total» (una definición en
   palabras, sin fórmula). Descartado: sin esa línea, el alumno sin física no sabe qué se pide.

## 12. Fases 2 a 5 (3 dic): lo que se hizo

- **Pieza nueva `arit-proporcion`** (dibujos de prueba, `data-prueba`): jarras a escala con marcas de vaso, grupos de
  íconos (vasos, lápices, lapiceros, rosas, claveles, lirios, varones, mujeres; los recién llegados en punteado), paquetes
  iguales con «× ?», tarjetas con íconos, cintas de tela, la combi entre Juliaca y Puno, y un mosaico de cuadraditos.
  Prueba numérica de encuadre y rótulos en todas las figuras de la unidad (`nucleo/kit/piezas/arit-proporcion.test.js`).
- **Seis ideas** con sus ocho momentos y 15 ejemplos cada una (letra correcta del nivel 3 repartida A–E en cada idea).
  Cuentas de los 90 ejemplos rehechas en `scratchpad/e12/aritmetica/cuentas.py` (85 cuentas, todas bien) y al cargar
  el archivo.
- **Prueba propia** (`contenido/teoria/aritmetica/razones-y-proporciones.test.js`): resuelve «Ahora tú» (400 semillas) y
  «Así se resuelve» (200) leyendo el texto, por fuerza bruta; una sola opción correcta y ningún distractor a menos del
  2 %; colores por letra; nada roto ni mal concordado; misiones de una sola manera; Predice con su cuenta.
- **Práctica `razones-proporciones`**: tres tipos por idea, 18 casos verificados aparte (`casos.py`), papel de 8
  problemas con Datos. `regla-de-tres` pasa a «Más mesas del tema» (`rehacer`) y su papel dice de qué unidad es cada
  problema; `porcentajes-planteo` sale de la unidad.
- **Avance:** `REHECHAS_E6` con `prediccionRZ` y `estudiadaRZ`, con su prueba en `nucleo/avance.test.js`.
- **Sin `calidad: 2`** (lo pone el cierre); el validador con la marca simulada, en 200 semillas, no da hallazgos.

## 13. Cierre con criterio delegado (3 dic): lo que cambió

Auditoría y lector en frío en `rutinas/auditoria/aritmetica.razones-y-proporciones.md` y
`rutinas/frio/aritmetica.razones-y-proporciones.md`. Cambios que tocan este guion (Gerson revisa después):
- **Idea 6:** la reunión del club de ajedrez pasa a ser el ensayo del taller de marinera, donde llegan parejas de baile
  (el club de ajedrez con tres varones por mujer reforzaba un estereotipo, y las parejas no tenían por qué llegar juntas).
  El dato dice «Cada pareja que llega o se va es de un varón y una mujer», como hecho del problema y no como definición.
- **Dibujos:** un tiempo, un peso o un largo ya no se dibujan como jarra y vaso: escena nueva `medidas` (barra con reloj,
  pesa o regla), dibujo de prueba.
- **«En el mundo»:** Weber con su fuente primaria (traducción de Ross y Murray: «más o menos como 39 a 40»); el tipo de
  cambio con el dato real del BCRP (S/ 3,401 por dólar, 13 nov 2026) y los demás números dichos como ejemplo; el
  contraste con la definición de WCAG en vez de Wikipedia. En la idea 5, los países se llaman Norte y Sur.
- **Lo que la regla nombraba sin presentar** (proporción aritmética, discreta, media geométrica, continua, media y tercera
  proporcional, diferencias y k³ de una serie) tiene ahora su paso con ejemplo en «Mira».
