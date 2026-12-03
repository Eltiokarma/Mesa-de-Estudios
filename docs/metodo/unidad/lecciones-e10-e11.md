# Lecciones de las etapas 10 y 11 (1–3 dic 2026)

Fallas que el lector en frío y el auditor encontraron una y otra vez en las 15 unidades de las etapas 10 y 11. El
constructor las cuida desde la fase 1, y el auditor las revisa en todas las ideas. Complementan las lecciones de
`etapa-delegada.md` y las reglas de `reglas-validador.md`.

## Texto y ecuaciones

1. **Cada ecuación en su propia línea.** Nunca dentro del párrafo de Lee, la regla, Mira o «En el mundo». Una cadena de
   tres «=» o más va en el campo `ecuacion`. Varias igualdades: una por renglón. En la prosa, la cuenta se dice en
   palabras. Compruébalo con `node herramientas/ecuaciones-ancho.js` (390 px): nada se corta después de «=», «+», «−»
   ni deja una letra o unidad sola en otro renglón.
2. **Ningún «_» ni «^» crudo** en lo que ve el alumno, ni «1π», «1·», «1 canicas», «−1x». Una prueba propia lo exige.
3. **Ninguna palabra ni fórmula antes de presentarla.** Lo que aparece en la regla se vio antes en Juega o en Mira (o en
   Lee). Un término nuevo va al glosario.
4. **Ninguna palabra de doble sentido sin explicar** («pares» de un techo, «muelle», «se llevan» en una suma,
   «partida» contable y del juego).
5. **El «Vale si» empieza por lo que tiene que cumplirse.** La app antepone «Vale si»; solo condiciones, no notas.
6. **Números creíbles para el Perú** (precios, rapideces, presiones a 3 825 m en Juliaca ≈ 0,62 atm). Concordancia
   correcta en lo generado.

## Dibujo

7. **El dibujo y la ecuación de la regla son del mismo caso, con los mismos números.** Una prueba compara sus números.
8. **Ningún dibujo afirma algo falso ni adelanta la Predice.** Una balanza no se dibuja nivelada si no lo está; un punto
   que no entra va hueco; partículas repartidas, no amontonadas en la opción incorrecta; lo que el texto dice del mismo
   tamaño se dibuja del mismo tamaño; lo pedido no se mide en el dibujo.
9. **Los objetos se reconocen sin leer el texto.** Si no salen, quedan marcados como dibujo de prueba (`data-prueba`).
10. **Nada se sale de la tarjeta ni se encima.** Rótulos con aire entre sí y lejos de trazos; figuras recortadas a su
    vista. Una prueba lo mide.
11. **Un color por variable**, el mismo en enunciado, dibujo, ecuación, misión y número sustituido, y el mismo en todo el
    curso (compara con las unidades del curso que ya tienen `calidad: 2`). Verde nunca junto a naranja ni carmín.
    Lo que no tiene color seguro va en tinta, y se anota.

## Preguntas

12. **Los Datos traen hechos, no el paso ni el método.** «Si 4k > 36, entonces k > 9» es un regalo.
13. **La respuesta no se adivina sin leer.** Letra correcta repartida; las incorrectas no se nombran con letras de
    variables; en verbal, ninguna regla que no lee (la más corta, la más larga, la que repite el título, la última) pasa
    del azar más unos 10 puntos: mídelo con un script.
14. **Una sola respuesta defendible.** En verbal, rehaz la clave leyendo cada texto contra el título.
15. **Cada distractor sale de un error con su valor exacto,** y la explicación da ese valor. Ninguno a menos del 2 % de
    la correcta. Respaldo honesto: documentado, parcial o hipótesis.
16. **La Predice no pide lo que los datos no permiten calcular.**
17. **Los niveles suben de verdad** (3 → 8 → 14 de cada idea).
18. **La voz de la mascota dice lo que de verdad pasa en esa pantalla.**

## «En el mundo»

19. Un hecho real por idea, verificado en su fuente primaria; si solo hay resúmenes, se dice con cautela. Sin jerga
    (nada de «x87», «OpenGL», «-fdce»): que lo entienda un alumno de 5.º. Fuera accidentes con muertos, guerras,
    alcohol, drogas, religión, crímenes y política partidaria. Primero lo peruano y cercano si es igual de bueno. Sin
    repetir hechos de otras unidades.

## Integración

20. Las misiones que piden un valor exacto no se cumplen solas con un control animado; si el curso tiene prueba de
    animación, se registran como excusa.
21. En los archivos compartidos (`nucleo/avance.js`, `catalogo/pruebas/verificar.js`) cada unidad edita solo su bloque.
