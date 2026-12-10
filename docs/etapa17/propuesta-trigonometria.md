# Propuesta de ideas: «Transformaciones y series trigonométricas»

`trigonometria.transformaciones-trigonometricas` · Etapa 17 del plan de calidad, tercera unidad de la rama «Identidades» ·
fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, con `lecciones-e10-e11.md` y la §4 de
`docs/revision-14-etapas.md`) · 10 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad. Las dudas van como **decisiones tomadas** (sección
9), cada una con su motivo y la opción descartada. **No hay ningún conflicto crítico.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4, 4b, 4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, etapa-delegada, redaccion-delegada,
lecciones-e10-e11), la §4 de `docs/revision-14-etapas.md`, la propuesta de la Etapa 14 de la rama (títulos y una idea por
sección), «Identidades fundamentales» (mapa, cabecera, la idea 5 entera en código, glosario, laboratorio y cierre), las
cabeceras de color de las seis unidades de la rama con `calidad: 2`, las piezas `trig-plano` y `trig-pos`, la teoría
actual de esta unidad (v0.1.0, entera), su ficha del catálogo, su escena (`transformaciones-trig`), los ítems `tt-01` y
`tt-02` de la reserva, la investigación de ChatGPT (`docs/investigacion/etapas-17-20/…`, entera, por secciones) y las
seis preguntas de San Marcos de la unidad (`docs/datos/admision-unmsm.csv`).

---

## Lo que pregunta la admisión

**Catálogo:** UNI, semanas 8 y 9; San Marcos, tema 10. **San Marcos, admisión 2019-I a 2027-I:** seis preguntas, y cinco
son de **suma a producto**: cuatro senos agrupados de a dos (2019-I), un parámetro que sale de **simplificar cocientes**
de restas de senos y cosenos (2023-II), un **cociente de productos** que se reduce a una tangente (2024-I, producto a suma
y vuelta), una razón con sumas de cosenos y senos y el dato de la suma de los ángulos (2025-I), un ángulo agudo al
simplificar un cociente con notables (2025-II) y una suma de cosenos tras reducir al primer cuadrante (2027-I).
**CEPRE-UNI** (de la investigación, por verificar): además, series de senos y cosenos con ángulos en progresión
aritmética y productorias.

Pesa: **transformar una suma o una resta en producto** (con la semisuma y la semidiferencia bien puestas, el 2 y el signo
de la resta de cosenos), **simplificar un cociente cancelando el factor común** y, menos, **abrir un producto**. Las
series y las productorias son de la UNI y del final del tema.

---

## 0. Qué tiene hoy la unidad y qué se queda o sale

1. Cuatro ideas (`flechas-rombo`, `producto-suma`, `cadena-flechas`, `doblar-y-doblar`) sin misión, leyenda, aprendizaje,
   actividad, ejemplos, «En el mundo» ni datos en los ejercicios.
2. **Punto 1:** ninguna idea abre con un objeto: flechas en una circunferencia, o tres ondas en unos ejes.
3. **Colores contra la rama:** A naranja, B turquesa, la resultante en carmín y un factor en verde. La rama decidió: los
   ángulos en carmín, lo vertical (sen) naranja, lo horizontal (cos) turquesa, sin verde.
4. Las cuatro reglas de suma a producto van en una sola idea; la resta de cosenos (el signo que más se falla) queda en
   la condición. No hay cocientes, que es lo que más pregunta San Marcos.
5. La práctica es una escena vieja (`transformaciones-trig`, formato «escena»), sin generador por idea.
6. «Ahora tú» y «Así se resuelve» son el mismo problema con otra semilla, y no llegan a nivel de examen.

**Se quedan** los cuatro `id` (con otra Predice: bloque `TRF` en `nucleo/avance.js`), las tres mesas del laboratorio con
sus `id` (`rombo-entero`, `cadena-larga`, `muchos-dobles`, con los colores de la rama) y la historia (la prostaféresis).
**Entran** `restas-producto` y `cocientes`. **Sale** el rombo de dos flechas como objeto de la idea 1 (queda en el
laboratorio): lo reemplaza el punto medio M entre dos canastillas, que da la misma fórmula con un triángulo rectángulo.

---

## 1. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `flechas-rombo` | Suma a producto | Una suma de dos senos (o de dos cosenos) es el doble de la razón de la semisuma por el coseno de la semidiferencia. |
| 2 | `restas-producto` (nueva) | Resta a producto | En la resta de senos las razones se cruzan; en la de cosenos salen dos senos y un menos. El orden de la resta fija el signo. |
| 3 | `cocientes` (nueva) | Cocientes y factor común | Al transformar arriba y abajo aparece un factor común; se cancela solo donde no vale cero, y queda una tangente. |
| 4 | `producto-suma` | Producto a suma | El doble de un producto de senos y cosenos es una suma (o resta) de las razones del ángulo suma y del ángulo diferencia. |
| 5 | `cadena-flechas` | Sumas con paso constante | n senos (o cosenos) con paso constante r suman sen(nr/2)/sen(r/2) por la razón del ángulo medio. |
| 6 | `doblar-y-doblar` | Productos que se doblan | Un producto de cosenos con ángulos que se doblan se reduce con un seno de ayuda: sen 2ⁿx entre 2ⁿ sen x. |

**Por qué este orden.** La 1 da la transformación madre con su dibujo (el punto medio M). La 2 hace lo mismo con la
resta (la cuerda PQ) y separa el signo, que es el error más repetido. La 3 usa la 1 y la 2 para lo que más cae en el
examen: cocientes. La 4 recorre el camino al revés. La 5 necesita la 4 (para abrir cada término) y la 2 (para cerrar la
suma que queda). La 6 es aparte y solo pide el ángulo doble, que va en Datos.

**Lo que se da por sabido** (`requiere`: «Ángulo doble, mitad y triple», que pide «Suma y diferencia de ángulos» e
«Identidades fundamentales»): la circunferencia de radio 1 con P = (cos x; sen x), los valores notables, la reducción al
primer cuadrante, sen(α ± β) y cos(α ± β), y sen 2x = 2 sen x cos x. Como esas dos unidades todavía no pasaron el
contrato, cada ejercicio que usa una de sus identidades la trae en Datos.
**Lo que no entra:** resolver ecuaciones (ya tiene su unidad), acotar a sen x + b cos x, las fórmulas de arco mitad y
triple, series infinitas, y la ley de senos o de tangentes (la unidad que sigue, triángulos oblicuángulos, no se adelanta).

---

## 2. Objeto de la primera pantalla (piezas sin cambios; dibujos de prueba)

| Idea | Objeto | Pieza |
| --- | --- | --- |
| 1 | Una rueda de la fortuna de radio 1 con dos canastillas, P y Q, y el punto medio M entre ellas | `trig-pos`, `rueda` |
| 2 | La rueda de una bicicleta volteada en el taller, con dos reflectores, P y Q | `trig-pos`, `bici` |
| 3 | La rueda de la fortuna de noche: un reflector en el centro O apunta a M | `trig-pos`, `rueda` |
| 4 | La rueda de la bicicleta: la válvula en α y un reflector a cada lado, a β grados | `trig-pos`, `bici` |
| 5 | La rueda de la fortuna con n canastillas ocupadas, una cada r grados | `trig-pos`, `rueda` |
| 6 | La rueda de la fortuna con tres focos: cada uno al doble del ángulo del anterior | `trig-pos`, `rueda` |

No se crea ninguna pieza. Los rótulos de los arcos los coloca `trig-pos` sin pisar nada; la prueba propia mide que ningún
rótulo se encime en todos los casos del juego.

---

## 3. Misión de «Juega»

| Idea | Misión (el motor la comprueba) | Qué no deja ver el juego |
| --- | --- | --- |
| 1 | «Mueve Q hasta que M quede en el centro de la rueda» (Q opuesta a P) | P no se mueve: no hay dos pares con la misma semisuma |
| 2 | «Haz que P quede exactamente 0,5 más arriba que Q» (90° y 30°) | la semisuma no pasa de 60°: P siempre queda más arriba |
| 3 | «Con P y Q separadas, haz que el cociente valga 1» (α + β = 90°) | las dos van entre 10° y 80°: nunca quedan opuestas |
| 4 | «Haz que el producto 2 sen α cos β valga exactamente 1» | la lectura solo abre el producto de seno por coseno |
| 5 | «Con 5 canastillas, busca la mayor suma de alturas» (ángulo medio 90°) | n · r no llega a 360°: ninguna lista da la vuelta |
| 6 | «Haz que el producto valga 0» (x = 45°, dos factores o más) | x no pasa por 20°, 40° ni 60°, donde el producto da ±1/8 |

---

## 4. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | P en 40° y Q en 80°. Si se juntan en el ángulo del medio, 60°, ¿qué pasa con la suma de sus alturas? | Sube | no cambia: mismo medio (TRF-PROMEDIO) · baja: Q pierde altura (TRF-EXTREMO) · no cambia: las dos valen sen 120° (TR16) |
| 2 | P en 50° y Q en 10°: P está unos 0,59 más arriba. Las dos giran 70° más. ¿Cuánto más arriba queda P? | Queda más abajo que Q | igual, 0,59 (TRF-SOLO-SEPARACION) · más arriba pero menos (TRF-ORDEN) · a la misma altura (TRF-SIMETRIA) |
| 3 | P en 20° y Q en 200°. ¿Cuánto vale (sen 20° + sen 200°) ÷ (cos 20° + cos 200°)? | No existe: 0 entre 0 | tan 110° (TRF-DOMINIO) · 0 (TRF-CERO-ARRIBA) · 1 (TRF-CERO-CERO) |
| 4 | 2 sen 50° cos 10° fue sen 60° + sen 40°. ¿A qué es igual 2 cos 50° cos 10°? | cos 60° + cos 40° | cos 50° + cos 10° (PS-COPIA) · sen 60° + sen 40° (PS-CRUCE) · cos 60° − cos 40° (PS-SIGNO) |
| 5 | Las 8 canastillas, una cada 45°, la primera en 10°. ¿Cuánto suman las ocho alturas? | 0 | unos 1,39: ocho veces la primera (SUM-MULT) · unos 2,55: las de arriba (SUM-SIGNO) · depende de la primera (SUM-DEPENDE) |
| 6 | ¿Cuánto vale cos 20° · cos 40° · cos 80°? | 1/8 | cos 140° (PROD-SUMA) · 1/6 (PROD-POTENCIA) · no tiene valor exacto (PROD-EXACTO) |

Los Datos de cada Predice traen equivalencias y valores, nunca la fórmula ni los senos ya calculados que dejarían la
respuesta a una resta de distancia.

---

## 5. Tabla de letras (va también en el campo `letras`)

| Letra | Significado único en la unidad |
| --- | --- |
| α | el primer ángulo de una suma, una resta o un producto; en una lista, el primero |
| β | el segundo ángulo; en una lista, el último |
| x | el ángulo de una expresión con una sola letra (sen 5x + sen 3x) |
| P, Q | las dos canastillas (o los dos reflectores): P está en α y Q en β |
| M | el punto medio entre P y Q |
| O | el centro de la rueda |
| n | cuántos términos tiene una suma, o cuántos factores un producto |
| r | el paso constante: lo que avanza el ángulo de un término al siguiente |
| E | la expresión que se calcula o se simplifica |

La semisuma y la semidiferencia se escriben enteras, (α + β)/2 y (α − β)/2, y se dicen con su nombre: no se les pone
letra (la investigación proponía μ y ν). Como la figura tiene los puntos P, Q y M, y ninguno se llama de A a E, los
resueltos pueden nombrar una alternativa por su letra.

---

## 6. Mapa de colores (§5b, la regla de la rama)

- **carmín (h):** los ángulos: α, β, x, con sus arcos, y la semisuma y la semidiferencia cuando se dibujan;
- **naranja (o):** lo vertical: la altura de una canastilla, el seno;
- **turquesa (i):** lo horizontal: el avance, el coseno;
- **violeta (f):** lo que se pide y la respuesta;
- **tinta:** P, Q, M, O, la línea PQ, el rayo OM, n, r y los objetos.
- Verde: no se usa. Lo comprueba la prueba propia en las figuras, los textos y el generador.

---

## 7. Práctica y datos del mundo

**Práctica nueva:** `plantillas/trig-transformaciones/` (formato «predicciones», `TIPOS_POR_IDEA`, tres tipos por idea:
nivel 1, 2 y 3), con un juez propio (`juez.js`, que no usa el generador ni la unidad) para los casos, y papel con Datos.
La escena vieja `transformaciones-trig` pasa a «Más mesas del tema» con `"rehacer": true`.

| Idea | Tipos (nivel) |
| --- | --- |
| 1 | `sp-forma` (1) qué producto es · `sp-valor` (2) valor exacto con notables · `sp-factor` (3) tres términos con factor común |
| 2 | `rp-forma` (1) · `rp-valor` (2) · `rp-orden` (3) la resta con el orden invertido y su signo |
| 3 | `co-tan` (1) sumas entre sumas · `co-mixto` (2) restas y sumas · `co-dominio` (3) dónde no existe |
| 4 | `ps-forma` (1) · `ps-valor` (2) · `ps-reduce` (3) abrir y cancelar |
| 5 | `su-cuenta` (1) n y ángulo medio · `su-formula` (2) · `su-valor` (3) sumas que dan 1/2, −1/2 o 0 |
| 6 | `pr-forma` (1) · `pr-valor` (2) · `pr-senos` (3) senos de complementarios |

**Prueba del curso:** `trf-01` (valor exacto de una resta de cosenos con notables) y `trf-02` (un cociente de resta de
senos entre suma de cosenos), a la reserva (las formas ya tienen 10 pares), con su cuenta aparte en `verificar.js`. Ni
estos ni `tt-01` y `tt-02` salen en la práctica.

**«En el mundo»** (un hecho por idea; ninguno estaba en la app):

| Idea | Hecho | Fuente y estado |
| --- | --- | --- |
| 1 | Dos notas casi iguales suenan como una sola, la del promedio, con el volumen que sube y baja (así se afina) | OpenStax, *University Physics* 1, §17.6. Leído por el buscador; el sitio no abre desde la sesión |
| 2 | Solsticio quiere decir «Sol quieto»: cerca del solsticio la altura del Sol al mediodía casi no cambia | Merriam-Webster (etimología) y almanaque náutico (1′ por hora en el equinoccio, 0,1′ en el solsticio). Por el buscador |
| 3 | En una planta solar de torre (Cerro Dominador, Atacama, 10 600 espejos) cada espejo mira a la mitad entre el Sol y la torre | Acciona, ficha de la planta (10 600 heliostatos). Por el buscador; la bisectriz es la ley de la reflexión |
| 4 | Una radio AM emite, además de su frecuencia, la suma y la diferencia con el sonido: por eso las emisoras van cada 10 kHz | FCC, 47 CFR 73.14. Por el buscador |
| 5 | Las tres corrientes de una línea trifásica, desfasadas 120°, suman cero en todo instante | Fluke, «Balanced three-phase AC power». Por el buscador |
| 6 | La primera fórmula exacta de π (Viète, 1593) es un producto infinito de cosenos | MacTutor, «Viète». **Leída en la fuente** |

---

## 8. Riesgos de orden con otras unidades

- «Suma y diferencia de ángulos» y «Ángulo doble» siguen sin el contrato: sus identidades van en Datos cada vez.
- «Ecuaciones trigonométricas» ya está hecha y no usa transformaciones: aquí no se resuelven ecuaciones.
- «Triángulos oblicuángulos» (otra etapa) podrá usar la suma a producto para la ley de tangentes; aquí no se nombra.

---

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas y no cuatro.** Motivo: la resta (su signo) y los cocientes son lo que más se pregunta y lo que más se
   falla; en una sola idea con cuatro fórmulas no cabían. Descartado: dejar cuatro ideas y poner la resta en la condición.
2. **No se repiten los arcos compuestos.** La investigación abría con una idea de sen(α + β); esa regla es de otra unidad
   y aquí va en Datos. Descartado: una idea de repaso (serían siete).
3. **El punto medio M en vez del rombo.** La altura de M es el promedio de las dos alturas, y OM es el coseno de la
   semidiferencia en un triángulo rectángulo: la fórmula se lee del dibujo. Descartado: el rombo de dos flechas (suma
   de vectores, que es de física y no se ha presentado en la rama).
4. **Letras α y β, sin letra para la semisuma.** α y β ya son «dos ángulos de un mismo problema» en la rama; A y B se
   confundirían con las alternativas. Descartado: A y B (unidad vieja), μ y ν (investigación).
5. **α y β comparten el carmín.** Es la regla de la rama («los ángulos en carmín», como θ, α y β en «Ángulos en posición
   normal»); la letra y el punto los distinguen. Descartado: un color por ángulo (chocaría con naranja y turquesa).
6. **En las series, α es el primer ángulo y β el último.** Así la fórmula conserva la semisuma de los extremos, que el
   alumno ya conoce. Descartado: P y U (son puntos), δ para el paso (se usa r).
7. **Las productorias se quedan en los cosenos que se doblan y los senos de complementarios.** Es lo que se deduce con lo
   enseñado. Descartado: productos de tangentes y fórmulas sobre todas las raíces de la unidad.
8. **Errores:** TR16 (parcial, del informe de la rama); TT-01 de Weber (2005) como PROD-EXACTO (parcial); los demás TRF-*,
   PS-*, SUM-* y PROD-* son hipótesis de aula.
9. **Cinco de los seis hechos de «En el mundo» no se pudieron abrir en su fuente** (la red de la sesión solo deja pasar
   algunos sitios): se cotejaron con el buscador y se escriben con «unos». Quedan anotados para verificar al cerrar.
10. **El ícono de la unidad no se toca** (dos flechas y su suma, sin texto): sigue diciendo de qué trata y no escribe
    ninguna respuesta.

---

## Decisiones para Gerson (retoma del 10 dic)

11. **La práctica usa los mismos constructores que «Ahora tú».** `plantillas/trig-transformaciones/generador.js` se arma
    con una herramienta que copia de la unidad las 18 funciones de caso y sus ayudas (la pantalla de práctica no carga la
    teoría); se adapta al formato «predicciones» y elige 3 o 4 errores. Descartado: un segundo juego de constructores a
    mano (el doble de cuentas que verificar). Si se cambia un caso en la unidad, se vuelve a armar el generador.
12. **Fugas de forma en «Ahora tú».** Cada distractor cambia un solo rasgo de la correcta, así que con todos a la vista la
    correcta era la «central» (hasta el 100 % de los casos en cinco tipos). Ahora `opcionesTR` elige 3 o 4 errores con los
    que no lo es, y la prueba propia lo mide (≤ 40 % por nivel). Para que siempre haya con qué, entraron dos distractores
    de dos errores juntos: «cos s − cos d» y parecidos en producto a suma (nivel 1) y «sen (último/2) / 2» en los
    productos que se doblan (nivel 3).
13. **Datos del nivel 1 de la idea 6.** «Simplifica E = cos 2x · cos 4x» traía en Datos la fórmula de dos factores, que es la
    respuesta con otra letra: ahora trae solo sen 2x = 2 sen x cos x.
14. **Ítems de la prueba del curso.** `trf-01`: cos 15° − cos 75° (√2/2) y cos 195° − cos 75° (−√6/2), con el menos olvidado,
    los cosenos de la suma y la resta lineal; `trf-02`: (sen 80° − sen 20°)/(cos 80° + cos 20°) = tan 30° y
    (sen 110° − sen 30°)/(cos 110° + cos 30°) = tan 40°, con los errores TT2, TT3 y TT4 que ya tenía `tt-02`. A la reserva.
    Tres códigos nuevos en `catalogo/pruebas/trigonometria.json` (TRF-SIGNO-…, TRF-CRUCE-…, TR16-resta-de-cosenos-lineal).

15. **La alternativa E y la expresión E (auditoría, 10 dic).** E es la expresión en toda la unidad y también la quinta
    alternativa. Los resueltos dicen «La alternativa **E** …» y la respuesta no repite «E =». Descartado: cambiar la letra de
    la expresión (la usan todos los generadores y la práctica).
16. **«En el mundo» sin fuente abierta (auditoría, 10 dic).** El de Viète se cotejó en MacTutor y se corrigió («la forma
    infinita de escribir π más antigua que se conoce», no «la primera fórmula exacta»). Los otros cinco siguen sin abrirse en
    su fuente (la red no llega); son hechos de libro o van con «unos». Verificar cuando haya red.

17. **El último ángulo de una lista es u (lector en frío, 10 dic).** Antes era β, que en las ideas 1 a 4 es el segundo
    ángulo; el lector lo leyó como otra cosa. Descartado: dejar β (decisión 6) y ω (otra letra griega más).

## Estado al parar (WIP)

10 Dec 2026, 19:52 UTC (retoma). Hecho: la prueba propia en verde (16 pruebas, con el validador simulado con
`calidad: 2` en 200 semillas); práctica `plantillas/trig-transformaciones/` (generador armado por
`docs/etapa17/wip-trigonometria/` + scratch, prueba, 20 casos, papel de 8); ficha (práctica primero y la escena vieja
con `"rehacer": true`); bloque `TRF` en `nucleo/avance.js` con su prueba; `trf-01` y `trf-02` en la reserva y en
`verificar.js`. Falta: ecuaciones-ancho y capturas.

10 Dec 2026, 20:08 UTC (cierre del constructor). Fases 1 a 5 terminadas. Ecuaciones a 390 px: 7 renglones
corregidos (paréntesis, «−» y dos «=» partidos); quedan 2 partidos después de «=» antes de una fracción ancha (Mira 2 de
`cocientes` y la regla de `doblar-y-doblar`), que la regla deja a la app. Capturas de los 48 momentos y de la
práctica miradas (en el scratch de la sesión). Pruebas: unidad (16), práctica (11), avance, pruebas del curso y
`transformaciones-trig` en verde; validador con `calidad: 2` simulada en 0 (200 semillas); papel sin fallas.
