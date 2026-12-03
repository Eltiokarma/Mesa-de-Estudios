# Propuesta de ideas: «Cortes, pesadas y balanzas» (`razonamiento-matematico.cortes-y-pesadas`)

3 dic 2026 · Etapa 12 del plan de calidad, rama «Números y patrones» de razonamiento matemático (quinta unidad de la
rama, después de Máximos y mínimos, con `calidad: 2`) · encargo con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`, lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`). Gerson delegó el
criterio: esta propuesta ya está aplicada en la unidad (sin `calidad: 2`). Las dudas van al final, en «Decisiones
tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1, 2, 3, reglas-validador, etapa-delegada, lecciones-e10-e11), las decisiones de las etapas 2
a 5, la propuesta de la unidad anterior de la rama (`docs/etapa11/propuesta-razonamiento-matematico.md`) con su auditoría
y su lector en frío, la unidad modelo (Máximos y mínimos: mapa, idea 1 en código, glosario, su pieza `rm-optimo` y su
prueba), la teoría de antes de esta unidad (v0.2.0, cuatro ideas, entera), su ficha en
`catalogo/cursos/razonamiento-matematico.json`, sus tres plantillas (`cortes-pesadas`, escena; `rm-cortes` y
`rm-balanzas`, generadores), el par rm-13 de la reserva de la prueba del curso (es de esta unidad), las 55 preguntas de
San Marcos de la unidad en `docs/datos/admision-unmsm.csv`, la ficha BM14 de
`docs/investigacion/encargo-3/B-errores-razonamiento-matematico.md`, los códigos RMP de
`docs/investigacion/codigos-rm-procesos.md` (RMP1, RMP35 a RMP39, RMP117) y la investigación breve de ChatGPT
(`docs/investigacion/etapa12/breve/razonamiento-matematico.cortes-y-pesadas.md`, por verificar). Revisadas para no
repetir: Máximos y mínimos (viajes, el entero que sigue), Certezas (peor caso; esta unidad lo pide), Ecuaciones de primer
y segundo grado de Álgebra (la balanza del mercado para quitar lo mismo de los dos platillos), Exponentes y radicales (la
hoja que se dobla) y Trazos y perímetros (define «tramo»).

## Qué se pregunta en San Marcos (2019-I a 2027-I)

55 filas del CSV llevan esta unidad; 47 son del tema (las demás, particiones y cubos, son de otras unidades).

| Qué piden | Cuántas | Trampa anotada | Idea |
| --- | --- | --- | --- |
| Mínimo de pesadas para sacar una cantidad de un saco con una o dos pesas (repartir en mitades, pesas en los dos platillos, pesar lo que sobra, usar lo ya pesado) | 16 | «pesar lo pedido directamente sin pensar en el complemento», «no reutilizar lo ya pesado», «usar solo un platillo» | 5 (y 4) |
| Cortes rectos mínimos de una plancha o cartulina, apilando o superponiendo las piezas (con o sin tope de capas) | 14 | «no superponer las piezas entre cortes», «cortar pieza por pieza» | 2 |
| Balanzas en equilibrio con figuras u objetos: sustituir, peso de una combinación, cuántos pasar de un platillo al otro | 8 | «sumar sin sustituir», «trasladar la diferencia» | 3 |
| Pesas en los dos platillos en una sola pesada; mínimo de pesas | 2 | «usar solo un platillo» | 4 |
| Mínimo de pesadas para hallar la canica (o esfera) distinta | 2 | «analizar el mejor caso y no el peor» | 6 |
| Cortes de un alambre cerrado, estacas en un contorno, tramos de un listón | 4 | «sumar uno como si fuera abierto» | 1 |
| Balanzas desequilibradas (desigualdades con enteros) | 2 | — | práctica vieja `rm-balanzas` |

---

## 0. Diagnóstico de la teoría de antes contra el contrato

Cuatro ideas (`cortes`, `sustituir`, `pesas-en-dos-platillos`, `minimo-de-pesadas`), tres mesas, diez términos.

1. **Punto 1:** ninguna primera pantalla tiene un objeto: un rectángulo turquesa, círculos y triángulos, fichas en filas.
2. **Puntos 2, 3, 12 y 13:** sin `mision`, `leyenda`, `aprendizaje`, `actividad`, `pregunta`, `lee`, `resuelve`, `datos`,
   `mundo` ni ejemplos (0 de 60); glosario sin `simple` ni tres ejemplos.
3. **Faltan los dos tipos más preguntados:** sacar una cantidad con pocas pesadas (16 preguntas) y cortar apilando (14).
4. **Lo previo delata:** el glosario de «candidata» trae «9 monedas, 3 contra 3: quedan 3» (la regla de la idea 4) y el
   de «pesas» trae «3 − 1» (la de la idea 3).
5. **Colores:** el verde junto al naranja en la balanza (triángulos y círculos) y en la mesa de monedas.
6. **Juego sin misión posible** en las pesas (el motor ponía las pesas solo) y monedas reales que «pesan distinto»
   (la investigación advierte que no se afirme de monedas que circulan).

---

## 1. Las ideas, en orden

**Seis** (el tope). Hilo de la unidad: **contar lo que hace cada operación** (cada corte, cada pesada) y armar el caso
que alcanza la cuenta. Conservan su `id` con otra Predice `cortes`, `sustituir`, `pesas-en-dos-platillos` y
`minimo-de-pesadas`; entran `apilar` y `sacar-una-cantidad`.

| # | `id` | Título (≤ 6) | `aprendizaje` (≤ 25 palabras) |
| --- | --- | --- | --- |
| 1 | `cortes` | Cortes y trozos no coinciden | En una soga abierta los trozos son uno más que los cortes; en un aro cerrado, tantos como los cortes. |
| 2 | `apilar` | Apilar: cada corte duplica | Si se apilan las piezas, cada corte a lo más duplica cuántas hay; el mínimo es el menor c con 2 a la c que alcanza. |
| 3 | `sustituir` | Cambiar por lo que pesa igual | Una balanza en equilibrio sigue igual si se cambia algo por lo que pesa lo mismo o se quita lo mismo de los dos lados. |
| 4 | `pesas-en-dos-platillos` | Pesas en los dos platillos | Una pesa junto al saco resta y al frente suma; con 1, 3, 9, 27 se mide todo entero hasta su suma. |
| 5 | `sacar-una-cantidad` | Una pesada parte un montón | Una pesada parte un montón en dos partes conocidas; lo que queda también cuenta, y lo ya pesado sirve de pesa. |
| 6 | `minimo-de-pesadas` | Cada pesada deja un tercio | Una pesada tiene tres resultados; repartiendo en tercios, k pesadas revisan hasta 3 a la k canicas. |

`pregunta` de cada idea: 1. «¿Cuántos cortes hacen falta para tantos trozos?» · 2. «¿Por qué apilar ahorra cortes?» ·
3. «¿Qué se puede cambiar sin romper el equilibrio?» · 4. «¿Para qué sirve una pesa junto al saco?» · 5. «¿Cómo se
saca una cantidad con pocas pesadas?» · 6. «¿Cuántas pesadas hallan la canica distinta?»

**Ángulo distinto de las vecinas.** Máximos y mínimos divide y redondea viajes; aquí se cuenta qué hace cada corte o
cada pesada. Certezas busca el peor caso de una extracción; la idea 6 usa ese peor caso para una pesada. Álgebra quita lo
mismo de los dos platillos para despejar x; la idea 3 cambia objetos por otros sin letras. Exponentes y radicales dobla
una hoja; aquí se corta con guillotina.

**Lo que da por sabido:** dividir, potencias de 2 y de 3 (van en Datos), el peor caso (Certezas, en `requiere`).

**De la investigación de ChatGPT** se tomaron: el aro cerrado como predicción de la idea 1 (con otro objeto), las
pesas en los dos platillos, la estrategia de tercios con el peor camino y la advertencia de no usar monedas reales
(aquí van canicas). Se descartaron: los cortes de un sólido con planos (fórmula combinatoria que San Marcos no pide), la
pesada informativa con «más pesada o más liviana» sin saber cuál (necesita árboles que la unidad no enseña) y la tara
(la balanza de dos platillos no la necesita).

---

## 2. Objeto de la primera pantalla

Pieza nueva `rm-pesadas`, dibujos de la sesión (prueba: `data-prueba`; Gerson decide después cuáles reemplaza).

| Idea | Objeto | Escena |
| --- | --- | --- |
| 1 | la soga de la ferretería, con sus puntas, sus cortes y sus trozos; el aro de alambre cerrado | `soga` |
| 2 | la guillotina de la imprenta del barrio sobre una cartulina de tarjetas | `cartulina` |
| 3 | la balanza de dos platillos del puesto de frutas, con piñas, papayas y mangos | `balanza` |
| 4 | la balanza de la bodega con un saco y tres pesas | `balanza` |
| 5 | la balanza con el arroz repartido en los dos platillos y las pesas | `balanza` |
| 6 | la balanza con canicas en los platillos y las que quedan afuera | `balanza` |

---

## 3. Misión de «Juega» (meta que el motor comprueba)

| Idea | Contexto + misión | Controles | `logrado` | Lectura (relación) |
| --- | --- | --- | --- | --- |
| 1 | Soga de 12 m en la ferretería. **Córtala en trozos de 2 m.** | cortes (1 a 7) | 5 cortes | «c = 5 cortes: n = 6 trozos de 2 m» |
| 2 | Tira de 8 tarjetas. **Sepáralas con el menor número de cortes.** | cortes (0 a 7), apilar (no/sí) | 3 cortes apilando | «3 cortes apilando: 1 → 2 → 4 → 8» |
| 3 | 2 piñas en un platillo. **Pon papayas hasta que la balanza quede en equilibrio.** | papayas (1 a 6) | 3 | «2 piñas pesan como 3 papayas» |
| 4 | Saco de 7 kg, pesas de 1, 3 y 9 kg. **Equilibra el saco.** | lugar de cada pesa | 9 y 1 al frente, 3 junto | «7 + 3 = 9 + 1» |
| 5 | 24 kg de arroz repartidos en los dos platillos, pesas de 2 y 6 kg. **Deja un montón de 9 kg en una pesada.** | lugar de cada pesa | un montón de 9 | «9 + 6 = 15: montones de 9 y 15 kg» |
| 6 | 9 canicas, una pesa más. **Reparte para que, pase lo que pase, queden 3 sospechosas o menos.** | canicas en cada platillo (1 a 4) | 3 y 3 | «Si baja un lado quedan 3; si no, 3» |

Cuentas rehechas aparte (`SCRATCH/e12/rm/`, sin el código de la unidad). Ninguna misión está cumplida al abrir.

---

## 4. La predicción de cada idea

Ninguna pregunta por lo que el juego mostró. Los `datos` traen valores, nunca la regla.

1. «Un aro de alambre de 60 cm, cerrado, se corta en trozos de 12 cm. ¿Cuántos cortes hacen falta?» → **5** · 4 (RMP1:
   resta uno, como en la soga abierta) · 6 (RMP1: uno más que los trozos). El juego solo mostró la soga abierta.
2. «Una cartulina de 3 × 4 tarjetas se corta con guillotina, apilando las piezas entre corte y corte. ¿Cuántos cortes
   hacen falta, como mínimo, para separar las 12?» → **4** · 5 (RMP35: las 2 + 3 líneas sin apilar) · 3 (RMP36: 2 a la
   3 = 8 no alcanza) · 11 (RMP35: pieza por pieza). El juego solo tenía una tira.
3. «2 piñas equilibran 3 papayas y 1 papaya equilibra 2 mangos. ¿Cuántos mangos equilibran 4 piñas?» → **12** · 6
   (RMP38: se queda en las papayas) · 8 (RMP38: usa la razón de la segunda balanza con las piñas).
4. «Con pesas de 1, 3, 9 y 27 kg, una de cada una y en los dos platillos, ¿hasta qué peso entero se mide cualquier
   saco?» → **40 kg** · 27 kg (RMP233: solo la pesa mayor) · 81 kg (RMP234: la pesa que seguiría).
5. «Una bodeguera tiene 40 kg de azúcar, una balanza y una sola pesa de 5 kg. Le piden 35 kg. ¿Cuántas pesadas
   necesita, como mínimo?» → **1** · 7 (RMP235: pesa de 5 en 5) · 3 (RMP236: arma 35 con lo ya pesado, 5 + 10 + 20,
   sin ver que lo que queda en el saco ya es lo pedido).
6. «Entre 10 canicas iguales, una pesa más. ¿Cuántas pesadas aseguran encontrarla?» → **3** · 2 (RMP237: como con 9) ·
   4 (RMP238: parte en mitades).

---

## 5. Tabla de letras y símbolos

| Símbolo | Un solo significado en la unidad | Dónde se dice |
| --- | --- | --- |
| L | el largo de la soga o del aro | Lee de la idea 1 |
| d | el largo de cada trozo | Lee de la idea 1 |
| n | cuántos trozos salen | Lee de la idea 1 |
| c | cuántos cortes se hacen | Lee de la idea 1 |
| T | cuántas tarjetas (piezas) hay que separar | Lee de la idea 2 |
| M | el montón que se reparte en una pesada | Lee de la idea 5 |
| p | lo que pesan las pesas de un lado | Lee de la idea 5 |
| a | la parte del montón que se busca | Lee de la idea 5 |
| N | cuántas canicas hay | Lee de la idea 6 |
| k | cuántas pesadas se hacen | Lee de la idea 6 |

Las ideas 3 y 4 no usan letras: piñas, papayas, mangos, sacos y pesas se nombran con palabras.

---

## 6. Colores (molde §5b, un color fijo por magnitud)

| Token | Magnitud | Por qué |
| --- | --- | --- |
| `f` violeta | lo que se pide y su resultado: c, a, k, los mangos o kilos pedidos | lo pedido |
| `o` naranja | el primer dato: L, T, M, N; las piñas; el saco | el dato del que sale todo |
| `i` turquesa | el segundo dato o el factor: d, p, las pesas; las papayas | el factor |
| tinta | n, los mangos, los números de todos los días | — |

Sin verde ni carmín (el verde no va junto al naranja; no hay ángulos). En las figuras, lo pedido va con «?» en tinta
hasta resolver; el violeta solo aparece al resolver (prueba de la pieza).

---

## 7. Práctica: qué existe y qué falta por idea

**Qué existe:** `cortes-pesadas` (escena), `rm-cortes` y `rm-balanzas` (generadores sin `datos`, sin separar por idea,
con verde junto al naranja en sus figuras). Todas son solo de esta unidad.

**Qué se hace:** generador nuevo `rm-cortes-ideas`, de esta unidad sola, con `TIPOS_POR_IDEA` (seis ideas, tres tipos
cada una), `datos` por línea, distractores con el valor de su error, `casos.json` verificados aparte y papel con
`herramientas/papel-generador.js`. Las tres viejas pasan a «Más mesas del tema» (`rehacer`), sin tocar sus tipos.

| Idea | Tipos | Errores |
| --- | --- | --- |
| 1 | `soga` (cortes y tiempo), `aro`, `postes` (postes en una calle con sus dos puntas) | RMP1 |
| 2 | `tira`, `cuadricula`, `con-c-cortes` (cuántas piezas como máximo) | RMP35, RMP36, RMP117 |
| 3 | `cadena`, `quitar-comun`, `combinacion` | RMP38 |
| 4 | `hasta`, `cuantas-pesas` (1, 3, 9, 27, 81), `potencias-de-10` | RMP39, RMP233, RMP234 |
| 5 | `mitades`, `complemento`, `con-pesas` | RMP235, RMP236, RMP239 |
| 6 | `pesadas`, `maximo`, `primer-reparto` | RMP237, RMP238, RMP240 |

---

## 8. Datos del mundo y «En el mundo»

Los ejercicios usan medidas y precios creíbles (soga de 30 m en rollo, saco de 50 kg de arroz, bolsa de azúcar,
cartulinas de imprenta). «En el mundo» (`docs/teoria.md` §4k), un hecho por idea, ninguno en `hechos-usados.txt` ni en
`contenido/`:

1. **La Línea 1 del Metro de Lima** tiene 26 estaciones en una línea abierta (Villa El Salvador a Bayóvar): 25 tramos
   entre estaciones vecinas (El Peruano). Pregunta: la línea Yamanote de Tokio es un circuito cerrado de 30 estaciones
   (JR East, desde 2020) → 30 tramos.
2. **Los libros «en cuarto» y «en octavo»**: el pliego se dobla dos o tres veces antes de cortarlo, y cada doblez
   duplica las hojas (4 y 8 hojas; 8 y 16 páginas). Pregunta: un pliego doblado 4 veces da 16 hojas.
3. **La pesada por sustitución de Borda** (fines del siglo XVIII), que hoy usan los laboratorios de masa: se equilibra
   el objeto con una carga fija y se cambia por pesas hasta volver al equilibrio; así no importa si los brazos de la
   balanza son desiguales. Pregunta: con una balanza de brazos desiguales, el saco pesa lo que las pesas que lo reemplazan.
4. **La computadora Setun** (Universidad Estatal de Moscú, 1958) contaba con cifras que valen 1, 0 o −1: sumar, no usar o
   restar, como las pesas en los dos platillos. Pregunta: con cifras que valen 1, 3, 9, 27 y 81 se llega a 121.
5. **Las pesas del valle del Indo** (hace unos 4500 años) seguían la serie 1, 2, 4, 8, 16, 32, 64 (Harappa.com,
   Kenoyer): cada una pesa el doble de la anterior, y una balanza sin pesas basta para partir un montón en mitades.
   Pregunta: desde un montón de 64 unidades, tres pesadas dan uno de 8.
6. **Las pruebas en grupo** (Dorfman, 1943): se mezclan muestras y se prueba la mezcla; cada prueba dice «sí» o «no».
   Pregunta: con dos resultados por prueba, cinco pruebas encuentran la muestra distinta entre 32.

---

## 9. Riesgos de orden (`requiere`)

- Certezas (peor caso) sigue en `requiere`: la idea 6 lo usa.
- «Tramo» lo define Trazos y perímetros: aquí se dice «trozo». «Cota» y «peor caso» ya están en el glosario del curso.
- Las potencias de 2 y de 3 van en Datos de cada ejercicio (2³ = 8, 3³ = 27): no se piden de memoria.

---

## 10. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas por tipo de examen**, con dos nuevas: `apilar` (14 preguntas) y `sacar-una-cantidad` (16). Descartado:
   conservar las cuatro de antes (dejaban fuera los dos tipos más preguntados) y partir la unidad en dos (las seis caben
   en el tope).
2. **Ids:** `cortes`, `sustituir`, `pesas-en-dos-platillos` y `minimo-de-pesadas` conservan el id con otra Predice;
   entran `apilar` y `sacar-una-cantidad`. Avance: la unidad entra en `REHECHAS_E6` con la marca `prediccionCP` (las
   cuatro se vuelven a preguntar) y `estudiadaCP` (quien terminó las cuatro de antes conserva «Ya la estudié»).
3. **Canicas en vez de monedas** en la idea 6: la investigación advierte que no se afirme que monedas que circulan pesan
   distinto. Descartado: «moneda falsa» (sale del glosario).
4. **Sin laboratorio propio.** Las tres mesas viejas usaban el verde junto al naranja; cada idea aporta su juego.
   Descartado: rehacerlas ahora (se puede después, si Gerson quiere retos).
5. **Frutas del mercado en la idea 3** (piña, papaya, mango), con la idealización dicha en «Lee» («todas las piñas pesan
   lo mismo»). Descartado: círculos y triángulos solos (no son un objeto) y la balanza del álgebra con x.
6. **Práctica nueva `rm-cortes-ideas`** y las tres viejas a «Más mesas del tema» (`rehacer`).
7. **Códigos RMP233 a RMP240** nuevos, todos hipótesis; RMP1, RMP35, RMP36, RMP38, RMP39 y RMP117 con el sentido de su
   ficha.
8. **«Juntar montones no es una pesada»** y «lo ya pesado sirve de pesa» (idea 5): son la convención de las preguntas de
   San Marcos; van en Datos de cada ejercicio.
9. **Prueba del curso:** dos ítems a la reserva (las formas ya tienen 10 pares): rm-34 (cortes apilando una cartulina) y
   rm-35 (sacar una cantidad con una pesa), verificados en `catalogo/pruebas/verificar.js`.

---

## 11. Fases 2 a 5 (3 dic): lo que cambió al escribir

Decisiones tomadas al escribir (Gerson revisa después), además de las de §10:

1. **Pieza nueva `rm-pesadas`** (soga, aro y postes; cartulina con guillotina; balanza de platillos arriba con frutas,
   pesas, sacos, montones y canicas), con su prueba (`nucleo/kit/piezas/rm-pesadas.test.js`): encuadre con 4 de margen,
   rótulos que no se pisan, alto fijo por corte, `data-prueba`, violeta solo en lo seguro y nada violeta antes de
   responder. La balanza tiene un estado «duda» (platillos parejos y un «?» en el fiel) para no dibujar un equilibrio
   que no se sabe (lección 8). Los postes de un ejercicio se dibujan solo los dos primeros (`parcial`): el dibujo no dice
   cuántos son.
2. **Predice de la idea 5 con cuatro opciones**: se sumó «2 pesadas» (RMP239, pesar también lo que queda), que es lo que
   da la búsqueda que no cuenta el saco sin pesar.
3. **Códigos RMP233 a RMP249** (en `docs/investigacion/codigos-rm-procesos.md`), todos hipótesis; la propuesta nombraba
   hasta RMP240.
4. **Glosario:** 17 términos, de 2 a 4 por idea (corte, trozo, aro · apilar, guillotina, potencia · balanza,
   equilibrio, sustitución, pesas · al frente, junto al saco · pesada, montón, lo que queda · sospechosa, tercio). Sale
   «platillo» como término aparte (lo dice la definición de balanza) para no pasar de 4 en la idea 3; salen «travesaño»,
   «candidata» y «moneda falsa».
5. **Historia:** Bachet (1612) y su problema de las pesas, sin el rango ni las pesas de la respuesta (delataban la Predice
   de la idea 4). Fuente: MacTutor.
6. **Prueba del curso:** rm-34 (planchas de 5 × 9 y 3 × 9 etiquetas) y rm-35 (45 kg con pesa de 5 → 15 kg; 40 kg con
   pesa de 6 → 14 kg), en la reserva, verificados con una búsqueda propia en `catalogo/pruebas/verificar.js`.
7. **Pruebas propias** (`cortes-y-pesadas.test.js`): un resolvedor que lee el texto del alumno en 400 semillas de «Ahora
   tú» y 200 de «Así se resuelve» (120 y 60 en la idea 5, que busca pesadas), las predicciones y las misiones resueltas
   aparte, los colores por letra, el texto sin «_», «^» ni NaN, y el validador con `calidad: 2` simulada (200 semillas).
   Los 90 ejemplos y los 18 casos de `rm-cortes-ideas` se rehicieron en Python (scratchpad `e12/rm/ejemplos.py` y
   `casos.py`).

## 12. Cierre: auditoría y lector en frío (3 dic)

Informes: `rutinas/auditoria/razonamiento-matematico.cortes-y-pesadas.md` y `rutinas/frio/razonamiento-matematico.cortes-y-pesadas.md`.
Decisiones tomadas en el cierre (Gerson revisa después):

1. **Datos sin la regla de la idea.** Cortes da qué es un tramo, no «c = n − 1»; «cuántas piezas con c cortes» da qué
   hace apilar, no «2 a la c»; las canicas van sin tabla de potencias de 3; «Sacar» ya no dice qué queda.
2. **La convención de San Marcos completa en Datos** (idea 5): juntar no es pesada, lo ya pesado sirve de pesa y las
   pesas van en cualquier platillo. Con ella cada pregunta tiene una sola respuesta.
3. **Una sola regla de apilar:** filas y columnas por separado; el total engaña (3 × 5 pide 5).
4. **Pieza:** cada objeto con color fijo (el violeta va solo en su número), el largo del trozo en una cota, «×n» para más
   de cuatro sacos, papaya abierta, mango con hoja y árboles (todo dibujo de prueba).
5. **«En el mundo»:** la serie del Indo se dice «según el estudio clásico» (Britannica); la Setun, «un equipo dirigido
   por Brusentsov»; Dorfman sin potencias de 2.
