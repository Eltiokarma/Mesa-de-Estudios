# Auditoría de contenido: «Prisma y pirámide» (geometria.prisma-y-piramide)

23 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 19, parte 2, `docs/metodo/unidad/cierre-delegado.md`),
que no escribió la unidad. Árbol `/home/user/mesa-e19`, rama `a/etapa-19-parte-2` (commit del constructor f844e8923).
Contrato: `docs/plan-calidad.md` §3 y §5; vara: `docs/molde-unidad.md` §10 y `docs/metodo/unidad/reglas-validador.md`.
Propuesta: `docs/etapa19/propuesta-geometria.prisma-y-piramide.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/prisma-y-piramide.js`: 6 ideas (prisma, prisma-oblicuo, piramide,
  volumen-piramide, tronco-de-piramide, tronco-de-prisma) con sus 90 ejemplos, Lee, juego y misión, Predice, Mira, regla,
  «En el mundo», «Así se resuelve» y «Ahora tú», glosario y las cinco mesas del laboratorio; su prueba propia.
- La práctica nueva `plantillas/geo-prisma-piramide/` (12 tipos, `casos.json`, `papel.json` de 8) y la ficha del catálogo.
- Los bloques compartidos sin commit: `prediccionPPI`/`estudiadaPPI` en `nucleo/avance.js` y su prueba; `prp-01` y
  `prp-02` en `catalogo/pruebas/verificar.js` y en la reserva de `catalogo/pruebas/geometria.json`.
- La app a 390 px con servidor propio (puerto 4522): 138 capturas `--entera --lector` sin error ni md5 repetido (la
  herramienta, copiada al scratch con esperas de 120 s), y todas las figuras de la unidad en una hoja (`figuras.js`).

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/002345161557/scratchpad/e19/cierre-prisma/`, que leen solo el
texto que ve el alumno y rehacen la respuesta con fórmulas escritas aparte):
- Los 90 ejemplos, a mano, y cada distractor de los 30 de nivel 3 (`expl.js`): tres explicaciones no daban su valor
  (M1).
- Las 6 predicciones con sus distractores (12 m³; no cambia, 108 cm³; 80 m²; 3 cm; 1/8; 60 cm³), las 6 misiones y los 6
  «En el mundo» (≈ 38 m³ y 2 TEU; ≈ 118 m; ≈ 27 m; ≈ 2,6 millones de m³; 27 ÷ 9 = 3; 165 m³).
- **2400 casos** de «Ahora tú» y «Así se resuelve» (200 semillas por idea y por momento, `rehacer.js`): 0 fallas, una
  sola correcta y ningún distractor igual a ella.
- **2400 casos** de la práctica (200 semillas por cada uno de los 12 tipos, `rehacer-gen.js`): 0 fallas. Los 12 de
  `casos.json` y los 8 del papel: bien. `prp-01` y `prp-02` (A y B): bien.
- Validador con `calidad: 2` simulada (60 y 400 semillas) y regla del papel: sin hallazgos.

**San Marcos** (`docs/datos/admision-unmsm.csv`, 16 preguntas de esta unidad): ninguna pregunta la diagonal de un
paralelepípedo ni la semejanza de sólidos aparte. Lo que preguntan (caja de cartón, pirámide regular con su apotema y su
arista, agua de pirámide a cubo, pirámide en un cubo, prisma oblicuo con sección recta, rampa, troncos de pirámide y de
prisma, compuestos) sigue en las seis ideas, sus ejemplos o la práctica. Juntar las ideas no pierde contenido de examen.
El diedro de los troncos (2021, 2024-II, 2025-II) queda en `geo-troncos-prismas`, como antes.

**Avance:** el bloque `prediccionPPI`/`estudiadaPPI` es correcto: borra una vez las predicciones sin huella de prisma,
piramide y tronco-de-piramide; conserva la de tronco-de-prisma (misma pregunta, mismas opciones con los mismos ids y
valores, comprobado contra la versión anterior); da «Ya la estudié» solo a quien terminó las seis viejas. Su prueba está
en `nucleo/avance.test.js`. Ojo: está **sin commit** (va en el commit de integración).

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| A1 | Regla 3 (la Predice no se adelanta) | idea 5, Predice; mesa «Escala al cubo» | La mesa (que no se toca y se abre antes de predecir) invita «Haz que la punta tenga justo 1/8 del volumen» y su `bien` dice «la mitad de alto deja solo un octavo»; su lectura con k = 0,5 dice «volúmenes ×0,125». La Predice preguntaba exactamente eso: 1/8. | Cambiar la Predice (no la mesa): «¿cuántas veces cabe la punta en el tronco?» (7). |
| A2 | 10 (verdad) | idea 6, «En el mundo» | La regla de la idea vale para el prisma triangular y la pregunta usaba una celda de cuatro esquinas sin decir por qué vale (y con esquinas que no dan una cara plana). | Celda con cara de arriba plana (1,2 + 2,1 = 1,5 + 1,8), partida por su diagonal en dos troncos triangulares (80 + 85 = 165), con su dibujo. |

### Media

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 11 (explicación del error) | ejemplos: prisma-oblicuo 11 y 13, tronco-de-piramide 12 y 14, tronco-de-prisma 12 y 14 | «64 cm³ suma 24 y la arista…» (64 = 24 · 8 ÷ 3); «4,5 cm reparte…» (no sale de ninguna cuenta); «40 cm² un solo trapecio con la altura» (es 20); «1 cm usa k²» (k² da √3); «200 m³ cuatro esquinas»; «1 cm resta las dos conocidas del promedio» (6 − 5 − 7 ≠ 1). | Explicaciones con la cuenta que dan; cambiar los distractores sin error real. |
| M2 | 8 y 15 (los niveles suben) | ejemplos tronco-de-prisma 8 y 14, prisma-oblicuo 7 y 14, tronco-de-piramide 3 y 13, tronco-de-prisma 1 y 11 | El nivel 3 repite el problema del 1 o del 2 con otros números (mismo despeje, misma fórmula). | Nivel 3 de dos pasos: corte paralelo sobre un tronco de prisma, área lateral desde el volumen, altura del tronco desde su volumen, base equilátera. Prueba nueva. |
| M3 | 8 (no repetir) | idea 3, «Ahora tú» | Sale el mismo problema que la Predice (lado 8, altura 3, 80), solo en cm: la firma que lo vetaba comparaba también la pregunta. | Firma por números; prueba de 400 semillas. |
| M4 | 13 (no regalar) | idea 4, «En el mundo» | El título «Keops: unos 2,6 millones de metros cúbicos» responde la pregunta. | Título sin el número. |
| M5 | Lección 1 (dibujo desde los datos) | prisma-oblicuo, ejemplo 7 | La figura es una caja de base cuadrada con arista de √80 ≈ 8,9 rotulada «10 cm»; el enunciado es una sección triangular con aristas de 10. | Quitar la figura. |
| M6 | 3 (dibujo legible) | idea 5, Mira y regla; ideas 2, 3, 1 y 6 | El tronco se ve más alto que la punta (las dos miden 3); «2 cm» sobre «6 cm» en el mazo; «Ap», «3 m» y «4 m» encimados en la pirámide; «2,5 m» y «2 m» sobre las aristas de la carpa; el tronco de prisma se ve como una aguja y sus rótulos flotan. | Altura del tronco marcada; rótulos movidos; apotema por la cara derecha; otra vista para el tronco de prisma. |
| M7 | 3 (dibujo) | idea 4, Lee; idea 5, «En el mundo» | La caja con todas las diagonales no deja ver nada; la pirámide cortada no muestra lo que cuenta Galileo (el hueso). | Caja con una sola pirámide; dos columnas semejantes con su corte sombreado. |
| M8 | Unidades (pedido de la sesión) | idea 1, Predice; ejemplos prisma-oblicuo 14 y volumen-piramide 14 | «32 m²» entre opciones en m³ (se descarta por la unidad); «12 cm²» un perímetro; «6 cm³» un área. | «32 m³» (decidido por la sesión); los otros dos, distractores con su unidad y un error real. |

### Baja

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| B1 | 13 | idea 1, regla | D aparece en la fórmula sin decir qué es. | Presentarla. |
| B2 | estilo | idea 5, regla | «volúmenes · k³ V = …»: dos fórmulas pegadas. | Separar con «Tronco:». |
| B3 | estilo | idea 5, juego | «área 64/9 de 16» no se entiende. | «corte 64/9, base 16». |
| B4 | estilo | Datos de Pitágoras y de h = e · sen θ | El «²» y «sen θ» se parten en dos renglones. | Pitágoras en palabras; espacios duros en h = e · sen θ. |
| B5 | 3 | ejemplos prisma 14 y volumen-piramide 14 | Sin dibujo, y hace falta (piscina de costado, esquinas del cubo). | Dibujos a escala desde sus datos. |
| B6 | estilo | `papel.json` | La B es la correcta en 4 de 8. | Dejar (la regla del papel no lo pide). |
| B7 | 11 | prisma-oblicuo 15 | «El recto tiene el doble toma 3 de altura» es flojo. | Dejar. |

## Lo que está bien y hay que copiar al molde

- Figuras con medidas reales (`oblFig`, `pirFig`, `cortePir`, `tpFig`, `carpaFig`): todas escalan los datos de su caso y
  la prueba propia compara sus largos en 3D con los del enunciado.
- La prueba propia rehace las respuestas leyendo el texto, y la práctica rehace cada tipo con coordenadas.
- El bloque de avance distingue las Predice que cambian de la que se conserva, comprobado contra la versión anterior.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `mesa-predice` | Ninguna mesa del laboratorio (texto, invitaciones y lectura en su grilla) escribe la respuesta de la Predice de las ideas que practica. | Sí: está en la prueba propia; se puede pasar a `nucleo/teoria-reglas.js`. |
| `ahora-repite-predice` | «Ahora tú» no saca un caso con los mismos números que la Predice o que un ejemplo de su idea. | Sí (prueba propia, 400 semillas). |
| `nivel-repite` | Un ejemplo de nivel 3 no tiene la misma estructura (lo que pide y las unidades de sus datos) que uno de nivel 2. | Sí, con falsos positivos raros (prueba propia). |
| `explicacion-valor` | En los ejemplos de nivel 3, cada explicación de una alternativa incorrecta da su valor con la cuenta que dice. | Parcial: como `distractor-valor`, solo cuando la explicación trae su cuenta. |

## Correcciones (23 dic)

Todo lo Alto y Medio, y lo Bajo barato. Cuentas nuevas rehechas aparte; la prueba propia pasó de 14 a 17 pruebas.

- **A1:** Predice 5 nueva: «¿Cuántas veces cabe la pirámide chica en el tronco?» (7 veces; 1 vez, 3 veces por las áreas, 8
  veces con la entera). Mira, paso 4: «1 − 1/8 = 7/8 = 7 · 1/8». Su id ya estaba en `cambian` del bloque PPI. Prueba
  nueva: ninguna mesa escribe la respuesta de la Predice de sus ideas (falla con la Predice vieja, «1/8»).
- **A2:** «En el mundo» de tronco-de-prisma con la celda de cara plana y el dibujo de la celda (diagonal, cortes a escala).
- **M1:** prisma-oblicuo 11 (64: «divide entre 3, como en una pirámide»); 13 (4,5 → 32/3, «despeja al revés»);
  tronco-de-piramide 12 (40 → 25, «un solo trapecio»); 14 (1 cm, «multiplica la altura por k²»; √3, «usa la razón de las
  áreas»); tronco-de-prisma 12 (200 → 125, «promedia solo 2 y 3»); 14 rehecho (M2).
- **M2:** nivel 3 nuevos: prisma-oblicuo 14 (área lateral desde V = 60√3: 120 cm²), tronco-de-piramide 13 (altura desde
  V = 105 con bases 6 y 3: 5 cm), tronco-de-prisma 11 (base equilátera de 2√3: 12√3 cm³) y 14 (corte paralelo sobre un
  tronco 2-5-8 a 2 cm: 36 cm³), volumen-piramide 14 (cubo de 6 con sus 8 esquinas cortadas a 3: 180 cm³). Datos nuevos
  `hexagono` y `equilatero`. Prueba nueva «un ejemplo de nivel 3 no es uno de nivel 2 con otros números».
- **M3:** `firmaDe` compara solo los números; prueba de 400 semillas por idea contra la Predice y los ejemplos.
- **M4:** «Keops: una montaña de piedra con forma de pirámide».
- **M5:** sin figura en prisma-oblicuo 7.
- **M6:** `cortePir` con `h2` (la altura del tronco, en Mira); el fondo del mazo a la izquierda; en `pirFig`, M en el
  medio del lado derecho (r de lado, Ap por la cara derecha, h a la izquierda); en `carpaFig`, el lado inclinado por fuera;
  tronco de prisma con `TD6 = { giro: 25, alza: 24 }`; Keops con h a la derecha.
- **M7:** Lee de la idea 4 con una sola pirámide (cuántas caben lo descubre el juego; el alto inicial del juego pasa de 1
  a 2 para que la caja no sea diminuta). Galileo: dos columnas semejantes 1 y 3 con su corte sombreado.
- **M8:** «32 m³» con su `siFuera` (decidido por la sesión, Gerson revisa después: un distractor que se descarta por la
  unidad no mide el error); prisma-oblicuo 14 y volumen-piramide 14 rehechos con distractores de su unidad.
- **B1 a B5:** hechos. **B6 y B7:** quedan.
- Comprobado: validador con calidad 2 simulada (60 y 400 semillas) y regla del papel sin hallazgos; `ecuaciones-ancho`
  (56 pantallas, 549 renglones) sin hallazgos; 2400 + 2400 casos rehechos sin fallas; prueba propia, `teoria.test.js`,
  `geo-prisma-piramide`, `geo-troncos-prismas`, `papel-reglas`, `catalogo/pruebas` y `mapa-unidad`, en verde.
