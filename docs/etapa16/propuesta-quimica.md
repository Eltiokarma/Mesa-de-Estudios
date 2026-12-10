# Propuesta de ideas: «Ácidos y bases» (quimica.acidos-y-bases), Etapa 16

Documento corto: la etapa se detuvo por créditos el 10 dic 2026 antes de escribir la propuesta completa. El diseño está
en la cabecera de `contenido/teoria/quimica/acidos-y-bases.js` y de `plantillas/acidos-bases-practica/motor.js`.

## Ideas (seis, en orden)
1. `acido-da-proton` «Quién da el protón» · limón y jabón · misión: que el HF le pase su H⁺ al agua · Predice: en NH₃ + H₂O, quién es el ácido.
2. `fuerte-no-es-concentrado` «Fuerte no es concentrado» · dos frascos iguales · misión: lupa con 40 ácidos y 2 H⁺ · Predice: HCl 0,001 contra CH₃COOH 0,1 mol/L.
3. `ph-al-diluir` «La escala de pH» · medidor de pH · misión: tanto H⁺ como OH⁻ · Predice: HCl de pH 2 diluido 100 veces.
4. `constante-de-acidez` «La constante de acidez» (nueva) · frasco de HClO₂ · misión: cociente igual a 0,01 · Predice: parte ionizada al doble de volumen.
5. `neutralizacion` «Neutralizar es contar moles» · frascos de HCl y NaOH · misión: que no sobre H⁺ ni OH⁻ · Predice: volúmenes iguales, concentraciones distintas.
6. `titulacion` «La titulación» (nueva) · bureta · misión: volumen sin sobrante · Predice: pH de la equivalencia de un ácido débil.

## Letras y colores
C, [H⁺], [OH⁻] naranja; V turquesa; n violeta (como en Soluciones); pH y pOH carmín; K_a, K_b, K_w, α y θ en tinta.
Partículas con la paleta de elementos. H⁺ es la forma corta de H₃O⁺.

## Decisiones tomadas (Gerson revisa después)
- Seis ideas: se parte la antigua `neutralizacion` en neutralización (moles y pH) y `titulacion` (curva, equivalencia, indicador); se suma `constante-de-acidez`.
- K_a se presenta en la idea 2 como número que compara fuerzas y se calcula recién en la idea 4.
- El juego de la idea 4 usa ácido cloroso con K_a = 0,01 (de libro: 1,1 × 10⁻²) para que el equilibrio caiga en 4 de 20 moléculas.
- Los distractores de la práctica no llevan tope de escala de 20 veces: aquí el error típico cambia potencias de 10.
- «En el mundo»: bicarbonato de la sangre, vinagre y estómago, pH del mar (26 % calculado; NOAA dice «cerca de 30 %»), lluvia de pH 5,6, encalado, aceite de oliva. Fuentes escritas de memoria: **faltan verificar en la fuente primaria** (sobre todo FAO y FDA).
- pH en carmín y no en violeta, para conservar n violeta de Soluciones.

## Estado al parar (10 dic)
- **Fase alcanzada:** teoría completa escrita e instalada (6 ideas, cada una con Lee, Juega con misión, Predice, Mira, regla, «En el mundo», «Así se resuelve», «Ahora tú» y 15 ejemplos), glosario (23 términos), una mesa de laboratorio, pieza `quim-acidos` con prueba, práctica nueva `acidos-bases-practica` (21 tipos por idea, motor, generador, prueba, 42 casos calculados aparte en Python, papel de 8 problemas), ficha del catálogo y escena vieja con `"rehacer": true`.
- **Pruebas:** `Teoria.problemas` con `calidad: 2` simulada y 200 semillas: 0 problemas. `plantillas/acidos-bases-practica/*.test.js` y `nucleo/kit/piezas/quim-acidos.test.js`: en verde. `npm run catalogo`: sin error. `contenido/teoria/teoria.test.js` entero quedó corriendo y no se vio su final.
- **Falta:** (1) bloque `prediccionAB`/`estudiadaAB` en `nucleo/avance.js` con su prueba (cambian `acido-da-proton`, `ph-al-diluir`, `neutralizacion`; antes: las cuatro ideas viejas); (2) ítems `ab-01` y `ab-02` en `catalogo/pruebas/quimica.json` y `verificar.js`, y revisar los ítems viejos de la unidad; (3) prueba propia `acidos-y-bases.test.js`; (4) capturas (no se tomó ninguna; no se abrió servidor) y `ecuaciones-ancho`; (5) cuentas de los 90 ejemplos rehechas aparte (se escribieron a mano; solo las revisó `igualdad-falsa`); (6) regla del papel: `quimica-conceptos` p9 falla `papel-datos` al simular la marca; (7) verificar fuentes de «En el mundo» y la unicidad de los hechos (`grep` en `contenido/`); (8) lector en frío y auditor; (9) el ícono de la unidad contra `icono-respuesta`; pruebas viejas que apunten a ideas o textos antiguos de la unidad.
- **Cómo retomar:** `node /tmp/.../quimica/verif/val.js` ya no existe fuera de la sesión: usar `Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 })`; seguir por el punto (1).
