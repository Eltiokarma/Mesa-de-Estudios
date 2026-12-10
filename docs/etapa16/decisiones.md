# Etapa 16: decisiones y estado

**Estado actual (10 dic 2026, noche): cerrada.** Las ocho unidades pasaron auditor y lector en frío, tienen `calidad: 2`
y se integraron a `main` en dos lotes (sección «Segundo tramo»). Lo que sigue a esa sección es el registro del trabajo a
medias de antes.

## Segundo tramo (10 dic, tarde y noche): cerrada e integrada

Una sesión nueva retomó la etapa. Por unidad trabajaron tres agentes distintos:
1. Un constructor terminó el «Falta» de su fila.
2. Un auditor la revisó, sin haberla escrito (`rutinas/auditoria/<unidad>.md`).
3. Un lector en frío miró solo las capturas (`rutinas/frio/<unidad>.md`), y el auditor corrigió lo que señaló
   («Correcciones de la ronda 1»).

Las ocho cerraron con «Listo para integrar: sí», 0 problemas del validador con `calidad: 2` y la regla del papel sin
fallas. Antes de cada auditor, la sesión rehízo las predicciones de cada unidad.

**Integración.** Se hizo en un worktree desde `origin/main`, en dos lotes:
- **Lote 1:** Mezclas, Extrapolación, Tablas y gráficos, Circuitos y Números complejos. Entró a `main` en 879cf61, con
  merge de la etapa 15, que había subido antes, y con VERSION v324. Suite entera: 15 697 en verde.
- **Lote 2:** Ácidos y bases, Rectas y planos y Ángulo doble, con VERSION v325.

En el merge, los JSON de pruebas se juntaron por estructura: los errores y la reserva de las dos etapas. Los bloques de
`avance` y `verificar` se volvieron a insertar con `herramientas/integracion/`, porque la unión de texto cortaba los
cierres. Se invirtió una prueba que exigía la falta de la marca (`geometria-del-espacio.test.js`).

Lo grave o medio que salió y se corrigió, una línea por unidad:
- **Álgebra (Números complejos):**
  - «En el mundo» decía que la corriente de 60 Hz «cambia de sentido 60 veces por segundo».
  - El Lee de las ideas 3 y 6 resolvía la misión.
  - Los Datos de dos ejemplos traían el paso.
  - z̄ cambiaba de color entre momentos.
  - El juego de la idea 4 tenía los rótulos encimados.
- **Aritmética (Mezclas):**
  - El juego de la idea 3 adelantaba la Predice; ahora es quinua de S/ 9 y S/ 15, meta S/ 13.
  - Las jarras no mostraban los litros.
  - Había concordancia mal en lo generado y «S/» suelto al final del renglón.
  - El lector no reconocía el bidón (parecía maleta) ni los metales (todos del mismo gris); se redibujaron.
- **Física (Circuitos):**
  - Letras sin presentar (J, A de área, ρ, α).
  - Distractores cuyo valor no salía de su error.
  - Datos que regalaban el paso.
  - Dos pilas de linterna que marcaban 12 V; ahora es una batería de bloque.
- **Geometría (Rectas y planos):**
  - El ejemplo 3.14 tenía dos respuestas.
  - Una regla del diedro era falsa en general.
  - El juego de la idea 2 adelantaba la Predice.
  - Las figuras del triedro y del diedro dejaban medir la respuesta.
  - Rectas cruzadas repetía el mismo problema tres veces.
  - «Cruzar» se usaba por «cortar».
- **Química (Ácidos y bases):**
  - Seis «[object Object]» en tres reglas. El validador no los vio; ahora los busca una prueba propia.
  - Partículas encimadas en las lupas.
  - Los Datos de la Predice 5 traían los moles.
  - La Predice 2 era demasiado justa; ahora es acético de 0,5 mol/L.
  - Un solo naranja para seis variables.
- **RM (Tablas, gráficos y suficiencia):**
  - La correcta era la menor en el 91 % de los casos de «Ahora tú» y de la práctica; ahora lo es como máximo en el 40 %.
  - Suficiencia se adivinaba sin resolver.
  - La regla de suficiencia se contradecía.
- **Verbal (Extrapolación):**
  - La regla de la idea 3 contradecía cinco claves.
  - «En el mundo» de la idea 1 decía algo falso de la papa en la caja.
  - Dos claves no eran la única defendible.
  - La correcta era la más corta en las cuatro Predice.
- **Trigonometría (Ángulo doble, mitad y triple):**
  - Los ejercicios del ángulo mitad daban solo el cuadrante de x; ahora dan el intervalo.
  - Datos que regalaban raíces y valores notables.
  - La letra «a» tenía dos sentidos; pasó a «u».
  - Solo 1 de 75 ejemplos traía figura; ahora son 17.

Decidido por la sesión al integrar (Gerson revisa después): los problemas p1, p2, p4 y p9 del papel de
`trig-identidades` estaban marcados de «Suma y diferencia de ángulos», que la etapa 15 sacó de esa plantilla. Se
resuelven con ángulo doble y degradación, así que pasaron a «Ángulo doble, mitad y triple».

Pendientes para Gerson o para la app:
- **«En el mundo».** Varios se comprobaron solo con buscador, porque la red de la sesión no abre esas páginas: IGP
  (Sabancaya), INEI (Puno), NOAA, Osinergmin (kWh, que queda aproximado), la pila AA y OpenStax. Cada informe de
  auditoría dice cuáles.
- **Dibujos de prueba:**
  - linterna, foco de rosca y batería de bloque (física);
  - molinete, aspersor y radar (álgebra);
  - bidón, jarras y lingotes (aritmética);
  - foco, viga y puente (geometría);
  - lámpara y aspersor (trigonometría).
- **La app:**
  - En las tarjetas de nivel 2 y 3 de verbal, las alternativas salen antes del texto.
  - El círculo de la idea 1 sale cortado en la fila de ideas.
  - «mol/L» se parte en «mol /L» cuando «mol» es término del glosario.
  - El validador común debería exigir texto en la regla y en su condición, para atrapar los «[object Object]».
- **Verbal:** la trampa con palabra absoluta casi nunca es la correcta (9,5 % en Extrapolación), igual que en Inferencias.
- **Física:** la mesa «Focos en serie o en paralelo» del laboratorio deja ver lo que pregunta la Predice 3; se llega a
  ella con un toque.
- **Álgebra:** la unidad quedó sin mesa de laboratorio.
- **Aritmética:** el ítem ari-22 sigue diciendo «alcohol de 60° de farmacia».

Las decisiones de cada unidad están al final de su propuesta (`docs/etapa16/propuesta-<curso>.md`).

## Primer tramo (registro)

Estado al 10 dic 2026 por la mañana: a medias, en WIP en la rama `claude/etapa-16`, sin nada en `main`.

Los ocho constructores (fase 1 del método delegado, `docs/metodo/unidad/etapa-delegada.md`) trabajaron unos 40 minutos y
se cortaron a la vez por el límite de uso del plan, hacia las 05:47 UTC. Ninguna unidad llegó al auditor ni al lector en
frío, ninguna tiene `calidad: 2` y la suite entera no se corrió. Gerson decidió pasar la etapa a otra sesión.

Lo que sí está: las ocho unidades rehechas en borrador, con todas sus ideas y 15 ejemplos por idea, y sus propuestas en
`docs/etapa16/propuesta-<curso>.md`. Con todo el árbol, `npm run -s catalogo` arma sin error (158 unidades, 301 plantillas).

## Retomada (10 dic, sesión nueva)

Una sesión nueva retomó la etapa sobre esta rama. Lanzó ocho constructores, uno por unidad, para terminar lo de la columna
«Falta». Después vienen el auditor (`cierre-delegado.md`), el lector en frío y la integración por lotes. Los encargos
comunes viven en el scratchpad de la sesión: `fin-comun.txt` es el del constructor, `aud-comun.txt` el del auditor y
`lec-comun.txt` el del lector. Se armaron desde `etapa-delegada.md`, `cierre-delegado.md` y `lector-delegado.md`, y se les sumaron las reglas del encargo de
la etapa.

## Estado de cada unidad

«Reportó» quiere decir que el constructor alcanzó a mandar su estado (y lo dejó en «Estado al parar (10 dic)» de su
propuesta). Las tres que no reportaron se cortaron en plena obra: su estado sale del mapa de la unidad, no de un reporte.

| Unidad | Marca · ítems | Fase | Hecho | Falta |
| --- | --- | --- | --- | --- |
| `algebra.numeros-complejos` | NC · nc | Constructor, sin reporte | 6 ideas con 15 ejemplos (forma-binomica, por-i-gira, conjugado-modulo, polar, raices, regiones); propuesta | Todo sin verificar: no se sabe si tiene práctica, avance, ítems ni prueba propia. Revisar el árbol, simular el validador, y seguir con auditor y lector |
| `aritmetica.mezclas-y-aleaciones` | MZ · mz | Constructor, reportó (fin de fase 5) | 6 ideas con 15 ejemplos (precio-medio, concentracion, aspa, retirar-reponer, venta, quilates), sin alcohol; práctica `plantillas/mezclas-y-aleaciones/` (12 tipos, casos verificados aparte); pieza `nucleo/kit/piezas/arit-mezcla.js`; idea 1 revisada por la sesión, sin notas | Validador simulado: «1 quilates» en la idea 6 (texto crudo). La prueba del generador exige 4 alternativas y el generador da 4 o 5. Bloque `prediccionMZ`/`estudiadaMZ` en el avance y su prueba; ítems mz-01 y mz-02; plantilla nueva en la ficha y `rehacer` en `mezclas` y `porcentajes-planteo`; pruebas propias de la unidad y de la pieza; capturas de las ideas 2 a 6; auditor y lector |
| `fisica.corriente-y-circuitos` | CIR · cir | Constructor, reportó | 6 ideas con 15 ejemplos; glosario de 21 términos; prueba propia 8 de 8; pieza `nucleo/kit/piezas/fis-electrico.js`; avance `prediccionCIR`; validador simulado sin problemas. Nota de la sesión aplicada: el título de la idea 1 ya no dice «no se gasta» | Práctica nueva por idea (`plantillas/fis-circuitos` no existe) y su lugar en la ficha; ítems cir-01 y cir-02; laboratorio (se quitaron las tres mesas viejas); correr `fis-electrico.test.js`, `avance.test.js` y `teoria.test.js`; `ecuaciones-ancho.js`; capturas de las ideas 2 a 6; verificar «En el mundo»; auditor y lector |
| `geometria.geometria-del-espacio` | GE · ge | Constructor, reportó | 6 ideas con 15 ejemplos; práctica `plantillas/geo-rectas-planos/` (18 tipos, prueba 6 de 6); avance `prediccionGE`; ítems ge-01 y ge-02 escritos; validador simulado sin problemas | Prueba propia de la unidad (no existe). Las cuentas de los 90 ejemplos, «Ahora tú» y «Así se resuelve» NO se rehicieron aparte. Confirmar ge-01 y ge-02 en `pruebas.test.js`. Capturas de las ideas 2 a 6, `ecuaciones-ancho.js`, rótulos apretados en la idea 3 y el laboratorio; verificar «En el mundo»; auditor y lector |
| `quimica.acidos-y-bases` | AB · ab | Constructor, sin reporte | 6 ideas con 15 ejemplos (acido-da-proton, fuerte-no-es-concentrado, ph-al-diluir, constante-de-acidez, neutralizacion, titulacion); propuesta | Todo sin verificar (queda una clave `_probar` en la unidad: es andamio del constructor, se quita). Revisar el árbol, simular el validador, y seguir con auditor y lector |
| `razonamiento-matematico.tablas-graficos-y-suficiencia` | TG · tg | Constructor, reportó | 6 ideas con 15 ejemplos; pieza `nucleo/kit/piezas/rm-datos.js` (prueba 9 de 9); práctica `plantillas/rm-datos-ideas/` (7 de 7, 18 casos verificados aparte); avance `prediccionTG`; validador simulado sin hallazgos en 300 semillas; idea 1 revisada por la sesión, sin notas | **`catalogo/pruebas/pruebas.test.js` da 3 fallas desde que entraron tg-01 y tg-02** (aparece `T23-empate-quita-dos`): diagnosticar o quitar los dos pares, sus 6 códigos y su bloque de `verificar.js`. Prueba propia de la unidad; capturas de las ideas 2 a 6; fugas de forma en suficiencia; verificar INEI, FIFA y USGS; auditor y lector |
| `razonamiento-verbal.extrapolacion` | EX · ex | Constructor, reportó | 4 ideas con 15 ejemplos (caso-nuevo, condicional, mundos-posibles, criterio-del-autor); práctica `plantillas/extrapolacion/` (12 textos, 22 pruebas); avance `prediccionEX`; validador simulado sin problemas | Fugas de forma fuera de azar ± 10 puntos: idea 1 «la que duda» 36 %, idea 3 «la que niega» 36 %; la práctica pasa con la vara rebajada (≤ 50 % por idea), falta ampliar el banco. La prueba propia iba 42 de 43. Las claves se generaron con script: releer cada una. Ninguna captura mirada. Sin ítems ex-01 y ex-02 (verbal no tiene prueba del curso). Auditor y lector |
| `trigonometria.arcos-multiples` | AM · am | Constructor, sin reporte final | 5 ideas con 15 ejemplos (angulo-doble, tangente-doble, degradacion, angulo-mitad, angulo-triple); práctica `plantillas/trig-multiples/`; idea 1 con validador simulado sin avisos | Notas de la sesión sobre la idea 1, sin confirmar que se aplicaron: el rótulo «0,87» queda encima de una cabina de la rueda, y hay que comprobar que el Juega no deje ver el caso de la Predice (x = 60°, D en 120°, misma altura). Lo demás sin verificar. Auditor y lector |

## Cómo retomar

1. Partir de la rama `claude/etapa-16` (todo el árbol de trabajo está en su último commit WIP).
2. Por unidad, leer su propuesta (decisiones y, si la tiene, «Estado al parar (10 dic)») y terminar lo de la columna «Falta».
   En las tres sin reporte (álgebra, química, trigonometría), empezar por un inventario: `git diff --stat origin/main -- <rutas>`,
   `node herramientas/mapa-unidad.js <UNIDAD>`, el validador simulando `calidad: 2` y sus pruebas.
3. Después, el cierre de siempre: auditor (`cierre-delegado.md`), lector en frío (`lector-delegado.md`), correcciones, e
   integración por unidad en un worktree desde `origin/main`, con la suite entera en verde antes de `main`.
4. Compartidos que ya tienen bloques de esta etapa: `nucleo/avance.js` y `nucleo/avance.test.js` (CIR, GE, TG, EX; faltan
   MZ y los que no reportaron), `catalogo/pruebas/verificar.js` (ge, tg), `catalogo/pruebas/geometria.json` y
   `razonamiento-matematico.json`, `catalogo/cursos/*.json`, `herramientas/codigos-verbal.js` (acepta RVX),
   `contenido/razonamiento-verbal/codigos.json`, `docs/investigacion/*-ideas-erroneas.md`.
5. No corridos con todo junto: `contenido/teoria/teoria.test.js`, `nucleo/avance.test.js`, `catalogo/catalogo.test.js`,
   `contenido/razonamiento-verbal/banco.test.js`, `nucleo/lectura.test.js` ni la suite entera.

## Decisiones para Gerson (tomadas por los constructores; el detalle, en cada propuesta)

- **Aritmética:** el tema «Mezclas alcohólicas» de la ficha pasó a «Concentración de una mezcla». Ojo: los ítems `ari-22`
  ya publicados siguen diciendo «alcohol de 60° de farmacia». Los hechos de «En el mundo» 4 y 5 van de memoria.
- **Física:** la potencia P pasó de verde a violeta; `serie-paralelo` va antes de `fem-y-medidores`; las tres escenas viejas
  quedaron con `rehacer: true`; la linterna dibujada no se reconoce (dibujo de prueba).
- **Geometría:** sin senos ni cosenos (triángulos notables); se conservan los seis ids; la idea 5 suma el ángulo entre
  rectas cruzadas; quedan fuera la proyección de áreas y Thales entre planos.
- **Razonamiento matemático:** dos ideas deportivas y una de suficiencia; se quitó el laboratorio viejo; la historia es
  Playfair en vez de Nightingale.
- **Razonamiento verbal:** idea 4 nueva («criterio del autor»); códigos de error nuevos RVX1 a RVX3, como hipótesis.
- **Trigonometría:** cinco ideas; entra la tangente del doble.
- **Álgebra y química:** sus decisiones están en la propuesta; no las revisó nadie.

## Pendientes de la app

Ninguno nuevo. No se tocó `app/sw.js`; `app/datos/` está regenerado con `npm run catalogo` sobre el árbol a medias.
