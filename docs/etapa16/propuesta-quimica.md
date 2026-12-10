# Propuesta de ideas: «Ácidos y bases»

`quimica.acidos-y-bases` · Etapa 16 del plan de calidad, rama «Reacciones y equilibrio» (viene después de «Equilibrio
químico» y antes de «Electroquímica») · fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`,
lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`) · 10 dic 2026

Gerson delegó el criterio: esta propuesta se ejecuta sin esperar su visto bueno. Lo decidido está al final, en
«Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.** El primer constructor se cortó por
límite de uso; un segundo constructor cerró el inventario el mismo día (ver «Estado al cerrar el constructor»). El
diseño de detalle también está en la cabecera de `contenido/teoria/quimica/acidos-y-bases.js` y de
`plantillas/acidos-bases-practica/motor.js`.

---

## 0. Qué pregunta la admisión

- **San Marcos** (15 filas de `docs/datos/admision-unmsm.csv`, 2022 a 2027-I): neutralización contando moles o
  equivalentes (6, una con el nombre de la sal), pH de ácido o base fuerte (3, una con pureza), pH tras diluir (2, una de
  base fuerte), curva de titulación (2, con gráfica), escala de pH conceptual (1), bases de Lewis (1). Trampas: sumar
  volúmenes mal o no sumarlos, olvidar el θ del H₂SO₄ o del Ca(OH)₂, dar el pOH por el pH, creer que diluir lleva a 7 o lo
  cruza, creer que toda equivalencia cae en 7.
- **UNI** (sílabo CEPRE-UNI, semana 14): teorías de Arrhenius, Brønsted-Lowry y Lewis; pares conjugados; K_a, K_b y K_w;
  pH y pOH; neutralización y titulación.
- Orden de las ideas: quién da el protón → fuerte no es concentrado → la escala de pH → la constante de acidez →
  neutralizar es contar moles → la titulación.

## 1. Diagnóstico de la teoría anterior (cb429d5)

1. Cuatro ideas (`acido-da-proton`, `fuerte-no-es-concentrado`, `ph-al-diluir`, `neutralizacion`) sin 15 ejemplos, sin
   misión con meta, sin «En el mundo» ni Datos.
2. K_a se nombraba y no se calculaba; la titulación (curva, indicador, equivalencia de un ácido débil) no tenía idea
   propia, y San Marcos la pregunta con gráfica.
3. Sin práctica por idea: solo la escena `acidos-bases`.

## 2. Qué se queda, qué cambia y qué sale

- Se quedan los cuatro ids. `acido-da-proton`, `ph-al-diluir` y `neutralizacion` cambian su Predice;
  `fuerte-no-es-concentrado` la conserva con los mismos ids de opción. Entran `constante-de-acidez` y `titulacion`.
  Avance: bloque `prediccionAB` / `estudiadaAB` en `nucleo/avance.js`, con su prueba.
- La escena `acidos-bases` queda en «Más mesas del tema» con `"rehacer": true`; su motor (`MotorAcido`) hace la química
  de la práctica nueva `acidos-bases-practica` y de los ítems ab-01 y ab-02.
- Sale el pH con logaritmos de calculadora: cada ejercicio con decimales trae su logaritmo en Datos (log 2 = 0,30,
  log 5 = 0,70…), como en el examen.

## 3. Las ideas, en orden

1. `acido-da-proton` «Quién da el protón» · objeto: moléculas que se pasan un H (pieza `quim-molecula`) · misión: que el
   HF le pase su H⁺ al agua · Predice: en NH₃ + H₂O ⇌ NH₄⁺ + OH⁻, quién es el ácido (el agua).
2. `fuerte-no-es-concentrado` «Fuerte no es concentrado» · lupa con moléculas enteras e iones (`quim-particulas`) ·
   misión: 40 ácidos disueltos y solo 2 H⁺ (HF de 0,2 mol/L) · Predice: HCl de 0,001 mol/L contra CH₃COOH de 0,1 mol/L
   (el acético tiene más H⁺).
3. `ph-al-diluir` «La escala de pH» · medidor sobre una recta (`recta`) · misión: tanto H⁺ como OH⁻ (pH 7) · Predice:
   HCl de pH 2 diluido 100 veces (pH 4).
4. `constante-de-acidez` «La constante de acidez» · lupa con 20 moléculas de HClO₂ · misión: el cociente igual a 0,01
   (4 ionizadas) · Predice: al doble de volumen, la parte ionizada es mayor.
5. `neutralizacion` «Neutralizar es contar moles» · lupa con 8 H⁺ a la que se agregan OH⁻ · misión: que no sobre H⁺ ni
   OH⁻ · Predice: 200 mL de HCl 0,2 con 200 mL de NaOH 0,1 (sobra ácido, 0,02 mol).
6. `titulacion` «La titulación» · curva de pH con bureta (`ejes`) · misión: el volumen sin sobrante (25 mL) · Predice:
   pH de la equivalencia del ácido acético (mayor que 7).

## 4. Objeto de la primera pantalla

Moléculas con fórmula (`quim-molecula`), lupa de partículas (`quim-particulas`), medidor sobre la recta de pH (`recta`)
y curva de titulación (`ejes`). La pieza nueva `quim-acidos` (con prueba) dibuja las figuras de «Lee»: frascos,
medidor y bureta, marcadas como dibujo de prueba.

## 5. Misión de «Juega»

Cada misión pide un estado que el juego no trae al abrir y que se logra con los controles (comprobado en la prueba
propia): HF en «después»; HF a 0,2 mol/L; exponente 7; 4 de 20 ionizadas; 8 OH⁻; 25 mL.

## 6. La predicción de cada idea

Ver §3. Ninguna figura de Predice dibuja la respuesta: en la idea 1 la figura muestra NH₃ + H₂O sin el H suelto que el
juego le pone al que da el protón (corregido al cerrar el constructor).

## 7. Tabla de letras (también en `letras`)

C molaridad (mol/L) · V volumen · n moles · α grado de ionización (%) · K_a, K_b, K_w constantes de acidez, de
basicidad y del agua · θ los H⁺ (u OH⁻) que entrega cada fórmula · a, b subíndices del ácido y de la base · k exponente
de la concentración de H⁺ en el juego de la idea 3 · A lo que queda de un ácido HA · B una base cualquiera. H⁺ es la
forma corta de H₃O⁺, y se dice en la idea 1.

## 8. Mapa de colores

C, [H⁺], [OH⁻] naranja; V turquesa; n violeta (como en Soluciones); pH y pOH carmín; K_a, K_b, K_w, α y θ en tinta.
Partículas con la paleta de elementos, nunca con colores de variable (lo exige la prueba propia).

## 9. Práctica

`plantillas/acidos-bases-practica` (formato predicciones, 21 tipos con `TIPOS_POR_IDEA`):
- acido-da-proton: quien-acido (1) · conjugado (2) · lewis (3)
- fuerte-no-es-concentrado: grado-ionizacion (1) · h-con-alfa (2) · ordenar-fuerza (3)
- ph-al-diluir: ph-fuerte (1) · ph-base (2) · veces-ph (2) · ph-log (3) · diluir-ph (3)
- constante-de-acidez: h-debil (1) · ph-debil (2) · k-conjugado (2) · ka-desde-ph (3)
- neutralizacion: moles-sobran (1) · ph-mezcla (2) · ph-mezcla-theta (3)
- titulacion: volumen-equivalencia (1) · concentracion-titulada (2) · ph-equivalencia (3)

42 casos en `casos.json` (dos por tipo), verificados aparte en Python; papel de 8 problemas, cada uno con sus Datos. Ítems de la
prueba del curso, a la reserva (las formas ya tienen 10 pares): ab-01 (pH de una mezcla ácido fuerte con base fuerte) y
ab-02 (volumen de la equivalencia con θ).

## 10. Datos del mundo

Bicarbonato de la sangre (OpenStax A&P 2e §26.4) · vinagre contra jugo gástrico (FDA CPG 525.825: al menos 4 g de
acético por 100 mL; OpenStax A&P §23.4) · pH del mar de 8,2 a 8,1 (NOAA PMEL) · lluvia de pH 5,6 (EPA) · encalado de
suelos ácidos (FAO, Portal de Suelos) · acidez del aceite de oliva extra virgen, 0,8 % como máximo (COI/T.15/NC n.º 3).
Escritos de memoria: la red de la sesión no llega a esas páginas, así que **siguen sin comprobar en la fuente
primaria**; los números van con «cerca de» o «al menos». Ningún hecho se repite en otra unidad (grep en `contenido/`;
«Ambiente y química aplicada» trata la lluvia ácida como tema, sin el pH 5,6 de la lluvia limpia).

## 11. Riesgos de orden con otras unidades

Pide `quimica.equilibrio-quimico` (el cociente de equilibrio, que la idea 4 retoma) y
`algebra.exponenciales-y-logaritmos` (el logaritmo, que la idea 3 recuerda en «Lee»). Moles con n = C · V vienen de
Soluciones; el θ se presenta aquí.

## 12. Decisiones tomadas (Gerson revisa después)

- Seis ideas: se parte la antigua `neutralizacion` en neutralización (moles y pH) y `titulacion` (curva, equivalencia,
  indicador); se suma `constante-de-acidez`.
- K_a se presenta en la idea 2 como número que compara fuerzas y se calcula recién en la idea 4.
- El juego de la idea 4 usa ácido cloroso con K_a = 0,01 (de libro: 1,1 × 10⁻²) para que el equilibrio caiga en 4 de 20
  moléculas.
- Los distractores de la práctica no llevan tope de escala de 20 veces: aquí el error típico cambia potencias de 10.
- pH en carmín y no en violeta, para conservar n violeta de Soluciones.
- (Constructor de cierre) Se quitó `_probar` de la unidad: la prueba propia ya no lee los valores internos, sino lo que
  ve el alumno (Datos, opciones, Mira, lectura del juego) contra cuentas propias.
- (Constructor de cierre) Ca(OH)₂ solo hasta 0,02 mol/L (su solubilidad a 25 °C ronda 0,02 mol/L): los casos de 0,025 a
  0,1 mol/L pasaron a Ba(OH)₂, con el mismo θ y los mismos números, en la teoría y en la práctica.
- (Constructor de cierre) La figura de Predice de la idea 1 ya no dibuja el agua como HO—H con el H aparte (delataba
  quién da el protón); ahora muestra NH₃ + H₂O. En la regla, «par 2» encierra también el H que gana el NH₃, los «+»
  quedan fuera de los recuadros, y la ecuación lleva llave solo en el ácido y la base (HA + B ⇌ A⁻ + HB⁺), porque con
  cuatro llaves se partía a 390 px.
- (Constructor de cierre) Ejemplo 8 de `ph-al-diluir`: ya no es gaseosa pH 3 contra agua pH 7 (era la forma B del ítem
  qui-07) ni limón contra café (está en «Ahora tú»); ahora es jugo de tomate pH 4 contra agua de mar pH 8.
- (Constructor de cierre) Cinco explicaciones de distractores reescritas para que nombren un error real con su valor
  (titulación 11 y 14, neutralización 13), y el glosario de «ácido cloroso» ya no dice que a 0,2 mol/L se ioniza la
  quinta parte (era la respuesta de la misión 4).
- (Constructor de cierre) «En el mundo»: el bicarbonato ya no pasa a carbonato (a pH de la sangre, lo que da el protón
  es el ácido carbónico); el vinagre común trae cerca de 5 g por 100 mL (con 4 g serían 0,67 mol/L, no 0,8); el
  encalado habla de «cal» en general y luego de la cal apagada; el aceite ya no afirma que el oleico «no se siente
  agrio».

## Estado al cerrar el constructor (10 dic)

- **Hecho:** seis ideas completas (Lee, Juega con misión, Predice, Mira, regla, «En el mundo», «Así se resuelve»,
  «Ahora tú», 15 ejemplos 5/5/5), glosario (23 términos), mesa de laboratorio, pieza `quim-acidos` con prueba, práctica
  `acidos-bases-practica` con 42 casos y papel, ficha del catálogo, bloque del avance `prediccionAB`/`estudiadaAB` con su
  prueba, ítems ab-01 y ab-02 (reserva) con su verificador, prueba propia `acidos-y-bases.test.js`. Sin `_probar`.
- **Arreglado:** ab-01B decía NaOH de 0,01 mol/L con el dato 0,005: el enunciado dice ahora 0,005 mol/L (pH 2, como
  daba el motor). `quimica-conceptos` p9 (soluciones reguladoras, de esta unidad) trae ahora sus Datos. Los tres cortes
  de `ecuaciones-ancho` (la llave de la regla 1, dos paréntesis de la práctica) reescritos.
- **Pruebas:** con `calidad: 2` simulada y 200 semillas, `Teoria.problemas` no da nada. Verdes: prueba propia,
  `acidos-bases-practica`, `acidos-bases`, `quimica-conceptos`, `quim-acidos`, `nucleo/avance.test.js`,
  `papel-reglas.test.js`, la parte de química de `catalogo/pruebas/pruebas.test.js`, `contenido/teoria/teoria.test.js`
  y `catalogo/catalogo.test.js` en lo de esta unidad (las fallas que quedan son de física, álgebra y razonamiento
  matemático, de otras unidades). Regla del papel simulando la marca: 0 fallas.
- **Cuentas aparte:** `scratchpad/quimica/verif/igualdades.js` (parser propio) rehace 4 328 igualdades de ejemplos,
  Mira, regla, Predice, «En el mundo» y 400 semillas de «Así se resuelve» y «Ahora tú»: 0 fallas. Los 90 ejemplos se
  rehicieron a mano (respuesta y valor de cada distractor). `verif/casos.py` rehace los 42 casos de la práctica: 42 bien.
  La prueba de la práctica rehace aparte 400 semillas por idea.
- **Capturas:** los 48 momentos de las seis ideas (Lee a «Ahora tú») en `scratchpad/quimica/capt`, sin pantallas
  repetidas ni errores; la de la regla 1 es anterior al último ajuste de su ecuación. `ecuaciones-ancho`: todo cabe.
- **Falta (auditor y lector):** mirar las capturas de los ejemplos (no se tomaron, por la carga de la máquina); en la
  lupa de la idea 4 las moléculas de la fila de abajo quedan apretadas, y «mol/L» de su consigna se parte en «mol /L»
  (el «mol» es un término tocable); comprobar las fuentes de «En el mundo» en la fuente primaria;
  lector en frío.
