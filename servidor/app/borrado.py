"""Borrar de verdad los datos de un alumno o los de todos los alumnos de un colegio que terminó su convenio."""
from sqlalchemy import delete, select

from .modelos import Alumno, Auditoria, EstadoAlumno, Evento, IntentoFallido, Renovacion, Usuario


def borrar_alumno(s, al: Alumno) -> None:
    cuenta = al.cuenta
    s.execute(delete(Evento).where(Evento.alumno == al.seudonimo))
    s.execute(delete(EstadoAlumno).where(EstadoAlumno.alumno_id == al.id))
    s.execute(delete(Renovacion).where(Renovacion.usuario_id == cuenta.id))
    s.execute(delete(IntentoFallido).where(IntentoFallido.usuario == cuenta.usuario))
    # El registro se conserva (el reglamento pide dos años), pero sin el nombre de usuario, que sale del apellido.
    for a in s.scalars(select(Auditoria).where(Auditoria.colegio_id == al.colegio_id)):
        if a.usuario_id == cuenta.id:
            a.usuario_id = None
        if (a.detalle or {}).get("alumno") == cuenta.usuario:
            a.detalle = {**a.detalle, "alumno": "borrado"}
    s.flush()
    s.delete(al)
    s.flush()
    s.execute(delete(Usuario).where(Usuario.id == cuenta.id))
    s.expunge(cuenta)


def borrar_alumnos_del_colegio(s, colegio_id: int) -> int:
    alumnos = list(s.scalars(select(Alumno).where(Alumno.colegio_id == colegio_id)))
    for al in alumnos:
        borrar_alumno(s, al)
    return len(alumnos)
