# Propuesta: «Inferencias» (`razonamiento-verbal.inferencias`)

3 dic 2026 · Etapa 14 del plan de calidad · Rama «Comprensión de lectura», después de Resumen y síntesis y antes de
Compatibilidad y Extrapolación (que la requieren). Encargo: `docs/metodo/unidad/etapa-delegada.md` y
`docs/metodo/unidad/lecciones-e10-e11.md` (criterio delegado: nada espera el visto bueno de Gerson; la sección 10 dice
qué se decidió y qué se descartó). Modelo de unidad terminada: `resumen-y-sintesis` (su forma de evitar fugas y su juez
de la práctica), con `docs/etapa13/propuesta-razonamiento-verbal.md` como modelo de este documento.

Leído: CLAUDE.md, `docs/plan-calidad.md` §3, `docs/metodo/unidad/` (etapa delegada, lecciones, reglas del validador),
la teoría anterior de la unidad (v0.2.0, tres ideas), su ficha del catálogo, la plantilla `lectura-verbal`, el informe de
ideas erróneas del curso, la investigación de ChatGPT (`docs/investigacion/etapa14/razonamiento-verbal.inferencias.md`,
por verificar), las preguntas de San Marcos (`docs/datos/admision-unmsm.csv`) y la unidad, la práctica y la prueba de
Resumen y síntesis.

**Lo que pregunta la admisión, en corto.**
- **San Marcos** pregunta «se infiere del texto», «se puede concluir», «el texto da por supuesto» y «la intención del
  autor». Las trampas anotadas son las fronteras de esta unidad: la opción que repite lo dicho, la que solo podría
  pasar, la que contradice, la que vuelve segura una conclusión probable, la que lee una regla al revés y la que toma
  una parte o el tema por la intención.
- **UNI:** la ficha pone la unidad en la semana 17. No hay examen de verbal de la UNI en el repo: su forma va como
  hipótesis, como en las unidades anteriores.
- **Errores con respaldo:** RV3, RV6, RV7, RV8, RV9, RV11, RV13, RV33 y RV34. Los dos sin estudio (volver segura una
  conclusión probable y leer la regla al revés) se anotan con RVR2 y RVR3, los mismos códigos y el mismo sentido que
  estrenó Resumen y síntesis. No hacen falta códigos nuevos.

## 0. Diagnóstico de la teoría anterior (v0.2.0) contra el contrato

- Tres ideas (necesaria o probable, implícito, intención). Faltaba lo primero que pide la pregunta de examen: separar
  lo que el texto **dice**, lo que **se infiere**, lo que solo es **posible** y lo que lo **contradice**.
- Los juegos usaban una pieza vieja de fragmentos con «Prueba con»; no tenían misión con una sola respuesta ni lectura
  en vivo con colores de lectura.
- Sin «Lee», sin «En el mundo», sin glosario por idea y con pocos ejemplos. La práctica era solo el banco de
  `lectura-verbal`, sin generador por idea.

## 1. Las ideas en orden

1. **Dicho, inferido, posible o contradicho** (`dicho-o-inferido`, nueva). Frente a un texto, una frase puede estar
   escrita, inferirse (no está escrita, pero las oraciones la obligan), ser solo posible o chocar con él. Solo la
   segunda es una inferencia.
2. **Segura, probable o sin respaldo** (`necesaria-probable`). Regla para todos más un caso: segura. Casos repetidos:
   probable. La regla no se lee al revés.
3. **Lo que se da por supuesto** (`implicito`). «Otra vez», «ya no», «todavía», «también», «dejó de», «por fin»
   cargan lo implícito; se saca sin agregar nada. A veces no hay nada implícito.
4. **La intención sale del todo** (`intencion-global`). Se infiere juntando las partes, mirando a quién habla y cómo
   cierra; una parte sola, el tema o una opinión citada no son la intención.

## 2. La primera pantalla de cada idea («Lee»)

Una figura con el texto del juego y dos tarjetas: qué es la idea en una frase y qué mirar al jugar. Ninguna adelanta la
respuesta de «Predice» (lo comprueba la prueba propia, R1).

## 3. La misión de «Juega»

Todas con la pieza `rv-soporte` (paleta de lectura i/o/f, oraciones con fondo).
- Idea 1, aviso del corte de agua: elegir una de cuatro conclusiones; el aviso marca qué oraciones la sostienen. Misión:
  la que no está escrita pero el aviso obliga (A).
- Idea 2, aviso del taller de robótica: elegir conclusión y tapar una oración. Misión: la conclusión del polo con la
  oración de Ana tapada (cae). Una sola combinación de la rejilla la cumple y no se cumple al empezar.
- Idea 3, mensaje sobre Kevin: cambiar una palabra («otra vez», «como siempre», «por primera vez», ninguna). Misión:
  la que supone que antes llegaba a tiempo.
- Idea 4, aviso del parque: marcar una parte o el aviso entero. Misión: la parte que dice qué se pide.

## 4. La predicción de cada idea (sin Datos)

1. Aviso de la biblioteca: ¿qué se infiere? (la correcta junta dos oraciones; las otras repiten, agregan o chocan).
2. Aviso de la cooperativa de Cabana: «Marta vende quinua». La correcta es «no se sabe»: la regla no se lee al revés.
3. Mensaje de la tía Rosa: «Daniel **también** ingresó». Lo implícito: alguien más ingresó.
4. Texto de una vecina en el periódico mural: la intención es pedirle al alcalde luz para la calle.

## 5. Qué es «dato» en esta unidad y qué no se da

El texto es el dato. Los Datos de cada ejercicio dan las definiciones de la idea (dicho, se infiere, posible; segura y
probable; explícito e implícito; intención y sentido global), nunca la respuesta ni consejos.

## 6. Colores y símbolos

Solo la paleta de lectura (turquesa, naranja, violeta), siempre con fondo; `letras: {}`. Las oraciones van numeradas.

## 7. Ejemplos resueltos (15 por idea)

Sesenta textos propios, de Puno y alrededores (Juli, Ilave, Taquile, Amantaní, Capachica, Ayaviri, Sillustani,
Cabana), en tres niveles. Cada alternativa incorrecta dice por qué falla contra el texto. «Así se resuelve» reparte la
letra correcta: cada letra sale 3 o 4 veces en sus 16 hojas, y las hojas de nivel 3 no repiten letra en el mismo
lugar entre ideas.

## 8. Práctica, códigos y datos del mundo

- **Plantilla nueva `plantillas/inferencias/`** (formato predicciones). Doce textos (tres por idea, ninguno de la
  teoría), dos tipos por idea (nivel 2 y nivel de examen), cuatro trampas por texto con su familia y su código. Papel de
  8 problemas con `datos` (`papel.json`, armado con `node herramientas/papel-generador.js inferencias`).
- **Juez aparte:** `CLAVE` en `generador.test.js`, escrita leyendo cada texto. `casos.json` (16 casos) sale de ese
  juez, no de la marca del generador.
- **Fugas medidas** (1500 semillas por idea): la más larga, la más corta, la que más y la que menos repite el texto, la
  que trae conector, la que dice «probable», «no se sabe» o «nada», «antes» o «ya», la que pide y la que informa. Todas
  entre el azar − 10 y el azar + 10 (azar 22 %; los valores quedaron entre 14 % y 27 %). Lo mismo mide la prueba de la
  teoría sobre todos los ejercicios de la unidad.
- **Códigos:** RV3, RV6, RV7, RV8, RV9, RV11, RV13, RV33, RV34, RVR2 y RVR3 (todos ya en `codigos.json`).
- **En el mundo:** «sin azúcares añadidos» no quiere decir «sin azúcar» (Reglamento CE 1924/2006); los cisnes negros
  (Juvenal; De Vlamingh, 1697); Bingham y Machu Picchu en 1911 («descubrió» da por supuesto que nadie lo conocía:
  familias en los andenes, inscripción de Lizárraga de 1902); la Nueva corónica de Guamán Poma como carta al rey.
- **Historia:** Grice, conferencias de Harvard de 1967 (implicatura), con la Stanford Encyclopedia como fuente.
- **Laboratorio:** cuatro mesas, una por idea, con el juego sin la misión y tres retos cada una.

## 9. Lo que se corrigió en las unidades verbales anteriores y aquí se evita desde el principio

- Ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10, en la unidad y por idea (auditoría del
  3 dic): la correcta a veces es la más larga o la más corta, y a veces la que más o menos repite.
- La correcta de la idea 2 no siempre es la que dice «probable», ni la de la idea 3 la que dice «antes»; hay ítems donde
  la correcta es «no se sabe» o «nada» y trampas que también lo dicen.
- En la idea 4 hay correctas que informan y trampas que piden, para que «la que pide» no acierte sola.
- El glosario no trae la respuesta de ninguna predicción (ni la sala A, ni Marta, ni «también», ni la calle sin luz).

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cuatro ideas, una nueva (dicho o inferido).** Elegida: abrir con la frontera entre lo escrito, lo inferido, lo
   posible y lo que choca, porque es la base de las otras tres y de Compatibilidad. Descartada: dejar las tres ideas de
   la versión anterior.
2. **Machu Picchu en «En el mundo» de la idea 3.** Eliminación de oraciones también nombra Machu Picchu, pero por otro
   hecho; aquí el dato es la palabra «descubrió» y lo que da por supuesto. Descartada: otro ejemplo menos conocido.
3. **La correcta a veces es la más larga o la más corta.** La lección 10 de `etapa-delegada.md` dice «nunca»; la
   auditoría del 3 dic (prueba de Resumen y síntesis) pide que esté entre el azar − 10 y el azar + 10, porque «nunca»
   también se aprovecha. Se siguió la auditoría. Conviene corregir la lección 10.
4. **RVR2 y RVR3 reutilizados** con el mismo sentido que en Resumen y síntesis (volver certeza una posibilidad, invertir
   la relación). No se crearon códigos.
5. **Marcas de avance `prediccionINF` y `estudiadaINF`.** `IF` ya era de Identidades fundamentales.
6. **«pista» con `local: true` en el glosario.** Sentido contextual ya la define como la parte que decide una acepción;
   aquí es la oración que sostiene una inferencia.
7. **Fuentes de «En el mundo» e «Historia» verificadas solo por búsqueda.** Desde la sesión no se pudieron abrir varias
   páginas (el proxy no resolvía sus dominios); se usaron los resúmenes de búsqueda de las fuentes citadas.
8. **Práctica en una plantilla nueva (`inferencias`).** `lectura-verbal` sigue sirviendo a la unidad, pero la unidad
   entra en su lista `rehacer` y va a «Más mesas del tema», como las unidades anteriores.
9. **Sin ítems nuevos para la prueba del curso:** razonamiento verbal no tiene prueba en `catalogo/pruebas/`.

## Cierre delegado (3 dic 2026)

Auditoría en `rutinas/auditoria/razonamiento-verbal.inferencias.md` y lector en frío en
`rutinas/frio/razonamiento-verbal.inferencias.md`. Lo que cambió respecto de esta propuesta:

- Las fugas de la práctica se miden también en palabras (en letras daban bien; en palabras, la más corta acertaba hasta
  el 45 %). Se reescribieron correctas y trampas de los doce textos y la prueba de fugas mide las dos cosas.
- «En el mundo» 1 pasa de un jugo a una compota: desde la Directiva 2012/12/UE los jugos no llevan «sin azúcares
  añadidos». Machu Picchu cita la inscripción «Lizárraga 1902» y Guaman Poma se cuenta como carta al rey.
- «Ilave» pasa a otros lugares de Puno (se leía «llave»), «octubre seco» pasa a «junio seco» y el simulacro numera las
  preguntas 11 a 19, como las tarjetas.
- Para que Gerson revise: Mario, Pedro y Abel siguen nombrados en avisos públicos; en intención, dos de los tres textos de
  la práctica cierran con un pedido (la que pide acierta el 38 %); y la definición de «deducir» de Sentido contextual
  choca con «dicho: con esas u otras palabras».
