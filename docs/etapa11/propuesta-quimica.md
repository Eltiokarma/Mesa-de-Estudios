# Propuesta de ideas: «Estado gaseoso»

`quimica.gases` · Etapa 11 del plan de calidad, cuarta unidad de la rama «Cálculos químicos» (viene después de
«Estequiometría»; la sigue «Líquidos, sólidos y cambios de estado») · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`) · 1 dic 2026

Gerson delegó el criterio: esta propuesta se ejecuta sin esperar su visto bueno. Lo que decidí está al final, en
«Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.** La decisión más grande es **seis ideas
sin partir la unidad**: los ocho temas del catálogo, con una idea nueva al principio (la presión como choques, el kelvin
y la presión absoluta), y la densidad y el volumen molar dentro de la idea de la ecuación de estado.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`), `docs/teoria.md` (4e a 4k y §5), las decisiones de las etapas 2 a 9 (sus
puntos), la propuesta de química de la etapa 10 y la auditoría y el informe de frío de Estequiometría (la unidad
anterior), `estequiometria.js` (mapa, cabecera, idea 1 en código), la teoría de hoy (`gases.js`, v0.1.0, cinco ideas sin
«Lee», ejemplos, misiones, leyenda, Datos ni «En el mundo»), su ficha en `catalogo/cursos/quimica.json`, la escena
`plantillas/gases/` (motor y papel con alternativas: el molde de `docs/papel-opciones.md`), los informes
`gases-soluciones-ideas-erroneas.md` (GQ1 a GQ20 y las secciones del 1 dic), `encargo-3/A-quimica.md` (registro de
gases: sin fichas que corregir; se cuida que las leyes digan que la cantidad de gas no cambia) y
`encargo-3/B-errores-quimica.md` (BQ17 y BQ18), la investigación breve de ChatGPT
(`docs/investigacion/etapa11/breve/quimica.gases.md`), las 9 preguntas de San Marcos de la unidad en
`docs/datos/admision-unmsm.csv` y `catalogo/pruebas/quimica.json` (qui-03 es de esta unidad; las formas tienen 10 pares).

---

## 0. Qué pregunta la admisión

- **San Marcos** (9 filas, 2021 a 2027-I): ley general de los gases (2; trampa: °C en vez de K), masa de un tanque con
  PV = nRT (trampa: °C), volumen molar con m³ (trampa: no pasar a litros), densidad del O₂ a 37 °C (trampa: masa atómica
  en vez de molecular), Dalton con masas (trampa: fracción en masa), Dalton y Amagat con volumen normal, Graham (trampa:
  la razón al revés) y estequiometría con gases en condiciones normales.
- **UNI** (CEPRE-UNI, semanas 10 y 11): lo mismo, más presión manométrica y absoluta, mezclas de recipientes y aire de
  combustión.
- Rama del examen: kelvin y presión absoluta → leyes con la cantidad de gas fija → PV = nRT, volumen molar y densidad →
  mezclas → Graham → el gas de una reacción. Es el orden de las ideas.

## 1. Diagnóstico de la teoría actual

1. Cinco ideas, **sin «Lee», ejemplos, «Así se resuelve», misiones, leyenda, Datos ni «En el mundo»**.
2. **Ninguna idea trata la presión como choques ni la presión absoluta**, y los errores con más respaldo del tema (GQ2,
   GQ4, GQ5: al enfriar las partículas «bajan» o «se encogen»; GQ8: el manómetro como presión de adentro) no tenían uso
   en la teoría (mesa er-rehacer del 1 dic).
3. **El juego de la idea 1 mostraba la respuesta de su Predice** (Boyle 4 L → 2 L, con el émbolo moviéndose solo).
4. **Colores**: los átomos de la lupa con colores de variable (O₂ carmín, He verde, contra la decisión de la etapa 2), n
   verde y T carmín sin ficha de colores.
5. **La idea 5 usaba ν** para el coeficiente (se confundía con V; Estequiometría ya pasó a «coef»).
6. Los «Ahora tú» tenían 3 o 4 opciones con `siFuera` de una línea, sin el valor del error ni Datos.

## 2. Qué se queda, qué cambia y qué sale

- **Se quedan**: el cilindro con émbolo y sus partículas (quim-particulas), la caja de Dalton con 0,1 atm por partícula
  (juego de la idea 4), la curva de Graham (juego de la idea 5, ahora con dos gases) y la cadena de gramos a litros (juego
  de la idea 6, ahora con bicarbonato y vinagre). Las dos mesas del laboratorio, con sus retos. La Predice de Dalton (la
  misma pregunta y los mismos ids de opción, con una opción más).
- **Cambia**: la Predice de `una-condicion` (pasa de Boyle, que el juego mostraba, a Charles con la jeringa en la
  refrigeradora), la de `ecuacion-estado` (dos gases con los mismos moles), la de `graham` (el tubo donde H₂ y O₂ se
  encuentran) y la de `gas-de-reaccion` (KClO₃ con razón 2 : 3, en condiciones normales).
- **Entra**: `presion-temperatura` (idea 1).
- **Sale**: el vapor de agua y los gases húmedos (son de «Líquidos y sólidos», tema «Gases húmedos y humedad relativa»).
- **Plantillas**: `gases` (escena) va a «Más mesas del tema» con `"rehacer": true`. Práctica nueva `gases-practica` con
  `TIPOS_POR_IDEA`, que calcula la correcta y los distractores con el motor de la escena (el molde de papel-opciones).

## 3. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `presion-temperatura` (nueva) | La presión son choques | La presión son choques de partículas: sube con más partículas o más temperatura, en kelvin; el manómetro marca el exceso sobre la de afuera. |
| 2 | `una-condicion` | Cambia una condición a la vez | Con la misma cantidad de gas, P·V/T no cambia; lo que queda fijo se tacha, y la temperatura va en kelvin. |
| 3 | `ecuacion-estado` | Cuánto ocupa un mol | PV = nRT: a igual P y T, volúmenes iguales tienen iguales moles, y un mol ocupa 22,4 L solo a 273 K y 1 atm. |
| 4 | `presiones-parciales` | Cada gas empuja por su cuenta | En una mezcla, cada gas empuja como si estuviera solo; la total es la suma, y cada parcial es su fracción molar por la total. |
| 5 | `graham` | El más liviano escapa primero | A igual P y T, la rapidez de un gas es inversa a la raíz de su masa molar: el más liviano escapa antes. |
| 6 | `gas-de-reaccion` | El gas de una reacción | La ecuación da los moles del gas; su volumen sale de PV = nRT en las condiciones en que se mide. |

**Qué da por sabido cada una**: el mol y la masa molar (Mol y composición) y la razón molar con «coef»
(Estequiometría, que entra en `requiere`). La idea 1 estrena kelvin y presión absoluta; la 2 los usa; la 3 usa la 2 (la
ley general es un caso de PV = nRT); la 4 usa la 3 para la presión total; la 5 usa la masa molar; la 6 usa la 3 y la razón
molar.

## 4. Objeto de la primera pantalla

Pieza nueva `quim-gases` (dibujo de prueba, `data-prueba`), vista `objeto`, en tinta: la rueda de bicicleta con su
inflador y manómetro (1), la jeringa con la punta tapada (2), la pelota de fútbol (3), el tanque de buceo con aire (4), el
globo de fiesta con helio (5) y la botella con vinagre y un globo con bicarbonato (6). La vista `tubo` es la de la
Predice, «Mira» y la regla de la idea 5.

## 5. Misión de «Juega»

| Idea | Juego | Misión |
| --- | --- | --- |
| 1 | Aire de la llanta en la lupa; bombeos y ciudad (Lima 1 atm, Juliaca 0,62 atm) | En Lima, bombea hasta que el manómetro marque 2 atm. |
| 2 | Cilindro con la misma cantidad de gas; V y T | Sin cambiar la temperatura, deja la presión en el doble del inicio. |
| 3 | 1 mol en el cilindro; P y T | Busca unas condiciones en que el mol ocupe 22,4 L. |
| 4 | Caja rígida con N₂ y O₂; 0,1 atm por partícula | Arma una mezcla de 1 atm en total en la que el O₂ aporte 0,2 atm. |
| 5 | Dos gases en la curva de rapidez (O₂ = 1) | Elige dos gases en que uno escape el doble de rápido que el otro. |
| 6 | Cadena gramos → moles → CO₂ → litros, con las condiciones | Consigue 2,24 L de CO₂ en condiciones normales. |

## 6. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | La llanta se enfría de noche en Juliaca de 17 °C a −8 °C: ¿cómo quedan las partículas? | Repartidas, más lentas | juntas abajo (GQ2) · más pequeñas (GQ4) · quedan menos (GQ5) |
| 2 | Jeringa con émbolo libre: 60 mL a 27 °C, a la refrigeradora hasta 7 °C | 56 mL | 60 mL, solo baja la presión (GQ20) · 15,6 mL (QU3) · 64,3 mL (QM-INVERSA) |
| 3 | 8 g de CH₄ y 22 g de CO₂ a igual P y T: ¿cuál ocupa más? | Los dos igual | el de CO₂, más masa (GQ10) · el de metano, más rápido (GQ9) · el de CO₂, moléculas grandes (QM-TAMANO) |
| 4 | (se queda) Se agrega He a la caja: ¿qué pasa con la presión del N₂? | Sigue en 0,6 atm | baja (QM-DALTON-FRACCION) · sube (QM-DALTON-EMPUJE) · baja a la mitad (QM-DALTON-ESPACIO, nueva) |
| 5 | Tubo de 100 cm con H₂ y O₂: ¿a cuántos cm del H₂ se encuentran? | 80 cm | 20 cm (GQ11) · unos 94 cm (QM-GRAHAM-SIN-RAIZ) · 50 cm (GQ9) |
| 6 | 2 KClO₃ → 2 KCl + 3 O₂ con 2 mol: ¿volumen de O₂ en condiciones normales? | 67,2 L | 44,8 L (ES14) · 29,9 L (QM-RAZON-INV) · 3 L (ES8) |

Datos de cada Predice: solo valores y equivalencias (°C en K, masas molares, «la ecuación está balanceada», 22,4 L por mol
en condiciones normales), nunca la ley. Ningún juego responde su Predice (el 1 no enfría, el 2 no deja libre el émbolo,
el 3 tiene un solo gas, el 4 no tiene He, el 5 no reparte un tubo, el 6 es 1 : 1).

## 7. Tabla de letras y símbolos

| Símbolo | Un solo significado | Aviso |
| --- | --- | --- |
| P | presión absoluta | P_man (manómetro), P_atm (afuera), P_total y P_A (mezclas) |
| V | volumen | V_A y V_total en Amagat |
| T | temperatura absoluta, en K | la temperatura en °C no lleva letra: «temperatura en °C» (t es el tiempo de Graham) |
| n | moles | n_A, n_B, n_total |
| R | 0,082 atm·L/(mol·K) | en un ejemplo, 62,4 mmHg·L/(mol·K) |
| m, M, ρ | masa, masa molar, densidad | |
| X | fracción molar | X_A |
| v, t | rapidez y tiempo de efusión | solo en la idea 5; v minúscula, nunca junto a V |
| coef | coeficiente de la ecuación | no ν (Estequiometría, cierre del 1 dic) |

## 8. Mapa de colores (un color fijo por magnitud)

| Magnitud | Token | Por qué |
| --- | --- | --- |
| P | `o` naranja | el dato que más se da; como en Termodinámica |
| V | `i` turquesa | como en Termodinámica |
| T | `h` carmín | como en Termodinámica y Temperatura y calor (no hay ángulos en la unidad) |
| n | `f` violeta | como en Mol y Estequiometría; lo que más se busca |
| v (rapidez) | `d` verde | solo en la idea 5, nunca junto a P ni T (verde contra naranja o carmín falla en daltonismo) |
| m, M, ρ, X, R, coef, t | tinta | el kit tiene cinco tokens; como Q, W y η en Termodinámica |

Las partículas van con la paleta de elementos (N con punto, O lleno, He hueco). En la mezcla de Dalton van juntos He y O,
que tienen colores cercanos (ΔE00 10,8): se distinguen por el relleno y por su rótulo (decisión 6).

## 9. Práctica: qué existe y qué se hace

- `gases` (escena con papel de alternativas): a «Más mesas del tema» con `"rehacer": true`. Su motor sigue siendo el de
  qui-03 y el de la práctica nueva.
- **Nuevo `gases-practica`** (24 tipos), cada respuesta y cada distractor con el motor de la escena:
  - `presion-temperatura`: kelvin (1) · absoluta (2) · otra-ciudad (3)
  - `una-condicion`: boyle (1) · charles (2) · gay-lussac (2) · general (3)
  - `ecuacion-estado`: volumen (1) · masa-tanque (2) · densidad (2) · masa-molar (3) · normales-m3 (3)
  - `presiones-parciales`: parcial-moles (1) · parcial-masas (2) · total-estado (2) · recipientes (3)
  - `graham`: razon (1) · tiempo (2) · masa-graham (3) · tubo (3)
  - `gas-de-reaccion`: volumen-normales (1) · volumen-condiciones (2) · masa-reactivo (2) · aire (3)
- Casos con fracciones exactas en un script aparte; papel de 8 problemas con `herramientas/papel-generador.js`.
- Prueba del curso: qui-26 a la reserva (presión parcial desde las masas), con su recálculo en `verificar.js`.

## 10. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | La presión de las llantas se mide en frío: al rodar se calientan y marcan más | NHTSA, «Tire Safety: Everything Rides On It» |
| 2 | Las bolsas de papitas selladas en la costa llegan infladas a Puno o Cusco | Museum of Science, Boston; Boyle |
| 3 | El hielo seco nunca viaja en caja hermética: un puñado de sólido son decenas de litros de gas | IATA, instrucción de embalaje 954 |
| 4 | En la altura el aire tiene el mismo 21 % de O₂, pero menos presión parcial | NOAA (20,95 % de O₂); atmósfera estándar OACI |
| 5 | Un globo de helio se desinfla en horas; uno de aire dura semanas | Qualatex, tiempos de flotación; OpenStax §9.4 |
| 6 | Velas químicas de perclorato de litio dan oxígeno de respaldo en la Estación Espacial | NASA, ASK Magazine (APPEL) |

Ninguno está en `hechos-usados.txt` ni en otra unidad (grep en `contenido/`). Ningún accidente con muertos, guerra,
alcohol, droga ni religión. Dos son peruanos y cercanos (las papitas en la sierra, el oxígeno en Juliaca y La Rinconada).
El agua que hierve a menos de 100 °C en Juliaca no entró: ya está en «Líquidos y sólidos» y en «Geometría molecular».

## 11. Riesgos de orden con otras unidades (`requiere`)

- `requiere: ['quimica.mol-y-composicion', 'quimica.estequiometria']` (sumé Estequiometría: la idea 6 usa la razón molar).
- No adelanto presión de vapor ni gases húmedos (Líquidos y sólidos), ni energía cinética con fórmula (física).
- El glosario no repite «mol», «masa molar», «razón molar» ni «volumen de combinación».

## 12. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas sin partir.** Motivo: los ocho temas caben, con la densidad y el volumen molar dentro de la ecuación de
   estado (son la misma ecuación despejada). Descartado: siete ideas con la densidad aparte (pide `septimaIdea`) y las
   cuatro ideas de ChatGPT (su idea 1 sin cuentas no llega a nivel de examen; su vapor de agua es de la unidad siguiente).
2. **Idea 1 nueva con la presión como choques, el kelvin y la presión absoluta**, con la Predice de partículas (GQ2,
   GQ4, GQ5, documentados por Köksal). Descartado: dejar el kelvin solo en la condición, como antes.
3. **Colores**: P naranja, V turquesa, T carmín (los de Termodinámica), n violeta (los de Mol y Estequiometría); m, M,
   ρ, X y R en tinta. Cambia el V de Estequiometría (verde allí, solo en una idea) a turquesa aquí. Descartado: dejar n en
   verde, como la unidad vieja, que contradecía a las dos unidades anteriores.
4. **Se conservan los cinco ids**; cuatro cambian su Predice y la unidad suma una idea: va a `REHECHAS_E6` con las
   marcas `prediccionGS` y `estudiadaGS`. La Predice de Dalton conserva pregunta e ids (más una opción).
5. **Juliaca a 0,62 atm** (atmósfera estándar OACI a 3825 m: 63 kPa), como en «Líquidos y sólidos». La presión medida
   en la estación es algo mayor (unos 0,63 atm); los dos van con «unos». Descartado: 0,6 atm redondo.
6. **He y O juntos en la caja de Dalton** aunque sus colores de elemento son cercanos: se distinguen por el relleno
   (hueco y lleno) y por el rótulo de la cuenta; la Predice conservada pide helio. La prueba de la unidad lo exige.
7. **Seguridad**: ningún texto invita a calentar un recipiente cerrado (la prueba lo vigila); los cambios son enfriar,
   dejar al sol o el calor de rodar. La pregunta qui-03 de la prueba del curso calienta un tanque rígido: no la toqué,
   pero Gerson podría cambiarla por un tanque que se enfría.
8. **Objetos de prueba** en la pieza nueva `quim-gases`; Gerson decide cuáles reemplaza.

### Decisiones tomadas al ejecutar (fases 2 a 5)

9. **Notas de la sesión a la idea 1** (aplicadas a toda la unidad): las partículas de toda lupa van repartidas parejo por
   su región, sin pisarse y arriba y abajo (la prueba lo exige; amontonadas dibujaban el error «juntas abajo»); la figura
   de la regla dice «en Lima»; el «Vale si» deja solo condiciones (273,15 y los kelvin negativos pasaron a «Mira»); la
   leyenda dice qué bolitas son N₂ y cuáles O₂.
10. **Curva de Graham**: dos gases de masas cercanas comparten un rótulo («N₂ y O₂»); separados se leían «NO₂».
11. **Laboratorio**: las dos mesas de antes (el cilindro con todo, ideas 2 y 3; tres gases bajo el émbolo, idea 4). La
    mezcla baja de 1 a 1,5 L como mínimo para que 22 partículas no se pisen. Las ideas 1, 5 y 6 aportan su juego.
12. **Prueba del curso**: qui-26 a la reserva (presión parcial desde las masas, formas con He y O₂ y con N₂ y CO₂), con su
    recálculo en `verificar.js` y tres códigos (GQ10-fraccion-en-masa, QM-DALTON-OTRO, QM-DALTON-MITAD).
13. **Ícono de la unidad** (`app/dibujos/quimica.js`): no se toca.
14. **Colores entre unidades (auditoría, 1 dic; decidido por la sesión, Gerson revisa después).** En Mol y Estequiometría
    el turquesa es M y el naranja es m; aquí el turquesa es V y el naranja es P, como en Líquidos y sólidos, Soluciones y
    Termodinámica de física. Se queda así en Gases: P, V y T van juntas en casi toda fórmula y el verde no puede ir junto
    al naranja ni al carmín, así que V no puede ser verde como en Estequiometría. Para que ningún color tenga dos papeles
    dentro de la unidad, m y M van siempre en tinta (también los gramos de la cadena de la idea 6), y la prueba lo exige.
    Estequiometría no se tocó; la propuesta para ella está en `rutinas/auditoria/quimica.gases.md`.
15. **Auditoría y lector en frío (1 dic).** Correcciones en `rutinas/auditoria/quimica.gases.md` («Correcciones (1 dic)») y
    `rutinas/frio/quimica.gases.md` («Correcciones de la ronda 1»).
