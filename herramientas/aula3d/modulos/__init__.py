"""Los muebles de cada curso. Uno que todavía no tiene su archivo recibe su sitio provisional (pendiente.py)."""
import importlib, os
def de(curso):
    n = curso.replace('-', '_')
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), n + '.py')): return importlib.import_module('modulos.' + n)
    from . import pendiente; return pendiente.para(curso)
