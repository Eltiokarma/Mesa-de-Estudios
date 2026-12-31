"""Secciones, avance, habilitaciones y reinicio de contraseña (profesor; también el administrador)."""
import re
from typing import Literal

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session, joinedload

from ..auditoria import anotar
from ..db import ahora
from ..dependencias import alumno_permitido, con_rol, db, ip_de, seccion_permitida, secciones_visibles
from ..modelos import Alumno, EstadoAlumno, Habilitacion, Renovacion, Usuario
from ..seguridad import contrasena_inicial, hash_contrasena

r = APIRouter(prefix="/api")
docente = con_rol("profesor", "admin", "general")


class Habilitar(BaseModel):
    curso: str = Field(min_length=1, max_length=60, pattern=r"^[a-z0-9\-]+$")
    que: Literal["salida", "soluciones"]
    abierto: bool


@r.get("/secciones")
def secciones(colegio: int | None = None, s: Session = Depends(db), u: Usuario = Depends(docente)):
    out = []
    for sec in secciones_visibles(s, u, colegio):
        n = s.scalar(select(func.count()).select_from(Alumno).where(Alumno.seccion_id == sec.id))
        out.append({"id": sec.id, "grado": sec.grado, "letra": sec.letra, "alumnos": n})
    return out


# El `est` lo escribe el navegador del alumno: aquí llega cualquier cosa. Al panel solo pasan números con sentido,
# fechas y nombres de curso o de módulo; lo demás se deja fuera.
_CLAVE = re.compile(r"[A-Za-z0-9_\-]{1,60}")
_DIA = re.compile(r"\d{4}-\d{2}-\d{2}")
_FECHA = re.compile(r"[0-9TZ:.+\-]{10,40}")
MAX_CLAVES = 500


def _num(x) -> int | float:
    return x if isinstance(x, (int, float)) and not isinstance(x, bool) and 0 <= x <= 1_000_000 else 0


def _claves(d) -> list[tuple[str, dict]]:
    d = d if isinstance(d, dict) else {}
    return [(k, v) for k, v in d.items() if _CLAVE.fullmatch(k) and isinstance(v, dict)][:MAX_CLAVES]


def _resultado(p):
    if not isinstance(p, dict):
        return None
    f = p.get("fecha")
    return {"aciertos": _num(p.get("aciertos")), "total": _num(p.get("total")),
            "fecha": f if isinstance(f, str) and _FECHA.fullmatch(f) else None}


def _repaso(est: dict) -> dict:
    """Cola de repaso (nucleo/repaso.js): cuántas unidades tiene y cómo le fue. Sin repaso, ceros."""
    r = est.get("repaso") if isinstance(est.get("repaso"), dict) else {}
    fichas = [f for f in r.values() if isinstance(f, dict)]
    ultimos = [f["ultimo"] for f in fichas if isinstance(f.get("ultimo"), str) and _FECHA.fullmatch(f["ultimo"])]
    return {"unidades": len(fichas), "hechos": sum(_num(f.get("hechos")) for f in fichas),
            "aciertos": sum(_num(f.get("aciertos")) for f in fichas), "ultimo": max(ultimos) if ultimos else None}


def resumen_alumno(al: Alumno, est: dict) -> dict:
    pruebas, practica = _claves(est.get("pruebas")), _claves(est.get("practica"))
    vistas = est.get("vistas") if isinstance(est.get("vistas"), dict) else {}
    dias = {d for d in est.get("dias") or [] if isinstance(d, str) and _DIA.fullmatch(d)} if isinstance(est.get("dias"), list) else set()
    return {
        "usuario": al.cuenta.usuario,
        "nombre": f"{al.apellidos}, {al.nombres}",
        "dias_activos": len(dias),
        "ultimo_dia": max(dias) if dias else None,
        "unidades_vistas": len(vistas),
        "modulos_practicados": sorted(k for k, v in practica if v.get("hechos")),
        "pruebas": {c: {"entrada": _resultado(p.get("entrada")), "salida": _resultado(p.get("salida"))}
                    for c, p in pruebas},
        "practica": {m: {"entrada": _resultado(p.get("entrada")), "salida": _resultado(p.get("salida"))}
                     for m, p in practica if p.get("entrada") or p.get("salida")},
        "repaso": _repaso(est),
    }


@r.get("/secciones/{seccion_id}/avance")
def avance(seccion_id: int, s: Session = Depends(db), u: Usuario = Depends(docente)):
    sec = seccion_permitida(s, u, seccion_id)
    # Una sola consulta para la sección entera (antes eran dos por alumno: el estado y la cuenta).
    filas = s.execute(select(Alumno, EstadoAlumno.est).options(joinedload(Alumno.cuenta))
                      .outerjoin(EstadoAlumno, EstadoAlumno.alumno_id == Alumno.id)
                      .where(Alumno.seccion_id == sec.id).order_by(Alumno.apellidos, Alumno.nombres))
    out = [resumen_alumno(al, est or {}) for al, est in filas]
    hab = s.scalars(select(Habilitacion).where(Habilitacion.seccion_id == sec.id))
    return {"seccion": {"id": sec.id, "grado": sec.grado, "letra": sec.letra},
            "habilitaciones": [{"curso": h.curso, "que": h.que, "abierto": h.abierto,
                                "cuando": h.cuando.isoformat() + "Z"} for h in hab],
            "alumnos": out}


@r.post("/secciones/{seccion_id}/habilitar")
def habilitar(seccion_id: int, datos: Habilitar, request: Request, s: Session = Depends(db),
              u: Usuario = Depends(docente)):
    sec = seccion_permitida(s, u, seccion_id)
    h = s.scalar(select(Habilitacion).where(Habilitacion.seccion_id == sec.id, Habilitacion.curso == datos.curso,
                                            Habilitacion.que == datos.que))
    if h is None:
        h = Habilitacion(seccion_id=sec.id, curso=datos.curso, que=datos.que)
        s.add(h)
    h.abierto, h.por, h.cuando = datos.abierto, u.id, ahora()
    anotar(s, "habilitar", u, sec.colegio_id, ip_de(request), seccion=sec.id, curso=datos.curso, que=datos.que,
           abierto=datos.abierto)
    s.commit()
    return {"seccion": sec.id, "curso": datos.curso, "que": datos.que, "abierto": datos.abierto}


@r.post("/alumnos/{usuario}/reiniciar")
def reiniciar(usuario: str, request: Request, s: Session = Depends(db), u: Usuario = Depends(docente)):
    al = alumno_permitido(s, u, usuario)
    nueva = contrasena_inicial()
    cuenta = al.cuenta
    cuenta.hash, cuenta.debe_cambiar = hash_contrasena(nueva), True
    # Se cierran sus sesiones abiertas: quien tuviera su token deja de entrar. Se borran en vez de revocarse: si un equipo
    # viejo presentara una revocada, contaría como robo y cerraría también la sesión que el alumno acaba de abrir.
    s.execute(delete(Renovacion).where(Renovacion.usuario_id == cuenta.id))
    anotar(s, "reiniciar-contrasena", u, al.colegio_id, ip_de(request), alumno=cuenta.usuario)
    s.commit()
    return {"usuario": cuenta.usuario, "contrasena": nueva}
