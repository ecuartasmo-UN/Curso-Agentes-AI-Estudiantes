"""Servidor MCP de la mesa de ayuda de FotoNube, una app de fotos ficticia del curso.

Los tickets son ficticios y no hay datos personales. El servidor no usa la red:
- mcp_s5.py lo usa en el mismo proceso, como hará el Laboratorio 5B;
- también corre por stdio, un canal local: python servidor_tickets.py

Tres herramientas, cada una con su permiso, su nivel de riesgo y sus anotaciones de MCP:
- buscar_tickets: lectura, riesgo bajo;
- comentar_ticket: escritura, riesgo medio: el cliente ve el comentario;
- borrar_ticket: escritura, riesgo alto: no se puede deshacer.
"""
import unicodedata
from typing import Literal

from fastmcp import FastMCP
from fastmcp.exceptions import ToolError

TICKETS = {
    "T-101": {"titulo": "No puedo iniciar sesión con Google", "estado": "abierto", "area": "cuentas"},
    "T-102": {"titulo": "La app se cierra al subir fotos desde la galería", "estado": "abierto", "area": "móvil"},
    "T-103": {"titulo": "Las miniaturas salen borrosas", "estado": "abierto", "area": "móvil"},
    "T-104": {"titulo": "No llegan los correos para recuperar la clave", "estado": "cerrado", "area": "cuentas"},
    "T-105": {"titulo": "La subida de fotos se detiene con poca batería", "estado": "abierto", "area": "móvil"},
    "T-106": {"titulo": "El visor tarda en abrir fotos grandes", "estado": "cerrado", "area": "web"},
}
COMENTARIOS: dict[str, list[str]] = {}

PERMISOS = {  # el permiso y el nivel de riesgo de cada herramienta, con su razón
    "buscar_tickets": {"permiso": "lectura", "riesgo": "bajo", "razon": "Solo consulta: no cambia nada."},
    "comentar_ticket": {"permiso": "escritura", "riesgo": "medio", "razon": "Agrega texto que el cliente ve. Se puede borrar, pero el cliente ya pudo leerlo."},
    "borrar_ticket": {"permiso": "escritura", "riesgo": "alto", "razon": "Borra el ticket y su historial. No se puede deshacer."},
}


def _raices(texto: str) -> set:
    """Las raíces de las palabras de más de tres letras: sus cinco primeras letras, sin tildes."""
    plano = "".join(c for c in unicodedata.normalize("NFD", texto.lower()) if unicodedata.category(c) != "Mn")
    return {p[:5] for p in plano.split() if len(p) > 3}


def buscar(tickets: dict, texto: str, estado: str) -> str:
    """Busca por id, como T-102, o por las palabras del título."""
    ids = {p.strip(".,;:«»").upper() for p in texto.split()} & set(tickets)
    buscadas = _raices(texto)
    hallados = [f"{i}: {t['titulo']} ({t['estado']})" for i, t in tickets.items()
                if (estado == "todos" or t["estado"] == estado)
                and (i in ids or not buscadas or len(buscadas & _raices(t["titulo"])) / len(buscadas) >= 0.6)]
    return "\n".join(hallados) if hallados else f"No hay tickets con estado «{estado}» sobre «{texto}»."


mcp = FastMCP("mesa-de-ayuda")


@mcp.tool(annotations={"readOnlyHint": True, "openWorldHint": False})
def buscar_tickets(texto: str, estado: Literal["abierto", "cerrado", "todos"] = "abierto") -> str:
    """Busca tickets de soporte de FotoNube por texto y estado. Devuelve su id, su título y su estado."""
    return buscar(TICKETS, texto, estado)


@mcp.tool(annotations={"readOnlyHint": False, "destructiveHint": False, "openWorldHint": False})
def comentar_ticket(id_ticket: str, comentario: str) -> str:
    """Agrega un comentario a un ticket de soporte, como T-102. El cliente ve el comentario."""
    if id_ticket not in TICKETS:
        raise ToolError(f"No existe el ticket {id_ticket}. Usa buscar_tickets para encontrar su id, con el formato T-101.")
    COMENTARIOS.setdefault(id_ticket, []).append(comentario)
    return f"Comentario agregado a {id_ticket}."


@mcp.tool(annotations={"readOnlyHint": False, "destructiveHint": True, "idempotentHint": True, "openWorldHint": False})
def borrar_ticket(id_ticket: str) -> str:
    """Borra un ticket de soporte y su historial. No se puede deshacer."""
    if id_ticket not in TICKETS:
        raise ToolError(f"No existe el ticket {id_ticket}. Usa buscar_tickets para encontrar su id, con el formato T-101.")
    del TICKETS[id_ticket]
    return f"Ticket {id_ticket} borrado."


if __name__ == "__main__":
    mcp.run()  # por stdio: un canal local, sin red
