# Auditoría de contenido: «Poliedros» (geometria.poliedros)

10 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 17, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md`, las 21 lecciones de `docs/metodo/unidad/lecciones-e10-e11.md` y la §4 de
`docs/revision-14-etapas.md`, idea por idea. Propuesta: `docs/etapa17/propuesta-geometria.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/poliedros.js` (rama `claude/etapa-17`): 4 ideas (elementos, euler, regulares,
  medidas) con sus 60 ejemplos, Lee, juego y misión, Predice, Mira, regla, «En el mundo», «Así se resuelve» y «Ahora
  tú», glosario, `letras` y las cuatro mesas del laboratorio; su prueba propia.
- La práctica nueva `plantillas/geo-poliedros/` (12 tipos, `casos.json`, `papel.json` de 8) y el papel de la escena
  vieja `plantillas/solidos/` (p9, de esta unidad).
- Los bloques compartidos: `prediccionPOL`/`estudiadaPOL` en `nucleo/avance.js` y su prueba; `pol-01` y `pol-02` en
  `catalogo/pruebas/verificar.js` y en la reserva de `catalogo/pruebas/geometria.json` (códigos GE-POLI…).
- La app a 390 px con servidor propio en el puerto 4714 (`--entera --lector`, 93 capturas sin error ni md5 repetido; la
  herramienta se copió al scratch con esperas de 120 s) y todas las figuras de la unidad en grilla.

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/810348975748/scratchpad/aud-geometria/scr/`; `verif.js` lee
solo el texto que ve el alumno y rehace la respuesta con fórmulas propias: prisma n+2/2n/3n, pirámide n+1/n+1/2n,
bipirámide, torre, cortes por grado del vértice, doble conteo, Euler con comprobación de existencia 2A ≥ 3V, regulares
por 2A = nC = mV, longitudes a√2, a√3, a√6/3, a√3/2, a√2/2 y ⌊a√3⌋).
- Los 60 ejemplos, a mano, con cada distractor de los 12 de nivel 3 con alternativas: todos con su valor exacto (p. ej.
  euler 11: 60 sin dividir los 72 lados, 22 sin el 2 de Euler, 50 caras más aristas; euler 15: 7 sin el 2, y el sólido
  existe: es la casita de elementos 13; medidas 15: √6 con la arista del cubo). Letras de nivel 3: B D E · C D C · E B C
  · C D A (A 1, B 2, C 4, D 3, E 2: ninguna pasa del 40 %).
- Las 4 predicciones (18 aristas; 7, 10, 15; la bipirámide triangular no es regular; 10√3 ≈ 17,32 > 17) y sus
  distractores; las 4 misiones (pirámide de base 5; prisma hexagonal y otros con C + V = 20; tres pentágonos, 36°; arista
  8: 8√2 ≈ 11,3 y 7√2 ≈ 9,9); los 4 «En el mundo» (12 aristas, 90 costuras, 12 pentones, 3√6 ≈ 7,35 cm).
- **1600 casos** de «Ahora tú» y «Así se resuelve» (200 semillas por idea y por momento): 0 fallas, una sola correcta y
  ningún distractor a menos del 2 %.
- La práctica `geo-poliedros`: 3 semillas por tipo de los 12 tipos y los 8 problemas del papel, a mano: todos bien.
- `pol-01` A y B (30 y 24 aristas, con sus tres errores) y el `pol-02` nuevo (abajo).

**Validador** con `calidad: 2` simulada (200 semillas): 0 problemas, antes y después de las correcciones.
`ecuaciones-ancho`: 44 pantallas, nada se corta.

## Hallazgos

### Alta

Ninguno. Ninguna cuenta mal ni respuesta que no se pueda obtener con los Datos.

### Media

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 3 (dibujo) y lección 8 | idea 4: Mira, regla, revelar, ejemplos 2 y «Así se resuelve» | La diagonal del cubo (P1–P6) pasa a 0,02 de su largo de un vértice del frente: se lee como dos diagonales de cara. La «D» y el «?» caen sobre la arista de arriba. | Llevar D de P3 a P4 (con la arista a vertical en P1–P3): ningún vértice a menos de 0,18 del largo; rótulos dentro de la cara. |
| M2 | lección 9 (se reconoce) | idea 4: regla, Mira paso 6, ejemplos 3 y 9, «Así se resuelve» | El tetraedro con la base girada 100° se ve como un triángulo plano (una cara a la vista, la otra de canto). | Base girada 80°: dos caras a la vista; la altura no queda bajo ninguna arista. |
| M3 | lección 8 | idea 1: Mira pasos 4 a 6 (y la regla, que lo muestra) | Las 18 aristas en violeta, todas continuas: las de atrás dejan de verse como de atrás y el prisma parece plano. | Las 5 de atrás, violetas y discontinuas. |
| M4 | 13 (Datos no regalan) | idea 3, ejemplo 3; idea 4, ejemplo 8 | La tabla «hexaedro, 6 cuadrados» responde «¿cuál tiene caras cuadradas?»; «8/√2 = 8√2/2» es el paso del ejemplo. | Nombres por número de caras (el alumno razona la esquina de la caja); la regla de racionalizar en general (√2 · √2 = 2). |
| M5 | lección 19 («En el mundo») | ideas 1, 2, 3 y 4 | Las cuatro fuentes siguen sin abrir (403 en el proxy también aquí). Además: «los átomos se acomodan en capas planas» (eso es el grafito; el diamante es una red en tres direcciones) y «los talladores cuentan sus caras y aristas» no tienen respaldo; «noviembre de 1952», «pesaban mucho más», «cosidos a mano» y el número NBK8503 no se pudieron comprobar. | Dejar solo lo que es conocido y se dice con cautela: forma octaédrica del diamante en bruto, 32 parches del Telstar, 12 pentones del adenovirus, tetraedro de 1952. Quitar lo demás. |
| M6 | 4 (practica en papel) y CLAUDE.md regla 2 | `pol-02` (reserva) | Es la tarea del ejemplo 10 de la idea 4 con otros números (decisión de la sesión). La alternativa sugerida, «del vértice al centro del cubo», tampoco sirve: es el ejemplo 13 y el tipo más frecuente de «Ahora tú» (28 de 200). | Del vértice al centro de una cara que no lo contiene: a√6/2, que no está en ningún ejemplo ni generador. |

### Baja

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| B1 | 10 (cuentas) | idea 4, ejemplo 7 | «su diagonal mide unos 16,9 cm»: 12√2 = 16,97. | «unos 17 cm». |
| B2 | 11 (explicación del error) | idea 1, ejemplo 11 | «12 sale de olvidar el 2 al despejar: 6n = 60»: no es olvidarlo, es sumarlo. | «sumar el 2 al despejar, en vez de restarlo». |
| B3 | 5 (un color por variable) | «Ahora tú» idea 4, tipo «centro de una cara» | La distancia a√2/2 se pinta en violeta (el de D), aunque sale de la diagonal de la cara (turquesa). | Turquesa en ese caso. |
| B4 | 10 (verdad) | `plantillas/solidos/papel.json` p9 | «20 vértices (es el dodecaedro regular)»: 12 caras y 30 aristas no obligan a que sea regular. | «los tiene, por ejemplo, el dodecaedro regular». |
| B5 | 5 (un color por variable) | regla de la idea 4 | D y h van los dos en violeta en la misma ecuación (decisión de la propuesta, §6). Son de sólidos distintos y no se confunden. | Dejar; para Gerson. |
| B6 | estilo | «Ahora tú» idea 4, diagonal de una cara | El distractor «50 cm» (d² = 50) lleva cm y no cm². | Dejar: es el valor que escribe quien olvida la raíz. |
| B7 | lección 1 | «porque» de «En el mundo» (ideas 2 y 3) y resueltos («Cada pirámide tiene 5 + 1 = 6 caras») | Cuentas en la prosa. Las del «porque» son el estilo de las unidades con calidad 2. | Dejar. |

## Lo que está bien y hay que copiar al molde

- El casco convexo calcula las caras de cada sólido: los conteos del dibujo y del texto no pueden discrepar.
- El juego de cada idea se detiene antes de la Predice (bases de 5 lados; la varilla echada en el fondo).
- La Predice de la idea 3 deja comprobar en el dibujo lo que pregunta, sin dar el veredicto.
- Las alternativas se nombran por su valor porque A y C son magnitudes: la regla se cumple en los 60 ejemplos.
- «Ahora tú» de Euler: «solo uno de estos conteos» con distractores que fallan Euler y una correcta que además existe.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `segmento-sobre-vertice` | En una figura 3D, un segmento que cruza el sólido no pasa a menos de un 15 % de su largo de un vértice que no es suyo. | Sí, con la proyección de la pieza (aquí la prueba propia). |
| `solido-de-canto` | Un sólido opaco muestra al menos dos caras con área en pantalla de más de un 20 % de la mayor. | Sí (prueba propia del tetraedro). |
| `prueba-repite-practica` | Un ítem de `catalogo/pruebas/` no repite la tarea de un ejemplo ni de un tipo de «Ahora tú» de su unidad. | Parcial: comparar la pregunta sin números con los enunciados de la unidad. |

## Correcciones (10 dic)

Todas con su prueba nueva en `contenido/teoria/geometria/poliedros.test.js` (bloque «Correcciones del auditor y del
lector en frío»), que falla con la versión anterior: se comprobó corriendo esa prueba contra una copia de la unidad
tomada antes de cambiarla (7 de las 7 pruebas nuevas fallan; con la versión nueva, 23 de 23 en verde).

- **M1:** `cuboMed`: D va de P3 a P4 y la arista a es P1–P3 (izquierda, se ve entera); rótulos de a, d y D
  reubicados. Prueba: ningún vértice del cubo a menos de 0,15 del largo de D en Mira, regla, revelar y ejemplo 2; el
  rótulo corto de D a más de 7 px de toda arista.
- **M2:** tetraedro con la base girada 80° (y el rótulo a√3/3 más abajo). Prueba: dos caras a la vista y la menor con más
  del 20 % del área de la mayor, en la regla, Mira y los ejemplos 3 y 9.
- **M3:** `miraHex`: las aristas de atrás, violetas y discontinuas (las de adelante salen de la misma proyección).
  Prueba: 18 segmentos violetas, 5 discontinuos.
- **M4:** ejemplo 3 de la idea 3 con `D_NOMBRES` (nombres por número de caras) y dos pasos (la esquina de una caja → el
  cubo → 6 caras → hexaedro); ejemplo 8 de la idea 4: «se multiplican el numerador y el denominador por esa raíz: √2 · √2
  = 2». Prueba: los Datos ya no dicen «cuadrad…» ni «8√2».
- **M5:** diamante: «se ordenan siempre siguiendo el mismo patrón… Recién después, el tallador le saca otras caras»;
  Telstar sin «a mano»; Tetra Pak sin «noviembre» ni el peso de las botellas; Baron sin el número NBK (con el capítulo
  67). Prueba: ninguna de esas frases. Las cuatro fuentes siguen sin abrir: los hechos que quedan son los conocidos y van
  atribuidos. **Decidido por la sesión, Gerson revisa después.**
- **M6:** `pol-02`: «¿qué distancia hay de un vértice de un cubo al centro de una cara que no lo contiene?» (A: dado de
  8 cm, 9,8 cm; B: caja de 12 cm, 14,7 cm; con √2 ≈ 1,41, √3 ≈ 1,73 y √6 ≈ 2,45). Errores: diagonal de una cara
  (`GE-POLI9-diagonal-cara`), diagonal del cubo (`GE-POLI9`) y centro de una cara que sí lo contiene
  (`GE-POLI9-centro-cara-propia`); los dos códigos del octaedro salen del diccionario. Verificador por coordenadas.
  `catalogo/pruebas/pruebas.test.js` en verde (63). **Decidido por la sesión, Gerson revisa después.**
- **B1, B2, B4:** corregidos, con su prueba. **B3:** turquesa (sin prueba propia: la cubre la de colores). **B5 a B7:**
  se dejan.

Pruebas corridas: la propia (23), `contenido/teoria/teoria.test.js`, `catalogo/pruebas/pruebas.test.js` y
`nucleo/avance*.test.js` (315 en verde), `plantillas/geo-poliedros` y `plantillas/solidos` (62 y 51), `npm run catalogo`,
`ecuaciones-ancho` (nada se corta) y el validador con calidad 2 simulada (0).
