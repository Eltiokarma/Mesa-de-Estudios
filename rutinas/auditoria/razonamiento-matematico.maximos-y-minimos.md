# Auditoría de contenido: «Máximos y mínimos» (razonamiento-matematico.maximos-y-minimos)

2 dic 2026. Auditor externo de cierre (`docs/metodo/unidad/cierre-delegado.md`, con `5-auditor.md` y `6-correcciones.md`),
que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10. Decisiones:
`docs/etapa11/propuesta-razonamiento-matematico.md`. Lo que vio el lector en frío está en
`rutinas/frio/razonamiento-matematico.maximos-y-minimos.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/maximos-y-minimos.js` (sin `calidad: 2`): 6 ideas con sus momentos
  y «En el mundo», los 90 ejemplos, «Ahora tú» y «Así se resuelve».
- La pieza `nucleo/kit/piezas/rm-optimo.js` y su prueba; la práctica `plantillas/rm-extremos/` (18 tipos, `casos.json`,
  `papel.json`); los pares rm-32 y rm-33 de la prueba del curso; los códigos RMP218 a RMP232 y RMT-MAX-1; los `rehacer`
  de `maximos-minimos`, `rm-planteo`, `rm-diofanticas` y `rm-fichas`; `prediccionMX` y `estudiadaMX` de `nucleo/avance.js`.
- La app a 390 px con `--entera` (servidor propio en el puerto 4547): 48 momentos y 90 ejemplos, sin pantallas de error
  ni repetidas (md5). Ecuaciones a 390 px con `herramientas/ecuaciones-ancho.js`: ninguna se corta.

**Cuentas, rehechas aparte** (scripts del scratchpad `e11/rm-cierre/`: `dump.js` y `semillas.js` vuelcan el texto que
ve el alumno; `domino.js` es un emparejamiento propio; `practica.js` resuelve la práctica desde `_datos` con búsquedas
propias, sin `calc` del generador).
- **Las 6 predicciones** con sus distractores (5 · 4, 3, 4,5 · 14 · 13, 26, 17 · 72 · 64, 36 · 14 · 6, 8, 28 · 30 · 31,
  32, 62 · 20 · 40, 0, 60), las 6 misiones (6 viajes; 11 votos; 6 m; S/ 8 con S/ 1280; toda clara da 17; 40 m y 150 m)
  y las 6 preguntas de «En el mundo» (12 KB; 10 %; 0,24; 60; 18 peldaños; 4 m).
- **Los 90 ejemplos, a mano**, con cada distractor de nivel 3 (los 15 tableros también con `domino.js`; los caminos del
  río con `Math.hypot`, incluido el valor del camino que toca en el medio).
- **«Ahora tú» y «Así se resuelve»**: 3 o 4 semillas por idea a mano, con el valor de cada `siFuera`; 400 + 200 por idea
  con el resolvedor de la prueba de la unidad, que lee el enunciado.
- **Práctica**: 1 611 problemas de 16 tipos con mis búsquedas propias, más 113 de «esquinas» y «dos orillas» (búsqueda en
  dos puntos): 0 fallas y ningún distractor con el valor correcto. Los 18 casos de `casos.json` pasan.
- **rm-32 y rm-33**: 18 y 23 votos (con 17 y 22 empatan); 38 y 48 losetas (emparejamiento propio).

**Resultado: ninguna respuesta marcada como correcta está mal.** Fallan tres distractores cuyo valor no sale de su error
(uno de ellos también en la práctica y el papel), dos enunciados con dos lecturas, un hecho de «En el mundo» que no es
neutral, una situación increíble y detalles de redacción. El validador con `calidad: 2` simulada (200 semillas) no
encuentra nada, antes y después de las correcciones.

## Hechos del mundo, comprobados en la web

| Idea | Hecho | Fuente primaria | Resultado |
| --- | --- | --- | --- |
| 1 | Bloques de 4 KB en NTFS | Microsoft, «Default cluster size for NTFS, FAT, and exFAT» (KB 140365): 4 KB de 7 MB a 16 TB; la comparación de sistemas de archivos de Microsoft da 16 TB con clúster de 4 KB | Cierto. El texto para el alumno no dice NTFS ni clúster (solo «bloques de 4 KB» y «tamaño en disco», como en Propiedades de Windows); se cambió «guarda» por «suele guardar», porque es el valor por defecto. |
| 2 | Elecciones de 2021 | — | Cambiado (abajo, M1). Lo nuevo: Ley 26864, art. 23 (el JEE proclama a la lista con la votación más alta, sin mínimo; un proyecto de ley de 2026 propone un 30 % para Lima, lo que confirma que hoy no lo hay) y Constitución, art. 111. |
| 3 | Encuestas con p = q = 0,5 | Fichas técnicas de Ipsos Perú (2025 y 2026): «varianza máxima, p = q = 0.5» | Cierto. |
| 4 | Greenshields 1935 | «A Study of Traffic Capacity», Proceedings of the Highway Research Board, vol. 14, parte 1, pp. 448–477 (TRID); midió con fotografía, rapidez lineal con la densidad | Cierto. |
| 5 | Chargaff 1950 | «Chemical specificity of nucleic acids and mechanism of their enzymatic degradation», Experientia 6, 201–209, doi 10.1007/BF02173653 | Cierto. |
| 6 | Herón y el espejo | *Catóptrica*: el rayo reflejado que une el ojo con el objeto es la quebrada más corta y forma ángulos iguales con el espejo (MacTutor, Heath) | Cierto, con un matiz: Herón pensaba el rayo saliendo del ojo. El texto decía «la luz que sale de una lámpara… sigue el más corto»; ahora dice «el camino que rebota en el espejo y une una lámpara con el ojo es el más corto», sin dirección (B3). |

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

Ninguno.

### Media (se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 10 y neutralidad | idea 2, «En el mundo» | «En 2021 se quedó primero con cerca del 19 %»: no nombra candidatos ni partidos, pero el primero de 2021 es identificable y la elección divide a las familias. | Un hecho neutral con la misma idea: los alcaldes se eligen sin segunda vuelta (Ley 26864, art. 23), con muchas listas se gana con poco. **Decidido por la sesión, Gerson revisa después.** |
| M2 | 13 (distractor) | idea 3, «Ahora tú» del biohuerto de lados enteros; `rm-extremos` `tCuatro`; `papel.json` p4 | El distractor RMP230 («ancho y largo suman toda la malla») valía 4·⌊P/4⌋·⌈P/4⌉: 3 480 m² con 118 m, 728 m² con 54 m. Con ancho + largo = P y lados enteros lo mayor es ⌊P/2⌋·⌈P/2⌉ (3 481, 729). | Usar ese valor en los dos generadores y regenerar el papel. |
| M3 | 13 (distractor) | idea 6, ejemplo 15 («Del pozo al corral») | La alternativa «15,1 km toca el río en el medio»: ese camino mide 15,05 km (15,0), casi igual a la correcta, 15 km. | Otros números (3 km, 9 km, 9 km): misma respuesta, 15 km; los distractores quedan en 10,8 y 15,5. |
| M4 | 13 (una sola lectura) | `rm-extremos`, tipo «esquinas», «las dos esquinas de arriba» | En un 4 × 5, si la fila de arriba tiene 5 casillas las esquinas son del mismo color (8 fichas); si tiene 4, de distinto (9). La práctica no tiene dibujo. | Decir cuántas casillas tiene esa fila: «las dos esquinas de la fila de arriba, que tiene 5 casillas». |
| M5 | 13 (una sola lectura) | idea 1, ejemplo 9 | «Tarda 4 minutos en subir y bajar… ¿cuántos minutos tarda en subirlas?»: 16 si cuenta la última bajada, 14 si no. El ejemplo 13 de la misma idea no cuenta la última vuelta. | «Cada viaje, de subida y de vuelta abajo, toma 4 minutos, y al terminar debe quedar abajo». |
| M6 | 13 (distractor) | idea 5, «En el mundo» | «20 %» se explicaba como «repartir lo que falta entre las otras tres bases», que da 23,3 %; el código RMP226 es «contar casillas». | Resuelto con la pregunta nueva que pidió el lector (`rutinas/frio/`), con distractores que salen de su error. |
| M7 | 10 | idea 4, ejemplo 10 | «A S/ 30 viajan 60 personas en un bus de turismo»; con el mejor precio viajan 105 en un bus. | Un paseo en bote que toman 60 personas por semana. |

### Baja (estilo)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| B1 | 5 | idea 1, «Ahora tú» | «camionetas de 25 lugares cada uno», «combis… cada uno». | «cada una» con camionetas y combis. |
| B2 | 13 | idea 6, ejemplo 14 | Enunciado con lago; Datos («del río») y dibujo («río») con río. | Todo río. |
| B3 | 10 | idea 6, «En el mundo» | Herón pensaba el rayo desde el ojo; el texto le atribuía «la luz que sale de la lámpara». | Sin dirección (tabla de hechos). |
| B4 | 8 | toda la unidad | «10 %» se partía en dos renglones (el «%» solo). | Espacio duro antes de «%» en el texto que ve el alumno. |
| B5 | — | cabecera del archivo | «Historia: Herón» (la historia es Dantzig) y «RMP218 a RMP231» (llega a RMP232). | Corregido. |
| B6 | 10 | idea 4, generadores | Sin período: «se venden 260 menús» en una pensión, «495 pasajes». No es imposible (por semana o mes). | No se tocó; si Gerson lo pide, agregar «al día» o «a la semana» con topes por contexto. |
| B7 | 3 | idea 3, «En el mundo» | p y q son ahí las partes de la encuesta; en la idea 4, precio y cantidad. El párrafo las define. | Sin cambio. |

### Respaldo de los errores

RMP218 a RMP232 figuran como **hipótesis** en `docs/investigacion/codigos-rm-procesos.md` (sección nueva de la etapa 11)
y en la cabecera de `rm-extremos`; RMT-MAX-1 figura como **parcial** (ficha BM13) en la tabla de teoría y en los dos
archivos. En los pares rm-32 y rm-33 de la prueba del curso, todos los códigos van con `respaldo: hipotesis`. Bien.

### Misiones de valor exacto y animación

Las seis misiones piden un valor exacto (6 viajes, 11 votos, el ancho que da más área, la rebaja que más recauda, la
casilla que deja 17 fichas, el punto que hace el camino más corto). **Ninguna se puede cumplir sola con un control
animado**: ningún control de la unidad lleva `auto`, y además `app/teoria.js` pinta los cuadros de la animación con
`pintarJ(false)`, que no cuenta casos ni comprueba la misión. Razonamiento matemático no tiene prueba de animación y hoy
no la necesita; **para la sesión**: si una unidad del curso agrega un control con `auto`, conviene una prueba común (como
la de `fisica/gravitacion-campo.test.js`) que compruebe que la misión no se cumple al abrir con el control animado.
Las misiones sí se cumplen al pasar por el valor con el deslizador (barrido); la prueba de la unidad comprueba que solo
el mejor caso las cumple.

## Lo que está bien y hay que copiar al molde

- Cada idea cierra con «cota y caso»: la regla dice por qué no se puede mejorar y muestra el caso que lo alcanza.
- La prueba propia lee el enunciado y busca valor por valor (también el emparejamiento de fichas recorriendo el otro
  color): así se rehízo todo sin las cuentas de la unidad.
- Los distractores salen de errores con nombre (dividir el peso total, la mitad más uno, el punto medio, la recta de A a
  B) y el `siFuera` reconoce lo que está bien antes de decir qué falla.
- `ESPERA5` y el `throw` del archivo comprueban al cargar que cada tablero de los ejemplos da lo que dice.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pediría | ¿Automática? |
| --- | --- | --- |
| `explica-valor` | En un ejemplo con alternativas, el valor que el resuelto atribuye a un error («15,1 km toca el río en el medio») se rehace con ese error. | Solo con el motor de errores de la unidad; aquí quedó en la prueba propia (reflejo y biohuerto). |
| `mundo-neutral` | «En el mundo» no usa elecciones, candidatos, partidos ni gobiernos recientes (con año). | Aviso automático por palabras («elección», «candidato», «partido», «presidente» junto a un año ≥ 1990); decide el auditor. |
| `concordancia-generada` | En un texto armado con plantilla, «cada uno/una» concuerda con el sustantivo que se elige. | Parcial: una lista de sustantivos femeninos por contexto en la prueba de la unidad. |
| `tablero-orientacion` | Un enunciado sin dibujo que nombra «arriba», «de un lado» o «a la derecha» en un tablero de f × c con f ≠ c dice cuántas casillas tiene ese lado. | Sí, en la prueba del generador (como quedó en `rm-extremos`). |

## Correcciones (2 dic)

Todas con su prueba, que falla con la versión anterior:

- **M1**: «En el mundo» de la idea 2 con la Ley 26864 y la Constitución (propuesta de la etapa 11, §8, anotada como
  decisión de la sesión). Validador: hecho de 10 palabras y fuente de 140 caracteres.
- **M2**: `opcionesCuatro` (teoría) y `tCuatro` (`rm-extremos`) usan ⌊P/2⌋·⌈P/2⌉; papel regenerado (729 m²). Prueba
  «suma fija, biohuerto de lados enteros: el distractor de la malla entera vale lo que dice su error» (400 semillas).
- **M3**: ejemplo 15 de la idea 6 con 3, 9 y 9 km. Prueba «reflejo, ejemplos con alternativas: “la recta de A a B” y “en
  el medio” dan el valor que dicen».
- **M4**: enunciado con el largo de la fila; la prueba del generador lee ese número y resuelve con él.
- **M5**, **M7**, **B1**, **B2**, **B3**, **B4**, **B5**: corregidos en el texto (B1 con la prueba que lee «cada un[oa]»;
  B2 con la prueba del lector en frío).
- **M6**: con la pregunta nueva de «En el mundo» de la idea 5 (lector en frío).
- Pendiente: B6 (decisión de Gerson si quiere períodos) y B7 (sin cambio).

Pruebas al cerrar: `maximos-y-minimos.test.js` (12), `rm-optimo.test.js` (8), `rm-extremos/generador.test.js` (7),
`teoria.test.js` de la unidad, el bloque MX de `nucleo/avance.test.js` y `catalogo/pruebas/pruebas.test.js` (63), en
verde; `npm run catalogo` corrido; validador con `calidad: 2` simulada, 200 semillas, sin hallazgos.
