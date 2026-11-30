# Encargo para ChatGPT: verificar los datos de «En el mundo» (30 nov 2026)

## Qué es esto

Mesa de Estudios es una app para postulantes y alumnos de 5.º de secundaria del Perú (Juliaca y el altiplano cuentan).
Cada idea de la teoría trae un momento «En el mundo»: un hecho real que la regla de esa idea explica, con sus datos y
su fuente. Los escribió y revisó Claude, pero desde su sesión no podía abrir muchas páginas (Wikipedia, gob.pe,
El Peruano, PubMed, sitios universitarios): varios datos salieron de resúmenes de un buscador. Te toca abrir las
fuentes originales y decir, dato por dato, si el texto dice la verdad.

## Cómo entregar

- **No toques el contenido de la app** (`contenido/`, `nucleo/`, `app/`). Solo escribes informes; Claude aplica los
  cambios después, con las pruebas del repo.
- Sube tus informes al repo `Eltiokarma/mesa-de-estudios`, en una rama nueva `investigacion/verificacion-mundo`,
  dentro de la carpeta `docs/investigacion/verificacion-mundo/`. Un archivo por bloque de abajo
  (`01-leyes-peru.md`, `02-datos-numericos.md`, etc.).
- En cada dato, usa este formato:

```
### <curso>.<unidad>, idea <n>: <título del hecho>
- Lo que dice el texto: «…» (cópialo de la constante MUNDO de ese archivo)
- Veredicto: CONFIRMADO | CORREGIR | NO SE ENCONTRÓ
- Lo correcto, si cambia: …
- Fuente original: título, autor u organismo, fecha, enlace, y la cita textual corta (una o dos oraciones) que lo prueba.
- Nota: (opcional) matiz, fuente que contradice, o mejor fuente peruana.
```

- Para encontrar el texto, abre el archivo `contenido/teoria/<curso>/<unidad>.js` y busca `hecho:`. Encima de cada
  constante `MUNDO` hay un comentario con las fuentes que usó Claude y lo que quedó sin verificar.
- Prefiere la fuente primaria: la ley en El Peruano o el SPIJ, el artículo científico, la página del organismo.
  Si solo hay prensa, dilo.
- Si un dato es falso y no tiene arreglo, propón un hecho de reemplazo que cumpla los criterios del final.

## Bloque 1: leyes y normas del Perú (prioridad alta)

Ábrelas en El Peruano, el SPIJ (spij.minjus.gob.pe) o gob.pe y cita el artículo vigente.

1. `razonamiento-matematico.arreglos-numericos`, idea 1 (la herencia sin testamento): Código Civil, arts. 818, 831 y
   833. ¿Los hijos heredan en partes iguales? ¿El anticipo de herencia se suma a la masa y se descuenta al que lo recibió?
2. `razonamiento-matematico.razonamiento-deductivo`, idea 5 (parentesco): Código Civil, art. 236 (cómo se cuentan los
   grados y hasta qué grado produce efectos civiles) y Ley 26771 modificada por la Ley 31299 (nepotismo: hasta qué grado,
   y si dice «nombrar» o «contratar»). ¿El hijo del primo hermano está a 5 grados?
3. `razonamiento-matematico.verdades-y-mentiras`, idea 2: Constitución, art. 111, y Ley 26859, art. 18. ¿Se pide «más
   de la mitad de los votos válidos»? ¿La mitad justa obliga a segunda vuelta?
4. `razonamiento-verbal.cohesion-y-coherencia`, idea 1: Ley 31988 (Congreso de dos cámaras), fecha y números. ¿Cuántos
   senadores y diputados juraron en julio de 2026?
5. `razonamiento-verbal.cohesion-y-coherencia`, idea 3: la «Guía para la redacción de proposiciones legislativas» de la
   Cámara de Diputados (agosto de 2026). Confirma la cita «emplee siempre el mismo término para expresar el mismo
   concepto», o la frase que de verdad diga.
6. `razonamiento-verbal.definiciones`:
   - idea 3: DCI en la receta (comunicado Digemid 007-2024, Ley 29459 art. 7, Ley 32033);
   - idea 4: octógonos (Ley 30021, DS 012-2018-SA; límites de la segunda fase para bebidas: 5 g de azúcar, 100 mg de
     sodio, 3 g de grasas saturadas en 100 ml);
   - idea 5: Ley 30490, art. 2 (adulto mayor desde los 60), y los requisitos de Pensión 65.
7. `aritmetica.divisibilidad`, idea 6: Ley 29571 (Código del Consumidor), art. 44, sobre el redondeo de precios.
8. `aritmetica.cuatro-operaciones`, idea 6: Resolución 019-96-CD de OSIPTEL. ¿Qué dice sobre cobrar las llamadas
   celulares por minuto entero o por segundo?
9. `aritmetica.mcd-y-mcm`, idea 2 (turno minero 14 × 7): confirma la jornada atípica 14 × 7 en minería y busca la
   Res. 123-2022-Sunafil/TFL (mina de Pasco que pasó al 20 × 10). Si no existe, dilo.
10. `razonamiento-matematico.ordenamiento-de-informacion`, idea 5 (rotondas): ¿alguna norma peruana (Reglamento Nacional
    de Tránsito, DS 016-2009-MTC, u otra) dice el sentido de giro en una rotonda?
11. `razonamiento-matematico.ordenamiento-de-informacion`, idea 6: denominación actual de las pistas del aeropuerto
    Jorge Chávez (16L-34R y 16R-34L según CORPAC, AIP 2025).
12. `geometria.segmentos-y-angulos`, idea 6: Manual de Carreteras DG-2018 del MTC, definición de «curva de vuelta».

## Bloque 2: datos numéricos y científicos

13. `aritmetica.cuatro-operaciones`, idea 2: cuántos jóvenes cumplieron 18 años después del cierre del padrón para las
    elecciones generales de 2026 (Reniec). El texto dice «unos 298 000».
14. `aritmetica.cuatro-operaciones`, idea 5: Bolsa de Vancouver, índice de 1000 (enero de 1982) que cayó a 524,811
    cuando valía 1098,892 (noviembre de 1983). Fecha y autor del artículo del Wall Street Journal.
15. `aritmetica.numeros-primos-y-divisores`, idea 5: en el tejido satén, ¿con 6 hilos no hay satén parejo? Fuente
    técnica de tejido (Grünbaum y Shephard, 1980, u otra).
16. `aritmetica.numeros-racionales`, idea 1: la marinera limeña en 6/8 alternando con 3/4. Fuente musicológica.
17. `aritmetica.numeros-racionales`, idea 4: ¿alguna norma peruana fija el galón en 3,785411784 L?
18. `algebra.exponentes-y-productos-notables`, idea 3: gasto de energía de la alpaca, 82,6 kcal al día por kg^(3/4)
    (Roque-Huanca y otros, Rev. Inv. Vet. Perú 31(4), 2020).
19. `algebra.productos-notables`, idea 4: Takahashi, 2 576 980 370 000 cifras de π en 2009 con Gauss y Legendre.
20. `algebra.productos-notables`, idea 3: que el Airbus A330 compara tres sensores del ángulo de ataque con su valor del
    medio (informe ATSB AO-2008-070).
21. `geometria.congruencia`, idea 3: los dos oídos y la confusión adelante y atrás (Wallach, 1940).
22. `geometria.circunferencia`, idea 5: factor de corrección 0,82 para un arco de contacto de 120° en fajas en V
    (*Machinery's Handbook* u otra tabla técnica).
23. `geometria.poligonos-y-cuadrilateros`, idea 6: separación de las cuerdas de una guitarra, unos 43 mm en la cejuela y
    unos 58 mm en el puente.
24. `geometria.triangulos`, idea 6: la escuadra óptica de espejos lleva los espejos a 45°.
25. `trigonometria.longitud-de-arco-y-sector`, idea 1: ancho del rayo láser al llegar a la Luna (más de 2 km) y «1 de cada
    25 millones de fotones» llega al espejo del Apolo 11 (NASA Goddard, 2020).
26. `trigonometria.reduccion-al-primer-cuadrante`, idea 3: a menos de cuántos grados del ecuador casi no se forman
    ciclones (5° o 7°).
27. `trigonometria.angulos-en-posicion-normal`, idea 3: fechas del paso cenital del Sol en Lima (24 oct 2021) y Puno
    (5 nov 2023), según el IGP. ¿Hay fecha para Juliaca?
28. `razonamiento-matematico.verdades-y-mentiras`:
    - idea 1: reCAPTCHA, año de inicio y los 440 millones de palabras;
    - idea 3: año de la *Flora francesa* de Lamarck (1778 o 1779);
    - idea 4: descuento por respuesta errada en el examen de San Marcos 2026-I (1,125 puntos).
29. `razonamiento-verbal.sentido-contextual`:
    - idea 2: cifras de Loftus y Palmer (1974): 34,0 y 40,8 mph; 16 y 7 de 50 vidrios rotos;
    - idea 5: el 15 % de Swanborn y de Glopper (1999).
30. `razonamiento-verbal.definiciones`:
    - idea 1: ¿el Codex (CXS 247-2005) permite agregar azúcar a algún jugo? ¿Cuánto jugo mínimo pide al néctar?
    - idea 2: Canto y otros, JAMA 2012: 42 % de mujeres y 30,7 % de hombres llegaron con infarto sin dolor de pecho.
31. `razonamiento-verbal.tema-e-idea-principal`, idea 4: Sumner y otros, BMJ 2014: el 86 % que repite la exageración.

## Bloque 3: lo que más ayudaría, además de verificar

32. **Fuentes peruanas para hechos que hoy son extranjeros.** Para cada uno, busca si hay un caso del Perú (mejor del
    sur andino) que la misma regla explique igual de bien, con fuente. Si no hay, dilo:
    - Bolsa de Vancouver (cuatro-operaciones, idea 5);
    - radar de tramo de España (física, movimiento rectilíneo, idea 3);
    - etiqueta de la evolución en Georgia (sentido-contextual, idea 1);
    - Weld y los datos de hospital de Massachusetts (razonamiento-deductivo, idea 2).
33. **Hechos de reemplazo para los más débiles.** Para cada uno, propón dos candidatos con fuente que cumplan los
    criterios del final:
    - `geometria.puntos-notables`, idea 6 (recta de Euler: O, G y H alineados, GH = 2·OG): un uso real, si existe.
    - `geometria.proporcionalidad-y-semejanza`, idea 6 (teoremas de Ceva y Menelao): hoy no tiene «En el mundo» porque
      no se halló un uso real fuera de la estática.
    - `geometria.puntos-notables`, idea 1 (la vela): su párrafo 2 dice que una vela más alta inclina más el velero, que
      es física; ¿hay otro uso del baricentro de un triángulo fuera de la física?
34. **Errores reales de alumnos.** Para las preguntas de «En el mundo», las opciones incorrectas deben salir de errores
    que de verdad cometen los alumnos. Si encuentras estudios de errores frecuentes en 5.º de secundaria o en
    postulantes peruanos (por ejemplo, de la ECE o PISA del Minedu, o tesis peruanas) sobre proporcionalidad,
    trigonometría, ecuaciones o lectura, haz una lista con la fuente y el error tal como lo describen.

## Criterios de un buen hecho (para los reemplazos)

- Es real y verificable, con fuente primaria.
- Es una consecuencia en la naturaleza, la tecnología o la vida diaria que la regla de esa idea explica, no un problema
  de libro con un contexto pegado.
- No es un accidente con muertos, una guerra, alcohol, drogas ni religión.
- No pertenece a otro curso (un hecho de álgebra no debe ser física).
- Si se puede, es cercano a un alumno peruano.
