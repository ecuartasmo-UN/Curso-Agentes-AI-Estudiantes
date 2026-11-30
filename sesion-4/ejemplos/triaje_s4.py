"""El triaje de un reporte de error de FotoNube: el bloque 4.2.

FotoNube es una app de fotos ficticia del curso. Sus reportes, sus problemas conocidos y sus equipos son ficticios.

Qué produce (en datos/triaje_s4.json):
- el programa de 12 líneas de «Leer un grafo corto», tal como corre aquí, y su grafo real con draw_mermaid();
- la prueba de un nodo por separado: triaje.nodes["clasificar"].invoke(...);
- la misma tarea resuelta de tres formas, con el reporte R-01: LLM directo, flujo y agente.
  Para cada forma: los pasos, las llamadas al modelo y a herramientas, los tokens y el costo.

Las respuestas del modelo salen de un modelo simulado de LangChain (marca «simulado»).
Los pasos, las rutas y los grafos sí son reales: los produce LangGraph al correr.
Los tokens se cuentan con tiktoken y o200k_base. Cada API cuenta con su propio tokenizer.

Uso, con las versiones del curso (langchain 1.5.0, langchain-core 1.8.0, langgraph 1.2.22):
    python triaje_s4.py
"""
import json
from datetime import date
from pathlib import Path
from typing import TypedDict

import tiktoken
from langchain.agents import create_agent
from langchain.tools import tool
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage
from langchain_core.utils.function_calling import convert_to_openai_tool
from langgraph.graph import END, START, StateGraph

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI / "datos" / "triaje_s4.json"
ENC = tiktoken.get_encoding("o200k_base")
PRECIOS = {"entrada": 0.10, "salida": 0.50}  # Claude Haiku 5.5, USD por millón de tokens (Anexo G.1)

# ---------------------------------------------------------------- los datos ficticios
REPORTES = {
    "R-01": "Desde ayer la app se cierra cada vez que subo una foto desde la galería. Uso un Pixel 8 con Android 15 y la versión 4.2.1.",
    "R-02": "La galería tarda mucho en cargar cuando tengo más de mil fotos.",
    "R-03": "No puedo iniciar sesión: me dice que mi correo no existe.",
    "R-04": "Sería útil poder ordenar los álbumes por nombre.",
    "R-05": "La app me cobró dos veces la suscripción.",
}
ESPERADO = {
    "R-01": {"categoria": "fallo de la app", "prioridad": "alta", "equipo": "móvil", "problema": "P-07"},
    "R-02": {"categoria": "rendimiento", "prioridad": "media", "equipo": "móvil", "problema": None},
    "R-03": {"categoria": "cuenta y acceso", "prioridad": "alta", "equipo": "cuentas", "problema": None},
    "R-04": {"categoria": "solicitud de función", "prioridad": "baja", "equipo": "producto", "problema": None},
    "R-05": {"categoria": None, "prioridad": None, "equipo": None, "problema": None},  # fuera de las rutas previstas
}
PROBLEMAS = {
    "P-07": "La app se cierra al subir fotos desde la galería en Android 15 con la versión 4.2.1. Arreglo previsto en la 4.2.2.",
}
EQUIPOS = {"fallo de la app": "móvil", "rendimiento": "móvil", "interfaz": "web", "cuenta y acceso": "cuentas", "solicitud de función": "producto"}
CATEGORIAS = ("Clasifica el reporte de FotoNube en una categoría: fallo de la app, rendimiento, interfaz, "
              "cuenta y acceso o solicitud de función. Responde solo con la categoría.")
RESPONDER = ("Redacta una respuesta corta y amable para quien reportó el problema en FotoNube. "
             "Si hay un problema conocido, dilo.")


class Simulado(GenericFakeChatModel):
    """Modelo simulado: devuelve los mensajes en orden y acepta herramientas (unit testing de LangChain)."""

    def bind_tools(self, tools, **kw):
        return self


def tokens(texto):
    return len(ENC.encode(texto)) if texto else 0


def costo(entrada, salida):
    return round((entrada * PRECIOS["entrada"] + salida * PRECIOS["salida"]) / 1e6, 7)


# ---------------------------------------------------------------- el flujo: las funciones de los nodos
# El modelo simulado responde en orden: primero la categoría, después la respuesta.
modelo = Simulado(messages=iter([AIMessage(content="fallo de la app"),
                                 AIMessage(content="Gracias por avisarnos. Ya lo estamos revisando.")]))
CONTEO = {"llamadas": 0, "entrada": 0, "salida": 0}


def preguntar(sistema, usuario):
    salida = modelo.invoke([("system", sistema), ("user", usuario)]).content
    CONTEO["llamadas"] += 1
    CONTEO["entrada"] += tokens(sistema) + tokens(usuario)
    CONTEO["salida"] += tokens(salida)
    return salida


class Triaje(TypedDict, total=False):
    reporte: str
    categoria: str
    problema: str
    respuesta: str


def clasificar(estado):
    return {"categoria": preguntar(CATEGORIAS, estado["reporte"])}


def buscar_conocido(estado):
    for clave, texto in PROBLEMAS.items():
        if "galería" in estado["reporte"] and "4.2.1" in estado["reporte"]:
            return {"problema": f"{clave}: {texto}"}
    return {"problema": "ninguno"}


def responder(estado):
    # El equipo sale de una tabla fija: en el flujo, ese paso lo hace el código, no el modelo.
    equipo = EQUIPOS.get(estado["categoria"], "sin equipo: escalar a una persona")
    contexto = (f"Reporte: {estado['reporte']}\nCategoría: {estado['categoria']}\nEquipo: {equipo}\n"
                f"Problema conocido: {estado.get('problema', 'ninguno')}")
    return {"respuesta": preguntar(RESPONDER, contexto)}


# ---------------------------------------------------------------- el programa de 12 líneas (Leer un grafo corto)
# INICIO DEL PROGRAMA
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
resultado = triaje.invoke({"reporte": "La app se cierra al subir una foto."})
# FIN DEL PROGRAMA


def lineas_del_programa():
    texto = Path(__file__).read_text(encoding="utf-8")
    bloque = texto.split("# INICIO DEL PROGRAMA\n", 1)[1].split("# FIN DEL PROGRAMA", 1)[0]
    return [l for l in bloque.splitlines() if l.strip()]


def correr_flujo(reporte, respuestas):
    global modelo
    modelo = Simulado(messages=iter([AIMessage(content=r) for r in respuestas]))
    CONTEO.update({"llamadas": 0, "entrada": 0, "salida": 0})
    nodos = []
    for paso in triaje.stream({"reporte": reporte}, stream_mode="updates"):
        nodos.extend(paso.keys())
    final = triaje.get_graph()  # el grafo no cambia; los nodos recorridos sí
    return {"nodos": nodos, "pasos": len(nodos), "llamadas_modelo": CONTEO["llamadas"], "llamadas_herramientas": 0,
            "tokens_entrada": CONTEO["entrada"], "tokens_salida": CONTEO["salida"],
            "costo_usd": costo(CONTEO["entrada"], CONTEO["salida"])}


# ---------------------------------------------------------------- el agente: las mismas piezas como herramientas
@tool
def buscar_problemas_conocidos(texto: str) -> str:
    """Busca si un reporte coincide con un problema conocido de FotoNube."""
    return buscar_conocido({"reporte": texto})["problema"]


@tool
def asignar_equipo(categoria: str) -> str:
    """Devuelve el equipo de FotoNube que atiende una categoría de reporte."""
    return EQUIPOS.get(categoria, "sin equipo: escalar a una persona")


INSTRUCCIONES_AGENTE = ("Eres el asistente de triaje de FotoNube, una app de fotos. Clasifica el reporte, "
                        "busca si es un problema conocido, asigna el equipo y responde a quien lo reportó.")


def texto_de(m):
    partes = [m.content if isinstance(m.content, str) else ""]
    for c in getattr(m, "tool_calls", []) or []:
        partes.append(json.dumps({"name": c["name"], "args": c["args"]}, ensure_ascii=False))
    return " ".join(p for p in partes if p)


def correr_agente(reporte, guion):
    herramientas = [buscar_problemas_conocidos, asignar_equipo]
    esquemas = tokens(json.dumps([convert_to_openai_tool(h)["function"] for h in herramientas], ensure_ascii=False))
    agente = create_agent(Simulado(messages=iter(guion)), herramientas, system_prompt=INSTRUCCIONES_AGENTE)
    historia, nodos, entrada, salida, modelo_n, herr_n = [reporte], [], 0, 0, 0, 0
    for paso in agente.stream({"messages": [{"role": "user", "content": reporte}]}, stream_mode="updates"):
        for nodo, valor in paso.items():
            nodos.append(nodo)
            for m in valor["messages"]:
                if isinstance(m, AIMessage):
                    modelo_n += 1
                    entrada += tokens(INSTRUCCIONES_AGENTE) + esquemas + sum(tokens(h) for h in historia)
                    salida += tokens(texto_de(m))
                    herr_n += len(m.tool_calls or [])
                    historia.append(texto_de(m))
                else:
                    historia.append(m.content)
    return {"nodos": nodos, "pasos": len(nodos), "llamadas_modelo": modelo_n, "llamadas_herramientas": herr_n,
            "tokens_entrada": entrada, "tokens_salida": salida, "costo_usd": costo(entrada, salida)}


def main():
    lineas = lineas_del_programa()
    assert len(lineas) <= 12, len(lineas)

    # La prueba de un nodo por separado, con una entrada fija.
    global modelo
    modelo = Simulado(messages=iter([AIMessage(content="fallo de la app")]))
    prueba_nodo = triaje.nodes["clasificar"].invoke({"reporte": REPORTES["R-01"]})

    # Las tres formas con el reporte R-01. Las respuestas del modelo son simuladas.
    r01 = REPORTES["R-01"]
    respuesta_final = ("Gracias por avisarnos. Es un problema conocido en Android 15 con la versión 4.2.1, "
                       "y el arreglo llega en la 4.2.2. Ya lo tiene el equipo móvil.")
    directo_sal = json.dumps({"categoria": "fallo de la app", "prioridad": "alta", "equipo": "móvil", "respuesta": respuesta_final},
                             ensure_ascii=False)
    directo_sis = (CATEGORIAS + " " + RESPONDER + " Problemas conocidos: " + json.dumps(PROBLEMAS, ensure_ascii=False)
                   + " Equipos: " + json.dumps(EQUIPOS, ensure_ascii=False))
    directo = {"nodos": ["modelo"], "pasos": 1, "llamadas_modelo": 1, "llamadas_herramientas": 0,
               "tokens_entrada": tokens(directo_sis) + tokens(r01), "tokens_salida": tokens(directo_sal)}
    directo["costo_usd"] = costo(directo["tokens_entrada"], directo["tokens_salida"])

    flujo = correr_flujo(r01, ["fallo de la app", respuesta_final])
    flujo_r04 = correr_flujo(REPORTES["R-04"], ["solicitud de función", "Gracias por la idea. La pasamos al equipo de producto."])

    guion = [
        AIMessage(content="", tool_calls=[{"name": "buscar_problemas_conocidos", "args": {"texto": r01}, "id": "a1"}]),
        AIMessage(content="", tool_calls=[{"name": "asignar_equipo", "args": {"categoria": "fallo de la app"}, "id": "a2"}]),
        AIMessage(content=respuesta_final),
    ]
    agente = correr_agente(r01, guion)

    datos = {
        "fecha": date.today().isoformat(),
        "modo": "simulado",
        "tokenizer": "o200k_base (tiktoken 0.14.0); cada API cuenta con su propio tokenizer",
        "precios_usd_millon": PRECIOS,
        "reportes": REPORTES,
        "esperado": ESPERADO,
        "problemas_conocidos": PROBLEMAS,
        "equipos": EQUIPOS,
        "programa": lineas,
        "mermaid_flujo": triaje.get_graph().draw_mermaid(),
        "resultado_programa": {k: v for k, v in resultado.items()},
        "prueba_nodo": {"entrada": REPORTES["R-01"], "salida": prueba_nodo},
        "tres_formas_r01": {"llm_directo": directo, "flujo": flujo, "agente": agente},
        "flujo_r04": flujo_r04,
        "respuesta_r01": respuesta_final,
    }
    SALIDA.parent.mkdir(exist_ok=True)
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding="utf-8")
    print("programa:", len(lineas), "líneas")
    print("prueba del nodo:", prueba_nodo)
    for f, d in datos["tres_formas_r01"].items():
        print(f"{f:12s} pasos={d['pasos']} modelo={d['llamadas_modelo']} herramientas={d['llamadas_herramientas']} "
              f"tokens={d['tokens_entrada']}+{d['tokens_salida']} costo=USD {d['costo_usd']:.6f} nodos={d['nodos']}")
    print("flujo R-04:", flujo_r04["nodos"])
    print(datos["mermaid_flujo"])


if __name__ == "__main__":
    main()
