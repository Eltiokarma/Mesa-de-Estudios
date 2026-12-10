# Propuesta de ideas: «Poliedros»

`geometria.poliedros` · Etapa 17 (10 dic 2026) · criterio delegado (`docs/metodo/unidad/etapa-delegada.md`). Archivo:
`contenido/teoria/geometria/poliedros.js`. Investigación previa (ChatGPT, por verificar):
`docs/investigacion/etapas-17-20/geometria.poliedros.md`. No hay CONFLICTO CRÍTICO.

## Lo que pregunta la admisión

- UNI: el sílabo del CEPRE-UNI trae elementos, convexidad, teorema de Euler, suma de los ángulos de las caras,
  poliedros regulares y conjugados (semanas 14 y 15 del catálogo). En el examen 2018-II hay una pregunta de conteo
  antes y después de añadirle una parte a un poliedro (informe previo, F01).
- San Marcos: el boletín del CEPRE (semana 13) pide Euler y las medidas del tetraedro, el cubo y el octaedro. En
  `docs/datos/admision-unmsm.csv` no hay una pregunta clasificada en esta unidad: las de sólidos caen en prisma y pirámide.
- UNSA: «diedros, poliedros y Euler» en su temario. De UNA Puno y UNSAAC no hay muestra.

## 0. Qué tiene hoy la unidad y qué se queda o sale

Versión 0.2.0, sin `calidad`: tres ideas (`elementos`, `euler`, `regulares`) sin Lee, misión, leyenda, ejemplos, «En el
mundo» ni «Así se resuelve»; su Predice de la idea 1 (aristas del prisma hexagonal) se podía ver en el juego. Práctica:
solo la escena vieja compartida `solidos`.

- **Se queda:** los tres ids, la notación C, V, A del examen peruano, el casco convexo que calcula las caras, el juego
  de los polígonos alrededor de un vértice y las cuatro mesas del laboratorio (familias, vértice, cinco regulares y el
  desarrollo que se pliega en 3D).
- **Cambia:** las tres Predice, los colores (el verde de las caras iba junto al naranja de los vértices) y los juegos de
  las ideas 1 y 2, que ahora no muestran lo que se predice.
- **Entra:** la idea 4, `medidas` (diagonal del cubo y altura del tetraedro regular), que pide San Marcos.
- **Sale del alcance:** áreas y volúmenes (son de «Prisma y pirámide»), desarrollos como idea propia (queda la mesa del
  laboratorio; el diedro y el desarrollo los presenta «Geometría del espacio») y la fórmula general de diagonales.

## 1. Las ideas, en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `elementos` | Caras, aristas y vértices | Un poliedro se cuenta entero: todas sus caras, aristas y vértices, también los de atrás, y cada uno una sola vez. |
| 2 | `euler` | El teorema de Euler | En un poliedro convexo, caras más vértices da aristas más 2; los lados de todas las caras suman el doble de las aristas. |
| 3 | `regulares` | Los cinco poliedros regulares | Regular pide caras regulares iguales y lo mismo en cada vértice; como los ángulos de un vértice suman menos de 360°, hay cinco. |
| 4 | `medidas` | Diagonales y alturas | Un segmento que cruza un sólido se mide en un triángulo rectángulo: la diagonal del cubo es a√3 y la altura del tetraedro regular, a√6/3. |

Ninguna usa algo de una idea posterior: la 2 cuenta con la 1; la 3 usa Euler y el doble conteo de la 2; la 4 usa los
nombres de la 3 y el teorema de Pitágoras (de `relaciones-metricas`, en la cadena de `requiere`).

## 2. Objeto de la primera pantalla (dibujos de prueba, con `geo-figura`)

1. Una caja de cartón cerrada, como las de encomienda, vista desde una esquina.
2. Un jabón de lavar con forma de cubo, al que después se le corta una esquina.
3. Piezas de cartulina (triángulos, cuadrados, pentágonos) juntas alrededor de una esquina, como en una manualidad.
4. Una caja cúbica con una varilla apoyada en diagonal sobre el fondo.

## 3. Misión de «Juega» (meta que el motor comprueba)

1. «Arma el sólido que tiene 6 caras y 6 vértices.» (pirámide de base pentagonal; el juego llega a bases de 5 lados).
2. «Encuentra un sólido en el que caras más vértices sumen 20.» (varias salidas: prisma hexagonal, pirámide de 9 lados,
   bipirámide hexagonal).
3. «Deja un hueco de exactamente 36° alrededor del vértice.» (tres pentágonos).
4. «Halla la arista más corta con la que la diagonal de la cara pasa de 10 cm.» (8 cm).

## 4. La predicción de cada idea (con sus errores)

1. Una caja de bombones con forma de prisma hexagonal, cerrada y opaca: «¿cuántas aristas tiene en total?». Correcta:
   18. Errores: las que se ven en el dibujo (GE13), solo las de las dos bases (GE-POLI1), los lados de todas las caras
   sin dividir entre 2 (GE-POLI3). El juego no pasa de bases de 5 lados.
2. A un cubo de jabón se le corta una esquina de un tajo que pasa cerca del vértice: «¿cómo queda el sólido?».
   Correcta: 7 caras, 10 vértices y 15 aristas. Errores: quita el vértice y no pone los nuevos (7, 7, 12); pone los
   nuevos sin quitar el cortado (7, 11, 15); solo quita (6, 7, 9). Todos GE-POLI5.
3. Dos tetraedros regulares iguales pegados por una cara: «¿es un poliedro regular?». Correcta: no, porque en unos
   vértices se juntan 3 caras y en otros 4. Errores: sí por las caras iguales (GE-POLI6), sí por convexo (GE-POLI6),
   no porque «pegar nunca da un regular» (GE-POLI6).
4. Una caja cúbica de 10 cm de arista: «¿cabe una varilla recta de 17 cm?». Correcta: sí, de un vértice al opuesto.
   Errores: lo más largo es la diagonal de una cara (GE-POLI9), nada más largo que la arista (GE-POLI9), la diagonal
   del fondo mide 20 cm (suma de lados, GE11).

## 5. Tabla de letras y símbolos (campo `letras`)

| Letra | Significado |
| --- | --- |
| C | el número de caras |
| V | el número de vértices |
| A | el número de aristas |
| n | el número de lados de la base (prisma o pirámide) o de cada cara (poliedro regular) |
| m | el número de caras que se juntan en cada vértice de un poliedro regular |
| a | la arista de un poliedro regular (su longitud) |
| d | la diagonal de una cara del cubo |
| D | la diagonal del cubo, de un vértice al opuesto |
| h | la altura del tetraedro regular |

Avisos: C, V y A son la notación del examen peruano (C + V = A + 2). Como A y C nombran magnitudes, **ninguna figura
lleva puntos con letras y ningún resuelto nombra una alternativa por su letra**: van por su valor. La «a» de la arista
es la de los libros; en «Polígonos regulares» la a es la apotema, que aquí no aparece.

## 6. Mapa de colores (§5b y las reglas del curso)

| Color | Magnitud |
| --- | --- |
| naranja `c-o` | las caras (C) y, en la idea 4, la arista a (nunca en un mismo problema con C) |
| turquesa `c-i` | los vértices (V); en la idea 3, m; en la idea 4, la diagonal de una cara (d) |
| violeta `c-f` | las aristas (A), lo que más se pide en las ideas 1 a 3; en la idea 4, la diagonal D y la altura h |
| carmín `c-h` | los ángulos (idea 3) |

Sin verde: iba junto al naranja. En las figuras, lo pedido va con «?» o no va.

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

Existe solo la escena `solidos` (compartida con «Prisma y pirámide» y «Sólidos de revolución»), que queda en «Más
mesas del tema». Falta la práctica por idea: se crea `plantillas/geo-poliedros/` (formato predicciones) con tres tipos
por idea, casos verificados aparte y papel con datos.

### 7b. Datos del mundo (uno por idea, verificados el 10 dic 2026)

1. El diamante en bruto suele tener forma de dos pirámides unidas por la base (GIA, Gem Encyclopedia, «Diamond»).
2. El balón Telstar de México 1970 tenía 32 parches: 12 pentágonos negros y 20 hexágonos blancos (FIFA; Smithsonian).
3. La cápside del adenovirus es un icosaedro con una pieza distinta en cada vértice: 12 pentones y 240 hexones
   (Baron, «Medical Microbiology», 4.ª ed., cap. 67, NCBI Bookshelf).
4. El primer envase de Tetra Pak (1952) era un tetraedro, y de ahí viene el nombre de la empresa (Tetra Pak, «Our
   trademark and brand» y su historia).

La red de esta sesión no dejó abrir las páginas: se comprobaron con el buscador, que cita las frases de cada fuente.
Quien cierre la unidad debería abrir las cuatro.

## 8. Riesgos de orden con otras unidades (`requiere`)

- Pide `geometria.geometria-del-espacio` y `geometria.poligonos-regulares` (sin cambio). El ángulo interior de un
  polígono regular y el radio de un triángulo equilátero vienen de «Polígonos regulares»; Pitágoras, de más atrás.
- «Prisma y pirámide» (etapa posterior) pide esta unidad: aquí se cuentan los elementos de prismas y pirámides, pero
  no se dan áreas ni volúmenes ni sus clases (recto, oblicuo, regular).
- «Cara», «arista» y «sólido» ya están en el glosario del curso («Simetría»): no se repiten.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Cuatro ideas, no las seis del informe previo.** Motivo: las ideas 4 (desarrollos) y 6 (área, volumen y escala)
   del informe son de otras unidades o de la mesa 3D. Descartado: seis ideas, que repetían «Prisma y pirámide».
2. **Entra `medidas`.** Motivo: San Marcos pide las medidas del cubo, el tetraedro y el octaedro. Descartado: dejar
   la unidad en tres ideas de puro conteo.
3. **Notación C, V, A; lados por cara n y caras por vértice m.** Descartado: n_c, n_v, n_a, p y q del informe previo,
   que no son las del examen peruano.
4. **Las alternativas se nombran por su valor, nunca por su letra,** porque A y C son magnitudes de la unidad.
5. **Las áreas del tetraedro y del octaedro quedan fuera** (irán con «Prisma y pirámide»). Descartado: darlas como
   suma de caras en la idea 4.
6. **Colores:** caras naranja, vértices turquesa, aristas violeta; sin verde.
7. **Predice de la idea 3:** la bipirámide de dos tetraedros (del informe previo), en vez de «tres hexágonos por
   vértice», que el juego ya dejaba ver.

### Decisiones chicas al escribir (fases 2 a 5)

8. **La práctica `geo-poliedros` tiene tres tipos por idea** (contar, inverso, pegados · falta, lados, vertices ·
   nombre, hueco, nm · diag, tetra, inversa) y su papel lo arma `herramientas/papel-generador.js` (8 problemas, dos por
   idea). Para que la correcta no quedara siempre en un extremo se sumaron dos distractores reales: en «hueco», repartir
   lo que falta entre los ángulos (GE-POLI7); en la altura del tetraedro, la distancia de una esquina de la base a su
   centro, a√3/3 (GE-POLI10). En «lados» el error de dividir dos veces entre 2 solo sale si da entero.
9. **La escena vieja `solidos` va a «Más mesas del tema»** (`"rehacer": ["geometria.poliedros"]`) y cada problema de su
   papel dice su unidad (p9 es de esta; los demás, de «Prisma y pirámide» o de «Sólidos de revolución»).
10. **Ítems de la prueba, a la reserva** (las formas ya tienen 10 pares): `pol-01` corta todas las esquinas de una
    pirámide (cuántas aristas quedan; errores: una o tres aristas nuevas por esquina, contar lados de caras) y `pol-02`
    mide la distancia entre vértices opuestos de un octaedro regular con √2 ≈ 1,41 (errores: suma de dos aristas, a√3, la
    arista). `pol-02` es la misma tarea que el ejemplo 10 de la idea 4 con otros números; si Gerson prefiere que la
    prueba no repita un ejemplo, se cambia por la distancia del vértice al centro del cubo.
11. **Un color por magnitud en las figuras de las ideas 3 y 4:** los vértices de 4 caras de la bipirámide iban en carmín
    (el color de los ángulos) y el radio a√3/3 del tetraedro en turquesa (el de d); los dos pasaron a tinta.
12. **El envase de «En el mundo» (idea 4) se dibuja girado** para que se vean dos caras: con el giro de las demás figuras
    del tetraedro (elegido para que la arista de adelante no tape la altura) parecía un triángulo plano. Las figuras con
    la altura quedan como estaban.
13. **Concordancia:** «un palito de anticucho recta» de «Ahora tú» (idea 4) pasó a «recto».

### Decisiones del cierre (auditor, 10 dic; Gerson revisa después)

14. **`pol-02` cambia de tarea:** la distancia de un vértice de un cubo al centro de una cara que no lo contiene (a√6/2),
    porque la del octaedro repetía el ejemplo 10 de la idea 4 y la del vértice al centro del cubo es el ejemplo 13 y un
    tipo de «Ahora tú». Descartado: dejar la del octaedro.
15. **«En el mundo» sin lo que no se pudo comprobar** (las cuatro fuentes dieron 403 también al auditor): fuera las
    «capas planas» del diamante (es el grafito), los talladores que cuentan caras, «noviembre» y el peso de las botellas
    de Tetra Pak, «cosidos a mano» y el número NBK de Baron. Quedan los cuatro hechos conocidos, atribuidos a su fuente.
    Si Gerson puede abrir las páginas, que lo confirme.
16. **Dibujos de prueba nuevos:** el balón (icosaedro truncado con los pentágonos oscuros), el cubo con puntas (euler,
    ejemplo 14) y los centros de dos caras vecinas (medidas, ejemplo 14). El cubo con puntas es el más flojo: se
    reconoce con el texto; si Gerson quiere, se reemplaza por un vector.
17. **Vista de las medidas:** la diagonal del cubo va de P3 a P4 (arista a a la izquierda) y el tetraedro con la base
    girada 80°, para que se vea como sólido. D y h siguen los dos en violeta (§6): son de sólidos distintos.

## Estado al parar (WIP, 10 dic 2026, segunda sesión, cerca de las 23:00 UTC)

Fases 1 a 5 terminadas. Nada está en commit. La unidad **no** lleva `calidad: 2`; simulada, el validador da 0 (200
semillas, en `poliedros.test.js`).

- **Hecho en esta sesión:** la práctica `plantillas/geo-poliedros/` (generador revisado, `casos.json` calculado aparte con
  Python, `papel.json`, `generador.test.js` con casco convexo propio) y sumada a la ficha; `contenido/teoria/geometria/
  poliedros.test.js` (16 pruebas: validador, misiones, juego, lecturas, Predice, «Ahora tú» y «Así se resuelve» rehechos
  en 400 semillas, ejemplos, cuentas, texto crudo, figuras, colores, ficha, letras); `ecuaciones-ancho` sin hallazgos (44
  pantallas); `"rehacer"` y `"unidades"` en `plantillas/solidos/`; bloque `POL` en `nucleo/avance.js` y su prueba;
  `pol-01` y `pol-02` en `catalogo/pruebas/geometria.json` (reserva) y `verificar.js`; los códigos GE-POLI1 a GE-POLI10
  en `docs/investigacion/geometria-ideas-erroneas.md`; figuras revisadas en captura (decisiones 11 y 12).
- **Falta (para el cierre):** abrir las cuatro fuentes de «En el mundo» (la red de esta sesión tampoco dejó: GIA,
  Smithsonian, NCBI y Tetra Pak dieron 403 en el proxy).
- **Capturas:** `/tmp/claude-0/s/810348975748/scratchpad/geometria/cap/`.

## Estado al parar (WIP, 10 dic 2026, primera sesión)


La sesión se cortó por créditos en plena fase 3-5. Nada está en commit.

- **Fase alcanzada:** fases 1 a 3 y la parte de teoría de la 4. `contenido/teoria/geometria/poliedros.js` carga y, con
  `calidad: 2` simulada (200 semillas, con el tema nuevo del catálogo), el validador no daba problemas en la última
  corrida completa. La unidad **no** lleva la marca.
- **Completo en la teoría:** las cuatro ideas (`elementos`, `euler`, `regulares`, `medidas`) con Lee, Juega con misión
  y leyenda, Predice, Mira, La regla, «En el mundo», «Así se resuelve», «Ahora tú» y 15 ejemplos cada una; glosario,
  `letras`, laboratorio (4 mesas) y el tema nuevo «Medidas del cubo y del tetraedro» en `catalogo/cursos/geometria.json`.
- **Sin revisar:** el último cambio (el tetraedro de la idea 4 girado para que la arista no tape la altura, y los
  rótulos «4 caras», «D» y «≈ 17,3 cm» movidos) se instaló pero no se miró en captura. Las capturas anteriores están
  en `/tmp/claude-0/s/270121874815/scratchpad/geometria/` (`ent/`, `h1.png` a `h4.png`, `f1.png`, `f2.png`).
- **Falta (todo):** `contenido/teoria/geometria/poliedros.test.js` (cuentas rehechas aparte: casco convexo, tabla de
  sólidos mixtos, longitudes con coordenadas, una sola correcta en 400 semillas, valor exacto de cada distractor);
  `node herramientas/ecuaciones-ancho.js geometria.poliedros`; la práctica `plantillas/geo-poliedros/` (generador con
  `TIPOS_POR_IDEA`, casos, papel, plantilla) y sumarla a la ficha; `"rehacer"` y `"unidades"` del papel de `solidos`;
  el bloque `POL` de `nucleo/avance.js` (`prediccionPOL`, `estudiadaPOL`; cambian y antes: `elementos`, `euler`,
  `regulares`) con su prueba; los ítems `pol-01` y `pol-02` en `catalogo/pruebas/geometria.json` y `verificar.js`; los
  códigos GE-POLI1 a GE-POLI10 en `docs/investigacion/geometria-ideas-erroneas.md` y en `errores` de las pruebas;
  `contenido/teoria/teoria.test.js`; abrir las cuatro fuentes de «En el mundo» (solo se comprobaron con el buscador);
  el mensaje de la fase 2 a la sesión no se envió.
- **Cómo retomar:** la unidad se armó por partes en `/tmp/claude-0/s/270121874815/scratchpad/geometria/partes/`
  (`p1.js` a `p4.js`, `p9.js`; `instala.sh` arma, valida e instala). Si el scratch ya no existe, se sigue editando el
  archivo instalado, que es idéntico. Herramientas de revisión en el mismo scratch: `figs.js` (grilla de figuras) y
  `hoja.py` (capturas lado a lado).
