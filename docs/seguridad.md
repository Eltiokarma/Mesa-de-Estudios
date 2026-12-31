# Seguridad de la app y del servidor de cuentas

Revisión del 31 de diciembre de 2026, como quien intenta entrar sin permiso, contra un servidor local con datos inventados. El diseño de las cuentas está en `docs/cuentas.md`; las variables y los comandos, en `servidor/LEEME.md`.

## Reglas que no se rompen

1. **Lo que manda el navegador no es de fiar.** El `est` y los eventos los escribe el equipo del alumno: el servidor deja pasar al panel solo números, fechas y nombres de curso, y la app escapa con `esc()` todo lo que pinta. `app/app.test.js` falla si el panel pinta algo sin escapar.
2. **Lo ajeno responde 404.** Nadie se entera de que existe una sección o un alumno de otro colegio.
3. **Cambiar o reiniciar la contraseña cierra todo lo demás en el acto**, también los accesos que todavía no vencían.
4. **Toda ruta nueva pide permiso.** `test_ninguna_ruta_queda_sin_permiso` recorre las del esquema, también las que se agreguen después.
5. **Las pruebas van contra un servidor local.** Nunca contra el publicado.

## La política de contenido (CSP), para activarla

`vercel.json` manda dos: una corta que ya manda y la completa, que hoy solo avisa (`Content-Security-Policy-Report-Only`). Con la completa puesta de verdad se abrieron en Chromium las 353 direcciones de práctica y escena del catálogo, las 158 lecciones con todas las mesas de su laboratorio (las 3D incluidas), «Juega» y «Mira» de unas 100 unidades, el ingreso, el cambio de contraseña, el panel con sus descargas y la app instalada y sin conexión.

- **Lo único que choca** son dos usos de `Function(…)`, que la política corta:
  - `plantillas/trig-leyes-triangulo/generador.js`, `valorTxt`: sin él, el generador ya no evita que la correcta sea la mayor o la menor.
  - `contenido/teoria/trigonometria/arcos-multiples.js`, `aNum`: sin él, puede salir una alternativa a menos del 3 % de la correcta.

  Las dos fallan en silencio, no se ve ningún error. Hay que cambiarlas por una cuenta escrita a mano (`plantillas/cuadrado-crece/motor.js` ya tiene un lector de expresiones) y recién ahí pasar la política completa a `Content-Security-Policy`.
- **Lo que la política completa todavía no da.** Permite `'unsafe-inline'`, porque las escenas llevan su código dentro del HTML. Limita a dónde pueden salir los datos, pero no impide que corra un código metido en la página: de eso se encarga la regla 1.
- **Voz.** La app publicada no tiene. `Permissions-Policy` cierra el micrófono: si una lección va a escuchar al alumno, hay que abrirlo ahí (`microphone=(self)`). Reproducir audios propios no choca con nada.
- **`sala/navegacion`** no pide nada a otros servidores, pero no se recorrió con la política puesta. Al unirla, repetir el recorrido.

## Lo que se sabe y sigue abierto

- **Alguien dentro de la red de un colegio puede cerrarle el ingreso a los demás por 10 minutos**, con 100 fallos a propósito desde esa red (`INTENTOS_IP_MAX`). Quien ya entró sigue trabajando. Un aula de 35 en la que todos se equivocan dos veces entra sin problema (hay prueba).
- **Con el usuario de otro y 5 fallos se le cierra el ingreso a esa cuenta por 10 minutos.** Es el precio de que no se pueda adivinar su contraseña.
- **Las sesiones de quien administra duran 30 días**, igual que las de un alumno. En una PC compartida hay que cerrar sesión.
- **Las notas las calcula el navegador del alumno.** Uno que sepa programar puede inventarse un puntaje, solo el suyo.
- **Los respaldos conservan a los alumnos borrados** hasta que cada copia vence.

## Probar una restauración

Hecho en local con PostgreSQL 16 y datos inventados: el respaldo volvió con las mismas filas, la contraseña del administrador sirvió y los DNI se leyeron. Con otra `DNI_CLAVE_FERNET` la lista de alumnos no abre: **un respaldo sin las claves no sirve para los DNI**, así que se guardan aparte.

```bash
pg_dump -Fc "$ORIGEN" -f respaldo.dump
createdb mesa_vuelta && pg_restore -d mesa_vuelta --no-owner --exit-on-error respaldo.dump
DATABASE_URL=postgresql://localhost/mesa_vuelta uvicorn app.main:app --port 8010   # con las mismas claves
```

Comprobar: mismas filas en `alumnos`, `usuarios`, `eventos` y `estado_alumno`; entra un administrador; la lista de alumnos muestra el final de cada DNI.
