# Auditoría de contenido: «Conjuntos» (aritmetica.conjuntos)

23 dic 2026. Auditor externo del cierre delegado (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones del autor: `docs/etapa18/propuesta-aritmetica.md` (decisiones 1 a 9).
Lo que vio el lector en frío está en `rutinas/frio/aritmetica.conjuntos.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/conjuntos.js` (v0.3.0, sin `calidad: 2`): 6 ideas con sus 8 momentos, 90
  ejemplos, «Ahora tú» y «Así se resuelve» (200 semillas de cada uno por idea), glosario, historia y las dos mesas.
- La práctica `plantillas/conjuntos-practica/` (motor de 18 tipos, `casos.json`, `papel.json`).
- Las piezas `arit-venn`, `arit-feria`, `arit-tabla`, y la mesa 3D (`nucleo/conjuntos3d.js`, `ari-conjuntos-3d`).
- Lo guardado por el alumno al salir las mesas `tres-conjuntos` y `pares-orden` (`nucleo/avance.js`).
- Capturas: celular claro (48 momentos y 90 tarjetas), y oscuro y pantalla ancha de las 6 ideas y del laboratorio.

**Cuentas rehechas (ninguna falla de cálculo).**
- A mano: las 6 Predice con todos sus distractores, los pasos de Mira, las reglas, las 6 preguntas de «En el mundo», el
  juego de la idea 5 (regiones para centro 0 a 4) y los 90 ejemplos, con los distractores de los 30 de nivel 3.
- Con un verificador aparte (`aud/verif.js` en la carpeta de salida): lee solo el texto que ve el alumno (enunciado,
  diagrama y opciones), vuelve a calcular con su propio analizador de conjuntos y de expresiones, y compara. 200 semillas
  × 2 bancos × 6 ideas = 2400 problemas: 0 respuestas distintas, 0 opciones repetidas, 0 con menos de cuatro opciones.
- Papel: los 8 problemas, a mano. `casos.json`: 36 casos, en verde con la prueba de la plantilla.
- Misiones: ninguna cumplida al abrir, todas alcanzables. Retos del laboratorio: los 5 de la mesa 3D se cumplen con su
  testigo guardado y no antes; los 4 de «Conteo con universo» son los mismos de antes de la reforma.
- Validador con `calidad: 2` simulado y 200 semillas: 0 problemas. Ecuaciones a 390 px: todo cabe.

## Hallazgos

### Grave

Ninguno.

### Media (el alumno se traba, duda o la figura le da la respuesta)

1. **La Predice 1 traía la respuesta en su dato.** «n(A): el número de elementos distintos de A», cuando la pregunta es
   justo si los repetidos cuentan; además hablaba de A y se pregunta n(B). El glosario decía lo mismo («Cuántos elementos
   distintos…», «n({4; 4; 6}) = 2»).
2. **El glosario respondía la Predice 6**: ejemplo de «par ordenado», «(2; 5) ≠ (5; 2)».
3. **«Conteo con universo» escribía la cuenta de la Predice 4** en el `bien` de sus retos 1 y 2
   («n(A) + n(B) − n(U)»).
4. **Letras con dos sentidos.** La P de plátano junto a P(A) en el mismo dibujo; (a; c) = (arroz; chicha) debajo de la
   regla «(a; b) y (c; d)»; BANANA daba A = {B; A; N}; la regla de tres conjuntos rotulaba regiones con a, b, c, x, y,
   z, w sin usarlas (y a, b, x ya significan otra cosa).
5. **«Lonchera 3» resaltaba la cuarta** (el control contaba desde 0) y la lectura «4 loncheras con 2 frutas» se leía
   como cuatro loncheras de dos frutas.
6. **Juego de tres conjuntos**: «las parejas, 6, 5 y 4» sin decir cuál es cuál, y la misión «solo en ajedrez y teatro»
   admitía dos lecturas.
7. **Rótulos sobre el borde** (pieza `arit-venn`): lo de afuera («1; 5; 7», «(A ∪ B)′», un «0» o un «5» sin nombre)
   quedaba montado en el borde del universo, y «2; 4; 8» tocaba el aro B.
8. **Mesa 3D con comas**: «{naranja, agua}», «(3, x, jardín)», frente al «;» de toda la teoría (tarjeta e18-cj).
9. **Lo guardado en las mesas que salieron** quedaba huérfano (ver «Encargo extra»).

### Menor

- Condiciones «Vale si» de las reglas 3 y 6: la primera no era una condición; la segunda se contradecía («son
  distintos. Si A = B…»).
- Ejemplos: «n = 6» con una n suelta; «k − 2 elementos» sin explicar; P(P(A)) sin la lista; dato «B ⊂ A» en un problema
  de A ⊂ B; dato de A − B cuando se pide B − A; dato con A ∪ B en un problema sin A ni B; título «Una tabla de cuatro
  casillas» sin tabla; «Con los mismos…» en dos tarjetas; pares comunes con una primera oración enredada.
- Motor: en el banco resuelto, «El kit de útiles» con frutas; el distractor CJX-POTENCIA de «pares» calculaba su valor
  y su explicación con condiciones distintas (no llegaba a mostrarse).
- Regla 1: ℕ y «/» sin explicar en esa pantalla. Mundo 4: «pasó de 3000 millones» en 2024 (ya los superaba antes).
- Mira de la idea 2: un «2» suelto como ecuación. Voz de «Ahora tú» de la idea 5, «Empieza por el centro», cuando
  uno de los tres tipos se lee directo.
- La mesa 3D decía «danza, fútbol, ajedrez»; la idea 5, «danza, ajedrez, teatro».

## Reglas nuevas para el validador (propuesta)

| Regla | Qué detecta | Caso de esta unidad |
|---|---|---|
| dato-otra-letra | Un dato del Predice que nombra una letra que la pregunta no usa | n(A) en una pregunta por n(B) |
| inicial-tomada | Rótulos de una letra en un dibujo que repiten una clave de `letras` | P de plátano y P(A); a de arroz y (a; b) |
| control-desde-cero | Control entero con `min: 0` cuya etiqueta nombra un objeto que se cuenta | «Lonchera 3» era la cuarta |
| bien-con-formula | `bien` de un reto que escribe una fórmula que alguna Predice pregunta | n(A) + n(B) − n(U) |

## Lo que está bien

- Las cuentas: ni un error en 90 ejemplos, 2400 problemas generados, 8 de papel y 36 casos.
- Un color por variable, sostenido en enunciado, dibujo y ecuación (A naranja, B turquesa, C carmín, violeta lo pedido);
  lo cuida `conjuntos.test.js`.
- Los distractores salen de errores reconocibles (contar repetidos, sumar sin restar el medio, 2n en vez de 2 elevado a
  n, olvidar ∅) y cada explicación empieza por lo que el alumno hizo bien.
- Regla 3: en las seis ideas se juega antes de la Predice y ningún texto previo la responde (tras las correcciones).
- Regla 5: contenido propio; no hay texto ni figura copiados. Regla 6: 8 problemas de papel.
- La mesa 3D se conservó idéntica a la de la Mesa 8 (mismos controles, mismos 5 retos, misma pieza).

## En el mundo: datos y fuentes

| Dato | Fuente citada | Cotejo |
|---|---|---|
| Oyentes mensuales: personas distintas en 28 días | Spotify for Artists, «Monthly listeners» | No verificado (host no permitido) |
| Controles de 8 a 12 interruptores; 4096 códigos con 12; un aparato los prueba en segundos (2015) | S. Kamkar, OpenSesame | **Verificado** en el README del repositorio samyk/opensesame (GitHub) |
| Antígenos A y B y grupos sanguíneos | L. Dean, Blood Groups and Red Cell Antigens, NCBI (2005), cap. 5 | No verificado (host no permitido) |
| Más de 3000 millones de personas al día en las aplicaciones de Meta (2024) | Meta, informes trimestrales 2024 | No verificado |
| Luces roja, verde y azul: amarillo, cian, magenta | Hunt, The Reproduction of Colour, 6.ª ed. (2004), cap. 1 | No verificado |
| GeoJSON guarda [longitud, latitud] | IETF, RFC 7946, §3.1.1 | El documento existe (archive.org, ítem rfc7946); el texto de la sección no se pudo abrir: no verificado |
| Historia: Cantor, series trigonométricas, tamaños de infinito | O’Connor y Robertson, MacTutor | **Verificado** en mathshistory.st-andrews.ac.uk/Biographies/Cantor/ |

## Encargo extra: lo guardado en las mesas que salieron

La unidad rehecha quita del laboratorio «Tres conjuntos» (`tres-conjuntos`) y «Pares en los dos órdenes»
(`pares-orden`). Sin hacer nada, sus casos de `est.coleccion` quedaban sin mesa (salen en «Tu colección» del Perfil, pero
el laboratorio no los abre), `lab.mesa` caía a la primera mesa, y `logradas` y `ayudas` quedaban guardadas sin mostrarse.

- **`pares-orden` → `juego-cartesiano`** (hecho, `nucleo/avance.js`, marca `mesaParesCJ`, con la regla de `mesaRetirada`).
  La tabla de platos por bebidas es hoy el juego de la idea 6; como la mesa 3D cubre esa idea, el juego no está en el
  laboratorio, pero vuelve solo para quien tiene casos (`juegosGuardados`). Pasan `p` (platos) y `b` (bebidas), dentro
  de 1 a 4. No pasa `orden` (el juego solo arma A × B). No pasan retos: los juegos no tienen, así que nada queda logrado
  sin haberse hecho; los logros viejos quedan guardados sin mostrarse. Probado con la unidad de verdad y en la app
  (captura `lab/lab-claro-cel-mudanza.png`: «Mi tabla», 3 · 4 = 12 pedidos, en «El juego de esta idea»).
- **`tres-conjuntos`: ninguna mesa nueva corresponde.** Lo guardado era una operación con tres conjuntos y una zona.
  El juego de operaciones es de dos conjuntos; el de tres grupos solo tiene el centro; «Talleres» de la mesa 3D solo
  podría recibir la zona, y un caso mudado ahí podría dar por cumplido su reto 4. No se inventó una mudanza: los casos no
  se tocan (hay prueba). La salida de la mesa quedó aceptada por la tarjeta e18-cj. Queda por decidir qué ve el alumno:
  hoy el caso sigue en «Tu colección» sin poder abrirse. Propuesta: que el dueño de `app/app.js` oculte o avise de los
  casos cuya mesa ya no existe.

## Correcciones (23 dic)

| N.º | Qué se hizo | Prueba |
|---|---|---|
| M1, M2 | Dato propio de la Predice 1 («n(B): cuántos elementos tiene el conjunto B»); glosario sin «distintos», sin repetidos y sin «≠» | `conjuntos.test.js`: «la Predice 1 y el glosario no adelantan…» |
| M3 | `bien` de los retos 1 y 2 de conteo, sin fórmula | «los retos de la mesa de conteo no escriben la fórmula…» |
| M4 | Frutas N, M, F, K, T (naranja, manzana, fresa, kiwi, tuna), dichas en el Lee, la Predice y la leyenda; platos guiso, sopa, lomo, pollo y bebidas jugo, té, mate, refresco; MININO; regla 5 con las regiones del Predice ya llenas (5, 4, 2 y 3) | «las iniciales… no repiten ninguna letra de la unidad»; «la regla de tres conjuntos no trae letras sin dueño…» |
| M5 | Control «Lonchera» de 1 a 8; lectura «… y con 2 frutas hay 4 loncheras» | «“Lonchera k” es la k-ésima del dibujo…» |
| M6 | Consigna con cada pareja («A y B, 6; A y C, 5; B y C, 4»); misión «a los de ajedrez y teatro que no están en danza» | la misma de M4 |
| M7 | `arit-venn`: lo de afuera a 12 px del borde; «solo A» y «solo B» centrados en la parte ancha de su media luna. La región de afuera lleva nombre: «ninguno: 0» | `arit-venn.test.js`: «el rótulo de afuera queda dentro del universo…»; mesa de conteo en `conjuntos.test.js` |
| M8 | `nucleo/conjuntos3d.js`: «;» en loncheras y tríos; retos de la mesa con «(3; x; calle)»; talleres danza, ajedrez, teatro | `conjuntos3d.test.js`: «la notación es la de la teoría…»; `conjuntos.test.js`: «la mesa 3D escribe con “;” y cada reto se cumple con su testigo…» |
| M9 | Mudanza `pares-orden` → `juego-cartesiano` | `avance.test.js`: «migrar: los casos de “Pares en los dos órdenes”…» |
| Menores | Condiciones de las reglas 3 y 6; ℕ y «/» en la regla 1; ejemplos (n(A) = 6, k − 2, P(P(A)), datos propios, títulos, pares comunes); «estuvo por encima de»; voz de «Ahora tú» 5; «1 fruta: 2 loncheras»; motor: «El frutero es A = …» y CJX-POTENCIA | `generador.test.js`: «propios habla de frutas o de útiles según el banco…»; validador en 0 |

Decidido por la sesión, Gerson revisa después: los nombres nuevos de frutas, platos y bebidas; «ninguno: N» en la región
de afuera; la regla 5 con números en vez de letras.

### Pendiente

- Los casos de `tres-conjuntos` en «Tu colección» (arriba). Es de `app/app.js`.
- El texto del «Resuelto» llega al filo derecho de la tarjeta en siete ejemplos: es de `app/estilos.css`, no se tocó.
- En la mesa de conteo, los puntos violeta de la zona de afuera pasan por debajo de «ninguno: 9» (se lee; ensucia).
- Tarjetas de tres conjuntos de nivel 2 y 3 sin diagrama; la tómbola del Lee 1 no se reconoce sin el texto; las
  credenciales usan el dibujo de las loncheras. Son dibujos: esperan la revisión de Gerson (M4 del plan).
- «Ahora tú» repite el tipo de «Así se resuelve» con otros números y los mismos datos: así es el formato.
- Fuentes no verificadas: Spotify, Dean (NCBI), Meta, Hunt y el texto de la RFC 7946.
- No se marcó `calidad: 2` ni se subió `VERSION`.

### Pruebas, después

- `plantillas/conjuntos-practica/*.test.js`: 11 pasan. `conjuntos.test.js`: 12. `conjuntos3d.test.js`: 10.
  `arit-venn.test.js`: 6. `avance.test.js`: 116. `teoria.test.js` (patrón de la unidad): 1.
- En conjunto (práctica, unidad, 3D, piezas `arit-*`, avance, glosario): 357 pasan, 0 fallan (antes del último commit).
- Validador con `calidad: 2` y 200 semillas: 0. Verificador aparte, 2400 problemas: 0 diferencias. Ecuaciones a 390 px:
  57 pantallas, 295 renglones, todo cabe.
