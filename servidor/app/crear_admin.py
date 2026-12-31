"""Crea un colegio y su administrador, o el administrador general, y lista los colegios.

  python -m app.crear_admin --colegio "IE Juliaca" --usuario coordinador --nombre "Ana Quispe"
  python -m app.crear_admin --general --usuario gerson --nombre "Gerson"
  python -m app.crear_admin --listar
  python -m app.crear_admin --borrar-alumnos-de 3 --si      (termina el convenio: borra a sus alumnos para siempre)
  python -m app.crear_admin --quitar-acceso coordinador     (un administrador o un profesor que se fue)
  python -m app.crear_admin --nueva-clave coordinador       (olvidó la suya o se filtró; le devuelve el acceso)

La contraseña inicial se imprime una sola vez; en el primer ingreso se pide cambiarla.
"""
import argparse
import json
import re
import sys

from sqlalchemy import delete, func, select

from .auditoria import anotar
from .borrado import borrar_alumnos_del_colegio
from .config import desde_entorno
from .db import Base, crear_motor, crear_sesiones, crear_tablas
from .modelos import Alumno, Colegio, Renovacion, Usuario
from .rutas.general import resumen_colegios
from .seguridad import contrasena_inicial, hash_contrasena


def principal(argv=None, salida=sys.stdout) -> int:
    ap = argparse.ArgumentParser(prog="python -m app.crear_admin", description=__doc__.split("\n")[0])
    ap.add_argument("--colegio", help="nombre del colegio (se crea si no existe)")
    ap.add_argument("--usuario", help="usuario del administrador")
    ap.add_argument("--nombre", help="nombre de la persona")
    ap.add_argument("--general", action="store_true", help="administrador general: todos los colegios")
    ap.add_argument("--borrar-alumnos-de", type=int, metavar="ID", help="borra para siempre a los alumnos de ese colegio")
    ap.add_argument("--si", action="store_true", help="confirma el borrado; sin esto solo dice cuántos son")
    ap.add_argument("--quitar-acceso", metavar="USUARIO", help="un administrador o profesor deja de entrar en el acto")
    ap.add_argument("--nueva-clave", metavar="USUARIO", help="contraseña inicial nueva para un administrador o profesor")
    ap.add_argument("--listar", action="store_true", help="lista los colegios con sus conteos")
    a = ap.parse_args(argv)
    cfg = desde_entorno()
    cfg.validar()
    motor = crear_motor(cfg.database_url)
    crear_tablas(motor, Base)
    with crear_sesiones(motor)() as s:
        if a.listar:
            print(json.dumps(resumen_colegios(s), ensure_ascii=False, indent=2), file=salida)
            return 0
        if a.borrar_alumnos_de is not None:
            col = s.get(Colegio, a.borrar_alumnos_de)
            if col is None:
                print("Error: ese colegio no existe.", file=sys.stderr)
                return 1
            n = s.scalar(select(func.count()).select_from(Alumno).where(Alumno.colegio_id == col.id))
            if a.si:
                borrar_alumnos_del_colegio(s, col.id)
                anotar(s, "borrar-alumnos", None, col.id, alumnos=n)
                s.commit()
            print(f"{'Borrados' if a.si else 'Se borrarían'} {n} alumnos de «{col.nombre}»."
                  + ("" if a.si else " Para hacerlo, repite el comando con --si."), file=salida)
            return 0
        if a.quitar_acceso or a.nueva_clave:
            quien = (a.quitar_acceso or a.nueva_clave).strip().lower()
            u = s.scalar(select(Usuario).where(Usuario.usuario == quien, Usuario.rol != "alumno"))
            if u is None:
                print(f"Error: no hay un administrador ni un profesor con el usuario {quien}.", file=sys.stderr)
                return 1
            s.execute(delete(Renovacion).where(Renovacion.usuario_id == u.id))
            u.activo = not a.quitar_acceso
            if a.quitar_acceso:
                dice = f"{quien} ya no puede entrar."
            else:
                clave = contrasena_inicial(12)
                u.hash, u.debe_cambiar = hash_contrasena(clave), True
                dice = (f"Contraseña nueva de {quien}: {clave}\nAnótala ahora: no se vuelve a mostrar. "
                        "Se pide cambiarla al entrar, y sus otras sesiones quedaron cerradas.")
            anotar(s, "quitar-acceso" if a.quitar_acceso else "nueva-clave", None, u.colegio_id, cuenta=quien)
            s.commit()
            print(dice, file=salida)
            return 0
        if not a.usuario or not a.nombre or (not a.general and not a.colegio):
            ap.error("faltan --usuario y --nombre, y --colegio (o --general)")
        usuario = a.usuario.strip().lower()
        if not re.fullmatch(r"[a-z0-9._\-]{3,40}", usuario):
            ap.error("el usuario lleva de 3 a 40 letras minúsculas, números, punto o guion")
        if s.scalar(select(Usuario.id).where(Usuario.usuario == usuario)) is not None:
            print(f"Error: el usuario {usuario} ya existe.", file=sys.stderr)
            return 1
        col = None
        if not a.general:
            nombre_col = a.colegio.strip()
            col = s.scalar(select(Colegio).where(Colegio.nombre == nombre_col))
            if col is None:
                col = Colegio(nombre=nombre_col)
                s.add(col)
                s.flush()
        # Contraseña inicial más larga que la de los alumnos: estas cuentas ven nombres y DNI.
        clave = contrasena_inicial(12)
        s.add(Usuario(usuario=usuario, hash=hash_contrasena(clave), rol="general" if a.general else "admin",
                      nombre=a.nombre.strip(), debe_cambiar=True, colegio_id=col.id if col else None))
        s.commit()
        donde = "administrador general" if a.general else f"administrador de «{col.nombre}» (colegio {col.id})"
        print(f"Creado {donde}.\n  usuario:    {usuario}\n  contraseña: {clave}\n"
              "Anótala ahora: no se vuelve a mostrar. Se pide cambiarla en el primer ingreso.", file=salida)
    return 0


if __name__ == "__main__":
    sys.exit(principal())
