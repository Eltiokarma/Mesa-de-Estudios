# Etapa 15: decisiones (10 dic 2026)

**Estado actual: cerrada.** Las ocho unidades pasaron auditor y lector en frío, tienen `calidad: 2` y se integraron
a `main` (sección «Tercer tramo»). Lo que sigue a esa sección es el registro de cómo quedó el trabajo a medias antes.

Primer tramo: la etapa se detuvo a las 05:44 UTC del 10 de diciembre por orden de la coordinadora: se acababan los créditos. Solo
trabajaron los **constructores** (unos 40 minutos cada uno). **Ninguna unidad pasó por auditor ni por lector en frío,
ninguna tiene `calidad: 2` y nada se integró a `main`.** Todo está en la rama `claude/etapa-15`, en un commit WIP.

Lo que dice cada sección sale del reporte final de cada constructor. La sesión solo miró las capturas de Juega,
Predice y La regla de la idea 1 de siete unidades (falta química), en su primera versión. **La suite entera no se corrió.**

## Tercer tramo (10 dic, tarde): cerrada e integrada

Una sesión nueva retomó la etapa. Al arrancar, `npm run catalogo` y las cuatro pruebas compartidas dieron 10 fallas,
todas de unidades en obra (ítems de prueba de física, geometría, RM y álgebra; títulos largos de química).

Por unidad, un agente terminó el «Falta» de su sección y la auditó (no la había escrito; informe en
`rutinas/auditoria/<unidad>.md`). Después, un lector en frío por unidad miró solo las capturas
(`rutinas/frio/<unidad>.md`) y el mismo agente corrigió lo que señaló («Correcciones de la ronda 1»). Las ocho
cerraron con «Listo para integrar: sí», 0 problemas del validador con `calidad: 2`, 0 fallas de la regla del papel y
ninguna prueba que hubiera que invertir.

Lo grave que salió y se corrigió, en una línea por unidad:
- **Álgebra:** `pln-01` traía la respuesta en el enunciado y sus formas no eran paralelas; los Datos de la Predice 3
  regalaban el 36; rótulos sobre rectas (prueba nueva que lo mide).
- **Aritmética:** se hizo toda la fase que faltaba (propuesta, práctica `interes-descuento` con 18 tipos, `ids-01` e
  `ids-02` a la reserva, errores ID-*); un ejemplo afirmaba algo falso del vencimiento común («pesa más»); tasas de
  depósito hasta 10 % anual; fuga de forma en «Ahora tú»; tarjetas 13 y 16 que regalaban la respuesta.
- **Física:** distractores calculados con el atajo nC·cm cuyo valor explicado era falso; «En el mundo» de la pantalla
  táctil falso (el dedo baja la capacidad); `est-01`/`est-02` reescritos; figura de un ejemplo con una carga ajena al
  enunciado; flecha que adelantaba la Predice del campo; `condensadores` y `cargas-sistema` a `rehacer`.
- **Geometría:** `sim-01`/`sim-02` rehechos en otros contextos; 143 rótulos sobre trazos (ahora se acomodan solos, con
  prueba); Datos de «Ahora tú» que traían la fórmula; la cita de la NTS 051-MINSA salió (solo se halló en resúmenes);
  Brewster patentó el caleidoscopio en 1817, no el periscopio.
- **Química:** los ejemplos salían del banco de «Ahora tú»; ahora tienen banco propio (90 casos) sin cruces; fugas de
  forma en «despejar» y «afirmacion»; tres Mira con dibujo y texto de casos distintos; la cita de Oates salió.
- **RM:** `fs-01`/`fs-02` reescritos (repetían el generador; errores fuera del diccionario); «Ahora tú» repetía «Así se
  resuelve» (ahora reparten los casos); colores de luces y etapas que contradecían (etapas en tinta).
- **Verbal:** tres textos con dos respuestas posibles (hora sin «de la mañana»); fuga en la práctica (la correcta era
  la más larga 49 %) y en la idea 4 (la única opinión contraria); clave de los 104 textos releída a mano.
- **Trigonometría:** el panel de «En el mundo» de espaldas al Sol (daba α + β); Datos que regalaban el resultado; 34
  figuras con rótulos sobre trazos (prueba nueva); ropero «de fondo» imposible; siete casos con tan C = 1.

Las decisiones para Gerson de cada unidad están al final de su propuesta (`docs/etapa15/propuesta-<curso>.md`).
Pendientes que quedan para Gerson o para la app:
- «En el mundo»: varios se comprobaron solo con buscadores, porque la red de la sesión no abría las páginas (SBS,
  OpenStax, USGS, IKEA, EsSalud en parte). Cada informe de auditoría dice cuáles.
- Dibujos de prueba que piden encargo: la esferita que flota (física), el naipe, las manos y los planos del cubo
  (geometría), el foco de luces (RM).
- App: el deslizador escribe la unidad detrás del número («3 S/»); la burbuja de la idea 1 se corta en el carrusel.
- Verbal sigue sin prueba de curso (`cmp-01`/`cmp-02` sin usar).
- La herramienta de capturas a veces guarda «Cargando…» con la máquina cargada, y el md5 no lo detecta.

Integración: dos lotes sobre `origin/main` (Compatibilidad sola; luego las otras siete), un commit por unidad y uno de
lo compartido; `npm run catalogo`, las pruebas de las unidades y las compartidas, y la suite entera en verde antes del
push.

## Segundo tramo, cortado a los pocos minutos (léelo primero)

A las 05:45 UTC la coordinadora pidió seguir y los ocho constructores se reanudaron para terminar su lista de
«Falta». **Todos se cortaron a los pocos minutos por el límite del plan** (HTTP 429), sin mensaje final. Lo que
alcanzaron a escribir está en el segundo commit WIP y **nadie lo probó**: trátalo como edición a medias. Después del
corte solo se comprobó que las ocho unidades, `verificar.js` y `avance.js` cargan.

| Archivo cambiado en el segundo tramo | De quién | Qué parece ser (sin confirmar) |
| --- | --- | --- |
| `catalogo/pruebas/algebra.json`, `catalogo/pruebas/verificar.js` | álgebra | ítems `pln-01` y `pln-02` y su verificador, empezados |
| `catalogo/pruebas/geometria.json`, `catalogo/pruebas/verificar.js` | geometría | ítems `sim-01` y `sim-02` rehechos, empezados (los borradores siguen en `docs/etapa15/borradores/`) |
| `contenido/teoria/fisica/electrostatica.test.js`, `plantillas/fis-electro/generador.test.js` (nuevos) | física | las dos pruebas propias que faltaban; sin correr |
| `nucleo/kit/piezas/quim-equilibrio.js` y su prueba (nuevos), `contenido/teoria/quimica/equilibrio-quimico.js` | química | la pieza de la primera pantalla, empezada; puede no estar conectada del todo |
| `contenido/teoria/razonamiento-matematico/frecuencia-de-sucesos.js` y su prueba | RM | retoques; sin correr |
| `plantillas/compatibilidad/` (generador, prueba, casos) | verbal | el tercer texto por idea de la práctica, empezado |
| `app/datos/pruebas.json` | — | regenerado por algún agente; volver a correr `npm run catalogo` |

Aritmética y trigonometría no dejaron cambios en el segundo tramo. **Todo lo que dice «Falta» en cada sección de
abajo sigue pendiente**, salvo que el archivo de esta tabla lo resuelva y pase sus pruebas. Lo primero al retomar:
`npm run -s catalogo` y correr las pruebas propias de cada unidad y las compartidas, para ver qué quedó roto a medias.

## Estado por unidad

| Unidad | Ideas | Fase alcanzada | Carga | Validador con calidad 2 simulada | Listo para auditar |
| --- | --- | --- | --- | --- | --- |
| `algebra.programacion-lineal` | 5 completas | 1 a 5, sin ítems de prueba | sí | 0 problemas | sí, con faltantes |
| `aritmetica.interes-y-descuento` | 6 completas | 3 completa; 4 y 5 a medias | sí | 0 problemas | no: falta práctica y propuesta |
| `fisica.electrostatica` | 6 completas | 1 a 4; la 5 a medias | sí | 0 problemas | no: faltan sus dos pruebas propias |
| `geometria.simetria` | 4 completas | 1 a 5, sin ítems de prueba | sí | 0 problemas | sí, con pendientes |
| `quimica.equilibrio-quimico` | 6 completas | 1, 3, 4 y 5 en lo esencial | sí | 0 problemas | sí, con reservas |
| `razonamiento-matematico.frecuencia-de-sucesos` | 4 completas | 1 a 5 escritas | sí | 0 problemas | casi: repetir dos pruebas |
| `razonamiento-verbal.compatibilidad` | 4 completas | 5 casi cerrada | sí | 0 problemas | casi: correr `teoria.test.js` |
| `trigonometria.arcos-compuestos` | 5 completas | 1 a 5 escritas | sí | 0 problemas | casi: confirmar pruebas y recapturar |

## Cómo retomar

1. `git fetch origin claude/etapa-15` y trabajar sobre esa rama (o traer sus archivos a un árbol nuevo desde `main`).
2. `npm run -s catalogo` y después, **antes de nada**, las pruebas compartidas, que nadie vio en verde con todo junto:
   `npm run -s test:corto -- nucleo/avance.test.js catalogo/pruebas/pruebas.test.js contenido/teoria/teoria.test.js catalogo/catalogo.test.js`.
   Fallas conocidas al parar: `catalogo/pruebas/pruebas.test.js` fallaba por `aco-01` (nombra la plantilla
   `trig-compuestos`, que no existía todavía) y `teoria.test.js` tenía entre 4 y 7 fallas de unidades en obra.
3. Por unidad: terminar lo que falta (abajo), mirar las capturas de todas las ideas y seguir el flujo de siempre
   (`docs/metodo/unidad/cierre-delegado.md`: auditor, lector en frío, correcciones) antes de integrar.
4. Las marcas del avance y los prefijos de ítems ya están repartidos y varios ya están escritos: `PLN`, `IDS`, `EST`,
   `SIM`, `EQQ`, `FS`, `CMP`, `ACO`; ítems `pln-`, `ids-`, `est-`, `sim-`, `eqq-`, `fs-`, `aco-` (verbal no tiene prueba
   de curso, así que `cmp-01` y `cmp-02` no se usan).
5. Las partes fuente y los scripts de verificación de cada constructor estaban en el scratchpad de la sesión y no
   están en la rama (se pierden con el contenedor); lo que vale es lo que está en la rama.

## Álgebra · `algebra.programacion-lineal`

- **Hecho:** 5 ideas (`semiplano`, `region-factible`, `funcion-objetivo` nueva, `recta-de-nivel`, `casos-especiales`),
  cada una con todos sus momentos y 15 ejemplos. Hilo único: el carrito de emoliente y quinua. Pieza nueva `alg-region`
  (dibujo de prueba). Práctica `programacion-lineal-practica` (20 tipos, 20 casos, papel de 8). Avance `PLN` con su prueba.
- **Pruebas vistas en verde por el constructor:** la propia (10), la pieza (4), el generador (30), `avance.test.js` (88).
- **Falta:** ítems `pln-01` y `pln-02` con su verificador (la propuesta, decisión 8, los da por hechos: corregir o
  hacerlos); `ecuaciones-ancho.js`; capturas y revisión visual de las ideas 2 a 5, ejemplos y práctica; script aparte
  de las cuentas de los 75 ejemplos (el comentario del código dice que existe y no existe); medir fugas de forma.
- **Decisiones para Gerson** (`docs/etapa15/propuesta-algebra.md`): cinco ideas con `funcion-objetivo` nueva; un solo
  hilo (carrito); colores x naranja, y turquesa, Z violeta; cantidades enteras dentro de la idea 5, sin «supremo».
- **Sin verificar:** «En el mundo» de la idea 1 (mochila al 10 % del peso, EsSalud), octógonos (D. S. 012-2018-SA),
  los 3 puntos del fútbol, la dieta de Stigler y el alimento balanceado (FAO). Los códigos de error IGU, SOM, UNA y
  VIS figuran como «parcial» apoyados solo en la investigación previa.
- **Nota de la sesión:** idea 1 vista en captura (Juega y Predice), sin observaciones.

## Aritmética · `aritmetica.interes-y-descuento`

- **Hecho:** 6 ideas (`interes-simple`, `simple-compuesto`, `tasas`, `descuento`, `descuento-racional`,
  `vencimiento-comun`) con todos sus momentos y 15 ejemplos. Pieza nueva `arit-interes`. Avance `IDS` con su prueba.
- **Pruebas vistas en verde:** la propia y la pieza (34). `avance.test.js` y `teoria.test.js` quedaron **sin confirmar**.
- **Falta:** `docs/etapa15/propuesta-aritmetica.md` (**no se escribió**; el diseño está en la cabecera de la unidad);
  toda la práctica (generador con `TIPOS_POR_IDEA`, casos, papel; `interes` a «Más mesas» con `rehacer`; la ficha del
  catálogo sigue con `plantillas: ["interes"]`); ítems `ids-01` e `ids-02`; catálogo de errores ID-*; `cuentas.py`
  aparte; 5 avisos de `ecuaciones-ancho` («partida después de =»); capturas de las ideas 2 a 6.
- **Decisiones para Gerson:** seis ideas (entran interés simple y descuento racional, sale `presente-futuro` y el
  laboratorio); notación de academia (C, r %, t, I, M; Vₙ, Vₐ, D_c, D_r); capitalización continua solo como ejemplo
  de nivel 3.
- **Pendiente de la nota de la sesión:** tasas creíbles. Los juegos ya van de 2 a 10 %, pero en «Ahora tú» y en los
  ejemplos de las ideas 2 y 3 quedan depósitos al 20–40 %. También unificar «Depósito» y «Capital».
- **Para el auditor:** en varios tipos la correcta nunca es la mayor ni la menor, y en el tipo TEA es la más larga en
  49 % de los casos (fuga de forma). «En el mundo»: la frase «se informan como efectivas» (SBS) no se leyó en la fuente.

## Química · `quimica.equilibrio-quimico`

- **Hecho:** 6 ideas (`equilibrio-dinamico`, `kc-kp` que ahora es solo Kc, `cociente-q` nueva, `grado-reaccion`,
  `presiones-kp` nueva, `le-chatelier`), 15 ejemplos cada una, glosario de 15 términos. Práctica `equilibrio-practica`
  con motor propio (38 casos, papel de 8). Ítems `eqq-01` y `eqq-02` con verificador. Avance `EQQ` con su prueba.
- **Pruebas vistas en verde:** la propia (6), la práctica (13), la escena vieja, `avance.test.js`, `papel-reglas`.
- **Falta (importante):**
  - **Objetos de la primera pantalla:** no se dibujó la pieza `quim-equilibrio`; Lee usa cajas de partículas.
    Incumple el punto 1 del contrato. La propuesta (§4) todavía la nombra como si existiera.
  - **Ejemplos:** salen del mismo banco que «Ahora tú» (repiten casos, lección 8) y tienen títulos genéricos.
  - **«En el mundo»: ninguna fuente se verificó** (gaseosa, horno de cal, sarro, O₂ en Juliaca, Haber). La cita de
    Oates sobre la cal es de memoria.
  - `casos.json` se armó con el mismo recálculo que la prueba: no es un segundo camino.
  - Capturas: 7 de la idea 1, **sin mirar por nadie**. No se mandó el aviso de la idea 1. Sin `ecuaciones-ancho`.
- **Decisiones para Gerson** (`docs/etapa15/propuesta-quimica.md`): seis ideas; hilo N₂O₄ ⇌ 2 NO₂ con Kc = 0,36 a
  100 °C (antes K = 10 inventada); Kc y Kp en violeta, Q en tinta; «Kc» y «Kp» seguidos en la práctica; sin ecuación
  cuadrática ni van 't Hoff; la hemoglobina sale del Lee.
- **Aviso:** al parar, el constructor cortó su proceso de capturas con `pkill -f` acotado a su unidad, contra la regla.

## Razonamiento matemático · `razonamiento-matematico.frecuencia-de-sucesos`

- **Hecho:** 4 ideas (`toques-e-intervalos`, `tomas-cada-t`, `turnos-mcm`, `ciclos-y-residuo`), 15 ejemplos cada una.
  Pieza `rm-sucesos`. Práctica `rm-sucesos-ideas` (8 tipos, 8 casos, papel de 8). Ítems `fs-01` y `fs-02` con
  verificador. Avance `FS` con su prueba. `teoria.test.js` pasó con la unidad completa (antes de un cambio menor).
- **Falta:** volver a correr `frecuencia-de-sucesos.test.js` (se corrigieron 2 fallas de la prueba misma y no se
  repitió) y `catalogo/pruebas/*.test.js`; `npm run catalogo`; capturas de las ideas 2 a 4; `ecuaciones-ancho`; medir
  fugas de forma; corregir la propuesta (§7 y decisión 3 dicen 16 tipos y que `rm-ciclos` sale; son 8 y se queda).
- **Decisiones para Gerson** (`docs/etapa15/propuesta-razonamiento-matematico.md`): cuatro ideas; sale «Sumar las
  campanadas del día»; las pastillas quedan como conteo, sin consejos; la unidad ya no trae laboratorio; `rm-ciclos`
  se queda y `traslados-sucesos` va a `rehacer`. En `plantillas/traslados-sucesos/papel.json` repartió p1–p7 a esta
  unidad y p8–p10 a Traslados: revisar.
- **Sin verificar:** «En el mundo» de la idea 4 (años de Mundial).
- **Nota de la sesión:** la Predice 1 dejaba contar la respuesta en el dibujo; el constructor dice que ya la corrigió
  (con prueba), pero la captura nueva no se miró.

## Razonamiento verbal · `razonamiento-verbal.compatibilidad`

- **Hecho:** 4 ideas (`cuatro-casillas`, `choque-implicito` nueva, `alcance` nueva, `idea-principal`), 15 ejemplos
  cada una, glosario de 11 términos, laboratorio de 4 mesas. Práctica `compatibilidad` (dos tipos por idea, 16 casos,
  papel de 8). Avance `CMP` con su prueba. Fugas de forma medidas por idea, dentro del azar ± 10 (± 15 en la práctica).
- **Pruebas vistas en verde:** la propia (39), el generador (25), `avance.test.js` (84).
- **Falta:** correr `teoria.test.js`; capturas de las ideas 2 a 4; `ecuaciones-ancho`; **releer la clave de los 104
  textos contra cada texto** (se generó desde la unidad: el auditor debe rehacerla leyendo); la práctica tiene 2
  textos por idea (Inferencias tiene 3).
- **Decisiones para Gerson** (`docs/etapa15/propuesta-razonamiento-verbal.md`, §10): «compatible» en el sentido del
  examen (lo que el texto respalda; lo que no menciona queda «sin decidir»), con `local: true` en el glosario porque
  Eliminación de oraciones lo define distinto; cuatro ideas; «algunos» como «uno o más»; sin ítems `cmp-`.
- **Sin verificar:** los días de Venus (243 y 225) y la frase de Darwin sobre el ojo (se cuenta sin citarla).
- **Nota de la sesión:** idea 1 vista en captura, sin observaciones.

## Física · `fisica.electrostatica`

- **Hecho:** 6 ideas (`electrizacion`, `coulomb`, `campo` nueva en lugar de `campo-uniforme`, `campo-potencial`,
  `serie-paralelo`, `energia-condensador`), 90 ejemplos, glosario, 2 mesas de laboratorio. Pieza nueva `fis-electro`.
  Práctica `fis-electro` (12 tipos, 18 casos verificados aparte en Python, papel de 8). Ítems `est-01` y `est-02` con
  verificador. Avance `EST` con su prueba.
- **Falta (importante):**
  - `plantillas/fis-electro/generador.test.js` **no existe**, y `plantilla.json` lo nombra en `"pruebas"`: crearlo o
    quitar esa línea.
  - `contenido/teoria/fisica/electrostatica.test.js` (prueba propia) **no se escribió**: las cuentas de los 90
    ejemplos están hechas a mano, sin recálculo independiente.
  - `teoria.test.js` corrió con 2 fallas: una de trigonometría y **otra sin identificar** (puede ser de esta unidad).
  - Sin correr tras los últimos cambios: la prueba del avance, `pruebas.test.js`, `npm run catalogo`, las reglas del
    papel (`condensadores` y `cargas-sistema` siguen en la ficha y pueden fallar `papel-datos`) y `fis-electro.test.js`.
  - Capturas: solo la idea 1 y parte de la 2. `ecuaciones-ancho` sin correr (las reglas 4 y 6 llevan tres ecuaciones
    en una fila). Fugas de forma sin medir. La propuesta (§6) dice tres tipos por idea y son dos.
- **Decisiones para Gerson** (`docs/etapa15/propuesta-fisica.md`, §9): el campo tiene idea propia antes del potencial;
  los conductores no tienen idea propia; cargas en nC y distancias en cm (los μC a 3 cm de antes daban 40 N entre dos
  bolitas); ΔV para el voltaje y V solo para el potencial de un punto; E en tinta y V en violeta.
- **Sin verificar:** los seis «En el mundo» (abejorros, agua y sal, chispa en el aire, alfombra, pantalla táctil,
  desfibrilador).
- **Nota de la sesión:** idea 1 vista en captura (Predice y regla), sin observaciones.

## Trigonometría · `trigonometria.arcos-compuestos`

- **Hecho:** 5 ideas (`seno-suma`, `coseno-diferencia` nueva, `tangente-suma`, `tres-angulos`, `una-sola-onda`), 15
  ejemplos cada una. Práctica `trig-compuestos` (15 tipos, 30 casos con juez aparte, papel de 8). Ítems `aco-01` y
  `aco-02` con verificador. Avance `ACO` con su prueba. `trig-identidades` deja la unidad (su fila sale de
  `nucleo/repaso-tipos.js`); `identidades-trig` y `trig-angulos-verticales` van a `rehacer`.
- **Pruebas vistas en verde:** la propia (12 de 13; la 13.ª esperaba los ítems `aco-`, ya escritos, sin repetir) y la
  práctica (11).
- **Falta:** confirmar `teoria.test.js`, `avance.test.js`, `repaso-tipos.test.js`, `pruebas.test.js` y las pruebas de
  las tres plantillas tocadas; `ecuaciones-ancho`; fugas de forma en la teoría; sección «Estado al cierre» de la propuesta.
- **Nota de la sesión (rótulos encimados):** en la idea 1, «α» pisaba el trazo de la altura y los productos
  «cos α sen β» y «sen α cos β» pisaban el aro y una canastilla. El constructor dice que lo corrigió (sin rueda detrás
  en Mira y regla de las ideas 1 y 2), pero **no recapturó ni escribió la prueba que mide rótulos contra trazos**.
- **Decisiones para Gerson** (`docs/etapa15/propuesta-trigonometria.md`): cinco ideas; colores por dirección (ángulos
  carmín, sen y tan naranja, cos turquesa); la idea 5 cambia de dos ondas al ropero y su diagonal, con el mismo id;
  banderín y ropero dibujados con segmentos, sin pieza nueva ni marca `data-prueba`.
- **Sin verificar (de memoria):** CORDIC (Volder 1959), Regiomontano 1471, Dase 1844, el panel solar en Juliaca y el
  ropero de 236 cm bajo un techo de 244 cm (la más dudosa).

## Geometría · `geometria.simetria`

- **Hecho:** 4 ideas (`simetria-axial`, `simetria-central`, `dos-reflejos` nueva, `simetria-plano`), 15 ejemplos cada
  una, glosario de 22 términos. Práctica `geo-simetria` (3 tipos por idea, 16 casos verificados aparte, papel de 8).
  La escena vieja `simetria` va a `rehacer`. Tema nuevo en el catálogo: «Composición de dos reflexiones». Avance
  `SIM` con su prueba.
- **Pruebas vistas en verde:** la propia (10), la práctica, `avance.test.js` (81).
- **Falta:**
  - **Ítems `sim-01` y `sim-02`: no están en el árbol.** `sim-01` fallaba la prueba del banco (un distractor, 8 km,
    copiaba un número del enunciado) y el constructor los retiró al parar. Sus borradores quedaron en
    `docs/etapa15/borradores/` (`geometria-pruebas-con-sim.json` y `verificar-bloque-sim.js`). El generador conserva
    `PRUEBA = { 'sim-01': 'rio', 'sim-02': 'planos' }`.
  - Capturas de las ideas 2, 3 y 4 nuevas y de los ejemplos: no hay, nadie las miró. `ecuaciones-ancho` sin correr.
    Letra correcta y fugas de forma sin medir con script.
- **Decisiones para Gerson** (`docs/etapa15/propuesta-geometria.md`, §9): cuatro ideas (quedan fuera punto y recta en
  el espacio y cuerpos con marcas); idea y tema nuevos de dos reflejos; objetos esquemáticos con `geo-figura`, sin
  pieza nueva; colores original naranja, referencia turquesa, imagen violeta (la mesa 3D `planos-3d` sigue en verde y
  naranja porque los pone la pieza compartida `geo-simetria-3d`); ejemplos de nivel 3 sin alternativas A–E.
- **Sin verificar:** la norma del MINSA sobre «AMBULANCIA» al revés (el texto ya dice «cita por verificar»), los
  naipes de dos cabezas y el periscopio (Brewster 1817).
- **Nota de la sesión:** en la idea 1 pedí presentar «eje» antes de que reemplace a «doblez» y darle aire al rótulo
  P(5; 1); el constructor dice que lo aplicó, sin captura nueva.

## Pendientes comunes y de la app

- **Ningún «En el mundo» de la etapa está verificado del todo** en su fuente; cada sección lista los suyos.
- Ninguna unidad corrió `herramientas/ecuaciones-ancho.js` hasta el final ni midió fugas de forma en la teoría
  (salvo verbal).
- `catalogo/pruebas/verificar.js`, `nucleo/avance.js` y `nucleo/avance.test.js` tienen los bloques de varias unidades
  a la vez: al integrar por unidad, usar `herramientas/integracion/`.
- `app/sw.js` no se tocó: `VERSION` se sube al integrar.
- Verbal no tiene prueba de curso (`catalogo/pruebas/razonamiento-verbal.json` no existe): decidir si se crea.
