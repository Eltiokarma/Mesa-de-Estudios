# Auditoría de contenido: «Ruedas, poleas y engranajes» (razonamiento-matematico.ruedas-poleas-engranajes)

23 dic 2026. Auditor del cierre delegado de la Etapa 20 (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la
unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md` y las lecciones de `etapa-delegada.md` y `lecciones-e10-e11.md`. Decisiones del
autor: `docs/etapa20/propuesta-rm-ruedas.md`. La lectura en frío irá en `rutinas/frio/razonamiento-matematico.ruedas-poleas-engranajes.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/ruedas-poleas-engranajes.js` (6 ideas: engranajes, faja, mismo-eje,
  cadena, cuerdas, marcas), sus 90 ejemplos, «Ahora tú» (300 semillas por idea) y «Así se resuelve» (200), glosario (29
  términos), historia (Anticitera, con fuente) y las 3 mesas del laboratorio.
- La pieza nueva `nucleo/kit/piezas/rm-ruedas.js` y su prueba.
- La práctica `plantillas/rm-ruedas-ideas/` (12 tipos, casos y 8 problemas de papel) y el papel de `poleas-giros` (8),
  `regla-de-tres` con la unidad en `rehacer`, y los ítems ru-01 y ru-02 de la reserva con su verificador.
- La migración del avance en `nucleo/avance.js` (bloque `JUEGOS_CAMBIADOS` y `REHECHAS_E6` de la unidad) y su prueba.
- Capturas: las 133 del lector (claro, 390 px, página entera) y 132 en modo banco (figura fija, como las ve el alumno en
  el celular), en hojas de contacto por idea y por ejemplos.

**Cuentas rehechas aparte** (guion del auditor que lee solo el TEXTO que ve el alumno, enunciado y Datos, y lo resuelve;
el sentido de la cuerda sale de la física: en giro horario el lado izquierdo del borde sube y enrolla):
- 300 «Ahora tú» + 200 «Así se resuelve» por idea y los 90 ejemplos: 3 090 casos, 0 diferencias. Una sola correcta en
  cada pregunta; ningún distractor a menos del 2 % de la correcta; ninguno con NaN ni texto roto.
- Las 6 Predice, a mano: 5 vueltas; 5 vueltas antihorario; 3 vueltas; 4 vueltas horario; Y sube 18 cm; 3 vueltas. Bien.
- Las 6 misiones: la prueba de la unidad recorre toda la grilla con una cuenta aparte; revisé a mano la de engranajes
  (solo zb = 12, t = 2 la cumple, y el «bien» dice eso).
- Práctica `rm-ruedas-ideas`: 1 200 problemas (100 por tipo), resueltos desde el enunciado: 0 diferencias. Papel de
  `rm-ruedas-ideas` (8) y de `poleas-giros` (8), a mano: todos correctos, incluidos los lados y sentidos de las cuerdas.
  ru-01 y ru-02: el verificador hace la cuenta por otro camino; correcto.
- Mesas del laboratorio comparadas con `HEAD`: `taller-de-ruedas` (3D), `tren-de-engranajes` y `faja-libre` tienen los
  mismos ids, controles (ids, rangos, pasos, inicio) y retos. Su estado guardado no se toca.
- Migración: los juegos viejos (engranajes `z` de 10 a 40; faja `rb` 2 a 6 y `c`; mismo-eje `rc` 1 a 5) pasan a la
  grilla nueva con `t: 0`; la prueba comprueba que caen dentro de los controles de hoy y que la migración corre una vez.
- Validador con `calidad: 2` simulada: sin hallazgos. Regla del papel con la marca simulada: 0 fallas.
  `herramientas/ecuaciones-ancho.js` (390 px, 54 pantallas, 389 renglones): nada se corta.

## Hallazgos

### Graves

Ninguno: no hay cuentas falsas ni respuestas equivocadas.

### Medias

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| M1 | 13, 15 | Ejemplos de nivel 3 (las 6 ideas, 30 ejemplos) | El resuelto se cortaba en el segundo paso: «El reductor» decía «Contacto C–D: pasan 40 · 15 = 600 dientes» y nunca 600 / 24 = 25; «Faja cruzada» (cuerdas) no daba ni 6,4 · 9 / 2 = 28,8 ni por qué Y sube. El alumno no veía de dónde salía la respuesta ni el sentido. | Corregido en `armar`: dos líneas de cuenta (la segunda junta los pasos del medio, el que da la respuesta y el sentido si se pide), dentro de los topes del validador (4 líneas, 50 palabras). |
| M2 | 9, 15 | Cadena, tipo «Cuántas giran» (resuelve, ejemplos 2, 4, 9, 12) | Cerraba siempre con «Hay 3 uniones que invierten: con un número par, la última gira como A», también con 1 o 3 uniones: una regla que no se aplica al caso y confunde. | Corregido: dice «es un número par, así que la última gira como A» o «impar, … al revés que A», según la cuenta. |
| M3 | 3 (errores reales), lección 15 | Cadena, tipo «Cuántas giran», distractor RME180 | Daba «poleas menos uniones que invierten», un número que no sale de ningún error, con el código de «la faja abierta también invierte». | Corregido: el distractor es el recorrido con la faja abierta invirtiendo (el error documentado RME180), con su explicación. |
| M4 | lección 15 | Predice de mismo-eje | «Menos de un tercio de vuelta» no es el valor de un error (no hay radio del piñón para calcularlo) y roza la otra alternativa («Un tercio de vuelta»). | Corregido: «48 vueltas» (RMT-RUE-4, se queda en los dientes que pasan), con su explicación. |
| M5 | Pendiente visual | «Juega» en el celular, las 6 ideas | El juego dibuja con escala fija en un marco de 320 con mucho aire; como el dibujo tiene tope de alto en el celular, las ruedas salían de un tercio del ancho (cadena, faja y marcas, las peores). | Corregido: la pieza acepta `recorte` (ventana fija en px, la misma en toda la grilla del juego) y cada juego trae la suya, medida en el navegador y con las cajas de la prueba. Cadena, faja, mismo-eje y marcas se ven bastante más grandes; engranajes y cuerdas mejoran poco (su grilla llena casi todo el marco). |
| M6 | lección 6 (una letra, un significado) | Figura del pozo (cuerdas, tipos «sube» y «vueltas»: 7 ejemplos y la mitad de los casos de la idea) | El balde iba rotulado «B», la letra de la rueda B (turquesa) en toda la unidad. | Corregido: el bloque va sin letra y con «balde» al lado. |

### Menores

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| B1 | lección 2 | Lecturas de Juega de faja y mismo-eje | «Pasaron 0π cm de faja», «borde de C: 0π cm» al abrir; y «B: 0 vueltas, al revés» con la faja cruzada quieta. | Corregido (`PI(0)` = «0 cm»; sin sentido si no giró). |
| B2 | lección 1 | Regla de mismo-eje y de cuerdas | «L = 2π · r · n» dentro del párrafo, partido entre renglones en el celular. | Corregido: la prosa lo dice en palabras; la fórmula queda en el recuadro. |
| B3 | 6 | Pasos de mismo-eje («borde») y cadena («mixto») | «10 · 4 = 2 · nB», «6 · 20 = 4 · nD»: letras sueltas sin formato en la prosa. | Corregido: «radio por vueltas da 40 en las dos, así que B, de 2 cm, da 20 vueltas». |
| B4 | 13 | Datos de engranajes, tipo «tiempo» | «Minutos: vueltas de A entre las vueltas que da A en un minuto» señalaba a A, que es el paso. | Corregido: «Minutos que tarda una rueda: sus vueltas entre las vueltas que da en un minuto». |
| B5 | 10 | Comprobación de cuerdas, tipo «sube» | «Cuadra con una polea chica que da pocas vueltas» salía igual con 14 cm o 2,5 vueltas. | Corregido: «Son unos 62,8 cm, con π ≈ 3,14: lo que miden 2 vueltas del borde de la polea». |
| B6 | — | Mismo-eje «Ahora tú» | Un distractor «41600 vueltas» (multiplica avance por radio) sale sin separar los miles. | No corregido (solo distractores, y la cuenta aparte de la prueba compara sin separar): anotado. |
| B7 | — | Marcas, «Así se resuelve» | Semillas vecinas repiten caso (0 y 3 dan 12 y 21 dientes). | No corregido: no es error; el alumno pide otro y puede ver el mismo. |
| B8 | 12 | Ejemplos de cadena con eje (11, 15) | A y C se dibujan encimados (C, en el eje de B, es más grande que la distancia entre ejes), como en los libros. | Anotado: es la convención del dibujo en 2D. |
| B9 | — | Prueba del curso | `RU-faja-iguala-vueltas` lleva el código RME28, cuyo ejemplo en la ficha es de marcas. La definición («igualar vueltas en vez de longitudes de arco») sí lo cubre, y la unidad lo usa igual. | Anotado. |

## Lo que está bien y hay que copiar al molde
- Todo número sale del motor (`resolver` por uniones y MCM) y la prueba de la unidad lo rehace con fracciones exactas.
- La regla del lado de la cuerda va en Datos y en la figura; los 4 casos de lados y fajas (abierta y cruzada) cuadran con
  la física en los 515 casos de cuerdas que revisé (300 + 200 + 15).
- Las mesas viejas intactas y la migración de los juegos con su `valoresAntes`.
- La figura de cada caso declara qué ruedas van en un eje (concéntricas) y cuál gira hacia dónde, sin delatar la
  respuesta (la rueda pedida va con «?» o sin flecha antes de responder).

## Reglas que faltan en el contrato o el validador
| Regla | ¿Automática? |
|---|---|
| En un ejemplo con alternativas, el resuelto contiene el número de la respuesta (si no, se cortó la cuenta). | Sí: buscar el número de la correcta en el texto y las ecuaciones de la solución. |
| Ninguna opción de Predice es una cota vaga («menos de», «más de», «casi»). | Sí, por patrón. |
| Una letra de rueda o de variable (A, B, n…) no rotula otra cosa en una figura (un bloque, un balde). | Parcial: cruzar los rótulos de bloques con las letras de `letras` y los ids de ruedas. |
| Ninguna lectura de juego muestra «0π» o «1π». | Sí (ya existe para «1π» en la prosa; extenderlo a las lecturas en toda la grilla). |

## Correcciones (23 dic)
Todas las medias (M1 a M6) y las menores B1 a B5, cada una con su prueba que falla con la versión anterior:
- `contenido/teoria/razonamiento-matematico/ruedas-poleas-engranajes.test.js`: «auditoría: … resueltos desde el texto que
  se ve» (3 090 casos leídos del texto), «el cierre de “Cuántas giran” dice par o impar … RME180», «la Predice no trae
  alternativas vagas», «ni 0π ni 1π … ninguna letra suelta como nB», «B es solo la rueda B», «los ejemplos de nivel 3
  muestran la cuenta que da la respuesta».
- `nucleo/kit/piezas/rm-ruedas.test.js`: «recorte: el juego se ve por una ventana fija …» y la prueba de lienzo mide que
  todo lo dibujado cabe dentro de la ventana de cada juego.
Pendiente y por qué: B6 a B9 (ver la tabla). Decidido por la sesión (Gerson revisa después): la ventana fija del juego
(M5), porque no toca la app ni el tope de alto que ella calcula.
