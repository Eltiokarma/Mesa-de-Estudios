# Lector en frío: «Áreas de regiones triangulares y cuadrangulares» (geometria.areas-poligonales)

3 dic 2026, cierre de la Etapa 12. Un lector en frío (alumno de 5.º de Juliaca, sin conocer la app) vio las 8 pantallas de
cada idea y las 15 tarjetas de ejemplos de `lector/` (n.º 3, 8 y 14 de cada idea), en capturas a 390 px sacadas por el
auditor (`…/scratchpad/e12/geometria-cierre/lector/`). Su informe entero está en
`…/scratchpad/e12/geometria-cierre/informe-lector.md`. Comprobó las cuentas: todas dan.

## Lo que lo trabó (resumen)

- Tarjeta 06 (idea 2, n.º 14): el dibujo contradecía el enunciado (AD a dos tercios, E fuera de AC).
- Tarjeta 14 (idea 5, n.º 8): «Desde C, el triángulo AKC…».
- Trapecio: «20 m» era el frente en turquesa en Lee y la altura en carmín en Juega; b y d₁ en el mismo naranja, B y d₂ en
  el mismo turquesa.
- Tarjetas 02, 03, 07 y 09: la medida de la base bajo el tramo HC o HB.
- Sin presentar: la «a» de a · hₐ = b · h_b; la mediana del juego sin rótulo; la fórmula del rombo sin rombo; la frase del
  trapecio en la regla de la idea 5; DM y MT en Mira de la idea 5.
- «Así se resuelve» del triángulo con «?» en una altura dada; el «10» del papiro junto al lado inclinado; Neri hablando de
  diagonales que no hay; «· h» y «con lados opuestos» partidos.
- Rótulos encimados (H con B, «b = 25 m», «h = 16 m», la manija sobre «m = 15 m», tarjetas 10 y 12, «90 cm» con
  «60 cm»); el canal, la pileta y el tangram no se reconocen; hueco en Mira del paralelogramo.

## Correcciones de la ronda 1

Todas con su prueba en `contenido/teoria/geometria/areas-poligonales.test.js` (bloque «Cierre»); el detalle está en
`rutinas/auditoria/geometria.areas-poligonales.md`, «Correcciones (3 dic)».

| Lo que señaló | Qué se hizo |
|---|---|
| Tarjeta 06 | D y E en el tercio de AB y de AC (prueba que lo mide). |
| Tarjeta 14 | «Desde A». |
| Trapecio, 20 m | Lee con los números y colores del juego al abrir: frente 16 m (turquesa), fondo 12 m (naranja), 20 m de profundidad (carmín). Fuera la frase de las letras en las esquinas. |
| Colores de las diagonales | d₁ y d₂ en tinta, en las fórmulas y en los dibujos (rombos, cuadrilátero de diagonales perpendiculares, varilla corta de la cometa). |
| Base bajo un tramo | Cota que abarca el lado entero siempre que otro punto (el pie H) cae encima; prueba en todas las figuras. |
| La «a» de la regla | El dibujo de la regla tiene el lado a y su altura hₐ con su escuadra; la igualdad dice a · hₐ = b · h. |
| La mediana | La punteada del juego lleva su medida. |
| Rombo sin dibujo | La regla de la idea 3 dibuja un rombo con d₁ y d₂ junto al paralelogramo. |
| Trapecio de la idea 5 | Tercera igualdad S(AOB) = S(DOC), con su condición (el trapecio de Lee). |
| DM y MT | Trazadas en los pasos 1 y 2 de Mira. |
| «?» en la altura dada | La altura lleva su medida. |
| El 10 del papiro | Triángulo isósceles con la altura en una cota aparte; texto y fuentes nuevos (Peet, 1923; Hollings, 2025). |
| Neri y las diagonales | «Busca la medida que cae a escuadra.» |
| Texto cortado | El trapecio en una sola fracción, con la fórmula delante; el dato de P termina en su fórmula. `ecuaciones-ancho.js`: 0. |
| Rótulos encimados | Búsqueda de lugar nueva y `escenaCabe` exigido en todas las figuras (67 no cabían); H sin letra en el paralelogramo con 30°; la manija no se acerca a un rótulo. |
| Canal, pileta, tangram | Olas en el canal y chorro en la pileta (dibujos de prueba). El tangram salió: «En el mundo» de la idea 2 es ahora la herencia repartida con cercas rectas. |
| Hueco en Mira del paralelogramo | Queda: es el lugar del rombo del paso 4 (decidido por la sesión, Gerson revisa después). |
