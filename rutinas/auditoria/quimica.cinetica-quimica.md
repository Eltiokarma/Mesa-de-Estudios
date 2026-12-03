# Auditoría de contenido: «Cinética química» (quimica.cinetica-quimica)

3 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10 y `docs/metodo/unidad/lecciones-e10-e11.md`
(revisadas idea por idea). Lo que vea el lector en frío va en `rutinas/frio/quimica.cinetica-quimica.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/quimica/cinetica-quimica.js` (sin `calidad: 2`, sin commit): 6 ideas con sus momentos, los
  90 ejemplos, «En el mundo», «Así se resuelve» y «Ahora tú» (200 semillas por idea), el glosario (20 términos) y el
  laboratorio.
- La pieza nueva `nucleo/kit/piezas/quim-cinetica.js` y lo que la unidad dibuja con `ejes`.
- La práctica `plantillas/cinetica-practica/`: 18 tipos, `casos.json` y `papel.json`; la ficha vieja
  `plantillas/cinetica/` (pasa a «Más mesas» con `"rehacer": true`; su `papel.json` usa «M» y queda fuera de la unidad).
- La prueba del curso: `qui-30` (barrera inversa) y `qui-31` (velocidad de otra especie), con sus distractores.
- El avance (`prediccionCQ`, `estudiadaCQ`): los cinco ids de antes existen en `main` con otra Predice; la sexta es nueva.
- La app a 390 px con servidor propio (puerto 4599): ver «Capturas y 390 px», abajo.

**Cuentas, por otro camino** (scripts propios en `scratchpad/e14/quimica-cierre/`, sin el motor ni `_datos`):
- `rehacer.js`: las 2 400 preguntas de «Ahora tú» y «Así se resuelve» (200 semillas por idea), leídas del texto que ve
  el alumno (enunciado y datos) con expresiones regulares y recalculadas: coeficientes, Δ[A]/Δt, barreras, potencias de
  q, superficie de cubos, rol de cada especie leyendo las etapas, órdenes con logaritmos, ley con tres experimentos,
  vidas medias y 0,693/k. 0 diferencias; ningún distractor a menos del 2 % de la correcta.
- Los 30 ejemplos de nivel 3, con cada distractor rehecho desde el error que nombra su explicación (por ejemplo: NO₂
  0,12 y 0,24/0,48/0,06/0,96; tabla 0,05 y 0,08/0,065/0,11/0,16; A → 3 B 0,002 y 0,12/0,006/0,36/0,018; barrera inversa
  140 y 110/150/30/80; ida 170 y 70/200/120/50; complejo 145 y 85/25/60/110; 15→45 °C 8 y 6/2/3/16; 60→30 °C 120 min y
  1,88/90/30/240; cubo 6 mL/min y 54/18/2/0,667; Eₐ catalizada 70 y 130/60/110/100; etapa lenta 80 y 130/120/70/150;
  ΔH −50 y 50/−110/60/20; orden 2 y 4/16/1/3; 18 veces y 6/11/9/36; ley [A][B]²; 0,016 y 0,008/0,012/0,004/0,032;
  0,08 mol/L y 0,56/0,213/0,16/0,04; 24 min y 64/32/16/4; 60 h y 30/120/90/7,5; 6,25 % y 93,75/25/12,5/3,125): todos
  bien. Los de nivel 1 y 2, a mano: bien.
- Predice: 0,4 · 6/4 = 0,6 (distractores 0,4; 0,27; 0,1); 190 − 20 = 170 (140; 190; 30); 2 g de CaCO₃ / 100 g/mol =
  0,02 mol → 0,02 · 44 = 0,88 g de CO₂ en los dos vasos (con masas molares exactas, 0,879 g); ΔH = 20 − 60 = −40 (−90;
  +40; 50); orden 0 (2⁰ = 1); orden cero: 0,02 mol/(L·min), 0,20 mol/L en 10 min (20; 40; 5). Bien.
- «En el mundo»: 16/2 = 8; 1,9 kJ/mol del diamante (NIST: 1,895); 10² = 100; tres vidas medias, 1/8. Bien.
- Misiones: tramo de 2 min con menos de 0,03 mol/(L·min) (solo desde el minuto 7 u 8 de 0,8·e^(−t/4)); Eₐ = 80 sobre
  60 kJ/mol con productos abajo; 4 veces el gas (40 °C con 1 mol/L, o 30 °C con 2 mol/L); I⁻ en las dos etapas; 0,20 mol/L
  (4 veces la velocidad, orden 2); 20 min (la cuarta parte con t₁/₂ = 10). Bien.
- Prueba del curso: qui-30, 155 − 15 = 140 y 165 − 5 = 160 (CI5 120, CI12 la cima, QM-DH 20 y 40); qui-31, 0,6 · 2/3 =
  0,4 y 0,7 · 4/7 = 0,4 (0,6/0,9/0,2 y 0,7/1,225/0,1). Bien.
- Papel de la práctica (8 problemas, regenerado tras las correcciones): 0,03; 130; 27; 100; 16; 0,15; 0,036; 80. Bien.
- Validador con `calidad: 2` simulada, 200 semillas: sin hallazgos (antes y después de corregir; ya trae `texto-crudo` y
  `distractor-valor`).

**Química contra la fuente** (`docs/investigacion/etapa14/quimica.cinetica-quimica.md`; Chang, *Química*, cap. 13;
Atkins, *Physical Chemistry*, cap. 17):
- Regla de los 10 °C: es una aproximación de rango corto. La unidad lo decía solo a medias en Mira («no una ley general»),
  y ni la regla ni su «Vale si» lo decían; tampoco presentaba la q que usa la ecuación de la regla (media 1).
- Catalizador: no cambia ΔH (bien en Mira, regla, Predice y ejemplos). No decía que tampoco cambia la composición final
  (la investigación, C-E14, y la regla «dicha completa» de su idea 5) (media 2). Equilibrio químico es la unidad
  siguiente: se dice sin nombrar el equilibrio, con la barrera de vuelta que la idea 2 ya presentó.
- El orden se deduce de los datos, no de los coeficientes: bien en la teoría (Predice 5, Mira 5, ejemplos 5 y 13). Pero
  la práctica inventaba órdenes para reacciones reales (alta 1).
- Vida media: la de primer orden no depende de la concentración inicial; la de orden cero sí. Ningún texto las mezcla;
  la regla decía «en orden cero, cada mitad tarda menos que la anterior», correcto pero sin decir que la vida media
  depende de cuánto hay, y Mira 3 usaba los 20 min del orden cero para el primer orden sin aclarar que era un supuesto
  (baja 1).
- La predicción del polvo: el enunciado dice cuánto mármol hay (2 g en cada vaso, ácido de sobra); la cuenta da 0,88 g.
  Mira usaba 100 y 44 g/mol sin decir que eran masas molares (media 3).
- Notación: «mol/L» en toda la unidad, el glosario, la práctica y su papel; ninguna «M» de molaridad (grep sobre todo lo
  visible). La única «M» está en el papel de la ficha vieja `plantillas/cinetica/`, que sale con `"rehacer": true`.

**Hechos de «En el mundo», contra su fuente.**
- Motor: 2 C₈H₁₈ + 25 O₂, 12,5 O₂ por octano; aire/gasolina estequiométrico ≈ 14,7 (Heywood, cap. 3). Correcto.
- Diamante → grafito: ΔH ≈ −1,9 kJ/mol (NIST: 1,895 kJ/mol); grafitiza en vacío o gas inerte desde unos 1500 °C.
  Correcto con «unos».
- Barrita luminosa (ACS, *ChemMatters*): más brillo y menos duración en caliente. Correcto.
- Cloro y ozono: Cl + O₃ → ClO + O₂; ClO + O → Cl + O₂; «más de 100 000 moléculas» (EPA); Montreal, 1987. Correcto.
- NO del escape: v = k[NO]²[O₂] (Seinfeld y Pandis). Correcto, pero el título («el humo se vuelve marrón al alejarse»)
  decía lo contrario del texto (diluido, casi no se oxida) y callaba que en la ciudad casi todo el NO₂ sale del ozono
  (media 4).
- Paracetamol: vida media de 1,25 a 3 h (DailyMed). Correcto, y el texto decía que las dosis las decide un médico; pero
  la pregunta «qué fracción queda en la sangre a las 6 horas» se acerca a razonar cuándo tomar otra dosis de un remedio
  de venta libre (media 5).

## Hallazgos

### Alta
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | química (aprende algo falso) | práctica, tipos `factor-orden` y `orden-tabla` («Ahora tú» y «Así se resuelve» de la idea 5, y el papel p5) | Las reacciones reales salían con un orden al azar: «tercer orden respecto del N₂O₅» y «del HI» (son 1 y 2), «orden 2 o 3 respecto del OH⁻» en CH₃Cl + OH⁻ (es 1), «2 NO + O₂: orden 1 o 3 en NO» (es 2), y en «Así se resuelve», el acetaldehído (3/2) y el ozono. Para mostrar que el orden no es el coeficiente, el generador excluía justo el orden real. | Cada reacción real va con su orden medido, distinto de su coeficiente (N₂O₅ 1, NO₂ con CO 2, ICl 1, H₂ con NO 1; NO₂, HI, NO y NOBr de segundo orden); los órdenes al azar quedan para reactivos con letra. Prueba nueva en `generador.test.js` (400 semillas, los dos bancos); `casos.json` (2 casos) recalculado aparte desde el texto; papel regenerado. |

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | química, 3 (presentar antes) | idea 3: Mira 5, regla y «Vale si» | La regla de los 10 °C no se decía aproximación en la regla ni en su «Vale si»; la ecuación de la regla usa q, que nadie había presentado. | Mira (paso nuevo) presenta q («ese factor por cada 10 °C se llama q») y dice que es una aproximación de rango corto; la regla y el «Vale si» lo dicen. |
| 2 | química | idea 4: Mira y regla | No decía que el catalizador deja igual cuánto producto queda (C-E14 de la investigación). | Paso nuevo de Mira (la cima baja para los dos sentidos: se aceleran la ida y la vuelta) y la regla lo dice, sin nombrar el equilibrio. |
| 3 | 13, 3 | idea 3, Mira 3 | «2 / 100 = 0,02 mol; 0,02 · 44 = 0,88 g» sin decir qué son 100 y 44. | El texto da las masas molares del CaCO₃ y del CO₂. |
| 4 | 19 | «En el mundo» de la idea 5 | Título que contradice el texto y la química del aire de ciudad. | «El NO diluido en el aire casi no se oxida»; el texto agrega que en la ciudad casi todo el NO₂ sale con el ozono. |
| 5 | 19 (seguridad) | «En el mundo» de la idea 6 | Un remedio de venta libre y «qué fracción queda en la sangre a las 6 horas». | Decidido por la sesión, Gerson revisa después: el tecnecio-99m de las gammagrafías (vida media 6,01 h, NNDC; OIEA), con la misma pregunta a las 18 h (1/8). Se dice que es un cambio del núcleo que baja como una de primer orden. Glosario al día. |
| 6 | 1 (lecciones e10-e11) | prosa de Mira, ejemplos, «En el mundo» y la solución de «Ahora tú» (7 tipos de la práctica) | Cuentas con «=» dentro de la prosa: «Bajó 0,4 − 0,28 = 0,12 mol/L en 10 − 6 = 4 min:», «t₁/₂ = 0,693 / 0,0231 = 30 min; …», «Cima: 40 + 90 = 130; productos: …», «Etapa 1: 120 − 60 = 60; …», «La cima nueva está a 170 − 60 = 110», «(1/10)² = 1/100», «ΔH = 20 − 60 = −40» en el «no coincide». | Cada cuenta a su ecuación, la prosa en palabras. Prueba nueva sobre toda la prosa (40 semillas de «Ahora tú»). |
| 7 | 3 | práctica, `k-vida-media` | Dato «ln 2 ≈ 0,693»: la unidad decidió no presentar ln (propuesta §12.4). | Fuera: el dato «t₁/₂ = 0,693 / k» basta. |

### Baja
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | química | idea 6, regla y Mira 3 | «En orden cero, cada mitad tarda menos que la anterior» (bien, pero no dice que depende de cuánto hay); Mira 3 tomaba los 20 min del orden cero para el primer orden sin decir que era un supuesto. | «En orden cero sí depende: cada mitad tarda la mitad que la anterior»; Mira 3: «Si la primera mitad tardara 20 min…». |
| 2 | química | ejemplo 14 de la idea 3 | «Calentar acelera toda reacción»: casi toda (hay excepciones). | «Al calentar, más choques superan la barrera, también en una exotérmica». |
| 3 | 10 | práctica, idea 6 | El azúcar de caña con t₁/₂ de 5 a 25 min (en ácido diluido y tibio son horas). | Queda: es un caso de examen y no enseña nada falso de la cinética. Anotado. |

## Lo que está bien y hay que copiar al molde
- La prueba propia de la unidad rehace Predice, «En el mundo», misiones y los distractores de nivel 3 desde su error.
- La práctica guarda los «Así se resuelve» en un banco aparte (`resuelve`). Ojo: un banco aparte de sustancias no basta
  si los números se sacan de la misma lista; el lector encontró la misma respuesta (0,15 mol/L) en los dos. Ahora la
  vida media tiene concentraciones y vidas medias propias por banco, con prueba de que no comparten respuestas.
- El «Vale si» de las seis ideas empieza por lo que tiene que cumplirse.
- La tabla de letras (`letras`) y la nota de notación de Soluciones en la cabecera.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `cuenta-en-prosa` | Ninguna cuenta con «=» en la prosa (Lee, Mira, regla, «En el mundo», texto de la solución de ejemplos y de «Ahora tú»). Hoy lo mira `ecuaciones-ancho` solo en la ecuación, y cada unidad lo prueba aparte. | Sí: un número seguido de «=» en un `texto`, con las semillas del validador. |
| `orden-real` | En química, una reacción real nombrada no lleva un orden inventado (tabla de órdenes medidos por reacción). | Solo en la prueba propia de la práctica (como aquí). |
| `termino-no-presentado` | Un símbolo de función (ln, log, sen) en los datos de una unidad que no lo presentó. | Sí, con la lista de símbolos que presenta cada unidad (`letras`). |
| `respuesta-coincide-dato` | La respuesta correcta no coincide con un valor que el problema ya muestra (Eₐ con catalizador = energía de los productos). | Sí: comparar la clave con los números del enunciado y los datos. |
| `banco-resuelve-respuestas` | «Así se resuelve» y «Ahora tú» no comparten respuestas del mismo tipo, aunque cambie la sustancia. | Sí: el validador ya corre los dos bancos. |

## Capturas y 390 px
- Capturas reales de las seis ideas, los ocho momentos y los 90 ejemplos (tema claro, celular), dos veces: para el lector
  y después de sus correcciones. Lo que salió de mirarlas yo, antes del lector:
  - el polvo de mármol de la pieza tenía 9 granos con mucha menos área que el trozo (lección 8: el dibujo dice «menos
    mármol»): ahora es un montoncito de área parecida (384 contra unos 373), con prueba en la pieza;
  - Mira 3 de los factores abría con los ejes vacíos: el trozo se ve desde el paso 1;
  - la Predice de la vida media dibujaba la recta hasta los 40 min y regalaba el 10: ahora llega hasta la primera mitad;
  - la lectura del Juega 5 decía «la del 0,10» (ahora «la del punto hueco»);
  - la fuente decía «base NuDat», y «base» se marcaba como término del glosario de ácidos: «catálogo NuDat».
- `herramientas/ecuaciones-ancho.js` a 390 px: 58 pantallas, ninguna ecuación que no quepa, y la «Mira» de
  perfil-energia bien. Dos se partían después de «=»: el ejemplo 11 de catalizador (ahora dos pasos con una cuenta
  cada uno) y el enunciado de `factor-orden` (la ley pasó de la prosa a los Datos).

## Correcciones (3 dic)
- Todo lo de Hallazgos, con su prueba, y lo del lector en frío (ver `rutinas/frio/quimica.cinetica-quimica.md`,
  «Correcciones de la ronda 1»).
- Después: validador con `calidad: 2` simulada (200 semillas) sin problemas, 2400/2400 preguntas rehechas desde el texto,
  pruebas de la unidad, la práctica y la pieza en verde, `papel.json` regenerado con sus 8 respuestas rehechas a mano,
  `npm run catalogo` arma.

## Para el núcleo
- El eje «avance» de los perfiles muestra los números 0 y 14, que no significan nada; `nucleo/kit/piezas/ejes.js` no
  tiene opción para ocultar los números de un eje. Queda para quien mantenga la pieza.
