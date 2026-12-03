# Propuesta de ideas: «Líquidos, sólidos y cambios de estado»

`quimica.liquidos-y-solidos` · Etapa 12 del plan de calidad, quinta unidad de la rama «Cálculos químicos» (viene después
de «Estado gaseoso»; la sigue «Soluciones») · fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`,
lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta se ejecuta sin esperar su visto bueno. Lo que decidí está al final, en
«Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.** La decisión más grande es **seis ideas,
una por tema del catálogo**, con una idea nueva (`cristales`) y otra Predice en cuatro de las cinco ideas que conservan
su id.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`, `lecciones-e10-e11.md`), `docs/teoria.md` (4e a 4k y §5), las decisiones de
las etapas 2 y 5, la propuesta de química de la etapa 11 y la auditoría y el informe de frío de «Estado gaseoso» (la
unidad anterior), `gases.js` (mapa, cabecera, idea 1 en código, glosario y cierre), la teoría de hoy (`liquidos-y-solidos.js`,
v0.1.0, cinco ideas sin «Lee», ejemplos, misiones, leyenda, Datos, «Así se resuelve» ni «En el mundo»), su ficha en
`catalogo/cursos/quimica.json`, sus plantillas (`liquidos-y-solidos`, escena con motor de presión de vapor, fases y
celdas; `quimica-conceptos` y `conversiones-quimica`, compartidas), los informes `gases-soluciones-ideas-erroneas.md`
(GQ16 a GQ19 y las actualizaciones del 1 dic), `encargo-3/A-quimica.md`, `encargo-3/B-errores-quimica.md` (BQ01, BQ02,
BQ19 y BQ20), la investigación breve de ChatGPT (`docs/investigacion/etapa12/breve/quimica.liquidos-y-solidos.md`), las
preguntas de San Marcos de la unidad en `docs/datos/admision-unmsm.csv` y `catalogo/pruebas/quimica.json` (qui-14 es de
esta unidad, en la reserva). De las vecinas: Geometría molecular (idea 4, fuerzas intermoleculares y ebullición) y
Materia y energía (idea 3, la botella que suda; idea 4, calor latente), para no repetirlas.

---

## 0. Qué pregunta la admisión

- **San Marcos** (9 filas, 2021 a 2027-I): fuerzas intermoleculares y punto de ebullición (3; ya en Geometría molecular),
  viscosidad, tensión superficial y presión de vapor según las fuerzas (3; trampa: «más presión de vapor, menos
  volátil»), nombres de los cambios de estado (trampa: sublimación directa e inversa), sólidos cristalinos y amorfos con
  la celda (trampa: llamar amorfo a un sólido iónico) y el diagrama de fases del agua (densidades, punto triple,
  liofilización).
- **UNI** (CEPRE-UNI, semanas 10 y 12): presión de vapor y temperatura de ebullición, gases húmedos y humedad relativa.
- Rama del examen: estados y cambios → sólidos → propiedades de los líquidos → presión de vapor y ebullición → diagrama
  de fases → aire húmedo. Es el orden de las ideas.

## 1. Diagnóstico de la teoría actual

1. Cinco ideas **sin «Lee», ejemplos, «Así se resuelve», misiones, leyenda, Datos ni «En el mundo»**; la unidad no
   tiene `letras` ni `pregunta`, `aprendizaje` o `actividad` por idea.
2. **Tres juegos muestran la respuesta de su Predice**: la curva h contra r con el punto de 0,5 mm (idea 2), la curva de
   presión de vapor que llega a 200 kPa (idea 3) y el mapa del CO₂ con la recta de 1 atm (idea 4). El juego de la idea 5
   enfría y condensa, lo mismo que pregunta su Predice.
3. **El sólido cristalino y el amorfo** iban dentro de la idea de los estados, sin la celda unitaria, que San Marcos sí
   pregunta (la celda vivía solo en una mesa 3D).
4. **Colores sin ficha**: h turquesa y r verde (el verde junto al carmín de T en la misma pantalla), Cl verde y O carmín
   en las lupas (contra la decisión de la etapa 2: las partículas van con la paleta de elementos).
5. «Ahora tú» con 3 o 4 opciones y `siFuera` de una línea, sin el valor del error ni Datos; la presión en kPa, cuando
   los exámenes la dan en mmHg y atm.

## 2. Qué se queda, qué cambia y qué sale

- **Se quedan**: el motor de la escena (`plantillas/liquidos-y-solidos/motor.js`: Antoine, ebullición, frascos, fases,
  celdas), la curva de presión de vapor del agua con la línea de la presión de afuera (juego de la idea 4), el mapa del
  CO₂ (juego de la idea 5), la celda 3D (juego de la idea 2 y primera mesa del laboratorio) y las dos mesas de curvas.
- **Cambia** la Predice de `orden-y-libertad` (las jeringas de aire y de agua), `capilaridad` (el mercurio en el tubo),
  `presion-vapor` (dos frascos cerrados de distinto tamaño, GQ18) y `diagrama-fases` (el hielo que se aprieta). La de
  `gas-humedo` conserva su pregunta y los ids de sus opciones, con otros números (25 °C y 60 %, a 15 °C).
- **Entra**: `cristales` (idea 2), con la Predice del vidrio que antes estaba en la idea 1.
- **Sale**: la ley de Jurin con γ y ρ (queda «h · r no cambia para un mismo líquido y el mismo tubo», que es lo que el
  examen usa; γ en N/m es de física, Fluidos), el número de coordinación y el empaquetamiento (la celda se queda en
  contar átomos) y el kPa (pasa a mmHg y atm).
- **Plantillas**: la escena `liquidos-y-solidos` va a «Más mesas del tema» con `"rehacer": true` (su motor sigue siendo el
  de la teoría y de la práctica nueva). Práctica nueva `liquidos-practica` con `TIPOS_POR_IDEA`. `quimica-conceptos` y
  `conversiones-quimica` siguen en la ficha (compartidas).

## 3. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `orden-y-libertad` | Sólido, líquido y gas | Las partículas son las mismas en los tres estados; cambia cuán juntas y libres están, y eso decide forma, volumen y si se comprime. Cada cambio tiene nombre. |
| 2 | `cristales` (nueva) | Sólidos cristalinos y amorfos | Un cristal repite una celda; uno amorfo no tiene orden. A una celda le toca la parte de cada átomo que queda dentro. |
| 3 | `capilaridad` | Tensión superficial y viscosidad | Más atracción entre moléculas, más tensión superficial y viscosidad; al calentar bajan. Un líquido que moja sube más en un tubo más angosto. |
| 4 | `presion-vapor` | Hervir es igualar la presión | La presión de vapor depende solo de la temperatura; el líquido hierve cuando iguala la de afuera. Más volátil, más presión de vapor. |
| 5 | `diagrama-fases` | El mapa de las fases | Cada región es un estado; en una curva conviven dos y en el punto triple, tres. En el agua, apretar el hielo lo funde. |
| 6 | `gas-humedo` | Aire húmedo y gas sobre agua | La humedad relativa compara el vapor del aire con el que cabe a esa temperatura; si sobra, se condensa. El gas recogido sobre agua lleva vapor. |

**Qué da por sabido cada una**: las fuerzas entre moléculas (Geometría molecular, idea 4) y la presión, sus unidades y la
ley de Dalton (Estado gaseoso). La idea 1 estrena los estados y los seis cambios; la 2 usa «sólido»; la 3 usa las
fuerzas; la 4 usa vaporización y condensación (idea 1) y las fuerzas (idea 3, volátil); la 5 usa la curva de presión de
vapor (idea 4) como curva líquido-gas; la 6 usa la presión de vapor (idea 4) y el rocío como condensación (idea 1).

## 4. Objeto de la primera pantalla

Pieza nueva `quim-liquidos` (dibujo de prueba, `data-prueba`), vista `objeto`, en tinta: la olla con agua que hierve y un
plato con cubos de hielo (1), el salero con sus granos y un vaso roto (2), un vaso con agua y tres tubitos de vidrio de
distinto grosor (3), el frasco cerrado con agua en el fondo (4), el extintor de CO₂ (5) y la ropa tendida en un cordel
(6). Otras vistas de la misma pieza: `ciclo` (los tres estados con los seis cambios), `capilar` (tubos en un vaso, con
la altura a escala), `frascos` (dos frascos cerrados con su vapor) y `mapa` (esquema de un diagrama de fases, no a escala).

## 5. Misión de «Juega»

| Idea | Juego | Misión |
| --- | --- | --- |
| 1 | Lupa del agua a 1 atm; temperatura de −25 a 125 °C; las moléculas se mueven solas | Lleva el agua al estado en que sus moléculas quedan juntas pero se deslizan. |
| 2 | Celda 3D que gira sola; tres redes | Elige la red a la que le tocan 2 átomos por celda. |
| 3 | Tres tubos en un vaso; líquido (agua, etanol, glicerina) y radio del tubo | Consigue que el líquido suba más de 50 mm. |
| 4 | Curva de presión de vapor del agua y la línea de la presión de afuera (mmHg) | Busca la presión de afuera con la que el agua hierve a 90 °C. |
| 5 | Mapa del CO₂ (motor) con T y P | Pon el CO₂ líquido a 20 °C. |
| 6 | Caja de aire a 20 °C; moléculas de vapor de 1,75 mmHg cada una | Deja el aire con 60 % de humedad relativa. |

## 6. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | Dos jeringas tapadas de 20 mL, una con aire y otra con agua; se empujan con la misma fuerza | El aire se aprieta mucho; el agua, casi nada | igual (QM-COMPRIME-IGUAL) · ninguno, ya se tocan (GQ17) · las partículas se achican (GQ16, BQ02) |
| 2 | El vidrio roto no deja caras planas ni ángulos fijos, como la sal: ¿por qué? | Fijas, sin un orden que se repita | líquido muy lento (QM-VIDRIO-LIQUIDO) · partículas libres (QM-ESTADO) · partículas más chicas (GQ16) |
| 3 | El agua sube en un tubito; ¿qué hace el mercurio en el mismo tubo? | Baja: queda bajo el nivel de afuera | sube más, es más denso (QM-CAPILAR-DENSO) · sube lo mismo (QM-CAPILAR-IGUAL) · no se mueve (QM-CAPILAR-NADA) |
| 4 | Dos frascos cerrados sin aire, de 1 L y 2 L, con agua en el fondo, a 25 °C | La misma presión de vapor en los dos | mayor en el grande (GQ18) · mayor en el chico (GQ18) · cero, no hierve (QM-VAPOR-SOLO-HERVIR) |
| 5 | Un bloque de hielo a −2 °C se aprieta muchísimo, sin cambiar su temperatura | Se funde | sigue sólido, más firme (QM-PRESION-SOLIDIFICA) · pasa a vapor (QM-PRESION-VAPOR) · nada cambia (QM-FASE-SOLO-T) |
| 6 | (se queda) Aire a 25 °C con 60 % de humedad relativa se enfría a 15 °C, sin ganar ni perder vapor | Se forma rocío: el vapor sobra | la humedad baja (QM-HR-FRIO) · sigue en 60 % (QM-HR-FIJA) |

Datos de cada Predice: solo valores (el volumen de las jeringas, el hielo y el agua por gramo, las presiones de vapor a
25 y 15 °C), nunca la regla. Ningún juego responde su Predice: el 1 no aprieta nada, el 2 no tiene vidrio, el 3 no tiene
mercurio, el 4 no tiene frascos, el 5 es del CO₂ (el agua es la Predice) y el 6 no enfría.

## 7. Tabla de letras y símbolos

| Símbolo | Un solo significado | Aviso |
| --- | --- | --- |
| P | presión (en mmHg o atm) | P_vapor (de vapor del líquido), P_externa (la de afuera), P_sat (presión de vapor del agua a esa temperatura), P_total, P_seco |
| T | temperatura, en °C | En «Estado gaseoso» T es la absoluta (K). Aquí no se usa ninguna ley de los gases y los diagramas se leen en °C, como en los libros: la tabla de letras lo dice. T_eb, temperatura de ebullición |
| HR | humedad relativa, en % | |
| h, r | subida del líquido en el tubo y radio del tubo, en mm | solo en la idea 3 |

## 8. Mapa de colores (un color fijo por magnitud)

| Magnitud | Token | Por qué |
| --- | --- | --- |
| P | `o` naranja | como en Estado gaseoso |
| T | `h` carmín | como en Estado gaseoso |
| átomos que le tocan a la celda | `i` turquesa | es el color de la pieza 3D (`quim-red-3d`); aquí no hay V |
| HR, h, r | tinta | el violeta queda sin uso (no hay moles); el verde no puede ir junto al naranja ni al carmín |

Las partículas de las lupas van con la paleta de elementos (O lleno, H hueco), nunca con un color de variable. La vista
de la celda 3D en bloque (vecinos en naranja) sale de la unidad: el naranja es P.

## 9. Práctica: qué existe y qué se hace

- `liquidos-y-solidos` (escena): a «Más mesas del tema» con `"rehacer": true`.
- **Nuevo `liquidos-practica`** (18 tipos), la correcta y cada distractor con el motor de la escena:
  - `orden-y-libertad`: nombre-cambio (1) · estado-particulas (2) · dos-cambios (3)
  - `cristales`: tipo-solido (1) · atomos-celda (2) · celda-mixta (3)
  - `capilaridad`: subida-radio (1) · comparar-liquidos (2) · menisco (3)
  - `presion-vapor`: ebullicion-tabla (1) · frascos (2) · volatil (3)
  - `diagrama-fases`: region (1) · recta (2) · agua-presion (3)
  - `gas-humedo`: humedad (1) · gas-seco (2) · rocio (3)
- Casos recalculados en un script aparte; papel de 8 problemas con `herramientas/papel-generador.js`.
- Prueba del curso: qui-27 a la reserva (temperatura de ebullición en otra ciudad, desde la presión de vapor). qui-14 ya
  es de esta unidad.

## 10. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | El gas de la cocina viaja líquido en el balón | OLADE y Osinergmin (el GLP va líquido a presión); densidades de libro, cuenta del código |
| 2 | El chocolate bien templado se quiebra con un chasquido | Wille y Lutton (1966), JAOCS 43: seis formas cristalinas de la manteca de cacao |
| 3 | El aceite de motor lleva una W de invierno | SAE J300: los grados W se prueban fluyendo en frío |
| 4 | Los hospitales esterilizan con vapor a 121 °C | CDC, Guideline for Disinfection and Sterilization (2008) |
| 5 | El café se descafeína con CO₂ supercrítico | OpenStax, Chemistry 2e §10.4 |
| 6 | En una mañana fría, tu aliento se ve | Universidad de Illinois, «Ask the Van» |

Ninguno está en `hechos-usados.txt` ni en otra unidad (grep en `contenido/`). El agua que hierve a menos de 100 °C en
Juliaca **no** va en «En el mundo»: es el juego y la regla de la idea 4, y ya es el objeto de la idea 4 de Geometría
molecular. La botella que suda es la Predice de la idea 3 de Materia y energía: no se usa. El chuño se descartó: su agua
sale sobre todo al pisarlo, no por sublimación (CIP), y decirlo así sería falso.

## 11. Riesgos de orden con otras unidades (`requiere`)

- `requiere` del catálogo: `quimica.geometria-molecular` y `quimica.gases` (se quedan).
- No repito las fuerzas intermoleculares (Geometría molecular): las uso. No repito el calor latente ni las mesetas
  (Materia y energía, idea 4) ni la botella que suda (idea 3). No adelanto soluciones ni presión osmótica.
- El glosario no repite «fase», «estado de agregación», «fuerzas intermoleculares», «presión parcial» ni «ley de Dalton».

## 12. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas sin partir, una por tema del catálogo.** Motivo: cada tema tiene preguntas de San Marcos propias.
   Descartado: dejar cristalino y amorfo dentro de los estados (no cabía la celda) y las cuatro ideas de ChatGPT (su
   idea 3 es el calor latente, que ya enseña Materia y energía).
2. **La Predice de la idea 1 son las jeringas (compresión)**, no el tamaño de las moléculas al fundir: el juego muestra
   hielo y agua con moléculas del mismo tamaño y respondería esa pregunta. GQ16/BQ02 queda como distractor.
3. **La Predice del vidrio pasa a la idea 2**, y la idea 2 juega con la celda 3D (el juego no tiene vidrio).
4. **T en °C en esta unidad**, como en todo diagrama de fases de los libros; la tabla de letras lo dice. Descartado:
   escribir los diagramas en kelvin (ningún examen lo hace).
5. **Presiones en mmHg y atm**, no kPa: así las dan los exámenes y Estado gaseoso. Juliaca, unos 0,62 atm (471 mmHg).
6. **La capilaridad sin γ ni ρ**: «para el mismo líquido, h · r no cambia», con h y r en tinta. Descartado: la ley de
   Jurin entera (es de física, Fluidos).
7. **Avance**: cinco ids se conservan, cuatro cambian su Predice y entra `cristales`: va a `REHECHAS_E6` con las marcas
   `prediccionLS` y `estudiadaLS`. `gas-humedo` conserva pregunta e ids de opción (cambian los números): también se
   vuelve a preguntar, porque la correcta cambió de números.
8. **Seguridad**: nada invita a calentar un recipiente cerrado (la prueba lo vigila); el autoclave y la olla a presión se
   describen, no se proponen como experimento.
9. **Objetos de prueba** en la pieza nueva `quim-liquidos`; Gerson decide cuáles reemplaza.

### Decisiones tomadas al ejecutar (fases 2 a 5)

10. **Notas de la sesión a la idea 1** (aplicadas a toda la unidad): cada lupa de la Predice y de «Mira» dice qué es cada
    partícula (fila bajo la caja: N₂ y O₂, H₂O, Na⁺ y Cl⁻, Si y O, aire y agua), y el recuadro de ecuación de la regla de
    la idea 1 queda en «sólido → líquido → gas» (el de la idea 3, en «h · r = constante»).
11. **Práctica con motor propio**: los constructores de los 18 tipos viven en `plantillas/liquidos-practica/motor.js`,
    que usan el generador y el «Ahora tú» de la teoría (una teoría solo puede pedir motores de plantilla, no
    generadores). El motor trae el mismo azar con semilla de `nucleo/azar.js`, número a número.
12. **«volátil» con `local: true`**: Recursos naturales ya lo definía (para el petróleo); aquí es parte de la idea 4.
13. **Animación**: las ideas 3 a 6 tienen misiones de valor exacto y quedan en la lista de excusas de
    `animacion-quimica-a.test.js`; las ideas 1 y 2 se animan (moléculas en cámara lenta, celda que gira) con la lectura
    fija a propósito.
14. **Papel compartido**: el problema p3 de `quimica-conceptos` (de esta unidad) ganó sus Datos, para que el papel pase
    la regla `papel-datos` con `calidad: 2`.
15. **Prueba del curso**: qui-03 pasa a un tanque que se enfría (de 47 °C a 7 °C y a 15 °C), con su verificador que
    lo exige; qui-27 (reserva) pide la ebullición en Cusco y en Arequipa desde dos filas de la presión de vapor.
16. **La curva de presión de vapor del juego llega a 800 mmHg** (de 0 a 110 °C): con 1600 mmHg el rótulo del eje se
    salía a 390 px; la olla a presión queda en los ejemplos y en «Así se resuelve».
