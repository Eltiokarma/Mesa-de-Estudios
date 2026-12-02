# Lector en frío: «Polígonos regulares» (geometria.poligonos-regulares)

2 dic 2026, cierre de la Etapa 11. Un lector en frío (alumno de 5.º, sin conocer la app) vio las 8 pantallas de cada idea
y las 15 tarjetas de ejemplos de `lector/` (n.º 3, 8 y 14 de cada idea), en capturas a 390 px sacadas por el auditor
(`…/scratchpad/e11/geometria-cierre/lector/`). Su informe entero está en
`…/scratchpad/e11/geometria-cierre/informe-lector.md`. Comprobó las cuentas: todas dan.

## Lo que lo trabó (resumen)

- Mira de la idea 1 y «En el mundo» de la idea 5: el decágono de cerca tapaba el título y se salía de la tarjeta; la
  varilla sin su R; el arco de 36° con un solo radio.
- Predice: en la idea 3, nada de los Datos lleva a la apotema del triángulo; en la idea 5, con el lado y 108° no se puede
  sacar la diagonal, y el «?» estaba en el medio del pentágono.
- Mira: en la idea 5 el 108° estaba en E y el texto habla de B; en la idea 3, «6 dm» parecía el lado; en la idea 4 la «M»
  sobre AB y la recta OP sin dibujar.
- Letras apiñadas en el reloj (regla y Juega de la idea 4, tarjeta 11) y en las tarjetas 12, 14 y 15.
- Tarjetas: la 5 con «293,859 m²» y sin la apotema en el dibujo; la 6 con «48 cm² es el perímetro»; la 9 con dos «:»
  seguidos; la 10 sin dibujo; la 11 sin decir qué son A, P y B; la 7 y la 13 con la fórmula pedida sola en los Datos.
- Regla de la idea 3 con R y a sin color; en Juega de la idea 2, la ℓ de la leyenda no estaba en el dibujo.
- El lápiz y la pileta no se reconocen sin el texto.

## Correcciones de la ronda 1

| Lo que señaló | Qué se hizo |
|---|---|
| Figuras que se salen | `recortaVista()`: lo que cae fuera de la vista no se dibuja (el svg de la app no recorta). Prueba que mide cada coordenada del svg contra su lienzo, en todas las figuras de la unidad (antes, 24 se salían). El decágono inscrito de la idea 5 va entero, a 300 de alto. |
| R y el arco de 36° | La varilla de Mira lleva R; el decágono del mundo y de «Así se resuelve» de la idea 5 dibujan el segundo radio (`radio2`). |
| Predice de la idea 3 | Datos: «En un triángulo equilátero, el centro es su baricentro, donde se cruzan sus medianas» y «el baricentro parte cada mediana en dos tramos: el que llega al vértice mide el doble que el otro». Queda por hacer el paso: ver que el radio es el tramo largo. |
| Predice de la idea 5 | Datos: «La diagonal de un cuadrado de 4,5 cm de lado mide unos 6,36 cm» y «En un triángulo, cada lado mide menos que la suma de los otros dos». Con 108° más abierto que 90°, la diagonal queda entre 6,36 y 9: una sola opción cae ahí (prueba). El «?» va sobre la diagonal BE. |
| 108° en E | En B, más chico, y la figura a 300 de alto para que el rótulo no pise AC. |
| «6 dm» | «R = 6 dm». |
| M y OP | La recta OP fina y punteada desde el primer paso; la M abajo a la derecha de AB, lejos de los trazos. |
| Reloj apiñado | Las letras del borde hacia afuera (A, P, B), M hacia adentro, fijas; el reloj más grande (vista más justa, 300 de alto). |
| Tarjeta 12 | La cuerda pasa de 14 a 48 cm (radio 25): OM = 7, flecha 18, AP = 30; las letras ya no se juntan. |
| Tarjeta 14 | La P del cruce de diagonales va abajo a la derecha, fuera de PB. |
| Tarjeta 15 | Triángulo áureo a 320 de alto y el arco de 36° más chico, pegado a A. |
| Tarjeta 5 | «≈ 293,86 m²» (y «≈ 282,74 cm²» en la 7 de la idea 2); el dibujo lleva la apotema a. |
| Tarjeta 6 | «48 cm² copia el perímetro, 48 cm, como si fuera un área». |
| Tarjeta 9 | Las tres fuentes dicen «una pregunta parecida de San Marcos, admisión …»: la app ya antepone «Fuente del dato:». |
| Tarjeta 10 | Dibujo nuevo: el hexágono y el dodecágono inscritos, con R y «?» en un lado del dodecágono. La raíz de 17,15 se queda a mano, como en el resto de la unidad (las opciones permiten estimar). |
| Tarjeta 11 | El enunciado dice «A en las 12, P en la 1 y B en las 2». |
| Tarjetas 7 y 13 | Los cinco ejemplos de nivel 1 de la idea 3 traen los tres notables (se elige); el 3 de la idea 5 trae la sección áurea, la parte mayor y que el lado del decágono es la parte mayor del radio, no la fórmula del decágono. |
| «Ahora tú» de la idea 3 | Se queda con los seis valores: practica elegir, y el contrato pide dar las fórmulas entre las que se elige. Decidido por la sesión, Gerson revisa después. |
| Regla de la idea 3 | R en naranja y a en turquesa, como en la idea 2. |
| ℓ en Juega de la idea 2 | La pileta del juego rotula el lado ℓ. |
| Lápiz y pileta | Ya son dibujos de prueba (`data-prueba`); quedan para Gerson. |
