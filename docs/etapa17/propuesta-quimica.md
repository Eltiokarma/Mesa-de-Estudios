# Propuesta de ideas: «Electroquímica»

`quimica.electroquimica` · Etapa 17 del plan de calidad, cuarta unidad de la rama «Reacciones y equilibrio» · fases 1 a 5
con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, lecciones de `docs/metodo/unidad/lecciones-e10-e11.md` y
§4 de `docs/revision-14-etapas.md`) · 10 dic 2026

Gerson delegó el criterio: esta propuesta se ejecuta sin esperar su visto bueno. Lo que decidí está al final, en
«Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.** Las decisiones más grandes: **seis
ideas** (la fem y la electrólisis sin números ganan idea propia, porque San Marcos las pregunta casi cada año); **la
oxidación, la reducción y el balance no se repiten** (viven en «Reacciones químicas y balance», que la unidad pide);
**los signos se declaran desde la idea 1** (ánodo negativo en la pila; en la idea 4, positivo en la celda
electrolítica: lo que nunca cambia es «ánodo, oxidación; cátodo, reducción»); **sale ΔG° = −nFE°** (la energía libre no
está en ninguna unidad que esta pida); y **el diagrama de Pourbaix es el del zinc**, con tres zonas y una línea de cada
tipo.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`, `lecciones-e10-e11.md`), `docs/revision-14-etapas.md` §4, `docs/teoria.md`
(4d a 4k y §5), la propuesta de química de la etapa 14 y su unidad (`cinetica-quimica.js`: mapa, cabecera, idea 1 en
código, cierre, su práctica y su pieza), la investigación de ChatGPT
(`docs/investigacion/etapas-17-20/quimica.electroquimica.md`, por verificar), la teoría de hoy (`electroquimica.js`,
v0.2.0: cuatro ideas sin ejemplos, misiones, leyenda, Datos ni «En el mundo»), su ficha en
`catalogo/cursos/quimica.json`, su escena (`plantillas/celda-galvanica`: motor con potenciales, pilas, electrólisis,
Faraday, celdas en serie y electrólisis del agua y de la sal), las 21 preguntas de San Marcos de la unidad en
`docs/datos/admision-unmsm.csv`, el par qui-08 de `catalogo/pruebas/quimica.json` y los glosarios de las unidades que
esta pide.

---

## 0. Qué pregunta la admisión

- **San Marcos** (21 filas, 2019-I a 2027-I): notación de celda y fem (6: 2022, 2023-II, 2024-I, 2024-II, 2025-II,
  2026-I; trampas: restar al revés, sumar, escribir el cátodo a la izquierda, multiplicar por los coeficientes),
  electrólisis del agua con Faraday y gases (5; trampas: los gases 1 a 1, el oxígeno en el cátodo, los mismos
  electrones por mol), Faraday con masas (3; trampa: olvidar la carga del ion), electrólisis de salmuera y migración de
  iones (2; trampas: el sodio se deposita desde agua, llevar los signos de la pila a la celda electrolítica), celdas en
  serie (1), pilas comerciales (3: plomo, litio, combustible; trampa: electrones del cátodo al ánodo) y Pourbaix (1,
  2026-II; trampa: pasar mal de [H⁺] a pH).
- **UNI** (admisión 2019-I, preguntas 21 y 22; sílabo CEPRE-UNI, semana 15): proposiciones sobre una electrólisis
  acuosa y sobre una celda galvánica; fem, espontaneidad, sales fundidas y disoluciones, leyes de Faraday.
- Orden del examen y de las ideas: pila (partes y notación) → fem → espontaneidad → electrólisis (signos y productos)
  → Faraday → Pourbaix.

## 1. Diagnóstico de la teoría actual

1. Cuatro ideas **sin ejemplos, misiones, leyenda, Datos ni «En el mundo»**; la unidad no tiene `letras`, `pregunta`,
   `aprendizaje` ni `actividad`.
2. La primera pantalla de cada idea es un esquema o una gráfica, no un objeto.
3. La fem, los signos de los polos y la notación de celda caben en un solo paso de «Mira»; los productos de una
   electrólisis (agua, salmuera, sal fundida) no se enseñan, y San Marcos los pregunta siete veces.
4. La regla de la idea 2 trae ΔG° = −nFE°, que ninguna unidad anterior presenta; el Pourbaix usa pH sin decir qué es.
5. Colores: el potencial verde junto al ánodo carmín y los iones naranja y verde juntos en el puente (el verde no puede
   ir junto al naranja ni al carmín).
6. Dos tablas de valores: la teoría usa E° y masas de OpenStax (Fe −0,45; Cu 63,546) y la escena y la prueba del curso,
   los de academia (Fe −0,44; Cu 63,5; F = 96 500).

## 2. Qué se queda, qué cambia y qué sale

- Se quedan los cuatro ids (`pila-galvanica`, `espontaneidad`, `electrolisis-faraday`, `pourbaix`), los cuatro con otra
  Predice; entran `potencial-fem` y `celda-electrolitica`. Avance: `REHECHAS_E6` con las marcas `prediccionEQM` y
  `estudiadaEQM`.
- Se queda la escena `celda-galvanica` como «Más mesas del tema» (`"rehacer": true`); su motor (`MotorCelda`) hace las
  cuentas de la teoría y de la práctica nueva (`electroquimica-practica`). Una sola tabla de valores: la de academia.
- No se repite lo de «Reacciones químicas y balance» (oxidación, reducción, agentes, semirreacciones, ion-electrón): la
  investigación de ChatGPT lo proponía como idea 1; aquí es `requiere`.
- Salen ΔG° = −nFE° y la ecuación de Nernst (fuera del examen de este nivel y sin unidad previa). La condición de cada
  regla dice que los valores son estándar.
- Salen las dos líneas del agua del Pourbaix: San Marcos pidió leer la especie estable de un metal, no la ventana del
  agua.

## 3. Las ideas, en orden

| # | id | Título | Pregunta | Aprendizaje |
| --- | --- | --- | --- | --- |
| 1 | `pila-galvanica` | Cómo funciona una pila | ¿Por dónde viaja la carga dentro de una pila? | La oxidación ocurre en el ánodo y la reducción en el cátodo. Los electrones van por el alambre, del ánodo al cátodo; en el puente se mueven iones. |
| 2 | `potencial-fem` | La fem de una pila | ¿Cuántos voltios da una pila de dos metales? | La fem es el potencial de reducción del cátodo menos el del ánodo. Se reduce el par de mayor potencial, y el potencial no se multiplica al balancear. |
| 3 | `espontaneidad` | Reacciones que ocurren solas | ¿Cómo saber si una reacción redox ocurre sola? | Una redox ocurre sola si su E° es positivo. Si sale negativo, la que ocurre sola es la reacción inversa. |
| 4 | `celda-electrolitica` | La electrólisis | ¿Qué pasa cuando una fuente empuja la reacción? | Una fuente fuerza una redox que no ocurre sola. El cátodo va al polo negativo y el ánodo al positivo; en agua, el agua puede reaccionar antes que la sal. |
| 5 | `electrolisis-faraday` | La carga decide la masa | ¿Cuánto metal deposita una corriente? | La carga es corriente por tiempo. Cada 96 500 C es un mol de electrones, y la semirreacción dice cuántos pide cada mol de producto. |
| 6 | `pourbaix` | El diagrama de Pourbaix | ¿Qué le pasa a un metal según el pH y el potencial? | Cada zona del diagrama lleva la especie estable. Una línea vertical depende solo del pH; una horizontal, solo del potencial; una inclinada, de los dos. |

Ninguna usa algo que llega después: la fem (2) usa ánodo y cátodo (1); el signo de E° (3) usa la resta de la 2; la
electrólisis (4) fuerza lo que la 3 llama «no ocurre sola» y elige productos con los potenciales de la 2; Faraday (5)
cuenta sobre la celda de la 4; el Pourbaix (6) lee potenciales (2) y cambios con y sin electrones. Se da por sabido
(`requiere`, sin cambios): «Reacciones químicas y balance» (oxidación, reducción, semirreacción, estado de oxidación) y
«Soluciones» (mol/L), con «Mol» y «Estequiometría» detrás (mol, masa molar). El pH se presenta en la tarjeta «Lee» de
la idea 6, porque «Ácidos y bases» no está en `requiere`.

## 4. Objeto de la primera pantalla (pieza nueva `quim-electro`, dibujos de prueba)

1. Una linterna abierta con su pila al lado.
2. Un multímetro con sus dos puntas sobre una pila.
3. Un clavo de hierro dentro de un vaso con sulfato de cobre.
4. Un vaso con sal fundida no se reconoce: va un vaso con agua, dos barras de grafito y una fuente del laboratorio, con
   burbujas en las dos barras.
5. Una cuchara colgada en un baño de cobre, con la fuente, el cronómetro y la balanza.
6. Un techo de calamina bajo la lluvia.

Las celdas (la pila de dos vasos y la celda electrolítica) siguen en `quim-celda`, que solo usa esta unidad: gana los
signos de los polos, los productos de cada electrodo y los iones en tinta con su signo escrito.

## 5. Misión de «Juega»

1. Armar la pila de zinc y cobre con el alambre y el puente, y con el zinc a un lado o al otro: «Haz que la pila
   funcione con el zinc a la derecha». El puente se ve opaco: lo que se mueve dentro es la Predice.
2. Elegir dos pares sobre la escala de potenciales (todos de dos electrones): «Arma una pila que marque exactamente
   0,78 V» (hierro y cobre). Sin plata: es la Predice.
3. Poner un metal en una disolución, con la flecha sobre la escala: «Encuentra un metal y una disolución que no
   reaccionen». Sin el hidrógeno: es la Predice.
4. Conectar la fuente a una celda con NaCl fundido: «Haz que el sodio se deposite en el electrodo de la derecha». Sin
   agua: es la Predice.
5. Elegir corriente y tiempo en el baño de cobre: «Deposita exactamente 6,35 g de cobre». Sin plata ni celdas en serie:
   es la Predice. Sin automático.
6. Mover un punto por el mapa del zinc: «Lleva el punto a la zona del Zn(OH)₂». Lo que significa la forma de cada línea
   es la Predice.

## 6. La predicción de cada idea (algo que el juego no mostró)

1. La pila ya funciona: ¿qué se mueve dentro del puente salino? → iones, los negativos hacia el vaso del zinc y los
   positivos hacia el del cobre. Distractores: los mismos electrones, que regresan (EC1); iones negativos que cargan
   electrones (EC2); solo los iones negativos (EC5).
2. Zn + 2 Ag⁺ → Zn²⁺ + 2 Ag, con la semirreacción de la plata multiplicada por 2: ¿cuánto marca el voltímetro? →
   1,56 V. Distractores: 2,36 V (multiplica el potencial de la plata, EQ-09 y trampa de San Marcos 2026-I), 0,04 V
   (suma los dos valores, trampa de 2023-II) y −1,56 V (resta al revés, EC8).
3. Un trozo de zinc y uno de cobre en ácido clorhídrico: ¿cuál burbujea? → solo el zinc. Distractores: los dos (todo
   metal reacciona con un ácido), solo el cobre (lee la escala al revés), ninguno.
4. La misma sal, ahora disuelta en agua: ¿qué sale en el cátodo? → hidrógeno, porque se reduce el agua. Distractores:
   sodio, como en la sal fundida (EC7 y trampa de San Marcos 2021); cloro (cambia los electrodos); oxígeno (el gas del
   otro electrodo, trampa de 2024-I).
5. Dos celdas en serie con 9 650 C: en una se depositan 3,175 g de cobre; ¿cuánta plata en la otra? → 10,8 g.
   Distractores: 3,175 g (igual carga, igual masa, EQ-12), 5,4 g (dos electrones también para la plata) y 6,35 g (el
   doble de átomos con la misma masa por átomo).
6. La frontera entre Zn²⁺ y Zn(OH)₂ es vertical: ¿qué significa? → ese cambio depende solo del pH, porque no hay
   electrones. Distractores: depende solo del potencial (ejes cruzados), es una redox muy rápida (el diagrama no dice
   rapidez), ocurre a cualquier pH.

## 7. Tabla de letras y símbolos (también en `letras`)

| Letra | Significado | Nota |
| --- | --- | --- |
| E° | potencial estándar de reducción de un par, en V | el «°» es de «estándar», no de grados |
| E°celda | fem estándar de una pila: cátodo menos ánodo | también «fem» |
| E | potencial del medio, en V (eje del Pourbaix) | solo en la idea 6 |
| e⁻ | electrón | no es una variable |
| Q | carga eléctrica, en C (coulomb) | no es calor ni cociente de reacción |
| I | corriente, en A (amperios) | |
| t | tiempo, en s | en minutos solo como dato que se convierte |
| F | constante de Faraday, 96 500 C/mol | la carga de un mol de electrones |
| n | cantidad de sustancia, en mol | como en Mol y Estequiometría |
| nₑ | moles de electrones | |
| z | moles de electrones por mol de producto | de la semirreacción |
| M | masa molar, en g/mol | la concentración se dice «1 mol/L», nunca «1 M» |
| m | masa, en g | |
| V | volumen de un gas, en L | el voltio va siempre después de un número |
| pH | acidez del agua, de 0 a 14 | se presenta en la idea 6 |

## 8. Mapa de colores (un color fijo por magnitud)

- Potencial (E°, E, fem, V) **violeta** `c-f`: es lo que se busca en las ideas 2, 3 y 6.
- Electrones (e⁻, nₑ, los puntos del alambre) **turquesa** `c-i`, como en «Reacciones químicas y balance».
- Masa (m, g) **naranja** `c-o`, como en Mol y Estequiometría.
- Carga (Q, C) **carmín** `c-h`, como la carga en «Reacciones químicas y balance».
- Moles de producto (n) **violeta** `c-f`, como en el curso; nunca en el mismo ejercicio que un potencial (la prueba
  propia lo revisa).
- I, t, M, z, F, pH, los metales, los iones y los nombres de los electrodos, en tinta. Sin verde: iría junto al naranja
  de la masa o al carmín de la carga. En la celda, los iones del puente van en tinta con su signo escrito (antes,
  naranja y verde).

## 9. Práctica: qué existe y qué se hace

Existe la escena `celda-galvanica` (su papel es de esta sola unidad) y tres plantillas compartidas (`quimica-conceptos`,
`clasificar-reacciones`, `estequiometria-admision`). Se crea **`electroquimica-practica`** (formato «predicciones»), con
`TIPOS_POR_IDEA` y un motor propio (`motor.js`) que arma cada tipo con las cuentas de `MotorCelda`:

| Idea | Tipos (nivel) |
| --- | --- |
| pila-galvanica | partes-pila (1) · notacion-celda (2) · afirmaciones-pila (3) |
| potencial-fem | fem-pila (1) · potencial-faltante (2) · fem-notacion (3) |
| espontaneidad | ocurre-sola (1) · recipiente (2) · mejor-agente (3) |
| celda-electrolitica | producto-fundido (1) · producto-acuosa (2) · afirmaciones-electrolisis (3) |
| electrolisis-faraday | masa-faraday (1) · tiempo-faraday (2) · celdas-serie (3) · gases-agua (3) |
| pourbaix | zona-estable (1) · linea-tipo (2) · ph-desde-h (3) |

Casos verificados aparte (un script que no usa los motores), papel con Datos (`herramientas/papel-generador.js`), y la
escena vieja pasa a «Más mesas del tema». Las plantillas compartidas reciben `"unidades"` en los problemas de papel que
les falte (lección 18). Dos ítems a la reserva de la prueba del curso: `eqm-01` (notación y fem) y `eqm-02` (celdas en
serie).

## 10. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

| Idea | Hecho | Fuente | Estado |
| --- | --- | --- | --- |
| 1 | En una pila alcalina, el zinc es el polo negativo y se gasta | OpenStax, Chemistry 2e, §17.5 (ánodo de zinc, cátodo de MnO₂) | libro de texto; el sitio no se pudo abrir desde la sesión, se comprobó con la búsqueda |
| 2 | Una pila de botón de litio da 3 V, el doble que una alcalina | Energizer, hoja de datos CR2032 (3,0 V nominales); CRC, Li⁺/Li −3,04 V | comprobado con la búsqueda (hoja del fabricante) |
| 3 | El zinc de un clavo galvanizado se gasta para que el acero no se oxide | American Galvanizers Association, «What is cathodic protection?» | comprobado con la búsqueda |
| 4 | Las planchas de cobre de la refinería de Ilo se llaman cátodos | Southern Copper Corporation, Form 10-K 2024, refinería de Ilo (cátodos de 99,99 % de cobre) | comprobado con la búsqueda (SEC) |
| 5 | Un kilo de aluminio pide más carga que tres kilos de cobre | International Aluminium Institute (proceso Hall-Héroult); la cuenta la hace el motor | el proceso, comprobado; sin cifras de energía |
| 6 | Un río con aguas ácidas de mina deja barro naranja | USGS, Water Science School, «Mining and water quality» | comprobado con la búsqueda; el pH exacto no se afirma |

Valores de tabla: potenciales del CRC Handbook redondeados como en las academias (la tabla del motor); K⁺/K −2,93,
Ca²⁺/Ca −2,87, Na⁺/Na −2,71 y agua −0,83 V (CRC); Kps del Zn(OH)₂, 3 × 10⁻¹⁷ (CRC), de donde sale la frontera a pH 5,7.

## 11. Riesgos de orden con otras unidades (`requiere`)

- «Ácidos y bases» y «Equilibrio químico» están antes en la rama pero todavía sin `calidad: 2` y no son `requiere`: la
  idea 6 presenta el pH con una tarjeta y un dato, sin logaritmos.
- El volumen molar (22,4 L/mol a 0 °C y 1 atm) llega en «Gases», que no es `requiere`: va como dato en cada ejercicio.
- El glosario del curso ya define oxidación, reducción, semirreacción, agente oxidante y reductor: no se redefinen.

## 12. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas** (antes cuatro). Elegida: separar la fem de la pila y la electrólisis de Faraday. Motivo: San Marcos
   pregunta notación y fem seis veces y productos y signos de la electrólisis siete. Descartada: cuatro ideas más
   cargadas.
2. **No repetir oxidación y reducción.** Elegida: darlas por sabidas (`requiere`). Descartada: la idea 1 de la
   investigación («Seguir los electrones»), que duplica las ideas 4 a 6 de «Reacciones químicas y balance».
3. **Signos.** Elegida: la regla de la idea 1 dice que en la pila el ánodo es el polo negativo y avisa que en la idea 4
   se invierte; la idea 4 pone las dos celdas lado a lado. Descartada: no hablar de signos hasta la electrólisis (el
   examen los pide en la pila).
4. **Valores de academia.** Elegida: Fe −0,44 V, Ni −0,25 V, Cu 63,5 g/mol, F = 96 500 C/mol, los del motor de la
   escena y de la prueba del curso. Descartada: los de OpenStax que traía la teoría (dos tablas en una unidad).
5. **Pourbaix del zinc**, con iones a 1 mol/L. Elegida: tres zonas y una línea de cada tipo, calculadas por el motor
   con E° y Kps. Descartadas: el del hierro (a 1 mol/L la zona del Fe³⁺ mide un pH de ancho y no cabe su rótulo) y el
   mapa del agua que tenía la unidad (no es lo que pidió San Marcos).
6. **Fuera ΔG° y Nernst.** Elegida: quitarlos. Descartada: dejarlos como dato suelto (una fórmula sin unidad previa).
7. **`requiere` sin «Ácidos y bases».** Elegida: presentar el pH en la idea 6. Descartada: agregar la dependencia (la
   unidad no usa ácidos débiles ni equilibrio, y el mapa de ramas cambiaría).
8. **`quim-celda`** (pieza solo de esta unidad): iones en tinta con su signo, polos y productos. Descartada: dejar los
   iones naranja y verde juntos.
9. **«En el mundo» de la idea 5 sin cifras de energía**: la carga por kilo la calcula el motor con Faraday. Descartada:
   citar los kWh por kilo de aluminio, que cambian según la fuente.

## Estado al parar (WIP, 10 dic 2026)

La sesión se detuvo por falta de créditos en medio de la fase 2. **No está lista para integrar.**

- **Fase alcanzada:** fase 1 completa (esta propuesta); fase 2 a medias (idea 1 escrita y validada con `calidad: 2`
  simulada, 0 problemas en 60 semillas; capturas de celular miradas una vez, sin `--entera`, `--oscuro` ni `--ancha`).
- **Hecho y en verde:** `plantillas/electroquimica-practica/` (motor con los 19 tipos de las seis ideas, generador,
  15 pruebas, 41 casos calculados aparte, papel de 8 problemas); `nucleo/kit/piezas/quim-electro.js` (seis objetos y el
  mapa de Pourbaix) y `quim-celda.js` rehecha, las dos con su prueba numérica (13 pruebas).
- **La unidad instalada** (`contenido/teoria/quimica/electroquimica.js`) carga, pero es **parcial**: solo la idea 1
  (`pila-galvanica`, con 15 ejemplos, «En el mundo» y glosario), `estado: 'borrador'` y dos mesas de laboratorio. Las
  ideas viejas `espontaneidad`, `electrolisis-faraday` y `pourbaix` no están en el archivo: si se integra así, la
  unidad pierde tres ideas. Para volver a la versión anterior: `git checkout -- contenido/teoria/quimica/electroquimica.js`
  (y `nucleo/kit/piezas/quim-celda.js` con su prueba, que la versión vieja necesita).
- **Falta:** ideas 2 a 6 (momentos, 15 ejemplos cada una, «En el mundo», glosario; el diseño está en §3 a §6 y §10, y
  «Así se resuelve» y «Ahora tú» ya salen del motor); mesa del mapa; prueba propia `electroquimica.test.js`; ficha del
  catálogo (agregar `electroquimica-practica`, `"rehacer"` en `celda-galvanica`); `"unidades"` en el papel de las
  plantillas compartidas; bloque `EQM` en `nucleo/avance.js` y su prueba; ítems `eqm-01` y `eqm-02`;
  `nucleo/repaso-tipos.js`; ícono (`icono-respuesta`); `ecuaciones-ancho`; capturas de todas las ideas.
- **Cómo retomar:** las partes de la unidad están en `docs/etapa17/wip-quimica/` (`p0.js` cabecera y ayudas, `p1.js`
  idea 1, `pglos.js` glosario, `plab.js` laboratorio, `pcierre.js`, `pfin.js`). Se escribe `p2.js` … `p6.js` (constantes
  `ideaFem`, `ideaEsp`, `ideaElec`, `ideaFar`, `ideaPou`) y `pglos2.js` … `pglos6.js`; `node build.js 1,2,…` arma una
  copia de trabajo y `node validar.js` corre el validador con `calidad: 2` simulada; `node build.js 1,2,3,4,5,6
  contenido/teoria/quimica/electroquimica.js` la instala. Al terminar, borrar `docs/etapa17/wip-quimica/`.
- **Sin verificar:** los hechos de «En el mundo» (§10) se comprobaron solo con el buscador; los sitios primarios no
  abren desde la sesión. `npm run catalogo` se corrió con la unidad parcial.
