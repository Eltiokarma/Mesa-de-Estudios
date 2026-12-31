"""Lo que encontró la prueba de carga (docs/carga.md)."""
from starlette.requests import Request

from app.dependencias import usuario_actual


def _peticion(e, token, ruta="/api/estado"):
    return Request({"type": "http", "method": "GET", "path": ruta, "headers": [(b"authorization", f"Bearer {token}".encode())],
                    "app": e.app, "query_string": b""})


def test_usuario_actual_devuelve_la_conexion(e):
    # FastAPI corre la dependencia y la ruta en hilos distintos: si la conexión quedara tomada entre los dos, con el
    # pool lleno el servidor se traba (lo que pasó con 1000 alumnos).
    _, adm = e.colegio()
    s = e.db()
    try:
        u = usuario_actual(_peticion(e, adm), s)
        assert u.usuario == "admin1"
        assert not s.in_transaction()
        assert u.rol == "admin" and u.alumno is None  # cargados, sin volver a la base
    finally:
        s.close()


def test_cabeceras_de_seguridad(e):
    for r in (e.c.get("/api/salud"), e.c.get("/api/estado")):  # también en una respuesta de error
        assert r.headers["cache-control"] == "no-store"
        assert r.headers["x-content-type-options"] == "nosniff"
        assert r.headers["referrer-policy"] == "no-referrer"
        assert "strict-transport-security" not in r.headers


def test_cargar_la_lista_no_congela_el_servidor(e, monkeypatch):
    # argon2 por cada alumno nuevo: si corre en el hilo del bucle de eventos, nadie más recibe respuesta mientras tanto.
    import asyncio

    from app.rutas import colegio
    en_bucle = []

    def hash_falso(c):
        try:
            asyncio.get_running_loop()
            en_bucle.append(True)
        except RuntimeError:
            en_bucle.append(False)
        return "x"
    _, adm = e.colegio()
    monkeypatch.setattr(colegio, "hash_contrasena", hash_falso)
    assert len(e.cargar(adm).json()["creados"]) == 3 and en_bucle == [False] * 3
