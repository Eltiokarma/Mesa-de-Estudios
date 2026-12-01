# Auditoría de contenido: «Planteo de ecuaciones» (razonamiento-matematico.planteo-de-ecuaciones)

1 dic 2026. Auditor externo de cierre (`docs/metodo/unidad/cierre-delegado.md`, con `5-auditor.md` y `6-correcciones.md`),
que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10. Decisiones:
`docs/etapa10/propuesta-razonamiento-matematico.md`. Lo que vio el lector en frío está en
`rutinas/frio/razonamiento-matematico.planteo-de-ecuaciones.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/planteo-de-ecuaciones.js` (sin `calidad: 2`): 6 ideas con sus
  momentos y «En el mundo», los 90 ejemplos, «Ahora tú» y «Así se resuelve».
- La pieza `nucleo/kit/piezas/rm-enunciado.js` y su prueba; la práctica `plantillas/rm-planteo-ideas/` (18 tipos,
  `casos.json`, `papel.json`); los pares rm-30 y rm-31 de la prueba del curso; los códigos RMP200 a RMP217.
- La app a 390 px con `--entera` (servidor propio en el puerto 4516): 48 momentos y 90 ejemplos, comprobados por md5 (una
  pantalla salió en «Cargando…» y se rehízo).

**Cuentas, rehechas aparte** (scripts del scratchpad `e10/rm-cierre/`: `dump.js` vuelca el texto que ve el alumno;
`gen.js` resuelve la práctica leyendo el enunciado, sin el código del generador; `rangos.js` mide precios y rapideces).
- **Las 6 predicciones** con sus distractores (300 · 9, 360, 200, 225 · 3, 4, 48 · 6, 14, 27, 17 · 3, 16, 8, 4 · 150, 25,
  62,5, 125 · 20, 30, 10, 3) y las 6 preguntas de «En el mundo».
- **Los 90 ejemplos, a mano**, uno por uno (los 30 de nivel 3 con su ecuación completa; en la idea 6, cada cuadrática
  armada y factorizada aparte).
- **«Ahora tú» y «Así se resuelve»**: 8 + 3 semillas por idea a mano (cuadráticas incluidas), y las 400 + 200 semillas
  por idea con el resolvedor de la prueba de la unidad, que busca valor por valor desde el texto.
- **Práctica: 1 800 problemas** (300 por idea) con un resolvedor propio desde el enunciado: 0 fallas, ningún distractor
  con el valor correcto. Los 18 casos de `casos.json` (cinco se recalcularon al cambiar sus entradas, abajo).
- **rm-30 y rm-31**: las cuatro formas y sus distractores (60, 72, 45, 40 · 120, 360, 72, 60 · 20, 90, 45, 30 · 18, 96,
  48, 24).

**Resultado: ninguna respuesta marcada como correcta está mal y toda pregunta tiene una sola respuesta.** Lo que falla es
credibilidad (precios y rapideces), concordancia de género, un hecho de «En el mundo» exagerado, uno con un año que no se
sostiene, un dato que trae el paso hecho, el respaldo de los códigos y, sobre todo, lo que vio el lector en frío en los
dibujos y las reglas.

El validador con `calidad: 2` simulada (200 semillas) no encuentra nada, antes y después de las correcciones.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| A1 | 7, 4 | dos-repartos y cuadrática, «La regla» | La figura es la de «Mira» (5x + 3 = 6(x − 1); lapiceros a S/ 1 menos y 10 más) y la ecuación, la del juego (3x + 4 = 4(x − 2); (p − 2)(n + 5)). El «Vale si» de repartos habla de «la última queda con 2», que no se ve (lector en frío) | Ecuación y figura del mismo caso, con prueba que compare sus números |
| A2 | 10 | idea 1, «En el mundo» | «Cada 5,5 km queda la mitad» se presenta exacto y la respuesta es 1/8 a 16,5 km; en la atmósfera estándar quedan 0,22 a 11 km y 0,09 a 16,5 km (en la estratósfera la mitad se pierde en unos 4,4 km) | «Más o menos» en el texto; la pregunta dice «con la regla de la mitad» y el porqué da lo medido, casi 1/10 |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 10 | idea 6, «Ahora tú» y «Así se resuelve»; `rm-planteo-ideas` | Precios sin relación con la cosa: lapiceros de S/ 48 y S/ 50, libros, polos y pelotas de S/ 3 (`rangos.js`, 400 semillas) | Rango de precio por cosa |
| M2 | 10 | idea 5, generadores; `rm-planteo-ideas` | Combis, buses y camiones a 120 km/h (sobre el límite del Reglamento Nacional de Tránsito) y combis a 20 km/h en 450 km | Rapideces de 30 a 100 km/h (90 en la práctica) |
| M3 | 5 | idea 4, generador | «Un caño… Con otro caño abierta… otro caño sola», «una cisterna… lo vacía… Si está vacío», «lo llenaría otra bomba sola» | Género del que llena y del recipiente en la plantilla |
| M4 | 10 | idea 6, «En el mundo» | «Graham recomendó esta costumbre en un libro de 1949»: la recomendación que se encuentra está en el cap. 5 de la edición de 1973 (con el plan mensual de la Bolsa de Nueva York, de 1954); el año de la primera edición no se pudo confirmar para ese pasaje | Sin año en el texto; fuente: ed. de 1973, cap. 5 |
| M5 | — | `docs/investigacion/codigos-rm-procesos.md` | La tabla no tenía respaldo por fila y RMP200, RMP202, RMP205, RMP212 y RMP216 citaban una pregunta de San Marcos como «trampa», que se lee como evidencia; RMP-LUNA-12, RMP-LUNA-13, RMP-BROOKS y RMP-PROM no estaban registrados | Columna «Respaldo» (todas hipótesis; la trampa de examen no es dato de cuántos caen) y los cuatro códigos de «En el mundo» |
| M6 | 9, 1 | dos-repartos, todas las figuras con «?» bancas | El rótulo dice «1 vacía», «3 vacías» o «la última con 2», pero se dibujan todas llenas; los de pie no se dibujan nunca (lector) | La pieza dibuja vacías, la de a medias y los de pie, leídos del rótulo |
| M7 | 1 | trabajo, todas; móviles, todas | Las llaves eran dos ganchos sin agua; el desagüe se dibujaba como otra llave arriba; ciclista, auto, camión y bote eran la misma cajita; sin río; la vuelta no se dibujaba (lector) | Llaves con caño y chorro, desagüe abajo con gotas, un vehículo por tipo, río; ver M8 |
| M8 | 4 | pieza, ruta | `ve(v)` usaba `desde: 'der'` (el lado) como corte: todo viaje de vuelta o de enfrente quedaba oculto (la vuelta del bote, la combi que viene) | El corte de un viaje es `desde` numérico o `aparece` |
| M9 | 7 | edades, «La regla» | En el cuadro pasan 14 años y la diferencia es 14: t y d parecen lo mismo (lector) | La regla trae su propio cuadro, Rosa y Lucía, t = 4 y d = 6 |
| M10 | 5 | móviles, «La regla» | La ecuación se partía en dos líneas y traía (v₁ + v₂) · horas = D, con una D que no se explica y sin dibujo; v₁ era «viaje 1» en el juego y «viaje lento» aquí (lector) | x/50 − x/75 = 1 h, el caso de la figura |
| M11 | 5 | traducir, «La regla» | x · (1 − 1.ª) · (1 − 2.ª) = R usa «1.ª» y «2.ª» como números (lector) | x · 2/3 · 3/4 = R = 150, el caso de la figura |
| M12 | — | ejemplos 3.8, 5.14, 6.14 | Pasos saltados: abrir el paréntesis; «8x/60 = 4»; de (x + 5)(1200/x − 20) a x² + 5x − 300 (lector) | Pasos intermedios |

### Baja (estilo)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| B1 | 13 | datos `D_DEJA` (teoría y práctica) y ejemplo 1.15 | «usar 1/3 deja 2/3» y «echar 1/3 deja 4/3» son el paso hecho cuando el ejercicio usa 1/3 (1.1, 1.13, 1.15) | Ejemplo con 2/9, que ningún ejercicio usa |
| B2 | 13 | idea 5, «Ahora tú»; práctica mismo-camino; ejemplo 1.8 | «1 h = 60 min» y «del total…» sin uso (lector) | Se quitan |
| B3 | 13 | idea 2, ejemplos y generadores | «x: cuántas bancas (o mesas)» cuando el problema habla de carpetas (lector) | x con la cosa del enunciado |
| B4 | 3 | edades, encabezados | «Cuando ella la tenga» / «Cuando la tenga» no se entienden sin el enunciado (lector) | «Cuando ella tenga 20», «Cuando Inés tenga 25», «Cuando Karen tenía 12» |
| B5 | 10 | ejemplo 2.8 | 8 de pie y 8 bancas: dos números iguales que confunden (lector) | 4 por banca: x = 4, 16 alumnos |
| B6 | 6 | ejemplo 1.8 | Las tres mitades se dibujaban iguales (lector) | 1/2, 1/4, 1/8 y lo que queda, 1/8 |
| B7 | 1 | ejemplo 4.3 | Dos llaves para un problema de una, y «Pasan 2 horas» con el tanque vacío (lector) | Una llave; la nota pregunta «¿Qué parte llena en 2 horas?» |
| B8 | 12 | idea 6, Lee y juego | Título «El estante de la librería» con un texto del aula; «G = 120: a S/ 12, 10; a S/ 10, 12» se lee mal (lector) | «Los cuadernos del aula»; «G = 120: 10 cuadernos a S/ 12 y 12 a S/ 10» |
| B9 | — | ejemplos 3.8, 3.14 y 3.15 | Son el tipo «el triple hoy, el doble en N años» de la idea `planteo` de álgebra | No se cambia: es el tipo más común de edades en examen y aquí va con el cuadro; la idea, «Ahora tú» y «Así se resuelve» no lo repiten (ver «Diferencia con álgebra») |
| B10 | 1 | ejemplo 4.10 | Tres llaves en el problema y dos en el dibujo | Pendiente: la pieza dibuja hasta dos llaves |

### Revisiones pedidas por la sesión

**1. Hechos de «En el mundo».** WebFetch y curl no llegan a ninguna de las páginas (los dominios no están permitidos en
esta sesión: noaa.gov, boe.es, pubmed, gob.pe, lida.sport-iat.de, courses.ems.psu.edu). Se buscó la fuente primaria con
búsquedas acotadas y se leyeron sus fichas:
- **Aire (NOAA).** La página de NOAA/NWS JetStream dice que a 5,5 km (500 mb) queda debajo la mitad de las moléculas. La
  «mitad cada 5,5 km» es una aproximación (A2): corregido. La fuente decía «Fast Facts»; ahora, JetStream y la atmósfera
  estándar de 1976.
- **Códice de Dresde.** Se sostiene: 5 × 584 = 2920 = 8 × 365 (encyclopedia.com; UNAM, *Revista Digital Universitaria*
  14(5); Aldana 2016 en *Journal of Astronomy in Culture*). El periodo real de Venus es 583,92 días: «más o menos», como
  dice el texto.
- **Helsen, 2005.** Se sostiene: «The relative age effect in youth soccer across Europe», *J. Sports Sciences* 23(6),
  diez países, selecciones juveniles.
- **Ley de Brooks, 1975.** Se sostiene: cap. 2 de *The Mythical Man-Month*, «the bearing of a child takes nine months, no
  matter how many women are assigned». El título del hecho es una paráfrasis, y el párrafo cita bien la frase.
- **España, 110 km/h.** Se sostiene (Real Decreto 303/2011, del 7 de marzo al 30 de junio de 2011), pero **se cambió por un
  hecho peruano igual de bueno**: el Reglamento Nacional de Tránsito (TUO, D. S. 016-2009-MTC), art. 162, b), pone en
  carretera 100 km/h para autos y 90 km/h para ómnibus; en 360 km, el bus a su máximo llega 24 minutos después. Cifras
  leídas en copias del texto (SUTRAN, Rimac) por búsqueda; el D. S. 025-2021-MTC cambió los límites urbanos. La pregunta
  pasó a auto a 100 y camión a 80 (antes un bus a 100, que pasa el límite). No se usó Juliaca–Puno: su distancia por
  carretera (37 a 43 km según la fuente) no tiene fuente oficial a la mano y da 3 minutos, menos claro.
- **Graham / FINRA.** El año 1949 no se sostiene para la recomendación (M4): corregido.

**2. Códigos RMP200 a RMP217.** Todos son hipótesis: ninguno tiene dato publicado de cuántos alumnos lo cometen. Que la
trampa esté en un examen de San Marcos no es respaldo del error. La tabla ahora lo dice por fila (M5). En la teoría y la
práctica todos los `respaldo` del generador son `hipotesis`. RM3 (parcial) y RM4 (hipótesis) se usan con el sentido de su
ficha; RM1 (documentado) no se usa.

**3. Diferencia con álgebra.** La idea `planteo` de `algebra.ecuaciones-lineales-y-cuadraticas` (en `main`) enseña a
nombrar la letra, A = 4C, consecutivos, edades «triple hoy y doble después», monedas, costo fijo, terreno y repartos entre
hermanos. Ninguna idea de esta unidad repite eso: fracciones del resto, dos repartos del mismo grupo, frases cruzadas de
edades con el cuadro, trabajo, móviles con el mismo camino y la compra imaginada (álgebra no tiene cuadrática de planteo).
Solo tres ejemplos de edades (3.8, 3.14, 3.15) son del tipo de álgebra (B9).

**4. Idea 6, la raíz negativa.** «Mira» ya decía «una cantidad de lapiceros no es negativa». En «Así se resuelve» decía
«no es una cantidad posible», y la regla, solo «se descarta». Ahora la regla da la razón («nadie compra una cantidad
negativa de cosas»), «Así se resuelve» la dice con su número («no se compran −16 pelotas») y la solución de «Ahora tú»
también. Toda cuadrática de la idea tiene una raíz positiva y una negativa (el producto de las raíces es −m·G/r < 0), así
que la regla nunca deja dos raíces posibles.

**5. Capturas.** Nuevas al cierre en el scratchpad `e10/rm-cierre/despues/` (momentos y 90 ejemplos) y
`e10/rm-cierre/reglas/`; las de 1.12 y 5.13 se rehicieron y se ven bien (1.12: tanque de 1/3 a 3/4 sin la respuesta;
5.13: el auto con su hora de ventaja y la moto detrás).

## Lo que está bien y hay que copiar al molde

- La prueba de la unidad que resuelve desde el texto que ve el alumno, sin el código de la unidad, en 400 semillas.
- Las misiones con su grilla entera comprobada (cuántos casos la cumplen).
- Cada `siFuera` empieza por lo que el alumno hizo bien.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| La ecuación de «La regla» usa los números de la figura que la acompaña (el mismo caso) | Sí: números de la ecuación ⊂ números del texto de la figura (prueba nueva de esta unidad) |
| Cada objeto con un rango creíble (precio de un lapicero, rapidez de una combi) | Sí, por unidad: rango por cosa en la prueba del generador |
| Lo que el rótulo de una figura dice (vacías, de pie, a medias) se dibuja | Sí, por pieza: contar los objetos punteados o parados |
| En un dato de ejemplo («usar 1/3 deja 2/3»), el número no es el del ejercicio | Sí: el ejemplo del dato no aparece en el enunciado |
| Un hecho de «En el mundo» que es una aproximación lo dice («más o menos») | No: lo ve el auditor |

## Correcciones (1 dic)

Cada corrección con su prueba, que falla con la versión anterior (comprobado cambiando el archivo por la copia de antes y
volviendo a correr la prueba).

- **A1** Reglas de dos repartos (5x + 3 = 6(x − 1)), cuadrática (p · n = (p − 1)(n + 10), «aquí, S/ 60»), traducir
  (x · 2/3 · 3/4 = R = 150; la figura dice «Lunes: deja 2/3», «Martes: deja 3/4») y móviles (x/50 − x/75 = 1 h; la figura
  dice «1 h menos»). El «Vale si» de repartos habla de las x − 1 mesas que se ven. Prueba: «la ecuación de cada regla usa
  los números de su figura».
- **A2** Aire «más o menos», la pregunta «con la regla de la mitad» y el porqué con lo medido; fuente cambiada.
- **M1, M2** Precios por cosa (cuadernos 3–15, lapiceros 1–6, polos 10–45, libros 10–60, pelotas 10–50) y rapideces de
  30 a 100 km/h en la teoría y de 30 a 90 en la práctica. Pruebas: «precios y rapideces creíbles…» (teoría, 400 semillas) y
  «precios creíbles por cosa y rapideces de carretera» (práctica, 300 semillas). Cinco casos de `casos.json` cambiaron de
  entrada; sus respuestas se recalcularon aparte (240, 3, 3, 50, 8). `papel.json` regenerado.
- **M3** Género concordado en la plantilla de trabajo (misma prueba de M1).
- **M4** Graham sin año; fuente con la edición de 1973.
- **M5** Tabla de códigos con «Respaldo» y los cuatro de «En el mundo».
- **M6, M7, M8** Pieza `rm-enunciado`: bancas vacías, a medias y de pie; llaves con caño y chorro; desagüe abajo; siete
  vehículos; río; la vuelta visible. La teoría lee del rótulo lo que hay que dibujar (`conLoQueDice`), dibuja una llave o el
  desagüe según el problema y pone el vehículo que nombra el texto. Pruebas en la pieza: «cada vehículo se dibuja
  distinto…» (incluye las vacías, los de pie y la vuelta) y las de encuadre y rótulos sobre todas las figuras.
- **M9** Cuadro propio de la regla de edades. Prueba: «los años que pasan no son la diferencia».
- **M10, M11** Ver A1.
- **M12** Pasos intermedios en 3.8, 5.14 y 6.14 (en 6.14, dentro del tope de 4 líneas del validador).
- **B1 a B8** Corregidos como dice la tabla. Raíz negativa (revisión 4) con su razón.
- **Hecho peruano** en lugar del de España (revisión 1).
- **Pendiente**: B9 (no se cambia, razón arriba) y B10 (tres llaves: la pieza dibuja dos; se puede extender si Gerson lo
  pide). Decidido por la sesión, Gerson revisa después: el cambio de España por el Reglamento Nacional de Tránsito, y dejar
  en la Predice de la idea 6 el dato «Si cada lapicero cuesta S/ 4, con S/ 60 se compran 15» (el lector dice que no se usa;
  es lo único que muestra gasto = precio × cantidad sin dar la fórmula, que la Predice no puede llevar).

Pruebas al cierre: la unidad (10), la pieza (9), `rm-planteo-ideas` (7) y la prueba del curso (63), en verde; el
validador con `calidad: 2` simulada, sin hallazgos; `papel-generador --revisar`, al día.
