# Propuesta: aritmetica.probabilidades (etapa 20, 23 dic 2026)

La unidad se rehízo entera en `contenido/teoria/aritmetica/probabilidades.js` (v1.0.0). No lleva `calidad: 2`: la marca espera
la auditoría. La investigación de base está en `docs/investigacion/etapa21/aritmetica.probabilidades.md`.

## Las seis ideas

| id | Título | La idea, en una frase |
|---|---|---|
| `espacio` | Casos igual de probables | Se cuentan los casos que son igual de probables. Con dos dados son 36 pares, no 11 sumas. |
| `union` | O, y, no | «O» cuenta una sola vez lo común: P(A o B) = P(A) + P(B) − P(A y B). Además, P(no A) = 1 − P(A). |
| `condicional` | Saber algo achica el total | Lo que se sabe pasa a ser el nuevo total: P(A\|B) = n(A y B) ÷ n(B). |
| `reposicion` | Uno tras otro | Se multiplica a lo largo de la rama, y la segunda vez se cuenta con lo que quedó. |
| `bayes` | De dónde viene un fallado | Primero se cuentan todos los fallados y después se ve qué parte viene de cada origen. |
| `esperanza` | El promedio a la larga | Cada valor se multiplica por su probabilidad y se suman: eso se gana por jugada, a la larga. |

`reposicion` es nueva. Las otras cinco conservan su `id`. En la unidad vieja había cinco ideas: `espacio`, `union`,
`condicional`, `bayes` y `esperanza`.

## Letras y colores

| Qué | Color |
|---|---|
| casos a favor, evento A, valores de X | naranja (`o`) |
| total, condición, evento B, probabilidades de cada valor | turquesa (`i`) |
| lo que se pide: P, E[X] | violeta (`f`) |
| lo común (A y B), lo que ya salió, los fallados | carmín (`h`) |

El verde no se usa porque en la app significa «correcto». Las letras de la unidad son A, B, Ω, n, P, X, x, E, F, k, N y C.

## Convenios (se le dicen al alumno en el enunciado, en los datos o en la regla)

- Dos dados son distinguibles (uno blanco y uno negro): son 36 pares igual de probables, y (1; 2) y (2; 1) son casos distintos.
- «Al azar» y «sin mirar» quieren decir que cada objeto tiene la misma oportunidad.
- «O» es inclusivo: vale si pasa una cosa, la otra o las dos.
- «Sin devolver»: la segunda extracción se cuenta con lo que quedó. «Devolviendo»: la bolsa vuelve a quedar igual.
- Las probabilidades se dan como fracción reducida. Los porcentajes y los promedios se escriben exactos: con un decimal si
  tienen a lo más dos cifras decimales y, si no, como fracción (20/3, no 6,67).

## Misión y predicción

| Idea | Misión (no se cumple al abrir) | Predicción → respuesta (y sus errores) |
|---|---|---|
| espacio | encontrar una suma mayor que 7 que salga en 4 casillas | bolsa 1 con 3★ y 2☾ o bolsa 2 con 5★ y 4☾: ¿en cuál es más fácil sacar ★? → la bolsa 1 |
| union | que «ninguno» tenga probabilidad 1/2 | 40 alumnos, 18 ajedrez, 15 danza, 6 los dos: ajedrez o danza → 27/40 (33/40, 21/40, 3/20) |
| condicional | con la pista «va a danza», que ajedrez siga en 2/5 (solo con x = 4) | 30 alumnos, 12/10/5: va a danza, ¿ajedrez? → 5/12 |
| reposicion | 1/3 sin devolver | 4 naranjas y 2 blancas, dos sin devolver → 2/5 |
| bayes | la mitad de los fallados viene de B, aunque B hace menos (60/20/30) | A 75 % con 4 % de falla, B 25 % con 20 % → 62,5 % (25 %, 20 %, 50 %) |
| esperanza | que una jugada pague en promedio más de 4 soles con el premio más chico (24) | dado común → 3,5 (ids `posible`, `max`, `suma`) |

## Práctica

| Idea | «Ahora tú» y «Así se resuelve» (tres tipos) | Módulo `plantillas/probabilidades` (tres tipos) |
|---|---|---|
| espacio | dos dados · bolsa de fichas · frecuencia (tapita, chinche) | suma de dados · bolsa de canicas · tarjetas múltiplo de k |
| union | dos grupos («o») · ninguno · múltiplos de 2 o de 3 | dos grupos · ninguno · dado «o» |
| condicional | tabla de dos grupos · dados con suma sabida · talleres | tabla · suma sabida (blanco par) · teatro y música |
| reposicion | dos de un color sin devolver · uno de cada clase · dos dados independientes | sin devolver · devolviendo · moneda y dado |
| bayes | dos máquinas · dos proveedores · dos urnas | probabilidad total · origen del fallado · dos urnas |
| esperanza | tabla de valores · costo por jugar · precio justo | tabla de valores · costo · precio justo (ruleta) |

Hay 15 ejemplos por idea, 5 por nivel. Los de nivel 3 llevan cinco alternativas y al menos dos pasos, y ninguna letra pasa del
40 %. La posición de la correcta en «Ahora tú» queda cerca de un tercio por lugar (mayor, menor, medio) en cada idea, con un
máximo de 135 de 400. El módulo trae 18 casos (uno por tipo) y 8 problemas de lápiz y papel (`papel-generador`, revisado). La
práctica no repite ninguna Predice: el generador descarta esos números y la prueba lo comprueba en 3000 semillas.
`probabilidad-dados` y `probabilidad-conteo` siguen en la unidad, marcadas `rehacer` para ella.

## Códigos de error

Los `E-*` de la unidad (equiprobabilidad mal aplicada, condición olvidada, condicional invertida, exclusión o suma en lugar de
producto, olvido de la tasa base) corresponden a ideas erróneas que documenta la investigación
(`docs/investigacion/etapa21/aritmetica.probabilidades.md`). Los `H-*` son **hipótesis**: errores posibles que salen de la
cuenta, sin un estudio que mida cuántos postulantes los cometen. En la prueba del curso se usan `PRB-*`, todos `hipotesis`.

## «En el mundo»: fuentes abiertas y cotejadas con WebSearch (23 dic 2026)

| Idea | Dato | URL | Pregunta propia |
|---|---|---|---|
| espacio | nacen unos 105 varones por cada 100 mujeres (OMS vía Our World in Data) | https://ourworldindata.org/gender-ratio | 410 bebés → cuántos varones |
| union | 13,9 % aprendió a hablar en quechua (INEI, Censo 2017) | https://www.inei.gob.pe/media/MenuRecursivo/publicaciones_digitales/Est/Lib1539/libro.pdf | complemento |
| condicional | hijo sano de dos portadores: lleva el gen con 2/3 (MedlinePlus, «Autosomal recessive») | https://medlineplus.gov/ency/article/002052.htm | dos genes normales → 1/3 |
| reposicion | con 23 personas, la probabilidad de que dos cumplan el mismo día es ≈ 0,507 (Scientific American) | https://www.scientificamerican.com/article/bring-science-home-probability-birthday-paradox/ | dos personas → 1/365 |
| bayes | daltonismo: 1 de cada 12 varones y 1 de cada 200 mujeres (MedlinePlus Genetics) | https://medlineplus.gov/genetics/condition/color-vision-deficiency/ | 1200 y 1200 → 106 |
| esperanza | ruleta europea de 37 casillas: la casa se queda en promedio con 1 de 37 (KRA) | https://www.kra.go.ke/blog/european-roulette-rules-bets-odds-and-rtp-explained.html | 370 jugadas → 10 soles |

Las cuentas (106, 1/3, 1/365, −1/37) son propias, no citas.

## Comprobación

- Las seis predicciones, los 90 ejemplos, «Ahora tú» y «Así se resuelve» (400 semillas por idea) se rehacen desde el texto
  que ve el alumno, con cuentas aparte: pares de dados uno por uno, personas por región y fábricas de 10 000 piezas
  (`contenido/teoria/aritmetica/probabilidades.test.js`, 12 pruebas). Toda probabilidad queda entre 0 y 1.
- Cada siFuera dice el valor de su opción. La prueba falla si una mesa del laboratorio o el juego escriben la respuesta de
  una Predice.
- El dibujo de dos dados tiene 36 casillas. En la fábrica, los fallados del dibujo son enteros y coinciden con el enunciado
  (`nucleo/kit/piezas/arit-azar.test.js`, con prueba de escala).
- Módulo: 18 casos armados por un script aparte que lee el enunciado y cuenta (scratchpad `casos-prob.js`), 400 semillas
  por idea con un recuento propio desde el texto, `probarGenerador` y `probarFugas`.
- Validador simulado con `--c2 --temas` (60 y 200 semillas): sin problemas. Las ecuaciones a 390 px caben (48 pantallas).
  La simulación de las reglas del papel no da fallas.
- `nucleo/avance.js`: `REHECHAS_E6` pide de nuevo la predicción de `espacio`, `union`, `condicional` y `bayes`.
  `JUEGOS_CAMBIADOS` lleva `union` y `condicional`, con su caso de prueba en `nucleo/juegos-cambiados.test.js`.

## Laboratorio

Las cinco mesas se conservan con sus `id` y en su orden: `mesa-de-juego`, `tres-dados`, `dados-condicion`, `fabrica-libre` y
`ruleta`. No se tocaron. Quedan dos notas para la auditoría:
- la consigna de `fabrica-libre` dice «Como en la idea 4», pero Bayes ahora es la idea 5;
- la de `tres-dados` dice «cuenta los verdes», y el verde significa «correcto».

## Glosario

Hay 15 términos (de 2 a 4 por idea): espacio muestral, evento, probabilidad, equiprobable; eventos excluyentes, evento
contrario; probabilidad condicional, condición; eventos independientes, con reposición, diagrama de árbol; probabilidad
total, teorema de Bayes; variable aleatoria, esperanza. `glosarioSin` deja de marcar «total», «caso», «muestra», «reponer»,
«conjunto», «media aritmética», «pareja» y «conjunto potencia».

## Decisiones tomadas (Gerson revisa después)

1. Nueva idea `reposicion` («Uno tras otro»): antes, la regla del producto y la diferencia entre devolver y no devolver no
   tenían lección propia.
2. En la Predice de Bayes (62,5 %), la mesa `fabrica-libre` puede llegar a 62,5 % (60/10/25), pero solo en exploración libre:
   ni su estado inicial (56,25 %) ni sus retos llevan ahí, y el juego no alcanza ese valor. Se dejó así para no tocar la mesa.
3. Los juegos de `union` y `condicional` conservan el `id` y cambian los controles. Van en `JUEGOS_CAMBIADOS`: el estado
   viejo, con dados, se traduce al inicio del juego nuevo.
4. La misión de `condicional` se limita a la pista «va a danza», para que tenga una sola solución (x = 4).
5. Se cambiaron dos fuentes de «En el mundo»: en `condicional` (MedlinePlus, herencia recesiva) y en `reposicion` (Scientific
   American, cumpleaños). Las dos tienen el dato textual y abierto.
6. Módulo de práctica nuevo, `probabilidades`, primero en la unidad. Las dos plantillas viejas quedan por rehacer y no se
   borran. En la prueba del curso entran dos ítems en la reserva (`prb-01`, «al menos uno» con dos dados, y `prb-02`, Bayes
   con dos orígenes).

## Lo que falta

Nada de la unidad. Las capturas finales están en el scratchpad de la sesión (`e20/probabilidades/cap-m2`, `cap-e`).
