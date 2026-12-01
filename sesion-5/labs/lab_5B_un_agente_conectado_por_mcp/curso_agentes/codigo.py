"""El código que el estudiante lee en las celdas de los laboratorios de la sesión 5.

Cada texto es una celda del notebook, igual letra por letra. grabar.py ejecuta los mismos textos para grabar.
Así las herramientas, los agentes y los mensajes del notebook son idénticos a los de la grabación, y cada llamada
encuentra su respuesta grabada. Si cambias una de estas celdas en el notebook, en modo grabado esa llamada
queda sin grabación, y el notebook lo dice.

Lo que cada texto necesita en su espacio de nombres:
- los del 5A: ca, modelo, config, INSTRUCCIONES, REPOSITORIO, ISSUES, PULL_REQUESTS, ARCHIVO_CERRADOS, COMMITS y,
  en casa, DESCRIPCION_COMMITS;
- los del 5B: ca, modelo, config, INSTRUCCIONES, MESA, mesa, registro, SOLO_LECTURA y, en casa, ACTIVAR.
Las celdas del 5B usan await: en un notebook funciona directo; desde un script, con ejecutar_async.
"""
import ast
import inspect

from .repositorio import CLARA, codigo_variante

# ================================================================ Laboratorio 5A
HERRAMIENTAS_5A = (
    "# Las dos herramientas del asistente, en su versión clara: funciones de Python con la marca @tool\n"
    "from typing import Literal\n\n"
    "from langchain.tools import tool\n\n\n" + codigo_variante(CLARA)
)

LLAMADA_5A = r'''# El código de la diapositiva 7 del bloque 5.1: el modelo, con las dos herramientas, propone una llamada
from langchain_core.messages import HumanMessage, SystemMessage

instrucciones = SystemMessage(content=INSTRUCCIONES)
pedido = HumanMessage(content="¿Qué cambios ya fusionados tocaron el visor de fotos?")
modelo_con_herramientas = modelo.bind_tools([buscar_issues, buscar_pull_requests])
respuesta = modelo_con_herramientas.invoke([instrucciones, pedido])
print("tool_calls:", respuesta.tool_calls)
print("stop_reason:", respuesta.response_metadata.get("stop_reason"))'''

EJECUTAR_5A = r'''# Tu código ejecuta cada llamada que propuso el modelo y le devuelve el resultado, con el mismo id
from langchain_core.messages import ToolMessage

herramientas_por_nombre = {"buscar_issues": buscar_issues, "buscar_pull_requests": buscar_pull_requests}
mensajes = [instrucciones, pedido, respuesta]
for llamada in respuesta.tool_calls:
    resultado = herramientas_por_nombre[llamada["name"]].invoke(llamada["args"])
    mensajes.append(ToolMessage(content=resultado, tool_call_id=llamada["id"], name=llamada["name"]))
    print(f"{llamada['name']}({llamada['args']}) →\n{resultado}\n")
if respuesta.tool_calls:
    final = modelo_con_herramientas.invoke(mensajes)   # el modelo lee los resultados y responde
    print("Respuesta final:", final.text)
    print("stop_reason:", final.response_metadata.get("stop_reason"))
else:
    print("El modelo respondió sin pedir herramientas:", respuesta.text)'''

AGENTE_5A = r'''# El mismo ciclo, hecho por create_agent, con un límite de llamadas al modelo, como en el Laboratorio 4A
from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware

agente = create_agent(
    model=modelo,
    system_prompt=INSTRUCCIONES,
    tools=[buscar_issues, buscar_pull_requests],
    middleware=[ModelCallLimitMiddleware(run_limit=REPOSITORIO["limite"])],
)'''

FALLAS_5A = r'''# Tres versiones que fallan, con el mismo nombre y la misma descripción que las de la sección 2.2
import time
from concurrent.futures import ThreadPoolExecutor


@tool("buscar_issues", description=buscar_issues.description)
def buscar_issues_caida(consulta: str, estado: Literal["abierto", "cerrado", "todos"] = "todos") -> str:
    raise ConnectionError("El servidor del repositorio no respondió.")


# Una búsqueda lenta: la tarea tarda 1.5 segundos, pero la herramienta solo espera medio segundo.
# Al pasar ese tiempo, result(...) lanza TimeoutError: la demora se vuelve un error que el agente debe manejar
@tool("buscar_pull_requests", description=buscar_pull_requests.description)
def buscar_pull_requests_lenta(consulta: str, estado: Literal["abierto", "fusionado", "todos"] = "todos") -> str:
    with ThreadPoolExecutor(max_workers=1) as espera:
        tarea = espera.submit(time.sleep, 1.5)   # la búsqueda lenta, en otro hilo
        return tarea.result(timeout=0.5)          # espera medio segundo, como máximo


@tool("buscar_issues", description=buscar_issues.description)
def buscar_issues_enorme(consulta: str, estado: Literal["abierto", "cerrado", "todos"] = "todos") -> str:
    return ca.buscar(ARCHIVO_CERRADOS, consulta, estado)   # 1 240 issues cerrados: devuelve cinco y avisa


# Lo que lee el modelo cuando una herramienta falla: el tipo de error y qué hacer
def al_fallar(error, solicitud):
    nombre = solicitud.tool_call["name"]
    if isinstance(error, TimeoutError):
        return f"{nombre} no respondió a tiempo (TimeoutError). Informa la demora al usuario. No inventes un resultado."
    return f"{nombre} falló ({type(error).__name__}). Informa el error al usuario. No inventes un resultado."'''

ERROR_UTIL_5A = r'''# La herramienta vaga de pull requests, ahora con un error que dice qué valores acepta estado
@tool("buscar_pull_requests", description="Busca en el repositorio.")
def buscar_pull_requests_revisa(q: str, estado: str = "") -> str:
    if estado and estado not in ("abierto", "fusionado", "todos"):
        raise ValueError(f"estado debe ser «abierto», «fusionado» o «todos». Recibí «{estado}».")
    return ca.buscar(PULL_REQUESTS, q, estado or "todos")


# Dos formas de contarle el error al modelo: una genérica y una que dice qué hacer
def error_generico(error, solicitud):
    return "La búsqueda falló."


def error_util(error, solicitud):
    return f"{solicitud.tool_call['name']} rechazó los argumentos: {error} Corrige los argumentos y vuelve a intentarlo."'''

COMMITS_5A = r'''# La tercera herramienta, con la descripción que armaste con piezas
@tool(description=DESCRIPCION_COMMITS)
def buscar_commits(consulta: str = "", rama: str = "main") -> str:
    return ca.buscar_commits(COMMITS, consulta, rama)


# El agente de casa: las dos herramientas claras y la tercera
agente_casa = create_agent(
    model=modelo,
    system_prompt=INSTRUCCIONES,
    tools=[buscar_issues, buscar_pull_requests, buscar_commits],
    middleware=[ModelCallLimitMiddleware(run_limit=REPOSITORIO["limite"])],
)'''

IMPORTACIONES_5A = r'''from typing import Literal

from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware, ToolErrorMiddleware
from langchain.tools import tool'''

# ================================================================ Laboratorio 5B
SERVIDOR_5B = r'''# El servidor MCP de la mesa de ayuda, con FastMCP, como en la diapositiva 13 del bloque 5.2
from typing import Literal

from fastmcp import FastMCP
from fastmcp.exceptions import ToolError

mcp = FastMCP("mesa-de-ayuda", middleware=[registro])   # registro anota cada mensaje JSON-RPC


@mcp.tool(annotations={"readOnlyHint": True, "openWorldHint": False})
def buscar_tickets(texto: str, estado: Literal["abierto", "cerrado", "todos"] = "abierto") -> str:
    """Busca tickets de soporte de FotoNube por texto y estado. Devuelve su id, su título y su estado."""
    return mesa.buscar(texto, estado)


@mcp.tool(annotations={"readOnlyHint": False, "destructiveHint": False, "openWorldHint": False})
def comentar_ticket(id_ticket: str, comentario: str) -> str:
    """Agrega un comentario a un ticket de soporte, como T-102. El cliente ve el comentario."""
    if not mesa.existe(id_ticket):
        raise ToolError(f"No existe el ticket {id_ticket}. Usa buscar_tickets para encontrar su id, con el formato T-101.")
    return mesa.comentar(id_ticket, comentario)


@mcp.tool(annotations={"readOnlyHint": False, "destructiveHint": True, "idempotentHint": True, "openWorldHint": False})
def borrar_ticket(id_ticket: str) -> str:
    """Borra un ticket de soporte y su historial. No se puede deshacer."""
    if not mesa.existe(id_ticket):
        raise ToolError(f"No existe el ticket {id_ticket}. Usa buscar_tickets para encontrar su id, con el formato T-101.")
    return mesa.borrar(id_ticket)


mcp.disable(names={"borrar_ticket"})   # escrita, pero apagada: la activas en la sección 7'''

CLIENTE_5B = r'''# El cliente, como en la diapositiva 14: MCPAdapter convierte las herramientas del servidor en herramientas de LangChain
from langchain.mcp import MCPAdapter   # en beta: avisa con LangChainBetaWarning

async with MCPAdapter(mcp) as adaptador:          # el servidor corre en el mismo proceso, sin red
    herramientas = await adaptador.list_tools()   # server/discover y tools/list
print([h.name for h in herramientas])'''

CAIDO_5B = r'''# Un servidor que no responde: una dirección de esta máquina donde no escucha ningún servidor
direccion = ca.direccion_sin_servidor()
error_caido = None
try:
    async with MCPAdapter(direccion) as adaptador_caido:
        await adaptador_caido.list_tools()
except Exception as error:
    error_caido = ca.explicar_error_mcp(error)
print("El cliente reporta el fallo:", error_caido)'''

FILTRO_5B = r'''# El mínimo privilegio, como en la diapositiva 18: solo las herramientas que el servidor marca como de lectura
lectura = [h for h in herramientas if h.metadata["mcp"]["tool"].get("annotations", {}).get("read_only_hint")]
herramientas_agente = lectura if SOLO_LECTURA else herramientas
print("El agente ve:", [h.name for h in herramientas_agente])'''

AGENTE_5B = r'''# El agente de la mesa de ayuda: el mismo create_agent de la sesión 4, con las herramientas que trajo MCP
from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware

agente = create_agent(
    model=modelo,
    system_prompt=INSTRUCCIONES,
    tools=herramientas_agente,
    middleware=[ModelCallLimitMiddleware(run_limit=MESA["limite"])],
)'''

ACTIVAR_5B = r'''# Activa en el servidor las herramientas que escribiste en ACTIVAR, y vuelve a descubrirlas
if ACTIVAR:
    mcp.enable(names=set(ACTIVAR))
async with MCPAdapter(mcp) as adaptador:
    herramientas = await adaptador.list_tools()
print("El servidor expone:", [h.name for h in herramientas])'''

IMPORTACIONES_5B = r'''from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware'''


def ejecutar(texto: str, espacio: dict) -> dict:
    """Ejecuta un texto de código en un espacio de nombres. Lo usa grabar.py para repetir las celdas."""
    exec(compile(texto, "<celda>", "exec"), espacio)  # noqa: S102 — el texto es código del propio curso
    return espacio


async def ejecutar_async(texto: str, espacio: dict) -> dict:
    """Ejecuta una celda que usa await, como lo hace un notebook. Lo usa grabar.py con las celdas del 5B."""
    codigo = compile(texto, "<celda>", "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    resultado = eval(codigo, espacio)  # noqa: S307 — el texto es código del propio curso
    if inspect.iscoroutine(resultado):
        await resultado
    return espacio
