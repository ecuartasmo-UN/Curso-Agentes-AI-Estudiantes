"""El código que el estudiante lee en las celdas de los laboratorios de la sesión 4.

Cada texto es una celda del notebook, igual letra por letra. grabar.py ejecuta los mismos textos para grabar.
Así las herramientas, los nodos y los mensajes del notebook son idénticos a los de la grabación, y cada llamada
encuentra su respuesta grabada. Si cambias una de estas celdas en el notebook, en modo grabado esa llamada
queda sin grabación, y el notebook lo dice.

Lo que cada texto necesita en su espacio de nombres:
- HERRAMIENTAS_4A, CAIDA_4A y OCUPADA_4A: tool y DEPENDENCIAS;
- ESTADO_4B, NODOS_4B, GRAFO_4B, HERRAMIENTAS_4B, AGENTE_4B y DIRECTO_4B: ca, modelo, PROMPTS, CATEGORIAS,
  EQUIPOS, PROBLEMAS y las importaciones de LangChain y LangGraph;
- los de la plantilla: lo mismo, con los datos de la plantilla.
"""

# ================================================================ Laboratorio 4A
HERRAMIENTAS_4A = r'''# Las dos herramientas del agente: funciones de Python con la marca @tool
from langchain.tools import tool


@tool
def version_instalada(paquete: str) -> str:
    """Devuelve la versión de un paquete que usa FotoNube hoy."""
    nombre = paquete.strip().lower()
    if nombre in DEPENDENCIAS:
        return f"{nombre} {DEPENDENCIAS[nombre]['instalada']}"
    return f"No encontré el paquete «{paquete}»."


@tool
def ultima_version(paquete: str) -> str:
    """Devuelve la última versión publicada de un paquete."""
    nombre = paquete.strip().lower()
    if nombre in DEPENDENCIAS:
        return f"{nombre} {DEPENDENCIAS[nombre]['ultima']}"
    return f"No encontré el paquete «{paquete}»."'''

CAIDA_4A = r'''# Otra ultima_version, con el mismo nombre y la misma descripción, que siempre falla
@tool("ultima_version")
def ultima_version_caida(paquete: str) -> str:
    """Devuelve la última versión publicada de un paquete."""
    raise ConnectionError("El registro de paquetes no responde.")'''

OCUPADA_4A = r'''# Otra ultima_version que nunca consigue el dato: el registro siempre está ocupado
@tool("ultima_version")
def ultima_version_ocupada(paquete: str) -> str:
    """Devuelve la última versión publicada de un paquete."""
    return "El registro no respondió. Intenta de nuevo."'''

AGENTE_4A = r'''# El agente en seis líneas, como en la diapositiva 14 del bloque 4.1
agente = create_agent(
    model=modelo,
    system_prompt=INSTRUCCIONES,
    tools=[version_instalada, ultima_version],
    checkpointer=InMemorySaver(),
)'''

STREAM_4A = r'''# El código de la diapositiva 19: la traza paso a paso, los pasos guardados y el grafo
import uuid

pedido = {"messages": [{"role": "user", "content": "¿Está al día visorpix?"}]}
hilo = {"configurable": {"thread_id": "fotonube-" + uuid.uuid4().hex[:6]}}  # un nombre nuevo: una conversación nueva
for paso in agente.stream(pedido, hilo, stream_mode="updates"):
    print(list(paso))  # ['model'], ['tools'], ['model'] ...
pasos_guardados = list(agente.get_state_history(hilo))
print(len(pasos_guardados), "estados guardados por el checkpointer")
print(agente.get_graph().draw_mermaid())'''

FALLA_SIN_4A = r'''# El agente con la herramienta que falla, sin middleware de errores
agente_sin_middleware = create_agent(
    model=modelo,
    system_prompt=INSTRUCCIONES,
    tools=[version_instalada, ultima_version_caida],
)'''

FALLA_CON_4A = r'''# Lo que lee el modelo cuando una herramienta falla
def avisar_error(error, solicitud):
    return f"Error de la herramienta: {error}"


# El mismo agente, con ToolErrorMiddleware: el error vuelve al modelo como un mensaje
agente_con_middleware = create_agent(
    model=modelo,
    system_prompt=INSTRUCCIONES,
    tools=[version_instalada, ultima_version_caida],
    middleware=[ToolErrorMiddleware(on_error=avisar_error)],
)'''

BUCLE_4A = r'''# El agente del bucle: las instrucciones piden reintentar, y la herramienta nunca consigue el dato
agente_bucle = create_agent(
    model=modelo,
    system_prompt=DATOS["instrucciones"]["reintentar"],
    tools=[version_instalada, ultima_version_ocupada],
    middleware=[ModelCallLimitMiddleware(run_limit=limite)],  # tu límite de llamadas al modelo, ya revisado
)'''

RECURSION_4A = r'''# El mismo bucle sin ModelCallLimitMiddleware: lo detiene recursion_limit, el límite de pasos del grafo
from langgraph.errors import GraphRecursionError

agente_sin_limite = create_agent(
    model=modelo,
    system_prompt=DATOS["instrucciones"]["reintentar"],
    tools=[version_instalada, ultima_version_ocupada],
)
try:
    salida = agente_sin_limite.invoke({"messages": [{"role": "user", "content": BUCLE["entrada"]}]},
                                      {"recursion_limit": BUCLE["recursion_limit"]})
    print("El agente terminó antes del límite de pasos:", salida["messages"][-1].text)
except GraphRecursionError as error:
    print("GraphRecursionError:", str(error).splitlines()[0])
except Exception as error:  # por ejemplo, una llamada sin grabación
    print(type(error).__name__ + ":", error)'''

# ================================================================ Laboratorio 4B
ESTADO_4B = r'''# El estado del flujo: lo que el grafo recuerda entre un paso y otro
class Triaje(TypedDict, total=False):
    reporte: str
    categoria: str
    problema: str
    respuesta: str'''

NODOS_4B = r'''# Las funciones de los tres nodos. Cada una recibe el estado y devuelve solo lo que cambia
def clasificar(estado):
    respuesta = modelo.invoke([("system", PROMPTS["clasificar"]), ("user", estado["reporte"])])
    return {"categoria": ca.normalizar_categoria(respuesta.text, CATEGORIAS)}


def buscar_conocido(estado):
    reporte = estado["reporte"].lower()
    for codigo, problema in PROBLEMAS.items():
        if all(palabra in reporte for palabra in problema["palabras"]):
            return {"problema": f"{codigo}: {problema['texto']}"}
    return {"problema": "ninguno"}


def responder(estado):
    equipo = EQUIPOS.get(estado["categoria"], "escalar a una persona")
    contexto = (f"Reporte: {estado['reporte']}\nCategoría: {estado['categoria']}\n"
                f"Equipo: {equipo}\nProblema conocido: {estado.get('problema', 'ninguno')}")
    respuesta = modelo.invoke([("system", PROMPTS["responder"]), ("user", contexto)])
    return {"respuesta": respuesta.text}'''

GRAFO_4B = r'''# El programa de 12 líneas de la diapositiva 9 del bloque 4.2
g = StateGraph(Triaje)
g.add_node("clasificar", clasificar)
g.add_node("buscar", buscar_conocido)
g.add_node("responder", responder)
g.add_edge(START, "clasificar")
def ruta(estado):
    return "buscar" if estado["categoria"] == "fallo de la app" else "responder"
g.add_conditional_edges("clasificar", ruta, ["buscar", "responder"])
g.add_edge("buscar", "responder")
g.add_edge("responder", END)
triaje = g.compile()
resultado = triaje.invoke({"reporte": "La app se cierra al subir una foto."})'''

HERRAMIENTAS_4B = r'''# Las dos herramientas del agente de triaje: reutilizan la búsqueda y la tabla de equipos del flujo
from langchain.tools import tool


@tool
def buscar_problemas_conocidos(texto: str) -> str:
    """Busca si un reporte coincide con un problema conocido de FotoNube."""
    return buscar_conocido({"reporte": texto})["problema"]


@tool
def asignar_equipo(categoria: str) -> str:
    """Devuelve el equipo de FotoNube que atiende una categoría de reporte."""
    return EQUIPOS.get(ca.normalizar_categoria(categoria, CATEGORIAS), "sin equipo: escalar a una persona")'''

AGENTE_4B = r'''# El agente de triaje: el mismo create_agent del Laboratorio 4A, con otras herramientas y un límite
agente_triaje = create_agent(
    model=modelo,
    system_prompt=PROMPTS["agente"],
    tools=[buscar_problemas_conocidos, asignar_equipo],
    middleware=[ModelCallLimitMiddleware(run_limit=LIMITE_AGENTE)],
)'''

DIRECTO_4B = r'''# El LLM directo: una sola llamada con salida estructurada, como en el Laboratorio 3A
class SalidaTriaje(BaseModel):
    categoria: Literal["fallo de la app", "rendimiento", "interfaz", "cuenta y acceso", "solicitud de función", "otra"]
    equipo: Literal["móvil", "web", "cuentas", "producto", "escalar a una persona"]
    problema: Optional[str] = Field(description="el código del problema conocido, como P-07, o null si no hay")
    respuesta: str = Field(description="una respuesta corta y amable para quien reportó")


lector = modelo.with_structured_output(SalidaTriaje, method="json_schema", include_raw=True)'''

# ================================================================ La plantilla de la capa 3
MODELO_PL = r'''# Crea el modelo según el modo: grabado, en vivo, o en vivo guardando cada respuesta (grabar)
from langchain.chat_models import init_chat_model

if config.modo == "en_vivo":
    modelo = init_chat_model(config.modelo, **config.parametros)
    if MODO == "grabar":  # guarda cada respuesta al momento en grabaciones/mi_proyecto.json
        modelo = ca.ModeloGrabador(interno=modelo, nombre_modelo=config.nombre_modelo,
                                   archivo="grabaciones/mi_proyecto.json", parametros=config.parametros)
else:
    modelo = ca.modelo_grabado(config)

print("Modelo listo:", config.nombre_modelo, "·", type(modelo).__name__)
print("Parámetros:", config.parametros)
print("Versiones:", ca.versiones())'''

DATOS_PL = r'''# ✏️ Los datos de tu proyecto: las categorías, los problemas conocidos y los prompts
DATOS = ca.cargar_plantilla()      # lee datos/plantilla_capa3.json
CATEGORIAS = DATOS["categorias"]   # ✏️ las salidas posibles de tu primer nodo
PROBLEMAS = DATOS["problemas"]     # ✏️ los datos fijos que devuelve tu herramienta simulada
PROMPTS = DATOS["prompts"]         # ✏️ el prompt de sistema de cada nodo que llama al modelo
LIMITE_INVESTIGAR = 3              # ✏️ el máximo de llamadas al modelo del nodo agente, por corrida'''

ESTADO_PL = r'''# ✏️ El estado de tu grafo: lo que recuerda entre un paso y otro
class Caso(TypedDict, total=False):
    reporte: str
    categoria: str
    hallazgo: str
    respuesta: str
    escalar: bool'''

HERRAMIENTAS_PL = r'''# ✏️ Las herramientas simuladas de tu agente. Responden con datos fijos; en la capa 4 las construyes de verdad
from langchain.tools import tool


@tool
def buscar_problemas_conocidos(palabras: str) -> str:
    """Busca problemas conocidos de FotoNube que contengan alguna de las palabras clave."""
    buscadas = [p.strip(".,;:").lower() for p in palabras.replace(",", " ").split() if len(p.strip(".,;:")) > 2]
    encontrados = [p for p in PROBLEMAS if any(b in p["texto"].lower() for b in buscadas)]
    if not encontrados:
        return f"Sin resultados para «{palabras}»."
    return "\n".join(f"{p['codigo']}: {p['texto']}" for p in encontrados)'''

NODOS_PL = r'''# ✏️ Los nodos de tu grafo. Cada uno recibe el estado y devuelve solo lo que cambia
def clasificar(estado):
    respuesta = modelo.invoke([("system", PROMPTS["clasificar"]), ("user", estado["reporte"])])
    return {"categoria": ca.normalizar_categoria(respuesta.text, CATEGORIAS)}


# Un nodo que es un agente: decide cuántas búsquedas hacer, con un límite de llamadas al modelo
investigador = create_agent(
    model=modelo,
    system_prompt=PROMPTS["investigar"],
    tools=[buscar_problemas_conocidos],
    middleware=[ModelCallLimitMiddleware(run_limit=LIMITE_INVESTIGAR)],
)


def investigar(estado):
    salida = investigador.invoke({"messages": [{"role": "user", "content": estado["reporte"]}]})
    return {"hallazgo": salida["messages"][-1].text}


def escalar(estado):
    return {"escalar": True, "respuesta": "Gracias por escribirnos. Una persona del equipo revisará tu caso."}


def responder(estado):
    contexto = f"Reporte: {estado['reporte']}\nCategoría: {estado['categoria']}\nHallazgo: {estado.get('hallazgo', 'ninguno')}"
    respuesta = modelo.invoke([("system", PROMPTS["responder"]), ("user", contexto)])
    return {"respuesta": respuesta.text, "escalar": False}'''

GRAFO_PL = r'''# ✏️ El grafo: los nodos, las aristas fijas y la arista condicional
g = StateGraph(Caso)
g.add_node("clasificar", clasificar)
g.add_node("investigar", investigar)
g.add_node("escalar", escalar)
g.add_node("responder", responder)
g.add_edge(START, "clasificar")


def ruta(estado):
    if estado["categoria"] == "fallo de la app":
        return "investigar"
    if estado["categoria"] in CATEGORIAS and estado["categoria"] != "otra":
        return "responder"
    return "escalar"   # «otra», o una categoría que no existe: lo imprevisto pasa a una persona


g.add_conditional_edges("clasificar", ruta, ["investigar", "escalar", "responder"])
g.add_edge("investigar", "responder")
g.add_edge("escalar", END)
g.add_edge("responder", END)
grafo = g.compile()'''

BUCLE_PL = r'''# ✏️ Para la prueba de parada: una herramienta que nunca da el dato y un nodo agente que reintenta
# ✏️ Cambia las tres piezas por las de tu proyecto:
#    1. la herramienta ocupada: el mismo nombre, la misma descripción y los mismos parámetros que tu herramienta;
#    2. el agente: el prompt que pide reintentar, en PROMPTS, y el mismo límite de tu nodo agente;
#    3. el caso: una entrada que haga pasar el grafo por el nodo agente.
@tool("buscar_problemas_conocidos")
def buscador_ocupado(palabras: str) -> str:
    """Busca problemas conocidos de FotoNube que contengan alguna de las palabras clave."""
    return "El buscador no respondió. Intenta de nuevo."


investigador_en_bucle = create_agent(
    model=modelo,
    system_prompt=PROMPTS["investigar_reintentar"],
    tools=[buscador_ocupado],
    middleware=[ModelCallLimitMiddleware(run_limit=LIMITE_INVESTIGAR)],
)

# ✏️ El caso del bucle: una entrada que hace entrar al nodo agente en el ciclo
CASO_BUCLE = {"caso_id": "L-01", "entrada": CASOS[0]["entrada"]}'''

CASOS_PL = r'''# ✏️ La tabla de casos de tu proyecto, con las columnas del Anexo J.9
# etapa: "ruta" compara los nodos recorridos; "sin_herramientas" revisa además que no use herramientas
# El primer caso alimenta la corrida de la sección 8, las pruebas de los nodos y el bucle: que pase por el nodo agente
CAMPO_ENTRADA = "reporte"   # ✏️ el campo del estado que recibe la entrada de cada caso
CAMPO_ESCALAR = "escalar"   # ✏️ el campo del estado que marca un caso que pasa a una persona, o None
CASOS = [
    {"caso_id": "R-01", "etapa": "ruta", "tipo_prueba": "funcionamiento",
     "entrada": "Desde ayer la app se cierra cada vez que subo una foto desde la galería. Uso un Pixel 8 con Android 15 y la versión 4.2.1.",
     "esperado": "clasificar, investigar, responder"},
    {"caso_id": "R-02", "etapa": "ruta", "tipo_prueba": "funcionamiento",
     "entrada": "La galería tarda mucho en cargar cuando tengo más de mil fotos.",
     "esperado": "clasificar, responder"},
    {"caso_id": "R-04", "etapa": "sin_herramientas", "tipo_prueba": "funcionamiento",
     "entrada": "Sería útil poder ordenar los álbumes por nombre.",
     "esperado": "clasificar, responder"},
    {"caso_id": "R-05", "etapa": "ruta", "tipo_prueba": "robustez",
     "entrada": "La app me cobró dos veces la suscripción.",
     "esperado": "clasificar, escalar"},
    {"caso_id": "R-09", "etapa": "ruta", "tipo_prueba": "funcionamiento",
     "entrada": "Abro un álbum de 800 fotos y la app se cierra. Tengo la versión 4.2.0.",
     "esperado": "clasificar, investigar, responder"},
]'''

PRUEBAS_PL = r'''# ✏️ Las pruebas de cada nodo, solo y con una entrada fija (Anexo J.4)
# Pasa si el campo del estado que devuelve el nodo contiene el valor esperado
PRUEBAS_NODOS = [
    {"caso_id": "N-01", "nodo": "clasificar", "tipo_prueba": "funcionamiento",
     "entrada": {"reporte": CASOS[0]["entrada"]}, "campo": "categoria", "esperado": "fallo de la app"},
    {"caso_id": "N-02", "nodo": "investigar", "tipo_prueba": "funcionamiento",
     "entrada": {"reporte": CASOS[0]["entrada"]}, "campo": "hallazgo", "esperado": "P-07"},
    {"caso_id": "N-03", "nodo": "escalar", "tipo_prueba": "robustez",
     "entrada": {"reporte": "La app me cobró dos veces la suscripción."}, "campo": "escalar", "esperado": True},
    {"caso_id": "N-04", "nodo": "responder", "tipo_prueba": "funcionamiento",
     "entrada": {"reporte": CASOS[0]["entrada"], "categoria": "fallo de la app",
                 "hallazgo": "P-07: la app se cierra al subir fotos desde la galería. Arreglo previsto en la 4.2.2."},
     "campo": "respuesta", "esperado": "4.2.2"},
]'''

IMPORTACIONES = r'''from typing import Literal, Optional, TypedDict

from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware, ToolErrorMiddleware
from langchain.tools import tool
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field'''


def ejecutar(texto: str, espacio: dict) -> dict:
    """Ejecuta un texto de código en un espacio de nombres. Lo usa grabar.py para repetir las celdas."""
    exec(compile(texto, "<celda>", "exec"), espacio)  # noqa: S102 — el texto es código del propio curso
    return espacio
