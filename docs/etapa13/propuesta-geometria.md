# Propuesta de ideas: «Longitud de la circunferencia y áreas circulares»

`geometria.longitud-y-areas-circulares` · Etapa 13 del plan de calidad, undécima unidad de la rama «Geometría plana»
(sigue a «Áreas de regiones triangulares y cuadrangulares», con su cierre del 3 dic; la siguen «Rectas y planos en el
espacio» y, en la rama de sólidos, «Sólidos de revolución», que la pide) · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta es el guion con el que se escribe la unidad, y la sección 9 trae las decisiones
que tomé, cada una con su motivo y la alternativa descartada. **No hay ningún CONFLICTO CRÍTICO.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador con `texto-crudo` y `distractor-valor`, etapa-delegada, lecciones-e10-e11),
`docs/teoria.md` (4e, 4f, 4h a 4k y §5), la propuesta de Áreas poligonales (`docs/etapa12/propuesta-geometria.md`) como
modelo de formato, la unidad modelo (`areas-poligonales.js`: su mapa, la idea 1 en código, el bloque `area` de
`geo-objeto`, su prueba con el bloque «Cierre») con su auditoría y su informe del lector en frío; la teoría actual de esta
unidad (v0.2.0: cinco ideas sin misión, leyenda, Datos, ejemplos ni «En el mundo», con radianes y senos que la rama no da),
su ficha en `catalogo/cursos/geometria.json`, sus tres plantillas, la investigación de ChatGPT
(`docs/investigacion/etapa13/geometria.longitud-y-areas-circulares.md`), la ficha BG13 de
`docs/investigacion/encargo-3/B-errores-geometria.md`, GE1, GE2, GE4 y GE19 de `docs/investigacion/geometria-ideas-erroneas.md`
y las 8 preguntas de San Marcos de esta unidad en `docs/datos/admision-unmsm.csv`.

---

## Lo que pregunta la admisión

San Marcos (8 preguntas, 2020-I a 2027-I): **coronas** (3: la media corona de una mesa dada por dos diámetros, 2020-I; el
jardín con radios en razón y suma dadas, 2026-II, con el distractor que resta los radios antes de elevar; la diferencia de
cuadrantes concéntricos, 2027-I), **regiones sombreadas** armadas con cuadrados, círculos, semicírculos y cuadrantes (3:
2024-I dos veces y 2025-II), **trapecios circulares** de tres circunferencias concéntricas (2021) y una longitud de
circunferencia que sale de un área sombreada (2024-II). La UNI pide además hallar el radio antes de calcular (2017-1, P30).
Por eso la idea 4 y la 5 cargan el nivel de examen.

**Sin radianes ni senos.** La versión de hoy escribía arco rθ, sector r²θ/2 y segmento r²(θ − sen θ)/2. Los radianes son de
Trigonometría («Longitud de arco y sector circular», que ya tiene su práctica `trig-arco-sector`) y la rama de geometría no
da senos. Aquí todo ángulo va en grados, como fracción de 360°, y el segmento circular se mide con triángulos que el alumno
ya sabe medir (el de 90°, el equilátero de 60° y el de 120° con su altura).

**π con su valor real.** En la teoría π es un número con infinitos decimales (π ≈ 3,1416); las respuestas exactas dejan π
escrita (18π cm) y las aproximadas llevan «≈». La convención del examen (π ≈ 3,14 o π como letra) va solo donde los Datos
la dicen.

## 0. Qué tiene hoy la unidad y qué se queda o sale

- **Cinco ideas** con sus ids (`pi`, `area-del-circulo`, `arco-y-sector`, `segmento-y-corona`,
  `trapecio-circular-y-lunulas`). Los cinco ids se quedan, los cinco con otra Predice (avance: §9, decisión 3).
- Sale: el encierro de π entre polígonos de Arquímedes del juego de la idea 1 (pasa a ser historia, no regla), los
  radianes y los senos (§9, decisión 1), la pieza `geo-figura` sola (ahora `geo-objeto`, bloque `circular`).
- El laboratorio se rehace sin radianes: sector y segmento con α en grados, corona y trapecio, lúnulas con catetos libres.
- Las plantillas `ampliadora` y `angulo-inscrito` son escenas viejas de otras unidades: van a «Más mesas del tema» con
  `rehacer`. `geo-areas-circulares` se rehace por idea (§7a).

## 1. Las ideas, en orden

| # | id | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `pi` | Longitud de la circunferencia | El borde de cualquier circunferencia mide π veces su diámetro, unas 3,14 veces: L = πd = 2πr; una rueda que no resbala avanza eso por vuelta. |
| 2 | `area-del-circulo` | Área del círculo | El círculo, cortado en tajadas y puesto en fila, es casi un rectángulo de base πr y altura r: mide πr², y con el radio doble mide cuatro veces. |
| 3 | `arco-y-sector` | Arco y sector circular | Un ángulo central de θ grados toma la fracción θ/360 de la vuelta: su arco es esa parte de 2πr y su sector, esa parte de πr². |
| 4 | `segmento-y-corona` | Corona y segmento circular | La corona es el círculo grande menos el chico, π(R² − r²), no π(R − r)²; el segmento es el sector menos el triángulo de sus radios. |
| 5 | `trapecio-circular-y-lunulas` | Regiones con varias piezas | Una región con arcos se parte en piezas que se saben medir y se suma o resta sin contar nada dos veces: trapecio circular, sombreados, lúnulas. |

`requiere` no cambia: Circunferencia (radio, diámetro, cuerda, ángulo central, tangente, concéntricas) y Áreas poligonales
(triángulo, cuadrado y Pitágoras por Relaciones métricas). El área del equilátero va como dato donde se usa.

## 2. Objeto de la primera pantalla (dibujos de prueba)

Bloque nuevo `circular` en `geo-objeto` (aditivo, una línea `ESCENAS.circular = circular`), como `metrica`, `regular` y
`area`: el contorno de cada circunferencia y arco es obstáculo para los rótulos (como en `redondo`).
1. **Una rueda de bicicleta sobre el piso** (`tipo: 'rueda'`): la llanta, los rayos y el eje; la vuelta desenrollada queda
   marcada en el piso.
2. **Una torta redonda en su plato** (`tipo: 'torta'`), cortada en tajadas que se ponen en fila.
3. **Un jardín con un aspersor que gira** entre dos topes (`tipo: 'jardin'`): moja un sector; su borde mojado es el arco.
4. **Una pileta redonda con su vereda alrededor** (`tipo: 'pileta'`): la vereda es la corona. Lee dibuja además **una
   ventana redonda con un travesaño** (`tipo: 'ventana'`): el segmento.
5. **Un limpiaparabrisas** que barre el vidrio: la plumilla empieza a 10 cm del eje y termina a 50 cm; lo que limpia es un
   trapecio circular (figura de examen con el vidrio de fondo).

## 3. Misión de «Juega» (meta que el motor comprueba)

1. Diámetro de la rueda de 40 a 80 cm, de 5 en 5. **«Agranda la rueda hasta que una vuelta pase de 2 m, con la rueda más
   chica que lo logre.»** Solo d = 65 cm (60π ≈ 188,5 cm; 65π ≈ 204,2 cm). Lectura: L con su cuenta y L ÷ d ≈ 3,1416.
2. La torta de 10 cm de radio en 4 a 30 tajadas, de 2 en 2. **«Corta más tajadas hasta que la altura de la fila quede a
   menos de 1 mm del radio.»** n ≥ 24 (con 22 queda a 1,02 mm). Lectura: la base de la fila frente a πr y su altura frente a r.
3. El aspersor de 6 m de alcance gira de 30° a 330°, de 30 en 30. **«Gira el tope hasta que el aspersor moje la tercera
   parte de su círculo.»** Solo θ = 120°. Lectura: θ de 360°, el arco y el sector como esa parte de 12π m y de 36π m².
4. La pileta de 3 m de radio; el borde de la vereda R de 3,5 a 8 m, de 0,5 en 0,5. **«Ensancha la vereda hasta que cubra
   el triple que la pileta.»** Solo R = 6 m (27π frente a 9π), justo cuando el ancho iguala al radio. Lectura: la vereda
   como π(R² − 3²) y la pileta.
5. La plumilla de 10 a 50 cm del eje; el giro de 30° a 180°, de 15 en 15. **«Gira la plumilla hasta que limpie 800π cm².»**
   Solo θ = 120°. Lectura: θ de 360° de la corona de 2 400π cm².

## 4. La predicción de cada idea (con sus errores)

1. **La rueda de una carretilla tiene 20 cm de radio y da 50 vueltas sin resbalar. ¿Cuánto avanza?** Correcta ≈ 62,8 m
   (2 000π cm). ≈ 31,4 m, el radio como diámetro (GE19, hipótesis); 20 m, una vuelta igual al diámetro (GE-LAC1);
   ≈ 125,6 m, el diámetro como radio (GE19). Todas con π ≈ 3,14, que los Datos dan (auditoría del 3 dic).
2. **Una torta tiene 10 cm de radio; otra, del mismo alto, 20 cm. ¿Cuántas veces cubre la grande lo que cubre la chica?**
   Correcta 4 veces. 2 veces (**GE1, documentado** en semejanza; BG13 es su transferencia al círculo); 8 veces (GE2);
   π veces más (GE-LAC2).
3. **Una pizza de 30 cm de diámetro se corta en 6 tajadas iguales. ¿Cuánto mide el borde curvo de una tajada?** Correcta
   ≈ 15,7 cm (5π). 15 cm, la cuerda (el corte recto; GE-LAC6, hipótesis ARC de la investigación); ≈ 31,4 cm, el diámetro
   como radio (GE19); ≈ 117,8 cm², el área de la tajada (**GE4, documentado**: borde y región). Los Datos dan π ≈ 3,14.
4. **Una vereda de 2 m de ancho rodea una pileta de 5 m de radio. ¿Cuánto mide la vereda?** Correcta 24π m² ≈ 75,4 m².
   4π m², el ancho como radio, que es lo mismo que π(R − r)² (GE-LAC3, la trampa de San Marcos 2026-II); 49π m², el círculo
   entero sin restar la pileta (GE-LAC7); 74π m², la pileta sumada (GE-LAC3).
5. **Sobre los tres lados de un triángulo rectángulo de catetos 6 cm y 8 cm se dibujan semicírculos; las dos lúnulas son
   lo que sobresale del semicírculo de la hipotenusa. ¿Cuánto suman?** Correcta 24 cm². 12,5π cm², el semicírculo de la
   hipotenusa (GE-LAC5); 12,5π − 24 cm², la resta al revés (GE-LAC5); 48 cm², el rectángulo de los catetos en vez del
   triángulo (GE-LAC5). Auditoría del 3 dic: «24 + 12,5π» dejaba la correcta como la única sin π y salió; los Datos dicen
   qué región son las lúnulas, como en todo ejercicio de lúnulas de la unidad y de la práctica.

## 5. Tabla de letras y símbolos (campo `letras`)

| Letra | Significado único en la unidad |
| --- | --- |
| r | el radio (en la corona, el radio menor) |
| R | el radio mayor de una corona o de un trapecio circular |
| d | el diámetro, d = 2r |
| L | la longitud de una circunferencia entera |
| ℓ | la longitud de un arco |
| θ | el ángulo central, en grados |
| S | el área de la región que se pide |
| n | el número de vueltas o de tajadas |
| a | el lado de un cuadrado |
| c | una cuerda |
| π | la razón entre la circunferencia y su diámetro, ≈ 3,1416 |
| O, A, B, C, M, T | puntos: el centro O, los extremos A y B de un arco, el pie M, el punto de tangencia T |

S es el área en todo el curso (Áreas poligonales), y A es un punto: por eso el área no se llama A, como en la
investigación. L era «C» en la versión de hoy: se usa L, como los libros peruanos (L = 2πR).

## 6. Mapa de colores (§5b y las reglas del curso)

Un color por magnitud en toda la unidad: **naranja** (`c-o`) el radio r; **turquesa** (`c-i`) el radio mayor R;
**carmín** (`c-h`) el ángulo central θ; **violeta** (`c-f`) solo lo pedido (L, ℓ o S) y su resultado, en el texto del
resuelto y en la respuesta; en las figuras lo pedido va con «?» en tinta. El diámetro d, el lado a, la cuerda y el
número de vueltas van en tinta (d en naranja chocaría con r, y en turquesa con R en la media corona de diámetros).
Las regiones, rellenas en tinta clara. **Sin verde.**

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

`geo-areas-circulares` (v0.1.0, 810 líneas) traía respuestas «q + pπ» con claves de texto, sin `datos` ni tipos por
idea, y no servía a las ideas 1 a 3. Se rehace (v0.2.0) con `TIPOS_POR_IDEA`, cuatro tipos por idea, Datos en cada uno,
`casos.json` verificado aparte y `papel.json` con sus Datos. `ampliadora` y `angulo-inscrito` quedan en la ficha como
«Más mesas del tema» (`rehacer`), con sus problemas de papel marcados con `"unidades"`.

### 7b. Datos del mundo («En el mundo», `docs/teoria.md` 4k; uno por idea, ninguno usado antes en la app)

| Idea | Hecho | Fuente | Pregunta (números propios) |
| --- | --- | --- | --- |
| 1 | El ciclocomputador de una bicicleta cuenta vueltas y las multiplica por el borde de la rueda que le escribe el ciclista | Manual de CatEye, tabla de circunferencia de llantas (700×23C: 2 096 mm) | Si escribe el diámetro (660 mm) en vez del borde, marca unas tres veces menos |
| 2 | La pupila pasa de unos 2 mm a unos 8 mm de diámetro: la luz que entra va con el área | Watson y Yellott, Journal of Vision (2012) | De 6 mm a 2 mm entra la novena parte |
| 3 | En los 400 m planos, los carriles de afuera salen adelante: cada carril mide 1,22 m de ancho y su curva es más larga | World Athletics, reglas técnicas (TR 14.4) | En los 200 m (una curva), el carril 3 sale unos 7,7 m adelante del 1 |
| 4 | Los andenes de Moray (Cusco) son anillos: cada andén es una corona | Ministerio de Cultura (Parque Arqueológico de Moray); Earls (1989), con cautela sobre su uso | Dos andenes de 4 m de ancho, a 20 y a 40 m del centro: el de afuera tiene casi el doble |
| 5 | Latas en filas y columnas dejan libre más de la quinta parte del fondo de la caja; en panal, menos de la décima | Weisstein, «Circle Packing», MathWorld (teorema de Thue) | Latas de la mitad de diámetro dejan libre la misma fracción |

## 8. Riesgos de orden con otras unidades (`requiere`)

- Trigonometría da radianes y el sector r²θ/2 («Longitud de arco y sector circular»): aquí no se adelantan.
- El área del equilátero y la altura del triángulo de 120° van como dato; Polígonos regulares no está en la cadena.
- «Sólidos de revolución» pide esta unidad: allí se usará πr² como base del cilindro y del cono.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Sin radianes ni senos.** Todo ángulo en grados, como fracción de 360°; el segmento solo con 60°, 90° y 120°. Motivo:
   la rama no da senos y los radianes son de Trigonometría. Descartada: la regla con rθ y r²(θ − sen θ)/2 de la versión de
   hoy (y de la investigación).
2. **Cinco ideas y no seis.** La investigación separaba corona y regiones compuestas en dos ideas, y el segmento quedaba
   con las compuestas. Aquí el segmento va con la corona (las dos son «restar», como dice el id) y las compuestas con el
   trapecio circular y las lúnulas (las dos son «sumar y restar piezas»). Descartada: seis ideas con partición del avance.
3. **Los cinco ids se quedan, con otra Predice.** Se agrega la unidad a `REHECHAS_E6` en `nucleo/avance.js`
   (`prediccionLAC`): una predicción vieja sin huella se vuelve a preguntar una vez. No suma ni quita ideas: «Ya la
   estudié» no se toca.
4. **S para el área y L para la circunferencia**, como el resto del curso y los libros peruanos. Descartada: A (es un
   punto) y C (la versión de hoy).
5. **π con su valor real en la teoría**; «≈» en toda respuesta aproximada; π ≈ 3,14 solo donde los Datos lo dicen.
6. **Los códigos nuevos** GE-LAC1 a GE-LAC8 son hipótesis; GE1, GE2 y GE4 se usan con su respaldo; GE19 sigue sin estudio.
7. **Lúnulas en la Predice de la idea 5**, aunque son un caso especial: dan el «π que desaparece» y obligan a sumar y
   restar. El hecho histórico de Hipócrates no va en «En el mundo» (es historia, no consecuencia).
8. **«En el mundo» de la idea 4 (Moray)** dice con cautela para qué servían los andenes («se cree»): las fuentes de
   divulgación dan medidas distintas; la pregunta usa números propios.

### Decisiones chicas al escribir (fases 2 a 5)

- La lectura de la idea 2 mide la altura de la fila como la apotema de la tajada (r por el coseno de su medio ángulo,
  calculado por el código, no mostrado): es lo que se ve entre los dos bordes rectos de la fila.
- Los ejemplos de nivel 3 llevan cinco alternativas con la letra repartida (cinco A, cinco B, cinco C, cinco D, cinco E
  en las 25), y nombran las alternativas por su valor donde la figura tiene puntos con letras.
