# Auditoría de contenido: «Fluidos» (fisica.fluidos)

3 dic 2026. La hizo un auditor externo que no escribió la unidad (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`).
Se revisó idea por idea contra `docs/metodo/unidad/lecciones-e10-e11.md`.
- Contrato: `docs/plan-calidad.md` §3.
- Vara: `docs/molde-unidad.md`.
- Decisiones: `docs/etapa12/propuesta-fisica.md`.
- Lo que vio el lector en frío: `rutinas/frio/fisica.fluidos.md`.

**Qué se revisó.**
- **La teoría** (`contenido/teoria/fisica/fluidos.js`): las 6 ideas con sus momentos, los 90 ejemplos, el glosario, el laboratorio y la cabecera.
- **La pieza** `nucleo/kit/piezas/fis-fluidos.js` y su prueba.
- **La práctica:**
  - `plantillas/fis-fluidos/`: generador, 8 problemas de papel rehechos a mano y casos.
  - `plantillas/fluidos-hidrodinamica/`: la parte del barómetro y Juliaca.
  - `plantillas/fluidos/papel.json`: la letra del recorrido.
- **Lo compartido:**
  - `prediccionFL` y `estudiadaFL` de `nucleo/avance.js`;
  - `flu-01` y `flu-02` de `catalogo/pruebas/fisica.json` y `verificar.js`, con las cuatro formas recalculadas a mano;
  - la línea de `catalogo/cursos/fisica.json`.
- **La app a 390 px** con `--entera --lector`, en un servidor propio en el puerto 4563.
  - Se sacaron 138 capturas: 48 momentos y 90 ejemplos.
  - Ninguna es una pantalla de error y no hay repetidas (comprobado por md5).
  - Las capturas se sacaron de nuevo después de las correcciones.
- **Validador con `calidad: 2` simulada** en 60 semillas: no da hallazgos, ni antes ni después.
- **`ecuaciones-ancho`** a 390 px: no hay cortes. Después de las correcciones salió uno, en el paso 6 de Mira de la idea 6, y se corrigió.

## Física, contra `docs/investigacion/encargo-3/A-fisica.md`

- **F09** (vasos comunicantes) ya estaba corregida. El paso 4 de «Mira» dice que el agua sube 4 cm y la base del aceite baja 4 cm, y que 8 cm es la diferencia. El ejemplo 3.7 da 6 cm con 15 cm de aceite. Las dos cosas están bien.
- **F10** (Bernoulli) tiene la Predice en un tubo horizontal, sin bombas ni rozamiento. El ejemplo 6.15 (tubo que baja 1 m, de 1 a 2 m/s) da 108,5 kPa, el mismo contraejemplo del encargo. Bien.
- **«Vale si» de la hidrostática:** pedía líquido quieto y de densidad pareja, pero no decía que no se comprime, y llevaba una nota (P₀ de Lima y Juliaca). Se corrigió (M5).
- **«Vale si» de Bernoulli:** no decía «flujo estacionario». Se agregó, junto con «a la misma altura para comparar solo presión y rapidez» (M6).
- **«Vale si» de Arquímedes:** decía «V_s es solo la parte…» y no pedía cuerpo quieto, entero bajo el líquido o flotando. Se corrigió (G1).
- **La trampa de San Marcos** («el tubo se angosta, la presión es menor») está bien explicada:
  - El `siFuera` de «Mayor: el agua va más apretada» explica que el agua no se amontona: se acelera, y para eso la presión de atrás tiene que ser mayor.
  - El paso 3 de Mira dice lo mismo.
  - El ejemplo 6.15 muestra que fuera de la misma altura la frase deja de valer.
- **Juliaca a 0,62 atm** (unos 63 kPa, 47 cm de mercurio) coincide en toda la teoría con `quimica.gases` (0,62 atm).
  - La práctica `fluidos-hidrodinamica` ponía Juliaca y Puno a 48 cm, unos 65 kPa. Se corrigió (M7).
  - Hay un detalle de redondeo: con g = 10, 47 cm dan 63,9 kPa. La teoría dice «unos 63 kPa». Se anota en «Lo que queda para Gerson».
- **La tensión superficial ya no aparece en física.** No hay ninguna referencia suelta en:
  - la teoría, la pieza, las plantillas de la unidad, el glosario generado y `catalogo/cursos/fisica.json`.

  Solo queda donde corresponde:
  - en Química («Tensión superficial, viscosidad y capilaridad»);
  - en la migración de `nucleo/avance.js`;
  - en la propuesta.

## Hechos de «En el mundo» (fuente primaria)

`WebFetch` no llega a los dominios de las fuentes (la red de la sesión no los permite). Por eso cada hecho se comprobó con búsquedas acotadas al dominio primario.

| Idea | Hecho | Verificación |
| --- | --- | --- |
| presion | Alpacas y llamas con almohadillas, no pezuñas | **FAO** («¡Somos camélidos!»): «tengo los pies suaves y acolchados, por lo que no daño los pastos». **Merck Vet Manual** («Herd Health of Llamas and Alpacas»): planta con almohadilla, dos dedos. La teoría decía que «la FAO y los manuales de veterinaria» decían que «aprietan menos la tierra». Ninguna de las dos fuentes lo dice: se ajustó el texto a lo que dicen. |
| presion-profundidad | Presa Hoover: 221 m de alto, unos 14 m arriba y 201 m en la base | USBR: 726,4 ft de alto, 45 ft en la cresta y 660 ft en la base. Se cumple. |
| vasos-comunicantes | Riva-Rocci (1896): brazalete inflable y columna de mercurio | Bhullar y Singh (2024), Cureus/PMC11520479: «an inflatable cuff, a mercury column manometer». Se cumple. |
| prensa-hidraulica | Frenos hidráulicos | OpenStax, *University Physics 1*, §14.3, ejemplo «Pascal Puts on the Brakes». Se cumple. |
| empuje | Barco en agua dulce: las líneas pueden quedar bajo el agua | Convenio de Líneas de Carga, 1966, art. 12(2): «fresh water allowance». El mar a 1,025. Se cumple. |
| bernoulli | **Cambiado.** Antes era la estenosis carotídea con Doppler, un hecho de enfermedad. Ahora es el venturi del carburador: el aire corre más rápido en el angostamiento, su presión baja y jala la gasolina | Encyclopaedia Britannica, «Venturi tube» (el carburador de automóvil es su ejemplo) y «Venturi effect». No encontré fuente para el tubo Venturi del SENAMHI ni para el viento entre edificios de Juliaca. |

## Cuentas rehechas aparte

Se rehicieron por otro camino que el del contenido:
- **Los 90 ejemplos**, a mano, desde el enunciado y los datos visibles. Todos están bien, también los distractores de nivel 3, con su error.
- **«Ahora tú» y «Así se resuelve»**, con un script propio que lee los números del enunciado visible y calcula con fórmulas escritas aparte (`<SCRATCH>/cuentas.js`). Fueron 200 semillas por idea y por momento, 2400 casos y 0 fallas.
- **Distractores a menos del 2 %** de la correcta (`<SCRATCH>/distr.js`) en 400 semillas y en los ejemplos: había tres casos (M3).
- **Los 8 problemas de papel de `fis-fluidos`**: todos bien. La letra correcta caía en A en cinco de ocho (M8).
- **`flu-01` y `flu-02`**, en las formas A y B: la correcta y los tres errores de cada una están bien (3000 y 4000 kg/m³; 142,5 y 120 kPa).
- **Las misiones**: 3 ladrillos dan 3000 Pa; 5 m dan 50 kPa; 15 cm de aceite dan 12 cm de agua; 800 · 10 o 400 · 20 o 200 · 40 dan 8000 N; el 50 % en agua da 9,5 N; 0,2 L/s por 0,25 cm² o 0,4 L/s por 0,5 cm² dan 8 m/s. Ninguna está cumplida al abrir.

## Hallazgos

### Graves (un alumno aprende algo falso o no puede leerlo)

| # | Lección / contrato | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| G1 | L2, L5 | regla 5, «Vale si» | Se veía «V_s», «ρ_L» y «ρ_c» con guion bajo. Era una nota, no una condición, y faltaba «entero bajo el líquido o flotando» | La condición quedó solo con condiciones y sin guion bajo. Prueba nueva: ningún «_» ni «^» en el texto visible |

### Medias (el alumno se traba o duda)

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | L3 | regla 1, regla 2, regla 6 | γ, «con capas» y v = √(2 · g · h) aparecían en la regla sin haberse visto antes. ρ, sin decir cómo se lee | Se agregaron pasos a Mira: γ con el ladrillo (paso 6), las capas de aceite sobre agua (paso 6) y el chorro de un tanque (paso 6). ρ y γ dicen cómo se leen («ro», «gamma») |
| M2 | L1 | reglas 3 y 6; Mira 6, paso 4; ejemplos 2.12, 5.14 y 6.15; «porqué» de cuatro «En el mundo» | Había ecuaciones dentro de la prosa («ρ₁ · h₁ = ρ₂ · h₂», «Q = A · v», «300 · 6 = 1800 N»…) | Se dicen en palabras o se pasaron al campo de la ecuación. «= constante» se partía después de «=»: ahora el corte cae antes |
| M3 | L15 | Bernoulli «Ahora tú» (v₁ = 1, v₂ = 8: 32 000 junto a 31 500); ejemplo 2.12 (110 y 108 junto a 109,2); ejemplo 6.15 (110 junto a 108,5) | Había distractores a menos del 2 % de la correcta | El generador pide v₁² ≥ 3 % de (v₂² − v₁²). Los ejemplos tienen otros errores reales: 1020 kPa (deja los centímetros sin pasar a metros), 103,2 kPa (olvida el agua) y 101,5 kPa. Prueba nueva |
| M4 | L11 | idea 5 y la pieza | T iba en naranja, el mismo color que P. Lo dijo el lector | T va en tinta (texto, leyenda y lectura del dinamómetro). Prueba: T nunca pintada |
| M5 | L5 | condiciones 1, 2 y 4 | Llevaban notas («con la fuerza en N…», «P₀ es de unos 100 kPa…», «si están a distinta altura, se suma…») | Ahora solo dicen qué tiene que cumplirse |
| M6 | encargo A | condición 6 | Faltaba «flujo estacionario» | Se agregó, con su explicación |
| M7 | L6 | `fluidos-hidrodinamica` | Juliaca y Puno estaban a 48 cm, unos 65 kPa | Ahora están a 47 cm (0,62 atm), con el caso 43 y el problema h7 rehechos (63 920 Pa) |
| M8 | L13 | papel de `fis-fluidos` | La correcta caía en A en 5 de 8 | Ahora: A, B, C, C, D, B, D, A |
| M9 | L4, L3 | ejemplo 2.14 | Había un «punto P» en una unidad donde P es la presión | Se llama punto B. La figura marca los 0,9 m |
| M10 | L12 | ejemplo 3.8 | Los 63 kPa de los Datos sobraban: el enunciado ya da 0,62 atm | Se quitaron |
| M11 | L15 | ejemplo 3.14 | «1200 kg/m³ copia los 12 cm» no era un error real | Ahora es «unos 429 kg/m³», que divide entre las dos columnas sumadas |
| M12 | L19 | mundo 6 | La estenosis carotídea es un hecho de enfermedad | Se cambió por el venturi del carburador, con fuente (ver arriba) |
| M13 | L12 | ejemplo 6.15 | Faltaba g = 10 m/s² en los Datos | Se agregó |

### Menores

- **Alpacas:** el texto les atribuía a la FAO y a los manuales algo que no dicen («aprietan menos la tierra»). Se ajustó.
- **Hoover:** decía «unas catorce veces más», que se lee como 15 veces. Ahora dice «abajo es unas catorce veces más grueso».
- **Ejemplo 1.8:** el peso del agua salía como F. Ahora dice «peso = m · g», como avisa «Lee».
- **Ejemplo 5.14:** decía «0,8 veces menos denso» y «11 N resta 9 N». Se corrigió.
- **Prosa de las soluciones de los ejemplos y de los generadores.** Quedan cuentas con «=» dentro de la prosa, en unos 40 sitios. Pasa lo mismo en otras unidades con `calidad: 2` (Dinámica, Trabajo y energía). La lección 1 nombra Lee, regla, Mira y «En el mundo», y esos ya no tienen. Se deja.
- **`plantillas/fluidos/index.html`**, la escena vieja con `rehacer: true`, sigue con d₁ para el recorrido y T como «tensión del hilo». No se tocó: se rehace aparte.

## Lo que está bien y hay que copiar al molde

- Cada momento de Juega tiene una misión que no está cumplida al abrir y que se mide en el mismo dibujo. Las rejillas de controles son exactas.
- Las Predice se responden razonando, no calculando. Los datos no traen fórmulas.
- Los distractores vienen de errores con nombre (F1–F13 con respaldo; FL, PA, AR y BE son hipótesis declaradas).
- «Mira» separa el caudal (continuidad) de la presión (Bernoulli) y pone la condición «a la misma altura» antes de la regla.

## Reglas que faltan en el validador

| Regla | Qué mira | ¿Automática? |
| --- | --- | --- |
| `distractor-cerca` | Ninguna alternativa incorrecta a menos del 2 % de la correcta (ejemplos y «Ahora tú», 60 semillas) | Sí. Ya está como prueba propia en `fluidos.test.js` |
| `guion-crudo` en condición, regla, Mira y mundo | «_» o «^» en el texto visible fuera de las figuras. Hoy solo se mira «Ahora tú» | Sí |
| `letra-papel` | La letra correcta repartida en el papel de cada plantilla (ninguna sobre el 40 %) | Sí, en `herramientas/papel-reglas.js` |
| `formula-antes` | Un símbolo de la ecuación de la regla (γ, √) que no aparece antes en Lee, Juega o Mira | Parcial: con la tabla de letras |

## Correcciones (3 dic)

Todo lo grave y lo medio quedó corregido. Cada cambio tiene su prueba en `fluidos.test.js`, `fis-fluidos.test.js` o `nucleo/avance.test.js`, y esa prueba falla con la versión anterior:
- «_» crudo;
- distractores a menos del 2 %;
- T sin color;
- la migración de Fluidos en `nucleo/avance.test.js`, como en las demás unidades de la etapa 12.

Se corrieron las pruebas de la teoría, de la pieza y de las tres plantillas: 123 en verde. También `nucleo/avance.test.js` (62), `catalogo/pruebas/pruebas.test.js` (63), el validador con `calidad: 2` sin hallazgos, `ecuaciones-ancho` sin cortes y `npm run catalogo`. Las capturas se sacaron de nuevo.

**Decidido por la sesión (Gerson revisa después):**
- **T en tinta.** En Estática, el jalón es naranja, pero aquí chocaba con P.
- **ρ, m, A, Q y v siguen en tinta.** m y v ya van en tinta en Dinámica. Con P en naranja, h en violeta y F en carmín, no queda un color seguro para v ni para Q (el verde no va junto al naranja ni al carmín).
- **El recorrido de un émbolo pasa de d a x**, porque d chocaba con D, el diámetro.
- **El hecho de Bernoulli es el carburador.**
- **Juliaca y Puno a 47 cm en `fluidos-hidrodinamica`.**
