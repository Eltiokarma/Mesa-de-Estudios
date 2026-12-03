# Auditoría de contenido: «Soluciones y coloides» (quimica.soluciones)

3 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10 y `docs/metodo/unidad/lecciones-e10-e11.md`
(revisadas idea por idea). Lo que vio el lector en frío está en `rutinas/frio/quimica.soluciones.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/quimica/soluciones.js` (sin `calidad: 2`): 6 ideas con sus momentos, los 90 ejemplos,
  «En el mundo», «Así se resuelve» y «Ahora tú» (200 semillas por idea), el glosario (25 términos, 26 tras corregir) y
  las 2 mesas del laboratorio.
- La pieza `quim-soluciones` (nueva) y lo que la unidad dibuja con `quim-particulas` y `ejes`.
- La práctica `plantillas/soluciones-practica/`: 18 tipos, 200 semillas por tipo, `casos.json` y `papel.json`; las
  fichas de `soluciones` y `soluciones-meq-ppm` (pasan a «Más mesas» con `"rehacer": true`).
- La app a 390 px (servidor propio, puerto 4585): 48 momentos y 90 ejemplos, sin md5 repetidos ni pantallas de error;
  `ecuaciones-ancho`: 60 pantallas, 434 renglones, todo cabe.

**Cuentas, por otro camino.** Script propio en Python (`scratchpad/e13/quimica-cierre/recalc.py`: masas molares de
academia y la tabla de solubilidad del CRC escritas aparte, sin el motor):
- las 3 600 preguntas de la práctica (200 por tipo, las mismas que usan «Ahora tú» y «Así se resuelve») desde su
  `_datos`: 0 diferencias en la correcta; ningún distractor a menos del 2 % de la correcta;
- los ejemplos de nivel 3 de las seis ideas, con cada distractor rehecho desde su error (frasco sellado 650/600/450/625/
  850; enfriar con 250 g de agua 160,5; HNO₃ 65 % 14,3 y sus 10,3/1,43/7,42/22,1; hidrato 12,5 y sus 7,98/49,9/8,88/4,5;
  glucosa 20 % 1,39 mol/kg; fracción molar 0,0196; HCl 12 mol/L 12,5 mL; tres pasos 0,25; mezcla a pedido 150 mL; del
  frasco al matraz 0,233; carbonato 3 g; vinagre 0,8 mol/L; soda impura 80 %; cloruro de dos sales 120 mEq; ácido que
  sobra 0,05 mol/L): todos bien;
- Predice: 320 g; 14 g; 10/107 = 9,3 %; 0,5 L contra 0,25 L; 0,3 mol/L; 25 mL. Misiones: 80 g de KNO₃ a 50 °C (85,5 ≥ 80,
  63,9 < 80); 20 % con sal; 45 g de glucosa en 250 mL = 1 mol/L; 400 mL; 20 mL de NaOH. Todas bien;
- prueba del curso: qui-28 (20 y 40 mEq) y qui-29 (240 y 60 mL), con sus distractores: bien.
- Validador con `calidad: 2` simulada, 200 semillas: sin hallazgos (antes y después de corregir).

**Notación (M masa molar, C molaridad, b molalidad).** Ninguna «M» como molaridad en el texto, los ejemplos, las
opciones, el glosario ni la práctica (grep sobre todo lo visible, 40 semillas por idea). «0,5 M» se presenta una vez como
«0,5 molar» (Lee de la idea 4 y glosario). `soluciones-meq-ppm` coincide: allí M es la masa molar y la molaridad va con
otra letra y en mol/L.

**Hechos de «En el mundo», contra su fuente.**
- VSG (MedlinePlus, Westergren): adultos menores de 50 años, menos de 15 mm/h (hombres) y 20 mm/h (mujeres); glóbulos
  rojos de unos 7 µm; las pilas («rouleaux») suben la VSG. Correcto.
- Miel (White y otros, USDA Tech. Bull. 1261, 1962): 31,3 % de glucosa y 17,2 % de agua; glucosa a 20 °C, unos 90 g en
  100 g de agua. Correcto, pero el texto no explicaba por qué la miel sale líquida con el doble de lo que cabe: es una
  solución sobresaturada (media 2, corregida).
- Oro de 18 quilates (World Gold Council): 18/24 = 75 %. Correcto.
- Ácido de batería (US Army TM 5-3820-256-24-4): 1,265 g/mL con la carga llena; por tabla (CRC), 1,265 g/mL es un 35 a
  36 % de H₂SO₄; 1265 · 0,36 / 98 = 4,65 mol/L. Descargada, bajo 1,12. Correcto. Nada invita a manipularlo: solo «los
  mecánicos miden la densidad con un densímetro».
- Titicaca: Pillco Zolá y otros (HESS 23, 657, 2019) dan más del 90 % de las pérdidas por evaporación; Lima-Quispe y
  otros (HESS 29, 655, 2025), 93 % por evaporación y 7 % por el Desaguadero. Sales: 775 a 1030 mg/L (SDSU). El texto
  decía que el lago pierde «esa agua» de los ríos al 90 %, y el título «algo salado» (es agua dulce por norma): corregido
  (baja 7).
- Dornic: NaOH N/9 sobre 10 mL de leche, 0,1 mL por grado; leche fresca de unos 14 a 18 °D. La fuente decía «Cétodo» y
  el texto atribuía la acidez de la leche fresca al ácido láctico (es de sus proteínas y sales; el láctico aparece al
  malograrse): corregido (media 3). Lo que se titula es acidez total con NaOH: reacción ácido-base sin ambigüedad.

**Química y seguridad.** La normalidad y los equivalentes solo aparecen con neutralizaciones completas y escritas
(«en una neutralización completa, cada H₂SO₄ entrega 2 H⁺»; H₃PO₄ con θ = 3 y H₂C₂O₄ con θ = 2, ambos con «neutralización
completa»). Los mEq de iones (sueros, San Marcos) se definen aparte: mmol del ion · su carga. Ningún texto invita a
manipular ácidos: los ácidos de frasco (HCl 36 %, HNO₃ 65 %, H₂SO₄) solo entran en cuentas. La sobresaturación no
aparecía en la unidad; ahora la explica «En el mundo» de la idea 2 y un término del glosario.

**Generador que se abre solo.** `soluciones-practica/generador.js` usa el patrón `cargarMotor` (XHR síncrono, rutas
relativas al propio archivo: su `motor.js` y `../soluciones/motor.js`); la prueba «en el navegador, el generador baja sus
dos motores si no están» lo cubre. Bien.

## Hallazgos

### Alta
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 15 (distractor con su valor) | práctica, tipo `molaridad` (`QM-MBAR-MULT`), y por eso «Ahora tú» de la idea 4 y el papel | La explicación dice «multiplica» la masa por la masa molar, pero el valor dividía además entre 1000 sin motivo: 5,6 g de KOH en 400 mL daba «0,784 mol/L» (la cuenta del error da 784); en el papel, «3,92 mol/L». El alumno que comete ese error no encuentra su número y el texto no calza. | Error nuevo `QM-MBAR-INV`: masa molar entre masa, con su cuenta en la explicación; la prueba de la práctica recalcula todos los errores de molaridad. |
| 2 | 10 (credibilidad) | práctica, `masa-solucion` y `pct-masa` (banco `resuelve`): «Así se resuelve» de las ideas 1 y 3 | «35 g de bicarbonato en 102 g de agua» y «35 g en 220 g»: el bicarbonato de sodio solo admite unos 9,6 g en 100 g de agua a 20 °C. En `pct-masa` (ahoraTu), la sal llegaba a 45 g en 40 g de agua (caben 14 g). | El bicarbonato pasa a urea; si la sal o la urea no caben, el caso usa azúcar. Prueba nueva. |
| 3 | 5 (un color por variable) | ideas 2 y 4: ejemplos, «Así se resuelve» y «Ahora tú» | El pintor de la unidad tomaba la «C» de «°C» como la molaridad y la pintaba de naranja. | `RE_LETRA` excluye la letra que sigue a «°». Prueba nueva. Es del coloreador de la unidad, no del núcleo. |

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 10 | Juega de la idea 3 | El juego dejaba 60 g de sal en 40 g de agua: la barra mostraba soluciones que no existen (lo que la idea 2 acaba de enseñar). | Sal de 5 a 40 g y agua de 120 a 300 g: todo cabe. El inicio (10 g en 140 g) no coincide con ningún «Ahora tú». |
| 2 | química | «En el mundo» de la idea 2 | La miel tiene 31 g de glucosa donde caben 15,3 g y sale líquida: el texto decía «por eso aparecen cristales» sin decir por qué no salen al instante. | Párrafo nuevo sobre la solución sobresaturada (no es estable; con el tiempo o un grano, cristaliza); término «solución sobresaturada» en el glosario. |
| 3 | 19 (hecho real) | «En el mundo» de la idea 6 | «La leche fresca tiene un poco de ácido láctico»: su acidez natural es de proteínas y sales. Fuente con «Cétodo». | Texto y fuente corregidos. |
| 4 | 10 | práctica, `pct-mv` (densidad) | H₂SO₄ 25 % m/v con 1,25 g/mL (20 % en masa tiene 1,14) y sacarosa 40 % m/v con 1,3 g/mL (35 % tiene 1,15); el ejemplo «De m/v a m/m» ponía al azúcar de 15 % m/v en 1,10 g/mL (es 1,06). | Densidades de tabla; `casos.json` y papel recalculados. |
| 5 | 1 (lecciones e10-e11) | 12 textos de ejemplos, Mira y «Así se resuelve» | Cuentas con «=» dentro de la prosa («El HCl trae 0,1 · 20 = 2 mmol…», «110 + 20 = 130 g», «De vuelta: 0,5 · 0,4 = 0,2 mol»). | Cada cuenta a su ecuación; prueba nueva sobre la prosa de toda la unidad (20 semillas). |
| 6 | 18 (voz) | Juega de la idea 3 | «Arriba va la sal; abajo, toda la solución», con la sal dibujada abajo en la columna. | «Compara la sal con toda la columna, no solo con el agua.» |

### Baja
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | concordancia | práctica, `molalidad` | «M de la KCl», «M de la NaCl». | Artículo según el nombre. |
| 2 | 10 | práctica, `clasificar` (resuelve) | «La chicha morada recién batida con su harina de maíz» (la chicha no lleva harina). | «El agua con maicena recién batida» (granos de almidón de unos 15 µm). |
| 3 | 4 (doble sentido) | voz del Juega 6 | «Cuenta los pares». | «Mira cuántos H⁺ quedan.» |
| 4 | 1 | Mira 1, paso 5 | «la balanza marca 300 + 20 = 320 g» en la prosa. | En palabras. |
| 5 | 19 | «En el mundo» de la idea 5 | Título «algo salado» y «pierde esa agua» (de los ríos). | Ver arriba. |

## Lo que está bien y hay que copiar al molde
- La prueba propia rehace Predice, «En el mundo» y misiones con masas atómicas y la tabla del CRC escritas aparte, y los
  distractores de nivel 3 desde su error.
- Los frascos opacos de la Predice 4, del mismo tamaño (la pieza lo prueba): el volumen no se ve.
- La tabla de letras en el campo `letras` y el aviso de la notación de examen («0,5 M» es «0,5 molar»).

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `grado-letra` | Un pintor de letras no toma la letra que sigue a «°» (°C, °D) como variable. | Sí: buscar un segmento con color cuya `t` empieza por la letra y cuyo texto anterior termina en «°». |
| `cabe-disuelto` | Ningún soluto en más de lo que cabe a 20 °C (tabla por sustancia), en juegos, ejemplos y generadores. | Sí en cada unidad de química con una tabla de solubilidad; no en general. |
| `distractor-cuenta` | La cuenta que nombra el `siFuera` («multiplica», «divide entre 400 mL») da el valor de la opción. | Solo en la prueba propia (como `distractor-valor`, pero con la cuenta). |
| papel: subíndices | El enunciado del papel no muestra «n_sto» crudo. | Sí; ver «Para el núcleo», abajo. |

## Para el núcleo (no es de esta unidad)
- `app/app.js`, vista del papel (`vPapel`, línea ~1340): el enunciado va con `esc(q.enunciado)` sin `conSub`, así que los
  Datos del papel muestran «C = n_sto / V_sol» con el «_» crudo. Pasa también en `gases-practica`, `liquidos-practica` y
  `estequiometria-practica`. Los pasos sí pasan por `conSub`.

## Correcciones (3 dic)
Todo lo alto, lo medio y lo bajo de arriba quedó corregido, cada cosa con su prueba (falla con la versión anterior):
- `plantillas/soluciones-practica/motor.js`: `QM-MBAR-INV`; urea en vez de bicarbonato; tope de sal y urea (`CABE`);
  densidades de tabla; artículo de la molalidad; maicena; «Masa molar del X: M = …» en vez de «M del X = …» (el lector
  confundía m y M); cuentas de «sentido» a su ecuación.
- `plantillas/soluciones-practica/generador.test.js`: recalcula todos los errores de molaridad.
- `plantillas/soluciones-practica/casos.json`: 4 casos recalculados aparte (molaridad: 1,25 y 2 mol/L; % m/v a % m/m:
  9,35 y 16,9 %); `papel.json` regenerado con `herramientas/papel-generador.js`.
- `contenido/teoria/quimica/soluciones.js` y su prueba: el resto (ver también `rutinas/frio/quimica.soluciones.md`).
  Pruebas nuevas: «°C», cuentas en la prosa, sal y urea que caben e inicio del Juega 3 distinto de «Ahora tú».
- `nucleo/kit/piezas/quim-soluciones.js`: el matraz de la bureta, más alto; el primer vaso, con sal.

Decidido por la sesión, Gerson revisa después:
- N (normalidad) y C (molaridad) siguen los dos en naranja: es la regla de la unidad (toda concentración en naranja,
  propuesta §8). Nunca aparecen como dos variables distintas en la misma cuenta; la letra las separa.
- En «Ahora tú» de la idea 1, los Datos traen la tabla de tamaños (es la herramienta, como una fórmula); el nivel 1 se
  resuelve leyéndola, y los niveles 2 y 3 piden pasar µm o mm a nm y juntar pruebas.
- Los ejemplos van sin figura, como en el resto del curso (Gases, Estequiometría, Líquidos); el método no la exige.
