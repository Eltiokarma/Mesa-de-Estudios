# Auditoría de contenido: «Textos discontinuos e infografías» (razonamiento-verbal.textos-discontinuos)

10 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 17, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md`, las 21 lecciones de `docs/metodo/unidad/lecciones-e10-e11.md` y la §4 de
`docs/revision-14-etapas.md`, idea por idea. Propuesta: `docs/etapa17/propuesta-razonamiento-verbal.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/textos-discontinuos.js` (v0.3.0, en la rama `claude/etapa-17`): 4 ideas
  (tabla, escala, texto-y-grafico, conclusion) con 60 ejemplos, 16 hojas de «Así se resuelve», los 24 documentos de
  «Ahora tú» (6 por idea, los distintos que salen en 200 semillas), 4 predicciones, 4 «En el mundo», la historia, el
  glosario (11 términos) y el laboratorio (5 mesas). También su prueba propia.
- La práctica `plantillas/tablas-y-graficos/` (16 documentos con 4 trampas cada uno, `casos.json`, `papel.json`, juez
  `CLAVE`), la plantilla vieja `plantillas/textos-discontinuos` (con `"rehacer": true`) y la ficha del catálogo.
- Los bloques compartidos: `prediccionTXD`/`estudiadaTXD` de `nucleo/avance.js` y su prueba; el bloque «Etapa 17» de
  `nucleo/kit/piezas/rv-soporte.js` (eje con mínimo) y `rv-barras.js` con sus pruebas (41 en verde).
- La app a 390 px con servidor propio en el puerto 4712 (`--entera --lector`).

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/810348975748/scratchpad/aud-razonamiento-verbal/`: `dump.js`
lee los 60 ejemplos con su documento, `at.js` los «Ahora tú» de 200 semillas; ninguno usa las funciones de la unidad).
- Los 60 ejemplos leídos contra su documento, alternativa por alternativa, con la clave rehecha a mano. Todos defendibles
  y con una sola respuesta. Letras de nivel 3 por idea: D E A B C · B C D E A · E A B C D · C D E A B.
- Idea 2, todas las cuentas: los largos con eje cortado (430/410 desde 400 → triple; 56/52 desde 50 → triple; 18/16
  desde 14 → doble; 540/480 desde 460 → cuádruple; 52/48 desde 46 → triple; 240/210 desde 200 → cuádruple; 36/32 desde
  30 → triple; 88/82 desde 80 → cuatro veces en el juego), los porcentajes pasados a cantidades (60 % de 20 = 12,
  45 % de 40 = 18, 80 % de 10 = 8, 50 % de 40 = 20, 45 % de 60 = 27, 35 % de 60 = 21, 30 % de 50 = 15, 20 % de 200 = 40,
  45 % de 80 = 36, 30 % de 80 = 24, 25 % de 80 = 20, 35 % de 200 = 70, 40 % de 200 = 80) y cada distractor (la distancia
  al inicio del eje: 6, 4, 80, 40, 6; la diferencia de porcentajes 15; «redes» contra «jugar» 16). Todas bien.
- Las otras ideas: 70 × 8 = 560 y 50 × 8 = 400 (kermés), 2 × 100 = 200 (viaje), 0,3 < 0,5 ≤ 0,6 (cloro), 14 de 25 y
  36 de 80 contra la mitad, 20/80 contra 40/200, 9/10 contra 30/40, lluvia y papa (450-60, 600-80, 700-95), las sumas de
  cada encuesta (5 + 14 + 6 = 25, 20 + 12 + 18 = 50, 15 + 27 + 18 = 60, 12 + 15 + 3 = 30). Todas bien.
- Fechas: sábado 7, sábado 14 y domingo 15 de marzo calzan con 2026; del lunes 20 al jueves 23 de abril, también; el
  «sábado 12 de julio» no (en 2026 es domingo): se cambió al 11.
- Los 16 documentos de la práctica con sus 4 trampas, contra `CLAVE` (y las cuentas de la leche, los cuyes, la basura
  y el atraso).
- Validador con `calidad: 2` simulada, 200 semillas: 0 hallazgos, 0 excepciones (prueba propia). Fugas: la prueba propia
  las mide con empates repartidos y quedan dentro de azar ± 10 en la unidad y en cada idea; mi medida aparte (sin empates,
  solo predicción, «En el mundo», «Ahora tú», niveles 2 y 3 y hojas) no da ninguna regla de largo por encima del azar
  + 10 (la más larga, entre 5 y 23 % contra 25 %).

## Hallazgos

### Alta
Ninguno. Un alumno puede resolver todo y nada de lo que se enseña es falso.

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 13 y lección 15 (cada distractor con su error) | `textos-discontinuos.js`, `FAM.abre` y `siFueraDe`; Predice idea 2, «Ahora tú» de las ideas 1 y 4 | El `siFuera` empieza siempre con la frase fija de la familia, y en 6 de los 72 `siFuera` distintos esa frase es falsa para la opción: «Es cierto que podría ser» delante de «32 huevos», «S/ 10» (la mitad de la matrícula) y «5.º C, con 149 kilos»; «Es cierto que ese número está en el documento» delante de «En 5.º A aprobaron más alumnos» (sin número; es la Predice); «Es cierto que las dos cosas aparecen juntas» delante de «porque les gusta leer» y «porque la fruta es más cara», que el documento no nombra. | Una trampa puede traer su propio comienzo (`{ abre }`); las causas que el documento no nombra pasan a la familia RV8 («eso suele pasar»). |
| M2 | Estilo y lección 18 (lo que se dice es lo que pasa) | `siFuera` de RV68 y RV47 | Comienzo y porqué repetidos: «Es cierto que así se ve el gráfico, pero así se ven las barras; el eje…» (dos «Ahora tú» de la idea 2) y «Es cierto que las dos cosas aparecen juntas, pero el cambio y la subida aparecen juntos» o «…, pero las dos cosas pasaron el mismo año». | Porqués reescritos sin repetir el comienzo («el eje sale de 200, y los números dicen…»). |
| M3 | 13 (la trampa explicada) | Idea 2, ejemplo 8 «Asistencia al taller»; idea 4, ejemplo 9 «Peso de las mochilas» | «La trampa: A trae un dato que sí está en el documento; pero es el de la fila o la barra de al lado» cuando A es el doble que se toma por triple; «junta dos hechos que sí están» cuando «llevan más cursos» no está en el documento. | «La trampa» propia en el 8 (`{ trampa }`); la de las mochilas pasa a RV8. |
| M4 | 13 y R1 (el glosario no adelanta la Predice) | Glosario, «conclusión» | «Una conclusión no agrega causas que nadie midió» se lee antes de jugar y es la respuesta de la Predice de la idea 4 (el riego y la cosecha). | Otro ejemplo, neutro. |
| M5 | Lección 19 («En el mundo» verificado) | «En el mundo» de las ideas 2, 3 y 4 | SENAMHI: «que nunca pasan de cuatro días» no se pudo verificar. Playfair: «así nació el gráfico de barras» afirma de más, y el `siFuera` «el orden solo ayuda a ubicar cada lugar» es falso (Playfair ordenó los lugares por el volumen del comercio). Matthews: la correcta «Los países con más cigüeñas tenían más nacimientos» es un absoluto, justo la trampa RV11 que la unidad enseña (la relación es una tendencia). | Se quita la frase de los cuatro días; «Es el gráfico de barras más antiguo que se conoce»; el orden «no dice qué mide cada barra»; «En general, los países con más cigüeñas…». |
| M6 | 13 (explicación con dos «pero») | Práctica: `leche` (asp), `riego` (nota), `basura` (inv) | «Es cierto que así se ve el gráfico, pero así se ven las barras, pero el eje sale de 500…»; «Es cierto que ese dato está escrito, pero eso dice la celda, pero el asterisco…»; «…, pero 10 familias separan en la cuadra 1, sí, pero…». Además, los mismos comienzos falsos de M1 en `atraso` («podría ser» delante de una suma) y en tres causas que el documento no nombra (`bibliotecas`, `faltas`, `bicicleta`). | Porqués sin el segundo «pero»; `{ abre }` propio en `atraso`; las tres causas pasan a RV8 (familia `mun`, que la práctica no tenía). |

Comprobación de las 6 coincidencias de M1 a M6 con el criterio de la sesión: los porqués no cambian la clave ni la letra;
`casos.json` y el juez siguen iguales.

### Baja

| # | Dónde | Evidencia | Qué se hizo |
| --- | --- | --- | --- |
| B1 | Idea 3, ejemplo 12 | «sábado 12 de julio» es domingo en 2026 (las demás fechas calzan con 2026). | Cambiado a «sábado 11 de julio». |
| B2 | Idea 4, ejemplo 6 | «la mitad serían 12 o 13». | «la mitad de 25 es 12,5». |
| B3 | Idea 4, ejemplo 13 | «las dos subieron juntas» cuando en 2023 las dos bajaron. | «subieron y bajaron juntas». |
| B4 | `codigos.json` contra la propuesta | La propuesta habla de «Errores con respaldo» y casi todos los códigos son «hipótesis» en `codigos.json` (RV45, RV46, RV47, RV48, RVR1, RVR3, RV7, RV34). | Se anota; la práctica ya declara el respaldo de cada uno. |
| B5 | Glosario, «porcentaje» | «Un porcentaje sin su grupo no dice cuántos son: 50 % de 4 alumnos son 2» prepara la Predice de la idea 2 sin darla. | Se deja: es la definición misma. |
| B6 | Laboratorio, mesa «clave» | Su primer reto repite la misión del juego. | Se deja. |
| B7 | Idea 1, ejemplo 15 | El título del simulacro dice «Recibo de la junta de agua · Recibo del agua». | Se deja (lo arma `simDoc` con el lugar y el nombre). |

## Lo que está bien y hay que copiar al molde
- Cada documento en su soporte, con quién lo publica y para quién, y la nota «Datos de un caso ficticio»; los datos
  reales solo en «En el mundo».
- `D()` mide cada celda, rótulo y valor contra el ancho del papel antes de dibujar: no hay rótulos encimados por
  construcción.
- «No se puede saber» es la correcta en unos ejercicios y trampa en otros (ideas 1, 2 y 4 y la práctica).
- Juez aparte (`CLAVE`) en la teoría y en la práctica, escrito leyendo cada documento.
- La Predice de cada idea pide algo que el juego no mostró (la nota, la unidad, «según el gráfico», la causa).

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `abre-calza` (verbal) | El comienzo fijo de un `siFuera` («Es cierto que ese número…», «podría ser», «las dos cosas aparecen juntas») es verdad para su opción: número en la opción, ninguna lectura de tabla tras «podría ser», la causa nombrada en el documento. | Sí, en parte: las tres comprobaciones de la prueba nueva de esta unidad sirven para toda unidad verbal que use familias con comienzo fijo. |
| `abre-repite` | El porqué no repite el comienzo («así se ve… así se ven», «aparecen juntas… aparecen juntos»). | Sí: una frase clave que sale dos veces en el mismo `siFuera`. |
| `un-pero` en la práctica | Lo mismo que la prueba de la teoría («ningún `siFuera` lleva dos «pero»») para las explicaciones de los generadores de verbal. | Sí. |

## Correcciones (10 dic)

Cada una con su prueba, que falla con la versión anterior (comprobado con copias de los archivos de antes).

- **M1, M2, M3** (`textos-discontinuos.js`): `Q()` acepta un cuarto elemento por trampa, `{ abre, trampa }`, que
  reemplaza el comienzo del `siFuera` o la frase de «La trampa». Propios: «Es cierto que la barra de 5.º A es la más
  larga» (Predice 2), «Bien que leíste el número de la semana 2», «Bien que sacaste la mitad, como dice la nota», «Bien
  que sumaste las dos columnas, como pide la pregunta» («Ahora tú» de la idea 1) y «elige la barra más larga; pero esa
  no llega al triple del viernes» (ejemplo 8 de la idea 2). Pasan a RV8 (`mun`): «porque la fruta es más cara»,
  «porque les gusta leer» y «porque llevan más cursos». Los ocho porqués de RV68 dicen «el eje sale de X, y los números
  dicen…»; dos de RV47 se reescribieron. Prueba nueva: «el comienzo de cada «siFuera» y de cada «La trampa» calza con su
  opción y no se repite».
- **M4**: el ejemplo del glosario se cambió por «Una conclusión se escribe como una frase corta, que otro puede comparar
  con los datos» (el primer reemplazo que probé, «la mayoría llega a pie», era la misión del juego de la idea 4: se
  descartó). Prueba nueva: «el glosario no dice que una conclusión no agrega causas».
- **M5**: los cuatro cambios de «En el mundo». Verificado por búsqueda: los dos totales del censo y la fecha de
  referencia del 22 de octubre de 2017 (nota de prensa del INEI y Andina; la omisión de 5,94 % se estimó con una
  encuesta posterior), los niveles de aviso del SENAMHI (gob.pe; también hay un nivel sin peligro, que el texto no
  nombra), el atlas de Playfair de 1786 con 43 gráficos de líneas y uno de barras, el de Escocia, con 17 lugares y un
  año (1780-1781). El artículo de Matthews (Teaching Statistics, 2000, 17 países, el área del país como explicación) no
  se pudo abrir: se dejó con «en general». Las páginas del INEI, del SENAMHI y de la revista no abren por el proxy: el
  cotejo en la fuente primaria sigue pendiente para Gerson (decisión 9 de la propuesta).
- **M6** (`plantillas/tablas-y-graficos/generador.js`): porqués de `leche`, `riego` y `basura` sin el segundo «pero»;
  `{ abre }` propio en `atraso`; familia `mun` (RV8, respaldo parcial) para las tres causas que el documento no nombra.
  Prueba nueva en `generador.test.js`: «cada explicación lleva un solo «pero» y su comienzo calza con la opción».
  `casos.json` y el papel no cambian.
- **B1, B2, B3**: cambiados en el texto.
- Pruebas: la de la unidad (48, con la de la ronda 1 del lector) y la de la práctica (27) en verde; el validador con `calidad: 2` simulada sigue en 0;
  `rv-soporte`, `rv-barras` y el bloque TXD de `nucleo/avance.test.js`, en verde.

Pendiente para Gerson: el cotejo de los cuatro «En el mundo» en su fuente primaria (INEI, SENAMHI, el atlas de Playfair
y el artículo de Matthews) y la decisión de la prueba del curso de verbal (decisión 8).
