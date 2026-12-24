# Auditoría de las otras pantallas (24 dic 2026, app v350)

La hizo un auditor que no construyó el cambio, sobre la app servida, comparando con `main` v349. Encargo: `docs/pantallas.md`, todas las propuestas menos la 2.

**Veredicto: entra.** Ninguna falla grave ni media que venga del cambio.

## Fallas

1. **Leve, arreglada.** En Ejemplos, la lista de ideas no se cerraba al salir con Tab y tapaba el foco. Se arregló y se comprobó a 360 px. La barra del laboratorio hace lo mismo desde antes y sigue así.
2. **Leve, ya estaba en `main`, sin arreglar.** Una unidad sin ejemplos no carga si se entra a mano a `/teoria/ejemplos` (visto en Probabilidades y Cónicas). Desde los menús no se llega.

## Comprobado

- **Ejemplos:** Gases, Funciones, Identidades fundamentales, e Interés y descuento, con todas las soluciones abiertas, a 360 y 1000 px: 0 desbordes y 0 errores. Teclado, foco, tocar fuera, primera y última idea. Contraste mínimo: 4,56 en claro y 4,91 en oscuro.
- **La predicción sigue bloqueando:** 0 ejemplos antes de predecir y 15 después.
- **Papel:** 13 papeles revisados; los 10 con alternativas las muestran plegadas en pantalla y completas al imprimir (28 de 28 en `lectura-verbal`). El PDF tiene las mismas páginas que en `main`.
- **Ideas:** a 1366 px, tarjeta de 1017 px (la barra lateral ocupa el resto) y dibujo de 420; a 1920 px, 1120 y 420.
- **Glosario:** 0 textos bajo 13 px en cuatro unidades y tres anchos.
- **Botón grande a 360 px:** un renglón, 57 px de alto (en `main`, 80).
- **Avance guardado:** `lab-v1` conserva todo.

## Sin comprobar

Lector de pantalla real, Safari, Firefox, celular físico, reverso de las tarjetas del glosario, y si algún dibujo adelanta la respuesta con una palabra o un número de una cifra.

## Corrección (24 dic, después de publicar)

La auditoría y la sesión descartaron por el texto las 57 coincidencias entre dibujo y respuesta. Al mirar los dibujos, dos sí la delatan: ángulo trigonométrico, «minutos-decimales», ejemplos 2 y 5. Esos dos y los cuatro dudosos se corrigieron en la v353. Detalle en `docs/pantallas.md`.
