"""El asistente de dependencias de FotoNube: las trazas del bloque 4.1.

FotoNube es una app de fotos ficticia del curso. Su tabla de dependencias también es ficticia.

Qué produce (en datos/agente_s4.json):
- cuatro trazas del agente: usa dos herramientas, no usa ninguna, una herramienta falla y un bucle;
- los tokens de entrada y de salida de cada llamada al modelo, contados con tiktoken y o200k_base;
- el grafo real de create_agent, dibujado con draw_mermaid();
- los mensajes reales de GraphRecursionError, de ModelCallLimitMiddleware y de ToolErrorMiddleware;
- los pasos que entrega stream_mode="updates" y los estados que guarda el checkpointer.

Modos:
- sin argumentos, las respuestas del modelo salen de un modelo simulado de LangChain (marca «simulado»);
- con --en-vivo, las trazas «dos_herramientas» y «sin_herramientas» se piden a Claude Haiku 5.5 con la clave
  del curso. La clave se carga desde el archivo .env con python-dotenv y nunca se imprime.

Uso, con las versiones del curso (langchain 1.5.0, langchain-core 1.8.0, langgraph 1.2.22):
    python agente_s4.py            # modelo simulado
    python agente_s4.py --en-vivo  # Claude Haiku 5.5 para las trazas reales
"""
import argparse
import itertools
import json
import time
from datetime import date
from pathlib import Path

import tiktoken
from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware, ToolErrorMiddleware
from langchain.tools import tool
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
from langchain_core.utils.function_calling import convert_to_openai_tool
from langgraph.checkpoint.memory import InMemorySaver

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI / "datos" / "agente_s4.json"
ENC = tiktoken.get_encoding("o200k_base")
PRECIOS = {"entrada": 0.10, "salida": 0.50}  # Claude Haiku 5.5, USD por millón de tokens (Anexo G.1)
MODELO = "anthropic:claude-haiku-5-5"

# ---------------------------------------------------------------- la tabla ficticia y las herramientas
DEPENDENCIAS = {
    "visorpix": {"para": "mostrar las fotos", "instalada": "2.3.0", "ultima": "2.5.1"},
    "nubesync": {"para": "sincronizar con la nube", "instalada": "4.0.2", "ultima": "4.0.2"},
    "filtrolab": {"para": "aplicar filtros", "instalada": "1.8.0", "ultima": "2.0.0"},
    "subidafacil": {"para": "subir las fotos", "instalada": "3.1.4", "ultima": "3.2.0"},
    "miniatura": {"para": "crear miniaturas", "instalada": "0.9.7", "ultima": "0.9.7"},
}

INSTRUCCIONES = (
    "Eres el asistente de dependencias de FotoNube, una app de fotos. "
    "Usa las herramientas para consultar las versiones de los paquetes. "
    "Responde en una o dos oraciones."
)


@tool
def version_instalada(paquete: str) -> str:
    """Devuelve la versión de un paquete que usa FotoNube hoy."""
    d = DEPENDENCIAS.get(paquete)
    return f"{paquete} {d['instalada']}" if d else f"No encontré el paquete «{paquete}»."


@tool
def ultima_version(paquete: str) -> str:
    """Devuelve la última versión publicada de un paquete."""
    d = DEPENDENCIAS.get(paquete)
    return f"{paquete} {d['ultima']}" if d else f"No encontré el paquete «{paquete}»."


@tool("ultima_version")
def ultima_version_caida(paquete: str) -> str:
    """Devuelve la última versión publicada de un paquete."""
    raise ConnectionError("El registro de paquetes no responde.")


HERRAMIENTAS = [version_instalada, ultima_version]


class Simulado(GenericFakeChatModel):
    """Modelo simulado: devuelve los mensajes en orden y acepta herramientas (unit testing de LangChain)."""

    def bind_tools(self, tools, **kw):
        return self


def llamada(nombre, paquete, i):
    return {"name": nombre, "args": {"paquete": paquete}, "id": f"llamada_{i}"}


# Las respuestas del modelo simulado. Son las que daría un modelo razonable; no salen de un modelo real.
GUIONES = {
    "dos_herramientas": [
        AIMessage(content="", tool_calls=[llamada("version_instalada", "visorpix", 1)]),
        AIMessage(content="", tool_calls=[llamada("ultima_version", "visorpix", 2)]),
        AIMessage(content="No. FotoNube usa visorpix 2.3.0, y la última versión publicada es la 2.5.1."),
    ],
    "sin_herramientas": [
        AIMessage(content="Una dependencia es un paquete de software que tu app necesita para funcionar. "
                          "Por ejemplo, FotoNube usa visorpix para mostrar las fotos."),
    ],
    "herramienta_falla": [
        AIMessage(content="", tool_calls=[llamada("ultima_version", "visorpix", 1)]),
        AIMessage(content="No pude consultar la última versión de visorpix: el registro de paquetes no responde. "
                          "Intenta de nuevo en unos minutos."),
    ],
}

PREGUNTAS = {
    "dos_herramientas": "¿Está al día visorpix?",
    "sin_herramientas": "¿Qué es una dependencia?",
    "herramienta_falla": "¿Cuál es la última versión de visorpix?",
    "bucle": "¿Está al día fotolab?",
}


# ---------------------------------------------------------------- tokens
def tokens(texto):
    return len(ENC.encode(texto)) if texto else 0


ESQUEMAS = [convert_to_openai_tool(h)["function"] for h in HERRAMIENTAS]
TOKENS_SISTEMA = tokens(INSTRUCCIONES)
TOKENS_HERRAMIENTAS = tokens(json.dumps(ESQUEMAS, ensure_ascii=False))


def texto_de(m):
    """El texto que viaja por un mensaje: su contenido y sus llamadas a herramientas."""
    partes = [m.content if isinstance(m.content, str) else json.dumps(m.content, ensure_ascii=False)]
    for c in getattr(m, "tool_calls", []) or []:
        partes.append(json.dumps({"name": c["name"], "args": c["args"]}, ensure_ascii=False))
    return " ".join(p for p in partes if p)


def a_dict(m, nodo):
    d = {"nodo": nodo, "texto": m.content if isinstance(m.content, str) else ""}
    if isinstance(m, HumanMessage):
        d["tipo"] = "usuario"
    elif isinstance(m, AIMessage):
        d["tipo"] = "modelo"
        d["llamadas"] = [{"nombre": c["name"], "args": c["args"]} for c in (m.tool_calls or [])]
    elif isinstance(m, ToolMessage):
        d["tipo"] = "herramienta"
        d["herramienta"] = m.name
        d["estado"] = getattr(m, "status", "success")
    return d


def correr(nombre, modelo, herramientas, middleware=(), en_vivo=False):
    agente = create_agent(modelo, herramientas, system_prompt=INSTRUCCIONES, middleware=list(middleware))
    mensajes = [a_dict(HumanMessage(PREGUNTAS[nombre]), "entrada")]
    historia = [HumanMessage(PREGUNTAS[nombre])]
    pasos, llamadas_modelo, llamadas_herr = 0, 0, 0
    t0 = time.time()
    for paso in agente.stream({"messages": [{"role": "user", "content": PREGUNTAS[nombre]}]}, stream_mode="updates"):
        for nodo, valor in paso.items():
            if not isinstance(valor, dict) or not valor.get("messages"):
                continue
            # Los pasos del ciclo son las ejecuciones de los nodos model y tools. El middleware no cuenta.
            if nodo in ("model", "tools"):
                pasos += 1
            for m in valor["messages"]:
                d = a_dict(m, nodo if nodo in ("model", "tools") else "middleware")
                if isinstance(m, AIMessage) and nodo == "model":
                    llamadas_modelo += 1
                    if en_vivo and getattr(m, "usage_metadata", None):
                        d["tokens_entrada"] = m.usage_metadata["input_tokens"]
                        d["tokens_salida"] = m.usage_metadata["output_tokens"]
                    else:
                        d["tokens_entrada"] = TOKENS_SISTEMA + TOKENS_HERRAMIENTAS + sum(tokens(texto_de(x)) for x in historia)
                        d["tokens_salida"] = tokens(texto_de(m))
                    llamadas_herr += len(m.tool_calls or [])
                historia.append(m)
                mensajes.append(d)
    entrada = sum(m.get("tokens_entrada", 0) for m in mensajes)
    salida = sum(m.get("tokens_salida", 0) for m in mensajes)
    final = mensajes[-1]
    return {
        "pregunta": PREGUNTAS[nombre],
        "mensajes": mensajes,
        "pasos": pasos,
        "llamadas_modelo": llamadas_modelo,
        "llamadas_herramientas": llamadas_herr,
        "tokens_entrada_total": entrada,
        "tokens_salida_total": salida,
        "costo_usd": round((entrada * PRECIOS["entrada"] + salida * PRECIOS["salida"]) / 1e6, 7),
        "termino": final["tipo"] == "modelo" and not final.get("llamadas") and "limits exceeded" not in final["texto"],
        "segundos": round(time.time() - t0, 2) if en_vivo else None,
    }


def modelo_simulado(guion):
    return Simulado(messages=iter(list(guion)))


def bucle_simulado():
    return Simulado(messages=(AIMessage(content="", tool_calls=[llamada("ultima_version", "fotolab", i)]) for i in itertools.count(1)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--en-vivo", action="store_true", help="pide las dos primeras trazas a Claude Haiku 5.5")
    args = ap.parse_args()

    modelo_real = None
    if args.en_vivo:
        from dotenv import find_dotenv, load_dotenv
        from langchain.chat_models import init_chat_model

        load_dotenv(find_dotenv(usecwd=True))
        modelo_real = init_chat_model(MODELO, thinking={"type": "disabled"}, max_tokens=512, timeout=60, max_retries=2)

    trazas = {}
    for nombre in ("dos_herramientas", "sin_herramientas"):
        modelo = modelo_real if modelo_real else modelo_simulado(GUIONES[nombre])
        trazas[nombre] = correr(nombre, modelo, HERRAMIENTAS, en_vivo=bool(modelo_real))
        trazas[nombre]["modo"] = "en_vivo" if modelo_real else "simulado"

    # Una herramienta que falla: con ToolErrorMiddleware, el error vuelve al modelo como mensaje.
    def on_error(exc, request):
        return f"Error de la herramienta: {exc}"

    trazas["herramienta_falla"] = correr(
        "herramienta_falla", modelo_simulado(GUIONES["herramienta_falla"]),
        [version_instalada, ultima_version_caida], middleware=[ToolErrorMiddleware(on_error=on_error)],
    )
    trazas["herramienta_falla"]["modo"] = "simulado"

    # Un bucle: el modelo repite la misma llamada. Un límite de tres llamadas al modelo lo detiene.
    trazas["bucle"] = correr("bucle", bucle_simulado(), HERRAMIENTAS, middleware=[ModelCallLimitMiddleware(run_limit=3)])
    trazas["bucle"]["modo"] = "simulado"

    # Los mensajes reales de los dos límites y del error.
    try:
        create_agent(bucle_simulado(), HERRAMIENTAS).invoke({"messages": [{"role": "user", "content": PREGUNTAS["bucle"]}]})
        recursion = None
    except Exception as e:  # GraphRecursionError
        recursion = {"tipo": type(e).__name__, "mensaje": str(e).splitlines()[0]}
    limite = trazas["bucle"]["mensajes"][-1]["texto"]
    error_herr = next(m["texto"] for m in trazas["herramienta_falla"]["mensajes"] if m["tipo"] == "herramienta")

    # El grafo real y lo que entregan el streaming y el checkpointer.
    agente = create_agent(modelo_simulado(GUIONES["dos_herramientas"]), HERRAMIENTAS, system_prompt=INSTRUCCIONES,
                          checkpointer=InMemorySaver())
    mermaid = agente.get_graph().draw_mermaid()
    cfg = {"configurable": {"thread_id": "fotonube-1"}}
    updates = [list(p.keys()) for p in agente.stream({"messages": [{"role": "user", "content": PREGUNTAS["dos_herramientas"]}]},
                                                     cfg, stream_mode="updates")]
    historial = len(list(agente.get_state_history(cfg)))

    import importlib.metadata as md

    datos = {
        "fecha": date.today().isoformat(),
        "modelo": "claude-haiku-5-5",
        "tokenizer": "o200k_base (tiktoken 0.14.0); cada API cuenta con su propio tokenizer",
        "versiones": {p: md.version(p) for p in ("langchain", "langchain-core", "langgraph")},
        "precios_usd_millon": PRECIOS,
        "instrucciones": INSTRUCCIONES,
        "tokens_instrucciones": TOKENS_SISTEMA,
        "tokens_herramientas": TOKENS_HERRAMIENTAS,
        "herramientas": [{"nombre": e["name"], "descripcion": e["description"], "parametros": e["parameters"]} for e in ESQUEMAS],
        "tabla": [{"paquete": k, **v} for k, v in DEPENDENCIAS.items()],
        "trazas": trazas,
        "mensajes_reales": {"recursion": recursion, "limite_llamadas": limite, "error_herramienta": error_herr},
        "mermaid_agente": mermaid,
        "stream_updates": updates,
        "estados_historial": historial,
    }
    SALIDA.parent.mkdir(exist_ok=True)
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding="utf-8")
    for n, t in trazas.items():
        print(f"{n:18s} {t['modo']:9s} pasos={t['pasos']} modelo={t['llamadas_modelo']} herramientas={t['llamadas_herramientas']} "
              f"tokens={t['tokens_entrada_total']}+{t['tokens_salida_total']} costo=USD {t['costo_usd']:.6f} terminó={t['termino']}")
    print("recursión:", recursion)
    print("límite:", limite)
    print("error:", error_herr)
    print("updates:", updates, "· historial:", historial)


if __name__ == "__main__":
    main()
