# Auditoría de contenido: «Cortes, pesadas y balanzas» (razonamiento-matematico.cortes-y-pesadas)

3 dic 2026. Auditor con criterio delegado (`docs/metodo/unidad/cierre-delegado.md`), sobre el árbol de trabajo (la
unidad todavía no está en `main`). Revisé las seis ideas una por una contra el contrato, `docs/molde-unidad.md` y las 21
lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`. Objeto: `contenido/teoria/razonamiento-matematico/cortes-y-pesadas.js`,
la pieza `nucleo/kit/piezas/rm-pesadas.js` y la práctica `plantillas/rm-cortes-ideas/`.

## Pruebas y herramientas

- `teoria.test.js`: en verde (164 pruebas). Los seis temas de `catalogo/cursos/razonamiento-matematico.json` para esta
  unidad («Cortes de una soga y de un aro», «Cortes con piezas apiladas», «Equilibrio de objetos», «Balanzas y pesas»,
  «Pesadas para sacar una cantidad», «Número mínimo de pesadas») son exactamente los `temas` de las seis ideas: ningún
  tema queda sin idea. La falla que vio otro agente está resuelta.
- Validador con `calidad: 2` simulada, 200 semillas: sin hallazgos (prueba propia de la unidad).
- `node herramientas/ecuaciones-ancho.js` (390 px, momentos lee, juega, predice, mira, regla, resuelve, ejemplos y
  ahora-tu): 79 pantallas, 397 renglones, ninguno se corta ni se parte en mal sitio. Vuelto a correr después de corregir.
- Capturas: antes, `scratchpad/e12/rm-cierre/lector/` (139); después, `scratchpad/e12/rm-cierre/despues/` (138). Sin
  pantallas de error ni md5 repetidos.

## Hechos de «En el mundo» (fuente primaria o la mejor que se pudo leer)

| Idea | Hecho | Verificación | Quedó |
| --- | --- | --- | --- |
| cortes | Línea 1: 26 estaciones de Villa El Salvador a Bayóvar; Yamanote: circuito de 30 | El Peruano y el MTC (gob.pe/atu): 26 estaciones, 34,6 km, de Villa El Salvador a San Juan de Lurigancho. Japan Times (14 mar 2020): Takanawa Gateway, 30.ª estación de la Yamanote, abrió el 14 mar 2020. | Bien |
| apilar | Libro en folio, en cuarto, en octavo | Universidad de Adelaida, «Folding the leaves»: octavo = pliego doblado tres veces, 8 hojas, 16 páginas; cuarto, dos veces, 4 hojas. | Bien; se separaron hojas y páginas |
| sustituir | Pesada por sustitución de Borda | Britannica («substitution weighing») y Jones y Schoonover, *Handbook of Mass Measurement*: Borda la propuso en lugar de la transposición para no depender de los brazos; es el método de los laboratorios de calibración. Borda vivió de 1733 a 1799 («fines del siglo XVIII»). | Bien |
| pesas-en-dos-platillos | Computadora Setun (1958), cifras −1, 0, 1 | Brusentsov y Ramil Alvarez (IFIP AICT 357, 2011) y la ficha de la Setun: Universidad Estatal de Moscú, 1958, ternario balanceado. La construyó un equipo de Sobolev y Brusentsov. Sin jerga («trit», «ternario balanceado» no aparecen). | Corregido: «un equipo dirigido por Nikolái Brusentsov» |
| sacar-una-cantidad | Pesas del Indo 1, 2, 4, 8, 16, 32, 64 | Britannica («Indus civilization: Craft, technology, and artifacts»): el primer estudio halló esa serie en las menores; un estudio posterior, con pesas de Lothal, propone otro orden. harappa.com no se pudo abrir desde la sesión. | Corregido: «según el estudio clásico de esas pesas»; fuente: Britannica |
| minimo-de-pesadas | Dorfman (1943): mezclar muestras | R. Dorfman, «The Detection of Defective Members of Large Populations», *Ann. Math. Statist.* 14 (1943) 436–440. El texto habla de «muestras de sangre» y de «positivo o negativo» sin nombrar enfermedades ni la guerra. | Bien; sin potencias de 2 escritas |

## Cuentas rehechas aparte

- **Pesadas (idea 5):** programa propio en Python (`scratchpad/e12/rm-cierre/cuentas/pesadas.py`), que modela la pesada
  con objetos físicos (cada pesa y cada montón conocido va a la izquierda, a la derecha o afuera; se vierte de un montón
  hasta equilibrar, repartiéndolo entero o hacia un solo lado), en medios kilos. Los 15 ejemplos, la Predice (40, 5 → 35:
  1), el juego (24, 2 y 6 → 9: 1) y 45 semillas de «Ahora tú»: **sin diferencias**. La unidad trabaja en octavos y la
  prueba propia en cuartos: con la unidad más fina, el mínimo no baja.
- **Una sola respuesta:** los resolvedores de `cortes-y-pesadas.test.js` (escritos aparte del contenido) exigen que la
  correcta sea una sola y que los distractores den otro valor en 400 semillas de «Ahora tú» (120 en sacar), y en frutas y
  en «pesas al frente» exigen una sola solución del sistema. Pasan. La convención de San Marcos estaba dicha a medias en
  Datos (faltaba que las pesas van en cualquier platillo, y el motor las usa así): **corregido**, y una prueba lo exige en
  toda pregunta de cuántas pesadas.
- **Apilar en cuadrícula:** el mínimo ⌈log₂ f⌉ + ⌈log₂ m⌉ se demuestra aparte: el número ⌈log₂ filas⌉ + ⌈log₂ columnas⌉
  de la pieza más grande baja a lo más en 1 con cada corte, aunque se reacomoden y giren las piezas. Así 3 × 5 pide 5, no
  4 (lo que daría el total). La regla decía las dos cosas: ver G1.
- Ejemplos de las ideas 1 a 4 y 6: los comprueba la unidad al cargar y los rehízo el constructor en Python
  (`scratchpad/e12/rm/ejemplos.py`); los revisé a mano en la lectura (las 18 tarjetas del lector, además, dan bien).

## Hallazgos

### Graves (un alumno aprende algo falso o no puede leerlo)

| # | Contrato / lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| G1 | Punto 9 y lección 7 | apilar, regla | El texto decía «filas y columnas aparte, y se suma», y la ecuación usaba el total: 2³ < 12 ≤ 2⁴. Con 3 × 5, el total da 4 y lo correcto es 5. | Una sola regla, con la ecuación del dibujo (c = 2 + 2 = 4) y el aviso «3 × 5 pide 5, aunque 16 alcance a 15». |
| G2 | Lección 8 | sustituir, ejemplos 10 y 14 | Enunciado: 8 y 9 sacos o bolsas; el dibujo traía 4. | La pieza dibuja más de cuatro como uno con «×n». |

### Medias (el alumno se traba o duda)

| # | Contrato / lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | Punto 13 y lección 14 | pesas, tipo «hasta» solo al frente | Datos con «junto al saco (resta)» y Faro «junto al saco resta» en un problema que lo prohíbe. | Datos y paso «regla» según el caso; voz neutra. |
| M2 | Lección 12 | cortes, apilar (max), canicas, sacar (Predice) | Datos con c = n, 2 a la c, 3³ = 27, «queda el resto». | Fuera; entran definiciones (tramo, qué hace apilar). |
| M3 | Lección 11 | pieza: mango, saco, montón | El objeto cambiaba a violeta al resolver. | Color fijo; solo su número va en violeta. |
| M4 | Lección 8 y 10 | cortes, «Así se resuelve» y «Ahora tú» | Sin cortes, «15 cm» iba sobre la soga entera, pintada del color del trozo. | Cota sobre el trozo. |
| M5 | Punto 3 y lección 14 | sacar, Datos | La convención no decía que las pesas van en cualquier platillo, y el motor lo usa. | Dicho en Datos; prueba. |
| M6 | Lección 3 | sacar, tarjetas 12 y 15 | 18,5, 21,5 y 26,5 (pesas en platillos opuestos) sin explicar, en listas con comas. | Explicaciones sin decimales. |
| M7 | Lección 3 | minimo, «En el mundo» | 2⁵ = 32 sin haber enseñado potencias de 2 en esa idea. | Se dice «se multiplica por 2 en cada una». |
| M8 | Lección 19 | sacar, «En el mundo» | La serie 1, 2, … 64 del Indo dicha como hecho seguro; hay un estudio posterior que la discute. | «Según el estudio clásico»; fuente Britannica. |
| M9 | Punto 13 | apilar, pesas (queso), cortes (árboles) | «T: tarjetas» con chocolates, «saco» con queso, «1 kg = 1000 g» sobrante, n sin definir. | Datos que calzan con el enunciado; prueba. |
| M10 | Lección 3 | pesas, tarjeta 10 | «Cada peso menor se arma restando» sin un solo ejemplo. | 2 = 3 − 1 y 5 = 9 − 3 − 1. |
| M11 | Lección 18 | cortes, Mira | Faro: «Primero, qué hace el primer corte»; el paso 1 divide. | «Primero se cuentan los trozos». |

### Menores

| # | Contrato / lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| B1 | Lección 1 | Lee y Mira de cortes, regla y Mira de apilar, Mira y «En el mundo» de pesas y de pesadas | Cuentas con «=» dentro de la prosa. | En palabras; la ecuación queda en su campo. |
| B2 | Lección 5 | «Vale si» de cortes, apilar, pesas y sacar | Notas después de las condiciones (c = n − 1, c = T − 1, «conviene la serie 1, 2, 4, 8», «lo pedido puede ser…»). | Solo condiciones. |
| B3 | Lección 9 | pieza | Papaya, mango y árboles poco reconocibles. | Redibujados de prueba (`data-prueba`), mango en la leyenda. |
| B4 | Lección 4 | apilar, «En el mundo» | «8 hojas, 16 páginas» en una sola cuenta. | Separado y explicado. |
| B5 | Lección 19 | pesas, «En el mundo» | «Brusentsov construyó»: fue un equipo. | Corregido. |
| B6 | — (app) | Lee y «Ahora tú» | La burbuja de Faro sale sin el zorro (en Predice sí sale). | Fuera de alcance: `app/teoria.js`. Para la sesión. |

## Lo que está bien y hay que copiar al molde

- Las pruebas propias con resolvedores que leen el texto del alumno y buscan la respuesta a fuerza bruta (frutas con
  pesos probados uno por uno, pesadas con búsqueda en profundidad): atrapan enunciados ambiguos.
- La balanza en estado «duda» (platillos parejos y «?» en el fiel) para no dibujar un equilibrio que no se sabe.
- Postes «parciales» (solo los dos primeros) para que el dibujo no cuente la respuesta.
- Cada misión con una sola solución, comprobada al cargar.

## Reglas que faltan en el validador

| Regla | Qué mira | ¿Automática? |
| --- | --- | --- |
| `prosa-cuenta` | Un texto de Lee, regla, Mira o «En el mundo» con «=» entre números va a revisión (lección 1). | Sí: patrón número = número en esos campos. |
| `datos-regla` | Ninguna línea de Datos de un ejercicio repite la ecuación de la regla de su idea con letras («c = n»). | En parte: comparar la ecuación de la regla, sin números, con cada línea de Datos. |
| `condicion-nota` | El «Vale si» tiene una sola oración, o todas son condiciones (sin «conviene», «si no…», fórmulas). | En parte (heurística por oraciones). |
| `objeto-color` | En una pieza, el papel «seguro» no cambia el color del cuerpo de un objeto, solo su rótulo. | Sí, en la prueba de cada pieza (aquí, `rm-pesadas.test.js`). |
| `figura-cuenta` | Si el enunciado dice «hay N sacos», la figura trae N (contando «×n»). | Sí en cada unidad; general, con una tabla de sustantivos. |

## Correcciones (3 dic)

Todo lo grave, lo medio y lo menor de alcance propio quedó corregido; el detalle por hallazgo del lector está en
`rutinas/frio/razonamiento-matematico.cortes-y-pesadas.md`. Cada corrección tiene su prueba, que falla con la versión
anterior (comprobado: las seis pruebas «ronda 1» de la unidad fallan con el archivo de antes; las tres nuevas de la
pieza miden justo lo que la pieza anterior hacía distinto: soga pintada entera, objeto violeta, cuatro sacos).

- `cortes-y-pesadas.js`: G1, G2 (con la pieza), M1, M2, M4 (datos `trozo`), M5 a M11, B1, B2, B4, B5; árboles en el
  ejemplo 8; mango en la leyenda.
- `rm-pesadas.js`: cota del trozo, color fijo de los objetos, «×n» de sacos, pesas y montones, papaya, mango y árboles.
- `rm-cortes-ideas/generador.js` y `papel.json` (regenerado): las mismas líneas de Datos (M2, M5, M9).
- Pruebas: 7 nuevas en `cortes-y-pesadas.test.js` y 3 en `rm-pesadas.test.js`.

Decidido por la sesión, Gerson revisa después:
- Fuera la tabla de potencias de 3 de todos los Datos de canicas (también donde no regalaba), por coherencia: 3 a la k
  hasta 243 se calcula sin tabla. La de potencias de 2 sigue en tiras y cuadrículas (es una tabla de la que se elige).
- Más de cuatro sacos, pesas o montones van como uno con «×n», como ya iban las frutas.
- Papaya abierta con pepas, mango con hoja y árboles de copa redonda: dibujos de prueba.

Queda para la sesión: la burbuja de Faro sin el zorro en Lee y «Ahora tú» (B6, `app/`).
