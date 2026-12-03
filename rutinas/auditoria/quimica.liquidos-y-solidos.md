# Auditoría de contenido: «Líquidos, sólidos y cambios de estado» (quimica.liquidos-y-solidos)

3 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10 y `docs/metodo/unidad/lecciones-e10-e11.md`
(revisadas idea por idea). Lo que vio el lector en frío está en `rutinas/frio/quimica.liquidos-y-solidos.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/quimica/liquidos-y-solidos.js` (v0.2.0, sin `calidad: 2`): 6 ideas con sus momentos, los
  90 ejemplos, «En el mundo», «Así se resuelve» (sus cuatro o cinco casos por idea, todos) y «Ahora tú» (200 semillas
  por idea), el glosario (19 términos) y las 3 mesas del laboratorio.
- La pieza `quim-liquidos` (nueva) y lo que la unidad dibuja con `quim-particulas`, `ejes` y `quim-red-3d`.
- La práctica `plantillas/liquidos-practica/`: 18 tipos, 200 semillas por tipo, `casos.json` y `papel.json`.
- La app a 390 px (servidor propio, puerto 4564): 48 momentos y 90 ejemplos, sin md5 repetidos ni pantallas de error.

**Cuentas, por otro camino.** Script propio en Python (Antoine del agua de 1 a 100 °C y de 99 a 374 °C, del etanol y de
la acetona escritos aparte; fracciones exactas para las celdas; densidad del propano con PM/RT):
- las 3 600 preguntas de «Ahora tú» y la práctica (200 por tipo) desde su `_datos`: 0 diferencias en la correcta;
  ningún distractor a menos del 2 % de la correcta;
- todos los ejemplos con número: celdas (8/8 + 4/2 = 3; NaCl 4 y 4; CaTiO₃; ZnS y sus cuatro distractores; CaF₂ y los
  suyos; la celda llena, 8), subidas con h · r constante, ebulliciones (La Rinconada 83 °C, olla 1,5 atm 112 °C, Cusco
  89 °C, Arequipa 92 °C y Juliaca 87 °C, olla 1,8 atm 117 °C, Huascarán 77 °C, etanol en Juliaca 67 °C), humedades y
  presiones secas, el punto de rocío (14 °C);
- «Así se resuelve»: RES2 (8, 3, 4, 3 átomos), RES3 (32; 5; 27; 7,5 mm), RES4 (Arequipa 92, Huancayo 89, Cajamarca 91,
  Puno 87 °C), RES6 (presiones secas);
- la misión de Juega 4: 520 y 530 mmHg dan 90 °C (525,8 mmHg; atmósfera estándar a 3000 m: 526).
- Validador con `calidad: 2` simulada, 200 semillas: sin hallazgos (antes y después de corregir).

**Hechos de «En el mundo», contra su fuente.**
- GLP del balón (OLADE, Osinergmin): el GLP peruano es propano y butano, licuado a unas pocas atmósferas. Propano
  líquido 0,49–0,51 g/mL; gas a 20 °C y 1 atm, 44,1/(0,082 · 293) = 1,83 g/L; razón 273 (la cifra de 270 que dan las
  fichas del propano). Con butano la razón baja a unos 240, por eso la pregunta ahora dice «propano». Nada invita a
  manipular el balón: solo «al abrir la llave, sale como gas hacia la hornilla».
- Chocolate templado (Wille y Lutton, 1966, J. Am. Oil Chem. Soc. 43): seis formas; la V funde a 33,8 °C; las I a IV,
  de 17,3 a 27,5 °C. Correcto.
- La W del aceite (SAE J300): la W es de *winter* y los grados W se clasifican en frío (arranque y bombeo). Correcto.
- Autoclave (CDC, Guideline for Disinfection and Sterilization, 2008): vapor a 121 °C. Presión de vapor del agua a
  121 °C: 1 532 mmHg (2,05 bar absolutos, unos 15 psi manométricos). Correcto.
- Descafeinado (OpenStax, Chemistry 2e §10.4, recuadro del CO₂ supercrítico): Tc 31,0 °C, Pc 72,8 atm; punto triple
  −56,6 °C y 5,1 atm; sublimación a −78,5 °C a 1 atm. Correcto.
- Aliento en Juliaca (Universidad de Illinois, «Ask the Van»): aire exhalado a unos 35 °C y casi saturado, 42 mmHg;
  sobre hielo a −5 °C caben 3,0 mmHg (CRC). Una madrugada de −5 °C en Juliaca es común entre mayo y agosto. Correcto.

**Juliaca.** La unidad usa 0,62 atm (471 mmHg) en todas partes. Con la atmósfera estándar a 3 825 m sale 0,622 atm
(473 mmHg); con Antoine, el agua hierve ahí a 87,2 °C. El encargo decía «unos 88 °C»; la unidad dice 87 °C, que es lo
que da la cuenta y lo mismo que dice `quimica.gases` («el agua hierve a unos 87 °C»). Se deja en 87 °C.

**°C y kelvin.** La unidad trabaja en °C; el motor pasa a kelvin solo por dentro (Clausius–Clapeyron, PV = nRT). Una
sola cuenta que ve el alumno necesita kelvin: el ejemplo «Moles de oxígeno seco» (n = PV/RT con 300 K); sus Datos decían
«T en kelvin» sin la equivalencia. Corregido (media 4). Nada más usa kelvin.

## Hallazgos

### Alta
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | Bug de carga | `plantillas/liquidos-practica/generador.js` | En la app la práctica carga solo `generador.js`; sin pasar por la teoría no existe `MotorLiquidosPractica` (ni `MotorLiquidos`, que este necesita) y la práctica no abre. | `cargarMotor` con XHR síncrono, rutas relativas al propio archivo: primero `../liquidos-y-solidos/motor.js`, después `./motor.js`. |
| 2 | 14 (una respuesta) | práctica, tipo `rocio` | En 20 de 200 semillas ([25, 80, 20]) el error de la proporción en grados da «100 %» junto a «Se forma rocío: queda en 100 %»; con [30, 40, 15] el vapor llena justo el aire y «100 %» es la correcta junto al rocío. Dos respuestas defendibles. | [25, 85, 20] y [30, 35, 15]. |

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 15 (distractor) | cristales, «Una celda muy llena» | La D dice «suma las aristas como si cada una valiera 1/8»; eso da 6,5, no 4. El 4 sale de esquinas y caras. | Rehecho desde su error. |
| 2 | 15 | presion-vapor, «Huascarán» | 42 °C «toma la presión en atm como si fuera la temperatura» y 87 °C «usa la presión de Juliaca», que ningún dato da. | 42 °C: 0,42 · 100 (proporción); 86 °C: usa 0,58 atm, lo que falta para 1 atm. |
| 3 | 15 | gas-humedo, «Dos cuartos» | La explicación dice que la B «mira solo cuánto vapor hay», pero la B hace bien la cuenta de 25 °C (63 %). | Rehecha: 63 % es menos que 78 %. |
| 4 | 13 | gas-humedo, «Moles de oxígeno seco» | Pide kelvin sin dar T(K) = T(°C) + 273. | Agregado a los Datos. |
| 5 | 8, 4 | pieza `quim-liquidos`, capilar | El ancho del tubo topaba en 1,5 mm: en Juega, 1,5 y 2 mm se veían iguales, y 0,5 y 1 mm no iban al doble. | Ancho proporcional a r. |
| 6 | 10 | diagrama-fases, Predice | El rótulo «hielo a −2 °C» cruza la curva de vaporización («−2'°C» del lector). | Rótulo «−2 °C» (el hielo lo dice la pregunta); prueba de que no cruza. |
| 7 | 8 | diagrama-fases, Juega y laboratorio | Pieza `ejes`: el eje P cae en 0 °C, en medio del mapa, y parece otra frontera; solo se nombra la región del punto. | Opción `y.borde` en `ejes` (no cambia a nadie más) y nombres de las tres regiones. |
| 8 | 8 | gas-humedo, Mira | Con los `desde`, en el paso 1 la caja de 20 °C (HR 81 %) salía sin agua y la gota de 15 °C ya estaba. | Las tres cajas llenas desde el paso 1, con el mismo vapor. |
| 9 | 18 | cristales y capilaridad, «Ahora tú» | La voz de Bruna habla de celdas o de mojar en preguntas que no son de eso. | Voces que valen para los tres tipos. |

### Baja
| # | Punto | Dónde | Corrección |
|---|---|---|---|
| 1 | 6 | capilaridad, ejemplos 1 y 12 | «El agua sube 18 mm en 0,6 mm» (h · r = 10,8) y 24 mm en 0,5 mm (12) contra 14,9 mm² del juego: 25 mm y 30 mm. |
| 2 | 19 | En el mundo 1 | La cuenta de 270 es del propano; la pregunta decía «GLP». Ahora dice «propano». |
| 3 | 19 | glosario | «El hielo seco que suelta humo blanco» (el humo es agua condensada) y «la cera de una vela» como amorfo (es microcristalina): cambiados. |
| 4 | 6 | laboratorio, mesa 3 | «10 °C, una mañana de invierno en Lima» (Lima no baja de 12 °C): Arequipa. |
| 5 | 3 | presion-vapor, regla | «absoluta» sin explicar: «toda la que soporta su superficie (la absoluta, no la que marca un manómetro)». |
| 6 | — | práctica | La tabla de ebullición repetía su encabezado en la segunda línea: «Más arriba: …». |

## Lo que está bien y hay que copiar al molde
- Las cuentas de presión de vapor y fases salen todas del motor, y la prueba propia las rehace con tablas propias.
- «Así se resuelve» y «Ahora tú» de listas distintas; los niveles suben de verdad (1 paso, 2 pasos, examen).
- Los hechos de «En el mundo» están bien elegidos y verificados; ninguno adelanta la Predice.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `alternativa-duplicada` | En un generador, ninguna alternativa incorrecta dice lo mismo que la correcta con otras palabras («100 %» y «queda en 100 %»). | Parcial: el número de la correcta no se repite como alternativa suelta. |
| `kelvin-en-datos` | Si los Datos dicen «T en kelvin» y el enunciado da °C, va la equivalencia. | Sí. |
| `desde-vacio` | Una caja de lupa no muestra en el paso 1 un rótulo de algo que todavía no se dibuja. | Sí (rótulo con número y cero partículas en corte 1). |
| `por-valor` | El `por` de un distractor de `alternativas()` con número se rehace en la prueba propia. | No (cada unidad lo hace a mano). |

## Correcciones (3 dic)
Todas las altas, medias y bajas de arriba, cada una con su prueba (falla con la versión anterior):
- `plantillas/liquidos-practica/generador.test.js`: el generador baja sus dos motores en un navegador sin ellos (vm con
  XHR simulado); ninguna alternativa «100 %» suelta junto al rocío (400 semillas).
- `contenido/teoria/quimica/liquidos-y-solidos.test.js`: distractores rehechos (celda llena, Huascarán, dos cuartos),
  kelvin en Datos, eje al borde y regiones del CO₂, rótulo del hielo sin cruzar la curva, partículas visibles desde el
  paso 1 con el mismo vapor, T y «Cámara lenta», piel y miel en Lee, h · r creíble en los ejemplos del agua.
- `nucleo/kit/piezas/quim-liquidos.test.js`: tubo proporcional al radio, objetos `piel` y `miel`, sol con rayos.
Pendiente: el «1/8» encimado de la celda de la regla lo dibuja `quim-red-3d` (pieza compartida); no se tocó.
