# Lector en frío: «Estado gaseoso» (quimica.gases)

1 dic 2026. Capturas a 390 px (`--entera --lector`, puerto 4544) en el scratchpad de la sesión
(`e11/quimica-cierre/lector/`); el informe del lector está en `e11/quimica-cierre/informe-lector.md`. Las cuentas le
salieron todas bien. Lo que lo trabó, en resumen: cajas que no calzan con su leyenda, un rótulo que adelanta, una gráfica
con un punto sin número, la Predice de la idea 2 que dice jeringa y dibuja un cilindro, el juego de la idea 3 sin decir
de qué lado está el gas, «En el mundo» de la idea 3 con la misma respuesta que «Ahora tú», dibujos que no se
reconocen, la cota de Graham, la falta de datos en «En el mundo» de la idea 6 y frases ambiguas.

## Correcciones de la ronda 1

Cada una con su prueba en `contenido/teoria/quimica/gases.test.js` («lector en frío, ronda 1»), y capturas nuevas en
`e11/quimica-cierre/despues/`.

| Lo que señaló | Corrección |
| --- | --- |
| Idea 1, Juega: la leyenda nombra el O₂ y la caja no tiene ninguno; la regla trae 2 O₂ que no estaban | `aire(k)` pone al menos un O₂ desde 2 partículas: el juego (4 partículas) ya muestra 3 N₂ y 1 O₂, y la regla, 10 y 2 |
| Idea 1, Mira paso 1: la caja de 265 K vacía ya dice «más lentas» | En «Mira» el rótulo es «después»; las partículas y su rapidez las dicen los pasos 2 y 3 |
| Idea 2, Predice: dice jeringa y dibuja el cilindro | «Un cilindro tapado, con un émbolo que corre libre como el de una jeringa» |
| Idea 2, Regla: el segundo punto de la gráfica sin número | Desde el paso 2 el punto de 280 K dice «56 mL» y el de 60 mL se lee en su guía y en el eje (con los dos rótulos, se pisaban) |
| ρ = PM/RT, Amagat y t₁/t₂ aparecen sin presentarse | Ya están en «Mira» antes de la regla (paso 4 de la idea 3, paso 5 de la idea 4, paso 4 de la idea 5); el lector solo veía el paso 1. Sin cambio |
| Idea 3: «En el mundo» y «Ahora tú» con 49,2 L | El hielo seco pasa a 154 g: 3,5 mol, 86,1 L (rehecho: 3,5 · 0,082 · 300; distractores 78,4, 7,7 y 24,6 L). La prueba exige que ningún «En el mundo» repita una respuesta de «Ahora tú» de su idea, y encontró otro: Graham (2,65 contra el N₂) pasa a helio contra el aire, 29 g/mol: unas 2,69 veces |
| Idea 3, Juega: no se ve de qué lado del émbolo está el gas | La consigna dice «Debajo del émbolo hay 1 mol de gas» |
| Idea 4, Lee: el rectángulo de la manguera | El rótulo del dibujo dice «Tanque de buceo y su boquilla» (dibujo de prueba; Gerson decide si lo reemplaza) |
| Idea 6, Lee: el globo sobre la botella | «Botella con vinagre; arriba, un globo» |
| Idea 4, Regla: círculos rosados huecos sin nombre | Cada cuenta dice su gas («N₂ 0,6», «O₂ 0,2», «He 0,2») y la unidad va en el título de la caja («presiones en atm»): con el gas y la unidad, tres cuentas no cabían en 390 px |
| Idea 5, Regla: «80 cm» parece medido desde el O₂ | Cota desde el extremo del H₂, debajo de la del largo: «80 cm desde el H₂» (opción `cotaMarca` de la pieza `quim-gases`) |
| Idea 6, «En el mundo» sin Datos | La pregunta trae «1 mol de gas ocupa 22,4 L» («En el mundo» no tiene recuadro de datos) |
| «¿Cuántas veces aumenta?» y «aumenta unas 1,33 veces» | «¿Por cuánto se multiplica su temperatura absoluta?»; respuesta «Por unas 1,33: la final es unas 1,33 veces la inicial» (también en la práctica y su papel) |
| Bruna: «afuera también empuja» en un ejercicio de temperatura | «Kelvin si comparas temperaturas; si es presión, afuera también empuja.» («Ahora tú» de la idea 1 mezcla los dos tipos) |
| Tarjeta 14 (anillo blanco): «su parte de 1,465 + 1» | «Por cada 1 cm que avanza el HCl, el NH₃ avanza 1,465 cm: juntos, 2,465 cm. De esos 2,465, el NH₃ recorre 1,465.» |
| Tarjeta 15: el dato de la energía cinética media regala la respuesta | Solo va la ley de Graham; las opciones son de rapidez (misma, al revés, 4, 8 y 16 veces) y la explicación dice qué hace cada una |
| Tarjetas 09 y 16 con el mismo título | «El hidrógeno a 27 °C»; también «R en mmHg» (repetía «Presión en mmHg») |
