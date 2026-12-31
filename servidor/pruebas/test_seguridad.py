"""Revisión del 31 dic 2026: tamaño de los pedidos, sesiones al cambiar la contraseña, bajas y borrado."""
import io
import json
import os

import pytest

from app import crear_admin
from app.modelos import Alumno, Auditoria, EstadoAlumno, Evento, IntentoFallido, Renovacion, Usuario


def renueva(e, d):
    return e.c.post("/api/renovar", json={"renovacion": d["renovacion"]})


def test_un_pedido_enorme_se_corta_sin_cuenta(e):
    grande = b'{"usuario":"' + b"x" * 3_000_000 + b'"}'
    r = e.c.post("/api/login", content=grande, headers={"Content-Type": "application/json"})
    assert r.status_code == 413 and r.json()["error"] == "muy-grande"
    assert r.headers["x-content-type-options"] == "nosniff"
    por_partes = (b"x" * 500_000 for _ in range(7))  # sin content-length
    assert e.c.post("/api/login", content=por_partes, headers={"Content-Type": "application/json"}).status_code == 413


def test_la_ip_sale_de_x_real_ip(e):
    e.cfg.confiar_proxy, e.cfg.intentos_ip_max = True, 2
    f = lambda real, dice: e.c.post("/api/login", json={"usuario": "nadie" + dice, "contrasena": "x"},
                                    headers={"X-Real-IP": real, "X-Forwarded-For": dice}).status_code
    assert [f("1.1.1.1", "9.9.9.1"), f("1.1.1.1", "9.9.9.2"), f("1.1.1.1", "9.9.9.3"), f("2.2.2.2", "9.9.9.3")] == [401, 401, 429, 401]


def test_cambiar_la_contrasena_cierra_las_otras_sesiones(e):
    e.colegio()
    otra, d = e.login("admin1").json(), e.login("admin1").json()
    r = e.c.put("/api/contrasena", json={"actual": "clave-segura", "nueva": "una-nueva-larga"}, headers=e.h(d["acceso"]))
    n = r.json()
    assert r.status_code == 200 and n["ok"] and n["usuario"]["debe_cambiar"] is False
    assert e.c.get("/api/secciones", headers=e.h(otra["acceso"])).status_code == 401, "el token de acceso viejo cae en el acto"
    assert e.c.get("/api/secciones", headers=e.h(n["acceso"])).status_code == 200
    r = renueva(e, otra)
    assert r.status_code == 401 and r.json()["error"] == "renovacion-invalida"
    assert renueva(e, d).status_code == 401
    assert renueva(e, n).status_code == 200, "que el otro equipo lo intente no cierra la sesión nueva"


def test_adivinar_la_actual_tambien_tiene_tope(e):
    _, t = e.colegio()
    p = lambda a: e.c.put("/api/contrasena", json={"actual": a, "nueva": "una-nueva-larga"}, headers=e.h(t)).status_code
    assert [p("mala") for _ in range(5)] == [400] * 5 and p("clave-segura") == 429


@pytest.mark.parametrize("rol,corta,justa", [("admin", "nueve-123", "diez-12345"), ("general", "trece-1234567", "catorce-123456")])
def test_quien_administra_usa_una_contrasena_mas_larga(e, rol, corta, justa):
    cid, _ = e.colegio()
    e.cuenta("persona", rol, cid if rol == "admin" else None)
    t = e.token("persona")
    p = lambda n: e.c.put("/api/contrasena", json={"actual": "clave-segura", "nueva": n}, headers=e.h(t))
    assert p(corta).json()["error"] == "contrasena-corta" and p(justa).status_code == 200


def test_el_profesor_que_se_va_deja_de_entrar_en_el_acto(e):
    _, adm = e.colegio()
    _, adm2 = e.colegio("Otro", "admin2")
    p = e.c.post("/api/colegio/profesores", json={"nombre": "Rosa Quispe", "secciones": []}, headers=e.h(adm)).json()
    t = e.alumno_listo(p)
    d = e.login(p["usuario"], "mi-clave-nueva").json()
    f = lambda quien, a: e.c.put(f"/api/colegio/profesores/{p['usuario']}/activo", json={"activo": a}, headers=e.h(quien))
    assert f(adm2, False).status_code == 404 and f(t, False).status_code == 403
    assert f(adm, False).json()["activo"] is False
    assert e.c.get("/api/secciones", headers=e.h(d["acceso"])).status_code == 401
    assert renueva(e, d).status_code == 401 and e.login(p["usuario"], "mi-clave-nueva").status_code == 401
    assert f(adm, True).status_code == 200 and e.login(p["usuario"], "mi-clave-nueva").status_code == 200


def huellas(e, usuario, seudonimo):
    """Todo lo que la base todavía dice de esa persona."""
    with e.db() as s:
        return [s.query(Usuario).filter_by(usuario=usuario).count(), s.query(Alumno).filter_by(seudonimo=seudonimo).count(),
                s.query(Evento).filter_by(alumno=seudonimo).count(),
                sum(usuario in json.dumps(a.detalle) for a in s.query(Auditoria))]


def test_borrar_a_un_alumno_no_deja_nada_suyo(e):
    _, adm = e.colegio()
    _, adm2 = e.colegio("Otro", "admin2")
    uno, dos = e.cargar(adm).json()["creados"][:2]
    t, t2 = e.alumno_listo(uno), e.alumno_listo(dos)
    sd = e.login(uno["usuario"], "mi-clave-nueva").json()["usuario"]["alumno"]
    for x in (t, t2):
        e.c.post("/api/eventos", json={"eventos": [{"t": "1"}]}, headers=e.h(x))
        e.c.put("/api/estado", json={"est": {"vistas": {"u": "2026-12-01"}}}, headers=e.h(x))
    e.c.post(f"/api/alumnos/{uno['usuario']}/reiniciar", headers=e.h(adm))
    b = lambda quien: e.c.delete(f"/api/colegio/alumnos/{uno['usuario']}", headers=e.h(quien)).status_code
    assert b(adm2) == 404 and b(t2) == 403
    assert huellas(e, uno["usuario"], sd) == [1, 1, 1, 1]
    assert b(adm) == 200 and b(adm) == 404
    assert huellas(e, uno["usuario"], sd) == [0, 0, 0, 0]
    assert e.c.get("/api/estado", headers=e.h(t)).status_code == 401
    assert e.c.get("/api/estado", headers=e.h(t2)).json()["est"]["vistas"], "lo del compañero sigue"


def test_borrar_a_los_alumnos_de_un_colegio_que_termino(tmp_path, monkeypatch):
    from conftest import Entorno

    from app.config import Config
    url = f"sqlite:///{tmp_path / 'b.db'}"
    monkeypatch.setenv("DATABASE_URL", url)
    e = Entorno(Config(database_url=url))
    c1, adm = e.colegio()
    c2, adm2 = e.colegio("Otro", "admin2")
    e.alumno_listo(e.cargar(adm).json()["creados"][0])
    e.cargar(adm2)
    n = lambda: (len(e.c.get("/api/colegio/alumnos", headers=e.h(adm)).json()), len(e.c.get("/api/colegio/alumnos", headers=e.h(adm2)).json()))
    out = io.StringIO()
    assert crear_admin.principal(["--borrar-alumnos-de", str(c1)], out) == 0 and "Se borrarían 3" in out.getvalue() and n() == (3, 3)
    assert crear_admin.principal(["--borrar-alumnos-de", str(c1), "--si"], out) == 0 and n() == (0, 3)
    with e.db() as s:
        assert s.query(EstadoAlumno).count() == 0 and s.query(Renovacion).filter(Renovacion.usuario_id > 100).count() == 0
    assert crear_admin.principal(["--borrar-alumnos-de", "99", "--si"], out) == 1


ABIERTAS = {("GET", "/api/salud"), ("POST", "/api/login"), ("POST", "/api/renovar"), ("POST", "/api/salir")}


def test_ninguna_ruta_queda_sin_permiso(e):
    """Recorre las rutas del esquema, también las que se agreguen después."""
    rutas = {(m.upper(), p) for p, ms in e.app.openapi()["paths"].items() for m in ms}
    assert len(rutas) >= 20 and ABIERTAS <= rutas
    _, adm = e.colegio()
    t = e.alumno_listo(e.cargar(adm).json()["creados"][0])
    pide = lambda m, r, h=None: e.c.request(m, r.replace("{seccion_id}", "1").replace("{usuario}", "x"), headers=h,
                                          **({"json": {}} if m in ("POST", "PUT") else {})).status_code
    assert {x: s for x in sorted(rutas - ABIERTAS) if (s := pide(*x)) != 401} == {}
    suyas = {("GET", "/api/estado"), ("PUT", "/api/estado"), ("POST", "/api/eventos"), ("PUT", "/api/contrasena")}
    assert {x: s for x in sorted(rutas - ABIERTAS - suyas) if (s := pide(*x, h=e.h(t))) != 403} == {}


def test_tras_el_reinicio_el_equipo_viejo_no_cierra_la_sesion_nueva(e):
    _, adm = e.colegio()
    a = e.cargar(adm).json()["creados"][0]
    viejo = e.login(a["usuario"], a["contrasena"]).json()
    clave = e.c.post(f"/api/alumnos/{a['usuario']}/reiniciar", headers=e.h(adm)).json()["contrasena"]
    nuevo = e.login(a["usuario"], clave).json()
    assert e.c.put("/api/contrasena", json={"actual": a["contrasena"], "nueva": "otra-mas"}, headers=e.h(viejo["acceso"])).status_code == 401
    assert renueva(e, viejo).status_code == 401 and renueva(e, nuevo).status_code == 200


def test_muchos_intentos_a_la_vez_no_saltan_el_tope(tmp_path):
    from concurrent.futures import ThreadPoolExecutor

    from conftest import Entorno

    from app.config import Config
    url = os.environ.get("PRUEBAS_DATABASE_URL")
    # Un archivo y no la memoria: en memoria SQLite usa una sola conexión y no se puede probar en paralelo.
    e = Entorno(Config(database_url=f"sqlite:///{tmp_path / 'i.db'}")) if not url else Entorno()
    e.colegio()
    with ThreadPoolExecutor(12) as x:
        estados = list(x.map(lambda i: e.login("admin1", f"mala{i}").status_code, range(24)))
    assert estados.count(401) <= 5 and set(estados) <= {401, 429}


def test_insistir_con_la_cuenta_cerrada_no_alarga_la_espera(e):
    e.colegio()
    assert [e.login("admin1", "mala").status_code for _ in range(8)] == [401] * 5 + [429] * 3
    with e.db() as s:
        assert s.query(IntentoFallido).count() == 5


def test_un_aula_entera_que_se_equivoca_entra_igual(e):
    """35 alumnos en una sola red, cada uno con dos errores antes de acertar."""
    _, adm = e.colegio()
    csv = "apellidos,nombres,dni,grado,seccion\n" + "".join(f"Quispe,Ana,{40000000 + i},5,A\n" for i in range(35))
    creados = e.cargar(adm, csv).json()["creados"]
    for _ in range(2):
        assert {e.login(a["usuario"], "mal-escrita").status_code for a in creados} == {401}
    assert {e.login(a["usuario"], a["contrasena"]).status_code for a in creados} == {200}


@pytest.mark.parametrize("facil", ["123456", "654321", "aaaaaa", "abcabc", "qwerty", "qroman26", "QROMAN", "Password"])
def test_no_deja_poner_una_contrasena_obvia(e, facil):
    _, adm = e.colegio()
    a = e.cargar(adm).json()["creados"][0]
    t = e.token(a["usuario"], a["contrasena"])
    p = lambda n: e.c.put("/api/contrasena", json={"actual": a["contrasena"], "nueva": n}, headers=e.h(t))
    assert p(facil).json()["error"] == "contrasena-facil"
    assert p("papa y maiz 7").status_code == 200


@pytest.mark.parametrize("malo", ["NaN", "1e999", "[" * 60 + "]" * 60, "[" * 900 + "]" * 900])
def test_un_dato_que_no_se_puede_leer_de_vuelta_no_se_guarda(e, malo):
    _, adm = e.colegio()
    t = e.alumno_listo(e.cargar(adm).json()["creados"][0])
    h = {**e.h(t), "Content-Type": "application/json"}
    assert e.c.put("/api/estado", content='{"est":{"x":%s}}' % malo, headers=h).status_code in (400, 422)
    r = e.c.post("/api/eventos", content='{"eventos":[{"t":"1","x":%s},{"t":"2"}]}' % malo, headers=h)
    assert r.status_code in (400, 422) or r.json() == {"recibidos": 2, "nuevos": 1}
    assert e.c.get("/api/estado", headers=h).status_code == 200
    assert e.c.get("/api/colegio/eventos", headers=e.h(adm)).status_code == 200


def test_una_cuenta_no_puede_llenar_la_base(e, monkeypatch):
    from app.rutas import alumno
    monkeypatch.setattr(alumno, "MAX_EVENTOS_DIA", 10)
    _, adm = e.colegio()
    t = e.alumno_listo(e.cargar(adm).json()["creados"][0])
    sube = lambda a, b: e.c.post("/api/eventos", json={"eventos": [{"t": str(i)} for i in range(a, b)]}, headers=e.h(t))
    assert sube(0, 8).json()["nuevos"] == 8
    r = sube(8, 12)
    assert r.status_code == 429 and r.json()["error"] == "muchos-eventos"
    grande = e.c.post("/api/eventos", json={"eventos": [{"t": "9", "x": "a" * 6000}]}, headers=e.h(t)).json()
    assert grande == {"recibidos": 1, "nuevos": 0}


def test_pedidos_raros_no_dan_error_del_servidor(e):
    _, adm = e.colegio()
    enorme = 10 ** 20
    assert e.c.get(f"/api/secciones/{enorme}/avance", headers=e.h(adm)).status_code == 422
    assert e.login("a\0b", "x").status_code in (401, 422)
    p = lambda n: e.c.post("/api/colegio/profesores", json={"nombre": n}, headers=e.h(adm))
    assert p("     ").json()["error"] == "nombre-invalido" and p("<b>Ana</b> Q").json()["error"] == "nombre-invalido"
    assert p("  María  José Núñez ").json()["usuario"].startswith("mjose")


def test_por_consola_se_quita_y_se_devuelve_el_acceso_a_un_administrador(tmp_path, monkeypatch):
    from conftest import Entorno

    from app.config import Config
    url = f"sqlite:///{tmp_path / 'c.db'}"
    monkeypatch.setenv("DATABASE_URL", url)
    e = Entorno(Config(database_url=url))
    _, t = e.colegio()
    al = e.cargar(t).json()["creados"][0]["usuario"]
    d, out = e.login("admin1").json(), io.StringIO()
    assert crear_admin.principal(["--quitar-acceso", "admin1"], out) == 0
    assert e.c.get("/api/secciones", headers=e.h(d["acceso"])).status_code == 401
    assert renueva(e, d).status_code == 401 and e.login("admin1").status_code == 401
    assert crear_admin.principal(["--nueva-clave", "admin1"], out) == 0
    clave = out.getvalue().split("admin1: ")[1].split("\n")[0]
    assert e.login("admin1").status_code == 401 and e.login("admin1", clave).json()["usuario"]["debe_cambiar"] is True
    assert crear_admin.principal(["--quitar-acceso", al], out) == 1, "un alumno no se toca por aquí"
