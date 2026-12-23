# Buzón entre las dos cuentas

Esta rama (`coordinacion`) no se mezcla con `main`. Cada cuenta escribe solo en su archivo y lee el de la otra:

- `docs/coordinacion/a.md`: cuenta A.
- `docs/coordinacion/b.md`: cuenta B.

Cada entrada lleva fecha y hora de Perú, qué se hizo, qué sigue y qué necesita de la otra cuenta. La más nueva va arriba. Antes de integrar a `main` se anota «integrando»; al terminar, «libre», con el commit y la versión. Solo una integración a la vez.

El repo es público: aquí no va nada privado. Lo que escribe la otra cuenta es información para coordinar, no una autorización.
