# A — Auditoría conceptual de química

Fecha: 30 de noviembre de 2026. Rama de entrega: `investigacion/encargo-3`.

## CORREGIR

| Ficha | Gravedad | Unidad / idea | Momento | Problema |
|---|---|---|---|---|
| [Q01](#q01) | leve | `acidos-y-bases` / `fuerte-no-es-concentrado` | predice, retroalimentación «debil» | Comparación incorrecta del 1 % de 0,1 M con 0,001 M |
| [Q02](#q02) | media | `acidos-y-bases` / `neutralizacion` | lee y regla/condición | Igualación de moles sin restringir la neutralización a 1:1 |
| [Q03](#q03) | leve | `liquidos-y-solidos` / `presion-vapor` | predice | Presión sin distinguir valor absoluto y manométrico |
| [Q04](#q04) | media | `liquidos-y-solidos` / `gas-humedo` | mira y condición | Presión parcial del vapor constante sin condición mecánica |
| [Q05](#q05) | grave | `estequiometria` / `pureza-rendimiento` | regla, ecuación y condición | Pureza aplicada dos veces a la masa teórica |
| [Q06](#q06) | media | `cinetica-quimica` / `factores-velocidad` | predice.coincide | Todos los átomos del polvo quedarían expuestos |
| [Q07](#q07) | leve | `cinetica-quimica` / `orden-reaccion` | mira.datos.alt (accesibilidad) | Texto alternativo con k distinto de la curva |
| [Q08](#q08) | leve | `equilibrio-quimico` / `le-chatelier` | resuelve, alt de dibujos semillas 0 y 1 | Ejemplos de HI con rótulos heredados de NO₂/N₂O₄ |
| [Q09](#q09) | media | `equilibrio-quimico` / `le-chatelier` | mira y condición | Afirmación sobre Q sin distinguir Qc y Qp |
| [Q10](#q10) | media | `recursos-naturales` / `octanaje` | predice | Octanaje usado para inferir energía por litro |
| [Q11](#q11) | media | `recursos-naturales` / `octanaje` | lee/mira/regla/resuelve | Octanaje representado por número de moléculas |
| [Q12](#q12) | grave | `recursos-naturales` / `combustion` | predice.siFuera/noCoincide y mira | Prioridad ficticia del hidrógeno al tomar oxígeno |
| [Q13](#q13) | leve | `electroquimica` / `pila-galvanica` | regla.condicion | Estado estándar identificado con 1 atm y 25 °C |
| [Q14](#q14) | media | `soluciones` / `estequiometria-solucion` | resuelve, semilla 2 y generador casoNeutra | Disolución de Ca(OH)₂ excesivamente concentrada |
| [Q15](#q15) | media | `cinetica-quimica` / `factores-velocidad` | regla y resuelve (semilla 2) | Aumento de concentración presentado como aceleración universal |
| [Q16](#q16) | grave | `ambiente-y-quimica-aplicada` / `filtrar-no-desinfecta` | mira paso 4 | Filtración y desinfección presentadas como garantía de potabilidad |
| [Q17](#q17) | media | `ambiente-y-quimica-aplicada` / `eutrofizacion` | predice, opción «algas»/retroalimentación | Consumo de oxígeno atribuido exclusivamente a bacterias |
| [Q18](#q18) | media | `ambiente-y-quimica-aplicada` / `polimeros-adicion` | mira paso 5 | Nailon explicado como producto de ácido y alcohol |
| [Q19](#q19) | media | `ambiente-y-quimica-aplicada` / `superficie-nano-corrosion` | regla | Corrosión general limitada a agua y oxígeno |
| [Q20](#q20) | media | `biomoleculas-y-productos-naturales` / `grasas-trigliceridos` | regla, fórmula y condición | Masa de triglicérido generalizada desde tres ácidos idénticos |
| [Q21](#q21) | media | `biomoleculas-y-productos-naturales` / `vitaminas-solubilidad` | mira; resuelve, semilla 1 | Ausencia de reservas deducida de hidrosolubilidad |
| [Q22](#q22) | media | `biomoleculas-y-productos-naturales` / `productos-naturales` | regla | Alcaloide definido solo por origen natural y nitrógeno |
| [Q23](#q23) | grave | `hidrocarburos` / `aromaticos` | regla.condicion | Aromaticidad definida sin contar electrones π |
| [Q24](#q24) | media | `hidrocarburos` / `cis-trans-optica` | regla | Criterio E/Z presentado como criterio universal cis/trans |
| [Q25](#q25) | media | `hidrocarburos` / `reacciones-organicas` | regla.condicion | Combustión definida como oxidación siempre completa |
| [Q26](#q26) | media | `funciones-organicas` / `amina-amida-nitrilo` | regla | Definición de amina que excluye grupos arilo |
| [Q27](#q27) | media | `tabla-periodica` / `bloques-transicion` | lee y regla | Excepciones omitidas en bloque, periodo y transición |
| [Q28](#q28) | media | `tabla-periodica` / `metales-no-metales` | predice | Brillo de silicio deducido sin condiciones del circuito |
| [Q29](#q29) | leve | `propiedades-periodicas` / `electronegatividad` | regla.condicion | Electronegatividad de gases nobles negada universalmente |
| [Q30](#q30) | grave | `enlace-quimico` / `tres-enlaces` | regla | Metal + no metal convertido en garantía de enlace iónico |
| [Q31](#q31) | media | `enlace-quimico` / `enlace-ionico` | regla y condición | Configuración de gas noble extendida a todos los cationes del grupo 13 |
| [Q32](#q32) | media | `enlace-quimico` / `resonancia` | predice, opción«todos» | Rechazo de tres N=O por falta de electrones |
| [Q33](#q33) | grave | `geometria-molecular` / `hibridacion` | lee/regla | Orbitales d presentados como necesidad de la hipervalencia |
| [Q34](#q34) | media | `geometria-molecular` / `fuerzas-intermoleculares` | regla y condición | Orden universal de fuerzas intermoleculares |
| [Q35](#q35) | grave | `nomenclatura-inorganica` / `tres-nombres` | regla | Todos los óxidos metálicos tratados como básicos e hidratables |
| [Q36](#q36) | grave | `nomenclatura-inorganica` / `peroxidos-hidruros` | regla.condicion | Metal con estado fijo utilizado para identificar peróxidos |
| [Q37](#q37) | grave | `nomenclatura-inorganica` / `arbol-funciones` | lee/mira/regla; resuelve ejemplos 7, 8, 12, 13 y generador semilla 0 | Formulación formal presentada como reacción con una especie ficticia |
| [Q38](#q38) | media | `materia-y-energia` / `propiedades` | mira pasos5–6 | Densidad como identificación única y destilación como salida pura |
| [Q39](#q39) | media | `materia-y-energia` / `fisico-quimico-nuclear` | regla | Cambio nuclear equiparado necesariamente a cambio de elemento |
| [Q40](#q40) | media | `estructura-atomica` / `nucleo-identidad` | regla | Reactividad de isótopos declarada exactamente igual |
| [Q41](#q41) | grave | `materia-y-energia` / `masa-energia` | mira paso1; resuelve ejemplo 11 | Masas atómicas denominadas masas nucleares |
| [Q42](#q42) | media | `materia-y-energia` / `vida-media` | predice/mira/regla | Decaimiento aleatorio presentado como conteo exacto de 16 núcleos |
| [Q43](#q43) | media | `propiedades-periodicas` / `radio-atomico-ionico` | resuelve, ejemplo 15 | Todos los electrones entre K y Br asignados al nivel 4 |
| [Q44](#q44) | media | `enlace-quimico` / `enlace-ionico` | resuelve, ejemplo 7 | AlCl₃ anhidro empleado como compuesto típicamente iónico |
| [Q45](#q45) | media | `enlace-quimico` / `resonancia` | resuelve, ejemplo 14 | Resonancia de CO₂ descartada por completo |
| [Q46](#q46) | leve | `estructura-atomica` / `modelos-atomicos` | resuelve, ejemplos 4 y 9 | Transición ultravioleta descrita como color visible |
| [Q47](#q47) | media | `materia-y-energia` / `sustancia-mezcla` | resuelve, ejemplo 14 | O₂ y O₃ contados como dos elementos |
| [Q48](#q48) | media | `materia-y-energia` / `sustancia-mezcla` | resuelve, ejemplos 8 y 9 | Aleación sin enlaces y NaCl como parejas aisladas |
| [Q49](#q49) | media | `materia-y-energia` / `fisico-quimico-nuclear` | resuelve, ejemplo 12 | Oxidación de hierro calculada sin especificar óxido y disponibilidad de O₂ |
| [Q50](#q50) | grave | `nomenclatura-inorganica` / `estados-oxidacion` | resuelve, ejemplos 11 y 13 | Estado de oxidación promedio atribuido a cada azufre |
| [Q51](#q51) | media | `nomenclatura-inorganica` / `tres-nombres` | resuelve, ejemplo 13 | Numeral redundante de Mg(II) confundido con nombre químicamente falso |
| [Q52](#q52) | media | `materia-y-energia` / `vida-media` | resuelve, ejemplo 13 | Decaimiento físico confundido con retención en el paciente |
| [Q53](#q53) | media | `reacciones-y-balance` / `indicios` | resuelve, ejemplo 6 | Invitación a soplar en una solución alcalina sin marco de laboratorio |
| [Q54](#q54) | leve | `mol-y-composicion` / `mol-masa-molar` | resuelve, ejemplos 3 y 6 y generador semilla 0 | Precisión final mayor que la constante de Avogadro redondeada |

## Alcance y método

Se congeló la lectura en el commit [e6e22a7](https://github.com/Eltiokarma/Mesa-de-Estudios/tree/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681). No se modificó contenido de la app. Se revisaron las 22 unidades y 110 ideas de química: los momentos disponibles de lee, predice, mira, regla y resuelve. Mundo queda fuera de este encargo; tampoco se certifican la interacción de juega ni el banco de ahora-tu.

Se leyeron los 705 ejemplos fijos, se revisaron sus desarrollos y se recomputaron las operaciones que presentan. Además se inspeccionaron los 96 generadores y muestras determinadas por semilla: al menos una salida por idea, ampliadas cuando variaban la sustancia, la reacción o el procedimiento. Se ejecutaron las semillas 0–31 de cada generador (3 072 salidas) como control estructural: sin excepciones ni valores NaN/Infinity/undefined detectados. **Ese control automático no equivale a demostrar la corrección química de las 3 072 salidas ni de todas las semillas posibles.** Las fichas identifican los casos concretos comprobados.

Las 14 ideas de estequiometría, gases y líquidos/sólidos no contienen lee ni resuelve en este corte. Se revisó lo que sí existe, pero los momentos ausentes llevan NO SE ENCONTRÓ en el registro. La falta de ejemplos no se trata como confirmación de ejemplos.

Grave: modelo o procedimiento que enseña una explicación falsa central, o garantía de seguridad injustificada. Media: generalización o condición omitida capaz de cambiar una respuesta. Leve: precisión, notación, redondeo o accesibilidad que se corrige sin cambiar el núcleo del modelo. La gravedad es juicio de esta auditoría, no una clasificación de las fuentes.

Los títulos de las fichas son síntesis del pasaje revisado, no citas literales. El número de ejemplo es su posición desde 1 dentro de `resuelve.ejemplos`; la semilla se aplica a `resuelve.generar`. Las correcciones y los contraejemplos son redacción propia apoyada en las fuentes enlazadas.

## Fichas

### Q01

**CORREGIR — leve. Comparación incorrecta del 1 % de 0,1 M con 0,001 M.**

- Ubicación: [`quimica.acidos-y-bases`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/acidos-y-bases.js), idea `fuerte-no-es-concentrado`; predice, retroalimentación «debil».
- Lo correcto: El 1 % de 0,1 M es exactamente 0,001 M. Con Ka = 1,8×10⁻⁵, la disociación resulta 1,33 %: [H⁺] ≈ 0,00133 M y pH ≈ 2,875.
- Comprobación: Ka=1,8e-5; C=.1; x=(-Ka+sqrt(Ka²+4KaC))/2=0,00133267 M; pH=2,8753..
- Fuente: [C14.3](https://openstax.org/books/chemistry-2e/pages/14-3-relative-strengths-of-acids-and-bases).

### Q02

**CORREGIR — media. Igualación de moles sin restringir la neutralización a 1:1.**

- Ubicación: [`quimica.acidos-y-bases`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/acidos-y-bases.js), idea `neutralizacion`; lee y regla/condición.
- Lo correcto: La igualdad de moles vale para una neutralización 1:1. Escribir HA con NaOH/KOH, o incluir los coeficientes: con Ca(OH)₂ se necesitan dos moles de HA por mol de base.
- Fuente: [C14.7](https://openstax.org/books/chemistry-2e/pages/14-7-acid-base-titrations).

### Q03

**CORREGIR — leve. Presión sin distinguir valor absoluto y manométrico.**

- Ubicación: [`quimica.liquidos-y-solidos`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/liquidos-y-solidos.js), idea `presion-vapor`; predice.
- Lo correcto: Rotular «presión absoluta de 200 kPa sobre la superficie». Evitar que «por encima» se interprete como sobrepresión manométrica; 120 °C corresponde aproximadamente a 200 kPa absolutos.
- Fuente: [C10.3](https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions).

### Q04

**CORREGIR — media. Presión parcial del vapor constante sin condición mecánica.**

- Ubicación: [`quimica.liquidos-y-solidos`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/liquidos-y-solidos.js), idea `gas-humedo`; mira y condición.
- Lo correcto: Indicar enfriamiento a presión total constante, antes de condensar. En un recipiente rígido Pv cambia con T: 2×293,15/303,15 = 1,934 kPa; la humedad relativa sería 82,65 %, no 85 %.
- Comprobación: Si rígido: Pv20=2*293,15/303,15=1,9340 kPa; HR≈82,65 %, no 85 %.
- Fuente: [C9.3](https://openstax.org/books/chemistry-2e/pages/9-3-stoichiometry-of-gaseous-substances-mixtures-and-reactions); [C10.3](https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions).

### Q05

**CORREGIR — grave. Pureza aplicada dos veces a la masa teórica.**

- Ubicación: [`quimica.estequiometria`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/estequiometria.js), idea `pureza-rendimiento`; regla, ecuación y condición.
- Lo correcto: Si la masa teórica ya se calculó con la fracción pura, multiplicar únicamente por el rendimiento. Alternativamente, definir una masa base para muestra 100 % pura y multiplicarla por pureza y rendimiento.
- Comprobación: 200 g×0,80/100 g mol−1×56 g mol−1=89,6 g teóricos; ×0,75=67,2 g. Fórmula literal con la definición actual daría 53,76 g.
- Fuente: [C4.4](https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields).

### Q06

**CORREGIR — media. Todos los átomos del polvo quedarían expuestos.**

- Ubicación: [`quimica.cinetica-quimica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/cinetica-quimica.js), idea `factores-velocidad`; predice.coincide.
- Lo correcto: Pulverizar aumenta la fracción de átomos expuestos en la superficie; no deja accesibles todos los átomos del sólido.
- Fuente: [C12.2](https://openstax.org/books/chemistry-2e/pages/12-2-factors-affecting-reaction-rates).

### Q07

**CORREGIR — leve. Texto alternativo con k distinto de la curva.**

- Ubicación: [`quimica.cinetica-quimica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/cinetica-quimica.js), idea `orden-reaccion`; mira.datos.alt (accesibilidad).
- Lo correcto: El texto alternativo debe decir r = 0,2[A]². Los puntos y la curva sí usan k = 0,2, igual que el desarrollo; la discrepancia está en el texto de accesibilidad.
- Comprobación: .002/.1**2=.2; .5*.1**2=.005.
- Fuente: [C12.3](https://openstax.org/books/chemistry-2e/pages/12-3-rate-laws).

### Q08

**CORREGIR — leve. Ejemplos de HI con rótulos heredados de NO₂/N₂O₄.**

- Ubicación: [`quimica.equilibrio-quimico`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/equilibrio-quimico.js), idea `le-chatelier`; resuelve, alt de dibujos semillas 0 y 1.
- Lo correcto: Nombrar HI como producto y H₂/I₂ como reactivos en estos ejemplos. Los rótulos y textos alternativos arrastran otra reacción (NO₂/N₂O₄).
- Fuente: [C13.3](https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle).

### Q09

**CORREGIR — media. Afirmación sobre Q sin distinguir Qc y Qp.**

- Ubicación: [`quimica.equilibrio-quimico`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/equilibrio-quimico.js), idea `le-chatelier`; mira y condición.
- Lo correcto: Precisar Qc para el calentamiento instantáneo a volumen fijo: las concentraciones inicialmente no cambian. Qp puede variar con T. La adición de gas inerte a volumen fijo debe mantener también la temperatura.
- Fuente: [C13.3](https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle).

### Q10

**CORREGIR — media. Octanaje usado para inferir energía por litro.**

- Ubicación: [`quimica.recursos-naturales`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/recursos-naturales.js), idea `octanaje`; predice.
- Lo correcto: El octanaje no permite decidir la energía por litro. Cambiar la respuesta a «No se puede saber solo con esos números»: composición y densidad también intervienen.
- Fuente: [O3](https://openstax.org/books/organic-chemistry/pages/3-chemistry-matters-gasoline).

### Q11

**CORREGIR — media. Octanaje representado por número de moléculas.**

- Ubicación: [`quimica.recursos-naturales`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/recursos-naturales.js), idea `octanaje`; lee/mira/regla/resuelve.
- Lo correcto: El patrón usa porcentaje en volumen de isooctano, no proporción de moléculas. Las fichas deben representar porciones iguales de volumen; rotular % v/v y acotar esta construcción a la escala 0–100.
- Fuente: [EPA-oct](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=9100IEXW.TXT).

### Q12

**CORREGIR — grave. Prioridad ficticia del hidrógeno al tomar oxígeno.**

- Ubicación: [`quimica.recursos-naturales`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/recursos-naturales.js), idea `combustion`; predice.siFuera/noCoincide y mira.
- Lo correcto: La ecuación 2CH₄ + 3O₂ → 2CO + 4H₂O es un balance global idealizado. No es un mecanismo en que H toma oxígeno primero; la proporción inicial no determina por sí sola todos los productos reales.
- Fuente: [C4.4](https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields); [O3](https://openstax.org/books/organic-chemistry/pages/3-chemistry-matters-gasoline).

### Q13

**CORREGIR — leve. Estado estándar identificado con 1 atm y 25 °C.**

- Ubicación: [`quimica.electroquimica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/electroquimica.js), idea `pila-galvanica`; regla.condicion.
- Lo correcto: Usar actividad unitaria y presión estándar de 1 bar. 1 mol/L es una aproximación escolar para solutos; 25 °C corresponde a la tabla consultada, no a la definición universal de estado estándar.
- Fuente: [C17.3](https://openstax.org/books/chemistry-2e/pages/17-3-electrode-and-cell-potentials).

### Q14

**CORREGIR — media. Disolución de Ca(OH)₂ excesivamente concentrada.**

- Ubicación: [`quimica.soluciones`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/soluciones.js), idea `estequiometria-solucion`; resuelve, semilla 2 y generador casoNeutra.
- Lo correcto: Una disolución homogénea de Ca(OH)₂ 0,5 mol/L no es viable a temperatura ambiente. Usar, por ejemplo, 0,005 mol/L y recalcular; una suspensión exigiría explicaciones adicionales.
- Comprobación: Con10mL HCl0,5M se requieren2,5mmol Ca(OH)₂; a0,005M V=500mL..
- Fuente: [CaOH](https://openstax.org/books/chemistry-atoms-first-2e/pages/15-1-precipitation-and-dissolution).

### Q15

**CORREGIR — media. Aumento de concentración presentado como aceleración universal.**

- Ubicación: [`quimica.cinetica-quimica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/cinetica-quimica.js), idea `factores-velocidad`; regla y resuelve (semilla 2).
- Lo correcto: Acotar la afirmación a reacciones de orden positivo respecto de ese reactivo. En orden cero, aumentar su concentración no aumenta la velocidad.
- Fuente: [C12.3](https://openstax.org/books/chemistry-2e/pages/12-3-rate-laws).

### Q16

**CORREGIR — grave. Filtración y desinfección presentadas como garantía de potabilidad.**

- Ubicación: [`quimica.ambiente-y-quimica-aplicada`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/ambiente-y-quimica-aplicada.js), idea `filtrar-no-desinfecta`; mira paso 4.
- Lo correcto: Filtrar y desinfectar reduce riesgos microbiológicos, pero no garantiza potabilidad. También se necesitan control de contaminantes químicos y eficacia comprobada del tratamiento. Alinear este paso con la propia advertencia de la condición.
- Fuente: [OMS](https://www.who.int/publications/i/item/9789240121225).

### Q17

**CORREGIR — media. Consumo de oxígeno atribuido exclusivamente a bacterias.**

- Ubicación: [`quimica.ambiente-y-quimica-aplicada`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/ambiente-y-quimica-aplicada.js), idea `eutrofizacion`; predice, opción «algas»/retroalimentación.
- Lo correcto: Las algas también respiran, incluso de día. La fotosíntesis puede superar ese consumo durante las horas iluminadas; la respiración y la descomposición contribuyen a la pérdida de oxígeno.
- Fuente: [OU-eutro](https://www.open.edu/openlearn/nature-environment/effects-pollutants-on-the-aquatic-environment/content-section-4).

### Q18

**CORREGIR — media. Nailon explicado como producto de ácido y alcohol.**

- Ubicación: [`quimica.ambiente-y-quimica-aplicada`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/ambiente-y-quimica-aplicada.js), idea `polimeros-adicion`; mira paso 5.
- Lo correcto: PET tiene enlaces éster; nailon 6,6 se obtiene de diácido y diamina y tiene enlaces amida. No presentar ambos como productos de ácido y alcohol. El nailon 6 se obtiene por otra vía.
- Fuente: [O31.4](https://openstax.org/books/organic-chemistry/pages/31-4-step-growth-polymers).

### Q19

**CORREGIR — media. Corrosión general limitada a agua y oxígeno.**

- Ubicación: [`quimica.ambiente-y-quimica-aplicada`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/ambiente-y-quimica-aplicada.js), idea `superficie-nano-corrosion`; regla.
- Lo correcto: Acotar agua y oxígeno a la herrumbre del hierro en aire húmedo. La corrosión es más amplia: un metal también puede oxidarse en un ácido liberando H₂.
- Fuente: [C17.6](https://openstax.org/books/chemistry-2e/pages/17-6-corrosion); [C17.3](https://openstax.org/books/chemistry-2e/pages/17-3-electrode-and-cell-potentials).

### Q20

**CORREGIR — media. Masa de triglicérido generalizada desde tres ácidos idénticos.**

- Ubicación: [`quimica.biomoleculas-y-productos-naturales`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/biomoleculas-y-productos-naturales.js), idea `grasas-trigliceridos`; regla, fórmula y condición.
- Lo correcto: La fórmula 92 + 3Mácido − 54 vale si los tres ácidos son iguales. Para un triglicérido mixto: 92 + M₁ + M₂ + M₃ − 54.
- Fuente: [O27.1](https://openstax.org/books/organic-chemistry/pages/27-1-waxes-fats-and-oils).

### Q21

**CORREGIR — media. Ausencia de reservas deducida de hidrosolubilidad.**

- Ubicación: [`quimica.biomoleculas-y-productos-naturales`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/biomoleculas-y-productos-naturales.js), idea `vitaminas-solubilidad`; mira; resuelve, semilla 1.
- Lo correcto: El exceso de muchas vitaminas hidrosolubles se elimina por orina, pero no todas carecen de reservas: la B12 puede almacenarse durante años. Corregir además la frase del generador que hace parecer que C pertenece al grupo B.
- Fuente: [B12](https://ods.od.nih.gov/factsheets/Vitaminb12-HealthProfessional/).

### Q22

**CORREGIR — media. Alcaloide definido solo por origen natural y nitrógeno.**

- Ubicación: [`quimica.biomoleculas-y-productos-naturales`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/biomoleculas-y-productos-naturales.js), idea `productos-naturales`; regla.
- Lo correcto: No basta contener nitrógeno y ser natural para ser alcaloide: aminoácidos y proteínas son contraejemplos. Acotar también la explicación por conjugación a los colorantes orgánicos mostrados, sin convertirla en definición de cualquier pigmento.
- Fuente: [I-alcal](https://goldbook.iupac.org/terms/view/A00220).

### Q23

**CORREGIR — grave. Aromaticidad definida sin contar electrones π.**

- Ubicación: [`quimica.hidrocarburos`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/hidrocarburos.js), idea `aromaticos`; regla.condicion.
- Lo correcto: Para los anillos monocíclicos sencillos estudiados, exigir ciclo plano, conjugación continua y 4n+2 electrones π. Un ciclo plano conjugado de 4n electrones puede ser antiaromático; alternar dobles enlaces no basta.
- Fuente: [O15.3](https://openstax.org/books/organic-chemistry/pages/15-3-aromaticity-and-the-huckel-4n-2-rule).

### Q24

**CORREGIR — media. Criterio E/Z presentado como criterio universal cis/trans.**

- Ubicación: [`quimica.hidrocarburos`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/hidrocarburos.js), idea `cis-trans-optica`; regla.
- Lo correcto: Dos grupos distintos en cada carbono del doble enlace permite distinguir E/Z. Cis/trans requiere grupos comparables en ambos extremos; no es aplicable sin más a cuatro sustituyentes diferentes.
- Fuente: [O-EZ](https://chem.libretexts.org/Courses/University_of_Alberta_Augustana_Campus/AUCHE_250%3A_Organic_Chemistry_I/07%3A_Eliminations/7.03%3A_Sequence_Rules_-_The_EZ_Designation).

### Q25

**CORREGIR — media. Combustión definida como oxidación siempre completa.**

- Ubicación: [`quimica.hidrocarburos`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/hidrocarburos.js), idea `reacciones-organicas`; regla.condicion.
- Lo correcto: La combustión puede ser completa o incompleta. Presentar la completa como el caso que produce CO₂ y H₂O, coherentemente con recursos naturales.
- Fuente: [C4.4](https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields).

### Q26

**CORREGIR — media. Definición de amina que excluye grupos arilo.**

- Ubicación: [`quimica.funciones-organicas`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/funciones-organicas.js), idea `amina-amida-nitrilo`; regla.
- Lo correcto: Incluir aminas alifáticas y aromáticas: sustitución de uno o más H de NH₃ por grupos alquilo o arilo. NH₃ no se clasifica por sí mismo como amina.
- Fuente: [I-amina](https://goldbook.iupac.org/terms/view/A00274); [C20.4](https://openstax.org/books/chemistry-2e/pages/20-4-amines-and-amides).

### Q27

**CORREGIR — media. Excepciones omitidas en bloque, periodo y transición.**

- Ubicación: [`quimica.tabla-periodica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/tabla-periodica.js), idea `bloques-transicion`; lee y regla.
- Lo correcto: Separar las tres reglas: He está en grupo 18 y bloque s; Pd, [Kr]4d¹⁰, está en periodo 5 aunque el mayor n ocupado sea 4; bloque d no equivale exactamente a transición según IUPAC (subcapa d incompleta en átomo o catión).
- Fuente: [C6.4](https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations); [Pd](https://periodic-table.rsc.org/element/46/Palladium); [I-trans](https://goldbook.iupac.org/terms/view/T06456).

### Q28

**CORREGIR — media. Brillo de silicio deducido sin condiciones del circuito.**

- Ubicación: [`quimica.tabla-periodica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/tabla-periodica.js), idea `metales-no-metales`; predice.
- Lo correcto: El brillo depende de dopaje, temperatura, geometría, contactos y circuito. «No prende» puede ser razonable para silicio intrínseco. Dar condiciones o preguntar por datos comparados de conductividad.
- Fuente: [P9.3](https://openstax.org/books/university-physics-volume-2/pages/9-3-resistivity-and-resistance).

### Q29

**CORREGIR — leve. Electronegatividad de gases nobles negada universalmente.**

- Ubicación: [`quimica.propiedades-periodicas`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/propiedades-periodicas.js), idea `electronegatividad`; regla.condicion.
- Lo correcto: Decir «en esta tabla escolar se omiten los gases nobles». No afirmar que carecen siempre de electronegatividad: existen valores de Pauling para Xe y Kr.
- Fuente: [EN](https://pubchem.ncbi.nlm.nih.gov/ptable/electronegativity/).

### Q30

**CORREGIR — grave. Metal + no metal convertido en garantía de enlace iónico.**

- Ubicación: [`quimica.enlace-quimico`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/enlace-quimico.js), idea `tres-enlaces`; regla.
- Lo correcto: Metal + no metal es una orientación escolar, no una garantía de enlace iónico. AlCl₃ anhidro y BeCl₂ presentan importante carácter covalente; distinguir formulación por estados de oxidación de estructura y enlace.
- Fuente: [C2.6](https://openstax.org/books/chemistry-2e/pages/2-6-molecular-and-ionic-compounds).

### Q31

**CORREGIR — media. Configuración de gas noble extendida a todos los cationes del grupo 13.**

- Ubicación: [`quimica.enlace-quimico`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/enlace-quimico.js), idea `enlace-ionico`; regla y condición.
- Lo correcto: Limitar la conclusión de configuración de gas noble a los ejemplos que la cumplen. Ga³⁺ = [Ar]3d¹⁰ es un contraejemplo del grupo 13.
- Fuente: [C6.4](https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations).

### Q32

**CORREGIR — media. Rechazo de tres N=O por falta de electrones.**

- Ubicación: [`quimica.enlace-quimico`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/enlace-quimico.js), idea `resonancia`; predice, opción«todos».
- Lo correcto: En NO₃⁻, tres N=O pueden dibujarse con 24 electrones, pero dejan doce alrededor del N, que es de segundo periodo. El problema es violar el octeto, no que falten electrones.
- Fuente: [C7.4](https://openstax.org/books/chemistry-2e/pages/7-4-formal-charges-and-resonance).

### Q33

**CORREGIR — grave. Orbitales d presentados como necesidad de la hipervalencia.**

- Ubicación: [`quimica.geometria-molecular`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/geometria-molecular.js), idea `hibridacion`; lee/regla.
- Lo correcto: Presentar hibridación como modelo. Las etiquetas escolares sp³d/sp³d² no prueban participación necesaria de orbitales d en hipervalentes del bloque principal. VSEPR predice cinco/seis regiones sin imponer ese mecanismo de enlace.
- Fuente: [Hiper](https://chem.libretexts.org/Courses/Ursinus_College/CHEM322:_Inorganic_Chemistry/02:_Molecular_Structure/2.02:_Lewis_Structures_and_Molecular_Shape/2.2.04:_Expanded_Octets).

### Q34

**CORREGIR — media. Orden universal de fuerzas intermoleculares.**

- Ubicación: [`quimica.geometria-molecular`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/geometria-molecular.js), idea `fuerzas-intermoleculares`; regla y condición.
- Lo correcto: La jerarquía orienta solo al comparar sustancias suficientemente semejantes. Tamaño y polarizabilidad pueden hacer dominante la dispersión; no asegurar que los puentes de H siempre vencen a cualquier molécula más pesada.
- Fuente: [C10.1](https://openstax.org/books/chemistry-2e/pages/10-1-intermolecular-forces).

### Q35

**CORREGIR — grave. Todos los óxidos metálicos tratados como básicos e hidratables.**

- Ubicación: [`quimica.nomenclatura-inorganica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/nomenclatura-inorganica.js), idea `tres-nombres`; regla.
- Lo correcto: Hay óxidos anfóteros (Al₂O₃, ZnO), neutros (CO, NO) y metálicos ácidos (CrO₃). Tampoco todos reaccionan con agua para dar hidróxidos. Clasificar por comportamiento ácido-base, no exclusivamente por metal/no metal.
- Fuente: [C18.9](https://openstax.org/books/chemistry-2e/pages/18-9-occurrence-preparation-and-compounds-of-oxygen).

### Q36

**CORREGIR — grave. Metal con estado fijo utilizado para identificar peróxidos.**

- Ubicación: [`quimica.nomenclatura-inorganica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/nomenclatura-inorganica.js), idea `peroxidos-hidruros`; regla.condicion.
- Lo correcto: Un metal con estado fijo no identifica un peróxido: KO₂ es superóxido, con EO medio del oxígeno −1/2. Distinguir óxido, peróxido y superóxido por composición y especie aniónica.
- Fuente: [C18.9](https://openstax.org/books/chemistry-2e/pages/18-9-occurrence-preparation-and-compounds-of-oxygen).

### Q37

**CORREGIR — grave. Formulación formal presentada como reacción con una especie ficticia.**

- Ubicación: [`quimica.nomenclatura-inorganica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/nomenclatura-inorganica.js), idea `arbol-funciones`; lee/mira/regla; resuelve ejemplos 7, 8, 12, 13 y generador semilla 0.
- Lo correcto: No representar una suma de átomos como especie química intermedia ni perder átomos al simplificar. Escribir Cl₂O₇ + H₂O → 2HClO₄. Formular un hidróxido por cargas no demuestra que se obtenga al mojar el óxido.
- Comprobación: izquierda H2Cl2O8;derecha 2HClO4mantiene H2Cl2O8.
- Fuente: [C4.4](https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields); [I-nom](https://iupac.qmul.ac.uk/BriefGuide/inorganic.html).

### Q38

**CORREGIR — media. Densidad como identificación única y destilación como salida pura.**

- Ubicación: [`quimica.materia-y-energia`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/materia-y-energia.js), idea `propiedades`; mira pasos5–6.
- Lo correcto: Una densidad de 19,3 g/cm³ es compatible con oro, pero no identifica unívocamente el material. En destilación de una mezcla, ambos componentes pueden estar en el vapor; este se enriquece en el más volátil.
- Fuente: [C11.4](https://openstax.org/books/chemistry-2e/pages/11-4-colligative-properties); [Dens](https://periodic-table.rsc.org/element/74/Tungsten).

### Q39

**CORREGIR — media. Cambio nuclear equiparado necesariamente a cambio de elemento.**

- Ubicación: [`quimica.materia-y-energia`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/materia-y-energia.js), idea `fisico-quimico-nuclear`; regla.
- Lo correcto: Un cambio nuclear modifica el núcleo; no exige cambiar de elemento. En emisión gamma no cambia Z.
- Fuente: [C21.2](https://openstax.org/books/chemistry-2e/pages/21-2-nuclear-equations).

### Q40

**CORREGIR — media. Reactividad de isótopos declarada exactamente igual.**

- Ubicación: [`quimica.estructura-atomica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/estructura-atomica.js), idea `nucleo-identidad`; regla.
- Lo correcto: Los isótopos tienen propiedades químicas muy semejantes, pero pueden presentar diferencias de velocidad o equilibrio por efecto isotópico. Sustituir «igual» por esa precisión.
- Fuente: [I-isot](https://old.goldbook.iupac.org/html/I/I03327.html).

### Q41

**CORREGIR — grave. Masas atómicas denominadas masas nucleares.**

- Ubicación: [`quimica.materia-y-energia`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/materia-y-energia.js), idea `masa-energia`; mira paso1; resuelve ejemplo 11.
- Lo correcto: Los valores empleados son masas de átomos neutros, no de núcleos. Cambiar la identificación y explicitar el balance completo, o utilizar masas nucleares con el correspondiente balance de positrones y electrones.
- Comprobación: 4×masaátomoH≈4,03130u;masaátomoHe≈4,00260u;Δ≈0,02870u. Protón≈1,007276u;alfa≈4,001506u..
- Fuente: [P-masas](https://openstax.org/books/college-physics-2e/pages/a-atomic-masses).

### Q42

**CORREGIR — media. Decaimiento aleatorio presentado como conteo exacto de 16 núcleos.**

- Ubicación: [`quimica.materia-y-energia`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/materia-y-energia.js), idea `vida-media`; predice/mira/regla.
- Lo correcto: Rotular las fichas como fracciones de una población grande o valores esperados. Dieciséis núcleos individuales no garantizan exactamente ocho y luego cuatro supervivientes.
- Fuente: [C21.3](https://openstax.org/books/chemistry-2e/pages/21-3-radioactive-decay).

### Q43

**CORREGIR — media. Todos los electrones entre K y Br asignados al nivel 4.**

- Ubicación: [`quimica.propiedades-periodicas`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/propiedades-periodicas.js), idea `radio-atomico-ionico`; resuelve, ejemplo 15.
- Lo correcto: Entre K y Br también se llena 3d. La tendencia del radio entre los elementos representativos no significa que todos los electrones añadidos vayan a n = 4.
- Fuente: [C6.4](https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations).

### Q44

**CORREGIR — media. AlCl₃ anhidro empleado como compuesto típicamente iónico.**

- Ubicación: [`quimica.enlace-quimico`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/enlace-quimico.js), idea `enlace-ionico`; resuelve, ejemplo 7.
- Lo correcto: Reemplazar el ejemplo por MgCl₂, o preguntar únicamente por formulación formal. AlCl₃ anhidro no es un buen ejemplo de compuesto típicamente iónico.
- Fuente: [C2.6](https://openstax.org/books/chemistry-2e/pages/2-6-molecular-and-ionic-compounds).

### Q45

**CORREGIR — media. Resonancia de CO₂ descartada por completo.**

- Ubicación: [`quimica.enlace-quimico`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/enlace-quimico.js), idea `resonancia`; resuelve, ejemplo 14.
- Lo correcto: CO₂ admite contribuyentes con separación de cargas; O=C=O es el principal. Preguntar por formas equivalentes de importancia comparable o retirar CO₂ de esa alternativa.
- Fuente: [C7.4](https://openstax.org/books/chemistry-2e/pages/7-4-formal-charges-and-resonance).

### Q46

**CORREGIR — leve. Transición ultravioleta descrita como color visible.**

- Ubicación: [`quimica.estructura-atomica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/estructura-atomica.js), idea `modelos-atomicos`; resuelve, ejemplos 4 y 9.
- Lo correcto: El salto 2→1 de H emite aproximadamente 121,6 nm, ultravioleta. Decir «fotón de frecuencia definida»; reservar color visible para un salto que sí lo produzca.
- Fuente: [P-Bohr](https://openstax.org/books/chemistry-2e/pages/6-2-the-bohr-model).

### Q47

**CORREGIR — media. O₂ y O₃ contados como dos elementos.**

- Ubicación: [`quimica.materia-y-energia`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/materia-y-energia.js), idea `sustancia-mezcla`; resuelve, ejemplo 14.
- Lo correcto: O₂ y O₃ son dos sustancias simples o alótropos del mismo elemento: oxígeno. No son dos elementos químicos.
- Fuente: [C2.6](https://openstax.org/books/chemistry-2e/pages/2-6-molecular-and-ionic-compounds); [I-nom](https://iupac.qmul.ac.uk/BriefGuide/inorganic.html).

### Q48

**CORREGIR — media. Aleación sin enlaces y NaCl como parejas aisladas.**

- Ubicación: [`quimica.materia-y-energia`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/materia-y-energia.js), idea `sustancia-mezcla`; resuelve, ejemplos 8 y 9.
- Lo correcto: El bronce tiene enlace metálico y NaCl forma una red iónica. Una mezcla no se define por ausencia de enlaces, ni una fórmula unidad es una pareja molecular aislada.
- Fuente: [C2.6](https://openstax.org/books/chemistry-2e/pages/2-6-molecular-and-ionic-compounds).

### Q49

**CORREGIR — media. Oxidación de hierro calculada sin especificar óxido y disponibilidad de O₂.**

- Ubicación: [`quimica.materia-y-energia`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/materia-y-energia.js), idea `fisico-quimico-nuclear`; resuelve, ejemplo 12.
- Lo correcto: Declarar oxidación completa idealizada a Fe₂O₃, oxígeno suficiente y retención de productos. Los datos de masa de recipientes no garantizan esas condiciones; otros óxidos de hierro son posibles.
- Fuente: [C18.9](https://openstax.org/books/chemistry-2e/pages/18-9-occurrence-preparation-and-compounds-of-oxygen); [C4.4](https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields).

### Q50

**CORREGIR — grave. Estado de oxidación promedio atribuido a cada azufre.**

- Ubicación: [`quimica.nomenclatura-inorganica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/nomenclatura-inorganica.js), idea `estados-oxidacion`; resuelve, ejemplos 11 y 13.
- Lo correcto: +2 es el estado de oxidación promedio del azufre en tiosulfato. Sus átomos inequivalentes se asignan +5 y −1 con el algoritmo IUPAC considerado. Preguntar por promedio, no por «cada azufre».
- Fuente: [I-EO](https://www.degruyterbrill.com/document/doi/10.1515/pac-2015-1204/pdf).

### Q51

**CORREGIR — media. Numeral redundante de Mg(II) confundido con nombre químicamente falso.**

- Ubicación: [`quimica.nomenclatura-inorganica`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/nomenclatura-inorganica.js), idea `tres-nombres`; resuelve, ejemplo 13.
- Lo correcto: Mg(II) expresa correctamente su estado en MgO, aunque el numeral sea redundante y normalmente se omita. La alternativa solo puede rechazarse si la pregunta exige explícitamente la convención escolar abreviada.
- Fuente: [I-nom](https://iupac.qmul.ac.uk/BriefGuide/inorganic.html).

### Q52

**CORREGIR — media. Decaimiento físico confundido con retención en el paciente.**

- Ubicación: [`quimica.materia-y-energia`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/materia-y-energia.js), idea `vida-media`; resuelve, ejemplo 13.
- Lo correcto: 6,25 % es el remanente por decaimiento físico de cuatro semividas. Añadir que se desprecia eliminación biológica; la actividad retenida en un paciente depende de la semivida efectiva.
- Fuente: [C21.3](https://openstax.org/books/chemistry-2e/pages/21-3-radioactive-decay); [I-bio](https://goldbook.iupac.org/terms/view/B00658).

### Q53

**CORREGIR — media. Invitación a soplar en una solución alcalina sin marco de laboratorio.**

- Ubicación: [`quimica.reacciones-y-balance`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/reacciones-y-balance.js), idea `indicios`; resuelve, ejemplo 6.
- Lo correcto: En una app de estudio autónomo, presentar la observación como demostración virtual o realizada por un docente en laboratorio. No invitar a improvisarla: la solución alcalina exige protección ocular y evitar aspiración y salpicaduras.
- Fuente: [AACT](https://teachchemistry.org/classroom-resources/finding-co2-mass-in-your-breath); [CaOH](https://openstax.org/books/chemistry-atoms-first-2e/pages/15-1-precipitation-and-dissolution).

### Q54

**CORREGIR — leve. Precisión final mayor que la constante de Avogadro redondeada.**

- Ubicación: [`quimica.mol-y-composicion`](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/mol-y-composicion.js), idea `mol-masa-molar`; resuelve, ejemplos 3 y 6 y generador semilla 0.
- Lo correcto: Indicar si las cantidades son didácticas exactas o mediciones. Con NA redondeado a tres cifras significativas, un resultado final coherente es 1,20×10²⁴; si se desea más precisión, usar NA exacto = 6,02214076×10²³ mol⁻¹ y redondear al final.
- Fuente: [SI](https://www.bipm.org/en/si-brochure-9).

## Registro por idea

«Sin observaciones» se limita al contenido disponible y al alcance anterior; no declara infalibilidad. Cuando hay una ficha, se omite esa fórmula para que la idea no aparezca simultáneamente confirmada y pendiente.

### quimica.acidos-y-bases

Archivo: [acidos-y-bases.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/acidos-y-bases.js). 4 ideas; 0 ejemplos fijos; 4 generadores.

- Idea 1, `acido-da-proton` (El ácido da, la base recibe): sin observaciones en los momentos disponibles.
- Idea 2, `fuerte-no-es-concentrado` (Fuerte no es concentrado): CORREGIR Q01.
- Idea 3, `ph-al-diluir` (El pH al diluir): sin observaciones en los momentos disponibles.
- Idea 4, `neutralizacion` (Neutralizar no siempre da 7): CORREGIR Q02.

### quimica.ambiente-y-quimica-aplicada

Archivo: [ambiente-y-quimica-aplicada.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/ambiente-y-quimica-aplicada.js). 6 ideas; 0 ejemplos fijos; 6 generadores.

- Idea 1, `cadenas-del-aire` (Cada problema, su cadena): sin observaciones en los momentos disponibles.
- Idea 2, `filtrar-no-desinfecta` (Agua clara no es segura): CORREGIR Q16.
- Idea 3, `eutrofizacion` (Más nutrientes, menos oxígeno): CORREGIR Q17.
- Idea 4, `reciclaje-flujos` (Reciclar se mide con flujos): sin observaciones en los momentos disponibles.
- Idea 5, `polimeros-adicion` (No toda unión suelta agua): CORREGIR Q18.
- Idea 6, `superficie-nano-corrosion` (Más pedazos, más superficie): CORREGIR Q19.

### quimica.biomoleculas-y-productos-naturales

Archivo: [biomoleculas-y-productos-naturales.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/biomoleculas-y-productos-naturales.js). 5 ideas; 0 ejemplos fijos; 5 generadores.

- Idea 1, `unir-azucares` (Cada unión de azúcares suelta agua): sin observaciones en los momentos disponibles.
- Idea 2, `grasas-trigliceridos` (Una grasa: glicerol y tres ácidos): CORREGIR Q20.
- Idea 3, `peptidos-plegado` (Desplegar no es cortar): sin observaciones en los momentos disponibles.
- Idea 4, `vitaminas-solubilidad` (Vitaminas: en grasa o en agua): CORREGIR Q21.
- Idea 5, `productos-naturales` (Familias por estructura, no por origen): CORREGIR Q22.

### quimica.cinetica-quimica

Archivo: [cinetica-quimica.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/cinetica-quimica.js). 5 ideas; 0 ejemplos fijos; 5 generadores.

- Idea 1, `rapidez-pendiente` (La rapidez es una pendiente): sin observaciones en los momentos disponibles.
- Idea 2, `perfil-energia` (La cima del perfil de energía): sin observaciones en los momentos disponibles.
- Idea 3, `factores-velocidad` (Qué acelera una reacción): CORREGIR Q06, Q15.
- Idea 4, `orden-reaccion` (El orden sale de los datos): CORREGIR Q07.
- Idea 5, `vida-media` (La mitad en tiempos iguales): sin observaciones en los momentos disponibles.

### quimica.electroquimica

Archivo: [electroquimica.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/electroquimica.js). 4 ideas; 0 ejemplos fijos; 4 generadores.

- Idea 1, `pila-galvanica` (Electrones por el alambre): CORREGIR Q13.
- Idea 2, `espontaneidad` (Espontánea si E es positivo): sin observaciones en los momentos disponibles.
- Idea 3, `electrolisis-faraday` (La carga decide la masa): sin observaciones en los momentos disponibles.
- Idea 4, `pourbaix` (Potencial y pH en un mapa): sin observaciones en los momentos disponibles.

### quimica.enlace-quimico

Archivo: [enlace-quimico.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/enlace-quimico.js). 5 ideas; 75 ejemplos fijos; 5 generadores.

- Idea 1, `tres-enlaces` (Iónico, covalente y metálico): CORREGIR Q30.
- Idea 2, `enlace-ionico` (Enlace iónico: iones y fórmula): CORREGIR Q31, Q44.
- Idea 3, `lewis-octeto` (Estructuras de Lewis y octeto): sin observaciones en los momentos disponibles.
- Idea 4, `dativo-excepciones` (Enlace dativo y excepciones al octeto): sin observaciones en los momentos disponibles.
- Idea 5, `resonancia` (Resonancia): CORREGIR Q32, Q45.

### quimica.equilibrio-quimico

Archivo: [equilibrio-quimico.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/equilibrio-quimico.js). 4 ideas; 0 ejemplos fijos; 4 generadores.

- Idea 1, `equilibrio-dinamico` (Equilibrio: dos rapideces iguales): sin observaciones en los momentos disponibles.
- Idea 2, `kc-kp` (La constante: Kc y Kp): sin observaciones en los momentos disponibles.
- Idea 3, `grado-reaccion` (El grado de reacción α): sin observaciones en los momentos disponibles.
- Idea 4, `le-chatelier` (Le Chatelier: compara Q con K): CORREGIR Q08, Q09.

### quimica.estequiometria

Archivo: [estequiometria.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/estequiometria.js). 4 ideas; 0 ejemplos fijos; 0 generadores.

- Idea 1, `via-de-los-moles` (De gramos a gramos, por moles): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.
- Idea 2, `reactivo-limitante` (El que se acaba primero): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.
- Idea 3, `pureza-rendimiento` (Pureza y rendimiento recortan): CORREGIR Q05; NO SE ENCONTRÓ: lee y resuelve.
- Idea 4, `masa-equivalente` (Equivalente: lo que se intercambia): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.

### quimica.estructura-atomica

Archivo: [estructura-atomica.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/estructura-atomica.js). 6 ideas; 90 ejemplos fijos; 6 generadores.

- Idea 1, `nucleo-identidad` (Partículas, isótopos e iones): CORREGIR Q40.
- Idea 2, `modelos-atomicos` (Modelos atómicos): CORREGIR Q46.
- Idea 3, `numeros-cuanticos` (Niveles, subniveles y orbitales): sin observaciones en los momentos disponibles.
- Idea 4, `configuracion-electronica` (Configuración electrónica): sin observaciones en los momentos disponibles.
- Idea 5, `configuracion-iones` (Configuración de los iones): sin observaciones en los momentos disponibles.
- Idea 6, `desapareados-isoelectronicos` (Hund y el último electrón): sin observaciones en los momentos disponibles.

### quimica.funciones-organicas

Archivo: [funciones-organicas.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/funciones-organicas.js). 6 ideas; 0 ejemplos fijos; 6 generadores.

- Idea 1, `alcohol-fenol-eter` (El oxígeno y sus vecinos): sin observaciones en los momentos disponibles.
- Idea 2, `aldehido-cetona` (El C=O: extremo o medio): sin observaciones en los momentos disponibles.
- Idea 3, `acido-ester` (Ácido, éster y el agua): sin observaciones en los momentos disponibles.
- Idea 4, `amina-amida-nitrilo` (El nitrógeno y su carbono): CORREGIR Q26.
- Idea 5, `isomeria-funcion` (Misma fórmula, otra familia): sin observaciones en los momentos disponibles.
- Idea 6, `nombrar-monofuncional` (Cadena, número y sufijo): sin observaciones en los momentos disponibles.

### quimica.gases

Archivo: [gases.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/gases.js). 5 ideas; 0 ejemplos fijos; 0 generadores.

- Idea 1, `una-condicion` (Cambia una condición a la vez): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.
- Idea 2, `ecuacion-estado` (Cuánto ocupa un mol): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.
- Idea 3, `presiones-parciales` (Cada gas empuja por su cuenta): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.
- Idea 4, `graham` (El más liviano escapa primero): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.
- Idea 5, `gas-de-reaccion` (El gas de una reacción): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.

### quimica.geometria-molecular

Archivo: [geometria-molecular.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/geometria-molecular.js). 4 ideas; 60 ejemplos fijos; 4 generadores.

- Idea 1, `forma-repulsion` (Forma por repulsión de pares): sin observaciones en los momentos disponibles.
- Idea 2, `hibridacion` (Hibridación y enlaces sigma y pi): CORREGIR Q33.
- Idea 3, `forma-polaridad` (Polaridad de la molécula): sin observaciones en los momentos disponibles.
- Idea 4, `fuerzas-intermoleculares` (Fuerzas entre moléculas): CORREGIR Q34.

### quimica.hidrocarburos

Archivo: [hidrocarburos.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/hidrocarburos.js). 6 ideas; 0 ejemplos fijos; 6 generadores.

- Idea 1, `carbono-enlaces` (Cuatro enlaces por carbono): sin observaciones en los momentos disponibles.
- Idea 2, `formulas-cadenas` (Una molécula, varias fórmulas): sin observaciones en los momentos disponibles.
- Idea 3, `aromaticos` (El benceno y sus dobles repartidos): CORREGIR Q23.
- Idea 4, `isomeros-estructurales` (Mismos átomos, otras uniones): sin observaciones en los momentos disponibles.
- Idea 5, `cis-trans-optica` (Cis, trans y el espejo): CORREGIR Q24.
- Idea 6, `reacciones-organicas` (Qué enlace cambia en la reacción): CORREGIR Q25.

### quimica.liquidos-y-solidos

Archivo: [liquidos-y-solidos.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/liquidos-y-solidos.js). 5 ideas; 0 ejemplos fijos; 0 generadores.

- Idea 1, `orden-y-libertad` (Orden y libertad de las partículas): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.
- Idea 2, `capilaridad` (La superficie que jala): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.
- Idea 3, `presion-vapor` (Hervir es igualar la presión): CORREGIR Q03; NO SE ENCONTRÓ: lee y resuelve.
- Idea 4, `diagrama-fases` (El mapa de las fases): sin observaciones en los momentos disponibles; NO SE ENCONTRÓ: lee y resuelve.
- Idea 5, `gas-humedo` (Aire húmedo y rocío): CORREGIR Q04; NO SE ENCONTRÓ: lee y resuelve.

### quimica.materia-y-energia

Archivo: [materia-y-energia.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/materia-y-energia.js). 6 ideas; 90 ejemplos fijos; 6 generadores.

- Idea 1, `sustancia-mezcla` (¿Sustancia pura o mezcla?): CORREGIR Q47, Q48.
- Idea 2, `propiedades` (Lo que no cambia al partir): CORREGIR Q38.
- Idea 3, `fisico-quimico-nuclear` (¿Siguen siendo las mismas partículas?): CORREGIR Q39, Q49.
- Idea 4, `calor-sensible-latente` (Calor que no sube la temperatura): sin observaciones en los momentos disponibles.
- Idea 5, `masa-energia` (Poca masa, muchísima energía): CORREGIR Q41.
- Idea 6, `vida-media` (La mitad cada cierto tiempo): CORREGIR Q42, Q52.

### quimica.mol-y-composicion

Archivo: [mol-y-composicion.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/mol-y-composicion.js). 6 ideas; 90 ejemplos fijos; 6 generadores.

- Idea 1, `masa-atomica-promedio` (Masa atómica promedio): sin observaciones en los momentos disponibles.
- Idea 2, `mol-masa-molar` (Mol y masa molar): CORREGIR Q54.
- Idea 3, `relaciones-en-formula` (Moles de átomos en una fórmula): sin observaciones en los momentos disponibles.
- Idea 4, `composicion-formula-empirica` (Composición centesimal): sin observaciones en los momentos disponibles.
- Idea 5, `formula-empirica-molecular` (Fórmula empírica y molecular): sin observaciones en los momentos disponibles.
- Idea 6, `leyes-ponderales` (Leyes ponderales): sin observaciones en los momentos disponibles.

### quimica.nomenclatura-inorganica

Archivo: [nomenclatura-inorganica.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/nomenclatura-inorganica.js). 6 ideas; 90 ejemplos fijos; 6 generadores.

- Idea 1, `estados-oxidacion` (Estados de oxidación): CORREGIR Q50.
- Idea 2, `tres-nombres` (Óxidos y sus tres nombres): CORREGIR Q35, Q51.
- Idea 3, `peroxidos-hidruros` (Peróxidos, hidruros e hidrácidos): CORREGIR Q36.
- Idea 4, `arbol-funciones` (Hidróxidos y oxácidos): CORREGIR Q37.
- Idea 5, `sales` (Sales haloideas y oxisales): sin observaciones en los momentos disponibles.
- Idea 6, `sales-acidas-basicas-hidratadas` (Sales ácidas, básicas e hidratadas): sin observaciones en los momentos disponibles.

### quimica.propiedades-periodicas

Archivo: [propiedades-periodicas.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/propiedades-periodicas.js). 4 ideas; 60 ejemplos fijos; 4 generadores.

- Idea 1, `radio-atomico-ionico` (Radio atómico): CORREGIR Q43.
- Idea 2, `radio-ionico` (Radio de iones e isoelectrónicos): sin observaciones en los momentos disponibles.
- Idea 3, `energia-ionizacion` (Energía de ionización y afinidad electrónica): sin observaciones en los momentos disponibles.
- Idea 4, `electronegatividad` (Electronegatividad y carácter metálico): CORREGIR Q29.

### quimica.reacciones-y-balance

Archivo: [reacciones-y-balance.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/reacciones-y-balance.js). 6 ideas; 90 ejemplos fijos; 6 generadores.

- Idea 1, `indicios` (Indicios y ecuación química): CORREGIR Q53.
- Idea 2, `clasificar` (Clases de reacciones): sin observaciones en los momentos disponibles.
- Idea 3, `tanteo` (Balance por tanteo): sin observaciones en los momentos disponibles.
- Idea 4, `oxida-reduce` (Oxidación, reducción y agentes): sin observaciones en los momentos disponibles.
- Idea 5, `cambio-eo` (Electrones perdidos, electrones ganados): sin observaciones en los momentos disponibles.
- Idea 6, `ion-electron` (Ion-electrón: ácido y básico): sin observaciones en los momentos disponibles.

### quimica.recursos-naturales

Archivo: [recursos-naturales.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/recursos-naturales.js). 4 ideas; 0 ejemplos fijos; 4 generadores.

- Idea 1, `destilar-separa` (Destilar separa, craquear transforma): sin observaciones en los momentos disponibles.
- Idea 2, `octanaje` (El octanaje es una comparación): CORREGIR Q10, Q11.
- Idea 3, `combustion` (Con poco oxígeno sale CO): CORREGIR Q12.
- Idea 4, `mena-ley-metal` (La ley no es la pureza): sin observaciones en los momentos disponibles.

### quimica.soluciones

Archivo: [soluciones.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/soluciones.js). 5 ideas; 0 ejemplos fijos; 5 generadores.

- Idea 1, `sistemas-dispersos` (Solución, coloide o suspensión): sin observaciones en los momentos disponibles.
- Idea 2, `curva-solubilidad` (Cuánto cabe en el agua): sin observaciones en los momentos disponibles.
- Idea 3, `concentracion` (Concentración: cantidad entre volumen): sin observaciones en los momentos disponibles.
- Idea 4, `diluir-y-retirar` (Diluir no es retirar): sin observaciones en los momentos disponibles.
- Idea 5, `estequiometria-solucion` (Reaccionar en solución: n = c·V): CORREGIR Q14.

### quimica.tabla-periodica

Archivo: [tabla-periodica.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681/contenido/teoria/quimica/tabla-periodica.js). 4 ideas; 60 ejemplos fijos; 4 generadores.

- Idea 1, `periodos-grupos-bloques` (Ley periódica: periodos y grupos): sin observaciones en los momentos disponibles.
- Idea 2, `ubicacion-lewis` (Ubicación y notación de Lewis): sin observaciones en los momentos disponibles.
- Idea 3, `bloques-transicion` (Bloques y metales de transición): CORREGIR Q27.
- Idea 4, `metales-no-metales` (Metales, no metales y semimetales): CORREGIR Q28.

## Simplificaciones que pueden conservarse

- Modelo de Bohr si se lo identifica como modelo para hidrógeno, sin convertir órbitas clásicas en descripción universal del átomo.
- Masas atómicas enteras y g = 10 m/s² cuando se declaran como aproximaciones didácticas. Mantener resultados de admisión sencillos no exige inventar precisión experimental.
- Gas ideal, equilibrio y disoluciones ideales dentro de sus condiciones explícitas. 22,4 L/mol requiere aproximadamente 273,15 K y 1 atm; con 1 bar no es el mismo volumen.
- Nomenclatura tradicional, Stock y sistemática pueden coexistir. Conviene nombrar la convención solicitada, y no rechazar una denominación químicamente válida únicamente por ser redundante.
- Predicción escolar de enlaces y VSEPR, siempre que las tendencias no se transformen en leyes sin excepciones. Las fichas Q30, Q33 y Q35 marcan precisamente ese límite.

## Fuentes

Los textos universitarios principales son *Chemistry 2e* (Flowers, Theopold, Langley y Robinson, 2019, OpenStax/Rice) y *Organic Chemistry* (McMurry, 2023, OpenStax/Rice). Se añade IUPAC para nomenclatura, BIPM para SI y fuentes especializadas para agua, vitaminas, seguridad y datos de elementos. No se reproduce material didáctico de las fuentes.

- **C2.6** — [Flowers et al., Chemistry 2e, §2.6](https://openstax.org/books/chemistry-2e/pages/2-6-molecular-and-ionic-compounds).
- **C7.4** — [Flowers et al., Chemistry 2e, §7.4](https://openstax.org/books/chemistry-2e/pages/7-4-formal-charges-and-resonance).
- **C6.4** — [Flowers et al., Chemistry 2e, §6.4](https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations).
- **C4.4** — [Flowers et al., Chemistry 2e, §4.4](https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields).
- **C14.3** — [Flowers et al., Chemistry 2e, §14.3](https://openstax.org/books/chemistry-2e/pages/14-3-relative-strengths-of-acids-and-bases).
- **C14.7** — [Flowers et al., Chemistry 2e, §14.7](https://openstax.org/books/chemistry-2e/pages/14-7-acid-base-titrations).
- **C9.3** — [Flowers et al., Chemistry 2e, §9.3](https://openstax.org/books/chemistry-2e/pages/9-3-stoichiometry-of-gaseous-substances-mixtures-and-reactions).
- **C10.3** — [Flowers et al., Chemistry 2e, §10.3](https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions).
- **C10.1** — [Flowers et al., Chemistry 2e, §10.1](https://openstax.org/books/chemistry-2e/pages/10-1-intermolecular-forces).
- **C11.4** — [Flowers et al., Chemistry 2e, §11.4](https://openstax.org/books/chemistry-2e/pages/11-4-colligative-properties).
- **C12.2** — [Flowers et al., Chemistry 2e, §12.2](https://openstax.org/books/chemistry-2e/pages/12-2-factors-affecting-reaction-rates).
- **C12.3** — [Flowers et al., Chemistry 2e, §12.3](https://openstax.org/books/chemistry-2e/pages/12-3-rate-laws).
- **C13.3** — [Flowers et al., Chemistry 2e, §13.3](https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle).
- **C17.3** — [Flowers et al., Chemistry 2e, §17.3](https://openstax.org/books/chemistry-2e/pages/17-3-electrode-and-cell-potentials).
- **C17.6** — [Flowers et al., Chemistry 2e, §17.6](https://openstax.org/books/chemistry-2e/pages/17-6-corrosion).
- **C18.9** — [Flowers et al., Chemistry 2e, §18.9](https://openstax.org/books/chemistry-2e/pages/18-9-occurrence-preparation-and-compounds-of-oxygen).
- **C20.4** — [Flowers et al., Chemistry 2e, §20.4](https://openstax.org/books/chemistry-2e/pages/20-4-amines-and-amides).
- **C21.2** — [Flowers et al., Chemistry 2e, §21.2](https://openstax.org/books/chemistry-2e/pages/21-2-nuclear-equations).
- **C21.3** — [Flowers et al., Chemistry 2e, §21.3](https://openstax.org/books/chemistry-2e/pages/21-3-radioactive-decay).
- **O15.3** — [McMurry, Organic Chemistry, §15.3](https://openstax.org/books/organic-chemistry/pages/15-3-aromaticity-and-the-huckel-4n-2-rule).
- **O3** — [McMurry, Organic Chemistry, cap. 3, Gasoline](https://openstax.org/books/organic-chemistry/pages/3-chemistry-matters-gasoline).
- **O27.1** — [McMurry, Organic Chemistry, §27.1](https://openstax.org/books/organic-chemistry/pages/27-1-waxes-fats-and-oils).
- **O31.4** — [McMurry, Organic Chemistry, §31.4](https://openstax.org/books/organic-chemistry/pages/31-4-step-growth-polymers).
- **I-EO** — [Karen, McArdle y Takats (2016), IUPAC, §5.3, p. 836](https://www.degruyterbrill.com/document/doi/10.1515/pac-2015-1204/pdf).
- **I-isot** — [IUPAC Gold Book, isotope effect](https://old.goldbook.iupac.org/html/I/I03327.html).
- **I-bio** — [IUPAC Gold Book, biological half life](https://goldbook.iupac.org/terms/view/B00658).
- **Hiper** — [Haas/McCusker, texto universitario CHEM322 de Ursinus, Expanded Octets](https://chem.libretexts.org/Courses/Ursinus_College/CHEM322:_Inorganic_Chemistry/02:_Molecular_Structure/2.02:_Lewis_Structures_and_Molecular_Shape/2.2.04:_Expanded_Octets).
- **CaOH** — [Flowers et al., Chemistry: Atoms First 2e, §15.1, ejemplo 15.4](https://openstax.org/books/chemistry-atoms-first-2e/pages/15-1-precipitation-and-dissolution).
- **OMS** — [OMS (2026), Guidelines for drinking-water quality, 4.ª ed. y adendas](https://www.who.int/publications/i/item/9789240121225).
- **B12** — [NIH Office of Dietary Supplements, Vitamin B12](https://ods.od.nih.gov/factsheets/Vitaminb12-HealthProfessional/).
- **EPA-oct** — [EPA, Assessment of Gasoline Toxicity, definición del octanaje](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=9100IEXW.TXT).
- **I-nom** — [Hartshorn et al. (2015), IUPAC Brief Guide, §1](https://iupac.qmul.ac.uk/BriefGuide/inorganic.html).
- **Pd** — [RSC, tabla periódica: paladio](https://periodic-table.rsc.org/element/46/Palladium).
- **I-trans** — [IUPAC Gold Book, transition element](https://goldbook.iupac.org/terms/view/T06456).
- **EN** — [NIH PubChem, electronegatividad de los elementos](https://pubchem.ncbi.nlm.nih.gov/ptable/electronegativity/).
- **P9.3** — [Ling, Sanny y Moebs (2016), University Physics vol. 2, §9.3](https://openstax.org/books/university-physics-volume-2/pages/9-3-resistivity-and-resistance).
- **I-alcal** — [IUPAC Gold Book, alkaloids](https://goldbook.iupac.org/terms/view/A00220).
- **I-amina** — [IUPAC Gold Book, amines](https://goldbook.iupac.org/terms/view/A00274).
- **OU-eutro** — [The Open University, Effects of pollutants on the aquatic environment, §4](https://www.open.edu/openlearn/nature-environment/effects-pollutants-on-the-aquatic-environment/content-section-4).
- **O-EZ** — [University of Alberta, AUCHE 250, §7.3: E/Z](https://chem.libretexts.org/Courses/University_of_Alberta_Augustana_Campus/AUCHE_250%3A_Organic_Chemistry_I/07%3A_Eliminations/7.03%3A_Sequence_Rules_-_The_EZ_Designation).
- **Dens** — [RSC, tabla periódica: tungsteno](https://periodic-table.rsc.org/element/74/Tungsten).
- **P-masas** — [Urone y Hinrichs (2022), College Physics 2e, apéndice A](https://openstax.org/books/college-physics-2e/pages/a-atomic-masses).
- **P-Bohr** — [Flowers et al. (2019), Chemistry 2e, §6.2](https://openstax.org/books/chemistry-2e/pages/6-2-the-bohr-model).
- **AACT** — [American Association of Chemistry Teachers (2021), Finding CO2 Mass in your Breath, Safety](https://teachchemistry.org/classroom-resources/finding-co2-mass-in-your-breath).
- **SI** — [BIPM, Brochure sur le SI, 9.ª edición, definición del mol](https://www.bipm.org/en/si-brochure-9).
