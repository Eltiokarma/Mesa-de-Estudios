# Lector en frío: «Identidades trigonométricas fundamentales» (trigonometria.identidades-fundamentales)

3 dic 2026. El lector es un alumno de 5.º de Juliaca que no conoce la app. Vio:
- los 40 momentos (8 por idea; en Lee, Mira y «Así se resuelve», solo la primera tarjeta o paso);
- las 75 tarjetas de ejemplos.

Su informe completo quedó en el scratchpad de la sesión del auditor (`informe-lector.md`). Rehízo las cuentas y las alternativas y las encontró bien, salvo la explicación de C en simp-12. Lo que lo trabó fueron los dibujos que no muestran lo que el texto nombra, los colores repetidos y lo que le faltaba en los Datos.

Las mejores para él: pit-06 (con dibujo), otras-11 y aux-06. Las peores: simp-12, pit-15 y aux-14.

## Lo que señaló

1. **Falso o roto:**
   - simp-12: la explicación de C (tomar tan + cot como 2) no da 2.
   - «**A**» en crudo en ocho tarjetas.
   - En la leyenda de Juega 4 se lee «derechasen x».
2. **Colores:** tan y csc salen en naranja, y cot y sec en turquesa, en la misma escena (regla 2, regla 3); «sec x» queda junto a «cot x» y no se sabe cuál es cuál.
3. **El dibujo no muestra lo que el texto nombra:**
   - ni O ni A están rotulados (el texto dice «pie A» y «triángulo O, A, T»);
   - el haz hasta Q (csc x) no tiene rótulo en la Predice 3;
   - el rectángulo violeta de abajo del vitral no tiene rótulo;
   - no se ven las «fichas» de la idea 4;
   - la Predice 5 pregunta por la resta y el dibujo muestra la suma;
   - los mundos repiten la rueda o la lámpara;
   - «Así se resuelve» sale con la rueda vacía (sin P ni cuadrante III) y con el haz horizontal.
4. **Encimados:**
   - «sec x» sobre el «1» y el haz (Juega 3);
   - «sen x» ilegible en Mira 2;
   - «1» sobre el avance (Juega 1);
   - «−1/2» y «cos x» sobre el arco (Mira 1, regla 1).
5. **Datos:**
   - la Predice 1 da sen y cos de 240°, y con eso basta hacer la cuenta;
   - pit-15 no da √0,9216;
   - aux-14 no da que los dos cuadrados suman 2;
   - simp-03 solo da los valores de 180°;
   - en el mundo 3 no sabe sacar √1,0064.
6. **Texto:**
   - la regla 5 no dice qué es m, y nombra «la de las cuartas» y «la de tan x + cot x» sin escribirlas;
   - la regla 3 trae 1 + (√3)² = 2² sin decir que es 60°;
   - aux-13 y rec-15 tienen explicaciones confusas;
   - pit-02 dice «valores de academia»;
   - pit-12 responde «B: no»;
   - en «Ahora tú» 4, Mara dice «busca un contraejemplo» cuando lo que se pide es simplificar.
7. **Menores:**
   - la lámpara no se reconoce sin el texto;
   - el mundo 5 usa jerga de audio;
   - en pit-06, el «3/5» toca una canastilla.

## Correcciones de la ronda 1

| # | Qué se hizo |
| --- | --- |
| 1 | simp-12: C es «2 sen x cos x» (tomar tan + cot como 2) y D es sen²x (multiplicar solo la tangente). Los «**A**» pasan a `neg('A')`. La leyenda de Juega 4 es una sola entrada: «fichas: izquierda, (1 − cos²x) ÷ sen x; derecha, sen x». Hay prueba para cada caso. `texto-crudo` no detecta «**»: se propone como regla nueva |
| 2 | Se mantiene el color por dirección (la regla de la rama), pero cada pantalla de la lámpara lleva en color una sola vertical y una sola horizontal. Mira 2 va por pasos: triángulo chico; tan y cot; sec y csc. En las ecuaciones de las reglas 2 y 3, la otra pareja va en tinta. La regla 2 dibuja `lamp(35)` sin la secante. Prueba: nunca dos naranjas ni dos turquesas en una pantalla |
| 3 | La lámpara rotula O, A y el «1» del suelo. La Predice 3 dibuja el haz naranja hasta Q con su rótulo (`cosec`). El vitral rotula el violeta de abajo cuando cabe (umbrales 0,25 y 0,47, escala 185). Lee 4 ya no dice que las fichas cuelgan de la canastilla: dice que, al jugar, debajo de la rueda se ven dos fichas, que son las dos líneas de valores (izquierda y derecha) que muestra Juega. La Predice 5 ya no rotula la suma como resta. Los mundos 1, 2, 3 y 5 tienen su propio dibujo de prueba: consola, poste con sombra, rampa y celular. Los de «Así se resuelve» muestran P en su cuadrante (idea 1) y la lámpara en el ángulo real con T y la secante «?» (idea 3). Hay prueba para cada caso |
| 4 | Los rótulos del triángulo se ponen a mano: el avance arriba o abajo según el cuadrante, lejos del arco; la altura junto a su cateto; el «1» del radio de costado. En la lámpara, sec va sobre el haz, tan junto a la pared y cot bajo la pared de arriba. Prueba: el «1» no cae sobre el avance y los rótulos quedan fuera del arco |
| 5 | La Predice 1 solo dice que en el cuadrante III la altura y el avance son negativos. pit-15 da √0,9216 = 0,96. aux-14 da la suma de los dos cuadrados (= 2). simp-03 da sen y cos de 0°, 90° y 180°. En el mundo 3, √1,0064 ≈ 1,0032 va en la pregunta. Prueba |
| 6 | La regla 5 define m («si sen x + cos x = m») y escribe la de las cuartas y tan x + cot x = 1 / (sen x cos x), una por renglón. La regla 3 dice «en 60°: 1 + (√3)² = 2²», con la mancha a √3 sobre A y un haz de 2. Se reescribieron aux-13 y rec-15. pit-02 dice «valores redondeados que se usan en los problemas». pit-12 responde «No». Se cambió la voz de «Ahora tú» 4 |
| 7 | La pregunta del mundo 5 va en 37° con sen ≈ 0,6 y cos ≈ 0,8. «Mono» se explica con «un celular con un solo parlante». La lámpara y el «3/5» de pit-06 no se tocaron (pieza `trig-ct` y rueda): quedan para Gerson |

Se volvieron a sacar las capturas de los momentos y los ejemplos (115, sin errores de página), y después las de Mira, por el último ajuste del rótulo del avance.
