# Propuesta de ideas: «Estequiometría»

`quimica.estequiometria` · Etapa 10 del plan de calidad, tercera unidad de la rama «Cálculos químicos» (viene después de
«Mol y composición» y «Reacciones y balance»; la sigue «Estado gaseoso») · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`) · 1 dic 2026

Gerson delegó el criterio: esta propuesta se ejecuta sin esperar su visto bueno. Lo que decidí está al final, en
«Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.** La decisión más grande es **seis ideas
sin partir la unidad**: los cinco temas del catálogo, con la razón molar aparte de la vía de los moles (es donde nace el
error más documentado del tema, ES19) y el reactivo limitante en dos ideas, una con partículas (qué se acaba, qué queda en
la caja) y otra con gramos (cuánto se forma y cuánto sobra), que es lo que más pregunta San Marcos.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`), `docs/teoria.md` (4e a 4k y §5), las decisiones de las etapas 2 a 9, la
propuesta de química de la etapa 9 (modelo de formato), la unidad modelo `reacciones-y-balance.js` (mapa e idea 3 en
código), `mol-y-composicion.js` (cabecera, colores, letras e idea 6) para no repetir, la teoría de hoy
(`estequiometria.js`, v0.1.0, cuatro ideas sin «Lee», ejemplos, misiones, leyenda ni Datos), su ficha en
`catalogo/cursos/quimica.json`, sus cinco plantillas, los informes `estequiometria-ideas-erroneas.md` (con las dos
secciones del 1 dic), `encargo-3/A-quimica.md` (ficha Q05) y `encargo-3/B-errores-quimica.md` (BQ14 a BQ16), la
investigación breve de ChatGPT (`docs/investigacion/etapa10/breve/quimica.estequiometria.md`), las 37 preguntas de San
Marcos de la unidad en `docs/datos/admision-unmsm.csv` y `catalogo/pruebas/quimica.json` (qui-01, qui-02 y qui-15 ya
son de esta unidad; las formas tienen 10 pares; qui-24 es el último de la reserva).

---

## 0. Qué pregunta la admisión

- **San Marcos** (37 filas de la unidad, 2019-I a 2027-I): reactivo limitante con masas, casi siempre con la masa que
  sobra (10; trampa: dar la masa que reacciona en vez de la que queda, o comparar masas sin dividir entre coeficientes),
  rendimiento y pureza (11; trampas: dar el teórico, usar la muestra entera como pura), relaciones mol-mol y masa-masa
  tras balancear (8; trampa: relación uno a uno sin balancear), estequiometría con soluciones (normalidad, molaridad) y
  con gases en condiciones normales, que son de las unidades que vienen después.
- **UNI** (CEPRE-UNI, semana 9): las mismas, más el equivalente químico y la ley de equivalentes.
- Rama del examen: leer la razón molar → pasar por moles → hallar el limitante → calcular producto y sobrante →
  corregir por pureza y rendimiento → equivalentes. Es el orden de las ideas.

## 1. Diagnóstico de la teoría actual

1. Cuatro ideas, **sin «Lee», sin ejemplos, sin «Así se resuelve», sin misiones, sin leyenda, sin Datos** y sin «En el
   mundo».
2. **La idea 1 junta tres cosas** (mol-mol, masa-masa y volumen-volumen) y su juego no tiene meta.
3. **Colores contra la regla y contra la unidad anterior**: n turquesa y porcentajes carmín aquí, pero en «Mol y
   composición» n es violeta y M turquesa; los átomos de la lupa con colores de variable (N naranja, O rojo).
4. **La idea 2 no pregunta lo que el examen pregunta** (la masa sobrante) ni usa los errores con respaldo de partículas
   (ES25, BQ16); su «Ahora tú» solo pide moles de producto.
5. **Pureza y rendimiento**: la ficha Q05 ya se corrigió (la pureza se aplicaba dos veces). Hay que cuidar que no vuelva
   en ningún ejemplo, «Ahora tú» ni generador: la masa teórica se calcula con la parte pura y se multiplica **solo** por
   el rendimiento.
6. **La idea 4** pregunta θ sin decir qué es en cada clase de sustancia ni la ley de equivalentes.

## 2. Qué se queda, qué cambia y qué sale

- **Se quedan**: la lupa de 2 H₂ + O₂ → 2 H₂O con animación (juego de la idea 3, ahora con la paleta de elementos), la
  barra de pureza y rendimiento con sus dos manijas (juego de la idea 5), las fichas de H⁺ y OH⁻ que se van (juego de la
  idea 6), las dos mesas del laboratorio con sus retos, y tres Predice con la misma pregunta y los mismos ids de opción:
  la del N₂ y el H₂ en gramos (`via-de-los-moles`), la de la caliza (`pureza-rendimiento`) y la del H₂SO₄ que cede un
  solo H⁺ (`masa-equivalente`). Sus datos salen del enunciado a `datos`.
- **Cambia**: la Predice de `reactivo-limitante` pasa de «¿cuál limita?» a «¿qué queda en la caja?» (ES25, ES22, ES8).
- **Entran**: `razon-molar` (idea 1) y `exceso` (idea 4).
- **Sale**: el volumen-volumen de la cadena de «Mira» de la idea 1 vieja: va a la idea 1 nueva, como regla de los gases
  medidos a igual presión y temperatura (Avogadro, que la unidad pide desde Mol y composición), sin volumen molar ni
  condiciones normales (son de «Estado gaseoso»).
- **Plantillas**: `limitante-particulas`, `rendimiento-pureza` (escenas) y `estequiometria-limitante` (generador viejo
  sin Datos) van a «Más mesas del tema» con `"rehacer": true`. `soluciones-meq-ppm` y `estequiometria-admision`
  (compartidas) se quedan en la ficha con `"rehacer": ["quimica.estequiometria"]`, y cada problema de su papel dice de qué
  unidad es (`unidades`). Práctica nueva `estequiometria-practica` con `TIPOS_POR_IDEA`.

## 3. Las ideas, en orden

| # | `id` | Título (≤ 6 palabras) | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `razon-molar` (nueva) | La ecuación cuenta moles | Los coeficientes dan la proporción en moléculas y en moles, y entre gases a igual P y T, en volumen; los moles totales pueden cambiar. |
| 2 | `via-de-los-moles` | De gramos a gramos, por moles | Los coeficientes no relacionan gramos: se pasa la masa a moles, se usa la razón molar y se vuelve a masa con la otra masa molar. |
| 3 | `reactivo-limitante` | El reactivo que se acaba primero | Limita el reactivo con menor n/ν; ese cociente dice cuántas veces ocurre la ecuación, y del otro sobra lo que no gastó en esa proporción. |
| 4 | `exceso` (nueva) | Lo que se forma y sobra | El producto se calcula con el limitante; la masa sobrante es la inicial menos la que reacciona, y la masa total se conserva contando lo que sobra. |
| 5 | `pureza-rendimiento` | Pureza y rendimiento | La pureza recorta el reactivo antes de la cuenta; el rendimiento recorta el producto teórico al final; cada porcentaje se aplica una vez. |
| 6 | `masa-equivalente` | Equivalente y masa equivalente | La masa equivalente es M/θ, con θ lo que la sustancia intercambia en esa reacción; las sustancias reaccionan equivalente con equivalente. |

**Por qué va cada una en su lugar y qué da por sabido**

- **1.** Da por sabido el mol (Mol y composición, idea 2) y la ecuación balanceada (Reacciones y balance, idea 3). Lo
  nuevo: el coeficiente como razón de moles, que los moles totales no se conservan (ES14) y la ley de volúmenes de los
  gases a igual P y T como dato (Avogadro).
- **2.** Usa la idea 1 y n = m/M (Mol y composición). Lo nuevo: el camino masa → moles → razón → moles → masa, y el error
  de aplicar los coeficientes a los gramos (ES19).
- **3.** Usa la idea 1. Lo nuevo: el cociente n/ν, el limitante, el sobrante en moléculas o moles y qué queda en la caja
  (ES20, ES21, ES22, ES25, BQ16, ES9 en «Ahora tú» y ejemplos: el sobrante no va en la ecuación).
- **4.** Usa las ideas 2 y 3 y la conservación de la masa (Mol y composición, idea 6). Lo nuevo: el producto en gramos
  con el limitante, la masa sobrante y que la balanza cuadra contando el sobrante (ES15).
- **5.** Usa las ideas 2 y 4. Lo nuevo: pureza (masa pura = muestra × pureza), rendimiento (real = teórica ×
  rendimiento; rendimiento = real/teórica × 100 %) y el problema al revés (cuánta muestra hace falta).
- **6.** Usa las ideas 1 y 2 y las cargas y los EO (Nomenclatura, Reacciones y balance). Lo nuevo: θ en ácidos, bases,
  sales y agentes redox, masa equivalente, número de equivalentes y la ley de equivalentes.

## 4. Objeto de la primera pantalla

Pieza nueva `quim-estequio` (dibujo de prueba, `data-prueba`), vista `objeto`, en tinta:

| Idea | Objeto |
| --- | --- |
| 1 | El aparato de electrólisis del agua del laboratorio del colegio: dos tubos con gas, uno con el doble que el otro. |
| 2 | Una cinta de magnesio que arde, sostenida con una pinza sobre el mechero. |
| 3 | Un cohete con sus dos tanques: hidrógeno y oxígeno líquidos. |
| 4 | Un tubo de ensayo con limaduras de hierro y azufre sobre el mechero. |
| 5 | Un saco de piedra caliza con su etiqueta de pureza, junto a la balanza. |
| 6 | Un frasco de pastillas antiácidas. |

La vista `balanza` de la misma pieza es la de la idea 4: dos barras de masa a la misma escala, «antes» y «después», con
el tramo de lo que sobra punteado. La usan el juego, «Mira» y la regla de la idea 4.

## 5. Misión de «Juega»

| Idea | Juego | Misión (la comprueba el motor) |
| --- | --- | --- |
| 1 | Lupa de 2 H₂O → 2 H₂ + O₂, cada bolita es 1 mol; se elige cuánta agua se descompone | Descompón agua hasta tener 3 mol de O₂. |
| 2 | Cadena masa → moles → moles → masa de 2 Mg + O₂ → 2 MgO; se elige la masa de magnesio | Consigue 100 g de MgO. |
| 3 | Lupa de 2 H₂ + O₂ → 2 H₂O que reacciona sola, paquete por paquete (la de hoy) | Haz que limite el reactivo del que hay más moléculas. |
| 4 | Balanza antes y después de Fe + S → FeS, con la masa de hierro y la de azufre | Haz que sobren justo 8 g de azufre. |
| 5 | Barra de 100 g de caliza que pierde la impureza y lo que el horno no entrega (la de hoy, con sus manijas) | Consigue justo 28 g de CaO. |
| 6 | Fichas de un ácido o una base que entrega sus H⁺ u OH⁻ (la de hoy) | Encuentra una sustancia cuya masa equivalente sea un tercio de su masa molar. |

Las misiones de las ideas 3 y 6 son de buscar entre opciones; se excusan en la prueba de animación como las de Enlace.

## 6. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O: reaccionan 8 mol de NH₃. ¿Cuántos moles de agua se forman? | 12 mol | 6 mol, lo que dice la ecuación (ES8) · 8 mol, los mismos moles (ES14) · 5,33 mol, razón invertida (QM-RAZON-INV, hipótesis) |
| 2 | (se queda) N₂ + 3 H₂ → 2 NH₃: 28 g de N₂. ¿Qué masa de H₂ hace falta? | 6 g | 3 g (ES19) · 84 g (ES19) · 28 g (ES4) |
| 3 | 3 N₂ y 6 H₂ en una caja, N₂ + 3 H₂ → 2 NH₃: ¿qué queda al terminar? | 4 NH₃ y 1 N₂ | 4 NH₃, 1 N₂ y 4 H₂ (ES25) · solo NH₃, no sobra nada (ES22) · 2 NH₃, 2 N₂ y 3 H₂ (ES8) |
| 4 | 10 g de H₂ con 64 g de O₂, 2 H₂ + O₂ → 2 H₂O: ¿cuánta agua se forma? | 72 g | 74 g, la suma (ES15) · 90 g, limita el de menos gramos (ES20) · 36 g, los 2 mol de la ecuación (ES8) |
| 5 | (se queda) 200 g de caliza al 80 %, rendimiento 75 %: ¿qué masa de CaO? | 67,2 g | 61,6 g (QM-SUMA-PCT) · 84 g (QM-IMPURO) · 89,6 g (QM-TEORICO) |
| 6 | (se queda) H₂SO₄ + NaOH → NaHSO₄ + H₂O: ¿masa equivalente del H₂SO₄? | 98 g | 49 g (QM-EQ-FIJO) · 32,7 g (QM-EQ-FIJO) · 196 g (SO15) |

Datos de cada Predice: solo valores y equivalencias (masas molares, «la ecuación está balanceada»), nunca la relación
que se predice. Ningún juego responde su Predice: el juego 1 es el agua (razón 2 : 2 : 1), el 2 es el magnesio, el 3 es
H₂ y O₂ (no N₂ y H₂), el 4 es hierro y azufre, el 5 tiene 100 g (no 200 g) y el 6 no trae el NaHSO₄.

## 7. Tabla de letras y símbolos

| Símbolo | Un solo significado | Aviso |
| --- | --- | --- |
| n | cantidad de sustancia, en mol | viene de Mol y composición |
| m | masa, en g (o en kg o t) | |
| M | masa molar, en g/mol | |
| ν | coeficiente de una sustancia en la ecuación balanceada (se lee «nu») | sin color: es un número de la ecuación. **Cambió en el cierre (1 dic)**: se escribe «coef» (coef_B / coef_A), porque el lector en frío confundía ν con V (`rutinas/frio/quimica.estequiometria.md`) |
| V | volumen de un gas | solo en la idea 1; siempre a igual P y T |
| P, T | presión y temperatura | solo para decir «a igual P y T» |
| θ | lo que intercambia una unidad de la sustancia en esa reacción (H⁺, OH⁻, cargas o e⁻) | solo en la idea 6 |
| M_eq | masa equivalente, en g | |
| #eq | número de equivalentes | |
| A, B | la sustancia dato y la sustancia que se busca, en las fórmulas generales | n_A, ν_B… |

## 8. Mapa de colores (un color fijo por magnitud, §5b; igual que «Mol y composición»)

| Magnitud | Token | Por qué |
| --- | --- | --- |
| m, la masa | `o` naranja | el dato que se pesa |
| M y M_eq | `i` turquesa | el factor que pasa de masa a moles o a equivalentes |
| n y #eq | `f` violeta | lo que se cuenta y lo que el alumno busca casi siempre |
| pureza y rendimiento (%) | `h` carmín | los porcentajes, como en Mol y composición |
| V | `d` verde | solo en la idea 1, nunca junto a una masa (naranja–verde 0,010 en protanopía) |
| ν, θ, fórmulas, nombres | tinta | números de la ecuación, no magnitudes medidas |

Las partículas van con la paleta de elementos (`nucleo/elementos.js`) y nunca en la misma figura que un color de
variable; en una misma lupa no van dos elementos de colores cercanos. La prueba de la unidad lo revisa.

## 9. Práctica: qué existe y qué se hace

- `limitante-particulas` y `rendimiento-pureza` (escenas, con papel sin Datos) y `estequiometria-limitante` (generador
  viejo, papel sin Datos): a «Más mesas del tema» con `"rehacer": true`.
- `soluciones-meq-ppm` y `estequiometria-admision` (compartidas): `"rehacer": ["quimica.estequiometria"]` y `unidades`
  en cada problema de su papel (cambio mínimo en archivos compartidos).
- **Nuevo `estequiometria-practica`** con `TIPOS_POR_IDEA`:
  - `razon-molar`: mol-mol (1) · volumen-volumen (2) · moles totales (3)
  - `via-de-los-moles`: masa-mol (1) · masa-masa (2) · masa de reactivo para un producto (3)
  - `reactivo-limitante`: cuál limita (1) · moles de producto (2) · moles que sobran (3)
  - `exceso`: masa de producto (1) · masa que sobra (2) · balanza con sobrante (3)
  - `pureza-rendimiento`: masa pura (1) · producto real (2) · rendimiento porcentual (2) · muestra necesaria (3)
  - `masa-equivalente`: θ y masa equivalente (1) · equivalentes de una masa (2) · ley de equivalentes (3)
- Casos (`casos.json`) rehechos con fracciones exactas en un script aparte; papel con `herramientas/papel-generador.js`.
- Prueba del curso: un par a la reserva (qui-25, masa sobrante: lo que queda, no lo que reacciona), con su recálculo en
  `catalogo/pruebas/verificar.js`.

## 10. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | El cociente respiratorio: el CO₂ exhalado entre el O₂ consumido dice si el cuerpo quema azúcar (1,0) o grasa (unos 0,7) | Frayn (1983), J Appl Physiol 55: 628–634 |
| 2 | Las naves espaciales atrapan el CO₂ con hidróxido de litio porque, por cada mol de CO₂, es la base que menos pesa | NASA, sistemas de control de CO₂ con LiOH (Space Shuttle, ISS) |
| 3 | El fitoplancton arma su cuerpo con N y P en una proporción fija (16 : 1 en moles); el que falta frena el crecimiento de las algas | Redfield (1958), American Scientist 46: 205 |
| 4 | El motor principal del transbordador quemaba hidrógeno de sobra: 6 kg de O₂ por kg de H₂, cuando la ecuación pide 8 | NASA, Space Shuttle Main Engine (razón de mezcla 6,0) |
| 5 | Cerro Verde (Arequipa) muele unas 417 400 t de mineral al día para sacar menos de medio kilo de cobre por cada 100 kg | Buenaventura 20-F 2023; Freeport-McMoRan 10-K 2023 |
| 6 | En EE. UU. un antiácido debe neutralizar al menos 5 mEq de ácido por dosis: se rotula en equivalentes, no en gramos | 21 CFR 331.10 (FDA) |

Ninguno está en `hechos-usados.txt` ni en otra unidad (grep en `contenido/`). Ningún accidente con muertos, guerra,
alcohol, droga ni religión.

## 11. Riesgos de orden con otras unidades (`requiere`)

- Se queda `requiere: ['quimica.mol-y-composicion', 'quimica.reacciones-y-balance', 'aritmetica.magnitudes-proporcionales']`.
- No adelanto volumen molar ni condiciones normales (Estado gaseoso), molaridad ni normalidad (Soluciones). El volumen
  solo entra como razón entre gases a igual P y T.
- El glosario no repite «mol», «masa molar», «coeficiente», «ecuación balanceada», «reactivo» ni «producto».

## 12. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas sin partir.** Motivo: los cinco temas del catálogo, con la razón molar aparte (ES19 y ES14 necesitan su
   predicción) y el limitante en dos ideas (partículas y gramos). Descartado: las cuatro ideas de la investigación de
   ChatGPT (su idea 1, «¿qué mide un mol?», es Mol y composición) y siete ideas con pureza y rendimiento por separado
   (el examen los pide juntos y cada uno es una multiplicación).
2. **Colores de Mol y composición** (n violeta, m naranja, M turquesa, porcentajes carmín). Descartado: los de la unidad
   vieja (n turquesa), que cambiaban el color de la misma magnitud entre dos unidades seguidas.
3. **Volumen-volumen solo como razón** entre gases a igual P y T, con Avogadro en Datos; sin 22,4 L. Descartado: los
   problemas de San Marcos con volumen en condiciones normales (van en «Estado gaseoso», idea `gas-de-reaccion`).
4. **Se conservan los ids** `via-de-los-moles`, `reactivo-limitante`, `pureza-rendimiento` y `masa-equivalente`; tres
   conservan pregunta e ids de opción; `reactivo-limitante` cambia su Predice y la unidad suma dos ideas: va a
   `REHECHAS_E6` con las marcas `prediccionEQ` y `estudiadaEQ`.
5. **ES9 y ES25 en la teoría**: la Predice de la idea 3 pregunta por el dibujo final (ES25, como pide BQ16) y un tipo de
   «Ahora tú» de la idea 3 pide la ecuación de lo que pasó (ES9). Descartado: dejarlos solo en la escena vieja.
6. **Pureza y rendimiento (Q05)**: la regla escribe m_pura = m_muestra × pureza y m_real = m_teórica × rendimiento, con la
   teórica calculada desde la parte pura; una prueba de la unidad rehace la cuenta en 400 semillas y falla si la pureza
   entra dos veces.
7. **θ en la idea 6** para ácidos, bases, sales (carga total del catión) y agentes redox (electrones por fórmula); los
   óxidos quedan fuera. «Normalidad» no entra (es de Soluciones).
8. **Objetos de prueba** en la pieza nueva `quim-estequio`; Gerson decide cuáles reemplaza.
9. **No toco** `docs/datos/admision-unmsm.csv` ni la matriz de química.

### Decisiones tomadas al ejecutar (fases 2 a 5)

10. **Título de la idea 4**: «Lo que se forma y sobra» (el de la tabla pasaba el tope de 6 palabras).
11. **Notas de la sesión a la idea 1** (aplicadas): ninguna fórmula cruda con «_» en el texto (la regla decía «ν_B/ν_A»;
    ahora va con palabras y la fórmula solo en la ecuación, con subíndices de verdad; también en los Datos, que pasan a
    fichas); las ecuaciones químicas de «Lee», de «Mira» y de «En el mundo» van en su propia línea; Predice y Mira de la
    idea 1 muestran la ecuación balanceada con los coeficientes que se usan en violeta (vista `inventario` de
    `quim-reaccion`, pieza de Reacciones y balance, con su tabla «ecuación | reactor»), y el paso de los volúmenes usa la
    misma reacción (todo gas en el reactor caliente) en vez de una segunda. Las cadenas de la idea 2 llevan la ecuación
    como título. La prueba de la unidad falla si un texto visible trae «_» o «^».
12. **Rótulos H₂ y O₂** en los tubos de la electrólisis (`quim-estequio`), para que el objeto se lea sin el texto.
13. **«Ahora tú» con tres opciones o más**: con razón 1 : 1 varios errores dan el mismo número; el caso se cambia por el de
    otra semilla del mismo tipo (desplazamiento múltiplo de 12), y en la idea 2 entraron dos distractores más (los moles
    sin pasar a gramos y la masa molar ajena).
14. **Laboratorio**: tres mesas (ecuaciones y limitante, idea 3; balanza del hierro y el azufre, idea 4, nueva; la caliza,
    idea 5). Las ideas 1, 2 y 6 aportan su juego.
15. **`soluciones-meq-ppm`**: sus diez problemas de papel son de Soluciones (`unidades: ["quimica.soluciones"]`); se queda
    en la ficha con `rehacer` para esta unidad. **`estequiometria-admision`**: p1–p3 de esta unidad y de Recursos
    naturales, p4–p7 de esta unidad, p8 de Biomoléculas.
16. **Prueba del curso**: qui-25 a la reserva (masa sobrante con limitante, formas A con Mg y O₂ y B con Fe y S), con su
    recálculo en `catalogo/pruebas/verificar.js` y tres códigos (QM-SOBRA-REACCIONA, ES19-resta-masas, ES22-todo-el-exceso).
17. **Ícono de la unidad** (`app/dibujos/quimica.js`): no se toca; su texto «sobra» no es la respuesta de ninguna Predice.
