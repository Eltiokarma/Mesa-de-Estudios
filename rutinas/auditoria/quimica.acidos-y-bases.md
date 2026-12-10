# Auditoría de contenido: «Ácidos y bases» (quimica.acidos-y-bases)

10 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10, `docs/metodo/unidad/lecciones-e10-e11.md` y
`docs/metodo/unidad/reglas-validador.md` (revisadas idea por idea). Propuesta: `docs/etapa16/propuesta-quimica.md`. Lo
que vea el lector en frío va en `rutinas/frio/quimica.acidos-y-bases.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/quimica/acidos-y-bases.js` (sin `calidad: 2`): 6 ideas con sus 8 momentos, los 90
  ejemplos, «En el mundo», «Así se resuelve» y «Ahora tú», el glosario (23 términos) y la tabla `letras`.
- Lo que la unidad dibuja con `quim-particulas` (lupas de las ideas 2, 4 y 5), `quim-molecula`, `recta`, `ejes` y la
  pieza nueva `quim-acidos`.
- La práctica `plantillas/acidos-bases-practica/` (21 tipos, 400 semillas por tipo para variedad y Datos; 2 por tipo
  leídas enteras), `casos.json` y `papel.json`.
- La app a 390 px (servidor propio, puerto 4711): 48 momentos en página entera y 90 ejemplos. La primera tanda dejó una
  pantalla «Cargando…» (Predice de la idea 2); las ideas 2, 4 y 5 se volvieron a sacar con más espera, después de las
  correcciones. Las figuras de las lupas se rindieron además aparte (todas las posiciones de los controles).

**Validador con `calidad: 2` simulada** (`Teoria.problemas` con 200 semillas y los `temas` del catálogo): 0 faltas antes
y después de corregir. Las reglas no ven nada de lo de abajo: casi todo es de dibujo, de datos que regalan el paso o de
hechos del mundo.

**Cuentas, por otro camino** (a mano y con scripts propios en `scratchpad/quimica/aud/js/`, sin el motor):
- los 30 ejemplos de nivel 3, con el valor de cada distractor (150 alternativas), y 40 de los de nivel 1 y 2: 0
  diferencias en la respuesta. Ejemplos: 3.13 (HCl 10⁻⁸: x² + 10⁻⁸x = 10⁻¹⁴ da 9,51 × 10⁻⁸, pH 6,98), 5.13
  (0,01 − 0,1V = 0,01(0,1 + V), V = 81,8 mL), 4.14 (C = 10⁻⁶ / 1,8 × 10⁻⁵ = 0,0556 mol/L, α = 1,8 %);
- las 6 Predice y sus distractores: acético 0,1 mol/L con K_a 1,8 × 10⁻⁵ deja 1,33 × 10⁻³ mol/L; HClO₂ al doble de
  volumen: 10α² + α − 1 = 0, α = 0,270; equivalencia del acético: [OH⁻] = √(5,56 × 10⁻¹⁰ · 0,05), pH 8,72;
- las 6 misiones (HF 0,2 mol/L: 2,3 de 40 ionizadas; x²·0,01/(20 − x) = 0,01 solo con x = 4; k = 7; b = 8; 25 mL);
- la práctica: 2 semillas de cada uno de los 21 tipos con todos sus distractores (p. ej. `h-debil`: √(1,8 × 10⁻⁴ · 0,2)
  = 6 × 10⁻³; `QM-DIVIDE` √(1,8 × 10⁻⁴ / 0,2) = 0,03; `concentracion-titulada` QM-CRUZA 0,1·10/(2·24) = 0,0208): 0
  diferencias. La prueba de la práctica rehace además 400 semillas por idea y los 42 casos.
- «En el mundo»: 0,8 · 0,005 = 0,004 mol/L; 10^0,1 = 1,259; 1,8 × 10⁻⁵ / 4,3 × 10⁻⁷ = 41,9; 5 mol de Ca(OH)₂, 10 mol.

**Fuentes de «En el mundo»** (la red de la sesión no abre las páginas; se comprobaron con el buscador, que cita su
texto): EPA «What is Acid Rain?» (lluvia normal pH ≈ 5,6 por el CO₂ que forma ácido carbónico): sí. NOAA «Ocean
acidification» (pH de la superficie bajó 0,1 desde la era industrial, hoy ≈ 8,1; ≈ 30 % más acidez): sí, pero la página
es la colección de noaa.gov, no la de PMEL. FDA CPG 525.825 (al menos 4 g de acético por 100 mL): sí. COI/T.15/NC n.º 3
(extra virgen: acidez libre ≤ 0,8 g de oleico por 100 g): sí. FAO, Portal de Suelos, «Acid soils» (cal o dolomita
corrigen la acidez; suelo ácido con pH < 5,5): sí. OpenStax A&P 2e §26.4 (el bicarbonato es el amortiguador principal
de la sangre; el ácido láctico del ejercicio): sí. OpenStax A&P 2e §23.4: el contenido del estómago tiene **pH de 1,5 a
3,5**, lo que no sostiene «el jugo gástrico es bastante más ácido que el vinagre» (un vinagre de 0,8 mol/L ronda pH
2,4). Sin comprobar: que el cacao y el café «crecen mal» en suelo de pH < 5 (es plausible por el aluminio; va sin cifra).

## Hallazgos

### Alta
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 10 de las lecciones (nada se encima) y 7 (la lectura) | Mira y regla de la idea 2; Juega de la idea 2 con HCl 0,2 mol/L | La Mira pide contar iones lupa por lupa, y no se puede: los H⁺ se dibujan encima de los Cl⁻, y la cuenta de la lupa doble sale encimada en un renglón («0 HC⊕20 H⁺20 Cl⁻», «18 H⊕ 2 H⁺»). Con HCl 0,2 mol/L hay 80 partículas para 65 casillas: la pieza vuelve a empezar la cuadrícula y las pone encima. | Lupa de la idea 2 de alto 200 (91 casillas) y átomos a 0,85; la doble, de alto 190 y con la cuenta en tres renglones (`cuentaPorFila: 1`). Prueba nueva que rehace la cuadrícula de la pieza para todas las lupas de la unidad. |

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 10 de las lecciones | Juega, Predice y Mira de la idea 4 (la «fila apretada» que anotó el constructor) | El HClO₂ mide unos 30 de ancho y las casillas son de 24 a 26: las moléculas se enciman en todo el juego, no solo abajo. En la lupa doble (Mira y revelar) la cuenta se pisa: «16 H⊕4H⁺4ClO₂⁻». | Átomos y especies de la idea 4 a 0,7 (unos 21 de ancho); lupa doble de alto 170 con la cuenta en renglones. Misma prueba. |
| 2 | 10 de las lecciones | Juega y revelar de la idea 5 | Cinco cuentas en un renglón de 304: «0 OH⁻» y «0 H₂O» se pisan. | `cuentaPorFila: 3`. Misma prueba. |
| 3 | 13 (Datos sin el paso) | Predice de la idea 5 | Los Datos traían los moles ya hechos («En 200 mL de HCl de 0,2 mol/L hay 0,04 mol de H⁺», «… 0,02 mol de OH⁻»): la predicción es justo contar moles en vez de volúmenes. Y la prueba propia lo exigía. | Datos: «200 mL son 0,2 L» y «Cada HCl entrega un H⁺, y cada NaOH, un OH⁻» (n = C · V está en «Lee»). La prueba propia ahora exige que no estén los moles. |
| 4 | 13 (Datos sin el paso) | práctica `ph-fuerte` (y «Ahora tú» de la idea 3, que sale del mismo motor) | El Dato de ejemplo «log 10⁻³ = −3» es la cuenta del problema cuando el ácido tiene 0,001 mol/L: 100 de 400 semillas. | El ejemplo del Dato pasa a «log 10⁻⁹ = −9» (ningún problema de esos tipos pide 10⁻⁹). Prueba nueva en 400 semillas; papel regenerado. |
| 5 | 16 y 14 (Predice limpia) | Predice de la idea 2 | HCl 0,001 contra acético 0,0013 mol/L: 1,3 veces. El que redondea «13 de cada 1000» a 1 % saca 0,001 = 0,001 y elige «Los dos igual», que no es su error. | Acético de 0,5 mol/L contra el mismo HCl de 0,001 (se probó antes HCl 0,0005, pero «0,0005 mol/L» se salía de la etiqueta del frasco): se ionizan 6 de cada 1000 y deja 0,003 mol/L, 3 veces más; «500 veces más ácido» en las explicaciones. La K_a no hace falta en Datos: va la parte ionizada, que es lo que usa la cuenta. Prueba propia: rehace la cuadrática y exige que con lo que dicen los Datos el acético gane por más del doble. |
| 6 | 19 (hecho verificado) | «En el mundo» de la idea 2 | «El jugo gástrico … es bastante más ácido que el vinagre»: OpenStax da pH 1,5 a 3,5 para el estómago, y el vinagre de 0,8 mol/L ronda pH 2,4. No siempre es más ácido. | «… y aun así, en sus momentos más ácidos, tiene más H⁺ por litro que el vinagre» (pH 1,5 son 0,03 mol/L contra 0,004). Fuente acortada (sin la palabra pH, que movía el término «escala de pH» del glosario a la idea 2). |
| 8 | 10 de las lecciones (rótulo sobre trazo) | Mira de la idea 6 | «HCl» cae sobre su propia curva (en 18 mL, pH 1,2) y «CH₃COOH» toca la curva del acético y el punto de la equivalencia. | Rótulos en (6; 2,3) y (3; 6,1), entre las dos curvas y bajo la guía de 8,72. Prueba nueva en `acidos-y-bases.test.js` (con los rótulos de antes, falla). |
| 7 | 15 (distractor con su error) | ejemplo 6.11 | «La D multiplica 0,5 por 14 sin pasar a litros: 7 g»: 0,5 · 14 = 7 son mol, no gramos; no es una cuenta que un alumno termine en «7 g». | D = 0,07 g: «da los moles de los 100 mL sin pasarlos a gramos». |

### Baja
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 3 (leyenda) | Juega de la idea 3 | «k: el exponente que tú eliges»: el exponente es −k. | «k: tú lo eliges: [H⁺] = 10⁻ᵏ mol/L» (tope de 8 palabras). |
| 2 | fuente | «En el mundo» de la idea 3 | La fuente nombraba PMEL; lo comprobado es la colección «Ocean acidification» de noaa.gov. | Fuente cambiada. |
| 3 | 9 / lección 3 | regla de la idea 1 | Arrhenius y Lewis aparecen por primera vez en la regla (Lee ya tiene 4 tarjetas, el tope). Lewis está en el glosario y en 2 ejemplos; Arrhenius, en 1. | No se tocó: decidir si va una tarjeta de Lee para Lewis (sacando otra) o si basta la regla. Gerson revisa. |
| 4 | 8 | Juega y Predice de la idea 1 | La figura es solo texto («Cl — H + H₂O») en una caja grande y vacía. | No se tocó (la pieza `quim-molecula` es así en todo el curso). |
| 5 | variedad | práctica | `lewis` y `ph-base` dan 6 problemas distintos en 400 semillas; `grado-ionizacion`, `h-con-alfa`, `veces-ph`, `diluir-ph`, `k-conjugado`, `ph-mezcla-theta`, `volumen-equivalencia` y `concentracion-titulada`, 7. En el repaso se repiten pronto. | No se tocó; anotado para una pasada de la práctica. |
| 6 | 15 | ejemplos 2.13 (D) y 2.15 (E) | «La D pone primero el número menor, 1,8» no explica el resto del orden; «la E calcula mal el α de HB» no da el valor del error (0,1 sin el · 100). | No se tocó (baratas, pero el lector puede pedir más; quedan para su ronda). |
| 7 | texto | Juega de la idea 4 y «Lee» | «mol/L» se parte en «mol /L» porque «mol» es término tocable del glosario (de Soluciones). | Es de `app/teoria.js` (el término tocable no se une a lo que sigue); ver «Para el núcleo». |
| 9 | 10 de las lecciones | revelar y Mira de la idea 4 | El título «Con el doble de agua» toca el borde derecho de la figura a 390 px. | «Doble de agua». |
| 10 | 10 de las lecciones | frascos de `quim-acidos` (Lee y Predice de las ideas 2 y 5) | «0,001 mol/L» toca el borde de su etiqueta en el navegador; la prueba de la pieza lo dejaba pasar (su ancho estimado queda un 10 % corto). | Etiqueta de 88 (era 84) y segunda línea a 13 px; la prueba de la pieza pide ahora el ancho estimado más 10 % y 2 de aire por lado (con la etiqueta de antes, falla). |
| 8 | texto | `h-con-alfa`, QM-INV | «dividir C entre 0,6 da 0,8333 mol/L»: cuatro decimales. | No se tocó. |

## Lo que está bien y hay que copiar al molde
- Cada idea con su objeto en «Lee» (limón y jabón, frascos, medidor, bureta) y una misión con un solo estado que la
  cumple (la prueba propia lo comprueba para todos los valores de los controles).
- Los 90 ejemplos suben de verdad y los 30 de nivel 3 son de examen, con cada distractor de un error con su valor.
- Los logaritmos de calculadora salen de la unidad: cada pH con decimales trae su log en Datos, como en el examen.
- La lupa usa la escala «cada dibujo vale 0,005 mol/L» y los conteos salen del motor (MA.particulas), no a ojo.
- La Predice de la idea 4 (diluir un ácido débil) es honesta: el revelar muestra 15 y 5 de 20, el valor del motor.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `lupa-cabe` | En `quim-particulas`, el total de partículas de cada caja no pasa de las casillas de la cuadrícula; la especie más ancha cabe en la casilla; cada renglón de la cuenta cabe en su caja. | Sí, en la prueba de la pieza o en el validador (la cuadrícula es un cálculo puro de los datos). Hoy la pieza reparte en ciclo (`lista[i % lista.length]`) y encima sin avisar. La unidad trae la prueba propia. |
| `dato-ejemplo-es-la-cuenta` | Un Dato con un ejemplo numérico («log 10⁻³ = −3», «sen 30° = 1/2») no coincide con la cuenta que pide el problema. | Sí en los generadores: comparar el ejemplo del Dato con la solución en 400 semillas. |
| `predice-datos-paso` | Los Datos de Predice no traen el resultado intermedio que la predicción pide hacer (los moles ya contados). | A mano; automático solo si el número del Dato aparece en la opción correcta. |
| `predice-margen` | En una Predice que compara dos cantidades, la correcta gana por más que el redondeo natural del dato (aquí 1,3 contra «≈1 %»). | A mano. |

## Para el núcleo (no es de esta unidad)
- `app/teoria.js`: un término tocable del glosario seguido de «/L» o de otro signo sin espacio («mol/L») se parte de
  renglón entre el término y lo que sigue. Convendría envolver el término y su cola sin espacio en un `white-space:
  nowrap`.
- `nucleo/kit/piezas/quim-particulas.js`: cuando hay más partículas que casillas, la pieza las encima en silencio; un
  aviso (o una prueba) lo habría encontrado. Ver `lupa-cabe`.

- `nucleo/teoria.js` (`Teoria.problemas`): una `regla.texto` o `regla.condicion` que no es texto (un arreglo con `{ sub }`)
  pasa el validador, pero la app la muestra como «,[object Object],» (la encontró el lector en frío de esta unidad, en tres
  reglas). Conviene que el formato exija texto en esos dos campos.

## Pruebas que hay que invertir al poner `calidad: 2`
Ninguna prueba de la unidad ni compartida exige que la unidad no tenga calidad 2 (búsqueda de `quimica.acidos-y-bases`
en `contenido/teoria/teoria.test.js`, `catalogo/` y `nucleo/teoria-reglas.js`).

## Correcciones (10 dic)
Todo lo alto y lo medio quedó corregido, cada cosa con su prueba (que falla con la versión anterior):
- Alta 1 y Medias 1 y 2: `chicos(k)` arma átomos y especies a escala; lupas de las ideas 2, 4 y 5 con más alto, átomos
  más chicos y la cuenta en renglones. Prueba nueva «lupas: cada partícula tiene su casilla…» en
  `acidos-y-bases.test.js` (rehace la cuadrícula de la pieza; con la versión anterior falla por las 80 partículas en 65
  casillas).
- Media 3: Datos de la Predice 5 sin los moles; la prueba propia exigía los moles y ahora exige que no estén.
- Media 4: `plantillas/acidos-bases-practica/motor.js` (D3.pot, «log 10⁻⁹ = −9»); prueba nueva en
  `generador.test.js` (con la versión anterior falla en la semilla 0 de `ph-fuerte` con 0,001 mol/L); `papel.json`
  regenerado con `herramientas/papel-generador.js` (solo cambia ese Dato del problema 4).
- Media 5: `P2.ac` = 0,5 (y `AC` a 0,5 mol/L) en Predice, Mira, figuras y explicaciones; la prueba propia rehace la ventaja aparte. La misma Predice y los mismos ids: el avance (`prediccionAB`) no cambia.
- Media 6 y Baja 2: textos y fuentes de «En el mundo» de las ideas 2 y 3 (topes de 60 palabras y 140 caracteres).
- Media 7: distractor D del ejemplo 6.11.
- Media 8: rótulos de las curvas de la Mira de la titulación, con su prueba.
- Bajas 1, 9 y 10: leyenda de k; título de la caja de la lupa doble; etiqueta de los frascos en `nucleo/kit/piezas/quim-acidos.js`, con su prueba.
- Quedan para Gerson: Baja 3 (Lewis y Arrhenius en la regla) y lo del núcleo. Quedan sin tocar las Bajas 4, 5, 6 y 8.
- Después: validador con `calidad: 2` simulada (200 semillas): 0. `npm run -s test:corto` de la teoría, la práctica,
  `acidos-bases` y `quimica-conceptos`: en verde.
