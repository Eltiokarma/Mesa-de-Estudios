import os

import pytest
from fastapi.testclient import TestClient

from app.config import Config, _url_db
from app.db import Base, crear_motor
from app.main import crear_app
from app.modelos import Colegio, Usuario
from app.seguridad import hash_contrasena

CSV_BASE = """apellidos,nombres,dni,grado,seccion
Román Mamani,Quispe Luz,12345678,3,A
Condori Apaza,Ana María,23456789,3,A
De la Cruz Huanca,José,34567890,4,B
"""


class Entorno:
    def __init__(self, cfg=None):
        # PRUEBAS_DATABASE_URL=postgresql://... corre todo contra PostgreSQL (se borra la base en cada prueba).
        url = os.environ.get("PRUEBAS_DATABASE_URL")
        if url and cfg is None:
            url = _url_db(url)
            m = crear_motor(url)
            Base.metadata.drop_all(m)
            m.dispose()
        self.cfg = cfg or Config(database_url=url or "sqlite://")
        self.app = crear_app(self.cfg)
        self.c = TestClient(self.app)

    def db(self):
        return self.app.state.sesiones()

    def cuenta(self, usuario, rol, colegio_id=None, clave="clave-segura", debe_cambiar=False, nombre="Persona"):
        with self.db() as s:
            s.add(Usuario(usuario=usuario, hash=hash_contrasena(clave), rol=rol, nombre=nombre,
                          debe_cambiar=debe_cambiar, colegio_id=colegio_id))
            s.commit()

    def colegio(self, nombre="IE Juliaca", admin="admin1"):
        with self.db() as s:
            c = Colegio(nombre=nombre)
            s.add(c)
            s.commit()
            cid = c.id
        self.cuenta(admin, "admin", cid)
        return cid, self.token(admin)

    def login(self, usuario, clave="clave-segura"):
        return self.c.post("/api/login", json={"usuario": usuario, "contrasena": clave})

    def token(self, usuario, clave="clave-segura"):
        r = self.login(usuario, clave)
        assert r.status_code == 200, r.text
        return r.json()["acceso"]

    @staticmethod
    def h(token):
        return {"Authorization": f"Bearer {token}"}

    def cargar(self, token, texto=CSV_BASE, **params):
        return self.c.post("/api/colegio/alumnos", content=texto if isinstance(texto, bytes) else texto.encode(), params=params,
                           headers={**self.h(token), "Content-Type": "text/csv"})

    def alumno_listo(self, creado, nueva="mi-clave-nueva"):
        """Ingresa con la contraseña inicial, la cambia y devuelve un token de acceso."""
        t = self.token(creado["usuario"], creado["contrasena"])
        r = self.c.put("/api/contrasena", json={"actual": creado["contrasena"], "nueva": nueva}, headers=self.h(t))
        assert r.status_code == 200, r.text
        return r.json()["acceso"]


@pytest.fixture(autouse=True)
def _siempre_2026(monkeypatch):
    """Los usuarios llevan el año (qroman26). Con la fecha de hoy, las pruebas que los nombran fallaban al empezar 2027."""
    import datetime as dt
    from types import SimpleNamespace

    from app.rutas import colegio
    monkeypatch.setattr(colegio, "dt", SimpleNamespace(date=SimpleNamespace(today=lambda: dt.date(2026, 12, 1))))


@pytest.fixture
def e():
    return Entorno()
