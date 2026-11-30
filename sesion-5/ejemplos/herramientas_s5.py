"""El asistente de desarrollo de FotoNube: los datos del bloque 5.1.

FotoNube es una app de fotos ficticia del curso. Su repositorio, sus issues y sus pull requests también son ficticios.

Qué produce:
- datos/herramientas_s5.json, sin clave:
  - el esquema JSON que genera @tool para cada herramienta, con langchain 1.5.0;
  - los tokens de cada definición, contados con tiktoken y o200k_base;
  - un catálogo de 20 herramientas, para las cuentas de 2, 5 y 20 herramientas;
  - el texto real que devuelven las herramientas y los mensajes de error de ToolErrorMiddleware.
- datos/llamadas_reales_s5.json, con --en-vivo y la clave del curso:
  - el conteo exacto de tokens de Anthropic (count_tokens, que no cobra);
  - las llamadas reales de Claude Haiku 5.5: el mismo pedido con la descripción vaga y con la clara,
    la traza completa de una llamada, varias llamadas a la vez, ninguna, tool_choice, el modo estricto,
    las tres fallas y un error que dice qué hacer.
  Cada respuesta guarda su modelo, su fecha, sus tokens y su costo.

La clave se carga desde el archivo .env del curso con python-dotenv y nunca se imprime.

Uso, con las versiones del curso (langchain 1.5.0, langchain-core 1.8.0, langgraph 1.2.22, langchain-anthropic 1.7.10):
    python herramientas_s5.py            # sin clave: esquemas, tokens y errores con un modelo simulado
    python herramientas_s5.py --en-vivo  # además, las llamadas reales con Claude Haiku 5.5
"""
import argparse
import concurrent.futures
import json
import time
import unicodedata
from datetime import date, datetime
from pathlib import Path
from typing import Literal

import tiktoken
from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware, ToolErrorMiddleware
from langchain.tools import tool
from langchain_anthropic.chat_models import convert_to_anthropic_tool
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage

AQUI = Path(__file__).resolve().parent
RAIZ_CURSO = AQUI.parent.parent  # la carpeta «Agentes AI», donde vive el archivo .env
SALIDA = AQUI / "datos" / "herramientas_s5.json"
SALIDA_REAL = AQUI / "datos" / "llamadas_reales_s5.json"
ENC = tiktoken.get_encoding("o200k_base")
PRECIOS = {"entrada": 0.10, "salida": 0.50}  # Claude Haiku 5.5, USD por millón de tokens (Anexo G.1)
MODELO = "claude-haiku-5-5"
PARAMETROS = {"max_tokens": 512, "timeout": 60, "max_retries": 2}  # sin temperatura: Haiku 5.5 la rechaza

INSTRUCCIONES = (
    "Eres el asistente de desarrollo de FotoNube, una app de fotos. "
    "Usa las herramientas para consultar el repositorio. Responde en una o dos oraciones."
)

# ---------------------------------------------------------------- el repositorio ficticio de FotoNube
ISSUES = [
    {"numero": 231, "titulo": "La app se cierra al subir fotos desde la galería en Android 15", "estado": "cerrado"},
    {"numero": 229, "titulo": "Las miniaturas salen borrosas en pantallas de alta resolución", "estado": "abierto"},
    {"numero": 233, "titulo": "La sincronización con la nube se detiene con poca batería", "estado": "abierto"},
    {"numero": 235, "titulo": "Pedido: modo oscuro en toda la app", "estado": "abierto"},
    {"numero": 240, "titulo": "Notificaciones duplicadas al compartir un álbum", "estado": "abierto"},
    {"numero": 226, "titulo": "El visor de fotos no gira las imágenes verticales", "estado": "cerrado"},
]
PULL_REQUESTS = [
    {"numero": 241, "titulo": "Corrige el cierre al subir fotos desde la galería en Android 15", "estado": "fusionado", "fecha": "2026-11-12"},
    {"numero": 238, "titulo": "El visor de fotos carga las imágenes grandes por partes", "estado": "fusionado", "fecha": "2026-11-05"},
    {"numero": 236, "titulo": "Zoom con dos dedos en el visor de fotos", "estado": "fusionado", "fecha": "2026-10-28"},
    {"numero": 244, "titulo": "Modo oscuro en los ajustes", "estado": "abierto", "fecha": "2026-11-20"},
    {"numero": 247, "titulo": "Evita las notificaciones duplicadas al compartir un álbum", "estado": "abierto", "fecha": "2026-11-24"},
]
MAXIMO = 5  # una respuesta acotada: como máximo cinco resultados


def _sin_tildes(texto: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", texto.lower()) if unicodedata.category(c) != "Mn")


def _raices(texto: str) -> set:
    """Las raíces de las palabras de más de tres letras: sus cinco primeras letras, sin tildes."""
    return {p[:5] for p in _sin_tildes(texto).replace(",", " ").replace(".", " ").split() if len(p) > 3}


def _coincide(consulta: str, titulo: str) -> bool:
    """Coincide si el título tiene al menos el 60 % de las raíces de la consulta. Una consulta vacía coincide con todo."""
    buscadas = _raices(consulta)
    if not buscadas:
        return True
    return len(buscadas & _raices(titulo)) / len(buscadas) >= 0.6


def buscar(filas: list, consulta: str, estado: str) -> str:
    """Busca por palabras en el título y por estado. Devuelve una línea por resultado, como máximo cinco."""
    hallados = [f for f in filas if (estado == "todos" or f["estado"] == estado) and _coincide(consulta, f["titulo"])]
    if not hallados:
        return f"No encontré resultados sobre «{consulta}» con estado «{estado}»."
    lineas = [f"#{f['numero']} {f['titulo']} ({f['estado']}" + (f", {f['fecha']})" if "fecha" in f else ")") for f in hallados[:MAXIMO]]
    if len(hallados) > MAXIMO:
        lineas.append(f"Mostrando {MAXIMO} de {len(hallados)}. Usa una consulta más precisa.")
    return "\n".join(lineas)


# ---------------------------------------------------------------- las dos herramientas parecidas, en dos variantes
# Variante clara: dice cuándo usar cada una, y sus parámetros llevan nombre, tipo y valores permitidos.
@tool("buscar_issues")
def buscar_issues_clara(consulta: str, estado: Literal["abierto", "cerrado", "todos"] = "todos") -> str:
    """Busca issues del repositorio de FotoNube: los reportes de errores y los pedidos de funciones.
    Úsala para saber si alguien ya reportó un problema o pidió una función.
    No sirve para saber si un error ya se corrigió: para eso usa buscar_pull_requests."""
    return buscar(ISSUES, consulta, estado)


@tool("buscar_pull_requests")
def buscar_pull_requests_clara(consulta: str, estado: Literal["abierto", "fusionado", "todos"] = "todos") -> str:
    """Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.
    Úsala para saber si un error ya se corrigió o qué cambió en el código.
    Un arreglo existe cuando su pull request está fusionado."""
    return buscar(PULL_REQUESTS, consulta, estado)


# Variante vaga: la misma descripción para las dos, un parámetro «q» y un estado de texto libre.
@tool("buscar_issues")
def buscar_issues_vaga(q: str, estado: str = "") -> str:
    """Busca en el repositorio."""
    return buscar(ISSUES, q, estado or "todos")


@tool("buscar_pull_requests")
def buscar_pull_requests_vaga(q: str, estado: str = "") -> str:
    """Busca en el repositorio."""
    return buscar(PULL_REQUESTS, q, estado or "todos")


# Variante vaga con un buen mensaje de error: el error dice qué valores acepta el parámetro.
@tool("buscar_pull_requests")
def buscar_pull_requests_con_error_util(q: str, estado: str = "") -> str:
    """Busca en el repositorio."""
    permitidos = ("abierto", "fusionado", "todos")
    if estado and estado not in permitidos:
        raise ValueError(f"estado debe ser «abierto», «fusionado» o «todos». Recibí «{estado}».")
    return buscar(PULL_REQUESTS, q, estado or "todos")


VARIANTES = {
    "vaga": [buscar_issues_vaga, buscar_pull_requests_vaga],
    "clara": [buscar_issues_clara, buscar_pull_requests_clara],
}

# ---------------------------------------------------------------- un catálogo de 20 herramientas, para las cuentas
# Son las herramientas que podría tener un asistente de desarrollo. Solo se usan sus definiciones.


@tool
def ver_issue(numero_issue: int) -> str:
    """Muestra un issue completo de FotoNube: su descripción, sus etiquetas y sus comentarios."""
    return ""


@tool
def ver_pull_request(numero_pr: int) -> str:
    """Muestra un pull request de FotoNube: su descripción, sus archivos cambiados y su revisión."""
    return ""


@tool
def buscar_commits(consulta: str, rama: str = "main") -> str:
    """Busca commits por las palabras de su mensaje, en una rama del repositorio."""
    return ""


@tool
def leer_archivo(ruta: str, rama: str = "main") -> str:
    """Lee un archivo del repositorio, como app/visor.py. Devuelve como máximo 200 líneas."""
    return ""


@tool
def buscar_en_codigo(texto: str, extension: str = "") -> str:
    """Busca un texto en el código del repositorio. Devuelve la ruta y la línea de cada coincidencia."""
    return ""


@tool
def listar_ramas() -> str:
    """Lista las ramas del repositorio, con la fecha de su último commit."""
    return ""


@tool
def estado_pruebas(rama: str = "main") -> str:
    """Dice si las pruebas automáticas pasan en una rama, y cuáles fallan."""
    return ""


@tool
def ver_registro_pruebas(id_ejecucion: int, lineas: int = 50) -> str:
    """Muestra las últimas líneas del registro de una ejecución de las pruebas automáticas."""
    return ""


@tool
def listar_versiones(limite: int = 5) -> str:
    """Lista las versiones publicadas de la app, de la más reciente a la más antigua."""
    return ""


@tool
def version_instalada(paquete: str) -> str:
    """Devuelve la versión instalada de un paquete de FotoNube."""
    return ""


@tool
def ultima_version(paquete: str) -> str:
    """Devuelve la última versión publicada de un paquete."""
    return ""


@tool
def buscar_documentacion(consulta: str) -> str:
    """Busca en la documentación interna del equipo de FotoNube. Devuelve el título y un resumen de cada página."""
    return ""


@tool
def crear_issue(titulo: str, descripcion: str, etiquetas: list[str] | None = None) -> str:
    """Crea un issue nuevo en el repositorio de FotoNube. Úsala solo si nadie reportó ya el problema."""
    return ""


@tool
def comentar_issue(numero_issue: int, comentario: str) -> str:
    """Agrega un comentario a un issue. Todo el equipo lo ve."""
    return ""


@tool
def asignar_issue(numero_issue: int, persona: str) -> str:
    """Asigna un issue a una persona del equipo, por su usuario."""
    return ""


@tool
def etiquetar_issue(numero_issue: int, etiquetas: list[str]) -> str:
    """Agrega etiquetas a un issue, como «error» o «móvil»."""
    return ""


@tool
def cerrar_issue(numero_issue: int, motivo: Literal["resuelto", "duplicado", "no_se_reproduce"]) -> str:
    """Cierra un issue con su motivo. Se puede reabrir."""
    return ""


@tool
def fusionar_pull_request(numero_pr: int, metodo: Literal["merge", "squash", "rebase"] = "squash") -> str:
    """Fusiona un pull request aprobado en la rama principal. No se puede deshacer sin otro pull request."""
    return ""


CATALOGO = [
    buscar_issues_clara, buscar_pull_requests_clara, ver_issue, ver_pull_request, buscar_commits,
    leer_archivo, buscar_en_codigo, listar_ramas, estado_pruebas, ver_registro_pruebas,
    listar_versiones, version_instalada, ultima_version, buscar_documentacion, crear_issue,
    comentar_issue, asignar_issue, etiquetar_issue, cerrar_issue, fusionar_pull_request,
]
ESCRITURA = {"crear_issue", "comentar_issue", "asignar_issue", "etiquetar_issue", "cerrar_issue", "fusionar_pull_request"}


# ---------------------------------------------------------------- utilidades
def definicion(h) -> dict:
    """La definición que recibe la API de Claude, generada por LangChain a partir de @tool."""
    return convert_to_anthropic_tool(h)


def texto_definicion(h) -> str:
    """El texto que se cuenta: la definición en JSON compacto. Los programas cuentan el mismo texto."""
    return json.dumps(definicion(h), ensure_ascii=False, separators=(",", ":"))


def tokens(texto: str) -> int:
    return len(ENC.encode(texto))


def costo(entrada: int, salida: int) -> float:
    return round((entrada * PRECIOS["entrada"] + salida * PRECIOS["salida"]) / 1e6, 8)


def texto_de(mensaje) -> str:
    t = mensaje.text
    return t if isinstance(t, str) else str(t)


# ---------------------------------------------------------------- un modelo simulado, para correr sin clave
class ModeloSimulado(GenericFakeChatModel):
    """Modelo simulado de LangChain: devuelve mensajes escritos a mano. bind_tools devuelve el mismo modelo."""

    def bind_tools(self, tools, **kwargs):
        return self


def mensajes_de(resultado) -> list:
    """La traza de un agente como lista de diccionarios legibles."""
    salida = []
    for m in resultado["messages"]:
        d = {"tipo": m.type, "texto": texto_de(m)}
        if m.type == "ai":
            d["llamadas"] = [{"name": c["name"], "args": c["args"], "id": c.get("id")} for c in m.tool_calls]
            uso = m.usage_metadata or {}
            d["tokens_entrada"] = int(uso.get("input_tokens", 0))
            d["tokens_salida"] = int(uso.get("output_tokens", 0))
            d["stop_reason"] = (m.response_metadata or {}).get("stop_reason")
        if m.type == "tool":
            d["tool_call_id"] = m.tool_call_id
            d["status"] = m.status
            d["nombre"] = m.name
        salida.append(d)
    return salida


# ---------------------------------------------------------------- las tres fallas
def lento() -> str:
    time.sleep(3)
    return "nunca llega a tiempo"


@tool("buscar_issues")
def buscar_issues_falla(consulta: str, estado: Literal["abierto", "cerrado", "todos"] = "todos") -> str:
    """Busca issues del repositorio de FotoNube: los reportes de errores y los pedidos de funciones."""
    raise ConnectionError("El servidor del repositorio no respondió.")


@tool("buscar_pull_requests")
def buscar_pull_requests_demora(consulta: str, estado: Literal["abierto", "fusionado", "todos"] = "todos") -> str:
    """Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados."""
    with concurrent.futures.ThreadPoolExecutor(max_workers=1) as ejecutor:
        return ejecutor.submit(lento).result(timeout=1.0)  # tiempo de espera agotado: TimeoutError


ISSUES_CERRADOS = [{"numero": 1000 + i, "titulo": f"Issue cerrado número {i}", "estado": "cerrado"} for i in range(1, 1241)]


@tool("buscar_issues")
def buscar_issues_enorme(consulta: str, estado: Literal["abierto", "cerrado", "todos"] = "todos") -> str:
    """Busca issues del repositorio de FotoNube: los reportes de errores y los pedidos de funciones."""
    filas = [f for f in ISSUES_CERRADOS if estado in ("todos", "cerrado")]
    lineas = [f"#{f['numero']} {f['titulo']} ({f['estado']})" for f in filas[:MAXIMO]]
    if len(filas) > MAXIMO:
        lineas.append(f"Mostrando {MAXIMO} de {len(filas)}. Usa una consulta más precisa o filtra por estado.")
    return "\n".join(lineas)


def al_fallar(exc: Exception, request) -> str:
    """Convierte la excepción en un mensaje para el modelo. Nombra el tipo de error y dice qué hacer."""
    nombre = request.tool_call["name"]
    if isinstance(exc, TimeoutError):
        return f"{nombre} no respondió a tiempo (TimeoutError). Informa la demora al usuario. No inventes un resultado."
    if isinstance(exc, ValueError):
        return f"{nombre} rechazó los argumentos: {exc} Corrige los argumentos y vuelve a intentarlo."
    return f"{nombre} falló ({type(exc).__name__}). Informa el error al usuario. No inventes un resultado."


FALLAS = [
    {"id": "error", "titulo": "Un error", "pedido": "¿Hay issues abiertos sobre la sincronización con la nube?",
     "herramientas": [buscar_issues_falla, buscar_pull_requests_clara],
     "guion": [
         AIMessage(content="", tool_calls=[{"name": "buscar_issues", "args": {"consulta": "sincronización nube", "estado": "abierto"}, "id": "sim-1"}]),
         AIMessage(content="No pude consultar los issues: el servidor del repositorio no respondió. Intenta de nuevo en unos minutos."),
     ]},
    {"id": "demora", "titulo": "Una demora", "pedido": "¿Qué cambios ya fusionados tocaron el visor de fotos?",
     "herramientas": [buscar_issues_clara, buscar_pull_requests_demora],
     "guion": [
         AIMessage(content="", tool_calls=[{"name": "buscar_pull_requests", "args": {"consulta": "visor de fotos", "estado": "fusionado"}, "id": "sim-2"}]),
         AIMessage(content="La búsqueda de pull requests no respondió a tiempo. No puedo confirmar qué cambios tocaron el visor."),
     ]},
    {"id": "enorme", "titulo": "Un resultado enorme", "pedido": "Muéstrame los issues cerrados.",
     "herramientas": [buscar_issues_enorme, buscar_pull_requests_clara],
     "guion": [
         AIMessage(content="", tool_calls=[{"name": "buscar_issues", "args": {"consulta": "", "estado": "cerrado"}, "id": "sim-3"}]),
         AIMessage(content="Hay 1 240 issues cerrados; aquí van los cinco primeros. ¿Buscas uno en particular?"),
     ]},
]


def correr_falla(falla: dict, modelo) -> dict:
    agente = create_agent(modelo, tools=falla["herramientas"], system_prompt=INSTRUCCIONES,
                          middleware=[ToolErrorMiddleware(al_fallar), ModelCallLimitMiddleware(run_limit=4)])
    inicio = time.perf_counter()
    resultado = agente.invoke({"messages": [{"role": "user", "content": falla["pedido"]}]})
    return {"id": falla["id"], "titulo": falla["titulo"], "pedido": falla["pedido"],
            "latencia_s": round(time.perf_counter() - inicio, 2), "mensajes": mensajes_de(resultado)}


# ---------------------------------------------------------------- sin clave: esquemas, tokens, cuentas y errores
def datos_sin_clave() -> dict:
    defs = {}
    for variante, hs in VARIANTES.items():
        defs[variante] = [{"nombre": h.name, "descripcion": h.description, "definicion": definicion(h),
                           "texto": texto_definicion(h), "tokens_o200k": tokens(texto_definicion(h))} for h in hs]
    catalogo = [{"nombre": h.name, "escritura": h.name in ESCRITURA, "texto": texto_definicion(h),
                 "tokens_o200k": tokens(texto_definicion(h))} for h in CATALOGO]
    cuentas = {}
    for n in (2, 5, 20):
        t = sum(c["tokens_o200k"] for c in catalogo[:n])
        cuentas[str(n)] = {"tokens_o200k": t, "costo_por_llamada_usd": costo(t, 0), "costo_mil_llamadas_usd": round(costo(t, 0) * 1000, 4)}
    resultados = {
        "buscar_pull_requests(visor de fotos, fusionado)": buscar_pull_requests_clara.invoke({"consulta": "visor de fotos", "estado": "fusionado"}),
        "buscar_pull_requests(visor de fotos, merged)": buscar_pull_requests_vaga.invoke({"q": "visor de fotos", "estado": "merged"}),
        "buscar_issues(modo oscuro, todos)": buscar_issues_clara.invoke({"consulta": "modo oscuro", "estado": "todos"}),
    }
    fallas = [correr_falla({**f}, ModeloSimulado(messages=iter(f["guion"]))) for f in FALLAS]
    for f in fallas:
        f["modo"] = "simulado"
    # El decorador y el esquema, para el programa «Del decorador al esquema».
    h = buscar_pull_requests_clara
    decorador = {"nombre": h.name, "descripcion": h.description, "args": h.args, "definicion": definicion(h),
                 "texto": texto_definicion(h), "tokens_o200k": tokens(texto_definicion(h)),
                 "tokens_o200k_descripcion": tokens(h.description),
                 "tokens_o200k_esquema": tokens(json.dumps(definicion(h)["input_schema"], ensure_ascii=False, separators=(",", ":")))}
    return {"fecha": date.today().isoformat(), "instrucciones": INSTRUCCIONES, "precios_usd_millon": PRECIOS,
            "tokenizer": "tiktoken 0.14.0, o200k_base", "versiones": versiones(), "definiciones": defs, "catalogo": catalogo,
            "cuentas": cuentas, "resultados": resultados, "fallas_simuladas": fallas, "decorador": decorador,
            "issues": ISSUES, "pull_requests": PULL_REQUESTS}


def versiones() -> dict:
    import importlib.metadata as md
    return {p: md.version(p) for p in ("langchain", "langchain-core", "langgraph", "langchain-anthropic", "tiktoken")}


# ---------------------------------------------------------------- con clave: conteos exactos y llamadas reales
def cargar_clave() -> str:
    from dotenv import dotenv_values
    clave = dotenv_values(RAIZ_CURSO / ".env").get("ANTHROPIC_API_KEY")
    if not clave:
        raise SystemExit("No encontré ANTHROPIC_API_KEY en el archivo .env del curso.")
    return clave


def conteos_anthropic(clave: str) -> dict:
    """Tokens exactos con el conteo de Anthropic, que no cobra. La diferencia entre dos conteos aísla cada pieza."""
    import anthropic
    cli = anthropic.Anthropic(api_key=clave)
    mensajes = [{"role": "user", "content": "¿Qué cambios ya fusionados tocaron el visor de fotos?"}]

    def contar(tools=None, choice=None):
        kw = {"model": MODELO, "system": INSTRUCCIONES, "messages": mensajes}
        if tools:
            kw["tools"] = tools
        if choice:
            kw["tool_choice"] = choice
        return cli.messages.count_tokens(**kw).input_tokens

    base = contar()
    defs = [definicion(h) for h in CATALOGO]
    acumulado, marginal = [], []
    previo = base
    for k in range(1, len(defs) + 1):
        n = contar(defs[:k])
        acumulado.append(n)
        marginal.append(n - previo)
        previo = n
    # El costo fijo de usar herramientas: con una sola herramienta, menos su definición medida al final de la lista.
    ultima_al_final = contar(defs[1:] + defs[:1]) - contar(defs[1:])
    sistema_auto = acumulado[0] - base - ultima_al_final
    claras = contar([definicion(h) for h in VARIANTES["clara"]])
    vagas = contar([definicion(h) for h in VARIANTES["vaga"]])
    con_any = contar(defs[:2], {"type": "any"})
    con_tool = contar(defs[:2], {"type": "tool", "name": "buscar_issues"})
    return {"modelo": MODELO, "fecha": date.today().isoformat(), "sin_herramientas": base, "acumulado": acumulado,
            "sistema_por_usar_herramientas": {"auto": sistema_auto, "any": sistema_auto + con_any - acumulado[1],
                                              "tool": sistema_auto + con_tool - acumulado[1]},
            "definiciones_catalogo": [{"nombre": h.name, "tokens": m} for h, m in zip(CATALOGO, [ultima_al_final] + marginal[1:])],
            "dos_claras": claras - base, "dos_vagas": vagas - base,
            "por_numero": {str(n): acumulado[n - 1] - base for n in (2, 5, 20)}}


def una_llamada(modelo, pedido: str, etiqueta: str, intento: int = 1) -> dict:
    inicio = time.perf_counter()
    r = modelo.invoke([{"role": "system", "content": INSTRUCCIONES}, {"role": "user", "content": pedido}])
    uso = r.usage_metadata or {}
    e, s = int(uso.get("input_tokens", 0)), int(uso.get("output_tokens", 0))
    return {"etiqueta": etiqueta, "pedido": pedido, "intento": intento, "fecha": datetime.now().isoformat(timespec="seconds"),
            "llamadas": [{"name": c["name"], "args": c["args"], "id": c.get("id")} for c in r.tool_calls],
            "texto": texto_de(r), "stop_reason": (r.response_metadata or {}).get("stop_reason"),
            "tokens_entrada": e, "tokens_salida": s, "costo_usd": costo(e, s), "latencia_s": round(time.perf_counter() - inicio, 2)}


def llamadas_reales(clave: str) -> dict:
    from langchain_anthropic import ChatAnthropic
    base = ChatAnthropic(model=MODELO, api_key=clave, **PARAMETROS)
    reales = {"modelo": MODELO, "fecha": date.today().isoformat(), "modo": "en_vivo", "parametros": PARAMETROS,
              "instrucciones": INSTRUCCIONES}
    principal = "¿Qué cambios ya fusionados tocaron el visor de fotos?"
    # 1. Dos descripciones, dos decisiones: el mismo pedido, cinco veces con cada variante.
    reales["dos_descripciones"] = [una_llamada(base.bind_tools(VARIANTES[v]), principal, v, k + 1)
                                   for v in ("vaga", "clara") for k in range(5)]
    # 2. Un pedido ambiguo: ¿issue o pull request?
    ambiguo = "¿Ya se corrigió el cierre de la app al subir fotos desde la galería?"
    reales["ambiguo"] = [una_llamada(base.bind_tools(VARIANTES[v]), ambiguo, v, k + 1) for v in ("vaga", "clara") for k in range(3)]
    # 3. Varias o ninguna, tool_choice, sin llamadas en paralelo y el modo estricto.
    claras = VARIANTES["clara"]
    reales["varias"] = una_llamada(base.bind_tools(claras), "Busca todo lo que haya sobre el modo oscuro.", "auto")
    reales["sin_paralelo"] = una_llamada(base.bind_tools(claras, parallel_tool_calls=False), "Busca todo lo que haya sobre el modo oscuro.", "parallel_tool_calls=False")
    reales["ninguna"] = una_llamada(base.bind_tools(claras), "¿Qué es un pull request?", "auto")
    reales["tool_choice_any"] = una_llamada(base.bind_tools(claras, tool_choice="any"), "¿Qué es un pull request?", "tool_choice=any")
    reales["tool_choice_tool"] = una_llamada(base.bind_tools(claras, tool_choice="buscar_issues"), "¿Qué es un pull request?", "tool_choice=buscar_issues")
    reales["estricto"] = una_llamada(base.bind_tools(claras, strict=True), principal, "strict=True")
    # 4. La traza completa de una llamada: el programa ejecuta la herramienta y el resultado vuelve al modelo.
    agente = create_agent(base, tools=claras, system_prompt=INSTRUCCIONES, middleware=[ModelCallLimitMiddleware(run_limit=4)])
    inicio = time.perf_counter()
    resultado = agente.invoke({"messages": [{"role": "user", "content": principal}]})
    reales["traza"] = {"pedido": principal, "latencia_s": round(time.perf_counter() - inicio, 2), "mensajes": mensajes_de(resultado)}
    # 5. Un error que dice qué hacer: la herramienta vaga valida su estado y explica los valores permitidos.
    agente = create_agent(base, tools=[buscar_issues_vaga, buscar_pull_requests_con_error_util], system_prompt=INSTRUCCIONES,
                          middleware=[ToolErrorMiddleware(al_fallar), ModelCallLimitMiddleware(run_limit=4)])
    resultado = agente.invoke({"messages": [{"role": "user", "content": principal}]})
    reales["error_util"] = {"pedido": principal, "mensajes": mensajes_de(resultado)}
    # 6. Las tres fallas, con el modelo real.
    reales["fallas"] = [correr_falla(f, base) for f in FALLAS]
    for f in reales["fallas"]:
        f["modo"] = "en_vivo"
    # Totales
    todas = []
    for v in reales.values():
        if isinstance(v, list):
            todas += [x for x in v if isinstance(x, dict) and "tokens_entrada" in x]
        elif isinstance(v, dict) and "tokens_entrada" in v:
            todas.append(v)
    trazas = [reales["traza"], reales["error_util"]] + reales["fallas"]
    ent = sum(x["tokens_entrada"] for x in todas) + sum(m.get("tokens_entrada", 0) for t in trazas for m in t["mensajes"])
    sal = sum(x["tokens_salida"] for x in todas) + sum(m.get("tokens_salida", 0) for t in trazas for m in t["mensajes"])
    reales["total"] = {"tokens_entrada": ent, "tokens_salida": sal, "costo_usd": costo(ent, sal)}
    return reales


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--en-vivo", action="store_true", help="pide las llamadas reales a Claude Haiku 5.5 con la clave del curso")
    args = parser.parse_args()
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    datos = datos_sin_clave()
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Listo: {SALIDA.name}. Dos herramientas claras: {sum(d['tokens_o200k'] for d in datos['definiciones']['clara'])} tokens o200k.")
    if args.en_vivo:
        clave = cargar_clave()
        reales = {"conteos": conteos_anthropic(clave)}
        reales.update(llamadas_reales(clave))
        SALIDA_REAL.write_text(json.dumps(reales, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"Listo: {SALIDA_REAL.name}. Costo total: USD {reales['total']['costo_usd']:.5f}.")


if __name__ == "__main__":
    main()
