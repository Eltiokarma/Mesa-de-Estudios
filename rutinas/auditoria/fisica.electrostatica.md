# Auditoría de contenido: «Electrostática» (fisica.electrostatica)

10 dic 2026, tercer tramo de la Etapa 15. La hizo un agente que no escribió la unidad (cierre delegado,
`docs/metodo/unidad/cierre-delegado.md`), y que antes terminó lo que el constructor dejó a medias (las dos pruebas
propias, los ítems de la prueba del curso, las reglas del papel). Se revisó idea por idea contra
`docs/metodo/unidad/lecciones-e10-e11.md`.
- Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`.
- Decisiones: `docs/etapa15/propuesta-fisica.md` (§9, decisiones 1 a 10).
- Lector en frío: `rutinas/frio/fisica.electrostatica.md` (cuando llegue).

**Qué se revisó.**
- **La teoría** (`contenido/teoria/fisica/electrostatica.js`): 6 ideas, 90 ejemplos, glosario, 2 mesas de laboratorio.
- **La pieza** `nucleo/kit/piezas/fis-electro.js` y su prueba.
- **La práctica:** `plantillas/fis-electro/` (12 tipos, dos por idea; 18 casos; papel de 8). Las viejas
  `condensadores`, `cargas-sistema` y `electrostatica`, en la ficha.
- **Lo compartido:** `est-01` y `est-02` de `catalogo/pruebas/fisica.json` y su bloque de `verificar.js`; el bloque
  `EST` de `nucleo/avance.js` (su prueba, en verde).
- **La app a 390 px** con `--entera --lector`, servidor propio en el puerto 4703: 48 momentos y 90 ejemplos, sin
  pantallas de error ni repetidas (md5). La primera tanda se cayó por tiempo (máquina con carga 14); se sacó con más espera.
- **Validador con `calidad: 2` simulada** en 400 semillas: 0 problemas (al empezar, 0; las correcciones de «En el
  mundo» hicieron saltar dos topes de palabras y uno de fuente, que se ajustaron).
- **`ecuaciones-ancho`** (59 pantallas, 758 renglones): 17 avisos. Dos renglones partidos después de «·» (los Datos de
  Coulomb y de placas paralelas) y uno de energía con Q: corregidos. Los otros 14 son «= ⏎ resultado corto» en cadenas
  largas («F = 9 × 10⁹ · … = ⏎ 4 × 10⁻⁵ N»), el caso que según `etapa-delegada.md` (punto 19) arregla la app; quedan.
- **`papel-reglas`** con la marca simulada: al empezar fallaban los 18 problemas de `condensadores` y
  `cargas-sistema` (sin Datos; uno sin unidad). Al cerrar: 0.

## Física, contra la propuesta

- **Orden y alcance:** carga → Coulomb → campo → potencial → condensadores → energía; el campo tiene idea propia antes
  del potencial (decisión 1). Ninguna idea usa algo posterior. Bien.
- **Unidades:** nC y cm, fuerzas de μN, campos de kN/C, potenciales de cientos de voltios. Creíbles. Bien.
- **Un color por magnitud:** q y Q naranja, r y d turquesa, F carmín, V y ΔV violeta, E en tinta, sin verde (prueba).
  Pero en la pieza de circuito los condensadores salían en naranja («C₁ = 2 μF»), el color de la carga: ahora en tinta.
- **ΔV para el voltaje y V para el potencial de un punto:** se sostiene en toda la unidad. Bien.
- **SEP «   ·   »** para separar dos igualdades en un renglón: se lee como un producto («8 × 10⁻⁹ C · q = −8 nC», ejemplo
  10 de la idea 1). Es la convención de las unidades de física con calidad 2 (fluidos, temperatura, termodinámica): no se
  cambió; va a reglas propuestas.

## Hechos de «En el mundo» (fuente primaria)

La red de la sesión solo deja buscar (no abrir páginas): se verificó con los resúmenes de las fuentes primarias.

| Idea | Hecho | Verificación | Quedó |
| --- | --- | --- | --- |
| electrizacion | El abejorro llega con carga positiva «de unas decenas de billonésimas de coulomb» | Clarke y otros, Science 340 (2013): los abejorros llegan positivos; Universidad de Bristol (2021): unos 120 pC; otra fuente, hasta 1 nC | «de unas decenas a unos cientos»; «el polen puede saltar». La pregunta (32 pC) sigue dentro del rango |
| coulomb | El agua debilita unas 80 veces la atracción | Constante dieléctrica del agua 80,1 a 20 °C (tablas) | sin cambio |
| campo | El aire deja de aislar a unos 3 × 10⁶ N/C | Rigidez dieléctrica del aire seco, unos 3 MV/m (tablas) | sin cambio |
| campo-potencial | Alfombra: miles de voltios; la chispa da q · ΔV | ESD Association, «Fundamentals», parte 1: de 1500 V a 35 000 V según la humedad. Pero en una descarga el voltaje baja mientras sale la carga: q · ΔV es una cota, no la energía | «una millonésima de coulomb o menos»; la energía es «como mucho» q · ΔV, y la pregunta pide «como mucho» |
| serie-paralelo | El dedo **sube** la capacidad del cruce | Pantallas de capacidad mutua (las de los celulares, con rejilla de cruces): el dedo **baja** la capacidad del cruce, del orden de 1 pF en una décima (patentes de los fabricantes) | **Era falso.** Texto y pregunta reescritos: baja de 10⁻¹² F a 9 × 10⁻¹³ F |
| energia-condensador | Desfibrilador: hasta 360 J, condensador de cientos de μF | Guías de la AHA: 120 a 200 J bifásico, 360 J monofásico | sin cambio |

## Cuentas rehechas aparte

Scripts en el scratchpad de la sesión (`rehacer.js`, `fugas.js`), sin el código de la unidad: leen el texto que ve el
alumno, sacan los números con expresiones regulares y calculan en SI.
- **Los 90 ejemplos:** `electrostatica.test.js` (prueba propia, ya escrita por el constructor) los rehace con sus
  fórmulas en SI. Verde.
- **Las 150 alternativas de nivel 3, a mano**, cada una con el error que nombra el resuelto: 147 bien; tres mal (A1, M2).
- **«Ahora tú» y «Así se resuelve»:** 200 semillas por idea, 2400 casos: la respuesta, con signo cuando lo lleva, y el
  sentido de la fuerza en los 267 casos de campo con carga positiva o negativa. Ningún distractor vale la correcta.
- **Distractores de «Ahora tú» y de la práctica**, por tipo: el de «sin el cuadrado» (A1) y el de «con 2 · r» estaban mal.
- **Misiones** (6) y **predicciones** (6): rehechas; un solo caso de la grilla cumple cada misión.
- **Práctica:** los 18 casos, 3 semillas por tipo con cada distractor, y los 8 problemas del papel.
- **Prueba del curso:** `est-01` (A: (18 − 8)/2 = 5; 10, 13 y 9) y `est-02` (A: C_eq = 1,5 μF, Q = 48 μC, 24 V; 8, 16, 32.
  B: C_eq = 6 μF, Q = 240 μC, 30 V; 10, 20, 40).

## Hallazgos

### Alta

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | L15 | «Ahora tú» de Coulomb y campo; práctica (`fuerza`, `campoPunto`, `dosFuentes`); papel p2, p3, p8; ejemplos 11 y 14 de Coulomb | El distractor «sin elevar al cuadrado» se calculaba con el atajo de nC y cm (90 · q₁ · q₂ / r), no en SI: «Sin elevarla sale 1080 μN» cuando ese error da 10,8 μN; «720 μN» en vez de 7,2 μN; «unos 1,73 nC» en vez de unos 17,3 nC. Lo mismo con «2 · r» (EL-DOBLE). La explicación afirmaba un valor falso | Valores en SI (correcta · r, en m); ejemplos con 7,2 μN y unos 17,3 nC; el papel se regeneró con `papel-generador.js`. Pruebas nuevas en la unidad y en el generador |
| A2 | L19 | «En el mundo» de la idea 5 | La pantalla de capacidad mutua baja la capacidad del cruce; la unidad decía que sube | Reescrito (tabla de arriba); prueba |
| A3 | prueba | `est-01`, `est-02` | Seis códigos fuera del diccionario; los cuatro enunciados repetían al generador (100 % de palabras); en `est-02` copiar un número daba atajos distintos en A y B | Ítems reescritos, `est-02A` con 2 μF, 6 μF y 32 V, seis códigos en el diccionario como hipótesis; `pruebas.test.js` en verde |
| A4 | papel | ficha de la unidad | Con `calidad: 2`, `condensadores` y `cargas-sistema` fallaban `papel-datos` en 18 problemas | `"rehacer": true` en las dos (decisión 7 de la propuesta) |

### Media

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | L15 | «Ahora tú» de electrización; práctica `contacto`; `est-01` | «Repartir solo la primera carga» y «falta el segundo contacto» con el código EL8, que es otro error (la carga se reparte por igual y no según el potencial); la práctica lo marcaba **documentado** | `EL-UNA` y `EL-UN-CONTACTO`, hipótesis; prueba |
| M2 | L15 | ejemplo 12 de la idea 3 | «2,5 × 10⁵ m/s² divide entre la carga en vez de multiplicar»: ese valor es campo · masa / carga | «pone al revés la carga y la masa: campo por masa entre carga» |
| M3 | L8 | «Ahora tú» de campo, potencial y energía | Tres casos repetían un ejemplo (campo a 3 cm de +2 nC; placas a 4 cm con 120 V; 4 μF a 10 V) | Fuera de las listas; prueba propia en verde |
| M4 | L10 | Mira de la idea 1; juego de la idea 3; Predice, Mira y regla de la idea 4 | «lado cercano» pisaba «lado lejano»; con la sonda a 3 cm, «Q = +4 nC» pisaba «q = +1 nC»; «E₂» pisaba «V = 600 V» | Rótulos en dos alturas; distancia mínima del juego 4 cm; E₂ en la misma altura que E₁ cuando apuntan a lados opuestos |
| M5 | L19 | «En el mundo» de la idea 4 | La chispa: «la energía es esa carga por la caída de potencial», pero el voltaje baja durante la descarga | «como mucho»; la pregunta también |
| M6 | L13 | Predice de las ideas 4 y 5 | La correcta era la única corta («600 V», «El de 2 μF») entre opciones con su porqué | «600 V: lo de cada esfera se suma»; «El de 2 μF, el de menos capacidad» |
| M7 | L11 | juego y figuras de la idea 5 | Los condensadores y su «C₁ = 2 μF» en naranja, el color de la carga | En tinta, como dice la propuesta |
| M8 | L1 | ejemplo 11 de Coulomb | Las fuerzas en N y la resta en μN («320 − 80») sin el paso de unidades | «3,2 × 10⁻⁴ N = 320 μN» y «8 × 10⁻⁵ N = 80 μN» |
| M9 | L7 | Datos de Coulomb, de placas y de energía con Q | Renglón partido después de «·» o con la fracción sola | Fórmula al final del renglón |

### Menor

| # | Dónde | Qué | Quedó |
| --- | --- | --- | --- |
| m1 | «Ahora tú» y nivel 3 | «unos» solo aparece en distractores (14 de 150 alternativas; 110 a 258 de 400 casos en electrización, Coulomb y serie): quien lo nota descarta una | Convención del curso; decisión 10 de la propuesta y regla propuesta |
| m2 | 14 ecuaciones | «= ⏎ resultado corto» en cadenas largas | Lo arregla la app (punto 19 de `etapa-delegada.md`) |
| m3 | práctica `campoPunto` | EL-R2V muestra el potencial en «kN/C» | Explicación reescrita: dice que ese número es el potencial en voltios |
| m4 | «En el mundo» del agua | La pregunta usa «8 × 10⁻¹⁰ N» y «10⁻¹¹ N»; la corta es la correcta | Queda |
| m5 | propuesta §6 | Decía tres tipos por idea; son dos (12) | Corregido |

### Lo que se midió y está bien

- Letra correcta de nivel 3: 6 por letra. La más larga o la más corta, única: 0 y 1 de 30 (letras y palabras).
- «Ahora tú»: la correcta, única más larga a lo más 25 de 400; única más corta a lo más 115 de 400 (azar 100).
- Predice y misiones: ninguna figura escribe la respuesta (prueba); el juego de la idea 6 deja la fuente siempre
  conectada y la Predice pregunta el caso desconectado; el de la idea 5 muestra cargas, no voltajes.
- Prosa: ninguna cuenta fuera de `ecuacion` (solo equivalencias: «e = 1,6 × 10⁻¹⁹ C», «1 nC = 10⁻⁹ C»).

## Lo que está bien y hay que copiar al molde

- La prueba propia que lee la respuesta del texto que ve el alumno y la compara con una cuenta escrita en SI.
- El juego de la idea 6 siempre conectado, para que la Predice (desconectado) no se vea antes.
- La misma pareja de esferas (+2 nC a 12 cm) para el campo cero y el potencial de 600 V: el contraste en una figura.

## Reglas que faltan en el validador

| Regla | Qué mira | ¿Automática? |
| --- | --- | --- |
| `error-en-si` | El valor de un distractor «sin cuadrado», «en cm», «con 2 · r» se calcula con las mismas unidades que la solución | En la prueba de cada unidad (como la nueva de esta) |
| `unos-solo-mal` | «unos» (o cualquier marca) no puede aparecer solo en incorrectas por encima del azar | Sí: medir en 400 semillas |
| `codigo-documentado` | Un código marcado «documentado» existe en `docs/investigacion/` con esa misma definición | Sí, con la tabla de errores |
| `sep-producto` | El separador entre igualdades no es un signo de operación (hoy «·») | Sí, pero toca las unidades con calidad 2 del curso |

## Correcciones (10 dic)

Todo lo Alto y Medio de arriba se corrigió con su prueba:
- `contenido/teoria/fisica/electrostatica.test.js`: 3 pruebas nuevas (errores en SI y valores de los ejemplos 11 y 14 de
  Coulomb; EL8 fuera de electrización; la pantalla baja la capacidad). Las dos fallas que traía (un «Ahora tú» que
  repetía un ejemplo; rótulos encimados) ya no salen: eran M3 y M4.
- `plantillas/fis-electro/generador.test.js`: prueba nueva de EL-R2 y EL-DOBLE en SI (600 semillas).
- `pruebas.test.js` en verde para física (los tres fallos de la sesión); avance, catálogo y `teoria.test.js` sin fallas
  de esta unidad.
- Lo del lector en frío (ronda 1), en `rutinas/frio/fisica.electrostatica.md`, con una prueba más (números de las
  figuras, Predice del campo sin flecha, desfibrilador de 360 J).
- **Pendiente:** m2 a m4; un dibujo para el ejemplo 14 de Coulomb (la esferita que flota: la pieza no tiene mesa
  vertical).
