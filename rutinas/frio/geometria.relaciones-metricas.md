# Lector en frío: «Relaciones métricas» (geometria.relaciones-metricas)

1 dic 2026, cierre de la Etapa 10. Un lector en frío (alumno de 5.º, sin conocer la app) vio las 8 pantallas de cada idea
y las 18 tarjetas de ejemplos de `lector/` (n.º 3, 8 y 14 de cada idea), en capturas a 390 px sacadas por el auditor
(`…/scratchpad/e10/geometria-cierre/lector/`). Su informe entero está en
`…/scratchpad/e10/geometria-cierre/informe-lector.md`. Comprobó todas las cuentas: todas dan.

## Lo que lo trabó (resumen)

- Herón, «Así se resuelve»: «la altura no se puede medir» en un 9-12-15, que es rectángulo.
- Stewart: «2 · BM² + AC² ÷ 2» se lee de dos maneras; en la regla, «− AD · DC» bajaba solo al otro renglón.
- «Viette» por «Viète»; «1 300» junto a «2500» y «3900».
- Tarjetas: la 7 multiplica por AC sin decirlo; la 3 sin dibujo y sin explicar «la paralela»; la 15 sin dibujo y con
  Datos que casi regalan la idea; los niveles no suben en 9 frente a 7, 17 frente a 16 y 12 frente a 11; en la 18,
  Ptolomeo lo resolvía más directo que Viète; 6, 11 y 13 a 18 sin dibujo; la 6 con un dato que sobra.
- Potencia: en Predice, la «A» tapa «4 m» y la tangente casi paralela a la secante; en el mundo, m y cm sin aviso; en
  «Ahora tú», «tramo cercano por tramo lejano» en cuerdas que se cortan.
- Dibujos que no se reconocen: la viga como rombo, el foco de la lámpara, B como toma de agua, la laguna gris, las sillas
  como corchetes; en el mundo de Ptolomeo, A, T y B encimados; en Mira de Euclides el triángulo gira frente a la lámpara.

## Correcciones de la ronda 1

| Lo que señaló | Qué se hizo |
|---|---|
| Herón 9-12-15 | «Así se resuelve» ya no usa triángulos rectángulos (prueba en 400 semillas). |
| Mediana ambigua | La mitad de AC² va como fracción en la regla, Mira, Datos y los ejemplos; en «Ahora tú» el número ya iba calculado («+ 128»). |
| «− AD · DC» suelto | Stewart se escribe BD² + AD · DC = (BA² · DC + BC² · AD) ÷ AC, en una pieza. Además, `junto()` no ponía espacios duros (cambiaba un espacio por otro igual); ahora sí, y las 23 cadenas que se partían tras «=» quedan enteras. |
| Viète y números | «Viète» en la unidad y la práctica; espacio de miles en todo número de 4 cifras o más (`f()` en las cuentas generadas). |
| Tarjeta 7 | Primer paso nuevo: «Para no trabajar con la fracción, se multiplica toda la regla por AC», con la regla multiplicada escrita. |
| Tarjeta 3 | Dibujo del trapecio con sus diagonales en ángulo recto, la paralela CE a BD y la altura CH; el resuelto explica por qué ACE es rectángulo y por qué su altura es la del trapecio. |
| Tarjeta 15 | Dibujo de las dos circunferencias, la tangente común ST y la recta AB hasta P; los Datos ya no dicen que PA y PB son de las dos circunferencias (eso lo cuenta el resuelto). |
| Niveles 9 y 17 | 9: se pide AD sabiendo BD (Stewart da AD · DC = 40, y con AD + DC = 14 salen 4 y 10). 17: otros números (base menor 9, lados 10, diagonales 17 → 21). |
| Nivel de Herón | El nivel 3 ya no es solo el área con raíz: pide la altura sobre el lado de 7 (8√6 ÷ 7 ≈ 2,8 cm). |
| Tarjeta 18 | Ya no da AC: Ptolomeo da AC · BD, Viète da AC ÷ BD, y al multiplicarlas sale AC = 65 cm. |
| Tarjetas 11, 13 y 14 | Con dibujo (el terreno de dos triángulos y las dos secantes). |
| Tarjeta 6 | Sin el dato que no se usaba. |
| Potencia, Predice | La secante del dibujo baja y la tangente sube; «4 m» y «A» ya no se pisan. |
| Potencia, mundo | «una flecha de 5 cm, que es 0,05 m». |
| Potencia, «Ahora tú» | Voz: «Mide cada tramo desde P, hasta cada punto donde la recta corta la circunferencia». |
| Viga | De pie y sombreada, con el diámetro AC en diagonal. |
| Sillas, laguna, foco | Sillas con asiento y respaldo, más afuera de la mesa; laguna con ondas; foco con su luz (bloque `metrica` de `geo-objeto`). |
| Ptolomeo, mundo | A más lejos de T, y la letra T a un lado. |
| «Para la clase» | «La clase de un triángulo sale de comparar…». |

**Quedó para Gerson** (dibujos de prueba): B como toma de agua en Stewart, la laguna de «Lee» (sigue chica), los pueblos
como puntos, la orientación de Mira de Euclides frente a la lámpara, y los dibujos de la tijera (Euclides 14) y de los
tres ejemplos de Ptolomeo (3, 8 y 14).
