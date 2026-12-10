# Propuesta de ideas: «Simetría en el plano y en el espacio»

`geometria.simetria` · Etapa 15 del plan de calidad · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`) · 10 dic 2026

Gerson delegó el criterio: esta propuesta es el guion con el que se escribió la unidad, y la sección 9 trae las
decisiones que tomé, cada una con su motivo y la alternativa descartada. **No hay ningún CONFLICTO CRÍTICO.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (etapa-delegada,
lecciones-e10-e11, reglas-validador, 1-ideas, 2-ejemplos, 3-practica), `docs/teoria.md` (4e a 4k y §5), la propuesta de
la Etapa 14 del curso (formato), «Polígonos regulares» como unidad modelo (una idea en código), la teoría anterior de
esta unidad entera (v0.2.0: tres ideas sin Lee, sin misión, sin ejemplos ni datos; cuatro mesas de laboratorio), su
ficha en `catalogo/cursos/geometria.json`, su escena `plantillas/simetria`, la investigación de ChatGPT
(`docs/investigacion/etapa15/geometria.simetria.md`, por secciones; todo recalculado), BG10, BG11 y los GE-SIM de
`docs/investigacion/geometria-ideas-erroneas.md`, y el glosario del curso (`app/datos/glosario/geometria.json`).

## Lo que pregunta la admisión

- **UNI (CEPRE-UNI 2026-2):** simetría en el plano (semana 9) y en el espacio (semana 15): simétrico de un punto respecto
  de un punto, una recta y un plano. En la UNI 2019-1 salió un recorrido mínimo que se resuelve con una reflexión
  (lo cita la investigación; no se copia el problema).
- **San Marcos:** en `docs/datos/admision-unmsm.csv` la simetría de figuras está clasificada en razonamiento matemático
  (`transformaciones-de-figuras`), no en geometría. Esta unidad no repite ese tipo (completar figuras por inspección):
  enseña la construcción y las coordenadas.

## 0. Qué tiene hoy la unidad y qué se queda o sale

- **Se queda:** los tres ids (`simetria-axial`, `simetria-central`, `simetria-plano`), la pieza `geo-figura`, las cuatro
  mesas del laboratorio sin cambios (`planos-3d`, `espejo-que-gira`, `dos-espejos`, `reflejo-plano`), la historia (Klein,
  1872) y los 18 términos del glosario que el curso toma de aquí (ahora con 3 ejemplos cada uno).
- **Cambia:** las tres Predice (eje oblicuo con el pie como distractor; el romboide; el cubo con Datos), los juegos (ahora
  con misión, leyenda y lectura que enuncia una relación), y todo lo que faltaba: Lee, «En el mundo», «Así se resuelve»,
  15 ejemplos por idea, Datos en todo ejercicio y la tabla de letras.
- **Entra:** una idea nueva, `dos-reflejos` (antes era la Predice de la idea 2 y una mesa), y la práctica por idea
  (`plantillas/geo-simetria`). La escena vieja `plantillas/simetria` queda marcada `"rehacer"`.

## 1. Las ideas, en orden

| # | id | Título | Tema del catálogo | Aprendizaje |
| --- | --- | --- | --- | --- |
| 1 | `simetria-axial` | Reflejo en una recta | Simetría respecto de una recta | El simétrico queda en la perpendicular al eje, a la misma distancia y del otro lado: el eje es la mediatriz de PP′. |
| 2 | `simetria-central` | Simetría central: media vuelta | Simetría respecto de un punto | El centro es el punto medio de PP′; es media vuelta, no voltea la figura, y tener centro no es tener eje. |
| 3 | `dos-reflejos` | Dos reflejos seguidos | Composición de dos reflexiones | Dos reflejos en ejes paralelos trasladan el doble de su separación; en ejes que se cortan, giran el doble de su ángulo. |
| 4 | `simetria-plano` | Reflejo en un plano | Simetría respecto de un plano | El simétrico queda en la perpendicular al plano, a igual distancia y del otro lado; un sólido tiene plano de simetría si su reflejo coincide con él. |

Ninguna idea usa algo de una posterior. Da por sabido (`requiere`: `geometria.congruencia`): mediatriz, punto medio,
perpendicular, paralelogramo, diagonal, Pitágoras (va en Datos cuando se usa). Las coordenadas (x; y) y (x; y; z) se
presentan en Lee, porque Geometría analítica y Geometría del espacio vienen después en el curso.

## 2. Objeto de la primera pantalla (dibujos de prueba, con `geo-figura`)

1. Una hoja cuadriculada con una marca de sello y un doblez.
2. Un banderín de cartulina sujeto con un chinche a un tablero cuadriculado.
3. Dos espejos de pie sobre una mesa, vistos desde arriba, y el banderín entre el tablero.
4. Un espejo acostado sobre la mesa y una canica colgada de un hilo encima.

## 3. Misión de «Juega» (meta que el motor comprueba)

1. «Mueve el doblez hasta que P′ caiga dentro del aro.» (doblez en x = 1)
2. «Mueve el chinche O hasta que P′ caiga dentro del aro.» (O en (1; 1))
3. «Separa los espejos hasta que el banderín final quede 5 a la derecha del original.» (separación 2,5)
4. «Sube o baja la canica hasta que P y P′ queden a 5 de distancia.» (altura 2,5)

Ninguna se cumple al abrir; la lectura dice la relación (distancias iguales a cada lado, O al medio, avance doble).

## 4. La predicción de cada idea (con sus errores)

1. Doblez inclinado por (0; 0) y (4; 4), P(5; 1): ¿dónde cae P′? **(1; 5)** · (−3; 1), cruza en horizontal (OBL,
   documentado: Götz y Gasteiger 2022) · (5; 9), cruza en vertical (OBL) · (3; 3), se queda en el doblez (PRO, hipótesis).
2. Romboide de cartulina: ¿calza en su hueco con media vuelta alrededor del cruce de las diagonales, al doblarlo por una
   diagonal, con las dos o con ninguna? **Solo con la media vuelta** · las dos (ROM, documentado: Moravcová 2021) · solo
   el doblez (BG10) · ninguna (FIJ, hipótesis).
3. Dos espejos en ángulo recto: ¿qué movimiento único resulta? **Media vuelta alrededor del cruce** · ninguno, se anulan
   (CAN) · un cuarto de vuelta (ANG) · un deslizamiento como en el juego (TRA). Las tres, hipótesis.
4. ¿Cuántos planos de simetría tiene un cubo? **9** · 3 (solo los paralelos a las caras) · 6 (solo los diagonales) · 12
   (uno por arista). GE-SIM5, hipótesis.

## 5. Tabla de letras y símbolos (campo `letras`)

P, A, B, C, D: puntos · P′ («P prima»): imagen de P · P″ («P doble prima»): imagen de la imagen · O: centro de simetría o
cruce de los ejes · M: punto del eje en la mitad de PP′ · r, s: rectas que hacen de eje (primero r, después s) · x, y, z:
coordenadas (z, la altura) · h: abscisa de la referencia (la recta x = h o el centro O(h; k)) · k: su ordenada (la recta
y = k) · c: altura de un plano horizontal (z = c) · d: separación entre dos ejes paralelos · θ: ángulo entre dos ejes
que se cortan · n: número de lados. Choque avisado: π no se usa para planos (se dice «el plano»).

## 6. Mapa de colores (§5b y las reglas del curso)

Naranja (c-o): el punto o la figura original (primer dato). Turquesa (c-i): la referencia: el eje, el centro o el plano
(segundo dato). Violeta (c-f): la imagen (lo que se pide); en las figuras de Predice y de los ejemplos lo pedido no se
dibuja o va con «?» en tinta. Carmín (c-h): ángulos (θ y la marca de ángulo recto). Sin verde. En la idea 3 el segundo
eje (s) y la imagen intermedia (P′) van en tinta: no hay un sexto color seguro.

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

- Existe `plantillas/simetria` (escena, sin práctica por idea): queda en «Más mesas del tema» con `"rehacer"`.
- Nueva `plantillas/geo-simetria` (formato «predicciones», respuesta numérica), tres tipos por idea, niveles 1 a 3:
  axial (abscisa de P′ con eje x = h · distancia PP′ · recorrido mínimo tocando un eje), central (ordenada de P′ ·
  distancia PP′ con Pitágoras · suma de coordenadas del cuarto vértice de un paralelogramo), dos reflejos (traslación
  2d · giro 2θ · abscisa final tras dos ejes verticales), plano (cota de P′ con plano z = c · planos de simetría de
  un sólido · cable mínimo que toca el piso). Casos verificados aparte y papel con Datos.
- Prueba del curso: `sim-01` (recorrido mínimo con reflexión) y `sim-02` (planos de simetría de un prisma), a la reserva.

### 7b. Datos del mundo (uno por idea)

1. La palabra AMBULANCIA se pinta al revés en el frente para leerse derecha en el retrovisor (norma técnica del MINSA;
   se cita con cautela, por verificar en la fuente primaria).
2. Las figuras de los naipes son de dos cabezas: giradas media vuelta se ven igual (International Playing-Card Society).
3. El periscopio usa dos espejos paralelos y por eso no voltea lo que se ve.
4. La mano izquierda es el reflejo de la derecha: un guante derecho no le queda a la izquierda (Gardner, 1990).

## 8. Riesgos de orden con otras unidades (`requiere`)

- La unidad pide solo Congruencia. Usa (x; y; z) antes de Geometría del espacio: lo presenta su Lee de la idea 4.
- Razonamiento matemático («Transformaciones de figuras») trata la simetría por inspección; aquí no se repite.

## 9. Decisiones tomadas (Gerson revisa después)

Decidido por la sesión; Gerson revisa después.

1. **Cuatro ideas, no las seis de la investigación.** Elegí reflexión en una recta, simetría central, dos reflejos y
   reflexión en un plano, que cubren los tres temas del catálogo y el sílabo de la UNI. Descarté las ideas 5 (punto y
   recta en el espacio) y 6 (cuerpos con marcas) de ChatGPT: la simetría central en el espacio queda como un ejemplo de
   nivel 3 con su fórmula en Datos, y el recorrido mínimo entra como caso de examen de las ideas 1 y 4.
2. **Se suma `dos-reflejos` y se agrega un tema al catálogo** («Composición de dos reflexiones»). Antes era la Predice
   de la idea 2 y una mesa. El avance migra con `prediccionSIM` / `estudiadaSIM`: las tres Predice viejas sin huella se
   vuelven a preguntar y quien terminó las tres conserva «Ya la estudié».
3. **Objetos con `geo-figura`, sin pieza nueva.** La hoja, el banderín, los espejos y la canica se dibujan con regiones y
   trazos de `geo-figura` (dibujos de prueba, esquemáticos). Descarté un bloque nuevo en `geo-objeto` (archivo
   compartido de 215 KB, con otros siete agentes en el árbol).
4. **Colores:** original naranja, referencia turquesa, imagen violeta; la unidad vieja usaba verde para el eje junto al
   naranja de la imagen, par que el molde prohíbe (§5b).
5. **Coordenadas en el espacio solo con planos coordenados y planos horizontales z = c.** Descarté la fórmula del plano
   oblicuo (ax + by + cz + d = 0) que propone la investigación como ampliación UNI: no cabe sin vectores.
6. **Ejemplos de nivel 3 sin alternativas A–E.** Las figuras llevan puntos con letras y el resuelto no puede nombrar
   alternativas por letra; van como problema abierto de examen. «Ahora tú» sí lleva cuatro opciones con su error.
7. **«En el mundo» de la idea 1 (AMBULANCIA al revés):** el hecho es conocido, pero la cita exacta de la norma del MINSA
   no se pudo leer en su texto oficial (cierre, 10 dic: la NTS 051-MINSA/OGDN-V.01, R. M. 953-2006/MINSA, solo aparece
   en resúmenes y diapositivas que sí dicen «Ambulancia» escrita en reversa en el frente). La fuente ya no cita la norma:
   dice que es el rotulado habitual que se ve en el Perú y en otros países. Si Gerson consigue el PDF oficial, se puede
   volver a citar.

### Decisiones chicas al escribir (fases 2 a 5)

Se anotan al final del trabajo, en el mensaje de entrega.

### Decisiones del cierre (10 dic, tercer tramo; decidido por la sesión, Gerson revisa después)

1. **Ítems `sim-01` y `sim-02` rehechos en otros contextos.** `sim-01` (recorrido mínimo que toca una recta) deja el
   canal del generador por una niña que lleva agua de la orilla de una laguna a la huerta (A) y un vigilante que va de
   la caseta a la reja del parque y a la pileta (B), con números que el generador no da. Sus errores: el segmento AB que
   no toca la recta, bajar recto y seguirla, y sumar avances (ninguno copia un número del enunciado). `sim-02` cuenta
   los planos de un prisma pentagonal (A, pisapapeles) y de uno triangular (B, carpa); los dos de base impar, para que
   las formas sean paralelas. El prisma triangular también sale en la práctica: es el único otro de base impar que trae
   `nucleo/solidos3d.js` (descarté agregar uno al núcleo compartido).
2. **«En el mundo» de la idea 2:** el gesto de girar la carta que delata una figura se dice con cautela («se cuenta
   que»): las fuentes lo dan como la razón que se suele contar, no como un hecho medido.
3. **Rótulos que se acomodan solos.** En las figuras generadas y en los ejemplos, cada rótulo prueba lugares alrededor
   de su punto (y los extremos del eje turquesa) y se queda con el primero que no pisa un trazo, otro rótulo ni el borde.
   La prueba de la unidad lo mide.
4. **Juegos:** en la idea 3 la separación empieza en 1 (antes 0,5, con P y P″ encimadas). En la idea 4 la canica empieza a altura 2 (antes 1, con P, H, P′ y las dos manijas amontonados), y los
   tramos PH y HP′ llevan marcas de igual en vez de su número.

5. **«Ahora tú» sin las fórmulas en Datos** (lector en frío: con la fórmula del eje o del plano en el recuadro, la
   respuesta salía copiando). Quedan la definición del simétrico y las herramientas (punto medio, distancia); las
   fórmulas siguen en La regla y en «Así se resuelve». Descarté dejar todas las fórmulas juntas: el alumno solo elige
   la línea.
6. **El banderín lleva palo y el chinche, cabeza** (ideas 2 y 3), sin pieza nueva y siempre como dibujo de prueba.
