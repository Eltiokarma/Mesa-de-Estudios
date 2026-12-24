# Auditoría de contenido: «Probabilidades» (aritmetica.probabilidades)

23 dic 2026. Auditor del cierre delegado (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad. Etapa 20,
parte 2, árbol `/home/user/mesa-e20` (rama `a/etapa-20-parte-2`, commit del constructor 804618f40). Contrato:
`docs/plan-calidad.md` §3 y §5; vara: `docs/molde-unidad.md` §10; reglas automáticas: `docs/metodo/unidad/reglas-validador.md`.
Propuesta del autor: `docs/etapa20/propuesta-aritmetica.probabilidades.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/probabilidades.js` (v1.0.0, sin `calidad: 2`): las 6 ideas con sus momentos, los
  90 ejemplos, «Ahora tú» y «Así se resuelve» (400 semillas por idea), el glosario, las 5 mesas del laboratorio y la historia.
- La pieza nueva `nucleo/kit/piezas/arit-azar.js` (dados, bolsas, tarjetas, árbol, fábrica, ruleta, caras, nota) y su prueba.
- La práctica `plantillas/probabilidades/`: 18 tipos, `casos.json` (18) y `papel.json` (8).
- La app a 390 px con `--entera --lector` (servidor propio en el puerto 4535), en
  `/tmp/claude-0/s/002345161557/scratchpad/e20/cierre-probabilidades/lector/`.

**Cuentas rehechas por otro camino** (scripts en `/tmp/claude-0/s/002345161557/scratchpad/e20/cierre-probabilidades/aud/`):
- `rehacer.js 400`: lee solo el texto de cada «Ahora tú» y «Así se resuelve» y rehace la respuesta con fracciones enteras
  exactas (36 pares de dados contados, conteo de múltiplos uno por uno, a + b − c, productos de extracciones, Bayes como
  cociente de aportes, esperanza como suma de valor por probabilidad). 6 × 400 × 2 = 4 800 casos: 0 diferencias. Cuatro
  opciones distintas por valor en todos; toda probabilidad en [0, 1]. Posición por tamaño de la correcta por idea: 33 a
  34 % en cada una de mayor, menor y del medio (las opciones además se barajan en `app/teoria.js`).
- A mano, con fracción exacta: las seis Predice (3/5 contra 5/9 → bolsa 1; 27/40; 5/12; 4/6 · 3/5 = 2/5; Bayes 3 y 5
  fallados de cada 100 → 5/8 = 62,5 %; dado 21/6 = 3,5) y cada distractor; las seis preguntas de «En el mundo»
  (410 → 210; 17,4 %; 1/3; 1/365; 106; 370/37 = 10); los 30 ejemplos de nivel 3 con cada distractor rehecho desde su
  explicación; los de nivel 1 y 2; las misiones (suma 9; x = 7; x = 4; 6 y 4; pa 60 / 20 % / 30 %; premio 24).
- La esperanza: en «El valor que falta», 2 · 1/2 + 5/4 + x/4 = 4 → x = 7, y 11, 16, 5 y 1,75 salen de su explicación.
- Que el «Juega» de cada idea no llega a la Predice (fuerza bruta en la grilla): bayes no da 5/8 con pasos de 10 y 10 %;
  uno tras otro no da 2/5 con blancas ≥ 3; o, y, no y condicional son otro salón (30 contra 40) y otras pistas.
- La práctica: los 18 casos y los 8 problemas de papel, a mano.
- Validador con `calidad: 2` simulada (`aud/val2.js`): sin faltas. Papel con `calidad: 2` (`papel-reglas.js`): sin faltas.

## Hallazgos

### Alta
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| A1 | 12 (cuentas) | bayes, ejemplo «Un positivo» | El distractor «1/5» se explica como «la de dar positivo», pero dan positivo 180 de 1000 = 9/50. El alumno que calcula bien P(positivo) no encuentra su valor y la explicación le enseña una cuenta falsa. | 1/5 → 9/50, con «180 de 1000» en la explicación. |

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| M1 | 13 (Predice sin regalo) | union y condicional, Predice | El dibujo era una tarjeta por alumno (40 y 30) con peón y nota: contar las tarjetas con algún ícono da 27 sin pensar en quién está dos veces, y el texto alternativo decía «12 solo ajedrez, 9 solo danza…». Duda (c) del constructor. | Escena nueva `resumen` en la pieza: solo los totales del enunciado («ajedrez: 18 en total», «danza: 15 en total», «los dos talleres: 6»). Las tarjetas quedan para el revelado y Mira. |
| M2 | 13 | union y condicional, «Ahora tú» del salón | Igual que M1: el salón se dibujaba tarjeta por tarjeta; en condicional, además, con las de danza ya encendidas (el total hecho). | Mismo `resumen` en «Ahora tú»; «Así se resuelve» conserva las tarjetas (es el resuelto). |
| M3 | 13 y dibujo del caso | reposicion, «Ahora tú» tipo 0 | El árbol traía la segunda rama hecha ((n − 1)/(T − 1), el paso que se pregunta) y sus ramas decían «naranja» y «blanca» aunque el enunciado fuera de canicas rojas y verdes o caramelos de fresa y limón. | El árbol toma las clases del enunciado; en «Ahora tú» la segunda rama va con «?». |
| M4 | 11 (no se adivina) | ejemplos de nivel 3 | La correcta era la del medio por tamaño (3.ª de 5) en 4 de 5 en esperanza y en 3 de 5 en condicional y en uno tras otro. | Un distractor nuevo, real y con su explicación, en «Cinco o seis» (11/3), «Caras en tres monedas» (3/8), «B sabiendo A» (0,6) y «Dos penales» (0,58). Ningún rango pasa de 2 de 5. |
| M5 | 10 (credibilidad) | esperanza, «En el mundo» | La fuente de la ruleta era una página de apuestas colgada en el dominio de la autoridad tributaria de Kenia (kra.go.ke): no es confiable. Las cifras (37 casillas, 35 a 1, −1/37) sí se cotejan. | Fuente: Wikipedia, «Roulette», que trae la misma cuenta. |
| M6 | 13 (sin ambigüedad) | práctica, tipo «precio-justo» | «Una ruleta tiene 10 sectores iguales y 2 sectores premiados» se lee también como 12 sectores (respuesta 5/3 en vez de 2). | «… 10 sectores iguales en total, y 2 de ellos son premiados». Papel regenerado. |

### Baja
| # | Dónde | Evidencia | Corrección |
|---|---|---|---|
| B1 | laboratorio `fabrica-libre` | La consigna decía «Como en la idea 4»: Bayes es la idea 5. | Solo el texto: «idea 5». |
| B2 | laboratorio `tres-dados` | La consigna decía «cuenta los verdes»; en la app el verde es «correcto». | Solo el texto: «cuenta los cubitos que lo cumplen». El texto alternativo de la caja 3D aún dice «en verde» (no se tocó: no es consigna). |
| B3 | bayes, ejemplo «Tres máquinas, al revés» | El dato ya traía el paso hecho («lo que aporta B es 0,3 · 0,04 = 0,012»). | El dato queda en P(F) = 0,032; el aporte de B pasa a la solución. |
| B4 | union, Mira paso 2 | La ecuación decía «18 + B: 15 más, pero 6 se repiten» (la letra B en lugar del 15). | «18 + 15, pero 6 ya estaban», con sus colores. |
| B5 | reposicion, `caso4` tipo 1 | El distractor «suma» (n/T + b/(T − 1)) siempre pasa de 1 y nunca sale. | No se tocó: no hace daño. |
| B6 | reposicion, «Ahora tú» tipo 2 | Con dos dados independientes la correcta es siempre la menor (por diseño; la idea queda en 33 %). | No se tocó; anotado. |
| B7 | papel | p5 (intermedio) y p8 (avanzado) son el mismo tipo («ninguno») y dan 13/30. | No se tocó: el papel sale del generador. |
| B8 | espacio, ejemplo «Después de muchos seis» | Nivel 3 de un solo paso de verdad (reconocer el modelo); cumple la regla automática de dos pasos. | Anotado. |

**Las dudas del constructor (decididas aquí).**
- Predice de union y condicional: el dibujo se leía sin razonar (M1). Se cambió por los totales.
- La mesa `fabrica-libre` llega a 62,5 % moviéndola libremente (pa 50, da 15 %, db 25 %), pero su estado inicial (56,25 %)
  y sus retos no llevan ahí, y no puede poner 75 / 25 (pasos de 10). Llegar con otros números no adelanta la Predice: se
  deja. La prueba de fugas ya comprueba el estado inicial.

**Fuentes de «En el mundo» cotejadas con WebSearch (23 dic).** OWID «Gender Ratio» (105 por 100, OMS): sí. INEI, censo
2017, 82,6 / 13,9 / 1,7 %: sí, en las notas de prensa del INEI (censo2017.inei.gob.pe), con sus personas. MedlinePlus
«Autosomal recessive» (25 / 50 / 25 %): sí. Scientific American «Bring Science Home: Probability and the birthday
paradox» (23 personas, cerca de 50 %): sí. MedlinePlus Genetics «Color vision deficiency» (1 de 12 varones, 1 de 200
mujeres): sí. KRA (ruleta): no confiable, reemplazada (M5). Historia (MacTutor, Pascal): no se tocó.

## Lo que está bien y hay que copiar al molde
- `comprobar(...)` al cargar: cada ejemplo trae su cuenta y la unidad no carga si no cuadra.
- Las opciones de «Ahora tú» se eligen para dejar la correcta mayor, menor o del medio según la semilla, por idea.
- Un objeto por idea que sale de los datos (36 casillas, una ficha por ficha, 100 cuadernos) con prueba de fidelidad.
- Predice con distractores que son errores reales y cuyo `siFuera` reconoce lo que el alumno hizo bien.

## Reglas que faltan en el validador
| Regla | Qué mira | ¿Automática? |
|---|---|---|
| `predice-cuenta-en-dibujo` | Si el dibujo de una Predice tiene un objeto por caso (tarjetas, fichas) y la respuesta es contar los que tienen alguna marca, falla. | Sí, por pieza: cada pieza declara qué escenas son «uno por caso». |
| `rango-nivel3` | En los ejemplos de nivel 3, el rango por tamaño de la correcta entre las cinco no se repite en más de 2 de 5 por idea. | Sí. |
| `explica-valor` | Cada distractor de nivel 3 se rehace desde su explicación. | A medias: el valor aparece en la explicación (sí); que la cuenta descrita lo dé, no. |
| `fuente-dominio` | La fuente de «En el mundo» no puede ser un dominio cuyo tema no tiene que ver (gob de impuestos para juegos). | No: lista negra a mano. |

## Correcciones (23 dic)
Todas con su prueba en `contenido/teoria/aritmetica/probabilidades.test.js`, sección «Auditoría» (fallan con la
versión del constructor), salvo B3 y B4 (texto):
- A1: «Un positivo» con 9/50 (prueba «el distractor la de dar positivo vale 180/1000»).
- M1 y M2: escena `resumen` en `arit-azar.js` (con su caso en `arit-azar.test.js`) y `resumenSalon` en la unidad;
  pruebas «las Predice de union y condicional dan solo totales» y «“Ahora tú” de union y condicional no dibuja una
  tarjeta por alumno».
- M3: `arbolNN` con `nombres` y `oculta`; prueba «el árbol usa las clases del enunciado y en “Ahora tú” no trae la segunda
  rama hecha».
- M4: cuatro distractores nuevos; prueba «ningún rango de tamaño de la correcta pasa del 45 % por idea».
- M5: fuente cambiada (comentario y `fuente`); la del INEI anota dónde se cotejó.
- M6: texto del generador y su prueba (`generador.test.js` lee la nueva forma); `papel.json` regenerado.
- B1 y B2: solo las dos cadenas de consigna; ids, controles, retos y casos sin tocar (prueba «consignas del laboratorio»).
- Después: `rehacer.js 400` sin diferencias, validador con `calidad: 2` simulada sin faltas, pruebas de la unidad, de la
  pieza y de la práctica en verde.
