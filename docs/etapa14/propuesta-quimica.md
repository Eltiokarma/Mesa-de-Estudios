# Propuesta de ideas: «Cinética química»

`quimica.cinetica-quimica` · Etapa 14 del plan de calidad, primera unidad de la rama «Reacciones y equilibrio» (viene
después de «Soluciones y coloides» y antes de «Equilibrio químico») · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`, lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta se ejecuta sin esperar su visto bueno. Lo que decidí está al final, en
«Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.** Las decisiones más grandes son **seis
ideas** (el catalizador y el mecanismo salen de la idea de los factores, porque San Marcos los pregunta casi cada año),
**la notación de la unidad vecina** (C es la molaridad y M la masa molar; la concentración de una especie se escribe
[A], en mol/L, como en la ley de velocidad) y **la velocidad se escribe v**, como en los exámenes.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`, `lecciones-e10-e11.md`), `docs/teoria.md` (4e a 4k y §5), la propuesta de
química de la etapa 13 y la unidad vecina `soluciones.js` (mapa, cabecera, idea 4 en código, su prueba y su motor de
práctica), la investigación de ChatGPT (`docs/investigacion/etapa14/quimica.cinetica-quimica.md`, por verificar),
`docs/investigacion/cinetica-ideas-erroneas.md` (CI1 a CI13 y la actualización del 1 dic), la teoría de hoy
(`cinetica-quimica.js`, v0.2.0: cinco ideas sin ejemplos, misiones, leyenda, Datos ni «En el mundo»), su ficha en
`catalogo/cursos/quimica.json`, su escena (`plantillas/cinetica`: motor con ley de velocidad, órdenes, leyes integradas,
regla de 10 °C, perfiles y mecanismos), las 12 preguntas de San Marcos de la unidad en `docs/datos/admision-unmsm.csv` y
los pares qui-09 y qui-10 de `catalogo/pruebas/quimica.json`.

---

## 0. Qué pregunta la admisión

- **San Marcos** (12 filas, 2019-I a 2026-II): mecanismos (4: etapa lenta, catalizador contra intermediario, el ozono y
  el cloro; trampa: intercambiar catalizador e intermediario o tomar el orden de los coeficientes), perfil de energía (3:
  Eₐ catalizada, ΔH, complejo activado; trampa: leer Eₐ desde cero), ley de velocidad (2: segundo orden, despejar una
  concentración), primer orden (2: cuánto queda tras un tiempo; trampa: dar lo consumido), velocidad media en un gráfico
  (1; trampa: potencia de diez), catalizador y equilibrio (1).
- **UNI** (solucionario 2016-2, pregunta 33; sílabo CEPRE-UNI, semana 13): proposiciones sobre ley de velocidad y
  ecuación global, velocidad y coeficientes, perfil y factores.
- Orden del examen y de las ideas: velocidad media → perfil y choque eficaz → factores → catalizador y mecanismo → ley
  de velocidad y orden → vida media.

## 1. Diagnóstico de la teoría actual

1. Cinco ideas **sin ejemplos, misiones, leyenda, Datos ni «En el mundo»**; la unidad no tiene `letras`, `pregunta`,
   `aprendizaje` ni `actividad`.
2. La primera pantalla de cada idea es una gráfica, no un objeto.
3. El catalizador y el mecanismo comparten idea con los factores; el mecanismo casi no se practica (San Marcos lo
   pregunta cuatro veces).
4. La velocidad se llama r en la unidad y v en los exámenes y en la escena; el glosario define «vida media» igual que
   Materia y energía (la radiactiva), sin marcar el sentido propio.
5. Los colores de hoy (Eₐ verde junto a la rapidez carmín) no siguen el mapa del curso.

## 2. Qué se queda, qué cambia y qué sale

- Se quedan los cinco ids (`rapidez-pendiente`, `perfil-energia`, `factores-velocidad`, `orden-reaccion`, `vida-media`),
  los cinco con otra Predice; entra `catalizador-mecanismo`. Avance: `REHECHAS_E6` con las marcas `prediccionCQ` y
  `estudiadaCQ`.
- Se queda la escena `cinetica` como «Más mesas del tema» (`"rehacer": true`); su motor hace las cuentas de la práctica
  nueva (`cinetica-practica`), como la de Soluciones.
- Sale la Arrhenius con logaritmos: el examen de admisión no la pide y obliga a presentar ln y e. Queda la regla de los
  10 °C como dato de cada ejercicio («en esta reacción, la velocidad se duplica por cada 10 °C») y la distribución de
  energías como figura. El ln 2 de la vida media va como dato, ln 2 ≈ 0,693.

## 3. Las ideas, en orden

| # | id | Título | Pregunta | Aprendizaje |
| --- | --- | --- | --- | --- |
| 1 | `rapidez-pendiente` | Velocidad media de una reacción | ¿Cuánto cambia una concentración en cada minuto? | La velocidad media es el cambio de concentración entre el tiempo; baja a medida que se gasta el reactivo, y para que sea una sola se divide entre el coeficiente. |
| 2 | `perfil-energia` | El perfil de energía | ¿Cuánta energía necesita un choque para reaccionar? | Un choque es eficaz si tiene energía suficiente y buena orientación. Eₐ se mide desde los reactivos hasta la cima; ΔH, de reactivos a productos. |
| 3 | `factores-velocidad` | Qué acelera una reacción | ¿Por qué una reacción va más rápido al calentarla? | Más concentración o superficie dan más choques; más temperatura, más choques que superan Eₐ. Ninguno cambia cuánto producto se forma. |
| 4 | `catalizador-mecanismo` | Catalizador y mecanismo | ¿Cómo acelera una sustancia que no se gasta? | El catalizador entra en una etapa y sale en otra: abre un camino de menor barrera y no cambia ΔH. La etapa lenta es la de mayor barrera. |
| 5 | `orden-reaccion` | Ley de velocidad y orden | ¿Cuánto sube la velocidad si duplicas una concentración? | La ley es v = k[A]ˣ[B]ʸ; los órdenes salen de experimentos, no de los coeficientes, salvo en una etapa elemental. |
| 6 | `vida-media` | La vida media | ¿Cuánto tarda en gastarse la mitad del reactivo? | En primer orden la mitad se va siempre en el mismo tiempo, t₁/₂ = 0,693/k; en orden cero cada mitad tarda menos. |

Ninguna usa algo que llega después: el orden cero de la idea 6 se presenta en la idea 5; la etapa lenta de la idea 5
viene de la 4. Se da por sabido (`requiere`): Estequiometría (coeficientes, moles) y, **nuevo**, Soluciones (molaridad,
mol/L). La temperatura en kelvin no se usa.

## 4. Objeto de la primera pantalla (pieza nueva `quim-cinetica`, dibujos de prueba)

1. Un vaso con colorante violeta que se decolora, un sensor de color con su pantalla y un cronómetro.
2. Una hornilla de gas con el encendedor que da la chispa.
3. Dos vasos del laboratorio con el mismo mármol: uno en trozo y otro en polvo, burbujeando en ácido.
4. Un frasco marrón de agua oxigenada de botica, junto a un vaso con espuma.
5. Una gradilla con tres tubos de ensayo numerados y un cronómetro.
6. El mismo sensor de la idea 1, con la curva que baja a la mitad.

## 5. Misión de «Juega»

1. Mover el intervalo de 2 min por la curva: «Encuentra un intervalo de 2 min con velocidad media menor que
   0,03 mol/(L·min)». Sin automático: la misión se cumpliría sola.
2. Arrastrar la cima y los productos del perfil: «Arma una reacción exotérmica con Eₐ de 80 kJ/mol».
3. Subir la temperatura sobre la curva de energías: «Haz que el doble de choques supere la barrera» (de 25 °C a 35 °C).
4. Seguir una especie por las dos etapas del agua oxigenada con yoduro: «Encuentra la especie que entra en una etapa y
   vuelve a salir en la otra». La etapa avanza sola.
5. Cambiar [A] con la ley escondida v = k[A]²: «Haz que la velocidad sea 4 veces la de 0,10 mol/L».
6. Mover el reloj sobre la curva de primer orden: «Detén el reloj cuando quede la cuarta parte».

## 6. La predicción de cada idea (algo que el juego no mostró)

1. En 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O, el NH₃ se gasta a 0,40 mol/(L·min): ¿a qué ritmo se forma el H₂O? → 0,60.
   Distractores: 0,40 (mismo ritmo, QM-NORMA), 0,27 (proporción al revés), 0,10 (la velocidad de la reacción).
2. Reactivos a 50, cima a 190 y productos a 20 kJ/mol: ¿Eₐ de la reacción inversa? → 170. Distractores: 140 (la de
   ida, CI5), 190 (desde cero, CI12), 30 (ΔH).
3. 2 g de mármol en trozo y 2 g en polvo, ácido de sobra: ¿qué pasa? → el polvo burbujea más rápido y al final dan el
   mismo CO₂. Distractores: el polvo da más gas (CI1), igual de rápido (la masa es la misma), el trozo da más porque
   dura más (CI1).
4. Sin catalizador: reactivos 60, cima 160, productos 20 kJ/mol; con catalizador la cima baja a 110: ¿ΔH? → −40.
   Distractores: −90 (baja lo que bajó la cima, CI5), +40 (el catalizador lo invierte), 50 (la nueva Eₐ).
5. A + 2 B → C; al duplicar [B] con [A] fija, la velocidad no cambia: ¿orden respecto de B? → 0. Distractores: 2 (el
   coeficiente, CI9), 1 (proporcional, C-E10), «no se puede: tiene que cambiar».
6. Orden cero: la primera mitad (de 0,80 a 0,40 mol/L) tardó 20 min: ¿cuánto tarda de 0,40 a 0,20? → 10 min.
   Distractores: 20 min (vida media constante en todo orden, C-E16), 40 min (cada mitad el doble), «nunca llega».

## 7. Tabla de letras y símbolos (también en `letras`)

| Letra | Significado | Nota |
| --- | --- | --- |
| [A], [B] | concentración molar de A y de B, en mol/L | como en la ley de velocidad; la molaridad de una solución sigue siendo C (Soluciones) |
| [A]₀ | concentración inicial de A | |
| t, Δt | tiempo, intervalo | |
| Δ[A] | cambio de concentración, final menos inicial | |
| v | velocidad de reacción, en mol/(L·s) o mol/(L·min) | los exámenes la llaman velocidad; también «rapidez» |
| a | coeficiente de A en la ecuación balanceada | solo en la regla de la idea 1 |
| k | constante de velocidad | k minúscula; K es la de equilibrio (unidad siguiente) |
| x, y | órdenes respecto de A y de B | no m ni n: son masa y moles en el curso |
| E | energía (eje del perfil y de la curva de energías), kJ/mol | |
| Eₐ | energía de activación | |
| ΔH | calor de reacción (productos menos reactivos) | |
| T | temperatura, en °C | como en Soluciones; sin kelvin |
| t₁/₂ | vida media | el mismo símbolo de Materia y energía |
| C, M | molaridad y masa molar | heredadas, casi no se usan |

## 8. Mapa de colores (un color fijo por magnitud)

- Concentración ([A], [B], [NH₃], mol/L) **naranja** `c-o`, como en Soluciones.
- Tiempo (t, Δt, t₁/₂) **turquesa** `c-i`, como en Materia y energía.
- Velocidad (v, mol/(L·s)) **violeta** `c-f`: es lo que se busca casi siempre.
- Temperatura (T, °C) **carmín** `c-h`, como en Gases, Líquidos y Soluciones.
- Energía del perfil (E, Eₐ, ΔH, kJ/mol) **turquesa** `c-i`. El verde no sirve: va junto al carmín de T en la idea 3.
  Energía y tiempo comparten turquesa, pero ningún ejercicio los junta (la prueba propia lo revisa).
- k, órdenes, factores, coeficientes y fracciones en tinta. Las lupas con la paleta de elementos.

## 9. Práctica: qué existe y qué se hace

Hoy hay una escena (`cinetica`, con motor y papel). Se hace `cinetica-practica` (formato predicciones) con su motor de
cuentas, que usa el de la escena (regla 1) y sirve a la teoría («Así se resuelve» y «Ahora tú») y al generador:

| Idea | Nivel 1 | Nivel 2 | Nivel 3 |
| --- | --- | --- | --- |
| 1 | `velocidad-media` | `coeficientes` | `unidades-coef` (de min a s y con coeficientes) |
| 2 | `ea-directa` | `ea-inversa` | `perfil-completo` (ΔH y Eₐ inversa desde Eₐ y el complejo) |
| 3 | `regla-10` | `tiempo-10` | `superficie` (cubo cortado en cubitos) |
| 4 | `ea-catalizada` | `especie-mecanismo` | `etapa-lenta` (perfil de dos etapas) |
| 5 | `factor-orden` | `orden-tabla` | `ley-tabla` (dos reactivos y una velocidad nueva) |
| 6 | `vidas-medias` | `tiempo-fraccion` | `k-vida-media` |

Papel: 8 problemas. Dos ítems a la reserva de la prueba del curso: qui-30 (Eₐ inversa de un perfil) y qui-31 (velocidad
de formación con coeficientes).

## 10. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

1. Un motor de gasolina traga unos 14,7 kg de aire por kilo de gasolina: el O₂ se gasta 12,5 veces más rápido que el
   octano (Heywood, *Internal Combustion Engine Fundamentals*).
2. Un diamante no se vuelve grafito, aunque el grafito es más estable (ΔH ≈ −1,9 kJ/mol): su barrera es enorme
   (NIST, entalpía de formación del diamante).
3. Una barrita luminosa brilla más en agua caliente y se apaga antes (ACS, *ChemMatters*).
4. Un átomo de cloro destruye más de 100 000 moléculas de ozono (EPA, «Basic Ozone Layer Science»).
5. El NO de un escape casi no se oxida con el O₂ del aire una vez diluido: su ley es de segundo orden en NO
   (Seinfeld y Pandis, con cautela). Auditoría del 3 dic: el título decía que el humo «se vuelve marrón al alejarse», lo
   contrario de lo que cuenta el texto; ahora dice que diluido casi no se oxida, y que en la ciudad casi todo el NO₂ sale
   por el camino del ozono.
6. El tecnecio-99m de las gammagrafías tiene una vida media de unas 6 horas (NNDC, NuDat: 6,01 h; OIEA). Auditoría del
   3 dic, decidido por la sesión, Gerson revisa después: reemplaza al paracetamol, porque la pregunta «qué fracción queda
   en la sangre a las 6 horas» se acercaba a razonar dosis de un remedio de venta libre. El carbono-14 y el plutonio-238
   ya están en Materia y energía.

Descartado de la investigación: la chicha de quinua de la tesis de la UNA Puno (es una bebida alcohólica y la regla lo
prohíbe), la Arrhenius con ln (ver §2) y la presión parcial (llega en Equilibrio).

## 11. Riesgos de orden con otras unidades (`requiere`)

- Se suma `quimica.soluciones` a `requiere`: la unidad usa mol/L desde la primera pantalla.
- «Equilibrio químico» presenta el equilibrio y Le Chatelier: aquí el catalizador solo dice que no cambia cuánto
  producto se forma; no se habla de K.
- «Materia y energía» presentó la vida media radiactiva: aquí se dice que es la misma idea (la mitad en tiempos iguales)
  y se agrega lo nuevo (t₁/₂ = 0,693/k y el contraste con orden cero).

## 12. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas sin partir**: catalizador y mecanismo salen de los factores. Motivo: San Marcos pregunta mecanismos y
   perfiles con catalizador en 7 de sus 12 preguntas; la regla de los factores no cabía con ellos. Descartado: cinco
   ideas como antes.
2. **Notación de Soluciones** (indicación de la sesión, 3 dic): C es la molaridad y M la masa molar; aquí la
   concentración de una especie va entre corchetes, [A] en mol/L, como en la ley de velocidad, y se escribe «0,5 molar»
   o «0,5 mol/L», nunca «0,5 M». Descartado: M para la molaridad.
3. **La velocidad se escribe v** (como en los exámenes y en la escena), no r como en la versión anterior. Se dice en Lee
   de la idea 1 que también se le llama rapidez.
4. **Sin Arrhenius con logaritmos**: la regla de los 10 °C va como dato de cada ejercicio y la curva de energías como
   figura. Descartado: la forma ln(k₂/k₁) de la investigación (no la pide la admisión y obliga a presentar ln y e).
5. **Energía en turquesa**, el mismo color del tiempo, sin juntarlos en un ejercicio. Descartado: verde (va junto a T en
   carmín) y tinta (el perfil quedaba sin color).
6. **Avance**: cinco ids con otra Predice y una idea nueva → `REHECHAS_E6` con `prediccionCQ` y `estudiadaCQ`.
7. **«Vida media» local**: el término ya está en Materia y energía (la radiactiva); aquí se define con `local: true`
   (la de una reacción).
8. **Objetos de prueba** en la pieza nueva `quim-cinetica`; Gerson decide cuáles reemplaza.
9. **Auditoría del 3 dic** (decidido por la sesión, Gerson revisa después): la regla de los 10 °C se dice aproximación en
   Mira, en la regla y en su «Vale si», y Mira presenta la q; la regla del catalizador agrega que acelera igual la ida y
   la vuelta y no deja más producto (sin nombrar el equilibrio, que llega en la unidad siguiente); en la práctica, una
   reacción real lleva su orden medido (antes salían «tercer orden respecto del N₂O₅» u «orden 2 respecto del OH⁻»).
10. **Lector en frío del 3 dic** (decidido por la sesión, Gerson revisa después): sin jeringa en los factores (se mide
   el gas que sale, y el eje dice «gas», no «V»); la vida media se juega moviendo el tiempo, sin «reloj»; Mira presenta
   [A]₀, k y el 0,693 antes de la regla; el Lee del catalizador presenta el IO⁻ y «En el mundo» dice de dónde sale el O;
   «punto hueco» en vez de «punto abierto»; «Así se resuelve» tiene números propios en la vida media. Lista completa en
   `rutinas/frio/quimica.cinetica-quimica.md`.
