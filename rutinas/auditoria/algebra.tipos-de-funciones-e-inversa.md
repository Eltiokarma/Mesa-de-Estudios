# Auditoría de contenido: «Tipos de funciones y función inversa» (algebra.tipos-de-funciones-e-inversa)

23 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 19, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10 y las reglas de
`docs/metodo/unidad/reglas-validador.md`. Propuesta: `docs/etapa19/propuesta-algebra-funciones-inversa.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/tipos-de-funciones-e-inversa.js` (sin commitear en la rama `a/etapa-19-parte-1`):
  5 ideas (paridad, monotona, inyectiva, inversa, modelacion) con sus 75 ejemplos, las 5 Predice, Mira, reglas, el «En
  el mundo» de la inversa, «Así se resuelve» y «Ahora tú» (16 tipos), el glosario y las cuatro mesas del laboratorio
  (`lamina-3d` intacta), con su prueba propia.
- La pieza nueva `nucleo/kit/piezas/alg-tipos.js` (puente, ruta, casilleros, termómetro, tanque) y su prueba.
- La práctica `plantillas/tipos-funciones-practica/` (15 tipos, `casos.json`, `papel.json`).
- La salida de `exponenciales-logaritmos` y `funciones-dominio-rango` de la unidad (fichas y `nucleo/repaso-tipos.js`),
  `grafica-perillas` con `"rehacer"`, y el bloque `prediccionTFI`/`estudiadaTFI` de `nucleo/avance.js`.
- La app a 390 px con servidor propio en el puerto 4332 (`--entera --lector`, 112 capturas, sin pantallas de error ni md5
  repetidos).

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/367334410867/scratchpad/etapa19/cierre-funciones/aud/`:
`dump.js` vuelca cada ejercicio como lo ve el alumno; `cuentas.js` rehace la respuesta desde los números del caso con
fórmulas propias, sin funciones de la unidad).
- Los 75 ejemplos a mano, con cada distractor de nivel 3 rehecho desde su error (p. ej. EJ 11 de monotona: 13 y 8 son
  los bordes, 20 = f(0), −4 = 16 − 20; EJ 11 de inversa: x(y − 2) = 3y + 1; EJ 13 de modelacion: 15, 30, 6 y 7,5).
- Las 5 Predice con sus distractores (8 = (10 + 6)/2; 22 = 1100/50; 0 y 10 en la parábola; etc.).
- «Ahora tú» y «Así se resuelve»: 200 semillas por idea de cada uno (2000 casos, 16 tipos): paridad por evaluación en
  tres puntos y dominio, valores de par/impar, parámetros, extremos en una malla de 4000 puntos, intervalos de
  monotonía, rangos con corchetes, codominios, menor a, inversas por valor, por rama y por fórmula (componiendo en tres
  puntos), dominios de la inversa, tanques, corrales y tarifas. 0 diferencias. Además leí a mano unas 90 de ellas con
  sus porqués.
- La práctica: 15 tipos leídos (una semilla cada uno) contra su texto, y su prueba propia en 400 semillas por idea.
- Validador con `calidad: 2` simulada, 200 semillas: 0 hallazgos.

## Hallazgos

### Alta
Ninguno. Un alumno puede resolver todo y nada de lo que se enseña es falso.

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 13 (datos sin el paso hecho) | `DM.corral` en ejemplos 5, 9, 11, 12 de modelacion, «Ahora tú» de corral y `D.corral` de la práctica (y su papel) | «Si el perímetro es P y un lado mide x, el otro mide P/2 − x» es el atajo, y el ejemplo 12 daba además «A = x(20 − x)», el modelo hecho. | «Perímetro de un rectángulo: P = 2·(lado + otro lado)» y «Área de un rectángulo: lado · otro lado»; el resuelto dice cómo sale el otro lado. |
| M2 | 13 (sin consejos ni atajos) | Ejemplos 2 y 3 de monotona; ejemplo 2 de inyectiva | «Si una función crece en un intervalo, el mínimo está en el borde izquierdo y el máximo, en el derecho» (y su par para el máximo); «Se iguala la fórmula a 11 y se despeja x». | La definición de creciente y la regla general de los extremos; «Para cada entrada x, la salida es f(x)». |
| M3 | Credibilidad del porqué | «Ahora tú» de inyectiva, tipo «f: A → B, ¿qué tipo es?» | La opción que falla en las dos propiedades (p. ej. «Solo sobreyectiva» cuando la correcta es «Solo inyectiva») tenía el mismo porqué que la que falla en una: corregía la inyectividad y dejaba en pie la idea falsa de que es sobreyectiva. | El porqué suma la segunda: «Además, ninguna entrada da y = 2: no es sobreyectiva». |
| M4 | 7 (la comprobación dice algo) | «Así se resuelve» de paridad con 4x⁵ − 4x³, 3x⁴ − 3x², etc. | «Comprobación con x = 1: f(−1) = 0 y f(1) = 0, opuestas»: 0 y 0 son iguales y opuestos a la vez, no comprueba nada. | Si f(1) = 0, la comprobación usa x = 2. |
| M5 | Regla de Karma (dato sin fuente) | «En el mundo» de la inversa (cifrado César) | La fuente citaba Suetonio, libro y capítulo, de memoria y sin red. | Se conserva el relato (saber escolar indiscutible, sin fechas ni cifras: el «tres» es la clave del cifrado); la fuente dice qué es y «falta cotejar la cita». |

### Baja

| # | Dónde | Evidencia | Qué se hizo |
| --- | --- | --- | --- |
| B1 | «Así se resuelve» de monotonía e inversa por rama; «Ahora tú» y práctica de inyectiva | Texto crudo con k = 0 o h = 0: «−(x + 3)² + 0», «x² + 0», «(x + 0)² = 4», «(x − 1)² = 9 ; (x − 1)² = 9» (línea repetida), «f(4) = 9 + 0 = 9», «(y + 0)/2». | Sin el término nulo ni la línea repetida. |
| B2 | Inyectiva (recta) e inversa por valor | «x = (y + 4)/−3», «(−4 − 2)/−2». | El divisor negativo va entre paréntesis: «/(−3)». |
| B3 | Inversa por fórmula (teoría y práctica) | «Bien poner 1 junto a x en el numerador» cuando el coeficiente es 1. | «Bien escribir el numerador x − 6». |
| B4 | «Ahora tú» de tanque | «[0; 13/2]» en una unidad que escribe decimales (1,5 soles). | Un cociente con pocos decimales sale como decimal (6,5). |
| B5 | Ejemplo 15 de paridad | «−2 cambia el signo al despejar» (−2 sale de igualar a + 5 con 3). | «−2 iguala a + 5 con 3». |
| B6 | Ejemplos 12 y 13 de paridad; 12 de inversa | «Una función impar con dominio ℝ no tiene potencias pares de x ni número suelto» y «Si f crece, f y f⁻¹ se cortan sobre y = x» rozan el atajo. | Se dejan: son propiedades que se demuestran en Mira y la regla, y el ejercicio de nivel 3 pide aplicarlas; decidido por la sesión, Gerson revisa después. |

**Salida de `exponenciales-logaritmos` y `funciones-dominio-rango`.** Nada queda huérfano: las cuatro variantes que salen
de `nucleo/repaso-tipos.js` (`inyectiva-restringir`, `clasificar-verbal`, `costo-recipiente`, `monotonia-vf`) no están
en ninguna otra fila ni las usa otra unidad; siguen en la práctica mixta de `funciones-dominio-rango` (como dice la
cabecera de la tabla, una variante sin fila no entra al repaso). `exponenciales-logaritmos` solo pierde la unidad en su
ficha. Pendiente que no es de esta unidad: `funciones-dominio-rango` sigue sorteando esas cuatro variantes (inyectiva,
monotonía) para `algebra.funciones`, que va antes en el árbol; se ve al rehacer Funciones. `nucleo/repaso-tipos.test.js`
y `nucleo/avance.test.js` en verde.

## Lo que está bien y hay que copiar al molde
- Un objeto por idea en Lee (puente, ruta, casilleros, termómetro, tanque), y cada Predice pide algo que el juego no
  mostró (dominio no simétrico, mínimo adentro, codominio ajustado, valor de la inversa, tope por la capacidad).
- Distractores de los generadores con su valor rehecho desde el error y porqués que empiezan por lo que el alumno hizo
  bien; la prueba propia rehace «Ahora tú» y «Así se resuelve» por otro camino en 400 semillas.
- La restricción de rama para invertir x² dentro de la idea de la inversa, sin una idea extra.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `termino-nulo` | Ningún «+ 0», «− 0», «(x + 0)», «0 + 5» ni «/−3» en lo que ve el alumno (hoy `texto-crudo` mira «+ −» y «1x», no el cero ni el divisor negativo). | Sí: regex sobre los mismos textos de `texto-crudo`. |
| `ecuacion-repetida` | Dos líneas iguales seguidas en una misma `ecuacion`. | Sí. |
| `comprobacion-vacia` | Una comprobación de paridad (o de igualdad/opuesto) no usa un punto donde los dos valores son 0. | En parte: buscar «= 0 y … = 0» en pasos `sentido`. |
| `escala-espejo` | Una figura con y = x (o que dice «reflejo») tiene la misma escala en los dos ejes. | Sí: en la pieza `ejes`, (x.max − x.min)/(y.max − y.min) ≈ 254/170 cuando hay una curva de (a; a) a (b; b). |
| `dato-distractor` | Ninguna línea de Datos de Predice termina en «= <texto de un distractor>». | Sí (con excepción anotada si el dato es el planteamiento). |
| `rotulo-eje-cabe` | Los números del eje vertical caben a la izquierda del plano (4 cifras con separador no caben en `ejes`). | Sí: ancho del rótulo contra PX0. |

## Correcciones (23 dic)

Cada una con su prueba («auditoría: …», «lector: …», «regla de Karma: …»), que falla con la versión anterior
(comprobado copiando los archivos de antes en su lugar y restaurándolos).

- **M1, M2** (teoría, práctica y `papel.json` regenerado con `herramientas/papel-generador.js`): Datos con la fórmula
  general. Prueba: «auditoría: los Datos dan la fórmula general, no el paso hecho (punto 13)» (teoría) y «auditoría:
  Datos sin atajo y textos sin «+ 0» ni «poner 1 junto a x»» (práctica). `casos.json` no cambia.
- **M3**: prueba «auditoría: en la idea 3, la opción que falla en las dos propiedades se corrige en las dos».
- **M4**: prueba «auditoría: la comprobación de paridad no usa un x donde f vale 0».
- **M5**: relato sin cambios, fuente honesta; decidido por la sesión con la regla de Karma, Gerson revisa después.
  Prueba: «regla de Karma: «En el mundo» sin cifras ni fechas, y la fuente dice que falta cotejar».
- **B1–B5**: prueba «auditoría: sin «+ 0», «(x + 0)», «/−», «poner 1 junto a x» ni líneas repetidas…». B6 se deja.
- Ronda 1 del lector (escalas de la inversa y de la mesa `espejo`, color de b, Datos de dos Predice, rótulos de
  modelación, rama punteada, colores de los bordes, puente y ruta, tarjetas 03, 04, 06 y 12):
  `rutinas/frio/algebra.tipos-de-funciones-e-inversa.md`.
- Pruebas en verde: la de la unidad (22), la pieza (5), la práctica (29), `nucleo/avance.test.js`,
  `nucleo/repaso-tipos.test.js` y `contenido/teoria/teoria.test.js`; validador con `calidad: 2` simulada en 0;
  `papel-generador.js --revisar` al día; `npm run catalogo` corrido. `calidad: 2` no se marca.

Pendiente para Gerson: el cotejo de la cita de Suetonio; si las tarjetas de ejemplos llevan dibujo (se dejaron sin él:
casi todas delatarían la respuesta); los dibujos de prueba de `alg-tipos` (M4 del plan de calidad); B6.
