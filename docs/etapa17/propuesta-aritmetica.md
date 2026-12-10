# Propuesta de ideas: «Lógica proposicional» (`aritmetica.logica-proposicional`)

Etapa 17 · criterio delegado (`docs/metodo/unidad/etapa-delegada.md`) · 10 dic 2026 · **documento incompleto: la sesión se
detuvo por falta de créditos. Lo que sigue es el guion decidido y el estado al parar.** No hay conflicto crítico.

## Ideas (seis; hilo: una frase se revisa contra el caso, una caja de la agencia de encomiendas con etiqueta, sello y cinta)

1. `proposicion` «Qué es una proposición» (nueva) · la caja y su nota · misión: dejar una nota que afirme algo que no se cumple · Predice: la caja dentro de una funda (¿la nota sigue siendo V o F?).
2. `conectivos` «Los conectivos “y” y “o”» · dos ventanillas con cartel · misión: la caja que no pasa por el «o» · Predice: la caja con las dos cosas frente al «o».
3. `condicional` «El condicional» · cartel «si tiene etiqueta, entonces tiene sello» · misión: que solo B incumpla · Predice: caja sin etiqueta y con sello.
4. `tautologia` «Tablas de verdad» · las cuatro cajas posibles · misión: un cartel que no deja pasar ninguna · Predice: cuántas cajas con tres cosas (8).
5. `de-morgan` «Equivalencias y leyes lógicas» · la nota «no es cierto que…» y dos propuestas · Predice: caja con etiqueta y sin sello.
6. `cuantificadores` «Todos y alguno» (sin escribir) · estante de cajas · misión: hacer falsa «alguna caja tiene etiqueta» · Predice: la negación de «todas las cajas tienen etiqueta».

Notación: p, q, r, s; V, F; ~ ∧ ∨ Δ → ↔ ≡ ∀ ∃. Colores: p y etiqueta naranja, q y sello turquesa, lo pedido violeta, lo demás tinta (sin verde ni carmín).
Práctica: `plantillas/logica-practica/` (motor compartido con la teoría), tres tipos por idea: reconocer, negacion, contar · terna, deducir, simbolizar · cumple, traducir, falso · filas, clasificar, cuales · negar, equivalente, simplificar · contraejemplo, negar-cuant, valores.
«En el mundo» (comprobado en la web el 10 dic): 1 Collatz hasta 2⁷¹ (Barina, J. Supercomputing 2025) · 2 Shannon 1938, interruptores (de memoria, sin releer la fuente) · 3 las cuatro cartas de Wason (1966/1968; «menos de 1 de cada 10», según resúmenes) · 4 braille, 6 puntos y 64 combinaciones (Duxbury; KDLA) · 5 flash NAND, Masuoka 1987 (Kioxia; IEEE Spectrum) · 6 previsto: números de Fermat y Euler 1732 (641 × 6 700 417), sin verificar.

## Decisiones tomadas (Gerson revisa después)

1. Seis ideas: entra `proposicion`; se conservan los cinco ids de antes con otra Predice. Descartada la idea de inferencias de la investigación (no está en los temas del catálogo); cuantificadores se queda (sí está).
2. Disyunción exclusiva con «Δ» (uso de academia y San Marcos), no «⊻».
3. Objeto: caja de encomienda (pieza nueva `arit-encomienda`, dibujo de prueba). «Registro» de la investigación pasó a «sello», que se ve en la caja.
4. Sin laboratorio propio; la escena vieja `logica` iría a «Más mesas del tema» con `"rehacer"` (no se tocó: la comparte Álgebra).
5. Los errores que la investigación da por documentados van como `parcial` (investigación por verificar).
6. Collatz, braille y NAND reemplazan a Goldbach, IPv4 y los cisnes negros, que ya están en otras unidades.

## Estado al parar (WIP)

- **Fase alcanzada:** fase 3 a medias. La unidad publicada (`contenido/teoria/aritmetica/logica-proposicional.js`) **no se tocó**: sigue la versión vieja y carga.
- **Hecho y probado:** pieza `nucleo/kit/piezas/arit-encomienda.js` (muestras sin fallas de encuadre); práctica `plantillas/logica-practica/` (motor, generador, prueba en verde: 10 de 10; 3600 problemas verificados aparte en Python). Ideas 1 y 2 completas (momentos, mundo, 15 ejemplos, glosario) y sin faltas en el validador con `calidad: 2` simulada.
- **Escrito sin validar:** ideas 3, 4 y 5 (`parte3.js` a `parte5.js`); falta su glosario en `parte9.js` y sumarlas a `IDEAS`.
- **Falta:** idea 6 (`parte6.js`: momentos, mundo, 15 ejemplos, glosario; el motor ya tiene sus tres tipos); instalar la unidad; `logica-proposicional.test.js`; ficha del catálogo (`plantillas: ["logica-practica", "logica"]`) y `npm run catalogo`; `lp-01` y `lp-02` en `catalogo/pruebas/`; bloque `LP` en `nucleo/avance.js` y su prueba; revisar el ícono; capturas, `ecuaciones-ancho`, reglas del papel; script `ejemplos.py`; regenerar `casos.json` y `papel.json` (el motor cambió después de generarlos: `python3 verificar.py --casos` y `node herramientas/papel-generador.js logica-practica`).
- **Ojo:** `nucleo/kit/piezas/arit-encomienda.test.js` falla hasta que la unidad nueva esté instalada (pide figuras de la teoría). `logica-practica` aún no está en ninguna ficha.
- **Cómo retomar:** en `docs/etapa17/wip-aritmetica/` están las partes (`parte0.js` … `parte5.js`, `parte9.js`) y las herramientas (`*.txt`: quitar la extensión). `armar.sh` junta las partes; `node validar.js` valida con calidad 2 simulada; `armar.sh instalar` copia la unidad a su sitio. No se levantó ningún servidor.
