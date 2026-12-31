"""Servidor de Mesa de Estudios (fase C1 de docs/cuentas.md). Arranque: uvicorn app.main:app"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.datastructures import MutableHeaders
from starlette.exceptions import HTTPException

from . import errores
from .config import Config, desde_entorno
from .db import Base, crear_motor, crear_sesiones, crear_tablas
from .rutas import alumno, colegio, general, profesor, sesion
from .seguridad import Cofre


class Cabeceras:
    """Cabeceras de seguridad en cada respuesta. ASGI puro: el @app.middleware("http") de Starlette
    (BaseHTTPMiddleware) cuesta bastante más por petición, y con miles de alumnos se nota (docs/carga.md)."""

    def __init__(self, app, hsts: bool = False):
        self.app, self.hsts = app, hsts

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        async def enviar(msg):
            if msg["type"] == "http.response.start":
                h = MutableHeaders(scope=msg)
                h.setdefault("Cache-Control", "no-store")
                h["X-Content-Type-Options"] = "nosniff"
                h["Referrer-Policy"] = "no-referrer"
                if self.hsts:
                    h["Strict-Transport-Security"] = "max-age=31536000"
            await send(msg)

        await self.app(scope, receive, enviar)


class TopeDeCuerpo:
    """Corta los pedidos que pesan de más antes de leerlos enteros: sin esto, cualquiera sin cuenta podía llenar la
    memoria mandando un cuerpo enorme a /api/login. El tope cubre lo más grande que se acepta, el CSV de 2 MB."""

    def __init__(self, app, maximo: int = 2_500_000):
        self.app, self.maximo = app, maximo

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["method"] in ("GET", "HEAD", "OPTIONS"):
            return await self.app(scope, receive, send)
        largo = dict(scope["headers"]).get(b"content-length", b"0")
        if not largo.isdigit() or int(largo) > self.maximo:
            return await errores.respuesta(413)(scope, receive, send)
        leido = 0

        async def recibir():
            nonlocal leido
            m = await receive()
            leido += len(m.get("body", b""))
            if leido > self.maximo:  # llegó por partes, sin decir cuánto pesaba
                raise HTTPException(413)  # FastAPI deja pasar esta tal cual; errores.py le pone el texto
            return m

        await self.app(scope, recibir, send)


def crear_app(cfg: Config | None = None) -> FastAPI:
    cfg = cfg or desde_entorno()
    cfg.validar()
    app = FastAPI(title="Mesa de Estudios", docs_url=None if cfg.produccion else "/docs",
                  redoc_url=None, openapi_url=None if cfg.produccion else "/openapi.json")
    motor = crear_motor(cfg.database_url, cfg.db_pool, cfg.db_pool_extra)
    crear_tablas(motor, Base)
    app.state.cfg, app.state.motor, app.state.sesiones = cfg, motor, crear_sesiones(motor)
    app.state.cofre = Cofre(cfg.dni_clave_fernet, cfg.dni_hmac_clave)
    app.add_middleware(TopeDeCuerpo)
    app.add_middleware(CORSMiddleware, allow_origins=cfg.cors_origenes, allow_credentials=False,
                       allow_methods=["GET", "POST", "PUT", "DELETE"], allow_headers=["Authorization", "Content-Type"],
                       max_age=600)

    app.add_middleware(Cabeceras, hsts=cfg.produccion)

    errores.instalar(app)
    for m in (sesion, alumno, profesor, colegio, general):
        app.include_router(m.r)

    @app.get("/api/salud")
    def salud():
        return {"ok": True}

    return app


def __getattr__(nombre):
    # `app.main:app` se crea al pedirlo, para que importar el módulo en las pruebas no abra la base local.
    if nombre == "app":
        globals()["app"] = crear_app()
        return globals()["app"]
    raise AttributeError(nombre)
