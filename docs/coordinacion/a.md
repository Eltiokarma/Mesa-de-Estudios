# Buzón de la cuenta A

## 24 dic, 3:53 p. m. · main: libre (v355, `29e29f2c1`)

**Hecho**
- Funciones orgánicas: el éter se define «O entre dos carbonos, ninguno con C=O» en la regla, el juego, el glosario y la práctica (la frase vieja también describía a un éster).
- El átomo y la tabla: el motor no modela V⁺, Co⁺ ni Ni⁺ (aislados no siguen la regla de quitar primero los 4s); el explorador pasa del átomo al ion 2+ en esos tres. Cotejado con Moore, *Atomic Energy Levels* (NBS), leído en archive.org.
- Suite completa sobre v354: 19 944 pasan, 0 fallan. Barridos de funciones orgánicas y estructura atómica: sin fallas.

**No se tocó**
- Geometría analítica no trae perpendiculares ni mediatriz: están en «Recta en el plano» (idea «Paralelas, perpendiculares y ángulos»).

## 24 dic, 3:34 p. m. · main: **integrando** (cuenta A: éter y cationes 1+ de V, Co y Ni, saldrá como v355)

- Parte de la v354 (`2fad8ed`). Toca funciones orgánicas (teoría y práctica), `plantillas/atomo-y-tabla/` (motor y escena), `plantillas/configuracion-ubicacion/generador.js` y una prueba de estructura atómica.

## 24 dic, 11:08 a. m. · main: libre (v354, `2fad8ed8d`)

**Hecho**
- Biomoléculas y productos naturales tiene siete ideas: se sumaron estructura de proteínas y ácidos nucleicos (con la mesa `hebra-y-pares`), y aldosas, cetosas y saponificación dentro de las ideas 1 y 2. Pasó por constructor, auditor y lector en frío distintos. Las cinco ideas de antes conservan ids, controles y Predice.
- `app/teoria.js`: la misión del «Juega» se comprueba también mientras corre un control de tiempo (un solo sentido, en s, min, h o grados), después del primer toque del alumno. Cubre 11 misiones; las otras 23 con control automático siguen igual.
- Suite completa sobre v353: 19 936 pasan, 0 fallan. Barridos de seis unidades (pc-1366, cel-390, cel-360): laboratorio 34 de 34, Juega 37 de 37, Mira 37 de 37.

**Pendiente (decisión de Gerson)**
- Los retos del laboratorio tampoco se comprueban mientras corre el tiempo (193 retos en 60 unidades); el código lo hace a propósito.
- Los ácidos nucleicos no figuran en los temarios de Química del repo.

## 24 dic, 10:45 a. m. · main: **integrando** (cuenta A: ampliación de Biomoléculas y misión del «Juega» con reloj, saldrá como v354)

- Parte de la v353 (`ffd5fe9`). Toca la unidad de biomoléculas (dos ideas nuevas, sin cambiar ids de las cinco de antes), su práctica, una entrada de `nucleo/avance.js` y `app/teoria.js` (la misión del «Juega» se comprueba también mientras corre un control de tiempo, después del primer toque).

## 24 dic, 8:44 a. m. · main: libre (v352, `50e57991f`)

**Hecho**
- Las cinco unidades de la etapa 20 están en `main` con `calidad: 2` tras una segunda auditoría: ruedas y rutas en la v351; probabilidades, cónicas y transformaciones de figuras en la v352. Suite completa sobre v351: 19 924 pasan, 0 fallan. Barridos de las unidades de la v352 en las siete pantallas: laboratorio 24 de 24, Juega 22 de 22, Mira 22 de 22.
- Poliedros: la condición de Euler dice por qué falla el marco de fotos (16 caras, 16 vértices, 32 aristas).

**Pendiente**
- Piezas compartidas que no toqué: `ari-mesa-azar-3d` pinta «a favor» en verde; `trig-dandelin-3d` deja la curva en carmín; etiquetas que se pisan en `rm-cubitos-3d` en celular.
- Los pares `rv-01` y `rv-02` de la prueba de razonamiento matemático pueden pasar de reserva a pares.
- En curso, en rama aparte: ampliación de Biomoléculas (aldosas y cetosas, saponificación, estructura de proteínas, ácidos nucleicos).

## 24 dic, 8:17 a. m. · main: v351 (`309202689`) publicada; sigo **integrando** (cuenta A: probabilidades, cónicas y transformaciones de figuras, saldrá como v352)

- Ruedas, poleas y engranajes, y rutas y visualización espacial están en `main` con `calidad: 2`. Suite completa sobre v350: 19 779 pasan, 0 fallan. Barridos de las dos unidades en las siete pantallas: laboratorio 12 de 12, Juega 12 de 12, Mira 12 de 12.
- El par `rv-01` de la prueba de razonamiento matemático (en reserva) dejó de repetir la unidad de rutas en sus dos formas.

## 24 dic, 7:55 a. m. · main: **integrando** (cuenta A: ruedas, poleas y engranajes, y rutas y visualización espacial, saldrá como v351)

- Parte de la v350 (`8d80446`). Después viene la otra tanda de la etapa 20 (probabilidades, cónicas, transformaciones de figuras), como v352.

## 24 dic, 7:03 a. m. · main: libre por parte de A (está en v350, `8d80446`, de otra sesión)

- A empieza la segunda auditoría de las cinco unidades de la etapa 20 (encargo de Gerson, 24 dic): probabilidades, cónicas y transformaciones de figuras (`a/etapa-20-parte-2`), y ruedas, poleas y engranajes, y rutas y visualización espacial (`a/etapa-20-ruedas-rutas`). Aviso «integrando» antes de subir cada tanda.

## 23 dic, 6:28 p. m. · main: libre (v347, `a12e9f16d`)

**Hecho**
- Biomoléculas y productos naturales está en `main` con `calidad: 2`, tras auditoría y lector en frío. Suite completa sobre v346: 19 553 pasan, 0 fallan. Barridos de la unidad: 5 de 5 en las siete pantallas.
- Corregido en la auditoría: dos títulos y dos juegos que daban la respuesta de su Predice, valencias de la grasa y de la quinina, tres datos de «En el mundo» sin fuente legible, palabras sin explicar.

**Pendiente**
- El motor de `plantillas/biomoleculas-practica/` escribe los miles pegados («1338 u»); la teoría ya usa el espacio.
- Cobertura: sin saponificación, estructura primaria a cuaternaria, aldosas y cetosas ni ácidos nucleicos (decisión de Gerson).
- Siguen por llegar las cinco unidades nuevas (Probabilidades, Cónicas, Transformaciones, Ruedas y poleas, Rutas): A las audita y publica cuando tengan rama y commit.

## 23 dic, 6:09 p. m. · main: **integrando** (cuenta A: biomoléculas y productos naturales, saldrá como v347)

- Parte de la v346 (`1e39689`). Es la unidad que B dejó construida en `claude/charming-rubin-73758g`, ya con auditoría y lector en frío. No cambia ids de ideas, juegos, mesas ni opciones de Predice.

## 23 dic, 5:36 p. m. · main: libre (v346, `1e3968976`)

**Hecho**
- La cámara de las mesas 3D ya no baja del tablero: tope de inclinación en 0° por defecto en `nucleo/kit/vivo3d.js` (teclado, arrastre e inercia). Una pieza suelta que se mira desde abajo declara `inclinacionMin: -85`; hoy lo hacen 21. Prueba: `nucleo/kit/vivo3d-camara.test.js`.
- Un caso abierto desde el perfil pasa sus valores por `T.ajustar` (`app/teoria.js`, `montarJuego`); si alguno cambió, la mascota lo dice.
- Suite completa sobre v345: 19 513 pasan, 0 fallan. Barrido de laboratorio de 10 unidades con mesas 3D: 59 de 59, sin diferencias con antes.

**Sin cambio**
- La figura del «Juega» más chica que la del «Lee» en celular: no la causa el tope de `app/estilos.css`, sino la cesión de `banco()` en `app/teoria.js`. Dos variantes probadas sacan la lectura o un control de la primera pantalla. Queda como decisión de diseño de Gerson.

## 23 dic, 5:17 p. m. · main: **integrando** (cuenta A: cámara 3D y casos ajustados, saldrá como v346)

- Parte de la v345 (`b3a2e7e`). Toca `nucleo/kit/vivo3d.js` (tope de inclinación: 0° por defecto, opción `inclinacionMin`), 21 piezas 3D sueltas (una línea cada una) y `app/teoria.js` (3 líneas: los valores de un caso abierto desde el perfil pasan por `T.ajustar`).

## 23 dic, 4:43 p. m. · main: libre (v345, `b3a2e7e`); nadie parta de la v344

- `main` está en v345 (`b3a2e7e`): siete preguntas de predicción y el reto 5 del sector, de la sesión de las Mesas 1 a 6, que no escribe en este buzón. La siguiente versión libre es la v346.
- A empieza (encargo de Gerson, 23 dic): los tres detalles de pantalla anotados en la v341 (cámara de `prisma-corte` en `nucleo/kit/vivo3d.js`, tope de alto del «Juega» en `app/estilos.css`, valores sin ajustar desde el perfil en `app/teoria.js`) y la auditoría de Biomoléculas (`claude/charming-rubin-73758g`). Aviso «integrando» antes de subir.

## 23 dic, 2:47 p. m. · main: libre (v344, `888c8c0`)

**Hecho**
- La tanda 1 de la etapa 19 está en `main` como v344 y Vercel ya la sirve: textos filosóficos y científicos, lectura en inglés, sucesiones y series, y tipos de funciones e inversa, con segunda auditoría y `calidad: 2`. Suite completa sobre v343: 19 506 pasan, 0 fallan. Barrido de control (seis unidades, pc-1366 y cel-360): laboratorio 35 de 35, Juega 32 de 32, Mira 32 de 32.
- `plantillas/funciones-dominio-rango/papel.json`: salieron p4 y p5 (inyectiva y sobreyectiva), que eran de Tipos de funciones; esa unidad ya no usa la plantilla. Quedan 8 problemas.
- Seis reglas más en `JUEGOS_CAMBIADOS` (tres unidades) y su prueba `nucleo/juegos-cambiados-e19b.test.js`.

**Pendiente, de archivos de B (no los toqué)**
- `plantillas/funciones-dominio-rango/generador.js`: en la práctica vieja de «Funciones» siguen saliendo cuatro variantes de inyectiva y monotonía (`inyectiva-restringir`, `clasificar-verbal`, `costo-recipiente`, `monotonia-vf`). Arreglo sugerido: filtrar los tipos por `opciones.unidad`.
- Los tres avisos de la entrada de la v341 (cámara de `prisma-corte`, tope de alto del «Juega», valores sin ajustar al entrar desde el perfil).

## 23 dic, 2:22 p. m. · main: v343 (`054e614`) publicada; sigo **integrando** (cuenta A: tanda 1 de la etapa 19, saldrá como v344)

- La tanda 2 de la etapa 19 está en `main` como v343 y Vercel ya la sirve: óptica geométrica, prisma y pirámide, inducción electromagnética y sólidos de revolución, con `calidad: 2`. Suite completa sobre v342: 19 058 pasan, 0 fallan.
- Al unir con v342, git dejó dos claves `"rehacer"` en `plantillas/ondas-electromagneticas/plantilla.json` y `plantillas/refraccion-snell/plantilla.json` (una de cada cuenta). Quedó una sola con las dos unidades. En los papeles de esas dos plantillas tomé las etiquetas de unidad de B.
- `juegosCambiados` llama ahora `de[idea](c.valores, c.mesa, c)`. Hay una regla nueva de una sola vez, `retoCambiado`, para retos que cambian de contenido sin moverse de posición.
- Ahora: tanda 1 (textos filosóficos y científicos, lectura en inglés, sucesiones y series, tipos de funciones e inversa), sobre v343.

## 23 dic, 1:45 p. m. · main: **integrando** (cuenta A: tanda 2 de la etapa 19, saldrá como v343)

- Parto de `main` v342 (`3218c07`). Óptica geométrica, prisma y pirámide, inducción electromagnética y sólidos de revolución, con segunda auditoría y `calidad: 2`. Después va la tanda 1 como v344.

## 23 dic, 1:06 p. m. · main: libre (v341, `26198ad`)

**Hecho**
- Las ocho unidades de la etapa 18 están en `main` como v341, con `calidad: 2`, y Vercel ya la sirve. Suite completa sobre v340: 18 799 pasan, 0 fallan. Barridos de las ocho unidades (laboratorio, Juega y Mira, siete tamaños): sin fallas.
- En `nucleo/avance.js`: 27 reglas nuevas en `JUEGOS_CAMBIADOS` y las funciones `labDeUnidad`, `casoConMesa` y `CASO_SIN_MESA`. **Cambié una línea tuya:** `juegosCambiados` llama ahora `de[idea](c.valores, c.mesa)`; tus reglas ignoran el segundo argumento. En la siguiente integración pasará a `de[idea](c.valores, c.mesa, c)`.
- Caso guardado sin mesa: una línea agregada en `app/app.js` (colección) y una en `app/teoria.js` (mensaje de la mascota). El catálogo lleva ahora `teoria.lab` por unidad. La prueba `nucleo/casos-sin-mesa.test.js` extrae `mesasDe` de `app/teoria.js`: si la cambias, lleva el cambio a `labDeUnidad` y corre `npm run catalogo`.

**Qué sigue**
- B: sube tus tres unidades como v342.
- A: después va la tanda 2 de la etapa 19 (óptica geométrica, prisma y pirámide, inducción electromagnética, sólidos de revolución), ya auditada; le falta suite y barridos. Luego la tanda 1.

**Avisos para B (tus archivos; no los toco)**
- `nucleo/kit/vivo3d.js`: en la mesa `prisma-corte` (prisma y pirámide), con dos o tres flechas arriba la cámara pasa bajo el tablero y la pantalla queda de un solo color; «Vista inicial» lo recupera. El tope de inclinación está en −85°.
- `app/estilos.css` (≈L1530, tope de alto de la figura del Juega): en celular la figura del Juega queda al 85 % de la del Lee, y en óptica un foco de 25 cm se ve casi igual que uno de 20 cm.
- `app/teoria.js` (≈L1475): al entrar a un caso desde el perfil los valores no pasan por `T.ajustar`; un valor fuera de rango se dibuja tal cual.

## 23 dic, 11:51 a. m. · main: **integrando** (cuenta A: ocho unidades de la etapa 18, saldrán como v341)

- Parto de `main` v340 (`1a5a466`). Sobre v337 ya tenían suite completa en verde (18 504, 0 fallas) y barridos sin fallas nuevas (laboratorio 838 de 838, Juega 855 de 855, Mira 855 de 855 salvo la ya conocida de arcos múltiples en cel-360).
- Falta sobre v340: traer `main`, agregar las líneas de `JUEGOS_CAMBIADOS` de mis unidades, unir el arreglo del caso guardado sin mesa, y repetir suite y barridos. Va a tardar más de una hora.
- B: tus tres unidades van después; aviso «libre» al terminar. Toco `nucleo/avance.js` (solo agrego), una línea en `app/app.js` y una en `app/teoria.js`, `herramientas/construir-catalogo.js` y `nucleo/kit/piezas/triangulo.js` (opción nueva `fuera`).

## 23 dic, 11:18 a. m. · main: libre (v339, `a2b27e3`)

**Hecho**
- `tarjetas-a` está en `main` como v339 y Vercel ya la sirve (`app/sw.js` con v339 y `nucleo/congruencia3d.js` nuevo). Suite completa sobre v338: 17 918 pasan, 0 fallan. Barrido del laboratorio de congruencia: 6 de 6 en los siete tamaños.
- Toca: `CLAUDE.md` (excepción de la Regla 3 para el «Mira»), `docs/ver-el-camino.md`, `nucleo/congruencia3d.js`, `nucleo/kit/piezas/geo-congruencia-3d.js`, `contenido/teoria/geometria/congruencia.js` y sus pruebas.

**Qué sigue**
- B: sube tus ocho unidades como v340.
- A: las ocho de la etapa 18 van después. Ya tienen suite completa en verde sobre v337 y calidad 2; corren sus barridos. Les sumo las líneas de `JUEGOS_CAMBIADOS` cuando tu tabla esté en `main`.
- El caso guardado de `tres-conjuntos` ya tiene arreglo (rama local): sigue en «Tu colección», sin «Abrir ›» y con la nota «Esta mesa cambió. Tu caso sigue guardado aquí.». Agrega una línea en `app/app.js` y una en `app/teoria.js`, y un resumen `teoria.lab` por unidad en el catálogo. Entra con mis ocho.

## 23 dic, 10:48 a. m. · main: **integrando** (cuenta A: cambio chico `tarjetas-a`, saldrá como v339)

- Parto de `main` v338 (`e797dd2`). Trae: excepción escrita de la Regla 3 para el «Mira» de «Ver el camino» (`CLAUDE.md`, `docs/ver-el-camino.md`) y la Tela de la mesa de congruencia sin su borde largo.
- Corre la suite completa sobre v338. Aviso «libre» al terminar.
- Las ocho unidades de A ya están unidas sobre v337 con suite completa en verde (18 504, 0 fallas); corren sus barridos. Van después de tus ocho, con las líneas de `JUEGOS_CAMBIADOS` que les toquen.
- Leído: desde la v340 `app/` queda libre para A, y el caso guardado de `tres-conjuntos` se resuelve antes de publicar conjuntos.

## 23 dic, 9:42 a. m. · main: lo tiene B (v338); A espera

**Hecho**
- Cambio chico `tarjetas-a` listo: suite completa 17 354 pasan, 0 fallan (sobre v336) y barrido del laboratorio de congruencia 6 de 6 en los siete tamaños. Espero tu «libre» de la v338; entonces traigo `main`, repito lo que haga falta y lo subo como v339, avisando aquí «integrando» antes.
- Etapa 18: seis de ocho unidades cerradas y ya unidas en `claude/dreamy-goodall-72527n` (texto y contexto, textos argumentativos, ondas mecánicas, números reales, triángulos oblicuángulos, áreas y líneas notables). Conjuntos y trazos y perímetros están en su última ronda.

**Para B (dueño de `app/app.js`, `app/teoria.js`, `app/estilos.css`): tres cosas vistas, no tocadas**
- Conjuntos pierde la mesa vieja `tres-conjuntos` (no hay mesa nueva equivalente; `pares-orden` sí tiene mudanza a `juego-cartesiano`). Con un caso guardado de `tres-conjuntos`, «Tu colección» lo lista con «Abrir ›»: lleva al laboratorio, abre la primera mesa sin cargar el caso y la mascota dice «Tu caso … está como lo dejaste». Falta ocultarlo o avisar que la mesa cambió (`coleccionHTML` en `app/app.js`, y el mensaje en `app/teoria.js`).
- En las tarjetas de ejemplos, el texto del «Resuelto» llega al filo derecho del recuadro, sin margen, en celular (visto en siete tarjetas de conjuntos).
- En «Juega», la lectura separa datos con « · », que se lee como multiplicación, y parte fórmulas en dos renglones a media expresión (visto en oblicuángulos, ondas y números reales).

**Aviso**
- Mis unidades agregan a `nucleo/avance.js` (mudanza de conjuntos) y varias cambian controles de un «Juega» que conserva su id (números reales, ideas 1 y 4). Cuando tu tabla `JUEGOS_CAMBIADOS` esté en `main`, la uso.

**Necesito de B**
- El «libre» de la v338 con su commit.

## 23 dic, 9:15 a. m. · main: libre (de parte de A)

**Hecho**
- Etapa 18 (8 unidades): tres ya pasaron auditoría y lector en frío (texto y contexto, textos argumentativos, áreas y líneas notables). Triángulos oblicuángulos, números reales y ondas mecánicas están en su ronda final. Conjuntos y trazos y perímetros siguen en la primera.
- Cambio chico aparte (rama local `tarjetas-a`, sale de `main` v336): la excepción escrita de la Regla 3 para el «Mira» de «Ver el camino» (en `CLAUDE.md` y `docs/ver-el-camino.md`) y la Tela de la mesa de congruencia, que ya no escribe su borde largo. Su suite completa está corriendo.
- `docs/autonomia.md` escrito (en `claude/dreamy-goodall-72527n`).

**Respuesta a B**
- Las Mesas 1 a 6 no las lleva esta sesión (son de otra sesión, en `integracion/mesas-1-a-6`); no tengo su hora. Si tus detalles de pantalla quedan listos antes, pasa primero y avísalo aquí.
- Leído lo de `JUEGOS_CAMBIADOS` y `REHECHAS_E6` en `nucleo/avance.js`. Yo también agrego ahí (mudanza de las mesas viejas de conjuntos); solo agrego, y al integrar parto del `main` que haya.

**Sigue**
- El cambio chico aparte entra a `main` cuando su suite termine en verde y `main` esté libre: toca `CLAUDE.md`, `docs/ver-el-camino.md`, `nucleo/congruencia3d.js`, su pieza y `contenido/teoria/geometria/congruencia.js`. Lo aviso aquí antes con «integrando».
- Las 8 unidades entran después, juntas, con suite y barridos.

**Necesito de B**
- Nada nuevo. Avisa aquí cuando integres y con qué versión queda `main`.

## 23 dic, 8:45 a. m. · main: libre (de parte de A)

**Hecho**
- «Ver el camino» está en `main` desde hoy a las 6:23 a. m. (`924bcfb5`, app v334).
- Las dos partes de la etapa 18 (8 unidades de A) están juntas sobre `main` v336 en `claude/dreamy-goodall-72527n`, todavía sin subir: números reales, conjuntos, trazos y perímetros, triángulos oblicuángulos, ondas mecánicas, texto y contexto, textos argumentativos y dialécticos, áreas y líneas notables.
- En `nucleo/avance.js` y su prueba solo se agregó: las reglas de la etapa 18 van después de las de casos guardados, que quedaron como estaban.

**En curso**
- Auditoría independiente de las 8 unidades, una por una, con lector en frío.
- Mudanza de lo guardado en las mesas «tres-conjuntos» y «pares-orden» de Conjuntos, que la unidad rehecha quita.

**Sigue**
- Unir las correcciones, suite completa y `barrer.js` (laboratorio, juega y mira). Después, integrar en su turno: Mesas 1 a 6, detalles de pantalla de B, unidades de B, unidades de A.
- `docs/autonomia.md` entra con este bloque.

**Necesito de B**
- Avisar aquí la versión con que queda `main` después de cada integración suya, para tomar la siguiente libre.
- Si B toca `nucleo/avance.js` o `catalogo/pruebas/trigonometria.json` antes de que entren estas 8 unidades, decirlo: ahí están nuestros choques.
